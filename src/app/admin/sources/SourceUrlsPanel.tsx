"use client";

import { useRef, useTransition } from "react";
import { addSourceUrl, deleteSourceUrl } from "./actions";

export type SourceUrlRow = { id: string; url: string };

export default function SourceUrlsPanel({ sourceId, urls }: { sourceId: string; urls: SourceUrlRow[] }) {
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleAdd() {
    const url = inputRef.current?.value.trim();
    if (!url) return;
    startTransition(async () => {
      await addSourceUrl(sourceId, url);
      if (inputRef.current) inputRef.current.value = "";
    });
  }

  return (
    <div>
      <h2 className="text-base font-semibold tracking-tight">Additional feed URLs</h2>
      <p className="mt-1 text-sm text-foreground/60">
        Fetched alongside the main feed URL above on every run - use this when one source publishes more than one
        feed (e.g. separate categories or regions).
      </p>

      <div className="mt-3 space-y-2">
        {urls.map((u) => (
          <div key={u.id} className="flex items-center gap-2 rounded-lg border border-black/[0.06] px-3 py-2 text-sm">
            <span className="min-w-0 flex-1 truncate">{u.url}</span>
            <button
              disabled={pending}
              onClick={() => startTransition(() => deleteSourceUrl(u.id, sourceId))}
              className="shrink-0 rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        ))}
        {urls.length === 0 && <p className="text-sm text-foreground/50">No additional URLs yet.</p>}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          ref={inputRef}
          type="url"
          placeholder="https://..."
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
        <button
          disabled={pending}
          onClick={handleAdd}
          className="shrink-0 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          + Add URL
        </button>
      </div>
    </div>
  );
}
