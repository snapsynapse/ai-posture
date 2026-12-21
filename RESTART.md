# Restarting AI Posture

Written 2026-12-19 for whoever picks this project up later, human or agent. It says what state the project was left in, what was removed, and what each kind of restart needs. Nothing here is planned work.

## State at closeout

- Project status: Inactive (repostatus.org) since 2026-12-13: stable and usable, no longer actively developed. Steward: PAICE.work PBC. The repository is public. GitHub archive state is separate from status; once archived, the repository is read-only.
- Specification final at v1.1.1. Site release v1.1.5, which carries estimator engine 1.2.0: a last pass on the pre-assessment made on 2026-12-21, after closeout, without restarting the project.
- https://aiposture.org/ stays online: specification, schemas, criteria, papers, declaration viewer and the browser pre-assessment. It is a static site on GitHub Pages. DNS is at Namecheap, the registrar; the domain left Cloudflare on 2026-12-19 and nothing sits in front of GitHub.
- The only outside service the site calls is PostHog, from the pre-assessment page only.
- There is no API, database or email service.

## Why it stopped, and the bar for restarting

The framework was built to test whether organizations would adopt a shared, weakest-link way of stating AI readiness. Adoption did not follow. Measured use of the pre-assessment from April to December 2026 was about 69 page views and 14 starts, some of them the steward's own tests. The newsletter and email delivery never received a real signup. See `audits/2026-12-18-inactive-closeout-inventory.md`.

`INTENT.md` "Reopen criteria" still governs. A proposal to resume names the beneficiary, the task, the observed need, existing alternatives, the smallest useful application, and the evidence that would justify investment. The expected trigger is demand from Snap Synapse consulting work.

## Level 0: use it without restarting anything

Most uses need no restart.

- The specification, question bank, likelihood tables and rubric are CC BY 4.0. The code is MIT. Anyone, including Snap Synapse, can use, cite, teach from and adapt them with attribution. Stewardship does not need to move.
- The pre-assessment works as client intake as it stands: the person completes it in a browser and downloads, copies or prints the result. Nothing is submitted. Since v1.1.5 the result carries a date, an optional scope label, the answers given and the evidence the next level requires, so the downloaded JSON or printed page can be read without the session.
- The declaration format and viewer at https://aiposture.org/check/ work for any public declaration.

Try this level first. If a few real conversations use the model and want more, that is the evidence the reopen criteria ask for.

## Level 1: resume maintaining the site

Needed to change anything on aiposture.org.

1. If the repository is archived on GitHub, unarchive it in its settings. Archived repositories cannot take pushes or run Actions, so no deploy is possible while archived.
2. Check the toolchain: Node 26 and Python 3.12 are what CI uses. The repo root has no npm dependencies.
3. Run the suites and the build from `README.md` "Build". The Worker suite still runs from `worker/` and needs `npm install` there; see the advisory note under Level 2 first.
4. Publishing: since 2026-12-21 the Pages source is "Deploy from a branch", `main` at `/docs`. A push to main starts GitHub's `pages-build-deployment` run, which publishes `docs/` as committed. Until 2026-12-21 a required reviewer on the `github-pages` environment held each deploy for approval; that rule was removed the same day, so a push or merge to main now publishes without a pause, and only the `main` branch may deploy. main has no required checks, so a red test run does not stop a publish. `.github/workflows/pages.yml` only runs the test suites; its `deploy` job was removed on 2026-12-21. To publish through a workflow again, restore that job from commit `1efc546` and set the source back to "GitHub Actions" in Settings, Pages. Changing the source in either direction drops the published site until the next build under the new source, so start one straight away.
5. Update the status copy that says the project is Inactive: homepage `#project-status` and byline, the pre-assessment header, `docs/llms.txt`, `README.md`, `PROJECT_CONTEXT.md`, `CLAUDE.md`, the README badge and the `INTENT.md` status line. The badge and the status line change in one commit.
6. Decide the steward declaration. It is marked historical with a passed review date. Either leave it, or review the three levels again and reissue with a new date. Keep `ai-posture.json`, `docs/.well-known/ai-posture.json`, the homepage summary, `docs/declaration/` and `docs/llms.txt` aligned; `tests/steward-declaration.test.js` enforces part of that.

Things that keep working without anyone touching them, and the bills behind them: the `aiposture.org` domain registration and DNS (Namecheap, yearly), Namecheap email forwarding for the domain, GitHub Pages (free, including its HTTPS certificate), the PostHog project named "AI Posture" (free tier). If the domain lapses the site goes down.

## Level 2: bring back email features

Only if a concrete need appears. Everything below was removed in December 2026 and must be created again.

Removed, outside the repository:
- Cloudflare Worker `ai-posture-worker` and its custom domain `api.aiposture.org`.
- Cloudflare D1 database `ai_posture`. It held only test records.
- Resend API key and sending domain for `aiposture.org`, and three DNS records: MX and TXT on `send`, TXT on `resend._domainkey`.
- The Cloudflare zone for `aiposture.org`. DNS moved back to Namecheap BasicDNS on 2026-12-19 with the standard GitHub Pages records. A Worker on `api.aiposture.org` needs the domain on Cloudflare again, or a different host.

Removed, in the repository:
- The newsletter form and script in `docs/index.html`.
- The delivery form in `docs/assess/js/app.js` and its styles in `docs/assess/index.html`.
- The `email_captured` and `delivery_requested` analytics events.
- The privacy and terms text covering collection, retention and subscriptions.

The last commit that still contains all of it is `5b9377e` (2026-12-12). Its privacy and terms pages are the v0.2.0 drafts, which were never published.

Kept: `worker/` holds the hardened Worker source, schema and tests from the October 2026 security review. That version was merged and never deployed. The deployed version was the older May 2026 code.

To rebuild:
1. Update Wrangler in `worker/` first. The lockfile pins `ws` 8.21.0 through Miniflare, which is affected by GHSA-37g9-w4hg-h9qr (fixed in 8.23.0). It is a development dependency and never ran in production, but do not start `wrangler dev` on the pinned version.
2. Create a D1 database and apply `worker/schema.sql`. It includes the `mail_cooldown` table the hardened code needs. Put the new database ID in `worker/wrangler.toml`.
3. Create a Resend sending domain, add the DNS records Resend issues, and store the key with `wrangler secret put RESEND_API_KEY`. The key also keys the recipient cooldown hashes.
4. Deploy the Worker and attach `api.aiposture.org`. The domain is no longer on Cloudflare, so move DNS there first or choose another host.
5. Restore the forms and events from `5b9377e`, and rewrite the privacy and terms pages before any collection starts. `CONTRIBUTING.md` requires notices to match behavior.
6. Close the known gap before promising retention again: no purge job ever existed for the three-year limit, and deletion requests needed manual database access.
7. `audits/2026-10-27-privacy-and-rollout-plan.md` has the cutover order and guarded command blocks written for the hardened version. Its provider identifiers are stale.

## Open items left as they were

- Pre-assessment likelihood tables are expert-elicited and were never recalibrated. The "first 100 completions" trigger in `INTENT.md` was not reached. In v1.1.5 the top answer options were reworded to name showable evidence and a baseline rule was added, with the tables left as elicited; any recalibration starts from that wording.
- The project record video was re-cut on 2026-12-21 to show the v1.1.5 estimator. The homepage plays whatever sits at position 19 of the "for the record" playlist, and the README links the homepage player, so a re-cut is swapped on YouTube with no link to change. The homepage's stated length, transcript and fallback `data-video-id` describe the cut it shipped with and are the only things to update after a re-cut.
- No independent steward. The PAICE Foundation transition was planned and never timed.
- No verification process exists for the `verified` assertion basis; it stays reserved and invalid.
- The V2 backlog in `ROADMAP.md` was never started.
- The assistant guide manifest is anchored to the v1.1.2 release. The guide itself was last reviewed on 2026-09-05: it still declares `status: active` and describes the steward declaration's regulation review as ongoing, which the closeout ended. It was left as published because changing it means a new guide version, hash and immutable release. Read it with `INTENT.md` "Closeout decision" beside it.
- Siteline, the steward's Infrastructure example, has been Unsupported (repostatus.org) since December 2026 and no longer runs scans. `CONTRIBUTING.md` marks its hosted-site assessment step as unavailable. The terms page still links it as a reference product.

## Where the record is

- `INTENT.md`: strategy, the closeout decision, reopen criteria.
- `CHANGELOG.md`: release history, including v1.1.4 (closeout) and v1.1.5 (final estimator pass).
- `audits/`: the October 2026 security review, the rollout plan that was not executed, the November source and runtime reconciliation, and the December closeout inventory.
- `ROADMAP.md`: what shipped and what was deferred.
