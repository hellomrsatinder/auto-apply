"use client";

import { useState, useTransition } from "react";
import { deleteAlert, setAlertActive } from "./actions";

export default function AlertRowActions({ id, isActive }: { id: string; isActive: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<void>) {
    setError(null);
    startTransition(async () => {
      try {
        await action();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    });
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5 text-xs text-foreground/60">
          <input
            type="checkbox"
            checked={isActive}
            disabled={pending}
            onChange={(e) => run(() => setAlertActive(id, e.target.checked))}
          />
          On
        </label>
        <button
          disabled={pending}
          onClick={() => run(() => deleteAlert(id))}
          className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
        >
          Delete
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-danger-foreground">{error}</p>}
    </div>
  );
}
