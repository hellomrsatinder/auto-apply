"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function saveProfileDetails(formData: FormData) {
  const headline = String(formData.get("headline") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const discoverable = formData.get("discoverable") === "on";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("profiles")
    .update({ headline: headline || null, bio: bio || null, discoverable })
    .eq("id", user.id);

  redirect("/onboarding/alerts");
}
