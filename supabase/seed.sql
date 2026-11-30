-- Seed data applied automatically by `supabase start` / `supabase db reset`.

insert into job_categories (name) values
  ('Engineering'),
  ('Design'),
  ('Marketing'),
  ('Customer support'),
  ('Writing')
on conflict (name) do nothing;

insert into skills (name) values
  ('JavaScript'), ('TypeScript'), ('React'), ('Node.js'), ('Python'),
  ('Django'), ('Ruby on Rails'), ('SQL'), ('DevOps'), ('Figma'),
  ('SEO'), ('Copywriting'), ('Customer support'), ('Sales')
on conflict (name) do nothing;

-- A single real, legitimately-public RSS source to prove the
-- ingest -> dedup -> publish pipeline end to end.
insert into sources (name, type, base_url, is_active) values
  ('We Work Remotely - Programming', 'rss',
   'https://weworkremotely.com/categories/remote-programming-jobs.rss', true)
on conflict (base_url) do nothing;
