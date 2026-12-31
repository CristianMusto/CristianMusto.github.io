/**
 * Last step of `npm run build:pages`, on the prerendered files:
 * - adds a Content Security Policy to every page of the app (GitHub Pages cannot send headers);
 *   inline scripts are allowed one by one through their hash;
 * - writes sitemap.xml and robots.txt from the pages that exist.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'dist/nightsky/browser';
const SITE = 'https://cristianmusto.github.io';
const LANGS = ['en', 'it'];

const files = readdirSync(ROOT, { recursive: true }).map(f => f.replaceAll('\\', '/'));
const pages = files.filter(f => /(^|\/)index(\.csr)?\.html$/.test(f));

for (const page of pages) {
  const file = join(ROOT, page);
  const html = readFileSync(file, 'utf8');
  if (html.includes('Content-Security-Policy')) continue;
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    ([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
  );
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(' ')}`,
    // Angular adds component styles and style attributes at runtime.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self' https://api.web3forms.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  const charset = /<meta charset="utf-8"\s*\/?>/i;
  if (!charset.test(html)) throw new Error(`No charset tag in ${page}: cannot place the policy`);
  writeFileSync(
    file,
    html.replace(
      charset,
      tag => `${tag}\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`,
    ),
  );
}

/** Paths below the language folder, e.g. 'projects/txt-group/'. */
const paths = pages
  .filter(p => p.startsWith('en/') && p.endsWith('index.html'))
  .map(p => p.slice('en/'.length, -'index.html'.length))
  .sort();
if (!paths.length) throw new Error('No prerendered pages found');

const urls = LANGS.flatMap(lang =>
  paths.map(path => {
    const alternates = LANGS.map(
      l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}/${l}/${path}"/>`,
    );
    return `  <url>\n    <loc>${SITE}/${lang}/${path}</loc>\n${alternates.join('\n')}\n  </url>`;
  }),
);
writeFileSync(
  join(ROOT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`,
);
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`postbuild: policy on ${pages.length} pages, ${urls.length} URLs in the sitemap`);
