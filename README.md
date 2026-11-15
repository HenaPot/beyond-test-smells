# [PoC] Beyond Test Smells: replication package

Quality of prompted, feedback-driven and agentic LLM-generated JavaScript unit tests, and whether the test-smell
detectors SNUTS.js and AromaDr capture it. This repository rebuilds every pilot result from the frozen inputs.

## Requirements
Python 3.12, Node 20, Docker.

## Run
```bash
python scripts/run_all.py --only analysis   # seconds: the tables from the committed results and labels
python scripts/run_all.py                   # everything from data/ 
python scripts/run_all.py --list            # the steps; --from STEP continues from one
```
The run stops at a human step when a sheet in `labels/` is not filled in yet; labelled sheets are never overwritten.

## Folders
| Folder | What |
|---|---|
| `data/` | frozen inputs (JSTestCraft and TestPilot tests, the projects' own tests, the single-prompt answers, the test-run environment); origin in `data/SOURCE.md`, checked against `data/SHA256SUMS` |
| `scripts/` | one script per step; `run_all.py` runs them in order |
| `labels/` | human input: Pass A and Pass B sheets, the second rater's sheet, the category map, the codebook |
| `output/pilot/` | results: targets, test list and file list, copy check, detector flags per test and detector status per file, sample, test runs and their environment (`run_env.txt`), `analysis.md` |
| `aromadr-patch/`, `snuts-patch/` | the detector patches (framework support only; `*.orig.js` are the originals) |
| `detector-fixtures/` | one small test file per smell and test style, with the expected results |
| `snuts/` | SNUTS.js, vendored at upstream commit `380b0b1` (GPL-3.0, see `snuts/LICENSE.md`) |

Not rerun: the single-prompt tests (`scripts/generate_single_prompt.py`, a paid API, run once on 2026-10-31).
