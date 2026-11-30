# CLAUDE.md — ai-posture

Agent guidance for working in this repository. Read this before making changes.

## Purpose

AI Posture is an open framework/specification (the "Aggregated Intelligence Posture"
model) for understanding and communicating AI readiness across three vectors —
People, Infrastructure, Regulation — bounded by the weakest ("minimum-vector" rule).

Existing implementation, maintained but not under active product development: a static
spec site, an experimental client-side Bayesian pre-assessment, and a small Cloudflare
Worker backend. Since 2026-09-22 AI Posture is a supporting framework in the PAICE
portfolio, not a standalone product bet. See `INTENT.md` "Operating posture" and
"Reopen criteria" before proposing new product work.

Canonical site: https://aiposture.org/
Repo: https://github.com/snapsynapse/ai-posture (steward: PAICE.work PBC)

## Status

The published specification is v1.1.1. Check `SPEC.md` and `CHANGELOG.md` for
version and release history; inspect Git for current checkout and remote state.
`ROADMAP.md` tracks remaining work. The steward declaration is owner approved; delivery and outreach remain separate
from local preparation. Site release v1.1.3 retains specification v1.1.1.

## Tech stack

- No framework. Static HTML/CSS/JS site under `docs/` (GitHub Pages root), plain
  Node.js build scripts (no bundler, no npm dependencies at repo root).
- `worker/` — a separate Cloudflare Worker (Wrangler, `type: module`) for newsletter
  signup (Resend, double opt-in) and assessment-artifact delivery, backed by D1.
- Tests: Node's built-in `node --test` (no Jest/Mocha).
- CI: `.github/workflows/pages.yml` runs Node 26 and Python 3.12 tests for pull
  requests and main pushes. Its main-only Pages deployment depends on root, Worker
  and SHACL runtime suites and on required-reviewer approval in the `github-pages`
  environment. See README for SHACL test setup. Pages reports `build_type: workflow`
  as of 2026-11-30; main has no ruleset-required checks. See
  `audits/2026-11-30-source-runtime-reconciliation.md` for current source versus
  runtime state.

## Directory layout

- `SPEC.md` — normative specification (YAML frontmatter + Markdown body). Source of truth.
- `INTENT.md` — standards-level strategy: stewardship principles, vector admission
  criteria, recalibration gates, contribution norms.
- `archive/PRD.md` — archived pre-assessment PRD (question bank, likelihood tables,
  rubric tables, runtime flow); historical, superseded at v1.0.0.
- `CONTRIBUTING.md` — contribution boundaries and verification guidance.
- `CHANGELOG.md` — spec and PRD change log.
- `scripts/build-spec.js` — generates `docs/spec/index.html` from `SPEC.md`.
- `scripts/build-criteria.js` — generates criteria-related site artifacts.
- `scripts/validate.js` — validates a declaration or EARL report against schema.
- `docs/` — canonical site source (GitHub Pages root: html, spec, assess, check,
  crosswalk, schema, papers, privacy, research, terms, sitemap, robots, llms.txt).
- `docs/spec/` — generated from `SPEC.md`; do not hand-edit, regenerate with `npm run build`.
- `docs/assess/` — client-side Bayesian adaptive self-assessment (pre-assessment tool).
- `docs/research/` — non-normative design basis, validation backlog, stress tests,
  adjacent-framework crosswalk.
- `tests/` — regression, engine, and data-contract tests for the assessment flow,
  declaration/EARL schemas, and site metadata.
- `worker/` — Cloudflare Worker backend (`src/`, `schema.sql`, `wrangler.toml`),
  its own `package.json` and `tests/`.
- `.claude/skills/canonical-spec-page/PROJECT_CONTEXT.md` — skill-scoped config for
  the `canonical-spec-page` skill; distinct from the repo-root `PROJECT_CONTEXT.md`.

## Conventions

- Spec changes: edit `SPEC.md` (bump `version`/`status`/`last_modified` in frontmatter),
  regenerate with `npm run build`, commit `SPEC.md` and `docs/spec/index.html` together,
  and update `CHANGELOG.md` for public standards language, scoring, metadata, or
  artifact-shape changes.
- Do not imply certification, legal advice, audit output, or a compliance guarantee.
- Do not make reference implementations mandatory in spec language.
- Do not replace minimum-vector aggregation with averaging without a spec issue and
  version decision.
- Do not add analytics, retained records, email delivery, or new data collection
  without matching privacy/terms updates.
- New vectors are admitted only against the published admission criteria in
  `INTENT.md` / `SPEC.md` (externally observable artifact, distinct actor-class,
  independent variation, independent constraint under weakest-link).
- Analytics: PostHog in cookie-less mode only — no autocapture, no session
  recording, no cross-session stitching; event payloads carry question IDs and
  aggregate outcomes, never answer content.

## Build / test (from docs — do not execute without explicit instruction)

Repo root:
```
npm run build   # node scripts/build-spec.js && node scripts/build-criteria.js
npm test        # node --test
node scripts/validate.js declaration path/to/ai-posture.json
node scripts/validate.js earl path/to/report.jsonld
```

Worker (`worker/`):
```
npm install
cp .dev.vars.example .dev.vars   # fill in RESEND_API_KEY
npm run db:apply:local           # creates local D1
npm run dev                      # wrangler dev on localhost:8787
npm test                         # node --test
```

## Outstanding / known gaps

- Merged PR #1 source (hardened Worker delivery, matching privacy and terms copy)
  is not live. The 2026-10-27 Pages deploy approval expired unapproved; the site
  still serves the 2026-10-11 build, and Worker revision and D1 schema are
  unverified since 2026-10-27. Pages publication waits for Worker activation per
  `audits/2026-10-27-privacy-and-rollout-plan.md`. See
  `audits/2026-11-30-source-runtime-reconciliation.md`.
- Recalibration of pre-assessment likelihood tables triggers at "first 100
  completions" and annually thereafter (see `INTENT.md`). Passive since 2026-09-22;
  do not drive completions to reach it.
- Governance transition to an independent steward (PAICE Foundation) is planned but
  not yet timed.

## Steward declaration updates

Keep `docs/.well-known/ai-posture.json`, the homepage summary, `docs/declaration/`, and discovery links aligned. The approved profile is 1/3/1, next review 2026-12-05. Regulation describes ongoing applicability review through EveryAILaw and the PAICE Legal Graph; do not imply a permanently complete legal map. Public evidence of activity does not itself raise a vector level. Record approval and delivery separately in `docs/research/self-declaration-readiness.md`.
