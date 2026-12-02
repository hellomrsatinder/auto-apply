import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 text-accent"
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  users: "M7 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 17c0-2.8 2.2-5 5-5s5 2.2 5 5M14 9a2.2 2.2 0 1 0 0-4.4M18 17c0-2.3-1.6-4.2-4-4.8",
  building: "M4 17V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v13M4 17h12M4 17H2M16 17h2M7 6h1M12 6h1M7 9h1M12 9h1M7 12h1M12 12h1M16 17v-6a1 1 0 0 0-1-1h-3",
  flag: "M4 17V3M4 4h8l-1.5 3L12 10H4",
  briefcase: "M4 7h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM7 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 11h14",
  check: "M10 2 3 5v5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5l-7-3ZM7.5 10l1.8 1.8L13 8",
  copy: "M7 7V3.8c0-.4.4-.8.8-.8h8.4c.4 0 .8.4.8.8v8.4c0 .4-.4.8-.8.8H13M3.8 7h8.4c.4 0 .8.4.8.8v8.4c0 .4-.4.8-.8.8H3.8c-.4 0-.8-.4-.8-.8V7.8c0-.4.4-.8.8-.8Z",
  alert: "M10 2 3 5v5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5l-7-3ZM10 7v4M10 13.5h.01",
  rss: "M3 17c0-7.7 6.3-14 14-14M3 17c0-4.4 3.6-8 8-8M3 13.5a3.5 3.5 0 0 1 3.5 3.5M3 17h.01",
  warn: "M8.6 3.5 2 15a1 1 0 0 0 .9 1.5h14.2a1 1 0 0 0 .9-1.5L11.4 3.5a1 1 0 0 0-1.8 0ZM10 8v3M10 13.5h.01",
};

const STATUS_COLOR: Record<string, string> = {
  active: "bg-green-500",
  pending_review: "bg-amber-400",
  flagged: "bg-red-500",
  duplicate: "bg-foreground/30",
  expired: "bg-foreground/15",
};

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
    jobsExpired,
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
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "expired"),
    supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("sources").select("*", { count: "exact", head: true }),
    supabase.from("sources").select("*", { count: "exact", head: true }).in("status", ["down", "degraded"]),
  ]);

  const cards = [
    { label: "Job seekers", value: jobSeekers.count ?? 0, href: "/admin/users", icon: ICONS.users },
    { label: "Companies", value: companies.count ?? 0, href: "/admin/moderation", icon: ICONS.building },
    { label: "Flagged companies", value: flaggedCompanies.count ?? 0, href: "/admin/moderation", icon: ICONS.warn },
    { label: "Applications", value: applications.count ?? 0, href: null, icon: ICONS.briefcase },
    { label: "Active jobs", value: jobsActive.count ?? 0, href: "/admin/duplicates", icon: ICONS.check },
    { label: "Pending review", value: jobsPending.count ?? 0, href: "/admin/moderation", icon: ICONS.flag },
    { label: "Flagged jobs", value: jobsFlagged.count ?? 0, href: "/admin/moderation", icon: ICONS.warn },
    { label: "Marked duplicate", value: jobsDuplicate.count ?? 0, href: "/admin/duplicates", icon: ICONS.copy },
    { label: "Open reports", value: openReports.count ?? 0, href: "/admin/moderation", icon: ICONS.alert },
    { label: "Scraper sources", value: sources.count ?? 0, href: "/admin/sources", icon: ICONS.rss },
    { label: "Sources needing attention", value: sourcesDown.count ?? 0, href: "/admin/sources", icon: ICONS.warn },
  ];

  const statusBreakdown = [
    { key: "active", label: "Active", count: jobsActive.count ?? 0 },
    { key: "pending_review", label: "Pending review", count: jobsPending.count ?? 0 },
    { key: "flagged", label: "Flagged", count: jobsFlagged.count ?? 0 },
    { key: "duplicate", label: "Duplicate", count: jobsDuplicate.count ?? 0 },
    { key: "expired", label: "Expired", count: jobsExpired.count ?? 0 },
  ];
  const maxCount = Math.max(1, ...statusBreakdown.map((s) => s.count));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((card, i) => {
          const content = (
            <div
              style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-2xl font-semibold tracking-tight">{card.value}</p>
                <Icon d={card.icon} />
              </div>
              <p className="mt-1 text-sm text-foreground/60">{card.label}</p>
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

      <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground/80">Jobs by status</h2>
        <div className="mt-4 space-y-3">
          {statusBreakdown.map((s) => (
            <div key={s.key} className="flex items-center gap-3 text-sm">
              <span className="w-32 shrink-0 text-foreground/60">{s.label}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/[0.04]">
                <div
                  className={`h-full rounded-full ${STATUS_COLOR[s.key]}`}
                  style={{ width: `${(s.count / maxCount) * 100}%` }}
                />
              </div>
              <span className="w-8 shrink-0 text-right font-medium">{s.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
