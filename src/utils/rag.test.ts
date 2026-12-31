import test from 'node:test';
import assert from 'node:assert/strict';
import { retrieveKnowledge, tokenizeQuery } from './rag';

test('tokenizeQuery strips punctuation and stop words', () => {
  const tokens = tokenizeQuery('What is the SEO pricing for Ayush Media Works?');
  assert.ok(tokens.includes('seo'));
  assert.ok(tokens.includes('pricing'));
  assert.ok(tokens.includes('ayush'));
  assert.ok(!tokens.includes('what'));
  assert.ok(!tokens.includes('the'));
});

test('retrieveKnowledge excludes unapproved documents strictly', () => {
  const docs = [
    {
      title: 'Internal Confidential Margin Notes',
      category: 'Internal',
      content: 'SEO secret margin is 75 percent internal only',
      approved: false,
    },
    {
      title: 'SEO Services Pricing',
      category: 'Services',
      content: 'SEO Services start from $850/month with a 90-day roadmap.',
      sourceUrl: '/services/seo-services',
      approved: true,
    },
  ];
  const results = retrieveKnowledge('SEO pricing margin', docs, 5);
  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'SEO Services Pricing');
  assert.equal(results[0].sourceUrl, '/services/seo-services');
});

test('retrieveKnowledge ranks exact title matches highest', () => {
  const docs = [
    {
      title: 'General Company Bio',
      category: 'Company',
      content: 'We build websites and also offer web design consultations.',
      approved: true,
    },
    {
      title: 'Google Ads and PPC Pricing',
      category: 'Services',
      content: 'PPC management starts from $800/month plus client ad spend.',
      sourceUrl: '/services/google-ads-ppc',
      approved: true,
    },
  ];
  const results = retrieveKnowledge('google ads pricing', docs, 2);
  assert.equal(results[0].title, 'Google Ads and PPC Pricing');
});
