#!/usr/bin/env python3
"""
Steps 4b/4e: both detectors on detector-fixtures/, compared with expected.csv -> output/<study>/detector_coverage[_patched].csv.
Usage: python scripts/detector_coverage.py [--patched] [--base-url URL]
"""
import argparse, csv, json, subprocess, sys
from collections import Counter, defaultdict

from config import BASE, RESULTS, STUDY, WORK
from detect_aromadr import AROMADR_SMELLS, run as run_aromadr

FIXTURES = BASE / "detector-fixtures"
SNUTS_SMELLS = ["AnonymousTest", "CommentsOnlyTest", "ComplexSnapshots", "ConditionalTestLogic",
                "GeneralFixture", "IdenticalTestDescription", "NonFunctionalStatement", "OnlyTest",
                "OvercommentedTest", "SensitiveEquality", "SubOptimalAssert", "TestWithoutDescription",
                "TranscriptingTest", "VerboseStatement", "VerifyInSetup"]
DETECTORS = {"snuts": SNUTS_SMELLS, "aromadr": AROMADR_SMELLS}


def read_expected():
    sheets = ["expected.csv"] + (["expected_full.csv"] if STUDY == "full" else [])
    rows = [r for name in sheets for r in csv.DictReader((FIXTURES / name).open(encoding="utf-8"))]
    expected, problems = {}, []
    for r in rows:
        if not r["expected_tests"].strip():
            problems.append(f"{r['file']}: expected_tests is empty")
        should = {}
        for det, known in DETECTORS.items():
            cell = r[f"{det}_should_fire"].strip()
            if not cell:
                problems.append(f"{r['file']}: {det}_should_fire is empty (write none if nothing should fire)")
            names = set() if cell.lower() == "none" else {s.strip() for s in cell.split(";") if s.strip()}
            for s in names - set(known):
                problems.append(f"{r['file']}: unknown {det} smell {s!r}; known: {', '.join(known)}")
            should[det] = names
        expected[r["file"]] = (r["expected_tests"].strip(), should)
    if problems:
        sys.exit(f"Fill in detector-fixtures/{' and '.join(sheets)} first:\n  " + "\n  ".join(problems))
    return expected


def found(csv_path):
    """file_id -> (tests found, {smell: count}, parse_ok)"""
    out = {}
    for r in csv.DictReader(open(csv_path, encoding="utf-8")):
        tests, smells, ok = out.get(r["file_id"], (r["it_count"], Counter(), r["parse_ok"]))
        if r["smell_type"] in SNUTS_SMELLS + AROMADR_SMELLS:
            smells[r["smell_type"]] += int(r["smell_count"] or 0)
        out[r["file_id"]] = (tests, smells, ok)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-url", default="http://localhost:3000")
    ap.add_argument("--patched", action="store_true", help="run the patched detectors (pilot step 4e)")
    args = ap.parse_args()
    sfx = "_patched" if args.patched else ""
    expected = read_expected()

    manifest = []
    for f in expected:
        style, name = f.split("/")
        manifest.append({"file_id": f"fixture__{style}__{name}", "path": str(FIXTURES / f), "source": "fixture",
                         "project": style, "module": name.split(".test.")[0], "framework": style,
                         "aromadr_lang": "javascript", "strategy": "", "run": ""})
    WORK.mkdir(parents=True, exist_ok=True)
    man_path = WORK / "fixtures_manifest.json"
    man_path.write_text(json.dumps(manifest, indent=2))

    snuts_csv, aromadr_csv = WORK / f"fixtures_snuts{sfx}.csv", WORK / f"fixtures_aromadr{sfx}.csv"
    subprocess.run(["node", str(BASE / "scripts" / "snuts_driver.mjs")] + (["--patched"] if args.patched else [])
                   + [str(man_path), str(snuts_csv)], check=True)
    run_aromadr(man_path, aromadr_csv, args.base_url)
    results = {"snuts": found(snuts_csv), "aromadr": found(aromadr_csv)}
    if all(ok == "False" for ok in (v[2] for v in results["aromadr"].values())):
        sys.exit("AromaDr answered for no file. Start the container (scripts/run_all.py does) and run again.")

    rows = []
    for m in manifest:
        f = f"{m['project']}/{m['module']}.test.js"
        exp_tests, should = expected[f]
        for det in DETECTORS:
            tests, smells, _ = results[det].get(m["file_id"], ("0", Counter(), "False"))
            rows.append([m["project"], f, det, "tests found", exp_tests, tests,
                         "works" if str(tests) == exp_tests else "wrong count"])
            for smell in DETECTORS[det]:
                exp, got = smell in should[det], smells[smell] > 0
                if exp or got:
                    verdict = "works" if exp and got else "misses" if exp else "false alarm"
                    rows.append([m["project"], f, det, smell, "y" if exp else "n", smells[smell], verdict])

    out = RESULTS / f"detector_coverage{sfx}.csv"
    with out.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["style", "file", "detector", "check", "expected", "found", "verdict"])
        w.writerows(rows)

    table = defaultdict(Counter)
    for style, _, det, _, _, _, verdict in rows:
        table[(style, det)][verdict] += 1
    print(f"{'style':14}{'detector':10}{'works':>7}{'misses':>8}{'false alarm':>13}{'wrong count':>13}")
    for (style, det), c in sorted(table.items()):
        print(f"{style:14}{det:10}{c['works']:7}{c['misses']:8}{c['false alarm']:13}{c['wrong count']:13}")
    print(f"-> {out}")
    if args.patched:
        compare(rows)


def compare(rows):
    """Print how each check changed from the original run (a check that is neither expected nor found = ok)."""
    before = {(r["file"], r["detector"], r["check"]): r["verdict"]
              for r in csv.DictReader((RESULTS / "detector_coverage.csv").open(encoding="utf-8"))}
    after = {(f, det, check): verdict for _, f, det, check, _, _, verdict in rows}
    changes = Counter((before.get(k, "ok"), after.get(k, "ok")) for k in before.keys() | after.keys())
    print("\nChanged against the original run (before -> after: checks):")
    for (b, a), n in sorted(changes.items()):
        if b != a:
            print(f"  {b:12} -> {a:12} {n}")
    broken = sorted(k for k in before.keys() | after.keys()
                    if before.get(k, "ok") in ("works", "ok") and after.get(k, "ok") not in ("works", "ok"))
    print(f"Broken by the patch (worked before, not now): {len(broken)}")
    for f, det, check in broken:
        print(f"  {f} {det} {check}: {after.get((f, det, check))}")


if __name__ == "__main__":
    main()
