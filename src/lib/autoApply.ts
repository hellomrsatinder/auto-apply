import { createAdminClient } from "@/lib/supabase/admin";
import { scoreJob, flattenJobSkills, type JobSkillsJoin } from "@/lib/matching";
import { generateText } from "@/lib/ai/providers";
import { getAppSetting } from "@/lib/appSettings";

const MAX_SEEKERS_PER_RUN = 25;
const MAX_JOBS_TO_CONSIDER = 30;

function startOfCurrentMonthIso(): string {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

// Called as a step appended to the scrape cron, same bounded-deadline shape
// as matchJobAlerts - only queues drafts for review, never sends anything.
export async function matchAutoApply(deadline: number): Promise<{ processed: number; queued: number }> {
  const supabase = createAdminClient();
  // A deliberately high bar by default - these emails go out to a real
  // recruiter, not just show up in a feed, so a loose/irrelevant match is
  // worse here than in matchJobAlerts. Admin-tunable: Settings > Jobs &
  // remote policy.
  const { minMatchPctForAutoApply: MIN_MATCH_PCT } = await getAppSetting(supabase, "jobs_remote_policy");

  const { data: seekers } = await supabase
    .from("profiles")
    .select("id, full_name, headline")
    .eq("role", "job_seeker")
    .eq("auto_apply_enabled", true)
    .limit(MAX_SEEKERS_PER_RUN);

  let processed = 0;
  let queued = 0;

  for (const seeker of seekers ?? []) {
    if (Date.now() > deadline) break;
    processed++;

    const { data: connection } = await supabase
      .from("user_email_connections")
      .select("is_verified")
      .eq("job_seeker_id", seeker.id)
      .maybeSingle();
    if (!connection?.is_verified) continue;

    const [{ data: subscription }, { count: queuedThisMonth }, { data: seekerSkills }] = await Promise.all([
      supabase
        .from("subscriptions")
        .select("plans(auto_apply_limit)")
        .eq("job_seeker_id", seeker.id)
        .eq("status", "active")
        .maybeSingle(),
      supabase
        .from("auto_apply_queue")
        .select("id", { count: "exact", head: true })
        .eq("job_seeker_id", seeker.id)
        .in("status", ["pending", "approved", "sent"])
        .gte("created_at", startOfCurrentMonthIso()),
      supabase.from("profile_skills").select("skill_id").eq("profile_id", seeker.id),
    ]);

    const plan = Array.isArray(subscription?.plans) ? subscription.plans[0] : subscription?.plans;
    const limit = plan?.auto_apply_limit ?? 0;
    let remaining = limit - (queuedThisMonth ?? 0);
    if (remaining <= 0) continue;

    const seekerSkillIds = new Set((seekerSkills ?? []).map((s) => s.skill_id));
    if (seekerSkillIds.size === 0) continue;

    const [{ data: alreadyQueued }, { data: alreadyApplied }] = await Promise.all([
      supabase.from("auto_apply_queue").select("job_id").eq("job_seeker_id", seeker.id),
      supabase.from("applications").select("job_id").eq("job_seeker_id", seeker.id),
    ]);
    const skipJobIds = new Set([...(alreadyQueued ?? []), ...(alreadyApplied ?? [])].map((r) => r.job_id));

    const { data: jobs } = await supabase
      .from("jobs")
      .select("id, title, company_name, company_id, description, job_skills(skill_id, skills(name))")
      .eq("status", "active")
      .eq("apply_method", "email")
      .not("company_id", "is", null)
      .order("posted_at", { ascending: false })
      .limit(MAX_JOBS_TO_CONSIDER);

    const candidates = (jobs ?? []).filter((j) => !skipJobIds.has(j.id)) as (NonNullable<typeof jobs>[number] & {
      job_skills: JobSkillsJoin;
    })[];
    if (candidates.length === 0) continue;

    const jobIds = candidates.map((j) => j.id);
    const companyIds = [...new Set(candidates.map((j) => j.company_id).filter((id): id is string => !!id))];
    const [{ data: jobContacts }, { data: companyContacts }] = await Promise.all([
      supabase.from("recruiter_contacts").select("job_id, email").not("email", "is", null).in("job_id", jobIds),
      companyIds.length
        ? supabase.from("recruiter_contacts").select("company_id, email").not("email", "is", null).is("job_id", null).in("company_id", companyIds)
        : Promise.resolve({ data: [] as { company_id: string; email: string }[] }),
    ]);
    const emailByJobId = new Map<string, string>();
    for (const c of jobContacts ?? []) if (c.job_id && c.email) emailByJobId.set(c.job_id, c.email);
    const emailByCompanyId = new Map<string, string>();
    for (const c of companyContacts ?? []) if (c.company_id && c.email && !emailByCompanyId.has(c.company_id)) {
      emailByCompanyId.set(c.company_id, c.email);
    }

    for (const job of candidates) {
      if (Date.now() > deadline || remaining <= 0) break;

      const recruiterEmail = emailByJobId.get(job.id) ?? (job.company_id ? emailByCompanyId.get(job.company_id) : undefined);
      if (!recruiterEmail) continue;

      const score = scoreJob(flattenJobSkills(job.job_skills), seekerSkillIds);
      if (score.matchPct === null || score.matchPct < MIN_MATCH_PCT) continue;

      const prompt = [
        `Candidate: ${seeker.full_name ?? "the candidate"}`,
        seeker.headline ? `Headline: ${seeker.headline}` : null,
        `Matched skills: ${score.matchedSkills.join(", ")}`,
        `Job: ${job.title} at ${job.company_name}`,
        `Job description: ${job.description?.slice(0, 1500) ?? ""}`,
      ]
        .filter(Boolean)
        .join("\n");

      const draft = await generateText(prompt, {
        system:
          "Write a concise, specific job-application email body (3 short paragraphs) for this candidate, to " +
          "be sent directly to the hiring contact. No placeholders like [Company Name] - use the real values " +
          "given. Plain text, no markdown, no subject line in the body.",
        userId: seeker.id,
      });
      if (!draft) continue;

      const { error } = await supabase.from("auto_apply_queue").insert({
        job_seeker_id: seeker.id,
        job_id: job.id,
        recruiter_email: recruiterEmail,
        draft_subject: `Application for ${job.title} at ${job.company_name}`,
        draft_body: draft,
      });
      if (!error) {
        queued++;
        remaining--;
      }
    }
  }

  return { processed, queued };
}
