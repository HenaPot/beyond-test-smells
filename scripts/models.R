suppressPackageStartupMessages(library(lme4))

args <- commandArgs(trailingOnly = TRUE)
items_path <- args[1]
out_path <- args[2]
rare_below <- 0.01
boot_reps <- 1000
seed <- 20261117

d <- read.csv(items_path, stringsAsFactors = FALSE, check.names = FALSE)
sources <- c("human", "single_plain", "single_step", "testpilot", "jstestcraft")
d$source <- factor(d$source, levels = sources)
d$project <- factor(d$project)
d$cluster <- factor(d$cluster)
d$llm <- as.integer(d$source != "human")
cats <- sub("^cat_", "", grep("^cat_", names(d), value = TRUE))
counts <- sapply(cats, function(c) sum(d[[paste0("cat_", c)]]))
common <- cats[counts >= rare_below * nrow(d)]
ctrl <- glmerControl(optimizer = "bobyqa", optCtrl = list(maxfun = 2e5))
out <- c()
say <- function(...) out <<- c(out, paste0(...))

quiet <- function(expr) withCallingHandlers(expr, warning = function(w) invokeRestart("muffleWarning"),
                                            message = function(m) invokeRestart("muffleMessage"))

converged <- function(m) {
  msgs <- m@optinfo$conv$lme4$messages
  is.null(msgs) || all(grepl("singular", msgs))
}

fit <- function(fixed, data, family = binomial) {
  for (re in c("(1|project) + (1|cluster)", "(1|project)")) {
    f <- as.formula(paste(fixed, "+", re))
    m <- tryCatch(quiet(glmer(f, data = data, family = family, control = ctrl)), error = function(e) NULL)
    if (!is.null(m) && converged(m)) return(list(model = m, re = re))
  }
  list(model = glm(as.formula(fixed), data = data, family = family), re = "none")
}

drop_term <- function(fixed, term) {
  rest <- setdiff(trimws(strsplit(sub(".*~", "", fixed), "\\+")[[1]]), term)
  paste(sub("~.*", "", fixed), "~", if (length(rest)) paste(rest, collapse = " + ") else "1")
}

lrt <- function(fx, fixed, term, data, family = binomial) {
  if (fx$re == "none") {
    m0 <- glm(as.formula(drop_term(fixed, term)), data = data, family = family)
    return(anova(m0, fx$model, test = "LRT")[2, "Pr(>Chi)"])
  }
  m0 <- tryCatch(quiet(glmer(as.formula(paste(drop_term(fixed, term), "+", fx$re)), data = data, family = family,
                             control = ctrl)), error = function(e) NULL)
  if (is.null(m0)) return(NA)
  anova(m0, fx$model)[2, "Pr(>Chisq)"]
}

ratio <- function(m, term) {
  co <- summary(m)$coefficients
  if (!term %in% rownames(co)) return(c(NA, NA, NA, NA))
  b <- co[term, 1]; se <- co[term, 2]
  c(exp(b), exp(b - 1.96 * se), exp(b + 1.96 * se), co[term, ncol(co)])
}

fmt_num <- function(x) {
  if (is.na(x)) return("—")
  if (is.infinite(x)) return("Inf")
  if (x == 0) return("0")
  if (x > 1000) return(">1000")
  if (x < 0.001) return("<0.001")
  sprintf("%.2f", x)
}
fmt_ratio <- function(r) if (is.na(r[1])) "—" else paste0(fmt_num(r[1]), " [", fmt_num(r[2]), "–", fmt_num(r[3]), "]")
sparse <- function(y, g, k = 5) any(table(g, factor(y, levels = c(0, 1))) < k)
exact <- function(y, g) {
  ft <- fisher.test(table(g, factor(y, levels = c(0, 1))))
  c(unname(ft$estimate), ft$conf.int[1], ft$conf.int[2], ft$p.value)
}
fmt_p <- function(p) ifelse(is.na(p), "—", ifelse(p < 0.001, "<0.001", sprintf("%.3f", p)))
table_md <- function(head, rows) {
  cells <- function(r) gsub("|", "/", gsub("\\(1\\|cluster\\)", "target", gsub("\\(1\\|project\\)", "project", r)),
                            fixed = TRUE)
  paste(c(paste0("| ", paste(head, collapse = " | "), " |"), paste0("|", strrep("---|", length(head))),
          sapply(rows, function(r) paste0("| ", paste(cells(r), collapse = " | "), " |"))), collapse = "\n")
}
zero_cell <- function(y, g) any(table(g, factor(y, levels = c(0, 1))) == 0)

say("# Full study: models\n")
shown_path <- sub("^.*?(output/)", "\\1", gsub("\\\\", "/", items_path), perl = TRUE)
say("Written by `scripts/models.R` from `", shown_path, "` (", nrow(d), " random items). ",
    "Mixed-effects logistic models (lme4 `glmer`) with random intercepts for project and for target function ",
    "(human tests: their file). If a model doesn't converge it is refitted with ",
    "the project intercept only, then without random effects (column `random effects`). A category with a zero ",
    "cell is tested with Fisher's exact test instead. p-values are Holm-adjusted within each table; categories ",
    "in fewer than ", rare_below * 100, "% of the random tests (", length(cats) - length(common),
    ") are not modelled. Odds ratios with 95% Wald intervals.\n")

say("## RQ1.1 Does a category's share differ between sources?\n")
say("Model per category: category ~ source + random intercepts; likelihood-ratio test of `source`; odds ratio of ",
    "each LLM source against human tests. Where one of the two groups compared has fewer than 5 tests with or ",
    "without the category, that odds ratio is Fisher's exact estimate with its exact interval (marked exact), ",
    "because the model's estimate is unstable there.\n")
rows <- list(); ps <- c()
for (c in common) {
  y <- d[[paste0("cat_", c)]]
  fixed <- paste0("`cat_", c, "` ~ source")
  if (zero_cell(y, d$source)) {
    set.seed(seed)
    p <- fisher.test(table(d$source, y), simulate.p.value = TRUE, B = 1e5)$p.value
    rows[[c]] <- c(c, sum(y), "Fisher (zero cell)", fmt_p(p), "", rep("—", 4)); ps[c] <- p
    next
  }
  fx <- fit(fixed, d)
  p <- lrt(fx, fixed, "source", d)
  ors <- sapply(sources[-1], function(s) {
    pair <- d$source %in% c("human", s)
    if (sparse(y[pair], droplevels(d$source[pair]))) return(paste(fmt_ratio(exact(y[pair], droplevels(d$source[pair]))), "exact"))
    fmt_ratio(ratio(fx$model, paste0("source", s)))
  })
  rows[[c]] <- c(c, sum(y), fx$re, fmt_p(p), "", ors); ps[c] <- p
}
adj <- p.adjust(ps, "holm")
for (c in names(rows)) rows[[c]][5] <- fmt_p(adj[c])
say(table_md(c("category", "tests with it", "random effects", "p (source)", "p Holm",
               paste("OR", sources[-1], "vs human")), rows), "\n")

y <- d$n_categories
fx <- fit("n_categories ~ source", d, poisson)
disp <- sum(residuals(fx$model, type = "pearson")^2) / df.residual(fx$model)
family_used <- "Poisson"
if (disp > 1.5) {
  m_nb <- tryCatch(quiet(glmer.nb(as.formula(paste("n_categories ~ source +", if (fx$re == "none") "(1|project)" else fx$re)),
                                  data = d, control = ctrl)), error = function(e) NULL)
  if (!is.null(m_nb)) { fx$model <- m_nb; family_used <- "negative binomial" }
}
rr <- sapply(sources[-1], function(s) fmt_ratio(ratio(fx$model, paste0("source", s))))
say("Categories per test: ", family_used, " model (dispersion ", sprintf("%.2f", disp), ", random effects ",
    sub("(1|cluster)", "target", sub("(1|project)", "project", fx$re, fixed = TRUE), fixed = TRUE),
    "); rate ratio of each LLM source against human tests.\n")
say(table_md(sources[-1], list(rr)), "\n")

say("## RQ1.2 Which problems occur mostly in LLM tests, and which mostly in human tests?\n")
say("Model per category: category ~ LLM (any LLM source = 1) + random intercepts; odds ratio LLM vs human ",
    "(above 1: more often in LLM tests; below 1: more often in human tests).\n")
rows <- list(); ps <- c()
for (c in common) {
  y <- d[[paste0("cat_", c)]]
  h <- c(sum(y[d$llm == 0]), sum(d$llm == 0)); l <- c(sum(y[d$llm == 1]), sum(d$llm == 1))
  if (sparse(y, d$llm)) {
    e <- exact(y, d$llm)
    rows[[c]] <- c(c, sprintf("%d/%d", h[1], h[2]), sprintf("%d/%d", l[1], l[2]),
                   if (zero_cell(y, d$llm)) "Fisher (zero cell)" else "Fisher (fewer than 5)", fmt_ratio(e), fmt_p(e[4]), "")
    ps[c] <- e[4]
    next
  }
  fx <- fit(paste0("`cat_", c, "` ~ llm"), d)
  r <- ratio(fx$model, "llm")
  rows[[c]] <- c(c, sprintf("%d/%d", h[1], h[2]), sprintf("%d/%d", l[1], l[2]), fx$re, fmt_ratio(r), fmt_p(r[4]), "")
  ps[c] <- r[4]
}
adj <- p.adjust(ps, "holm")
for (c in names(rows)) rows[[c]][7] <- fmt_p(adj[c])
say(table_md(c("category", "human", "LLM", "random effects", "OR LLM vs human", "p", "p Holm"), rows), "\n")

say("## RQ1.3 Recall, robustness check\n")
say("Recall of the matching smell(s) (patched detectors) per category, with a cluster bootstrap over projects (",
    boot_reps, " resamples): projects are drawn with replacement and recall is pooled over the drawn projects.\n")
rows <- list()
set.seed(seed)
for (c in common) {
  fc <- paste0("flagged_cat_", c)
  if (!fc %in% names(d)) next
  has <- d[[paste0("cat_", c)]] == 1
  if (!any(has)) next
  by_p <- split(data.frame(has = has, hit = d[[fc]] == 1 & has), d$project)
  tp <- sapply(by_p, function(x) sum(x$hit)); np <- sapply(by_p, function(x) sum(x$has))
  boots <- replicate(boot_reps, { k <- sample(seq_along(tp), replace = TRUE); if (sum(np[k])) sum(tp[k]) / sum(np[k]) else NA })
  q <- quantile(boots, c(0.025, 0.975), na.rm = TRUE)
  rows[[c]] <- c(c, sum(has), sprintf("%.2f", sum(tp) / sum(np)), sprintf("%.2f–%.2f", q[1], q[2]))
}
say(table_md(c("category", "present", "recall", "95% cluster bootstrap"), rows), "\n")

say("## RQ1.6 Do tests with a category fail or crash more often?\n")
r6 <- d[d$runnable == 1, ]
say("Runnable random items (", nrow(r6), "). Model per category: fail or error ~ category + source + random ",
    "intercepts. Where a smell matches the category, a second model splits the category into flagged and missed ",
    "(both against tests without the category).\n")
rows <- list(); ps <- c(); rows2 <- list(); ps2 <- c()
for (c in common) {
  y <- r6[[paste0("cat_", c)]]
  if (sum(y) == 0 || sum(y) == nrow(r6)) next
  if (sparse(r6$fail_or_error, y)) {
    r <- exact(r6$fail_or_error, y)
    re_used <- if (zero_cell(r6$fail_or_error, y)) "Fisher (zero cell)" else "Fisher (fewer than 5)"
  } else {
    fx <- fit(paste0("fail_or_error ~ `cat_", c, "` + source"), r6)
    r <- ratio(fx$model, paste0("`cat_", c, "`"))
    if (is.na(r[1])) r <- ratio(fx$model, paste0("cat_", c))
    re_used <- fx$re
  }
  rows[[c]] <- c(c, sum(y), sprintf("%d/%d", sum(r6$fail_or_error[y == 1]), sum(y)),
                 sprintf("%d/%d", sum(r6$fail_or_error[y == 0]), sum(y == 0)), re_used, fmt_ratio(r), fmt_p(r[4]), "")
  ps[c] <- r[4]
  fc <- paste0("flagged_cat_", c)
  if (fc %in% names(r6)) {
    r6$caught <- as.integer(y == 1 & r6[[fc]] == 1); r6$missed <- as.integer(y == 1 & r6[[fc]] == 0)
    all_or_none <- function(v) { k <- sum(r6$fail_or_error[v == 1]); k == 0 || k == sum(v) }
    if (sum(r6$caught) + sum(r6$missed) > 0 && (sum(r6$caught) < 5 || sum(r6$missed) < 5)) {
      rows2[[c]] <- c(c, sum(r6$caught), sum(r6$missed), "too few (fewer than 5 in a group)", "—", "—", "—", "")
    } else if (all_or_none(r6$caught) || all_or_none(r6$missed)) {
      rows2[[c]] <- c(c, sum(r6$caught), sum(r6$missed), "all or none fail in a group", "—", "—", "—", "")
    } else if (sum(r6$caught) > 0 && sum(r6$missed) > 0) {
      fx2 <- fit("fail_or_error ~ caught + missed + source", r6)
      a <- ratio(fx2$model, "caught"); b <- ratio(fx2$model, "missed")
      rows2[[c]] <- c(c, sum(r6$caught), sum(r6$missed), fx2$re, fmt_ratio(a), fmt_ratio(b), fmt_p(b[4]), "")
      ps2[c] <- b[4]
    }
  }
}
if (length(ps)) { adj <- p.adjust(ps, "holm"); for (c in names(rows)) rows[[c]][8] <- fmt_p(adj[c]) }
say(table_md(c("category", "tests", "fail or error, with it", "fail or error, without it", "random effects", "OR",
               "p", "p Holm"), rows), "\n")
if (length(ps2)) { adj <- p.adjust(ps2, "holm"); for (c in names(rows2)) rows2[[c]][8] <- fmt_p(adj[c]) }
say("Flagged vs missed by the detectors:\n")
say(table_md(c("category", "flagged", "missed", "random effects", "OR flagged", "OR missed", "p missed", "p Holm"),
             rows2), "\n")

say("## Software\n")
say("```\n", paste(capture.output(sessionInfo()), collapse = "\n"), "\n```")
writeLines(out, out_path, useBytes = TRUE)
cat("models ->", out_path, "\n")
