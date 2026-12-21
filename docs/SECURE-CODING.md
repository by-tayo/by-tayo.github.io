# Secure coding practices and frameworks

This page maps the practices used in this repository to the public standards they follow, and shows where each one is enforced. It says "aligned with", not "compliant with": no audit or certification has been done. The risks themselves are in [THREAT-MODEL.md](THREAT-MODEL.md).

The site is static: no backend, database, login or forms, and no client-side JavaScript. Most application-level risks (injection, broken access control, session handling) therefore do not exist here, and the work goes into the delivery pipeline and the HTTP headers.

## Practices and where they are enforced

| Practice | Standard | Where it is enforced |
| --- | --- | --- |
| No scripts and no external requests, so there is nothing to inject into | OWASP Top 10 A03 (Injection), ASVS V5 | `scripts/security-check.mjs` fails the build if a script or external request appears |
| Strict CSP starting from `default-src 'none'`, no `unsafe-inline` or `unsafe-eval` | OWASP Secure Headers Project, ASVS V14 | `public/_headers`, `scripts/header-rules.mjs` |
| HTTPS only (HSTS, `upgrade-insecure-requests`) | ASVS V9, OWASP Top 10 A02 | `public/_headers`, checked in CI and against the live site |
| Clickjacking and cross-origin isolation (`frame-ancestors 'none'`, COOP, CORP, COEP) | OWASP Secure Headers Project | `public/_headers`, `scripts/header-rules.mjs` |
| Headers checked on the deployed site, not only in the build | ASVS V14 | `.github/workflows/live-check.yml` (after each push and daily) |
| Content validated by schemas, strict TypeScript | ASVS V5 | `src/content.config.ts`, `tsconfig.json`, `astro check` in `npm run build` |
| Static analysis | NIST SSDF PW.7 | CodeQL (GitHub code scanning), `npm run lint` |
| Dependencies audited, registry signatures verified, updates automated | OWASP Top 10 A06, NIST SSDF PW.4 | `npm audit` and `npm audit signatures` in `security-checks.yml`, `.github/dependabot.yml` |
| Software bill of materials for every build | NIST SSDF PS.3.2 | `npm run sbom` in `security-checks.yml`, uploaded as the `sbom-cyclonedx` artifact |
| Secret scanning | OWASP Top 10 A02, NIST SSDF PS.1 | GitGuardian on pull requests |
| Actions pinned to commit SHAs, least-privilege workflow permissions | OpenSSF Scorecard, SLSA build integrity | `.github/workflows/*.yml` |
| Supply-chain posture measured | OpenSSF Scorecard | `.github/workflows/scorecard.yml` |
| Protected `main`: no force pushes or deletion, pull request and the `check` job required | NIST SSDF PS.1, OpenSSF Scorecard (Branch-Protection) | Repository ruleset `rulethemain` |
| Domain and transport: DNSSEC, CAA limiting which certificate authorities may issue, minimum TLS 1.2, HTTPS on the same host before the www redirect, HSTS preload submitted | ASVS V9, RFC 8659 (CAA), RFC 4033 (DNSSEC) | Cloudflare dashboard (DNS and SSL/TLS settings), not version-controlled |
| Email spoofing blocked for a domain that sends no mail: SPF `-all`, DMARC `p=reject`, empty DKIM key | RFC 7208 (SPF), RFC 7489 (DMARC) | Cloudflare DNS records |
| Vulnerability disclosure | RFC 9116, NIST SSDF RV.1 | `SECURITY.md`, `public/.well-known/security.txt`, GitHub private vulnerability reporting |
| Independent scans kept as evidence | OWASP Secure Headers Project | [scans](scans) (Mozilla Observatory, Security Headers) |

## Frameworks used as references

- [OWASP Top 10](https://owasp.org/www-project-top-ten/): mapped to this site to see which categories apply to a static site. This is a reference, not a formal assessment.
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/): used as a reference for the configuration and HTTP header requirements. It is not a full ASVS verification.
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/): baseline for `public/_headers`.
- [NIST SSDF (SP 800-218)](https://csrc.nist.gov/projects/ssdf): secure development practices behind the CI, review and disclosure setup.
- [OpenSSF Scorecard](https://securityscorecards.dev/) and [SLSA](https://slsa.dev/): supply-chain and build-integrity checks.
- [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116): `security.txt`.

## Planned or not done

- **HSTS preload is pending.** bytayo.com was submitted on 2026-12-19 and reaches browsers with future releases. See item 5 of the threat model.
- **Cloudflare settings as code.** DNS records, redirect rules and TLS settings are set in the dashboard, so a change there does not show in this repository or its checks.
- **Approvals on pull requests.** The ruleset requires a pull request and a passing check, but requires 0 approvals because I am the only author.
- **Extra scanners.** An OWASP ZAP baseline scan, gitleaks over the full history and Semgrep are not set up yet.
- **Dev-dependency scripts.** `npm ci` runs install scripts in CI. Using `--ignore-scripts` has not been tested with the Astro build.
