#!/usr/bin/env python3
"""Convert a CSV or XLSX file into clean JSON (a list of objects, one per row).

Usage:  python scripts/convert_to_json.py input.xlsx [output.json] [--sheet NAME]
        pip install openpyxl     (only needed for .xlsx)
The first row is used as the column names. Empty rows are skipped.
Output goes to raw_data/ (ignored by git) unless you give a path.
"""
import csv, json, sys, pathlib

def rows_from_csv(p):
    with open(p, newline="", encoding="utf-8-sig") as f:
        yield from csv.reader(f)

def rows_from_xlsx(p, sheet):
    try:
        import openpyxl
    except ImportError:
        sys.exit("Install openpyxl first:  pip install openpyxl")
    wb = openpyxl.load_workbook(p, read_only=True, data_only=True)
    ws = wb[sheet] if sheet else wb.active
    for r in ws.iter_rows(values_only=True):
        yield ["" if c is None else c for c in r]

def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    sheet = sys.argv[sys.argv.index("--sheet") + 1] if "--sheet" in sys.argv else None
    if sheet in a: a.remove(sheet)
    if not a: sys.exit(__doc__)
    src = pathlib.Path(a[0])
    out = pathlib.Path(a[1]) if len(a) > 1 else pathlib.Path("raw_data") / (src.stem + ".json")
    rows = rows_from_csv(src) if src.suffix.lower() == ".csv" else rows_from_xlsx(src, sheet)
    rows = [r for r in rows if any(str(c).strip() for c in r)]
    if not rows: sys.exit("No data found.")
    head = [str(c).strip() or f"col_{i+1}" for i, c in enumerate(rows[0])]
    data = [{h: (str(v).strip() if not isinstance(v, (int, float)) else v) for h, v in zip(head, r)} for r in rows[1:]]
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(data)} rows -> {out}")
main()
