"use client";

import { useRef, useTransition } from "react";
import { addProviderKey, deleteProviderKey, setProviderKeyActive } from "./apiKeyActions";

const PROVIDERS = [
  { value: "clearbit", label: "Clearbit", hint: "Company industry, team size, LinkedIn" },
  { value: "apollo", label: "Apollo.io", hint: "Company data + hiring contacts (name, email, LinkedIn)" },
  { value: "hunter", label: "Hunter.io", hint: "Email finder, used as a fallback for contacts" },
  { value: "exa", label: "Exa.ai", hint: "Web-search fallback for career page URL + HQ country" },
];

export type ProviderKeyRow = {
  id: string;
  provider: string;
  label: string | null;
  maskedKey: string;
  isActive: boolean;
  createdAt: string;
};

export default function ApiKeysPanel({ keys }: { keys: ProviderKeyRow[] }) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await addProviderKey(formData);
      formRef.current?.reset();
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold tracking-tight">Enrichment API keys</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Used by the scraper to fill in Industry, Team Size, Website, Country, Company LinkedIn and Hiring Contact once per
          company. Lookups only run for companies that haven&apos;t been enriched yet, capped at 25 new companies per
          scraper run to control cost. Add several keys for the same provider to rotate through them automatically -
          a key that comes back exhausted (401/403/429) is disabled on its own and the next active one is tried, in
          the order they were added. Exa.ai only runs as a last-resort fallback when the structured providers and the
          free career-page guesser can&apos;t find a career page URL or HQ country.
        </p>
      </div>

      <form
        ref={formRef}
        action={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-xl border border-black/[0.06] bg-surface p-4 sm:grid-cols-[1fr_1fr_1fr_auto]"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Provider</label>
          <select
            name="provider"
            required
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          >
            {PROVIDERS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Label (optional)</label>
          <input
            type="text"
            name="label"
            placeholder="e.g. Primary account"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">API key</label>
          <input
            type="password"
            name="apiKey"
            required
            autoComplete="off"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50 sm:w-auto"
          >
            Add key
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2 text-xs text-foreground/50">
        {PROVIDERS.map((p) => (
          <span key={p.value} className="rounded-full bg-black/[0.03] px-2.5 py-1">
            <span className="font-medium text-foreground/70">{p.label}:</span> {p.hint}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-black/[0.06]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
              <th className="px-4 py-2 font-medium">Provider</th>
              <th className="px-4 py-2 font-medium">Label</th>
              <th className="px-4 py-2 font-medium">Key</th>
              <th className="px-4 py-2 font-medium">Added</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k.id} className="border-b border-black/[0.04] last:border-b-0">
                <td className="px-4 py-2.5 capitalize">{k.provider}</td>
                <td className="px-4 py-2.5 text-foreground/70">{k.label ?? "—"}</td>
                <td className="px-4 py-2.5 font-mono text-foreground/70">{k.maskedKey}</td>
                <td className="px-4 py-2.5 text-foreground/60">{new Date(k.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      k.isActive ? "bg-success-bg text-success-foreground" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {k.isActive ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={pending}
                      onClick={() => startTransition(() => setProviderKeyActive(k.id, !k.isActive))}
                      className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03] disabled:opacity-50"
                    >
                      {k.isActive ? "Disable" : "Enable"}
                    </button>
                    <button
                      disabled={pending}
                      onClick={() => startTransition(() => deleteProviderKey(k.id))}
                      className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {keys.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-sm text-foreground/60">
                  No API keys added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
