#!/usr/bin/env python3
"""Turns the BeSoccer squad spreadsheet export (data/besoccer_squads.json) into data/players.json.
The export holds one club's squads per season. Pass the club name as the first argument."""
import json, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
club = sys.argv[1] if len(sys.argv) > 1 else "Adama City"
rows = [list(r.values()) for r in json.load(open(root / "data" / "besoccer_squads.json", encoding="utf-8"))]
season, section, info, perf = None, None, {}, {}
for v in rows:
    a = v[0]
    if isinstance(a, str):
        m = re.match(r"(\d{4})-(\d{2}) Season", a)
        if m: season, section = f"{m[1]}-{m[2]}", None; continue
        if a.startswith("1. Player Information"): section = "info"; continue
        if a.startswith("2. Season Performance"): section = "perf"; continue
        if a.startswith("3. Season Totals") or a.startswith("Season leaders"): section = None; continue
        if a in ("Squad Number", "Player"): continue
    if not season or section is None: continue
    if section == "info" and isinstance(v[1], str):
        info[(season, v[1])] = {"s": season, "n": v[1], "num": v[0], "pos": v[2], "nat": v[3], "age": v[4], "ht": v[5], "val": v[6], "rt": v[7]}
    elif section == "perf" and isinstance(a, str):
        perf[(season, a)] = {"mp": v[1], "g": v[2]}
out = []
for k, p in info.items():
    p.update(perf.get(k, {})); p["club"] = club; out.append(p)
for k, p in perf.items():
    if k not in info: out.append({"s": k[0], "n": k[1], "club": club, **p})
out.sort(key=lambda p: (p["s"], p["n"]), reverse=True)
(root / "data" / "players.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(out), "player-season rows,", len({p["n"] for p in out}), "players")
