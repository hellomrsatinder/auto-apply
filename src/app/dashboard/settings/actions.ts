"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendSmtpEmail } from "@/lib/email/smtp";

async function requireSeeker() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/settings");
  return { userId: data.user.id, email: data.user.email ?? null };
}

export async function connectEmailAccount(formData: FormData): Promise<{ error?: string }> {
  const { userId } = await requireSeeker();

  const smtpHost = String(formData.get("smtpHost") ?? "").trim();
  const smtpPort = Number(formData.get("smtpPort") ?? 587) || 587;
  const smtpUsername = String(formData.get("smtpUsername") ?? "").trim();
  const smtpPassword = String(formData.get("smtpPassword") ?? "").trim();
  const fromName = String(formData.get("fromName") ?? "").trim() || null;
  if (!smtpHost || !smtpUsername || !smtpPassword) {
    return { error: "Host, username and app password are all required." };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("user_email_connections").upsert({
    job_seeker_id: userId,
    smtp_host: smtpHost,
    smtp_port: smtpPort,
    smtp_username: smtpUsername,
    smtp_password: smtpPassword,
    from_name: fromName,
    is_verified: false,
  });
  if (error) return { error: error.message };

  revalidatePath("/dashboard/settings");
  return {};
}

export async function disconnectEmailAccount() {
  const { userId } = await requireSeeker();
  const admin = createAdminClient();
  const { error } = await admin.from("user_email_connections").delete().eq("job_seeker_id", userId);
  if (error) throw new Error(error.message);
  // Nothing left to send auto-apply emails from or with.
  await admin.from("profiles").update({ auto_apply_enabled: false }).eq("id", userId);
  revalidatePath("/dashboard/settings");
}

export async function setAutoApplyEnabled(enabled: boolean) {
  const { userId } = await requireSeeker();
  const admin = createAdminClient();
  const { error } = await admin.from("profiles").update({ auto_apply_enabled: enabled }).eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/settings");
}

export async function sendTestEmail(): Promise<{ ok: boolean; message: string }> {
  const { userId, email } = await requireSeeker();
  if (!email) return { ok: false, message: "No account email on file to send a test to." };

  const admin = createAdminClient();
  const { data: connection } = await admin
    .from("user_email_connections")
    .select("smtp_host, smtp_port, smtp_username, smtp_password, from_name")
    .eq("job_seeker_id", userId)
    .maybeSingle();
  if (!connection) return { ok: false, message: "Connect an email account first." };

  const result = await sendSmtpEmail(
    {
      host: connection.smtp_host,
      port: connection.smtp_port,
      username: connection.smtp_username,
      password: connection.smtp_password,
      fromName: connection.from_name,
    },
    email,
    "Remote Job Feed - test email",
    "<p>Your connected email account is working. Auto-apply emails will send from this address.</p>",
  );

  if (result.ok) {
    await admin.from("user_email_connections").update({ is_verified: true }).eq("job_seeker_id", userId);
    revalidatePath("/dashboard/settings");
    return { ok: true, message: `Sent - check ${email}.` };
  }
  return { ok: false, message: result.error };
}
