import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";

export const metadata = { title: "Search analytics" };

export default async function AnalyticsPage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/analytics");
  if (role !== "job_seeker") redirect("/dashboard");

  const supabase = await createClient();
  const [{ count: viewedCount }, { count: savedCount }, { data: applications }] = await Promise.all([
    supabase.from("job_views").select("job_id", { count: "exact", head: true }).eq("job_seeker_id", user.id),
    supabase.from("saved_jobs").select("job_id", { count: "exact", head: true }).eq("job_seeker_id", user.id),
    supabase.from("applications").select("status, jobs(location_type)").eq("job_seeker_id", user.id),
  ]);

  const applied = applications?.length ?? 0;
  const replied = (applications ?? []).filter((a) => a.status !== "submitted").length;
  const interviewOrOffer = (applications ?? []).filter((a) => a.status === "interview" || a.status === "offer").length;

  const funnel = [
    { label: "Jobs viewed", value: viewedCount ?? 0 },
    { label: "Saved / shortlisted", value: savedCount ?? 0 },
    { label: "Applied", value: applied },
    { label: "Got a reply", value: replied },
    { label: "Interview or offer", value: interviewOrOffer },
  ];
  const maxFunnel = Math.max(...funnel.map((f) => f.value), 1);

  const byLocation = new Map<string, { total: number; replied: number }>();
  for (const a of applications ?? []) {
    const job = Array.isArray(a.jobs) ? a.jobs[0] : a.jobs;
    const key = job?.location_type ?? "unknown";
    const row = byLocation.get(key) ?? { total: 0, replied: 0 };
    row.total++;
    if (a.status !== "submitted") row.replied++;
    byLocation.set(key, row);
  }

  const kpis = [
    { label: "Applications sent", value: applied },
    { label: "Reply rate", value: applied > 0 ? `${Math.round((replied / applied) * 100)}%` : "—" },
    { label: "Interviews / offers", value: interviewOrOffer },
    { label: "Jobs saved", value: savedCount ?? 0 },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Search analytics</h1>
      <p className="mt-1 text-sm text-foreground/60">How your search is going, end to end.</p>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
            <p className="text-2xl font-semibold tracking-tight">{k.value}</p>
            <p className="text-sm text-foreground/60">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">Funnel</h2>
          <div className="mt-4 space-y-2.5">
            {funnel.map((f) => (
              <div key={f.label} className="flex items-center gap-3">
                <span className="w-36 shrink-0 text-xs text-foreground/50">{f.label}</span>
                <div className="h-3 flex-1 rounded-full bg-background">
                  <div className="h-3 rounded-full bg-accent" style={{ width: `${(f.value / maxFunnel) * 100}%` }} />
                </div>
                <span className="w-10 shrink-0 text-right text-sm font-medium">{f.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">Reply rate by work type</h2>
          <table className="mt-3 w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-foreground/40">
                <th className="pb-2 font-medium">Type</th>
                <th className="pb-2 font-medium">Applied</th>
                <th className="pb-2 font-medium">Reply rate</th>
              </tr>
            </thead>
            <tbody>
              {[...byLocation.entries()].map(([type, row]) => (
                <tr key={type} className="border-t border-black/[0.04]">
                  <td className="py-2 capitalize">{type}</td>
                  <td className="py-2">{row.total}</td>
                  <td className="py-2">{Math.round((row.replied / row.total) * 100)}%</td>
                </tr>
              ))}
              {byLocation.size === 0 && (
                <tr>
                  <td colSpan={3} className="py-4 text-center text-foreground/60">
                    No applications yet.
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
