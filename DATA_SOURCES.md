# Data sources and rights

| Data | Source | Status |
| --- | --- | --- |
| League tables 2010-11 to 2026-27 | Supplied Ethiopian Premier League standings workbooks | Confirm the right to publish with whoever supplied them |
| Match results 2010-11 to 2026-27 | Supplied Ethiopian Premier League results dataset | Same as above |
| League champions since 1944 | RSSSF, "Ethiopia - List of Champions" | Credit RSSSF and the page author wherever shown (done in the About page and README) |
| Club names | Merged by hand from the spellings in the sources above (see `scripts/build_data.py`) | Check with club or federation names before launch |

## Deliberately not included
- **Player records.** The reference prototype held player pages collected from Soccer.et and other sites. Their terms of use were not confirmed, so Kuas-Meda ships none of it. Add players only after written permission or a licence.
- **Club crests.** Crests are the clubs' trademarks. The site uses its own initials badges instead. Ask each club or the federation for permission before showing real crests.
- **Match "form" strings.** The source only contained wins and draws (no losses), so it cannot be right.

## Before launch
1. Get written confirmation of the right to publish the tables and results.
2. Have a native Amharic speaker check `assets/js/i18n.js` and the Amharic club names in `scripts/build_data.py`.
3. Decide how to credit and how to take down data on request (README has the contact line).

## Rebuilding the data
`python3 scripts/build_data.py /path/to/raw_exports` regenerates `data/*.json`; then run `python3 scripts/validate_data.py`.
