// Live local preview of the team quiz, on test data only.
//   npx supabase start                  (once; needs Docker Desktop running)
//   node scripts/preview.mjs            -> http://localhost:8080/quiz/
// It builds _site/ from the quiz files on your computer, adds two clearly
// labelled TEST DATA questions, serves it on localhost only, and rebuilds
// whenever a file in quiz/ changes (refresh the page to see the change).
// If your local Supabase is running, each click is saved to it, so you can
// see a real database write; it only ever talks to 127.0.0.1. Without it, the
// preview still works and saves nothing. _site/ is never committed.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, watch } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const PORT = Number(process.env.PORT || 8080);

// Find the local Supabase, if one is running. Only the public "anon" key is
// used: it can read and add quiz_attempts rows and nothing else.
function localDatabase() {
  try {
    const out = execFileSync('npx', ['supabase', 'status', '-o', 'json'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000, shell: process.platform === 'win32',
    });
    const s = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
    const host = new URL(s.API_URL).hostname;
    if (!['127.0.0.1', 'localhost'].includes(host)) return null;
    return { url: s.API_URL, key: s.ANON_KEY };
  } catch {
    return null;
  }
}

const db = localDatabase();
if (db) {
  console.log(`Local test database found at ${db.url}: clicks will be saved there.`);
} else {
  console.log('No local database running, so clicks are not saved. To add it: start Docker Desktop, run `npx supabase start`, then start this preview again.');
}

function build() {
  try {
    execFileSync(process.execPath, ['scripts/build-site.mjs'], {
      stdio: 'inherit',
      env: { ...process.env, QUIZ_TEST_DATA: '1', ...(db ? { QUIZ_DB_URL: db.url, QUIZ_DB_KEY: db.key } : {}) },
    });
  } catch {
    console.error('Build failed; fix the message above and save again.');
  }
}

build();

let timer;
if (existsSync('quiz')) {
  watch('quiz', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      console.log('quiz/ changed, rebuilding...');
      build();
    }, 200);
  });
}

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join('_site', path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!file.startsWith('_site') || !existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    return res.end('Not found');
  }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(file));
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Preview with TEST DATA at http://localhost:${PORT}/quiz/  (Ctrl+C to stop)`);
});
