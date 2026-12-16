"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { testAiProviderKey, type AiProvider, type KeyTestResult } from "@/lib/ai/providers";

const PROVIDERS = ["anthropic", "openai"] as const;

function isProvider(value: string): value is AiProvider {
  return (PROVIDERS as readonly string[]).includes(value);
}

async function requireSeeker() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/settings");
  return { userId: data.user.id };
}

export async function addUserAiKey(formData: FormData): Promise<{ error?: string }> {
  const { userId } = await requireSeeker();

  const provider = String(formData.get("provider") ?? "");
  const apiKey = String(formData.get("apiKey") ?? "").trim();
  if (!isProvider(provider) || !apiKey) return { error: "A provider and API key are required." };

  const admin = createAdminClient();
  const { error } = await admin.from("user_ai_keys").insert({ job_seeker_id: userId, provider, api_key: apiKey });
  if (error) return { error: error.message };

  revalidatePath("/dashboard/settings");
  return {};
}

export async function testUserAiKeyById(id: string): Promise<KeyTestResult> {
  const { userId } = await requireSeeker();
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("user_ai_keys")
    .select("provider, api_key")
    .eq("id", id)
    .eq("job_seeker_id", userId)
    .maybeSingle();
  if (error || !data) throw new Error(error?.message ?? "Key not found.");
  return testAiProviderKey(data.provider, data.api_key);
}

export async function deleteUserAiKey(id: string) {
  const { userId } = await requireSeeker();
  const admin = createAdminClient();
  const { error } = await admin.from("user_ai_keys").delete().eq("id", id).eq("job_seeker_id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/settings");
}
