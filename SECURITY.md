# Security policy

AI Posture is no longer under active development and this repository is archived. The site at https://aiposture.org/ is static: there is no API, database, login or email service behind it.

## Reporting a concern

Email privacy@paice.work with "Security" in the subject line. That inbox is monitored by the steward, PAICE.work PBC. Please do not include exploit details for third parties in a public channel; the repository cannot accept issues while archived.

Useful reports include: anything on aiposture.org that transmits data other than as the [privacy policy](https://aiposture.org/privacy/) describes, a way to make the site serve content the steward did not publish, or a flaw in the published schemas or validator that makes an invalid declaration appear valid.

## What to expect

Reports are read. Because the project is inactive, fixes are made as time allows and there is no response-time commitment. If a problem cannot be fixed promptly, the affected part of the site may be taken down.

## Scope notes

- `worker/` is retired reference source and is not deployed. Its development tooling pins a dependency with a known advisory (GHSA-37g9-w4hg-h9qr); see [RESTART.md](RESTART.md).
- Supported version: the site as currently published. Earlier releases receive no fixes.
