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

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-black/[0.06] pb-3 md:w-48 md:shrink-0 md:flex-col md:gap-0.5 md:overflow-visible md:border-b-0 md:border-r md:border-black/[0.06] md:pr-4 md:pb-0">
      {NAV.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium transition-colors md:w-full ${
              active
                ? "bg-accent/10 text-accent"
                : "text-foreground/60 hover:bg-black/[0.04] hover:text-foreground"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
