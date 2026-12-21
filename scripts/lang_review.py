#!/usr/bin/env python3
"""Review workflow for the extra languages (Afaan Oromoo om, Somali so, Afar aa).

  python3 scripts/lang_review.py export out.xlsx     -> workbook: Key | English | Afaan Oromoo | Somali | Afar
  python3 scripts/lang_review.py apply corrected.xlsx [--dry]   -> writes the three files in assets/js/lang/

Reviewers edit or fill the language columns (leave a cell empty to fall back to English). Keep {placeholders} such as {n} or {date} exactly as in English.
A language shows in the site's language menu as soon as its file has at least one translation, so Afar appears once its column is filled in.
Rows named about.N.title / about.N.text are the sections of the About page.
Needs: pip install openpyxl
"""
import json, re, sys, pathlib, subprocess, tempfile
ROOT = pathlib.Path(__file__).resolve().parent.parent
LANG = ROOT / "assets" / "js" / "lang"
CODES = [("om", "Afaan Oromoo"), ("so", "Somali"), ("aa", "Afar")]

def read_lang(code):
    txt = (LANG / f"{code}.js").read_text(encoding="utf-8")
    return json.loads(txt[txt.index("export default ") + len("export default "):].rstrip().rstrip(";"))

def english():
    """English strings: dump the STR table of i18n.js with node."""
    src = (ROOT / "assets" / "js" / "i18n.js").read_text(encoding="utf-8")
    src = src[src.index("const STR = {"):src.index("const ORDER")].replace("const STR", "export const STR", 1)
    with tempfile.TemporaryDirectory() as d:
        f = pathlib.Path(d) / "dump.mjs"
        f.write_text(src, encoding="utf-8")
        out = subprocess.run(["node", "-e", f'import("{f.as_posix()}").then(m=>console.log(JSON.stringify(m.STR)))'], capture_output=True, text=True)
    if out.returncode: sys.exit("node is needed for export: " + out.stderr[:300])
    return {k: v[0] for k, v in json.loads(out.stdout).items()}

def about_en():
    txt = (ROOT / "assets" / "js" / "views.js").read_text(encoding="utf-8")
    block = txt[txt.index("const en = ["):txt.index("const am = [")]
    return re.findall(r'\["((?:[^"\\]|\\.)*)",\s*"((?:[^"\\]|\\.)*)"\]', block)

def export(path):
    import openpyxl
    en, ab = english(), about_en(); langs = {c: read_lang(c) for c, _ in CODES}
    wb = openpyxl.Workbook(); ws = wb.active; ws.title = "Strings"
    ws.append(["Key (do not change)", "English"] + [n for _, n in CODES])
    for k, v in en.items(): ws.append([k, v] + [langs[c]["s"].get(k, "") for c, _ in CODES])
    for i, (a, b) in enumerate(ab, 1):
        ws.append([f"about.{i}.title", a] + [(langs[c]["about"][i - 1][0] if len(langs[c]["about"]) >= i else "") for c, _ in CODES])
        ws.append([f"about.{i}.text", b] + [(langs[c]["about"][i - 1][1] if len(langs[c]["about"]) >= i else "") for c, _ in CODES])
    for col, w in zip("ABCDE", (24, 48, 48, 48, 48)): ws.column_dimensions[col].width = w
    ws.freeze_panes = "C2"; wb.save(path); print("written", path, len(en), "strings +", len(ab), "About sections")

def apply(path, dry):
    import openpyxl
    en, ab = english(), about_en(); rows = list(openpyxl.load_workbook(path, data_only=True)["Strings"].iter_rows(min_row=2, values_only=True))
    for ci, (code, name) in enumerate(CODES):
        s, about, problems = {}, [[None, None] for _ in ab], []
        for r in rows:
            key, val = (r[0] or "").strip(), (r[2 + ci] or "")
            val = str(val).strip()
            if not key or not val: continue
            m = re.match(r"about\.(\d+)\.(title|text)$", key)
            if m:
                i = int(m.group(1)) - 1
                if 0 <= i < len(ab): about[i][0 if m.group(2) == "title" else 1] = val
                continue
            if key not in en: problems.append(f"unknown key {key}"); continue
            if sorted(re.findall(r"\{\w+\}", val)) != sorted(re.findall(r"\{\w+\}", en[key])): problems.append(f"placeholder mismatch in {key}: {val}"); continue
            s[key] = val
        about = [a for a in about if a[0] and a[1]] if all(a[0] and a[1] for a in about) else []
        print(f"{name}: {len(s)} strings, {'About page translated' if about else 'About page falls back to English'}" + (f", {len(problems)} problems" if problems else ""))
        for p in problems: print("   !", p)
        if not dry:
            body = json.dumps({"s": s, "about": about}, ensure_ascii=False, indent=1)
            (LANG / f"{code}.js").write_text(f"// {code.upper()} interface strings. DRAFT: needs review by a native speaker. Missing keys fall back to English.\n// Edit by hand or use scripts/lang_review.py (export a workbook, send it to a reviewer, apply it back).\nexport default {body};\n", encoding="utf-8")
    print("dry run: nothing written" if dry else "written. Run validate_data.py and test the site.")

if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] == "export": export(a[1])
    elif len(a) >= 2 and a[0] == "apply": apply(a[1], "--dry" in a)
    else: sys.exit(__doc__)
