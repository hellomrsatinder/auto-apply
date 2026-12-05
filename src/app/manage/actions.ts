"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireJobsManager } from "@/lib/manage/guard";

function textOrNull(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  return s ? s : null;
}

function jobFields(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    company_name: String(formData.get("company_name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    summary: textOrNull(formData.get("summary")),
    external_url: String(formData.get("external_url") ?? "").trim(),
    apply_method: String(formData.get("apply_method") ?? "external_link"),
    location_type: String(formData.get("location_type") ?? "remote"),
    region_restriction: textOrNull(formData.get("region_restriction")),
    salary_range: textOrNull(formData.get("salary_range")),
    category_id: textOrNull(formData.get("category_id")),
    status: String(formData.get("status") ?? "pending_review"),
  };
}

export async function createJob(formData: FormData) {
  await requireJobsManager();
  const supabase = createAdminClient();

  const { error } = await supabase.from("jobs").insert(jobFields(formData));
  if (error) throw new Error(error.message);

  revalidatePath("/manage");
  redirect("/manage");
}

export async function updateJob(id: string, formData: FormData) {
  await requireJobsManager();
  const supabase = createAdminClient();

  const { error } = await supabase.from("jobs").update(jobFields(formData)).eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/manage");
  revalidatePath(`/manage/${id}`);
  redirect(`/manage/${id}`);
}

export async function quickSetStatus(id: string, status: string) {
  await requireJobsManager();
  const supabase = createAdminClient();

  const { error } = await supabase.from("jobs").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/manage");
}

export async function bulkSetStatus(ids: string[], status: string) {
  await requireJobsManager();
  if (ids.length === 0) return;
  const supabase = createAdminClient();

  const { error } = await supabase.from("jobs").update({ status }).in("id", ids);
  if (error) throw new Error(error.message);

  revalidatePath("/manage");
}

export async function bulkReject(ids: string[]) {
  await requireJobsManager();
  if (ids.length === 0) return;
  const supabase = createAdminClient();

  const { error } = await supabase.from("jobs").delete().in("id", ids);
  if (error) throw new Error(error.message);

  revalidatePath("/manage");
}

export async function markAsDuplicate(keepId: string, duplicateId: string) {
  await requireJobsManager();
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("jobs")
    .update({ status: "duplicate", duplicate_of_job_id: keepId })
    .eq("id", duplicateId);
  if (error) throw new Error(error.message);

  revalidatePath("/manage");
}
