"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteSource } from "./actions";

export default function DeleteSourceButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm(`Permanently delete "${name}"? Its jobs stay but are unlinked from this source. This can't be undone.`)) {
      return;
    }
    startTransition(async () => {
      await deleteSource(id);
      router.push("/admin/sources");
    });
  }

  return (
    <button
      disabled={pending}
      onClick={handleClick}
      className="rounded-md border border-red-600/30 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
    >
      Delete source
    </button>
  );
}
