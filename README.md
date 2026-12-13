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
- `public/`: résumé PDF, music, event images.

## How it avoids JavaScript

Theme switch (checkbox + `:has()`), event details (native `popover`), music (`<audio controls>`), scroll reveals (CSS `animation-timeline: view()`) and the contact form (`mailto:`) are all plain HTML and CSS. Fonts are self-hosted from npm packages.

## Deploying on Cloudflare (Workers static assets)

| Setting                | Value                                                                  |
| ---------------------- | ---------------------------------------------------------------------- |
| Framework preset       | Astro                                                                  |
| Build command          | `npm run build`                                                        |
| Build output directory | `dist`                                                                 |
| `NODE_VERSION`         | `22` (also set in `.node-version`)                                     |
| `SITE_URL` (optional)  | Final public origin, used for canonical and og URLs, e.g. `https://example.com` |

`public/_headers` is applied by Cloudflare at the edge. Vercel and `npm run preview` ignore it.
