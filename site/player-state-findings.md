# Player-week history and joint-outcome benchmark

- Run: 0a0f1a277d76210a; baseline: skill-1d6e886be0fcf4cc; no forecast or price activation.
- Canonical player/team/week rows: 607,023; profiles: 7,018; added 2000–08 profiles: 2,018.
- Source capture: 72 roster/injury/NGS/PFR and older-stat assets, separately pinned; old captures untouched.
- Raw roster status is audit-only. Pre-2016 season-roster provenance and later metadata coalescing prevent treating it as verified historical weekly health/job state.
- Conflicting roster codes remain unavailable. Quarantine 286 older stat rows without IDs; never name-match them.
- Every retained profile scoring input and all 2,237 active benchmark point/game targets reconcile.
- Add 571 older offensive-stat outcomes across source positions; 0 existing older outcomes change.
- Current pool: 65 positive-snap records lack offensive statistics. Recorded-game targets remain distinct from appearances/health/full starts.
- Dated injury reports require modification time before scheduled kickoff. 2009 has no usable dates; 2025–26 lack the timestamp column.
- Current injury candidate abstains to the snap model; missing injury features never become healthy/zero-severity labels.
- All fitted quality features are position-appropriate; NGS minimum-usage exclusions and PFR identity crosswalks are explicit.
- Fixed joint PPR/game forests: 96 trees, leaf 20, one seed; retain paired receptions, negatives and zero-game cases.
- Training outcomes precede origins; remove same-player leaf support; no future role/team/game filter.
- Diagnostic subjects: 2,237 from 2017–24. Additional earlier development: 1,110 from 2013–16.
- Added history lowers matched basic point RMSE at all positions. RB/TE crossed intervals exclude zero; QB/WR intervals do not.
- Snap/injury/quality additions do not establish consistent joint improvement, and the basic model does not dominate active across both targets.
- Preserve all candidate/case metrics; no diagnostic runner-up, highest-case headline or named-player price target.
- Dates/eras are revised and previously inspected. Crossed player/origin intervals omit additional team dependence and repeated-search uncertainty.
- The recent-history control is deterministic; its CRPS equals MAE and interval is degenerate.
- FTN and timestamped depth charts are deferred, not silently mixed into these predictors.

## Reproduction

Install optional parquet reader from research_pipeline/player-state-requirements.txt in an isolated Python environment.
python3 research_pipeline/fetch_player_state.py
python3 research_pipeline/build_player_state.py
python3 research_pipeline/player_state_review.py
python3 research_pipeline/publish_player_state.py
python3 test_player_state.py

Raw sources and large longitudinal/current-support archives are local .cache assets with hashes. Do not fetch changed bytes under the same release or assume another machine has them.
The compact dataset, scalar forecasts, protocols, source manifests and quality-revision evidence are retained in source.
Upstream fantasy-tools remains read-only. ESPN/Razzball natives and DDF(mean scoring, paired games) × league-budget conversion remain unchanged.
