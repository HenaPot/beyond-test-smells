# Beyond Test Smells

Replication package for *Beyond Test Smells: Quality of Prompted, Feedback-Driven, and Agentic LLM-Generated
JavaScript Unit Tests*.

The study labels quality problems in JavaScript unit tests and checks how many of them the test-smell detectors
SNUTS.js and AromaDr flag. It covers the 17 projects for which both TestPilot and JSTestCraft produced tests, and
five sources of tests:

- `human`: the projects' own test suites
- `single_plain`, `single_step`: one prompt per function to DeepSeek-V3, plain or step by step
- `testpilot`: TestPilot (feedback-driven), taken from the JSTestCraft replication package
- `jstestcraft`: JSTestCraft (agentic), from the same package

All LLM sources use DeepSeek-V3, so the generation method changes while the model stays the same.

## Study design
1. All test files are collected and the LLM tests are matched to their target functions (279). Left out: JSTestCraft
   files whose code snippet was null, eslint's own tests, and the tests sampled in the pilot.
2. Both detectors run in their original version and with a patch that adds the test frameworks the original misses.
3. A sample of 1,123 tests is drawn: 200 random tests per source, plus flagged tests until each detector smell and
   version has 20.
4. Every sampled test runs alone in a fresh Docker container without network access.
5. Pass A: each test is labelled for problems and smells without seeing the detector output, following
   `labels/codebook.md`. A second rater labels 100 of the tests independently, and the disagreements are settled
   by consensus.
6. Pass B: every detector flag on a sampled test is checked, and for up to 50 confirmed flags per detector smell,
   whether the smell is a real problem.
7. Tables per research question, and mixed-effects logistic models in R.

## Requirements
Python 3.12, Node 20 and Docker. The models need R 4.6.2 with lme4 2.1.0.

## Reproducing the results
Rebuild the tables and models from the committed labels and results (a few minutes):

```bash
python scripts/run_all.py --study full --only check-data,import,analysis,models
```

Run the whole study from the frozen inputs (slow: both detectors run on about 6,000 files, and every sampled test
runs in Docker):

```bash
python scripts/run_all.py --study full
python scripts/run_all.py --study full --list   # the steps; --from STEP resumes at one
```

The label sheets in `labels/full/` are never overwritten. If one is missing or incomplete, the run stops at the step
that needs it. The single-prompt answers are not regenerated: they came from a paid API and were generated once, on
2026-11-25, with `scripts/generate_single_prompt.py`.

## Results
- `output/full/analysis.md`: all tables, by research question
- `output/full/models.md`: the mixed-effects models
- `output/full/analysis_items.csv`: one row per random test with its labels, run status and detector flags (the
  models' input)

## Repository layout
| Path | Contents |
|---|---|
| `data/` | Frozen inputs: the tests of all sources, the single-prompt answers, and the files the test runs need. Origin in `data/SOURCE.md`; `sha256sum -c SHA256SUMS` in that folder verifies them. |
| `scripts/` | One script per step. `run_all.py` runs them in order, `config.py` holds the settings of each study. |
| `labels/codebook.md` | Definitions and rules for labelling, used in both studies. |
| `labels/full/` | Pass A and Pass B sheets, the second rater's labels, the consensus, the category map, and `first_rater_independent.csv` (the first rater's labels on the double-labelled tests, frozen before the second rater's labels were seen). |
| `output/full/` | Targets, test and file lists, the copy check against the human tests, detector flags, the sample, test runs and their environment, and the results above. |
| `detector-fixtures/` | Small test files per smell and test style, with the expected detector results (`expected.csv`, `expected_full.csv`). |
| `aromadr-patch/`, `snuts-patch/` | The detector patches; `*.orig.js` are the original files. |
| `snuts/` | SNUTS.js at upstream commit `380b0b1` (GPL-3.0, see `snuts/LICENSE.md`). |

## Pilot
A pilot on 6 projects came before the full study and uses the same scripts. It sampled 168 tests (4 random per
project and source, plus 3 flagged per detector smell), the second rater labelled 34 of them without a consensus
step, every confirmed flag was checked for being a real problem, and the analysis is descriptive only. Its
single-prompt answers are in `data/single_prompt/` (generated on 2026-10-31), its labels in `labels/` and its
results in `output/pilot/`.

```bash
python scripts/run_all.py --study pilot --only analysis   # the pilot tables, in seconds
python scripts/run_all.py --study pilot                   # the whole pilot from the frozen inputs
```
