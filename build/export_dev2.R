# Builds data.js for the pitch deck from the dev2 branch: its saved predictions, tables and 2026 lists.
# Usage, from pitch_deck/: Rscript build/export_dev2.R ../ppa_final build/data_branches.js data.js
# data_branches.js is the earlier export; only the Stetson drawing and the citywide trend are taken from it.
suppressPackageStartupMessages({library(sf); library(dplyr); library(tidyr); library(jsonlite)})
A <- commandArgs(TRUE); R <- A[1]; OLD <- A[2]; OUT <- A[3]
rd <- function(f) readRDS(file.path(R, "data/processed", f))
csv <- function(f) read.csv(file.path(R, "outputs/tables", f))
top <- function(f) read.csv(file.path(R, "outputs", f))
auc <- function(p, y) { y <- as.logical(y); r <- rank(p); n1 <- sum(y); n0 <- sum(!y); (sum(r[y]) - n1 * (n1 + 1) / 2) / (n1 * n0) }
W <- function(k, p, s) 5 * k + 3 * p + s

# 1. ranking on the 2023-25 hold-out: forecast against the five-year count (the city formula on our streets)
panel <- rd("panel_street.rds")
te <- rd("model_results.rds")$test %>% select(unit_id, year, outcome, predicted) %>%
  pivot_wider(names_from = outcome, values_from = predicted, names_prefix = "p_") %>%
  left_join(panel %>% select(unit_id, year, s_pedsh, s_spdsh, s_ksish, s_pedsh_lag5, s_spdsh_lag5, s_ksish_lag5), by = c("unit_id", "year")) %>%
  mutate(forecast = W(p_ksi, p_ped, p_spd), history = W(s_ksish_lag5, s_pedsh_lag5, s_spdsh_lag5), ev = s_pedsh + s_ksish > 0)
stopifnot(nrow(te) == 5478, !anyNA(te$forecast), !anyNA(te$history))
ranking <- lapply(c("forecast", "history"), function(m) list(method = m, ev = auc(te[[m]], te$ev),
  ped = auc(if (m == "forecast") te$p_ped else te$history, te$s_pedsh > 0),
  spd = auc(if (m == "forecast") te$p_spd else te$history, te$s_spdsh > 0),
  ksi = auc(if (m == "forecast") te$p_ksi else te$history, te$s_ksish > 0)))
print(bind_rows(ranking))

# 2. the decision replay: per year, totals, and the cumulative curve over six years
rs <- csv("site_replay_summary.csv"); ry <- csv("site_replay.csv"); rc <- csv("site_replay_curve.csv")
curve <- rc %>% group_by(method, position) %>% summarise(cum = sum(cumulative), .groups = "drop") %>%
  group_by(position) %>% mutate(share = cum / cum[method == "hindsight"]) %>% ungroup() %>%
  filter(method != "hindsight") %>% arrange(method, position)
curve <- lapply(split(curve$share, curve$method), function(v) round(v, 4))
picks5 <- csv("site_replay_picks.csv") %>% filter(method %in% c("forecast", "history", "both_high")) %>%
  select(year, method, position, school, street, ped, spd, ksi, points)

# 3. 2026: every street with its forecast rank, labels and a point to draw it at
all26 <- top("ranking_2026_all_streets.csv"); short <- top("ranking_2026_shortlist.csv"); cams <- top("camera_candidates_2026.csv")
units <- rd("street_units.rds"); stopifnot(all(units$unit_id %in% all26$unit_id))
k <- match(units$unit_id, all26$unit_id)
longest <- function(x) { if (inherits(x, "MULTILINESTRING")) { x <- st_line_merge(st_sfc(x))[[1]]
    if (inherits(x, "MULTILINESTRING")) { p <- st_cast(st_sfc(x), "LINESTRING"); x <- p[[which.max(st_length(p))]] } }; x }
mid <- t(sapply(st_geometry(units), function(x) st_coordinates(st_line_sample(st_sfc(longest(x)), sample = 0.5))[1, 1:2]))
stopifnot(nrow(mid) == nrow(units), !anyNA(mid))
U <- list(id = units$unit_id, x = as.integer(round(mid[, 1] / 10)), y = as.integer(round(mid[, 2] / 10)),
  school = all26$school[k], street = all26$street[k], rank = all26$rank[k], score = all26$predicted_score[k], hist = all26$five_year_history_score[k],
  both = all26$both_high_percentile[k], pilot = all26$city_pilot_zone[k], cam = all26$corridor_cameras_existing[k])
city <- st_simplify(st_union(st_buffer(rd("figure_context.rds")$districts, 1)), dTolerance = 60)
city <- lapply(st_cast(city, "POLYGON"), function(p) lapply(p, function(r) as.integer(as.vector(t(round(r[, 1:2] / 10))))))
lists <- list(review = head(short$unit_id, 18),
  cams = cams %>% filter(list == "all_streets") %>% select(position, unit_id, school, street, review_rank, history_rank, both = both_high_percentile, income = income_group, pilot = city_pilot_zone, cam = corridor_cameras_existing),
  skip = cams %>% filter(list == "skip_existing_cameras") %>% select(position, unit_id, school, street, review_rank, history_rank, both = both_high_percentile, income = income_group, pilot = city_pilot_zone, cam = corridor_cameras_existing),
  short = short %>% head(18) %>% select(rank = shortlist_rank, unit_id, school, street, score = predicted_score, hist = five_year_history_score, type = school_type, income = income_group, pilot = city_pilot_zone, cam = corridor_cameras_existing))

# 4. what carries over unchanged from the earlier export: the Stetson drawing and the citywide trend
old <- fromJSON(sub(";\\s*$", "", sub("^window\\.D=", "", paste(readLines(OLD, warn = FALSE), collapse = ""))), simplifyVector = FALSE)

out <- list(ranking = ranking, replay = list(summary = rs, year = ry, curve = curve, picks5 = picks5),
  U = U, city = city, lists = lists,
  eq = csv("equity_screen_by_group.csv"), moves = csv("equity_who_moves.csv"), pays = csv("equity_screen_context.csv"),
  tried = csv("models_tried.csv")[, c("model", "outcome", "AUC")], k8 = csv("models_tried_k8.csv"),
  acc = csv("accuracy_by_outcome.csv"), conf = csv("confusion_by_outcome.csv"), cv = csv("cv_summary.csv"),
  moran = csv("morans_i.csv"), annual = csv("annual_validation.csv"), cal = csv("calibration_score.csv"),
  sparsity = csv("outcome_sparsity.csv"), report = csv("equity_reporting_check.csv"),
  unit = old$unit, trend = old$trend)
txt <- toJSON(out, auto_unbox = TRUE, digits = 4, dataframe = "rows", na = "null")
writeLines(paste0("window.D=", txt, ";"), OUT)
cat("bytes", file.size(OUT), "\n")
