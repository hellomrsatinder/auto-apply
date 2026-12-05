"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteCompany } from "./actions";

export default function DeleteCompanyButton({ id, name, redirectTo }: { id: string; name: string; redirectTo?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!window.confirm(`Permanently delete "${name}"? Its hiring contacts go with it and its jobs are unlinked (not deleted). This can't be undone.`)) {
      return;
    }
    startTransition(async () => {
      await deleteCompany(id);
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    });
  }

  return (
    <button
      disabled={pending}
      onClick={handleClick}
      className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
    >
      Delete
    </button>
  );
}
