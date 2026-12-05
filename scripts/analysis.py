#!/usr/bin/env python3
"""
Step 8: all result tables -> output/<study>/analysis.md.
Usage: python scripts/analysis.py [--out FILE]
"""
import argparse, csv, json, math, statistics, sys
from collections import Counter, defaultdict
from pathlib import Path

from category_map import item_categories, saturation, wordings
from config import (BASE, CATEGORY_SMELLS, HUMAN_STYLE, LABELS, MANIFEST, RESULTS, S, STUDY, TO_CHECKLIST,
                    in_frame)

SOURCES = ["human", "single_plain", "single_step", "testpilot", "jstestcraft"]
LLM = SOURCES[1:]
VERSIONS = ["original", "patched"]
SMELLS = ["assertion_roulette", "eager_test", "magic_number", "conditional_test_logic", "exception_handling",
          "sensitive_equality", "real_files_or_network", "indirect_testing", "sleepy_test", "duplicate_assert",
          "general_fixture", "no_assertion"]
NOT_TESTING = ["does_not_test_project", "own_copy_of_project_code", "empty_test"]
STYLES = ["mocha-assert", "tape", "chai", "jest"]
RARE = "rare categories (any)"
LABELS_REL = LABELS.relative_to(BASE).as_posix()


def read(path):
    return list(csv.DictReader(path.open(encoding="utf-8")))


def pct(a, b):
    return "—" if not b else f"{100 * a / b:.0f}%"


def ratio(a, b):
    return "—" if not b else f"{a / b:.2f}"


def wilson(a, b, z=1.96):
    p = a / b
    centre = (p + z * z / (2 * b)) / (1 + z * z / b)
    half = z * math.sqrt(p * (1 - p) / b + z * z / (4 * b * b)) / (1 + z * z / b)
    return max(0.0, centre - half), min(1.0, centre + half)


def frac(a, b):
    if S.intervals and b:
        lo, hi = wilson(a, b)
        return f"{a}/{b} ({pct(a, b)}; {100 * lo:.0f}–{100 * hi:.0f}%)"
    return f"{a}/{b} ({pct(a, b)})"


def table(head, rows):
    out = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    out += ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]
    return "\n".join(out)


def scores(tp, fp, fn, tn):
    p = tp / (tp + fp) if tp + fp else None
    r = tp / (tp + fn) if tp + fn else None
    f1 = 2 * p * r / (p + r) if p is not None and r is not None and p + r else None
    far = fp / (fp + tn) if fp + tn else None
    out = ["—" if x is None else f"{x:.2f}" for x in (p, r, far, f1)]
    if S.intervals:
        for k, (a, b) in enumerate([(tp, tp + fp), (tp, tp + fn)]):
            if b:
                lo, hi = wilson(a, b)
                out[k] += f" [{lo:.2f}–{hi:.2f}]"
    return out


def kappa(a, b):
    n = len(a)
    if not n:
        return "—", "—"
    po = sum(x == y for x, y in zip(a, b)) / n
    pa, pb = sum(a) / n, sum(b) / n
    pe = pa * pb + (1 - pa) * (1 - pb)
    if pe == 1:
        return f"{po:.2f}", "—"
    k = (po - pe) / (1 - pe)
    if not S.intervals:
        return f"{po:.2f}", f"{k:.2f}"
    se = math.sqrt(po * (1 - po) / (n * (1 - pe) ** 2))
    return f"{po:.2f}", f"{k:.2f} [{max(-1, k - 1.96 * se):.2f}–{min(1, k + 1.96 * se):.2f}]"


def mcnemar(b, c):
    n = b + c
    if not n:
        return None
    return min(1.0, 2 * sum(math.comb(n, i) for i in range(min(b, c) + 1)) / 2 ** n)


def holm(ps):
    order = sorted((p, i) for i, p in enumerate(ps) if p is not None)
    out, running = [None] * len(ps), 0.0
    for rank, (p, i) in enumerate(order):
        running = max(running, min(1.0, (len(order) - rank) * p))
        out[i] = running
    return out


def style_of(src, project, framework):
    """The test style: all LLM tests are Mocha + Node assert; the human suites use their project's own."""
    if framework == "tape":
        return "tape"
    if src == "human":
        return HUMAN_STYLE.get(project, "mocha-assert")
    return "mocha-assert"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(RESULTS / "analysis.md"))
    ap.add_argument("--preliminary", action="store_true")
    args = ap.parse_args()
    out_path = args.out

    sample = {int(r["item"]): r for r in read(RESULTS / "sample.csv")}
    pass_a = {int(r["item"]): r for r in read(LABELS / "passA_sheet.csv")}
    pass_b = read(LABELS / "passB_sheet.csv")
    runs = {int(r["item"]): r for r in read(RESULTS / "runs.csv")}
    tests = {r["test_id"]: r for r in read(RESULTS / "tests_index.csv")}
    second = {int(r["item"]): r for r in read(LABELS / "second_rater_labels.csv")}
    wording_map = {r["wording"]: r["category"] for r in read(LABELS / "category_map.csv")}
    consensus_path = LABELS / "consensus.csv"
    if args.preliminary:
        consensus_all = read(consensus_path) if S.consensus and consensus_path.exists() else []
        consensus = [r for r in consensus_all if r["consensus"] in ("y", "n")]
    else:
        consensus = read(consensus_path) if S.consensus else []
    unmapped = sorted({w for r in pass_a.values() for w in wordings(r)} - wording_map.keys())
    if unmapped:
        sys.exit(f"{len(unmapped)} Pass A wordings are not in {LABELS_REL}/category_map.csv, e.g. {unmapped[:3]}. "
                 f"Run: python scripts/run_all.py --study {STUDY} --from category-map")
    items = sorted(sample)
    random_items = [i for i in items if sample[i]["drawn_for"] == "random"]

    # per test: which detector smells flag it, per version
    flags = defaultdict(lambda: defaultdict(set))       # test_id -> version -> {(det, smell)}
    file_flags = defaultdict(lambda: defaultdict(set))  # file_id -> version -> {(det, smell)}
    n_flags, n_outside = Counter(), Counter()
    for r in read(RESULTS / "detector_by_test.csv"):
        if int(r["count"]) > 0:
            key = (r["detector"], r["smell"])
            file_flags[r["file_id"]][r["version"]].add(key)
            n_flags[key + (r["version"],)] += int(r["count"])
            if r["test_id"]:
                flags[r["test_id"]][r["version"]].add(key)
            else:
                n_outside[key + (r["version"],)] += int(r["count"])

    def flagged(i, version):
        return flags[sample[i]["test_id"]][version]

    unsure = Counter()
    own_cats = {i: item_categories(pass_a[i], wording_map, unsure) for i in items}
    final = {(i, s_): pass_a[i][s_] for i in items for s_ in SMELLS}
    cats = {i: set(own_cats[i]) for i in items}
    for r in consensus:
        i, label = int(r["item"]), r["label"]
        if label in SMELLS:
            final[(i, label)] = r["consensus"]
        elif r["consensus"] == "y":
            cats[i].add(label)
        else:
            cats[i].discard(label)
    all_cats = sorted({c for cs in cats.values() for c in cs}, key=lambda c: (-sum(c in cats[i] for i in items), c))
    rare = {c for c in all_cats if S.rare_below and sum(c in cats[i] for i in random_items) < S.rare_below * len(random_items)}
    common = [c for c in all_cats if c not in rare]
    shown = common + ([RARE] if rare else [])

    def has(i, c):
        return bool(cats[i] & rare) if c == RARE else c in cats[i]

    def smells_for(i, c):
        names = cats[i] & rare if c == RARE else {c}
        return {s for x in names for s in CATEGORY_SMELLS.get(x, [])}

    rare_note = ("\n\nRare categories (in fewer than {:.0%} of the random tests), grouped in the row \"{}\": ".format(
        S.rare_below, RARE) + ", ".join(f"{c} ({sum(c in cats[i] for i in random_items)})" for c in sorted(rare))
        + "." if rare else "")
    src = {i: sample[i]["source"] for i in items}
    style = {i: style_of(src[i], sample[i]["project"], tests[sample[i]["test_id"]]["framework"]) for i in items}
    styles = STYLES + sorted(set(style.values()) - set(STYLES))
    by_src = {s: [i for i in random_items if src[i] == s] for s in SOURCES}
    yes = lambda i, col: final[(i, col)] == "y"
    title = "Pilot analysis" if STUDY == "pilot" else "Full study analysis"
    out = [f"# {title}\n\nWritten by `scripts/analysis.py`. {len(items)} items: {len(random_items)} "
           f"random, {len(items) - len(random_items)} flagged extras. How often something occurs uses the random "
           f"items only; precision also uses the extras."
           + (" Pilot numbers show direction, not final values." if STUDY == "pilot" else
              " Shares come with a 95% Wilson interval, recall and precision with it in brackets; kappa with a 95% "
              "interval (standard error after Cohen 1960).")]
    if unsure:
        out.append(f"Category wordings marked `(?)` in `{LABELS_REL}/category_map.csv` are counted as that category: "
                   + ", ".join(f"{c} ({n})" for c, n in sorted(unsure.items())) + ".")
    if args.preliminary:
        marked = sum(r.get("real_sample", "") == "1" for r in pass_b)
        judged_n = sum(bool(r["real_problem"].strip()) for r in pass_b)
        out.append("**Preliminary**: the labels as they are now, not final results. "
                   + (f"Consensus: {len(consensus)} of {len(consensus_all)} disagreements on the {len(second)} "
                      f"double-labelled items agreed; elsewhere the first rater's labels are used. "
                      if consensus_path.exists() else
                      f"Consensus on the {len(second)} double-labelled items not done yet; the first rater's labels "
                      f"are used throughout. " if S.consensus else "")
                   + f"Pass B: `present` filled for {sum(r['present'] in ('y', 'n') for r in pass_b)} of {len(pass_b)} "
                   f"flags; {marked} flags marked for the real-problem sample, {judged_n} judged.")
    if S.consensus and not args.preliminary:
        changed = sum(1 for r in consensus if r["consensus"] != r["first_rater"])
        out.append(f"Labels: the first rater's, except on the {len(second)} items both raters labelled, where every "
                   f"disagreement ({len(consensus)}) was settled by consensus (`{LABELS_REL}/consensus.csv`); "
                   f"{changed} of them changed the first rater's label. Agreement is reported on the independent labels.")

    # ---- step-0 criteria
    if STUDY == "pilot":
        occurring_none = [c for c in all_cats if c not in CATEGORY_SMELLS]
        runnable = sum(runs[i]["status"] != "cant_run" for i in items)
        minutes = [int(pass_a[i]["minutes"]) for i in items]
        out.append("## Step-0 criteria\n" + table(["criterion", "result", "met"], [
            ["at least 3 problem categories no smell covers", f"{len(occurring_none)} occur", "yes" if len(occurring_none) >= 3 else "no"],
            ["at least 80% of sampled tests can run", frac(runnable, len(items)), "yes" if runnable >= 0.8 * len(items) else "no"],
            ["at most 5 minutes labelling per test", f"mean {statistics.mean(minutes):.1f}, max {max(minutes)}",
             "yes" if max(minutes) <= 5 else "no"],
        ]))
    minutes = [int(pass_a[i]["minutes"]) for i in items if pass_a[i]["minutes"].strip()]

    # ---- RQ1.1 problems per source
    head = ["category"] + [f"{s} (n={len(by_src[s])})" for s in SOURCES] + [f"all LLM (n={sum(len(by_src[s]) for s in LLM)})"]
    llm_items = [i for s in LLM for i in by_src[s]]
    rows = []
    for c in shown:
        rows.append([c] + [frac(sum(has(i, c) for i in by_src[s]), len(by_src[s])) for s in SOURCES]
                    + [frac(sum(has(i, c) for i in llm_items), len(llm_items))])
    rows.append(["**any problem**"] + [frac(sum(bool(cats[i]) for i in by_src[s]), len(by_src[s])) for s in SOURCES]
                + [frac(sum(bool(cats[i]) for i in llm_items), len(llm_items))])
    rows.append(["**categories per test (mean)**"] + [f"{statistics.mean(len(cats[i]) for i in by_src[s]):.2f}" if by_src[s] else "—" for s in SOURCES]
                + [f"{statistics.mean(len(cats[i]) for i in llm_items):.2f}"])
    out.append("## RQ1.1 Problems per source\nShare of random tests with each problem category (the Pass A "
               f"problems, mapped by `{LABELS_REL}/category_map.csv`).\n\n" + table(head, rows) + rare_note)
    rows = [[s_] + [frac(sum(yes(i, s_) for i in by_src[s]), len(by_src[s])) for s in SOURCES]
            + [frac(sum(yes(i, s_) for i in llm_items), len(llm_items))] for s_ in SMELLS]
    out.append("Smells on the Pass A checklist, per source (random tests).\n\n" + table(["smell"] + head[1:], rows))

    # ---- RQ1.2 problems mostly in LLM or mostly in human tests
    humans = by_src["human"]
    rows = []
    for c in shown:
        h, l = sum(has(i, c) for i in humans), sum(has(i, c) for i in llm_items)
        cover = "see the list below" if c == RARE else ", ".join(f"{d} {s}" for d, s in CATEGORY_SMELLS.get(c, [])) or "none"
        rows.append([c, cover, frac(h, len(humans)), frac(l, len(llm_items)),
                     "only in LLM tests" if l and not h else ("only in human tests" if h and not l else "")])
    out.append("## RQ1.2 Which problems occur mostly in LLM tests, and which mostly in human tests\nHuman vs LLM share per category (random tests); "
               "`none` = no detector smell covers it.\n\n"
               + table(["category", "matching smell", "human", "LLM", "note"], rows) + rare_note)

    # ---- RQ1.3 recall / precision per category, and problems no detector flags
    rows, none_rows = [], []
    for c in common:
        n_rand = sum(c in cats[i] for i in random_items)
        if c not in CATEGORY_SMELLS:
            none_rows.append([c, n_rand, sum(c in cats[i] for i in items)])
            continue
        row = [c, n_rand]
        for v in VERSIONS:
            hit = lambda i: bool(set(CATEGORY_SMELLS[c]) & flagged(i, v))
            tp = sum(c in cats[i] and hit(i) for i in random_items)
            fn = sum(c in cats[i] and not hit(i) for i in random_items)
            fp_r = sum(c not in cats[i] and hit(i) for i in random_items)
            tn = sum(c not in cats[i] and not hit(i) for i in random_items)
            tp_all = sum(c in cats[i] and hit(i) for i in items)
            fp_all = sum(c not in cats[i] and hit(i) for i in items)
            p = scores(tp_all, fp_all, 0, 0)[0]
            _, r, far, _ = scores(tp, fp_r, fn, tn)
            row += [f"{tp}/{tp + fn}", r, f"{tp_all}/{tp_all + fp_all}", p, far]
        rows.append(row)
    head = ["category", "present (random)"] + [f"{x} {v}" for v in ("orig", "patched")
                                                for x in ("caught", "recall", "flags right", "precision", "false alarm rate")]
    out.append("## RQ1.3 Recall and precision per category, and problems no detector flags\nPresent = the rater gave the test that category; flagged = "
               "a matching smell (`labels/codebook.md`) flagged the test. Recall and false alarm rate: random tests; precision: "
               "all items. AromaDr's Conditional Test counts for many_cases_in_one_test although the codebook "
               "says loops only: its flags don't say whether a loop or an if was found.\n\n" + table(head, rows)
               + "\n\nCategories no smell covers (recall 0):\n\n"
               + table(["category", "present (random)", "present (all items)"], none_rows)
               + (rare_note.replace("grouped in the row", "left out here, grouped elsewhere in the row") if rare else ""))
    rows, tot_p, tot_c = [], 0, 0
    for c in shown:
        present_c = [i for i in random_items if has(i, c)]
        caught = [i for i in present_c if smells_for(i, c) & flagged(i, "patched")]
        tot_p, tot_c = tot_p + len(present_c), tot_c + len(caught)
        rows.append([c, len(present_c), len(caught), frac(len(present_c) - len(caught), len(present_c))])
    rows.append(["**total**", tot_p, tot_c, frac(tot_p - tot_c, tot_p)])
    out.append("Problems no detector flags: per category, random tests that have it, how many a matching smell "
               "flags (patched detectors), and how many go unflagged. One test can count in several categories.\n\n"
               + table(["category", "present", "flagged by a matching smell", "not flagged"], rows))
    rows = []
    for name, its in [(s, by_src[s]) for s in SOURCES] + [("all LLM", llm_items), ("**all random**", random_items)]:
        pairs = [(i, c) for c in shown for i in its if has(i, c)]
        row = [name, len(its), len(pairs)]
        for v in VERSIONS:
            caught = sum(bool(smells_for(i, c) & flagged(i, v)) for i, c in pairs)
            row += [caught, frac(len(pairs) - caught, len(pairs))]
        rows.append(row)
    out.append("Problems no detector flags, per source: random tests, the problems they have (one test can count in "
               "several categories), and how many a matching smell flags.\n\n"
               + table(["source", "tests", "problems", "flagged orig", "not flagged orig", "flagged patched",
                        "not flagged patched"], rows))

    # ---- RQ1.4 per smell (Pass B)
    def present(r):
        col = TO_CHECKLIST.get((r["detector"], r["smell"]))
        if S.consensus and r["from_pass_a"] == "1" and col and int(r["item"]) in second:
            return final[(int(r["item"]), col)]
        return r["present"]

    judged = lambda r: r.get("real_sample", "1") == "1"
    pb = defaultdict(list)
    for r in pass_b:
        pb[(r["detector"], r["smell"])].append(r)
    rows = []
    for key in sorted(pb, key=lambda k: -len(pb[k])):
        rs, row = pb[key], [f"{key[0]} {key[1]}"]
        for v in VERSIONS:
            f = [r for r in rs if int(r[v]) > 0]
            ok = sum(present(r) == "y" for r in f)
            row += [len(f), frac(ok, len(f)) if f else "—"]
        conf = [r for r in rs if present(r) == "y"]
        if S.real_problem_sample:
            row.append(len(conf))
            conf = [r for r in conf if judged(r)]
        real = Counter(r["real_problem"] for r in conf)
        row += [len(conf), real["real"], real["not real"], real["undecided"],
                frac(real["real"], len(conf)) if S.intervals and conf else pct(real["real"], len(conf))]
        rows.append(row)
    head = ["smell", "flags orig", "confirmed orig", "flags patched", "confirmed patched", "confirmed (either)"]
    if S.real_problem_sample:
        head.append("judged (random sample)")
    out.append("## RQ1.4 When a smell is detected, is it a real problem?\nFrom Pass B (all items): flags per "
               "version, how many the rater confirmed (= precision), and of the confirmed ones how many are real "
               "problems."
               + (f" Real problem is judged on a random {S.real_problem_sample} flags per detector smell when it has more "
                  "(`real_sample` = 1); the share real is of the judged ones." if S.real_problem_sample else "")
               + "\n\n" + table(head + ["real", "not real", "undecided", "share real"], rows))

    # ---- RQ1.5 original vs patched, per test style
    rows, ps = [], []
    for (det, sm), col in sorted(TO_CHECKLIST.items(), key=lambda kv: kv[1]):
        for st in styles:
            its = [i for i in random_items if style[i] == st]
            npres = sum(yes(i, col) for i in its)
            row, any_flag = [f"{det} {sm}", st, len(its), npres], False
            for v in VERSIONS:
                hit = lambda i: (det, sm) in flagged(i, v)
                tp = sum(yes(i, col) and hit(i) for i in its)
                fp = sum(not yes(i, col) and hit(i) for i in its)
                fn = sum(yes(i, col) and not hit(i) for i in its)
                tn = len(its) - tp - fp - fn
                p, r, _, _ = scores(tp, fp, fn, tn)
                any_flag |= bool(tp or fp)
                if n_flags[(det, sm, v)] and n_flags[(det, sm, v)] == n_outside[(det, sm, v)]:
                    p = r = "not per test"
                row += [f"{tp}/{fp}/{fn}", p, r]
            if npres or any_flag:
                if S.intervals:
                    right = lambda i, v: ((det, sm) in flagged(i, v)) == yes(i, col)
                    fixed = sum(not right(i, "original") and right(i, "patched") for i in its)
                    broken = sum(right(i, "original") and not right(i, "patched") for i in its)
                    row.append(f"{fixed}/{broken}")
                    ps.append(mcnemar(fixed, broken))
                rows.append(row)
    head = ["detector smell", "style", "tests", "present", "TP/FP/FN orig", "precision orig",
            "recall orig", "TP/FP/FN patched", "precision patched", "recall patched"]
    if S.intervals:
        head += ["fixed/broken by the patch", "McNemar p (Holm)"]
        for row, p in zip(rows, holm(ps)):
            row.append("—" if p is None else f"{p:.3f}")
    outside = [f"{d} {s} {n_outside[(d, s, v)]}/{n_flags[(d, s, v)]} ({v})" for d, s, v in sorted(n_outside)]
    out.append("## RQ1.5 Original vs patched detectors, per test style\nChecklist smells only (the blind Pass A "
               "label = present), random tests. TP/FP/FN = flagged and present / flagged, not present / present, "
               "not flagged. Rows where nothing is present or flagged are left out. \"not per test\" = the detector "
               "reports every flag of this smell outside the tests (SNUTS General Fixture: on the hook), so it "
               "can't be scored per test."
               + (" Fixed/broken = tests the original got wrong and the patched right / the other way round; McNemar's "
                  "exact test on them, Holm-adjusted over the rows." if S.intervals else "") + "\n\n"
               + table(head, rows)
               + "\n\nFlags outside any test (in a hook, a helper or the file body) belong to no test and are left "
               "out of every per-test number; outside/all flags, all " + ("pilot" if STUDY == "pilot" else "study")
               + " files: " + "; ".join(outside) + ".")
    why = Counter()
    for r in pass_b:
        if present(r) == "n":
            v = "original only" if int(r["original"]) and not int(r["patched"]) else (
                "patched only" if int(r["patched"]) and not int(r["original"]) else "both")
            why[(r["why_disagree"].split(":")[0], v)] += 1
    reasons = sorted({k[0] for k in why})
    out.append("Why the wrong flags (Pass B, present = n) were wrong, by which version raised them:\n\n"
               + table(["reason", "original only", "patched only", "both", "total"],
                       [[w] + [why[(w, v)] for v in ("original only", "patched only", "both")]
                        + [sum(why[(w, v)] for v in ("original only", "patched only", "both"))] for w in reasons]))

    # ---- RQ1.6 failing / crashing per category
    def status(i):
        s = runs[i]["status"]
        return "pass, no assertion" if s == "pass" and yes(i, "no_assertion") else s
    cols = ["pass", "pass, no assertion", "fail", "error", "cant_run", "pending"]

    def run_row(label, its):
        c = Counter(status(i) for i in its)
        bad = c["fail"] + c["error"]
        return [label, len(its)] + [c[k] for k in cols] + [frac(bad, len(its)) if its else "—"]
    rows = [run_row(c, [i for i in random_items if has(i, c)]) for c in shown]
    rows.append(run_row("**no category**", [i for i in random_items if not cats[i]]))
    rows.append(run_row("**all random items**", random_items))
    rows.append(run_row("all items (with the flagged extras)", items))
    out.append("## RQ1.6 Do tests with a problem fail or crash more often?\nRun results (`runs.csv`) of the random "
               "items with each category (the flagged extras are left out: they are drawn because a detector flagged "
               "them); \"pass, no assertion\" = passed but marked as having no assertion.\n\n"
               + table(["category", "tests"] + cols + ["fail or error"], rows))
    rows = []
    for c in common:
        if c not in CATEGORY_SMELLS:
            continue
        present_c = [i for i in random_items if c in cats[i]]
        caught = [i for i in present_c if set(CATEGORY_SMELLS[c]) & flagged(i, "patched")]
        missed = [i for i in present_c if i not in caught]
        fe = lambda its: frac(sum(status(i) in ("fail", "error") for i in its), len(its)) if its else "—"
        rows.append([c, fe(caught), fe(missed)])
    out.append("Fail or error, split by whether a matching smell flagged the test (patched detectors, random items):\n\n"
               + table(["category", "flagged", "missed by the detectors"], rows))

    if STUDY == "full":
        tp_status = {f["file_id"]: f["tp_status"] for f in read(RESULTS / "files_index.csv") if f["source"] == "testpilot"}

        def kept_row(label, its):
            pairs = [(i, c) for i in its for c in shown if has(i, c)]
            caught = sum(bool(smells_for(i, c) & flagged(i, "patched")) for i, c in pairs)
            return [label, len(its), frac(sum(bool(cats[i]) for i in its), len(its)) if its else "—",
                    f"{sum(len(cats[i]) for i in its) / len(its):.2f}" if its else "—", len(pairs),
                    frac(len(pairs) - caught, len(pairs)) if pairs else "—"]
        passing = [i for i in random_items if runs[i]["status"] == "pass"]
        tp = [i for i in random_items if src[i] == "testpilot"]
        tp_passed = [i for i in tp if tp_status.get(sample[i]["file_id"]) == "PASSED"]
        rows = [kept_row(s, [i for i in passing if src[i] == s]) for s in SOURCES]
        rows.append(kept_row("all LLM", [i for i in passing if src[i] != "human"]))
        rows.append(kept_row("testpilot, PASSED in its own run", tp_passed))
        rows.append(kept_row("testpilot, PASSED there and pass here", [i for i in tp_passed if runs[i]["status"] == "pass"]))
        top = Counter(c for i in passing if src[i] != "human" for c in cats[i]).most_common(5)
        out.append("## Problems in tests that pass\nRandom items that pass in this study's run (`runs.csv`), the tests a "
                   "developer would keep. JSTestCraft keeps every test it generates, also one that still fails after its "
                   "repair rounds, so all its output counts as kept; TestPilot records PASSED or FAILED per test in its own "
                   "run (where many failed only because mocha was missing), shown in the last two rows.\n\n"
                   + table(["tests", "passing", "with a problem", "categories per test", "problems",
                            "not flagged (patched)"], rows)
                   + "\n\nMost frequent categories in passing LLM tests: "
                   + ", ".join(f"{c} ({n})" for c, n in top) + ".")

    # ---- minutes
    if len(minutes) == len(items):
        rows = [[s, len(its), f"{statistics.mean(m):.1f}", f"{statistics.median(m):g}", max(m), sum(x > 5 for x in m)]
                for s in SOURCES for its in [[i for i in items if src[i] == s]] for m in [[int(pass_a[i]["minutes"]) for i in its]]]
        rows.append(["**all**", len(items), f"{statistics.mean(minutes):.1f}", f"{statistics.median(minutes):g}", max(minutes),
                     sum(x > 5 for x in minutes)])
        out.append("## Minutes per test (Pass A)\nAll items, by source.\n\n"
                   + table(["source", "items", "mean", "median", "max", "over 5"], rows))
    else:
        out.append(f"## Minutes per test (Pass A)\nNot recorded ({len(minutes)} of {len(items)} items have minutes).")

    # ---- agreement with the second rater
    both = sorted(second)
    independent_path = LABELS / "first_rater_independent.csv"
    if independent_path.exists():
        first = {int(r["item"]): r for r in read(independent_path)}
        if sorted(first) != both:
            sys.exit(f"{LABELS_REL}/first_rater_independent.csv doesn't hold the {len(both)} double-labelled items")
        first_cats = {i: item_categories(first[i], wording_map, Counter()) for i in both}
    else:
        first, first_cats = pass_a, own_cats
    rows = []
    for s_ in SMELLS:
        a = [first[i][s_] == "y" for i in both]
        b = [second[i][s_].strip() == "y" for i in both]
        po, k = kappa(a, b)
        rows.append([s_, sum(a), sum(b), po, k])
    his = {i: {c.strip() for c in second[i]["categories"].split(";") if c.strip()} for i in both}
    for c in sorted({c for i in both for c in first_cats[i]} | set(all_cats) | {c for cs in his.values() for c in cs}):
        a = [c in first_cats[i] for i in both]
        b = [c in his[i] for i in both]
        if any(a) or any(b):
            po, k = kappa(a, b)
            rows.append([c, sum(a), sum(b), po, k])
    out.append(f"## Agreement with the second rater\n{len(both)} items labelled by both. Agreement = share of "
               "items with the same y/n; kappa = Cohen's kappa (\"—\" when both always say the same thing, so it "
               "can't be computed). Smells first, then categories."
               + (" Independent labels, before consensus." if S.consensus else "")
               + (f" The first rater's labels are the frozen copy in `{LABELS_REL}/first_rater_independent.csv`, made "
                  "before the second rater's labels were seen." if independent_path.exists() else "") + "\n\n"
               + table(["label", "first rater (y)", "second rater (y)", "agreement", "kappa"], rows))

    if STUDY == "full":
        sat, done_after = saturation(list(pass_a.values()), own_cats)
        out.append(f"## Saturation\nNew categories per batch of {S.batch} items, in labelling order (the first rater's "
                   "own labels). The codebook is final when two batches in a row add none: "
                   + (f"after batch {done_after}." if done_after else "not reached.") + "\n\n"
                   + table(["batch", "items", "new categories"],
                           [[b, n, ", ".join(new) or "none"] for b, _, n, new in sat]))

    # ---- copy check
    leak = read(RESULTS / "leakage_overlap.csv")
    rows = []
    for s in LLM:
        sims = [float(r["code_sim"]) for r in leak if r["source"] == s and r["code_sim"]]
        if sims:
            rows.append([s, len(sims), f"{statistics.median(sims):.2f}", f"{max(sims):.2f}", sum(x >= 0.5 for x in sims)])
    out.append("## Copy check (leakage)\nShared code with the most similar human test of the same project, all "
               "LLM tests (`leakage_overlap.csv`). The copies themselves were judged by hand.\n\n"
               + table(["source", "tests", "median", "max", "at least 0.5"], rows))

    files_index = read(RESULTS / "files_index.csv")
    rows = []
    for s in SOURCES:
        fs = [f for f in files_index if f["source"] == s]
        ts = [t for t in tests.values() if t["source"] == s]
        no_target = sum(not t["target"] for t in ts)
        rows.append([s, len(fs), sum(f["status"] == "unparsed" for f in fs), sum(f["status"] == "no test" for f in fs),
                     len(ts), sum(t["pending"] == "1" for t in ts), "—" if s == "human" else no_target,
                     len(ts) if s == "human" else len(ts) - no_target])
    failed = Counter((r["detector"], r["version"]) for r in read(RESULTS / "detector_files.csv") if r["status"] == "failed")
    left_out = ""
    if STUDY == "full":
        corpus = json.loads(MANIFEST.read_text(encoding="utf-8"))
        outside_projects = Counter(m["source"] for m in corpus if m["project"] not in S.projects)
        null = sum(1 for m in corpus if m["project"] in S.projects and m["source"] == "jstestcraft" and m.get("null_snippet"))
        human_out = sum(1 for m in corpus if m["project"] in S.excluded_human and m["source"] == "human")
        pilot_items = sum(1 for r in read(RESULTS.parent / S.exclude_items_of / "sample.csv")
                          if r["test_id"] in tests and r["source"] in ("human", "testpilot", "jstestcraft"))
        left_out = (f"\n\nLeft out before this by decision: {null} JSTestCraft files whose code snippet was null, "
                    f"{human_out} human test files of {', '.join(S.excluded_human)}, and "
                    f"{sum(outside_projects.values())} files of projects outside the {len(S.projects)} shared ones "
                    f"({', '.join(f'{s} {n}' for s, n in sorted(outside_projects.items()))}); {pilot_items} tests of "
                    f"the {S.exclude_items_of} sample are in the frame but never drawn. "
                    f"{sum(in_frame(m) for m in corpus)} files remain.")
    out.append("## What never reaches the sample\nAll files of the " + ("pilot" if STUDY == "pilot" else "study's")
               + " projects (`files_index.csv`). A file that "
               "can't be parsed or holds no test has no test to draw; an LLM test is drawn only if its function is a "
               "matched target.\n\n"
               + table(["source", "files", "can't be parsed", "no test found", "tests", "of them pending stubs",
                        "tests without a matched target", "tests that can be drawn"], rows)
               + "\n\nFiles a detector could not analyse (`detector_files.csv`; such a file has no flags, which is "
               "not the same as no smell): "
               + (", ".join(f"{d} {v} {n}" for (d, v), n in sorted(failed.items())) or "none") + "." + left_out)

    kinds = ["mocha not found", "other module not found", "assertion", "timeout", "other error"]
    tp_files = {f["file_id"]: f for f in files_index if f["source"] == "testpilot"}
    rows = []
    for origin in ["base", "refined", "retry", None]:
        fs = [f for f in tp_files.values() if origin is None or f["tp_origin"] == origin]
        bad = [f for f in fs if f["tp_status"] == "FAILED"]
        rows.append([origin or "**all**", len(fs), sum(f["tp_status"] == "PASSED" for f in fs), len(bad)]
                    + [sum(f["tp_error"] == k for f in bad) for k in kinds])
    theirs = Counter((tp_files[sample[i]["file_id"]]["tp_status"], runs[i]["status"])
                     for i in items if src[i] == "testpilot")
    run_cols = ["pass", "fail", "error", "cant_run", "pending"]
    out.append("## TestPilot's own run\nThe status TestPilot recorded for each of its tests in the "
               + ("pilot" if STUDY == "pilot" else "study's") + " projects "
               "(`report.json`), by where the test's prompt came from (`prompts.json`): base = a first prompt, "
               "refined = a prompt with more context added, retry = a prompt that sent a failing test and its error "
               "back. A test several prompts gave counts under the earliest kind. \"mocha not found\" = it failed "
               "with `Cannot find module 'mocha'`, a fault of that run's setup, not of the test.\n\n"
               + table(["prompt", "test files", "PASSED", "FAILED"] + [f"failed: {k}" for k in kinds], rows)
               + "\n\nTestPilot's status against this study's run, sampled TestPilot items:\n\n"
               + table(["TestPilot's status"] + run_cols,
                       [[st] + [theirs[(st, c)] for c in run_cols] for st in sorted({k[0] for k in theirs})]))

    if not S.exclude_null_snippet:
        null = {f["file_id"]: f["null_snippet"] == "1" for f in files_index if f["source"] == "jstestcraft"}
        rows = []
        for flag in (True, False):
            its = [i for i in items if src[i] == "jstestcraft" and null[sample[i]["file_id"]] == flag]
            rows.append(["yes" if flag else "no", len(its)] + [sum(c in cats[i] for i in its) for c in NOT_TESTING]
                        + [sum(bool(cats[i] & set(NOT_TESTING)) for i in its)])
        out.append("## JSTestCraft's null-snippet flag against the labels\nThe flag is a text search for files that say "
                   "the code they were given was null or empty (`import_external.py`). Sampled JSTestCraft items, by "
                   "whether their file has the flag and whether Pass A gave them one of the categories for a test that "
                   "doesn't test the project.\n\n"
                   + table(["file flagged", "items"] + NOT_TESTING + ["any of the three"], rows))

    # ---- per file (for Panichella et al.)
    files = defaultdict(set)
    for t in tests.values():
        files[t["source"]].add(t["file_id"])
    keys = sorted({k for f in file_flags.values() for v in f.values() for k in v})
    rows = [[f"{d} {s}"] + [f"{pct(sum((d, s) in file_flags[f]['original'] for f in files[src_]), len(files[src_]))} / "
                            f"{pct(sum((d, s) in file_flags[f]['patched'] for f in files[src_]), len(files[src_]))}"
                            for src_ in SOURCES] for d, s in keys]
    out.append("## Per file (to compare with Panichella et al.)\nShare of test files each smell flags, original / "
               "patched, all " + ("pilot" if STUDY == "pilot" else "study") + " files.\n\n"
               + table(["smell"] + [f"{s} (files={len(files[s])})" for s in SOURCES], rows))

    if STUDY == "full":
        det_smells = sorted({k for f in file_flags.values() for v in f.values() for k in v})
        path = Path(out_path).parent / "analysis_items.csv"
        with path.open("w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            with_smell = [c for c in all_cats if c in CATEGORY_SMELLS]
            w.writerow(["item", "test_id", "file_id", "source", "project", "target", "cluster", "style", "run_status",
                        "runnable", "fail_or_error", "n_categories"]
                       + [f"cat_{c}" for c in all_cats] + [f"flagged_cat_{c}" for c in with_smell]
                       + [f"smell_{s_}" for s_ in SMELLS]
                       + [f"{v}_{d}_{s}" for v in VERSIONS for d, s in det_smells])
            for i in random_items:
                status_i = runs[i]["status"]
                w.writerow([i, sample[i]["test_id"], sample[i]["file_id"], src[i], sample[i]["project"],
                            sample[i]["target"],
                            f"{sample[i]['project']}:{sample[i]['target']}" if sample[i]["target"] else sample[i]["file_id"],
                            style[i], status_i,
                            int(status_i != "cant_run"), int(status_i in ("fail", "error")), len(cats[i])]
                           + [int(c in cats[i]) for c in all_cats]
                           + [int(bool(set(CATEGORY_SMELLS[c]) & flagged(i, "patched"))) for c in with_smell]
                           + [int(yes(i, s_)) for s_ in SMELLS]
                           + [int((d, s) in flagged(i, v)) for v in VERSIONS for d, s in det_smells])
        out.append(f"One row per random item, for the models (final labels, run status, every detector flag): "
                   f"`{(path.relative_to(BASE) if path.is_relative_to(BASE) else path).as_posix()}`.")

    out.append("Recount one number per table by hand before relying on it.")
    text = "\n\n".join(out) + "\n"
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.write(text)
    print(f"{len(items)} items ({len(random_items)} random), {len(all_cats)} categories, {len(pass_b)} Pass B rows, "
          f"{len(both)} double-labelled -> {out_path}")


if __name__ == "__main__":
    main()
