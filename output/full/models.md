# Full study: models

Written by `scripts/models.R` from `output/full/analysis_items.csv` (1000 random items). Mixed-effects logistic models (lme4 `glmer`) with random intercepts for project and for target function (human tests: their file). If a model doesn't converge it is refitted with the project intercept only, then without random effects (column `random effects`). A category with a zero cell is tested with Fisher's exact test instead. p-values are Holm-adjusted within each table; categories in fewer than 1% of the random tests (4) are not modelled. Odds ratios with 95% Wald intervals.

## RQ1.1 Does a category's share differ between sources?

Model per category: category ~ source + random intercepts; likelihood-ratio test of `source`; odds ratio of each LLM source against human tests. Where one of the two groups compared has fewer than 5 tests with or without the category, that odds ratio is Fisher's exact estimate with its exact interval (marked exact), because the model's estimate is unstable there.

| category | tests with it | random effects | p (source) | p Holm | OR single_plain vs human | OR single_step vs human | OR testpilot vs human | OR jstestcraft vs human |
|---|---|---|---|---|---|---|---|---|
| too_many_comments | 274 | project + target | <0.001 | <0.001 | 5.08 [0.56–242.25] exact | 7.19 [0.91–326.40] exact | 770.73 [129.17–>1000] exact | 200.72 [34.18–>1000] exact |
| assertion_in_callback | 234 | project + target | <0.001 | <0.001 | 0.25 [0.09–0.65] | 0.12 [0.04–0.35] | 1.59 [0.64–3.92] | 0.03 [0.01–0.10] |
| calls_nonexistent | 141 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| setup_cleanup_in_test | 102 | project + target | <0.001 | <0.001 | 0.37 [0.03–4.91] | 0.67 [0.05–8.54] | 6.23 [0.53–72.69] | 0.56 [0.04–7.40] |
| many_cases_in_one_test | 99 | project + target | <0.001 | <0.001 | 1.00 [0.18–5.45] exact | 2.30 [0.63–10.42] exact | 26.21 [9.45–101.28] exact | 3.12 [0.92–13.50] exact |
| undescriptive_names | 86 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| touches_private_internals | 82 | project + target | <0.001 | <0.001 | 9.77 [2.92–51.30] exact | 13.38 [4.09–69.26] exact | 6.47 [1.84–34.83] exact | 0.33 [0.01–4.16] exact |
| wrong_arguments | 87 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| expected_value_from_output | 79 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| function_defined_in_test | 76 | project + target | 0.023 | 0.117 | 0.13 [<0.001–24.60] | 0.88 [0.00–156.52] | 0.16 [<0.001–29.99] | 0.46 [0.00–85.19] |
| does_not_test_project | 76 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| mock_misses_code | 59 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| assertion_checks_wrong_thing | 41 | project + target | 0.173 | 0.228 | 2.53 [0.41–26.91] exact | 5.19 [1.09–49.34] exact | 4.65 [0.95–44.77] exact | 7.99 [1.82–72.86] exact |
| own_copy_of_project_code | 29 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| weak_assertion | 23 | project + target | 0.076 | 0.228 | 0.66 [0.05–5.86] exact | 0.66 [0.05–5.86] exact | 2.03 [0.43–12.70] exact | 3.45 [0.87–19.78] exact |
| assertion_may_not_run | 16 | Fisher (zero cell) | 0.025 | 0.117 | — | — | — | — |
| commented_out_code | 18 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| empty_test | 14 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| test_does_too_much | 16 | Fisher (zero cell) | <0.001 | <0.001 | — | — | — | — |
| undefined_variable | 16 | Fisher (zero cell) | <0.001 | 0.001 | — | — | — | — |
| hard_to_read | 10 | project + target | 0.110 | 0.228 | 0.25 [0.00–2.52] exact | 0.25 [0.00–2.52] exact | 0.25 [0.00–2.52] exact | 0.75 [0.11–4.48] exact |

Categories per test: Poisson model (dispersion 0.67, random effects project + target); rate ratio of each LLM source against human tests.

| single_plain | single_step | testpilot | jstestcraft |
|---|---|---|---|
| 0.95 [0.74–1.21] | 1.14 [0.90–1.44] | 3.01 [2.45–3.70] | 3.29 [2.67–4.04] |

## RQ1.2 Which problems occur mostly in LLM tests, and which mostly in human tests?

Model per category: category ~ LLM (any LLM source = 1) + random intercepts; odds ratio LLM vs human (above 1: more often in LLM tests; below 1: more often in human tests).

| category | human | LLM | random effects | OR LLM vs human | p | p Holm |
|---|---|---|---|---|---|---|
| too_many_comments | 1/200 | 273/800 | Fisher (fewer than 5) | 102.90 [18.03–>1000] | <0.001 | <0.001 |
| assertion_in_callback | 67/200 | 167/800 | project + target | 0.27 [0.13–0.57] | <0.001 | 0.008 |
| calls_nonexistent | 0/200 | 141/800 | Fisher (zero cell) | Inf [11.30–Inf] | <0.001 | <0.001 |
| setup_cleanup_in_test | 19/200 | 83/800 | project + target | 1.45 [0.56–3.72] | 0.440 | 1.000 |
| many_cases_in_one_test | 4/200 | 95/800 | Fisher (fewer than 5) | 6.60 [2.45–25.01] | <0.001 | <0.001 |
| undescriptive_names | 9/200 | 77/800 | project + target | 1.95 [0.03–134.76] | 0.756 | 1.000 |
| touches_private_internals | 3/200 | 79/800 | Fisher (fewer than 5) | 7.19 [2.33–35.97] | <0.001 | <0.001 |
| wrong_arguments | 0/200 | 87/800 | Fisher (zero cell) | Inf [6.39–Inf] | <0.001 | <0.001 |
| expected_value_from_output | 0/200 | 79/800 | Fisher (zero cell) | Inf [5.73–Inf] | <0.001 | <0.001 |
| function_defined_in_test | 20/200 | 56/800 | project + target | 0.39 [0.00–52.86] | 0.710 | 1.000 |
| does_not_test_project | 0/200 | 76/800 | Fisher (zero cell) | Inf [5.48–Inf] | <0.001 | <0.001 |
| mock_misses_code | 0/200 | 59/800 | Fisher (zero cell) | Inf [4.13–Inf] | <0.001 | <0.001 |
| assertion_checks_wrong_thing | 2/200 | 39/800 | Fisher (fewer than 5) | 5.07 [1.29–43.69] | 0.009 | 0.100 |
| own_copy_of_project_code | 0/200 | 29/800 | Fisher (zero cell) | Inf [1.89–Inf] | 0.003 | 0.039 |
| weak_assertion | 3/200 | 20/800 | Fisher (fewer than 5) | 1.68 [0.49–8.93] | 0.598 | 1.000 |
| assertion_may_not_run | 6/200 | 10/800 | project + target | 0.29 [<0.001–965.96] | 0.765 | 1.000 |
| commented_out_code | 2/200 | 16/800 | Fisher (fewer than 5) | 2.02 [0.47–18.25] | 0.551 | 1.000 |
| empty_test | 0/200 | 14/800 | Fisher (zero cell) | Inf [0.84–Inf] | 0.086 | 0.857 |
| test_does_too_much | 1/200 | 15/800 | Fisher (fewer than 5) | 3.80 [0.58–160.78] | 0.219 | 1.000 |
| undefined_variable | 1/200 | 15/800 | Fisher (fewer than 5) | 3.80 [0.58–160.78] | 0.219 | 1.000 |
| hard_to_read | 4/200 | 6/800 | Fisher (fewer than 5) | 0.37 [0.09–1.80] | 0.120 | 1.000 |

## RQ1.3 Recall, robustness check

Recall of the matching smell(s) (patched detectors) per category, with a cluster bootstrap over projects (1000 resamples): projects are drawn with replacement and recall is pooled over the drawn projects.

| category | present | recall | 95% cluster bootstrap |
|---|---|---|---|
| too_many_comments | 274 | 0.21 | 0.16–0.30 |
| many_cases_in_one_test | 99 | 0.13 | 0.08–0.27 |
| undescriptive_names | 86 | 0.02 | 0.00–0.19 |
| assertion_may_not_run | 16 | 0.50 | 0.22–0.90 |
| empty_test | 14 | 1.00 | 1.00–1.00 |
| test_does_too_much | 16 | 0.44 | 0.11–0.65 |

## RQ1.6 Do tests with a category fail or crash more often?

Runnable random items (938). Model per category: fail or error ~ category + source + random intercepts. Where a smell matches the category, a second model splits the category into flagged and missed (both against tests without the category).

| category | tests | fail or error, with it | fail or error, without it | random effects | OR | p | p Holm |
|---|---|---|---|---|---|---|---|
| too_many_comments | 255 | 152/255 | 172/683 | project + target | 2.16 [1.17–3.99] | 0.014 | 0.173 |
| assertion_in_callback | 211 | 38/211 | 286/727 | project + target | 0.16 [0.08–0.34] | <0.001 | <0.001 |
| calls_nonexistent | 103 | 96/103 | 228/835 | project + target | 30.09 [11.64–77.83] | <0.001 | <0.001 |
| setup_cleanup_in_test | 90 | 30/90 | 294/848 | project + target | 0.63 [0.31–1.25] | 0.186 | 1.000 |
| many_cases_in_one_test | 97 | 60/97 | 264/841 | project + target | 3.65 [1.79–7.43] | <0.001 | 0.005 |
| undescriptive_names | 84 | 47/84 | 277/854 | project + target | 1.21 [0.52–2.84] | 0.654 | 1.000 |
| touches_private_internals | 79 | 26/79 | 298/859 | project + target | 1.09 [0.51–2.32] | 0.824 | 1.000 |
| wrong_arguments | 80 | 74/80 | 250/858 | project + target | 34.42 [11.89–99.67] | <0.001 | <0.001 |
| expected_value_from_output | 76 | 75/76 | 249/862 | Fisher (fewer than 5) | 183.75 [31.61–>1000] | <0.001 | <0.001 |
| function_defined_in_test | 72 | 27/72 | 297/866 | project + target | 1.33 [0.60–2.93] | 0.482 | 1.000 |
| does_not_test_project | 65 | 41/65 | 283/873 | project + target | 1.06 [0.44–2.53] | 0.901 | 1.000 |
| mock_misses_code | 49 | 45/49 | 279/889 | Fisher (fewer than 5) | 24.52 [8.81–94.57] | <0.001 | <0.001 |
| assertion_checks_wrong_thing | 40 | 13/40 | 311/898 | project + target | 0.27 [0.10–0.70] | 0.007 | 0.095 |
| own_copy_of_project_code | 25 | 11/25 | 313/913 | project + target | 0.66 [0.21–2.10] | 0.480 | 1.000 |
| weak_assertion | 22 | 8/22 | 316/916 | project + target | 0.46 [0.14–1.51] | 0.198 | 1.000 |
| assertion_may_not_run | 13 | 7/13 | 317/925 | project + target | 4.68 [0.75–29.19] | 0.099 | 1.000 |
| commented_out_code | 18 | 10/18 | 314/920 | project + target | 1.45 [0.36–5.87] | 0.599 | 1.000 |
| empty_test | 14 | 0/14 | 324/924 | Fisher (zero cell) | 0 [0–0.56] | 0.003 | 0.048 |
| test_does_too_much | 16 | 11/16 | 313/922 | project + target | 1.72 [0.39–7.51] | 0.470 | 1.000 |
| undefined_variable | 15 | 13/15 | 311/923 | Fisher (fewer than 5) | 12.76 [2.86–117.26] | <0.001 | <0.001 |
| hard_to_read | 7 | 4/7 | 320/931 | Fisher (fewer than 5) | 2.54 [0.43–17.47] | 0.242 | 1.000 |

Flagged vs missed by the detectors:

| category | flagged | missed | random effects | OR flagged | OR missed | p missed | p Holm |
|---|---|---|---|---|---|---|---|
| too_many_comments | 57 | 198 | project + target | 4.04 [1.52–10.77] | 1.95 [1.05–3.64] | 0.036 | 0.071 |
| many_cases_in_one_test | 12 | 85 | project + target | 3.07 [0.64–14.69] | 3.77 [1.76–8.06] | <0.001 | 0.002 |
| undescriptive_names | 2 | 82 | too few (fewer than 5 in a group) | — | — | — | — |
| assertion_may_not_run | 8 | 5 | project + target | 5.71 [0.53–61.71] | 3.46 [0.19–62.42] | 0.400 | 0.400 |
| empty_test | 14 | 0 | too few (fewer than 5 in a group) | — | — | — | — |
| test_does_too_much | 7 | 9 | all or none fail in a group | — | — | — | — |

## Software

```
R version 4.6.2 (2026-10-29 ucrt)
Platform: x86_64-w64-mingw32/x64
Running under: Windows 11 x64 (build 26200)

Matrix products: default
  LAPACK version 3.12.1

locale:
[1] LC_COLLATE=English_United States.utf8 
[2] LC_CTYPE=English_United States.utf8   
[3] LC_MONETARY=English_United States.utf8
[4] LC_NUMERIC=C                          
[5] LC_TIME=English_United States.utf8    

time zone: Europe/Zagreb
tzcode source: internal

attached base packages:
[1] stats     graphics  grDevices utils     datasets  methods   base     

other attached packages:
[1] lme4_2.1-0   Matrix_1.7-6

loaded via a namespace (and not attached):
 [1] minqa_1.2.8      MASS_7.3-66      compiler_4.6.2   reformulas_0.4.4
 [5] tools_4.6.2      Rcpp_1.1.2       splines_4.6.2    nlme_3.1-171    
 [9] grid_4.6.2       nloptr_2.2.1     rbibutils_2.4.1  boot_1.3-32     
[13] Rdpack_2.6.6     lattice_0.23-1  
```
