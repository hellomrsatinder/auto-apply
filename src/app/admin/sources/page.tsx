import { createAdminClient } from "@/lib/supabase/admin";
import { AddSourceForm, SourceRowActions } from "./SourceControls";

export const metadata = { title: "Admin · Sources" };

const STATUS_COLOR: Record<string, string> = {
  healthy: "text-green-600",
  degraded: "text-amber-600",
  down: "text-red-600",
};

export default async function SourcesPage() {
  const supabase = createAdminClient();
  const { data: sources } = await supabase
    .from("sources")
    .select("id, name, base_url, is_active, last_run_at, status, last_error, last_run_stats")
    .order("name");

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight">Scraper sources &amp; health</h2>
      <p className="mt-1 text-sm text-foreground/60">
        Each source&apos;s status reflects its last run: healthy (items ingested), degraded (feed
        loaded but returned nothing), or down (fetch/parse failed).
      </p>

      <div className="mt-4 space-y-2">
        {(sources ?? []).map((s) => (
          <div
            key={s.id}
            className="flex flex-col gap-3 rounded-xl border border-black/[0.06] bg-white p-4 text-sm shadow-sm sm:flex-row sm:items-start sm:justify-between sm:gap-4"
          >
            <div className="min-w-0 break-words">
              <p className="font-medium">
                {s.name}{" "}
                <span className={`text-xs ${STATUS_COLOR[s.status] ?? ""}`}>
                  ● {s.status}
                </span>
                {!s.is_active && <span className="ml-2 text-xs text-foreground/40">(inactive)</span>}
              </p>
              <p className="text-foreground/60">{s.base_url}</p>
              <p className="text-xs text-foreground/60">
                Last run: {s.last_run_at ? new Date(s.last_run_at).toLocaleString() : "never"}
              </p>
              {s.last_error && <p className="text-xs text-red-600">{s.last_error}</p>}
              {s.last_run_stats && (
                <p className="text-xs text-foreground/60">
                  fetched {s.last_run_stats.fetched} · inserted {s.last_run_stats.inserted} ·
                  updated {s.last_run_stats.updated} · skipped {s.last_run_stats.skipped}
                </p>
              )}
            </div>
            <SourceRowActions sourceId={s.id} isActive={s.is_active} />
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
