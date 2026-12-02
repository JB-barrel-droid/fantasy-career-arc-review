# Why accuracy stalled and the repaired research process

- Baseline source: dcddfe62; active skill model unchanged.
- Information/split/objective study: 927a8507cd3dac49; mean controls: 375a150d6ef7d77c; paired repair: c1b2d1f43b51fccd.
- Broader returning-player study: df3d0399ff9cffb3; population audit: 70f78ed93bac60d7.
- CRPS/elite-focused distribution stacking and equal-player expected-point squared error are different objectives. Test them directly; objective changes alone had small mixed effects.
- Extra measurements fed similar empirical averages. Added points-only splits, direct ridge/boosted means and conditional season-total continuation controls.
- Active descriptive calibration slopes exceed one at all positions; this is a symptom, not an identified cause or license for a global multiplier.
- Participation matters within ordinary seasons too. Actual-game substitution gives QB RMSE 47.43 versus 103.85. Hindsight accounting is not achievable accuracy or a medical diagnosis.
- Direct total continuation preserves probability-weighted conditional totals, avoiding a marginal rate-times-games point target.
- Paired moment repair changes weights only, preserving source point/game support and current paired reception support.
- QB recent PPR RMSE 98.15 to 95.63; CRPS 54.91 to 54.07; games 5.16 to 5.07.
- Earlier QB mean/distribution/game scores also improve, but coverage worsens beyond the predefined tolerance; diagnostic MSE interval includes zero. No activation.
- Retain all RB/WR/TE failures; never use a positional diagnostic runner-up.
- Moment repair max P miss 4.61; max G miss 0.018; bounded cases 3; abstentions 0.
- Preserve numerical pre-repair f8377904741a0d64: 54 line-search statuses were already stationary. Corrected build checks projected gradient and records status, without changing target models or tilt parameters.
- Veteran benchmark omits 27.5–32.7% of next-season positive offensive-stat PPR; previously observed omitted IDs account for 13.6–17.5%.
- This includes all offensive source positions and new entrants, not a measured current four-position draft-board coverage rate.
- Expanded universe uses only prior-three-season/current-cutoff offense and observed positions. Zero current usage and future zero outcomes remain.
- Coverage candidate retains original active point/game estimates and forecasts omitted returners with a fixed two-model mean average. Cohorts and positive-outcome errors are reported separately.
- Broader-pool point RMSE beats zero extension, current pacing, last-season and recent-calendar controls in both periods at every position. All versus-pacing crossed intervals include zero; controls were added after the first coverage results, without retuning.
- Current expanded output: 912 IDs, including 640 newly included; inactive mean-only shadow, not added waiver depth or a current roster claim.
- Freeze the joint current candidate for 2027, with future truth null. All previous prospective candidates remain separate; no clean unique holdout claim.
- DDF(mean points, paired games), full-pool budget, ESPN/Razzball source purity and upstream read-only status are unchanged.

## Reproduce without refreshing sealed sources

python3 research_pipeline/accuracy_diagnosis.py
python3 research_pipeline/accuracy_mean_controls.py
python3 research_pipeline/accuracy_paired_repair.py
python3 research_pipeline/accuracy_population_audit.py
python3 research_pipeline/expanded_veteran_review.py
python3 research_pipeline/expanded_controls_audit.py
python3 research_pipeline/publish_accuracy_diagnosis.py
python3 test_accuracy_diagnosis.py

Raw inputs and large support archives remain local .cache assets, pinned by source hashes. Scalars/protocols and the original numerical result remain retained.
Sequential stages were specified after inspecting preceding stages; all historical years and the active procedure have been inspected. Crossed intervals omit extra team dependence and repeated-search uncertainty.
Historical active reception draws are incomplete, so historical repair accuracy is PPR/game only. Current all-scoring pairing is checked, without a half/standard predictive-accuracy claim.
The next structural priorities are verified job transitions, broader candidate coverage and team-conserving opportunity draws. Do not infer health from missing usage or call remaining error irreducible.
