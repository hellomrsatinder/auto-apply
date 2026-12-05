import Link from "next/link";
import { createCompany } from "../actions";
import CompanyFields from "../CompanyFields";

export const metadata = { title: "Add company" };

export default function NewCompanyPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/companies" className="text-sm text-foreground/60 hover:text-accent">
        ← Back to companies
      </Link>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">Add company</h2>

      <form
        action={createCompany}
        className="mt-6 flex flex-col gap-4 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm"
      >
        <CompanyFields />
        <button
          type="submit"
          className="mt-1 self-start rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Create company
        </button>
      </form>
    </div>
  );
}
