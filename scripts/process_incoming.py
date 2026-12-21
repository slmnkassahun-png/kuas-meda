#!/usr/bin/env python3
"""Reads every .xlsx in incoming/, works out which kind it is, imports it, validates, and removes the file.

Kinds:  tracker  - has sheets named like "week 1"          -> scripts/import_tracker.py
        players  - header row has "Position" and "Goal"    -> scripts/import_players.py
Exit code 0 when something was imported, 78 when the folder had nothing to do, 1 on any error (nothing is published then).
Writes a short report to the file named by $GITHUB_STEP_SUMMARY, if set.
"""
import os, re, subprocess, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
INCOMING = ROOT / "incoming"
report = []

def run(cmd):
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    out = (p.stdout + p.stderr).strip()
    report.append("```\n" + " ".join(str(c) for c in cmd[1:]) + "\n" + out + "\n```")
    print(out)
    if p.returncode: raise SystemExit(f"command failed ({p.returncode}): {' '.join(map(str, cmd))}")

def kind(path):
    import openpyxl
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    if any(re.match(r"^\s*week\s*\d+", ws.title, re.I) for ws in wb): return "tracker"
    for ws in wb:
        for row in ws.iter_rows(min_row=1, max_row=6, values_only=True):
            cells = " ".join(str(c) for c in row if c)
            if "Position" in cells and "Goal" in cells: return "players"
    return None

def main():
    files = sorted(INCOMING.glob("*.xlsx")) if INCOMING.exists() else []
    files = [f for f in files if not f.name.startswith("~$")]
    if not files:
        print("incoming/ has no .xlsx files: nothing to do"); return 78
    done = []
    for f in files:
        k = kind(f)
        if not k: raise SystemExit(f"{f.name}: cannot tell if this is a tracker or a players workbook")
        report.append(f"### {f.name} → {k}")
        run([sys.executable, "scripts/import_tracker.py" if k == "tracker" else "scripts/import_players.py", str(f)])
        done.append(f)
    run([sys.executable, "scripts/validate_data.py"])
    for f in done: f.unlink()
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary: pathlib.Path(summary).write_text("\n\n".join(report), encoding="utf-8")
    return 0

if __name__ == "__main__":
    sys.exit(main())
