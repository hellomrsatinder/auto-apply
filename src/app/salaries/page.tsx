import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "Remote salaries by role and region",
  description: "A preview of salary insights by role and region.",
};

export const revalidate = 60;

const REGIONS = [
  { key: "us", label: "US only", salaryMult: 1.22, countMult: 0.39 },
  { key: "anywhere", label: "Anywhere", salaryMult: 1.0, countMult: 1.0 },
  { key: "europe", label: "Europe", salaryMult: 0.79, countMult: 0.62 },
  { key: "latam", label: "Latin America", salaryMult: 0.61, countMult: 0.27 },
  { key: "apac", label: "Asia-Pacific", salaryMult: 0.48, countMult: 0.45 },
];

function seed(name: string) {
  return [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
}

function sampleFor(categoryName: string) {
  const s = seed(categoryName);
  const anywhereMedian = 90_000 + (s % 12) * 5_000;
  const anywhereJobs = 1_400 + (s % 9) * 220;
  const top10 = Math.round((anywhereMedian * 1.65) / 5_000) * 5_000;
  return {
    anywhereMedian,
    top10,
    regions: REGIONS.map((r) => ({
      ...r,
      median: Math.round((anywhereMedian * r.salaryMult) / 1_000) * 1_000,
      jobs: Math.max(40, Math.round(anywhereJobs * r.countMult)),
    })),
  };
}

export default async function SalariesPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, { count: activeCount }, { count: withSalaryCount }] = await Promise.all([
    supabase.from("job_categories").select("id,name").order("name"),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .not("salary_range", "is", null),
  ]);

  const selected = (categories ?? []).find((c) => c.id === params.role) ?? categories?.[0];
  const sample = selected ? sampleFor(selected.name) : null;
  const salaryShownPct = activeCount ? Math.round(((withSalaryCount ?? 0) / activeCount) * 100) : 0;
  const maxJobs = sample ? Math.max(...sample.regions.map((r) => r.jobs)) : 1;
  const maxMedian = sample ? Math.max(...sample.regions.map((r) => r.median)) : 1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <nav className="text-sm text-foreground/50">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>{" "}
        › <span className="text-foreground/70">Salaries</span>
      </nav>
      <span className="mt-2 inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
        Preview — not live yet
      </span>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Remote salaries by role and region</h1>
      <p className="mt-2 max-w-2xl text-sm text-foreground/60">
        A preview of what salary insights could look like once we have enough consistently-tagged
        salary data to report real numbers. The figures below are samples, not a live calculation.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {(categories ?? []).map((cat) => (
          <Link
            key={cat.id}
            href={`/salaries?role=${cat.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              selected?.id === cat.id
                ? "bg-accent text-white"
                : "border border-black/10 text-foreground/70 hover:bg-black/[0.03]"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {sample && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <p className="text-xs text-foreground/50">Median, open to anywhere (sample)</p>
              <p className="mt-2 text-2xl font-bold tracking-tight">${Math.round(sample.anywhereMedian / 1000)}k</p>
              <p className="mt-1 text-xs text-foreground/40">per year, before tax</p>
            </div>
            <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <p className="text-xs text-foreground/50">Top 10% of jobs (sample)</p>
              <p className="mt-2 text-2xl font-bold tracking-tight">${Math.round(sample.top10 / 1000)}k+</p>
              <p className="mt-1 text-xs text-foreground/40">per year</p>
            </div>
            <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <p className="text-xs text-foreground/50">Jobs with salary shown</p>
              <p className="mt-2 text-2xl font-bold tracking-tight">{salaryShownPct}%</p>
              <p className="mt-1 text-xs text-foreground/40">of active jobs today</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold tracking-tight">
              Median advertised salary by region (sample): {selected?.name}
            </h2>
            <div className="mt-4 flex flex-col gap-3">
              {sample.regions.map((r) => (
                <div key={r.key} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0 text-foreground/70">{r.label}</span>
                  <div className="h-3 flex-1 rounded-full bg-black/[0.04]">
                    <div
                      className="h-3 rounded-full bg-accent"
                      style={{ width: `${Math.max(8, (r.median / maxMedian) * 100)}%` }}
                    />
                  </div>
                  <span className="w-14 shrink-0 text-right font-medium">${Math.round(r.median / 1000)}k</span>
                </div>
              ))}
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
                    <th className="pb-2 font-medium">Region open to</th>
                    <th className="pb-2 font-medium">Median</th>
                    <th className="pb-2 font-medium">Jobs counted</th>
                  </tr>
                </thead>
                <tbody>
                  {sample.regions.map((r) => (
                    <tr key={r.key} className="border-b border-black/[0.04]">
                      <td className="py-2 text-accent">{r.label}</td>
                      <td className="py-2">${Math.round(r.median / 1000)}k</td>
                      <td className="py-2">{r.jobs.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-foreground/40">
              Sample figures for design — not a real calculation yet.
            </p>
          </div>
        </>
      )}

      <div className="mt-8">
        <AdSlot slot="salaries-page" />
      </div>

      <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold tracking-tight">How this would work</h2>
        <p className="mt-2 text-sm text-foreground/60">
          The idea: take the midpoint of the salary range on every live job from the last 90 days,
          convert it to one currency, and report the median — leaving out jobs with no range. Today only{" "}
          {salaryShownPct}% of active jobs list a salary, ranges aren&apos;t tagged as hourly vs.
          annual, and we don&apos;t convert currencies yet, so there isn&apos;t enough consistent data
          to calculate this for real. The numbers above are sample figures to show what it would look
          like once there is.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-accent p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">See jobs at or above your target pay</h2>
          <p className="mt-1 text-sm text-white/70">
            {salaryShownPct}% of active jobs show a salary range — sorted highest first.
          </p>
        </div>
        <Link
          href="/jobs?sort=salary"
          className="inline-block shrink-0 rounded-full bg-white px-5 py-2.5 text-center text-sm font-semibold text-accent"
        >
          Browse jobs
        </Link>
      </div>
    </div>
  );
}
