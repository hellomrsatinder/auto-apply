import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import type { NavItem } from "@/components/dashboard/nav";

export type SystemAlert = { id: string; message: string; href: string; severity: "amber" | "red" };

const ENRICHMENT_PROVIDERS = ["peopledatalabs", "apollo", "hunter"] as const;

// System-health alerts (scraping failures, missing enrichment keys) -
// separate from the workflow-queue badges below, and shown in their own
// notifications panel rather than decorating a nav link. These power the
// admin/manage sidebar and were previously re-fetched on every single
// navigation (admin/manage layouts run on every page load) - cached for
// 30s since a brand-new scrape failure showing up a few seconds late is
// fine, but re-running these queries plus an O(n^2) similarity RPC on
// every sidebar click was the biggest part of nav latency.
async function fetchSystemAlerts(): Promise<SystemAlert[]> {
  const supabase = createAdminClient();

  const [{ data: badSources }, { data: keys }, { data: allKeys }] = await Promise.all([
    supabase.from("sources").select("id, name, status, last_error").in("status", ["down", "degraded"]),
    supabase.from("provider_credentials").select("provider").eq("is_active", true),
    supabase.from("source_api_keys").select("source_id, status, sources(name)"),
  ]);

  const alerts: SystemAlert[] = [];

  for (const s of badSources ?? []) {
    alerts.push({
      id: `source-${s.id}`,
      message: `"${s.name}" scrape is ${s.status}${s.last_error ? ` - ${s.last_error}` : ""}`,
      href: "/admin/sources",
      severity: s.status === "down" ? "red" : "amber",
    });
  }

  // A source with a pool of rotation keys only actually goes "down" once
  // every single one is exhausted - by then there's zero lead time to react.
  // Flagging it as soon as it's down to its last active key (but only for
  // sources that were ever given more than one, so a single-key source
  // doesn't alert on day one) gives a warning while there's still a buffer.
  const bySource = new Map<string, { name: string; total: number; active: number }>();
  for (const k of allKeys ?? []) {
    const source = Array.isArray(k.sources) ? k.sources[0] : k.sources;
    const entry = bySource.get(k.source_id) ?? { name: source?.name ?? "A source", total: 0, active: 0 };
    entry.total += 1;
    if (k.status === "active") entry.active += 1;
    bySource.set(k.source_id, entry);
  }
  for (const [sourceId, entry] of bySource) {
    if (entry.total > 1 && entry.active <= 1) {
      alerts.push({
        id: `key-pool-low-${sourceId}`,
        message:
          entry.active === 0
            ? `"${entry.name}" has no active API keys left - add a new one`
            : `"${entry.name}" is down to its last active API key - add more before it runs out`,
        href: "/admin/sources",
        severity: entry.active === 0 ? "red" : "amber",
      });
    }
  }

  const configured = new Set((keys ?? []).map((k) => k.provider));
  const missing = ENRICHMENT_PROVIDERS.filter((p) => !configured.has(p));
  if (missing.length > 0) {
    const allMissing = configured.size === 0;
    alerts.push({
      id: "missing-provider-keys",
      message: `No active ${missing.join(", ")} key${missing.length > 1 ? "s" : ""} - company/contact enrichment ${allMissing ? "is fully disabled" : "is incomplete"}`,
      href: "/admin/settings?tab=api-keys",
      severity: allMissing ? "red" : "amber",
    });
  }

  return alerts;
}

export const getSystemAlerts = unstable_cache(fetchSystemAlerts, ["admin-system-alerts"], {
  revalidate: 30,
});

export type AdminNavBadges = {
  pendingReviewJobs: number;
  pendingVerifications: number;
  sourcesNeedingAttention: number;
  openReports: number;
  duplicateCandidates: number;
  blogInReview: number;
};

// Real counts for things that genuinely need someone's attention - no
// badge is shown for a count that's actually zero. find_duplicate_candidates
// is an O(n^2) similarity self-join, so running all 6 of these on every
// admin/manage navigation (see fetchSystemAlerts above) was expensive;
// cached for the same reason.
async function fetchAdminNavBadges(): Promise<AdminNavBadges> {
  const supabase = createAdminClient();

  const [
    { count: pendingReviewJobs },
    { count: pendingVerifications },
    { count: sourcesNeedingAttention },
    { count: openReports },
    { data: duplicateCandidates },
    { count: blogInReview },
  ] = await Promise.all([
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("companies").select("*", { count: "exact", head: true }).eq("verification_status", "pending"),
    supabase.from("sources").select("*", { count: "exact", head: true }).in("status", ["down", "degraded"]),
    supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.rpc("find_duplicate_candidates"),
    supabase.from("blog_posts").select("*", { count: "exact", head: true }).eq("status", "review"),
  ]);

  return {
    pendingReviewJobs: pendingReviewJobs ?? 0,
    pendingVerifications: pendingVerifications ?? 0,
    sourcesNeedingAttention: sourcesNeedingAttention ?? 0,
    openReports: openReports ?? 0,
    duplicateCandidates: duplicateCandidates?.length ?? 0,
    blogInReview: blogInReview ?? 0,
  };
}

export const getAdminNavBadges = unstable_cache(fetchAdminNavBadges, ["admin-nav-badges"], {
  revalidate: 30,
});

// Only touches nav items that are actually present in `nav` - safe to
// call with either the full admin sidebar or the single jobs-manager item.
export function applyAdminNavBadges(nav: NavItem[], badges: AdminNavBadges): NavItem[] {
  return nav.map((item) => {
    if (item.href === "/manage" && badges.pendingReviewJobs) {
      return { ...item, badge: badges.pendingReviewJobs, badgeColor: "amber" as const };
    }
    if (item.href === "/admin/users" && badges.pendingVerifications) {
      return { ...item, badge: badges.pendingVerifications, badgeColor: "accent" as const };
    }
    if (item.href === "/admin/sources" && badges.sourcesNeedingAttention) {
      return { ...item, badge: badges.sourcesNeedingAttention, badgeColor: "amber" as const };
    }
    if (item.href === "/admin/moderation" && badges.openReports) {
      return { ...item, badge: badges.openReports, badgeColor: "red" as const };
    }
    if (item.href === "/admin/duplicates" && badges.duplicateCandidates) {
      return { ...item, badge: badges.duplicateCandidates, badgeColor: "accent" as const };
    }
    if (item.href === "/admin/blog" && badges.blogInReview) {
      return { ...item, badge: badges.blogInReview, badgeColor: "accent" as const };
    }
    return item;
  });
}
