# Pilot analysis

Written by `scripts/pilot_analysis.py`. 168 items: 120 random, 48 flagged extras. How often something occurs uses the random items only; precision also uses the extras. Pilot numbers show direction, not final values.

Category wordings marked `(?)` in `labels/category_map.csv` are counted as that category: setup_cleanup_in_test (1), test_does_too_much (1).

## Step-0 criteria
| criterion | result | met |
|---|---|---|
| at least 3 problem categories no smell covers | 16 occur | yes |
| at least 80% of sampled tests can run | 159/168 (95%) | yes |
| at most 5 minutes labelling per test | mean 2.5, max 5 | yes |

## RQ1.1 Problems per source
Share of random tests with each problem category (the Pass A problems, mapped by `labels/category_map.csv`).

| category | human (n=24) | single_plain (n=24) | single_step (n=24) | testpilot (n=24) | jstestcraft (n=24) | all LLM (n=96) |
|---|---|---|---|---|---|---|
| assertion_in_callback | 4/24 (17%) | 5/24 (21%) | 3/24 (12%) | 10/24 (42%) | 2/24 (8%) | 20/96 (21%) |
| too_many_comments | 1/24 (4%) | 3/24 (12%) | 0/24 (0%) | 8/24 (33%) | 5/24 (21%) | 16/96 (17%) |
| test_does_too_much | 5/24 (21%) | 3/24 (12%) | 1/24 (4%) | 8/24 (33%) | 0/24 (0%) | 12/96 (12%) |
| undescriptive_names | 5/24 (21%) | 2/24 (8%) | 3/24 (12%) | 0/24 (0%) | 7/24 (29%) | 12/96 (12%) |
| setup_cleanup_in_test | 3/24 (12%) | 1/24 (4%) | 0/24 (0%) | 9/24 (38%) | 0/24 (0%) | 10/96 (10%) |
| many_cases_in_one_test | 0/24 (0%) | 1/24 (4%) | 0/24 (0%) | 6/24 (25%) | 2/24 (8%) | 9/96 (9%) |
| function_defined_in_test | 3/24 (12%) | 2/24 (8%) | 2/24 (8%) | 0/24 (0%) | 2/24 (8%) | 6/96 (6%) |
| calls_nonexistent | 0/24 (0%) | 4/24 (17%) | 4/24 (17%) | 0/24 (0%) | 2/24 (8%) | 10/96 (10%) |
| assertion_checks_wrong_thing | 0/24 (0%) | 0/24 (0%) | 1/24 (4%) | 2/24 (8%) | 4/24 (17%) | 7/96 (7%) |
| empty_test | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 3/24 (12%) | 3/96 (3%) |
| hard_to_read | 1/24 (4%) | 1/24 (4%) | 1/24 (4%) | 1/24 (4%) | 1/24 (4%) | 4/96 (4%) |
| mock_misses_code | 0/24 (0%) | 0/24 (0%) | 1/24 (4%) | 0/24 (0%) | 5/24 (21%) | 6/96 (6%) |
| does_not_test_project | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 4/24 (17%) | 4/96 (4%) |
| own_copy_of_project_code | 0/24 (0%) | 0/24 (0%) | 1/24 (4%) | 0/24 (0%) | 3/24 (12%) | 4/96 (4%) |
| touches_private_internals | 0/24 (0%) | 1/24 (4%) | 3/24 (12%) | 1/24 (4%) | 0/24 (0%) | 5/96 (5%) |
| weak_assertion | 0/24 (0%) | 0/24 (0%) | 2/24 (8%) | 0/24 (0%) | 2/24 (8%) | 4/96 (4%) |
| expected_value_from_output | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 1/24 (4%) | 0/24 (0%) | 1/96 (1%) |
| wrong_arguments | 0/24 (0%) | 2/24 (8%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 2/96 (2%) |
| assertion_may_not_run | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/96 (0%) |
| console_logging | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/96 (0%) |
| depends_on_other_test | 2/24 (8%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/96 (0%) |
| random_input | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 1/24 (4%) | 1/96 (1%) |
| commented_out_code | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 1/24 (4%) | 1/96 (1%) |
| **any problem** | 15/24 (62%) | 18/24 (75%) | 14/24 (58%) | 23/24 (96%) | 22/24 (92%) | 77/96 (80%) |
| **categories per test (mean)** | 1.00 | 1.04 | 0.92 | 1.92 | 1.83 | 1.43 |

Smells on the Pass A checklist, per source (random tests).

| smell | human (n=24) | single_plain (n=24) | single_step (n=24) | testpilot (n=24) | jstestcraft (n=24) | all LLM (n=96) |
|---|---|---|---|---|---|---|
| assertion_roulette | 9/24 (38%) | 12/24 (50%) | 10/24 (42%) | 9/24 (38%) | 9/24 (38%) | 40/96 (42%) |
| eager_test | 1/24 (4%) | 1/24 (4%) | 0/24 (0%) | 7/24 (29%) | 0/24 (0%) | 8/96 (8%) |
| magic_number | 8/24 (33%) | 4/24 (17%) | 2/24 (8%) | 4/24 (17%) | 2/24 (8%) | 12/96 (12%) |
| conditional_test_logic | 3/24 (12%) | 2/24 (8%) | 2/24 (8%) | 15/24 (62%) | 1/24 (4%) | 20/96 (21%) |
| exception_handling | 4/24 (17%) | 3/24 (12%) | 1/24 (4%) | 14/24 (58%) | 0/24 (0%) | 18/96 (19%) |
| sensitive_equality | 1/24 (4%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/96 (0%) |
| real_files_or_network | 9/24 (38%) | 6/24 (25%) | 5/24 (21%) | 12/24 (50%) | 0/24 (0%) | 23/96 (24%) |
| indirect_testing | 0/24 (0%) | 1/24 (4%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 1/96 (1%) |
| sleepy_test | 1/24 (4%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/96 (0%) |
| duplicate_assert | 1/24 (4%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/24 (0%) | 0/96 (0%) |
| general_fixture | 1/24 (4%) | 0/24 (0%) | 2/24 (8%) | 0/24 (0%) | 1/24 (4%) | 3/96 (3%) |
| no_assertion | 2/24 (8%) | 0/24 (0%) | 1/24 (4%) | 0/24 (0%) | 3/24 (12%) | 4/96 (4%) |

## RQ1.2 Which problems occur mostly in LLM tests, and which mostly in human tests
Human vs LLM share per category (random tests); `none` = no detector smell covers it.

| category | matching smell | human | LLM | note |
|---|---|---|---|---|
| assertion_in_callback | none | 4/24 (17%) | 20/96 (21%) |  |
| too_many_comments | snuts OvercommentedTest | 1/24 (4%) | 16/96 (17%) |  |
| test_does_too_much | snuts VerboseStatement | 5/24 (21%) | 12/96 (12%) |  |
| undescriptive_names | snuts AnonymousTest, snuts IdenticalTestDescription | 5/24 (21%) | 12/96 (12%) |  |
| setup_cleanup_in_test | none | 3/24 (12%) | 10/96 (10%) |  |
| many_cases_in_one_test | aromadr ConditionalTest | 0/24 (0%) | 9/96 (9%) | only in LLM tests |
| function_defined_in_test | none | 3/24 (12%) | 6/96 (6%) |  |
| calls_nonexistent | none | 0/24 (0%) | 10/96 (10%) | only in LLM tests |
| assertion_checks_wrong_thing | none | 0/24 (0%) | 7/96 (7%) | only in LLM tests |
| empty_test | aromadr EmptyTest, snuts CommentsOnlyTest, aromadr UnknownTest | 0/24 (0%) | 3/96 (3%) | only in LLM tests |
| hard_to_read | none | 1/24 (4%) | 4/96 (4%) |  |
| mock_misses_code | none | 0/24 (0%) | 6/96 (6%) | only in LLM tests |
| does_not_test_project | none | 0/24 (0%) | 4/96 (4%) | only in LLM tests |
| own_copy_of_project_code | none | 0/24 (0%) | 4/96 (4%) | only in LLM tests |
| touches_private_internals | none | 0/24 (0%) | 5/96 (5%) | only in LLM tests |
| weak_assertion | none | 0/24 (0%) | 4/96 (4%) | only in LLM tests |
| expected_value_from_output | none | 0/24 (0%) | 1/96 (1%) | only in LLM tests |
| wrong_arguments | none | 0/24 (0%) | 2/96 (2%) | only in LLM tests |
| assertion_may_not_run | aromadr ConditionalTest, snuts ConditionalTestLogic, aromadr ExceptionHandling | 0/24 (0%) | 0/96 (0%) |  |
| console_logging | aromadr RedundantPrint, snuts TranscriptingTest | 0/24 (0%) | 0/96 (0%) |  |
| depends_on_other_test | none | 2/24 (8%) | 0/96 (0%) | only in human tests |
| random_input | none | 0/24 (0%) | 1/96 (1%) | only in LLM tests |
| commented_out_code | none | 0/24 (0%) | 1/96 (1%) | only in LLM tests |

## RQ1.3 Recall and precision per category, and problems no detector flags
Present = the rater gave the test that category; flagged = a matching smell (`labels/codebook.md`) flagged the test. Recall and false alarm rate: random tests; precision: all items. AromaDr's Conditional Test counts for many_cases_in_one_test although the codebook says loops only: its flags don't say whether a loop or an if was found.

| category | present (random) | caught orig | recall orig | flags right orig | precision orig | false alarm rate orig | caught patched | recall patched | flags right patched | precision patched | false alarm rate patched |
|---|---|---|---|---|---|---|---|---|---|---|---|
| too_many_comments | 17 | 5/17 | 0.29 | 9/15 | 0.60 | 0.03 | 5/17 | 0.29 | 9/15 | 0.60 | 0.03 |
| test_does_too_much | 17 | 1/17 | 0.06 | 2/6 | 0.33 | 0.02 | 1/17 | 0.06 | 2/6 | 0.33 | 0.02 |
| undescriptive_names | 17 | 0/17 | 0.00 | 1/9 | 0.11 | 0.02 | 0/17 | 0.00 | 1/11 | 0.09 | 0.02 |
| many_cases_in_one_test | 9 | 3/9 | 0.33 | 5/36 | 0.14 | 0.18 | 3/9 | 0.33 | 5/38 | 0.13 | 0.18 |
| empty_test | 3 | 3/3 | 1.00 | 8/163 | 0.05 | 0.98 | 3/3 | 1.00 | 8/14 | 0.57 | 0.04 |
| assertion_may_not_run | 0 | 0/0 | — | 2/46 | 0.04 | 0.23 | 0/0 | — | 2/46 | 0.04 | 0.23 |
| console_logging | 0 | 0/0 | — | 1/5 | 0.20 | 0.02 | 0/0 | — | 2/7 | 0.29 | 0.02 |

Categories no smell covers (recall 0):

| category | present (random) | present (all items) |
|---|---|---|
| assertion_in_callback | 24 | 39 |
| setup_cleanup_in_test | 13 | 17 |
| function_defined_in_test | 9 | 12 |
| calls_nonexistent | 10 | 11 |
| assertion_checks_wrong_thing | 7 | 8 |
| hard_to_read | 5 | 8 |
| mock_misses_code | 6 | 7 |
| does_not_test_project | 4 | 5 |
| own_copy_of_project_code | 4 | 5 |
| touches_private_internals | 5 | 5 |
| weak_assertion | 4 | 5 |
| expected_value_from_output | 1 | 3 |
| wrong_arguments | 2 | 3 |
| depends_on_other_test | 2 | 2 |
| random_input | 1 | 2 |
| commented_out_code | 1 | 1 |

Problems no detector flags: per category, random tests that have it, how many a matching smell flags (patched detectors), and how many go unflagged. One test can count in several categories.

| category | present | flagged by a matching smell | not flagged |
|---|---|---|---|
| assertion_in_callback | 24 | 0 | 24/24 (100%) |
| too_many_comments | 17 | 5 | 12/17 (71%) |
| test_does_too_much | 17 | 1 | 16/17 (94%) |
| undescriptive_names | 17 | 0 | 17/17 (100%) |
| setup_cleanup_in_test | 13 | 0 | 13/13 (100%) |
| many_cases_in_one_test | 9 | 3 | 6/9 (67%) |
| function_defined_in_test | 9 | 0 | 9/9 (100%) |
| calls_nonexistent | 10 | 0 | 10/10 (100%) |
| assertion_checks_wrong_thing | 7 | 0 | 7/7 (100%) |
| empty_test | 3 | 3 | 0/3 (0%) |
| hard_to_read | 5 | 0 | 5/5 (100%) |
| mock_misses_code | 6 | 0 | 6/6 (100%) |
| does_not_test_project | 4 | 0 | 4/4 (100%) |
| own_copy_of_project_code | 4 | 0 | 4/4 (100%) |
| touches_private_internals | 5 | 0 | 5/5 (100%) |
| weak_assertion | 4 | 0 | 4/4 (100%) |
| expected_value_from_output | 1 | 0 | 1/1 (100%) |
| wrong_arguments | 2 | 0 | 2/2 (100%) |
| assertion_may_not_run | 0 | 0 | 0/0 (—) |
| console_logging | 0 | 0 | 0/0 (—) |
| depends_on_other_test | 2 | 0 | 2/2 (100%) |
| random_input | 1 | 0 | 1/1 (100%) |
| commented_out_code | 1 | 0 | 1/1 (100%) |
| **total** | 161 | 12 | 149/161 (93%) |

Problems no detector flags, per source: random tests, the problems they have (one test can count in several categories), and how many a matching smell flags.

| source | tests | problems | flagged orig | not flagged orig | flagged patched | not flagged patched |
|---|---|---|---|---|---|---|
| human | 24 | 24 | 1 | 23/24 (96%) | 1 | 23/24 (96%) |
| single_plain | 24 | 25 | 1 | 24/25 (96%) | 1 | 24/25 (96%) |
| single_step | 24 | 22 | 0 | 22/22 (100%) | 0 | 22/22 (100%) |
| testpilot | 24 | 46 | 7 | 39/46 (85%) | 7 | 39/46 (85%) |
| jstestcraft | 24 | 44 | 3 | 41/44 (93%) | 3 | 41/44 (93%) |
| all LLM | 96 | 137 | 11 | 126/137 (92%) | 11 | 126/137 (92%) |
| **all random** | 120 | 161 | 12 | 149/161 (93%) | 12 | 149/161 (93%) |

## RQ1.4 When a smell is detected, is it a real problem?
From Pass B (all items): flags per version, how many the rater confirmed (= precision), and of the confirmed ones how many are real problems.

| smell | flags orig | confirmed orig | flags patched | confirmed patched | confirmed (either) | real | not real | undecided | share real |
|---|---|---|---|---|---|---|---|---|---|
| aromadr UnknownTest | 163 | 12/163 (7%) | 14 | 12/14 (86%) | 12 | 5 | 2 | 5 | 42% |
| aromadr AssertionRoulette | 0 | — | 69 | 61/69 (88%) | 61 | 1 | 60 | 0 | 2% |
| aromadr MagicNumberTest | 0 | — | 40 | 36/40 (90%) | 36 | 4 | 32 | 0 | 11% |
| aromadr ConditionalTest | 36 | 36/36 (100%) | 38 | 38/38 (100%) | 38 | 5 | 33 | 0 | 13% |
| snuts ConditionalTestLogic | 31 | 31/31 (100%) | 31 | 31/31 (100%) | 31 | 5 | 26 | 0 | 16% |
| aromadr ExceptionHandling | 25 | 25/25 (100%) | 25 | 25/25 (100%) | 25 | 3 | 22 | 0 | 12% |
| snuts OvercommentedTest | 15 | 15/15 (100%) | 15 | 15/15 (100%) | 15 | 8 | 3 | 4 | 53% |
| aromadr EmptyTest | 9 | 9/9 (100%) | 9 | 9/9 (100%) | 9 | 5 | 0 | 4 | 56% |
| aromadr RedundantPrint | 5 | 5/5 (100%) | 7 | 7/7 (100%) | 7 | 0 | 7 | 0 | 0% |
| aromadr DuplicateAssert | 0 | — | 7 | 6/7 (86%) | 6 | 0 | 6 | 0 | 0% |
| snuts AnonymousTest | 5 | 1/5 (20%) | 7 | 2/7 (29%) | 2 | 2 | 0 | 0 | 100% |
| snuts VerboseStatement | 6 | 6/6 (100%) | 6 | 6/6 (100%) | 6 | 6 | 0 | 0 | 100% |
| snuts CommentsOnlyTest | 5 | 5/5 (100%) | 5 | 5/5 (100%) | 5 | 5 | 0 | 0 | 100% |
| snuts IdenticalTestDescription | 4 | 0/4 (0%) | 4 | 0/4 (0%) | 0 | 0 | 0 | 0 | — |
| snuts NonFunctionalStatement | 3 | 3/3 (100%) | 3 | 3/3 (100%) | 3 | 0 | 3 | 0 | 0% |
| aromadr SleepyTest | 3 | 3/3 (100%) | 3 | 3/3 (100%) | 3 | 0 | 3 | 0 | 0% |

## RQ1.5 Original vs patched detectors, per test style
Checklist smells only (the blind Pass A label = present), random tests. TP/FP/FN = flagged and present / flagged, not present / present, not flagged. Rows where nothing is present or flagged are left out. "not per test" = the detector reports every flag of this smell outside the tests (SNUTS General Fixture: on the hook), so it can't be scored per test.

| detector smell | style | tests | present | TP/FP/FN orig | precision orig | recall orig | TP/FP/FN patched | precision patched | recall patched |
|---|---|---|---|---|---|---|---|---|---|
| aromadr AssertionRoulette | mocha-assert | 108 | 45 | 0/0/45 | — | 0.00 | 45/4/0 | 0.92 | 1.00 |
| aromadr AssertionRoulette | tape | 4 | 2 | 0/0/2 | — | 0.00 | 2/0/0 | 1.00 | 1.00 |
| aromadr AssertionRoulette | chai | 4 | 1 | 0/0/1 | — | 0.00 | 1/0/0 | 1.00 | 1.00 |
| aromadr AssertionRoulette | jest | 4 | 1 | 0/0/1 | — | 0.00 | 0/0/1 | — | 0.00 |
| aromadr ConditionalTest | mocha-assert | 108 | 21 | 21/0/0 | 1.00 | 1.00 | 21/0/0 | 1.00 | 1.00 |
| aromadr ConditionalTest | tape | 4 | 2 | 2/0/0 | 1.00 | 1.00 | 2/0/0 | 1.00 | 1.00 |
| snuts ConditionalTestLogic | mocha-assert | 108 | 21 | 15/0/6 | 1.00 | 0.71 | 15/0/6 | 1.00 | 0.71 |
| snuts ConditionalTestLogic | tape | 4 | 2 | 2/0/0 | 1.00 | 1.00 | 2/0/0 | 1.00 | 1.00 |
| aromadr DuplicateAssert | tape | 4 | 1 | 0/0/1 | — | 0.00 | 1/0/0 | 1.00 | 1.00 |
| aromadr ExceptionHandling | mocha-assert | 108 | 19 | 15/0/4 | 1.00 | 0.79 | 15/0/4 | 1.00 | 0.79 |
| aromadr ExceptionHandling | jest | 4 | 3 | 0/0/3 | — | 0.00 | 0/0/3 | — | 0.00 |
| snuts GeneralFixture | mocha-assert | 108 | 4 | 0/0/4 | not per test | not per test | 0/0/4 | not per test | not per test |
| aromadr MagicNumberTest | mocha-assert | 108 | 15 | 0/0/15 | — | 0.00 | 15/2/0 | 0.88 | 1.00 |
| aromadr MagicNumberTest | tape | 4 | 3 | 0/0/3 | — | 0.00 | 3/0/0 | 1.00 | 1.00 |
| aromadr MagicNumberTest | chai | 4 | 2 | 0/0/2 | — | 0.00 | 2/0/0 | 1.00 | 1.00 |
| aromadr UnknownTest | mocha-assert | 108 | 4 | 4/104/0 | 0.04 | 1.00 | 4/2/0 | 0.67 | 1.00 |
| aromadr UnknownTest | tape | 4 | 0 | 0/4/0 | 0.00 | — | 0/0/0 | — | — |
| aromadr UnknownTest | chai | 4 | 0 | 0/4/0 | 0.00 | — | 0/0/0 | — | — |
| aromadr UnknownTest | jest | 4 | 2 | 2/0/0 | 1.00 | 1.00 | 2/0/0 | 1.00 | 1.00 |
| snuts SensitiveEquality | chai | 4 | 1 | 0/0/1 | — | 0.00 | 0/0/1 | — | 0.00 |
| aromadr SleepyTest | jest | 4 | 1 | 0/0/1 | — | 0.00 | 0/0/1 | — | 0.00 |

Flags outside any test (in a hook, a helper or the file body) belong to no test and are left out of every per-test number; outside/all flags, all pilot files: aromadr EmptyTest 2/34 (original); aromadr EmptyTest 2/34 (patched); aromadr UnknownTest 3/2066 (original); aromadr UnknownTest 3/60 (patched); snuts ConditionalTestLogic 67/502 (original); snuts ConditionalTestLogic 67/502 (patched); snuts GeneralFixture 3/3 (original); snuts GeneralFixture 4/4 (patched); snuts NonFunctionalStatement 8/96 (original); snuts NonFunctionalStatement 8/96 (patched); snuts VerboseStatement 7/59 (original); snuts VerboseStatement 7/59 (patched).

Why the wrong flags (Pass B, present = n) were wrong, by which version raised them:

| reason | original only | patched only | both | total |
|---|---|---|---|---|
| framework not understood | 149 | 0 | 0 | 149 |
| indirect code | 0 | 0 | 2 | 2 |
| other | 0 | 1 | 0 | 1 |
| rule differs | 0 | 12 | 4 | 16 |
| threshold | 0 | 1 | 4 | 5 |

## RQ1.6 Do tests with a problem fail or crash more often?
Run results (`runs.csv`) of the random items with each category (the flagged extras are left out: they are drawn because a detector flagged them); "pass, no assertion" = passed but marked as having no assertion.

| category | tests | pass | pass, no assertion | fail | error | cant_run | pending | fail or error |
|---|---|---|---|---|---|---|---|---|
| assertion_in_callback | 24 | 14 | 0 | 3 | 7 | 0 | 0 | 10/24 (42%) |
| too_many_comments | 17 | 9 | 1 | 5 | 2 | 0 | 0 | 7/17 (41%) |
| test_does_too_much | 17 | 8 | 1 | 2 | 6 | 0 | 0 | 8/17 (47%) |
| undescriptive_names | 17 | 8 | 1 | 1 | 3 | 3 | 1 | 4/17 (24%) |
| setup_cleanup_in_test | 13 | 8 | 0 | 3 | 2 | 0 | 0 | 5/13 (38%) |
| many_cases_in_one_test | 9 | 1 | 0 | 7 | 1 | 0 | 0 | 8/9 (89%) |
| function_defined_in_test | 9 | 5 | 0 | 1 | 3 | 0 | 0 | 4/9 (44%) |
| calls_nonexistent | 10 | 0 | 0 | 2 | 0 | 8 | 0 | 2/10 (20%) |
| assertion_checks_wrong_thing | 7 | 4 | 0 | 2 | 1 | 0 | 0 | 3/7 (43%) |
| empty_test | 3 | 0 | 1 | 0 | 0 | 0 | 2 | 0/3 (0%) |
| hard_to_read | 5 | 4 | 0 | 0 | 0 | 1 | 0 | 0/5 (0%) |
| mock_misses_code | 6 | 1 | 0 | 0 | 5 | 0 | 0 | 5/6 (83%) |
| does_not_test_project | 4 | 1 | 0 | 2 | 0 | 0 | 1 | 2/4 (50%) |
| own_copy_of_project_code | 4 | 2 | 0 | 1 | 1 | 0 | 0 | 2/4 (50%) |
| touches_private_internals | 5 | 3 | 0 | 1 | 1 | 0 | 0 | 2/5 (40%) |
| weak_assertion | 4 | 2 | 0 | 0 | 2 | 0 | 0 | 2/4 (50%) |
| expected_value_from_output | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 1/1 (100%) |
| wrong_arguments | 2 | 0 | 0 | 0 | 2 | 0 | 0 | 2/2 (100%) |
| assertion_may_not_run | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| console_logging | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — |
| depends_on_other_test | 2 | 0 | 0 | 1 | 1 | 0 | 0 | 2/2 (100%) |
| random_input | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 1/1 (100%) |
| commented_out_code | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0/1 (0%) |
| **no category** | 28 | 26 | 1 | 0 | 1 | 0 | 0 | 1/28 (4%) |
| **all random items** | 120 | 71 | 4 | 15 | 20 | 8 | 2 | 35/120 (29%) |
| all items (with the flagged extras) | 168 | 98 | 8 | 24 | 25 | 9 | 4 | 49/168 (29%) |

Fail or error, split by whether a matching smell flagged the test (patched detectors, random items):

| category | flagged | missed by the detectors |
|---|---|---|
| too_many_comments | 2/5 (40%) | 5/12 (42%) |
| test_does_too_much | 1/1 (100%) | 7/16 (44%) |
| undescriptive_names | — | 4/17 (24%) |
| many_cases_in_one_test | 3/3 (100%) | 5/6 (83%) |
| empty_test | 0/3 (0%) | — |
| assertion_may_not_run | — | — |
| console_logging | — | — |

## Minutes per test (Pass A)
All items, by source.

| source | items | mean | median | max | over 5 |
|---|---|---|---|---|---|
| human | 35 | 2.4 | 2 | 5 | 0 |
| single_plain | 31 | 2.3 | 2 | 4 | 0 |
| single_step | 28 | 2.5 | 2 | 5 | 0 |
| testpilot | 39 | 3.1 | 3 | 5 | 0 |
| jstestcraft | 35 | 2.2 | 2 | 5 | 0 |
| **all** | 168 | 2.5 | 2 | 5 | 0 |

## Agreement with the second rater
34 items labelled by both. Agreement = share of items with the same y/n; kappa = Cohen's kappa ("—" when both always say the same thing, so it can't be computed). Smells first, then categories.

| label | first rater (y) | second rater (y) | agreement | kappa |
|---|---|---|---|---|
| assertion_roulette | 16 | 16 | 1.00 | 1.00 |
| eager_test | 3 | 3 | 1.00 | 1.00 |
| magic_number | 9 | 9 | 1.00 | 1.00 |
| conditional_test_logic | 4 | 4 | 1.00 | 1.00 |
| exception_handling | 4 | 4 | 1.00 | 1.00 |
| sensitive_equality | 0 | 0 | 1.00 | — |
| real_files_or_network | 6 | 6 | 1.00 | 1.00 |
| indirect_testing | 1 | 2 | 0.97 | 0.65 |
| sleepy_test | 0 | 0 | 1.00 | — |
| duplicate_assert | 0 | 0 | 1.00 | — |
| general_fixture | 1 | 2 | 0.97 | 0.65 |
| no_assertion | 2 | 2 | 1.00 | 1.00 |
| assertion_checks_wrong_thing | 3 | 6 | 0.91 | 0.62 |
| assertion_in_callback | 8 | 11 | 0.91 | 0.78 |
| assertion_may_not_run | 0 | 2 | 0.94 | 0.00 |
| calls_nonexistent | 3 | 3 | 0.94 | 0.63 |
| commented_out_code | 1 | 1 | 1.00 | 1.00 |
| depends_on_other_test | 1 | 0 | 0.97 | 0.00 |
| does_not_test_project | 1 | 1 | 0.94 | -0.03 |
| empty_test | 1 | 1 | 1.00 | 1.00 |
| expected_value_from_output | 1 | 1 | 1.00 | 1.00 |
| function_defined_in_test | 1 | 4 | 0.91 | 0.37 |
| hard_to_read | 1 | 2 | 0.91 | -0.04 |
| many_cases_in_one_test | 3 | 4 | 0.97 | 0.84 |
| mock_misses_code | 3 | 6 | 0.91 | 0.62 |
| own_copy_of_project_code | 2 | 2 | 1.00 | 1.00 |
| random_input | 1 | 1 | 1.00 | 1.00 |
| setup_cleanup_in_test | 0 | 3 | 0.91 | 0.00 |
| test_does_too_much | 3 | 1 | 0.88 | -0.05 |
| too_many_comments | 3 | 2 | 0.97 | 0.78 |
| touches_private_internals | 1 | 1 | 1.00 | 1.00 |
| undescriptive_names | 6 | 4 | 0.76 | 0.07 |
| weak_assertion | 1 | 3 | 0.88 | -0.05 |

## Copy check (leakage)
Shared code with the most similar human test of the same project, all LLM tests (`leakage_overlap.csv`). The copies themselves were judged by hand.

| source | tests | median | max | at least 0.5 |
|---|---|---|---|---|
| single_plain | 355 | 0.07 | 0.28 | 0 |
| single_step | 428 | 0.07 | 0.36 | 0 |
| testpilot | 419 | 0.07 | 0.46 | 0 |
| jstestcraft | 566 | 0.04 | 0.22 | 0 |

## What never reaches the sample
All files of the pilot projects (`files_index.csv`). A file that can't be parsed or holds no test has no test to draw; an LLM test is drawn only if its function is a matched target.

| source | files | can't be parsed | no test found | tests | of them pending stubs | tests without a matched target | tests that can be drawn |
|---|---|---|---|---|---|---|---|
| human | 37 | 0 | 0 | 325 | 0 | — | 325 |
| single_plain | 56 | 0 | 0 | 355 | 0 | 0 | 355 |
| single_step | 56 | 0 | 0 | 428 | 0 | 0 | 428 |
| testpilot | 404 | 0 | 0 | 419 | 0 | 84 | 335 |
| jstestcraft | 65 | 2 | 1 | 566 | 11 | 59 | 507 |

Files a detector could not analyse (`detector_files.csv`; such a file has no flags, which is not the same as no smell): none.

## TestPilot's own run
The status TestPilot recorded for each of its tests in the pilot projects (`report.json`), by where the test's prompt came from (`prompts.json`): base = a first prompt, refined = a prompt with more context added, retry = a prompt that sent a failing test and its error back. A test several prompts gave counts under the earliest kind. "mocha not found" = it failed with `Cannot find module 'mocha'`, a fault of that run's setup, not of the test.

| prompt | test files | PASSED | FAILED | failed: mocha not found | failed: other module not found | failed: assertion | failed: timeout | failed: other error |
|---|---|---|---|---|---|---|---|---|
| base | 86 | 24 | 62 | 26 | 5 | 12 | 3 | 16 |
| refined | 156 | 54 | 102 | 44 | 8 | 20 | 2 | 28 |
| retry | 162 | 87 | 75 | 0 | 7 | 38 | 6 | 24 |
| **all** | 404 | 165 | 239 | 70 | 20 | 70 | 11 | 68 |

TestPilot's status against this study's run, sampled TestPilot items:

| TestPilot's status | pass | fail | error | cant_run | pending |
|---|---|---|---|---|---|
| FAILED | 2 | 11 | 9 | 1 | 0 |
| PASSED | 16 | 0 | 0 | 0 | 0 |

## JSTestCraft's null-snippet flag against the labels
The flag is a text search for files that say the code they were given was null or empty (`import_external.py`). Sampled JSTestCraft items, by whether their file has the flag and whether Pass A gave them one of the categories for a test that doesn't test the project.

| file flagged | items | does_not_test_project | own_copy_of_project_code | empty_test | any of the three |
|---|---|---|---|---|---|
| yes | 8 | 3 | 0 | 5 | 8 |
| no | 27 | 2 | 4 | 3 | 8 |

## Per file (to compare with Panichella et al.)
Share of test files each smell flags, original / patched, all pilot files.

| smell | human (files=37) | single_plain (files=56) | single_step (files=56) | testpilot (files=404) | jstestcraft (files=62) |
|---|---|---|---|---|---|
| aromadr AssertionRoulette | 0% / 59% | 0% / 75% | 0% / 89% | 0% / 37% | 0% / 56% |
| aromadr ConditionalTest | 27% / 43% | 41% / 41% | 32% / 32% | 46% / 46% | 26% / 26% |
| aromadr DuplicateAssert | 0% / 14% | 0% / 11% | 0% / 5% | 0% / 7% | 0% / 3% |
| aromadr EmptyTest | 3% / 3% | 0% / 0% | 0% / 0% | 0% / 0% | 8% / 8% |
| aromadr ExceptionHandling | 3% / 3% | 9% / 9% | 12% / 12% | 48% / 48% | 18% / 18% |
| aromadr MagicNumberTest | 0% / 62% | 0% / 46% | 0% / 50% | 0% / 35% | 0% / 42% |
| aromadr RedundantPrint | 14% / 22% | 0% / 0% | 0% / 0% | 2% / 2% | 0% / 0% |
| aromadr SleepyTest | 3% / 8% | 9% / 9% | 5% / 5% | 2% / 2% | 5% / 5% |
| aromadr UnknownTest | 81% / 19% | 100% / 5% | 100% / 4% | 100% / 0% | 100% / 8% |
| snuts AnonymousTest | 22% / 30% | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% |
| snuts CommentsOnlyTest | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% | 6% / 6% |
| snuts ConditionalTestLogic | 43% / 43% | 41% / 41% | 34% / 34% | 41% / 41% | 42% / 42% |
| snuts GeneralFixture | 0% / 0% | 0% / 0% | 4% / 4% | 0% / 0% | 2% / 3% |
| snuts IdenticalTestDescription | 11% / 11% | 2% / 2% | 0% / 0% | 0% / 0% | 3% / 3% |
| snuts NonFunctionalStatement | 3% / 3% | 7% / 7% | 12% / 12% | 6% / 6% | 11% / 11% |
| snuts OvercommentedTest | 5% / 5% | 0% / 0% | 0% / 0% | 28% / 28% | 3% / 3% |
| snuts VerboseStatement | 5% / 5% | 0% / 0% | 2% / 2% | 12% / 12% | 10% / 10% |

Recount one number per table by hand before relying on it.
