-- Super Admin feature set: user suspension, company/job flags, scraper
-- health tracking, cross-source duplicate detection, and a manual
-- ad-revenue ledger (no payment processor is wired up yet, so this is
-- a real table admins log entries into rather than a fabricated number).

alter table profiles
  add column is_suspended boolean not null default false,
  add column suspended_at timestamptz,
  add column suspended_reason text;

alter table companies
  add column is_flagged boolean not null default false,
  add column flag_reason text;

alter table jobs
  add column is_featured boolean not null default false,
  add column featured_until timestamptz;

alter table sources
  add column status text not null default 'healthy',
  add column last_error text,
  add column last_run_stats jsonb;

create table ad_revenue_entries (
  id uuid primary key default gen_random_uuid(),
  amount_cents integer not null,
  source text not null,
  period_start date not null,
  period_end date not null,
  note text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Cross-source duplicate detection: same company, similar title (trigram),
-- scraped from two different sources. Admin reviews candidates and marks
-- one copy as duplicate_of_job_id (column already existed on jobs).
create or replace function public.find_duplicate_candidates()
returns table (
  job_a_id uuid,
  job_a_title text,
  job_b_id uuid,
  job_b_title text,
  company_name text,
  score real
)
language sql
stable
as $$
  select a.id, a.title, b.id, b.title, a.company_name,
         similarity(a.title, b.title) as score
  from jobs a
  join jobs b
    on a.id < b.id
   and a.company_name = b.company_name
   and a.source_id is distinct from b.source_id
   and a.status = 'active' and b.status = 'active'
  where similarity(a.title, b.title) > 0.45
  order by score desc
  limit 50;
$$;

alter table ad_revenue_entries enable row level security;
alter table admin_audit_log enable row level security;

create policy "ad_revenue_select_admin" on ad_revenue_entries for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'super_admin')
);

create policy "audit_log_select_admin" on admin_audit_log for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'super_admin')
);

-- Explicit grants rather than relying on ambient default privileges
-- (a prior fresh cloud project was missing those entirely - see README).
grant select on ad_revenue_entries to service_role, authenticated;
grant insert, update, delete on ad_revenue_entries to service_role;
grant select on admin_audit_log to service_role, authenticated;
grant insert on admin_audit_log to service_role;
grant execute on function public.find_duplicate_candidates() to service_role, authenticated;
