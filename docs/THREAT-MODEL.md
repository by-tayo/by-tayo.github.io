# Threat model: by-tayo portfolio site

Status: DRAFT. Controls below are ones that exist in this repo or were checked in the live site's response headers. Items marked **Open** are gaps, not claims.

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
| 2 | Malicious or vulnerable npm package alters the build output | 4 | Lockfile, Dependabot alerts and security updates, malware alerts, `npm audit` | Three moderate advisories remain (`css-what` via `svgo`), build-time only. The only automatic fix downgrades Astro, so I accepted the risk for now. |
| 3 | Script injection (XSS) in a visitor's browser | 3 | No JavaScript shipped. CSP starts from `default-src 'none'` with no `script-src`, so scripts are blocked. | Low. A future page that adds a script would be blocked by the CSP. |
| 4 | Clickjacking (site framed by another page) | 3 | `frame-ancestors 'none'`, `X-Frame-Options: DENY` | Low |
| 5 | Downgrade or man-in-the-middle on the connection | 3 | HSTS (one year, `includeSubDomains`, `preload`), `upgrade-insecure-requests` | `preload` only makes a domain eligible. A `workers.dev` subdomain cannot be on the preload list. |
| 6 | Secrets committed to the public repo | 1 | Secret scanning and push protection on. History (44 commits at the time) scanned with no secrets found. | Low |
| 7 | Third-party tracking or data leakage from the page | 3 | No external requests, no cookies, self-hosted fonts, `Referrer-Policy: strict-origin-when-cross-origin`, restrictive `Permissions-Policy` | Cloudflare still sees normal request logs. |
| 8 | Header or CSP regression after an edit | 1, 2 | Checked by hand after changes | **Open:** no automated check yet. Planned CI tests. |
| 9 | Unreviewed change reaches production | 1 | CodeQL runs on pushes | **Open:** I push straight to `main`. Decide whether to require pull requests. |
| 10 | A researcher finds a flaw and has no safe way to report it | n/a | `SECURITY.md`, `/.well-known/security.txt`, GitHub private vulnerability reporting | `security.txt` expires 2027-06-13 and must be renewed. |

## Out of scope

- Compromise of Cloudflare, GitHub or npm themselves.
- Denial of service (handled by Cloudflare's edge, not tested here).
- Anything about a custom domain, since none is configured yet.

## Verification

- Response headers were checked in the browser's DevTools on the live Cloudflare URL.
- Planned: automated header and no-script checks in CI, plus independent scans (Mozilla Observatory, Security Headers). Results will be recorded here once run.
