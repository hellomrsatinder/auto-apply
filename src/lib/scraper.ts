import { createHash } from "crypto";
import Parser from "rss-parser";
import { createAdminClient } from "@/lib/supabase/admin";
import { enrichCompany, exaFindCareerPage, hasAnyActiveProviderKey } from "@/lib/enrichment/providers";
import { guessCareerPageUrl } from "@/lib/enrichment/careerPage";
import { detectEmploymentType, detectSeniorityLevel, type EmploymentType } from "@/lib/jobFacts";

type SourceStats = {
  fetched: number;
  inserted: number;
  updated: number;
  skipped: number;
  enriched: number;
  careerPagesGuessed: number;
};

// Enrichment providers are paid/metered - cap how many *new* companies
// get looked up per scraper run, even if a feed brings in far more.
const ENRICHMENT_MAX_PER_RUN = 25;

// Career-page guessing is free but still a handful of outbound requests
// per company - cap it the same way so one scrape run can't fan out
// unbounded HTTP calls against other people's sites.
const CAREER_PAGE_GUESS_MAX_PER_RUN = 25;

// The cron route this runs under has a hard maxDuration (a platform-level
// kill no try/catch can intercept) - enrichment/career-page lookups are
// real outbound network calls per company, and with 5 sources each
// allowed up to 25+25 of them, a full run can easily blow past that
// budget before even the first source's status gets written, which is
// exactly why every source's last_run_at sat stale for days despite jobs
// still coming in. Once this much wall-clock time has passed since the
// run started, skip starting any further enrichment/career-page lookup -
// the fast job upsert/skill-tagging work still runs to completion for
// every remaining item and source, so every source reaches its own
// status update. Skipped companies simply stay un-enriched and get
// picked up on a later run.
const RUN_DEADLINE_MS = 35_000;

// Enrichment isn't actually the only way a run can blow the 60s budget -
// a busy feed (RemoteOK alone has run 100+ items/day) costs several
// sequential DB round-trips per item (duplicate check, company
// find/create, job upsert, skill tagging) even with zero enrichment
// calls, and that alone has been measured to take 100s+. Once this much
// time has passed, stop processing further items/sources entirely this
// run rather than let the platform kill the whole invocation mid-item -
// whatever's left over just gets picked up on the next run (or sooner,
// via the per-run source ordering below, which processes the stalest
// source first).
// Raised from 45s to 52s alongside LinkedIn's own fetch timeout below -
// real source_runs history showed LinkedIn's Apify call legitimately
// taking 30-44s on its own even when it succeeds, which left almost no
// slack between a successful-but-slow fetch and this deadline.
const HARD_DEADLINE_MS = 52_000;

function sourceHash(externalUrl: string) {
  return createHash("sha256").update(externalUrl.trim().toLowerCase()).digest("hex");
}

// WeWorkRemotely (and several other boards) title their RSS items
// "Company Name: Job Title". Fall back to the whole string as the
// title with an "Unknown" company when that pattern isn't present.
// Some upstream sources serve UTF-8 text that's been mis-decoded as
// Latin-1 somewhere in their own pipeline before it reaches us - e.g. a
// real em dash arrives as three separate codepoints instead of one. The
// giveaway is raw C1 control characters (codepoints 128-159) in the
// text, which real prose never contains. Round-tripping through Latin-1
// then UTF-8 losslessly recovers the original text; bail out if that
// round-trip isn't valid UTF-8 (the replacement character, codepoint
// 65533, shows up), so already-correct text is never touched.
// A corrupted run looks like a valid UTF-8 lead byte (codepoints 194-244,
// decoded as Latin-1) immediately followed by 1-3 bytes in the UTF-8
// continuation range (codepoints 128-191). Only that localized run gets
// round-tripped through Latin-1 then UTF-8 - never the whole string - so
// a genuine, correctly-encoded character elsewhere in the same text (say
// an actual accented letter) is never touched, even if some other part of
// the same description really is corrupted.
function isUtf8LeadByteCode(code: number): boolean {
  return code >= 194 && code <= 244;
}

function isUtf8ContinuationByteCode(code: number): boolean {
  return code >= 128 && code <= 191;
}

function repairMojibake(text: string): string {
  let result = "";
  let i = 0;
  while (i < text.length) {
    const code = text.charCodeAt(i);
    if (isUtf8LeadByteCode(code)) {
      let j = i + 1;
      while (j < text.length && j < i + 4 && isUtf8ContinuationByteCode(text.charCodeAt(j))) j++;
      if (j > i + 1) {
        const run = text.slice(i, j);
        const repairedRun = Buffer.from(run, "latin1").toString("utf8");
        let invalid = false;
        for (let k = 0; k < repairedRun.length; k++) {
          if (repairedRun.charCodeAt(k) === 65533) {
            invalid = true;
            break;
          }
        }
        result += invalid ? run : repairedRun;
        i = j;
        continue;
      }
    }
    result += text[i];
    i++;
  }
  return result;
}


function splitTitle(raw: string) {
  const idx = raw.indexOf(": ");
  if (idx === -1) return { company: "Unknown", title: raw.trim() };
  return {
    company: raw.slice(0, idx).trim(),
    title: raw.slice(idx + 2).trim(),
  };
}

// Collapsing every tag (including <p>/<br>/<li>) straight to a single
// space used to flatten every description into one unbroken paragraph,
// even though the source almost always has real structure. Converting
// block-level boundaries to newlines (and list items to "- " lines)
// first preserves that structure as plain text, which the frontend
// then renders as actual paragraphs/headings/lists.
function stripHtml(html: string) {
  return html
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<\/(p|div|h[1-6]|ul|ol|tr)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Extra keywords per seeded category name, since a job title rarely
// contains the category name itself (e.g. "Senior Backend Engineer"
// never says "Engineering"). A category name not in this map still
// matches if it literally appears in the title/description.
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  engineering: ["engineer", "developer", "programmer", "software", "backend", "frontend", "full stack", "devops", "sre", "qa"],
  design: ["designer", "ux", "ui/ux", "product design"],
  marketing: ["marketing", "growth", "seo", "social media", "content marketing"],
  "customer support": ["support", "customer success", "customer service", "help desk"],
  writing: ["writer", "copywriter", "content writer", "technical writer"],
};

function pickCategory(categories: { id: string; name: string }[], text: string) {
  const lower = text.toLowerCase();
  for (const category of categories) {
    const nameLower = category.name.toLowerCase();
    const keywords = CATEGORY_KEYWORDS[nameLower] ?? [];
    if (lower.includes(nameLower) || keywords.some((k) => lower.includes(k))) return category.id;
  }
  return null;
}

// Matches an actual salary figure mentioned in the posting (e.g.
// "$80,000 - $120,000", "$70k/year") - never a guessed/estimated range.
const SALARY_REGEX =
  /[$€£]\s?\d{1,3}(?:[,.]\d{3})*(?:\.\d+)?\s?[kK]?(?:\s?[-–—]\s?[$€£]?\s?\d{1,3}(?:[,.]\d{3})*(?:\.\d+)?\s?[kK]?)?(?:\s?\/?\s?(?:year|yr|annum|hour|hr|month))?/;

// Dollar figures that show up in a posting's body but are never the
// job's own pay - company funding, valuation, or deal size. A match
// sitting next to one of these words is skipped even if it otherwise
// looks like a salary.
const NON_SALARY_CONTEXT = /\b(million|billion|raised|funding|valuation|series\s+[a-z]|revenue|acquisition|acquired|arr)\b/i;

function extractSalaryRange(text: string) {
  for (const match of text.matchAll(new RegExp(SALARY_REGEX, "g"))) {
    const raw = match[0];
    const firstNumber = raw.match(/\d[\d,.]*/)?.[0].replace(/,/g, "");
    // Skip matches like "$0" - a figure of zero isn't a real salary
    // mention, it's just a $ sign coinciding with some unrelated number.
    if (!firstNumber || Number(firstNumber) <= 0) continue;
    // A real salary mention is scaled ("70k"), has a stated period
    // ("/year", "/hr"), or is at least four figures - "$1" or "$200"
    // bare is virtually always an unrelated dollar amount (funding,
    // deal size, a typo) rather than someone's actual pay.
    const hasScale = /[kK]/.test(raw);
    const hasPeriod = /(year|yr|annum|hour|hr|month)/i.test(raw);
    if (!hasScale && !hasPeriod && Number(firstNumber) < 1000) continue;
    const windowStart = Math.max(0, (match.index ?? 0) - 40);
    const windowEnd = Math.min(text.length, (match.index ?? 0) + raw.length + 40);
    if (NON_SALARY_CONTEXT.test(text.slice(windowStart, windowEnd))) continue;
    return raw.trim();
  }
  return null;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

// A real email mentioned in the posting (e.g. "send your resume to
// jobs@company.com") - never a guessed address.
function extractEmail(text: string) {
  const match = text.match(EMAIL_REGEX);
  return match ? match[0] : null;
}

const URL_REGEX = /https?:\/\/[^\s)\]}<>"']+/g;

// A distinct apply link actually mentioned in the posting text, other
// than the feed item's own URL - e.g. "Apply here: https://...". Falls
// back to the feed link itself when the posting doesn't mention one.
function extractApplyUrl(text: string, excludeUrl: string) {
  const matches = text.match(URL_REGEX) ?? [];
  for (const raw of matches) {
    const url = raw.replace(/[.,;:]+$/, "");
    if (url !== excludeUrl) return url;
  }
  return null;
}

// Case-insensitive exact match on company name - find the existing
// `companies` row for this employer, or create a bare one. Enrichment
// fills in the rest the first time this company is seen.
async function findOrCreateCompany(supabase: ReturnType<typeof createAdminClient>, name: string) {
  const { data: existing } = await supabase
    .from("companies")
    .select("id, enriched_at, website, career_page_url")
    .ilike("name", name)
    .maybeSingle();
  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("companies")
    .insert({ name })
    .select("id, enriched_at, website, career_page_url")
    .single();
  if (error) return null;
  return created;
}

// Avoid inserting the same email again every time the same job is
// re-scraped (recruiter_contacts has no unique constraint to upsert on).
async function addContactEmailIfNew(
  supabase: ReturnType<typeof createAdminClient>,
  companyId: string,
  email: string,
) {
  const { data: existing } = await supabase
    .from("recruiter_contacts")
    .select("id")
    .eq("company_id", companyId)
    .eq("email", email)
    .maybeSingle();
  if (existing) return;

  await supabase.from("recruiter_contacts").insert({ company_id: companyId, email, source: "job_description" });
}

const SUMMARY_MAX_LENGTH = 200;

// A short summary derived from the real description, not a separate
// scraped field - RSS feeds don't give us one.
function summarize(description: string) {
  if (description.length <= SUMMARY_MAX_LENGTH) return description;
  const truncated = description.slice(0, SUMMARY_MAX_LENGTH);
  const lastSpace = truncated.lastIndexOf(" ");
  return `${truncated.slice(0, lastSpace > 0 ? lastSpace : SUMMARY_MAX_LENGTH)}…`;
}

function isDue(lastRunAt: string | null, syncIntervalMinutes: number | null) {
  if (!syncIntervalMinutes || !lastRunAt) return true;
  return Date.now() - new Date(lastRunAt).getTime() >= syncIntervalMinutes * 60_000;
}

type NormalizedItem = {
  link?: string;
  title?: string;
  pubDate?: string;
  content?: string;
  contentSnippet?: string;
  _salaryRange?: string | null;
  _region?: string | null;
  _applicantCount?: number | null;
  _applyUrl?: string | null;
  _employmentType?: EmploymentType;
};

// Looks at the actual response instead of trusting the source's `type`
// field - a feed URL can start returning JSON instead of XML (Remote
// OK discontinued their RSS feed and only publish JSON now) regardless
// of what an admin picked when the source was added.
function sniffFormat(text: string): "xml" | "json" | "unknown" {
  const trimmed = text.trimStart();
  if (trimmed.startsWith("<")) return "xml";
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) return "json";
  return "unknown";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}

// Remote OK's shape: a bare array of job objects.
function mapRemoteOkRow(row: Record<string, unknown>): NormalizedItem {
  const salaryMin = Number(row.salary_min) || 0;
  const salaryMax = Number(row.salary_max) || 0;
  return {
    // Reuses splitTitle()'s "Company: Title" convention instead of
    // threading a separate company field through the rest of the
    // pipeline.
    title: `${row.company}: ${row.position}`,
    link: String(row.url ?? row.apply_url ?? ""),
    pubDate: typeof row.date === "string" ? row.date : undefined,
    contentSnippet: stripHtml(String(row.description ?? "")),
    _salaryRange: salaryMin > 0 && salaryMax > 0 ? `$${salaryMin.toLocaleString()} - $${salaryMax.toLocaleString()}` : null,
    _region: typeof row.location === "string" && row.location ? row.location : null,
  };
}

// Remotive's shape: { jobs: [...] }, with a real description and salary
// string already provided - no regex-guessing needed.
// Remotive's own job_type field is real structured data, not a guess -
// preferred over regex-sniffing the description whenever it's present.
// "freelance"/"temporary" have no exact match in our 4-value enum; the
// closest real equivalent is "contract", not a guess at something new.
function mapRemotiveJobType(raw: unknown): EmploymentType {
  if (typeof raw !== "string") return null;
  const normalized = raw.toLowerCase().replace(/[\s-]/g, "_");
  if (normalized === "full_time") return "full_time";
  if (normalized === "part_time") return "part_time";
  if (normalized === "contract" || normalized === "freelance" || normalized === "temporary") return "contract";
  if (normalized === "internship") return "internship";
  return null;
}

function mapRemotiveRow(row: Record<string, unknown>): NormalizedItem {
  return {
    title: `${row.company_name}: ${row.title}`,
    link: String(row.url ?? ""),
    pubDate: typeof row.publication_date === "string" ? row.publication_date : undefined,
    contentSnippet: stripHtml(String(row.description ?? "")),
    _salaryRange: typeof row.salary === "string" && row.salary.trim() ? row.salary.trim() : null,
    _region:
      typeof row.candidate_required_location === "string" && row.candidate_required_location
        ? row.candidate_required_location
        : null,
    _employmentType: mapRemotiveJobType(row.job_type),
  };
}

const JSON_SHAPES: {
  isMatch: (row: Record<string, unknown>) => boolean;
  map: (row: Record<string, unknown>) => NormalizedItem;
}[] = [
  { isMatch: (row) => "title" in row && "company_name" in row && "url" in row, map: mapRemotiveRow },
  { isMatch: (row) => "position" in row && "company" in row, map: mapRemoteOkRow },
];

// Recognizes the real JSON job-list shapes this project has seen so
// far - either a bare array (Remote OK) or an object wrapping the
// array under a common key like "jobs" (Remotive). A JSON response
// that doesn't match any known shape throws a clear error instead of
// silently returning nothing, since there's no generic way to guess an
// arbitrary API's field names.
function normalizeJsonItems(data: unknown): NormalizedItem[] {
  const candidateArrays: unknown[][] = [];
  if (Array.isArray(data)) {
    candidateArrays.push(data);
  } else if (isRecord(data)) {
    for (const key of ["jobs", "data", "results", "items"]) {
      const value = data[key];
      if (Array.isArray(value)) candidateArrays.push(value);
    }
  }

  for (const rows of candidateArrays) {
    for (const shape of JSON_SHAPES) {
      const matched = rows.filter((row): row is Record<string, unknown> => isRecord(row) && shape.isMatch(row));
      if (matched.length > 0) return matched.map(shape.map);
    }
  }

  throw new Error("JSON response didn't match a recognized job-list format");
}

// Wellfound sits behind Cloudflare, so it's fetched through scrape.do
// (a proxy/anti-bot-bypass service) using an API key configured on the
// source, rather than fetched directly like every other source. The
// page itself is server-rendered Next.js - no JS execution needed, the
// job data is already embedded as a JSON blob (Apollo's normalized
// GraphQL cache) in the HTML, so a plain (non-JS-rendered, cheaper)
// scrape.do request is enough.
//
// Only the "featured jobs" shown on the public, logged-out landing
// page are available this way - Wellfound's full search results
// appear to require a logged-in session, which this does not attempt.
async function fetchWellfoundItems(
  supabase: ReturnType<typeof createAdminClient>,
  url: string,
  keys: { id: string; api_key: string }[],
): Promise<NormalizedItem[]> {
  if (keys.length === 0) throw new Error("Wellfound is behind Cloudflare and needs a scrape.do API key to fetch");
  let lastError: Error | null = null;

  for (const key of keys) {
    try {
      const proxyUrl = `https://api.scrape.do/?token=${encodeURIComponent(key.api_key)}&url=${encodeURIComponent(url)}`;
      const res = await fetch(proxyUrl);
      if (!res.ok) throw new Error(`Status code ${res.status}`);
      const html = await res.text();

      const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      if (!match) throw new Error("Wellfound page didn't contain the expected job data - the page layout may have changed");
      const cache = JSON.parse(match[1])?.props?.pageProps?.apolloState?.data ?? {};

      const items: NormalizedItem[] = [];
      for (const [key2, value] of Object.entries(cache as Record<string, Record<string, unknown>>)) {
        if (!key2.startsWith("JobListing:")) continue;
        const job = value;
        const id = job.id as string | undefined;
        const slug = job.slug as string | undefined;
        const title = job.title as string | undefined;
        if (!id || !slug || !title) continue;

        // This "featured jobs" JSON blob never carries a real job
        // description - only remote/compensation metadata (see the
        // function comment above). Wellfound is also the one source that
        // *does* tell us outright when a listing isn't actually remote;
        // on a remote-only board those don't belong at all, so they're
        // dropped here rather than relying on the generic "no
        // description" skip downstream to catch them.
        if (job.remote !== true) continue;

        const startupRef = (job.startup as { __ref?: string } | undefined)?.__ref;
        const startup = startupRef ? cache[startupRef] : undefined;
        const companyName = (startup?.name as string | undefined) ?? "Unknown";
        const remoteLocations = Array.isArray(job.acceptedRemoteLocationNames)
          ? (job.acceptedRemoteLocationNames as string[])
          : [];

        items.push({
          title: `${companyName}: ${title}`,
          link: `https://wellfound.com/jobs/${id}-${slug}`,
          pubDate: typeof job.liveStartAt === "number" ? new Date(job.liveStartAt * 1000).toISOString() : undefined,
          // Deliberately no `contentSnippet` - there is no real description
          // to give it here (see above), and the metadata string this used
          // to pass off as one ("Remote (...) · $Xk - $Yk") isn't a
          // description, so every item below is caught and skipped by the
          // shared "missing description" check in the main ingest loop.
          _salaryRange: typeof job.compensation === "string" ? job.compensation : null,
          _region: remoteLocations.length > 0 ? remoteLocations.join(", ") : null,
        });
      }
      return items;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error("Failed to fetch Wellfound");
      if (/Status code (401|403|429)/.test(lastError.message)) {
        await supabase.from("source_api_keys").update({ status: "exhausted" }).eq("id", key.id);
        continue;
      }
      throw lastError;
    }
  }
  throw lastError ?? new Error("Failed to fetch feed");
}

// LinkedIn has no public feed/API, so this runs the real, well-reviewed
// "curious_coder/linkedin-jobs-scraper" Apify actor, synchronously,
// against LinkedIn's own public remote-jobs search (f_WT=2 is
// LinkedIn's own "Remote" workplace-type filter - verified against a
// live run, not guessed). Returns the actor's dataset items directly;
// Apify also gives us a real, structured salary/applicant count/apply
// URL per job, no regex-guessing needed.
const LINKEDIN_APIFY_ACTOR_ID = "curious_coder~linkedin-jobs-scraper";
const LINKEDIN_REMOTE_SEARCH_URL = "https://www.linkedin.com/jobs/search/?f_WT=2&geoId=92000000";

async function fetchLinkedInItems(
  supabase: ReturnType<typeof createAdminClient>,
  keys: { id: string; api_key: string }[],
): Promise<NormalizedItem[]> {
  if (keys.length === 0) throw new Error("LinkedIn jobs need an Apify API key to fetch");
  let lastError: Error | null = null;

  for (const key of keys) {
    try {
      const res = await fetch(
        `https://api.apify.com/v2/acts/${LINKEDIN_APIFY_ACTOR_ID}/run-sync-get-dataset-items?token=${encodeURIComponent(key.api_key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            urls: [LINKEDIN_REMOTE_SEARCH_URL],
            // Measured against a real run: ~30 jobs took ~46s, i.e. this
            // fetch alone can eat nearly the whole serverless duration
            // limit. That's fine when this source runs alone, but this
            // fetch runs inside the same scraper invocation as 4 other
            // sources sharing one time budget (see HARD_DEADLINE_MS in
            // runScraper) - kept small enough that a typical run leaves
            // real time for this source's own item processing plus
            // whichever other sources come after it.
            limitPerSource: 12,
            scrapeCompany: false,
            datePosted: "pastWeek",
          }),
          // Checked real source_runs history (supabase.com/dashboard/
          // project/ijplzfhljorklqbyccqf): even at limitPerSource 12,
          // successful runs routinely took 30-44s - a 30s abort was
          // aborting a large fraction of runs that would've otherwise
          // succeeded (the exact "aborted due to timeout" error this
          // timeout itself produces). Raised to give real runs enough
          // room, while HARD_DEADLINE_MS above was raised to match so a
          // slow-but-successful fetch doesn't get its items discarded
          // by the post-fetch deadline check below instead.
          signal: AbortSignal.timeout(44_000),
        },
      );
      if (!res.ok) throw new Error(`Status code ${res.status}`);
      const rows = (await res.json()) as Record<string, unknown>[];

      return rows
        .filter((row) => row.title && row.companyName && row.link)
        .map((row) => ({
          title: `${row.companyName}: ${row.title}`,
          link: String(row.link),
          pubDate: typeof row.postedAt === "string" ? row.postedAt : undefined,
          contentSnippet: stripHtml(String(row.descriptionText ?? row.descriptionHtml ?? "")),
          _salaryRange: typeof row.salary === "string" && row.salary.trim() ? row.salary.trim() : null,
          _region: typeof row.location === "string" && row.location ? row.location : null,
          _applicantCount: row.applicantsCount != null ? Number(row.applicantsCount) || null : null,
          _applyUrl: typeof row.applyUrl === "string" && row.applyUrl ? row.applyUrl : null,
        }));
    } catch (err) {
      lastError = err instanceof Error ? err : new Error("Failed to fetch LinkedIn jobs");
      // Apify returns 401 for a bad/revoked token and 403 once a free
      // account's monthly credits run out - both mean "try the next key".
      if (/Status code (401|403|429)/.test(lastError.message)) {
        await supabase.from("source_api_keys").update({ status: "exhausted" }).eq("id", key.id);
        continue;
      }
      throw lastError;
    }
  }
  throw lastError ?? new Error("Failed to fetch feed");
}

// Adzuna needs two credentials (app_id and app_key), not the single
// bearer token the generic path below sends - so, like Wellfound and
// LinkedIn, it gets its own fetcher. A key here is entered as
// "app_id:app_key" (source_api_keys only has one text field; split on
// the first colon). The source's configured URL is the full search
// endpoint *without* credentials, e.g.
// https://api.adzuna.com/v1/api/jobs/us/search/1?what=remote&results_per_page=50 -
// app_id/app_key get appended from the key on each attempt. Adzuna has
// no "remote" filter of its own, so "what=remote" (or the existing
// per-source keyword filter) is what actually narrows results - a
// location.display_name on the result can still be a specific city, not
// literally "Remote".
//
// Adzuna's free tier is for evaluation; their terms require a paid
// commercial licence for "any use in a product or service that
// generates revenue or leads" - this site runs ads, so confirm the
// licensing situation with Adzuna before relying on this in production.
async function fetchAdzunaItems(
  supabase: ReturnType<typeof createAdminClient>,
  url: string,
  keys: { id: string; api_key: string }[],
): Promise<NormalizedItem[]> {
  if (keys.length === 0) throw new Error("Adzuna needs an API key (app_id:app_key) to fetch");
  let lastError: Error | null = null;

  for (const key of keys) {
    const [appId, appKey] = key.api_key.split(":");
    if (!appId || !appKey) {
      lastError = new Error("Adzuna key must be formatted as app_id:app_key");
      continue;
    }

    try {
      const requestUrl = new URL(url);
      requestUrl.searchParams.set("app_id", appId);
      requestUrl.searchParams.set("app_key", appKey);
      requestUrl.searchParams.set("content-type", "application/json");

      const res = await fetch(requestUrl.toString());
      if (!res.ok) throw new Error(`Status code ${res.status}`);
      const data = (await res.json()) as { results?: Record<string, unknown>[] };

      return (data.results ?? []).map((row) => {
        const company = row.company as { display_name?: string } | undefined;
        const location = row.location as { display_name?: string } | undefined;
        const salaryMin = Number(row.salary_min) || 0;
        const salaryMax = Number(row.salary_max) || 0;
        return {
          title: `${company?.display_name ?? "Unknown"}: ${String(row.title ?? "")}`,
          link: String(row.redirect_url ?? ""),
          pubDate: typeof row.created === "string" ? row.created : undefined,
          contentSnippet: stripHtml(String(row.description ?? "")),
          _salaryRange:
            salaryMin > 0 && salaryMax > 0
              ? `$${Math.round(salaryMin).toLocaleString()} - $${Math.round(salaryMax).toLocaleString()}`
              : null,
          _region: location?.display_name ?? null,
        };
      });
    } catch (err) {
      lastError = err instanceof Error ? err : new Error("Failed to fetch Adzuna jobs");
      if (/Status code (401|403|429)/.test(lastError.message)) {
        await supabase.from("source_api_keys").update({ status: "exhausted" }).eq("id", key.id);
        continue;
      }
      throw lastError;
    }
  }
  throw lastError ?? new Error("Failed to fetch feed");
}

// Indeed has no public API, so this goes through HasData's Indeed
// Listing Scraper (https://api.hasdata.com/scrape/indeed/listing),
// a per-country, remote-only search. Each configured source URL is
// itself shaped like a real Indeed search URL, e.g.
// https://uk.indeed.com/m/jobs?q=remote&l=United+Kingdom - parsed
// apart here into HasData's own `domain`/`keyword`/`location` query
// params rather than inventing a separate per-country config, so
// adding another country is just adding another source_urls row
// through the existing admin UI, no code change needed. Confirmed
// live against HasData: `domain` has to be the country's actual
// Indeed hostname (uk.indeed.com, au.indeed.com, ...) - passing a
// country name as `location` alone while leaving `domain` on the US
// default silently searches indeed.com with that string as a literal
// (mostly ignored) location, not the country's own job market.
async function fetchIndeedItems(
  supabase: ReturnType<typeof createAdminClient>,
  url: string,
  keys: { id: string; api_key: string }[],
): Promise<NormalizedItem[]> {
  if (keys.length === 0) throw new Error("Indeed jobs need a HasData API key to fetch");
  const sourceUrl = new URL(url);
  const domain = sourceUrl.hostname;
  const keyword = sourceUrl.searchParams.get("q") || "remote";
  const location = sourceUrl.searchParams.get("l");
  let lastError: Error | null = null;

  for (const key of keys) {
    try {
      const apiUrl = new URL("https://api.hasdata.com/scrape/indeed/listing");
      apiUrl.searchParams.set("keyword", keyword);
      if (location) apiUrl.searchParams.set("location", location);
      apiUrl.searchParams.set("domain", domain);
      // Remote-only, always - this is a remote-jobs board, not a
      // general Indeed mirror, regardless of what the stored URL asks for.
      apiUrl.searchParams.set("remoteType", "remote");

      const res = await fetch(apiUrl, { headers: { "x-api-key": key.api_key }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`Status code ${res.status}`);
      const data = (await res.json()) as { jobs?: Record<string, unknown>[] };
      const jobs = Array.isArray(data.jobs) ? data.jobs : [];

      return jobs
        .filter((job) => job.title && job.company && job.jobKey)
        .map((job) => ({
          title: `${job.company}: ${job.title}`,
          // HasData's own `url` carries per-request tracking params
          // (tk=/xkcb=) that change between calls for the *same* job,
          // which would defeat source_hash dedup - jobKey is Indeed's
          // own stable job id, so build a clean canonical link from it.
          link: `https://${domain}/viewjob?jk=${encodeURIComponent(String(job.jobKey))}`,
          pubDate: typeof job.isoDate === "string" ? job.isoDate : undefined,
          contentSnippet: stripHtml(String(job.description ?? "")),
          _salaryRange: formatIndeedSalary(job.salary),
          _region: typeof job.location === "string" && job.location ? job.location : null,
        }));
    } catch (err) {
      lastError = err instanceof Error ? err : new Error("Failed to fetch Indeed jobs");
      // HasData returns 401 for a bad/revoked key - matches the same
      // rotate-on-401/403/429 convention as every other keyed source.
      if (/Status code (401|403|429)/.test(lastError.message)) {
        await supabase.from("source_api_keys").update({ status: "exhausted" }).eq("id", key.id);
        continue;
      }
      throw lastError;
    }
  }
  throw lastError ?? new Error("Failed to fetch feed");
}

// HasData's salary shape: { min, max?, type: "HOURLY"|"YEARLY"|...,
// currency }. max is sometimes absent (single-figure listings).
function formatIndeedSalary(salary: unknown): string | null {
  if (!isRecord(salary)) return null;
  const min = Number(salary.min) || 0;
  const max = Number(salary.max) || 0;
  if (min <= 0 && max <= 0) return null;
  const currency = typeof salary.currency === "string" ? salary.currency : "USD";
  const prefix = currency === "USD" ? "$" : `${currency} `;
  const suffix = salary.type === "HOURLY" ? "/hr" : salary.type === "MONTHLY" ? "/mo" : "";
  if (max > 0 && max !== min) return `${prefix}${min.toLocaleString()} - ${prefix}${max.toLocaleString()}${suffix}`;
  return `${prefix}${(max || min).toLocaleString()}${suffix}`;
}

// Fetch one source URL, auto-detecting XML vs JSON, and rotating
// through active API keys (if the source has any configured) when a
// response looks like an auth/quota rejection. Keys that fail that way
// are marked exhausted so the admin can see which one needs replacing;
// a source with no keys fetches unauthenticated, same as before.
async function fetchSourceItems(
  supabase: ReturnType<typeof createAdminClient>,
  url: string,
  keys: { id: string; api_key: string }[],
): Promise<NormalizedItem[]> {
  const hostname = new URL(url).hostname;
  if (hostname.endsWith("wellfound.com")) {
    return fetchWellfoundItems(supabase, url, keys);
  }
  if (hostname.endsWith("linkedin.com")) {
    return fetchLinkedInItems(supabase, keys);
  }
  if (hostname.endsWith("adzuna.com")) {
    return fetchAdzunaItems(supabase, url, keys);
  }
  if (hostname.endsWith("indeed.com")) {
    return fetchIndeedItems(supabase, url, keys);
  }

  const attempts = keys.length > 0 ? keys : [null];
  let lastError: Error | null = null;

  for (const key of attempts) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; RemotelyJobsBot/1.0)",
          ...(key ? { Authorization: `Bearer ${key.api_key}` } : {}),
        },
      });
      if (!res.ok) throw new Error(`Status code ${res.status}`);
      const text = await res.text();

      if (sniffFormat(text) === "json") {
        return normalizeJsonItems(JSON.parse(text));
      }
      const feed = await new Parser().parseString(text);
      return feed.items;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error("Failed to fetch feed");
      if (key && /Status code (401|403|429)/.test(lastError.message)) {
        await supabase.from("source_api_keys").update({ status: "exhausted" }).eq("id", key.id);
        continue; // try the next key
      }
      throw lastError; // not a key problem - no point trying other keys
    }
  }
  throw lastError ?? new Error("Failed to fetch feed");
}

// Interleaves per-URL results round-robin (url1 item1, url2 item1, ...,
// url1 item2, ...) instead of concatenating them url-by-url. A busy
// multi-URL source (e.g. Indeed's one source_urls row per country) can
// bring in far more raw items than the time budget below can get
// through in one run - concatenating url-by-url meant the first URL
// alone could eat the whole run's budget, every run, starving every
// other URL (country) indefinitely rather than just some runs. This
// way a budget cutoff still gets some items from every URL instead of
// everything from only the first.
function interleaveByUrl<T>(groups: T[][]): T[] {
  const result: T[] = [];
  const maxLen = Math.max(0, ...groups.map((g) => g.length));
  for (let i = 0; i < maxLen; i++) {
    for (const group of groups) {
      if (i < group.length) result.push(group[i]);
    }
  }
  return result;
}

export async function runScraper(sourceId?: string, opts: { force?: boolean } = {}) {
  const runStartedAt = Date.now();
  const supabase = createAdminClient();

  let query = supabase
    .from("sources")
    .select("id, name, type, base_url, keywords, sync_interval_minutes, last_run_at")
    .eq("is_active", true)
    .in("type", ["rss", "api", "scrape"])
    // Stalest (or never-run) source first - if the whole set can't fit in
    // this invocation's time budget, whichever source gets cut this run
    // is first in line next time, instead of the same source always
    // landing last and never actually completing.
    .order("last_run_at", { ascending: true, nullsFirst: true });
  if (sourceId) query = query.eq("id", sourceId);

  const { data: allSources, error: sourcesError } = await query;
  if (sourcesError) throw new Error(sourcesError.message);

  const sources = opts.force ? (allSources ?? []) : (allSources ?? []).filter((s) => isDue(s.last_run_at, s.sync_interval_minutes));

  const { data: skills } = await supabase.from("skills").select("id, name");
  const { data: categories } = await supabase.from("job_categories").select("id, name");
  const enrichmentAvailable = await hasAnyActiveProviderKey();

  const summary: Record<string, SourceStats> = {};

  for (const source of sources) {
    // Out of budget - leave this (and every remaining) source's
    // last_run_at/status untouched rather than start work we can't
    // finish. It'll be picked up on the next invocation (and sorts to
    // the front of it, per the ordering above).
    if (Date.now() - runStartedAt >= HARD_DEADLINE_MS) break;

    const stats: SourceStats = { fetched: 0, inserted: 0, updated: 0, skipped: 0, enriched: 0, careerPagesGuessed: 0 };
    summary[source.name] = stats;
    const startedAt = Date.now();

    const [{ data: extraUrls }, { data: activeKeys }] = await Promise.all([
      supabase.from("source_urls").select("url").eq("source_id", source.id),
      supabase.from("source_api_keys").select("id, api_key").eq("source_id", source.id).eq("status", "active").order("created_at"),
    ]);
    const feedUrls = [source.base_url, ...(extraUrls ?? []).map((u) => u.url)];

    const fetchedUrls: NormalizedItem[][] = [];
    let fetchError: string | null = null;
    for (const url of feedUrls) {
      try {
        fetchedUrls.push(await fetchSourceItems(supabase, url, activeKeys ?? []));
      } catch (err) {
        fetchError = err instanceof Error ? err.message : "Failed to fetch feed";
      }
    }

    if (fetchedUrls.length === 0) {
      const message = fetchError ?? "Failed to fetch feed";
      await supabase
        .from("sources")
        .update({
          last_run_at: new Date().toISOString(),
          status: "down",
          last_error: message,
          last_run_stats: stats,
        })
        .eq("id", source.id);
      await logSourceRun(supabase, source.id, stats, message, Date.now() - startedAt);
      continue;
    }

    // A scrape-type source (e.g. LinkedIn via an Apify actor run) can have
    // its *feed fetch itself* take 45s+ before a single item is even seen -
    // measured directly, this has consumed the entire time budget on its
    // own. Bail out before touching this source's row at all rather than
    // write a "degraded - feed returned no items" status that would be
    // flatly wrong (the feed fetch just succeeded) - same treatment as a
    // source skipped outright above for being out of budget.
    if (Date.now() - runStartedAt >= HARD_DEADLINE_MS) continue;

    const items = interleaveByUrl(fetchedUrls);
    const keywords: string[] = (source.keywords ?? []).map((k: string) => k.toLowerCase());

    // Everything from here through the final status update is wrapped in
    // one try/catch: a single bad item (e.g. an enrichment or career-page
    // lookup throwing instead of returning null) must not abort this
    // source's status update, and - since this all runs inside the outer
    // `for (const source of sources)` loop with nothing else catching it -
    // must not abort every *other* source in this run either. This is
    // exactly what was silently happening: sources.last_run_at had been
    // stuck for days even though jobs kept getting inserted, because one
    // source's item loop was throwing partway through and taking the rest
    // of the run down with it before any source's row got updated.
    try {
      for (const item of items) {
        // Stop taking on new items once the budget's gone - a busy feed's
        // sequential per-item DB round-trips are themselves enough to blow
        // the whole invocation's time limit, with no enrichment involved.
        if (Date.now() - runStartedAt >= HARD_DEADLINE_MS) break;

        stats.fetched += 1;

        const link = item.link?.trim();
        const rawTitle = item.title?.trim();
        if (!link || !rawTitle) {
          stats.skipped += 1;
          continue;
        }

        const hash = sourceHash(link);

        const { company, title } = splitTitle(repairMojibake(rawTitle));
        const description = repairMojibake(stripHtml(item.contentSnippet || item.content || ""));
        if (!description) {
          stats.skipped += 1;
          continue;
        }

        // Empty keyword list (the default) means "ingest everything" -
        // otherwise the title or description must mention at least one.
        if (keywords.length > 0) {
          const haystack = `${title} ${description}`.toLowerCase();
          if (!keywords.some((k) => haystack.includes(k))) {
            stats.skipped += 1;
            continue;
          }
        }

        const { data: existing } = await supabase
          .from("jobs")
          .select("id")
          .eq("source_hash", hash)
          .maybeSingle();

        const companyRow = await findOrCreateCompany(supabase, company);
        const combinedText = `${title} ${description}`;
        const descriptionEmail = extractEmail(description);
        const descriptionApplyUrl = extractApplyUrl(description, link);
        const employmentType = item._employmentType ?? detectEmploymentType(combinedText);
        const seniorityLevel = detectSeniorityLevel(title);

        const { data: job, error } = await supabase
          .from("jobs")
          .upsert(
            {
              title,
              description,
              summary: summarize(description),
              company_name: company,
              company_id: companyRow?.id ?? null,
              category_id: pickCategory(categories ?? [], combinedText),
              salary_range: item._salaryRange ?? extractSalaryRange(combinedText),
              // Only set when the source actually gives a region (Remote
              // OK/Wellfound/LinkedIn do) - omitting the key on RSS sources
              // leaves whatever an admin already set alone, instead of
              // wiping it to null. Same reasoning for applicant count.
              ...(item._region ? { region_restriction: item._region } : {}),
              ...(item._applicantCount != null ? { applicant_count: item._applicantCount } : {}),
              ...(employmentType ? { employment_type: employmentType } : {}),
              ...(seniorityLevel ? { seniority_level: seniorityLevel } : {}),
              source_id: source.id,
              external_url: link,
              apply_url: item._applyUrl ?? descriptionApplyUrl ?? link,
              apply_method: descriptionApplyUrl ? "external_link" : descriptionEmail ? "email" : "external_link",
              location_type: "remote",
              status: "active",
              source_hash: hash,
              last_seen_at: new Date().toISOString(),
              missed_scrapes: 0,
              posted_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
            },
            { onConflict: "source_hash" },
          )
          .select("id")
          .single();

        if (error || !job) {
          stats.skipped += 1;
          continue;
        }

        if (existing) {
          stats.updated += 1;
        } else {
          stats.inserted += 1;
        }

        if (descriptionEmail && companyRow) {
          await addContactEmailIfNew(supabase, companyRow.id, descriptionEmail);
        }

        let currentWebsite = companyRow?.website ?? null;

        if (
          enrichmentAvailable &&
          companyRow &&
          !companyRow.enriched_at &&
          stats.enriched < ENRICHMENT_MAX_PER_RUN &&
          Date.now() - runStartedAt < RUN_DEADLINE_MS
        ) {
          stats.enriched += 1;
          const { company: info, contacts } = await enrichCompany(company);
          currentWebsite = info.website ?? currentWebsite;
          await supabase
            .from("companies")
            .update({
              industry: info.industry,
              team_size: info.teamSize,
              website: info.website,
              linkedin_url: info.linkedinUrl,
              domain: info.domain,
              country: info.country,
              enriched_at: new Date().toISOString(),
            })
            .eq("id", companyRow.id);
          if (contacts.length > 0) {
            await supabase.from("recruiter_contacts").insert(
              contacts.map((c) => ({
                company_id: companyRow.id,
                name: c.name,
                email: c.email,
                linkedin_url: c.linkedinUrl,
                source: c.source,
              })),
            );
          }
        }

        // First the free path-guesser (no API key, just checks conventional
        // paths off a known website); only if that comes up empty - or no
        // website is known at all - fall through to an Exa web search.
        if (
          companyRow &&
          !companyRow.career_page_url &&
          stats.careerPagesGuessed < CAREER_PAGE_GUESS_MAX_PER_RUN &&
          Date.now() - runStartedAt < RUN_DEADLINE_MS
        ) {
          stats.careerPagesGuessed += 1;
          const careerPageUrl =
            (currentWebsite ? await guessCareerPageUrl(currentWebsite) : null) ??
            (await exaFindCareerPage(company, currentWebsite));
          if (careerPageUrl) {
            await supabase.from("companies").update({ career_page_url: careerPageUrl }).eq("id", companyRow.id);
          }
        }

        // Light keyword tagging against the known skill list.
        const matched = (skills ?? []).filter((skill) => combinedText.toLowerCase().includes(skill.name.toLowerCase()));
        if (matched.length > 0) {
          await supabase
            .from("job_skills")
            .upsert(
              matched.map((skill) => ({ job_id: job.id, skill_id: skill.id })),
              { onConflict: "job_id,skill_id" },
            );
        }
      }

      const status = stats.fetched === 0 ? "degraded" : "healthy";
      const error = stats.fetched === 0 ? "Feed returned no items" : null;
      await supabase
        .from("sources")
        .update({
          last_run_at: new Date().toISOString(),
          status,
          last_error: error,
          last_run_stats: stats,
        })
        .eq("id", source.id);
      await logSourceRun(supabase, source.id, stats, error, Date.now() - startedAt);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error while processing items";
      await supabase
        .from("sources")
        .update({
          last_run_at: new Date().toISOString(),
          status: "degraded",
          last_error: message,
          last_run_stats: stats,
        })
        .eq("id", source.id);
      await logSourceRun(supabase, source.id, stats, message, Date.now() - startedAt);
    }
  }

  return summary;
}

// source_runs may not exist yet if this migration hasn't been applied -
// never let run history logging break the actual scrape.
async function logSourceRun(
  supabase: ReturnType<typeof createAdminClient>,
  sourceId: string,
  stats: SourceStats,
  error: string | null,
  durationMs: number,
) {
  try {
    await supabase.from("source_runs").insert({
      source_id: sourceId,
      fetched: stats.fetched,
      inserted: stats.inserted,
      updated: stats.updated,
      skipped: stats.skipped,
      error,
      duration_ms: durationMs,
    });
  } catch {
    // ignore - history is best-effort
  }
}
