import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";

export const metadata = { title: "Salary insights" };

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export default async function SalaryPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/salary");
  if (role !== "job_seeker") redirect("/dashboard");

  const { category: categoryId } = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, { data: percentiles }, { data: jobs }] = await Promise.all([
    supabase.from("job_categories").select("id, name").order("name"),
    supabase.rpc("salary_percentiles", { p_category_id: categoryId ?? null }).maybeSingle(),
    supabase.from("jobs").select("category_id, salary_min_cents, salary_max_cents").eq("status", "active").not("salary_min_cents", "is", null).not("salary_max_cents", "is", null),
  ]);

  const grouped = new Map<string, number[]>();
  for (const j of jobs ?? []) {
    if (!j.category_id) continue;
    const mid = (j.salary_min_cents! + j.salary_max_cents!) / 2;
    grouped.set(j.category_id, [...(grouped.get(j.category_id) ?? []), mid]);
  }
  const byCategory = [...grouped.entries()]
    .map(([catId, values]) => ({
      name: (categories ?? []).find((c) => c.id === catId)?.name ?? "Other",
      median: median(values) ?? 0,
      count: values.length,
    }))
    .filter((c) => c.count >= 2)
    .sort((a, b) => b.median - a.median)
    .slice(0, 10);

  const maxMedian = Math.max(...byCategory.map((c) => c.median), 1);
  const p = percentiles as { p10: number; p25: number; p50: number; p75: number; p90: number; sample_size: number } | null;
  const fmt = (cents: number) => `$${Math.round(cents / 100).toLocaleString()}`;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Salary insights</h1>
      <p className="mt-1 text-sm text-foreground/60">Based on structured salary data from active postings.</p>

      <form className="mt-4 flex gap-2" action="/dashboard/salary">
        <select name="category" defaultValue={categoryId ?? ""} className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm">
          <option value="">All categories</option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-md border border-black/10 px-3 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]">
          Apply
        </button>
      </form>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">Percentiles</h2>
          {!p || p.sample_size < 3 ? (
            <p className="mt-3 text-sm text-foreground/60">Not enough structured salary data yet for this filter.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {[
                { label: "10th percentile", value: p.p10 },
                { label: "25th percentile", value: p.p25 },
                { label: "Median", value: p.p50 },
                { label: "75th percentile", value: p.p75 },
                { label: "90th percentile", value: p.p90 },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3">
                  <span className="w-32 shrink-0 text-xs text-foreground/50">{row.label}</span>
                  <div className="h-2 flex-1 rounded-full bg-background">
                    <div className="h-2 rounded-full bg-accent" style={{ width: `${(row.value / p.p90) * 100}%` }} />
                  </div>
                  <span className="w-20 shrink-0 text-right text-sm font-medium">{fmt(row.value)}</span>
                </div>
              ))}
              <p className="text-xs text-foreground/40">Based on {p.sample_size} postings.</p>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">Median by category</h2>
          {byCategory.length === 0 ? (
            <p className="mt-3 text-sm text-foreground/60">Not enough data yet.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {byCategory.map((c) => (
                <div key={c.name} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate text-xs text-foreground/50">{c.name}</span>
                  <div className="h-2 flex-1 rounded-full bg-background">
                    <div className="h-2 rounded-full bg-accent" style={{ width: `${(c.median / maxMedian) * 100}%` }} />
                  </div>
                  <span className="w-20 shrink-0 text-right text-sm font-medium">{fmt(c.median)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
