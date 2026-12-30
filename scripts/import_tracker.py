#!/usr/bin/env python3
"""Import the Amharic "match performance tracker" workbook into the site data.

What it does
  1. Reads every "week N" sheet (Amharic club names, Ethiopian calendar dates, Ethiopian clock).
  2. Converts club names to the site's English club ids, Ethiopian dates to Gregorian,
     Ethiopian clock times to Addis Ababa time (stored as UTC like the rest of matches.json),
     and scorer names from Amharic script to English letters.
  3. Writes data/tracker_2026_27.json (the clean, converted copy) and merges it into
     data/matches.json and data/standings.json for the season.

Usage:   python3 scripts/import_tracker.py path/to/tracker.xlsx [--season 2026-27] [--dry]
Needs:   pip install openpyxl

Re-run it whenever you get a new version of the workbook. It is safe to repeat:
matches are matched by (season, home club, away club), so nothing is duplicated.
Scorer names are written by a machine transliteration. Fix any spelling by adding the
Amharic name and the right English name to scripts/name_overrides.json and run again.
"""
import json, re, sys, pathlib, datetime, unicodedata, collections

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

# ---- Ethiopian calendar -------------------------------------------------------------
# Ethiopian 2019 E.C. begins on 11 September 2026 (Gregorian). Every month has 30 days
# (Pagume is the 13th month and is not used by league fixtures).
NEW_YEAR = {2019: datetime.date(2026, 9, 11)}
MONTHS = {  # Amharic month name -> number (several spellings are in use)
    "መስከረም": 1, "ጥቅምት": 2, "ኅዳር": 3, "ህዳር": 3, "ሕዳር": 3, "ኀዳር": 3, "ታህሳስ": 4, "ታኅሣሥ": 4, "ታህሳሥ": 4,
    "ጥር": 5, "የካቲት": 6, "መጋቢት": 7, "ሚያዝያ": 8, "ግንቦት": 9, "ሰኔ": 10, "ሐምሌ": 11, "ሀምሌ": 11, "ነሐሴ": 12, "ነሀሴ": 12,
}
WEEKDAYS = {  # Amharic weekday -> Python weekday (Mon=0)
    "ሰኞ": 0, "ማከሰኞ": 1, "ማክሰኞ": 1, "ማኞ": 1, "ረቡዕ": 2, "ሮብ": 2, "ሐሙስ": 3, "ሃሙስ": 3, "አርብ": 4, "ዓርብ": 4, "ቅዳሜ": 5, "እሁድ": 6,
}

def eth_to_greg(y, m, d):
    if y not in NEW_YEAR: raise ValueError(f"no new-year date configured for {y} E.C.")
    return NEW_YEAR[y] + datetime.timedelta(days=(m - 1) * 30 + d - 1)

# ---- Clubs ----------------------------------------------------------------------------
CLUB_RULES = [  # first match wins; the order matters
    ("ወልዋሎ", "welwalo-adigrat-university"), ("ሲዳማ", "sidama-bunna"),
    ("ኤሌ", "ethio-electric"), ("ኢትዮጵያ መድን", "ethiopian-insurance"), ("መድን", "ethiopian-insurance"),
    ("ንግድ", "ethiopia-nigd-bank"), ("ባንክ", "ethiopia-nigd-bank"), ("አዳማ", "adama-city"),
    ("ሀላባ", "halaba-ketema"), ("ሃላባ", "halaba-ketema"), ("ጊዮርጊስ", "saint-george"), ("ነገሌ", "negele-arsi"),
    ("ድቻ", "wolaitta-dicha"), ("ዲቻ", "wolaitta-dicha"), ("ፋሲል", "fasil-kenema"), ("ሀዲያ", "hadiya-hossana"),
    ("ሀድያ", "hadiya-hossana"), ("ባህርዳር", "bahir-dar-city"), ("ባህር ዳር", "bahir-dar-city"),
    ("ሃዋሳ", "hawassa-city"), ("ሀዋሳ", "hawassa-city"), ("መቻል", "mechal"), ("ሸገር", "sheger-ketema"), ("ሽገር", "sheger-ketema"),
    ("ጋሞ", "gamo-chencha"), ("ቡና", "ethiopian-coffee"),
]
def club_id(text):
    t = re.sub(r"\s+", " ", text.replace(".", " ")).strip()
    t2 = t.replace("ቅ ", "ቅዱስ ")
    for key, cid in CLUB_RULES:
        if key in t2 or key in t.replace(" ", ""):
            return cid
    raise ValueError(f"unknown club name: {text!r}")

CITIES = [("አርባምንጭ", "Arba Minch"), ("ባህር", "Bahir Dar"), ("ባህርዳር", "Bahir Dar"), ("ሀላባ", "Halaba"), ("ሃላባ", "Halaba"),
          ("አዳማ", "Adama"), ("ሀዋሳ", "Hawassa"), ("ሃዋሳ", "Hawassa"), ("ሀዲያ", "Hossana"), ("አአ", "Addis Ababa"), ("አ.አ", "Addis Ababa")]

# ---- Ge'ez to Latin (simple, readable; see name_overrides.json for corrections) -------------
def _syllable(ch):
    try: n = unicodedata.name(ch)
    except ValueError: return None
    if not n.startswith("ETHIOPIC SYLLABLE "): return None
    n = n[len("ETHIOPIC SYLLABLE "):].lower()
    n = n.replace("glottal ", "x").replace("pharyngeal ", "x")
    m = re.match(r"^(.*?)(aa|ee|ie|ae|u|i|o|a|e)$", n)
    if not m: return None
    cons, v = m.groups()
    glottal = cons.startswith("x"); cons = cons.lstrip("x")
    cons = {"c": "ch", "cc": "ch", "kx": "kh", "tt": "t", "pp": "p", "hh": "h", "sz": "s", "tz": "ts", "dd": "d"}.get(cons, cons)  # Unicode names ቸ="CA", ጨ="CCA", ኸ="KXA" ...
    if cons.endswith("w") or "w" in cons[1:]:
        vv = {"a": "a", "aa": "a", "ee": "e", "e": "e", "i": "i", "ie": "e", "u": "u", "o": "o"}[v]
        return cons + vv, False
    if v == "e" and not cons and glottal: return "", True
    if v == "e": return cons, True  # 6th order: bare consonant, may need a vowel
    vowel = {"a": "a" if glottal else "e", "aa": "a", "ee": "e", "ie": "e", "ae": "e", "u": "u", "i": "i", "o": "o"}[v]
    return cons + vowel, False

def romanize(text):
    out = []
    for word in text.split():
        parts, prev_bare = [], False
        chars = list(word)
        for i, ch in enumerate(chars):
            s = _syllable(ch)
            if s is None:
                parts.append(ch); prev_bare = False; continue
            txt, bare = s
            if bare:
                last = i == len(chars) - 1
                if i == 0 and txt: txt += "i"
                elif last and txt == "h": txt = "h"
                elif prev_bare: txt = "i" + txt
            parts.append(txt); prev_bare = bare
        w = "".join(parts)
        out.append(w[:1].upper() + w[1:])
    return " ".join(out)

def load_overrides():
    p = ROOT / "scripts" / "name_overrides.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}

OVERRIDES = load_overrides()
AUTO_NAMES = {}
def person(am):
    am = re.sub(r"\s+", " ", am).strip()
    if am in OVERRIDES: return OVERRIDES[am]
    en = romanize(am)
    AUTO_NAMES[am] = en
    return en

# ---- Parsing ----------------------------------------------------------------------------
def parse_date(cell, rownote):
    s = str(cell or "").replace("\n", " ")
    wd = next((v for k, v in sorted(WEEKDAYS.items(), key=lambda kv: -len(kv[0])) if k in s), None)  # longest name first: ማከሰኞ contains ሰኞ
    m = re.search(r"(\d{1,2})\s*/\s*(\d{1,2})\s*/\s*(\d{4})", s)
    if m: d, mo, y = map(int, m.groups())
    else:
        mn = next((n for k, n in MONTHS.items() if k in s), None)
        m2 = re.search(r"(\d{1,2})\s+(\d{4})", s)
        if not mn or not m2: return None
        d, y = int(m2.group(1)), int(m2.group(2)); mo = mn
    if y == 2018 and 2019 in NEW_YEAR and mo <= 9 and NEW_YEAR.get(2018) is None:  # typo: previous year typed in the 2019 season
        print(f"note: {rownote}: year 2018 read as 2019 ({s.strip()!r})"); y = 2019
    g = eth_to_greg(y, mo, d)
    if wd is not None and g.weekday() != wd:
        for off in (1, -1):  # off-by-one day typo: trust the weekday
            if (g + datetime.timedelta(days=off)).weekday() == wd:
                print(f"note: {rownote}: weekday does not match {s.strip()!r}; used {g + datetime.timedelta(days=off)} (check)")
                return g + datetime.timedelta(days=off)
        raise ValueError(f"{rownote}: weekday does not match the date {s!r} -> {g}")
    return g

def parse_time(cell):
    s = str(cell or "").replace("፡", ":").replace("\n", " ")
    m = re.search(r"(\d{1,2}):(\d{2})", s)
    if not m: return None, None
    h, mi = int(m.group(1)), int(m.group(2))
    city = next((c for k, c in CITIES if k in s), None)
    return (h + 6, mi), city  # Ethiopian clock: 9:00 is 15:00 in Addis Ababa

def parse_result(cell):
    lines = [l.strip() for l in str(cell or "").split("\n") if l.strip()]
    if not lines: return None, None, []
    m = re.match(r"^(\d+)\s*-\s*(\d+)", lines[0])
    if not m: return None, None, []
    hg, ag = int(m.group(1)), int(m.group(2))
    goals = []
    for line in lines[1:]:
        mins = re.findall(r"\d+(?:\+\d+)?", line)
        kind = "og" if re.search(r"og|በራስ", line, re.I) else "pen" if "(ፍ)" in line or "ፍ)" in line else None
        name = re.sub(r"\d+(?:\+\d+)?|\(.*?\)|[’'`]|ደቂቃ|og", " ", line, flags=re.I)
        name = re.sub(r"[()]", " ", name)
        name = re.sub(r"\s+", " ", name).strip()
        if not name or not mins: continue
        for mn in mins:
            goals.append({"p": person(name), "m": mn, **({"t": kind} if kind else {})})
    return hg, ag, goals

def read_workbook(path):
    try: import openpyxl
    except ImportError: sys.exit("Install openpyxl first:  pip install openpyxl")
    wb = openpyxl.load_workbook(path, data_only=True)
    rows, problems = [], []
    for ws in wb:
        wk = re.search(r"(\d+)", ws.title)
        week = int(wk.group(1)) if wk else None
        for i, r in enumerate(ws.iter_rows(values_only=True), 1):
            teams = r[1] if len(r) > 1 else None
            if not teams or "ከ" not in str(teams) or "Playing" in str(teams): continue
            note = f"{ws.title} row {i}"
            parts = [p.strip() for p in re.split(r"\n\s*ከ\s*\n|\sከ\s|\nከ\n", str(teams)) if p.strip()]
            if len(parts) != 2:
                parts = [p.strip() for p in re.split(r"ከ(?=\s|\n)", str(teams).replace("\n", " ")) if p.strip()]
            try:
                home, away = club_id(parts[0]), club_id(parts[1])
                day = parse_date(r[2], note)
            except ValueError as e:
                problems.append(str(e)); continue
            hm, city = parse_time(r[3])
            hg, ag, goals = parse_result(r[4] if len(r) > 4 else None)
            rec = {"week": week, "h": home, "a": away, "hg": hg, "ag": ag}
            if day:
                dt = datetime.datetime.combine(day, datetime.time(0)) + datetime.timedelta(hours=(hm[0] - 3) if hm else 12, minutes=hm[1] if hm else 0)
                rec["d"] = dt.strftime("%Y-%m-%dT%H:%MZ")
            if city: rec["v"] = city
            if goals:
                # Scorers are listed home side first, then away side.
                tot = len(goals)
                if tot == hg + ag:
                    for k, g in enumerate(goals): g["s"] = "h" if k < hg else "a"
                else:
                    problems.append(f"{note}: {tot} scorers listed but the score is {hg}-{ag}; sides left blank")
                rec["g"] = goals
            rows.append(rec)
    return rows, problems

# ---- Merge ---------------------------------------------------------------------------------
def standings_from(matches, clubs_ids):
    t = {}
    for m in matches:
        if m["hg"] is None: continue
        for cid, gf, ga in ((m["h"], m["hg"], m["ag"]), (m["a"], m["ag"], m["hg"])):
            r = t.setdefault(cid, dict(club=cid, p=0, w=0, d=0, l=0, gf=0, ga=0, pts=0))
            r["p"] += 1; r["gf"] += gf; r["ga"] += ga
            if gf > ga: r["w"] += 1; r["pts"] += 3
            elif gf == ga: r["d"] += 1; r["pts"] += 1
            else: r["l"] += 1
    rows = sorted(t.values(), key=lambda r: (-r["pts"], -(r["gf"] - r["ga"]), -r["gf"], r["club"]))
    md = max((r["p"] for r in rows), default=0)
    return [{"pos": i, **{k: r[k] for k in ("club", "p", "w", "d", "l", "gf", "ga", "pts")}, "md": md} for i, r in enumerate(rows, 1)]

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args: sys.exit(__doc__)
    season = sys.argv[sys.argv.index("--season") + 1] if "--season" in sys.argv else "2026-27"
    if season in args: args.remove(season)
    dry = "--dry" in sys.argv
    tracker, problems = read_workbook(args[0])
    ids = {c["id"] for c in json.loads((DATA / "clubs.json").read_text(encoding="utf-8"))}
    matches = json.loads((DATA / "matches.json").read_text(encoding="utf-8"))
    idx = {(m["s"], m["h"], m["a"]): m for m in matches}
    added = updated = unchanged = conflicts = 0
    for r in tracker:
        if r["h"] not in ids or r["a"] not in ids: problems.append(f"unknown club id in {r}"); continue
        key = (season, r["h"], r["a"])
        cur = idx.get(key)
        if cur is None:
            if "d" not in r: problems.append(f"new match without a date skipped: {r['h']} v {r['a']}"); continue
            new = {"s": season, "d": r["d"], "h": r["h"], "a": r["a"], "hg": r["hg"], "ag": r["ag"]}
            matches.append(new); idx[key] = new; cur = new; added += 1
        else:
            before = json.dumps(cur, sort_keys=True)
            if r["hg"] is not None:
                if cur.get("hg") is not None and (cur["hg"], cur["ag"]) != (r["hg"], r["ag"]):
                    conflicts += 1; problems.append(f"score differs from existing data for {r['h']} v {r['a']}: site {cur['hg']}-{cur['ag']}, tracker {r['hg']}-{r['ag']} (tracker used)")
                cur["hg"], cur["ag"] = r["hg"], r["ag"]
            if "d" in r: cur["d"] = r["d"]
            if json.dumps(cur, sort_keys=True) != before: updated += 1
            else: unchanged += 1
        cur["w"] = r["week"]
        if "v" in r: cur["v"] = r["v"]
        if "g" in r: cur["g"] = r["g"]
    matches.sort(key=lambda x: x["d"])
    cur_season = [m for m in matches if m["s"] == season]
    st = json.loads((DATA / "standings.json").read_text(encoding="utf-8"))
    st[season] = standings_from(cur_season, ids)
    played = sum(1 for m in cur_season if m["hg"] is not None)
    print(f"tracker rows read: {len(tracker)} | added {added}, updated {updated}, unchanged {unchanged}, conflicts {conflicts}")
    print(f"{season}: {played} matches played, {len(cur_season) - played} still to play, table has {len(st[season])} clubs")
    if AUTO_NAMES: print(f"{len(AUTO_NAMES)} scorer names were transliterated automatically: review scripts/name_overrides.json")
    for p in problems: print(" !", p)
    if dry: print("dry run: nothing written"); return
    compact = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    (DATA / "matches.json").write_text(compact(matches), encoding="utf-8")
    (DATA / "standings.json").write_text(compact(st), encoding="utf-8")
    (DATA / f"tracker_{season.replace('-', '_')}.json").write_text(json.dumps(tracker, ensure_ascii=False, indent=1), encoding="utf-8")
    review = ROOT / "scripts" / "scorer_names_review.json"
    review.write_text(json.dumps(AUTO_NAMES, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")
    meta = json.loads((DATA / "meta.json").read_text(encoding="utf-8"))
    meta["built"] = datetime.date.today().isoformat(); meta["matches"] = len(matches)
    (DATA / "meta.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")

if __name__ == "__main__":
    main()
