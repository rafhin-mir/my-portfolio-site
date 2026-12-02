// Post-build sanity check for _site/: every JSON-LD block parses and carries no
// HTML-escaped text, and every internal link, script, stylesheet, image and video poster
// points at a file that was built.
// Run: npm run check
import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join } from 'path';

const SITE = '_site';
const errors = [];

function htmlFiles(dir) {
  return readdirSync(dir).flatMap(f => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

function builtPath(href) {
  const path = decodeURIComponent(href.split(/[?#]/)[0]);
  return join(SITE, path.endsWith('/') ? path + 'index.html' : path);
}

for (const file of htmlFiles(SITE)) {
  const html = readFileSync(file, 'utf8');

  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(json); } catch (e) { errors.push(`${file}: JSON-LD does not parse (${e.message})`); }
    const esc = json.match(/&#\d+;|&quot;|&amp;/);
    if (esc) errors.push(`${file}: JSON-LD contains HTML-escaped text "${esc[0]}"`);
  }

  for (const [, url] of html.matchAll(/(?:href|src|poster)="(\/[^"]*)"/g)) {
    if (url.startsWith('//') || url.startsWith('/_vercel/')) continue;
    if (!existsSync(builtPath(url))) errors.push(`${file}: missing file ${url}`);
  }
}

for (const file of ['llms.txt', 'robots.txt', 'sitemap.xml']) {
  const esc = readFileSync(join(SITE, file), 'utf8').match(/&#\d+;|&quot;|&amp;(?!amp;)(?![a-z]+;)/);
  if (file !== 'sitemap.xml' && esc) errors.push(`${file}: contains HTML-escaped text "${esc[0]}"`);
}

if (errors.length) {
  console.error([...new Set(errors)].join('\n'));
  process.exit(1);
}
console.log('check: OK');
