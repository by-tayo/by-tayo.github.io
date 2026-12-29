# My Portfolio Website

Built with [Astro](https://astro.build) 7 (static output), strict TypeScript, Tailwind CSS v4 and content collections.
The page ships **no client JavaScript** and makes **no external requests**.
Live at [www.bytayo.com](https://www.bytayo.com) (bytayo.com redirects there). The Worker's `workers.dev` address was turned off on 2026-12-21, so the custom domain is the only way to reach the site.

## Architecture

```mermaid
flowchart LR
  dev["Local development<br/>Astro, strict TypeScript"] -->|git push to main| repo["Public GitHub repository"]
  repo --> ci["GitHub Actions<br/>Security checks, CodeQL, Scorecard"]
  repo -->|Workers Builds| build["Cloudflare build<br/>npm run build, wrangler deploy"]
  build --> edge["Cloudflare edge over HTTPS<br/>security headers from _headers"]
  edge --> visitor["Visitor's browser<br/>static HTML, no scripts"]
  live["Live site check<br/>GitHub Actions"] -.->|fetches and tests headers| edge
```

There is no origin server and no backend at request time. A push to `main` is built into static files and served from Cloudflare's edge.

| Layer | What it uses |
| --- | --- |
| Framework | Astro 7, static output, no client JavaScript |
| Language | Strict TypeScript |
| Styling | Tailwind CSS v4, self-hosted Inter and JetBrains Mono fonts |
| Content | JSON content collections for the home page, MDX collections for the Labs, CTFs, Coding and Linux pages, all validated by schemas at build time |
| Hosting | Cloudflare Workers static assets |
| Automation | GitHub Actions: security checks, live site check, CodeQL, OpenSSF Scorecard |
| Build alerts | Cloudflare Queue and a small Worker post each build result to a private Discord channel |
| Dependencies | Dependabot version and security updates, `npm audit` in CI |

## Commands

| Command           | What it does                                      |
| ----------------- | ------------------------------------------------- |
| `npm install`     | Install dependencies                              |
| `npm run dev`     | Local dev server at `localhost:4321`              |
| `npm run build`   | Type-check (`astro check`) and build to `./dist/` |
| `npm run preview` | Preview the production build (without `_headers`) |
| `npm run lint`    | Lint with oxlint                                  |

## Where things live

- `src/content/*.json`: all the lists (projects, events, experience, leadership, research, certifications, tools). Edit text here. Schemas are in `src/content.config.ts`, so a typo fails the build.
- `src/content/labs/<lab>/*.mdx` and `src/content/ctfs/<platform>/<room>/*.mdx`: the lab builds (`/labs/`) and CTF writeups (`/ctfs/`), one MDX file per page, with screenshots in an `images/` folder beside them. `src/data/writeups.ts` lists the groups and their index-page text. Pages can use `<Steps>`, `<Card>`, `<Note>`, `<Tip>`, `<Warning>`, `<Accordion>` and `<Frame>` (in `src/components/doc/`), all plain HTML.
- `src/content/coding/<set>/*.mdx`: coding practice (`/coding/`), set up the same way as the labs, with groups in `codingGroups` in `src/data/writeups.ts`.
- `src/content/linux/<skill>/*.mdx`: Linux command notes (`/linux/`), set up the same way, with groups in `linuxGroups` in `src/data/writeups.ts`.
  - To add a practice lab, copy a file in `src/content/linux/exercises/`, give it the next lab number and `order`, and keep its shape: goal, numbered parts, answers in `<Accordion>`, links to the notes. Then add a row to the table in `exercises/overview.mdx`. The sidebar and the previous/next links update on their own.
- `src/data/site.ts`: name, email, links and the music tracks.
- `src/pages/index.astro`: home page section order. `src/pages/labs/`, `src/pages/ctfs/`, `src/pages/coding/` and `src/pages/linux/`: the index pages and one route per lab or writeup page.
- `src/components/*.astro`: sections, rendered to plain HTML at build time. ASCII headings are generated at build time by `src/lib/ascii.ts`.
- `src/styles/global.css`: theme tokens, fonts, animations, popover styles.
- `public/_headers`: security headers and caching rules (CSP, HSTS, ...). The "Security headers" table on the site is read from this file.
- `public/.well-known/security.txt`: how to report a security problem (RFC 9116). Its `Expires` date needs renewing before it passes.
- `public/`: résumé PDF, music, event images.

## How it avoids JavaScript

Theme switch (checkbox + `:has()`), event details (native `popover`), music (`<audio controls>`), scroll reveals (CSS `animation-timeline: view()`), the contact link (`mailto:`), and the collapsible sections and mobile page list on the Labs and CTFs pages (`<details>`) are all plain HTML and CSS. Code blocks are highlighted at build time with Prism, which uses classes rather than inline styles. Fonts are self-hosted from npm packages.

The JavaScript that GitHub counts in this repository is build and CI tooling only: `astro.config.mjs` and the check scripts in `scripts/`. It runs on the build machine and in GitHub Actions and is never sent to visitors. The built site contains no `.js` files, and the Security checks workflow fails if one appears.

## Deploying on Cloudflare (Workers static assets)

Cloudflare builds and deploys every push to `main` through Workers Builds. `wrangler.jsonc` points the deployment at `./dist`, and its `name` must match the Cloudflare project name.

| Setting                | Value                                                                  |
| ---------------------- | ---------------------------------------------------------------------- |
| Build command          | `npm run build`                                                        |
| Deploy command         | `npx wrangler deploy`                                                  |
| `NODE_VERSION`         | `22` (also set in `.node-version`)                                     |
| Production branch      | `main`                                                                 |
| Builds for preview branches | Off (see below)                                                   |
| `SITE_URL` (optional)  | Final public origin, used for canonical and og URLs, e.g. `https://example.com` |

Preview builds are turned off on purpose. Cloudflare builds branches and pull requests with `npx wrangler preview`, which failed on every Dependabot branch, and the site only needs `main` built. Checks on pull requests still run in GitHub Actions. If preview builds are ever turned back on, protect the preview URLs with Cloudflare Access first (see [docs/BUILD-ALERTS.md](docs/BUILD-ALERTS.md)).

Every build result is posted to a private Discord channel, so a broken deploy is noticed without opening the dashboard. How it works, how to test it and what had to be fixed are in [docs/BUILD-ALERTS.md](docs/BUILD-ALERTS.md).

`public/_headers` is applied by Cloudflare at the edge. Vercel and `npm run preview` ignore it.

GitHub Pages is switched off on purpose (its source is set to GitHub Actions, with no workflow). Its Jekyll build cannot read an Astro project and would fail on every push.

## How deploys are gated

Cloudflare deploys whatever lands on `main` and nothing else, so the gate is what it takes to land on `main`.

1. Production builds only run for `main`. Builds for other branches are off.
2. Nothing reaches `main` without a pull request. The `rulethemain` ruleset blocks direct pushes, force pushes and deletion, requires the Security checks job (`check`) to pass on the pull request, and has no bypass list.
3. After the merge, Cloudflare builds and deploys. At the same time, Security checks runs again on `main`, and the Live site check tests the real headers once the new version is up. These run beside the deploy, not before it: they catch a problem after the fact, and a build alert reports the result.

What the gate does not cover:

- The ruleset does not require a branch to be up to date before merging. Two pull requests that each pass could combine into a result that was never checked; Security checks on `main` would then fail after the deploy.
- Anyone with deploy rights in Cloudflare can deploy without GitHub: Retry build or a new deployment in the dashboard, or `wrangler deploy` from a machine signed in to the account. A retry rebuilds a commit that already passed; the other two skip the checks. The protection there is two-factor authentication on the Cloudflare account, and the Live site check catches header changes within a day.
- As the repository owner I can edit or turn off the ruleset.

To undo a bad deploy:

1. In Cloudflare, open the `by-tayo-github-io` Worker, go to Deployments and roll back to the last good version (or run `npx wrangler rollback`). This takes effect within seconds and does not touch GitHub.
2. Revert the bad commit with a pull request, so the next merge does not deploy it again.
3. Re-run the Live site check, and both scans if headers or edge settings were involved.

## Security

The site has almost nothing to attack: no backend, no forms, no logins, no cookies and no JavaScript sent to visitors. Most of the work below keeps it that way and proves it. Every control has a price, listed in the last column.

| Risk | Control | What it costs |
| --- | --- | --- |
| Script injection (XSS) | No client JavaScript. CSP starts from `default-src 'none'` with no `script-src`. The build fails if a script appears | No client-side features such as search, analytics or forms. Interactivity is limited to what HTML and CSS can do |
| The page quietly loads something from another site | No external requests and self-hosted fonts; the CSP blocks other origins and the security check fails on any external load | Everything must be hosted here. Inline styles are banned too, which is why code highlighting uses Prism instead of Shiki |
| Another site frames or embeds this one | `frame-ancestors 'none'`, `X-Frame-Options: DENY`, plus COOP and CORP `same-origin` and COEP `require-corp` | The site cannot be embedded anywhere, and it cannot embed content from other sites (a video, a remote image) unless they send CORP headers |
| Downgrade to plain HTTP | HSTS for a year with `includeSubDomains` and `preload`; bytayo.com submitted to the preload list | Preload is close to one-way: removal takes months to reach browsers, and every subdomain must serve HTTPS while it lasts |
| Forged DNS answers or a mis-issued certificate | DNSSEC and a CAA record | A DNS move or a new certificate authority takes extra steps: DNSSEC off before changing DNS provider, CAA updated before using another CA |
| Email sent in the name of @bytayo.com | SPF `-all`, DMARC `p=reject`, an empty DKIM key | These records must change before any @bytayo.com mailbox can send mail |
| A second address serves the site outside the domain hardening | The Worker's `workers.dev` address and preview URLs are turned off | Old links to the `workers.dev` address no longer work |
| An edit weakens a header or the CSP | Security checks on every pull request and every push to `main`, and the Live site check after each push and daily, both using `scripts/header-rules.mjs` | Every header change needs a matching rule change. The checks only test what is written into them |
| A vulnerable or malicious npm package changes the build | Lockfile and `npm ci`, `npm audit` (fails on high or critical in shipped dependencies), `npm audit signatures`, Dependabot, and a CycloneDX SBOM on every run | Dependabot pull requests to review. Moderate build-only findings are tracked rather than blocked (see Known gaps) |
| A tampered GitHub Action | Every action pinned to a full commit hash, updated by Dependabot | Updates arrive as hash changes that need checking |
| An unchecked change reaches production | Ruleset on `main` (pull request and passing `check` required, no force pushes or deletion). See [How deploys are gated](#how-deploys-are-gated) | Every change, even a typo fix, needs a pull request. Approvals are 0 because I am the only author, so the review is automated, not a second person |
| Someone takes over the GitHub or Cloudflare account | Two-factor authentication on both | Low cost. Phishing-resistant security keys would be stronger than app codes |
| A broken deploy goes unnoticed | Build alerts to a private Discord channel ([docs/BUILD-ALERTS.md](docs/BUILD-ALERTS.md)) | A second repository and Worker to maintain, and a webhook secret to rotate if it leaks |
| A researcher finds a flaw and has no safe way to report it | [SECURITY.md](SECURITY.md), `/.well-known/security.txt`, private vulnerability reporting | `security.txt` expires and must be renewed (next: before 2027-06-13) |

Evidence and details:

- [docs/THREAT-MODEL.md](docs/THREAT-MODEL.md) lists each threat, its control and the risk that remains, and says when it is reviewed. [docs/SECURE-CODING.md](docs/SECURE-CODING.md) maps each practice to the standard it follows (OWASP, NIST SSDF, OpenSSF Scorecard). [docs/SETUP-GUIDE.md](docs/SETUP-GUIDE.md) is the step-by-step setup, with what failed along the way.
- GitHub security features: Dependabot alerts and security updates, malware alerts, secret scanning with push protection, CodeQL, OpenSSF Scorecard (weekly) and private vulnerability reporting.
- The checks: **Security checks** (`npm run security:check`) rebuilds the site on every pull request and every push to `main` and fails on any script, external request, weakened header or CSP, or expired `security.txt`. **Live site check** (`npm run live:check`) fetches the deployed site and checks the real response headers after each push and daily.
- Custom domain, set up 2026-12-19: www.bytayo.com is the canonical address. `http://bytayo.com` upgrades to HTTPS on the same host, then a Cloudflare Redirect Rule sends it to www with a 301. At the edge: Always Use HTTPS, minimum TLS 1.2 (TLS 1.3 on), and HSTS for 12 months with `includeSubDomains` and `preload`. bytayo.com was submitted to the HSTS preload list on 2026-12-19 and is pending. These settings live in the Cloudflare dashboard, not in this repository.
- Independent scans: Mozilla HTTP Observatory A+ (155/100, 12 of 12 tests) and Security Headers A+, on 2026-12-13 (before and after adding COEP) and on 2026-12-19 against www.bytayo.com. Both are re-run after any header, edge-setting or domain change; [docs/scans/README.md](docs/scans/README.md) has the reports and a log of every run.
- Software bill of materials: every Security checks run generates a CycloneDX SBOM of the full dependency tree in `package-lock.json` and keeps it for 90 days as the `sbom-cyclonedx` artifact. Run `npm run sbom` to make one locally (`sbom.cdx.json`, not committed).

## Known gaps and what's next

Status as of 2026-12-21: the checks, scans and hardening above are done and passing, and `main` is protected by a ruleset: no force pushes, no branch deletion, and every change needs a pull request with the Security checks job (`check`) passing. Required approvals are set to 0 because this is a solo repository.

Open items, most important first:

1. **Renew `security.txt`** before it expires on 2027-06-13. The live check starts warning 30 days before.
2. **Moderate `npm audit` findings from one package.** As of 2026-12-21, `npm audit` lists 5 affected packages (`css-what`, `css-select`, `svgo`, `astro`, `@astrojs/mdx`), all caused by 3 advisories in `css-what`: [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) (CSS injection through re-emitted selectors) and [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) and [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) (stack overflows on deeply nested selectors). The path is `astro` → `svgo` → `css-select` → `css-what`; `svgo` is an SVG optimizer that only runs while the site is built.
    - Why it cannot reach visitors: these packages only process files from this repository during the build, and the built site contains no JavaScript (the security check fails if any appears), so none of their code is shipped. The realistic worst case is a malicious SVG committed here crashing or skewing the build, which a pull request and its checks would show.
    - Why it is not fixed yet: the only automatic fix downgrades Astro to 5.x, a breaking change.
    - Reassess on every Astro or `svgo` release, and by 2027-03-21 at the latest (the next threat model review). A separate `semver` advisory found on 2026-12-21 was fixed the same day by updating `semver` to 7.8.6. High-severity `domutils` advisories on the same path, found on 2026-12-24, are fixed by the `overrides` entry in `package.json` (`domutils` 4.1.2 or later). Remove it once `css-select` or `svgo` pulls in a fixed version by itself.
3. **Confirm HSTS preload.** bytayo.com was submitted on 2026-12-19. Check [hstspreload.org](https://hstspreload.org/) until the status reads "preloaded", then update item 5 of the threat model.
4. **Major Dependabot upgrades were closed on purpose.** TypeScript 7 cannot install because `@astrojs/check` only supports TypeScript 5 and 6, and `@types/node` 26 does not match the Node 22 build. Dependabot is set to ignore major bumps of both until then (`.github/dependabot.yml`). Revisit when the Astro tooling catches up.
5. **GCP Labs and Cisco Packet Tracer writeups.** Moved from Mintlify on 2026-12-19 as outlines only, so they are listed as in progress on `/labs/` without pages. Add them as `src/content/labs/gcp-labs/` and `src/content/labs/packet-tracer/` once written, and move their entries from `labsInProgress` to `labGroups` in `src/data/writeups.ts`.
