#!/usr/bin/env python3
"""
Step 5: draw the sample (the study's seed) -> output/<study>/sample.csv, output/<study>/passA/, the Pass A sheet in labels/.
Usage: python scripts/draw_sample.py
"""
import csv, html, json, random, subprocess, sys, tempfile
from collections import Counter, defaultdict
from pathlib import Path

from config import BASE, LABELS, OUTPUT, RESULTS, RAW_TESTPILOT, S, STUDY, study_manifest
from import_external import TP_PROJECTS
from match_targets import tp_name

SOURCES = ["human", "testpilot", "jstestcraft", "single_plain", "single_step"]
SHARED_SOURCES = ["human", "testpilot", "jstestcraft"]
MAX_FUNCTIONS = 5
PASS_A = RESULTS / "passA"
SHEET = LABELS / "passA_sheet.csv"
# Pass A columns, all left empty for the rater.
LABEL_COLUMNS = (["categories"] if STUDY == "full" else []) + [
    "problems",
    "assertion_roulette", "eager_test", "magic_number", "conditional_test_logic",
    "exception_handling", "sensitive_equality", "real_files_or_network", "indirect_testing",
    "sleepy_test", "duplicate_assert", "general_fixture", "no_assertion",
    "minutes", "notes"]


def earlier_items():
    if not S.exclude_items_of:
        return set()
    key = OUTPUT / S.exclude_items_of / "sample.csv"
    return {r["test_id"] for r in csv.DictReader(key.open(encoding="utf-8")) if r["source"] in SHARED_SOURCES}


def drawable():
    seen = earlier_items()
    tests = [t for t in csv.DictReader((RESULTS / "tests_index.csv").open(encoding="utf-8"))
             if (t["source"] == "human" or t["target"]) and t["test_id"] not in seen]
    return {t["test_id"]: t for t in tests}


def draw(tests, rng):
    chosen = {}  # test_id -> drawn_for
    cells = defaultdict(list)
    for tid, t in tests.items():
        cells[(t["source"], t["project"] if S.random_per_cell else "")].append(tid)
    for source in SOURCES:
        for project in sorted({p for s, p in cells if s == source}):
            pool = sorted(cells[(source, project)])
            for tid in rng.sample(pool, min(S.random_per_cell or S.random_per_source, len(pool))):
                chosen[tid] = "random"

    flagged = defaultdict(set)
    for r in csv.DictReader((RESULTS / "detector_by_test.csv").open(encoding="utf-8")):
        if r["test_id"] in tests:
            flagged[(r["detector"], r["smell"]) + (() if S.flagged_per_smell else (r["version"],))].add(r["test_id"])
    for key in sorted(flagged):
        pool = sorted(flagged[key] - chosen.keys())
        want = S.flagged_per_smell or max(0, S.flagged_up_to - len(flagged[key] & chosen.keys()))
        for tid in rng.sample(pool, min(want, len(pool))):
            chosen[tid] = "flagged: " + " ".join(key)

    items = sorted(chosen)
    rng.shuffle(items)
    return [(tid, chosen[tid]) for tid in items]


def contexts(items, tests):
    paths = {m["file_id"]: m["path"] for m in json.loads(study_manifest()[0].read_text(encoding="utf-8"))}
    req = [{"key": tid, "path": paths[tests[tid]["file_id"]], "start_line": int(tests[tid]["start_line"]),
            "end_line": int(tests[tid]["end_line"])} for tid, _ in items]
    with tempfile.TemporaryDirectory() as tmp:
        src, dst = Path(tmp) / "items.json", Path(tmp) / "context.json"
        src.write_text(json.dumps(req), encoding="utf-8")
        subprocess.run(["node", str(BASE / "scripts" / "test_context.mjs"), str(src), str(dst)], check=True)
        out = {c["key"]: c for c in json.loads(dst.read_text(encoding="utf-8"))}
    errors = [f"{k}: {c['error']}" for k, c in out.items() if c.get("error")]
    if errors:
        sys.exit("test_context.mjs could not cut out these tests:\n  " + "\n  ".join(errors))
    return out


def api_functions():
    """project -> function name -> [(shown name, code)], from TestPilot's api.json."""
    funcs = {}
    for short, project in TP_PROJECTS.items():
        api = RAW_TESTPILOT / f"out-{short}" / "api.json"
        if not api.exists():
            continue
        by_name = defaultdict(list)
        for a in json.loads(api.read_text(encoding="utf-8")):
            code = a.get("descriptor", {}).get("implementation")
            if a.get("descriptor", {}).get("type") != "function" or not code:
                continue
            path = a["accessPath"].split(".", 1)
            by_name[tp_name(a)].append((path[1] if len(path) > 1 else tp_name(a), code))
        funcs[project] = by_name
    return funcs


def functions_for(calls, by_name):
    shown, seen = [], set()
    for name in calls:
        for label, code in by_name.get(name, []):
            if code not in seen:
                seen.add(code)
                shown.append((label, code))
    return shown[:MAX_FUNCTIONS], max(0, len(shown) - MAX_FUNCTIONS)


def code_block(code):
    rows = "".join(f"<tr><td class=n>{i}</td><td><pre>{html.escape(line) or ' '}</pre></td></tr>"
                   for i, line in enumerate(code.split("\n"), 1))
    return f"<table class=code>{rows}</table>"


PAGE = """<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Pass A, page {page}</title>
<style>
body {{ font: 15px/1.45 system-ui, sans-serif; max-width: 1000px; margin: 2em auto; padding: 0 1em; color: #222; }}
h2 {{ border-top: 3px solid #444; padding-top: .8em; margin-top: 2.5em; }}
h3 {{ font-size: 14px; color: #555; margin: 1.2em 0 .3em; }}
table.code {{ border-collapse: collapse; width: 100%; background: #f7f7f5; border: 1px solid #ddd; }}
table.code td {{ padding: 0 .6em; vertical-align: top; }}
td.n {{ color: #999; text-align: right; user-select: none; width: 2.5em; font: 12px/1.6 ui-monospace, monospace; }}
pre {{ margin: 0; font: 13px/1.6 ui-monospace, Consolas, monospace; white-space: pre-wrap; }}
.note {{ color: #777; font-size: 13px; }}
</style></head><body>
<h1>Pass A, page {page} (items {first}–{last}, batch {batch})</h1>
<p class=note>For each item, write your labels in passA_sheet.csv under the item number. Source, project and
detector results are hidden on purpose. Line numbers are renumbered from 1.</p>
{items}
</body></html>
"""


def item_html(no, ctx, funcs, more):
    parts = [f"<h2 id=item{no}>Item {no}</h2>", "<h3>Test and its setup</h3>", code_block(ctx["code"])]
    if funcs:
        parts.append("<h3>Project functions it calls</h3>")
        for label, code in funcs:
            parts += [f"<p class=note>{html.escape(label)}</p>", code_block(code)]
        if more:
            parts.append(f"<p class=note>({more} more not shown)</p>")
    else:
        parts.append("<p class=note>It calls none of the project's own functions by name.</p>")
    return "\n".join(parts)


def sheet_has_labels():
    if not SHEET.exists():
        return False
    return any(r.get(c, "").strip() for r in csv.DictReader(SHEET.open(encoding="utf-8")) for c in LABEL_COLUMNS)


def main():
    keep = sheet_has_labels()
    failed = [r for r in csv.DictReader((RESULTS / "detector_files.csv").open(encoding="utf-8"))
              if r["status"] == "failed"]
    if any("conn_error" in r["note"] for r in failed):
        sys.exit(f"Stop: {sum('conn_error' in r['note'] for r in failed)} files got no detector result because the "
                 "AromaDr container didn't answer (detector_files.csv). Rerun the aromadr steps before drawing.")
    if failed:
        print(f"Note: a detector could not analyse {len(failed)} files (detector_files.csv); they have no flags")
    tests = drawable()
    items = draw(tests, random.Random(S.seed))
    key = RESULTS / "sample.csv"
    if keep:
        old = [r["test_id"] for r in csv.DictReader(key.open(encoding="utf-8"))] if key.exists() else []
        if old != [tid for tid, _ in items]:
            sys.exit(f"Stop: {SHEET} has labels, but this draw gives other tests than {key} "
                     "(the test list or the detector flags changed). Nothing was written.")
    ctx = contexts(items, tests)
    funcs = api_functions()

    PASS_A.mkdir(parents=True, exist_ok=True)
    for old in PASS_A.glob("*.html"):
        old.unlink()
    key_rows, sheet_rows, pages = [], [], defaultdict(list)
    for no, (tid, why) in enumerate(items, 1):
        t, batch = tests[tid], (no - 1) // S.batch + 1
        shown, more = functions_for(ctx[tid]["calls"], funcs.get(t["project"], {}))
        pages[(no - 1) // S.page + 1].append(item_html(no, ctx[tid], shown, more))
        key_rows.append([no, batch, tid, t["file_id"], t["source"], t["project"], t["target"], t["pending"], why,
                         ";".join(label for label, _ in shown), len(ctx[tid]["code"].split("\n"))])
        sheet_rows.append([no, batch] + [""] * len(LABEL_COLUMNS))

    for page, parts in pages.items():
        first = (page - 1) * S.page + 1
        (PASS_A / f"page_{page:02}.html").write_text(
            PAGE.format(page=page, batch=(first - 1) // S.batch + 1, first=first, last=first + len(parts) - 1,
                        items="\n".join(parts)),
            encoding="utf-8")
    with key.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["item", "batch", "test_id", "file_id", "source", "project", "target", "pending", "drawn_for",
                    "functions_shown", "lines_shown"])
        w.writerows(key_rows)
    if keep:
        print(f"{SHEET} has labels: kept as it is")
    else:
        LABELS.mkdir(parents=True, exist_ok=True)
        with SHEET.open("w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            w.writerow(["item", "batch"] + LABEL_COLUMNS)
            w.writerows(sheet_rows)

    count = Counter((tests[tid]["source"], "random" if why == "random" else "flagged") for tid, why in items)
    print(f"{'source':13}{'random':>8}{'flagged':>9}")
    for s in SOURCES:
        print(f"{s:13}{count[(s, 'random')]:8}{count[(s, 'flagged')]:9}")
    n_pairs = len({why for _, why in items if why != "random"})
    no_func = sum(1 for r in key_rows if not r[9])
    print(f"{len(items)} items ({sum(v for (s, k), v in count.items() if k == 'random')} random, "
          f"flagged extras for {n_pairs} detector x smell pairs) in {len(pages)} pages of up to {S.page}, "
          f"batches of {S.batch}")
    if S.exclude_items_of:
        print(f"{len(earlier_items())} tests of the {S.exclude_items_of} sample are never drawn")
    print(f"{no_func} items call none of the project's functions by name")
    print(f"-> {RESULTS / 'sample.csv'} (the key)\n-> {PASS_A}\\page_*.html\n-> {SHEET}")


if __name__ == "__main__":
    main()
