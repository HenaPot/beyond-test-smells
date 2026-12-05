#!/usr/bin/env python3
"""
Step 2: single-prompt tests from DeepSeek-V3 on siliconflow.com (key in SILICONFLOW_API_KEY) -> data/single_prompt[_full]/.
Usage: python scripts/generate_single_prompt.py [--dry-run | --check-model]
"""
import argparse, csv, hashlib, http.client, json, os, re, sys, time, urllib.error, urllib.request
from collections import Counter
from datetime import datetime, timezone

from config import RESULTS, RAW, RAW_SINGLE, RAW_TESTPILOT, S

MODEL = "deepseek-ai/DeepSeek-V3"                # the authors': Pro/deepseek-ai/DeepSeek-V3
BASE_URL = "https://api.siliconflow.com/v1"     # the authors': https://api.siliconflow.cn/v1
KEY_ENV = "SILICONFLOW_API_KEY"
TEMPERATURE = 0.7
OUT = RAW_SINGLE
PARTIAL = RAW / f"{RAW_SINGLE.name}.partial"
EST_OUT_TOKENS = {"plain": 1500, "step_by_step": 2500}   # rough guess per answer, for --dry-run only

PLAIN = """Write unit tests for the function `{access}` from the npm package `{package}`.
Load the package with: const {var} = require('{package}');

Here is the function's code:
```js
{code}
```

Use Mocha (describe/it) and Node's built-in assert module.
Reply with one complete test file in a single ```js code block."""

STEP = """Write unit tests for the function `{access}` from the npm package `{package}`.
Load the package with: const {var} = require('{package}');

Here is the function's code:
```js
{code}
```

Before writing the tests, think step by step: what does the function do, which
inputs and edge cases matter, and what should each one return or throw? Write
this reasoning first, then the test file.

Use Mocha (describe/it) and Node's built-in assert module.
Reply with one complete test file in a single ```js code block."""

VARIANTS = {"plain": PLAIN, "step_by_step": STEP}
CODE_BLOCK = re.compile(r"```(?:js|javascript)?[ \t]*\n(.*?)```", re.S)


def build_prompts():
    """One dict per (variant, target of the study): where it goes and the prompt text."""
    path = RESULTS / "targets.csv"
    if not path.exists():
        sys.exit(f"{path} is missing: run python scripts/run_all.py --study <study> --only import,targets first")
    with path.open(encoding="utf-8") as fh:
        targets = [r for r in csv.DictReader(fh) if r["project"] in S.projects]
    apis, packages, jobs, taken = {}, {}, [], set()
    for t in targets:
        stem, k = t["target"], 1
        while (t["project"], stem.lower()) in taken:
            k += 1
            stem = f"{t['target']}_{k}"
        taken.add((t["project"], stem.lower()))
        short = t["tp_short"]
        if short not in apis:
            d = RAW_TESTPILOT / f"out-{short}"
            apis[short] = {a["accessPath"]: a for a in json.loads((d / "api.json").read_text(encoding="utf-8"))}
            packages[short] = json.loads((d / "prompts.json").read_text(encoding="utf-8"))["metaData"]["packageName"]
        paths = t["tp_access_paths"].split(";")
        path = next((p for p in paths if ".prototype." not in p), paths[0])
        package = packages[short]
        var = re.sub(r"\W", "_", package)
        fields = {"access": var + path[len(package):], "package": package, "var": var,
                  "code": apis[short][path]["descriptor"]["implementation"]}
        for variant, template in VARIANTS.items():
            jobs.append({"variant": variant, "project": t["project"], "target": t["target"], "file": stem,
                         "tp_access_path": path, "package": package,
                         "prompt": template.format(**fields)})
    return jobs


def api_key():
    key = os.environ.get(KEY_ENV)
    if not key:
        sys.exit(f"Set {KEY_ENV} first (your siliconflow.com API key).")
    return key


def request(url, key, body=None, timeout=300):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, headers={
        "Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def dry_run(jobs, args):
    tokens_in = sum(len(j["prompt"]) for j in jobs) / 4          # about 4 characters per token
    tokens_out = sum(EST_OUT_TOKENS[j["variant"]] for j in jobs)
    print(f"{len(jobs)} calls ({len(jobs) // 2} targets x {len(VARIANTS)} prompts), model {args.model}")
    print(f"rough estimate: {tokens_in:,.0f} input + {tokens_out:,} output tokens")
    if args.price_in is not None and args.price_out is not None:
        cost = tokens_in / 1e6 * args.price_in + tokens_out / 1e6 * args.price_out
        print(f"rough cost: {cost:.2f} (in the currency of the prices you gave)")
    for variant in VARIANTS:
        j = next(j for j in jobs if j["variant"] == variant and j["project"] == "node-geo-point"
                 and j["target"] == "calculateDistance")
        print(f"\n===== example: {variant}, {j['project']} / {j['target']} ({j['tp_access_path']}) =====")
        print(j["prompt"])
    print("\nNothing was sent or written.")


def check_model(args):
    ids = [m.get("id", "") for m in request(f"{args.base_url}/models", api_key()).get("data", [])]
    print(f"{args.model}: {'LISTED' if args.model in ids else 'NOT listed'} at {args.base_url}")
    similar = sorted(i for i in ids if "deepseek-v3" in i.lower())
    print("DeepSeek-V3 ids offered:", ", ".join(similar) or "none")


def generate(jobs, args):
    if OUT.exists():
        sys.exit(f"{OUT} already exists. Frozen answers are never overwritten.")
    key = api_key()
    done = 0
    for n, j in enumerate(jobs, 1):
        stem = PARTIAL / j["variant"] / j["project"] / j["file"]
        if stem.with_suffix(".json").exists():
            done += 1
            continue
        body = {"model": args.model, "messages": [{"role": "user", "content": j["prompt"]}],
                "temperature": TEMPERATURE, "stream": False}
        for attempt in range(3):
            try:
                resp = request(f"{args.base_url}/chat/completions", key, body)
                break
            except (urllib.error.URLError, TimeoutError, OSError, http.client.HTTPException) as e:
                if isinstance(e, urllib.error.HTTPError) and e.code < 500 and e.code != 429:
                    sys.exit(f"API error {e.code} on {stem.name}: {e.read().decode(errors='replace')[:300]}")
                print(f"  retry {attempt + 1}/3 after error: {e}", file=sys.stderr)
                time.sleep(20)
        else:
            sys.exit(f"Stopped at call {n}. Run the same command again to continue.")
        answer = resp["choices"][0]["message"]["content"]
        block = CODE_BLOCK.search(answer)
        stem.parent.mkdir(parents=True, exist_ok=True)
        if block:
            stem.with_suffix(".test.js").write_text(block.group(1), encoding="utf-8")
        record = {**{k: j[k] for k in ("variant", "project", "target", "tp_access_path", "package", "prompt")},
                  "request": {k: body[k] for k in ("model", "temperature")}, "base_url": args.base_url,
                  "model_reported": resp.get("model"), "usage": resp.get("usage"),
                  "code_block_found": bool(block),
                  "created_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                  "response": resp}
        stem.with_suffix(".json").write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"{n}/{len(jobs)} {j['variant']} {j['project']}/{j['target']}"
              f"{'' if block else '  (no code block in the answer)'}")
    finish(jobs, args, done)


def finish(jobs, args, resumed):
    records = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(PARTIAL.rglob("*.json"))
               if p != PARTIAL / "run.json"]
    run = {"model": args.model, "base_url": args.base_url, "temperature": TEMPERATURE,
           "system_prompt": None, "answers_per_prompt": 1, "prompts": VARIANTS,
           "calls": len(records), "resumed_calls": resumed,
           "without_code_block": sum(not r["code_block_found"] for r in records),
           "finish_reasons": dict(Counter(str(r["response"]["choices"][0].get("finish_reason"))
                                          for r in records)),
           "several_code_blocks": sorted(f"{r['variant']}/{r['project']}/{r['target']}" for r in records
                                         if len(CODE_BLOCK.findall(r["response"]["choices"][0]["message"]["content"] or "")) > 1),
           "models_reported": sorted({str(r["model_reported"]) for r in records}),
           "tokens": {k: sum((r["usage"] or {}).get(k, 0) for r in records)
                      for k in ("prompt_tokens", "completion_tokens")},
           "finished_utc": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    (PARTIAL / "run.json").write_text(json.dumps(run, indent=2), encoding="utf-8")
    PARTIAL.rename(OUT)
    lines = []
    for f in sorted(p for p in OUT.rglob("*") if p.is_file()):
        digest = hashlib.sha256(f.read_bytes()).hexdigest()
        lines.append(f"{digest} *./{f.relative_to(RAW).as_posix()}\n")
    with (RAW / "SHA256SUMS").open("a", encoding="utf-8", newline="\n") as fh:
        fh.writelines(lines)
    print(f"done: {run['calls']} answers, {run['without_code_block']} without a code block, "
          f"model(s) reported: {', '.join(run['models_reported'])}")
    print(f"how the answers ended: {run['finish_reasons']}; {len(run['several_code_blocks'])} answers hold more "
          "than one code block (the first is the test file; see run.json)")
    print(f"-> {OUT}, {len(lines)} checksums added to {RAW / 'SHA256SUMS'}")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--dry-run", action="store_true", help="show prompts and a rough estimate; send nothing")
    ap.add_argument("--check-model", action="store_true", help="one free call: is the model listed?")
    ap.add_argument("--base-url", default=BASE_URL)
    ap.add_argument("--model", default=MODEL)
    ap.add_argument("--price-in", type=float, help="price per million input tokens (for --dry-run)")
    ap.add_argument("--price-out", type=float, help="price per million output tokens (for --dry-run)")
    args = ap.parse_args()
    if args.check_model:
        return check_model(args)
    jobs = build_prompts()
    if args.dry_run:
        return dry_run(jobs, args)
    generate(jobs, args)


if __name__ == "__main__":
    main()
