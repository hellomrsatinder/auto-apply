-- Lets the scraper notice when a job has disappeared from its source's
-- feed (filled, pulled down, etc.) instead of leaving it marked active
-- forever. last_seen_at/missed_scrapes are updated by the scraper every
-- run; this function does the actual "didn't see it again" bookkeeping
-- in one statement so a run doesn't need to read-then-write per job.

alter table jobs
  add column last_seen_at timestamptz,
  add column missed_scrapes integer not null default 0;

create or replace function mark_missed_scrapes(p_source_id uuid, p_seen_hashes text[], p_expire_after integer)
returns void
language plpgsql
as $$
begin
  update jobs
  set missed_scrapes = missed_scrapes + 1,
      status = case when missed_scrapes + 1 >= p_expire_after then 'expired'::job_status else status end
  where source_id = p_source_id
    and status = 'active'
    and not (source_hash = any(p_seen_hashes));
end;
$$;
