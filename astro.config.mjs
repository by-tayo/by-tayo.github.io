// @ts-check
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import tailwindcss from '@tailwindcss/vite'

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Canonical origin used for <link rel="canonical"> and og:url.
  // Set SITE_URL in the Cloudflare Pages project (Settings > Variables) once the final domain is known.
  site: process.env.SITE_URL ?? 'https://by-tayo-github-io.taniaiortiz.workers.dev',

  // Fully prerendered: `npm run build` emits plain files into ./dist and there is no server runtime.
  output: 'static',

  build: {
    // Never inline CSS into <style> tags. The Content-Security-Policy in public/_headers has no
    // 'unsafe-inline' for styles, so every stylesheet has to ship as an external, hashed file.
    inlineStylesheets: 'never',
  },

  integrations: [
    // No UI framework integration on purpose: nothing hydrates, so no framework JavaScript is shipped.
    // MDX stays available for future writeups; it adds no client code.
    mdx(),
  ],

  vite: {
    plugins: [tailwindcss()],
    build: {
      // Never turn small assets (fonts, images) into data: URIs, which the CSP (font-src/img-src 'self') would block.
      assetsInlineLimit: 0,
    },
  },
})
