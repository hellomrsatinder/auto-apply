import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { AddSourceForm, RunAllButton, SourceRowActions } from "./SourceControls";

export const metadata = { title: "Admin · Job sources" };
// "Run now"/"Run all now" on this page call the scraper directly via a
// Server Action, which has its own function duration limit separate
// from the cron route's - needs the same ceiling for a slow source
// (e.g. LinkedIn via Apify) to have a chance of finishing.
export const maxDuration = 60;

const STATUS_COLOR: Record<string, string> = {
  healthy: "bg-success-bg text-success-foreground",
  degraded: "bg-warning-bg text-warning-foreground",
  down: "bg-danger-bg text-danger-foreground",
};

const SOURCE_NOTE: Record<string, string> = {
  rss: "Public feed, link back required",
  api: "API terms accepted",
  scrape: "Careers-page scraper, respect robots.txt",
};

export default async function SourcesPage() {
  const supabase = createAdminClient();
  const { data: sources } = await supabase
    .from("sources")
    .select("id, name, type, base_url, is_active, last_run_at, status, last_error, last_run_stats")
    .order("name");

  const { data: recentRuns } = await supabase
    .from("source_runs")
    .select("id, source_id, fetched, inserted, updated, skipped, error, duration_ms, created_at, sources(name)")
    .order("created_at", { ascending: false })
    .limit(10);

  const { data: jobCounts } = await supabase.from("jobs").select("source_id").not("source_id", "is", null);
  const scrapedCountBySource = new Map<string, number>();
  for (const j of jobCounts ?? []) {
    scrapedCountBySource.set(j.source_id!, (scrapedCountBySource.get(j.source_id!) ?? 0) + 1);
  }

  const rows = sources ?? [];
  const totalFetched = rows.reduce((sum, s) => sum + (s.last_run_stats?.fetched ?? 0), 0);
  const totalSkipped = rows.reduce((sum, s) => sum + (s.last_run_stats?.skipped ?? 0), 0);
  const problemSources = rows.filter((s) => s.status !== "healthy" || s.last_error);
  const unhealthy = problemSources.length;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-foreground/50">Overview / Job sources</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Job sources</h1>
          <p className="mt-1 text-sm text-foreground/60">
            Each source&apos;s status reflects its last run: healthy (items ingested), degraded
            (feed loaded but returned nothing), or down (fetch/parse failed).
          </p>
        </div>
        <div className="flex gap-2">
          <RunAllButton />
          <AddSourceForm />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-accent p-4 text-white shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{rows.length}</p>
          <p className="text-sm text-white/80">Sources connected</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{totalFetched}</p>
          <p className="text-sm text-foreground/60">Jobs fetched, last run</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{totalSkipped}</p>
          <p className="text-sm text-foreground/60">Skipped as duplicates</p>
        </div>
        <div className={`rounded-xl p-4 shadow-sm ${unhealthy > 0 ? "bg-warning-bg" : "border border-black/[0.06] bg-white"}`}>
          <p className={`text-2xl font-semibold tracking-tight ${unhealthy > 0 ? "text-warning-foreground" : ""}`}>{unhealthy}</p>
          <p className={`text-sm ${unhealthy > 0 ? "text-warning-foreground" : "text-foreground/60"}`}>Need attention</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {rows.map((s) => (
          <div
            key={s.id}
            className={`flex flex-col gap-3 rounded-xl border bg-white p-4 text-sm shadow-sm ${
              s.status === "down" ? "border-danger-foreground/30" : s.status === "degraded" ? "border-warning-foreground/30" : "border-black/[0.06]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 break-words">
                <p className="font-medium">
                  <Link href={`/admin/sources/${s.id}`} className="hover:text-accent hover:underline">
                    {s.name}
                  </Link>
                  {!s.is_active && <span className="ml-2 text-xs text-foreground/40">(inactive)</span>}
                </p>
                <p className="text-foreground/60">
                  {s.type === "rss" ? "Official RSS feed" : s.type === "api" ? "Official API" : "Scraper"} · {s.base_url}
                </p>
                <p className="mt-0.5 text-xs text-foreground/50">{scrapedCountBySource.get(s.id) ?? 0} jobs scraped total</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLOR[s.status] ?? "bg-slate-100 text-slate-600"}`}>
                {s.status}
              </span>
            </div>

            <p className="flex items-center gap-1.5 rounded-md bg-success-bg px-2.5 py-1.5 text-xs text-success-foreground">
              <span>○</span> Allowed: {SOURCE_NOTE[s.type]}
            </p>

            {s.last_run_stats && (
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: "Fetched", value: s.last_run_stats.fetched },
                  { label: "New", value: s.last_run_stats.inserted },
                  { label: "Duplicates", value: s.last_run_stats.skipped },
                  { label: "Updated", value: s.last_run_stats.updated },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg bg-background p-2">
                    <p className="text-base font-semibold">{stat.value}</p>
                    <p className="text-xs text-foreground/50">{stat.label}</p>
                  </div>
                ))}
              </div>
            )}
            {s.last_error && <p className="text-xs text-danger-foreground">{s.last_error}</p>}

            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-foreground/50">
                Last run {s.last_run_at ? new Date(s.last_run_at).toLocaleString() : "never"}
              </p>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/sources/${s.id}`}
                  className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
                >
                  Manage
                </Link>
                <SourceRowActions sourceId={s.id} isActive={s.is_active} />
              </div>
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-foreground/60">No sources connected yet.</p>}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">Sources with problems</h2>
          <p className="mt-1 text-sm text-foreground/60">
            Usually the feed or site layout changed and the source needs a look.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-foreground/40">
                  <th className="pb-2 pr-3 font-medium">Source</th>
                  <th className="pb-2 pr-3 font-medium">Problem</th>
                  <th className="pb-2 pr-3 font-medium">Since</th>
                  <th className="pb-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {problemSources.map((s) => (
                  <tr key={s.id} className="border-t border-black/[0.04]">
                    <td className="py-2.5 pr-3 font-medium">{s.name}</td>
                    <td className="py-2.5 pr-3 text-foreground/70">{s.last_error ?? "Feed returned no items"}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-foreground/50">
                      {s.last_run_at ? new Date(s.last_run_at).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-2.5">
                      <SourceRowActions sourceId={s.id} isActive={s.is_active} />
                    </td>
                  </tr>
                ))}
                {problemSources.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-foreground/60">
                      No problems right now.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">Freshness</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span>Expire jobs automatically</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">Not automated yet</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Check apply links for dead links</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">Not automated yet</span>
            </div>
            <div className="flex items-center justify-between">
              <span>New feed jobs go to the review queue first</span>
              <span className="rounded-full bg-success-bg px-2 py-0.5 text-xs font-medium text-success-foreground">On</span>
            </div>
          </div>
          <p className="mt-4 rounded-md bg-accent-soft p-3 text-xs text-accent">
            Every feed job links back to its original posting. This can&apos;t be switched off.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold tracking-tight">Recent runs</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-foreground/40">
                <th className="pb-2 pr-3 font-medium">Time</th>
                <th className="pb-2 pr-3 font-medium">Source</th>
                <th className="pb-2 pr-3 font-medium">Fetched</th>
                <th className="pb-2 pr-3 font-medium">New</th>
                <th className="pb-2 pr-3 font-medium">Duplicates</th>
                <th className="pb-2 pr-3 font-medium">Errors</th>
                <th className="pb-2 font-medium">Took</th>
              </tr>
            </thead>
            <tbody>
              {(recentRuns ?? []).map((run) => {
                const source = Array.isArray(run.sources) ? run.sources[0] : run.sources;
                return (
                  <tr key={run.id} className="border-t border-black/[0.04]">
                    <td className="py-2.5 pr-3 whitespace-nowrap text-foreground/70">
                      {new Date(run.created_at).toLocaleTimeString()}
                    </td>
                    <td className="py-2.5 pr-3 font-medium">{source?.name ?? "—"}</td>
                    <td className="py-2.5 pr-3">{run.fetched}</td>
                    <td className="py-2.5 pr-3">{run.inserted}</td>
                    <td className="py-2.5 pr-3">{run.skipped}</td>
                    <td className={`py-2.5 pr-3 ${run.error ? "text-danger-foreground" : "text-success-foreground"}`}>{run.error ? 1 : 0}</td>
                    <td className="py-2.5">{(run.duration_ms / 1000).toFixed(1)} s</td>
                  </tr>
                );
              })}
              {(recentRuns ?? []).length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-foreground/60">
                    No runs logged yet — use &quot;Run now&quot; above to log one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
