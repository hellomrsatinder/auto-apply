import Link from "next/link";
import { requireSuperAdmin } from "@/lib/admin/guard";

export const metadata = { title: "Admin" };

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/moderation", label: "Moderation" },
  { href: "/admin/sources", label: "Sources" },
  { href: "/admin/duplicates", label: "Duplicates" },
  { href: "/admin/revenue", label: "Revenue" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Admin</h1>
        <Link href="/" className="text-sm underline">
          Back to site
        </Link>
      </div>
      <nav className="mt-4 flex flex-wrap gap-2 border-b border-black/10 pb-4 dark:border-white/10">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-md px-3 py-1.5 text-sm hover:bg-foreground/5"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6">{children}</div>
    </div>
  );
}
