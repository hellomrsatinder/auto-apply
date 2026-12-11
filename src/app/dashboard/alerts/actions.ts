"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireSeeker() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/alerts");
  return { supabase, userId: data.user.id };
}

export async function createAlert(formData: FormData) {
  const { supabase, userId } = await requireSeeker();

  const name = String(formData.get("name") ?? "").trim();
  const keywords = String(formData.get("keywords") ?? "").trim() || null;
  const categoryId = String(formData.get("categoryId") ?? "").trim() || null;
  const minMatchPct = Number(formData.get("minMatchPct") ?? 0) || null;
  const minSalaryDollars = Number(formData.get("minSalary") ?? 0) || null;
  const frequency = String(formData.get("frequency") ?? "daily");
  if (!name) throw new Error("Give the alert a name.");

  const { error } = await supabase.from("job_alerts").insert({
    job_seeker_id: userId,
    name,
    keywords,
    category_id: categoryId,
    min_match_pct: minMatchPct,
    min_salary_cents: minSalaryDollars ? minSalaryDollars * 100 : null,
    frequency,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/alerts");
}

export async function setAlertActive(id: string, isActive: boolean) {
  const { supabase, userId } = await requireSeeker();
  const { error } = await supabase
    .from("job_alerts")
    .update({ is_active: isActive })
    .eq("id", id)
    .eq("job_seeker_id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/alerts");
}

export async function deleteAlert(id: string) {
  const { supabase, userId } = await requireSeeker();
  const { error } = await supabase.from("job_alerts").delete().eq("id", id).eq("job_seeker_id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/alerts");
}
