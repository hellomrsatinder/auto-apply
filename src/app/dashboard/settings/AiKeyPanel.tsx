"use client";

import { useRef, useState, useTransition } from "react";
import { addUserAiKey, deleteUserAiKey, testUserAiKeyById } from "./aiKeyActions";
import type { KeyTestResult } from "@/lib/ai/providers";

const PROVIDERS = [
  { value: "anthropic", label: "Anthropic (Claude)" },
  { value: "openai", label: "OpenAI" },
];

export type UserAiKeyRow = {
  id: string;
  provider: string;
  maskedKey: string;
  createdAt: string;
};

export default function AiKeyPanel({ keys }: { keys: UserAiKeyRow[] }) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, KeyTestResult>>({});

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await addUserAiKey(formData);
      if (result.error) setError(result.error);
      else formRef.current?.reset();
    });
  }

  function handleTest(id: string) {
    setTestingId(id);
    setTestResults((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    startTransition(async () => {
      try {
        const result = await testUserAiKeyById(id);
        setTestResults((prev) => ({ ...prev, [id]: result }));
      } finally {
        setTestingId(null);
      }
    });
  }

  return (
    <div>
      <h2 className="text-base font-semibold tracking-tight">AI key (bring your own)</h2>
      <p className="mt-1 text-sm text-foreground/60">
        Your plan uses your own API key for CV tailoring and Interview Coach feedback, instead of a shared key we pay
        for. Add a key from Anthropic or OpenAI below - we never use it for anything except generating your own
        requests.
      </p>

      <form ref={formRef} action={handleSubmit} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Provider</label>
          <select
            name="provider"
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
      {error && <p className="mt-2 text-sm text-danger-foreground">{error}</p>}

      <div className="mt-3 overflow-x-auto rounded-lg border border-black/[0.06]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
              <th className="px-3 py-2 font-medium">Provider</th>
              <th className="px-3 py-2 font-medium">Key</th>
              <th className="px-3 py-2 font-medium">Added</th>
              <th className="px-3 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k.id} className="border-b border-black/[0.04] last:border-b-0">
                <td className="px-3 py-2 text-foreground/70">{PROVIDERS.find((p) => p.value === k.provider)?.label ?? k.provider}</td>
                <td className="px-3 py-2 font-mono text-foreground/70">{k.maskedKey}</td>
                <td className="px-3 py-2 text-foreground/60">{new Date(k.createdAt).toLocaleDateString()}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={pending}
                      onClick={() => handleTest(k.id)}
                      className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03] disabled:opacity-50"
                    >
                      {testingId === k.id ? "Testing…" : "Test"}
                    </button>
                    <button
                      disabled={pending}
                      onClick={() => startTransition(() => deleteUserAiKey(k.id))}
                      className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
                    >
                      Delete
                    </button>
                    {testResults[k.id] && (
                      <span className={`text-xs ${testResults[k.id].ok ? "text-success-foreground" : "text-danger-foreground"}`}>
                        {testResults[k.id].ok ? "✓" : "✗"} {testResults[k.id].detail}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {keys.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-5 text-center text-sm text-foreground/60">
                  No key added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
