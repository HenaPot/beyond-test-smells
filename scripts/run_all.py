#!/usr/bin/env python3
"""
Runs the whole pipeline of one study (pilot or full) in order, stopping at the human labelling steps.
Usage: python scripts/run_all.py --study pilot|full [--list | --from STEP | --only STEP,...]
"""
import argparse, csv, hashlib, json, os, shutil, subprocess, sys, time, urllib.request
from pathlib import Path

PY = sys.executable
CONTAINER, PATCHED_IMAGE, URL = "aromadr", "aromadr-patched", "http://localhost:3000"
config = None
PRELIMINARY = False


def run(*cmd, cwd=None):
    print("  $ " + " ".join(str(c) for c in cmd), flush=True)
    subprocess.run([str(c) for c in cmd], cwd=cwd or config.BASE, check=True)


def script(name, *args):
    tool = "node" if name.endswith(".mjs") else PY
    run(tool, config.BASE / "scripts" / name, *args)


# ---- data check
def check_data():
    RAW = config.RAW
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


def single_prompt():
    if not config.RAW_SINGLE.is_dir():
        sys.exit(f"\nStop: {config.RAW_SINGLE} doesn't exist yet. Generate the single-prompt answers (paid API, once):\n"
                 f"  $env:STUDY = \"{config.STUDY}\"; python scripts/generate_single_prompt.py --dry-run\n"
                 f"  $env:STUDY = \"{config.STUDY}\"; python scripts/generate_single_prompt.py\n"
                 f"then run: python scripts/run_all.py --study {config.STUDY} --from check-data")
    n = len(list(config.RAW_SINGLE.rglob("*.test.js")))
    print(f"  {config.RAW_SINGLE.name}: {n} test files")


def tests():
    path, n = config.frame_manifest()
    print(f"  {n} files in the study's frame -> {path}")
    script("extract_tests.mjs")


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
        run("docker", "build", "-t", PATCHED_IMAGE, config.BASE / "aromadr-patch")
    start_aromadr(PATCHED_IMAGE if patched else config.AROMADR_IMAGE)
    try:
        flag = ["--patched"] if patched else []
        script("detector_coverage.py", *flag)
        script("detectors_by_test.py", "aromadr", *flag)
    finally:
        docker_quiet("stop", CONTAINER)


def snuts_setup():
    if (config.BASE / "snuts" / "node_modules").exists():
        print("  snuts/node_modules present")
    else:
        run(shutil.which("npm") or "npm", "ci", cwd=config.BASE / "snuts")  # npm.cmd on Windows


# ---- human gates
def rows(name):
    path = config.LABELS / name
    return list(csv.DictReader(path.open(encoding="utf-8"))) if path.exists() else []


def need(name, done, step, empty_ok=False):
    rs = rows(name)
    if not (config.LABELS / name).exists() or (not rs and not empty_ok) or not all(done(r) for r in rs):
        sys.exit(f"\nStop: {config.LABELS.relative_to(config.BASE).as_posix()}/{name} isn't fully labelled yet. "
                 f"Label it, then run: python scripts/run_all.py --study {config.STUDY} --from {step}")


def pass_a_done(r):
    return config.labelled_row(r)


def map_done(r):
    return bool(r["category"].strip())


def pass_b_done(r):
    if "real_sample" in r and not r["real_sample"].strip():
        return False
    if r["present"] == "n":
        return bool(r["why_disagree"].strip())
    return r["present"] == "y" and (r.get("real_sample", "1") != "1" or bool(r["real_problem"].strip()))


def second_done(r):
    return all(r[k].strip() for k in r if k not in ("item", "categories", "other"))


def consensus_done(r):
    return r["consensus"] in ("y", "n")


def category_map():
    script("category_map.py")
    need("category_map.csv", map_done, "category-map", empty_ok=True)


def consensus():
    if not config.S.consensus:
        print(f"  the {config.STUDY} has no consensus step")
        return
    need("passA_sheet.csv", pass_a_done, "consensus")
    need("second_rater_labels.csv", second_done, "consensus")
    script("consensus_sheet.py")
    need("consensus.csv", consensus_done, "consensus", empty_ok=True)


def pass_b_sheet():
    need("passA_sheet.csv", pass_a_done, "passb-sheet")
    script("pass_b_sheet.py")


def preliminary_dir():
    path = config.WORK / "preliminary"
    path.mkdir(parents=True, exist_ok=True)
    return path


def analysis():
    need("passA_sheet.csv", pass_a_done, "analysis")
    need("category_map.csv", map_done, "analysis", empty_ok=True)
    if PRELIMINARY:
        script("analysis.py", "--preliminary", "--out", preliminary_dir() / "analysis.md")
        return
    need("passB_sheet.csv", pass_b_done, "passb-sheet")
    need("second_rater_labels.csv", second_done, "analysis")
    if config.S.consensus:
        need("consensus.csv", consensus_done, "analysis", empty_ok=True)
    script("analysis.py")


def models():
    if config.STUDY != "full":
        print(f"  the {config.STUDY} has no models (descriptive only)")
        return
    found = sorted(Path("C:/Program Files/R").glob("R-*/bin/Rscript.exe")) if os.name == "nt" else []
    rscript = shutil.which("Rscript") or (str(found[-1]) if found else None)
    if not rscript:
        sys.exit("\nStop: R isn't installed. Install it (winget install RProject.R), then run:\n"
                 "  Rscript -e \"install.packages('lme4', repos='https://cloud.r-project.org')\"\n"
                 f"and: python scripts/run_all.py --study {config.STUDY} --from models")
    check = subprocess.run([rscript, "-e", "library(lme4)"], capture_output=True)
    if check.returncode:
        sys.exit(f"\nStop: R has no lme4. Run: \"{rscript}\" -e \"install.packages('lme4', "
                 f"repos='https://cloud.r-project.org')\"\nthen: python scripts/run_all.py --study {config.STUDY} --from models")
    where = preliminary_dir() if PRELIMINARY else config.RESULTS
    run(rscript, config.BASE / "scripts" / "models.R", where / "analysis_items.csv", where / "models.md")


STEPS = [
    ("check-data", "inputs match data/SHA256SUMS", check_data),
    ("import", "copy every test file into output/corpus/<study>/", lambda: script("import_external.py")),
    ("targets", "match the target functions -> targets.csv", lambda: script("match_targets.py")),
    ("single-prompt", "the single-prompt answers exist (generate_single_prompt.py makes them, once)", single_prompt),
    ("snuts-setup", "install SNUTS's dependencies (npm ci, once)", snuts_setup),
    ("tests", "the study's files, every test in them -> tests_index.csv, files_index.csv", tests),
    ("leakage", "copy check -> leakage_overlap.csv", lambda: script("leakage_overlap.py")),
    ("aromadr", "original AromaDr: fixtures + study files (slow)", lambda: aromadr(False)),
    ("aromadr-patched", "patched AromaDr: fixtures + study files (slow)", lambda: aromadr(True)),
    ("snuts", "original and patched SNUTS on the study files", lambda: script("detectors_by_test.py", "snuts")),
    ("assign", "flags per test -> detector_by_test.csv", lambda: script("detectors_by_test.py", "assign")),
    ("sample", "draw the sample, Pass A pages and sheet", lambda: script("draw_sample.py")),
    ("second-rater", "the second rater's pages and sheet", lambda: script("second_rater_pack.py")),
    ("run-image", "build the test-run image (needs network)", lambda: script("run_tests.py", "build")),
    ("runs", "run every sampled test -> runs.csv", lambda: script("run_tests.py", "all")),
    ("category-map", "new Pass A wordings -> category_map.csv; saturation per batch", category_map),
    ("consensus", "the two raters' disagreements -> consensus.csv (full study)", consensus),
    ("passb-sheet", "Pass B sheet and page (after Pass A)", pass_b_sheet),
    ("analysis", "all tables -> analysis.md (after all labels)", analysis),
    ("models", "mixed-effects models in R -> models.md (full study)", models),
]


def main():
    global config, PRELIMINARY
    names = [s[0] for s in STEPS]
    ap = argparse.ArgumentParser(description="Run one study's pipeline in order.")
    ap.add_argument("--study", required=True, choices=["pilot", "full"], help="which study to run")
    ap.add_argument("--list", action="store_true", help="show the steps and stop")
    ap.add_argument("--from", dest="start", choices=names, help="start at this step")
    ap.add_argument("--only", help="comma-separated steps to run")
    ap.add_argument("--preliminary", action="store_true",
                    help="analysis and models on the labels as they are now -> output/<study>/work/preliminary/")
    args = ap.parse_args()
    os.environ["STUDY"] = args.study
    import config as loaded
    config = loaded
    if args.preliminary:
        if args.start or args.only:
            sys.exit("--preliminary runs only the steps analysis and models; leave out --from and --only")
        PRELIMINARY, args.only = True, "analysis,models" if args.study == "full" else "analysis"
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
        print(f"\n== {args.study} / {name}: {what}", flush=True)
        t = time.time()
        try:
            fn()
        except subprocess.CalledProcessError as e:
            sys.exit(f"\nStep {name} failed (exit code {e.returncode}). Fix it, then: "
                     f"python scripts/run_all.py --study {args.study} --from {name}")
        print(f"  done in {time.time() - t:.0f} s")
    print(f"\nAll {len(todo)} step(s) done in {time.time() - total:.0f} s")


if __name__ == "__main__":
    main()
