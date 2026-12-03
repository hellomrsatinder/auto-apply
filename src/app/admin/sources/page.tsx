import { createAdminClient } from "@/lib/supabase/admin";
import { AddSourceForm, SourceRowActions } from "./SourceControls";

export const metadata = { title: "Admin · Sources" };

const STATUS_COLOR: Record<string, string> = {
  healthy: "bg-success-bg text-success-foreground",
  degraded: "bg-warning-bg text-warning-foreground",
  down: "bg-danger-bg text-danger-foreground",
};

export default async function SourcesPage() {
  const supabase = createAdminClient();
  const { data: sources } = await supabase
    .from("sources")
    .select("id, name, type, base_url, is_active, last_run_at, status, last_error, last_run_stats")
    .order("name");

  const rows = sources ?? [];
  const totalFetched = rows.reduce((sum, s) => sum + (s.last_run_stats?.fetched ?? 0), 0);
  const totalSkipped = rows.reduce((sum, s) => sum + (s.last_run_stats?.skipped ?? 0), 0);
  const unhealthy = rows.filter((s) => s.status !== "healthy").length;

  return (
    <div>
      <p className="text-sm text-foreground/50">Overview / Job sources</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Job sources</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Each source&apos;s status reflects its last run: healthy (items ingested), degraded (feed
        loaded but returned nothing), or down (fetch/parse failed).
      </p>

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
                  {s.name}
                  {!s.is_active && <span className="ml-2 text-xs text-foreground/40">(inactive)</span>}
                </p>
                <p className="text-foreground/60">
                  {s.type === "rss" ? "Official RSS feed" : s.type === "api" ? "Official API" : "Scraper"} · {s.base_url}
                </p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLOR[s.status] ?? "bg-slate-100 text-slate-600"}`}>
                {s.status}
              </span>
            </div>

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
              <SourceRowActions sourceId={s.id} isActive={s.is_active} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t border-black/[0.06] pt-6">
        <h3 className="font-medium">Add a source</h3>
        <div className="mt-3">
          <AddSourceForm />
        </div>
      </div>
    </div>
  );
}
