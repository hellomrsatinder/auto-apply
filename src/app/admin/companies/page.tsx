import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = { title: "Admin · Companies" };

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const supabase = createAdminClient();

  let query = supabase
    .from("companies")
    .select("id, name, industry, team_size, verification_status, enriched_at, recruiter_contacts(id)")
    .order("name");
  if (q) query = query.ilike("name", `%${q}%`);

  const { data: companies } = await query;

  return (
    <div>
      <p className="text-sm text-foreground/50">Overview / Companies</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Companies</h1>
      <p className="mt-1 text-sm text-foreground/60">
        One row per employer seen across scraped and manually-posted jobs. Add industry, team size, a career page
        link or a hiring contact here when a provider couldn&apos;t find it - it applies to every job from that
        company.
      </p>

      <form method="get" className="mt-4 flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search companies"
          className="w-full max-w-xs rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Search
        </button>
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl border border-black/[0.06] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="py-3 pr-4 font-medium">Industry</th>
              <th className="py-3 pr-4 font-medium">Team size</th>
              <th className="py-3 pr-4 font-medium">Contacts</th>
              <th className="py-3 pr-4 font-medium">Verification</th>
              <th className="py-3 pr-4 font-medium">Enrichment</th>
              <th className="py-3 pr-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(companies ?? []).map((c) => (
              <tr key={c.id} className="border-b border-black/[0.04] last:border-b-0 hover:bg-surface">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="py-3 pr-4 text-foreground/70">{c.industry ?? <span className="text-foreground/40">—</span>}</td>
                <td className="py-3 pr-4 text-foreground/70">{c.team_size ?? <span className="text-foreground/40">—</span>}</td>
                <td className="py-3 pr-4 text-foreground/70">{c.recruiter_contacts?.length ?? 0}</td>
                <td className="py-3 pr-4 capitalize text-foreground/70">{c.verification_status}</td>
                <td className="py-3 pr-4 text-foreground/70">
                  {c.enriched_at ? new Date(c.enriched_at).toLocaleDateString() : <span className="text-foreground/40">Not run yet</span>}
                </td>
                <td className="py-3 pr-4">
                  <Link
                    href={`/admin/companies/${c.id}`}
                    className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {(companies ?? []).length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-foreground/60">
                  No companies yet - they&apos;re created automatically as jobs are scraped or posted.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
