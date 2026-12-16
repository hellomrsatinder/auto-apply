"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateText } from "@/lib/ai/providers";
import { sendEmail } from "@/lib/email/resend";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/messages");
  return { supabase, userId: data.user.id };
}

export async function sendMessage(conversationId: string, body: string) {
  const { supabase, userId } = await requireUser();
  const text = body.trim();
  if (!text) return;
  const { error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, sender_profile_id: userId, body: text });
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/messages/${conversationId}`);
  revalidatePath("/dashboard/messages");

  // Best-effort: the in-app notification is already written by the
  // on_message_inserted trigger - this only adds an email on top for
  // recipients who opted into it, and never blocks the reply on failure.
  await notifyRecipientsByEmail(conversationId, userId, text).catch(() => {});
}

async function notifyRecipientsByEmail(conversationId: string, senderId: string, body: string) {
  const admin = createAdminClient();
  const { data: conversation } = await admin
    .from("conversations")
    .select("job_seeker_id, company_id")
    .eq("id", conversationId)
    .maybeSingle();
  if (!conversation) return;

  let recipientIds: string[];
  if (senderId === conversation.job_seeker_id) {
    const { data: hiringPeople } = await admin
      .from("profiles")
      .select("id")
      .eq("company_id", conversation.company_id)
      .eq("role", "hiring_person");
    recipientIds = (hiringPeople ?? []).map((p) => p.id);
  } else {
    recipientIds = [conversation.job_seeker_id];
  }

  for (const recipientId of recipientIds) {
    const { data: pref } = await admin
      .from("notification_preferences")
      .select("email")
      .eq("profile_id", recipientId)
      .eq("event_type", "message")
      .maybeSingle();
    if (!pref?.email) continue;

    const { data: authUser } = await admin.auth.admin.getUserById(recipientId);
    const email = authUser?.user?.email;
    if (!email) continue;

    await sendEmail(
      email,
      "New message",
      `<p>${body.slice(0, 280)}</p><p><a href="${SITE_URL}/dashboard/messages/${conversationId}">Reply</a></p>`,
    );
  }
}

// Best-effort rewrite of a draft message into clearer, more professional
// wording - never throws, returns null if no AI provider key is configured
// or generation fails, so the caller falls back to sending the original text.
export async function improveWording(draft: string): Promise<string | null> {
  // Not userId-gated: this is shared between job seekers and hiring-person
  // accounts, and BYOK plan gating only applies to job seekers (see
  // src/lib/ai/providers.ts) - a hiring-person account has no subscription
  // row to look up and would otherwise always get forced into a BYOK path
  // it has no Settings UI to satisfy.
  await requireUser();
  const text = draft.trim();
  if (!text) return null;
  return generateText(text, {
    system:
      "Rewrite the user's draft message to a potential employer or job candidate so it reads clearer and more " +
      "professional, keeping the same meaning and length. Reply with only the rewritten message, no commentary.",
  });
}
