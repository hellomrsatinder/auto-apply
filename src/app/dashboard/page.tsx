import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "My applications" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) redirect("/login?next=/dashboard");

  const { data: applications } = await supabase
    .from("applications")
    .select("id, status, submitted_at, jobs ( id, title, company_name )")
    .eq("job_seeker_id", userData.user.id)
    .order("submitted_at", { ascending: false });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">My applications</h1>
      <div className="mt-6 grid grid-cols-1 gap-3">
        {(applications ?? []).length === 0 && (
          <p className="text-sm text-foreground/60">
            You haven&apos;t applied to anything yet.{" "}
            <Link href="/jobs" className="font-medium text-accent hover:underline">
              Browse remote jobs
            </Link>
            .
          </p>
        )}
        {applications?.map((app, i) => {
          const job = Array.isArray(app.jobs) ? app.jobs[0] : app.jobs;
          if (!job) return null;
          return (
            <Link
              key={app.id}
              href={`/jobs/${job.id}`}
              style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
              className="animate-fade-in-up flex items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
            >
              <div className="min-w-0">
                <p className="font-medium">{job.title}</p>
                <p className="text-sm text-foreground/60">{job.company_name}</p>
              </div>
              <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent capitalize">
                {app.status}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
