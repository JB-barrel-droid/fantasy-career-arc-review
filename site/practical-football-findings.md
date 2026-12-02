# Practical football hypotheses and prediction tests

- Research run: `3177e22056424a25`. Active baseline: `1d6e886be0fcf4cc`. No new forecast activated.
- Source joins are canonical ID/year. All 2,237 veteran targets agree across source position labels.
- Origin features stop at Week 11. Calibration training outcomes must resolve before that origin.
- Freeze five candidates: calibration control, momentum/competition, high-value access, resilience/adaptation, combined.
- Predict active signed scoring error with standardized ridge 100/300 averaged; two resolved-origin cold start.
- Scale paired scoring/receptions together; preserve games, zero-game mass, weights and source IDs.
- Select on 2017–21, veto on 2022–24; no diagnostic runner-up. All periods and the baseline were inspected previously.
- No candidate passes every frozen check; this experiment does not justify changing player prices.
- QB selected momentum: diagnostic RMSE 98.15→98.78; CRPS worsens 54.91→56.31. Reject promotion.
- TE selected high-value: diagnostic RMSE 55.88→57.02; rejects promotion.
- No RB/WR candidate passes development checks.
- Combined RB diagnostic RMSE 74.66→71.46, but development 78.83→79.63; this is a lead, not an activation.
- RB combined MSE-improvement CI vs active [−173, +1,210]; vs calibration [−355, +969]. Both include zero.
- Measurement correction: QB depth uses passer IDs; receiving positions use receiver IDs. Earlier QB numbers are superseded.
- Current role evidence is published on player details; inactive candidate forecasts remain in the research report.
- Uniform calibration cannot fix an incorrect availability distribution or establish a causal adaptation mechanism.
- Do not interpret failure to promote as proof the active Allen/JSN/Puka values are correct.

## Next mechanisms to investigate

1. Ability decline versus role displacement: separate snaps, starts, opportunities and efficiency. Do not infer medical causes.
2. Cross-position job competition: route/depth overlap, not automatic inheritance of vacated touches.
3. QB transitions: documented as-of personnel, pass depth, sack avoidance and receiver-role fit.
4. Defense and short fields: drives, starting position and red-zone access alongside total opportunity and script.
5. Conservative coaching: pass depth, pace, fourth-down policy and defense-to-policy mediation, beyond pass share.
6. Asymmetric role transitions: ordinary backup workload versus contingent starter workload; retain zero/low outcomes.
7. Shared teammate budgets: common drives/plays plus competing target/carry shares; validate covariance before price tails.

## Handoff prompt for Claude or Muse

Read practical-football-protocol.json, practical_football_features.py, practical_football_review.py and this run's rows.
Red-team measurement and timing first: source coverage, missing depth, new-team denominators, cutoff poisoning and target inclusion.
Challenge whether location counts identify conversion regression and whether named channels establish adaptation (they do not by themselves).
Check the calibration control, early cold start, era instability, elite error, coverage and all-outcome cohorts.
Explain the RB development/diagnostic sign reversal without retuning on the diagnostic years or targeting named player prices.
Propose one small preregistered mechanism test, a simple control, rejection criteria and a genuinely future evaluation plan.
Treat revised sources, baseline postselection, only three diagnostic years and unmodeled team dependence as limits.
Do not edit the upstream fantasy-tools repo or blend other experts into ESPN/Razzball natives.
Keep DDF(mean scoring, paired games) and player DDF / full pie × ($200 × teams); do not optimize hindsight allocation prices.

Reproduce: python3 research_pipeline/practical_football_features.py; python3 research_pipeline/practical_football_review.py;
python3 research_pipeline/publish_practical_evidence.py; python3 test_practical_football.py.
