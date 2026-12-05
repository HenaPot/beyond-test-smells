#!/usr/bin/env python3
"""
Step 6, consensus (full study): every label the two raters gave differently -> the consensus sheet in labels/.
Usage: python scripts/consensus_sheet.py
"""
import csv, sys
from collections import Counter

from category_map import codebook_categories, item_categories, read_map, split_codes
from config import LABELS
from second_rater_pack import SMELLS

SHEET = LABELS / "consensus.csv"
FIELDS = ["item", "label", "first_rater", "second_rater", "consensus"]


def disagreements():
    pass_a = {int(r["item"]): r for r in csv.DictReader((LABELS / "passA_sheet.csv").open(encoding="utf-8"))}
    second = {int(r["item"]): r for r in csv.DictReader((LABELS / "second_rater_labels.csv").open(encoding="utf-8"))}
    wording_map = {m["wording"]: m["category"] for m in read_map()}
    known = {c for c, _, _, _ in codebook_categories()}
    bad = sorted({c for r in second.values() for c in split_codes(r["categories"]) if c not in known})
    if bad:
        sys.exit("The second rater's sheet has category codes the codebook doesn't have: " + ", ".join(bad))
    rows = []
    for i in sorted(second):
        for s, _ in SMELLS:
            a, b = pass_a[i][s].strip(), second[i][s].strip()
            if a != b:
                rows.append({"item": i, "label": s, "first_rater": a, "second_rater": b, "consensus": ""})
        mine = item_categories(pass_a[i], wording_map, Counter())
        his = set(split_codes(second[i]["categories"]))
        for c in sorted(mine ^ his):
            rows.append({"item": i, "label": c, "first_rater": "y" if c in mine else "n",
                         "second_rater": "y" if c in his else "n", "consensus": ""})
    return rows


def main():
    rows = disagreements()
    key = lambda r: (int(r["item"]), r["label"], r["first_rater"], r["second_rater"])
    if SHEET.exists():
        old = list(csv.DictReader(SHEET.open(encoding="utf-8")))
        if any(r["consensus"].strip() for r in old):
            if sorted(map(key, old)) != sorted(map(key, rows)):
                sys.exit(f"Stop: {SHEET} has consensus labels, but the two raters' sheets no longer give the same "
                         "disagreements. Nothing was written.")
            print(f"{SHEET} has consensus labels: kept as it is")
            return
    with SHEET.open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, FIELDS)
        w.writeheader()
        w.writerows(rows)
    per = Counter(r["label"] for r in rows)
    print(f"{len(rows)} disagreements on {len({r['item'] for r in rows})} items -> {SHEET}")
    for label, n in per.most_common():
        print(f"  {n:3}  {label}")


if __name__ == "__main__":
    main()
