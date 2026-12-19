const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Email delivery of the estimate was retired in December 2026. These checks
// keep it retired: no form, no API call, no stored address, accurate notices.
const ROOT = path.join(__dirname, '..');
const APP = fs.readFileSync(path.join(ROOT, 'docs/assess/js/app.js'), 'utf8');
const ASSESS_HTML = fs.readFileSync(path.join(ROOT, 'docs/assess/index.html'), 'utf8');
const PRIVACY = fs.readFileSync(path.join(ROOT, 'docs/privacy/index.html'), 'utf8');
const TERMS = fs.readFileSync(path.join(ROOT, 'docs/terms/index.html'), 'utf8');

test('assess app has no delivery form, API call or delivery event', () => {
  assert.doesNotMatch(APP, /buildDeliveryForm|\/api\/|api\.aiposture\.org|localhost:8787/);
  assert.doesNotMatch(APP, /delivery_requested|email_captured/);
  assert.doesNotMatch(APP, /type: 'email'|EMAIL_RE/);
});

test('assess app never stores an email address and clears the retired key', () => {
  assert.doesNotMatch(APP, /sessionStorage\.(setItem|getItem)\('aiposture\.newsletter\.email'/);
  assert.match(APP, /sessionStorage\.removeItem\('aiposture\.newsletter\.email'\)/);
});

test('assess app keeps the local export paths', () => {
  assert.match(APP, /function downloadJsonArtifact\(\)/);
  assert.match(APP, /copyTextReport/);
  assert.match(APP, /printResult/);
});

test('assess page carries no delivery styles and states the project status', () => {
  assert.doesNotMatch(ASSESS_HTML, /\.delivery/);
  assert.match(ASSESS_HTML, /Development of AI Posture ended in December 2026/);
  assert.match(ASSESS_HTML, /results are not stored or emailed/);
});

test('privacy policy describes delivery as retired and makes no live storage promise', () => {
  assert.match(PRIVACY, /Retired services and past data/);
  assert.match(PRIVACY, /found only test records created by the operator/);
  assert.match(PRIVACY, /no longer collects email addresses and no longer stores assessment results/);
  assert.doesNotMatch(PRIVACY, /Retention is three years|we store a per-run record|If you request email delivery/);
  assert.doesNotMatch(PRIVACY, /<code>delivery_requested<\/code>|<code>email_captured<\/code>/);
  assert.match(PRIVACY, /privacy@paice\.work/);
});

test('privacy and terms distinguish preparation from publication', () => {
  for (const page of [PRIVACY, TERMS]) {
    assert.match(page, /Revision prepared <time/);
    assert.match(page, /Effective on publication/);
  }
  assert.match(TERMS, /Email delivery of the JSON artifact was retired in December 2026/);
});

test('PRIV-R2 terms prohibit extracting personal data without denying its existence', () => {
  assert.match(TERMS, /<li>Reverse-engineer the service to extract personal data about other users\.<\/li>/);
  assert.doesNotMatch(TERMS, /no such data exists|does not collect personal data during the flow/);
});
