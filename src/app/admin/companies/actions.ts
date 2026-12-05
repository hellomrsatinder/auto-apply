"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";

function textOrNull(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  return s ? s : null;
}

function companyFields(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    industry: textOrNull(formData.get("industry")),
    team_size: textOrNull(formData.get("team_size")),
    website: textOrNull(formData.get("website")),
    linkedin_url: textOrNull(formData.get("linkedin_url")),
    career_page_url: textOrNull(formData.get("career_page_url")),
    country: textOrNull(formData.get("country")),
    verification_status: String(formData.get("verification_status") ?? "unverified"),
  };
}

export async function createCompany(formData: FormData) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const fields = companyFields(formData);
  if (!fields.name) throw new Error("Company name is required.");

  const { data, error } = await supabase.from("companies").insert(fields).select("id").single();
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "create_company", "company", data.id, fields);
  revalidatePath("/admin/companies");
  redirect(`/admin/companies/${data.id}`);
}

export async function updateCompany(id: string, formData: FormData) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const fields = companyFields(formData);
  if (!fields.name) throw new Error("Company name is required.");

  const { error } = await supabase.from("companies").update(fields).eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "update_company", "company", id, fields);
  revalidatePath(`/admin/companies/${id}`);
  revalidatePath("/admin/companies");
  revalidatePath("/manage");
}

export async function deleteCompany(id: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  // recruiter_contacts cascade-delete with the company; jobs.company_id is
  // set null (jobs themselves aren't touched).
  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "delete_company", "company", id, {});
  revalidatePath("/admin/companies");
  revalidatePath("/manage");
}

export async function addContact(companyId: string, formData: FormData) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const fields = {
    company_id: companyId,
    name: textOrNull(formData.get("name")),
    title: textOrNull(formData.get("title")),
    email: textOrNull(formData.get("email")),
    phone: textOrNull(formData.get("phone")),
    linkedin_url: textOrNull(formData.get("linkedin_url")),
    source: "manual",
  };
  if (!fields.name && !fields.email) throw new Error("A contact needs at least a name or email.");

  const { data, error } = await supabase.from("recruiter_contacts").insert(fields).select("id").single();
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "add_contact", "recruiter_contact", data.id, { companyId });
  revalidatePath(`/admin/companies/${companyId}`);
  revalidatePath("/manage");
}

export async function updateContact(id: string, companyId: string, formData: FormData) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const fields = {
    name: textOrNull(formData.get("name")),
    title: textOrNull(formData.get("title")),
    email: textOrNull(formData.get("email")),
    phone: textOrNull(formData.get("phone")),
    linkedin_url: textOrNull(formData.get("linkedin_url")),
  };

  const { error } = await supabase.from("recruiter_contacts").update(fields).eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "update_contact", "recruiter_contact", id, {});
  revalidatePath(`/admin/companies/${companyId}`);
  revalidatePath("/manage");
}

export async function deleteContact(id: string, companyId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase.from("recruiter_contacts").delete().eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "delete_contact", "recruiter_contact", id, { companyId });
  revalidatePath(`/admin/companies/${companyId}`);
  revalidatePath("/manage");
}
