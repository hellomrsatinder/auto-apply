"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const FREQUENCIES = ["daily", "twice_weekly", "weekly"] as const;

export async function saveAlertsAndPrivacy(formData: FormData) {
  const frequency = String(formData.get("frequency") ?? "off");
  const appNotifications = formData.get("app_notifications") === "on";
  const weeklyDigest = formData.get("weekly_digest") === "on";
  const careerTips = formData.get("career_tips") === "on";
  const partnerOffers = formData.get("partner_offers") === "on";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const wantsAlert = (FREQUENCIES as readonly string[]).includes(frequency);

  const { data: existingAlert } = await supabase
    .from("job_alerts")
    .select("id")
    .eq("job_seeker_id", user.id)
    .eq("name", "All new jobs")
    .maybeSingle();

  if (existingAlert) {
    await supabase
      .from("job_alerts")
      .update(wantsAlert ? { frequency, is_active: true } : { is_active: false })
      .eq("id", existingAlert.id);
  } else if (wantsAlert) {
    await supabase.from("job_alerts").insert({ job_seeker_id: user.id, name: "All new jobs", frequency, is_active: true });
  }

  const { error: notifError } = await supabase.from("notification_preferences").upsert(
    [
      { profile_id: user.id, event_type: "job_alert", email: wantsAlert, in_app: appNotifications },
      { profile_id: user.id, event_type: "weekly_digest", email: weeklyDigest, in_app: weeklyDigest },
      { profile_id: user.id, event_type: "career_tips", email: careerTips, in_app: false },
      { profile_id: user.id, event_type: "partner_offers", email: partnerOffers, in_app: false },
    ],
    { onConflict: "profile_id,event_type" },
  );
  if (notifError) throw new Error(notifError.message);

  redirect("/onboarding/plan");
}
