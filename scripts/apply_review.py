#!/usr/bin/env python3
"""Apply a corrected kuas-meda-amharic-review.xlsx.
 - "Players" sheet, column E  -> scripts/name_overrides.json (Amharic name -> English spelling), then re-run import_players.py.
 - "Interface" sheet, column D -> the Amharic text of that key in assets/js/i18n.js.
Usage: python3 scripts/apply_review.py corrected.xlsx [--dry]
"""
import json, re, sys, pathlib, openpyxl
ROOT = pathlib.Path(__file__).resolve().parent.parent
wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
dry = "--dry" in sys.argv

ov_path = ROOT / "scripts" / "name_overrides.json"
ov = json.loads(ov_path.read_text(encoding="utf-8")) if ov_path.exists() else {}
n_names = 0
for r in wb["Players"].iter_rows(min_row=2, values_only=True):
    am, fix = (r[2] or "").strip(), (r[4] or "").strip()
    if am and fix and ov.get(am) != fix: ov[am] = fix; n_names += 1

js_path = ROOT / "assets" / "js" / "i18n.js"
js = js_path.read_text(encoding="utf-8"); n_ui = 0
for r in wb["Interface"].iter_rows(min_row=2, values_only=True):
    key, fix = (r[0] or "").strip(), (r[3] or "").strip()
    if not key or not fix: continue
    pat = re.compile(r'(("?%s"?):\s*\[\s*"(?:[^"\\]|\\.)*"\s*,\s*)"(?:[^"\\]|\\.)*"(\s*\])' % re.escape(key))
    new, k = pat.subn(lambda m: m.group(1) + json.dumps(fix, ensure_ascii=False) + m.group(3), js, count=1)
    if k: js = new; n_ui += 1
    else: print("key not found:", key)
print(f"{n_names} player names, {n_ui} interface strings changed")
if not dry:
    ov_path.write_text(json.dumps(ov, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")
    js_path.write_text(js, encoding="utf-8")
    print("written. Now run: python3 scripts/import_players.py <players workbook>")
