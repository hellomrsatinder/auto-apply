"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/moderation", label: "Moderation" },
  { href: "/admin/sources", label: "Sources" },
  { href: "/admin/duplicates", label: "Duplicates" },
  { href: "/admin/revenue", label: "Revenue" },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="mt-4 flex flex-wrap gap-1 border-b border-black/[0.06] pb-px">
      {NAV.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-t-md border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "border-accent text-accent"
                : "border-transparent text-foreground/60 hover:text-foreground"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
