"""
Paths shared by the scripts: inputs in data/ (frozen), outputs in output/, human labels in labels/.
"""
import csv, json
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
RAW = BASE / "data"
RAW_JSTESTCRAFT = RAW / "jstestcraft"   # <proj>/test/** + functions.json
RAW_TESTPILOT = RAW / "testpilot"       # out-<p>/{prompts,report,api}.json + <p>.txt logs
RAW_HUMAN = RAW / "human"               # <proj>/<test file>, recovered original suites
RAW_SINGLE = RAW / "single_prompt"      # <variant>/<proj>/<target>.{json,test.js}, pilot step 2

OUTPUT = BASE / "output"               # everything the scripts produce
CORPUS = OUTPUT / "corpus"              # stage 1, written by import_external.py
CORPUS_TESTS = CORPUS / "tests"         # <source>/<proj>/<file>, one copy of every test file
CORPUS_INDEX = CORPUS / "index.csv"     # one row per test file (for reading)
MANIFEST = CORPUS / "manifest.json"     # same list, read by the detector scripts
PILOT = OUTPUT / "pilot"                # pilot results and the pages the raters read
WORK = PILOT / "work"                   # in-between files the pilot scripts pass to each other
LABELS = BASE / "labels"               # human input: label sheets, category map, codebook

PILOT_PROJECTS = ["crawler-url-parser", "image-downloader", "node-dirty", "node-geo-point", "node-jsonfile",
                  "pull-stream"]

AROMADR_IMAGE = ("publioblenilio/aromadr@sha256:"
                 "30f2ddc76f48312204d5a22b9551c38d1c3046aba884e8407115d8c8aca7012f")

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
    "assertion_may_not_run": [("aromadr", "ConditionalTest"), ("snuts", "ConditionalTestLogic"),
                              ("aromadr", "ExceptionHandling")],
}


def pilot_manifest():
    """The manifest entries of the pilot files (the files in tests_index.csv), written to WORK; returns"""
    files = {r["file_id"] for r in csv.DictReader((PILOT / "tests_index.csv").open(encoding="utf-8"))}
    items = [m for m in json.loads(MANIFEST.read_text(encoding="utf-8")) if m["file_id"] in files]
    WORK.mkdir(parents=True, exist_ok=True)
    path = WORK / "pilot_manifest.json"
    path.write_text(json.dumps(items, indent=2))
    return path, len(items)
