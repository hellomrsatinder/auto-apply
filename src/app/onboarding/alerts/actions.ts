"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const FREQUENCIES = ["instant", "daily", "weekly"] as const;

export async function finishOnboardingWithAlert(formData: FormData) {
  const frequency = String(formData.get("frequency") ?? "");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if ((FREQUENCIES as readonly string[]).includes(frequency)) {
    await supabase.from("job_alerts").insert({
      job_seeker_id: user.id,
      name: "All new jobs",
      frequency,
    });
    await supabase
      .from("notification_preferences")
      .upsert({ profile_id: user.id, event_type: "job_alert", email: true }, { onConflict: "profile_id,event_type" });
  }

  redirect("/dashboard");
}
