"""
Paths shared by the scripts: inputs in data/ (frozen), outputs in output/, human labels in labels/.
"""
import csv, json, os, sys
from pathlib import Path
from types import SimpleNamespace

BASE = Path(__file__).resolve().parents[1]
RAW = BASE / "data"
RAW_JSTESTCRAFT = RAW / "jstestcraft"   # <proj>/test/** + functions.json
RAW_TESTPILOT = RAW / "testpilot"       # out-<p>/{prompts,report,api}.json + <p>.txt logs
RAW_HUMAN = RAW / "human"               # <proj>/<test file>, recovered original suites

PILOT_PROJECTS = ["crawler-url-parser", "image-downloader", "node-dirty", "node-geo-point", "node-jsonfile",
                  "pull-stream"]
SHARED_PROJECTS = ["bluebird", "commander.js", "crawler-url-parser", "eslint", "express", "image-downloader", "jszip",
                   "node-dir", "node-dirty", "node-fs-extra", "node-geo-point", "node-graceful-fs", "node-jsonfile",
                   "node-uneval", "plural", "pull-stream", "q"]

STUDIES = {
    "pilot": SimpleNamespace(
        projects=PILOT_PROJECTS, single_prompt="single_prompt", exclude_null_snippet=False, excluded_human=[],
        exclude_items_of=None, seed=20261030, random_per_cell=4, random_per_source=None, flagged_per_smell=3,
        flagged_up_to=None, batch=20, page=20, second_rater=34, second_rater_seed=20261110, consensus=False,
        real_problem_sample=None, real_problem_seed=None, rare_below=None, intervals=False),
    "full": SimpleNamespace(
        projects=SHARED_PROJECTS, single_prompt="single_prompt_full", exclude_null_snippet=True,
        excluded_human=["eslint"], exclude_items_of="pilot", seed=20261117, random_per_cell=None,
        random_per_source=200, flagged_per_smell=None, flagged_up_to=20, batch=100, page=20, second_rater=100,
        second_rater_seed=20261118, consensus=True, real_problem_sample=50, real_problem_seed=20261119,
        rare_below=0.01, intervals=True),
}
STUDY = os.environ.get("STUDY", "pilot")
if STUDY not in STUDIES:
    sys.exit(f"STUDY must be one of {', '.join(STUDIES)}, not {STUDY!r}")
S = STUDIES[STUDY]

RAW_SINGLE = RAW / S.single_prompt      # <variant>/<proj>/<target>.{json,test.js}, written by step 2

OUTPUT = BASE / "output"               # everything the scripts produce
CORPUS = OUTPUT / "corpus" / STUDY      # stage 1, written by import_external.py
CORPUS_TESTS = CORPUS / "tests"         # <source>/<proj>/<file>, one copy of every test file
CORPUS_INDEX = CORPUS / "index.csv"     # one row per test file (for reading)
MANIFEST = CORPUS / "manifest.json"     # same list, read by the detector scripts
RESULTS = OUTPUT / STUDY                # the study's results and the pages the raters read
WORK = RESULTS / "work"                 # in-between files the scripts pass to each other
LABELS = BASE / "labels" / "full" if STUDY == "full" else BASE / "labels"   # human input: label sheets, category map
CODEBOOK = BASE / "labels" / "codebook.md"

AROMADR_IMAGE = ("publioblenilio/aromadr@sha256:"
                 "30f2ddc76f48312204d5a22b9551c38d1c3046aba884e8407115d8c8aca7012f")

HUMAN_STYLE = {"pull-stream": "tape", "node-geo-point": "chai", "image-downloader": "jest", "commander.js": "jest",
               "jszip": "qunit", "q": "jasmine", "node-graceful-fs": "tap", "node-uneval": "tap", "node-dir": "should"}

# detector smell -> Pass A checklist column
TO_CHECKLIST = {
    ("aromadr", "AssertionRoulette"): "assertion_roulette", ("aromadr", "ConditionalTest"): "conditional_test_logic",
    ("snuts", "ConditionalTestLogic"): "conditional_test_logic", ("aromadr", "DuplicateAssert"): "duplicate_assert",
    ("aromadr", "ExceptionHandling"): "exception_handling", ("aromadr", "MagicNumberTest"): "magic_number",
    ("aromadr", "SleepyTest"): "sleepy_test", ("aromadr", "UnknownTest"): "no_assertion",
    ("snuts", "GeneralFixture"): "general_fixture", ("snuts", "SensitiveEquality"): "sensitive_equality",
}
CATEGORY_SMELLS = {
    "too_many_comments": [("snuts", "OvercommentedTest")],
    "test_does_too_much": [("snuts", "VerboseStatement")],
    "undescriptive_names": [("snuts", "AnonymousTest"), ("snuts", "IdenticalTestDescription")],
    "many_cases_in_one_test": [("aromadr", "ConditionalTest")],
    "empty_test": [("aromadr", "EmptyTest"), ("snuts", "CommentsOnlyTest"), ("aromadr", "UnknownTest")],
    "console_logging": [("aromadr", "RedundantPrint"), ("snuts", "TranscriptingTest")],
    "skipped_test": [("aromadr", "IgnoredTest")],
    "assertion_may_not_run": [("aromadr", "ConditionalTest"), ("snuts", "ConditionalTestLogic"),
                              ("aromadr", "ExceptionHandling")],
}
CHECKLIST = ["assertion_roulette", "eager_test", "magic_number", "conditional_test_logic", "exception_handling",
             "sensitive_equality", "real_files_or_network", "indirect_testing", "sleepy_test", "duplicate_assert",
             "general_fixture", "no_assertion"]


def labelled_row(r):
    return bool((r.get("minutes") or "").strip()) or all((r.get(c) or "").strip() in ("y", "n") for c in CHECKLIST)


def in_frame(m):
    return (m["project"] in S.projects and not (S.exclude_null_snippet and m.get("null_snippet"))
            and not (m["source"] == "human" and m["project"] in S.excluded_human))


def frame_manifest():
    items = [m for m in json.loads(MANIFEST.read_text(encoding="utf-8")) if in_frame(m)]
    WORK.mkdir(parents=True, exist_ok=True)
    path = WORK / "frame_manifest.json"
    path.write_text(json.dumps(items, indent=2))
    return path, len(items)


def study_manifest():
    """The manifest entries of the study's files (the files in tests_index.csv), written to WORK; returns"""
    files = {r["file_id"] for r in csv.DictReader((RESULTS / "tests_index.csv").open(encoding="utf-8"))}
    items = [m for m in json.loads(MANIFEST.read_text(encoding="utf-8")) if m["file_id"] in files]
    WORK.mkdir(parents=True, exist_ok=True)
    path = WORK / "study_manifest.json"
    path.write_text(json.dumps(items, indent=2))
    return path, len(items)
