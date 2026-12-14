import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";

export const metadata = { title: "Dashboard" };

const AVATAR_COLORS = [
  "bg-accent",
  "bg-emerald-600",
  "bg-sky-600",
  "bg-amber-700",
  "bg-slate-900",
  "bg-teal-600",
];

function avatarColor(name: string) {
  const sum = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const STATUS_LABEL: Record<string, string> = {
  submitted: "Sent",
  viewed: "Viewed by employer",
  shortlisted: "Shortlisted",
  rejected: "Not selected",
  bounced: "Bounced",
  failed: "Failed",
};

const STATUS_COLOR: Record<string, string> = {
  submitted: "bg-slate-100 text-slate-600",
  viewed: "bg-info-bg text-info-foreground",
  shortlisted: "bg-accent-soft text-accent",
  rejected: "bg-danger-bg text-danger-foreground",
  bounced: "bg-danger-bg text-danger-foreground",
  failed: "bg-danger-bg text-danger-foreground",
};

const METHOD_LABEL: Record<string, string> = {
  auto: "Quick apply",
  manual: "On company site",
};

const STAT_ICON_PATH: Record<string, string> = {
  briefcase: "M3 7h18v12H3V7zm5-3h8v3H8V4z",
  mic: "M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm6-3a6 6 0 0 1-12 0M12 20v-3",
  bookmark: "M6 3h12v18l-6-4-6 4V3z",
  x: "M6 6l12 12M18 6L6 18",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) redirect("/login?next=/dashboard");
  // No seeker-shaped home for this role - Messages is the only page built
  // for hiring_person so far.
  const { role } = await getCurrentUser();
  if (role === "hiring_person") redirect("/dashboard/messages");

  const [{ data: profile }, { data: applications }, { count: savedCount }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, headline, location, resume_url, auto_apply_enabled")
      .eq("id", userData.user.id)
      .single(),
    supabase
      .from("applications")
      .select("id, status, method, submitted_at, job_id, jobs ( id, title, company_name, category_id )")
      .eq("job_seeker_id", userData.user.id)
      .order("submitted_at", { ascending: false }),
    supabase.from("saved_jobs").select("job_id", { count: "exact", head: true }).eq("job_seeker_id", userData.user.id),
  ]);

  const appliedJobIds = (applications ?? []).map((a) => a.job_id);
  const lastCategoryId = (() => {
    for (const a of applications ?? []) {
      const job = Array.isArray(a.jobs) ? a.jobs[0] : a.jobs;
      if (job?.category_id) return job.category_id;
    }
    return null;
  })();

  let recommendedQuery = supabase
    .from("jobs")
    .select("id, title, company_name, salary_range, location_type")
    .eq("status", "active")
    .order("posted_at", { ascending: false })
    .limit(3);
  if (appliedJobIds.length > 0) recommendedQuery = recommendedQuery.not("id", "in", `(${appliedJobIds.join(",")})`);
  if (lastCategoryId) recommendedQuery = recommendedQuery.eq("category_id", lastCategoryId);
  const { data: recommended } = await recommendedQuery;

  const counts = { submitted: 0, viewed: 0, shortlisted: 0, interview: 0, rejected: 0 };
  for (const a of applications ?? []) {
    if (a.status === "submitted") counts.submitted++;
    else if (a.status === "viewed") counts.viewed++;
    else if (a.status === "shortlisted") counts.shortlisted++;
    else if (a.status === "interview") counts.interview++;
    else if (a.status === "rejected" || a.status === "bounced" || a.status === "failed") counts.rejected++;
  }

  const checklist = [
    { done: !!profile?.resume_url, label: "Upload your CV" },
    { done: !!profile?.headline, label: "Add a professional headline" },
    { done: !!profile?.location, label: "Set the country you can work from" },
    { done: !!profile?.auto_apply_enabled, label: "Turn on auto-apply" },
  ];
  const strength = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);

  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const firstName = profile?.full_name?.split(" ")[0] ?? "there";

  const cards = [
    { value: applications?.length ?? 0, label: "Applications sent", href: "/dashboard/applications", icon: "briefcase" as const, filled: true },
    { value: counts.interview, label: "Interviews", href: "/dashboard/applications", icon: "mic" as const, filled: false },
    { value: savedCount ?? 0, label: "Saved jobs", href: "/dashboard/queue", icon: "bookmark" as const, filled: false },
    { value: counts.rejected, label: "Not selected", href: "/dashboard/applications", icon: "x" as const, filled: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-foreground/60">
          Good {timeOfDay}, {firstName}. You have {applications?.length ?? 0} application
          {applications?.length === 1 ? "" : "s"} on file.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((c, i) => (
          <Link
            key={c.label}
            href={c.href}
            style={{ animationDelay: `${i * 40}ms` }}
            className={`animate-fade-in-up flex items-center gap-3 rounded-xl p-4 shadow-sm transition-all hover:-translate-y-0.5 ${
              c.filled ? "bg-accent text-white" : "border border-black/[0.06] bg-white hover:shadow-md"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                c.filled ? "bg-white/15" : "bg-accent-soft"
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`h-5 w-5 ${c.filled ? "text-white" : "text-accent"}`}>
                <path d={STAT_ICON_PATH[c.icon]} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div>
              <p className="text-2xl font-semibold tracking-tight">{c.value}</p>
              <p className={`text-sm ${c.filled ? "text-white/80" : "text-foreground/60"}`}>{c.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">My applications</h2>
          {(applications ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-foreground/60">
              You haven&apos;t applied to anything yet.{" "}
              <Link href="/jobs" className="font-medium text-accent hover:underline">
                Browse remote jobs
              </Link>
              .
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wide text-foreground/40">
                    <th className="pb-2 pr-4 font-medium">Role</th>
                    <th className="pb-2 pr-4 font-medium">Applied</th>
                    <th className="pb-2 pr-4 font-medium">How</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {applications?.map((a) => {
                    const job = Array.isArray(a.jobs) ? a.jobs[0] : a.jobs;
                    if (!job) return null;
                    return (
                      <tr key={a.id} className="border-t border-black/[0.04]">
                        <td className="py-3 pr-4">
                          <Link href={`/jobs/${job.id}`} className="flex items-center gap-3 hover:text-accent">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white ${avatarColor(job.company_name)}`}
                            >
                              {initials(job.company_name)}
                            </span>
                            <span className="min-w-0">
                              <span className="block font-medium">{job.title}</span>
                              <span className="block text-foreground/60">{job.company_name}</span>
                            </span>
                          </Link>
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap text-foreground/70">
                          {new Date(a.submitted_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap text-foreground/70">
                          {METHOD_LABEL[a.method] ?? a.method}
                        </td>
                        <td className="py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLOR[a.status] ?? "bg-slate-100 text-slate-600"}`}>
                            {STATUS_LABEL[a.status] ?? a.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">Profile strength</h2>
          <div className="mt-4 flex items-center gap-4">
            <div
              className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
              style={{ background: `conic-gradient(var(--accent) ${strength * 3.6}deg, var(--border) 0deg)` }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-sm font-semibold">
                {strength}%
              </div>
            </div>
            <p className="text-sm text-foreground/60">
              Complete your profile so employers and quick apply work well for you.
            </p>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {checklist.map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                {item.done ? (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success-bg text-success-foreground">✓</span>
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-black/15" />
                )}
                <span className={item.done ? "text-foreground/60 line-through" : "text-foreground/80"}>
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {(recommended ?? []).length > 0 && (
        <div>
          <h2 className="text-base font-semibold tracking-tight">More remote jobs</h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {recommended?.map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
              >
                <p className="font-medium">{job.title}</p>
                <p className="mt-0.5 text-sm text-foreground/60">{job.company_name}</p>
                {job.salary_range && <p className="mt-2 text-sm text-foreground/80">{job.salary_range}</p>}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
