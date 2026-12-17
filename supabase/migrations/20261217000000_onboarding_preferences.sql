-- Supports the full 9-screen job-seeker onboarding flow: "Your work" /
-- "Where you can work" / "Pay and job type" / "Check your profile" /
-- "Alerts and privacy" all need preference fields that had nowhere to live
-- before this (profiles only had headline/location/resume_url). Additive
-- only - every new column is nullable or has a safe default.

alter table public.profiles
  add column bio text,
  add column recent_job_title text,
  add column desired_titles text,
  add column experience_level text,
  add column years_experience text,
  add column timezone text,
  add column overlap_hours text,
  add column work_auth_countries text[] not null default '{}',
  add column languages text[] not null default '{}',
  add column currency text not null default 'USD',
  add column min_salary_cents bigint,
  add column job_types text[] not null default '{}',
  add column company_size_pref text,
  add column require_salary_range boolean not null default false,
  add column discoverable boolean not null default false,
  add column onboarding_completed_at timestamptz;

-- Role-category preferences ("Your work" step's multiselect) - mirrors
-- profile_skills/profile_education etc: the seeker's own non-secret
-- content, self-service RLS.
create table public.profile_categories (
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.job_categories(id) on delete cascade,
  primary key (job_seeker_id, category_id)
);
alter table public.profile_categories enable row level security;
create policy "profile_categories_all_own" on public.profile_categories for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, update, delete on public.profile_categories to authenticated;

-- "Alerts and privacy" adds a twice-weekly cadence alongside the existing
-- instant/daily/weekly options.
alter type job_alert_frequency add value if not exists 'twice_weekly';

-- Top up the category catalog with names the new "Your work" step's chips
-- need that the seed data didn't already have - additive, doesn't touch
-- the categories that already exist.
insert into public.job_categories (name) values
  ('Operations'),
  ('Software engineering'),
  ('Data & AI'),
  ('Sales'),
  ('People & HR'),
  ('Finance')
on conflict (name) do nothing;
