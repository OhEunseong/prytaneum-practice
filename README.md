# TeCD-Lab Practice Sandbox

Onboarding exercise: build a page about yourself in **Google AI Studio**, then add it to this repo through
**your own branch → pull request → automatic check → preview → review → merge**.

Each person adds a different file (`members/<github-username>/index.html`), so everyone can work at the
same time without conflicts. Merged pages appear on the gallery site (GitHub Pages).

| Path | What it is | Who changes it |
| --- | --- | --- |
| `members/<username>/index.html` | Your page | You, on your own branch |
| `scripts/check-pr.mjs` | Checks a pull request changes only your own page | Owner only |
| `scripts/build-site.mjs` | Builds the gallery from all pages | Owner only |
| `.github/workflows/` | Runs the check and publishes the gallery | Owner only |
| `AGENTS.md` | Rules for people and AI agents | Owner only |

Follow the **Practice Guide** your Reviewer shared.
