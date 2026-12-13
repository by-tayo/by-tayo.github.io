# My Portfolio Website

Built with [Astro](https://astro.build) 7 (static output), strict TypeScript, Tailwind CSS v4 and content collections.
The page ships **no client JavaScript** and makes **no external requests**.
Live at [by-tayo-github-io.taniaiortiz.workers.dev](https://by-tayo-github-io.taniaiortiz.workers.dev).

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
- `src/data/site.ts`: name, email, links and the music tracks.
- `src/pages/index.astro`: page order.
- `src/components/*.astro`: sections, rendered to plain HTML at build time. ASCII headings are generated at build time by `src/lib/ascii.ts`.
- `src/styles/global.css`: theme tokens, fonts, animations, popover styles.
- `public/_headers`: security headers and caching rules (CSP, HSTS, ...). The "Security headers" table on the site is read from this file.
- `public/.well-known/security.txt`: how to report a security problem (RFC 9116). Its `Expires` date needs renewing before it passes.
- `public/`: résumé PDF, music, event images.

## How it avoids JavaScript

Theme switch (checkbox + `:has()`), event details (native `popover`), music (`<audio controls>`), scroll reveals (CSS `animation-timeline: view()`) and the contact link (`mailto:`) are all plain HTML and CSS. Fonts are self-hosted from npm packages.

## Deploying on Cloudflare (Workers static assets)

Cloudflare builds and deploys every push to `main` through Workers Builds. `wrangler.jsonc` points the deployment at `./dist`, and its `name` must match the Cloudflare project name.

| Setting                | Value                                                                  |
| ---------------------- | ---------------------------------------------------------------------- |
| Build command          | `npm run build`                                                        |
| Deploy command         | `npx wrangler deploy`                                                  |
| `NODE_VERSION`         | `22` (also set in `.node-version`)                                     |
| `SITE_URL` (optional)  | Final public origin, used for canonical and og URLs, e.g. `https://example.com` |

`public/_headers` is applied by Cloudflare at the edge. Vercel and `npm run preview` ignore it.

GitHub Pages is switched off on purpose (its source is set to GitHub Actions, with no workflow). Its Jekyll build cannot read an Astro project and would fail on every push.

## Security

- See [SECURITY.md](SECURITY.md) for how to report a vulnerability. Private vulnerability reporting is enabled on this repository.
- Dependabot alerts and security updates, malware alerts, secret scanning with push protection, and CodeQL code scanning are enabled.
- The deployed site sends the headers listed in `public/_headers` and documents them on the page under "How this site works" and "Privacy & performance".
