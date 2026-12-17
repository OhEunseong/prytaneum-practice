# TeCD-Lab Practice Sandbox

Onboarding exercises for the lab workflow. Each person changes a different file on their own branch, so everyone can work at the same time without conflicts. Merged work appears on the gallery site (GitHub Pages).

| Exercise | Tools | Your branch | Your only file |
| --- | --- | --- | --- |
| 1. Your own page | Google AI Studio + GitHub website | `sandbox/<username>` | `members/<username>/index.html` |
| 2. Team quiz question | Antigravity + Gemini + GitHub | `practice/<username>` | `quiz/<username>.json` |

`<username>` is your GitHub username in lowercase.

| Path | What it is | Who changes it |
| --- | --- | --- |
| `members/`, `quiz/` | Everyone's pages and quiz questions | Each person, only their own file |
| `quiz/_example.json` | The quiz format | Reviewer only |
| `scripts/` | The automatic check, the quiz preview and the gallery build | Reviewer only |
| `supabase/` | Local test database for the live preview (migrations, test seed); runs in Docker on your computer only | Reviewer only |
| `.github/workflows/` | Runs the check and publishes the gallery | Reviewer only |
| `AGENTS.md` | Rules for people and AI agents | Reviewer only |

## Live preview with a local test database

You need Node.js and Docker Desktop.

```
npx supabase start          # once; first run downloads the database images
node scripts/preview.mjs    # http://localhost:8080/quiz/
npx supabase db reset       # wipe your local clicks back to the test seed
npx supabase stop           # when you are done
```

Follow the practice guide your Reviewer shared.
