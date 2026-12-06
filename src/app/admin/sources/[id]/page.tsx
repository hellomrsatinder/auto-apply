import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateSource } from "../actions";
import DeleteSourceButton from "../DeleteSourceButton";
import SourceUrlsPanel from "../SourceUrlsPanel";
import SourceApiKeysPanel, { type SourceApiKeyRow } from "../SourceApiKeysPanel";
import { RunSourceButton } from "../SourceControls";

const SOURCE_TYPES = ["rss", "api", "scrape"];

const STATUS_COLOR: Record<string, string> = {
  healthy: "bg-success-bg text-success-foreground",
  degraded: "bg-warning-bg text-warning-foreground",
  down: "bg-danger-bg text-danger-foreground",
};

function maskKey(apiKey: string) {
  return `••••••••${apiKey.slice(-4)}`;
}

export const metadata = { title: "Source" };
// See src/app/admin/sources/page.tsx - same reason.
export const maxDuration = 60;

export default async function SourceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createAdminClient();

  const [{ data: source }, { data: urls }, { data: keys }, { count: scrapedCount }] = await Promise.all([
    supabase.from("sources").select("*").eq("id", id).maybeSingle(),
    supabase.from("source_urls").select("id, url").eq("source_id", id).order("created_at"),
    supabase
      .from("source_api_keys")
      .select("id, api_key, email, expires_at, status, last_checked_at, last_check_ok")
      .eq("source_id", id)
      .order("created_at"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("source_id", id),
  ]);

  if (!source) notFound();

  const keyRows: SourceApiKeyRow[] = (keys ?? []).map((k) => ({
    id: k.id,
    maskedKey: maskKey(k.api_key),
    email: k.email,
    expiresAt: k.expires_at,
    status: k.status,
    lastCheckedAt: k.last_checked_at,
    lastCheckOk: k.last_check_ok,
  }));

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/sources" className="text-sm text-foreground/60 hover:text-accent">
        ← Back to job sources
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight">{source.name}</h2>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLOR[source.status] ?? "bg-slate-100 text-slate-600"}`}>
              {source.status}
            </span>
            {!source.is_active && <span className="text-xs text-foreground/40">(inactive)</span>}
          </div>
          <p className="mt-1 text-sm text-foreground/60">
            {scrapedCount ?? 0} job{scrapedCount === 1 ? "" : "s"} scraped from this source total · last run{" "}
            {source.last_run_at ? new Date(source.last_run_at).toLocaleString() : "never"}
          </p>
          {source.last_error && <p className="mt-1 text-sm text-danger-foreground">{source.last_error}</p>}
        </div>
        <div className="flex items-center gap-2">
          <RunSourceButton sourceId={source.id} />
          <DeleteSourceButton id={source.id} name={source.name} />
        </div>
      </div>

      <h3 className="mt-6 text-base font-semibold tracking-tight">Source details</h3>
      <form
        action={updateSource.bind(null, source.id)}
        className="mt-2 flex flex-col gap-4 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Name</label>
            <input
              type="text"
              name="name"
              required
              defaultValue={source.name}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Type</label>
            <select
              name="type"
              defaultValue={source.type}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              {SOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Feed URL</label>
          <input
            type="url"
            name="base_url"
            required
            defaultValue={source.base_url}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Keywords (comma-separated)</label>
            <input
              type="text"
              name="keywords"
              defaultValue={(source.keywords ?? []).join(", ")}
              placeholder="e.g. backend, react, remote"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-foreground/40">Leave blank to ingest every job from this feed (default).</p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Auto-sync every (minutes)</label>
            <input
              type="number"
              min={1}
              name="sync_interval_minutes"
              defaultValue={source.sync_interval_minutes ?? ""}
              placeholder="e.g. 60"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-foreground/40">
              Only limits automatic (cron) runs - &quot;Run now&quot; always runs immediately. Leave blank to run every
              time the cron fires.
            </p>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">API key label</label>
          <input
            type="text"
            name="api_key_label"
            defaultValue={source.api_key_label ?? ""}
            placeholder="e.g. scrape.do token"
            className="w-full max-w-sm rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-foreground/40">
            What kind of key this source needs, if any - shown once above the API keys list below, not repeated per key.
          </p>
        </div>
        <button
          type="submit"
          className="mt-1 self-start rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Save changes
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <SourceUrlsPanel sourceId={source.id} urls={urls ?? []} />
      </div>

      <div className="mt-6 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <SourceApiKeysPanel sourceId={source.id} keys={keyRows} apiKeyLabel={source.api_key_label} />
      </div>
    </div>
  );
}
