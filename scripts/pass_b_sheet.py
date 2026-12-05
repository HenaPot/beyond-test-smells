#!/usr/bin/env python3
"""
Step 6, Pass B: one row per detector flag on a sampled test -> the Pass B sheet in labels/, output/<study>/passB.html.
Usage: python scripts/pass_b_sheet.py
"""
import csv, html, random, re, sys
from collections import defaultdict

from config import LABELS, RESULTS, S, TO_CHECKLIST

SHEET, PAGE = LABELS / "passB_sheet.csv", RESULTS / "passB.html"
SAMPLED = bool(S.real_problem_sample)
FIELDS = ["row", "item", "detector", "smell", "original", "patched", "from_pass_a"] + (["real_sample"] if SAMPLED else []) + [
          "present", "real_problem", "reason", "why_disagree"]
TO_FILL = ["real_problem", "reason", "why_disagree"]


def labelled():
    if not SHEET.exists():
        return None
    rows = list(csv.DictReader(SHEET.open(encoding="utf-8")))
    if any(r[k].strip() for r in rows for k in TO_FILL) or any(r["present"].strip() and r["from_pass_a"] == "0" for r in rows):
        return [{**r, "item": int(r["item"]), "from_pass_a": int(r["from_pass_a"])} for r in rows]
    return None


def final_pass_a():
    pass_a = {int(r["item"]): r for r in csv.DictReader((LABELS / "passA_sheet.csv").open(encoding="utf-8"))}
    consensus = LABELS / "consensus.csv"
    if S.consensus and consensus.exists():
        for r in csv.DictReader(consensus.open(encoding="utf-8")):
            if r["label"] in pass_a[int(r["item"])] and r["consensus"] in ("y", "n"):
                pass_a[int(r["item"])] = {**pass_a[int(r["item"])], r["label"]: r["consensus"]}
    return pass_a


def real_marks(rows):
    if any(r["present"] not in ("y", "n") for r in rows):
        return None
    rng, by_smell = random.Random(S.real_problem_seed), defaultdict(list)
    for r in sorted(rows, key=lambda r: int(r["row"])):
        by_smell[(r["detector"], r["smell"])].append(r)
    chosen = set()
    for key in sorted(by_smell):
        order = list(by_smell[key])
        rng.shuffle(order)
        chosen |= {int(r["row"]) for r in [r for r in order if r["present"] == "y"][:S.real_problem_sample]}
    return {int(r["row"]): int(int(r["row"]) in chosen) for r in rows}


def write_sheet(rows):
    with SHEET.open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, FIELDS)
        w.writeheader()
        w.writerows(rows)


def mark_real_sample(rows):
    marks = real_marks(rows)
    if marks is None:
        return
    stored = {int(r["row"]): str(r["real_sample"]).strip() for r in rows}
    changed = [n for n, m in marks.items() if stored[n] != str(m)]
    if not changed:
        return
    redraw = all(stored.values())
    before = [{k: str(v) for k, v in r.items() if k != "real_sample"} for r in rows]
    for r in rows:
        r["real_sample"] = marks[int(r["row"])]
    write_sheet(rows)
    after = [{k: v for k, v in r.items() if k != "real_sample"} for r in csv.DictReader(SHEET.open(encoding="utf-8"))]
    if after != before:
        sys.exit(f"Stop: writing real_sample changed other cells of {SHEET}; restore it from your copy.")
    if redraw:
        entered = [n for n in changed if marks[n] == 1]
        print(f"present labels changed since the real-problem sample was drawn: {len(entered)} flags enter it "
              f"(answer real_problem for them: rows {', '.join(map(str, entered)) or '-'}), "
              f"{len(changed) - len(entered)} leave it (their labels stay but aren't counted)")
        return
    print(f"present is filled for every flag: {sum(marks.values())} flags marked real_sample = 1 "
          f"(at most {S.real_problem_sample} confirmed per detector smell). Now answer real_problem for them.")


def main():
    rows = labelled()
    item_of = {r["test_id"]: int(r["item"]) for r in csv.DictReader((RESULTS / "sample.csv").open(encoding="utf-8"))}
    flags = defaultdict(lambda: {"original": 0, "patched": 0})
    for r in csv.DictReader((RESULTS / "detector_by_test.csv").open(encoding="utf-8")):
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
        pass_a = final_pass_a()
        rows = []
        for n, (item, det, smell) in enumerate(sorted(flags), 1):
            col = TO_CHECKLIST.get((det, smell))
            rows.append({"row": n, "item": item, "detector": det, "smell": smell, **flags[(item, det, smell)],
                         "from_pass_a": int(bool(col)), "present": pass_a[item][col] if col else "",
                         "real_problem": "", "reason": "", "why_disagree": ""})
            if SAMPLED:
                rows[-1]["real_sample"] = ""
        write_sheet(rows)
    if SAMPLED:
        mark_real_sample(rows)

    blocks, style = {}, ""
    for f in sorted((RESULTS / "passA").glob("*.html")):
        page = f.read_text(encoding="utf-8")
        style = style or re.search(r"<style>.*?</style>", page, re.S).group(0)
        for m in re.finditer(r"<h2 id=item(\d+)>.*?(?=<h2 id=item|</body>)", page, re.S):
            blocks[int(m.group(1))] = re.sub(r"^<h2 id=item\d+>[^<]*</h2>", "", m.group(0))
    by_item = defaultdict(list)
    for r in rows:
        by_item[r["item"]].append(r)
    parts = []
    judge = lambda r: f"<td>{'yes' if str(r['real_sample']) == '1' else ''}</td>" if SAMPLED else ""
    for item, rs in sorted(by_item.items()):
        trs = "".join(
            f"<tr><td>{r['row']}</td><td>{r['detector']}</td><td>{r['smell']}</td><td>{r['original']}</td>"
            f"<td>{r['patched']}</td><td>{html.escape(r['present']) or '<b>?</b>'}</td>{judge(r)}</tr>" for r in rs)
        parts.append(f"<h2 id=item{item}>Item {item}</h2>\n<table class=flags><tr><th>row</th><th>detector</th>"
                     f"<th>smell</th><th>original</th><th>patched</th><th>present</th>"
                     f"{'<th>real problem?</th>' if SAMPLED else ''}</tr>{trs}</table>\n{blocks[item]}")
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
    if SAMPLED:
        print(f"{sum(str(r['real_sample']) == '1' for r in rows)} flags marked for the real-problem question "
              f"(at most {S.real_problem_sample} per detector smell)")


if __name__ == "__main__":
    main()
