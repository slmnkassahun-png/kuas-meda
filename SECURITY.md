# Security policy

## Reporting a vulnerability
Email **security@YOUR-DOMAIN** (replace before launch) or use GitHub's "Report a vulnerability" button on this repository. Please do not open a public issue. We aim to reply within 5 working days.

## How Kuas-Meda is built to be safe
- **Static site, no server code, no accounts, no database.** There is nothing to log in to and no user data is collected.
- **Strict Content-Security-Policy**: `script-src 'self'`, `style-src 'self'`, `connect-src 'self'`, `object-src 'none'`, `base-uri 'none'`. No inline scripts or styles exist, so injected code cannot run. A CI check fails the build if one is added.
- **No third-party requests.** No CDN scripts, fonts, analytics or trackers. Fonts are the visitor's own system fonts.
- **Safe rendering.** All data is inserted as text nodes (`assets/js/dom.js`). `innerHTML` is never used, link targets are checked, and URL parameters are limited to simple tokens and matched against known club and season ids.
- **Data validated in CI** (`scripts/validate_data.py`) before every deploy.
- **GitHub Actions** run with read-only tokens unless a job needs more; CodeQL scans weekly; Dependabot keeps actions current.

## What a static site cannot do (and what covers it)
GitHub Pages cannot send HTTP security headers or block bots, and everything in `/data/` is a public file. To get real protection, put the site behind Cloudflare:

1. Add your domain to Cloudflare and proxy it (orange cloud). Set SSL/TLS to **Full (strict)**, turn on **Always Use HTTPS**, minimum TLS 1.2, and enable DNSSEC.
2. Deploy `cloudflare/worker.js` (see `cloudflare/wrangler.toml`) on your domain's route. It adds the headers in `_headers`, allows only GET and HEAD, blocks known scrapers and AI crawlers, limits requests per IP (stricter for `/data/`), and refuses direct downloads of `/data/` from other sites.
3. Turn on **Bot Fight Mode** and the free **managed WAF rules**.
4. Add a **Rate Limiting rule** for `/data/*` (for example 20 requests per minute per IP, action: managed challenge). The Worker's counter is per instance, so this rule is the hard limit.
5. If you later add a form or login, protect it with **Cloudflare Turnstile**.

## Repository settings to switch on (GitHub)
- Two-factor authentication for every owner.
- Branch protection on `main`: pull request and one review required, no force pushes, status check "validate" required.
- Secret scanning and push protection; Dependabot alerts.
- Settings → Pages: enforce HTTPS.
- Never commit API keys. Use `wrangler secret put` or GitHub Actions secrets.

## Data and legal
Only data the project may publish is included. Player statistics are left out until the source's permission is confirmed in writing. See `DATA_SOURCES.md`.
