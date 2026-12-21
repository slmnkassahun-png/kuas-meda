#!/usr/bin/env python3
"""Writes small static pages under <site>/s/ so links pasted into Telegram, WhatsApp or Facebook show a title and description.
Each page has Open Graph tags and then sends the visitor to the real page of the app.

  python3 scripts/build_share_pages.py _site https://slmnkassahun-png.github.io/kuas-meda

Pages: s/club/<id>/, s/match/<id>/ (current season), s/player/<id>/
"""
import html, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
site = (sys.argv[2] if len(sys.argv) > 2 else "https://slmnkassahun-png.github.io/kuas-meda").rstrip("/")
load = lambda n: json.loads((ROOT / "data" / f"{n}.json").read_text(encoding="utf-8"))
clubs = {c["id"]: c for c in load("clubs")}
standings, matches, squads = load("standings"), load("matches"), load("squads") if (ROOT / "data" / "squads.json").exists() else []
latest = sorted(standings)[-1]
rank = {r["club"]: r for r in standings[latest]}
slug = lambda x: re.sub(r"[^a-z0-9]+", "-", x.lower()).strip("-") or "player"
cname = lambda i: clubs.get(i, {}).get("name", i)
ordinal = lambda n: f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"

def page(path, title, desc, target):
    e = html.escape
    d = out / "s" / path
    d.mkdir(parents=True, exist_ok=True)
    url = f"{site}/s/{path}/"
    (d / "index.html").write_text(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:site_name" content="Kuas-Meda ኳስ ሜዳ"><meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{e(url)}"><meta property="og:image" content="{site}/assets/img/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=../../../#/{e(target)}">
<link rel="canonical" href="{e(url)}"></head>
<body><p><a href="../../../#/{e(target)}">{e(title)}</a></p></body></html>
""", encoding="utf-8")

n = 0
for cid, c in clubs.items():
    r = rank.get(cid)
    desc = f"{ordinal(r['pos'])} in the {latest.replace('-', '/')} table with {r['pts']} points after {r['p']} games. Results, squad and records." if r else "Results, squad and records."
    page(f"club/{cid}", f"{c['name']} · Kuas-Meda", desc, f"club/{cid}"); n += 1
taken = {}
for m in matches:
    base = f"{m['s']}_{m['h']}_{m['a']}"; k = taken.get(base, 0); taken[base] = k + 1
    mid = base if not k else f"{base}_{k + 1}"
    if m["s"] != latest: continue
    done = isinstance(m.get("hg"), int) and isinstance(m.get("ag"), int)
    score = f"{m['hg']}–{m['ag']}" if done else "v"
    desc = f"{m['d'][:10]} · {latest.replace('-', '/')}" + (f" · Matchweek {m['w']}" if m.get("w") else "") + (f" · {m['v']}" if m.get("v") else "")
    page(f"match/{mid}", f"{cname(m['h'])} {score} {cname(m['a'])} · Kuas-Meda", desc, f"match/{mid}"); n += 1
seen = {}
for p in squads:
    base = f"{p['c']}-{slug(p['n'])}"; k = seen.get(base, 0); seen[base] = k + 1
    pid = base if not k else f"{base}-{k + 1}"
    bits = [p.get("pos") or "Player", cname(p["c"])]
    if isinstance(p.get("ap"), int): bits.append(f"{p['ap']} apps")
    if p.get("g"): bits.append(f"{p['g']} goals")
    page(f"player/{pid}", f"{p['n']} · Kuas-Meda", " · ".join(bits), f"player/{pid}"); n += 1
print(f"{n} share pages written under {out / 's'}")
