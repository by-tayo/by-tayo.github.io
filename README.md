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
| Content | JSON content collections for the home page, MDX collections for the Labs and CTFs pages, all validated by schemas at build time |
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
- `src/data/site.ts`: name, email, links and the music tracks.
- `src/pages/index.astro`: home page section order. `src/pages/labs/` and `src/pages/ctfs/`: the index pages and one route per lab or writeup page.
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

## Security

- See [SECURITY.md](SECURITY.md) for how to report a vulnerability. Private vulnerability reporting is enabled on this repository.
- Dependabot alerts and security updates, malware alerts, secret scanning with push protection, and CodeQL code scanning are enabled. Two-factor authentication is on for GitHub and Cloudflare.
- The deployed site sends the headers listed in `public/_headers` and documents them on the page under "How this site works" and "Privacy & performance".
- [docs/SETUP-GUIDE.md](docs/SETUP-GUIDE.md) is the step-by-step setup, with what failed along the way and the lessons learned. Read it if you want to copy this setup.
- [docs/THREAT-MODEL.md](docs/THREAT-MODEL.md) lists what could go wrong, the control for each risk, and what is still open.
- [docs/SECURE-CODING.md](docs/SECURE-CODING.md) maps each practice to the standard it follows (OWASP, NIST SSDF, OpenSSF Scorecard) and to where it is enforced.
- Two GitHub Actions workflows guard the site. **Security checks** rebuilds it on every push and fails on any script, external request, weakened header or CSP, or expired `security.txt` (`npm run security:check`). **Live site check** fetches the deployed site and checks the real response headers after each push and daily (`npm run live:check`). Security checks also run `npm audit` (fails on high or critical advisories in shipped dependencies) and `npm audit signatures`. An **OpenSSF Scorecard** workflow scores the repository's supply-chain practices weekly, and `.github/dependabot.yml` keeps the pinned action hashes and npm dependencies updated. All workflows are pinned to exact commit hashes.
- Custom domain, set up 2026-12-19: www.bytayo.com is the canonical address. `http://bytayo.com` upgrades to HTTPS on the same host, then a Cloudflare Redirect Rule sends it to www with a 301. At the Cloudflare edge: Always Use HTTPS, minimum TLS 1.2 (TLS 1.3 on), and HSTS for 12 months with `includeSubDomains` and `preload`, which also covers the redirect. In DNS: DNSSEC turned on, a CAA record allowing `letsencrypt.org` (Cloudflare publishes the other certificate authorities it uses), and records that block email spoofing for a domain that sends no mail (SPF `-all`, DMARC `p=reject`, an empty DKIM key). bytayo.com was submitted to the HSTS preload list on 2026-12-19 and is pending. These settings live in the Cloudflare dashboard, not in this repository.
- One origin only, since 2026-12-21: the site Worker's `workers.dev` address is turned off. It served the same build but sat outside the domain hardening (DNSSEC, CAA, the redirect rule), so it was a second way in. No link pointed at it any more, and the live check already tests www.bytayo.com. Preview URLs are off as well.
- Independent scans on 2026-12-13: Mozilla HTTP Observatory A+ (155/100) and Security Headers A+, both rerun after adding `Cross-Origin-Embedder-Policy`. The saved before and after reports are in [docs/scans](docs/scans).
- Independent scans on 2026-12-19 against the custom domain www.bytayo.com: Mozilla HTTP Observatory A+ (155/100, 12 of 12 tests) and Security Headers A+. Reports are in [docs/scans](docs/scans).
- Both scans are re-run after any header, edge-setting or domain change. [docs/scans/README.md](docs/scans/README.md) has the naming rule and a log of every run.
- Build alerts, set up 2026-12-21: Cloudflare sends build success and failure events through a queue to a small notifier Worker (a separate private repository), which posts to a private Discord channel. The webhook URL and an optional read-only API token are stored as Worker secrets, not in either repository. See [docs/BUILD-ALERTS.md](docs/BUILD-ALERTS.md).
- Software bill of materials: every run of the Security checks workflow generates a CycloneDX SBOM of the full dependency tree in `package-lock.json`, build tooling included, and keeps it for 90 days as the `sbom-cyclonedx` artifact on the run's summary page. Run `npm run sbom` to make one locally (`sbom.cdx.json`, not committed). GitHub's dependency graph can also export an SPDX SBOM (Insights → Dependency graph → Export SBOM).

## Known gaps and what's next

Status as of 2026-12-14: the checks, scans and hardening above are done and passing, and `main` is protected by a ruleset: no force pushes, no branch deletion, and every change needs a pull request with the Security checks job (`check`) passing. Required approvals are set to 0 because this is a solo repository.

Open items, most important first:

1. **Renew `security.txt`** before it expires on 2027-06-13. The live check starts warning 30 days before.
2. **Five moderate `npm audit` findings** remain, all from one `css-what` advisory that reaches the project through `svgo` and `astro`. They only affect the build, and the only automatic fix would downgrade Astro. Re-check when Astro or `svgo` ships an update.
3. **Confirm HSTS preload.** bytayo.com was submitted on 2026-12-19. Check [hstspreload.org](https://hstspreload.org/) until the status reads "preloaded", then update item 5 of the threat model.
4. **Major Dependabot upgrades were closed on purpose.** TypeScript 7 cannot install because `@astrojs/check` only supports TypeScript 5 and 6, and `@types/node` 26 does not match the Node 22 build. Dependabot is set to ignore major bumps of both until then (`.github/dependabot.yml`). Revisit when the Astro tooling catches up.
5. **GCP Labs and Cisco Packet Tracer writeups.** Moved from Mintlify on 2026-12-19 as outlines only, so they are listed as in progress on `/labs/` without pages. Add them as `src/content/labs/gcp-labs/` and `src/content/labs/packet-tracer/` once written, and move their entries from `labsInProgress` to `labGroups` in `src/data/writeups.ts`.
