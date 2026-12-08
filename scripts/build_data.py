#!/usr/bin/env python3
"""Build the compact, de-duplicated data files in /data from the raw reference exports.

Usage: python3 scripts/build_data.py /path/to/raw_dir
Reads standings.json, matches.json, champions.json, clubs.json from raw_dir.
"""
import json, re, sys, pathlib

raw = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
out = pathlib.Path(__file__).resolve().parent.parent / "data"
out.mkdir(exist_ok=True)

# One canonical English name per club. Left side: every spelling found in the sources.
CANON = {
    "Adama City": "Adama City", "Adama Ketema": "Adama City",
    "Arba Menche": "Arba Minch City", "Arba Minch Kenema": "Arba Minch City",
    "Bahardar": "Bahir Dar City", "Bahir Dar Kenema": "Bahir Dar City", "Bahir Dar Ketema": "Bahir Dar City",
    "Dire Dawa": "Dire Dawa City", "Dire Dawa Kenema": "Dire Dawa City",
    "Ethiopia Bunna": "Ethiopian Coffee", "Ethiopian Coffee": "Ethiopian Coffee", "Ethio-Bunna": "Ethiopian Coffee",
    "Gamo Chencha": "Gamo Chencha", "Gamo Chencha FC": "Gamo Chencha",
    "Hadiya Hosaena": "Hadiya Hossana", "Hadiya Hossana": "Hadiya Hossana",
    "Harar Beer": "Harar Beer", "Harar Birra": "Harar Beer",
    "Hawasa Ketema": "Hawassa City", "Hawassa": "Hawassa City", "Hawassa Ketema": "Hawassa City", "Awassa Kenema": "Hawassa City",
    "Mechal": "Mechal", "Mechal SC": "Mechal",
    "Muger Cement": "Mugher Cement", "Muger Cemento": "Mugher Cement", "Mugher Cement": "Mugher Cement", "Ethio-Cement": "Mugher Cement",
    "Negele Arsi Ketema": "Negele Arsi", "Negelle Arsi": "Negele Arsi", "Negele Arsi": "Negele Arsi",
    "Saint George": "Saint George", "St. George": "Saint George", "St. George*": "Saint George",
    "Shashemene City": "Shashemene City", "Shashemene Kenema": "Shashemene City",
    "Welayta Dicha": "Wolaitta Dicha", "Wolaitta Dicha": "Wolaitta Dicha",
    "Welwalo Adigrat": "Welwalo Adigrat University", "Welwalo Adigrat University": "Welwalo Adigrat University",
    "Ethiopia Medhin": "Ethiopian Insurance", "Ethiopian Insurance": "Ethiopian Insurance",
    "Commercial Banks of Ethiopia": "Ethiopia Nigd Bank", "Ethiopia Nigd Bank": "Ethiopia Nigd Bank",
}
def canon(n): return CANON.get(n.strip(), n.strip())
def slug(n): return re.sub(r"[^a-z0-9]+", "-", n.lower()).strip("-")

# Amharic display names (reviewed by a native speaker before launch: see README)
AM = {
    "Saint George": "ቅዱስ ጊዮርጊስ", "Ethiopian Coffee": "ኢትዮጵያ ቡና", "Fasil Kenema": "ፋሲል ከነማ",
    "Bahir Dar City": "ባህር ዳር ከተማ", "Hawassa City": "ሀዋሳ ከተማ", "Adama City": "አዳማ ከተማ",
    "Sidama Bunna": "ሲዳማ ቡና", "Wolaitta Dicha": "ወላይታ ድቻ", "Hadiya Hossana": "ሀዲያ ሆሳዕና",
    "Mechal": "መቻል", "Ethio Electric": "ኢትዮ ኤሌክትሪክ", "Ethiopian Insurance": "ኢትዮጵያ መድን",
    "Ethiopia Nigd Bank": "ኢትዮጵያ ንግድ ባንክ", "Sheger Ketema": "ሸገር ከተማ", "Negele Arsi": "ነገሌ አርሲ",
    "Welwalo Adigrat University": "ወልዋሎ አዲግራት ዩኒቨርሲቲ", "Halaba Ketema": "ሃላባ ከተማ",
    "Gamo Chencha": "ጋሞ ጨንቻ", "Dire Dawa City": "ድሬዳዋ ከተማ", "Mugher Cement": "ሙገር ሲሚንቶ",
}

standings_raw = json.load(open(raw / "standings.json", encoding="utf-8"))
matches_raw = json.load(open(raw / "matches.json", encoding="utf-8"))
champs_raw = json.load(open(raw / "champions.json", encoding="utf-8"))
clubs_raw = json.load(open(raw / "clubs.json", encoding="utf-8"))

current = {canon(c["name"]): c for c in clubs_raw}
names = set(current)
for rows in standings_raw.values():
    names |= {canon(r["team"]) for r in rows}
for m in matches_raw:
    names |= {canon(m["home"]), canon(m["away"])}
names |= {canon(c["club"]) for c in champs_raw if c["club"] != "Abandoned"}

clubs = []
for n in sorted(names):
    c = current.get(n)
    clubs.append({"id": slug(n), "name": n, "am": AM.get(n), "city": (c or {}).get("city"),
                  "current": bool(c)})

standings = {}
for season, rows in standings_raw.items():
    standings[season] = [{"pos": r["position"], "club": slug(canon(r["team"])), "p": r["played"], "w": r["won"],
                          "d": r["drawn"], "l": r["lost"], "gf": r["gf"], "ga": r["ga"], "pts": r["pts"],
                          "md": r["matchday"]} for r in sorted(rows, key=lambda r: r["position"])]

def season_label(s):  # 2010-2011 -> 2010-11
    a, b = s.split("-"); return f"{a}-{b[-2:]}"

seen, matches = set(), []
for m in matches_raw:
    key = (m["date"], slug(canon(m["home"])), slug(canon(m["away"])))
    if key in seen: continue
    seen.add(key)
    matches.append({"s": season_label(m["season"]), "d": m["date"][:16] + "Z", "h": key[1], "a": key[2],
                    "hg": m["hg"], "ag": m["ag"]})
matches.sort(key=lambda x: x["d"])

champions = []
for c in sorted(champs_raw, key=lambda c: c["year"]):
    n = c["club"]
    if n == "Abandoned":
        champions.append({"year": c["year"], "club": None, "note": "Season abandoned"})
    else:
        cn = canon(n)
        champions.append({"year": c["year"], "club": slug(cn) if cn in names else None, "name": cn})

(out / "clubs.json").write_text(json.dumps(clubs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
(out / "standings.json").write_text(json.dumps(standings, separators=(",", ":")), encoding="utf-8")
(out / "matches.json").write_text(json.dumps(matches, separators=(",", ":")), encoding="utf-8")
(out / "champions.json").write_text(json.dumps(champions, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
(out / "meta.json").write_text(json.dumps({
    "built": __import__("datetime").date.today().isoformat(),
    "clubs": len(clubs), "seasons": len(standings), "matches": len(matches),
    "sources": ["Supplied Ethiopian Premier League standings and results workbooks", "RSSSF: Ethiopia - List of Champions"],
}, indent=1), encoding="utf-8")
print({k: len(v) for k, v in [("clubs", clubs), ("standings", standings), ("matches", matches), ("champions", champions)]})
