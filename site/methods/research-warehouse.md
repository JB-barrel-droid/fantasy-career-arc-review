# ARC Research warehouse

Project: `bdwqebpzkkqtaqnikgbj`, organization Jeremys PetProj, US East (Ohio).
Dashboard: https://supabase.com/dashboard/project/bdwqebpzkkqtaqnikgbj

The `arc` schema is a persistent, administrator-managed research warehouse. All 15 tables have RLS enabled and no client policies. Schema, table and sequence access is revoked from PUBLIC, anon and authenticated. The Supabase informational “RLS enabled, no policy” advisory is intentional default-deny, not a reason to grant public access. Use the connected Supabase administration tools for ingestion. No credentials are stored in this repository or shipped to the website.

## Layers

1. `sources`, `datasets`: URL, retrieval date, hashes and provenance, including the historical target-count repairs.
2. `players`, `player_snapshots`: GSIS identities and versioned season/track features. Revisions use a new dataset key; do not overwrite historical releases.
3. `injury_types`, `injury_events`, `treatments`, `recovery_observations`: one event per actual injury, separate procedures and dated recovery observations. Weekly injury-report entries must be deduplicated. Unknown diagnosis, laterality, procedure or rehab is not “none.” `known_at` is when information became public; `recorded_at` is ingestion time. Both differ from event date.
4. `studies`, `study_estimates`, `treatment_evidence`: cohort-level evidence, exact endpoint/denominator/horizon, extraction concerns, treatment evidence dates distinct from adoption dates. Cohorts may overlap; do not meta-pool them as independent samples.
5. `feature_versions`, `model_runs`, `predictions`: reproducible model specifications, source commit, validation and outputs.
6. `research_releases`: hashes and manifests for reviewed site exports.

The initial release has **no verified individual injury events**. No player-level injury penalty is fitted or applied. Literature rates use PAR, AV, participation or surgery outcomes, not fantasy PPR. The data model is ready for event ingestion; a sourced player-event register and held-out validation are prerequisites for individualized forecasts.

## Reproduce / extend

`schema.sql` records the initial remote migration `arc_research_foundation`; it is not a repeatable reset script. Apply future DDL as new reviewed Supabase migrations after inspecting the live schema. Use the CLI's `supabase migration new` when creating local migration files.

Run `python database/prepare_import.py` to regenerate deterministic SQL batches in ignored `.cache/database_import/`. Import in numeric order with the Supabase `execute_sql` tool (each below its 2 MB limit). Natural keys and `ON CONFLICT DO NOTHING` make an identical ingestion safe to repeat; changed evidence needs a new key/version or a deliberate reviewed correction. Never silently assume a conflicting row matches the new source.

Run `export_evidence.sql` through the connected database. Save its `evidence` object as `dist/injury-evidence.json`, validate with `python database/validate_research.py`, record its SHA256 in `research_releases`, and publish the site through Sites. The website consumes this database export; it does not directly query Supabase. New database rows become visible after a reviewed export and publication, not automatically. This preserves the existing owner-private site's audience without exposing a second anonymous endpoint.

## Planned injury model

Use a multistate model: injured → active → material role → prior-performance band, with reinjury and league exit as competing transitions. Fit return/availability separately from conditional production. At preseason origin use only information then known, including time since procedure, age, preinjury usage, role, career slope, roster opportunity, injury severity, revision status, actual treatment/rehab if documented, and era. Do not use a later clearance or eventual recovery time to predict an earlier draft date.

Compare position baselines, hierarchical injury-by-role effects, and treatment-era interactions using rolling origin evaluation and player-grouped uncertainty. Shrink small treatment cohorts. Evaluate Brier/log loss/calibration for outcomes and MAE for fantasy totals. Include nonreturners as zero playing production, but censor incomplete follow-up rather than calling it failure. Do not label employment exit as proven biological decline. Distinguish injury loss from aging, competition and scheme changes using matched controls and baseline trajectories.

General-population treatment trials support mechanisms and feature selection; they are not NFL point penalties. Publication year is not adoption year. Treatment selection is confounded by severity; improved modern observed outcomes alone do not establish a causal treatment effect.
