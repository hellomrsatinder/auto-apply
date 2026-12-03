import { createAdminClient } from "@/lib/supabase/admin";

export async function getAdsReadiness() {
  const supabase = createAdminClient();
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const guideGoal = 10;

  const [{ count: publishedGuides }, { count: activeJobs }, { count: flaggedJobs }] = await Promise.all([
    supabase.from("blog_posts").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "flagged"),
  ]);

  const scamRate = activeJobs ? ((flaggedJobs ?? 0) / activeJobs) * 100 : 0;

  const checklist = [
    { done: true, label: "Privacy policy & terms", detail: "Published at /privacy and /terms" },
    { done: true, label: "Cookie consent banner", detail: "Shown to every new visitor before ads load" },
    { done: true, label: "JobPosting structured data", detail: "Emitted as JSON-LD on every job detail page" },
    { done: scamRate < 1, label: "Scam listings under 1%", detail: `${scamRate.toFixed(1)}% of active jobs are flagged` },
    {
      done: (publishedGuides ?? 0) >= guideGoal,
      label: "Original content",
      detail: `${publishedGuides ?? 0} of ${guideGoal} recommended guides published`,
    },
    {
      done: !!adsenseClient,
      label: "AdSense account connected",
      detail: adsenseClient ? "NEXT_PUBLIC_ADSENSE_CLIENT_ID is set" : "Not applied yet",
    },
  ];

  return { checklist, doneCount: checklist.filter((c) => c.done).length, scamRate };
}
