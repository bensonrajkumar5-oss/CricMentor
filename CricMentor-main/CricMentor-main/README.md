# CricMentor
Learn Cricket. Master Skills. Stay Updated. Static site: HTML, CSS, JavaScript and JSON. No build step, login or backend.

## Run locally
    python -m http.server 8000
Open http://localhost:8000. Double-clicking the HTML files will not load the JSON content.

## Publish on GitHub Pages
1. Create a repository and upload the contents of this folder (index.html at the top level).
2. Settings > Pages > Deploy from a branch > main > / (root) > Save.

## Edit content (data/)
| File | What it holds |
|---|---|
| lessons.json | Academy lessons (`video.id` is a YouTube ID) |
| news.json | News. Set `sample` to false only for real stories and add a `source` link. Date format YYYY-MM-DD |
| matches.json | Fixtures and results (invented sample data). Set `sample` to false only for real data |
| players.json | Profiles; keep `asOf` and `source` current |
| tips, rules, quiz, dictionary, facts, field .json | Other content. In quiz.json `answer` is the index of the correct option |
| config.json | Live score feed and news API |

### Player photos
None are bundled, because photos of real people need a licence. Put an image you may use (for example a Wikimedia Commons file under a free licence) in assets/img/, then set `photo` to its path and `photoCredit` to the author and licence.

### Live scores
Set `liveScoresUrl` in config.json to a CORS-enabled JSON feed with the same shape as data/live-example.json (use `"sample": false` for real data). To demo it, set the URL to `data/live-example.json`. Most cricket score APIs need a private key, which must not be placed in a static site.

### Live headlines
The News page can fetch from the GDELT DOC API (no key). It is rate limited and third-party headlines are not moderated.

## Good to know
- Tamil covers menus, page headings, lesson titles and summaries, and rule headings. Lesson bodies, news and quiz are English. Have a Tamil speaker proofread.
- Bookmarks, progress, theme, language and quiz bests are stored in the visitor's browser (localStorage).
- Artwork is original SVG. Videos belong to their YouTube publishers.
- Player figures and news items were taken from public sources on 28 December 2026. Check them again before presenting.
- Edit menus and footers in each HTML file.
