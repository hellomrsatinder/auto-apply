-- Core schema for the remote job portal.
-- Roles live in public.profiles, one row per auth.users row.

create extension if not exists pg_trgm;

create type user_role as enum ('super_admin', 'jobs_manager', 'hiring_person', 'job_seeker', 'blogger');
create type job_status as enum ('pending_review', 'active', 'expired', 'flagged', 'duplicate');
create type apply_method as enum ('platform_form', 'email', 'external_link');
create type location_type as enum ('remote', 'hybrid', 'onsite');
create type application_method as enum ('auto', 'manual');
create type application_status as enum ('submitted', 'viewed', 'shortlisted', 'rejected', 'bounced', 'failed');
create type source_type as enum ('rss', 'api', 'scrape');
create type verification_status as enum ('unverified', 'pending', 'verified');
create type content_status as enum ('draft', 'review', 'published');

create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website text,
  logo_url text,
  industry text,
  verification_status verification_status not null default 'unverified',
  created_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'job_seeker',
  full_name text,
  headline text,
  location text,
  company_id uuid references companies(id) on delete set null,
  auto_apply_enabled boolean not null default false,
  resume_url text,
  created_at timestamptz not null default now()
);

create table job_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  parent_id uuid references job_categories(id) on delete set null
);

create table skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category_id uuid references job_categories(id) on delete set null
);

create table sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type source_type not null default 'rss',
  base_url text not null unique,
  is_active boolean not null default true,
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);

create table jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  company_name text not null,
  company_id uuid references companies(id) on delete set null,
  source_id uuid references sources(id) on delete set null,
  external_url text not null,
  apply_method apply_method not null default 'external_link',
  location_type location_type not null default 'remote',
  region_restriction text,
  salary_range text,
  category_id uuid references job_categories(id) on delete set null,
  status job_status not null default 'pending_review',
  duplicate_of_job_id uuid references jobs(id) on delete set null,
  source_hash text,
  created_by uuid references profiles(id) on delete set null,
  posted_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- Plain unique constraint (not a partial index): Postgres allows multiple
-- NULLs here, so manually-created jobs (source_hash null) are unaffected,
-- while this is still usable as a Supabase upsert onConflict target - a
-- partial index would need its WHERE clause repeated in the ON CONFLICT
-- clause, which Supabase's upsert doesn't do.
alter table jobs add constraint jobs_source_hash_key unique (source_hash);
create index jobs_status_idx on jobs(status);
create index jobs_category_idx on jobs(category_id);
create index jobs_company_trgm_idx on jobs using gin (company_name gin_trgm_ops);

create table job_skills (
  job_id uuid references jobs(id) on delete cascade,
  skill_id uuid references skills(id) on delete cascade,
  is_required boolean not null default true,
  primary key (job_id, skill_id)
);

create table profile_skills (
  profile_id uuid references profiles(id) on delete cascade,
  skill_id uuid references skills(id) on delete cascade,
  primary key (profile_id, skill_id)
);

create table applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  job_seeker_id uuid not null references profiles(id) on delete cascade,
  method application_method not null default 'manual',
  status application_status not null default 'submitted',
  cover_letter text,
  submitted_at timestamptz not null default now(),
  unique (job_id, job_seeker_id)
);

create table resumes (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references profiles(id) on delete cascade,
  file_url text not null,
  is_primary boolean not null default true,
  created_at timestamptz not null default now()
);

create table plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_cents integer not null default 0,
  billing_cycle text not null default 'monthly',
  auto_apply_limit integer not null default 0,
  features jsonb not null default '{}'::jsonb
);

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references profiles(id) on delete cascade,
  plan_id uuid not null references plans(id),
  status text not null default 'active',
  start_date timestamptz not null default now(),
  end_date timestamptz
);

create table recruiter_contacts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  job_id uuid references jobs(id) on delete set null,
  name text,
  title text,
  email text,
  phone text,
  source text,
  fetched_at timestamptz not null default now()
);

create table blog_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references profiles(id) on delete set null,
  title text not null,
  slug text not null unique,
  content text not null default '',
  category text,
  tags text[] not null default '{}',
  status content_status not null default 'draft',
  seo_title text,
  seo_description text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references profiles(id) on delete set null,
  entity_type text not null,
  entity_id uuid not null,
  reason text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up.
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data ->> 'full_name', 'job_seeker');
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Row Level Security
alter table profiles enable row level security;
alter table companies enable row level security;
alter table job_categories enable row level security;
alter table skills enable row level security;
alter table sources enable row level security;
alter table jobs enable row level security;
alter table job_skills enable row level security;
alter table profile_skills enable row level security;
alter table applications enable row level security;
alter table resumes enable row level security;
alter table plans enable row level security;
alter table subscriptions enable row level security;
alter table recruiter_contacts enable row level security;
alter table blog_posts enable row level security;
alter table reports enable row level security;

-- Public read of anything a job seeker / visitor should see.
-- Admin-side writes (sources, jobs moderation, companies, plans) go through
-- the service role key in server-side code, which bypasses RLS entirely.
create policy "profiles_select_own" on profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on profiles for insert with check (auth.uid() = id);

create policy "companies_public_read" on companies for select using (true);
create policy "categories_public_read" on job_categories for select using (true);
create policy "skills_public_read" on skills for select using (true);

create policy "jobs_public_read_active" on jobs for select using (status = 'active');

create policy "job_skills_public_read" on job_skills for select using (true);

create policy "profile_skills_select_own" on profile_skills for select using (auth.uid() = profile_id);
create policy "profile_skills_modify_own" on profile_skills for all using (auth.uid() = profile_id);

create policy "applications_select_own" on applications for select using (auth.uid() = job_seeker_id);
create policy "applications_insert_own" on applications for insert with check (auth.uid() = job_seeker_id);

create policy "resumes_select_own" on resumes for select using (auth.uid() = job_seeker_id);
create policy "resumes_modify_own" on resumes for all using (auth.uid() = job_seeker_id);

create policy "plans_public_read" on plans for select using (true);

create policy "subscriptions_select_own" on subscriptions for select using (auth.uid() = job_seeker_id);

create policy "blog_posts_public_read_published" on blog_posts for select using (status = 'published');

create policy "reports_insert_own" on reports for insert with check (auth.uid() = reporter_id);
