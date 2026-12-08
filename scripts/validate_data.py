#!/usr/bin/env python3
"""Checks the data files are consistent. Run in CI before every deploy."""
import json, pathlib, re, sys, datetime
d = pathlib.Path(__file__).resolve().parent.parent / "data"
load = lambda n: json.load(open(d / f"{n}.json", encoding="utf-8"))
clubs, standings, matches, champs = load("clubs"), load("standings"), load("matches"), load("champions")
ids = {c["id"] for c in clubs}
errs = []
if len(ids) != len(clubs): errs.append("duplicate club ids")
for c in clubs:
    if not re.fullmatch(r"[a-z0-9-]+", c["id"]): errs.append(f"bad club id {c['id']}")
for s, rows in standings.items():
    if not re.fullmatch(r"\d{4}-\d{2}", s): errs.append(f"bad season {s}")
    for r in rows:
        if r["club"] not in ids: errs.append(f"{s}: unknown club {r['club']}")
        if r["w"] + r["d"] + r["l"] != r["p"]: errs.append(f"{s}: {r['club']} W+D+L != P")
        if r["pts"] > r["w"] * 3 + r["d"]: errs.append(f"{s}: {r['club']} has more points than wins and draws allow")
for m in matches:
    if m["h"] not in ids or m["a"] not in ids: errs.append(f"unknown club in match {m}")
    if m["h"] == m["a"]: errs.append(f"club plays itself {m}")
    datetime.datetime.strptime(m["d"], "%Y-%m-%dT%H:%MZ")
    if (m["hg"] is None) != (m["ag"] is None): errs.append(f"half a score {m}")
    for g in (m["hg"], m["ag"]):
        if g is not None and not (0 <= g <= 20): errs.append(f"odd score {m}")
for c in champs:
    if c.get("club") and c["club"] not in ids: errs.append(f"champion club missing {c}")
print("errors:", len(errs))
for e in errs[:30]: print(" -", e)
sys.exit(1 if errs else 0)
