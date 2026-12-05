#!/usr/bin/env python3
"""
Step 7: run each sampled test alone in Docker -> output/<study>/runs.csv, output/<study>/run_logs/.
Usage: python scripts/run_tests.py freeze --dataset DIR | build | smoke | one <test_id> | all | summary
"""
import argparse, csv, hashlib, json, random, shutil, subprocess, sys, time
from collections import Counter, defaultdict
from pathlib import Path

from config import BASE, LABELS, MANIFEST, RESULTS, RAW, S, STUDY, WORK, labelled_row
from draw_sample import contexts, drawable

IMAGE = f"{STUDY}-runner"
PROJECTS = S.projects
ENV_DIR = RAW / "run_env"
IMAGE_DIR = BASE / "scripts" / "run_image"
RUNS = RESULTS / "runs.csv"
LOGS = RESULTS / "run_logs"
FIELDS = ["item", "test_id", "status", "detail", "n_tests", "n_passed", "n_failed", "exit_code", "seconds"]
ENV_FILES = ["package.json", "package-lock.json"]
GEO_FILES = ["src/geo-point.ts", "src/index.ts", "tsconfig.json"]
OUTER_TIMEOUT = 120  # seconds; run_one.mjs stops a test after 60
HUMAN_RUNNER = {
    "pull-stream": ("tape", []), "node-graceful-fs": ("tap", []), "node-uneval": ("tap", []),
    "image-downloader": ("jest", []), "commander.js": ("jest", []), "q": ("jasmine", []),
    "jszip": ("qunit", ["--require", "./test/helpers/test-utils.js", "--require", "./test/helpers/node-test-utils.js"]),
    "express": ("mocha", ["--require", "test/support/env", "--check-leaks"]),
    "node-fs-extra": ("mocha", ["--timeout", "30000"]),
    "bluebird": ("mocha", ["--require", "/opt/run/bluebird_setup.cjs", "--timeout", "300000"]),
}


def freeze(dataset):
    """Copy the environment files of the study's projects that data/run_env/ doesn't have yet, add their checksums."""
    src = Path(dataset)
    if "baseline" in src.parts:
        sys.exit("Use the dataset folder, never baseline/.")
    todo = [p for p in PROJECTS if not (ENV_DIR / p).exists()]
    if not todo:
        print(f"{ENV_DIR} already holds every project of the {STUDY} study; nothing to add.")
        return
    copies = []
    for p in todo:
        for name in ENV_FILES + (GEO_FILES if p == "node-geo-point" else []):
            f = src / p / name
            if f.exists():
                if f.stat().st_size == 0:
                    sys.exit(f"{f} is 0 bytes.")
                copies.append((f, ENV_DIR / p / name))
            elif name != "package-lock.json":  # crawler-url-parser has no lockfile
                sys.exit(f"Missing: {f}")
    lines = []
    for f, dst in copies:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(f, dst)
        lines.append(f"{hashlib.sha256(dst.read_bytes()).hexdigest()} *./{dst.relative_to(RAW).as_posix()}\n")
    with (RAW / "SHA256SUMS").open("a", encoding="utf-8", newline="\n") as fh:
        fh.writelines(lines)
    no_lock = [p for p in todo if not (ENV_DIR / p / "package-lock.json").exists()]
    print(f"{len(copies)} files of {len(todo)} projects -> {ENV_DIR}; {len(lines)} checksums added to "
          f"{RAW / 'SHA256SUMS'}. Without a lockfile: {', '.join(no_lock) or 'none'}")


def build():
    missing = [p for p in PROJECTS if not (ENV_DIR / p / "package.json").exists()]
    if missing:
        sys.exit(f"{ENV_DIR} lacks {', '.join(missing)}. Run first: python scripts/run_tests.py freeze --dataset "
                 "<JSTestCraft's dataset/dataset/dataset folder>")
    subprocess.run(["docker", "build", "-t", IMAGE, "--build-context", f"env={ENV_DIR}",
                    "--build-arg", f"PROJECTS={' '.join(PROJECTS)}",
                    "-f", str(IMAGE_DIR / "Dockerfile"), str(IMAGE_DIR)], check=True)
    record_env()


def record_env():
    image_id = subprocess.run(["docker", "images", "--no-trunc", "-q", IMAGE], capture_output=True, text=True,
                              check=True).stdout.strip()
    versions = subprocess.run(["docker", "run", "--rm", "--network", "none", IMAGE, "sh", "-c",
                               "node --version; for f in /UT/versions/*.json /UT/versions/*.txt; do "
                               "[ -f \"$f\" ] && echo \"== $f\" && cat \"$f\"; done; true"],
                              capture_output=True, text=True, check=True).stdout
    RESULTS.mkdir(parents=True, exist_ok=True)
    (RESULTS / "run_env.txt").write_text(f"{IMAGE} image ID: {image_id}\n{versions}", encoding="utf-8")
    print(f"Image ID {image_id}\n-> {RESULTS / 'run_env.txt'}")


def check_image():
    if subprocess.run(["docker", "image", "inspect", IMAGE], capture_output=True).returncode != 0:
        sys.exit(f"No {IMAGE} image. Start Docker Desktop, then run: "
                 f"python scripts/run_all.py --study {STUDY} --only run-image")


def run_paths():
    return {m["file_id"]: m["run_path"] for m in json.loads(MANIFEST.read_text(encoding="utf-8"))}


def destination(t, paths):
    """Where the test's file sits in the project. Human files keep their place in the repository."""
    return paths[t["file_id"]]


def framework_for(t):
    """mocha, as JSTestCraft ran the generated tests; human tests with their project's own runner (HUMAN_RUNNER)."""
    if t["source"] == "human":
        return HUMAN_RUNNER.get(t["project"], ("mocha", []))
    return "mocha", []


def execute(name, t, code, paths):
    framework, extra = framework_for(t)
    cmd = ["docker", "run", "-i", "--rm", "--name", name, "--network", "none", "--memory", "2g", IMAGE,
           "node", "/opt/run/run_one.mjs", t["project"], destination(t, paths), framework, *extra]
    start = time.time()
    try:
        r = subprocess.run(cmd, input=code.encode("utf-8"), capture_output=True, timeout=OUTER_TIMEOUT)
        out = r.stdout.decode("utf-8", "replace") + r.stderr.decode("utf-8", "replace")
    except subprocess.TimeoutExpired:
        subprocess.run(["docker", "rm", "-f", name], capture_output=True)
        return {"status": "error", "detail": "hang: container stopped from outside", "n_tests": 0, "n_passed": 0,
                "n_failed": 0, "exit_code": ""}, "", round(time.time() - start, 1)
    marker = out.rfind("@@RESULT@@ ")
    if marker < 0:
        return None, out, round(time.time() - start, 1)
    line = out[marker + len("@@RESULT@@ "):].splitlines()[0]
    return json.loads(line), out[:marker], round(time.time() - start, 1)


def pass_a_done():
    sheet = LABELS / "passA_sheet.csv"
    text = sheet.read_bytes().decode("utf-8-sig")
    sep = ";" if text.split("\n")[0].count(";") > text.split("\n")[0].count(",") else ","
    rows = list(csv.DictReader(text.splitlines(), delimiter=sep))
    return bool(rows) and all(labelled_row(r) for r in rows)


def sampled():
    return list(csv.DictReader((RESULTS / "sample.csv").open(encoding="utf-8")))


def run_one(test_id, after_pass_a):
    tests = drawable()
    if test_id not in tests:
        sys.exit("That test_id isn't in tests_index.csv, or it isn't drawable (LLM tests of unmatched functions).")
    if test_id in {r["test_id"] for r in sampled()} and not (after_pass_a and pass_a_done()):
        sys.exit("That test is in the sample, so its result stays hidden until Pass A is finished. Pick another.")
    check_image()
    ctx = contexts([(test_id, "")], tests)[test_id]
    result, log, seconds = execute(f"{STUDY}_one", tests[test_id], ctx["code"], run_paths())
    print(f"--- code that ran ---\n{ctx['code']}\n\n--- output ---\n{log}\n--- result ({seconds} s) ---\n{result}")


def smoke():
    check_image()
    tests = drawable()
    hidden = {r["test_id"] for r in sampled()} if (RESULTS / "sample.csv").exists() else set()
    cells = defaultdict(list)
    for tid, t in tests.items():
        if tid not in hidden and t["pending"] != "1":
            cells[(t["source"], t["project"])].append(tid)
    rng = random.Random(S.seed)
    picks = [(key, rng.choice(sorted(ids))) for key, ids in sorted(cells.items())]
    ctx = contexts([(tid, "") for _, tid in picks], tests)
    paths, out = run_paths(), WORK / "smoke"
    out.mkdir(parents=True, exist_ok=True)
    print(f"One test per source x project, never a sampled one ({len(picks)} runs; logs in {out}):")
    statuses = Counter()
    for n, ((source, project), tid) in enumerate(picks, 1):
        result, log, seconds = execute(f"{STUDY}_smoke_{n}", tests[tid], ctx[tid]["code"], paths)
        (out / f"{source}__{project}.txt").write_text(f"{tid}\n\n{ctx[tid]['code']}\n\n{log[:200000]}",
                                                      encoding="utf-8")
        status = result["status"] if result else "no result"
        statuses[status] += 1
        print(f"  {source:13}{project:20}{status:10}{(result or {}).get('detail', '')[:90]}")
    print("  " + ", ".join(f"{s}: {n}" for s, n in statuses.most_common()))


def run_all():
    check_image()
    tests = drawable()
    items = sampled()
    done = {r["item"]: r["test_id"] for r in csv.DictReader(RUNS.open(encoding="utf-8"))} if RUNS.exists() else {}
    stale = [r["item"] for r in items if done.get(r["item"], r["test_id"]) != r["test_id"]]
    if stale or done.keys() - {r["item"] for r in items}:
        sys.exit(f"Stop: {RUNS} holds results for other tests than {RESULTS / 'sample.csv'} "
                 f"(e.g. items {stale[:5]}). Nothing was run.")
    todo = [r for r in items if r["item"] not in done]
    print(f"{len(done)} done, {len(todo)} to run. Don't open runs.csv or run_logs/ until Pass A is finished.")
    if not todo:
        return
    record_env()
    ctx = contexts([(r["test_id"], "") for r in todo], tests)
    paths, width = run_paths(), 4 if len(items) > 999 else 3
    LOGS.mkdir(parents=True, exist_ok=True)
    new_file = not RUNS.exists()
    broken = 0
    with RUNS.open("a", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, FIELDS)
        if new_file:
            w.writeheader()
        for n, r in enumerate(todo, 1):
            print(f"\r  {n} of {len(todo)}", end="", flush=True)
            result, log, seconds = execute(f"{STUDY}_item_{r['item']}", tests[r["test_id"]],
                                           ctx[r["test_id"]]["code"], paths)
            (LOGS / f"item_{int(r['item']):0{width}}.txt").write_text(log[:200000], encoding="utf-8")
            if result is None:  # Docker itself failed: no result to record for this test
                broken += 1
                if broken == 3:
                    sys.exit(f"\nDocker gave no result 3 times in a row; see {LOGS}. Fix it and run this again: "
                             "finished items are kept.")
                continue
            broken = 0
            w.writerow({"item": r["item"], "test_id": r["test_id"], "seconds": seconds,
                        **{k: result.get(k, "") for k in FIELDS if k not in ("item", "test_id", "seconds")}})
            fh.flush()
    rows = list(csv.DictReader(RUNS.open(encoding="utf-8")))
    print(f"\n{len(rows)} of {len(items)} items have a result; "
          f"{sum(x['status'] == 'cant_run' for x in rows)} couldn't run. -> {RUNS} (don't open it yet)")


def summary(force):
    if not force and not pass_a_done():
        sys.exit("Pass A isn't finished (some rows have no minutes), so the results stay hidden.")
    key = {r["item"]: r for r in sampled()}
    rows = list(csv.DictReader(RUNS.open(encoding="utf-8")))
    statuses = ["pass", "fail", "error", "cant_run", "pending"]
    table = defaultdict(Counter)
    for r in rows:
        k = key[r["item"]]
        table[k["source"]][r["status"]] += 1
    print(f"{'source':14}" + "".join(f"{s:>10}" for s in statuses) + f"{'n':>6}")
    for source in sorted(table):
        print(f"{source:14}" + "".join(f"{table[source][s]:10}" for s in statuses) + f"{sum(table[source].values()):6}")
    for label, part in (("all sampled", rows), ("random only", [r for r in rows if key[r["item"]]["drawn_for"] == "random"])):
        ran = sum(r["status"] != "cant_run" for r in part)
        print(f"{label}: {ran} of {len(part)} could run = {ran / len(part):.0%} (step-0 criterion: at least 80%)")
    print("Couldn't run, by reason:")
    for detail, n in Counter(r["detail"] for r in rows if r["status"] == "cant_run").most_common(15):
        print(f"  {n:4}  {detail}")


def main():
    ap = argparse.ArgumentParser(description="Step 7: run the sampled tests in Docker (the study comes from STUDY).")
    ap.add_argument("step", choices=["freeze", "build", "smoke", "one", "all", "summary"])
    ap.add_argument("test_id", nargs="?", help="for `one`")
    ap.add_argument("--dataset", help="for `freeze`: JSTestCraft's dataset/dataset/dataset folder")
    ap.add_argument("--after-pass-a", action="store_true", help="for `one`: allow a sampled test once Pass A is finished")
    ap.add_argument("--force", action="store_true", help="for `summary`: show it although some rows have no minutes")
    args = ap.parse_args()
    if args.step == "freeze":
        if not args.dataset:
            sys.exit("freeze needs --dataset <JSTestCraft's dataset/dataset/dataset folder>")
        freeze(args.dataset)
    elif args.step == "build":
        build()
    elif args.step == "smoke":
        smoke()
    elif args.step == "one":
        if not args.test_id:
            sys.exit("usage: python scripts/run_tests.py one <test_id>")
        run_one(args.test_id, args.after_pass_a)
    elif args.step == "all":
        run_all()
    else:
        summary(args.force)


if __name__ == "__main__":
    main()
