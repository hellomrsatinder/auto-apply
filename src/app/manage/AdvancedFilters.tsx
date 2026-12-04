"use client";

import { useState } from "react";

export default function AdvancedFilters({
  defaultOpen,
  children,
}: {
  defaultOpen: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="mt-3 border-t border-black/[0.06] pt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-sm font-medium text-accent hover:underline"
      >
        {open ? "Hide advanced filters" : "+ Advanced filters"}
      </button>
      {open && <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{children}</div>}
    </div>
  );
}
