# Social Coach web version

A no-install version of Social Coach for iPhone (and any browser): topics and talking points,
Learn lessons, Skill Academy, practice prompts, practice out loud (speech counted on the phone),
scorecards, My style, Parents & Kids, Art of the Sale, Hormozi playbook, Encouraging Others.

- Static site served by GitHub Pages from this `docs/` folder. To move it to another site
  (for example a business website), copy every file in this folder as-is.
- `data.js` is exported from the Android app's content files, so the two stay in sync.
- Saved data stays in the browser's localStorage. No accounts, no server, no AI key.
- After changing files, bump `VERSION` in `sw.js` so installed copies refresh.
