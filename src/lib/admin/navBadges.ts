import { createAdminClient } from "@/lib/supabase/admin";
import type { NavItem } from "@/components/dashboard/nav";

export type AdminNavBadges = {
  pendingReviewJobs: number;
  pendingVerifications: number;
  sourcesNeedingAttention: number;
  openReports: number;
  duplicateCandidates: number;
  blogInReview: number;
};

// Real counts for things that genuinely need someone's attention - no
// badge is shown for a count that's actually zero.
export async function getAdminNavBadges(): Promise<AdminNavBadges> {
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
