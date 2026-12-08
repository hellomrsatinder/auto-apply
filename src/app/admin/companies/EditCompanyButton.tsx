"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateCompany } from "./actions";
import CompanyFields from "./CompanyFields";

type CompanyDefaults = {
  id: string;
  name?: string;
  industry?: string | null;
  team_size?: string | null;
  website?: string | null;
  linkedin_url?: string | null;
  career_page_url?: string | null;
  country?: string | null;
  verification_status?: string;
};

export default function EditCompanyButton({ company }: { company: CompanyDefaults }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await updateCompany(company.id, formData);
      router.refresh();
      setOpen(false);
    });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
      >
        Edit
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
            <h2 className="text-base font-semibold tracking-tight">Edit company</h2>
            <p className="mt-1 text-sm text-foreground/60">{company.name}</p>

            <form action={handleSubmit} className="mt-4 flex flex-col gap-4">
              <CompanyFields company={company} />
              <div className="mt-1 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={pending}
                  className="rounded-md border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
                >
                  {pending ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
