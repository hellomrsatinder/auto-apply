import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import ManageTable, { type ManageJobRow } from "./ManageTable";
import AdvancedFilters from "./AdvancedFilters";
import RunScrapeButton from "./RunScrapeButton";

const STATUSES = ["pending_review", "active", "expired", "flagged", "duplicate"];

const TABS = [
  { key: "", label: "All" },
  { key: "employer", label: "Posted by employers" },
  { key: "feed", label: "From feeds" },
  { key: "flagged", label: "Flagged" },
];

export default async function ManageJobsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    q?: string;
    missing?: string;
    tab?: string;
    region?: string;
    source?: string;
    scrapedAfter?: string;
    postedAfter?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = createAdminClient();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  let query = supabase
    .from("jobs")
    .select(
      "id, title, company_name, status, description, summary, external_url, salary_range, location_type, region_restriction, category_id, posted_at, created_at, created_by, source_id, company_id, sources(name), job_categories(name), job_skills(skills(id, name)), companies(industry, team_size, website, linkedin_url), recruiter_contacts(id, name, email, linkedin_url), applications(count)",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (params.status) query = query.eq("status", params.status);
  if (params.q) query = query.or(`title.ilike.%${params.q}%,company_name.ilike.%${params.q}%`);
  if (params.missing === "1") query = query.eq("description", "");
  if (params.tab === "employer") query = query.not("created_by", "is", null);
  if (params.tab === "feed") query = query.not("source_id", "is", null);
  if (params.tab === "flagged") query = query.eq("status", "flagged");
  if (params.region) query = query.eq("region_restriction", params.region);
  if (params.source) query = query.eq("source_id", params.source);
  if (params.scrapedAfter) query = query.not("source_id", "is", null).gte("created_at", params.scrapedAfter);
  if (params.postedAfter) query = query.gte("posted_at", params.postedAfter);

  const [
    { data: jobs },
    { count: allCount },
    { count: employerCount },
    { count: feedCount },
    { count: flaggedCount },
    { count: scrapedTodayCount },
    { count: appliedJobsCount },
    { data: duplicateCandidates },
    { data: regionRows },
    { data: sources },
    { data: allSkills },
  ] = await Promise.all([
    query,
    supabase.from("jobs").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }).not("created_by", "is", null),
    supabase.from("jobs").select("*", { count: "exact", head: true }).not("source_id", "is", null),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "flagged"),
    supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .not("source_id", "is", null)
      .gte("created_at", todayStart.toISOString()),
    supabase.from("applications").select("*", { count: "exact", head: true }),
    supabase.rpc("find_duplicate_candidates"),
    supabase.from("jobs").select("region_restriction").not("region_restriction", "is", null).limit(1000),
    supabase.from("sources").select("id, name").order("name"),
    supabase.from("skills").select("id, name").order("name"),
  ]);

  const regions = [...new Set((regionRows ?? []).map((r) => r.region_restriction).filter((r): r is string => !!r))].sort();

  const duplicateMap = new Map<string, { id: string; title: string; score: number }>();
  for (const c of (duplicateCandidates ?? []) as {
    job_a_id: string;
    job_a_title: string;
    job_b_id: string;
    job_b_title: string;
    score: number;
  }[]) {
    if (!duplicateMap.has(c.job_b_id)) duplicateMap.set(c.job_b_id, { id: c.job_a_id, title: c.job_a_title, score: c.score });
  }

  type JoinedManageJob = {
    id: string;
    title: string;
    company_name: string;
    status: string;
    description: string;
    summary: string | null;
    external_url: string;
    salary_range: string | null;
    location_type: string;
    region_restriction: string | null;
    category_id: string | null;
    posted_at: string;
    created_at: string;
    created_by: string | null;
    source_id: string | null;
    company_id: string | null;
    sources: { name: string } | { name: string }[] | null;
    job_categories: { name: string } | { name: string }[] | null;
    job_skills: ({ skills: { id: string; name: string } | { id: string; name: string }[] | null } | null)[] | null;
    companies:
      | { industry: string | null; team_size: string | null; website: string | null; linkedin_url: string | null }
      | { industry: string | null; team_size: string | null; website: string | null; linkedin_url: string | null }[]
      | null;
    recruiter_contacts: { id: string; name: string | null; email: string | null; linkedin_url: string | null }[] | null;
    applications: { count: number }[] | null;
  };

  const rows: ManageJobRow[] = ((jobs ?? []) as unknown as JoinedManageJob[]).map((j) => {
    const source = Array.isArray(j.sources) ? j.sources[0] : j.sources;
    const category = Array.isArray(j.job_categories) ? j.job_categories[0] : j.job_categories;
    const company = Array.isArray(j.companies) ? j.companies[0] : j.companies;
    const contact = (j.recruiter_contacts ?? [])[0] ?? null;
    const jobSkills = (j.job_skills ?? [])
      .map((js) => (js?.skills ? (Array.isArray(js.skills) ? js.skills[0] : js.skills) : null))
      .filter((s): s is { id: string; name: string } => !!s);
    return {
      id: j.id,
      title: j.title,
      company_name: j.company_name,
      status: j.status,
      description: j.description,
      summary: j.summary,
      externalUrl: j.external_url,
      applicationsCount: j.applications?.[0]?.count ?? 0,
      companyId: j.company_id,
      salary_range: j.salary_range,
      location_type: j.location_type,
      region_restriction: j.region_restriction,
      category_id: j.category_id,
      posted_at: j.posted_at,
      scrapedAt: j.source_id ? j.created_at : null,
      sourceName: source?.name ?? null,
      postedByEmployer: !!j.created_by,
      categoryName: category?.name ?? null,
      skills: jobSkills.map((s) => s.name),
      skillIds: jobSkills.map((s) => s.id),
      duplicateOf: duplicateMap.get(j.id) ?? null,
      industry: company?.industry ?? null,
      teamSize: company?.team_size ?? null,
      website: company?.website ?? null,
      companyLinkedin: company?.linkedin_url ?? null,
      contactId: contact?.id ?? null,
      hiringPersonName: contact?.name ?? null,
      hiringPersonEmail: contact?.email ?? null,
      hiringPersonLinkedin: contact?.linkedin_url ?? null,
    };
  });

  const stats: { value: string; label: string; filled?: boolean; caption?: string }[] = [
    { value: String(allCount ?? 0), label: "Total jobs", filled: true },
    { value: String(scrapedTodayCount ?? 0), label: "Scraped today" },
    { value: String(appliedJobsCount ?? 0), label: "Applied jobs" },
    { value: "—", label: "Email sent", caption: "Not tracked yet - no outreach emails are sent" },
    { value: "—", label: "Deleted jobs", caption: "Deletions aren't logged, so no running count yet" },
  ];

  const tabCounts: Record<string, number> = {
    "": allCount ?? 0,
    employer: employerCount ?? 0,
    feed: feedCount ?? 0,
    flagged: flaggedCount ?? 0,
  };

  const hasAdvancedFilters = !!(
    params.region ||
    params.source ||
    params.scrapedAfter ||
    params.postedAfter ||
    params.missing === "1"
  );

  const qs = (overrides: Record<string, string | undefined>) => {
    const merged = { ...params, ...overrides };
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/manage?${s}` : "/manage";
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Review queue</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Jobs wait here until someone approves them. Candidates never see this list.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`rounded-xl p-4 shadow-sm ${s.filled ? "bg-accent text-white" : "border border-black/[0.06] bg-white"}`}
          >
            <p className="text-2xl font-semibold tracking-tight">{s.value}</p>
            <p className={`text-sm ${s.filled ? "text-white/80" : "text-foreground/60"}`}>{s.label}</p>
            {s.caption && <p className={`mt-1 text-xs ${s.filled ? "text-white/60" : "text-foreground/40"}`}>{s.caption}</p>}
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 border-b border-black/[0.06]">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={qs({ tab: t.key || undefined })}
              className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                (params.tab ?? "") === t.key
                  ? "border-accent text-accent"
                  : "border-transparent text-foreground/60 hover:text-foreground"
              }`}
            >
              {t.label} · {tabCounts[t.key]}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <RunScrapeButton />
          <Link
            href="/manage/new"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            + Add job
          </Link>
        </div>
      </div>

      <form
        method="get"
        className="mt-4 rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm"
      >
        <input type="hidden" name="tab" value={params.tab ?? ""} />
        <p className="text-xs font-semibold uppercase tracking-wide text-foreground/40">Filter jobs</p>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-foreground/50">Search</label>
            <input
              type="text"
              name="q"
              defaultValue={params.q}
              placeholder="Title, company or job ID"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Status</label>
            <select
              name="status"
              defaultValue={params.status ?? ""}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              <option value="">All</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Apply filters
          </button>
        </div>

        <AdvancedFilters defaultOpen={hasAdvancedFilters}>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Region</label>
            <select
              name="region"
              defaultValue={params.region ?? ""}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              <option value="">All regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Platform</label>
            <select
              name="source"
              defaultValue={params.source ?? ""}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              <option value="">All platforms</option>
              {(sources ?? []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Scraped date</label>
            <input
              type="date"
              name="scrapedAfter"
              defaultValue={params.scrapedAfter ?? ""}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-foreground/40">On or after - feed/scraper jobs only</p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Posted date</label>
            <input
              type="date"
              name="postedAfter"
              defaultValue={params.postedAfter ?? ""}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-foreground/40">On or after</p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/40">Max team size</label>
            <select
              disabled
              className="w-full cursor-not-allowed rounded-md border border-black/10 bg-black/[0.02] px-3 py-2 text-sm text-foreground/40"
            >
              <option>All sizes</option>
            </select>
            <p className="mt-1 text-[11px] text-foreground/40">Company size isn&apos;t tracked yet</p>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 pb-2 text-sm text-foreground/70">
              <input type="checkbox" name="missing" value="1" defaultChecked={params.missing === "1"} />
              Missing description only
            </label>
          </div>
        </AdvancedFilters>
      </form>

      <div className="mt-6">
        <ManageTable jobs={rows} allSkills={allSkills ?? []} />
      </div>
    </div>
  );
}
