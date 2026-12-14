"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";
import { enrichCompany, exaFindCareerPage, findCompanyContacts } from "@/lib/enrichment/providers";
import { guessCareerPageUrl } from "@/lib/enrichment/careerPage";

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

// Looks up the company itself (by name, via the configured People Data Labs/
// Apollo/Hunter keys) - never a single job posting. The scraper already
// does this automatically, but only once, the first time it sees a
// brand-new company; this is the same lookup run on demand for a
// company that already exists (manually added, or enriched before
// keys were configured). Only fills fields the admin hasn't already
// set, so it can never clobber a manual edit.
export async function enrichCompanyNow(id: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { data: company } = await supabase
    .from("companies")
    .select("name, website, industry, team_size, linkedin_url, domain, career_page_url, country")
    .eq("id", id)
    .maybeSingle();
  if (!company) throw new Error("Company not found.");

  const { company: info, contacts } = await enrichCompany(company.name);
  const website = company.website ?? info.website;

  const updates: Record<string, string> = {};
  if (!company.website && info.website) updates.website = info.website;
  if (!company.industry && info.industry) updates.industry = info.industry;
  if (!company.team_size && info.teamSize) updates.team_size = info.teamSize;
  if (!company.linkedin_url && info.linkedinUrl) updates.linkedin_url = info.linkedinUrl;
  if (!company.domain && info.domain) updates.domain = info.domain;
  if (!company.country && info.country) updates.country = info.country;

  if (!company.career_page_url) {
    const careerPageUrl =
      (website ? await guessCareerPageUrl(website) : null) ?? (await exaFindCareerPage(company.name, website));
    if (careerPageUrl) updates.career_page_url = careerPageUrl;
  }

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase.from("companies").update(updates).eq("id", id);
    if (error) throw new Error(error.message);
  }

  // Only add a contact if this company doesn't have one yet - repeated
  // clicks (e.g. to pick up a newly-added provider key) shouldn't pile
  // up duplicate contacts every time.
  const { count: existingContacts } = await supabase
    .from("recruiter_contacts")
    .select("id", { count: "exact", head: true })
    .eq("company_id", id);
  const contactsToInsert = existingContacts && existingContacts > 0 ? [] : contacts;

  if (contactsToInsert.length > 0) {
    await supabase.from("recruiter_contacts").insert(
      contactsToInsert.map((c) => ({
        company_id: id,
        name: c.name,
        email: c.email,
        linkedin_url: c.linkedinUrl,
        source: c.source,
      })),
    );
  }

  await logAdminAction(adminId, "enrich_company", "company", id, {
    ...updates,
    contactsFound: contactsToInsert.length,
  });
  revalidatePath(`/admin/companies/${id}`);
  revalidatePath("/admin/companies");
  revalidatePath("/manage");

  return { fieldsFound: Object.keys(updates).length, contactsFound: contactsToInsert.length };
}

// Runs inside a serverless function (same constraint as the scraper's own
// cron route), so this is time-boxed the same way: process as many
// never-enriched companies as fit in the budget and stop cleanly, rather
// than risk the platform killing the request mid-batch. Whatever's left
// just shows up again next time this is clicked, or gets picked up the
// next time the scraper itself sees one of these companies.
const BULK_ENRICH_DEADLINE_MS = 45_000;

export async function enrichPendingCompanies() {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const startedAt = Date.now();

  const { data: companies, error } = await supabase
    .from("companies")
    .select("id, name, website, career_page_url")
    .is("enriched_at", null)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw new Error(error.message);

  let processed = 0;
  let withData = 0;
  let withCareerPage = 0;

  for (const company of companies ?? []) {
    if (Date.now() - startedAt >= BULK_ENRICH_DEADLINE_MS) break;
    processed++;

    const { company: info, contacts } = await enrichCompany(company.name);
    await supabase
      .from("companies")
      .update({
        industry: info.industry,
        team_size: info.teamSize,
        website: info.website,
        linkedin_url: info.linkedinUrl,
        domain: info.domain,
        country: info.country,
        enriched_at: new Date().toISOString(),
      })
      .eq("id", company.id);
    if (info.website || info.industry) withData++;

    if (contacts.length > 0) {
      await supabase.from("recruiter_contacts").insert(
        contacts.map((c) => ({
          company_id: company.id,
          name: c.name,
          email: c.email,
          linkedin_url: c.linkedinUrl,
          source: c.source,
        })),
      );
    }

    if (!company.career_page_url) {
      const website = info.website ?? company.website ?? null;
      const careerPageUrl = (website ? await guessCareerPageUrl(website) : null) ?? (await exaFindCareerPage(company.name, website));
      if (careerPageUrl) {
        await supabase.from("companies").update({ career_page_url: careerPageUrl }).eq("id", company.id);
        withCareerPage++;
      }
    }
  }

  await logAdminAction(adminId, "enrich_pending_companies", "company", null, { processed, withData, withCareerPage });
  revalidatePath("/admin/companies");
  revalidatePath("/manage");

  return { processed, withData, withCareerPage };
}

// Same time-boxing as enrichPendingCompanies, for the same reason (runs
// inside a serverless function with a hard wall-clock limit).
const FIND_CONTACTS_DEADLINE_MS = 45_000;

export async function findMissingHiringContacts() {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const startedAt = Date.now();

  const { data: contactRows } = await supabase.from("recruiter_contacts").select("company_id");
  const idsWithContacts = new Set((contactRows ?? []).map((c) => c.company_id));

  const { data: companies, error } = await supabase
    .from("companies")
    .select("id, name, domain, website")
    .order("created_at", { ascending: true })
    .limit(2000);
  if (error) throw new Error(error.message);

  const missing = (companies ?? []).filter((c) => !idsWithContacts.has(c.id));

  let processed = 0;
  let found = 0;

  for (const company of missing) {
    if (Date.now() - startedAt >= FIND_CONTACTS_DEADLINE_MS) break;
    processed++;

    const contacts = await findCompanyContacts(company.name, company.domain, company.website);
    if (contacts.length === 0) continue;
    found++;

    await supabase.from("recruiter_contacts").insert(
      contacts.map((c) => ({
        company_id: company.id,
        name: c.name,
        email: c.email,
        linkedin_url: c.linkedinUrl,
        source: c.source,
      })),
    );
  }

  await logAdminAction(adminId, "find_hiring_contacts", "company", null, { processed, found, missingTotal: missing.length });
  revalidatePath("/admin/companies");
  revalidatePath("/manage");

  return { processed, found };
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
