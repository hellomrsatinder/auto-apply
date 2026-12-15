import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import AlertRowActions from "./AlertRowActions";
import { createAlert } from "./actions";

export const metadata = { title: "Job alerts" };

const FREQUENCY_LABEL: Record<string, string> = {
  instant: "Instant",
  daily: "Daily email",
  weekly: "Weekly email",
};

export default async function AlertsPage({
  searchParams,
}: {
  searchParams: Promise<{ keywords?: string; categoryId?: string; minSalary?: string; frequency?: string; created?: string; error?: string }>;
}) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/alerts");
  if (role !== "job_seeker") redirect("/dashboard");

  const { keywords, categoryId, minSalary, frequency, created, error } = await searchParams;

  const supabase = await createClient();
  const [{ data: alerts }, { data: categories }] = await Promise.all([
    supabase.from("job_alerts").select("*, job_categories(name)").eq("job_seeker_id", user.id).order("created_at", { ascending: false }),
    supabase.from("job_categories").select("id, name").order("name"),
  ]);

  const newest = (alerts ?? [])[0] ?? null;
  let preview: { id: string; title: string; company_name: string; salary_range: string | null }[] = [];
  if (newest) {
    let q = supabase.from("jobs").select("id, title, company_name, salary_range").eq("status", "active").limit(3);
    if (newest.category_id) q = q.eq("category_id", newest.category_id);
    if (newest.keywords) q = q.or(`title.ilike.%${newest.keywords}%,company_name.ilike.%${newest.keywords}%`);
    const { data } = await q;
    preview = data ?? [];
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Job alerts</h1>
      <p className="mt-1 text-sm text-foreground/60">Get notified when a new job matches what you&apos;re looking for.</p>

      {created && (
        <p className="mt-4 rounded-md border border-success-foreground/15 bg-success-bg px-3 py-2 text-sm text-success-foreground">
          Alert saved — we&apos;ll email you when new jobs match.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-red-600/15 bg-red-600/5 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-xl border border-black/[0.06] bg-white shadow-sm">
          <div className="border-b border-black/[0.06] p-4">
            <h2 className="text-sm font-semibold">Your alerts</h2>
          </div>
          <div className="divide-y divide-black/[0.04]">
            {(alerts ?? []).map((a) => {
              const category = Array.isArray(a.job_categories) ? a.job_categories[0] : a.job_categories;
              const rules = [a.keywords, category?.name, a.min_salary_cents ? `$${Math.round(a.min_salary_cents / 100)}+` : null]
                .filter(Boolean)
                .join(" · ");
              return (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium">{a.name}</p>
                    <p className="text-xs text-foreground/60">{rules || "All new jobs"} · {FREQUENCY_LABEL[a.frequency] ?? a.frequency}</p>
                  </div>
                  <AlertRowActions id={a.id} isActive={a.is_active} />
                </div>
              );
            })}
            {(alerts ?? []).length === 0 && <p className="p-4 text-sm text-foreground/60">No alerts yet - create one below.</p>}
          </div>

          <form action={createAlert} className="space-y-3 border-t border-black/[0.06] p-4">
            <h3 className="text-sm font-semibold">New alert</h3>
            <input
              type="text"
              name="name"
              required
              defaultValue={keywords ? `Jobs matching "${keywords}"` : ""}
              placeholder="Alert name, e.g. Frontend roles"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
            <input
              type="text"
              name="keywords"
              defaultValue={keywords ?? ""}
              placeholder="Keywords (title or company)"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select name="categoryId" defaultValue={categoryId ?? ""} className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm">
                <option value="">Any category</option>
                {(categories ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                name="minSalary"
                defaultValue={minSalary ?? ""}
                placeholder="Minimum salary ($)"
                className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-4 text-sm">
              {Object.entries(FREQUENCY_LABEL).map(([value, label], i) => (
                <label key={value} className="flex items-center gap-1.5">
                  <input type="radio" name="frequency" value={value} defaultChecked={frequency ? frequency === value : i === 1} /> {label}
                </label>
              ))}
            </div>
            <button
              type="submit"
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover"
            >
              Create alert
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">What your email looks like</h2>
          <p className="mt-1 text-xs text-foreground/50">
            {newest ? `Preview for "${newest.name}", run against today's jobs.` : "Create an alert to see a live preview."}
          </p>
          <div className="mt-3 space-y-2">
            {preview.map((j) => (
              <Link
                key={j.id}
                href={`/jobs/${j.id}`}
                className="block rounded-lg border border-black/[0.06] p-3 text-sm transition-colors hover:bg-surface"
              >
                <p className="font-medium">{j.title}</p>
                <p className="text-foreground/60">
                  {j.company_name}
                  {j.salary_range ? ` · ${j.salary_range}` : ""}
                </p>
              </Link>
            ))}
            {newest && preview.length === 0 && <p className="text-sm text-foreground/60">No matching jobs right now.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
