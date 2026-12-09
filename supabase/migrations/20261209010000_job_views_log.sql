-- Raw per-view log (IP + country), separate from jobs.view_count which
-- stays the fast running total - summing this table for every page load
-- would get slower as it grows, the counter won't.
create table if not exists public.job_views (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  ip text,
  country text,
  viewed_at timestamptz not null default now()
);

create index if not exists job_views_job_id_idx on public.job_views(job_id);
create index if not exists job_views_viewed_at_idx on public.job_views(viewed_at);

alter table public.job_views enable row level security;

create policy "job_views_select_admin" on public.job_views for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'super_admin')
);

grant select on public.job_views to service_role, authenticated;
grant insert on public.job_views to service_role;

create or replace function public.total_job_views()
returns bigint
language sql
stable
as $$
  select coalesce(sum(view_count), 0) from public.jobs;
$$;

grant execute on function public.total_job_views() to service_role;
