# Season-long applications of publicly documented sportsbook techniques

- User constraint: book lines do not help the season-long target. Exclude line-based inputs from the proposed method; retain the initial rejected ablation only as audit evidence.
- Exa screened 54 search results across three main angles plus targeted calibration follow-up; checked primary practitioner/research sources. See vegas-research-sources.json.
- Blume’s primary Pinnacle interview describes Bayesian evidence updates; Sportradar documents correlated simulation. Neither discloses our exact algorithms.
- ARC adaptations: reliability-weighted opportunity/efficiency posteriors, explicit next-season workload states, past-only uncertainty calibration and proper-score joint validation.
- Role study: 2a1755f49c1c052a; 7,450 broader returning-player cases, 912 current IDs; original/omitted cohorts reported separately.
- Four workload states: zero offense and training-only positive opportunity thirds. QB attempts+carries; RB carries+targets; WR/TE targets. No health/retirement labels.
- Combine conditional season point/game/reception totals by learned state probabilities; no product of marginal rate/game means.
- Matched same-feature unconditional ridge plus the active and retained-expanded controls remain visible.
- Recent original-cohort point RMSE: QB 98.15 to 95.12; RB 74.66 to 73.40; TE 55.88 to 54.95; WR 62.57 to 62.64.
- Earlier QB/TE and added-returner results are mixed. Every recent role-mixture vs matched-ridge MSE interval includes zero. Mean forecasts alone do not establish paired distributions.
- Probability audit: c5179feecee662a5. Four-way Brier/log loss and no-offense calibration are separate from point RMSE. Probabilities are not certified for individual players.
- Bayesian-feature ablation: bac16d9433c3f7e7; exact matched-base reconstruction error 0.0. Small mixed effects; no universal update.
- Calibration study: 91a2978b77126066; expected points/games preserved within 9.9e-08/4.9e-09; 0 abstentions.
- CDF maps use only earlier resolved forecasts, integrate discrete PIT atoms, shrink toward identity and retain relative weights inside identical-point atoms. Entropy mean restoration changes the paper’s calibration procedure, so no inherited guarantee is claimed.
- CRPS/coverage changes are modest. Earlier WR CRPS and QB calibration prevent a general promotion; the prior QB mean candidate’s coverage veto remains unresolved.
- Joint study: 765c01792ad8d962; recent team-cohort CRPS 126.05 to 126.26; energy also worsens. Reject activation.
- Copula draws preserve individual paired marginals; they neither improve mean accuracy nor conserve team opportunities by themselves.
- Current role means and calibration variants are frozen for 2027 with truth null. Earlier prospective candidates remain separate and share the same future season.
- Initial CDF differencing lost tiny positive weights through cancellation; identity-component mass is now preserved analytically. No probability floor or model parameter was added.
- Live models, DDF source natives, rookies, waivers and $200-per-roster allocation are unchanged. Upstream fantasy-tools remains read-only.

## Reproduction without changing sealed inputs

python3 research_pipeline/vegas_features.py
python3 research_pipeline/vegas_mean_review.py
python3 research_pipeline/vegas_joint_review.py
python3 research_pipeline/vegas_calibration_review.py
python3 research_pipeline/season_role_transition.py
python3 research_pipeline/role_state_probability_audit.py
python3 research_pipeline/publish_vegas_methods.py
python3 test_vegas_methods.py

Historical years and all active procedures have been inspected. These stages were designed sequentially; crossed intervals omit additional team/repeated-search dependence.
Raw sources and current calibration weights remain hash-pinned local .cache assets. Source, scalar forecasts, protocols and rejected variants remain retained.
Historical active reception draws are incomplete; historical calibration is PPR/game only. Current source pairings remain intact, without an alternative-scoring predictive-accuracy claim.
Next structural requirement: calibrated workload transitions plus conserved team opportunities, without pretending future team/medical events are known.
