"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { enrichPendingCompanies } from "./actions";

export default function EnrichPendingButton({ pendingCount }: { pendingCount: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  function handleClick() {
    setResult(null);
    startTransition(async () => {
      const { processed, withData, withCareerPage } = await enrichPendingCompanies();
      setResult(
        processed === 0
          ? "Nothing pending"
          : `Processed ${processed}: ${withData} got data, ${withCareerPage} got a career page`,
      );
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
        {pending ? "Enriching…" : pendingCount > 0 ? `Enrich now (${pendingCount})` : "Enrich now"}
      </button>
      {result && <span className="text-xs text-foreground/60">{result}</span>}
    </span>
  );
}
