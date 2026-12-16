import { createAdminClient } from "@/lib/supabase/admin";
import { sendSmtpEmail } from "@/lib/email/smtp";

const MAX_FOLLOW_UPS_PER_RUN = 50;

type DueFollowUp = {
  id: string;
  job_seeker_id: string;
  body: string;
  applications: { job_id: string } | { job_id: string }[] | null;
};

// Called as a step appended to the check-keys cron (once a day is plenty -
// these are scheduled days out, not time-sensitive to the minute), not its
// own cron job: the Vercel Hobby plan already has two. `deadline` is a
// wall-clock cutoff (epoch ms), same bounded-slice pattern as
// matchJobAlerts/matchAutoApply on the scrape cron.
export async function sendDueFollowUps(deadline: number): Promise<{ sent: number; cancelled: number }> {
  const supabase = createAdminClient();
  const { data: dueRows } = await supabase
    .from("follow_up_emails")
    .select("id, job_seeker_id, body, applications(job_id)")
    .eq("status", "pending")
    .lte("scheduled_for", new Date().toISOString())
    .limit(MAX_FOLLOW_UPS_PER_RUN);

  let sent = 0;
  let cancelled = 0;

  for (const row of (dueRows ?? []) as DueFollowUp[]) {
    if (Date.now() > deadline) break;

    const application = Array.isArray(row.applications) ? row.applications[0] : row.applications;
    const jobId = application?.job_id;

    const cancel = async (reason: string) => {
      await supabase.from("follow_up_emails").update({ status: "cancelled", cancel_reason: reason }).eq("id", row.id);
      cancelled++;
    };

    if (!jobId) {
      await cancel("Original application record not found.");
      continue;
    }

    const [{ data: queueItem }, { data: connection }, { data: job }] = await Promise.all([
      supabase
        .from("auto_apply_queue")
        .select("recruiter_email, draft_subject")
        .eq("job_seeker_id", row.job_seeker_id)
        .eq("job_id", jobId)
        .maybeSingle(),
      supabase
        .from("user_email_connections")
        .select("smtp_host, smtp_port, smtp_username, smtp_password, from_name")
        .eq("job_seeker_id", row.job_seeker_id)
        .maybeSingle(),
      supabase.from("jobs").select("title, company_name").eq("id", jobId).maybeSingle(),
    ]);

    if (!connection) {
      await cancel("Email account disconnected since this follow-up was scheduled.");
      continue;
    }
    if (!queueItem?.recruiter_email) {
      await cancel("Original recruiter contact no longer on file.");
      continue;
    }

    const subject = job ? `Following up: ${job.title} at ${job.company_name}` : `Following up: ${queueItem.draft_subject}`;
    const result = await sendSmtpEmail(
      {
        host: connection.smtp_host,
        port: connection.smtp_port,
        username: connection.smtp_username,
        password: connection.smtp_password,
        fromName: connection.from_name,
      },
      queueItem.recruiter_email,
      subject,
      `<p>${row.body.replace(/\n/g, "<br/>")}</p>`,
    );

    if (!result.ok) {
      await cancel(`Send failed: ${result.error}`);
      continue;
    }

    await supabase.from("follow_up_emails").update({ status: "sent" }).eq("id", row.id);
    sent++;
  }

  return { sent, cancelled };
}
