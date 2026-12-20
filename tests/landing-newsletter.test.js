const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// The newsletter was retired in December 2026. These checks keep the landing
// page free of signup, outside calls and stale notices.
const ROOT = path.join(__dirname, '..');
const HOME = fs.readFileSync(path.join(ROOT, 'docs/index.html'), 'utf8');
const PRIVACY = fs.readFileSync(path.join(ROOT, 'docs/privacy/index.html'), 'utf8');
const TERMS = fs.readFileSync(path.join(ROOT, 'docs/terms/index.html'), 'utf8');

test('landing page has no signup form or email field', () => {
  assert.doesNotMatch(HOME, /<form|<input|type="email"|id="newsletter/);
  assert.doesNotMatch(HOME, /Subscribe/);
});

test('landing page makes no API, storage or analytics call', () => {
  assert.doesNotMatch(HOME, /fetch\(|XMLHttpRequest|sendBeacon/);
  assert.doesNotMatch(HOME, /api\.aiposture\.org|api\.github\.com|\/api\/newsletter/);
  assert.doesNotMatch(HOME, /sessionStorage|localStorage|posthog|email_captured/);
});

test('landing page states the project status and why', () => {
  assert.match(HOME, /<section id="project-status"/);
  assert.match(HOME, /Project status: development has ended/);
  assert.match(HOME, /<time datetime="2026-12-13">December 13, 2026<\/time>/);
  assert.match(HOME, /no longer collects email addresses or stores assessment results/);
  assert.match(HOME, /<section id="project-status"[\s\S]*?href="\/privacy\/"[\s\S]*?<\/section>/);
});

test('privacy policy describes the newsletter as retired, with a contact path', () => {
  assert.match(PRIVACY, /newsletter signup on the landing page/);
  assert.match(PRIVACY, /Both features have been shut down/);
  assert.match(PRIVACY, /No newsletter was ever sent/);
  assert.match(PRIVACY, /privacy@paice\.work/);
  assert.doesNotMatch(PRIVACY, /double opt-in|To unsubscribe|substack/i);
});

test('terms name current providers and retire the newsletter section', () => {
  assert.match(TERMS, /GitHub Pages/);
  assert.doesNotMatch(TERMS, /Cloudflare/);
  assert.match(TERMS, /PostHog/);
  assert.match(TERMS, /12\. Retired email features/);
  assert.match(TERMS, /There is no API, database or email service behind this site/);
  assert.doesNotMatch(TERMS, /Resend|Workers and D1|substack|double opt-in/i);
});

test('privacy and terms identify the revised notice without implying it is already published', () => {
  for (const page of [PRIVACY, TERMS]) {
    assert.match(page, /<span class="version">v0\.3\.1<\/span>/);
    assert.match(page, /Effective on publication/);
  }
});
