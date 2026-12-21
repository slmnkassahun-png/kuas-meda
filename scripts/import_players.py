#!/usr/bin/env python3
"""Import the Amharic "players data" workbook (one sheet per club) into data/squads.json.

Usage:  python3 scripts/import_players.py path/to/players_data.xlsx [--dry]
Each row: "<shirt number> <Amharic name> [U-23]", position, "matches/minutes", yellow cards, red cards, goals, penalty goals.
Output rows: {n: English name, c: club id, pos, num, u23, ap: matches, min: minutes, y, r, g (all goals incl. penalties), pg}
Names are transliterated from Amharic; where the older Soccer.et list has the same club and shirt number with a similar
name, that spelling is used. Correct any name in scripts/name_overrides.json (Amharic name -> English name).
Cells that Excel turned into dates (for example 1/12 shown as 12 Jan) are decoded as matches/minutes and listed for checking.
"""
import json, re, sys, pathlib, datetime, difflib, collections
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import import_tracker as T

ROOT = T.ROOT; DATA = ROOT / "data"
POS = {"goalkeeper": "Goalkeeper", "defender": "Defender", "midfielder": "Midfielder", "forward": "Forward"}

def num(v):
    try: return int(float(v))
    except (TypeError, ValueError): return None

def parse_apps(v, notes, who):
    if v is None or str(v).strip() == "": return None, None
    if isinstance(v, (datetime.datetime, datetime.date)):
        ap, mins = v.month, v.day  # Excel read "4/17" as 17 April
        if ap <= 12:
            notes.append(f"{who}: date-formatted cell {v:%Y-%m-%d} read as {ap} matches / {mins} minutes")
            return ap, mins
        return None, None
    m = re.search(r"(\d+)\s*/\s*(\d+)", str(v))
    return (int(m.group(1)), int(m.group(2))) if m else (None, None)

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args: sys.exit(__doc__)
    import openpyxl
    wb = openpyxl.load_workbook(args[0], data_only=True)
    old = []
    if (DATA / "squads.json").exists():
        old = json.loads((DATA / "squads.json").read_text(encoding="utf-8"))
    old_by = {(x["c"], x["num"]): x for x in old if x.get("num")}
    ids = {c["id"] for c in json.loads((DATA / "clubs.json").read_text(encoding="utf-8"))}
    out, notes, used_old, amharic = [], [], 0, []
    for ws in wb:
        rows = list(ws.iter_rows(values_only=True))
        club = T.club_id(str(rows[0][0] or ws.title))
        if club not in ids: sys.exit(f"unknown club for sheet {ws.title!r}")
        head = next((r for r in rows[:6] if r and any(str(c or "").strip().lower() == "position" for c in r)), None)
        extra = {}  # optional columns, matched by header text: assists and clean sheets
        if head:
            for i, c in enumerate(head):
                k = re.sub(r"[^a-z]", "", str(c or "").lower())
                if k in ("assist", "assists"): extra["as"] = i
                elif k in ("cleansheet", "cleansheets", "cs"): extra["cs"] = i
        for r in rows[3:]:
            raw = str(r[0] or "").strip()
            pos = POS.get(str(r[1] or "").strip().lower())
            if not raw or not pos: continue
            u23 = bool(re.search(r"U-?23", raw, re.I))
            raw = re.sub(r"U-?23", " ", raw, flags=re.I)
            raw = re.sub(r"\d+\s*/\s*\d+", " ", raw).replace("/", " ")
            m = re.match(r"^\s*(\d{1,2})\s+(.*)$", raw)
            shirt, am = (int(m.group(1)), m.group(2)) if m else (None, raw)
            am = re.sub(r"\s+", " ", am).strip()
            if not am: continue
            en = T.person(am)
            prev = old_by.get((club, shirt))
            if prev and am not in T.OVERRIDES:
                if prev.get("a") == am: en = prev["n"]; used_old += 1  # same player as last import: keep the spelling already published
                elif "a" not in prev and difflib.SequenceMatcher(None, prev["n"].lower(), en.lower()).ratio() >= 0.6: en = prev["n"]; used_old += 1
            ap, mins = parse_apps(r[2], notes, f"{club} {en}")
            row = {"n": en, "a": am, "c": club, "pos": pos, "num": shirt, "u23": u23, "ap": ap, "min": mins,
                   "y": num(r[3]) or 0, "r": num(r[4]) or 0, "g": num(r[5]) or 0, "pg": num(r[6]) or 0}
            for key, ci in extra.items():
                if ci < len(r) and num(r[ci]) is not None: row[key] = num(r[ci])
            if ap is not None and ap > 12: notes.append(f"{club} {en}: {ap} matches looks wrong, cleared"); row["ap"] = row["min"] = None
            out.append(row); amharic.append((club, shirt, am, en))
    # consistency: goals by players vs goals in the club's matches
    matches = [m for m in json.loads((DATA / "matches.json").read_text(encoding="utf-8")) if m["s"] == "2026-27" and m["hg"] is not None]
    gf = collections.Counter()
    for m in matches: gf[m["h"]] += m["hg"]; gf[m["a"]] += m["ag"]
    pg = collections.Counter()
    for r in out: pg[r["c"]] += r["g"]
    for c in sorted(gf):
        if gf[c] != pg[c]: notes.append(f"goals check {c}: players total {pg[c]}, match results {gf[c]} (own goals and late fixes can explain small gaps)")
    out.sort(key=lambda x: (x["c"], POS and ["Goalkeeper", "Defender", "Midfielder", "Forward"].index(x["pos"]), x["num"] or 999, x["n"]))
    print(f"{len(out)} players in {len({r['c'] for r in out})} clubs; {used_old} names taken from the older Soccer.et list; {len(T.AUTO_NAMES)} transliterated")
    for n in notes: print(" !", n)
    if "--review" in sys.argv:
        path = sys.argv[sys.argv.index("--review") + 1]
        rw = openpyxl.Workbook(); sh = rw.active; sh.title = "Players"
        sh.append(["Club", "Shirt", "Amharic name (from your workbook)", "English spelling (mine)", "Your correction (leave empty if right)"])
        for r in amharic: sh.append(list(r))
        for col, w in zip("ABCDE", (26, 7, 34, 30, 34)): sh.column_dimensions[col].width = w
        rw.save(path); print("review sheet written:", path); return
    if "--dry" in sys.argv: print("dry run: nothing written"); return
    (DATA / "squads.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (ROOT / "scripts" / "player_names_review.json").write_text(json.dumps(dict(sorted(T.AUTO_NAMES.items())), ensure_ascii=False, indent=1), encoding="utf-8")

if __name__ == "__main__":
    main()
