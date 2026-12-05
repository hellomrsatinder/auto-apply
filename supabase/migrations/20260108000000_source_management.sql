-- Richer per-source configuration: an optional keyword allow-list
-- (empty/null means "ingest everything", matching current behaviour),
-- a per-source sync interval the scraper can use to decide whether a
-- source is due for another run, additional feed URLs beyond the
-- primary base_url, and API keys for sources that need one to fetch -
-- multiple per source, with rotation/exhaustion tracking.

alter table sources
  add column keywords text[],
  add column sync_interval_minutes integer;

create table source_urls (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references sources(id) on delete cascade,
  url text not null,
  created_at timestamptz not null default now(),
  unique (source_id, url)
);

create type source_api_key_status as enum ('active', 'exhausted');

create table source_api_keys (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references sources(id) on delete cascade,
  api_key text not null,
  email text,
  expires_at date,
  status source_api_key_status not null default 'active',
  last_checked_at timestamptz,
  last_check_ok boolean,
  created_at timestamptz not null default now()
);

create index source_urls_source_idx on source_urls(source_id);
create index source_api_keys_source_idx on source_api_keys(source_id);

alter table source_urls enable row level security;
alter table source_api_keys enable row level security;
-- Service-role only, same as provider_credentials - these are secrets.
