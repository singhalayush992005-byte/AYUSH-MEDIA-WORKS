import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCartSubtotal,
  escapeCsvCell,
  generateCsvContent,
  isValidEmail,
  sanitizeSafeUrl,
  slugifyText,
  validateAuthCredentials,
  validateLeadInput,
  validateStoreOrderInput,
} from './validation';

test('isValidEmail accepts valid emails and rejects malformed input', () => {
  assert.equal(isValidEmail('client@ayushmediaworks.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('a@b'), false);
});

test('validateLeadInput catches missing fields and honeypot spam', () => {
  const missing = validateLeadInput({
    name: '',
    email: 'bad',
    serviceInterest: '',
    message: '',
  });
  assert.equal(missing.valid, false);
  assert.ok(missing.errors.name);
  assert.ok(missing.errors.email);
  assert.ok(missing.errors.serviceInterest);
  assert.ok(missing.errors.message);

  const spam = validateLeadInput({
    name: 'Bot',
    email: 'bot@example.com',
    serviceInterest: 'SEO Services',
    message: 'Spam message',
    honeypot: 'http://spam.example',
  });
  assert.equal(spam.valid, false);
  assert.ok(spam.errors.form);

  const valid = validateLeadInput({
    name: 'Riya Sharma',
    email: 'riya@example.com',
    serviceInterest: 'SEO Services',
    message: 'Looking for an SEO audit next quarter.',
  });
  assert.equal(valid.valid, true);
});

test('sanitizeSafeUrl blocks javascript and data schemes', () => {
  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeSafeUrl('/services/seo-services'), '/services/seo-services');
  assert.equal(sanitizeSafeUrl('https://ayushmediaworks.com/blog'), 'https://ayushmediaworks.com/blog');
});

test('slugifyText creates clean URL slugs', () => {
  assert.equal(slugifyText('Google Ads & PPC Guide 2026!'), 'google-ads-ppc-guide-2026');
});

test('escapeCsvCell and generateCsvContent neutralize formula injection', () => {
  assert.equal(escapeCsvCell('=CMD|calc'), `"'=CMD|calc"`);
  assert.equal(escapeCsvCell('Hello "World"'), `"Hello ""World"""`);
  const csv = generateCsvContent(['Name', 'Note'], [['=SUM(A1:A2)', 'Safe']]);
  assert.ok(csv.includes(`"'=SUM(A1:A2)"`));
});

test('validateStoreOrderInput validates customer info and blocks honeypot spam', () => {
  const invalid = validateStoreOrderInput({ customerName: '', customerEmail: 'wrong' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.customerEmail);

  const bot = validateStoreOrderInput({
    customerName: 'Spammer',
    customerEmail: 'bot@example.com',
    honeypot: 'filled',
  });
  assert.equal(bot.valid, false);
  assert.ok(bot.errors.form);

  const valid = validateStoreOrderInput({
    customerName: 'Kabir Mehta',
    customerEmail: 'kabir@example.com',
    company: 'Mehta Digital',
  });
  assert.equal(valid.valid, true);
});

test('validateAuthCredentials enforces email, display name on signup, and password length', () => {
  const shortSignup = validateAuthCredentials({
    mode: 'signup',
    email: 'user@example.com',
    password: '123',
    displayName: '',
  });
  assert.equal(shortSignup.valid, false);
  assert.ok(shortSignup.errors.displayName);
  assert.ok(shortSignup.errors.password);

  const resetOk = validateAuthCredentials({ mode: 'reset', email: 'user@example.com' });
  assert.equal(resetOk.valid, true);
});

test('computeCartSubtotal safely handles quantities and invalid numbers', () => {
  assert.equal(
    computeCartSubtotal([
      { priceUsd: 79, quantity: 2 },
      { priceUsd: 49, quantity: 1 },
      { priceUsd: -10, quantity: 3 },
    ]),
    207,
  );
});

