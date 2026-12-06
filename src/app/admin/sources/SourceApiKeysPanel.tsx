"use client";

import { useRef, useState, useTransition } from "react";
import { addSourceApiKey, checkSourceApiKey, deleteSourceApiKey, setSourceApiKeyStatus } from "./actions";

export type SourceApiKeyRow = {
  id: string;
  label: string | null;
  maskedKey: string;
  email: string | null;
  expiresAt: string | null;
  status: "active" | "exhausted";
  lastCheckedAt: string | null;
  lastCheckOk: boolean | null;
};

export default function SourceApiKeysPanel({ sourceId, keys }: { sourceId: string; keys: SourceApiKeyRow[] }) {
  const [pending, startTransition] = useTransition();
  const [checkResults, setCheckResults] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  function handleAdd(formData: FormData) {
    startTransition(async () => {
      await addSourceApiKey(sourceId, formData);
      formRef.current?.reset();
    });
  }

  function handleCheck(id: string) {
    startTransition(async () => {
      const result = await checkSourceApiKey(id, sourceId);
      setCheckResults((prev) => ({ ...prev, [id]: result.message }));
    });
  }

  return (
    <div>
      <h2 className="text-base font-semibold tracking-tight">API keys</h2>
      <p className="mt-1 text-sm text-foreground/60">
        Only needed if this source requires a key to fetch. Multiple keys can be added for rotation - the scraper
        automatically moves to the next active key when one comes back exhausted (HTTP 401/403/429).
      </p>

      <div className="mt-3 space-y-2">
        {keys.map((k) => (
          <div key={k.id} className="rounded-lg border border-black/[0.06] p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {k.label && <span className="mr-2 font-medium">{k.label}</span>}
                <span className="font-mono text-foreground/70">{k.maskedKey}</span>
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  k.status === "active" ? "bg-success-bg text-success-foreground" : "bg-danger-bg text-danger-foreground"
                }`}
              >
                {k.status}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-foreground/60">
              {k.email && <span>{k.email}</span>}
              {k.expiresAt && <span>Expires {new Date(k.expiresAt).toLocaleDateString()}</span>}
              {k.lastCheckedAt && (
                <span>
                  Last checked {new Date(k.lastCheckedAt).toLocaleString()} - {k.lastCheckOk ? "OK" : "failed"}
                </span>
              )}
            </div>
            {checkResults[k.id] && <p className="mt-1 text-xs text-foreground/70">{checkResults[k.id]}</p>}
            <div className="mt-2 flex items-center gap-1.5">
              <button
                disabled={pending}
                onClick={() => handleCheck(k.id)}
                className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03] disabled:opacity-50"
              >
                Check key
              </button>
              <button
                disabled={pending}
                onClick={() => startTransition(() => setSourceApiKeyStatus(k.id, sourceId, k.status === "active" ? "exhausted" : "active"))}
                className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03] disabled:opacity-50"
              >
                Mark {k.status === "active" ? "exhausted" : "active"}
              </button>
              <button
                disabled={pending}
                onClick={() => startTransition(() => deleteSourceApiKey(k.id, sourceId))}
                className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {keys.length === 0 && <p className="text-sm text-foreground/50">No API keys added yet.</p>}
      </div>

      <form
        ref={formRef}
        action={handleAdd}
        className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-dashed border-black/15 p-3 sm:grid-cols-[1fr_1.5fr_1fr_1fr_auto]"
      >
        <input
          type="text"
          name="label"
          placeholder="Label, e.g. scrape.do token"
          className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
        />
        <input
          type="password"
          name="apiKey"
          required
          autoComplete="off"
          placeholder="API key"
          className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
        />
        <input
          type="email"
          name="email"
          placeholder="Account email (optional)"
          className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
        />
        <input
          type="date"
          name="expiresAt"
          className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          + Add key
        </button>
      </form>
    </div>
  );
}
