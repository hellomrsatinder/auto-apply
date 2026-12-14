import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import DeleteCompanyButton from "./DeleteCompanyButton";
import EditCompanyButton from "./EditCompanyButton";
import EnrichCompanyButton from "./EnrichCompanyButton";
import EnrichPendingButton from "./EnrichPendingButton";
import FindHiringContactsButton from "./FindHiringContactsButton";

export const metadata = { title: "Admin · Companies" };

const PAGE_SIZE = 50;

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; country?: string; industry?: string; enriched?: string; page?: string }>;
}) {
  const { q, country, industry, enriched, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const supabase = createAdminClient();

  let query = supabase
    .from("companies")
    .select(
      "id, name, website, career_page_url, linkedin_url, country, industry, team_size, verification_status, enriched_at, recruiter_contacts(name, email)",
      { count: "exact" },
    )
    .order("name")
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (q) query = query.ilike("name", `%${q}%`);
  if (country) query = query.eq("country", country);
  if (industry) query = query.eq("industry", industry);
  if (enriched === "1") query = query.not("enriched_at", "is", null);
  if (enriched === "0") query = query.is("enriched_at", null);

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [
    { data: companies, count: filteredCount },
    { data: countryRows },
    { data: industryRows },
    { count: totalCount },
    { count: newThisWeekCount },
    { count: enrichedCount },
    { data: contactRows },
  ] = await Promise.all([
    query,
    supabase.from("companies").select("country").not("country", "is", null).limit(1000),
    supabase.from("companies").select("industry").not("industry", "is", null).limit(1000),
    supabase.from("companies").select("*", { count: "exact", head: true }),
    supabase.from("companies").select("*", { count: "exact", head: true }).gte("created_at", weekAgo.toISOString()),
    supabase.from("companies").select("*", { count: "exact", head: true }).not("enriched_at", "is", null),
    supabase.from("recruiter_contacts").select("company_id").limit(5000),
  ]);

  const countries = [...new Set((countryRows ?? []).map((r) => r.country).filter((c): c is string => !!c))].sort();
  const industries = [...new Set((industryRows ?? []).map((r) => r.industry).filter((i): i is string => !!i))].sort();

  const companiesWithContact = new Set((contactRows ?? []).map((r) => r.company_id));
  const missingContactCount = Math.max((totalCount ?? 0) - companiesWithContact.size, 0);

  const stats = [
    { value: String(totalCount ?? 0), label: "Total companies", filled: true },
    { value: String(newThisWeekCount ?? 0), label: "New this week" },
    { value: String(enrichedCount ?? 0), label: "Enriched" },
    { value: String(missingContactCount), label: "Missing hiring contact" },
  ];

  const totalPages = Math.max(1, Math.ceil((filteredCount ?? 0) / PAGE_SIZE));
  const qs = (overrides: Record<string, string | undefined>) => {
    const merged = { q, country, industry, enriched, page: String(page), ...overrides };
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/admin/companies?${s}` : "/admin/companies";
  };

  type CompanyRow = {
    id: string;
    name: string;
    website: string | null;
    career_page_url: string | null;
    linkedin_url: string | null;
    country: string | null;
    industry: string | null;
    team_size: string | null;
    verification_status: string;
    enriched_at: string | null;
    recruiter_contacts: { name: string | null; email: string | null }[] | null;
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-foreground/50">Overview / Companies</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Companies</h1>
          <p className="mt-1 text-sm text-foreground/60">
            One row per employer seen across scraped and manually-posted jobs. Add a hiring contact, career page or
            other details here when a provider couldn&apos;t find them - it applies to every job from that company.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <EnrichPendingButton pendingCount={Math.max((totalCount ?? 0) - (enrichedCount ?? 0), 0)} />
          <FindHiringContactsButton pendingCount={missingContactCount} />
          <Link
            href="/admin/companies/new"
            className="shrink-0 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            + Add company
          </Link>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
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

      <form method="get" className="mt-4 flex flex-wrap items-end gap-2">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search companies"
          className="w-full max-w-xs rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
        <select
          name="country"
          defaultValue={country ?? ""}
          className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          name="industry"
          defaultValue={industry ?? ""}
          className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          <option value="">All industries</option>
          {industries.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
        <select
          name="enriched"
          defaultValue={enriched ?? ""}
          className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          <option value="">Enriched - any</option>
          <option value="1">Enriched</option>
          <option value="0">Not enriched</option>
        </select>
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Apply filters
        </button>
        {(q || country || industry || enriched) && (
          <Link href="/admin/companies" className="text-sm text-foreground/60 hover:text-accent">
            Clear
          </Link>
        )}
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl border border-black/[0.06] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="py-3 pr-4 font-medium">Website</th>
              <th className="py-3 pr-4 font-medium">Career page</th>
              <th className="py-3 pr-4 font-medium">LinkedIn</th>
              <th className="py-3 pr-4 font-medium">Hiring person</th>
              <th className="py-3 pr-4 font-medium">Email</th>
              <th className="py-3 pr-4 font-medium">Country</th>
              <th className="py-3 pr-4 font-medium">Industry</th>
              <th className="py-3 pr-4 font-medium">Team size</th>
              <th className="py-3 pr-4 font-medium">Enrichment</th>
              <th className="py-3 pr-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {((companies ?? []) as CompanyRow[]).map((c) => {
              const contact = (c.recruiter_contacts ?? [])[0] ?? null;
              return (
                <tr key={c.id} className="border-b border-black/[0.04] last:border-b-0 hover:bg-surface">
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/admin/companies/${c.id}`} className="hover:text-accent hover:underline">
                      {c.name}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">
                    {c.website ? (
                      <a href={c.website} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                        View ↗
                      </a>
                    ) : (
                      <span className="text-foreground/40">—</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {c.career_page_url ? (
                      <a href={c.career_page_url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                        View ↗
                      </a>
                    ) : (
                      <span className="text-foreground/40">—</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {c.linkedin_url ? (
                      <a href={c.linkedin_url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                        View ↗
                      </a>
                    ) : (
                      <span className="text-foreground/40">—</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-foreground/70">{contact?.name ?? <span className="text-foreground/40">—</span>}</td>
                  <td className="py-3 pr-4">
                    {contact?.email ? (
                      <a href={`mailto:${contact.email}`} className="text-accent hover:underline">
                        {contact.email}
                      </a>
                    ) : (
                      <span className="text-foreground/40">—</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-foreground/70">{c.country ?? <span className="text-foreground/40">—</span>}</td>
                  <td className="py-3 pr-4 text-foreground/70">{c.industry ?? <span className="text-foreground/40">—</span>}</td>
                  <td className="py-3 pr-4 text-foreground/70">{c.team_size ?? <span className="text-foreground/40">—</span>}</td>
                  <td className="py-3 pr-4 text-foreground/70">
                    {c.enriched_at ? new Date(c.enriched_at).toLocaleDateString() : <span className="text-foreground/40">Not run yet</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-1.5">
                      <EditCompanyButton company={c} />
                      <EnrichCompanyButton id={c.id} />
                      <Link
                        href={`/admin/companies/${c.id}`}
                        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
                      >
                        View
                      </Link>
                      <DeleteCompanyButton id={c.id} name={c.name} />
                    </div>
                  </td>
                </tr>
              );
            })}
            {(companies ?? []).length === 0 && (
              <tr>
                <td colSpan={11} className="px-4 py-8 text-center text-sm text-foreground/60">
                  No companies match those filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-foreground/60">
          <p>
            Page {page} of {totalPages} · {filteredCount ?? 0} companies
          </p>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={qs({ page: String(page - 1) })} className="rounded-md border border-black/10 px-3 py-1.5 transition-colors hover:bg-black/[0.03]">
                ← Previous
              </Link>
            ) : (
              <span className="rounded-md border border-black/5 px-3 py-1.5 text-foreground/30">← Previous</span>
            )}
            {page < totalPages ? (
              <Link href={qs({ page: String(page + 1) })} className="rounded-md border border-black/10 px-3 py-1.5 transition-colors hover:bg-black/[0.03]">
                Next →
              </Link>
            ) : (
              <span className="rounded-md border border-black/5 px-3 py-1.5 text-foreground/30">Next →</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
