#!/usr/bin/env python3
"""Build data/squads.json (current players of the 18 Premier League clubs) from the Soccer.et players export.

Usage: python3 scripts/build_directory.py path/to/players.csv
Keeps one row per player (the undated row), only players whose current club is one of the 18 men's
first-team clubs. Women's, youth, national-team and other clubs are left out.
Only publish the result once the data-rights agreement with Soccer.et is signed.
"""
import csv, json, sys, pathlib, re
SLUG = {  # Soccer.et club slug -> Kuas-Meda club id
    "adama-ketema": "adama-city", "ethio-electric-2": "ethio-electric", "ethiopia-bunna": "ethiopian-coffee",
    "wolaitta-dicha": "wolaitta-dicha", "bahir-dar-ketema": "bahir-dar-city", "mechal": "mechal",
    "hadiya-hossana": "hadiya-hossana", "sidama-bunna": "sidama-bunna", "kidus-giorgis": "saint-george",
    "ethiopia-nigd-bank-2": "ethiopia-nigd-bank", "ethiopia-medin": "ethiopian-insurance", "fasil-kenema": "fasil-kenema",
    "negelle-arsi": "negele-arsi", "wolwalo-adigrat-university": "welwalo-adigrat-university", "hawassa-ketema": "hawassa-city",
    "sheger-ketema": "sheger-ketema", "halaba-ketema": "halaba-ketema", "gamo-chencha": "gamo-chencha",
}
ROOT = pathlib.Path(__file__).resolve().parent.parent
src = sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)
seen, out = set(), []
for r in csv.DictReader(open(src, encoding="utf-8-sig", newline="")):
    if r["season"] or not r["entity_slug"] or r["entity_slug"] in seen: continue
    club = SLUG.get(r["current_club_slug"])
    if not club: continue
    seen.add(r["entity_slug"])
    num = r["shirt_number"].strip()
    out.append({"n": re.sub(r"\s+", " ", r["entity_name"]).strip(), "c": club, "pos": r["position"].strip() or None,
                "num": int(float(num)) if num else None})
out.sort(key=lambda x: (x["c"], x["n"]))
(ROOT / "data" / "squads.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
import collections
print(len(out), "players"); print(dict(collections.Counter(x["c"] for x in out)))
missing = set(SLUG.values()) - {x["c"] for x in out}
if missing: print("no players found for:", sorted(missing))
