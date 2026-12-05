"use client";

import { useState, useTransition } from "react";
import { createSource, runAllNow, runSourceNow, setSourceActive } from "./actions";

export function RunAllButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() => startTransition(async () => { await runAllNow(); })}
      className="rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
    >
      {pending ? "Running…" : "Run all now"}
    </button>
  );
}

export function RunSourceButton({ sourceId }: { sourceId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() => startTransition(async () => { await runSourceNow(sourceId); })}
      className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-sm font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
    >
      {pending ? "Running…" : "Run now"}
    </button>
  );
}

export function SourceRowActions({
  sourceId,
  isActive,
}: {
  sourceId: string;
  isActive: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <button
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const summary = await runSourceNow(sourceId);
              setResult(JSON.stringify(Object.values(summary)[0] ?? {}));
            })
          }
          className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
        >
          Run now
        </button>
        <button
          disabled={pending}
          onClick={() => startTransition(() => setSourceActive(sourceId, !isActive))}
          className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
        >
          {isActive ? "Deactivate" : "Activate"}
        </button>
      </div>
      {result && <p className="text-xs text-foreground/60">{result}</p>}
    </div>
  );
}

export function AddSourceForm() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [baseUrl, setBaseUrl] = useState("");

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
      >
        + Add source
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-2 rounded-xl border border-black/[0.06] bg-white p-3 shadow-sm">
      <div>
        <label className="block text-xs text-foreground/60">Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-48 rounded-md border border-black/10 bg-white px-2 py-1 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs text-foreground/60">RSS feed URL</label>
        <input
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          className="w-80 rounded-md border border-black/10 bg-white px-2 py-1 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <button
        disabled={pending || !name || !baseUrl}
        onClick={() =>
          startTransition(async () => {
            await createSource(name, baseUrl);
            setName("");
            setBaseUrl("");
            setOpen(false);
          })
        }
        className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow disabled:opacity-50"
      >
        Add source
      </button>
      <button
        onClick={() => setOpen(false)}
        className="rounded-md border border-black/10 px-3 py-1.5 text-sm transition-colors hover:bg-black/[0.03]"
      >
        Cancel
      </button>
    </div>
  );
}
