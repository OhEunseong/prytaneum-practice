// Builds the public site in _site/: every members/<name>/index.html plus a gallery page.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

mkdirSync('_site', { recursive: true });
const names = readdirSync('members').filter((n) => existsSync(`members/${n}/index.html`)).sort();
const items = names.map((n) => {
  cpSync(`members/${n}`, `_site/${n}`, { recursive: true });
  const title = (readFileSync(`members/${n}/index.html`, 'utf8').match(/<title>([^<]+)<\/title>/i) || [, n])[1];
  const safe = title.replace(/[<>&"]/g, '');
  return `<li><a href="./${n}/">${safe}</a></li>`;
});

writeFileSync('_site/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TeCD-Lab Practice Gallery</title>
<style>body{margin:0;font-family:system-ui,sans-serif;background:#f6f4ee;color:#14243b}main{max-width:720px;margin:0 auto;padding:56px 20px}
h1{font-size:36px;margin:0 0 8px}p{color:#4a5568;font-size:18px}ul{list-style:none;padding:0;display:grid;gap:10px}
a{display:block;background:#fff;border-left:6px solid #1f6f6b;padding:14px 18px;color:#14243b;text-decoration:none;font-size:18px;font-weight:600}</style></head>
<body><main><h1>TeCD-Lab Practice Gallery</h1><p>${names.length} teammate page(s), each added through a branch and a reviewed pull request.</p>
<ul>${items.join('')}</ul></main></body></html>
`);
console.log(`Built _site with ${names.length} page(s).`);
