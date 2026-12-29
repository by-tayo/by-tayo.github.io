// Checks the DEPLOYED site: real response headers, security.txt, and no scripts on the home, Labs, CTFs, Coding and Linux pages.
// Usage: node scripts/live-check.mjs [url]   (or set SITE_URL)
// Retries for a few minutes so it can run right after a push while Cloudflare is still deploying.
import { checkHeaders } from './header-rules.mjs';

const base = (process.argv[2] || process.env.SITE_URL || 'https://www.bytayo.com').replace(/\/$/, '');
const attempts = Number(process.env.ATTEMPTS ?? 10);
const delayMs = Number(process.env.DELAY_MS ?? 30000);

async function once() {
  const problems = [];
  const res = await fetch(`${base}/`, { redirect: 'manual' });
  if (res.status !== 200) problems.push(`GET / returned ${res.status}`);
  problems.push(...checkHeaders((n) => res.headers.get(n) ?? undefined));
  const html = await res.text();
  if (/<script\b/i.test(html)) problems.push('<script> tag in live page');

  // The Labs, CTFs, Coding and Linux sections are separate pages; check they are served with the same headers.
  for (const path of ['/labs/', '/ctfs/', '/coding/', '/linux/']) {
    const page = await fetch(`${base}${path}`, { redirect: 'manual' });
    if (page.status !== 200) {
      problems.push(`GET ${path} returned ${page.status}`);
      continue;
    }
    problems.push(...checkHeaders((n) => page.headers.get(n) ?? undefined).map((m) => `${path}: ${m}`));
    if (/<script\b/i.test(await page.text())) problems.push(`<script> tag in ${path}`);
  }

  const st = await fetch(`${base}/.well-known/security.txt`, { redirect: 'manual' });
  if (st.status !== 200) problems.push(`security.txt returned ${st.status}`);
  else {
    const exp = (await st.text()).match(/^Expires:\s*(.+)$/im)?.[1];
    if (!exp) problems.push('security.txt has no Expires field');
    else {
      const days = (new Date(exp) - new Date()) / 86400000;
      if (days <= 0) problems.push(`security.txt expired on ${exp}`);
      else if (days < 30) problems.push(`security.txt expires in ${Math.floor(days)} days (${exp}): renew it`);
    }
  }
  return problems;
}

let last = [];
for (let i = 1; i <= attempts; i++) {
  try {
    last = await once();
  } catch (e) {
    last = [`request failed: ${e.message}`];
  }
  if (last.length === 0) {
    console.log(`Live check passed for ${base} (attempt ${i}).`);
    process.exit(0);
  }
  if (i < attempts) {
    console.log(`Attempt ${i}/${attempts} found ${last.length} problem(s); retrying in ${delayMs / 1000}s...`);
    await new Promise((r) => setTimeout(r, delayMs));
  }
}
console.error(`Live check FAILED for ${base}:`);
for (const m of last) console.error(`  - ${m}`);
process.exit(1);
