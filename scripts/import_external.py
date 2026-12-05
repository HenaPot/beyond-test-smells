#!/usr/bin/env python3
"""
Step 3a: copy every test file (JSTestCraft, TestPilot, human, single prompt) into output/corpus/<study>/.
Usage: python scripts/import_external.py
"""
import csv, json, re, sys
from pathlib import Path

from config import (CORPUS_TESTS as EXT, CORPUS_INDEX, MANIFEST, RAW_HUMAN, RAW_JSTESTCRAFT,
                    RAW_SINGLE, RAW_TESTPILOT)

TEST_EXTS = {".js", ".cjs", ".mjs", ".ts"}

TP_PROJECTS = {
    "bluebird": "bluebird", "com": "commander.js", "dir": "node-dir",
    "dirty": "node-dirty", "eslint": "eslint", "express": "express",
    "fs": "node-fs-extra", "geo": "node-geo-point", "grace": "node-graceful-fs",
    "image": "image-downloader", "jsonfile": "node-jsonfile", "jszip": "jszip",
    "plural": "plural", "pull": "pull-stream", "q": "q", "uneval": "node-uneval",
    "url": "crawler-url-parser",
}

HUMAN = {
    "commander.js": ("jest", ["*"]),
    "github-readme-stats": ("jest", ["*"]),
    "crawler-url-parser": ("mocha", ["*"]),
    "image-downloader": ("mocha", ["*"]),
    "node-dir": ("mocha", ["*"]),
    "bluebird": ("mocha", ["test/mocha/*.js"]),                    # tools/test.js
    "eslint": ("mocha", ["tests/bin/**/*.js", "tests/conf/**/*.js",
                         "tests/lib/**/*.js", "tests/tools/**/*.js"]),  # Makefile.js TEST_FILES
    "express": ("mocha", ["test/*.js", "test/acceptance/*.js"]),
    "jszip": ("qunit", ["test/asserts/*.js"]),                     # scripts.test-node
    "node-dirty": ("mocha", ["test/test-*.js"]),
    "node-fs-extra": ("mocha", ["lib/**/*.test.js", "test.mjs"]),  # test.js (klaw) + unit-esm
    "node-geo-point": ("mocha", ["src/*.spec.ts"]),
    "node-graceful-fs": ("tap", ["test/*.js"]),                    # spawned by test.js
    "node-jsonfile": ("mocha", ["test/*.js"]),                     # mocha default spec
    "node-uneval": ("tap", ["test.js"]),
    "plural": ("mocha", ["test.js"]),
    "pull-stream": ("tape", ["test/*.js"]),
    "q": ("jasmine", ["spec/*-spec.js"]),                          # jasmine-node spec
    "yo": ("mocha", ["test/*.js"]),                                # esmocha default spec
}
HUMAN_FLAT = {"commander.js": "tests/", "github-readme-stats": "tests/", "crawler-url-parser": "test/",
              "image-downloader": "test/", "node-dir": "test/"}


def lang_for(path):
    return "typescript" if Path(path).suffix == ".ts" else "javascript"


def entry(source, proj, module, dest, framework, strategy, **more):
    return {
        "file_id": f"{source}__{proj}__{dest.name}",
        "path": str(dest),
        "source": source,
        "project": proj,
        "module": module,
        "framework": framework,
        "aromadr_lang": lang_for(dest),
        "strategy": strategy,
        "run": "",
        **more,
    }


NULL_SNIPPET = re.compile(r"(code snippet|provided code|code provided)[^.\n]{0,40}\b(null|empty|not provided|missing)", re.I)


def import_jstestcraft():
    items, skipped = [], 0
    for proj_dir in sorted(p for p in RAW_JSTESTCRAFT.iterdir() if p.is_dir()):
        tdir = proj_dir / "test"
        if not tdir.is_dir():
            continue
        for f in sorted(tdir.rglob("*")):
            if not f.is_file() or f.suffix not in TEST_EXTS:
                continue
            if f.stat().st_size == 0:
                skipped += 1
                continue
            rel = f.relative_to(tdir)
            dest = EXT / "jstestcraft" / proj_dir.name / "__".join(rel.parts)
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(f.read_bytes())
            module = rel.name.split(".test.")[0]
            null = NULL_SNIPPET.search(open(dest, encoding="utf-8", errors="replace").read())
            items.append(entry("jstestcraft", proj_dir.name, module, dest, "mocha", "agent",
                               null_snippet=int(bool(null)), run_path="test/" + rel.as_posix()))
    print(f"jstestcraft: {len(items)} files ({skipped} empty skipped)")
    return items


STATUS_RE = re.compile(
    r'"testName":\s*"(test_\d+\.js)",\s*"api":\s*"([^"]*)".*?"status":\s*"([A-Z]+)"'
    r'(?:,\s*"err":\s*\{\s*"message":\s*"((?:\\.|[^"\\]){0,300}))?',
    re.S)
ORIGINS = ["base", "refined", "retry"]


def failure_kind(err):
    message = err.get("message", "") if isinstance(err, dict) else str(err or "")
    code = err.get("code", "") if isinstance(err, dict) else ""
    if not message and not code:
        return ""
    if "Cannot find module 'mocha'" in message:
        return "mocha not found"
    if "Cannot find module" in message:
        return "other module not found"
    if code == "ERR_ASSERTION" or re.search(r"AssertionError|Expected values to be|evaluated to a falsy value", message):
        return "assertion"
    if code == "ERR_MOCHA_TIMEOUT" or re.search(r"Timeout of \d+ms", message):
        return "timeout"
    return "other error"


def prompt_origin(provenance):
    refiners = {p.get("refiner") for p in provenance}
    if not refiners:
        return "base"
    return "retry" if refiners == {"RetryWithError"} else "refined"


def testpilot_report(out_dir):
    """testName -> (api, status, failure kind). Falls back to regex for truncated report.json (bluebird)."""
    raw = (out_dir / "report.json").read_text(encoding="utf-8", errors="replace")
    try:
        return {t["testName"]: (t.get("api", ""), t.get("status", ""), failure_kind(t.get("err")))
                for t in json.loads(raw)["tests"]}, True
    except json.JSONDecodeError:
        return {m.group(1): (m.group(2), m.group(3), failure_kind(m.group(4)))
                for m in STATUS_RE.finditer(raw)}, False


def import_testpilot():
    items, meta = [], {}
    for short, proj in TP_PROJECTS.items():
        d = RAW_TESTPILOT / f"out-{short}"
        prompts = json.loads((d / "prompts.json").read_text(encoding="utf-8"))["prompts"]
        report, report_ok = testpilot_report(d)
        seen, origin = {}, {}
        for p in prompts:
            rank = ORIGINS.index(prompt_origin(p["provenance"]))
            for comp, test in zip(p["completions"], p["tests"]):
                origin[test] = min(origin.get(test, rank), rank)
                if test in seen:
                    if seen[test] != comp:
                        print(f"  WARN {short}/{test}: differing sources", file=sys.stderr)
                    continue
                seen[test] = comp
        for test, src in sorted(seen.items(), key=lambda kv: int(kv[0][5:-3])):
            dest = EXT / "testpilot" / proj / test
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(src, encoding="utf-8")
            api, status, error = report.get(test, ("", "", ""))
            items.append(entry("testpilot", proj, api, dest, "mocha", "feedback_loop", tp_status=status,
                               tp_origin=ORIGINS[origin[test]],
                               tp_error=error or ("other error" if status == "FAILED" else ""), run_path="test/" + test))
            meta[items[-1]["file_id"]] = {"status": status, "report_ok": report_ok}
        print(f"testpilot/{proj}: {len(seen)} tests (report.json parsed={report_ok})")
    return items, meta


# data/single_prompt/<variant>/ -> source name (one source per prompt, pre-registered)
SINGLE = {"plain": "single_plain", "step_by_step": "single_step"}


def import_single_prompt():
    items = []
    if not RAW_SINGLE.is_dir():
        print(f"{RAW_SINGLE.name}: not generated yet (generate_single_prompt.py), skipped")
        return items
    for variant, source in SINGLE.items():
        for f in sorted((RAW_SINGLE / variant).glob("*/*.test.js")):
            dest = EXT / source / f.parent.name / f.name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(f.read_bytes())
            record = f.with_name(f.name.split(".test.")[0] + ".json")
            module = (json.loads(record.read_text(encoding="utf-8"))["target"] if record.exists()
                      else f.name.split(".test.")[0])
            items.append(entry(source, f.parent.name, module, dest, "mocha", "single_prompt",
                               run_path="test/" + f.name))
        print(f"{source}: {sum(it['source'] == source for it in items)} files")
    return items


def import_human():
    items = []
    for proj, (fw, globs) in HUMAN.items():
        root = RAW_HUMAN / proj
        files = sorted({f for g in globs for f in root.glob(g) if f.is_file()})
        for f in files:
            dest = EXT / "human" / proj / "__".join(f.relative_to(root).parts)
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(f.read_bytes())
            items.append(entry("human", proj, f.name.split(".")[0], dest, fw, "",
                               run_path=HUMAN_FLAT.get(proj, "") + f.relative_to(root).as_posix()))
        print(f"human/{proj}: {len(files)} files")
    return items


def main():
    items = import_jstestcraft()
    tp_items, tp_meta = import_testpilot()
    items += tp_items
    items += import_single_prompt()
    items += import_human()

    out = MANIFEST
    out.write_text(json.dumps(items, indent=2))

    with CORPUS_INDEX.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["file_id", "source", "project", "module", "framework",
                    "tp_status", "tp_report_ok"])
        for it in items:
            m = tp_meta.get(it["file_id"], {})
            w.writerow([it["file_id"], it["source"], it["project"], it["module"],
                        it["framework"], m.get("status", ""), m.get("report_ok", "")])
    print(f"corpus: {len(items)} files -> {out}")


if __name__ == "__main__":
    main()
