import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "Companies hiring remotely",
  description: "Browse companies with open remote roles right now.",
};

export const revalidate = 60;

const PAGE_SIZE = 20;

const AVATAR_COLORS = ["bg-accent", "bg-emerald-600", "bg-sky-600", "bg-amber-700", "bg-slate-900", "bg-teal-600"];

function avatarColor(name: string) {
  const sum = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function isWorldwideRegion(region: string | null) {
  if (!region) return true;
  const r = region.toLowerCase();
  return r.includes("worldwide") || r.includes("anywhere") || r.includes("global");
}

function hiresLabel(regions: (string | null)[]) {
  if (regions.every(isWorldwideRegion)) return "Hires: Worldwide";
  const distinct = [...new Set(regions.filter((r) => !isWorldwideRegion(r)))] as string[];
  if (distinct.length === 0) return "Hires: Worldwide";
  if (distinct.length <= 2) return `Hires: ${distinct.join(", ")}`;
  return "Hires: Multiple regions";
}

function teamSizeLabel(teamSize: string | null) {
  if (!teamSize) return null;
  return `${teamSize.replace("-", "–")} people`;
}

function industryLabel(industry: string | null) {
  if (!industry) return null;
  return industry.replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; limit?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, jobsQuery] = await Promise.all([
    supabase.from("job_categories").select("id,name").order("name"),
    (() => {
      let q = supabase
        .from("jobs")
        .select("company_id, category_id, region_restriction")
        .eq("status", "active")
        .not("company_id", "is", null);
      if (params.category) q = q.eq("category_id", params.category);
      return q.limit(5000);
    })(),
  ]);

  const activeJobs = jobsQuery.data ?? [];

  const byCompany = new Map<string, { count: number; regions: (string | null)[] }>();
  for (const j of activeJobs) {
    const entry = byCompany.get(j.company_id!) ?? { count: 0, regions: [] };
    entry.count += 1;
    entry.regions.push(j.region_restriction);
    byCompany.set(j.company_id!, entry);
  }

  const companyIds = [...byCompany.keys()];
  const displayLimit = Math.max(PAGE_SIZE, Number(params.limit) || PAGE_SIZE);

  let companiesData: {
    id: string;
    name: string;
    industry: string | null;
    team_size: string | null;
    verification_status: string;
  }[] = [];

  if (companyIds.length > 0) {
    let companyQuery = supabase
      .from("companies")
      .select("id, name, industry, team_size, verification_status")
      .in("id", companyIds);
    if (params.q) companyQuery = companyQuery.ilike("name", `%${params.q}%`);
    const { data } = await companyQuery;
    companiesData = data ?? [];
  }

  const companies = companiesData
    .map((c) => ({ ...c, jobCount: byCompany.get(c.id)?.count ?? 0, regions: byCompany.get(c.id)?.regions ?? [] }))
    .sort((a, b) => b.jobCount - a.jobCount);

  const totalCount = companies.length;
  const visible = companies.slice(0, displayLimit);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav className="text-sm text-foreground/50">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>{" "}
        › <span className="text-foreground/70">Companies</span>
      </nav>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Companies hiring remotely</h1>
      <p className="mt-2 text-sm text-foreground/60">
        {totalCount} compan{totalCount === 1 ? "y has" : "ies have"} open remote roles right now.
      </p>

      <form className="mt-5 flex max-w-md gap-2">
        <input
          type="text"
          name="q"
          defaultValue={params.q}
          placeholder="Search by company name"
          className="flex-1 rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          Search
        </button>
      </form>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href="/companies"
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            !params.category ? "bg-accent text-white" : "border border-black/10 text-foreground/70 hover:bg-black/[0.03]"
          }`}
        >
          All
        </Link>
        {(categories ?? []).map((cat) => (
          <Link
            key={cat.id}
            href={`/companies?category=${cat.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              params.category === cat.id
                ? "bg-accent text-white"
                : "border border-black/10 text-foreground/70 hover:bg-black/[0.03]"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-sm text-foreground/60">
          No companies match that search right now.{" "}
          <Link href="/companies" className="font-medium text-accent hover:underline">
            Clear filters
          </Link>
          .
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((c) => {
            const meta = [industryLabel(c.industry), teamSizeLabel(c.team_size)].filter(Boolean).join(" · ");
            return (
              <div
                key={c.id}
                className="animate-fade-in-up flex flex-col rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(c.name)}`}
                >
                  {initials(c.name)}
                </span>
                <p className="mt-2.5 font-medium">{c.name}</p>
                {meta && <p className="mt-0.5 text-sm text-foreground/60">{meta}</p>}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.verification_status === "verified" && (
                    <span className="rounded-full bg-success-bg px-2 py-0.5 text-xs font-medium text-success-foreground">
                      ✓ Verified
                    </span>
                  )}
                  <span className="rounded-full bg-black/[0.04] px-2 py-0.5 text-xs font-medium text-foreground/60">
                    {hiresLabel(c.regions)}
                  </span>
                </div>
                <Link
                  href={`/jobs?q=${encodeURIComponent(c.name)}`}
                  className="mt-3 text-sm font-medium text-accent hover:underline"
                >
                  {c.jobCount} open job{c.jobCount === 1 ? "" : "s"} →
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {totalCount > displayLimit && (
        <div className="mt-6 text-center">
          <Link
            href={`/companies?${new URLSearchParams(
              Object.entries({ ...params, limit: String(displayLimit + PAGE_SIZE) }).filter(
                (entry): entry is [string, string] => entry[1] !== undefined
              )
            ).toString()}`}
            className="inline-block rounded-full border border-black/10 px-5 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
          >
            Show more companies
          </Link>
        </div>
      )}

      <div className="mt-8">
        <AdSlot slot="companies-directory" />
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-accent p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">Is your company hiring remotely?</h2>
          <p className="mt-1 text-sm text-white/70">
            Employer sign-up isn&apos;t self-serve yet — email us and we&apos;ll get your roles listed.
          </p>
        </div>
        <Link
          href="/signup?as=hiring"
          className="inline-block shrink-0 rounded-full bg-white px-5 py-2.5 text-center text-sm font-semibold text-accent"
        >
          Get in touch
        </Link>
      </div>
    </div>
  );
}
