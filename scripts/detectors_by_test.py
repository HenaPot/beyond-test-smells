#!/usr/bin/env python3
"""
Step 4f: original and patched detectors on the study's files, flags assigned to tests -> output/<study>/detector_by_test.csv, detector_files.csv.
Usage: python scripts/detectors_by_test.py snuts | aromadr [--patched] | assign [--base-url URL]
"""
import argparse, csv, json, subprocess, sys
from collections import Counter, defaultdict

from config import BASE, RESULTS, WORK, study_manifest
from detect_aromadr import detect_file, parse_aromadr_response, run as run_aromadr

VERSIONS = [("snuts", ""), ("snuts", "_patched"), ("aromadr", ""), ("aromadr", "_patched")]
TEST_LEVEL = {"UnknownTest", "EmptyTest"}  # AromaDr flags these on the test's own first line


def run_snuts():
    man, n = study_manifest()
    for sfx in ("", "_patched"):
        subprocess.run(["node", str(BASE / "scripts" / "snuts_driver.mjs")] + (["--patched"] if sfx else [])
                       + ["--flags", str(WORK / f"flags_snuts{sfx}.csv"), str(man), str(WORK / f"files_snuts{sfx}.csv")],
                       check=True)
    print(f"SNUTS original and patched on {n} files -> {WORK / 'flags_snuts*.csv'}")


def run_aromadr_step(patched, base_url):
    probe = BASE / "detector-fixtures" / "mocha-assert" / "clean.test.js"
    meta = {"file_id": "probe", "aromadr_lang": "javascript"}
    try:
        counts, _, _ = parse_aromadr_response(detect_file(base_url, meta, probe.read_text(encoding="utf-8")))
    except Exception as e:
        sys.exit(f"AromaDr doesn't answer at {base_url} ({e}). Start the container and wait a minute.")
    is_patched = "UnknownTest" not in counts
    if is_patched != patched:
        sys.exit(f"The running container is the {'patched' if is_patched else 'original'} AromaDr, but you asked "
                 f"for the {'patched' if patched else 'original'} one. Stop it and start the other image.")
    man, n = study_manifest()
    sfx = "_patched" if patched else ""
    run_aromadr(man, WORK / f"files_aromadr{sfx}.csv", base_url, WORK / f"flags_aromadr{sfx}.csv",
                tool=f"aromadr{sfx}")


def assign():
    missing = [f"{kind}_{d}{s}.csv" for d, s in VERSIONS for kind in ("flags", "files")
               if not (WORK / f"{kind}_{d}{s}.csv").exists()]
    if missing:
        sys.exit("Run the other steps first; missing: " + ", ".join(missing))
    failed = Counter()
    with (RESULTS / "detector_files.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["file_id", "source", "detector", "version", "status", "tests_found", "note"])
        for det, sfx in VERSIONS:
            files = {}
            for r in csv.DictReader((WORK / f"files_{det}{sfx}.csv").open(encoding="utf-8")):
                files.setdefault(r["file_id"], r)
            for fid, r in sorted(files.items()):
                ok = r["parse_ok"].lower() == "true"
                failed[(det, "patched" if sfx else "original")] += not ok
                w.writerow([fid, r["source"], det, "patched" if sfx else "original", "ok" if ok else "failed",
                            r["it_count"], r["note"]])
    print("files a detector failed on: " + ", ".join(f"{d} {v} {n}" for (d, v), n in sorted(failed.items()))
          + f" -> {RESULTS / 'detector_files.csv'}")
    tests = defaultdict(list)
    for r in csv.DictReader((RESULTS / "tests_index.csv").open(encoding="utf-8")):
        tests[r["file_id"]].append(r)
    meta = {fid: ts[0] for fid, ts in tests.items()}

    def flags(det, sfx):
        return [(r["file_id"], r["smell_type"], int(r["start_line"] or 0))
                for r in csv.DictReader((WORK / f"flags_{det}{sfx}.csv").open(encoding="utf-8"))]

    paths = {m["file_id"]: m["path"] for m in json.loads(study_manifest()[0].read_text(encoding="utf-8"))}
    def leading_blank_lines(fid):
        code = open(paths[fid], encoding="utf-8").read()
        return code[:len(code) - len(code.lstrip())].count("\n")
    shift = {fid: leading_blank_lines(fid) for fid in tests}
    print(f"{sum(n > 0 for n in shift.values())} files start with blank lines; AromaDr's lines there are shifted back")

    # Then check that AromaDr's line numbers count from 1 like ours.
    level = [(fid, smell, line + shift[fid]) for sfx in ("", "_patched")
             for fid, smell, line in flags("aromadr", sfx) if smell in TEST_LEVEL]
    starts = {(fid, int(t["start_line"])) for fid, ts in tests.items() for t in ts}
    hits = {off: sum((fid, line + off) in starts for fid, _, line in level) for off in (0, 1)}
    offset = max(hits, key=hits.get)
    print(f"AromaDr line offset {offset}: {hits[offset]} of {len(level)} test-level flags start on a test's first line")

    counts = Counter()
    for det, sfx in VERSIONS:
        for fid, smell, line in flags(det, sfx):
            line += offset + shift[fid] if det == "aromadr" else 0
            inside = [t for t in tests[fid] if int(t["start_line"]) <= line <= int(t["end_line"])]
            test = min(inside, key=lambda t: int(t["end_line"]) - int(t["start_line"]))["test_id"] if inside else ""
            counts[(test, fid, det, "patched" if sfx else "original", smell)] += 1

    with (RESULTS / "detector_by_test.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["test_id", "file_id", "source", "project", "target", "detector", "version", "smell", "count"])
        for (test, fid, det, ver, smell), n in sorted(counts.items()):
            m = meta[fid]
            w.writerow([test, fid, m["source"], m["project"], m["target"] if test else "", det, ver, smell, n])

    n_tests = Counter(t["source"] for ts in tests.values() for t in ts)
    flagged, outside, total, unknown = defaultdict(set), Counter(), Counter(), defaultdict(set)
    for (test, fid, det, ver, smell), n in counts.items():
        key = (meta[fid]["source"], det, ver)
        total[key] += n
        if test:
            flagged[key].add(test)
            if smell == "UnknownTest":
                unknown[key].add(test)
        else:
            outside[key] += n
    print(f"{'source':13}{'detector':9}{'version':10}{'flags':>7}{'tests flagged':>15}{'outside tests':>15}{'no assertion':>14}")
    for key in sorted(total):
        source, det, ver = key
        no_assert = f"{len(unknown[key]) / n_tests[source]:.0%}" if det == "aromadr" else ""
        print(f"{source:13}{det:9}{ver:10}{total[key]:7}{len(flagged[key]):9} of {n_tests[source]:<4}"
              f"{outside[key]:15}{no_assert:>14}")
    print(f"-> {RESULTS / 'detector_by_test.csv'}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("step", choices=["snuts", "aromadr", "assign"])
    ap.add_argument("--patched", action="store_true", help="aromadr step: the patched container is running")
    ap.add_argument("--base-url", default="http://localhost:3000")
    args = ap.parse_args()
    if args.step == "snuts":
        run_snuts()
    elif args.step == "aromadr":
        run_aromadr_step(args.patched, args.base_url)
    else:
        assign()


if __name__ == "__main__":
    main()
