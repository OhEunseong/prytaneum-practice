// Practice lane check. A pull request may add or change exactly ONE file, either:
//   Exercise 1: members/<your-github-username>/index.html  (your page)
//   Exercise 2: quiz/<your-github-username>.json           (your quiz question)
// Usage: node scripts/check-pr.mjs <base-ref> [pr-author] [head-branch]
// Branches named setup/... are the Reviewer's own maintenance and skip the lane rules.

import { execSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const base = process.argv[2] || 'origin/main';
const author = (process.argv[3] || '').toLowerCase();
const branch = process.argv[4] || '';

if (branch.startsWith('setup/')) {
  console.log('✓ Setup branch: lane rules skipped. The Reviewer checks these by hand.');
  process.exit(0);
}

const out = execSync(`git diff --name-status ${base}...HEAD`, { encoding: 'utf8' }).trim();
const changes = out ? out.split('\n').map((l) => l.split('\t')) : [];
const problems = [];

if (changes.length === 0) problems.push('This pull request changes no files.');
if (changes.length > 1) {
  problems.push(`It changes ${changes.length} files: ${changes.map((c) => c.at(-1)).join(', ')}. Change only your own file.`);
}

for (const [status, ...paths] of changes) {
  const path = paths.at(-1);
  const page = path.match(/^members\/([a-z0-9-]+)\/index\.html$/);
  const quiz = path.match(/^quiz\/([a-z0-9-]+)\.json$/);
  const owner = (page || quiz || [])[1];

  if (!owner) {
    problems.push(`"${path}" is outside your lane. Only members/<username>/index.html or quiz/<username>.json may change (lowercase GitHub username).`);
    continue;
  }
  if (status.startsWith('D')) { problems.push(`"${path}" is deleted. Never delete a file.`); continue; }
  if (author && owner !== author) problems.push(`The name in "${path}" must match your GitHub username "${author}".`);

  if (page) {
    if (statSync(path).size > 200_000) problems.push(`"${path}" is larger than 200 KB. Keep the page simple.`);
    const html = readFileSync(path, 'utf8');
    if (!/<title>[^<]+<\/title>/i.test(html)) problems.push(`"${path}" needs a <title> with your name.`);
  }

  if (quiz) {
    for (const p of checkQuiz(path, owner)) problems.push(p);
  }
}

if (problems.length) {
  console.error('✗ Practice check failed:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('✓ Practice check passed: only your own file changed, and it follows the rules.');

function checkQuiz(path, owner) {
  const found = [];
  if (statSync(path).size > 5_000) return [`"${path}" is larger than 5 KB. One short question only.`];
  let q;
  try {
    q = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    return [`"${path}" is not valid JSON: ${e.message}. Ask Antigravity to fix the JSON syntax.`];
  }
  const allowed = ['author', 'question', 'choices', 'answer', 'explanation', 'learned'];
  if (typeof q !== 'object' || q === null || Array.isArray(q)) return [`"${path}" must be one JSON object { ... }.`];
  for (const k of Object.keys(q)) if (!allowed.includes(k)) found.push(`Unknown field "${k}". Use only: ${allowed.join(', ')}.`);
  for (const k of allowed) if (!(k in q)) found.push(`Missing field "${k}".`);
  if (found.length) return found;

  const text = (v, name, min, max) => {
    if (typeof v !== 'string' || v.trim().length < min || v.length > max) {
      found.push(`"${name}" must be text between ${min} and ${max} characters.`);
    }
  };
  if (q.author !== owner) found.push(`"author" must be "${owner}", your GitHub username in lowercase.`);
  text(q.question, 'question', 10, 200);
  text(q.explanation, 'explanation', 10, 300);
  text(q.learned, 'learned', 10, 200);
  if (!Array.isArray(q.choices) || q.choices.length < 3 || q.choices.length > 4) {
    found.push('"choices" must be a list of 3 or 4 answers.');
  } else {
    q.choices.forEach((c, i) => text(c, `choices[${i}]`, 1, 80));
    if (new Set(q.choices).size !== q.choices.length) found.push('Two of your choices are the same.');
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) {
      found.push(`"answer" must be the number of the correct choice, counting from 0 (0 to ${q.choices.length - 1}).`);
    }
  }
  const all = JSON.stringify(q);
  if (/https?:\/\/|www\.|@/.test(all)) found.push('No links, emails or @-mentions in the quiz. Keep it to plain text.');
  return found;
}
