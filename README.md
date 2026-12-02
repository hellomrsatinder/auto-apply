# Remotely Jobs - remote-only job board

Next.js (App Router, TypeScript, Tailwind) + Supabase (Postgres, Auth) +
Vercel. Scope for this first pass, deliberately cut down to a working
core loop rather than all five roles at once:

- Public job listing with keyword/category/skill filters, SEO metadata,
  and `JobPosting` JSON-LD on each job page (Google for Jobs eligible).
- Email/password signup & login (Supabase Auth). Every new account is a
  `job_seeker` by default.
- Single-click apply: tracked in the `applications` table, visible on
  `/dashboard`.
- A real scraper (`/api/cron/scrape`, meant to be hit by Vercel Cron)
  that pulls the We Work Remotely programming RSS feed, dedupes by a
  hash of the listing URL (`jobs.source_hash` has a unique index, so the
  upsert *is* the dedup step), light keyword-based skill tagging, and
  publishes straight to `active`.
- Privacy policy, terms, cookie-consent banner, and an `AdSlot` component
  that renders nothing until `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is set -
  so the site never ships broken/empty ad units.
- A real Super Admin dashboard at `/admin` (gated on `profiles.role =
  'super_admin'`): stats overview, user management (role changes,
  suspend/unsuspend enforced via Supabase Auth bans, one-time
  impersonation links for support), moderation (reports queue, flag/
  unflag jobs and companies, feature a listing), scraper source health
  (status/last error per source, run-now, add source), cross-source
  duplicate detection (trigram similarity on title+company), and a
  revenue page (real MRR from `subscriptions`, a manual ad-revenue
  ledger, featured-listing count).
- A Jobs Manager workspace at `/manage` (gated on `profiles.role =
  'jobs_manager'` or `'super_admin'`): a list of every job regardless of
  status with a quick status select and search/missing-description
  filter, plus edit and manually-add-job forms for the day-to-day
  cleanup the original spec asked for (missing descriptions, manual
  entries).
- Full schema for the rest of the product (companies, sources, plans,
  subscriptions, recruiter contacts, blog posts, reports) already exists
  as tables with RLS, ready for the next pass - see "Not built yet".

## Stack decisions, and why

- **Supabase Postgres + Auth**, not a hand-rolled auth system - Vercel
  deploys plain Next.js, and Supabase is the natural pairing for it.
- **RLS policy is intentionally thin**: public read of `active` jobs,
  users can only read/write their own `profiles`/`applications`/
  `resumes`/`subscriptions`. Everything an admin/jobs-manager/hiring
  person would need to write goes through server-side code using the
  **service role key** (bypasses RLS) - there's no custom admin UI yet,
  so Supabase Studio is the admin panel for now.
- **No Celery/queue** - the scraper is a single HTTP route triggered by
  Vercel Cron (see `vercel.json`, daily at 06:00 UTC). Fine for RSS-based
  sources; revisit if a source needs heavier scraping.

## Local development

```bash
npm install
npx supabase start   # local Postgres + Auth + Studio in Docker
npm run dev
```

`supabase start` prints an anon key, service role key, and API URL the
first time - copy `.env.example` to `.env.local` and fill those in (this
repo's `.env.local` is already set up for the local stack, gitignored).
Studio (the local Supabase dashboard) runs at the port printed by
`npx supabase status`.

To re-apply the schema/seed from scratch: `npx supabase db reset`.

To run the scraper locally: `curl -H "Authorization: Bearer local-dev-secret" http://localhost:3000/api/cron/scrape`
(matches `CRON_SECRET` in `.env.local`) once `npm run dev` is running.

### Making yourself a super admin

Sign up through the site normally, then in Supabase Studio's SQL editor
(or `psql`) run:

```sql
update profiles set role = 'super_admin' where id = '<your auth.users id>';
```

A "Admin" link then appears in the navbar, and `/admin` is reachable.

**Caveat on impersonation**: "Generate impersonation link" produces a
real Supabase magic-link sign-in URL for that user. Opening it signs
*that browser* in as the target user - open it in a private window so
it doesn't replace your own admin session.

## Deploying

This is live:

- **Supabase (cloud)**: project "Auto Jobs" (`ijplzfhljorklqbyccqf`),
  Seoul region. Schema + seed are applied via the SQL editor (no CLI
  link to this project from this machine - it's under a different
  Supabase account than the one the CLI/MCP connector here is logged
  into). To apply a new migration here, paste its SQL into that
  project's SQL editor and run it, then mirror it into
  `supabase/migrations/` for local dev / `supabase db reset`.
- **Vercel**: [auto-apply-sooty.vercel.app](https://auto-apply-sooty.vercel.app),
  project `auto-apply` under the `sattinder-singhs-projects` team,
  connected to [github.com/hellomrsatinder/auto-apply](https://github.com/hellomrsatinder/auto-apply) -
  every push to `main` auto-deploys. Framework Preset must stay set to
  **Next.js** (it silently defaulted to "Other" once and broke every
  route with a 404 - check Project Settings → Build and Deployment if
  that ever happens again). Env vars live in the Vercel dashboard
  (Environment Variables), not just `.env.local`.
- **AdSense**: don't apply yet. AdSense wants an established site with
  real content and traffic; applying on a brand-new empty site is a
  common rejection reason. The ad slots and privacy/cookie-consent
  scaffolding are ready for when you do - just set
  `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (locally and in Vercel).

## Not built yet (next passes, in rough order)

- Hiring Person self-serve job posting + applicant tracking UI.
- Blogger authoring UI (schema exists; posts today = inserting rows
  directly).
- Plans/Subscriptions enforcement + Stripe billing (the Revenue page
  reads real `subscriptions` rows, but nothing creates them yet).
- Auto-apply execution engine (scoped earlier to platform-native +
  email-apply jobs only - not wired up yet).
- Apollo/Lusha recruiter-contact enrichment.
- Additional scraper sources beyond We Work Remotely. Job skills
  tagging on `/manage` (the scraper still does light keyword tagging on
  ingest; there's no UI yet to add/remove skills on a job by hand).

## Known rough edges

- Privacy policy and terms are placeholders - have them reviewed before
  real users sign up.
- The scraper sets every valid listing straight to `active` (no review
  queue yet) - fine for one trusted RSS source, reconsider before adding
  less-curated sources.
- Password-reset flow isn't wired up yet (Supabase Auth supports it;
  just no page for it).
