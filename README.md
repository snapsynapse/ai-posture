# AI Posture

[![Project Status: Inactive – The project has reached a stable, usable state but is no longer being actively developed; support/maintenance will be provided as time allows.](https://www.repostatus.org/badges/latest/inactive.svg)](https://www.repostatus.org/#inactive)

The Aggregated Intelligence Posture framework. A way to reason about AI readiness across people, infrastructure, and regulation, where the weakest area bounds the whole.

[![AI Posture: for the record](docs/imgs/legacy-poster.jpg)](https://aiposture.org/#record-video)

Watch the project record, number 19 in the [for the record playlist](https://youtube.com/playlist?list=PLD3ZryqTzRWY).

Specification: final at v1.1.1. Site/documentation release: v1.1.5. Project status: Inactive ([repostatus.org](https://www.repostatus.org/#inactive)) since 2026-12-13; the framework has reached a stable, usable state and is no longer being actively developed. The site, specification, schemas, criteria, declaration viewer and browser pre-assessment stay online as a reference. To pick the project up again, read [RESTART.md](RESTART.md).

- Canonical site: https://aiposture.org/
- Specification: [SPEC.md](SPEC.md)
- Pre-assessment PRD (archived): [archive/PRD.md](archive/PRD.md)
- Assistant guide: https://aiposture.org/.well-known/assistant-guide.txt
- Framework profile: https://aiposture.org/.well-known/ai-posture-framework.json
- Estimate result schema: https://aiposture.org/assess/schema/estimate-result.schema.json
- Declaration schema: https://aiposture.org/schema/declaration/v1/ai-posture-declaration.schema.json
- Declaration viewer: https://aiposture.org/check/
- Self-assessment (experimental): https://aiposture.org/assess/
- Privacy policy: https://aiposture.org/privacy/
- Terms of service: https://aiposture.org/terms/

## Project status

AI Posture is a finished supporting framework in the PAICE.work PBC portfolio. It was built to test whether organizations would adopt a shared, weakest-link way of stating AI readiness. The model held up as a way to think and communicate; adoption as a product did not follow, so development stopped and the work is kept as a public reference.

What is here: the specification, schemas, validator, declaration format, criteria, papers, and an experimental browser pre-assessment that is not evidence of adoption or validated predictive power. What is gone: the newsletter and email delivery of estimates, retired in December 2026 with their Cloudflare Worker, database and email sender. The site has no API, database or email service. The only outside service it calls is PostHog, on the pre-assessment page.

Nothing is maintained on a schedule. See [INTENT.md](INTENT.md) for the decision and [RESTART.md](RESTART.md) for what a restart needs.

## Steward declaration

Historical. The aiposture.org project declaration, issued September 2026, self-asserted People 1, Infrastructure 3, and Regulation 1. Aggregate: Perceiving (1). Its review date of December 5, 2026 has passed and it will not be reissued, so under the specification it is stale: a historical record and a worked example of the format. Scope was the informational site and pre-assessment, not the entire PAICE.work PBC portfolio. Its evidence page describes an email service since retired.

- [Declaration JSON](docs/.well-known/ai-posture.json)
- [Evidence and ongoing regulatory review](docs/declaration/index.html)
- [Validation and delivery record](docs/research/self-declaration-readiness.md)

As issued, the declaration described PAICE.work PBC using EveryAILaw within the PAICE Legal Graph to follow legislative change. The declaration is time-stamped; it does not assert exhaustive worldwide coverage, certification, or independent verification. See the [v1.1.2 release](https://github.com/snapsynapse/ai-posture/releases/tag/v1.1.2) for publication details.

## Who this is for

Governance, risk, and compliance leaders, and the people they work with, who need a shared way to explain where combined AI readiness across people, infrastructure, and regulation is actually constrained.

## What problem it solves

Readiness in people, infrastructure, and regulation is usually assessed separately, and averaging the results hides the gap that limits the whole. AI Posture treats the three as distinct vectors on a shared five-level model and bounds the combined posture by the weakest in-scope vector, so that constraint stays visible.

## Canonical URL

https://aiposture.org/

## Three vectors

- People: behavioral assessment with verifiable telemetry
- Infrastructure: agent-readiness scans, machine-readable declarations, and structured identifiers
- Regulation: obligation registers with verifiable coverage and recorded interpretations with authorities

## Reference implementations (non-normative)

[PAICE.work](https://paice.work/), [Siteline](https://siteline.to/), and [EveryAILaw](https://everyailaw.com/) are steward-produced examples for the People, Infrastructure, and Regulation vectors respectively. They are not required or preferred by the specification. The artifact class and published criteria are the requirements; any conforming implementation is valid. Siteline has been Unsupported (repostatus.org) since December 2026 and no longer runs scans; its site stays up as a record.

## Repo layout

- `SPEC.md` — normative specification (YAML frontmatter + Markdown body)
- `archive/PRD.md` — archived pre-assessment product requirements (question bank, likelihood tables, rubric tables, runtime flow); historical, superseded at v1.0.0
- `CONTRIBUTING.md` - contribution boundaries and verification guidance
- `CHANGELOG.md` — spec and PRD change log
- `scripts/build-spec.js` — generates `docs/spec/index.html` from `SPEC.md`
- `docs/` — canonical site source (GitHub Pages root)
- `docs/.well-known/assistant-guide.txt` — GuideCheck Human-Verifiable Assistant Guide profile artifact
- `docs/.well-known/assistant-guide-manifest.json` — GuideCheck Level 4 sidecar manifest
- `docs/spec/` — generated spec page (do not edit directly; run `npm run build`)
- `docs/assess/` — client-side Bayesian adaptive self-assessment (experimental)
- `docs/assess/schema/` - JSON Schema for local assessment artifacts
- `docs/.well-known/ai-posture-framework.json` - machine-readable framework profile
- `docs/papers/` — papers section: the whitepaper landing page, the published whitepaper PDF, and its audio overview
- `docs/research/` - non-normative design basis, validation backlog, stress tests, and positioning crosswalk
- `.github/ISSUE_TEMPLATE/` - structured intake for spec changes, vector proposals, validation findings, and terminology feedback
- `tests/` — regression, engine, and data-contract tests for the assessment flow
- `docs/privacy/`, `docs/terms/` — supporting legal pages
- `worker/` — retired Cloudflare Worker source for the former newsletter and email delivery; not deployed, kept for reference (see `worker/README.md`)
- `RESTART.md` — what was shut down and what a restart needs
- `SECURITY.md` — how to report a security concern

## Build

The spec page at `docs/spec/index.html` is generated from `SPEC.md`. After editing the spec, regenerate it:

```
npm run build
```

To run the assessment test suite:

```
npm test
```
The test workflow (`.github/workflows/pages.yml`) runs root, Worker and SHACL runtime tests on pull requests and main pushes, and deploys nothing. It uses Node 26 and Python 3.12. The Node suites need no dependency installation; SHACL uses the pinned test dependencies in `tests/requirements-shacl.txt`. Local `.agents` configuration is optional in clean checkouts. Since 2026-12-21 the site is published from the `main` branch's `docs/` folder by GitHub's own Pages build, which waits for approval on the `github-pages` environment. See [RESTART.md](RESTART.md) Level 1 and the [closeout inventory](audits/2026-12-18-inactive-closeout-inventory.md).

To install and run the separate SHACL runtime suite in an ignored local Python environment (Python 3.9 or later):

Literal
```
python3 -m venv .venv
.venv/bin/python -m pip install -r tests/requirements-shacl.txt
PATH="$PWD/.venv/bin:$PATH" npm run test:shacl
```
This suite executes the published shapes, checks Meta-SHACL and compares representative aggregate decisions with the JavaScript validator. Missing dependencies or a validator error fail the command; these checks are not silently skipped by the Node suites.

To validate a declaration or EARL report:

```
node scripts/validate.js declaration path/to/ai-posture.json
node scripts/validate.js earl path/to/report.jsonld
```

The script (`scripts/build-spec.js`) reads the YAML frontmatter and Markdown sections from `SPEC.md` and writes a fully rendered HTML page. No dependencies beyond Node.js.

To update the spec:
1. Edit `SPEC.md` — bump `version`, `status`, `last_modified` in the frontmatter as needed
2. Run `npm run build`
3. Commit both `SPEC.md` and `docs/spec/index.html`

## Analytics and privacy

The pre-assessment page uses PostHog in cookie-less mode; no other page loads analytics. It does not start from a local copy of the page (localhost, a loopback address, `*.localhost` or a file path), so running the site locally sends nothing. No cross-session user stitching, no autocapture, no session recording. Event payloads record question identifiers and aggregate posture outcomes only, never answer content. Pre-assessment state persists in `sessionStorage` while the tab is open and is never transmitted during the flow.

The assessment runtime now treats tracking flags as part of the persisted draft state so reloads and reruns do not double-count or suppress completion events. Stored draft payloads are normalized on load, and malformed steps are dropped rather than trusted.

Adaptive completion is reflected in the visible progress indicator. Vectors explicitly confirmed as out of scope are labeled `N/A`, excluded from the aggregate posture calculation, and do not reuse level-0 `Ignoring` evidence text.

See the privacy policy for the full posture.

## Governance

Stewarded by PAICE.work PBC (US public benefit corporation).

The project is Inactive, so issues and pull requests are not triaged. The framework is free to adopt, fork and build on. The specification is CC BY 4.0 and the code is MIT; reuse and adaptation are welcome under those licenses. The spec does not favor any particular reference implementation.

## Research notes

Non-normative positioning and validation notes live in `docs/research/`:

- [Research notes index](docs/research/README.md)
- [Design basis and open questions](docs/research/design-basis-open-questions.md)
- [Validation backlog](docs/research/validation-backlog.md)
- [Weakest-link and level-semantics stress tests](docs/research/weakest-link-stress-tests.md)
- [Adjacent-framework crosswalk](docs/research/adjacent-framework-crosswalk.md)
- [Wire format for verified AI Posture assessments](docs/research/wire-format-earl.md)

## Assistant guide

AI Posture adopts the GuideCheck Human-Verifiable Assistant Guide profile for assistant-facing repository maintenance instructions. The public artifact is served at https://aiposture.org/.well-known/assistant-guide.txt and mirrored at repository root as `assistant-guide.txt`.

The guide publishes a Level 4 sidecar manifest at https://aiposture.org/.well-known/assistant-guide-manifest.json. The repository hash anchor is `assistant-guide.sha256`.

## License

- Specification, question bank, likelihood tables, rubric: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Code: [MIT](LICENSE)

A [PAICE Foundation](https://paice.foundation/) project.
