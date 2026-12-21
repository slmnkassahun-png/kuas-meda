# Kuas-Meda · ኳስ ሜዳ

*Every Ethiopian match, on the record.*

An independent, fast and secure website for Ethiopian Premier League tables, results, club records, head-to-head comparisons and champions since 1944, in English and Amharic (Ethiopian calendar dates in Amharic).

- No framework, no build step, no cookies, no trackers, no third-party requests.
- Strict Content-Security-Policy (no inline code). See `SECURITY.md`.
- Works offline-friendly as a static site; installable (web app manifest).
- Accessible: skip link, keyboard focus, table headers, dark and light themes, reduced-motion support.

## Pages
Home · Table (any season) · Results (season and club filters) · Clubs and club pages (record, position chart) · Compare two clubs · History (champions) · About and data.

## Run locally
```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Publish on GitHub Pages
1. Create a repository and push these files to `main`.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. The workflow `.github/workflows/pages.yml` validates the data and deploys the `_site` folder.
4. Replace `YOUR-DOMAIN`, `YOUR-ORG` and the security contact in `robots.txt`, `sitemap.xml`, `.well-known/security.txt`, `SECURITY.md`, and `og:image` (make it a full URL once you have a domain).
5. For headers and bot blocking, follow the Cloudflare steps in `SECURITY.md`.

## Project layout
```
index.html            single page shell (hash routes: #/table, #/club/saint-george, ...)
assets/js/            main.js (router), views.js, data.js, i18n.js, dom.js (safe DOM helpers)
assets/css/           styles.css
data/                 clubs, standings, matches, champions (built, validated)
scripts/              build_data.py, validate_data.py, make_icons.js
cloudflare/           edge Worker (headers, bot blocking, rate limits)
_headers              same headers for Cloudflare Pages / Netlify
```

## Before you launch
See `DATA_SOURCES.md`: confirm the right to publish the data, have a native speaker review the Amharic, and pick a licence for the code.
- **Data tools** (`scripts/`): `convert_to_json.py` turns CSV/XLSX into JSON; `split_large_file.py` splits files over GitHub's 100 MB limit. Output goes to `raw_data/` (git-ignored). Only curated files listed in `.github/workflows/pages.yml` are published.

## Updating the current season from the tracker workbook
1. `pip install openpyxl` (once).
2. `python3 scripts/import_tracker.py path/to/tracker.xlsx` converts Amharic club names, Ethiopian dates (2019 E.C.) and Ethiopian-clock kick-offs to English / Gregorian / Addis Ababa time, merges the matches into `data/matches.json`, rebuilds the 2026-27 table in `data/standings.json` and writes the clean copy to `data/tracker_2026_27.json`.
3. Fix any scorer spelling in `scripts/name_overrides.json` (Amharic name -> English name) and run it again. Candidates are listed in `scripts/scorer_names_review.json`.
4. `python3 scripts/validate_data.py` must say `errors: 0`. Then commit and push.
Table order: points, goal difference, goals scored. Add `--dry` to preview without writing.


## Updating data without a zip (incoming folder)

Upload a tracker or players `.xlsx` into the `incoming/` folder on GitHub (Add file, Upload files). The "Update data" workflow imports it,
runs `scripts/validate_data.py`, commits the result, deploys the site and removes the file. Open the run in the Actions tab to read the report.
A red mark means something failed and nothing was published. Locally: `python3 scripts/process_incoming.py`.


## Custom domain

1. Buy a domain. In the repo: Settings, Pages, Custom domain: enter it and tick "Enforce HTTPS" when offered.
2. At the registrar add the DNS records GitHub shows (four A records for the apex, or a CNAME to `slmnkassahun-png.github.io` for `www`).
3. In the repo: Settings, Secrets and variables, Actions, Variables: add `SITE_URL` = `https://your-domain` so share links and preview cards use it.
4. The service worker and all data paths are relative, so nothing else changes.

## Assists and clean sheets

If the players workbook has columns headed "Assist" and/or "Clean sheet" next to "Position", `import_players.py` reads them and the site shows top-assist and clean-sheet tables and player tiles automatically.

## Widgets and share links

`#/embed` builds iframe code for the table, fixtures, results and top scorers. `scripts/build_share_pages.py` writes `s/club|match|player/<id>/` pages with preview tags (run by the deploy workflow).
