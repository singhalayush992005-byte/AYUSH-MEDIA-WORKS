import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  canonicalUrl?: string;
  ga4MeasurementId?: string;
  gscVerificationCode?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  path,
  canonicalUrl,
  ga4MeasurementId,
  gscVerificationCode,
  jsonLd,
}: SeoHeadProps) {
  useEffect(() => {
    document.title = title;
    const resolvedCanonical =
      canonicalUrl || `${window.location.origin}${path.startsWith('/') ? path : `/${path}`}`;

    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', resolvedCanonical);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', resolvedCanonical);

    if (gscVerificationCode && gscVerificationCode.trim().length > 0) {
      setMeta('name', 'google-site-verification', gscVerificationCode.trim());
    }

    // Load GA4 snippet safely only when admin configured a valid Measurement ID
    if (ga4MeasurementId && /^G-[A-Z0-9]{6,15}$/.test(ga4MeasurementId.trim())) {
      const id = ga4MeasurementId.trim();
      const scriptId = 'amw-ga4-script';
      if (!document.getElementById(scriptId)) {
        const s = document.createElement('script');
        s.id = scriptId;
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
        document.head.appendChild(s);

        const win = window as unknown as {
          dataLayer?: unknown[];
          gtag?: (...args: unknown[]) => void;
        };
        win.dataLayer = win.dataLayer || [];
        win.gtag = function gtag() {
          win.dataLayer?.push(arguments);
        };
        win.gtag('js', new Date());
        win.gtag('config', id);
      }
    }

    // Per-page Schema.org JSON-LD
    const ldId = 'amw-dynamic-jsonld';
    const existingLd = document.getElementById(ldId);
    if (existingLd) existingLd.remove();
    if (jsonLd) {
      const script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, path, canonicalUrl, ga4MeasurementId, gscVerificationCode, jsonLd]);

  return null;
}
