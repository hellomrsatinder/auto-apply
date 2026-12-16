-- Supports auto-filling a job seeker's profile from their uploaded CV:
-- Education/Experience/Projects had no table at all before this (Headline
-- and Skills already exist via profiles.headline / profile_skills).
-- Self-service RLS like cv_versions - this is the seeker's own non-secret
-- content, not a credential.

create table public.profile_education (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  school text not null,
  degree text,
  period text,
  created_at timestamptz not null default now()
);
alter table public.profile_education enable row level security;
create policy "profile_education_all_own" on public.profile_education for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, update, delete on public.profile_education to authenticated;

create table public.profile_experience (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  company text not null,
  title text,
  period text,
  description text,
  created_at timestamptz not null default now()
);
alter table public.profile_experience enable row level security;
create policy "profile_experience_all_own" on public.profile_experience for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, update, delete on public.profile_experience to authenticated;

create table public.profile_projects (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  period text,
  created_at timestamptz not null default now()
);
alter table public.profile_projects enable row level security;
create policy "profile_projects_all_own" on public.profile_projects for all
  using (auth.uid() = job_seeker_id) with check (auth.uid() = job_seeker_id);
grant select, insert, update, delete on public.profile_projects to authenticated;

-- The CV-extraction action gets its own small monthly cap via the same
-- cv_generations table tailorCvForJob already uses, instead of sharing
-- (and eating into) the budget for actually tailoring a CV per job.
alter table public.cv_generations drop constraint cv_generations_kind_check;
alter table public.cv_generations add constraint cv_generations_kind_check
  check (kind in ('cv', 'cover_letter', 'extract'));
