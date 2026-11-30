// Practice lane check. A pull request may only add or change ONE file:
// members/<your-github-username>/index.html
// Usage: node scripts/check-pr.mjs <base-ref> [pr-author]

import { execSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const base = process.argv[2] || 'origin/main';
const author = (process.argv[3] || '').toLowerCase();
const out = execSync(`git diff --name-status ${base}...HEAD`, { encoding: 'utf8' }).trim();
const changes = out ? out.split('\n').map((l) => l.split('\t')) : [];
const problems = [];

if (changes.length === 0) problems.push('This pull request changes no files.');
if (changes.length > 1) problems.push(`It changes ${changes.length} files. Change only members/<your-github-username>/index.html.`);

for (const [status, ...paths] of changes) {
  const path = paths.at(-1);
  const m = path.match(/^members\/([a-z0-9-]+)\/index\.html$/);
  if (!m) {
    problems.push(`"${path}" is outside your lane. Only members/<your-github-username>/index.html may change (lowercase username).`);
    continue;
  }
  if (status.startsWith('D')) problems.push(`"${path}" is deleted. Never delete a page.`);
  if (author && m[1] !== author) problems.push(`The folder "${m[1]}" must match your GitHub username "${author}".`);
  if (!status.startsWith('D')) {
    if (statSync(path).size > 200_000) problems.push(`"${path}" is larger than 200 KB. Keep the page simple.`);
    const html = readFileSync(path, 'utf8');
    if (!/<title>[^<]+<\/title>/i.test(html)) problems.push(`"${path}" needs a <title> with your name.`);
  }
}

if (problems.length) {
  console.error('✗ Practice check failed:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('✓ Practice check passed: only your own page changed.');
