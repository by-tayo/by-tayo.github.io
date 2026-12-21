# Setup guide: a zero-JavaScript portfolio with checked security

This is how this site was built and hardened, what broke along the way, and what I would tell someone copying the setup. It is written from the real history of this repository, including the mistakes.

The result: a static [Astro](https://astro.build/) site on Cloudflare Workers with no client-side JavaScript, security headers that score A+ on Mozilla HTTP Observatory (155/100) and Security Headers, and CI that fails the build if any of that regresses.

## What you end up with

| Piece | What it does |
| --- | --- |
| Astro static build | Outputs plain HTML and CSS only. No scripts ship. |
| Cloudflare Workers static assets | Hosts `dist/` and applies `public/_headers` at the edge. |
| `scripts/security-check.mjs` | Fails the build on scripts, inline handlers or styles, external loads, weak headers or an expired `security.txt`. |
| `scripts/live-check.mjs` | Checks the deployed site's real response headers after every push and daily. |
| GitHub Actions | Security checks, live check, CodeQL and OpenSSF Scorecard, all pinned to commit hashes. |
| Repository ruleset | `main` needs a pull request and a passing check. No force pushes or deletion. |
| `docs/THREAT-MODEL.md` and `docs/scans/` | What can go wrong, the control for each risk, and saved scan reports as evidence. |

## Steps, in the order that worked

1. **Build the site as static HTML with no client JavaScript.** Use CSS for the theme toggle, the native `popover` attribute and native `<audio>`, and a `mailto:` link in place of a contact form. Self-host fonts. Set `inlineStylesheets: 'never'` so the CSP needs no `style-src 'unsafe-inline'`.
2. **Deploy on Cloudflare Workers static assets.** Settings that matter: build command `npm run build`, deploy command `npx wrangler deploy`, `NODE_VERSION=22`, production branch `main`. In `wrangler.jsonc`, `name` must match the Cloudflare project name and the assets directory is `./dist`.
3. **Write `public/_headers`.** Mine sends HSTS (one year, `includeSubDomains`, `preload`), a CSP that starts from `default-src 'none'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and the three cross-origin policies (COOP and CORP `same-origin`, COEP `require-corp`).
4. **Add `security.txt` and `SECURITY.md`.** Turn on private vulnerability reporting. Put the `security.txt` expiry in your calendar, because the check fails when it lapses (mine expires 2027-06-13).
5. **Turn on the GitHub security features.** Dependabot alerts and updates, secret scanning with push protection, CodeQL, and two-factor authentication on GitHub and Cloudflare.
6. **Add the checks to CI.** Install with `npm ci`, then `npm audit --omit=dev --audit-level=high`, `npm audit signatures`, `npm run lint`, `npm run build`, and the security check. Name the job `check` so the ruleset can require it.
7. **Add the live check.** It fetches the deployed URL and reuses the same header rules as the build check (`scripts/header-rules.mjs`), so the two cannot drift apart.
8. **Pin every Action to a full commit hash** with the version in a comment, and let Dependabot update them.
9. **Run the independent scans and save the reports.** Mozilla HTTP Observatory and Security Headers both export PDFs. Re-run them after any header change.
10. **Protect `main` with a ruleset last.** Once it is on, nobody can push straight to `main`, so do your direct-push cleanup first.

## What went wrong, and what fixed it

| What happened | Cause | Fix | Lesson |
| --- | --- | --- | --- |
| Cloudflare checks failed on every pull request and Dependabot branch | Cloudflare builds non-production branches with `npx wrangler preview`, which needs a `previews` block in `wrangler.jsonc`. Adding an empty block did not fix its own pull request. | Turned off "Builds for Preview branches". GitHub Actions still checks every pull request. | Decide whether you need preview builds before you enable them. A required-looking red check is not always worth fixing. |
| Production branch was briefly set to a feature branch | While changing Cloudflare settings I set the wrong branch. A screenshot of the settings page showed it. | Set it back to `main` and confirmed the next automatic build deployed. | After any settings change, re-open the page and read it back. |
| Live check flagged the site's own canonical link as an external resource | The check treated every `<link href="https://...">` as a load. | Only `<link>` tags that fetch something (stylesheet, preload, icon) are checked. | Test the checker against your real output, not only against bad input. |
| `npm run lint` was broken but CI stayed green | A leftover config fragment from the framework migration. CI never ran lint. | Fixed `.oxlintrc.json` and added lint to the Security checks workflow. | A check that is not in CI is not a check. |
| A TypeScript 7 upgrade seemed to pass my test | `npm ci` had actually failed with a peer-dependency error (`@astrojs/check` supports TypeScript 5 and 6) and the build ran on the old `node_modules`. | Closed the upgrade and told Dependabot to ignore major bumps of `typescript` and `@types/node`. | Check that the install succeeded before trusting a build result. |
| I wrote that a `workers.dev` site cannot be on the HSTS preload list | Observatory then reported the host as preloaded, most likely because the shared `workers.dev` domain is on the list. | Corrected the threat model. Submitting your own domain needs a custom domain. | Claims in a threat model need evidence. Fix the wording when a scan contradicts it. |
| Node 20 deprecation warnings in Actions | Actions referenced by tag used an older runtime. | Pinned `actions/checkout` and `actions/setup-node` to commit hashes of releases that run on Node 24. | Pinning fixed two things at once: supply-chain risk and the warning. |
| GitHub shows "JavaScript 7%" for a zero-JS site | GitHub counts `astro.config.mjs` and `scripts/*.mjs`. They run at build time. `dist/` has 0 script tags and 0 `.js` files. | Added a note to the README explaining it. | Say what the number means before a reader assumes the worst. |
| Direct pushes to `main` stopped working | That is what the ruleset is for. | Every change now goes through a pull request. | Turn it on deliberately and finish your direct pushes first. |
| Docs written with AI assistance overstated what was done | A generated page said each OWASP Top 10 category was "checked" and ASVS was "used as a checklist". I could not find evidence of either. | Reworded to "mapped to" and "used as a reference". | Read every sentence of generated documentation and delete what you cannot back up. |
| Too many pull requests from the AI assistant | Each suggestion became its own pull request. | Reviewed them one by one, merged what was useful, closed the rest. | Decide the scope first. Ask for one batch, not a stream. |

## Results

| Scan | Before COEP | After COEP |
| --- | --- | --- |
| Mozilla HTTP Observatory | A+ 145/100 | A+ 155/100 (12 of 12 tests) |
| Security Headers | A+ | A+ |

Saved reports are in [`docs/scans`](scans). The control for each risk is in the [threat model](THREAT-MODEL.md).

## Lessons that apply to any project like this

- **Measure, then claim.** Every sentence on the site and in the docs about security points at a check or a saved report.
- **Share the rules between the build check and the live check.** One source of truth for headers.
- **Test the checks by breaking things on purpose.** I injected a script, weakened the CSP and removed `X-Frame-Options`, and confirmed the checks failed.
- **Fewer moving parts means fewer failures.** Zero client JavaScript removed most of the attack surface and most of the CSP.
- **A solo repository still benefits from a ruleset.** Required approvals are 0 because I am the only author, but the pull request and the passing `check` still apply to me.
- **Write down what is still open.** The README lists the gaps (`security.txt` renewal, pending HSTS preload, moderate build-time audit findings with their dependency path) instead of hiding them.

## To copy this setup

1. Fork or copy the repository and replace the content in `src/content/` (JSON files).
2. Create a Cloudflare Workers project with the settings in step 2, and set `name` in `wrangler.jsonc` to match.
3. Change `SITE_URL` (the default in `scripts/live-check.mjs` and `astro.config.mjs` is my domain, www.bytayo.com) and the `security.txt` contact and expiry.
4. Run `npm ci`, `npm run lint`, `npm run build` and `npm run security:check` locally before the first push.
5. Push, wait for the Cloudflare build, then run `npm run live:check` and both independent scans.
6. Turn on the ruleset and the GitHub security features.

If you adapt your own CSP, keep the checks in `scripts/header-rules.mjs` in step with it. They require `default-src 'none'` and reject `unsafe-inline`, `unsafe-eval`, wildcards and external origins.
