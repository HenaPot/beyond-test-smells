#!/usr/bin/env python3
"""
Step 6, categories: new Pass A wordings -> the category map in labels/ (appended, never rewritten); saturation per batch.
Usage: python scripts/category_map.py
"""
import csv, sys
from collections import Counter, defaultdict

from config import CODEBOOK, LABELS, S, labelled_row

MAP = LABELS / "category_map.csv"
FIELDS = ["wording", "uses", "items", "category"]


def codebook_categories():
    lines = CODEBOOK.read_text(encoding="utf-8").splitlines()
    start = lines.index("## Problem categories")
    out = []
    for line in lines[start + 1:]:
        if line.startswith("## "):
            break
        if line.startswith("| `"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            out.append((cells[0].strip("`"), cells[1], cells[2], cells[3]))
    return out


def split_codes(cell):
    return [c.strip() for c in (cell or "").split(";") if c.strip()]


def wordings(row):
    return [w.strip() for w in row["problems"].split(";") if w.strip()]


def map_parts(category):
    for c in category.split("+"):
        c = c.strip()
        unsure = c.endswith("(?)")
        c = c[:-3].strip() if unsure else c
        if c:
            yield c, unsure


def categories_of(problems, wording_map, unsure):
    cats = set()
    for w in (x.strip() for x in problems.split(";")):
        if not w:
            continue
        for c, maybe in map_parts(wording_map[w]):
            if maybe:
                unsure[c] += 1
            cats.add(c)
    return cats


def item_categories(row, wording_map, unsure):
    return set(split_codes(row.get("categories"))) | categories_of(row["problems"], wording_map, unsure)


def read_map():
    return list(csv.DictReader(MAP.open(encoding="utf-8"))) if MAP.exists() else []


def labelled(rows):
    return [r for r in rows if labelled_row(r)]


def unknown_codes(rows, map_rows):
    known = {c for c, _, _, _ in codebook_categories()}
    bad = defaultdict(list)
    for r in rows:
        for c in split_codes(r.get("categories")):
            if c not in known:
                bad[c].append(f"item {r['item']}")
    for m in map_rows:
        for c, _ in map_parts(m["category"]):
            if c not in known:
                bad[c].append(f"map: {m['wording']!r}")
    return bad


def saturation(rows, cats):
    by_batch = defaultdict(list)
    for r in rows:
        by_batch[int(r["batch"])].append(r)
    seen, out, quiet, final = set(), [], 0, None
    for batch in sorted(by_batch):
        done = [r for r in by_batch[batch] if labelled_row(r)]
        new = sorted(set().union(*(cats[int(r["item"])] for r in done)) - seen) if done else []
        seen |= set(new)
        complete = len(done) == len(by_batch[batch])
        out.append((batch, len(done), len(by_batch[batch]), new))
        if complete and final is None:
            quiet = quiet + 1 if not new else 0
            if quiet == 2:
                final = batch
    return out, final


def main():
    rows = list(csv.DictReader((LABELS / "passA_sheet.csv").open(encoding="utf-8")))
    done = labelled(rows)
    map_rows = read_map()
    known = {m["wording"] for m in map_rows}
    uses, items = Counter(), defaultdict(list)
    for r in done:
        for w in wordings(r):
            uses[w] += 1
            items[w].append(r["item"])
    new = [w for w in dict.fromkeys(w for r in done for w in wordings(r)) if w not in known]
    if new or not MAP.exists():
        LABELS.mkdir(parents=True, exist_ok=True)
        fresh = not MAP.exists()
        with MAP.open("a", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            if fresh:
                w.writerow(FIELDS)
            w.writerows([[x, uses[x], " ".join(items[x]), ""] for x in new])
        map_rows = read_map()
    bad = unknown_codes(done, map_rows)
    if bad:
        sys.exit("Unknown category codes (not in the table in labels/codebook.md; add the category there first, "
                 "or fix the typo):\n  " + "\n  ".join(f"{c}: {', '.join(where[:5])}" for c, where in sorted(bad.items())))
    todo = [m["wording"] for m in map_rows if not m["category"].strip()]
    print(f"{len(done)} of {len(rows)} items labelled; {len(new)} new wordings added to {MAP}; "
          f"{len(todo)} wordings without a category")
    for x in todo[:20]:
        print(f"  to map: {x}")
    wording_map = {m["wording"]: m["category"] for m in map_rows}
    mapped = {k: v for k, v in wording_map.items() if v.strip()}
    cats = {}
    for r in done:
        r = {**r, "problems": ";".join(x for x in wordings(r) if x in mapped)}
        cats[int(r["item"])] = item_categories(r, mapped, Counter())
    table, final = saturation(rows, cats)
    print(f"\nSaturation (batches of {S.batch}; wordings still without a category are left out):")
    for batch, n_done, n, new_cats in table:
        print(f"  batch {batch:2}: {n_done:3} of {n} labelled, new categories: {', '.join(new_cats) or 'none'}")
    print("  codebook final after batch " + str(final) if final else
          "  not yet two complete batches in a row without a new category")


if __name__ == "__main__":
    main()
