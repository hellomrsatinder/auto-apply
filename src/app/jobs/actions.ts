"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import { createClient } from "@/lib/supabase/server";

export async function saveSearchAsAlert(formData: FormData) {
  const q = String(formData.get("q") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const minSalary = String(formData.get("minSalary") ?? "").trim();
  const frequency = String(formData.get("frequency") ?? "daily");

  const alertParams = new URLSearchParams();
  if (q) alertParams.set("keywords", q);
  if (categoryId) alertParams.set("categoryId", categoryId);
  if (minSalary) alertParams.set("minSalary", minSalary);
  if (frequency) alertParams.set("frequency", frequency);
  const prefillQuery = alertParams.toString();
  const alertsHref = `/dashboard/alerts${prefillQuery ? `?${prefillQuery}` : ""}`;

  const { user, role } = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(alertsHref)}`);
  }
  if (role !== "job_seeker") {
    redirect("/dashboard");
  }

  const name = q ? `Jobs matching "${q}"` : "Saved search";
  const supabase = await createClient();
  const { error } = await supabase.from("job_alerts").insert({
    job_seeker_id: user.id,
    name,
    keywords: q || null,
    category_id: categoryId || null,
    min_salary_cents: minSalary ? Number(minSalary) * 100 : null,
    frequency,
  });

  if (error) {
    redirect(`/dashboard/alerts?error=${encodeURIComponent(error.message)}`);
  }
  redirect("/dashboard/alerts?created=1");
}
