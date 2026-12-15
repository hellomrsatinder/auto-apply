alter table jobs
  add column employment_type text,
  add column seniority_level text;

comment on column jobs.employment_type is
  'Detected from the real source feed field or description text (full_time/part_time/contract/internship). Null when no signal was found - never guessed.';
comment on column jobs.seniority_level is
  'Detected from the real job title text (junior/mid/senior/lead/staff/principal). Null when no signal was found - never guessed.';
