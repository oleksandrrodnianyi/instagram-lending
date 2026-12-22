// Builds the static landing in every language from src/ + i18n/*.json.
// English goes to /index.html (default, x-default); other languages to /<code>/index.html.
// Usage: node scripts/build.mjs   (no dependencies)
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES, SITE, DEFAULT } from '../src/locales.mjs';
import { renderPage } from '../src/page.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src/style.css'), 'utf8');
const load = code => JSON.parse(readFileSync(join(root, 'i18n', code + '.json'), 'utf8'));
const base = load(DEFAULT);

// Walk the English dictionary and fill anything a translation is missing.
const problems = [];
function merge(src, tr, path, code) {
  if (Array.isArray(src)) {
    if (!Array.isArray(tr) || tr.length !== src.length) { problems.push(`${code}: ${path} must be an array of ${src.length}`); return src; }
    return src.map((v, i) => merge(v, tr[i], `${path}[${i}]`, code));
  }
  if (src && typeof src === 'object') {
    const out = {};
    for (const k of Object.keys(src)) out[k] = merge(src[k], tr?.[k], path ? `${path}.${k}` : k, code);
    return out;
  }
  if (typeof tr !== 'string' || !tr.trim()) { problems.push(`${code}: missing ${path}`); return src; }
  if (src.includes('{privacyUrl}') && !tr.includes('{privacyUrl}')) problems.push(`${code}: ${path} lost {privacyUrl}`);
  return tr;
}

const urlOf = code => code === DEFAULT ? `${SITE}/` : `${SITE}/${code}`;
const pathOf = code => code === DEFAULT ? '/' : `/${code}`;
const available = LOCALES.filter(l => existsSync(join(root, 'i18n', l.code + '.json')));

// Remove stale locale folders, then write pages.
for (const l of LOCALES) if (l.code !== DEFAULT) rmSync(join(root, l.code), { recursive: true, force: true });

for (const l of available) {
  const t = l.code === DEFAULT ? base : merge(base, load(l.code), '', l.code);
  const alternates = available.map(a => ({ hreflang: a.hreflang, href: urlOf(a.code) }));
  alternates.push({ hreflang: 'x-default', href: urlOf(DEFAULT) });
  const html = renderPage({
    t, css, locale: l, url: urlOf(l.code), alternates,
    languages: available.map(a => ({ code: a.code, name: load(a.code).langName, href: pathOf(a.code), hreflang: a.hreflang, current: a.code === l.code })),
    privacyUrl: '/privacy', home: pathOf(l.code), site: SITE,
  });
  const out = l.code === DEFAULT ? join(root, 'index.html') : join(root, l.code, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

// sitemap with hreflang alternates
const today = new Date().toISOString().slice(0, 10);
const alt = available.map(a => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${urlOf(a.code)}"/>`).join('\n')
  + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf(DEFAULT)}"/>`;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${available.map(a => `  <url>\n    <loc>${urlOf(a.code)}</loc>\n    <lastmod>${today}</lastmod>\n${alt}\n  </url>`).join('\n')}
${['privacy', 'terms', 'refund'].map(p => `  <url>\n    <loc>${SITE}/${p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(root, 'sitemap.xml'), sitemap);
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Built ${available.length} languages: ${available.map(a => a.code).join(', ')}`);
if (problems.length) { console.log(`\n${problems.length} translation gaps (filled from English):\n` + problems.join('\n')); process.exitCode = 1; }
