-- Per-run history for scraper sources, so the admin "Job sources" page
-- can show real recent-run history instead of only the latest snapshot
-- already stored on sources.last_run_stats.

create table source_runs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references sources(id) on delete cascade,
  fetched integer not null default 0,
  inserted integer not null default 0,
  updated integer not null default 0,
  skipped integer not null default 0,
  error text,
  duration_ms integer not null default 0,
  created_at timestamptz not null default now()
);

create index source_runs_source_idx on source_runs(source_id, created_at desc);

alter table source_runs enable row level security;

create policy "source_runs_select_admin" on source_runs for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'super_admin')
);

grant select on source_runs to service_role, authenticated;
grant insert on source_runs to service_role;
