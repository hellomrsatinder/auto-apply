"use client";

import { useState, useTransition } from "react";
import { deleteAllDuplicates } from "./actions";

export default function ResolveAllButton({ count }: { count: number }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  function handleClick() {
    if (
      !window.confirm(
        `Delete one copy from each of these ${count} duplicate pair${count === 1 ? "" : "s"}? For each pair, the copy with less data (missing description/salary/category) is deleted, or the newer one if they're tied. This can't be undone.`,
      )
    ) {
      return;
    }
    startTransition(async () => {
      const { deleted } = await deleteAllDuplicates();
      setResult(`Deleted ${deleted} job${deleted === 1 ? "" : "s"}.`);
    });
  }

  if (count === 0) return null;

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <button
        disabled={pending}
        onClick={handleClick}
        className="rounded-md border border-red-600/30 bg-white px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
      >
        {pending ? "Resolving…" : "Resolve all duplicates"}
      </button>
      {result && <p className="text-xs text-foreground/60">{result}</p>}
    </div>
  );
}
