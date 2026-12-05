"use client";

import { useRef, useTransition } from "react";
import { addContact, deleteContact, updateContact } from "./actions";

export type ContactRow = {
  id: string;
  name: string | null;
  title: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  source: string | null;
};

export default function ContactsPanel({ companyId, contacts }: { companyId: string; contacts: ContactRow[] }) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleAdd(formData: FormData) {
    startTransition(async () => {
      await addContact(companyId, formData);
      formRef.current?.reset();
    });
  }

  function handleUpdate(id: string, formData: FormData) {
    startTransition(() => updateContact(id, companyId, formData));
  }

  return (
    <div>
      <h2 className="text-base font-semibold tracking-tight">Hiring contacts</h2>
      <p className="mt-1 text-sm text-foreground/60">
        Applies to every job from this company - we don&apos;t look up a separate contact per job posting.
      </p>

      <div className="mt-4 space-y-3">
        {contacts.map((c) => (
          <form
            key={c.id}
            action={(formData) => handleUpdate(c.id, formData)}
            className="grid grid-cols-1 gap-2 rounded-lg border border-black/[0.06] p-3 sm:grid-cols-5"
          >
            <input
              name="name"
              defaultValue={c.name ?? ""}
              placeholder="Name"
              className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
            />
            <input
              name="title"
              defaultValue={c.title ?? ""}
              placeholder="Title"
              className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
            />
            <input
              name="email"
              defaultValue={c.email ?? ""}
              placeholder="Email"
              className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
            />
            <input
              name="linkedin_url"
              defaultValue={c.linkedin_url ?? ""}
              placeholder="LinkedIn URL"
              className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
            />
            <div className="flex items-center gap-1.5">
              <button
                type="submit"
                disabled={pending}
                className="rounded-md border border-black/10 px-2.5 py-1.5 text-xs transition-colors hover:bg-black/[0.03] disabled:opacity-50"
              >
                Save
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => startTransition(() => deleteContact(c.id, companyId))}
                className="rounded-md border border-red-600/30 px-2.5 py-1.5 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
              >
                Delete
              </button>
              {c.source && c.source !== "manual" && (
                <span className="text-xs capitalize text-foreground/40">via {c.source}</span>
              )}
            </div>
            <input type="hidden" name="phone" defaultValue={c.phone ?? ""} />
          </form>
        ))}
        {contacts.length === 0 && <p className="text-sm text-foreground/50">No hiring contacts yet.</p>}
      </div>

      <form
        ref={formRef}
        action={handleAdd}
        className="mt-4 grid grid-cols-1 gap-2 rounded-lg border border-dashed border-black/15 p-3 sm:grid-cols-5"
      >
        <input
          name="name"
          placeholder="Name"
          className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
        />
        <input
          name="title"
          placeholder="Title"
          className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
        />
        <input
          name="email"
          placeholder="Email"
          className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
        />
        <input
          name="linkedin_url"
          placeholder="LinkedIn URL"
          className="rounded-md border border-black/10 bg-white px-2.5 py-1.5 text-sm focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          + Add contact
        </button>
      </form>
    </div>
  );
}
