# Source and runtime reconciliation

Date: 2026-11-30, America/Denver. Branch `docs/runtime-reconciliation-2026-11-30` from `origin/main` at `a7e541b50030aa3d3d985f6ea4e84803cbe17fdd` (PR #1 merge). Scope: read-only comparison of merged source against observed GitHub Pages, public site and Worker state. Documentation-only correction of stale descriptions. No deployment approval, Worker deployment, schema application, settings change, review-date renewal, vector-level change or attestation was performed.

Earlier dated audits in this directory remain historical checkpoints. Where they describe the workflow as unpushed or Pages as legacy branch publication, this record supersedes the current-state reading, not the dated evidence.

## Observations

| Item | Observed 2026-11-30 | Source of evidence |
|---|---|---|
| Merge | PR #1 merged into main as `a7e541b`. Branch `security/black-october-npm-audit` is fully contained in main. | `git log origin/main` |
| CI test job | Run 40467002700 on `a7e541b`: `test` succeeded. | `gh run view` |
| Pages deploy job | Same run: `deploy` concluded `failure`. Deployment status moved from `waiting` (2026-10-27) to `failure` (2026-11-26), consistent with the required-reviewer approval expiring unapproved. No log is retained for the job. | GitHub deployments and statuses API |
| Pages publication source | `build_type: workflow`. The legacy main `/docs` branch publication described in 2026-10-26 audits is no longer the reported build type. `https_enforced: false` (provider setting, not a statement about the Cloudflare edge). | `GET /repos/.../pages` |
| Pages environment gate | `github-pages` environment has a custom branch policy and a required reviewer (`snapsynapse`). | `GET /repos/.../environments/github-pages` |
| Main required checks | Repository rulesets for main: empty. Classic branch protection: unreadable with the available token (HTTP 403); unverified. | GitHub rules API |
| Live site | Last successful Pages deployment is `ae13413` (2026-10-11). Live `/privacy/` matches `ae13413` source apart from Cloudflare email obfuscation, and differs from `a7e541b`. Merged privacy and terms changes are therefore not published. Homepage shows spec v1.1.1. | `curl` against https://aiposture.org/ and `git show` |
| Worker liveness | `https://api.aiposture.org/healthz` returns `200 {"ok":true}`. The handler is identical in old and merged source, so this does not identify the deployed revision. | `curl` |
| Worker revision | Unverified. Wrangler authentication expired; no authenticated read was possible. Last authenticated observation (2026-10-27): version `64243110-2e25-4db9-9ee6-2ec070d0e0a1` at 100%. | `audits/2026-10-27-rollout-state.json` |
| D1 schema | Unverified. Last authenticated observation (2026-10-27): three legacy tables present, `mail_cooldown` absent. | `audits/2026-10-27-rollout-state.json` |

## Interpretation

The Pages hold is intact. Merged privacy copy describes the hardened Worker delivery behavior, which has not been confirmed as deployed. Publishing Pages before Worker activation would make the public privacy page describe behavior that is not running. The expired approval leaves the live site consistent with the last verified Worker state.

Rollout order and gates in `audits/2026-10-27-privacy-and-rollout-plan.md` still govern. The `merge` step in `audits/2026-10-27-rollout-state.json` is now complete by PR #1. `pages_approval` lapsed without approval; a future publication needs a fresh run or re-run and a fresh approval. All other steps keep their recorded status.

## Remaining unverified

- Deployed Worker revision and D1 schema: refresh with an authenticated read-only Wrangler session before any rollout step.
- Classic branch protection on main.
- Whether a Pages re-run should use the existing run or a new main push: decide at rollout time.

## Not changed

Declaration profile 1/3/1 and review date 2026-12-05. Spec v1.1.1, site v1.1.3. Maintenance-only operating posture per `INTENT.md`.
