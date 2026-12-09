from __future__ import annotations

import csv
import json
import math
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

# Base folder is wherever this Python script is located
BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "clear data"

# 25 MB threshold (in bytes) and safe target chunk size (~20 MB) so chunks stay well under 25 MB
MAX_SIZE_BYTES = 25 * 1024 * 1024
TARGET_CHUNK_BYTES = 20 * 1024 * 1024

# Separate folder OUTSIDE the Git repo for the YML attachment list
EXTERNAL_LOG_DIR = Path.home() / "Desktop" / "yml_file_lists"
EXTERNAL_LOG_FILE = EXTERNAL_LOG_DIR / "clear_data_yml_files.txt"


def read_records(file_path: Path) -> list[dict[str, Any]]:
    """Load tabular or JSON files into a list of records (dicts)."""
    ext = file_path.suffix.lower()

    if ext == ".json":
        with file_path.open("r", encoding="utf-8", errors="replace") as f:
            data = json.load(f)
        if isinstance(data, list):
            return [item if isinstance(item, dict) else {"value": item} for item in data]
        if isinstance(data, dict):
            # If a dict wraps a list under a single key, unwrap it for easier splitting
            for key, val in data.items():
                if isinstance(val, list) and len(data) == 1:
                    return [
                        item if isinstance(item, dict) else {"value": item}
                        for item in val
                    ]
            return [data]
        return [{"value": data}]

    if ext in {".csv", ".tsv"}:
        delimiter = "\t" if ext == ".tsv" else ","
        with file_path.open("r", encoding="utf-8-sig", errors="replace", newline="") as f:
            reader = csv.DictReader(f, delimiter=delimiter)
            if reader.fieldnames:
                return [dict(row) for row in reader]

    if ext in {".xls", ".xlsx"}:
        try:
            import pandas as pd  # type: ignore
        except ImportError as exc:
            raise RuntimeError(
                f"Install pandas and openpyxl/xlrd to read {ext}: pip install pandas openpyxl xlrd"
            ) from exc
        df = pd.read_excel(file_path)
        return df.fillna("").to_dict(orient="records")

    # Fallback for plain text or other structured/unstructured files
    with file_path.open("r", encoding="utf-8", errors="replace") as f:
        lines = [line.rstrip("\r\n") for line in f if line.strip()]
    return [{"line_number": idx + 1, "content": line} for idx, line in enumerate(lines)]


def write_json(target_path: Path, payload: Any) -> None:
    with target_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)


def split_and_save_json(records: list[dict[str, Any]], stem: str, output_dir: Path) -> list[str]:
    """Save records as one JSON file, or split into multiple JSON parts if estimated size > 25 MB."""
    created_names: list[str] = []

    if not records:
        out_file = output_dir / f"{stem}.json"
        write_json(out_file, [])
        return [out_file.name]

    full_json_bytes = len(json.dumps(records, ensure_ascii=False).encode("utf-8"))

    if full_json_bytes <= MAX_SIZE_BYTES:
        out_file = output_dir / f"{stem}.json"
        write_json(out_file, records)
        return [out_file.name]

    num_parts = max(2, math.ceil(full_json_bytes / TARGET_CHUNK_BYTES))
    chunk_size = max(1, math.ceil(len(records) / num_parts))

    part_num = 1
    for i in range(0, len(records), chunk_size):
        chunk = records[i : i + chunk_size]
        part_name = f"{stem}_part{part_num:02d}.json"
        out_file = output_dir / part_name
        write_json(out_file, chunk)

        # If a single chunk still exceeds 25 MB (e.g., giant single record), split it further
        if out_file.stat().st_size > MAX_SIZE_BYTES and len(chunk) > 1:
            out_file.unlink(missing_ok=True)
            mid = len(chunk) // 2
            for half in (chunk[:mid], chunk[mid:]):
                sub_name = f"{stem}_part{part_num:02d}.json"
                write_json(output_dir / sub_name, half)
                created_names.append(sub_name)
                part_num += 1
        else:
            created_names.append(part_name)
            part_num += 1

    return created_names


def open_in_editor(file_path: Path) -> None:
    """Open the text file in a text editor separate from the Git folder."""
    if os.name == "nt":
        subprocess.Popen(["notepad.exe", str(file_path)], shell=False)
    elif sys.platform == "darwin":
        subprocess.Popen(["open", "-e", str(file_path)])
    else:
        for editor in ("gedit", "mousepad", "xdg-open"):
            try:
                subprocess.Popen([editor, str(file_path)])
                break
            except FileNotFoundError:
                continue


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    EXTERNAL_LOG_DIR.mkdir(parents=True, exist_ok=True)

    script_name = Path(__file__).name
    generated_files: list[str] = []

    # Process files directly inside the base folder (skips subfolders like 'clear data' or '.git')
    for item in sorted(BASE_DIR.iterdir()):
        if not item.is_file():
            continue
        if item.name == script_name or item.name.startswith("."):
            continue

        records = read_records(item)
        names = split_and_save_json(records, item.stem, OUTPUT_DIR)
        generated_files.extend(names)
        print(f"Processed '{item.name}' -> {', '.join(names)}")

    # Write YAML-ready list to a text file outside the Git folder
    lines = [
        "# Files in 'clear data/' to attach in your .yml file:",
        *(f"  - clear data/{name}" for name in generated_files),
    ]
    EXTERNAL_LOG_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"\nSaved {len(generated_files)} JSON file name(s) to: {EXTERNAL_LOG_FILE}")

    open_in_editor(EXTERNAL_LOG_FILE)


if __name__ == "__main__":
    main()