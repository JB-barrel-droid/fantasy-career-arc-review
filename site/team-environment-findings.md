# Team environment: theory, evidence and source repair

Source baseline: `fd097a44687b08a3793ff8d6386d74c0ed32823b`.
Environment study: `2c7c46d6fbe8ba3b`, inactive.
Rookie source correction: `8db2f1d8a06b9182`, activated independently of the model experiment.
Veteran scoring model: `skill-1d6e886be0fcf4cc`, unchanged.

## Theory and identification

Own defense can change trailing/leading scripts, possessions, short fields and
pass/run selection. Poor protection can change the conversion of dropbacks into
throws, sacks and scrambles, and can affect efficiency and the distribution of
short/deep targets. Run-blocking and pass-protection failures need separate
measurements. More passing share need not imply more total opportunities.
Variance can rise or fall; shared team shocks create covariance across teammates,
while player shares compete inside a finite opportunity budget.

This is a proposed structural chain, not an identified causal effect. Offense,
quarterback decisions, coaching, opponents and selection confound observed
defense/line associations. Existing sack rate and OL continuity are insufficient
direct line-quality measurements. EPA outputs and historical records are revised
snapshots. Future player/team/coach changes and opponent schedules remain unknown.

## New retained facts and checks

- Downloaded/pinned 18 primary nflverse PBP season assets, 2009–2026.
- Retained 9,188 game/team rows, with every played game/team covered at the
  selected cutoff. 2026 is filtered to Week 11 before coverage and features.
- Two plays lack EPA. They remain in opportunity counts and are excluded from
  EPA denominators; missing EPA is not zero EPA.
- Scrimmage actions exclude no-plays, kneels and spikes; designed rushes exclude
  QB scrambles. Dropbacks plus designed rushes reconstruct plays exactly.
- Neutral early downs: down 1/2, pre-snap margin within seven, at least 900 seconds
  remaining. Hit/sack union is an incomplete pressure proxy, not a blocking grade.
- OL top-five continuity is separately measured from retained snaps. Missing 2012
  capture stays unavailable. Schedule/cutoff-specific coverage fails closed.

## Observed pattern, not prediction

2017–24 Week-11 snapshots; eight teams per defensive EPA quartile per year:

| Own defense | Passing share | Dropbacks/game | Designed rushes/game | Plays/game | Dropback SD |
|---|---:|---:|---:|---:|---:|
| Stronger quartile | 59.5% | 37.65 | 25.60 | 63.25 | 8.29 |
| Weaker quartile | 63.6% | 39.31 | 22.45 | 61.76 | 7.68 |

The proposed directional game-script pattern appears. The variance direction
does not support a universal weaker-defense variance inflation rule. Quartiles
use contemporaneous EPA, are not opponent adjusted, and do not identify causality.

## Forecast tests

Team opportunity models use origin Week 11 and earlier full seasons. Each origin
fits only outcomes completed before that origin. Standardized ridge alpha 20/100
is averaged; no diagnostic runner-up. Total plays are partitioned consistently.
The variance target is weekly dropback variance, separate from uncertainty in the
season-average mean. Gaussian predictive scores are working approximations.

2022–24 diagnostic team RMSE (96 team/origin cases):

| Model | Plays/game | Dropbacks/game | Designed rushes/game | Weekly dropback variance |
|---|---:|---:|---:|---:|
| Base | 2.833 | 3.242 | 2.517 | 21.094 |
| Add defense/script | 2.790 | 3.234 | 2.522 | 21.064 |
| Add protection | 2.736 | 3.262 | 2.553 | 20.757 |
| Add both | 2.713 | 3.269 | 2.562 | 20.752 |

All reported crossed team/origin improvement intervals span zero. Gains for
total plays and variance point estimates do not establish a better passing or
rushing projection. Only three diagnostic origin blocks limit uncertainty claims.

Matched player joint forests include fixed-name channel history, exposure and
existing player/team controls, comparing control, volume and full environment.
They retain the active evaluation's exact veteran population, including exits
and 1–3-game outcomes. No same-player outcome support or future-role/team filter.

| Position | Active season RMSE | Matched control | Add volume | Add environment |
|---|---:|---:|---:|---:|
| QB | 98.15 | 98.40 | 97.98 | 98.17 |
| RB | 74.66 | 75.97 | 76.19 | 76.42 |
| WR | 62.57 | 62.62 | 62.53 | 62.83 |
| TE | 55.88 | 56.68 | 55.94 | 56.10 |

None clears all disclosed development, diagnostic, elite and crossed-uncertainty
checks. CRPS, coverage and range width are retained in the report. Do not promote
a fixed multiplier or declare the factors irrelevant from one failed experiment.
Player forests are marginal ablations, not a validated shared team scenario model.
Older periods and the active procedure were already inspected: no fresh holdout.

## Activated correction: coherent rookie cohort sources

The old source population filtered offensive-stat seasons to QB/RB/WR/TE, erasing
real production for some canonical players labeled FB, CB, DB or LB. Reception
rescoring used another population, producing negative half/standard points with
zero games. Reconciliation now uses the same pinned weekly offensive-stat
population for points, receptions and games without a position-label exclusion.

All 1,345 cohort members were checked. Draft year plus overall pick recovers 295
discarded canonical IDs from the retained player registry. Every previously
unresolved used slot has one canonical match; existing IDs are checked against
their slot candidates. No name fallback or invented NFL identity.

Eleven members change points and/or participation. Travis Hunter (GSIS
`00-0040718`, 2025) is 63.8 PPR, 28 receptions and seven recorded games, not zero.
Two other corrected members have zero points but positive participation, which
matters for the rate denominator. All three scoring means/games and paired draws
are rebuilt together. The eight legacy conflicts remain archived as evidence.
The active source revision invalidates old caches. Veteran scoring forecasts,
broad draft-band membership and the full-pie DDF dollar definition are unchanged.

Known IDs without recorded offensive-stat outcomes remain zero-coded under the
retained cohort contract; that is not proof of injury, no employment or no snaps.
The future prospect runtime-key registry still needs migration. Broad priors do
not establish individual prospect talent or calibrated probabilities.

## Next falsifiable work

1. Obtain comparable direct pass/run-blocking measures with known historical
   availability; separate QB/receiver/scheme effects and opponent strength.
2. Predict future team opportunity budgets and conditional player shares jointly,
   retaining positive common-team and negative share-competition covariance.
3. Test line/defense transitions, role retention and named skill compensation
   against strong persistence and matched controls, including sustained and
   intermittent histories and ex-ante elite cohorts. Do not tune to Allen/JSN/Puka.
4. Freeze choices before new observations; score mean season points, games,
   calibrated joint uncertainty and explicit roster decisions separately.

Inspect `team-environment-review.json`, `rookie-reconciliation.json`, the pinned
input manifests and regression tests. Upstream fantasy-tools remains read-only.

## Follow-up: defense confidence and coaching conservatism

User clarification: a dominant defense may permit conservative offense before a
lead. That is a distinct policy pathway, potentially dependent on coach risk
preferences, quarterback/offensive ability and opponent. Conservatism includes
pass depth, tempo and fourth-down choices as well as passing share.

The original baseline controls neutral passing tendency, a possible mediator.
Its incremental defense ablation cannot reject the total policy mechanism.
A fixed follow-up uses prior-week defensive reputation (four prior games minimum)
and a strongest-fifth threshold, with no same/future-game defensive result.
Neutral early-down dropback shares: strong 54.6%, middle 53.4%, weak 53.1%;
342/899/341 team-game observations. Strong-minus-middle interval is −2.6 to +4.4
percentage points. This coarse neutral comparison does not establish a general
conservative shift, and does not isolate QB, field position, coach or opponent.

Rolling-origin models compare offense-only versus defense, and policy controls
versus a strong-defense/policy interaction. Diagnostic neutral-share RMSE
4.21→4.20 percentage points is negligible and uncertain; dropback RMSE worsens
3.24→3.30/game. One conditional mechanism is still plausible; no universal player
penalty or symmetric variance change is warranted. Inspect defense-policy-review.json.

The small standardized ridge systems are solved by explicit Cholesky and tested
against a closed-form oracle. An independent library comparison agrees within
3.7e-14 on reported metrics. The experiment remains inactive.
