// Prints a Markdown preview of the quiz file a pull request adds, for the bot comment.
// Usage: node scripts/quiz-preview.mjs <base-ref>
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const base = process.argv[2] || 'origin/main';
const files = execSync(`git diff --name-only --diff-filter=AM ${base}...HEAD`, { encoding: 'utf8' })
  .trim().split('\n').filter((f) => /^quiz\/[a-z0-9-]+\.json$/.test(f));
if (files.length !== 1) process.exit(0);

let q;
try { q = JSON.parse(readFileSync(files[0], 'utf8')); } catch { process.exit(0); }
const esc = (s) => String(s).replace(/[<>]/g, '');
const letters = ['A', 'B', 'C', 'D'];
const lines = [
  '**Preview of your quiz question**',
  '',
  `> ${esc(q.question)}`,
  '',
  ...q.choices.map((c, i) => `- ${letters[i]}. ${esc(c)}${i === q.answer ? '  ✅ correct' : ''}`),
  '',
  `**Why:** ${esc(q.explanation)}`,
  '',
  `**What I learned from the AI tutor:** ${esc(q.learned)}`,
  '',
  '_This comment updates every time you push to your branch._',
];
console.log(lines.join('\n'));
