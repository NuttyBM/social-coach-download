# Daily briefing

`make_briefing.py` writes one short news briefing a day (stock market, war, and the top business story). Every
user of the app reads the same one, so the cost doesn't grow with the number of users.

`.github/workflows/briefing.yml` runs it each morning and puts the result in `briefing.json` on the
`daily-briefing` branch. The app reads it from
`https://raw.githubusercontent.com/NuttyBM/social-coach-download/daily-briefing/briefing.json`.

**Setup:** add an Anthropic API key as a repository secret named `ANTHROPIC_API_KEY`
(Settings → Secrets and variables → Actions). To run one by hand: Actions → Daily briefing → Run workflow.

If a run fails, the last good briefing stays up. Test with `python -m unittest` in this folder.
