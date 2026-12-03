"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./nav";

function Icon({ d, className = "h-4 w-4" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} />
    </svg>
  );
}

const BADGE_COLOR: Record<string, string> = {
  amber: "bg-amber-500 text-white",
  red: "bg-red-500 text-white",
  accent: "bg-accent-soft text-accent",
};

export default function DashboardShell({
  nav,
  otherViews = [],
  user,
  children,
}: {
  nav: NavItem[];
  otherViews?: NavItem[];
  user: { email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const current =
    nav.find((n) => pathname === n.href) ??
    nav.find((n) => n.href !== "/" && pathname.startsWith(`${n.href}/`));

  return (
    <div className="min-h-screen bg-surface">
      {open && (
        <div
          aria-hidden
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-7 bg-sidebar px-5 py-7 text-white transition-transform duration-200 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5 px-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />
            </svg>
          </span>
          <span className="flex flex-col">
            <span className="text-lg font-bold leading-tight">Remotely Jobs</span>
            <span className="text-xs text-sidebar-foreground capitalize">{user.role.replace(/_/g, " ")}</span>
          </span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto text-sm font-medium">
          {nav.map((item) => {
            const active = current?.href === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3.5 rounded-xl px-4 py-3 transition-colors ${
                  active ? "bg-accent text-white" : "text-sidebar-foreground hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon d={item.d} className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {!!item.badge && (
                  <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${BADGE_COLOR[item.badgeColor ?? "accent"]}`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {otherViews.length > 0 && (
            <>
              <p className="mt-4 px-4 text-xs font-semibold uppercase tracking-wide text-sidebar-foreground/60">
                Open another view
              </p>
              {otherViews.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3.5 rounded-xl px-4 py-3 text-sidebar-foreground transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Icon d={item.d} className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              ))}
            </>
          )}
        </nav>

        <div className="border-t border-white/10 pt-3">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold">
              {user.email.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{user.email}</p>
              <p className="text-xs text-sidebar-foreground capitalize">{user.role.replace(/_/g, " ")}</p>
            </div>
          </div>
          <Link
            href="/logout"
            className="mt-2 flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-sidebar-foreground transition-colors hover:bg-white/10 hover:text-white"
          >
            Log out
          </Link>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-black/[0.06] bg-white/80 px-4 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="rounded-md p-1.5 text-foreground/60 transition-colors hover:bg-black/[0.04] md:hidden"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
              </svg>
            </button>
            <h1 className="text-base font-semibold tracking-tight sm:text-lg">{current?.label ?? "Dashboard"}</h1>
          </div>
          <Link
            href="/"
            className="rounded-md border border-black/10 px-3 py-1.5 text-sm text-foreground/70 transition-colors hover:bg-black/[0.03]"
          >
            Back to site
          </Link>
        </header>
        <main className="animate-fade-in mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
