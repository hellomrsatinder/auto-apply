"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/notifications");
  return { supabase, userId: data.user.id };
}

export async function markNotificationRead(id: string) {
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("profile_id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard");
}

export async function markAllNotificationsRead() {
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("profile_id", userId)
    .is("read_at", null);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard");
}

export async function setNotificationPreference(eventType: string, channel: "in_app" | "email", value: boolean) {
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("notification_preferences")
    .upsert({ profile_id: userId, event_type: eventType, [channel]: value }, { onConflict: "profile_id,event_type" });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/notifications");
}
