// @ts-check
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import tailwindcss from '@tailwindcss/vite'

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Canonical origin used for <link rel="canonical"> and og:url.
  // Defaults to the custom domain; SITE_URL (Cloudflare build variable) overrides it.
  site: process.env.SITE_URL ?? 'https://www.bytayo.com',

  // Fully prerendered: `npm run build` emits plain files into ./dist and there is no server runtime.
  output: 'static',

  build: {
    // Never inline CSS into <style> tags. The Content-Security-Policy in public/_headers has no
    // 'unsafe-inline' for styles, so every stylesheet has to ship as an external, hashed file.
    inlineStylesheets: 'never',
  },

  markdown: {
    // Prism marks code with token classes. Shiki (the default) writes inline style="" attributes,
    // which the CSP (no 'unsafe-inline') and the security check would both reject.
    syntaxHighlight: 'prism',
  },

  integrations: [
    // No UI framework integration on purpose: nothing hydrates, so no framework JavaScript is shipped.
    // MDX powers the Labs and CTFs pages (src/content/labs, src/content/ctfs); it adds no client code.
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
