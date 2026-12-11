"use client";

import { useTransition } from "react";
import { deleteAlert, setAlertActive } from "./actions";

export default function AlertRowActions({ id, isActive }: { id: string; isActive: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex items-center gap-2">
      <label className="flex items-center gap-1.5 text-xs text-foreground/60">
        <input
          type="checkbox"
          checked={isActive}
          disabled={pending}
          onChange={(e) => startTransition(() => setAlertActive(id, e.target.checked))}
        />
        On
      </label>
      <button
        disabled={pending}
        onClick={() => startTransition(() => deleteAlert(id))}
        className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
      >
        Delete
      </button>
    </div>
  );
}
