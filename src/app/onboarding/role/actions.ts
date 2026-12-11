"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function saveRole(formData: FormData) {
  const headline = String(formData.get("headline") ?? "").trim();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (headline) {
    await supabase.from("profiles").update({ headline }).eq("id", user.id);
  }

  redirect("/onboarding/location");
}
