"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function saveLocation(formData: FormData) {
  const location = String(formData.get("location") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "").trim();
  const overlapHours = String(formData.get("overlap_hours") ?? "").trim();
  const workAuthCountries = formData.getAll("work_auth").map(String).filter(Boolean);
  const languages = formData.getAll("languages").map(String).filter(Boolean);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("profiles")
    .update({
      location: location || null,
      timezone: timezone || null,
      overlap_hours: overlapHours || null,
      work_auth_countries: workAuthCountries,
      languages,
    })
    .eq("id", user.id);

  redirect("/onboarding/pay");
}
