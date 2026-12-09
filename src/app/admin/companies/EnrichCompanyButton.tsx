"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { enrichCompanyNow } from "./actions";

export default function EnrichCompanyButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  function handleClick() {
    setResult(null);
    startTransition(async () => {
      const { fieldsFound, contactsFound } = await enrichCompanyNow(id);
      setResult(
        fieldsFound === 0 && contactsFound === 0
          ? "Nothing new found"
          : `Found ${fieldsFound} field${fieldsFound === 1 ? "" : "s"}${contactsFound > 0 ? " + a contact" : ""}`,
      );
      router.refresh();
    });
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <button
        onClick={handleClick}
        disabled={pending}
        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03] disabled:opacity-50"
      >
        {pending ? "Enriching…" : "Enrich now"}
      </button>
      {result && <span className="text-xs text-foreground/50">{result}</span>}
    </span>
  );
}
