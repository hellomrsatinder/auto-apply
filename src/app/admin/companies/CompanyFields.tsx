const VERIFICATION_STATUSES = ["unverified", "pending", "verified"];

type CompanyDefaults = {
  name?: string;
  industry?: string | null;
  team_size?: string | null;
  website?: string | null;
  linkedin_url?: string | null;
  career_page_url?: string | null;
  country?: string | null;
  verification_status?: string;
};

export default function CompanyFields({ company = {} }: { company?: CompanyDefaults }) {
  return (
    <>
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
          <label className="mb-1 block text-xs font-medium text-foreground/50">Country</label>
          <input
            type="text"
            name="country"
            defaultValue={company.country ?? ""}
            placeholder="e.g. United States"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Verification</label>
        <select
          name="verification_status"
          defaultValue={company.verification_status ?? "unverified"}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          {VERIFICATION_STATUSES.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
