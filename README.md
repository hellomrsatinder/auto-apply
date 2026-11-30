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

There's no admin UI gated on this yet - it's there so the role model is
in place when that UI gets built.

## Deploying

1. **Supabase**: this was built against a **local** Supabase instance
   tonight - creating a cloud project in the Brill Media org costs
   **$10/month recurring**, so I didn't create it without you. When
   you're ready: create a project (Supabase dashboard or ask me to do
   it via the Supabase MCP connector), run the migration in
   `supabase/migrations/` and the `supabase/seed.sql` against it
   (`supabase link` + `supabase db push`, or paste the SQL into the
   cloud project's SQL editor), then set the three `NEXT_PUBLIC_SUPABASE_*`
   / `SUPABASE_SERVICE_ROLE_KEY` env vars to the cloud project's values
   instead of the local ones.
2. **Vercel**: `vercel` CLI is installed but not logged in on this
   machine - that needs your own account. Easiest path: push this repo
   to GitHub, import it in the Vercel dashboard, and set the env vars
   from `.env.example` (cloud Supabase values, a real `CRON_SECRET`,
   `NEXT_PUBLIC_SITE_URL` = your real domain). Vercel Cron picks up
   `vercel.json` automatically.
3. **AdSense**: don't apply yet. AdSense wants an established site with
   real content and traffic; applying on a brand-new empty site is a
   common rejection reason. The ad slots and privacy/cookie-consent
   scaffolding are ready for when you do - just set
   `NEXT_PUBLIC_ADSENSE_CLIENT_ID`.

## Not built yet (next passes, in rough order)

- Hiring Person self-serve job posting + applicant tracking UI.
- Jobs Manager moderation queue UI (schema/status field exists;
  moderation today = editing rows in Supabase Studio).
- Blogger authoring UI (schema exists; posts today = inserting rows
  directly).
- Plans/Subscriptions enforcement + Stripe billing.
- Auto-apply execution engine (scoped earlier to platform-native +
  email-apply jobs only - not wired up yet).
- Apollo/Lusha recruiter-contact enrichment.
- Additional scraper sources beyond We Work Remotely, and the
  Jobs-Manager review queue for ambiguous/flagged listings.

## Known rough edges

- Privacy policy and terms are placeholders - have them reviewed before
  real users sign up.
- The scraper sets every valid listing straight to `active` (no review
  queue yet) - fine for one trusted RSS source, reconsider before adding
  less-curated sources.
- Password-reset flow isn't wired up yet (Supabase Auth supports it;
  just no page for it).
