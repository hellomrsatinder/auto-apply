-- Plans: admin-editable marketing content + a separate email-apply cap +
-- the Stripe price this plan bills against.
alter table public.plans add column tagline text;
alter table public.plans add column feature_points jsonb not null default '[]'::jsonb;
alter table public.plans add column email_apply_limit integer not null default 0;
alter table public.plans add column stripe_price_id text;

-- Existing plans predate this cap - default every plan's email-apply limit
-- to match its already-configured auto-apply limit, so turning this
-- enforcement on doesn't silently block sends nobody expected to be capped.
update public.plans set email_apply_limit = auto_apply_limit;

-- One Stripe customer per seeker, created the first time they start
-- Checkout (reused on every later subscribe/upgrade, even across plans).
alter table public.profiles add column stripe_customer_id text unique;

-- Stripe identifiers for a seeker's subscription, set once they complete
-- Checkout and kept in sync by the webhook.
alter table public.subscriptions add column stripe_subscription_id text unique;

-- Generic admin-editable settings, read by regular (non-admin) server code
-- through the normal RLS-bound client - e.g. the "Jobs & remote policy" and
-- "Quick apply & CV builder" panels. One row per setting key; writes only
-- ever go through the admin (service-role) client from admin actions.
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
create policy "app_settings_public_read" on public.app_settings for select using (true);
grant select on public.app_settings to anon, authenticated;

insert into public.app_settings (key, value) values
  ('jobs_remote_policy', jsonb_build_object(
    'minMatchPctForAutoApply', 50,
    'allowHybridListings', false
  )),
  ('quick_apply_cv_builder', jsonb_build_object(
    'cvTailorMonthlyLimit', 3,
    'cvAutoFillMonthlyLimit', 5
  ));
