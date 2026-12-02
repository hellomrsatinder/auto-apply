import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function AdminOverviewPage() {
  const supabase = createAdminClient();

  const [
    jobSeekers,
    companies,
    flaggedCompanies,
    applications,
    jobsActive,
    jobsPending,
    jobsFlagged,
    jobsDuplicate,
    openReports,
    sources,
    sourcesDown,
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "job_seeker"),
    supabase.from("companies").select("*", { count: "exact", head: true }),
    supabase.from("companies").select("*", { count: "exact", head: true }).eq("is_flagged", true),
    supabase.from("applications").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "flagged"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "duplicate"),
    supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("sources").select("*", { count: "exact", head: true }),
    supabase.from("sources").select("*", { count: "exact", head: true }).in("status", ["down", "degraded"]),
  ]);

  const cards = [
    { label: "Job seekers", value: jobSeekers.count ?? 0, href: "/admin/users" },
    { label: "Companies", value: companies.count ?? 0, href: "/admin/moderation" },
    { label: "Flagged companies", value: flaggedCompanies.count ?? 0, href: "/admin/moderation" },
    { label: "Applications", value: applications.count ?? 0, href: null },
    { label: "Active jobs", value: jobsActive.count ?? 0, href: "/admin/duplicates" },
    { label: "Pending review", value: jobsPending.count ?? 0, href: "/admin/moderation" },
    { label: "Flagged jobs", value: jobsFlagged.count ?? 0, href: "/admin/moderation" },
    { label: "Marked duplicate", value: jobsDuplicate.count ?? 0, href: "/admin/duplicates" },
    { label: "Open reports", value: openReports.count ?? 0, href: "/admin/moderation" },
    { label: "Scraper sources", value: sources.count ?? 0, href: "/admin/sources" },
    { label: "Sources needing attention", value: sourcesDown.count ?? 0, href: "/admin/sources" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {cards.map((card, i) => {
        const content = (
          <div
            style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="text-2xl font-semibold tracking-tight">{card.value}</p>
            <p className="text-sm text-foreground/60">{card.label}</p>
          </div>
        );
        return card.href ? (
          <Link key={card.label} href={card.href}>
            {content}
          </Link>
        ) : (
          <div key={card.label}>{content}</div>
        );
      })}
    </div>
  );
}
