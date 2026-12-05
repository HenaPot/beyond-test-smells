#!/usr/bin/env python3
"""
Step 3b: copy check, each LLM test against the project's human tests -> output/<study>/leakage_overlap.csv.
Usage: python scripts/leakage_overlap.py
"""
import csv, json, re
from collections import defaultdict

from config import MANIFEST, RESULTS, RAW_TESTPILOT
from import_external import TP_PROJECTS

TOKEN = re.compile(r"""
    (?P<str>'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)
  | (?P<comment>//[^\n]*|/\*.*?\*/)
  | (?P<num>\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)
  | (?P<word>[A-Za-z_$][\w$]*)
  | (?P<punct>\S)
""", re.S | re.X)
TRIVIAL = {"true", "false", "null", "undefined"}
N = 4  # tokens per shingle


def tokens(code):
    out, values = [], set()
    for m in TOKEN.finditer(code):
        kind, text = m.lastgroup, m.group()
        if kind == "comment":
            continue
        out.append(text)
        if kind == "str" and len(text) > 3:
            values.add(text[1:-1])
        elif kind == "num" and abs(float(text)) > 2:
            values.add(text)
    return out, values - TRIVIAL


def shingles(toks):
    return {tuple(toks[i:i + N]) for i in range(max(1, len(toks) - N + 1))}


def jaccard(a, b):
    return len(a & b) / len(a | b) if a | b else 0.0


def name_words(name):
    return set(re.findall(r"[a-z0-9]+", name.lower()))


def load_snippets():
    """(project, function name) -> shingle sets of TestPilot's usage snippets for it."""
    out = {}
    for short, proj in TP_PROJECTS.items():
        f = RAW_TESTPILOT / f"out-{short}" / "snippetMap.json"
        if f.exists():
            for name, snippets in json.loads(f.read_text(encoding="utf-8")):
                out[(proj, name)] = [shingles(tokens(s)[0]) for s in snippets]
    return out


def load_tests():
    manifest = {m["file_id"]: m for m in json.loads(MANIFEST.read_text(encoding="utf-8"))}
    lines_of, tests = {}, []
    for r in csv.DictReader((RESULTS / "tests_index.csv").open(encoding="utf-8")):
        fid = r["file_id"]
        if fid not in lines_of:
            with open(manifest[fid]["path"], encoding="utf-8", errors="replace") as fh:
                lines_of[fid] = fh.read().splitlines()
        code = "\n".join(lines_of[fid][int(r["start_line"]) - 1:int(r["end_line"])])
        toks, values = tokens(code)
        tests.append({**r, "module": manifest[fid]["module"], "sh": shingles(toks), "values": values,
                      "words": name_words(r["test_name"])})
    return tests


def main():
    tests = load_tests()
    snippets = load_snippets()
    human = defaultdict(list)
    for t in tests:
        if t["source"] == "human":
            human[t["project"]].append(t)

    rows = []
    for t in tests:
        if t["source"] == "human" or not human[t["project"]]:
            continue
        best = max(human[t["project"]], key=lambda h: jaccard(t["sh"], h["sh"]))
        best_name = max(human[t["project"]], key=lambda h: jaccard(t["words"], h["words"]))
        shared = sorted(t["values"] & best["values"])
        snippet_sim = ""
        if t["source"] == "testpilot":
            # TestPilot's module is the access path; the snippet map is keyed by its last part
            sn = snippets.get((t["project"], t["module"].split(".")[-1] if "." in t["module"] else t["module"]))
            if sn:
                snippet_sim = round(max(jaccard(t["sh"], s) for s in sn), 3)
        rows.append({
            "test_id": t["test_id"], "source": t["source"], "project": t["project"], "target": t["target"],
            "human_match": best["test_id"],
            "code_sim": round(jaccard(t["sh"], best["sh"]), 3),
            "name_sim": round(jaccard(t["words"], best["words"]), 3),
            "shared_values": len(shared),
            "shared_examples": " | ".join(v[:40] for v in shared[:5]),
            "best_name_match": best_name["test_id"],
            "best_name_sim": round(jaccard(t["words"], best_name["words"]), 3),
            "snippet_sim": snippet_sim,
        })
    rows.sort(key=lambda r: -r["code_sim"])

    with (RESULTS / "leakage_overlap.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)

    bins = [0.2, 0.4, 0.6, 0.8, 1.01]
    print("code_sim     " + "  ".join(f"<{b:.1f}" if b < 1 else "<=1.0" for b in bins))
    for source in sorted({r["source"] for r in rows}):
        sims = [r["code_sim"] for r in rows if r["source"] == source]
        counts = [sum(lo <= s < hi for s in sims) for lo, hi in zip([0] + bins, bins)]
        print(f"{source:12} " + "  ".join(f"{c:4}" for c in counts) + f"   ({len(sims)} tests)")
    print(f"{len(rows)} LLM tests -> {RESULTS / 'leakage_overlap.csv'} (most similar first)")


if __name__ == "__main__":
    main()
