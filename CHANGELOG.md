# Changelog

## Unreleased

Documentation pass, 2026-12-21. No behaviour, scoring, schema, analytics, privacy-notice or terms change.

- Homepage: the estimator section says its tables were never calibrated, matching the pre-assessment page, and says no name or email is collected in place of "No personal identifiers", matching llms.txt and the privacy notice. Structured data `dateModified` moves to 2026-12-21.
- llms.txt states the site release, v1.1.5.
- README, PROJECT_CONTEXT and CONTRIBUTING note that Siteline has been Unsupported since December 2026 and no longer runs scans; CONTRIBUTING marks its hosted-site assessment step as unavailable. README notes that analytics does not start from a local copy.
- RESTART lists two open items: the assistant guide still reads as active and describes an ongoing declaration review, and the terms page still links Siteline as a reference product.
- Source comments in the estimator no longer use the retired abbreviation for the framework's name.
- Record video: the homepage keeps a fallback video id again, `data-video-id`, set to the re-cut placed at playlist position 19 on 2026-12-21. v1.1.5 had removed it; it is restored to match the retired-page convention used across the portfolio's record pages. The player still follows the playlist position, so a re-cut needs no change for normal playback; the fallback applies only when YouTube's player script does not load. The recorded date stays removed and the README still links the homepage player.

## v1.1.5 release - 2026-12-21

Estimator engine 1.2.0. A final pass on the experimental pre-assessment, made after the v1.1.4 closeout release by owner decision. The project stays Inactive; this is not a restart. No change to the normative specification (v1.1.1), the likelihood tables, the priors, the rubric or minimum-vector aggregation. Question text is unchanged; the question bank gains explanatory help text and reworded top answer options (bank version 1.1.0). This is a stopping-rule, reporting-rule and disclosure change, not a recalibration; the tables remain expert-elicited and uncalibrated.

- Baseline first: each in-scope vector opens with its baseline question (I1, R1 or P1). Under engine 1.1.0 two top answers (I3 and I5, or P3 and P4) reported Engineering at 0.87 without asking whether a baseline scan or assessment existed.
- Baseline rule: if the baseline answer is anything other than yes (no, in progress, or not sure), the vector closes at once and reports Perceiving (owner decisions, 2026-12-21: cap at Perceiving, applied to every level above it). The rubric makes the baseline the Assessing artifact, so no higher level is reported without it. Such a level is set by rule, not estimated: it carries no probability and is marked `level_basis: baseline_rule`. A draft saved under 1.1.0 can hold other answers ahead of the baseline one; there the posterior is published as computed, the reported level is still Perceiving, and the level the answers pointed at is recorded in `capped_from`. This rule alters reported levels, and therefore the minimum-vector aggregate, for the same answers.
- Minimum evidence: where the baseline is affirmed, at least two further bank answers are required before a vector can close. Under 1.1.0 the opener answer "No written acknowledgment, but people use AI here" closed People with no bank question, and Regulation closed after one answer on about 40% of paths from an uninformative prior.
- Length: from an uninformative prior the expected number of bank questions is about 2.8 for Infrastructure, 2.2 for Regulation and 3.0 for People, against 2.5, 2.1 and 2.5 under 1.1.0.
- Answer options: the top option of each bank question now names evidence that could be shown, for example "Yes, a dated report exists that we could show an outsider today" in place of "Yes, report exists." (owner decision, 2026-12-21). The aim is to reduce optimistic self-report. Option keys, order and count are unchanged. The likelihood tables were elicited against the earlier wording and are not adjusted, so a stricter "yes" is expected to lower estimates by an unknown amount, most of all through the baseline rule. Results are not comparable with those from earlier wording.
- Question help: every bank question shows a one-paragraph "What this means" explaining its terms. The text is explanatory and non-normative. The likelihood tables were elicited without it; clearer questions may shift how people answer.
- Result screen: each vector shows the probability of its reported level, the number of questions asked and the next most likely level. Where the bank is exhausted with no level at 0.70, the vector and the result header are labelled low confidence. The full distribution moved from a hover tooltip to an expandable list reachable by keyboard and touch.
- Level meanings: each vector row states what its level means, and an expandable ladder lists all five levels per vector with the estimated one marked. The wording is the rubric's existing assertions; no new level language.
- Minimum rule: the result says in one sentence that AI Posture is the lowest in-scope vector, not an average, and why.
- Print: the print view opens the level ladder, the distributions and the answers so a printed or saved result is complete, and keeps blocks from splitting across pages.
- Next level: the result lists the evidence the next level requires for each constraining vector, from the existing rubric.
- Scope and date: the result, the copyable summary and the print view carry the date of the estimate. An optional scope label (up to 120 characters) can be typed on the result screen; it fills the existing `scope.label` field, which was always null before. It is kept in the browser with the draft and is not sent to analytics.
- Answers: the result has an expandable list of the answers given, the copyable summary has a compact answers line, and the JSON artifact has an `answers` array. A shared JSON file therefore discloses the answers; the result screen says so. Nothing is transmitted.
- Stated limits: the page header, result screen, copyable summary, JSON artifact and llms.txt say the tables were never calibrated and that a result should be read as accurate to within one level. Replaying the engine against its own tables from an uninformative prior (exact enumeration of every answer path), the exact level is recovered for Integrating and Calibrating in 68% to 78% of runs, and a level within one of the true level in 90% to 100% of runs across all levels. That is an upper bound on accuracy, not a measurement of it. The baseline rule lowers it slightly: the tables assume an organization at Integrating or above answers the baseline question with something other than yes 3% to 8% of the time, and the rule reports those as Perceiving.
- JSON artifact and `estimate-result.schema.json`: optional top-level `calibration_notice` and `answers`, and per vector `confidence`, `low_confidence`, `level_basis`, `answers_conflict`, `capped_from`, `questions_asked` and `next_level`. Artifacts from engines 1.0.0 and 1.1.0 remain valid. The retired Worker's reference validator in `worker/` accepts the same optional fields.
- Saved-answer draft format stays 1.0.0. A draft completed under 1.1.0 may be asked further questions when restored.
- Analytics events and their properties are unchanged. A vector set by the baseline rule is reported to analytics at Perceiving.
- Analytics: the pre-assessment page does not start PostHog when opened from a local copy (localhost, a loopback address, `*.localhost` or a file path), so development, tests and screen recordings send nothing to the live project. Behaviour on aiposture.org is unchanged, and so are the events, their properties and the privacy notice.
- Record video: re-cut on 2026-12-21 to show the estimator; the homepage transcript and stated length (3:37) follow it. The homepage no longer states a recording date or keeps a fallback video id, and the README links the homepage player in place of a YouTube video id, so a later re-cut is swapped at playlist position 19 without changing a link. If YouTube's player script does not load, the plain link to the playlist is restored in place of a single-video embed.
- Layout: the vector label is wider at phone width so "Infrastructure" is no longer clipped.

## v1.1.4 release - 2026-12-21

Closeout release. Development ended 2026-12-13; the repository is to be archived after publication. No normative specification, schema, criteria, scoring, likelihood or aggregation change. Specification remains v1.1.1.

- Retired the newsletter signup and email delivery of estimates. Removed the landing-page form, the result-screen delivery form, the shared email prefill, and every call to `api.aiposture.org`. The estimator's local JSON download, copyable summary and print path are unchanged.
- The Cloudflare Worker, D1 database and Resend sender behind those features are shut down by the steward outside this repository. An operator review found only test records. `worker/` remains as undeployed reference source. The hardened Worker prepared on 2026-10-26 was never deployed.
- Analytics: PostHog stays on the pre-assessment page with its existing controls. `email_captured` and `delivery_requested` are removed from the event allowlist and the privacy notice; neither was ever recorded.
- The homepage no longer reads repository metadata from the GitHub API. It shows a static development-ended date.
- Added a project status section to the homepage and a status line to the pre-assessment page.
- Steward declaration marked historical on the homepage, evidence page, README and llms.txt. The declaration JSON is unchanged; its 2026-12-05 review date has passed and it will not be reissued.
- Privacy policy and terms revised to v0.3.0: retired services and past data described, live retention and subscription promises removed, current providers named. The v0.2.0 notices prepared on 2026-10-27 were never published.
- Hosting: on 2026-12-19 the domain left Cloudflare. DNS is at Namecheap and GitHub Pages serves the site directly. Privacy policy and terms revised to v0.3.1 to name GitHub Pages as the only host; v0.3.0 was live for a few hours and still named Cloudflare. The Cloudflare edge block on AI training crawlers ended with the move, so `robots.txt` is the effective crawler policy.
- llms.txt gains a status section and a narrower privacy statement in place of the blanket "No personal identifiers" claim.
- Record video: the home page and README link the project record video, number 19 in the "for the record" playlist. The home page player loads from YouTube only on click; privacy notice v0.3.1 adds an "Embedded video" section covering it and the existing papers page embed.
- Status wording: repository docs, the site and llms.txt describe project state in repostatus.org terms (Inactive: stable, usable, no longer actively developed) and no longer state that the repository is archived, which is a separate GitHub fact.
- Added SECURITY.md and RESTART.md. INTENT v0.3.0 records the decision; v0.3.1 records the hosting change.
- Publishing: since 2026-12-21 GitHub Pages builds the site from the `main` branch's `docs/` folder, gated by an approval on the `github-pages` environment. The workflow's `deploy` job was removed; `.github/workflows/pages.yml`, renamed "Test", only runs the root, Worker and SHACL suites. HTTPS is enforced with a GitHub-issued certificate.
- ROADMAP, RESTART and the closeout inventory record the final state; ROADMAP items 11 and 14 are closed with the project.
- The assistant guide, its manifest and hash anchor are unchanged.

## Unreleased local security remediation - 2026-10-26

- Corrected R4: SHACL now requires an in-scope aggregate, checks its optional level name and exact constraining-vector set, and rejects aggregate claims on all-N/A reports. Added a pinned, separate SHACL runtime suite with JavaScript comparison and multi-report coverage, required by the prepared CI test job. No specification, site release or Worker version change.
- Resolved precommit findings R1-R3: analytics uses the computation engine version while old drafts retain their format version; valid version 1.0.0 estimates retain delivery compatibility under common semantic checks; initial and resent confirmation emails show their original absolute UTC expiry. Added a captured old adaptive-flow fixture and regression coverage for metadata, delivery, and near-expiry resend behavior. All work remains local for review.
- Prepared the five low findings (SEC-007 through SEC-011): delivery semantic consistency, own-property schema lookup, 24-hour atomic confirmation expiry with renewal, an explicit analytics event allowlist, and a PR/main test job required by the tracked Pages deploy job. Added regression coverage and clean-checkout verification. GitHub Pages legacy source and required-check settings are unchanged and require separate review before eventual publication.
- Prepared fixes for audit SEC-001 through SEC-006, with regression tests. No push, deployment, or production schema change has been performed for this tranche.
- Artifact delivery keeps email only in the active request, sends before storing an anonymous record, and reports post-send storage failures separately. Added rolling recipient cooldowns, pending-token reuse, a shared hourly send budget, and bounded JSON request parsing. The additive `mail_cooldown` schema must be applied before eventual Worker deployment.
- Experimental estimator engine 1.1.0 conditions in-scope priors on levels 1-5, retaining zero only for confirmed N/A. Exported artifacts identify the engine version even when restoring older drafts. Elicited likelihood tables and their relative in-scope prior weights are unchanged; this is a scope-boundary correction, not empirical recalibration. Normative specification v1.1.1, minimum-vector aggregation, and schema shape remain unchanged.
- EARL validation now enforces explicit coherent scope, all-N/A aggregate fields, report provenance, valid subject/assertor/evidence IRIs, and criterion vector/level correspondence. Prepared matching delivery/privacy copy and a local remediation record.

## v1.1.3 release - 2026-09-23

- Reframed public copy framework-first following the 2026-09-22 portfolio disposition: AI Posture is maintained as a supporting framework, not a standalone product. Homepage title, descriptions, structured data, hero, and section copy no longer describe a unified governance or maturity score.
- Homepage primary action now reads the framework; the pre-assessment is labelled an experimental estimator with an uncalibrated-likelihood caveat, on the homepage, the assessment page, and in llms.txt.
- Papers page adds a dated note that the June 2026 whitepaper records the original design rationale.
- Spec page social descriptions drop "One score"; regenerated from the build template. SPEC.md body unchanged.
- Privacy page and ROADMAP now state that analytics loads only on the pre-assessment page, so `email_captured` and landing-page `$pageview` are not recorded. Previously the roadmap said they fired. No change to data collected; not a material change, so the effective date is unchanged.
- Added a non-normative worked example applying the framework to the steward declaration.
- Repo docs (INTENT v0.2.0, README, CLAUDE.md, ROADMAP) aligned to the same posture.
- Site/package release version is 1.1.3; normative specification, declaration schema, criteria, scoring, steward declaration, and assistant guide are unchanged. The assistant guide manifest remains anchored to v1.1.2.

## Unreleased - 2026-09-08

- Added byte-identical root mirrors for the owner-approved AI Posture declaration and assistant-guide manifest, with regression checks enforcing parity with the served `.well-known/` artifacts. No served identity, profile, scoring, or normative specification changes.

## v1.1.2 release - 2026-09-05

- Published the owner-approved steward self-declaration, evidence page, homepage presentation, and discovery links. Profile: People 1, Infrastructure 3, Regulation 1; next review December 5, 2026. Regulatory wording reflects ongoing review through EveryAILaw and the PAICE Legal Graph. No specification, rubric, or scoring changes.
- Corrected stale repository context and consolidated the declaration review into the roadmap and project evidence.
- Added steward declaration/evidence discovery to the framework profile.
- Updated assistant guide to 1.0.1, repaired its archived PRD path, and refreshed both mirrors, manifest, and hash anchor. The manifest anchors the guide to the v1.1.2 release.
- Site/package release version is 1.1.2; normative specification, declaration schema, criteria, and scoring remain at their existing versions.

## v1.1.1 release - 2026-09-01

Removes implicit steward-product routing from normative, machine-readable, and assessment-result surfaces. No scoring rule, likelihood, prior, aggregation rule, declaration shape, or criterion meaning changes.

- Replaced the assessment result's per-vector product links with the published neutral criterion and evidence pages under `/criteria/v1/`.
- Removed duplicate provider-routing metadata from the assessment rubric and added regression coverage that prevents it from returning.
- Reframed the README vectors by artifact class and retained the steward-produced implementations only in a clearly non-normative repository note.
- Removed the homepage's unshipped Posture Maintenance product and protocol promises while retaining current declaration freshness guidance.
- Corrected the normative specification's dead `/implementations/` link to the criterion registry and clarified that implementations are non-normative.
- Advanced the framework profile schema to 1.1.0, added per-vector criterion URLs, and set the compatibility `reference_implementation` fields to `null` so the profile designates no provider.
- Added the Pages `.nojekyll` marker so the framework profile and assistant-guide artifacts under `/.well-known/` are served instead of being omitted from the deployed site.
- Reconciled the evidence-grade research note with the shipped decentralized `/.well-known/ai-posture.json` publication mechanism and reserved `verified` status.
- Prepared the specification, package, landing page, framework profile, LLM summary, generated spec page, and changed sitemap dates for v1.1.1.

## v1.1.0 release - 2026-06-10

Introduces the declaration format: a machine-readable AI Posture assertion at `/.well-known/ai-posture.json`. No scoring rule, likelihood, prior, or aggregation-rule changes.

Spec changes:

- Added normative section "Declaration format" to SPEC.md. Defines the `/.well-known/ai-posture.json` artifact, required and optional fields (`type`, `spec_version`, `generated_at`, `next_review`, `subject`, `assertion_basis`, `aggregate`, `constraining_vectors`, `vectors`, optional `evidence` and per-vector `posterior`), the three `assertion_basis` values (`self-estimate`, `self-assertion`, `verified`), and stale-declaration semantics.
- `verified` is reserved; no verification process is defined in v1.1.

Version alignment:

- Bumped `package.json` 1.0.0 to 1.1.0 and SPEC.md frontmatter v1.0.0 to v1.1.0 (`last_modified` 2026-06-10).
- Published JSON Schema at `docs/schema/declaration/v1/ai-posture-declaration.schema.json` (canonical: https://aiposture.org/schema/declaration/v1/ai-posture-declaration.schema.json).
- Updated `docs/.well-known/ai-posture-framework.json` to add `declaration` block and advance `spec.version` to v1.1.0.
- Updated `docs/llms.txt` spec version reference and added Declaration Schema entry.
- Added Papers nav link to the spec page (generated by `scripts/build-spec.js`).
- ROADMAP Item 10.5 (declaration format): complete.

Wire format (ROADMAP Item 12, EARL):

- Published the AI Posture EARL v0 profile at `docs/schema/earl/v0/`: `context.jsonld`, `shapes.ttl`, `profile.md`, `example.jsonld`. W3C EARL 1.0 vocabulary with `apos:` extension terms; OSCAL projection (Item 13) stays deferred.
- Minted stable criterion IRIs in the `https://aiposture.org/criteria/v1/` namespace (one per vector per level 1-5, 15 total); registry at `docs/criteria/v1/index.json`, generated from `rubric.json`.
- Shipped the zero-dependency reference validator `scripts/validate.js` (MIT) and a worked declaration example at `docs/schema/declaration/v1/example.json`; both wired into `npm test` (`tests/earl-profile.test.js`).
- Extended `docs/.well-known/ai-posture-framework.json` agent resources, `docs/llms.txt`, and `docs/sitemap.xml` to advertise the declaration schema, declaration example, criterion registry, EARL profile, and the `/check/` viewer.
- Proposed Obligation-First linkage for Regulation-vector criteria recorded in `profile.md` as non-normative, pending steward review.
- ROADMAP Item 12 (EARL wire format): complete.

Surfaces:

- Added the declaration viewer at `docs/check/` and the adjacent-framework crosswalk page at `docs/crosswalk/`.
- Refreshed the social card `docs/imgs/og.png` to the vendor-neutral positioning and cache-busted `og:image` references.

## v1.0.0 release - 2026-06-01

First stable release. The specification is promoted from v0.3.2 to v1.0.0, locking the three-vector set (People, Infrastructure, Regulation). No scoring, likelihood, prior, or aggregation-rule changes accompany the promotion; the normative content is the v0.3.2 text declared stable. The pre-assessment product, site, and agent surfaces are aligned to v1.0.0.

Release gate:

- ROADMAP Item 5 (legal copy) complete: counsel gave verbal approval as-is on 2026-05-29. Privacy and terms verified against deployed worker behavior on 2026-06-01.
- ROADMAP Item 6 (Analytics QA) complete (see below).
- ROADMAP Item 3 (native PDF) remains deferred and is explicitly non-blocking for v1.0.0; browser print/save-PDF covers the need.

Version alignment:

- Bumped `package.json` 0.4.1 to 1.0.0 and SPEC.md frontmatter v0.3.2 to v1.0.0 (`last_modified` 2026-06-01, status remains Published).
- Updated the displayed spec version to v1.0.0 across the landing byline, the spec page (title, OG/Twitter cards, JSON-LD `version`, byline), `llms.txt`, and `.well-known/ai-posture-framework.json`. Updated the PRD's related-spec cross-reference.
- Refreshed `sitemap.xml` lastmod to 2026-06-01 for the landing, spec, and framework-descriptor URLs; privacy and terms lastmod track their 2026-05-29 effective date per the legal-page convention.
- INTENT (0.1.1) and PRD (v0.1.2) retain their own document version lines.

Analytics QA (Item 6):

- Audited PostHog init and every event payload: confirmed memory-only persistence, `person_profiles: 'never'`, and no autocapture, session recording, heatmaps, or rage-click detection; verified no event payload carries answer text, email, name, organization, or any direct identifier.
- Reconciled the privacy policy's closed event list against deployed code. Added the previously-undisclosed `$pageview` event (on via `capture_pageview: true`) to the list with a no-identity, no-cross-session note. List now matches the 8 events that actually fire.

Legal copy (Item 5):

- Removed the beta-notice callouts from the privacy and terms pages and the now-unused `.beta-banner` rules and `--amber` CSS variables. Dropped the `draft` suffix from both version badges. Both pages now declare an effective date of 2026-05-29.
- Reworded the terms "Changes to the service" clause from "The pre-assessment is a beta offering" to "provided on an as-is, evolving basis," preserving the change-without-notice provision without the beta framing.
- Corrected stale copy: privacy "deliver artifacts you request (email, when deployed)" and the terms processor line "(when deployed) artifact emails" now reflect that email artifact delivery is live; normalized a `www.cloudflare.com` link to the bare domain.

Documentation hygiene:

- Added `tests/release-hygiene.test.js` guarding the public/agent surfaces against reintroduced beta language, the superseded `v0.3.2`, stale "when deployed" copy, and `www.` URLs, plus a package/spec 1.0.0 pin.
- INTENT bumped 0.1.1 to 0.1.2 with a changelog entry for the v1.0 spec milestone and a note distinguishing the 1.0 stability promotion from recalibration.
- Archived the historical pre-assessment PRD to `archive/PRD.md` (with an `archive/README.md`) and deleted the stale `handoffs/HANDOFF.md` snapshot; all of their open items were already tracked in ROADMAP.md, which is now the source of truth for remaining work. Updated PRD references in README, CONTRIBUTING, INTENT, llms.txt, and the assessment data-file provenance notes.

Papers and media:

- Added a Papers section at `docs/papers/` and a "Papers" nav link across all pages. The page presents the whitepaper *One Number You Can Defend* (design rationale for governance, risk, and compliance leaders) with a description, the five design choices, a PDF download, an embedded YouTube video summary (privacy-enhanced `youtube-nocookie`), and a self-hosted audio overview.
- Published the whitepaper PDF at `/papers/ai-posture-whitepaper-v1.pdf` and the audio overview at `/papers/stop-averaging-your-ai-risks.m4a`. Linked the paper from the landing page, footer, `llms.txt`, and `sitemap.xml`.
- Added an *Aggregated Intelligence* executive-brief companion entry that links out to its canonical home on PAICE.foundation rather than re-hosting it, keeping the site scoped to AI Posture and preserving the standard's neutrality.
- Local whitepaper sources (`papers/`, legacy `whitepaper/`) are now git-ignored; only the published assets under `docs/papers/` are tracked.
- Added `tests/papers.test.js` (paper assets exist, page wires them, nav link present on every page, companion link points to the canonical brief URL) and extended `site-metadata.test.js` to include the papers page in assistant-guide discovery.

## v0.4.1 hardening release - 2026-05-30

Patch hardening release. No scoring, likelihood, prior, aggregation-rule, or spec changes. SPEC.md remains at v0.3.2.

- Replaced permissive artifact-delivery payload checks with strict server-side validation matching the published estimate-result schema shape.
- Added regression coverage for spoofed type strings, wrong source URLs, missing estimate notices, HTML-like level names, malformed vectors, malformed posteriors, duplicate constraining vectors, and runtime-generated artifact compatibility.
- Corrected public metadata drift for the May 28 assessment, privacy, and terms changes in `docs/sitemap.xml`.
- Corrected stale privacy and terms copy around live on-request JSON artifact delivery.
- Restored release integrity expectations for the GuideCheck assistant-guide manifest by publishing the missing immutable `assistant-guide-v1.0.0` release before the v0.4.1 release.

## v0.4.0 release - 2026-05-28

Minor release. Adds the first server-side surface to the project: a Cloudflare Worker backend at `api.aiposture.org` (with D1 storage and Resend transactional email) that powers newsletter signup, double opt-in, and email delivery of the JSON estimate artifact. No scoring, likelihood, prior, aggregation-rule, or spec changes. SPEC.md remains at v0.3.2.

- Bumped package.json to 0.4.0.
- Shipped ROADMAP Items 1, 2, and 4. Item 3 (PDF email delivery) remains deferred.
- See the per-feature sections below for the detail trail of this release.

## artifact email delivery + result email field - 2026-05-28

Non-normative product change. No scoring, likelihood, prior, aggregation-rule, or spec changes.

- Shipped ROADMAP Items 2 and 4: optional artifact delivery backend (JSON only) and result-screen email field.
- Added `worker/src/deliver.js` and the `POST /api/deliver` route. Validates payload shape, rate-limits per IP, stores the record in D1 `assessments` under a 256-bit opaque run ID, sends the JSON artifact as a Resend attachment, then nulls the email column and stamps `delivered_at`. Delivery failures remove the partial record entirely.
- Added the `assessments` table to `worker/schema.sql`.
- Result screen now includes an "Email me this estimate" form. Prefills from the landing-page newsletter sessionStorage key when present. Newsletter opt-in and artifact delivery remain separate endpoints.
- Privacy policy updated: completed-assessment record description, email delivery description, current-status notice. PostHog event list now includes `delivery_requested`. Effective date bumped to 2026-05-28.
- Terms of service effective date bumped to 2026-05-28.
- ROADMAP Items 2 and 4 marked shipped; PDF email delivery remains under Item 3 (deferred); per-run self-serve deletion endpoint and three-year retention purge documented as open future work.
- Tests added for delivery validation and the result-screen surface.

## newsletter capture - 2026-05-27

Non-normative product change. No scoring, likelihood, prior, aggregation-rule, or spec changes.

- Shipped the landing-page newsletter capture (ROADMAP Item 1). Double opt-in, no cookies.
- Added `worker/` Cloudflare Worker backend with two endpoints: `POST /api/newsletter` and `GET /api/newsletter/confirm`. Hosted at `api.aiposture.org`.
- Added Cloudflare D1 database `ai_posture` with a `newsletter` table.
- Resend (`noreply@aiposture.org`) sends confirmation emails. DKIM, SPF, and DMARC configured on the new Cloudflare-hosted DNS zone for aiposture.org.
- Moved aiposture.org authoritative DNS from Namecheap to Cloudflare to support Workers routing on the same domain.
- Privacy policy: replaced the Substack-only newsletter section with an AI Posture subscription disclosure (Resend as processor, deletion via privacy@paice.work, double opt-in). Effective date bumped to 2026-05-27.
- Terms of service: added §11 third-party processors paragraph (Cloudflare and Resend) and a new §12 covering the AI Posture newsletter. Renumbered subsequent sections. Effective date bumped to 2026-05-27.
- ROADMAP Item 1 marked shipped; Items 2 and 4 unchanged.

## wire-format decision - 2026-05-27

Non-normative decision log. No scoring, likelihood, prior, aggregation-rule, or spec changes.

- Decided W3C EARL 1.0 as the primary wire format for verified per-vector assessments produced by reference implementations. OSCAL Assessment Results 1.1.2 is retained as a deferred projection target, not a primary format.
- Added `docs/research/wire-format-earl.md` documenting the decision, alternatives considered, adoption considerations, open questions, and revision triggers.
- Added ROADMAP items 12 (EARL profile authoring for v1.1), 13 (OSCAL projection, deferred with explicit re-open triggers), and 14 (AI-regulator format alignment watch).
- Renumbered prior ROADMAP items: Recalibration gates 12 to 15 and 13 to 16; V2 backlog 14 to 17, 15 to 18, 16 to 19, 17 to 20, and 18 to 21.
- Linked the new research note from `README.md` and `docs/research/README.md`.
- Added `handoffs/` to `.gitignore` so future session handoff folders stay local.
- Pre-assessment estimate output is unchanged. The EARL profile concerns verified assessments only.

## v0.3.2 spec + agent surfaces - 2026-05-27

Patch release. Non-normative support material, contribution surfaces, and machine-readable artifacts for framework positioning and validation. No scoring, likelihood, prior, or aggregation-rule changes.

- Bumped SPEC.md to v0.3.2, PRD.md to v0.1.2, and package.json to 0.3.2.
- Added `docs/research/README.md` as the research notes index.
- Added `docs/research/design-basis-open-questions.md` to document design assumptions, open questions, and revision triggers.
- Added `docs/research/validation-backlog.md` to turn framework assumptions into testable validation questions.
- Added `docs/research/weakest-link-stress-tests.md` to pressure-test minimum-vector aggregation and shared level semantics.
- Added `docs/research/adjacent-framework-crosswalk.md` to clarify how AI Posture relates to governance, risk, compliance, maturity, and behavior-change models.
- Added `docs/.well-known/ai-posture-framework.json` as a machine-readable framework profile.
- Added `docs/assess/schema/estimate-result.schema.json` for downloadable estimate artifacts.
- Extended downloadable estimate artifacts with scope and per-vector evidence checklist fields.
- Added `CONTRIBUTING.md` and issue templates for spec changes, vector proposals, validation findings, and terminology feedback.
- Added framework profile and estimate schema discovery from `docs/llms.txt` and `docs/sitemap.xml`.
- Linked the research notes from `README.md` and marked the related ROADMAP items complete.
- Added `HANDOFF.md` to `.gitignore` and removed it from the tracked index so future handoff notes remain local.

## GuideCheck adoption - 2026-05-25

Assistant-facing instruction surface update. No scoring, likelihood, prior, or aggregation-rule changes.

- Added a GuideCheck Human-Verifiable Assistant Guide artifact at `docs/.well-known/assistant-guide.txt`.
- Added a Level 4 sidecar manifest at `docs/.well-known/assistant-guide-manifest.json`.
- Added a repository hash anchor at `assistant-guide.sha256`.
- Added a byte-identical repository-root mirror at `assistant-guide.txt` for source review.
- Added assistant-guide discovery from all public HTML page heads, footers, `docs/llms.txt`, and `docs/sitemap.xml`.
- Corrected stale `docs/llms.txt` spec version and Level 0 terminology.
- Documented the adoption in `README.md`, `HANDOFF.md`, and standards-level `INTENT.md`.
- Added metadata evals for assistant-guide discovery, manifest integrity, byte-profile limits, and `llms.txt` terminology drift.

## v0.3.1 spec + roadmap + result artifacts - 2026-05-14

Patch release. No scoring, likelihood, prior, or aggregation-rule changes.

- Added `ROADMAP.md` with remaining v1 work, operational follow-up, recalibration gates, and v2 backlog.
- Added roadmap items for design-basis documentation, public validation backlog, weakest-link stress tests, and adjacent-framework crosswalk.
- Added result-page verification handoff links and local artifacts: copyable summary, downloadable JSON estimate, and browser print/save-PDF path.
- Added metadata evals to prevent homepage/spec version drift and verify the homepage repo-updated date wiring.
- Updated homepage version and metadata from v0.2.0/v0.3.0 drift to v0.3.1.
- Fixed reporting-format scorecard alignment in the homepage and generated spec page.
- Updated `HANDOFF.md` to reflect live OG image, local artifact path, and result-page analytics events.

## result artifacts + handoff links - 2026-05-14

Pre-assessment result-page progress against the v1 roadmap.

- Added verification handoff links for People, Infrastructure, Regulation, and generic assessor fallback.
- Added local result artifacts: copyable plain-text summary, downloadable JSON estimate, and browser print/save-PDF path.
- Added `handoff_clicked` tracking on result handoff links and `pdf_requested` tracking on print/save-PDF action.
- Added print CSS for result output.
- Added regression coverage for handoff rendering and JSON artifact structure.
- Updated `HANDOFF.md` so the roadmap reflects the live OG image and local artifact path.

## site + tooling — 2026-04-20

Spec page, AIP→AI Posture terminology, and build pipeline.

- Added `docs/spec/` — canonical HTML rendering of the specification, linked from nav and all homepage buttons
- Replaced "AIP" abbreviation with "AI Posture" across all human/agent-facing content (SPEC.md, HTML pages, JSON data, PRD.md, CHANGELOG.md)
- Added YAML frontmatter to SPEC.md (`version`, `status`, `published`, `last_modified`, `license`)
- Added `scripts/build-spec.js` — zero-dependency Node.js script that generates `docs/spec/index.html` from SPEC.md; handles frontmatter, principles lists, tables, maturity-level ordered lists, code fences, inline links
- Added `package.json` with `npm run build` wired to the script
- Aligned homepage vector descriptions, constraint rule examples, and reporting format code block with spec
- Added Level 0 (N/A) row to homepage maturity table
- Consolidated footer to single line across all pages

## v0.3.0 spec + PRD v0.1.1 — 2026-04-20

Level-name terminology update. Cosmetic-semantic change, no calibration or methodology impact.

SPEC.md v0.3.0
- Levels 4 and 5 renamed from past-participle to present-participle form: "Calibrated" → "Calibrating", "Engineered" → "Engineering".
- Rationale: present-participle form is more honest to the spec's decay principle. Levels are sustained practices requiring continuous maintenance, not terminal achievements. Past-participle implied done; present-participle correctly conveys ongoing practice.
- All five levels (Perceiving, Assessing, Integrating, Calibrating, Engineering) now share present-participle form, resolving a grammatical inconsistency between Levels 1-3 and Levels 4-5.
- Posture-statement adjective uses of "engineered capability" preserved where the word describes an artifact rather than a level.

PRD.md v0.1.1
- Level name updates throughout likelihood tables (Appendix A), rubric tables (Appendix B), question bank references, and output contract.
- Related-spec reference bumped to SPEC.md v0.3.0.

Pre-assessment runtime (docs/assess/)
- LEVEL_NAMES array in app.js updated.
- likelihoods.json levels array updated.
- rubric.json per-vector level names updated.
- Minor UI string updates where level names appeared in prose.

No changes to probability values, prior distributions, constraint rule, or admission criteria.

## v0.2.0 spec + PRD v0.1.0 — 2026-04-20

Spec revision and pre-assessment product definition.

SPEC.md v0.2.0
- Opened with first-principles framing. Product references moved below the fold.
- Vector set declared open with admission criteria. v1.0 ships three vectors (People, Infrastructure, Regulation). Market/Exposure collapsed into Infrastructure as its outer boundary.
- Level 0 redefined as N/A (scope boundary), not Ignoring. Falsified N/A invalidates the whole AI Posture assertion.
- Coverage-ratio scoring clarified (obligations met relative to obligations in scope, not volume of work).
- Decay and freshness model added. Scores are time-stamped assertions with assessor-declared next-review dates. Duration at level is a trust signal, not a gate.
- Level 5 retains independent reachability per vector. Requires declared framework-review cadence with recent artifact. Calendar-anchored "last 12 months" gate removed.
- Orthogonality statement added vs NIST AI RMF, ISO/IEC 42001, EU AI Act conformance programs.
- Misrepresentation treated as in-vector immaturity signal, not a separate measurement.
- Governance section added. PAICE.work PBC steward. PAICE.foundation transition planned.
- Reporting format adds per-vector at-this-level-since date.

PRD.md v0.1.0
- Pre-assessment product definition for https://aiposture.org/assess/
- Bayesian adaptive question flow. Three openers plus up to five questions per in-scope vector.
- Full question bank inlined (18 questions) with likelihood tables (Appendix A) and rubric tables (Appendix B).
- Runtime order: Infrastructure, Regulation, People. People asked last.
- Stopping rule: posterior on one level exceeds 0.70, bank exhausted, or L0-skip rule.
- Output contract: inline result plus email-gated PDF and JSON. Shareable URL deferred to v2.
- No cookies. sessionStorage only. PostHog cookie-less analytics.
- Random-ID record retention (3 years). Email dissociated after delivery.

## v0.1.0 — 2026-04-19

Initial public release.

- Canonical spec at [SPEC.md](SPEC.md) defining the Aggregated Intelligence Posture framework
- Landing site at https://aiposture.org/ with inline three-vector level picker
- Fifteen-question self-assessment at https://aiposture.org/assess/
