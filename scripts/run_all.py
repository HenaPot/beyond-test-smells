#!/usr/bin/env python3
"""
Runs the whole pilot pipeline in order, stopping at the human labelling steps.
Usage: python scripts/run_all.py [--list | --from STEP | --only STEP,...]
"""
import argparse, csv, hashlib, json, shutil, subprocess, sys, time, urllib.request

from config import AROMADR_IMAGE, BASE, LABELS, RAW

PY = sys.executable
CONTAINER, PATCHED_IMAGE, URL = "aromadr", "aromadr-patched", "http://localhost:3000"


def run(*cmd, cwd=BASE):
    print("  $ " + " ".join(str(c) for c in cmd), flush=True)
    subprocess.run([str(c) for c in cmd], cwd=cwd, check=True)


def script(name, *args):
    tool = "node" if name.endswith(".mjs") else PY
    run(tool, BASE / "scripts" / name, *args)


# ---- data check
def check_data():
    bad, listed = [], set()
    for line in (RAW / "SHA256SUMS").read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        digest, name = line.split(maxsplit=1)
        name = name.lstrip("*").strip()
        listed.add((RAW / name).resolve())
        if hashlib.sha256((RAW / name).read_bytes()).hexdigest() != digest:
            bad.append(name)
    if bad:
        sys.exit(f"{len(bad)} of {len(listed)} input files differ from data/SHA256SUMS, e.g. {bad[:5]}")
    extra = sorted(p.relative_to(RAW).as_posix() for p in RAW.rglob("*")
                   if p.is_file() and p.resolve() not in listed and p.name not in ("SHA256SUMS", "SOURCE.md"))
    if extra:
        sys.exit(f"{len(extra)} files in data/ are not listed in data/SHA256SUMS, e.g. {extra[:5]}")
    print(f"  {len(listed)} input files match data/SHA256SUMS; no unlisted files")


# ---- AromaDr containers
def docker_quiet(*cmd):
    subprocess.run(["docker", *cmd], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def start_aromadr(image, wait=900):
    docker_quiet("rm", "-f", CONTAINER)
    run("docker", "run", "--rm", "-d", "--name", CONTAINER, "-p", "3000:3000", "-p", "8000:8000", image)
    body = json.dumps({"language": "javascript", "framework": "jest",
                       "testFileContent": "test('a', () => { expect(1).toBe(1); });"}).encode()
    start = time.time()
    while time.time() - start < wait:
        try:
            req = urllib.request.Request(f"{URL}/file-test-smells/detect", data=body,
                                         headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=30) as resp:
                if resp.status == 200:
                    print(f"  AromaDr answers after {time.time() - start:.0f} s")
                    return
        except Exception:
            pass
        time.sleep(5)
    sys.exit(f"AromaDr did not answer within {wait} s")


def aromadr(patched):
    if patched:
        run("docker", "build", "-t", PATCHED_IMAGE, BASE / "aromadr-patch")
    start_aromadr(PATCHED_IMAGE if patched else AROMADR_IMAGE)
    try:
        flag = ["--patched"] if patched else []
        script("detector_coverage.py", *flag)
        script("detectors_by_test.py", "aromadr", *flag)
    finally:
        docker_quiet("stop", CONTAINER)


def snuts_setup():
    if (BASE / "snuts" / "node_modules").exists():
        print("  snuts/node_modules present")
    else:
        run(shutil.which("npm") or "npm", "ci", cwd=BASE / "snuts")  # npm.cmd on Windows


# ---- human gates
def rows(name):
    path = LABELS / name
    return list(csv.DictReader(path.open(encoding="utf-8"))) if path.exists() else []


def need(name, done, step):
    rs = rows(name)
    if not rs or not all(done(r) for r in rs):
        sys.exit(f"\nStop: labels/{name} isn't fully labelled yet. Label it, then run: "
                 f"python scripts/run_all.py --from {step}")


def pass_a_done(r):
    return bool(r["minutes"].strip())


def pass_b_done(r):
    return r["present"] in ("y", "n") and bool(r["real_problem"].strip() if r["present"] == "y" else r["why_disagree"].strip())


def second_done(r):
    return all(r[k].strip() for k in r if k not in ("item", "categories", "other"))


def pass_b_sheet():
    need("passA_sheet.csv", pass_a_done, "passb-sheet")
    script("pass_b_sheet.py")


def analysis():
    need("passA_sheet.csv", pass_a_done, "analysis")
    need("passB_sheet.csv", pass_b_done, "analysis")
    need("second_rater_labels.csv", second_done, "analysis")
    script("pilot_analysis.py")


STEPS = [
    ("check-data", "inputs match data/SHA256SUMS", check_data),
    ("import", "copy every test file into output/corpus/", lambda: script("import_external.py")),
    ("targets", "match the target functions -> targets.csv", lambda: script("match_targets.py")),
    ("snuts-setup", "install SNUTS's dependencies (npm ci, once)", snuts_setup),
    ("tests", "list every test -> tests_index.csv, files_index.csv", lambda: script("extract_tests.mjs")),
    ("leakage", "copy check -> leakage_overlap.csv", lambda: script("leakage_overlap.py")),
    ("aromadr", "original AromaDr: fixtures + pilot files (slow)", lambda: aromadr(False)),
    ("aromadr-patched", "patched AromaDr: fixtures + pilot files (slow)", lambda: aromadr(True)),
    ("snuts", "original and patched SNUTS on the pilot files", lambda: script("detectors_by_test.py", "snuts")),
    ("assign", "flags per test -> detector_by_test.csv", lambda: script("detectors_by_test.py", "assign")),
    ("sample", "draw the sample, Pass A pages and sheet", lambda: script("draw_pilot_sample.py")),
    ("second-rater", "the second rater's pages and sheet", lambda: script("second_rater_pack.py")),
    ("run-image", "build the test-run image (needs network)", lambda: script("run_tests.py", "build")),
    ("runs", "run every sampled test -> runs.csv", lambda: script("run_tests.py", "all")),
    ("passb-sheet", "Pass B sheet and page (after Pass A)", pass_b_sheet),
    ("analysis", "all tables -> analysis.md (after all labels)", analysis),
]


def main():
    names = [s[0] for s in STEPS]
    ap = argparse.ArgumentParser(description="Run the pilot pipeline in order.")
    ap.add_argument("--list", action="store_true", help="show the steps and stop")
    ap.add_argument("--from", dest="start", choices=names, help="start at this step")
    ap.add_argument("--only", help="comma-separated steps to run")
    args = ap.parse_args()
    if args.list:
        for name, what, _ in STEPS:
            print(f"{name:16}{what}")
        return
    if args.only:
        wanted = [s.strip() for s in args.only.split(",")]
        unknown = [w for w in wanted if w not in names]
        if unknown:
            sys.exit(f"unknown step(s): {', '.join(unknown)}; see --list")
        todo = [s for s in STEPS if s[0] in wanted]
    else:
        todo = STEPS[names.index(args.start):] if args.start else STEPS
    total = time.time()
    for name, what, fn in todo:
        print(f"\n== {name}: {what}", flush=True)
        t = time.time()
        try:
            fn()
        except subprocess.CalledProcessError as e:
            sys.exit(f"\nStep {name} failed (exit code {e.returncode}). Fix it, then: python scripts/run_all.py --from {name}")
        print(f"  done in {time.time() - t:.0f} s")
    print(f"\nAll {len(todo)} step(s) done in {time.time() - total:.0f} s")


if __name__ == "__main__":
    main()
