"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const LEVELS = ["entry", "mid", "senior", "lead", "director"] as const;
const YEARS = ["lt_1", "1_2", "3_5", "6_9", "10_plus"] as const;

export async function saveRole(formData: FormData) {
  const categoryIds = formData.getAll("categories").map(String).filter(Boolean);
  const level = String(formData.get("level") ?? "");
  const recentJobTitle = String(formData.get("recent_job_title") ?? "").trim();
  const yearsExperience = String(formData.get("years_experience") ?? "");
  const desiredTitles = String(formData.get("desired_titles") ?? "").trim();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("profiles")
    .update({
      experience_level: (LEVELS as readonly string[]).includes(level) ? level : null,
      recent_job_title: recentJobTitle || null,
      years_experience: (YEARS as readonly string[]).includes(yearsExperience) ? yearsExperience : null,
      desired_titles: desiredTitles || null,
    })
    .eq("id", user.id);

  // Full-replace: simpler and safe at this cardinality (a handful of rows)
  // than diffing which categories were added/removed.
  await supabase.from("profile_categories").delete().eq("job_seeker_id", user.id);
  if (categoryIds.length > 0) {
    await supabase
      .from("profile_categories")
      .insert(categoryIds.map((category_id) => ({ job_seeker_id: user.id, category_id })));
  }

  redirect("/onboarding/location");
}
