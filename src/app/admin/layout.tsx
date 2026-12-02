import Link from "next/link";
import { requireSuperAdmin } from "@/lib/admin/guard";
import AdminNav from "./AdminNav";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Admin</h1>
        <Link href="/" className="text-sm text-foreground/60 hover:text-accent">
          Back to site
        </Link>
      </div>
      <AdminNav />
      <div className="animate-fade-in mt-6">{children}</div>
    </div>
  );
}
