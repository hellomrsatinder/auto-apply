"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendSmtpEmail } from "@/lib/email/smtp";

const FOLLOW_UP_DAYS = 5;
// Days until a recruiter might actually open an emailed CV link, unlike
// getResumeDownloadUrl's 60s (built for an immediate same-page click).
const RESUME_LINK_EXPIRY_SECONDS = 60 * 60 * 24 * 7;

function startOfCurrentMonthIso(): string {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

async function requireSeeker() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/queue");
  return { userId: data.user.id };
}

export async function updateAutoApplyDraft(id: string, subject: string, body: string) {
  const { userId } = await requireSeeker();
  const admin = createAdminClient();
  const { error } = await admin
    .from("auto_apply_queue")
    .update({ draft_subject: subject, draft_body: body })
    .eq("id", id)
    .eq("job_seeker_id", userId)
    .eq("status", "pending");
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/queue");
}

export async function rejectAutoApply(id: string) {
  const { userId } = await requireSeeker();
  const admin = createAdminClient();
  const { error } = await admin.from("auto_apply_queue").update({ status: "rejected" }).eq("id", id).eq("job_seeker_id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/queue");
}

export async function approveAndSendAutoApply(id: string): Promise<{ ok: boolean; message: string }> {
  const { userId } = await requireSeeker();
  const admin = createAdminClient();

  const { data: item } = await admin
    .from("auto_apply_queue")
    .select("id, job_id, recruiter_email, draft_subject, draft_body, status")
    .eq("id", id)
    .eq("job_seeker_id", userId)
    .maybeSingle();
  if (!item || item.status !== "pending") return { ok: false, message: "This draft is no longer pending." };

  const { data: subscription } = await admin
    .from("subscriptions")
    .select("plans(email_apply_limit)")
    .eq("job_seeker_id", userId)
    .eq("status", "active")
    .maybeSingle();
  const plan = Array.isArray(subscription?.plans) ? subscription.plans[0] : subscription?.plans;
  const emailApplyLimit = plan?.email_apply_limit ?? 0;
  const { count: sentThisMonth } = await admin
    .from("auto_apply_queue")
    .select("id", { count: "exact", head: true })
    .eq("job_seeker_id", userId)
    .eq("status", "sent")
    .gte("sent_at", startOfCurrentMonthIso());
  if ((sentThisMonth ?? 0) >= emailApplyLimit) {
    return { ok: false, message: `You've sent all ${emailApplyLimit} applications your plan allows this month - they reset next month.` };
  }

  const [{ data: connection }, { data: profile }] = await Promise.all([
    admin
      .from("user_email_connections")
      .select("smtp_host, smtp_port, smtp_username, smtp_password, from_name")
      .eq("job_seeker_id", userId)
      .maybeSingle(),
    admin.from("profiles").select("resume_url").eq("id", userId).maybeSingle(),
  ]);
  if (!connection) return { ok: false, message: "Connect an email account in Settings first." };

  let resumeLinkHtml = "";
  if (profile?.resume_url) {
    const { data: signed } = await admin.storage.from("resumes").createSignedUrl(profile.resume_url, RESUME_LINK_EXPIRY_SECONDS);
    if (signed?.signedUrl) resumeLinkHtml = `<p><a href="${signed.signedUrl}">Download my CV</a></p>`;
  }

  const bodyHtml = `<p>${item.draft_body.replace(/\n/g, "<br/>")}</p>${resumeLinkHtml}`;

  const result = await sendSmtpEmail(
    {
      host: connection.smtp_host,
      port: connection.smtp_port,
      username: connection.smtp_username,
      password: connection.smtp_password,
      fromName: connection.from_name,
    },
    item.recruiter_email,
    item.draft_subject,
    bodyHtml,
  );

  if (!result.ok) {
    await admin.from("auto_apply_queue").update({ status: "failed", failure_reason: result.error }).eq("id", id);
    revalidatePath("/dashboard/queue");
    return { ok: false, message: result.error };
  }

  await admin.from("auto_apply_queue").update({ status: "sent", sent_at: new Date().toISOString() }).eq("id", id);

  // Best-effort: the email already sent (the irreversible part) regardless
  // of whether this bookkeeping succeeds, so a duplicate-application race
  // or insert error here must never be reported back as a send failure.
  const { data: application } = await admin
    .from("applications")
    .insert({ job_id: item.job_id, job_seeker_id: userId, method: "auto" })
    .select("id")
    .maybeSingle();

  if (application) {
    await admin.from("follow_up_emails").insert({
      application_id: application.id,
      job_seeker_id: userId,
      scheduled_for: new Date(Date.now() + FOLLOW_UP_DAYS * 24 * 60 * 60 * 1000).toISOString(),
      body: `Following up on my application sent on ${new Date().toLocaleDateString()} - still very interested and happy to answer any questions.`,
    });
  }

  revalidatePath("/dashboard/queue");
  revalidatePath("/dashboard/applications");
  revalidatePath("/dashboard");
  return { ok: true, message: "Sent." };
}
