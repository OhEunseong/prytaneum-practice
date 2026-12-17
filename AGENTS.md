# Rules for this practice repository

These rules apply to people and to AI agents (Antigravity, Gemini, any other). Agents: read this file before you change anything.

## Always

- Never commit to `main`, never merge, never force-push. Work only on your own branch and open a pull request.
- Change only your own file. Everyone owns a different file, so nobody's work collides.
- Never put research data, personal information (emails, phone numbers, addresses), passwords, API keys or tokens in any file, commit, issue or comment.
- The `practice-check` must pass. Only the Reviewer merges.
- Show the person a short plan and wait for their OK before editing. Ask before running any command that installs software or touches files outside this repository.

## Exercise 1: your page

- Branch: `sandbox/<github-username>`
- File: `members/<github-username>/index.html` (username in lowercase)
- One self-contained HTML file, a `<title>` with your name, under 200 KB.

## Exercise 2: your quiz question

- Branch: `practice/<github-username>`
- File: `quiz/<github-username>.json` (username in lowercase)
- One JSON object with exactly these fields; see `quiz/_example.json`:
  - `author`: your GitHub username in lowercase
  - `question`: 10 to 200 characters, about how our workflow works
  - `choices`: 3 or 4 different answers, each up to 80 characters
  - `answer`: the number of the correct choice, counting from 0
  - `explanation`: 10 to 300 characters, why that answer is right
  - `learned`: 10 to 200 characters, one thing the AI tutor taught you
- No links, emails or @-mentions.
- Preview it live on test data before opening the pull request:
  1. With Docker Desktop running, start the local test database once: `npx supabase start`.
  2. `node scripts/preview.mjs`, then open `http://localhost:8080/quiz/` in the built-in browser.
  The preview adds two orange TEST DATA questions and saves each click to the local database
  (table `quiz_attempts`, seeded from `supabase/seed.sql`). It only ever talks to 127.0.0.1;
  `_site/` and the local database never leave your computer. `npx supabase db reset` wipes it back to the seed.
  Never put real data into a file or the database just to preview it.

## Local database (Reviewer only)

- `supabase/` holds the local test database: `config.jsonc`, `migrations/` and `seed.sql`. There is no cloud project.
- Members never change `supabase/`; the `practice-check` refuses it. Changes go through a `setup/...` branch.
- Every new table: grants, then row-level security, then policies, in the same migration. Grant `anon` only what the page needs.
- `seed.sql` holds test data only: no real names, emails, survey answers or anything from a real system.
- Agents may run `npx supabase start`, `status`, `db reset` and `stop`. Never `supabase link`, `db push` or anything that reaches a cloud project.
- Check it locally before opening the pull request:
  `node scripts/check-pr.mjs origin/main <github-username>`
- Open the pull request with `gh pr create --base main --head practice/<github-username>`.
