# Full study analysis

Written by `scripts/analysis.py`. 1123 items: 1000 random, 123 flagged extras. How often something occurs uses the random items only; precision also uses the extras. Shares come with a 95% Wilson interval, recall and precision with it in brackets; kappa with a 95% interval (standard error after Cohen 1960).

Labels: the first rater's, except on the 100 items both raters labelled, where every disagreement (117) was settled by consensus (`labels/full/consensus.csv`); 43 of them changed the first rater's label. Agreement is reported on the independent labels.

## RQ1.1 Problems per source
Share of random tests with each problem category (the Pass A problems, mapped by `labels/full/category_map.csv`).

| category | human (n=200) | single_plain (n=200) | single_step (n=200) | testpilot (n=200) | jstestcraft (n=200) | all LLM (n=800) |
|---|---|---|---|---|---|---|
| too_many_comments | 1/200 (0%; 0–3%) | 5/200 (2%; 1–6%) | 7/200 (4%; 2–7%) | 160/200 (80%; 74–85%) | 101/200 (50%; 44–57%) | 273/800 (34%; 31–37%) |
| assertion_in_callback | 67/200 (34%; 27–40%) | 41/200 (20%; 15–27%) | 25/200 (12%; 9–18%) | 71/200 (36%; 29–42%) | 30/200 (15%; 11–21%) | 167/800 (21%; 18–24%) |
| calls_nonexistent | 0/200 (0%; 0–2%) | 16/200 (8%; 5–13%) | 18/200 (9%; 6–14%) | 24/200 (12%; 8–17%) | 83/200 (42%; 35–48%) | 141/800 (18%; 15–20%) |
| setup_cleanup_in_test | 19/200 (10%; 6–14%) | 11/200 (6%; 3–10%) | 17/200 (8%; 5–13%) | 42/200 (21%; 16–27%) | 13/200 (6%; 4–11%) | 83/800 (10%; 8–13%) |
| many_cases_in_one_test | 4/200 (2%; 1–5%) | 4/200 (2%; 1–5%) | 9/200 (4%; 2–8%) | 70/200 (35%; 29–42%) | 12/200 (6%; 3–10%) | 95/800 (12%; 10–14%) |
| undescriptive_names | 9/200 (4%; 2–8%) | 1/200 (0%; 0–3%) | 0/200 (0%; 0–2%) | 3/200 (2%; 1–4%) | 73/200 (36%; 30–43%) | 77/800 (10%; 8–12%) |
| touches_private_internals | 3/200 (2%; 1–4%) | 26/200 (13%; 9–18%) | 34/200 (17%; 12–23%) | 18/200 (9%; 6–14%) | 1/200 (0%; 0–3%) | 79/800 (10%; 8–12%) |
| wrong_arguments | 0/200 (0%; 0–2%) | 18/200 (9%; 6–14%) | 20/200 (10%; 7–15%) | 28/200 (14%; 10–19%) | 21/200 (10%; 7–16%) | 87/800 (11%; 9–13%) |
| expected_value_from_output | 0/200 (0%; 0–2%) | 12/200 (6%; 3–10%) | 21/200 (10%; 7–16%) | 38/200 (19%; 14–25%) | 8/200 (4%; 2–8%) | 79/800 (10%; 8–12%) |
| function_defined_in_test | 20/200 (10%; 7–15%) | 9/200 (4%; 2–8%) | 20/200 (10%; 7–15%) | 13/200 (6%; 4–11%) | 14/200 (7%; 4–11%) | 56/800 (7%; 5–9%) |
| does_not_test_project | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 2/200 (1%; 0–4%) | 13/200 (6%; 4–11%) | 61/200 (30%; 25–37%) | 76/800 (10%; 8–12%) |
| mock_misses_code | 0/200 (0%; 0–2%) | 10/200 (5%; 3–9%) | 12/200 (6%; 3–10%) | 3/200 (2%; 1–4%) | 34/200 (17%; 12–23%) | 59/800 (7%; 6–9%) |
| assertion_checks_wrong_thing | 2/200 (1%; 0–4%) | 5/200 (2%; 1–6%) | 10/200 (5%; 3–9%) | 9/200 (4%; 2–8%) | 15/200 (8%; 5–12%) | 39/800 (5%; 4–7%) |
| own_copy_of_project_code | 0/200 (0%; 0–2%) | 1/200 (0%; 0–3%) | 2/200 (1%; 0–4%) | 2/200 (1%; 0–4%) | 24/200 (12%; 8–17%) | 29/800 (4%; 3–5%) |
| weak_assertion | 3/200 (2%; 1–4%) | 2/200 (1%; 0–4%) | 2/200 (1%; 0–4%) | 6/200 (3%; 1–6%) | 10/200 (5%; 3–9%) | 20/800 (2%; 2–4%) |
| assertion_may_not_run | 6/200 (3%; 1–6%) | 1/200 (0%; 0–3%) | 0/200 (0%; 0–2%) | 6/200 (3%; 1–6%) | 3/200 (2%; 1–4%) | 10/800 (1%; 1–2%) |
| commented_out_code | 2/200 (1%; 0–4%) | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 16/200 (8%; 5–13%) | 16/800 (2%; 1–3%) |
| empty_test | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 14/200 (7%; 4–11%) | 14/800 (2%; 1–3%) |
| test_does_too_much | 1/200 (0%; 0–3%) | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 15/200 (8%; 5–12%) | 0/200 (0%; 0–2%) | 15/800 (2%; 1–3%) |
| undefined_variable | 1/200 (0%; 0–3%) | 1/200 (0%; 0–3%) | 0/200 (0%; 0–2%) | 3/200 (2%; 1–4%) | 11/200 (6%; 3–10%) | 15/800 (2%; 1–3%) |
| hard_to_read | 4/200 (2%; 1–5%) | 1/200 (0%; 0–3%) | 1/200 (0%; 0–3%) | 1/200 (0%; 0–3%) | 3/200 (2%; 1–4%) | 6/800 (1%; 0–2%) |
| rare categories (any) | 3/200 (2%; 1–4%) | 0/200 (0%; 0–2%) | 1/200 (0%; 0–3%) | 1/200 (0%; 0–3%) | 1/200 (0%; 0–3%) | 3/800 (0%; 0–1%) |
| **any problem** | 104/200 (52%; 45–59%) | 127/200 (64%; 57–70%) | 138/200 (69%; 62–75%) | 194/200 (97%; 94–99%) | 187/200 (94%; 89–96%) | 646/800 (81%; 78–83%) |
| **categories per test (mean)** | 0.72 | 0.82 | 1.00 | 2.63 | 2.74 | 1.80 |

Rare categories (in fewer than 1% of the random tests), grouped in the row "rare categories (any)": console_logging (2), depends_on_other_test (1), random_input (3), skipped_test (0).

Smells on the Pass A checklist, per source (random tests).

| smell | human (n=200) | single_plain (n=200) | single_step (n=200) | testpilot (n=200) | jstestcraft (n=200) | all LLM (n=800) |
|---|---|---|---|---|---|---|
| assertion_roulette | 57/200 (28%; 23–35%) | 76/200 (38%; 32–45%) | 73/200 (36%; 30–43%) | 88/200 (44%; 37–51%) | 46/200 (23%; 18–29%) | 283/800 (35%; 32–39%) |
| eager_test | 1/200 (0%; 0–3%) | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 27/200 (14%; 9–19%) | 2/200 (1%; 0–4%) | 29/800 (4%; 3–5%) |
| magic_number | 45/200 (22%; 17–29%) | 39/200 (20%; 15–26%) | 32/200 (16%; 12–22%) | 44/200 (22%; 17–28%) | 11/200 (6%; 3–10%) | 126/800 (16%; 13–18%) |
| conditional_test_logic | 14/200 (7%; 4–11%) | 9/200 (4%; 2–8%) | 8/200 (4%; 2–8%) | 50/200 (25%; 20–31%) | 6/200 (3%; 1–6%) | 73/800 (9%; 7–11%) |
| exception_handling | 24/200 (12%; 8–17%) | 9/200 (4%; 2–8%) | 10/200 (5%; 3–9%) | 71/200 (36%; 29–42%) | 10/200 (5%; 3–9%) | 100/800 (12%; 10–15%) |
| sensitive_equality | 1/200 (0%; 0–3%) | 0/200 (0%; 0–2%) | 0/200 (0%; 0–2%) | 2/200 (1%; 0–4%) | 0/200 (0%; 0–2%) | 2/800 (0%; 0–1%) |
| real_files_or_network | 67/200 (34%; 27–40%) | 34/200 (17%; 12–23%) | 15/200 (8%; 5–12%) | 45/200 (22%; 17–29%) | 7/200 (4%; 2–7%) | 101/800 (13%; 11–15%) |
| indirect_testing | 0/200 (0%; 0–2%) | 2/200 (1%; 0–4%) | 0/200 (0%; 0–2%) | 1/200 (0%; 0–3%) | 0/200 (0%; 0–2%) | 3/800 (0%; 0–1%) |
| sleepy_test | 17/200 (8%; 5–13%) | 5/200 (2%; 1–6%) | 3/200 (2%; 1–4%) | 3/200 (2%; 1–4%) | 0/200 (0%; 0–2%) | 11/800 (1%; 1–2%) |
| duplicate_assert | 7/200 (4%; 2–7%) | 1/200 (0%; 0–3%) | 1/200 (0%; 0–3%) | 11/200 (6%; 3–10%) | 5/200 (2%; 1–6%) | 18/800 (2%; 1–4%) |
| general_fixture | 9/200 (4%; 2–8%) | 16/200 (8%; 5–13%) | 21/200 (10%; 7–16%) | 1/200 (0%; 0–3%) | 17/200 (8%; 5–13%) | 55/800 (7%; 5–9%) |
| no_assertion | 10/200 (5%; 3–9%) | 0/200 (0%; 0–2%) | 1/200 (0%; 0–3%) | 1/200 (0%; 0–3%) | 15/200 (8%; 5–12%) | 17/800 (2%; 1–3%) |

## RQ1.2 Which problems occur mostly in LLM tests, and which mostly in human tests
Human vs LLM share per category (random tests); `none` = no detector smell covers it.

| category | matching smell | human | LLM | note |
|---|---|---|---|---|
| too_many_comments | snuts OvercommentedTest | 1/200 (0%; 0–3%) | 273/800 (34%; 31–37%) |  |
| assertion_in_callback | none | 67/200 (34%; 27–40%) | 167/800 (21%; 18–24%) |  |
| calls_nonexistent | none | 0/200 (0%; 0–2%) | 141/800 (18%; 15–20%) | only in LLM tests |
| setup_cleanup_in_test | none | 19/200 (10%; 6–14%) | 83/800 (10%; 8–13%) |  |
| many_cases_in_one_test | aromadr ConditionalTest | 4/200 (2%; 1–5%) | 95/800 (12%; 10–14%) |  |
| undescriptive_names | snuts AnonymousTest, snuts IdenticalTestDescription | 9/200 (4%; 2–8%) | 77/800 (10%; 8–12%) |  |
| touches_private_internals | none | 3/200 (2%; 1–4%) | 79/800 (10%; 8–12%) |  |
| wrong_arguments | none | 0/200 (0%; 0–2%) | 87/800 (11%; 9–13%) | only in LLM tests |
| expected_value_from_output | none | 0/200 (0%; 0–2%) | 79/800 (10%; 8–12%) | only in LLM tests |
| function_defined_in_test | none | 20/200 (10%; 7–15%) | 56/800 (7%; 5–9%) |  |
| does_not_test_project | none | 0/200 (0%; 0–2%) | 76/800 (10%; 8–12%) | only in LLM tests |
| mock_misses_code | none | 0/200 (0%; 0–2%) | 59/800 (7%; 6–9%) | only in LLM tests |
| assertion_checks_wrong_thing | none | 2/200 (1%; 0–4%) | 39/800 (5%; 4–7%) |  |
| own_copy_of_project_code | none | 0/200 (0%; 0–2%) | 29/800 (4%; 3–5%) | only in LLM tests |
| weak_assertion | none | 3/200 (2%; 1–4%) | 20/800 (2%; 2–4%) |  |
| assertion_may_not_run | aromadr ConditionalTest, snuts ConditionalTestLogic, aromadr ExceptionHandling | 6/200 (3%; 1–6%) | 10/800 (1%; 1–2%) |  |
| commented_out_code | none | 2/200 (1%; 0–4%) | 16/800 (2%; 1–3%) |  |
| empty_test | aromadr EmptyTest, snuts CommentsOnlyTest, aromadr UnknownTest | 0/200 (0%; 0–2%) | 14/800 (2%; 1–3%) | only in LLM tests |
| test_does_too_much | snuts VerboseStatement | 1/200 (0%; 0–3%) | 15/800 (2%; 1–3%) |  |
| undefined_variable | none | 1/200 (0%; 0–3%) | 15/800 (2%; 1–3%) |  |
| hard_to_read | none | 4/200 (2%; 1–5%) | 6/800 (1%; 0–2%) |  |
| rare categories (any) | see the list below | 3/200 (2%; 1–4%) | 3/800 (0%; 0–1%) |  |

Rare categories (in fewer than 1% of the random tests), grouped in the row "rare categories (any)": console_logging (2), depends_on_other_test (1), random_input (3), skipped_test (0).

## RQ1.3 Recall and precision per category, and problems no detector flags
Present = the rater gave the test that category; flagged = a matching smell (`labels/codebook.md`) flagged the test. Recall and false alarm rate: random tests; precision: all items. AromaDr's Conditional Test counts for many_cases_in_one_test although the codebook says loops only: its flags don't say whether a loop or an if was found.

| category | present (random) | caught orig | recall orig | flags right orig | precision orig | false alarm rate orig | caught patched | recall patched | flags right patched | precision patched | false alarm rate patched |
|---|---|---|---|---|---|---|---|---|---|---|---|
| too_many_comments | 274 | 58/274 | 0.21 [0.17–0.26] | 65/68 | 0.96 [0.88–0.98] | 0.00 | 58/274 | 0.21 [0.17–0.26] | 65/68 | 0.96 [0.88–0.98] | 0.00 |
| many_cases_in_one_test | 99 | 13/99 | 0.13 [0.08–0.21] | 13/100 | 0.13 [0.08–0.21] | 0.07 | 13/99 | 0.13 [0.08–0.21] | 13/103 | 0.13 [0.08–0.20] | 0.08 |
| undescriptive_names | 86 | 2/86 | 0.02 [0.01–0.08] | 7/49 | 0.14 [0.07–0.27] | 0.02 | 2/86 | 0.02 [0.01–0.08] | 7/50 | 0.14 [0.07–0.26] | 0.02 |
| assertion_may_not_run | 16 | 8/16 | 0.50 [0.28–0.72] | 10/163 | 0.06 [0.03–0.11] | 0.12 | 8/16 | 0.50 [0.28–0.72] | 10/163 | 0.06 [0.03–0.11] | 0.12 |
| empty_test | 14 | 14/14 | 1.00 [0.78–1.00] | 20/972 | 0.02 [0.01–0.03] | 0.90 | 14/14 | 1.00 [0.78–1.00] | 20/109 | 0.18 [0.12–0.27] | 0.07 |
| test_does_too_much | 16 | 7/16 | 0.44 [0.23–0.67] | 7/38 | 0.18 [0.09–0.33] | 0.03 | 7/16 | 0.44 [0.23–0.67] | 7/38 | 0.18 [0.09–0.33] | 0.03 |

Categories no smell covers (recall 0):

| category | present (random) | present (all items) |
|---|---|---|
| assertion_in_callback | 234 | 297 |
| calls_nonexistent | 141 | 149 |
| setup_cleanup_in_test | 102 | 134 |
| touches_private_internals | 82 | 92 |
| wrong_arguments | 87 | 89 |
| expected_value_from_output | 79 | 86 |
| function_defined_in_test | 76 | 84 |
| does_not_test_project | 76 | 83 |
| mock_misses_code | 59 | 59 |
| assertion_checks_wrong_thing | 41 | 42 |
| own_copy_of_project_code | 29 | 29 |
| weak_assertion | 23 | 25 |
| commented_out_code | 18 | 20 |
| undefined_variable | 16 | 16 |
| hard_to_read | 10 | 13 |

Rare categories (in fewer than 1% of the random tests), left out here, grouped elsewhere in the row "rare categories (any)": console_logging (2), depends_on_other_test (1), random_input (3), skipped_test (0).

Problems no detector flags: per category, random tests that have it, how many a matching smell flags (patched detectors), and how many go unflagged. One test can count in several categories.

| category | present | flagged by a matching smell | not flagged |
|---|---|---|---|
| too_many_comments | 274 | 58 | 216/274 (79%; 74–83%) |
| assertion_in_callback | 234 | 0 | 234/234 (100%; 98–100%) |
| calls_nonexistent | 141 | 0 | 141/141 (100%; 97–100%) |
| setup_cleanup_in_test | 102 | 0 | 102/102 (100%; 96–100%) |
| many_cases_in_one_test | 99 | 13 | 86/99 (87%; 79–92%) |
| undescriptive_names | 86 | 2 | 84/86 (98%; 92–99%) |
| touches_private_internals | 82 | 0 | 82/82 (100%; 96–100%) |
| wrong_arguments | 87 | 0 | 87/87 (100%; 96–100%) |
| expected_value_from_output | 79 | 0 | 79/79 (100%; 95–100%) |
| function_defined_in_test | 76 | 0 | 76/76 (100%; 95–100%) |
| does_not_test_project | 76 | 0 | 76/76 (100%; 95–100%) |
| mock_misses_code | 59 | 0 | 59/59 (100%; 94–100%) |
| assertion_checks_wrong_thing | 41 | 0 | 41/41 (100%; 91–100%) |
| own_copy_of_project_code | 29 | 0 | 29/29 (100%; 88–100%) |
| weak_assertion | 23 | 0 | 23/23 (100%; 86–100%) |
| assertion_may_not_run | 16 | 8 | 8/16 (50%; 28–72%) |
| commented_out_code | 18 | 0 | 18/18 (100%; 82–100%) |
| empty_test | 14 | 14 | 0/14 (0%; 0–22%) |
| test_does_too_much | 16 | 7 | 9/16 (56%; 33–77%) |
| undefined_variable | 16 | 0 | 16/16 (100%; 81–100%) |
| hard_to_read | 10 | 0 | 10/10 (100%; 72–100%) |
| rare categories (any) | 6 | 1 | 5/6 (83%; 44–97%) |
| **total** | 1584 | 103 | 1481/1584 (93%; 92–95%) |

Problems no detector flags, per source: random tests, the problems they have (one test can count in several categories), and how many a matching smell flags.

| source | tests | problems | flagged orig | not flagged orig | flagged patched | not flagged patched |
|---|---|---|---|---|---|---|
| human | 200 | 145 | 5 | 140/145 (97%; 92–99%) | 5 | 140/145 (97%; 92–99%) |
| single_plain | 200 | 164 | 3 | 161/164 (98%; 95–99%) | 3 | 161/164 (98%; 95–99%) |
| single_step | 200 | 201 | 2 | 199/201 (99%; 96–100%) | 2 | 199/201 (99%; 96–100%) |
| testpilot | 200 | 526 | 77 | 449/526 (85%; 82–88%) | 77 | 449/526 (85%; 82–88%) |
| jstestcraft | 200 | 548 | 16 | 532/548 (97%; 95–98%) | 16 | 532/548 (97%; 95–98%) |
| all LLM | 800 | 1439 | 98 | 1341/1439 (93%; 92–94%) | 98 | 1341/1439 (93%; 92–94%) |
| **all random** | 1000 | 1584 | 103 | 1481/1584 (93%; 92–95%) | 103 | 1481/1584 (93%; 92–95%) |

## RQ1.4 When a smell is detected, is it a real problem?
From Pass B (all items): flags per version, how many the rater confirmed (= precision), and of the confirmed ones how many are real problems. Real problem is judged on a random 50 flags per detector smell when it has more (`real_sample` = 1); the share real is of the judged ones.

| smell | flags orig | confirmed orig | flags patched | confirmed patched | confirmed (either) | judged (random sample) | real | not real | undecided | share real |
|---|---|---|---|---|---|---|---|---|---|---|
| aromadr UnknownTest | 972 | 27/972 (3%; 2–4%) | 109 | 29/109 (27%; 19–36%) | 29 | 29 | 25 | 3 | 1 | 25/29 (86%; 69–95%) |
| aromadr AssertionRoulette | 40 | 40/40 (100%; 91–100%) | 396 | 358/396 (90%; 87–93%) | 358 | 50 | 0 | 50 | 0 | 0/50 (0%; 0–7%) |
| aromadr MagicNumberTest | 25 | 25/25 (100%; 87–100%) | 167 | 159/167 (95%; 91–98%) | 159 | 50 | 0 | 50 | 0 | 0/50 (0%; 0–7%) |
| aromadr ConditionalTest | 100 | 100/100 (100%; 96–100%) | 103 | 103/103 (100%; 96–100%) | 103 | 50 | 17 | 33 | 0 | 17/50 (34%; 22–48%) |
| aromadr ExceptionHandling | 99 | 98/99 (99%; 94–100%) | 100 | 99/100 (99%; 95–100%) | 99 | 50 | 2 | 48 | 0 | 2/50 (4%; 1–13%) |
| snuts ConditionalTestLogic | 90 | 90/90 (100%; 96–100%) | 90 | 90/90 (100%; 96–100%) | 90 | 50 | 23 | 27 | 0 | 23/50 (46%; 33–60%) |
| snuts OvercommentedTest | 68 | 68/68 (100%; 95–100%) | 68 | 68/68 (100%; 95–100%) | 68 | 50 | 20 | 2 | 28 | 20/50 (40%; 28–54%) |
| snuts NonFunctionalStatement | 54 | 54/54 (100%; 93–100%) | 54 | 54/54 (100%; 93–100%) | 54 | 50 | 2 | 48 | 0 | 2/50 (4%; 1–13%) |
| snuts VerboseStatement | 38 | 38/38 (100%; 91–100%) | 38 | 38/38 (100%; 91–100%) | 38 | 38 | 38 | 0 | 0 | 38/38 (100%; 91–100%) |
| aromadr DuplicateAssert | 6 | 6/6 (100%; 61–100%) | 37 | 31/37 (84%; 69–92%) | 31 | 31 | 0 | 31 | 0 | 0/31 (0%; 0–11%) |
| snuts IdenticalTestDescription | 31 | 0/31 (0%; 0–11%) | 31 | 0/31 (0%; 0–11%) | 0 | 0 | 0 | 0 | 0 | — |
| aromadr EmptyTest | 23 | 20/23 (87%; 68–95%) | 23 | 20/23 (87%; 68–95%) | 20 | 20 | 20 | 0 | 0 | 20/20 (100%; 84–100%) |
| snuts AnonymousTest | 21 | 10/21 (48%; 28–68%) | 22 | 10/22 (45%; 27–65%) | 10 | 10 | 6 | 4 | 0 | 6/10 (60%; 31–83%) |
| aromadr SleepyTest | 20 | 20/20 (100%; 84–100%) | 21 | 21/21 (100%; 85–100%) | 21 | 21 | 3 | 18 | 0 | 3/21 (14%; 5–35%) |
| snuts SubOptimalAssert | 20 | 17/20 (85%; 64–95%) | 20 | 17/20 (85%; 64–95%) | 17 | 17 | 0 | 17 | 0 | 0/17 (0%; 0–18%) |
| snuts SensitiveEquality | 16 | 6/16 (38%; 18–61%) | 20 | 10/20 (50%; 30–70%) | 10 | 10 | 0 | 10 | 0 | 0/10 (0%; 0–28%) |
| snuts CommentsOnlyTest | 20 | 20/20 (100%; 84–100%) | 20 | 20/20 (100%; 84–100%) | 20 | 20 | 20 | 0 | 0 | 20/20 (100%; 84–100%) |
| aromadr RedundantPrint | 20 | 20/20 (100%; 84–100%) | 20 | 20/20 (100%; 84–100%) | 20 | 20 | 1 | 19 | 0 | 1/20 (5%; 1–24%) |
| aromadr IgnoredTest | 1 | 1/1 (100%; 21–100%) | 1 | 1/1 (100%; 21–100%) | 1 | 1 | 1 | 0 | 0 | 1/1 (100%; 21–100%) |

## RQ1.5 Original vs patched detectors, per test style
Checklist smells only (the blind Pass A label = present), random tests. TP/FP/FN = flagged and present / flagged, not present / present, not flagged. Rows where nothing is present or flagged are left out. "not per test" = the detector reports every flag of this smell outside the tests (SNUTS General Fixture: on the hook), so it can't be scored per test. Fixed/broken = tests the original got wrong and the patched right / the other way round; McNemar's exact test on them, Holm-adjusted over the rows.

| detector smell | style | tests | present | TP/FP/FN orig | precision orig | recall orig | TP/FP/FN patched | precision patched | recall patched | fixed/broken by the patch | McNemar p (Holm) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| aromadr AssertionRoulette | mocha-assert | 923 | 323 | 0/0/323 | — | 0.00 [0.00–0.01] | 294/31/29 | 0.90 [0.87–0.93] | 0.91 [0.87–0.94] | 294/31 | 0.000 |
| aromadr AssertionRoulette | jest | 53 | 8 | 5/0/3 | 1.00 [0.57–1.00] | 0.62 [0.31–0.86] | 5/0/3 | 1.00 [0.57–1.00] | 0.62 [0.31–0.86] | 0/0 | — |
| aromadr AssertionRoulette | jasmine | 13 | 6 | 6/0/0 | 1.00 [0.61–1.00] | 1.00 [0.61–1.00] | 6/0/0 | 1.00 [0.61–1.00] | 1.00 [0.61–1.00] | 0/0 | — |
| aromadr AssertionRoulette | should | 3 | 3 | 0/0/3 | — | 0.00 [0.00–0.56] | 3/0/0 | 1.00 [0.44–1.00] | 1.00 [0.44–1.00] | 3/0 | 1.000 |
| aromadr AssertionRoulette | tap | 4 | 0 | 0/0/0 | — | — | 0/1/0 | 0.00 [0.00–0.79] | — | 0/1 | 1.000 |
| aromadr ConditionalTest | mocha-assert | 923 | 81 | 79/0/2 | 1.00 [0.95–1.00] | 0.98 [0.91–0.99] | 79/0/2 | 1.00 [0.95–1.00] | 0.98 [0.91–0.99] | 0/0 | — |
| aromadr ConditionalTest | tape | 1 | 1 | 0/0/1 | — | 0.00 [0.00–0.79] | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 1/0 | 1.000 |
| aromadr ConditionalTest | jest | 53 | 2 | 0/0/2 | — | 0.00 [0.00–0.66] | 0/0/2 | — | 0.00 [0.00–0.66] | 0/0 | — |
| aromadr ConditionalTest | jasmine | 13 | 1 | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 0/0 | — |
| aromadr ConditionalTest | tap | 4 | 2 | 0/0/2 | — | 0.00 [0.00–0.66] | 2/0/0 | 1.00 [0.34–1.00] | 1.00 [0.34–1.00] | 2/0 | 1.000 |
| snuts ConditionalTestLogic | mocha-assert | 923 | 81 | 67/0/14 | 1.00 [0.95–1.00] | 0.83 [0.73–0.89] | 67/0/14 | 1.00 [0.95–1.00] | 0.83 [0.73–0.89] | 0/0 | — |
| snuts ConditionalTestLogic | tape | 1 | 1 | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 0/0 | — |
| snuts ConditionalTestLogic | jest | 53 | 2 | 0/0/2 | — | 0.00 [0.00–0.66] | 0/0/2 | — | 0.00 [0.00–0.66] | 0/0 | — |
| snuts ConditionalTestLogic | jasmine | 13 | 1 | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 0/0 | — |
| snuts ConditionalTestLogic | tap | 4 | 2 | 2/0/0 | 1.00 [0.34–1.00] | 1.00 [0.34–1.00] | 2/0/0 | 1.00 [0.34–1.00] | 1.00 [0.34–1.00] | 0/0 | — |
| aromadr DuplicateAssert | mocha-assert | 923 | 24 | 0/0/24 | — | 0.00 [0.00–0.14] | 23/4/1 | 0.85 [0.68–0.94] | 0.96 [0.80–0.99] | 23/4 | 0.004 |
| aromadr DuplicateAssert | tape | 1 | 0 | 0/0/0 | — | — | 0/1/0 | 0.00 [0.00–0.79] | — | 0/1 | 1.000 |
| aromadr DuplicateAssert | should | 3 | 1 | 0/0/1 | — | 0.00 [0.00–0.79] | 0/0/1 | — | 0.00 [0.00–0.79] | 0/0 | — |
| aromadr ExceptionHandling | mocha-assert | 923 | 115 | 75/1/40 | 0.99 [0.93–1.00] | 0.65 [0.56–0.73] | 75/1/40 | 0.99 [0.93–1.00] | 0.65 [0.56–0.73] | 0/0 | — |
| aromadr ExceptionHandling | tape | 1 | 1 | 0/0/1 | — | 0.00 [0.00–0.79] | 0/0/1 | — | 0.00 [0.00–0.79] | 0/0 | — |
| aromadr ExceptionHandling | jest | 53 | 4 | 3/0/1 | 1.00 [0.44–1.00] | 0.75 [0.30–0.95] | 3/0/1 | 1.00 [0.44–1.00] | 0.75 [0.30–0.95] | 0/0 | — |
| aromadr ExceptionHandling | qunit | 3 | 2 | 0/0/2 | — | 0.00 [0.00–0.66] | 0/0/2 | — | 0.00 [0.00–0.66] | 0/0 | — |
| aromadr ExceptionHandling | tap | 4 | 2 | 0/0/2 | — | 0.00 [0.00–0.66] | 1/0/1 | 1.00 [0.21–1.00] | 0.50 [0.09–0.91] | 1/0 | 1.000 |
| snuts GeneralFixture | mocha-assert | 923 | 64 | 0/0/64 | not per test | not per test | 0/0/64 | not per test | not per test | 0/0 | — |
| aromadr MagicNumberTest | mocha-assert | 923 | 164 | 0/0/164 | — | 0.00 [0.00–0.02] | 126/7/38 | 0.95 [0.90–0.97] | 0.77 [0.70–0.83] | 126/7 | 0.000 |
| aromadr MagicNumberTest | jasmine | 13 | 6 | 6/0/0 | 1.00 [0.61–1.00] | 1.00 [0.61–1.00] | 6/0/0 | 1.00 [0.61–1.00] | 1.00 [0.61–1.00] | 0/0 | — |
| aromadr MagicNumberTest | should | 3 | 1 | 0/0/1 | — | 0.00 [0.00–0.79] | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 1/0 | 1.000 |
| aromadr UnknownTest | mocha-assert | 923 | 25 | 20/872/5 | 0.02 [0.01–0.03] | 0.80 [0.61–0.91] | 20/58/5 | 0.26 [0.17–0.36] | 0.80 [0.61–0.91] | 814/0 | 0.000 |
| aromadr UnknownTest | jest | 53 | 0 | 0/3/0 | 0.00 [0.00–0.56] | — | 0/3/0 | 0.00 [0.00–0.56] | — | 0/0 | — |
| aromadr UnknownTest | qunit | 3 | 0 | 0/0/0 | — | — | 0/1/0 | 0.00 [0.00–0.79] | — | 0/1 | 1.000 |
| aromadr UnknownTest | should | 3 | 0 | 0/3/0 | 0.00 [0.00–0.56] | — | 0/0/0 | — | — | 3/0 | 1.000 |
| aromadr UnknownTest | tap | 4 | 2 | 0/2/2 | 0.00 [0.00–0.66] | 0.00 [0.00–0.66] | 2/0/0 | 1.00 [0.34–1.00] | 1.00 [0.34–1.00] | 4/0 | 1.000 |
| snuts SensitiveEquality | mocha-assert | 923 | 2 | 0/0/2 | — | 0.00 [0.00–0.66] | 1/0/1 | 1.00 [0.21–1.00] | 0.50 [0.09–0.91] | 1/0 | 1.000 |
| snuts SensitiveEquality | tap | 4 | 1 | 0/0/1 | — | 0.00 [0.00–0.79] | 0/0/1 | — | 0.00 [0.00–0.79] | 0/0 | — |
| aromadr SleepyTest | mocha-assert | 923 | 24 | 4/0/20 | 1.00 [0.51–1.00] | 0.17 [0.07–0.36] | 4/0/20 | 1.00 [0.51–1.00] | 0.17 [0.07–0.36] | 0/0 | — |
| aromadr SleepyTest | jasmine | 13 | 3 | 0/0/3 | — | 0.00 [0.00–0.56] | 0/0/3 | — | 0.00 [0.00–0.56] | 0/0 | — |
| aromadr SleepyTest | qunit | 3 | 1 | 0/0/1 | — | 0.00 [0.00–0.79] | 1/0/0 | 1.00 [0.21–1.00] | 1.00 [0.21–1.00] | 1/0 | 1.000 |

Flags outside any test (in a hook, a helper or the file body) belong to no test and are left out of every per-test number; outside/all flags, all study files: aromadr EmptyTest 8/252 (original); aromadr EmptyTest 8/252 (patched); aromadr IgnoredTest 1/2 (original); aromadr IgnoredTest 1/2 (patched); aromadr UnknownTest 9/15651 (original); aromadr UnknownTest 9/1557 (patched); snuts ConditionalTestLogic 530/3361 (original); snuts ConditionalTestLogic 530/3361 (patched); snuts GeneralFixture 77/77 (original); snuts GeneralFixture 121/121 (patched); snuts NonFunctionalStatement 148/1311 (original); snuts NonFunctionalStatement 148/1311 (patched); snuts SensitiveEquality 3/23 (original); snuts SensitiveEquality 3/41 (patched); snuts VerboseStatement 118/563 (original); snuts VerboseStatement 118/563 (patched); snuts VerifyInSetup 1/1 (patched).

Why the wrong flags (Pass B, present = n) were wrong, by which version raised them:

| reason | original only | patched only | both | total |
|---|---|---|---|---|
| framework not understood | 866 | 0 | 61 | 927 |
| indirect code | 0 | 1 | 19 | 20 |
| rule differs | 0 | 52 | 42 | 94 |
| threshold | 0 | 1 | 11 | 12 |
| word matching | 0 | 0 | 5 | 5 |

## RQ1.6 Do tests with a problem fail or crash more often?
Run results (`runs.csv`) of the random items with each category (the flagged extras are left out: they are drawn because a detector flagged them); "pass, no assertion" = passed but marked as having no assertion.

| category | tests | pass | pass, no assertion | fail | error | cant_run | pending | fail or error |
|---|---|---|---|---|---|---|---|---|
| too_many_comments | 274 | 89 | 14 | 72 | 80 | 19 | 0 | 152/274 (55%; 50–61%) |
| assertion_in_callback | 234 | 173 | 0 | 12 | 26 | 23 | 0 | 38/234 (16%; 12–22%) |
| calls_nonexistent | 141 | 7 | 0 | 29 | 67 | 38 | 0 | 96/141 (68%; 60–75%) |
| setup_cleanup_in_test | 102 | 57 | 3 | 15 | 15 | 12 | 0 | 30/102 (29%; 21–39%) |
| many_cases_in_one_test | 99 | 37 | 0 | 33 | 27 | 2 | 0 | 60/99 (61%; 51–70%) |
| undescriptive_names | 86 | 20 | 17 | 22 | 25 | 2 | 0 | 47/86 (55%; 44–65%) |
| touches_private_internals | 82 | 53 | 0 | 12 | 14 | 3 | 0 | 26/82 (32%; 23–42%) |
| wrong_arguments | 87 | 6 | 0 | 24 | 50 | 7 | 0 | 74/87 (85%; 76–91%) |
| expected_value_from_output | 79 | 1 | 0 | 61 | 14 | 3 | 0 | 75/79 (95%; 88–98%) |
| function_defined_in_test | 76 | 43 | 2 | 6 | 21 | 4 | 0 | 27/76 (36%; 26–47%) |
| does_not_test_project | 76 | 17 | 7 | 17 | 24 | 11 | 0 | 41/76 (54%; 43–65%) |
| mock_misses_code | 59 | 4 | 0 | 16 | 29 | 10 | 0 | 45/59 (76%; 64–85%) |
| assertion_checks_wrong_thing | 41 | 26 | 1 | 3 | 10 | 1 | 0 | 13/41 (32%; 20–47%) |
| own_copy_of_project_code | 29 | 14 | 0 | 4 | 7 | 4 | 0 | 11/29 (38%; 23–56%) |
| weak_assertion | 23 | 14 | 0 | 2 | 6 | 1 | 0 | 8/23 (35%; 19–55%) |
| assertion_may_not_run | 16 | 6 | 0 | 1 | 6 | 3 | 0 | 7/16 (44%; 23–67%) |
| commented_out_code | 18 | 1 | 7 | 2 | 8 | 0 | 0 | 10/18 (56%; 34–75%) |
| empty_test | 14 | 0 | 14 | 0 | 0 | 0 | 0 | 0/14 (0%; 0–22%) |
| test_does_too_much | 16 | 5 | 0 | 7 | 4 | 0 | 0 | 11/16 (69%; 44–86%) |
| undefined_variable | 16 | 2 | 0 | 3 | 10 | 1 | 0 | 13/16 (81%; 57–93%) |
| hard_to_read | 10 | 3 | 0 | 0 | 4 | 3 | 0 | 4/10 (40%; 17–69%) |
| rare categories (any) | 6 | 2 | 1 | 1 | 1 | 1 | 0 | 2/6 (33%; 10–70%) |
| **no category** | 250 | 231 | 2 | 5 | 6 | 6 | 0 | 11/250 (4%; 2–8%) |
| **all random items** | 1000 | 591 | 23 | 148 | 176 | 62 | 0 | 324/1000 (32%; 30–35%) |
| all items (with the flagged extras) | 1123 | 687 | 30 | 154 | 180 | 71 | 1 | 334/1123 (30%; 27–32%) |

Fail or error, split by whether a matching smell flagged the test (patched detectors, random items):

| category | flagged | missed by the detectors |
|---|---|---|
| too_many_comments | 39/58 (67%; 54–78%) | 113/216 (52%; 46–59%) |
| many_cases_in_one_test | 6/13 (46%; 23–71%) | 54/86 (63%; 52–72%) |
| undescriptive_names | 0/2 (0%; 0–66%) | 47/84 (56%; 45–66%) |
| assertion_may_not_run | 5/8 (62%; 31–86%) | 2/8 (25%; 7–59%) |
| empty_test | 0/14 (0%; 0–22%) | — |
| test_does_too_much | 7/7 (100%; 65–100%) | 4/9 (44%; 19–73%) |

## Problems in tests that pass
Random items that pass in this study's run (`runs.csv`), the tests a developer would keep. JSTestCraft keeps every test it generates, also one that still fails after its repair rounds, so all its output counts as kept; TestPilot records PASSED or FAILED per test in its own run (where many failed only because mocha was missing), shown in the last two rows.

| tests | passing | with a problem | categories per test | problems | not flagged (patched) |
|---|---|---|---|---|---|
| human | 192 | 98/192 (51%; 44–58%) | 0.68 | 130 | 125/130 (96%; 91–98%) |
| single_plain | 142 | 72/142 (51%; 43–59%) | 0.54 | 77 | 77/77 (100%; 95–100%) |
| single_step | 121 | 67/121 (55%; 46–64%) | 0.65 | 79 | 78/79 (99%; 93–100%) |
| testpilot | 89 | 84/89 (94%; 88–98%) | 2.13 | 190 | 168/190 (88%; 83–92%) |
| jstestcraft | 70 | 60/70 (86%; 76–92%) | 2.43 | 170 | 155/170 (91%; 86–95%) |
| all LLM | 422 | 283/422 (67%; 62–71%) | 1.22 | 516 | 478/516 (93%; 90–95%) |
| testpilot, PASSED in its own run | 66 | 63/66 (95%; 87–98%) | 2.20 | 145 | 127/145 (88%; 81–92%) |
| testpilot, PASSED there and pass here | 62 | 59/62 (95%; 87–98%) | 2.18 | 135 | 118/135 (87%; 81–92%) |

Most frequent categories in passing LLM tests: assertion_in_callback (110), too_many_comments (102), touches_private_internals (51), setup_cleanup_in_test (41), many_cases_in_one_test (34).

## Minutes per test (Pass A)
Not recorded (0 of 1123 items have minutes).

## Agreement with the second rater
100 items labelled by both. Agreement = share of items with the same y/n; kappa = Cohen's kappa ("—" when both always say the same thing, so it can't be computed). Smells first, then categories. Independent labels, before consensus. The first rater's labels are the frozen copy in `labels/full/first_rater_independent.csv`, made before the second rater's labels were seen.

| label | first rater (y) | second rater (y) | agreement | kappa |
|---|---|---|---|---|
| assertion_roulette | 35 | 34 | 0.97 | 0.93 [0.86–1.00] |
| eager_test | 6 | 7 | 0.97 | 0.75 [0.48–1.00] |
| magic_number | 15 | 13 | 0.98 | 0.92 [0.80–1.00] |
| conditional_test_logic | 5 | 8 | 0.97 | 0.75 [0.48–1.00] |
| exception_handling | 10 | 10 | 0.98 | 0.89 [0.74–1.00] |
| sensitive_equality | 1 | 1 | 1.00 | 1.00 [1.00–1.00] |
| real_files_or_network | 15 | 18 | 0.97 | 0.89 [0.77–1.00] |
| indirect_testing | 0 | 1 | 0.99 | 0.00 [-1.00–1.00] |
| sleepy_test | 3 | 4 | 0.99 | 0.85 [0.56–1.00] |
| duplicate_assert | 0 | 0 | 1.00 | — |
| general_fixture | 5 | 9 | 0.96 | 0.69 [0.40–0.99] |
| no_assertion | 2 | 3 | 0.99 | 0.80 [0.40–1.00] |
| assertion_checks_wrong_thing | 4 | 5 | 0.97 | 0.65 [0.26–1.00] |
| assertion_in_callback | 27 | 27 | 1.00 | 1.00 [1.00–1.00] |
| assertion_may_not_run | 1 | 4 | 0.95 | -0.02 [-0.88–0.85] |
| calls_nonexistent | 14 | 9 | 0.93 | 0.66 [0.41–0.90] |
| commented_out_code | 3 | 5 | 0.98 | 0.74 [0.38–1.00] |
| does_not_test_project | 7 | 6 | 0.97 | 0.75 [0.48–1.00] |
| empty_test | 2 | 2 | 1.00 | 1.00 [1.00–1.00] |
| expected_value_from_output | 13 | 0 | 0.87 | 0.00 [-0.51–0.51] |
| function_defined_in_test | 6 | 2 | 0.96 | 0.48 [-0.01–0.98] |
| hard_to_read | 1 | 5 | 0.96 | 0.32 [-0.33–0.97] |
| many_cases_in_one_test | 10 | 12 | 0.96 | 0.80 [0.60–0.99] |
| mock_misses_code | 7 | 7 | 0.98 | 0.85 [0.64–1.00] |
| own_copy_of_project_code | 2 | 2 | 1.00 | 1.00 [1.00–1.00] |
| random_input | 1 | 0 | 0.99 | 0.00 [-1.00–1.00] |
| setup_cleanup_in_test | 10 | 5 | 0.93 | 0.50 [0.14–0.86] |
| test_does_too_much | 1 | 4 | 0.95 | -0.02 [-0.88–0.85] |
| too_many_comments | 26 | 5 | 0.79 | 0.26 [-0.02–0.54] |
| touches_private_internals | 11 | 11 | 1.00 | 1.00 [1.00–1.00] |
| undefined_variable | 2 | 3 | 0.99 | 0.80 [0.40–1.00] |
| undescriptive_names | 12 | 8 | 0.94 | 0.67 [0.41–0.93] |
| weak_assertion | 2 | 5 | 0.97 | 0.56 [0.07–1.00] |
| wrong_arguments | 2 | 3 | 0.97 | 0.39 [-0.30–1.00] |

## Saturation
New categories per batch of 100 items, in labelling order (the first rater's own labels). The codebook is final when two batches in a row add none: after batch 11.

| batch | items | new categories |
|---|---|---|
| 1 | 100 | assertion_checks_wrong_thing, assertion_in_callback, assertion_may_not_run, calls_nonexistent, does_not_test_project, empty_test, expected_value_from_output, function_defined_in_test, hard_to_read, many_cases_in_one_test, mock_misses_code, own_copy_of_project_code, setup_cleanup_in_test, test_does_too_much, too_many_comments, touches_private_internals, undescriptive_names, weak_assertion, wrong_arguments |
| 2 | 100 | undefined_variable |
| 3 | 100 | commented_out_code, skipped_test |
| 4 | 100 | none |
| 5 | 100 | console_logging |
| 6 | 100 | none |
| 7 | 100 | random_input |
| 8 | 100 | none |
| 9 | 100 | depends_on_other_test |
| 10 | 100 | none |
| 11 | 100 | none |
| 12 | 23 | none |

## Copy check (leakage)
Shared code with the most similar human test of the same project, all LLM tests (`leakage_overlap.csv`). The copies themselves were judged by hand.

| source | tests | median | max | at least 0.5 |
|---|---|---|---|---|
| single_plain | 1450 | 0.09 | 0.36 | 0 |
| single_step | 1786 | 0.08 | 0.38 | 0 |
| testpilot | 4490 | 0.07 | 0.46 | 0 |
| jstestcraft | 2776 | 0.07 | 0.46 | 0 |

## What never reaches the sample
All files of the study's projects (`files_index.csv`). A file that can't be parsed or holds no test has no test to draw; an LLM test is drawn only if its function is a matched target.

| source | files | can't be parsed | no test found | tests | of them pending stubs | tests without a matched target | tests that can be drawn |
|---|---|---|---|---|---|---|---|
| human | 426 | 0 | 15 | 4333 | 0 | — | 4333 |
| single_plain | 279 | 1 | 0 | 1741 | 0 | 0 | 1741 |
| single_step | 279 | 0 | 0 | 2165 | 0 | 0 | 2165 |
| testpilot | 4546 | 1 | 0 | 4759 | 0 | 2928 | 1831 |
| jstestcraft | 517 | 8 | 2 | 4720 | 12 | 3175 | 1545 |

Files a detector could not analyse (`detector_files.csv`; such a file has no flags, which is not the same as no smell): none.

Left out before this by decision: 282 JSTestCraft files whose code snippet was null, 351 human test files of eslint, and 179 files of projects outside the 17 shared ones (human 36, jstestcraft 143); 101 tests of the pilot sample are in the frame but never drawn. 6047 files remain.

## TestPilot's own run
The status TestPilot recorded for each of its tests in the study's projects (`report.json`), by where the test's prompt came from (`prompts.json`): base = a first prompt, refined = a prompt with more context added, retry = a prompt that sent a failing test and its error back. A test several prompts gave counts under the earliest kind. "mocha not found" = it failed with `Cannot find module 'mocha'`, a fault of that run's setup, not of the test.

| prompt | test files | PASSED | FAILED | failed: mocha not found | failed: other module not found | failed: assertion | failed: timeout | failed: other error |
|---|---|---|---|---|---|---|---|---|
| base | 961 | 251 | 667 | 403 | 172 | 32 | 5 | 55 |
| refined | 1695 | 463 | 1115 | 623 | 293 | 54 | 10 | 135 |
| retry | 1890 | 964 | 807 | 12 | 114 | 306 | 21 | 354 |
| **all** | 4546 | 1678 | 2589 | 1038 | 579 | 392 | 36 | 544 |

TestPilot's status against this study's run, sampled TestPilot items:

| TestPilot's status | pass | fail | error | cant_run | pending |
|---|---|---|---|---|---|
| FAILED | 28 | 59 | 43 | 20 | 0 |
| PASSED | 69 | 0 | 4 | 0 | 0 |

## Per file (to compare with Panichella et al.)
Share of test files each smell flags, original / patched, all study files.

| smell | human (files=411) | single_plain (files=278) | single_step (files=279) | testpilot (files=4545) | jstestcraft (files=507) |
|---|---|---|---|---|---|
| aromadr AssertionRoulette | 9% / 38% | 0% / 72% | 0% / 80% | 0% / 45% | 0% / 56% |
| aromadr ConditionalTest | 20% / 24% | 13% / 13% | 15% / 15% | 31% / 31% | 13% / 13% |
| aromadr DuplicateAssert | 1% / 9% | 0% / 8% | 0% / 7% | 0% / 6% | 0% / 3% |
| aromadr EmptyTest | 1% / 1% | 0% / 0% | 0% / 0% | 0% / 0% | 7% / 7% |
| aromadr ExceptionHandling | 15% / 16% | 12% / 12% | 13% / 13% | 36% / 36% | 21% / 21% |
| aromadr IgnoredTest | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% |
| aromadr MagicNumberTest | 6% / 21% | 0% / 34% | 0% / 39% | 0% / 20% | 0% / 27% |
| aromadr RedundantPrint | 1% / 2% | 0% / 0% | 0% / 0% | 6% / 6% | 0% / 0% |
| aromadr SleepyTest | 4% / 6% | 3% / 3% | 4% / 4% | 3% / 3% | 1% / 1% |
| aromadr UnknownTest | 62% / 35% | 100% / 3% | 100% / 5% | 100% / 0% | 100% / 7% |
| snuts AnonymousTest | 12% / 15% | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% |
| snuts CommentsOnlyTest | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% | 6% / 6% |
| snuts ConditionalTestLogic | 33% / 33% | 15% / 15% | 15% / 15% | 31% / 31% | 20% / 20% |
| snuts GeneralFixture | 5% / 6% | 1% / 3% | 5% / 7% | 0% / 0% | 3% / 5% |
| snuts IdenticalTestDescription | 19% / 19% | 1% / 1% | 1% / 1% | 0% / 0% | 1% / 1% |
| snuts NonFunctionalStatement | 19% / 19% | 10% / 10% | 8% / 8% | 8% / 8% | 12% / 12% |
| snuts OvercommentedTest | 1% / 1% | 1% / 1% | 1% / 1% | 30% / 30% | 2% / 2% |
| snuts SensitiveEquality | 2% / 2% | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 1% |
| snuts SubOptimalAssert | 1% / 1% | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% |
| snuts VerboseStatement | 12% / 12% | 4% / 4% | 5% / 5% | 9% / 9% | 10% / 10% |
| snuts VerifyInSetup | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% |

One row per random item, for the models (final labels, run status, every detector flag): `output/full/analysis_items.csv`.

Recount one number per table by hand before relying on it.
