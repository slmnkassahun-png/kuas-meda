#!/usr/bin/env python3
"""Split a big JSON list or CSV into smaller parts (default 20 MB each).

Usage:  python scripts/split_large_file.py big.json [--mb 20]
Parts are written next to the input as big.part001.json, big.part002.json ...
GitHub rejects single files over 100 MB, so split before committing.
"""
import csv, json, sys, pathlib

def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1])
    limit = int(float(sys.argv[sys.argv.index("--mb") + 1]) * 1024 * 1024) if "--mb" in sys.argv else 20 * 1024 * 1024
    if src.suffix.lower() == ".json":
        data = json.loads(src.read_text(encoding="utf-8"))
        if not isinstance(data, list): sys.exit("JSON must be a list at the top level.")
        parts, cur, size = [], [], 0
        for item in data:
            n = len(json.dumps(item, ensure_ascii=False).encode()) + 1
            if cur and size + n > limit: parts.append(cur); cur, size = [], 0
            cur.append(item); size += n
        if cur: parts.append(cur)
        for i, p in enumerate(parts, 1):
            (src.parent / f"{src.stem}.part{i:03d}.json").write_text(json.dumps(p, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    else:
        with open(src, newline="", encoding="utf-8-sig") as f:
            r = csv.reader(f); head = next(r); i, size, w, out = 0, 0, None, None
            for row in r:
                if out is None or size > limit:
                    if out: out.close()
                    i += 1; size = 0
                    out = open(src.parent / f"{src.stem}.part{i:03d}.csv", "w", newline="", encoding="utf-8")
                    w = csv.writer(out); w.writerow(head)
                w.writerow(row); size += sum(len(c) + 1 for c in row)
            if out: out.close()
        parts = range(i)
    print(f"{len(list(parts))} parts written next to {src}")
main()
