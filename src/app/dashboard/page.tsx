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
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold">My applications</h1>
      <div className="mt-6 grid gap-3">
        {(applications ?? []).length === 0 && (
          <p className="text-sm text-foreground/60">
            You haven&apos;t applied to anything yet.{" "}
            <Link href="/jobs" className="underline">
              Browse remote jobs
            </Link>
            .
          </p>
        )}
        {applications?.map((app) => {
          const job = Array.isArray(app.jobs) ? app.jobs[0] : app.jobs;
          if (!job) return null;
          return (
            <Link
              key={app.id}
              href={`/jobs/${job.id}`}
              className="flex items-center justify-between rounded-lg border border-black/10 p-4 dark:border-white/10"
            >
              <div>
                <p className="font-medium">{job.title}</p>
                <p className="text-sm text-foreground/70">{job.company_name}</p>
              </div>
              <span className="rounded-full bg-foreground/5 px-2.5 py-1 text-xs capitalize">
                {app.status}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
