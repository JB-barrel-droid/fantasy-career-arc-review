# JEG-1784 review reconciliation and repair

- Baseline source: 8744e83da295122d99b77aaf7f614d6d587df8ed; original run: 3177e22056424a25.
- Separate repaired run: 42d07812b4ab6af4; no active forecast or DDF-price changes.
- Both review bodies and evidence boundaries are retained in practical-review-responses.json.
- Reproduced non-QB trick-passing leverage; use position allowlists, train-range clipping and missing flags.
- Reproduced unmatched share denominators; condition both sides on the same offensive-stat games on the last observed team.
- Those records do not establish roster membership, health, full starts or absence causes. Unobserved new-team role stays missing.
- CMC 2022 SF: target share .079→.186 and carry share .167→.416 over four recorded games.
- Old raw delta was pre-floor. New rawDelta/appliedDelta/factor fields reconcile exactly.
- Positive research-only factors [0.5,1.5] prevent zero or tripled distributions; active players have no new floor/cap.
- 833/1410 development cases are unchanged cold starts; only 577 cases in 2020–21 can change.
- Include bias-only control and per-origin metrics. Retrospective intercept remains unpenalized to expose the lagged level shift.
- RB diagnostic RMSE: active 74.66, calibration 73.01, bundle 72.85.
- RB effective-development RMSE: active 72.23, calibration 73.54, bundle 74.40.
- Incremental RB bundle-vs-calibration MSE CI: [-296, 372], exploratory and includes zero.
- The repair combines measurement and safeguards. Do not attribute all differences to one feature or claim a fresh holdout.
- Original TE resilience CI excludes improvement; record against that fixed variant, not every TE/protection design.
- Correction to Muse: factors between zero and one can narrow ranges. Mean/width coupling is still a valid concern.
- Availability-dominates-error is unproven here; use joint expectations rather than products of marginal means.
- Inside-10 carries include scrambles; passing depth excludes unassigned throws. Labels now say so.

## Prospective status

- Frozen 2026-origin/2027-outcome snapshots for all 272 veterans; QB abstains from new candidates.
- Eligible RB/WR/TE: penalized-intercept calibration control versus roleShare (target/carry shares, recent snaps/change).
- Intercept shrinks n/(n+alpha); fixed alpha 100/300, bounds, missingness and earlier-training clipping.
- Require >=1% CRPS gain over both active/control, no position-elite or <=3-game RMSE/MAE regression, coverage80 error <=.02 and positive player-bootstrap MSE CI.
- Elite/exposure labels, source sample hashes and full candidate factors are frozen before outcomes.
- No result exists yet. One future season and omitted team dependence require explicit review even if checks pass.
- Next structural priority: joint games/role and competitor availability; team opportunity conservation before price tails.

## Reproduce

python3 research_pipeline/practical_repair_features.py
python3 research_pipeline/practical_repair_review.py
python3 research_pipeline/publish_practical_repair.py
python3 test_practical_repair.py

Original study scripts/data stay sealed. Upstream fantasy-tools is read-only; ESPN/Razzball purity and DDF currency are unchanged.
