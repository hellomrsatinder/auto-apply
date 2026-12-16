create table cv_generations (
  id uuid primary key default gen_random_uuid(),
  job_seeker_id uuid not null references profiles(id) on delete cascade,
  job_id uuid references jobs(id) on delete set null,
  kind text not null check (kind in ('cv', 'cover_letter')),
  created_at timestamptz not null default now()
);

alter table cv_generations enable row level security;

create policy "cv_generations_select_own" on cv_generations for select using (auth.uid() = job_seeker_id);
create policy "cv_generations_insert_own" on cv_generations for insert with check (auth.uid() = job_seeker_id);

create index cv_generations_job_seeker_id_created_at_idx on cv_generations (job_seeker_id, created_at);
grant select, insert on cv_generations to authenticated;
