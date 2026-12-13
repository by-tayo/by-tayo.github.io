// Security regression checks for the built site. Run after `npm run build`.
// Fails (exit 1) if the build breaks any promise made on the Privacy page.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = 'dist';
const failures = [];
const fail = (msg) => failures.push(msg);

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(DIST);

// 1. No JavaScript shipped.
for (const f of files) {
  if (['.js', '.mjs', '.cjs'].includes(extname(f))) fail(`JavaScript file shipped: ${f}`);
}
const htmlFiles = files.filter((f) => extname(f) === '.html');
for (const f of htmlFiles) {
  const html = readFileSync(f, 'utf8');
  if (/<script\b/i.test(html)) fail(`<script> tag in ${f}`);
  if (/\son[a-z]+\s*=/i.test(html)) fail(`inline event handler in ${f}`);
  if (/javascript:/i.test(html)) fail(`javascript: URL in ${f}`);
  if (/<style\b/i.test(html)) fail(`inline <style> in ${f} (CSP has no unsafe-inline)`);
  if (/\sstyle\s*=/i.test(html)) fail(`inline style attribute in ${f} (CSP has no unsafe-inline)`);

  // 2. No external resource loads (plain <a href> links are navigation, not requests).
  const loads = [
    ...html.matchAll(/<(?:img|source|audio|video|iframe|embed|object|script)\b[^>]*\ssrc\s*=\s*["']([^"']+)["']/gi),
  ].map((m) => m[1]);
  // <link> tags that make the browser fetch something (canonical/alternate do not).
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = m[0].match(/\srel\s*=\s*["']([^"']+)["']/i)?.[1] ?? '';
    const href = m[0].match(/\shref\s*=\s*["']([^"']+)["']/i)?.[1];
    if (href && /stylesheet|preload|prefetch|modulepreload|preconnect|dns-prefetch|icon|manifest/i.test(rel)) loads.push(href);
  }
  for (const url of loads) {
    if (/^(https?:)?\/\//i.test(url)) fail(`external resource in ${f}: ${url}`);
    if (/^data:/i.test(url)) fail(`data: URI resource in ${f}`);
  }
  if (/\ssrcset\s*=\s*["'][^"']*https?:\/\//i.test(html)) fail(`external srcset in ${f}`);
}

// 3. No external or data: loads from CSS.
for (const f of files.filter((f) => extname(f) === '.css')) {
  const css = readFileSync(f, 'utf8');
  if (/url\(\s*["']?(https?:)?\/\//i.test(css)) fail(`external url() in ${f}`);
  if (/url\(\s*["']?data:/i.test(css)) fail(`data: URI in ${f}`);
  if (/@import\s+(url\()?\s*["']?(https?:)?\/\//i.test(css)) fail(`external @import in ${f}`);
}

// 4. Headers file: required headers present, CSP not weakened.
const hdrPath = join(DIST, '_headers');
if (!existsSync(hdrPath)) {
  fail('dist/_headers missing: no security headers would be applied');
} else {
  const hdr = readFileSync(hdrPath, 'utf8');
  const get = (name) => hdr.match(new RegExp(`^\\s+${name}:\\s*(.+)$`, 'im'))?.[1].trim();
  const must = {
    'Strict-Transport-Security': (v) => /max-age=(\d+)/.test(v) && Number(v.match(/max-age=(\d+)/)[1]) >= 31536000,
    'X-Content-Type-Options': (v) => v.toLowerCase() === 'nosniff',
    'X-Frame-Options': (v) => v.toUpperCase() === 'DENY',
    'Referrer-Policy': (v) => v.length > 0,
    'Permissions-Policy': (v) => v.length > 0,
    'Cross-Origin-Opener-Policy': (v) => v === 'same-origin',
    'Cross-Origin-Resource-Policy': (v) => v === 'same-origin',
  };
  for (const [name, ok] of Object.entries(must)) {
    const v = get(name);
    if (!v) fail(`missing header: ${name}`);
    else if (!ok(v)) fail(`weak header value: ${name}: ${v}`);
  }
  const csp = get('Content-Security-Policy');
  if (!csp) fail('missing header: Content-Security-Policy');
  else {
    if (!/(^|;\s*)default-src 'none'/.test(csp)) fail("CSP must start from default-src 'none'");
    if (/unsafe-inline|unsafe-eval/.test(csp)) fail('CSP allows unsafe-inline or unsafe-eval');
    if (/script-src|connect-src/.test(csp)) fail('CSP allows scripts or connections (site ships none)');
    if (/(^|[\s;])\*([\s;]|$)|https?:/.test(csp)) fail('CSP contains a wildcard or external origin');
    for (const d of ["frame-ancestors 'none'", "base-uri 'none'", "form-action 'none'", "object-src 'none'"]) {
      if (!csp.includes(d)) fail(`CSP missing directive: ${d}`);
    }
  }
}

// 5. security.txt present and not expired.
const stPath = join(DIST, '.well-known', 'security.txt');
if (!existsSync(stPath)) fail('security.txt missing');
else {
  const exp = readFileSync(stPath, 'utf8').match(/^Expires:\s*(.+)$/im)?.[1];
  if (!exp) fail('security.txt has no Expires field');
  else if (new Date(exp) <= new Date()) fail(`security.txt expired on ${exp}`);
}

if (failures.length) {
  console.error(`Security check FAILED (${failures.length}):`);
  for (const m of failures) console.error(`  - ${m}`);
  process.exit(1);
}
console.log(`Security check passed: ${htmlFiles.length} HTML file(s), ${files.length} total file(s) inspected.`);
