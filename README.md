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
