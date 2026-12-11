-- Job seeker dashboard build-out: saved jobs, alerts, notifications,
-- messaging (both seeker and hiring_person side), structured salary data,
-- AI provider credentials (separate from the enrichment providers - a
-- different concern, see src/lib/enrichment/providers.ts), CV versions and
-- learning progress.

create table public.saved_jobs (
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (job_seeker_id, job_id)
);
alter table public.saved_jobs enable row level security;
create policy "saved_jobs_all_own" on public.saved_jobs for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, delete on public.saved_jobs to authenticated;

create type job_alert_frequency as enum ('instant', 'daily', 'weekly');

create table public.job_alerts (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  keywords text,
  category_id uuid references public.job_categories(id) on delete set null,
  min_match_pct integer,
  min_salary_cents bigint,
  frequency job_alert_frequency not null default 'daily',
  is_active boolean not null default true,
  -- lets the matching step (appended to the scrape cron) only notify about
  -- jobs posted since the last time this alert fired, instead of re-matching
  -- the whole active catalogue every run.
  last_notified_at timestamptz,
  created_at timestamptz not null default now()
);
create index job_alerts_active_idx on public.job_alerts(is_active) where is_active;
alter table public.job_alerts enable row level security;
create policy "job_alerts_all_own" on public.job_alerts for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, update, delete on public.job_alerts to authenticated;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_profile_idx on public.notifications(profile_id, created_at desc);
alter table public.notifications enable row level security;
create policy "notifications_select_own" on public.notifications for select using (auth.uid() = profile_id);
create policy "notifications_update_own" on public.notifications for update using (auth.uid() = profile_id);
grant select, update on public.notifications to authenticated;
-- Inserts come from server-side logic (alert matching) or the security
-- definer trigger below, which (as the table owner) bypasses this anyway -
-- no insert policy for authenticated, so a user can't write a notification
-- for anyone, including themselves.
grant insert on public.notifications to service_role;

create table public.notification_preferences (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null,
  in_app boolean not null default true,
  email boolean not null default false,
  -- No push infrastructure exists yet - this column is modeled for when it
  -- does, nothing writes to it as true today.
  push boolean not null default false,
  primary key (profile_id, event_type)
);
alter table public.notification_preferences enable row level security;
create policy "notification_prefs_all_own" on public.notification_preferences for all
  using (auth.uid() = profile_id) with check (auth.uid() = profile_id);
grant select, insert, update, delete on public.notification_preferences to authenticated;

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete set null,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  unique (job_seeker_id, company_id, job_id)
);
create index conversations_seeker_idx on public.conversations(job_seeker_id, last_message_at desc);
create index conversations_company_idx on public.conversations(company_id, last_message_at desc);
alter table public.conversations enable row level security;
create policy "conversations_select_participant" on public.conversations for select using (
  auth.uid() = job_seeker_id
  or exists (select 1 from public.profiles where id = auth.uid() and company_id = conversations.company_id)
);
create policy "conversations_insert_participant" on public.conversations for insert with check (
  auth.uid() = job_seeker_id
  or exists (select 1 from public.profiles where id = auth.uid() and company_id = conversations.company_id)
);
grant select, insert on public.conversations to authenticated;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_profile_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages(conversation_id, created_at);
alter table public.messages enable row level security;
create policy "messages_select_participant" on public.messages for select using (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (auth.uid() = c.job_seeker_id
        or exists (select 1 from public.profiles where id = auth.uid() and company_id = c.company_id))
  )
);
create policy "messages_insert_participant" on public.messages for insert with check (
  sender_profile_id = auth.uid()
  and exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (auth.uid() = c.job_seeker_id
        or exists (select 1 from public.profiles where id = auth.uid() and company_id = c.company_id))
  )
);
grant select, insert on public.messages to authenticated;

-- Keeps conversations.last_message_at current for sorting the inbox, and
-- writes a notification for whichever side didn't send the message - a
-- plain RLS insert by the sender can't write a notifications row for the
-- *other* party (their own insert policy only allows profile_id = auth.uid()),
-- so this has to happen server-side. security definer + owned by the
-- migration role bypasses RLS the same way handle_new_user does for profiles.
create or replace function public.on_message_inserted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  conv public.conversations%rowtype;
begin
  select * into conv from public.conversations where id = new.conversation_id;
  update public.conversations set last_message_at = new.created_at where id = conv.id;

  if new.sender_profile_id = conv.job_seeker_id then
    insert into public.notifications (profile_id, type, title, body, link)
    select id, 'message', 'New message', left(new.body, 140), '/dashboard/messages/' || conv.id
    from public.profiles
    where company_id = conv.company_id and role = 'hiring_person';
  else
    insert into public.notifications (profile_id, type, title, body, link)
    values (conv.job_seeker_id, 'message', 'New message', left(new.body, 140), '/dashboard/messages/' || conv.id);
  end if;

  return new;
end;
$$;

create trigger messages_after_insert
  after insert on public.messages
  for each row execute procedure public.on_message_inserted();

-- Structured salary, alongside the existing free-text salary_range (kept as
-- the display fallback for jobs this hasn't been parsed for yet).
alter table public.jobs
  add column if not exists salary_min_cents bigint,
  add column if not exists salary_max_cents bigint,
  add column if not exists salary_currency text not null default 'USD';

create or replace function public.salary_percentiles(p_category_id uuid default null)
returns table(p10 bigint, p25 bigint, p50 bigint, p75 bigint, p90 bigint, sample_size bigint)
language sql
stable
as $$
  select
    percentile_cont(0.10) within group (order by mid)::bigint,
    percentile_cont(0.25) within group (order by mid)::bigint,
    percentile_cont(0.50) within group (order by mid)::bigint,
    percentile_cont(0.75) within group (order by mid)::bigint,
    percentile_cont(0.90) within group (order by mid)::bigint,
    count(*)
  from (
    select (salary_min_cents + salary_max_cents) / 2.0 as mid
    from public.jobs
    where status = 'active'
      and salary_min_cents is not null and salary_max_cents is not null
      and (p_category_id is null or category_id = p_category_id)
  ) s;
$$;
grant execute on function public.salary_percentiles(uuid) to authenticated;

-- Per-seeker job-view tracking, extending the aggregate view logging added
-- earlier this session (src/app/jobs/[id]/page.tsx) - nullable since most
-- views are anonymous/signed-out.
alter table public.job_views
  add column if not exists job_seeker_id uuid references public.profiles(id) on delete set null;
create index if not exists job_views_seeker_idx on public.job_views(job_seeker_id) where job_seeker_id is not null;

-- Real Kanban-tracker statuses - Applications currently only has
-- submitted/viewed/shortlisted/rejected/bounced/failed, with nothing
-- between "shortlisted" and the application being closed out.
alter type application_status add value if not exists 'interview';
alter type application_status add value if not exists 'offer';

create table public.cv_versions (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  filename text not null,
  storage_path text not null,
  reply_rate numeric,
  created_at timestamptz not null default now()
);
alter table public.cv_versions enable row level security;
create policy "cv_versions_all_own" on public.cv_versions for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, update, delete on public.cv_versions to authenticated;

create table public.learning_progress (
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  path_key text not null,
  step_key text not null,
  done_at timestamptz not null default now(),
  primary key (job_seeker_id, path_key, step_key)
);
alter table public.learning_progress enable row level security;
create policy "learning_progress_all_own" on public.learning_progress for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, delete on public.learning_progress to authenticated;

-- AI providers (Anthropic/OpenAI) for CV tailoring + Interview Coach -
-- deliberately a separate table/enum from provider_credentials
-- (enrichment_provider): those gate company-enrichment lookups via
-- hasAnyActiveProviderKey(), and mixing in unrelated AI-text-generation
-- keys would silently change what that check means.
create type ai_provider as enum ('anthropic', 'openai');

create table public.ai_provider_credentials (
  id uuid primary key default gen_random_uuid(),
  provider ai_provider not null,
  label text,
  api_key text not null,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index ai_provider_credentials_provider_idx on public.ai_provider_credentials(provider);
-- Service-role only, same as provider_credentials - a real secret, no
-- policy for authenticated/anon.
alter table public.ai_provider_credentials enable row level security;
