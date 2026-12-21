# Inactive closeout: security, privacy and service inventory

Date: 2026-12-18, America/Denver. Checkout: `main` at `5b9377e`, equal to `origin/main`, clean, no stashes, no linked worktrees, no open PRs or issues. Scope: Session 1 of the inactive closeout Sam decided on 2026-12-13. Read-only inventory plus a shutdown plan. No source edit, build, test run, commit, push, deployment, provider change, production record read, POST to the API, or email send was performed.

One unplanned local side effect is recorded under "Access". Earlier dated audits remain historical checkpoints. Where `2026-10-27-privacy-and-rollout-plan.md` describes activating hardened mail, that sequence is superseded: mail is being retired, not activated.

## Decision this inventory serves

Keep https://aiposture.org/ public and usable. Retire newsletter signup and assessment-result email delivery, on the server as well as in the pages. Keep PostHog on the assessment page with its current controls. Keep DNS, hosting and the privacy contact working.

## Access

| Surface | Result |
|---|---|
| GitHub (`gh`, Keychain) | Authenticated. Used for PRs, issues, runs, repo metadata, advisory lookup. |
| Cloudflare (Wrangler 4.153.0) | Not authenticated. OAuth token expired and cannot refresh without an interactive login. No authenticated Cloudflare read was possible. |
| Resend | No access. Scope inferred from source and public DNS only. |
| PostHog | Not inspected. Live page configuration read from public HTML only. |
| Public DNS | Read over DNS-over-HTTPS. |
| Public site and API | GET and OPTIONS only. |

Side effect: running `wrangler whoami` caused Wrangler to migrate its stored credentials from `~/Library/Preferences/.wrangler/config/default.toml` to an encrypted `default.enc` with the key in the macOS Keychain, and to delete the plaintext file. This is Wrangler's own automatic migration. The credential was already expired. Nothing else changed.

## Observed runtime, 2026-12-18

| Item | Observation | Basis |
|---|---|---|
| Site | Still the 2026-10-11 build. Live privacy (v0.1.0), terms and `assess/js/app.js` differ from main. Live `llms.txt` and `.well-known/ai-posture.json` match main. | `curl` compared with checkout |
| Mail forms live | Homepage still posts to `/api/newsletter`. Assessment still posts to `/api/deliver`. | Live HTML and JS |
| Pages run | Run 48931963216 on `5b9377e`: `test` passed, `deploy` waiting for review since 2026-12-12. Expected to expire unapproved around 2027-01-11, as the October run did after 30 days. | `gh run view` |
| API liveness | `GET /healthz` 200. `GET /api/newsletter/confirm` with no token returns the "Invalid confirmation link" page. `OPTIONS /api/deliver` returns 204 with CORS for the site origin. | `curl` |
| Worker revision | Unverified. Last authenticated reading, 2026-10-27: version `64243110-2e25-4db9-9ee6-2ec070d0e0a1` at 100%, deployed 2026-05-28. No repo record shows a deployment since. | Prior audit |
| D1 schema | Unverified. Last reading, 2026-10-27: `newsletter`, `rate_limit`, `assessments`; no `mail_cooldown`. | Prior audit |
| Alternate hosts | `www.aiposture.org` returns 301 to the bare domain. A `workers.dev` hostname for the Worker is unverified. Custom domain `api.aiposture.org` is the only route in `worker/wrangler.toml`. | `curl`, source |
| DNS | Nameservers Cloudflare. Apex and `api` resolve to Cloudflare proxy addresses. | DoH |
| PostHog, live assessment page | `persistence: 'memory'`, `autocapture: false`, `disable_session_recording: true`, host `us.i.posthog.com`. Homepage loads no PostHog library; it only calls `window.posthog.capture` if present. | Live HTML |

The observed responses are identical in the May Worker source and in merged main, so they do not identify which is deployed. Telling them apart needs either an authenticated read or a POST, and a POST writes a `rate_limit` row. Neither was done.

### What the probably-deployed Worker does

If the May version is still live, each mail route behaves as in commit `ae13413`:
- `POST /api/deliver` inserts the assessment row with the delivery address, sends through Resend, then sets the address to NULL. A failed send deletes the row.
- `POST /api/newsletter` stores a pending row and sends a confirmation link. Tokens have no expiry.
- `GET /api/newsletter/confirm` confirms on any stored token, however old.

Merged main must not be deployed as the shutdown step. Its `reserveMail` needs the `mail_cooldown` table, which production lacks. Applying that table only to retire mail is unnecessary.

## Service inventory and disposition

| Service | Role | After retirement |
|---|---|---|
| GitHub Pages | Static site from `docs/`, gated by `github-pages` environment review | Keep |
| Cloudflare DNS and proxy | Zone `aiposture.org` | Keep |
| Cloudflare Worker `ai-posture-worker` | `api.aiposture.org`: newsletter, confirm, deliver, healthz | Replace with a retirement stub; keep the hostname answering |
| Cloudflare D1 `ai_posture` (`299cdd40-a0d9-452e-8b89-7b23047a64e3`) | Subscribers, assessment records, rate-limit buckets | Unbind from the stub; delete after the data decision |
| Resend | Sends confirmation and delivery mail as `noreply@aiposture.org`; one secret, `RESEND_API_KEY` | Revoke key, then remove domain |
| Resend DNS | `send.aiposture.org` MX and SPF TXT, `resend._domainkey` TXT | Remove after the Resend domain is removed |
| `_dmarc.aiposture.org` | `v=DMARC1; p=none;` | Keep; consider `p=reject` once nothing sends as the domain |
| Apex MX and SPF | Namecheap forwarding (`eforward*.registrar-servers.com`). Inbound, unrelated to Resend | Keep |
| PostHog | Assessment-page analytics | Keep |
| `privacy@paice.work` | Privacy contact. `paice.work` MX is Proton | Keep; owner to confirm it is monitored |

Shared dependencies: none found in source. The Worker, D1 database and Resend sender are specific to this project. Whether the Resend API key or account is also used by another project could not be checked and must be confirmed in the Resend dashboard before the key is revoked.

The LocalBrain note `1_Projects/PAICE.work PBC/ai-posture/AI Posture Infrastructure.md` is stale on two points: it lists the apex as DNS-only GitHub Pages addresses, while the apex now resolves through the Cloudflare proxy; and it describes delivery as future work.

## Data held and privacy commitments

Controller: PAICE.work PBC. Published commitments, in both the live v0.1.0 notice and the merged v0.2.0 draft: assessment records kept up to three years; deletion by run ID; subscription removal within 30 days of a request from the subscribed address; rights requests answered within 30 days, all through `privacy@paice.work`.

| Data | Where | Identifying content | Notes |
|---|---|---|---|
| Newsletter rows | D1 `newsletter` | Email address, timestamps, source | Pending rows under the May code never expire |
| Assessment records | D1 `assessments` | Artifact JSON; `scope.label` can hold free text. `email` column nullable | Rows with a non-NULL address can exist only where the post-send update failed |
| Rate-limit buckets | D1 `rate_limit` | Request IP per route per hour | Reaped only opportunistically, on 1% of requests. Stops being reaped when traffic stops |
| Sent mail | Resend logs | Recipient address, message, attachment | Retention period on this account not verified |
| D1 Time Travel | Cloudflare | Point-in-time copies of all of the above | Window not verified; it outlives a deletion by its own length |
| Analytics events | PostHog | Sanitized per merged source; live page runs the older filter | Unchanged by this work |

Row counts are unknown and were not read.

Findings:
1. No retention enforcement exists. There is no scheduled trigger or purge handler in the Worker. The earliest possible record dates from the first deployment on 2026-05-28, so no record can pass three years before 2029-05-28. Nothing is overdue today.
2. Once mail is retired nothing further is promised to subscribers, and no newsletter issue was ever sent from this stack as far as the repo shows. Deleting the whole D1 database after shutdown would discharge the retention, unsubscribe and run-ID duties at once, and it is within "up to three years". Keeping it means someone owns manual requests and a purge in 2029.
3. Run-ID lookup needs D1 access. With Wrangler unauthenticated, a deletion request received today could not be actioned from this machine.
4. Processor copies at Resend and D1 Time Travel persist for their own windows after any deletion. Disclose rather than claim immediate erasure.

Owner decisions still needed: who monitors `privacy@paice.work` and answers within 30 days; delete or retain the D1 data; whether confirmed subscribers get a closing message (an email send, separately authorized) or none.

### Owner decisions recorded 2026-12-18

Sam, in session:
- Sam monitors all `paice.work` addresses, including `privacy@paice.work`. Owner of privacy requests: Sam.
- No closing email. Sam states there are no confirmed subscribers; to be confirmed by the count during his D1 review.
- D1 data: Sam will review it in the Cloudflare dashboard and expects to delete the database if it holds only AI Posture data. Source defines only the three AI Posture tables.
- Wrangler authentication was attempted and abandoned (OAuth consent declined; API token route not completed). Cloudflare steps are done by Sam in the dashboard.
- Sam proposed deleting the Worker outright. Accepted as the shutdown method; see "Simplification" under the shutdown plan.

D1 review result, reported by Sam from the Cloudflare dashboard on 2026-12-18: exactly three tables, and only test rows in all of them. No real subscriber or assessment records existed. Sam proceeded to deletion. This is Sam's report; no agent read the rows. Which resources were deleted and when is recorded under "Shutdown execution" once confirmed.

Consequence: the retention, unsubscribe and run-ID commitments have no real records behind them. Copies of the test rows may persist in D1 Time Travel and Resend logs for those services' own windows.

### Traffic, from Sam's Cloudflare zone analytics export, 30 days to 2026-12-18

Zone-wide, not Worker-only: 56.97k requests, 4.45k visits, 392.3 MB. By host: `aiposture.org` 40.36k, `api.aiposture.org` 8.28k, `www.aiposture.org` 7.78k (redirects). The profile is mostly automated: 30.51k requests with no recognizable browser, 22.94k from one identical Windows Chrome user-agent string, 21.21k from Belgium and 7.32k from the Netherlands, top client addresses each at 1.2k to 1.9k requests and mostly in cloud-provider ranges, probes for `/.git/config` (300) and for ports 80, 8443 and 8880 in the host header. Named top paths account for under 7k requests, so the rest is a long tail of distinct probed paths. 5xx rate 0.16%.

Reading: ordinary background scanning and crawling of a public proxied domain. It is consistent with D1 holding only test rows, because GET probes and rejected posts store nothing lasting. The export does not break `api` traffic down by method or status, so the share of POST attempts is not established; Resend's sent-mail log is the remaining check that nothing was sent to third parties. Bot and crawler policy is unchanged by this closeout.

Resend: Sam reports on 2026-12-18 that Resend is already retired and its log cannot be checked. The sent-mail check is therefore closed as unverifiable. The date and extent of that retirement (key, domain, account) are not recorded here. If the key no longer works, the Worker has been unable to send since then, whatever version is deployed.

## Security

- Advisory GHSA-37g9-w4hg-h9qr (CVE-2026-140009, high): `ws` memory-exhaustion denial of service through automatic pong responses. Fixed in 8.23.0. The Worker lockfile pins `ws` 8.21.0 as a development dependency of Miniflare under Wrangler 4.153.0.
- Production exposure: none through this path. `worker/src` imports no npm packages and the deployed bundle runs on the Workers runtime, not on `ws`. The exposure is to a local `wrangler dev` server on the operator's machine.
- Disposition: Wrangler is needed once more, to deploy the stub and remove bindings. Update the Worker lockfile to a Wrangler release that resolves `ws` 8.23.0 or later before that use, or run those commands without starting `wrangler dev`. After shutdown, the `worker/` tooling can be retired with the service.
- Dependabot alerts are disabled on the repository.
- No working private security reporting channel exists. GitHub private vulnerability reporting is disabled; there is no `SECURITY.md` and no `security.txt`. Simplest fix: enable GitHub private vulnerability reporting and point `SECURITY.md` at it. That is a repository settings change and needs Sam's approval.
- CORS still allows `https://www.aiposture.org` and two localhost origins. Harmless for a stub that does nothing; drop them in the stub.

## Shutdown plan

Not authorized by this record. Each numbered step is its own gate.

### Simplification: delete the Worker instead of deploying a stub

Adopted 2026-12-18. Deleting `ai-posture-worker` in the dashboard stops sending and storing at once and removes its secret and its `api.aiposture.org` custom domain. Published pages then get a network failure and show the same "Could not ... right now. Try again later." message a stub's 410 would have produced. With no confirmed subscribers and no closing email, the stub's only extra was a friendlier page for stale confirmation links, which does not justify a deployment or Wrangler access. The D1 database is separate and survives Worker deletion.

Revised order: Sam reviews D1 in the dashboard; deletes the Worker; revokes the Resend key and removes the Resend domain; deletes the D1 database; removes the three Resend DNS records. The site candidate from Session 2 publishes as soon as practical after the Worker is gone, since live pages still show the forms until then. The stub design below is retained only as the fallback if the hostname must keep answering.

### Retirement stub (fallback, not planned)

A minimal Worker version on the same hostname:
- `POST /api/newsletter` and `POST /api/deliver`: `410` with JSON `{"error":"retired","message":"This service has been retired."}` and CORS for `https://aiposture.org`.
- `GET /api/newsletter/confirm`: a static page saying newsletter signup has ended and no subscription was recorded.
- `OPTIONS`: 204 as today. `GET /healthz`: 200 as today.
- No D1 binding, no `RESEND_API_KEY` binding, no body parsing, no rate-limit write. The stub is then unable to send or store by construction.

Old and cached clients: the published pages treat any non-OK JSON response as a generic failure and show "Could not send right now. Try again later." or "Could not subscribe right now. Try again later." No address is stored or sent. The wording is imperfect until the new pages publish, which is why step 2 follows step 1 closely. In-flight requests at cutover either finish on the old version or get the 410; a Worker version switch does not strand a half-written row in a way the old code does not already handle.

Outstanding confirmation links stop working at step 1. A pending subscriber who clicks afterwards sees the retirement page and stays unconfirmed.

### Order

1. Preconditions: Sam completes `wrangler login`; refresh Worker version, bindings, routes including `workers.dev`, D1 schema and a Time Travel bookmark, read-only. Confirm in Resend whether the key is used elsewhere.
2. Deploy the stub from a reviewed commit. Verify with GET and OPTIONS, and with one authorized POST per route carrying no real address, that the answer is 410 and nothing is written.
3. Publish the Session 2 site candidate through the protected Pages workflow: forms removed, notices and terms describing retirement, obsolete analytics events removed. Do not approve run 48931963216; its notices describe the service being retired.
4. Revoke the Resend API key. Delete the Worker secret. A rollback to the May version can then no longer send.
5. Decide and carry out data disposition. If deleting: record a final Time Travel bookmark, delete the D1 database, note the date the Time Travel window closes. A rollback to the May version then fails closed.
6. Remove the Resend domain, then the three Resend DNS records. Leave apex MX, SPF and site verification.
7. Leave the stub and `api.aiposture.org` in place while any cached client could still call them. Deleting the Worker later is optional.

### Acceptance checks

- Both POST routes return 410 from the site origin and from no origin.
- Confirm route returns the retirement page for a missing, malformed and well-formed token.
- Worker bindings list shows no D1 database and no secrets.
- Resend shows no sends after the cutover time.
- Published homepage and assessment contain no call to `/api/newsletter` or `/api/deliver`.
- Published privacy and terms describe retired mail and current analytics, with a real publication date.
- PostHog still receives the permitted assessment events and nothing named `email_captured` or `delivery_requested`.

### Stop conditions

Wrong account, Worker or database identifier; a binding still present on the stub; any send or D1 write after cutover; published notices that contradict running behavior; loss of analytics on the assessment page; no recovery bookmark before a deletion.

### Recovery, keeping collection disabled

- Stub misbehaves: redeploy the stub from its commit. Do not roll back to `64243110`; that restores collection and sending until step 4, and D1 writes until step 5.
- Site candidate misbehaves: re-run the previous successful Pages deployment. Its forms reappear but reach only the stub.
- Data deleted in error: D1 Time Travel restore within its window, separately authorized. It restores records, not the service.

## Unknowns carried forward

- Deployed Worker version, bindings, routes, `workers.dev` exposure, traffic volume.
- Current D1 schema, row counts, Time Travel window.
- Resend key scope and sharing, account log retention, whether a data processing agreement is in place.
- PostHog project-side retention and settings.
- Whether `privacy@paice.work` is monitored, and by whom.
- Classic branch protection on main.

## Approvals not yet given

Local source edits for Session 2. `wrangler login` and any authenticated Cloudflare read. Any POST to production. Worker deployment. Pages deployment approval. Resend key revocation and domain removal. DNS record removal. D1 record inspection, export, deletion or restore. Any email to subscribers. Enabling GitHub private vulnerability reporting. Lockfile update. Commit and push of this record.

## Addendum, 2026-12-19

Real-use figures from the PostHog project that receives the pre-assessment events, April to December 2026: 69 page views, 14 sessions that started an assessment, 17 that recorded a completion (April shows more completions than starts, consistent with steward testing), and no `delivery_requested`, `email_captured` or `handoff_clicked` events at all. Analytics loads only on the pre-assessment page and undercounts visitors who block it.

Sam extended the decision on 2026-12-19: the end state is a public, archived repository with an operating site and no connection to email, a database or an API. PostHog stays. The full site stays with a status notice. The steward declaration is marked historical. The decision is recorded in `INTENT.md` "Closeout decision"; what a restart needs is in `RESTART.md`.

A site candidate for release 1.1.4 was prepared locally the same day. Provider shutdown steps remain with Sam in the dashboards and must be complete before that candidate is published, because its privacy notice states them as done.

## Addendum, 2026-12-19: what was done

This section records the outcome. Where it differs from the plan above, this section is what happened.

Provider shutdown, done by Sam in the dashboards:
- Worker `ai-posture-worker` and D1 database `ai_posture` were deleted. No retirement stub was deployed. `api.aiposture.org` no longer resolves.
- Resend was reported already retired; it was not inspected.
- The inventory's disposition "Cloudflare DNS and proxy: Keep" was reversed. Sam moved DNS off Cloudflare so that this domain matches the other portfolio sites. Nameservers are Namecheap BasicDNS (`dns1` and `dns2.registrar-servers.com`). Records: four GitHub Pages A records on the apex, `www` CNAME to `snapsynapse.github.io`, Namecheap email-forwarding MX and SPF, and the Google site verification TXT. The three Resend records and the `_dmarc` record were not recreated and no longer resolve.
- Still to do at the time of writing: remove the now-unused `aiposture.org` zone from the Cloudflare account.

Publication:
- Pull request 3 merged to main as `0839052`. Pages run 48931963216 (the December 12 build with the unpublished v0.2.0 notices) was cancelled, not approved. While it waited for approval it held the workflow's concurrency slot and kept the new run from starting.
- Run 50539795363 deployed at 2026-12-20 00:16 UTC. Eleven published files were compared byte for byte with `0839052` and matched: homepage, privacy, terms, pre-assessment page and script, declaration page, specification page, `llms.txt`, sitemap, `robots.txt` and the declaration JSON. The homepage has the status section and no signup form, and makes no call to `api.aiposture.org` or `api.github.com`.
- The notices published in that deploy were v0.3.0 and still said the site was served through Cloudflare. The DNS move happened after they were written. v0.3.1 corrects them.

Effects of leaving Cloudflare:
- GitHub Pages serves the site directly and issues the HTTPS certificate. During the changeover the empty Cloudflare zone kept answering for the domain, so resolvers that still held its nameserver records saw no addresses for some hours, and GitHub's domain check failed with `NotServedByPagesError` in that period. The site answered over http only until GitHub issued a certificate; "Enforce HTTPS" was off while the domain was proxied and has to be turned on before archiving.
- The Cloudflare edge block on AI training crawlers ended. `docs/robots.txt`, which allows them, is now the effective policy. The INTENT exception that recorded the mismatch is removed.
- Cloudflare zone analytics, the source of the traffic figures above, are no longer available.

Not verified: a browser run of the published pre-assessment, and which events PostHog receives from it.

## Addendum, 2026-12-21: after pull request 4

Publication:
- Pull request 4 merged to main as `5604c6e`. Run 50574809207 deployed it at 2026-12-20 03:32 UTC. It carried privacy and terms v0.3.1, the project record video on the homepage and README, and the status wording in repostatus.org terms.

HTTPS and the Pages source:
- On 2026-12-21 GitHub Pages reported the certificate as approved for `aiposture.org` and `www.aiposture.org`, expiring 2027-03-20, with "Enforce HTTPS" on. http redirects to https.
- Between the 2026-12-20 deploy and 2026-12-21, the Pages source changed from "GitHub Actions" to "Deploy from a branch", `main` at `/docs`. The API reports `build_type: legacy`. The change dropped the site the workflow had published, and no branch build ran after it, so the site returned GitHub's 404 page for about a day.
- A branch build was requested through the API on 2026-12-21. Run 50851903762 (`pages-build-deployment`) waited for approval on the `github-pages` environment, was approved, and published `5604c6e`. The site answered 200 over https afterwards.
- Branch builds are gated by the same required reviewer as the workflow deploy. A push to main now starts both `pages-build-deployment` and the `deploy` job in `.github/workflows/pages.yml`. How the `deploy` job behaves while the source is a branch was not observed before this addendum was written.

Cloudflare:
- Public resolvers return Namecheap's nameservers for the domain. Whether the unused `aiposture.org` zone has been removed from the Cloudflare account was not confirmed from the repository side.

Still not verified: a browser run of the published pre-assessment, the events PostHog receives from it, and whether the homepage video stays on itself at the end.

## Addendum, 2026-12-21: workflow deploy job removed

- Pull request 5 merged to main as `1efc546`. The push started two runs that both waited on the `github-pages` environment: `pages-build-deployment` 50857679774 and the workflow's `deploy` job in run 50857682862. The first approval attempt for the branch build left no approval on record; a second attempt was recorded, and 50857679774 published `1efc546`. Run 50857682862 was left unapproved.
- Two waiting runs per push made it easy to approve the one that does not publish. The `deploy` job was removed from `.github/workflows/pages.yml`, which now only runs the test suites, and the workflow was renamed "Test". `tests/ci-workflow.test.js` asserts that the workflow holds no deploy job and no Pages permissions. The removed job is in `1efc546` for a restart that returns to the "GitHub Actions" source.
- The required reviewer on `github-pages` is unchanged, so each branch build still needs one approval. main has no required checks, so the branch build publishes whether or not the test workflow passes.

## Addendum, 2026-12-21: closeout checks reported by the steward

- Cloudflare: Sam reported the `aiposture.org` zone deleted from the Cloudflare account. Nothing for this domain remains at Cloudflare.
- Live check: Sam reported the published pre-assessment operational and the homepage record video behaving correctly through its end. These are the steward's observations, not an agent's browser run; the PostHog event list was not inspected separately.
- Release: v1.1.4 is tagged on the main merge that carries this addendum. The repository is not yet archived.

## Addendum, 2026-12-21: final estimator pass, v1.1.5

- After v1.1.4 was tagged, the steward directed one more pass on the pre-assessment. It is released as site v1.1.5 with estimator engine 1.2.0. `CHANGELOG.md` lists every change; `INTENT.md` v0.3.2 records the decision.
- Scope: `docs/assess/`, the estimate-result schema, the retired Worker's reference validator, tests, and copy in `docs/index.html` and `docs/llms.txt`. No specification, likelihood table, prior, rubric, privacy notice, terms or analytics event changed.
- Data handling is unchanged: nothing new is collected or transmitted. The downloaded JSON now includes the answers given and an optional scope label typed by the user, both generated and kept in the browser; the result screen says so.
- Checks at preparation: root suite 195 passing, Worker suite 45 passing. Every answer path through the engine was enumerated across all opener combinations with no level above Perceiving reported without an affirmed baseline. The result screen was checked in a browser at desktop and phone widths from a local copy with the analytics script removed, so no test events reached PostHog. The print stylesheet was checked by emulation, not by printing.
- The project record video showed no estimator when v1.1.5 was prepared. It was re-cut the same day with two estimator beats (3:37) and placed at playlist position 19 by the steward. The homepage length and transcript were updated to match, its recorded date and fallback video id were removed, and the README now links the homepage player, so a later re-cut changes no link.
- Publishing is as described in the earlier 2026-12-21 addenda: merge to `main`, then one approval of the `pages-build-deployment` run. The repository is not yet archived.
- Correction after v1.1.5 was tagged: the homepage fallback video id was restored, set to the re-cut, to keep the retired-page convention. The v1.1.5 tag itself carries the homepage without it.

## Addendum, 2026-12-21: Pages approval rule removed

- The `github-pages` environment no longer has a required-reviewer rule. It dated from the October 2026 mail rollout plan, where a merge had to stay unpublished until the Worker cutover; with that rollout retired it only added a second click by the same person. Read back from the GitHub API after the change: one protection rule remains, the branch policy limiting deploys to `main`. The agent session's API request to remove it was refused for lack of permission (HTTP 403), and the rule was already gone when the settings were next read, so the change was made outside that session, presumably by the steward in GitHub's settings.
- Effect: a push or merge to `main` publishes to aiposture.org without waiting. `main` has no required checks, so the Test workflow does not gate publishing.
- The deploy of release commit `38ab7d2` (run 50897117774) was waiting on that approval and ended as failed at 21:05 UTC, about when the rule was removed. Its build job had passed. At the time of writing the live homepage still showed the previous length, date and transcript for the record video; the v1.1.5 estimator was live from the earlier deploy of `9173eac`. A re-run of that deploy, or the next push to `main`, publishes the rest.
