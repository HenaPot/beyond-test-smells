#!/usr/bin/env python3
"""
Step 6, second rater: pages and sheet for a random subset (pilot 34, full 100) -> output/<study>/second_rater/, the sheet in labels/.
Usage: python scripts/second_rater_pack.py
"""
import csv, random, re, sys
from collections import defaultdict

from category_map import codebook_categories
from config import CODEBOOK, LABELS, RESULTS, S, STUDY

OUT = RESULTS / "second_rater"
SEED, N = S.second_rater_seed, S.second_rater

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

FULL_SMELLS = [
    ("assertion_roulette", "two or more assertions and none has a message, the optional argument in `assert.equal(a, b, 'msg')`. If even one has a message: n. Assertions inside an `assert.throws` validator count."),
    ("eager_test", "two or more assertions, at least one not on a plain read, and they check different functionality. A plain read is a property access or a function that only returns a stored value. Several properties of one result, or one function with other valid inputs, are one functionality: n. A normal case and an error case of the same function are two: y. An assertion in a loop counts once."),
    ("magic_number", "a number literal is itself an argument of an assertion: `assert.equal(x, 37)` is y. A number inside an array, object or expression, or passed to the tested function as in `assert.equal(f(37), y)`: n. A status code in supertest's `.expect(200)`: y."),
    ("conditional_test_logic", "the test contains `if`, `switch`, `?:`, a loop or `.forEach`, also inside callbacks it defines. A project method that loops, such as `db.forEach`, counts. In a hook: n."),
    ("exception_handling", "the test contains `throw` or `catch`, a promise's `.catch()` included, also a try/catch that only calls `done(err)`. `assert.throws` and `assert.rejects`: n. In a hook: n."),
    ("sensitive_equality", "an assertion checks the exact string a `toString()` call returns, on either side. A test of `toString` itself is still y. Other conversions such as `JSON.stringify` or `toISOString`: n."),
    ("real_files_or_network", "the test or its setup really touches the file system, a database or the network: `fs.*`, HTTP requests, sockets. supertest's `request(app)` starts a real server: y. Mocked or stubbed access, an in-memory database, or a path only handed to a stub: n."),
    ("indirect_testing", "an assertion's argument calls a project function other than the one the test is about: the one its `it` or `describe` names, otherwise the first one it calls. JS built-ins and Node modules don't count."),
    ("sleepy_test", "the test waits for time to pass: `setTimeout` or a sleep in the test or in a callback or stub it defines, or a timeout it passes to the code. Waiting in a hook or the describe body, `this.timeout()` and fake timers: n."),
    ("duplicate_assert", "two or more assertions with the same method and the same arguments. A different message is a different argument: n."),
    ("general_fixture", "a `before` or `beforeEach` hook creates something this test doesn't use. `after` hooks and functions defined outside a hook don't count. No hook: n."),
    ("no_assertion", "nothing checks a result, neither in the test nor in a helper it calls. An empty test or a pending `it('name')`: y. `assert.throws` is an assertion. Commented-out assertions don't count."),
]

FULL_CATEGORIES = [
    ("assertion_in_callback", "an assertion sits inside a callback, promise chain or helper, so it runs only if that code is reached."),
    ("too_many_comments", "comments make the test harder to read."),
    ("test_does_too_much", "many steps or calls around few assertions, closer to an integration test."),
    ("undescriptive_names", "a describe or it name, or an assertion message, is wrong, garbled or vague: it doesn't say what is expected, or says something the test doesn't check. A describe that only names the unit or module is fine when the it name says what is expected."),
    ("setup_cleanup_in_test", "setup or cleanup outside a hook: in the test, such as installing a stub, or in the describe body, such as creating objects with `new`, `jest.fn()` or an AST. Plain constants in the describe body, such as strings, paths or a table of inputs, don't count; neither does closing and reopening what the test checks, such as a database reopened to test persistence."),
    ("many_cases_in_one_test", "several inputs or cases in one test, in a loop or repeated blocks; a candidate for a parametrized test."),
    ("function_defined_in_test", "a function is defined inside a test or describe block."),
    ("hard_to_read", "hard to read for another reason, such as tangled stubs or a calculation inside an assertion."),
    ("empty_test", "the test has no executable statement."),
    ("weak_assertion", "an assertion that passes too easily."),
    ("does_not_test_project", "the test runs code, but none of the project's: a placeholder or a stand-in."),
    ("console_logging", "prints with `console.log`."),
    ("commented_out_code", "executable code left commented out."),
    ("calls_nonexistent", "uses a library the project doesn't install, or a function the project doesn't have."),
    ("mock_misses_code", "a stub or mock is set up but never reaches the code under test."),
    ("assertion_checks_wrong_thing", "passes or fails for a reason unrelated to the behaviour named, as when any crash satisfies `assert.throws(fn, Error)`."),
    ("own_copy_of_project_code", "defines its own copy of project code instead of using it."),
    ("touches_private_internals", "reads or writes private fields such as `_data` or `_queue`."),
    ("wrong_arguments", "calls a project function with arguments its signature doesn't take."),
    ("expected_value_from_output", "expected values guessed or copied from what the code returned."),
    ("assertion_may_not_run", "an assertion is skipped by a condition, or errors are swallowed."),
    ("depends_on_other_test", "needs an earlier test in the file to have run."),
    ("random_input", "uses random input."),
    ("undefined_variable", "uses a name that is never defined, such as a typo or a missing import, so the test crashes before it checks anything."),
    ("skipped_test", "the test is switched off with `it.skip`, `xit` or `test.skip`, so it never runs."),
]


def pick():
    by_source = defaultdict(list)
    for r in csv.DictReader((RESULTS / "sample.csv").open(encoding="utf-8")):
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
    for f in sorted((RESULTS / "passA").glob("*.html")):
        page = f.read_text(encoding="utf-8")
        style = style or re.search(r"<style>.*?</style>", page, re.S).group(0)
        for m in re.finditer(r"<h2 id=item(\d+)>.*?(?=<h2 id=item|</body>)", page, re.S):
            blocks[int(m.group(1))] = m.group(0)
    return blocks, style


def full_instructions(n):
    if sorted(c for c, _, _, _ in codebook_categories()) != sorted(c for c, _ in FULL_CATEGORIES):
        sys.exit(f"Stop: the categories in {CODEBOOK} and in FULL_CATEGORIES differ. Nothing was written.")
    lines = [f"# Labelling {n} tests", "",
             "This folder holds three files:",
             f"- `tests.html`: the {n} tests, to open in a browser. Each item shows one test, its setup and the project functions it calls.",
             "- `second_rater_labels.csv`: one row per item, to fill in and send back.",
             "- `instructions.md`: this file.", "",
             "## Filling a row",
             "- The 12 smell columns: `y` or `n`, never blank.",
             "- `categories`: the codes that apply, separated by `;`. Blank if none apply.",
             "- `other`: any other problem, in a few words.", "",
             "Judge only the code shown. An assertion is a call to `assert.*`, `t.*`, `expect(...)` or `x.should`; "
             "supertest's `.expect(...)` counts as one.", "",
             "## Smells"]
    lines += [f"- `{c}`: {r}" for c, r in FULL_SMELLS]
    lines += ["", "## Categories"]
    lines += [f"- `{c}`: {r}" for c, r in FULL_CATEGORIES]
    return "\n".join(lines) + "\n"


def blank_sheet(path, items):
    with path.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["item"] + [c for c, _ in SMELLS] + ["categories", "other"])
        w.writerows([[i] + [""] * (len(SMELLS) + 2) for i in items])


def instructions(n):
    if STUDY == "full":
        return full_instructions(n)
    lines = [f"# Labelling {n} tests", "",
             "1. Open `tests.html`. Each item shows one test, its setup, and the project functions it calls.",
             "2. Fill one row of `second_rater_labels.csv` per item:",
             "   - the 12 smell columns: `y` or `n` by the rules below, never blank;",
             "   - `categories`: the codes below that apply, separated by `;` (blank = none);",
             "   - `other`: any other problem, in a few words.",
             "3. Judge only the code shown. Send `second_rater_labels.csv` back.", ""]
    lines += ["## Smells (y/n)"]
    lines += [f"- `{c}`: {r}" for c, r in SMELLS]
    lines += ["", "## Categories"]
    lines += [f"- `{c}`: {r}" for c, r in CATEGORIES]
    return "\n".join(lines) + "\n"


def main():
    sheet = LABELS / "second_rater_labels.csv"
    keep = sheet.exists() and any(v.strip() for r in csv.DictReader(sheet.open(encoding="utf-8"))
                                  for k, v in r.items() if k != "item")
    items = pick()
    if keep and sorted(int(r["item"]) for r in csv.DictReader(sheet.open(encoding="utf-8"))) != items:
        sys.exit(f"Stop: {sheet} has labels, but the items picked now differ from its items "
                 f"({RESULTS / 'sample.csv'} changed). Nothing was written.")
    text = instructions(len(items))
    blocks, style = item_blocks()
    OUT.mkdir(parents=True, exist_ok=True)
    if STUDY == "full":
        (OUT / "codebook.md").unlink(missing_ok=True)
        blank_sheet(OUT / "second_rater_labels.csv", items)
    body = "\n".join(blocks[i] for i in items)
    (OUT / "tests.html").write_text(
        f"<!DOCTYPE html>\n<html><head><meta charset=\"utf-8\"><title>{len(items)} tests</title>\n{style}</head><body>\n"
        f"<h1>{len(items)} tests</h1>\n{body}\n</body></html>\n", encoding="utf-8")
    if keep:
        print(f"{sheet} has labels: kept as it is")
    else:
        LABELS.mkdir(parents=True, exist_ok=True)
        blank_sheet(sheet, items)
    (OUT / "instructions.md").write_text(text, encoding="utf-8")
    print(f"{len(items)} items: {' '.join(map(str, items))}\n-> {OUT} ({', '.join(sorted(p.name for p in OUT.iterdir()))}), {sheet}")


if __name__ == "__main__":
    main()
