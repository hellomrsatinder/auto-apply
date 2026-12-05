import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateCompany } from "../actions";
import ContactsPanel from "../ContactsPanel";

const VERIFICATION_STATUSES = ["unverified", "pending", "verified"];

export const metadata = { title: "Edit company" };

export default async function EditCompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createAdminClient();

  const [{ data: company }, { data: contacts }, { count: jobCount }] = await Promise.all([
    supabase.from("companies").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("recruiter_contacts")
      .select("id, name, title, email, phone, linkedin_url, source")
      .eq("company_id", id)
      .order("fetched_at", { ascending: false }),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("company_id", id),
  ]);

  if (!company) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/companies" className="text-sm text-foreground/60 hover:text-accent">
        ← Back to companies
      </Link>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">{company.name}</h2>
      <p className="mt-1 text-sm text-foreground/60">
        {jobCount ?? 0} job{jobCount === 1 ? "" : "s"} linked to this company ·{" "}
        {company.enriched_at ? `Enriched ${new Date(company.enriched_at).toLocaleDateString()}` : "Not enriched yet"}
      </p>

      <form
        action={updateCompany.bind(null, company.id)}
        className="mt-6 flex flex-col gap-4 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Company name</label>
          <input
            type="text"
            name="name"
            required
            defaultValue={company.name}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Industry</label>
            <input
              type="text"
              name="industry"
              defaultValue={company.industry ?? ""}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Team size</label>
            <input
              type="text"
              name="team_size"
              defaultValue={company.team_size ?? ""}
              placeholder="e.g. 11-50"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Website</label>
            <input
              type="url"
              name="website"
              defaultValue={company.website ?? ""}
              placeholder="https://"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Company LinkedIn</label>
            <input
              type="url"
              name="linkedin_url"
              defaultValue={company.linkedin_url ?? ""}
              placeholder="https://linkedin.com/company/..."
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Career page</label>
            <input
              type="url"
              name="career_page_url"
              defaultValue={company.career_page_url ?? ""}
              placeholder="https://..."
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Verification</label>
            <select
              name="verification_status"
              defaultValue={company.verification_status}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              {VERIFICATION_STATUSES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="mt-1 self-start rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Save changes
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <ContactsPanel companyId={company.id} contacts={contacts ?? []} />
      </div>
    </div>
  );
}
