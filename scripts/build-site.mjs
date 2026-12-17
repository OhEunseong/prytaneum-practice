// Builds the public site in _site/:
//   - every members/<name>/index.html plus a gallery page (Exercise 1)
//   - quiz/index.html, the team quiz made from every quiz/<name>.json (Exercise 2)
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const clean = (s) => String(s).replace(/[<>&"]/g, '');
const style = `body{margin:0;font-family:system-ui,sans-serif;background:#f6f4ee;color:#14243b}main{max-width:720px;margin:0 auto;padding:56px 20px}
h1{font-size:36px;margin:0 0 8px}h2{font-size:22px;margin:40px 0 12px}p{color:#4a5568;font-size:18px}ul{list-style:none;padding:0;display:grid;gap:10px}
a.card{display:block;background:#fff;border-left:6px solid #1f6f6b;padding:14px 18px;color:#14243b;text-decoration:none;font-size:18px;font-weight:600}`;

mkdirSync('_site', { recursive: true });

// Exercise 1: pages
const names = existsSync('members')
  ? readdirSync('members').filter((n) => existsSync(`members/${n}/index.html`)).sort()
  : [];
const items = names.map((n) => {
  cpSync(`members/${n}`, `_site/${n}`, { recursive: true });
  const title = (readFileSync(`members/${n}/index.html`, 'utf8').match(/<title>([^<]+)<\/title>/i) || [, n])[1];
  return `<li><a class="card" href="./${n}/">${clean(title)}</a></li>`;
});

// Exercise 2: quiz
const quizFiles = existsSync('quiz')
  ? readdirSync('quiz').filter((f) => /^[a-z0-9-]+\.json$/.test(f)).sort()
  : [];
const questions = [];
for (const f of quizFiles) {
  try {
    const q = JSON.parse(readFileSync(`quiz/${f}`, 'utf8'));
    if (Array.isArray(q.choices) && Number.isInteger(q.answer)) questions.push(q);
  } catch {
    console.warn(`Skipped quiz/${f}: not valid JSON.`);
  }
}
// Local preview only (scripts/preview.mjs): fake questions, clearly labelled, never published.
if (process.env.QUIZ_TEST_DATA) {
  questions.push(
    { key: 'test-data-1', author: 'TEST DATA', question: 'TEST: Which branch do you work on in Exercise 2?', choices: ['main', 'practice/<username>', 'setup/practice-2'], answer: 1, explanation: 'Test question. Everyone works on their own practice branch, never on main.', learned: 'Test data only; not part of the real quiz.' },
    { key: 'test-data-2', author: 'TEST DATA', question: 'TEST: What may go into GitHub?', choices: ['Survey responses', 'Passwords and API keys', 'Code only', 'Participant emails'], answer: 2, explanation: 'Test question. Only code goes into GitHub; data and secrets stay out.', learned: 'Test data only; not part of the real quiz.' },
  );
}
// Local preview only: the local Supabase test database (scripts/preview.mjs passes it in).
// Refuses anything that is not on this computer, so a preview can never write to a real database.
let db = null;
if (process.env.QUIZ_DB_URL && process.env.QUIZ_DB_KEY) {
  const host = new URL(process.env.QUIZ_DB_URL).hostname;
  if (!['127.0.0.1', 'localhost'].includes(host)) {
    throw new Error(`QUIZ_DB_URL must be your local Supabase (127.0.0.1 or localhost), not ${host}.`);
  }
  db = { url: process.env.QUIZ_DB_URL.replace(/\/$/, ''), key: process.env.QUIZ_DB_KEY };
}
const cards = questions.map((q, i) => `<section class="q${q.author === 'TEST DATA' ? ' test' : ''}" data-key="${clean(q.key || q.author)}"><p class="who">Question ${i + 1} · by ${clean(q.author)}</p>
<h3>${clean(q.question)}</h3>
<div class="choices">${q.choices.map((c, j) => `<button data-ok="${j === q.answer}">${clean(c)}</button>`).join('')}</div>
<p class="why" hidden><strong>Why:</strong> ${clean(q.explanation)}<br><strong>Learned:</strong> ${clean(q.learned)}</p>
<p class="stats"></p></section>`).join('\n');

mkdirSync('_site/quiz', { recursive: true });
writeFileSync('_site/quiz/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TeCD-Lab Team Quiz</title>
<style>${style}
.q{background:#fff;border-radius:12px;padding:20px 22px;margin:16px 0;border-top:6px solid #5b3f8c}.who{font-size:14px;margin:0 0 6px}
h3{font-size:20px;margin:0 0 14px}.choices{display:grid;gap:8px}
button{font:inherit;font-size:17px;text-align:left;padding:12px 14px;border:2px solid #d9dee5;border-radius:8px;background:#fff;color:#14243b;cursor:pointer;min-height:44px}
button.right{border-color:#1f6f6b;background:#e3efed}button.wrong{border-color:#c96f1e;background:#fbf1e6}.why{font-size:16px;margin:14px 0 0}.q.test{border-top-color:#c96f1e;background:#fffaf2}.stats{font-size:14px;color:#5b3f8c;margin:10px 0 0}.dbnote{background:#efe9f7;border-radius:8px;padding:10px 14px;font-size:15px}</style></head>
<body><main><h1>TeCD-Lab Team Quiz</h1><p>${questions.length} question(s) about our workflow, each added through a branch, an AI review and a reviewed pull request. Click an answer.</p>
${db ? '<p class="dbnote">Local test database: every click is saved to the Supabase running on this computer only.</p>' : ''}
${cards || '<p>No questions yet.</p>'}
<p><a href="../">Back to the gallery</a></p></main>
${db ? `<script>window.QUIZ_DB = ${JSON.stringify(db)};</script>` : ''}
<script>
var DB = window.QUIZ_DB || null;
function api(path, options) {
  options = options || {};
  options.headers = Object.assign({ apikey: DB.key, Authorization: 'Bearer ' + DB.key, 'Content-Type': 'application/json' }, options.headers || {});
  return fetch(DB.url + '/rest/v1/' + path, options);
}
function showStats() {
  if (!DB) return;
  api('quiz_attempts?select=question_author,is_correct').then(function (r) { return r.json(); }).then(function (rows) {
    document.querySelectorAll('.q').forEach(function (q) {
      var mine = rows.filter(function (row) { return row.question_author === q.dataset.key; });
      var right = mine.filter(function (row) { return row.is_correct; }).length;
      q.querySelector('.stats').textContent = mine.length + ' answer(s) saved locally, ' + right + ' correct';
    });
  }).catch(function () {});
}
document.querySelectorAll('.q').forEach(function (q) {
  q.querySelectorAll('button').forEach(function (b, j) {
    b.addEventListener('click', function () {
      var ok = b.dataset.ok === 'true';
      b.classList.add(ok ? 'right' : 'wrong');
      if (ok) q.querySelector('.why').hidden = false;
      if (DB) {
        api('quiz_attempts', { method: 'POST', headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({ question_author: q.dataset.key, choice: j, is_correct: ok }) }).then(showStats);
      }
    });
  });
});
showStats();
</script></body></html>
`);

writeFileSync('_site/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TeCD-Lab Practice Gallery</title><style>${style}</style></head>
<body><main><h1>TeCD-Lab Practice Gallery</h1>
<h2>Exercise 2: Team quiz</h2><ul><li><a class="card" href="./quiz/">Take the team quiz (${questions.length} question(s))</a></li></ul>
<h2>Exercise 1: Our pages</h2><p>${names.length} teammate page(s), each added through a branch and a reviewed pull request.</p>
<ul>${items.join('')}</ul></main></body></html>
`);
console.log(`Built _site with ${names.length} page(s) and ${questions.length} quiz question(s).`);
