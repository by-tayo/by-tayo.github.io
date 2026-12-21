# Scan reports

Saved reports from two independent header scanners, kept as evidence that the deployed site sends the headers in `public/_headers`:

- [Mozilla HTTP Observatory](https://developer.mozilla.org/en-US/observatory)
- [Security Headers](https://securityheaders.com/)

The CI checks (`npm run security:check` and `npm run live:check`) test the headers on every push. These scans are a second opinion from tools that are not part of this repository.

## When to re-run

Re-run both scans and save the reports whenever any of these change:

- `public/_headers`
- the HSTS, TLS, redirect or other edge settings in the Cloudflare dashboard
- the site's domain

Wait until the Cloudflare build has finished and `npm run live:check` passes, so the scans test the new deploy.

## How to save a report

1. Scan `https://www.bytayo.com/` with both tools.
2. Save each results page as a PDF (browser print, "Save as PDF").
3. Name the files `<tool>-<host>-<YYYY-MM-DD>.pdf`, for example `security-headers-www-bytayo-2027-01-05.pdf`. Add a short suffix when there are two runs on the same day, such as `-before-coep` and `-after-coep`.
4. Add a row to the log below, and update the scan results in the repository `README.md`, `docs/THREAT-MODEL.md` and the Privacy page (`src/components/Privacy.astro`) if a grade or score changed.

## Log

| Date | Host | Reason | Mozilla HTTP Observatory | Security Headers |
| --- | --- | --- | --- | --- |
| 2026-12-13 | by-tayo-github-io.taniaiortiz.workers.dev | Baseline, before adding `Cross-Origin-Embedder-Policy` | A+, 145/100, 12 of 12 tests ([PDF](mozilla-observatory-before-coep.pdf)) | A+ ([PDF](security-headers-before-coep.pdf)) |
| 2026-12-13 | by-tayo-github-io.taniaiortiz.workers.dev | Added `Cross-Origin-Embedder-Policy: require-corp` | A+, 155/100, 12 of 12 tests ([PDF](mozilla-observatory-after-coep.pdf)) | A+ ([PDF](security-headers-after-coep.pdf)) |
| 2026-12-19 | www.bytayo.com | Moved to the custom domain | A+, 155/100, 12 of 12 tests ([PDF](mozilla-observatory-www-bytayo-2026-12-19.pdf)) | A+ ([PDF](security-headers-www-bytayo-2026-12-19.pdf)) |

The 2026-12-13 files predate the naming rule above and keep their original names, because `docs/THREAT-MODEL.md` links to them.
