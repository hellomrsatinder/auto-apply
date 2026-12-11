"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { generateText } from "@/lib/ai/providers";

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
}

// Best-effort rewrite of a draft message into clearer, more professional
// wording - never throws, returns null if no AI provider key is configured
// or generation fails, so the caller falls back to sending the original text.
export async function improveWording(draft: string): Promise<string | null> {
  await requireUser();
  const text = draft.trim();
  if (!text) return null;
  return generateText(text, {
    system:
      "Rewrite the user's draft message to a potential employer or job candidate so it reads clearer and more " +
      "professional, keeping the same meaning and length. Reply with only the rewritten message, no commentary.",
  });
}
