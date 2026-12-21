# CLAUDE.md — ai-posture

Agent guidance for working in this repository. Read this before making changes.

## Purpose

AI Posture is an open framework/specification (the "Aggregated Intelligence Posture"
model) for understanding and communicating AI readiness across three vectors —
People, Infrastructure, Regulation — bounded by the weakest ("minimum-vector" rule).

Project status is Inactive (repostatus.org) since 2026-12-13: stable and usable, no
longer actively developed. Describe repo state only in repostatus.org terms; GitHub
archive state is a separate fact. The site stays online as a reference: a static spec site and an experimental client-side Bayesian
pre-assessment. There is no backend. The newsletter and email delivery were retired in
December 2026; `worker/` is undeployed reference source. Read `INTENT.md` "Closeout
decision" and "Reopen criteria", and `RESTART.md`, before proposing any work.

Canonical site: https://aiposture.org/
Repo: https://github.com/snapsynapse/ai-posture (steward: PAICE.work PBC)

## Status

The specification is final at v1.1.1. Site release v1.1.5 retains specification
v1.1.1 and carries estimator engine 1.2.0 (baseline-first flow, baseline rule,
visible confidence; see `CHANGELOG.md`). Check `SPEC.md` and `CHANGELOG.md` for release history; inspect Git for
checkout and remote state. Once archived on GitHub, the repository takes no pushes and
runs no Actions: unarchive first. The steward declaration is historical and is not reissued.

## Tech stack

- No framework. Static HTML/CSS/JS site under `docs/` (GitHub Pages root), plain
  Node.js build scripts (no bundler, no npm dependencies at repo root).
- `worker/` — retired, undeployed Cloudflare Worker source (Wrangler, `type: module`)
  for the former newsletter signup and artifact delivery. Its tests still run in CI.
- Tests: Node's built-in `node --test` (no Jest/Mocha).
- CI: `.github/workflows/pages.yml` runs Node 26 and Python 3.12 tests for pull
  requests and main pushes: root, Worker and SHACL runtime suites. It deploys
  nothing. See README for SHACL test setup. Since 2026-12-21 the Pages source is
  "Deploy from a branch", `main` at `/docs` (`build_type: legacy`): the site is
  published by GitHub's `pages-build-deployment` run. The required-reviewer rule
  on the `github-pages` environment was removed on 2026-12-21, so nothing waits for
  approval: a push or merge to main publishes within minutes. main has no
  ruleset-required checks, so a push publishes whether or not the tests pass. See
  the 2026-12-21 addenda in `audits/2026-12-18-inactive-closeout-inventory.md`.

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
- Analytics: PostHog on the pre-assessment page only, in cookie-less mode — no autocapture, no session
  recording, no cross-session stitching; event payloads carry question IDs and
  aggregate outcomes, never answer content. It does not start from a local copy
  (localhost, loopback, `*.localhost`, file path), so local runs and recordings are safe.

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

- Recalibration of pre-assessment likelihood tables never happened; the "first 100
  completions" trigger was not reached. Do not drive completions to reach it.
  Engine 1.2.0 (v1.1.5) changed stopping and reporting rules and reworded the top
  answer options without touching the tables, so the tables now fit the wording less
  well than when elicited.
- No retention purge job ever existed for the retired email features. Close that gap
  before any restart promises retention again (see `RESTART.md` Level 2).
- `worker/` tooling pins `ws` 8.21.0 (GHSA-37g9-w4hg-h9qr). Update Wrangler before
  running `wrangler dev`.
- No independent steward; the PAICE Foundation transition was never timed.
- Earlier audits in `audits/` describe a hardened mail rollout that was superseded by
  retirement. `audits/2026-12-18-inactive-closeout-inventory.md` is the current record.

## Steward declaration

Historical. Do not change `docs/.well-known/ai-posture.json` or its root mirror, roll
the review date forward, or alter the 1/3/1 profile. The homepage summary,
`docs/declaration/`, README and `docs/llms.txt` label it a historical, stale
declaration. A reissue is a restart decision for the owner (see `RESTART.md` Level 1).
