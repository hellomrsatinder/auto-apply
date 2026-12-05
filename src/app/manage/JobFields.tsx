const STATUSES = ["pending_review", "active", "expired", "flagged", "duplicate"];
const LOCATION_TYPES = ["remote", "hybrid", "onsite"];
const APPLY_METHODS = ["external_link", "email", "platform_form"];

type JobDefaults = {
  title?: string;
  company_name?: string;
  description?: string;
  summary?: string | null;
  external_url?: string;
  apply_method?: string;
  location_type?: string;
  region_restriction?: string | null;
  salary_range?: string | null;
  category_id?: string | null;
  status?: string;
};

export default function JobFields({
  job = {},
  categories,
}: {
  job?: JobDefaults;
  categories: { id: string; name: string }[];
}) {
  return (
    <>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Title</label>
        <input
          type="text"
          name="title"
          required
          defaultValue={job.title}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Company name</label>
        <input
          type="text"
          name="company_name"
          required
          defaultValue={job.company_name}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Description</label>
        <textarea
          name="description"
          rows={8}
          defaultValue={job.description}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Summary</label>
        <textarea
          name="summary"
          rows={2}
          maxLength={200}
          defaultValue={job.summary ?? ""}
          placeholder="Short one- or two-line summary shown in the jobs list"
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Apply URL</label>
          <input
            type="url"
            name="external_url"
            required
            defaultValue={job.external_url}
            placeholder="https://"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Apply method</label>
          <select
            name="apply_method"
            defaultValue={job.apply_method ?? "external_link"}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          >
            {APPLY_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Location type</label>
          <select
            name="location_type"
            defaultValue={job.location_type ?? "remote"}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          >
            {LOCATION_TYPES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Region restriction</label>
          <input
            type="text"
            name="region_restriction"
            defaultValue={job.region_restriction ?? ""}
            placeholder="e.g. US only"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Salary range</label>
          <input
            type="text"
            name="salary_range"
            defaultValue={job.salary_range ?? ""}
            placeholder="e.g. $80k - $100k"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Category</label>
          <select
            name="category_id"
            defaultValue={job.category_id ?? ""}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          >
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Status</label>
        <select
          name="status"
          defaultValue={job.status ?? "pending_review"}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
