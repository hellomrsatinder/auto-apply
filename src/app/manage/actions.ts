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

export async function quickEditJob(
  jobId: string,
  companyId: string | null,
  contactId: string | null,
  formData: FormData,
) {
  await requireJobsManager();
  const supabase = createAdminClient();

  const hiringName = textOrNull(formData.get("hiringPersonName"));
  const hiringEmail = textOrNull(formData.get("hiringPersonEmail"));
  const skillIds = formData.getAll("skillIds").map(String);

  if (companyId) {
    if (contactId) {
      const { error } = await supabase
        .from("recruiter_contacts")
        .update({ name: hiringName, email: hiringEmail })
        .eq("id", contactId);
      if (error) throw new Error(error.message);
    } else if (hiringName || hiringEmail) {
      const { error } = await supabase
        .from("recruiter_contacts")
        .insert({ company_id: companyId, name: hiringName, email: hiringEmail, source: "manual" });
      if (error) throw new Error(error.message);
    }
  }

  const { error: deleteError } = await supabase.from("job_skills").delete().eq("job_id", jobId);
  if (deleteError) throw new Error(deleteError.message);
  if (skillIds.length > 0) {
    const { error: insertError } = await supabase
      .from("job_skills")
      .insert(skillIds.map((skillId) => ({ job_id: jobId, skill_id: skillId })));
    if (insertError) throw new Error(insertError.message);
  }

  revalidatePath("/manage");
}

// Many scraped jobs only ever get a free-text company_name - no row in
// `companies`, so there's nothing to attach a website/career page to.
// Links to an existing company by name when one already exists (so the
// same employer doesn't end up with duplicate rows across jobs),
// otherwise creates one from the submitted fields.
export async function addCompanyDetails(jobId: string, formData: FormData) {
  await requireJobsManager();
  const supabase = createAdminClient();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Company name is required.");

  const { data: existing } = await supabase.from("companies").select("id").ilike("name", name).maybeSingle();

  let companyId = existing?.id;
  if (!companyId) {
    const fields = {
      name,
      website: textOrNull(formData.get("website")),
      career_page_url: textOrNull(formData.get("career_page_url")),
      linkedin_url: textOrNull(formData.get("linkedin_url")),
      industry: textOrNull(formData.get("industry")),
      team_size: textOrNull(formData.get("team_size")),
      country: textOrNull(formData.get("country")),
    };
    const { data, error } = await supabase.from("companies").insert(fields).select("id").single();
    if (error) throw new Error(error.message);
    companyId = data.id;
  }

  const { error: linkError } = await supabase.from("jobs").update({ company_id: companyId }).eq("id", jobId);
  if (linkError) throw new Error(linkError.message);

  revalidatePath("/manage");
  revalidatePath(`/manage/${jobId}`);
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
