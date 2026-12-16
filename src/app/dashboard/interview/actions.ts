"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { generateText } from "@/lib/ai/providers";

// Never throws: returns null when no AI provider key is configured, so the
// caller can show a clear "not configured" state rather than fake feedback.
export async function getInterviewFeedback(question: string, transcript: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/interview");

  const text = transcript.trim();
  if (!text) return null;

  return generateText(`Interview question: "${question}"\n\nCandidate's answer (transcribed from speech): "${text}"`, {
    system:
      "You are an interview coach. Give brief, specific feedback (3-5 short bullet points) on structure, clarity, " +
      "and content for this answer to this question. Be constructive and direct. Plain text, no markdown headers.",
    userId: data.user.id,
  });
}
