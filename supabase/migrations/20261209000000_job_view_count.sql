alter table public.jobs
  add column if not exists view_count integer not null default 0;

-- Plain row-level update, wrapped in a function so the increment is
-- atomic (view_count = view_count + 1 in one statement) instead of a
-- read-then-write from the app that would lose counts under concurrent
-- requests for the same job.
create or replace function public.increment_job_view_count(job_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.jobs set view_count = view_count + 1 where id = job_id;
$$;

grant execute on function public.increment_job_view_count(uuid) to service_role;
