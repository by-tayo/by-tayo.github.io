// Shared header rules, used by the build check and the live-site check.
// `get(name)` returns a header's value (or undefined). Returns a list of problems.
export function checkHeaders(get) {
  const problems = [];
  const must = {
    'Strict-Transport-Security': (v) =>
      Number(v.match(/max-age=(\d+)/)?.[1] ?? 0) >= 31536000 && /includeSubDomains/i.test(v),
    'X-Content-Type-Options': (v) => v.toLowerCase() === 'nosniff',
    'X-Frame-Options': (v) => v.toUpperCase() === 'DENY',
    'Referrer-Policy': (v) => ['no-referrer', 'same-origin', 'strict-origin', 'strict-origin-when-cross-origin'].includes(v.toLowerCase()),
    'Permissions-Policy': (v) => ['camera', 'microphone', 'geolocation', 'payment', 'usb'].every((f) => v.includes(`${f}=()`)),
    'Cross-Origin-Opener-Policy': (v) => v === 'same-origin',
    'Cross-Origin-Resource-Policy': (v) => v === 'same-origin',
    'Cross-Origin-Embedder-Policy': (v) => v === 'require-corp' || v === 'credentialless',
  };
  for (const [name, ok] of Object.entries(must)) {
    const v = get(name);
    if (!v) problems.push(`missing header: ${name}`);
    else if (!ok(v)) problems.push(`weak header value: ${name}: ${v}`);
  }
  const csp = get('Content-Security-Policy');
  if (!csp) {
    problems.push('missing header: Content-Security-Policy');
  } else {
    if (!/(^|;\s*)default-src 'none'/.test(csp)) problems.push("CSP must start from default-src 'none'");
    if (/unsafe-inline|unsafe-eval/.test(csp)) problems.push('CSP allows unsafe-inline or unsafe-eval');
    if (/script-src|connect-src/.test(csp)) problems.push('CSP allows scripts or connections (site ships none)');
    if (/(^|[\s;])\*([\s;]|$)|https?:/.test(csp)) problems.push('CSP contains a wildcard or external origin');
    for (const d of ["frame-ancestors 'none'", "base-uri 'none'", "form-action 'none'", "object-src 'none'"]) {
      if (!csp.includes(d)) problems.push(`CSP missing directive: ${d}`);
    }
  }
  return problems;
}
