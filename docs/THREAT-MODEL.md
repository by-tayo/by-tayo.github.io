# Threat Model

Status: reviewed 21 December 2026; next scheduled review by 21 March 2027 (see [Review rule](#review-rule)). Controls below are ones that exist in this repo or were checked in the live site's response headers. Items marked **Open** are gaps, not claims.

## What is being protected

| Asset | Why it matters |
| --- | --- |
| Site integrity | Visitors must see what I published, not something injected or defaced. |
| Source repository | Public, so history must never contain secrets, and changes should be traceable. |
| Deploy path (GitHub, then Cloudflare Workers Builds) | Whoever controls it controls what is served. |
| Visitor privacy | The site should learn nothing about visitors beyond what the host logs. |

## System in one paragraph

Static Astro site, zero client-side JavaScript, no backend, no forms, no database. A push to `main` on GitHub triggers a Cloudflare Workers Builds run (`npm run build`, then `npx wrangler deploy`). Cloudflare serves the `dist/` folder from its edge and applies `public/_headers`. GitHub Pages is switched off on purpose.

## Trust boundaries

1. My machine to GitHub (push).
2. GitHub to Cloudflare (build and deploy).
3. Cloudflare edge to the visitor's browser (HTTPS).
4. npm registry to the build (dependencies).

## Threats and controls

| # | Threat | Boundary | Control in place | Residual risk |
| --- | --- | --- | --- | --- |
| 1 | Account takeover of GitHub or Cloudflare lets an attacker deploy changes | 1, 2 | Two-factor authentication on both accounts (confirmed by the owner) | Low. Phishing-resistant keys would be stronger than app codes. |
| 2 | Malicious or vulnerable npm package alters the build output | 4 | Lockfile, Dependabot alerts and security updates, malware alerts, `npm audit` | Three moderate advisories in `css-what` remain (5 packages in `npm audit`, path `astro` → `svgo` → `css-select` → `css-what`). They only process this repository's own files at build time, and no JavaScript ships, so nothing from them reaches visitors. The only automatic fix downgrades Astro to 5.x, so the risk is accepted and reassessed on each Astro or `svgo` release (details in the README, Known gaps item 2). |
| 3 | Script injection (XSS) in a visitor's browser | 3 | No JavaScript shipped. CSP starts from `default-src 'none'` with no `script-src`, so scripts are blocked. | Low. A future page that adds a script would be blocked by the CSP. |
| 4 | Clickjacking (site framed by another page) | 3 | `frame-ancestors 'none'`, `X-Frame-Options: DENY` | Low |
| 5 | Downgrade or man-in-the-middle on the connection | 3 | HSTS (one year, `includeSubDomains`, `preload`), `upgrade-insecure-requests` | On the custom domain, Cloudflare also sends HSTS at the edge (12 months, `includeSubDomains`, `preload`), so the redirect from bytayo.com carries it too. Minimum TLS 1.2. bytayo.com passed the hstspreload.org eligibility check and was submitted on 2026-12-19; until it ships in browsers, a visitor's very first plain-HTTP request is still unprotected. Preload is close to one-way: removal takes months to reach browsers, and every subdomain of bytayo.com must serve HTTPS while it lasts. |
| 6 | Secrets committed to the public repo | 1 | Secret scanning and push protection on. History (44 commits at the time) scanned with no secrets found. | Low |
| 7 | Third-party tracking or data leakage from the page | 3 | No external requests, no cookies, self-hosted fonts, `Referrer-Policy: strict-origin-when-cross-origin`, restrictive `Permissions-Policy` | Cloudflare still sees normal request logs. |
| 8 | Header or CSP regression after an edit | 1, 2 | `scripts/security-check.mjs` runs in CI on every push and fails on any script, external request, missing or weakened header, or expired `security.txt`. `scripts/live-check.mjs` checks the deployed site's real headers after each push and daily. | Low. The checks only cover the rules written into them. |
| 9 | Unreviewed change reaches production | 1 | CodeQL runs on pushes. A ruleset on `main` blocks force pushes and deletion, and requires a pull request with the Security checks job (`check`) passing. | Required approvals are 0 because I am the only author, so nobody else reviews a change. Branches need not be up to date before merging, and deploys started from the Cloudflare dashboard or `wrangler` skip GitHub entirely (README, How deploys are gated). |
| 10 | A researcher finds a flaw and has no safe way to report it | n/a | `SECURITY.md`, `/.well-known/security.txt`, GitHub private vulnerability reporting | `security.txt` expires 2027-06-13 and must be renewed. |
| 11 | Forged DNS answers or a mis-issued certificate send visitors to a fake copy of the site | 3 | DNSSEC on bytayo.com, CAA record limiting issuance to `letsencrypt.org` plus the authorities Cloudflare publishes for its own certificates | Low. Depends on resolvers validating DNSSEC and on certificate authorities honouring CAA. |
| 12 | Someone sends email pretending to be from @bytayo.com, for example to recruiters | n/a | SPF `-all`, DMARC `p=reject`, empty DKIM key: the domain declares that it sends no mail | Low. Depends on the receiving mail server enforcing DMARC. These records must change before any @bytayo.com mailbox is set up. |
| 13 | A failed or broken deploy goes unnoticed | 2 | Workers Builds success and failure events go through a Cloudflare Queue to a small notifier Worker that posts to a private Discord channel ([details](BUILD-ALERTS.md)). The Live site check also tests the deployed headers after each push and daily. | Low. Alerts are best effort: a Discord outage loses that alert, and anyone who holds the webhook URL could post fake ones. The URL is stored only as a Worker secret. The notifier is configured in dashboards, so this repository's checks do not see changes to it. |
| 14 | A second address serves the site outside the domain hardening (no DNSSEC, CAA or redirect rule) | 3 | The site Worker's `workers.dev` address and preview URLs were turned off on 2026-12-21; www.bytayo.com is the only origin | Low. Either could be turned back on in the Cloudflare dashboard, which this repository's checks do not see. |

## Out of scope

- Compromise of Cloudflare, GitHub or npm themselves.
- Denial of service (handled by Cloudflare's edge, not tested here).
- Changes made directly in the Cloudflare dashboard (DNS, redirect rules, TLS settings). They are not version-controlled, so this repository's checks do not see them.

## Review rule

This model is reviewed every three months. It is also reviewed out of cycle when:

- a new address, domain or subdomain serves the site;
- a new kind of code or dependency is added (client JavaScript, server code, a form, a runtime dependency);
- a header, the CSP or a Cloudflare edge setting changes;
- a new service joins the deploy path, as the build alerts did;
- an advisory rated high or critical affects a dependency.

A review means: re-run the checks, re-run both scans if headers or edge settings changed, update the affected rows, and update the date in the status line.

## Verification

Automated (GitHub Actions, both passing as of 2026-12-13):

- **Security checks:** rebuilds the site and inspects the output (no scripts, no external requests, header rules, `security.txt` expiry).
- **Live site check:** fetches the deployed site and applies the same header rules to the real response.

Independent scans of the deployed site, run 2026-12-13, before and after adding `Cross-Origin-Embedder-Policy: require-corp`:

| Scanner | Before COEP | After COEP |
| --- | --- | --- |
| Mozilla HTTP Observatory | A+, 145/100, 12 of 12 tests ([PDF](scans/mozilla-observatory-before-coep.pdf)) | A+, 155/100, 12 of 12 tests. The COEP test scored +10 ([PDF](scans/mozilla-observatory-after-coep.pdf)) |
| Security Headers | A+, six graded headers present ([PDF](scans/security-headers-before-coep.pdf)) | A+, same six headers. COEP is no longer listed as an upcoming header ([PDF](scans/security-headers-after-coep.pdf)) |

Rerun on 2026-12-19 against the custom domain www.bytayo.com, after the Cloudflare hardening (edge HSTS, TLS 1.2 minimum, redirect to HTTPS on the same host first):

| Scanner | www.bytayo.com |
| --- | --- |
| Mozilla HTTP Observatory | A+, 155/100, 12 of 12 tests. Redirection test: first redirect is to HTTPS on the same host ([PDF](scans/mozilla-observatory-www-bytayo-2026-12-19.pdf)) |
| Security Headers | A+, same six headers ([PDF](scans/security-headers-www-bytayo-2026-12-19.pdf)) |

The six graded headers on Security Headers are Strict-Transport-Security, Content-Security-Policy, Permissions-Policy, Referrer-Policy, X-Content-Type-Options and X-Frame-Options.

A scan grade is a point-in-time result and says nothing about the rest of this model, such as account security or dependencies.
