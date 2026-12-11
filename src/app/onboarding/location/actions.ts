"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function saveLocation(formData: FormData) {
  const location = String(formData.get("location") ?? "").trim();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (location) {
    await supabase.from("profiles").update({ location }).eq("id", user.id);
  }

  redirect("/onboarding/cv");
}
