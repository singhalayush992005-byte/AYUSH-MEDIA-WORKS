# Ayush Media Works — Firestore Security Specification

## 1. Data Invariants
1. Default-deny catch-all at root prevents access to any undeclared collection.
2. Only verified admins (`request.auth.token.email == 'singhalayush992005@gmail.com' && request.auth.token.email_verified == true`, or a document in `/admins/{uid}` created by the super admin) can read, list, update, or delete PII collections (`leads`, `contactMessages`, `chatSessions`, `analyticsEvents`) or modify CMS/SEO/AI configuration.
3. Public visitors can only `create` validated documents in `leads` (with initial `status == 'new'`), `contactMessages` (with initial `status == 'unread'`), `chatSessions` / `chatSessions/{id}/messages`, and `analyticsEvents`.
4. All document IDs must match `^[a-zA-Z0-9_\-]+$` with length <= 128 on single-document operations.
5. Every string field has an explicit `.size()` bound; every timestamp field validates against `request.time`.
6. Unapproved `aiKnowledge` docs and unpublished `blogs` are strictly restricted to admins.
7. Non-owners can never spoof `email_verified` or write shadow fields outside `hasOnly(...)`.

## 2. Dirty Dozen Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated read/list on `/leads`
2. Unauthenticated write to `/services/seo-services`
3. Unverified email matching admin (`email_verified: false`) writing to `/siteSettings/main`
4. Public lead creation injecting shadow field `{ isVerified: true }`
5. Public lead creation with `status: 'won'` instead of `'new'`
6. Public lead creation with 10,000-character message string
7. Public lead creation with forged timestamp (`createdAt: '2020-01-01'`)
8. Authenticated non-admin reading `/aiSettings/main`
9. Authenticated non-admin reading `/blogs/draft-1` where `published == false`
10. Authenticated non-admin reading `/aiKnowledge/internal-1` where `approved == false`
11. Resource poisoning with 200-char junk document ID on `/leads/<200 chars>`
12. Unauthenticated delete on `/portfolio/case-1`
