import { createAdminClient } from "@/lib/supabase/admin";
import { scoreJob, flattenJobSkills, type JobSkillsJoin } from "@/lib/matching";
import { sendEmail } from "@/lib/email/resend";

const MAX_ALERTS_PER_RUN = 50;
const MAX_JOBS_PER_ALERT_EMAIL = 5;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

type AlertRow = {
  id: string;
  job_seeker_id: string;
  name: string;
  keywords: string | null;
  category_id: string | null;
  min_match_pct: number | null;
  min_salary_cents: number | null;
  frequency: "instant" | "daily" | "twice_weekly" | "weekly";
  last_notified_at: string | null;
};

function isDue(alert: AlertRow): boolean {
  if (!alert.last_notified_at) return true;
  if (alert.frequency === "instant") return true;
  const hoursSince = (Date.now() - new Date(alert.last_notified_at).getTime()) / 3_600_000;
  if (alert.frequency === "daily") return hoursSince >= 22;
  if (alert.frequency === "twice_weekly") return hoursSince >= 24 * 3.5;
  return hoursSince >= 24 * 6.5; // weekly
}

// Called as a step appended to the scrape cron (right after a scrape - the
// natural time new matches would appear), not its own cron job: the Vercel
// Hobby plan already has two. `deadline` is a wall-clock cutoff (epoch ms) -
// this bails out early rather than risk pushing the shared 60s maxDuration
// over budget, same defensive pattern as the scraper's own deadline.
export async function matchJobAlerts(deadline: number): Promise<{ processed: number; notified: number }> {
  const supabase = createAdminClient();
  const { data: alerts } = await supabase
    .from("job_alerts")
    .select("id, job_seeker_id, name, keywords, category_id, min_match_pct, min_salary_cents, frequency, last_notified_at")
    .eq("is_active", true)
    .limit(MAX_ALERTS_PER_RUN);

  let processed = 0;
  let notified = 0;

  for (const alert of (alerts ?? []) as AlertRow[]) {
    if (Date.now() > deadline) break;
    if (!isDue(alert)) continue;
    processed++;

    let jobsQuery = supabase
      .from("jobs")
      .select("id, title, company_name, salary_min_cents, job_skills(skill_id, skills(name))")
      .eq("status", "active")
      .order("posted_at", { ascending: false })
      .limit(20);
    if (alert.category_id) jobsQuery = jobsQuery.eq("category_id", alert.category_id);
    if (alert.keywords) jobsQuery = jobsQuery.or(`title.ilike.%${alert.keywords}%,company_name.ilike.%${alert.keywords}%`);
    if (alert.min_salary_cents) jobsQuery = jobsQuery.gte("salary_min_cents", alert.min_salary_cents);
    if (alert.last_notified_at) jobsQuery = jobsQuery.gt("posted_at", alert.last_notified_at);

    const { data: jobs } = await jobsQuery;
    if (!jobs || jobs.length === 0) continue;

    let matches = jobs as (typeof jobs[number] & { job_skills: JobSkillsJoin })[];
    if (alert.min_match_pct) {
      const { data: seekerSkills } = await supabase.from("profile_skills").select("skill_id").eq("profile_id", alert.job_seeker_id);
      const seekerSkillIds = new Set((seekerSkills ?? []).map((s) => s.skill_id));
      matches = matches.filter((j) => {
        const score = scoreJob(flattenJobSkills(j.job_skills), seekerSkillIds);
        return score.matchPct !== null && score.matchPct >= alert.min_match_pct!;
      });
    }

    if (matches.length > 0) {
      const title = `${matches.length} new match${matches.length === 1 ? "" : "es"} for "${alert.name}"`;
      await supabase.from("notifications").insert({
        profile_id: alert.job_seeker_id,
        type: "job_alert",
        title,
        body: matches.slice(0, MAX_JOBS_PER_ALERT_EMAIL).map((j) => j.title).join(", "),
        link: "/dashboard/matches",
      });
      notified++;

      const { data: pref } = await supabase
        .from("notification_preferences")
        .select("email")
        .eq("profile_id", alert.job_seeker_id)
        .eq("event_type", "job_alert")
        .maybeSingle();
      if (pref?.email) {
        const { data: authUser } = await supabase.auth.admin.getUserById(alert.job_seeker_id);
        const email = authUser?.user?.email;
        if (email) {
          const items = matches
            .slice(0, MAX_JOBS_PER_ALERT_EMAIL)
            .map((j) => `<li>${j.title} at ${j.company_name}</li>`)
            .join("");
          await sendEmail(email, title, `<p>New jobs matching your alert "${alert.name}":</p><ul>${items}</ul><p><a href="${SITE_URL}/dashboard/matches">View matches</a></p>`);
        }
      }
    }

    await supabase.from("job_alerts").update({ last_notified_at: new Date().toISOString() }).eq("id", alert.id);
  }

  return { processed, notified };
}
