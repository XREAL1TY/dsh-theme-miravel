# Security policy

## Supported versions

Only the latest released version of `dsh-theme-miravel` is supported with security fixes.
The plugin targets DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0`.

## Reporting a vulnerability

Please do not open a public issue for a vulnerability. Report it through this repository's
private vulnerability reporting or security-advisory channel when available, or contact
the maintainer privately, with:

- the affected version and DeepSeek Harness version;
- steps to reproduce and the impact;
- any relevant request, path or log excerpt with secrets redacted.

If no private channel is available yet, contact the maintainer privately and allow time
for a fix before disclosure.

## Data-handling notes for reviewers

The theme runs locally with no telemetry or remote fetches. The only network routes it owns
are same-origin, authentication-gated wallpaper endpoints. Uploads accept PNG, JPEG, WebP
or AVIF up to 20 MiB and are stored under `$DSH_HOME/dsh-theme-miravel/` (fallback
`~/.dsh/dsh-theme-miravel/`). Never include personal wallpaper files, profile data or
credentials in a report.

`reports/`, `.env*`, dependency caches and local editor/OS files are intentionally ignored
by git; do not attach them to a public issue.
