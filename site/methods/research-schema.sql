-- ARC research warehouse. Admin ingestion only; no browser access.
create schema if not exists arc;
revoke all on schema arc from public, anon, authenticated;
create table arc.sources (
 source_key text primary key, url text not null, title text not null,
 retrieved_at timestamptz not null default now(), published_on date,
 content_sha256 text, provenance jsonb not null default '{}'::jsonb
);
create table arc.players (
 player_id text primary key, display_name text not null,
 external_ids jsonb not null default '{}'::jsonb
);
create table arc.datasets (
 dataset_key text primary key, source_key text not null references arc.sources,
 created_at timestamptz not null default now(), cutoff_note text not null,
 sha256 text not null, metadata jsonb not null default '{}'::jsonb
);
create table arc.player_snapshots (
 dataset_key text not null references arc.datasets, player_id text not null references arc.players,
 season integer not null check (season between 1900 and 2200),
 track text not null check (track in ('full','partial')), position text not null,
 features jsonb not null, primary key(dataset_key,player_id,season,track)
);
create index player_snapshots_player_season on arc.player_snapshots(player_id,season);
create index player_snapshots_cohort on arc.player_snapshots(position,season,track);
create table arc.injury_types (
 injury_key text primary key, label text not null, body_region text not null,
 distinctions text not null, model_status text not null default 'research_only'
);
create table arc.studies (
 study_key text primary key, source_key text not null references arc.sources,
 injury_key text not null references arc.injury_types, cohort_start integer, cohort_end integer,
 population text not null, design text not null, sample_size integer check(sample_size>0),
 limitations text not null, extraction_status text not null check(extraction_status in ('reviewed_abstract','reviewed_full_text','discrepancy','pending')),
 details jsonb not null default '{}'::jsonb
);
create index studies_injury on arc.studies(injury_key);
create index studies_source on arc.studies(source_key);
create table arc.study_estimates (
 estimate_key text primary key, study_key text not null references arc.studies,
 endpoint text not null, denominator_definition text not null,
 numerator integer, denominator integer, estimate numeric not null,
 unit text not null, horizon text not null, ci_low numeric, ci_high numeric,
 calculation text, eligible_for_model boolean not null default false,
 check(denominator is null or denominator>0),
 check(numerator is null or (numerator>=0 and numerator<=denominator)),
 check(ci_low is null or ci_high is null or ci_low<=ci_high),
 check(unit<>'proportion' or estimate between 0 and 1)
);
create index study_estimates_study on arc.study_estimates(study_key);
create table arc.treatment_evidence (
 treatment_key text primary key, injury_key text not null references arc.injury_types,
 source_key text not null references arc.sources, treatment text not null,
 evidence_year integer, adoption_start integer, adoption_end integer,
 evidence_summary text not null, nfl_transfer_limit text not null,
 check(adoption_start is null or adoption_end is null or adoption_end>=adoption_start)
);
create index treatment_evidence_injury on arc.treatment_evidence(injury_key);
create index treatment_evidence_source on arc.treatment_evidence(source_key);
create table arc.injury_events (
 event_key text primary key, player_id text not null references arc.players,
 injury_key text not null references arc.injury_types, event_date date,
 date_precision text not null check(date_precision in ('day','month','season','unknown')),
 season integer, laterality text check(laterality in ('left','right','bilateral','unknown')),
 severity text, recurrence_of text references arc.injury_events,
 source_key text not null references arc.sources, known_at timestamptz not null,
 recorded_at timestamptz not null default now(), details jsonb not null default '{}'::jsonb,
 review_status text not null default 'unreviewed' check(review_status in ('unreviewed','verified','disputed'))
);
create index injury_events_player on arc.injury_events(player_id,event_date);
create index injury_events_type on arc.injury_events(injury_key);
create index injury_events_source on arc.injury_events(source_key);
create index injury_events_recurrence on arc.injury_events(recurrence_of);
create table arc.treatments (
 treatment_id bigint generated always as identity primary key,
 event_key text not null references arc.injury_events, procedure_name text,
 procedure_date date, graft_or_implant text, rehabilitation_protocol text,
 source_key text not null references arc.sources, known_at timestamptz not null,
 recorded_at timestamptz not null default now(), details jsonb not null default '{}'::jsonb
);
create index treatments_event on arc.treatments(event_key);
create index treatments_source on arc.treatments(source_key);
create table arc.recovery_observations (
 observation_id bigint generated always as identity primary key,
 event_key text not null references arc.injury_events, observed_on date not null,
 known_at timestamptz not null, source_key text not null references arc.sources,
 endpoint text not null, value numeric, unit text not null,
 censored boolean not null default false, details jsonb not null default '{}'::jsonb
);
create index recovery_observations_event_date on arc.recovery_observations(event_key,observed_on);
create index recovery_observations_source on arc.recovery_observations(source_key);
create table arc.feature_versions (
 feature_version text primary key, definition jsonb not null,
 created_at timestamptz not null default now()
);
create table arc.model_runs (
 run_key text primary key, dataset_key text not null references arc.datasets,
 feature_version text not null references arc.feature_versions, code_commit text not null,
 created_at timestamptz not null default now(), training_cutoff text not null,
 validation jsonb not null, config jsonb not null,
 status text not null check(status in ('experimental','validated','retired'))
);
create index model_runs_dataset on arc.model_runs(dataset_key);
create index model_runs_features on arc.model_runs(feature_version);
create table arc.predictions (
 run_key text not null references arc.model_runs, prediction_key text not null,
 player_id text references arc.players, forecast_season integer not null,
 payload jsonb not null, primary key(run_key,prediction_key)
);
create index predictions_player_season on arc.predictions(player_id,forecast_season);
create table arc.research_releases (
 release_key text primary key, created_at timestamptz not null default now(),
 source_commit text not null, snapshot_sha256 text not null,
 manifest jsonb not null
);
do $$ declare t record; begin
 for t in select tablename from pg_tables where schemaname='arc' loop
  execute format('alter table arc.%I enable row level security',t.tablename);
 end loop;
end $$;
revoke all on all tables in schema arc from public, anon, authenticated;
revoke all on all sequences in schema arc from public, anon, authenticated;
alter default privileges in schema arc revoke all on tables from public, anon, authenticated;
alter default privileges in schema arc revoke all on sequences from public, anon, authenticated;
alter default privileges in schema arc revoke execute on functions from public;
