-- Email auto-apply, SMTP/Drive account connections, BYOK AI keys, and plan
-- gating. See the plan file for the full design; this migration covers
-- stage 1 (schema only) of a multi-stage build.

-- ---------------------------------------------------------------------
-- Per-user secrets: service-role-only RLS, same convention already used
-- for ai_provider_credentials/provider_credentials (plaintext column, no
-- policy at all for authenticated/anon - only the admin client, which
-- uses the service-role key and bypasses RLS, can touch these rows).
-- All reads/writes go through server actions that check auth.uid() first.
-- ---------------------------------------------------------------------

create table public.user_email_connections (
  job_seeker_id uuid primary key references public.profiles(id) on delete cascade,
  smtp_host text not null,
  smtp_port integer not null default 587,
  smtp_username text not null,
  smtp_password text not null,
  from_name text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.user_email_connections enable row level security;

create table public.user_ai_keys (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  provider public.ai_provider not null,
  api_key text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index user_ai_keys_seeker_idx on public.user_ai_keys(job_seeker_id, provider) where is_active;
alter table public.user_ai_keys enable row level security;

create table public.user_drive_connections (
  job_seeker_id uuid primary key references public.profiles(id) on delete cascade,
  refresh_token text not null,
  drive_root_folder_id text,
  connected_at timestamptz not null default now()
);
alter table public.user_drive_connections enable row level security;

-- Caches each company's Drive folder id so every generated CV doesn't need
-- its own "find or create folder" round trip to the Drive API.
create table public.company_drive_folders (
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null,
  drive_folder_id text not null,
  created_at timestamptz not null default now(),
  primary key (job_seeker_id, company_name)
);
alter table public.company_drive_folders enable row level security;

-- ---------------------------------------------------------------------
-- Self-service tables: no secrets, so these follow the existing
-- auth.uid() = owner RLS convention used for saved_jobs/job_alerts.
-- ---------------------------------------------------------------------

create table public.generated_cv_files (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete set null,
  company_name text not null,
  drive_file_id text not null,
  filename text not null,
  keep boolean not null default false,
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now()
);
create index generated_cv_files_cleanup_idx on public.generated_cv_files(expires_at) where not keep;
alter table public.generated_cv_files enable row level security;
create policy "generated_cv_files_all_own" on public.generated_cv_files for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, update, delete on public.generated_cv_files to authenticated;

create type public.auto_apply_status as enum ('pending', 'approved', 'sent', 'rejected', 'failed');

create table public.auto_apply_queue (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  recruiter_email text not null,
  draft_subject text not null,
  draft_body text not null,
  status public.auto_apply_status not null default 'pending',
  failure_reason text,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  unique (job_seeker_id, job_id)
);
create index auto_apply_queue_pending_idx on public.auto_apply_queue(job_seeker_id) where status = 'pending';
alter table public.auto_apply_queue enable row level security;
create policy "auto_apply_queue_all_own" on public.auto_apply_queue for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, update, delete on public.auto_apply_queue to authenticated;

create type public.follow_up_status as enum ('pending', 'sent', 'cancelled');

create table public.follow_up_emails (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  scheduled_for timestamptz not null,
  status public.follow_up_status not null default 'pending',
  body text not null,
  created_at timestamptz not null default now()
);
create index follow_up_emails_due_idx on public.follow_up_emails(scheduled_for) where status = 'pending';
alter table public.follow_up_emails enable row level security;
create policy "follow_up_emails_select_own" on public.follow_up_emails for select using (auth.uid() = job_seeker_id);
grant select on public.follow_up_emails to authenticated;

-- ---------------------------------------------------------------------
-- Plan gating: auto_apply_limit already existed but was unused; adding
-- the BYOK flag super admin will set per plan once plans are created.
-- ---------------------------------------------------------------------

alter table public.plans add column requires_own_ai_key boolean not null default true;
