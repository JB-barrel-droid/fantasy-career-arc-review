# JEG-1778: response to Claude and Muse

Reviewed source baseline: `d256d5b0f872c766bc42131834ae8ea276a3b665`.
Active scoring model remains `skill-1d6e886be0fcf4cc`. Upstream DDF is unchanged.
Comments: Claude first pass `f46c6bbc-d674-4157-9602-7bfc76f52b8e`, source addendum
`f9259b2e-2185-4c9d-9f63-eb55d434d26d`; Muse `f0c0265a-438b-40f7-9170-e7ac6be6f717`.

## Accepted and implemented

1. **F4: model-specific participation cap.** Reproduced WR `00-0035208:2026:partial`:
   working games 3.6102, comparison games 5.7844. Raising participation to fill the
   working model's 17 games raised the comparison's native rate from 5.4736 to
   8.7699. Each model now transforms its own paired points/games:
   `G' = min(17, G × participation)`; `P' = P/G × rate × G'`. A shared helper
   serves deterministic previews and paired draws. Valid pairs require zero points at zero games; the separate rookie audit below identifies retained source conflicts.
   Regression tests cover every selected player, all three scoring settings and
   all three model versions; defaults exactly match the reviewed source.
2. **F1: target mismatch.** Conditional PPG among future 4+-game players is not
   the expected season production priced by DDF. Added an explicit all-outcome
   benchmark with every retained origin-eligible veteran, including exits and
   1–3-game seasons. No future workload or snap-source coverage inclusion filter.
   Affine history, a shared-weight points/games blend, and active bias corrections
   fit 2017–21 only. Diagnostic origins 2022–24 remain previously inspected.
   Native `E[P]/E[G]` remains intentional; conditional `E[P/G | G>=4]` is separate.
3. **F2: hindsight repricing.** The displayed draw-price statistics now explicitly
   describe hindsight allocation and waiver-line recalculation. They are not
   ex ante returns, recommended bids or bid intervals. Main value remains DDF
   of expected inputs, divided by the full pie, times `$200 × teams`.
4. **Archive ambiguity.** ARC–1 validation/workshop/era sections are labeled as
   earlier experiments. Their 56.8 versus 56.3 MAE comparison does not describe
   the active skill model. Historical artifacts remain inspectable.

## New evidence, not activation

Run `dae31d0e7455ffe8` retains 2,237 scored player/origin cases; 827 diagnostic
cases include 78 zero-game and 51 one-to-three-game outcomes. PPR season-point RMSE:

| Position | Active | Raw history | Affine history | Dev-fit blend | Bias-corrected |
|---|---:|---:|---:|---:|---:|
| QB | 98.15 | 108.48 | 98.47 | 95.36 | 98.65 |
| RB | 74.66 | 90.37 | 84.88 | 74.50 | 74.25 |
| WR | 62.57 | 78.47 | 70.47 | 62.36 | 62.52 |
| TE | 55.88 | 62.13 | 56.51 | 55.28 | 56.01 |

An independent common-sample fit also approximately reproduces Claude's conditional
result: QB active 3.856 versus affine history 3.564, TE active 3.001 versus blend
2.863. Conditional improvement does not transfer automatically to season points.
No season candidate achieves the disclosed 5% RMSE improvement screen, no elite
regression, and a positive lower crossed-bootstrap bound together. These are
exploratory continuation screens, not a preregistered or prospective significance
test. Only three diagnostic origin blocks, shared teams, postselected active
procedures and revised historical extracts limit inference. Joint distribution
calibration and auction-decision performance remain unestablished.

## Accepted risks and specific follow-up

- **F3: short-game waiver/starter rate noise.** Low-game draws can have high
  conditional rates and occupy seats during hindsight allocation. Central default
  starters all have calendar availability above 0.5, but that does not validate
  the draw mechanism. Compare exposure shrinkage, shared team/role constraints
  and fixed ex ante allocation experiments on all outcomes before activation.
  Do not invent a minimum-game floor or tune a cap to JSN/Puka/Allen.
- **F5: rookie identity.** Veteran joins use canonical IDs. Rookie runtime keys
  remain name-derived; persistent prospect IDs/aliases need migration across
  landing records, cohort templates, cache keys and seeded simulations. This is
  not fixed by renaming a display label or assigning invented NFL IDs. The 82
  records are the union of landing policies, not 82 priced balanced rookies:
  balanced selects 80; Beau Sparks is retain-only and Carson Hansen turnover-only.
- **Additional source conflict:** eight retained rookie cohort members encode zero PPR and
  zero games but subtract receptions for half/standard scoring. The stricter
  audit found this while testing scenarios. PPR is unaffected by these specific
  cases. Alternative-scoring hindsight simulations fail closed; the interface
  reports that limitation. Sources are not silently zeroed or assigned invented
  games. `rookie-pair-audit.json` lists canonical IDs/years and every conflict.
  Reconcile the complete cohort population with pinned weekly points/games,
  then rebuild all central scoring means and paired outcomes together.
- Fixed-name skill histories and cutoff-safe role features remain tested research
  infrastructure, not activated predictions. Measure rate/opportunity transitions
  and skill compensation against sustained/intermittent histories using them.
- Freeze model choices before new observations, then score season points, games,
  joint proper scores and explicit roster decisions separately. Keep the user's
  DDF currency definition fixed; a hindsight-price loss cannot select its meaning.

## Qualifications to the reviews

Central mean-input pricing still enforces the league's allocations and budget;
it is not an impossible simultaneous allocation. Nonlinearity, endogenous
allocation and missing joint dependence explain why quantities can differ, but
the observed gap does not identify a unique cause or an optimal bidding rule.
The final position-specific role-vs-parent selection is one postselection step;
describing it twice does not establish two independent selection layers.
Bias among future survivors does not prove exits were wrongly included in the
conditional PPG metric. Retaining exits in the separate season target resolves
the population gap without silently changing either estimand.

## Verification

`test_exposure_scaling.cjs` reproduces the cap bug and checks exact default parity.
`test_returned_review.py` checks population retention, coefficient fit boundaries,
source hashes, feasible pairs and independently recomputed diagnostic losses.
The existing skill-value, methodology, dollar, participation, reference, draw,
landing and rookie checks remain release gates. No source expert blending or
name-based veteran join was introduced; the 2026 reference is unchanged.
