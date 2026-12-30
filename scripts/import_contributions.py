#!/usr/bin/env python3
"""Contributor pilot: reads the published form-responses CSV and fills in match results.

    python3 scripts/import_contributions.py [CSV_URL_OR_FILE] [--dry]

  CSV source   argument, else $CONTRIB_CSV_URL (Google Sheet: File > Share > Publish to web > the responses tab > CSV)
  Stewards     $STEWARD_CODES = "name:code,name:code,..."  (a GitHub secret; codes are never stored in the repo)

Safety rules (a result is applied only when ALL hold):
  * the steward code is valid (each steward has their own code)
  * the fixture already exists in data/matches.json for the current season, and its kick-off time has passed
  * the score is whole numbers from 0 to 15
  * at least TWO different stewards sent the SAME score, and no steward sent a different one
  * the fixture has no result yet (an existing different result is never overwritten; it is listed for a human)
  * no more than MAX_CHANGES results are applied in one run
Only the score is applied. Scorers, names and contact details stay in the private sheet and are never copied here.
The report names rows and fixtures only, never people (Action logs of a public repo are public).
Exit code: 0 = something applied, 78 = nothing to do, 1 = error.
"""
import csv, datetime, io, json, os, pathlib, re, sys, urllib.request, hmac
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from import_tracker import standings_from

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
SEASON = "2026-27"
MAX_CHANGES = 20
MIN_STEWARDS = 2

def norm(s): return re.sub(r"[^a-z0-9]+", "", str(s or "").lower())

def find_col(header, *names):
    for i, h in enumerate(header):
        if any(norm(n) in norm(h) for n in names): return i
    return None

def load_csv(src):
    if re.match(r"^https://", src):
        with urllib.request.urlopen(src, timeout=60) as r: raw = r.read().decode("utf-8-sig")
    else: raw = pathlib.Path(src).read_text(encoding="utf-8-sig")
    return list(csv.reader(io.StringIO(raw)))

def club_lookup(clubs):
    m = {}
    for c in clubs:
        for k in {c["id"], c.get("name", ""), c.get("short", ""), c.get("am", "")}:
            if k: m[norm(k)] = c["id"]
    return m

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry" in sys.argv
    src = args[0] if args else os.environ.get("CONTRIB_CSV_URL", "")
    if not src: print("no CSV source configured (CONTRIB_CSV_URL): nothing to do"); return 78
    codes = {}
    for part in os.environ.get("STEWARD_CODES", "").split(","):
        if ":" in part:
            n, c = part.split(":", 1)
            if n.strip() and len(c.strip()) >= 8: codes[c.strip()] = n.strip()
    if not codes: raise SystemExit("STEWARD_CODES is empty or its codes are shorter than 8 characters")
    rows = load_csv(src)
    if len(rows) < 2: print("no responses yet"); return 78
    hdr = rows[0]
    ci = dict(code=find_col(hdr, "steward code", "code"), home=find_col(hdr, "home club", "home team", "home"),
              away=find_col(hdr, "away club", "away team", "away"), hg=find_col(hdr, "home goals", "home score"),
              ag=find_col(hdr, "away goals", "away score"))
    if None in ci.values(): raise SystemExit(f"form columns not recognised: {hdr}")
    clubs = json.loads((DATA / "clubs.json").read_text(encoding="utf-8"))
    lookup = club_lookup(clubs)
    matches = json.loads((DATA / "matches.json").read_text(encoding="utf-8"))
    idx = {(m["s"], m["h"], m["a"]): m for m in matches}
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
    held, subs = [], {}   # subs[(h,a)][steward] = (hg, ag)  (the latest row of each steward wins)
    for n, r in enumerate(rows[1:], start=2):
        get = lambda k: (r[ci[k]].strip() if ci[k] < len(r) else "")
        steward = next((nm for c, nm in codes.items() if hmac.compare_digest(c, get("code"))), None)
        if not steward: held.append(f"row {n}: steward code not valid"); continue
        h, a = lookup.get(norm(get("home"))), lookup.get(norm(get("away")))
        if not h or not a or h == a: held.append(f"row {n}: club name not recognised"); continue
        m = idx.get((SEASON, h, a))
        if not m: held.append(f"row {n}: {h} v {a} is not a fixture of {SEASON}"); continue
        if m["d"] > now: held.append(f"row {n}: {h} v {a} has not kicked off yet"); continue
        try: hg, ag = int(get("hg")), int(get("ag"))
        except ValueError: held.append(f"row {n}: score is not a whole number"); continue
        if not (0 <= hg <= 15 and 0 <= ag <= 15): held.append(f"row {n}: score {hg}-{ag} is implausible"); continue
        subs.setdefault((h, a), {})[steward] = (hg, ag)
    applied = []
    for (h, a), by in subs.items():
        m = idx[(SEASON, h, a)]
        scores = set(by.values())
        if len(scores) > 1: held.append(f"{h} v {a}: stewards disagree ({len(by)} entries), needs a human check"); continue
        sc = next(iter(scores))
        if m.get("hg") is not None:
            if (m["hg"], m["ag"]) != sc: held.append(f"{h} v {a}: site has {m['hg']}-{m['ag']}, contributors say {sc[0]}-{sc[1]}, not changed")
            continue
        if len(by) < MIN_STEWARDS: held.append(f"{h} v {a}: waiting for a second steward"); continue
        applied.append((m, sc))
    if len(applied) > MAX_CHANGES: raise SystemExit(f"{len(applied)} results at once is more than the limit of {MAX_CHANGES}: stopped, nothing applied")
    lines = [f"applied {len(applied)}, held {len(held)}"] + [f"applied: {m['h']} v {m['a']} {s[0]}-{s[1]}" for m, s in applied] + [f"held: {x}" for x in held]
    print("\n".join(lines))
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        pathlib.Path(os.environ["GITHUB_STEP_SUMMARY"]).write_text("### Contributor import\n\n" + "\n".join("- " + l for l in lines), encoding="utf-8")
    if not applied or dry: return 0 if (applied and dry) else 78
    for m, s in applied: m["hg"], m["ag"] = s
    ids = {c["id"] for c in clubs}
    st = json.loads((DATA / "standings.json").read_text(encoding="utf-8"))
    st[SEASON] = standings_from([m for m in matches if m["s"] == SEASON], ids)
    compact = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    (DATA / "matches.json").write_text(compact(matches), encoding="utf-8")
    (DATA / "standings.json").write_text(compact(st), encoding="utf-8")
    meta = json.loads((DATA / "meta.json").read_text(encoding="utf-8"))
    meta["built"] = datetime.date.today().isoformat()
    (DATA / "meta.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    return 0

if __name__ == "__main__":
    sys.exit(main())
