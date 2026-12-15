import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { avatarColor, initials } from "@/lib/avatar";

export const metadata: Metadata = { title: "Application sent" };

export default async function JobAppliedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/jobs/${id}`);

  const [{ data: job }, { data: application }] = await Promise.all([
    supabase
      .from("jobs")
      .select("id, title, company_name, company_id, salary_range, location_type, region_restriction, apply_method, category_id")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("applications")
      .select("submitted_at, status")
      .eq("job_id", id)
      .eq("job_seeker_id", user.id)
      .maybeSingle(),
  ]);

  if (!job) notFound();
  if (!application) redirect(`/jobs/${id}`);

  const submittedWeSent = job.apply_method === "platform_form";

  let recommendedQuery = supabase
    .from("jobs")
    .select("id, title, company_name, salary_range, location_type")
    .eq("status", "active")
    .neq("id", id)
    .order("posted_at", { ascending: false })
    .limit(3);
  if (job.category_id) recommendedQuery = recommendedQuery.eq("category_id", job.category_id);
  const { data: recommended } = await recommendedQuery;

  const submittedDate = new Date(application.submitted_at);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-bg text-2xl text-success-foreground">
            ✓
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">
            {submittedWeSent ? "Your application is on its way" : "Logged as applied"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-foreground/60">
            {submittedWeSent ? (
              <>
                We sent your application for <span className="font-medium text-foreground">{job.title}</span> at{" "}
                <span className="font-medium text-foreground">{job.company_name}</span>.
              </>
            ) : (
              <>
                We&apos;ve marked <span className="font-medium text-foreground">{job.title}</span> at{" "}
                <span className="font-medium text-foreground">{job.company_name}</span> as applied in your
                dashboard. This job is applied for on the employer&apos;s own site or by email, so make sure
                you actually finished it there — we can&apos;t submit it for you.
              </>
            )}
          </p>

          <div className="mt-6 flex items-center justify-between gap-3 rounded-xl bg-background p-4 text-left">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(job.company_name)}`}
              >
                {initials(job.company_name)}
              </span>
              <div>
                <p className="font-medium">{job.title}</p>
                <p className="text-sm text-foreground/60">
                  {job.company_name}
                  {job.salary_range ? ` · ${job.salary_range}` : ""} · {job.region_restriction || "Worldwide"}
                </p>
              </div>
            </div>
            <p className="shrink-0 text-right text-xs text-foreground/40">
              Sent
              <br />
              {submittedDate.toLocaleDateString()},{" "}
              {submittedDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>

          <div className="mt-6 text-left">
            <h2 className="text-sm font-semibold">What happens next</h2>
            <div className="mt-3 flex flex-col gap-4">
              <div className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-bg text-xs text-success-foreground">
                  ✓
                </span>
                <div>
                  <p className="text-sm font-medium">Application logged</p>
                  <p className="text-xs text-foreground/50">
                    {submittedDate.toLocaleDateString()},{" "}
                    {submittedDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="h-5 w-5 shrink-0 rounded-full border border-black/15" />
                <div>
                  <p className="text-sm font-medium text-foreground/70">Employer views it</p>
                  <p className="text-xs text-foreground/50">
                    We&apos;ll update the status on your dashboard if they do.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="h-5 w-5 shrink-0 rounded-full border border-black/15" />
                <div>
                  <p className="text-sm font-medium text-foreground/70">They reply</p>
                  <p className="text-xs text-foreground/50">
                    Shortlisted or not — we don&apos;t track reply times yet, so there&apos;s no ETA to give
                    you.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-black/[0.06] pt-6">
            <Link
              href="/dashboard"
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover"
            >
              Track this application
            </Link>
            <Link
              href="/jobs"
              className="text-sm font-medium text-foreground/60 underline-offset-2 hover:text-foreground hover:underline"
            >
              Keep browsing jobs
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="animate-fade-in-up rounded-xl border border-accent/15 bg-accent-soft p-4">
            <h2 className="text-sm font-semibold text-accent">Stay safe</h2>
            <p className="mt-1 text-xs text-foreground/60">
              Real employers never ask you to pay or share bank logins. If anyone does,{" "}
              <a href="mailto:help@remotelyjobs.example?subject=Reporting%20a%20job" className="underline">
                report it
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      {(recommended ?? []).length > 0 && (
        <div className="mt-8">
          <h2 className="text-base font-semibold tracking-tight">While you wait: more jobs you might like</h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {recommended?.map((j) => (
              <Link
                key={j.id}
                href={`/jobs/${j.id}`}
                className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColor(j.company_name)}`}
                >
                  {initials(j.company_name)}
                </span>
                <p className="mt-2.5 font-medium">{j.title}</p>
                <p className="mt-0.5 text-sm text-foreground/60">{j.company_name}</p>
                {j.salary_range && <p className="mt-2 text-sm text-foreground/80">{j.salary_range}</p>}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
