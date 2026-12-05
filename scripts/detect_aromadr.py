#!/usr/bin/env python3
"""
AromaDr driver: sends test files to a running AromaDr container and writes its smells.
Usage: python scripts/detect_aromadr.py <manifest.json> <out.csv> [--base-url URL] [--flags flags.csv] | --self-test
"""
import sys, json, csv, argparse, urllib.request, urllib.error
from collections import Counter
from pathlib import Path

AROMADR_SMELLS = ["AssertionRoulette", "ConditionalTest", "DuplicateAssert", "EmptyTest",
                  "ExceptionHandling", "IgnoredTest", "MagicNumberTest", "RedundantPrint",
                  "SleepyTest", "UnknownTest"]

OUT_FIELDS = ["file_id", "source", "project", "module", "framework", "strategy", "run",
              "tool", "smell_type", "smell_count", "it_count", "describe_count",
              "parse_ok", "note"]


def parse_aromadr_response(resp):
    """resp = parsed JSON from /file-test-smells/detect."""
    suites = resp.get("testSuites", []) or []
    counts = Counter()
    n_methods = 0
    for s in suites:
        for t in (s.get("tests", []) or []):
            n_methods += 1
            for sm in (t.get("testSmells", []) or []):
                name = sm.get("name")
                if name:
                    counts[name] += 1
    return dict(counts), n_methods, len(suites)


FLAG_FIELDS = ["file_id", "tool", "smell_type", "start_line", "end_line"]


def flags_of(resp):
    """Every flag in a /file-test-smells/detect response as (smell, start_line, end_line)."""
    return [(sm.get("name"), sm.get("startLine", ""), sm.get("endLine", ""))
            for s in resp.get("testSuites", []) or [] for t in (s.get("tests", []) or [])
            for sm in (t.get("testSmells", []) or []) if sm.get("name")]


def rows_for_file(meta, counts, n_methods, n_suites, parse_ok=True, note=""):
    rows = []
    for smell in AROMADR_SMELLS:
        rows.append({
            "file_id": meta["file_id"], "source": meta["source"], "project": meta["project"],
            "module": meta["module"], "framework": meta["framework"],
            "strategy": meta.get("strategy", ""), "run": meta.get("run", ""),
            "tool": "aromadr", "smell_type": smell, "smell_count": counts.get(smell, 0),
            "it_count": n_methods, "describe_count": n_suites,
            "parse_ok": parse_ok, "note": note,
        })
    return rows


def detect_file(base_url, meta, code):
    payload = json.dumps({
        "language": meta.get("aromadr_lang", "javascript"),
        "framework": "jest",
        "testFileContent": code,
    }).encode()
    req = urllib.request.Request(base_url.rstrip("/") + "/file-test-smells/detect",
                                 data=payload, headers={"content-type": "application/json"},
                                 method="POST")
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read())


def run(manifest_path, out_path, base_url, flags_path=None, tool="aromadr"):
    items = json.loads(Path(manifest_path).read_text(encoding="utf-8"))
    all_rows, flag_rows, ok, fail, down = [], [], 0, 0, 0
    for n, meta in enumerate(items, 1):
        if len(items) > 100 and n % 100 == 0:
            print(f"\r  {n} of {len(items)} files", end="", flush=True)
        code = Path(meta["path"]).read_text(encoding="utf-8", errors="ignore")
        try:
            resp = detect_file(base_url, meta, code)
            counts, nm, ns = parse_aromadr_response(resp)
            all_rows += rows_for_file(meta, counts, nm, ns)
            flag_rows += [[meta["file_id"], tool, *f] for f in flags_of(resp)]
            ok += 1
            down = 0
        except urllib.error.URLError as e:
            all_rows += rows_for_file(meta, {}, 0, 0, parse_ok=False,
                                      note=f"conn_error:{getattr(e,'reason',e)}")
            fail += 1
            down += 1
            if down == 20 and ok:
                sys.exit(f"\nAromaDr stopped answering after file {n} of {len(items)} (20 connection errors in a row). "
                         "Nothing was written; restart the step.")
        except Exception as e:
            all_rows += rows_for_file(meta, {}, 0, 0, parse_ok=False,
                                      note=f"{type(e).__name__}:{e}")
            fail += 1
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=OUT_FIELDS)
        w.writeheader()
        w.writerows(all_rows)
    if flags_path:
        with open(flags_path, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(FLAG_FIELDS)
            w.writerows(flag_rows)
    print(f"{chr(13) if len(items) > 100 else ''}AromaDr: {ok} files OK, {fail} failed -> {out_path}")
    if fail and ok == 0:
        print("  (Is the AromaDr container running and reachable at", base_url, "?)")


def self_test():
    """Validate the parser against a schema-accurate synthetic response."""
    fake = {
        "testFileAST": {"type": "File"},
        "testSuites": [
            {"testSuite": {"name": "suite A", "tests": []},
             "tests": [
                 {"test": {"name": "t1"}, "testSmells": [
                     {"name": "MagicNumberTest", "startLine": 5, "startColumn": 1, "endLine": 5, "endColumn": 9},
                     {"name": "AssertionRoulette", "startLine": 6, "startColumn": 1, "endLine": 8, "endColumn": 2}]},
                 {"test": {"name": "t2"}, "testSmells": [
                     {"name": "MagicNumberTest", "startLine": 12, "startColumn": 1, "endLine": 12, "endColumn": 9}]},
             ]},
            {"testSuite": {"name": "suite B", "tests": []},
             "tests": [
                 {"test": {"name": "t3"}, "testSmells": []}]},
        ],
    }
    counts, nm, ns = parse_aromadr_response(fake)
    meta = {"file_id": "demo", "source": "llm", "project": "p", "module": "m",
            "framework": "jest", "strategy": "zero_shot", "run": "1"}
    rows = rows_for_file(meta, counts, nm, ns)
    assert counts == {"MagicNumberTest": 2, "AssertionRoulette": 1}, counts
    assert nm == 3, nm
    assert ns == 2, ns
    assert len(rows) == len(AROMADR_SMELLS)
    mn = next(r for r in rows if r["smell_type"] == "MagicNumberTest")
    assert mn["smell_count"] == 2 and mn["it_count"] == 3 and mn["describe_count"] == 2
    empty = next(r for r in rows if r["smell_type"] == "EmptyTest")
    assert empty["smell_count"] == 0
    assert flags_of(fake) == [("MagicNumberTest", 5, 5), ("AssertionRoulette", 6, 8), ("MagicNumberTest", 12, 12)]
    print("AromaDr parser self-test PASSED:")
    print(f"  parsed {nm} test methods across {ns} suites; counts={counts}")
    print(f"  emitted {len(rows)} rows (one per AromaDr smell type), 0s filled correctly.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("manifest", nargs="?")
    ap.add_argument("out", nargs="?")
    ap.add_argument("--base-url", default="http://localhost:3000")
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--flags", help="also write one row per flag with its lines")
    args = ap.parse_args()
    if args.self_test:
        self_test()
        return
    if not args.manifest or not args.out:
        ap.error("provide <manifest.json> <out.csv>, or --self-test")
    run(args.manifest, args.out, args.base_url, args.flags)


if __name__ == "__main__":
    main()
