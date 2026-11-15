#!/usr/bin/env python3
"""
Step 6, second rater: pages and sheet for 34 random items -> output/pilot/second_rater/, labels/second_rater_labels.csv.
Usage: python scripts/second_rater_pack.py
"""
import csv, random, re
from collections import defaultdict

from config import LABELS, PILOT

OUT = PILOT / "second_rater"
SEED, N = 20261110, 34

SMELLS = [
    ("assertion_roulette", "2 or more assertions and none has a message (the optional message argument, e.g. `assert.equal(a, b, 'msg')`). Assertions inside an `assert.throws` validator count."),
    ("eager_test", "2 or more assertions, at least one not on a plain read (property or getter), and they check different functionality. Several properties of one result = n; same function with other valid inputs = n; normal case + error case of the same function = y."),
    ("magic_number", "a number literal is itself an argument of an assertion: `assert.equal(x, 37)`. Inside an array/object/expression, or an argument of the tested function = n."),
    ("conditional_test_logic", "the test contains `if`, `switch`, `?:`, a loop, or `.forEach` (also a project method that loops, e.g. `db.forEach`). In a hook = n."),
    ("exception_handling", "the test contains `throw` or `catch`, incl. a promise's `.catch()`. `assert.throws` / `assert.rejects` = n. In a hook = n."),
    ("sensitive_equality", "an assertion checks the exact string from a `toString()` call. Other conversions (`JSON.stringify`, `toISOString`) = n."),
    ("real_files_or_network", "the test or its setup really touches the file system, a database file or the network. Mocked or stubbed = n; an in-memory database = n."),
    ("indirect_testing", "an assertion's argument calls a project function other than the one the test is about (named in its it/describe, else the first one it calls). JS built-ins don't count."),
    ("sleepy_test", "the test waits for time to pass: `setTimeout` or a sleep in the test block (also inside callbacks it defines), or waiting for a timeout it passes to the code. In a hook or describe, `this.timeout()`, fake timers = n."),
    ("duplicate_assert", "2 or more assertions with the same method and the same arguments."),
    ("general_fixture", "a `before`/`beforeEach` hook creates something this test doesn't use. No hook = n."),
    ("no_assertion", "nothing checks a result (no `assert.*`, `t.*`, `expect(...)`, `.should`). An empty test or a stub with only a name = y. `assert.throws` is an assertion. Commented-out code doesn't count."),
]

CATEGORIES = [
    ("assertion_in_callback", "an assertion sits in a callback, promise chain or helper, so it runs only if that code is reached"),
    ("too_many_comments", "comments make the test harder to read"),
    ("test_does_too_much", "many steps or calls around few assertions; closer to integration testing"),
    ("undescriptive_names", "describe/it names or assertion messages don't say what is checked"),
    ("setup_cleanup_in_test", "setup or cleanup inside the test instead of a hook"),
    ("many_cases_in_one_test", "several inputs or cases in one test (a parametrized-test candidate)"),
    ("function_defined_in_test", "a function is defined inside a test or describe block"),
    ("hard_to_read", "hard to read for another reason"),
    ("empty_test", "no executable statement"),
    ("weak_assertion", "the assertion passes too easily"),
    ("does_not_test_project", "runs code, but none of the project's (placeholder or stand-in)"),
    ("console_logging", "prints with `console.log`"),
    ("commented_out_code", "executable code left commented out"),
    ("calls_nonexistent", "uses a library the project doesn't install, or a function the project doesn't have"),
    ("mock_misses_code", "a stub or mock is set up but never reaches the code under test"),
    ("assertion_checks_wrong_thing", "passes or fails for a reason unrelated to the behaviour named (e.g. any crash satisfies `assert.throws(fn, Error)`)"),
    ("own_copy_of_project_code", "defines its own copy of project code instead of using it"),
    ("touches_private_internals", "reads or writes private fields (`_data`, `_queue`, ...)"),
    ("wrong_arguments", "calls a project function with arguments its signature doesn't take"),
    ("expected_value_from_output", "expected values guessed or copied from what the code returned"),
    ("assertion_may_not_run", "an assertion is skipped by a condition, or errors are swallowed"),
    ("depends_on_other_test", "needs an earlier test in the file to have run"),
    ("random_input", "uses random input"),
]


def pick():
    by_source = defaultdict(list)
    for r in csv.DictReader((PILOT / "sample.csv").open(encoding="utf-8")):
        if r["drawn_for"] == "random":
            by_source[r["source"]].append(int(r["item"]))
    sources = sorted(by_source)
    base, extra = divmod(N, len(sources))
    rng = random.Random(SEED)
    items = []
    for k, s in enumerate(sources):
        items += rng.sample(sorted(by_source[s]), base + (1 if k < extra else 0))
    return sorted(items)


def item_blocks():
    blocks, style = {}, ""
    for f in sorted((PILOT / "passA").glob("batch_*.html")):
        page = f.read_text(encoding="utf-8")
        style = style or re.search(r"<style>.*?</style>", page, re.S).group(0)
        for m in re.finditer(r"<h2 id=item(\d+)>.*?(?=<h2 id=item|</body>)", page, re.S):
            blocks[int(m.group(1))] = m.group(0)
    return blocks, style


def instructions(n):
    lines = [f"# Labelling {n} tests", "",
             "1. Open `tests.html`. Each item shows one test, its setup, and the project functions it calls.",
             "2. Fill one row of `second_rater_labels.csv` per item:",
             "   - the 12 smell columns: `y` or `n` by the rules below, never blank;",
             "   - `categories`: the codes below that apply, separated by `;` (blank = none);",
             "   - `other`: any other problem, in a few words.",
             "3. Judge only the code shown. Send `second_rater_labels.csv` back.", "",
             "## Smells (y/n)"]
    lines += [f"- `{c}`: {r}" for c, r in SMELLS]
    lines += ["", "## Categories"]
    lines += [f"- `{c}`: {r}" for c, r in CATEGORIES]
    return "\n".join(lines) + "\n"


def main():
    sheet = LABELS / "second_rater_labels.csv"
    keep = sheet.exists() and any(v.strip() for r in csv.DictReader(sheet.open(encoding="utf-8"))
                                  for k, v in r.items() if k != "item")
    items = pick()
    blocks, style = item_blocks()
    OUT.mkdir(parents=True, exist_ok=True)
    body = "\n".join(blocks[i] for i in items)
    (OUT / "tests.html").write_text(
        f"<!DOCTYPE html>\n<html><head><meta charset=\"utf-8\"><title>{len(items)} tests</title>\n{style}</head><body>\n"
        f"<h1>{len(items)} tests</h1>\n{body}\n</body></html>\n", encoding="utf-8")
    if keep:
        print(f"{sheet} has labels: kept as it is")
    else:
        LABELS.mkdir(exist_ok=True)
        with sheet.open("w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            w.writerow(["item"] + [c for c, _ in SMELLS] + ["categories", "other"])
            w.writerows([[i] + [""] * (len(SMELLS) + 2) for i in items])
    (OUT / "instructions.md").write_text(instructions(len(items)), encoding="utf-8")
    print(f"{len(items)} items: {' '.join(map(str, items))}\n-> {OUT} (instructions.md, tests.html), {sheet}")


if __name__ == "__main__":
    main()
