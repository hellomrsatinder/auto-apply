import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateCompany } from "../actions";
import ContactsPanel from "../ContactsPanel";

const VERIFICATION_STATUSES = ["unverified", "pending", "verified"];

const STATUS_STYLE: Record<string, string> = {
  active: "bg-success-bg text-success-foreground",
  pending_review: "bg-warning-bg text-warning-foreground",
  expired: "bg-slate-100 text-slate-600",
  flagged: "bg-danger-bg text-danger-foreground",
  duplicate: "bg-slate-100 text-slate-600",
};

export const metadata = { title: "Company" };

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createAdminClient();

  const [{ data: company }, { data: contacts }, { data: jobs }] = await Promise.all([
    supabase.from("companies").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("recruiter_contacts")
      .select("id, name, title, email, phone, linkedin_url, source")
      .eq("company_id", id)
      .order("fetched_at", { ascending: false }),
    supabase
      .from("jobs")
      .select("id, title, status, posted_at, external_url")
      .eq("company_id", id)
      .order("posted_at", { ascending: false }),
  ]);

  if (!company) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/companies" className="text-sm text-foreground/60 hover:text-accent">
        ← Back to companies
      </Link>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">{company.name}</h2>
      <p className="mt-1 text-sm text-foreground/60">
        {(jobs ?? []).length} job{(jobs ?? []).length === 1 ? "" : "s"} linked to this company ·{" "}
        {company.enriched_at ? `Enriched ${new Date(company.enriched_at).toLocaleDateString()}` : "Not enriched yet"}
      </p>

      <div className="mt-6 overflow-x-auto rounded-xl border border-black/[0.06] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
              <th className="px-4 py-3 font-medium">Job</th>
              <th className="py-3 pr-4 font-medium">Posted</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 pr-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(jobs ?? []).map((j) => (
              <tr key={j.id} className="border-b border-black/[0.04] last:border-b-0 hover:bg-surface">
                <td className="px-4 py-3 font-medium">{j.title}</td>
                <td className="py-3 pr-4 text-foreground/70">{new Date(j.posted_at).toLocaleDateString()}</td>
                <td className="py-3 pr-4">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLE[j.status] ?? "bg-slate-100 text-slate-600"}`}>
                    {j.status.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-1.5">
                    <Link href={`/manage/${j.id}`} className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]">
                      Edit
                    </Link>
                    <a
                      href={j.external_url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
                    >
                      View ↗
                    </a>
                  </div>
                </td>
              </tr>
            ))}
            {(jobs ?? []).length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-sm text-foreground/60">
                  No jobs from this company yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h3 className="mt-6 text-base font-semibold tracking-tight">Company details</h3>
      <form
        action={updateCompany.bind(null, company.id)}
        className="mt-2 flex flex-col gap-4 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm"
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
