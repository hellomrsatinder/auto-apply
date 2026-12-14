"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { findMissingHiringContacts } from "./actions";

export default function FindHiringContactsButton({ pendingCount }: { pendingCount: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  function handleClick() {
    setResult(null);
    startTransition(async () => {
      const { processed, found } = await findMissingHiringContacts();
      setResult(processed === 0 ? "Nothing missing" : `Checked ${processed}: ${found} found a contact`);
      router.refresh();
    });
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        onClick={handleClick}
        disabled={pending}
        className="shrink-0 rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
      >
        {pending ? "Searching…" : pendingCount > 0 ? `Find hiring contact (${pendingCount})` : "Find hiring contact"}
      </button>
      {result && <span className="text-xs text-foreground/60">{result}</span>}
    </span>
  );
}
