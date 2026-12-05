-- Admin-managed API keys for the company/contact enrichment providers
-- (Clearbit, Apollo, Hunter), plus the plumbing needed to actually run
-- enrichment once per company: a real companies row per scraped job
-- (jobs.company_id is set by the scraper from here on) and a timestamp
-- marking that a company has already been looked up, so we never pay
-- for the same lookup twice.

create type enrichment_provider as enum ('clearbit', 'apollo', 'hunter');

create table provider_credentials (
  id uuid primary key default gen_random_uuid(),
  provider enrichment_provider not null,
  label text,
  api_key text not null,
  is_active boolean not null default true,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index provider_credentials_provider_idx on provider_credentials(provider);

-- Service-role only: no policy is added for `authenticated`/`anon`, so
-- RLS blocks every client-side read/write and only the server-side
-- admin client (which uses the service-role key and bypasses RLS) can
-- touch this table. The same protection the rest of this app's real
-- secrets get from living in Vercel env vars, applied to DB-stored ones.
alter table provider_credentials enable row level security;

alter table companies
  add column domain text,
  add column enriched_at timestamptz;
