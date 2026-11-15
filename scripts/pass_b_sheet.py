#!/usr/bin/env python3
"""
Step 6, Pass B: one row per detector flag on a sampled test -> labels/passB_sheet.csv, output/pilot/passB.html.
Usage: python scripts/pass_b_sheet.py
"""
import csv, html, re, sys
from collections import defaultdict

from config import LABELS, PILOT, TO_CHECKLIST

SHEET, PAGE = LABELS / "passB_sheet.csv", PILOT / "passB.html"
FIELDS = ["row", "item", "detector", "smell", "original", "patched", "from_pass_a", "present",
          "real_problem", "reason", "why_disagree"]
TO_FILL = ["real_problem", "reason", "why_disagree"]


def labelled():
    if not SHEET.exists():
        return None
    rows = list(csv.DictReader(SHEET.open(encoding="utf-8")))
    if any(r[k].strip() for r in rows for k in TO_FILL) or any(r["present"].strip() and r["from_pass_a"] == "0" for r in rows):
        return [{**r, "item": int(r["item"]), "from_pass_a": int(r["from_pass_a"])} for r in rows]
    return None


def main():
    rows = labelled()
    item_of = {r["test_id"]: int(r["item"]) for r in csv.DictReader((PILOT / "sample.csv").open(encoding="utf-8"))}
    flags = defaultdict(lambda: {"original": 0, "patched": 0})
    for r in csv.DictReader((PILOT / "detector_by_test.csv").open(encoding="utf-8")):
        if r["test_id"] in item_of:
            flags[(item_of[r["test_id"]], r["detector"], r["smell"])][r["version"]] += int(r["count"])
    if rows:
        sheet = {(r["item"], r["detector"], r["smell"]): (int(r["original"]), int(r["patched"])) for r in rows}
        now = {k: (v["original"], v["patched"]) for k, v in flags.items()}
        if sheet != now:
            changed = sorted(k for k in sheet.keys() | now.keys() if sheet.get(k) != now.get(k))
            sys.exit(f"Stop: {SHEET} has Pass B labels, but {len(changed)} of its flags no longer match "
                     f"detector_by_test.csv and sample.csv, e.g. {changed[:3]}. Nothing was written.")
        print(f"{SHEET} has Pass B labels: kept as it is; only the page is rebuilt")
    else:
        pass_a = {int(r["item"]): r for r in csv.DictReader((LABELS / "passA_sheet.csv").open(encoding="utf-8"))}
        rows = []
        for n, (item, det, smell) in enumerate(sorted(flags), 1):
            col = TO_CHECKLIST.get((det, smell))
            rows.append({"row": n, "item": item, "detector": det, "smell": smell, **flags[(item, det, smell)],
                         "from_pass_a": int(bool(col)), "present": pass_a[item][col] if col else "",
                         "real_problem": "", "reason": "", "why_disagree": ""})
        with SHEET.open("w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, FIELDS)
            w.writeheader()
            w.writerows(rows)

    blocks, style = {}, ""
    for f in sorted((PILOT / "passA").glob("batch_*.html")):
        page = f.read_text(encoding="utf-8")
        style = style or re.search(r"<style>.*?</style>", page, re.S).group(0)
        for m in re.finditer(r"<h2 id=item(\d+)>.*?(?=<h2 id=item|</body>)", page, re.S):
            blocks[int(m.group(1))] = re.sub(r"^<h2 id=item\d+>[^<]*</h2>", "", m.group(0))
    by_item = defaultdict(list)
    for r in rows:
        by_item[r["item"]].append(r)
    parts = []
    for item, rs in sorted(by_item.items()):
        trs = "".join(
            f"<tr><td>{r['row']}</td><td>{r['detector']}</td><td>{r['smell']}</td><td>{r['original']}</td>"
            f"<td>{r['patched']}</td><td>{html.escape(r['present']) or '<b>?</b>'}</td></tr>" for r in rs)
        parts.append(f"<h2 id=item{item}>Item {item}</h2>\n<table class=flags><tr><th>row</th><th>detector</th>"
                     f"<th>smell</th><th>original</th><th>patched</th><th>present</th></tr>{trs}</table>\n{blocks[item]}")
    style = style.replace("</style>", "table.flags { border-collapse: collapse; margin: .5em 0 1em; font-size: 14px; }\n"
                          "table.flags td, table.flags th { border: 1px solid #ccc; padding: 2px 8px; text-align: left; }\n</style>")
    PAGE.write_text(f"<!DOCTYPE html>\n<html><head><meta charset=\"utf-8\"><title>Pass B</title>\n{style}</head><body>\n"
                    f"<h1>Pass B: {len(rows)} flags on {len(by_item)} items</h1>\n<p class=note>present: from the Pass A "
                    f"label; <b>?</b> = to judge. original / patched = how often each version flagged it.</p>\n"
                    + "\n".join(parts) + "\n</body></html>\n", encoding="utf-8")
    pre = sum(r["from_pass_a"] for r in rows)
    real = sum(r["present"] == "y" for r in rows)
    todo = sum(not r["present"].strip() for r in rows)
    print(f"{len(rows)} flags on {len(by_item)} items: {pre} pre-filled from Pass A, {real} present = y, "
          f"{todo} still without a present label\n-> {SHEET}\n-> {PAGE}")


if __name__ == "__main__":
    main()
