import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import ManageTable, { type ManageJobRow } from "./ManageTable";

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
  searchParams: Promise<{ status?: string; q?: string; missing?: string; tab?: string }>;
}) {
  const params = await searchParams;
  const supabase = createAdminClient();

  let query = supabase
    .from("jobs")
    .select(
      "id, title, company_name, status, description, salary_range, location_type, region_restriction, category_id, posted_at, created_by, source_id, sources(name), job_categories(name), job_skills(skills(name))",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (params.status) query = query.eq("status", params.status);
  if (params.q) query = query.or(`title.ilike.%${params.q}%,company_name.ilike.%${params.q}%`);
  if (params.missing === "1") query = query.eq("description", "");
  if (params.tab === "employer") query = query.not("created_by", "is", null);
  if (params.tab === "feed") query = query.not("source_id", "is", null);
  if (params.tab === "flagged") query = query.eq("status", "flagged");

  const [
    { data: jobs },
    { count: pendingCount },
    { count: expiredCount },
    { count: scamReportCount },
    { count: unclearCount },
    { count: allCount },
    { count: employerCount },
    { count: feedCount },
    { count: flaggedCount },
    { data: duplicateCandidates },
  ] = await Promise.all([
    query,
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "expired"),
    supabase
      .from("reports")
      .select("*", { count: "exact", head: true })
      .eq("entity_type", "job")
      .eq("status", "open"),
    supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending_review")
      .is("region_restriction", null),
    supabase.from("jobs").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }).not("created_by", "is", null),
    supabase.from("jobs").select("*", { count: "exact", head: true }).not("source_id", "is", null),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "flagged"),
    supabase.rpc("find_duplicate_candidates"),
  ]);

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
    salary_range: string | null;
    location_type: string;
    region_restriction: string | null;
    category_id: string | null;
    posted_at: string;
    created_by: string | null;
    source_id: string | null;
    sources: { name: string } | { name: string }[] | null;
    job_categories: { name: string } | { name: string }[] | null;
    job_skills: ({ skills: { name: string } | { name: string }[] | null } | null)[] | null;
  };

  const rows: ManageJobRow[] = ((jobs ?? []) as unknown as JoinedManageJob[]).map((j) => {
    const source = Array.isArray(j.sources) ? j.sources[0] : j.sources;
    const category = Array.isArray(j.job_categories) ? j.job_categories[0] : j.job_categories;
    const skillNames = (j.job_skills ?? [])
      .map((js) => {
        if (!js?.skills) return null;
        return Array.isArray(js.skills) ? (js.skills[0]?.name ?? null) : js.skills.name;
      })
      .filter((n): n is string => !!n);
    return {
      id: j.id,
      title: j.title,
      company_name: j.company_name,
      status: j.status,
      description: j.description,
      salary_range: j.salary_range,
      location_type: j.location_type,
      region_restriction: j.region_restriction,
      category_id: j.category_id,
      posted_at: j.posted_at,
      sourceName: source?.name ?? null,
      postedByEmployer: !!j.created_by,
      categoryName: category?.name ?? null,
      skills: skillNames,
      duplicateOf: duplicateMap.get(j.id) ?? null,
    };
  });

  const stats = [
    { value: pendingCount ?? 0, label: "Waiting for review", filled: true },
    { value: duplicateCandidates?.length ?? 0, label: "Possible duplicates" },
    { value: unclearCount ?? 0, label: "Remote scope unclear" },
    { value: expiredCount ?? 0, label: "Dead or expired links" },
    { value: scamReportCount ?? 0, label: "Scam reports" },
  ];

  const tabCounts: Record<string, number> = {
    "": allCount ?? 0,
    employer: employerCount ?? 0,
    feed: feedCount ?? 0,
    flagged: flaggedCount ?? 0,
  };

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
        <Link
          href="/manage/new"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          + Add job
        </Link>
      </div>

      <form
        method="get"
        className="mt-4 flex flex-col gap-3 rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm sm:flex-row sm:items-end"
      >
        <input type="hidden" name="tab" value={params.tab ?? ""} />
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
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-foreground/70">
          <input type="checkbox" name="missing" value="1" defaultChecked={params.missing === "1"} />
          Missing description only
        </label>
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Filter
        </button>
      </form>

      <div className="mt-6">
        <ManageTable jobs={rows} />
      </div>
    </div>
  );
}
