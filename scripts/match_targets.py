#!/usr/bin/env python3
"""
Step 1: the target functions both TestPilot and JSTestCraft tested -> output/<study>/targets.csv.
Usage: python scripts/match_targets.py
"""
import csv, json, re
from collections import Counter, defaultdict

from config import MANIFEST, RESULTS, PILOT_PROJECTS, RAW_JSTESTCRAFT, RAW_TESTPILOT, WORK
from import_external import TEST_EXTS, TP_PROJECTS, testpilot_report

COVERAGE = re.compile(r"^(_?)(.+)_coverage$")
DECLARED = re.compile(r"\s*(?:async\s+)?(?:function\s*\*?\s*([\w$]+)|class\s+([\w$]+))")


def jt_file_name(stem):
    """(function name, None) for a JSTestCraft test file, or (None, why it isn't mapped)."""
    if stem.startswith("relationship_"):
        return None, "relationship test (pair of functions)"
    m = COVERAGE.match(stem)
    if m and m.group(1):
        return None, f"tests the internal function _{m.group(2)}"
    return (m.group(2) if m else stem), None


def tp_name(a):
    """Function name of a TestPilot api.json entry: the last part of its access path, except for"""
    path = a["accessPath"]
    if "." not in path:
        m = DECLARED.match(a["descriptor"]["implementation"])
        if m:
            return m.group(1) or m.group(2)
    return path.split(".")[-1]


def strict_flags():
    """JSTestCraft file_ids whose text says the code it was given was null or empty (a guess, not a label)."""
    return {m["file_id"] for m in json.loads(MANIFEST.read_text(encoding="utf-8")) if m.get("null_snippet")}


def match_project(short, proj, strict, rows, unmatched):
    # TestPilot: last name -> access paths (+ their code), tests and passes per path
    api = json.loads((RAW_TESTPILOT / f"out-{short}" / "api.json").read_text(encoding="utf-8"))
    tp = defaultdict(list)
    for a in api:
        if a["descriptor"]["type"] == "function":
            tp[tp_name(a)].append(a)
    report, _ = testpilot_report(RAW_TESTPILOT / f"out-{short}")
    tests, passed = Counter(), Counter()
    for path, status, _ in report.values():
        tests[path] += 1
        passed[path] += status == "PASSED"

    # JSTestCraft: name -> functions.json entry, name -> test files
    funcs = {f["name"]: f for f in
             json.loads((RAW_JSTESTCRAFT / proj / "functions.json").read_text(encoding="utf-8"))}
    tdir = RAW_JSTESTCRAFT / proj / "test"
    files = defaultdict(list)
    for f in sorted(tdir.rglob("*")):
        if not f.is_file() or f.suffix not in TEST_EXTS:
            continue
        rel = f.relative_to(tdir)
        name, why = jt_file_name(f.name.split(".test.")[0])
        if name is None:
            unmatched.append([proj, rel.as_posix(), "jstestcraft", why])
        else:
            files[name].append(rel)

    prefix = f"/UT/dataset/{proj}/"
    n = 0
    for name in sorted(set(tp) | set(funcs) | set(files)):
        if name in tp and name in funcs:
            paths = [a["accessPath"] for a in tp[name]]
            f = funcs[name]
            jt = files.get(name, [])
            file_ids = {f"jstestcraft__{proj}__{'__'.join(r.parts)}" for r in jt}
            rows.append({
                "project": proj, "pilot": int(proj in PILOT_PROJECTS), "target": name,
                "tp_short": short, "tp_access_paths": ";".join(paths), "n_tp_paths": len(paths),
                "n_tp_impls": len({a["descriptor"]["implementation"] for a in tp[name]}),
                "n_tp_tests": sum(tests[p] for p in paths),
                "n_tp_passed": sum(passed[p] for p in paths),
                "jt_function_file": f["filePath"].removeprefix(prefix),
                "jt_start_line": f["start"]["line"], "jt_end_line": f["end"]["line"],
                "jt_test_files": ";".join(r.as_posix() for r in jt), "n_jt_files": len(jt),
                "jt_placeholder_strict": len(file_ids & strict),
            })
            n += 1
        elif name in tp:
            unmatched.append([proj, name, "testpilot", "not in JSTestCraft functions.json"])
        elif name in funcs:
            unmatched.append([proj, name, "jstestcraft", "not in TestPilot api.json"])
        else:
            unmatched.append([proj, name, "jstestcraft", "test file without a functions.json entry"])
        if name in funcs and name not in files:
            unmatched.append([proj, name, "jstestcraft", "functions.json entry without a test file"])
    return n


def main():
    strict = strict_flags()
    rows, unmatched, counts = [], [], {}
    for short, proj in sorted(TP_PROJECTS.items(), key=lambda kv: kv[1]):
        counts[proj] = match_project(short, proj, strict, rows, unmatched)

    RESULTS.mkdir(parents=True, exist_ok=True)
    with (RESULTS / "targets.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    WORK.mkdir(parents=True, exist_ok=True)
    with (WORK / "targets_unmatched.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["project", "name_or_file", "only_in", "reason"])
        w.writerows(unmatched)

    for proj, n in counts.items():
        print(f"{'*' if proj in PILOT_PROJECTS else ' '} {proj:20} {n:4} targets")
    pilot = sum(counts[p] for p in PILOT_PROJECTS)
    check = sum(r["pilot"] and r["n_tp_impls"] > 1 for r in rows)
    print(f"total {len(rows)} targets; pilot (*) {pilot}, of which {check} with n_tp_impls > 1")
    print(f"-> {RESULTS / 'targets.csv'}, {len(unmatched)} unmatched -> {WORK / 'targets_unmatched.csv'}")


if __name__ == "__main__":
    main()
