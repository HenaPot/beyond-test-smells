# data: frozen input snapshot

This folder holds everything the pipeline reads. Every file is listed in `SHA256SUMS`; run
`sha256sum -c SHA256SUMS` from this folder to verify. `SHA256SUMS` leaves out itself and this file, so
this file can be updated without breaking the check. **Do not edit any other file here.** If an input has
to change, take a new snapshot and record it below.

Two folders are added later, once each, by `scripts/generate_single_prompt.py`: `single_prompt/` (pilot step 2)
and `single_prompt_full/` (full study). The script refuses to overwrite them and adds their checksums to
`SHA256SUMS`, because paid API answers can't be regenerated.

## Origin
- **JSTestCraft replication package** of Liu, Zhao and Wang (2026), "JSTestCraft: Addressing Context Deficits
  in JavaScript Unit Test Generation via Agentic Multi-Level Contextual Analysis", ACM Transactions on Software
  Engineering and Methodology, doi:10.1145/3828725. Artifacts: https://figshare.com/s/84dd5b95e69a9ebbecc6
  (the paper's "Artifact Availability"). Downloaded 2026-10-25; copied into `data/` on 2026-10-26.
  - Original archives: `dataset.zip` sha256 `e2ace17098c62096445ed1f33d008ba22e7b7e2e3cf56d35c8b9e25c53b3a21e`,
    `baseline.zip` sha256 `c008c3c3cbf44dc94b50e3f3e477e53ce623cbce62d6fe904f02c1e2915bea29`.
  - Licence: CC BY 4.0 (figshare page, checked 2026-11-13). Inside the package, TestPilot in
    `baseline/baseline/testpilot/` states MIT.
- The package's README says nothing about models or settings. Its code does (checked 2026-11-13):
  - JSTestCraft: `ut-code/dist/generate_test.js` lines 139 and 147 (also 182/190, 224/232): model
    `Pro/deepseek-ai/DeepSeek-V3` through siliconflow.cn, temperature 0.7; one further call (lines 288/296)
    uses temperature 0.5;
  - its TestPilot baseline: `baseline/baseline/testpilot/src/codex.ts` lines 36, 82 and 90: the same
    endpoint, model and temperature 0.7, plus a system prompt of TestPilot's own.

## Single-prompt answers (`single_prompt/`)
- Generated with `scripts/generate_single_prompt.py`: siliconflow.com, model `deepseek-ai/DeepSeek-V3`
  (the model page says DeepSeek-V3-0324), temperature 0.7, one answer per target per prompt, no system prompt.
  Prompts and settings are stored in `run.json`.
- 112 answers; every one has a code block; the API reported `deepseek-ai/DeepSeek-V3` for all.
  30,914 input + 95,666 output tokens (about $0.10).
- The first answer (`plain/crawler-url-parser/extract`) came on 2026-10-30 16:20 UTC; the run then stopped
  (no balance) and was resumed after a top-up; the other 111 came on 2026-10-31, finished 13:35 UTC.
  Same script and settings throughout.
- Checksums added to `SHA256SUMS` by the script (225 files); `sha256sum -c` passed 2026-10-31.

## Single-prompt answers, full study (`single_prompt_full/`)
- Same script, model and settings as `single_prompt/`, for all 279 targets of the full study (16 of the 17 shared
  projects; node-graceful-fs has none): 2 prompts × 279 = 558 answers. Prompts and settings are stored in `run.json`.
- Every answer has a code block and ended normally (`stop`); the API reported `deepseek-ai/DeepSeek-V3` for all.
  249,064 input + 471,393 output tokens. 5 answers hold more than one code block (listed in `run.json`; the first
  block is the test file).
- All answers came on 2026-11-25, from 15:23 to 20:59 UTC; the run was restarted once, after 56 answers
  (`resumed_calls` in `run.json`). Same script and settings throughout.
- `run.json` counts 556 calls, and the tokens of those: when it was written, the script left out every file named
  `run.json`, which also dropped eslint's two answers for the target `run` (`plain/eslint/run.json`,
  `step_by_step/eslint/run.json`). Both are there, with a code block and the same model; the counts above include
  them. `run.json` is left as written.
- Checksums added to `SHA256SUMS` by the script (1,117 files); `sha256sum -c` passed 2026-12-05.

## Checks
- 2026-10-26: compared the copies in `data/` with the package (where each folder came from, and that
  TestPilot's `tests/` and the generated tests are where this file says).
- 2026-10-26: read the `version` in each of the 20 projects' `package.json` by hand (the version table
  below is built on it), and decided:
  - human tests: only the test folder(s) the project's test command runs;
  - the 5 suites first copied from the package (commander.js, github-readme-stats, crawler-url-parser,
    image-downloader, node-dir) are kept, and checked against the downloads;
  - node-geo-point and mindjs: use what is inside the package (no matching tag exists);
  - eslint: downloaded; whether its suite is included is decided for the full study (2026-11-15: left out,
    `excluded_human` in `scripts/config.py`).
- 2026-10-27: `sha256sum -c SHA256SUMS` passed.
- 2026-10-29: pilot step 1: 6 target functions checked by hand against `testpilot/out-<p>/api.json`,
  `jstestcraft/<proj>/functions.json` and the test files, plus the unmatched list.

## Contents
| Path | Taken from | Files |
|---|---|---|
| `jstestcraft/<proj>/test/**` | `dataset/dataset/dataset/<proj>/test/` (JSTestCraft's generated tests) | 943 test files (1 empty) |
| `jstestcraft/<proj>/functions.json`, `function_relationships.json` | same project folders (JSTestCraft's target-function lists) | 20 + some |
| `testpilot/out-<p>/{prompts,report,api}.json` | `baseline/baseline/testpilot/output/out-<p>/` | 17 projects |
| `testpilot/out-<p>/snippetMap.json` | same folders; added 2026-10-31 (pilot step 3b; checksums pass): the usage snippets TestPilot could put into each function's prompt (its `prompt_N.js` files are 0 bytes, so this is the only record of prompt content) | 17 |
| `testpilot/<p>.txt` | TestPilot run logs, same folder | 18 (incl. `yo.txt`, a failed run) |
| `run_env/<proj>/{package.json,package-lock.json}`, `run_env/node-geo-point/{src/geo-point.ts,src/index.ts,tsconfig.json}` | same project folders in `dataset/dataset/dataset/`, copied by `scripts/run_tests.py freeze` (pilot step 7 for the 6 pilot projects; the other 11 shared projects on 2026-11-25, for the full study), which adds their checksums: the environment the tests run in. crawler-url-parser, eslint, express and node-fs-extra have no lockfile there. q's lockfile has 16 entries without a version; `scripts/run_image/setup.sh` drops them inside the image when `npm ci` and `npm install` fail (the copy here is unchanged) | 33 (17 projects) |
| `human/<proj>/` | the projects' own (developer-written) test suites, see below | 19 projects (none exist for mindjs) |
| `single_prompt/<variant>/<proj>/<target>.{json,test.js}`, `run.json` | written by pilot step 2 (siliconflow.com `deepseek-ai/DeepSeek-V3` = V3-0324, 2 prompts × 56 targets), see above | 112 answers + `run.json` (225 files) |
| `single_prompt_full/<variant>/<proj>/<target>.{json,test.js}`, `run.json` | written for the full study (same model and settings, 2 prompts × 279 targets), see above | 558 answers + `run.json` (1,117 files) |

## Human test suites
In the package, JSTestCraft overwrote each project's `test/` folder with its own generated tests, so the
developers' tests had to come from elsewhere. Only the folder(s) that the project's test command
(`scripts.test` in its `package.json`) runs were kept; `scripts/import_external.py` (`HUMAN`) lists which files
in them are tests. Files are the exact bytes stored in the repository (or the package), never re-encoded.

**Which version (decided 2026-10-26):** the commit the authors cloned, where the package records it
(`dataset/.../<project>/.git/logs/HEAD` or `.git/refs/heads/*`, all cloned 2025-07-14). Where it doesn't, the
release tag matching the `version` in the project's `package.json` in the package. Repository URL always
from that `package.json`.

| Project | Version | Commit used | Why this commit | Kept | Files |
|---|---|---|---|---|---|
| commander.js | 14.0.0 | `395cf7145fe28122f5a69026b310e02df114f907` | authors' record (= tag `v14.0.0`) | `tests/` test files, copied from the package | 110 |
| crawler-url-parser | 2.0.5 | `202c5b25ad693d284804261e2b3815fe66e0723e` | authors' record (= tag `v2.0.5`) | `test/`, from the package's git history | 8 |
| image-downloader | 4.3.0 | `19a53f652824bd0c612cc5bcd3a2eb173a16f938` | authors' record (= tag `v4.3.0`) | `test/`, from the package's git history | 1 |
| eslint | 9.31.0 | `14053edc64bd378ab920575f2488fbfcbb5a4ea0` | authors' record (= tag `v9.31.0`) | `tests/{bin,conf,lib,tools}/` | 353 |
| yo | 6.0.0-beta.0 | `61955cc3da0803e1d463e9b4e557ce45a3be7b54` | authors' record (= tag `v6.0.0-beta.0`) | `test/` | 12 |
| express | 5.1.0 | `7a9311216adf81c49812eb8e645c4a3774424189` | authors' record (later than tag `v5.1.0`; 15 test files differ from the tag) | `test/` | 112 |
| bluebird | 3.7.2 | `c220cfe480868e2f5c5de4fe8bb3b04b97588d7f` | authors' record (later than tag; `test/mocha/` identical to tag `v3.7.2`) | `test/mocha/` | 84 |
| q | 1.5.1 | `d180f4a0b22499607ac750b56766c8829d6bff43` | authors' record (later than tag; `spec/` identical to tag `v1.5.1`) | `spec/` without vendored `spec/lib/` | 4 |
| jszip | 3.10.1 | `643714aa770afd8fe1df6cfc7e2bde945bb0ef64` | authors' record (later than tag; `test/` identical to tag `v3.10.1`) | `test/` | 80 |
| github-readme-stats | 1.0.0 | `ffe0e8219e4b8f8184401af1b9bb28cca8ea466d` | authors' record | `tests/*.test.js`, copied from the package (`e2e/e2e.test.js` saved as `e2e__e2e.test.js`) | 24 |
| node-dir | 0.1.17 | `a57c3b1b571dd91f464ae398090ba40f64ba38a2` | authors' record | `test/test.js`, from the package's git history | 1 |
| mindjs | 1.0.0 | `e2a9e362dd530316de93cac89dcc53d8846b61f1` | authors' record | **nothing:** the test command runs `packages/**/*.{spec,test}.js` and there are none (paper Table 3: "—") | 0 |
| node-dirty | 1.1.3 | `d7fb4d4ecf0cce144efa21b674965631a7955e61` | no record; tag `v1.1.3` | `test/` | 6 |
| node-fs-extra | 11.3.0 | `176ad6a6dbdec503c2d79fa70d17df32dff49972` | no record; tag `11.3.0` | `lib/**/__tests__/`, `test.mjs` | 97 |
| node-graceful-fs | 4.2.11 | `514861c372899df14beb7aaecca4cdbb498d7d11` | no record; tag `v4.2.11` | `test/`, `test.js` | 19 |
| node-jsonfile | 6.1.0 | `9c6478a85899a9318547a6e9514b0403166d8c5c` | no record; tag `6.1.0` | `test/` | 4 |
| node-uneval | 0.1.2 | `7578dc67090f650a171610a08ea529eba9d27438` | no record; tag `v0.1.2` | `test.js` | 1 |
| plural | 1.1.0 | `f0027d66ecb37ce0108c8bcb4a6a448d1bf64047` | no record; tag `v1.1.0` | `test.js` | 1 |
| pull-stream | 3.7.0 | `32972c0f5b486b4ca4242e354c39e1d71486fec7` | no record; tag `v3.7.0` | `test/` | 19 |
| node-geo-point | 2.0.2 | — | no record, and no `2.0.2` tag (tags stop at `v1.1.5`) | `src/geo-point.spec.ts`, copied from the package (not overwritten there) | 1 |

Repositories: github.com/tj/commander.js, gitlab.com/autokent/crawler-url-parser, gitlab.com/demsking/image-downloader,
github.com/eslint/eslint, github.com/yeoman/yo, github.com/expressjs/express, github.com/petkaantonov/bluebird,
github.com/kriskowal/q, github.com/Stuk/jszip, github.com/anuraghazra/github-readme-stats, github.com/fshost/node-dir,
github.com/mindjs/mindjs, github.com/felixge/node-dirty, github.com/jprichardson/node-fs-extra,
github.com/isaacs/node-graceful-fs, github.com/jprichardson/node-jsonfile, github.com/chakrit/node-uneval,
github.com/swang/plural, github.com/pull-stream/pull-stream, github.com/rainder/node-geo-point
(`owner/repo` in a package.json is npm's shorthand for GitHub).

**Checks done (2026-10-26):**
- Every file in `human/` is byte-identical to the commit listed above (or to the package).
- For bluebird, express and q, the authors' recorded commit was also found independently, by searching the
  history for the commit whose code matches the package's copy file for file. Both methods agree.
- For the 8 projects without a record, the tag's code was compared with the package's copy (all non-empty,
  non-test files). Same code, except the LICENSE year (node-graceful-fs) and `appveyor.yml` (node-jsonfile).
  `package.json` differs everywhere, because JSTestCraft added test libraries to it.
- **9,373 of 15,473 files in `dataset.zip` (outside `node_modules`) are 0 bytes as published**, including source
  files and node-fs-extra's original tests. Only non-empty files could be compared.

## Deliberately NOT copied
- `baseline/baseline/testpilot/.env`, which probably holds an API key. It was never opened.
- `node_modules/`, coverage folders, the TestPilot `tests/test_N.js` files (all 0 bytes; the tests are
  rebuilt from `prompts.json`), the Nessie artefact (it has no tests for this dataset), and `ut-code/`.
- To **run** tests (pilot step 7), the dataset folder can't be used directly: its `node_modules` are nearly all
  0-byte files (found 2026-11-07). The `pilot-runner` image rebuilds each project instead (`scripts/run_tests.py`,
  `scripts/run_image/`), and `run_env/` holds the files it needs from the package. Never mount `baseline/` (it has the `.env`).
