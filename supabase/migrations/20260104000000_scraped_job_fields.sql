-- Fields needed to store the full set of columns the job scraper collects
-- per listing (company LinkedIn/team size, hiring-person LinkedIn, the
-- platform's own applicant count, a distinct apply URL, and a short summary).

alter table companies
  add column team_size text,
  add column linkedin_url text;

alter table recruiter_contacts
  add column linkedin_url text;

alter table jobs
  add column apply_url text,
  add column applicant_count integer,
  add column summary text;
