"use client";

import { useTransition } from "react";
import type { JobsRemotePolicy } from "@/lib/appSettings";
import { updateJobsRemotePolicy } from "./appSettingsActions";

export default function JobsRemotePolicyPanel({ policy }: { policy: JobsRemotePolicy }) {
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(() => updateJobsRemotePolicy(formData));
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold tracking-tight">Jobs &amp; remote policy</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Controls how jobs are matched and listed. Everything below is live - these aren&apos;t placeholder
          numbers.
        </p>
      </div>

      <form action={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">Minimum match % for auto-apply</label>
          <p className="mb-2 text-xs text-foreground/50">
            The auto-apply cron (<code>matchAutoApply</code>) only drafts an application when a job scores at
            least this well against the seeker&apos;s skills.
          </p>
          <input
            type="number"
            name="minMatchPctForAutoApply"
            min={0}
            max={100}
            defaultValue={policy.minMatchPctForAutoApply}
            className="w-32 rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              name="allowHybridListings"
              defaultChecked={policy.allowHybridListings}
              className="h-4 w-4 rounded border-black/20 accent-accent"
            />
            Allow hybrid/onsite listings to go active
          </label>
          <p className="mt-1 ml-6 text-xs text-foreground/50">
            Off (default) enforces the site&apos;s remote-only promise: a job with location type hybrid or
            onsite is rejected when a manager tries to set it active, in <code>/manage</code>. The scraper
            already only ever creates jobs as remote, so this only matters for manually-created listings.
          </p>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save"}
        </button>
      </form>
    </div>
  );
}
