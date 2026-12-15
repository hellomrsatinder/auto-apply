"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/logout/actions";
import type { NavItem } from "./nav";
import type { SystemAlert } from "@/lib/admin/navBadges";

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
  systemAlerts = [],
  user,
  theme = "dark",
  children,
}: {
  nav: NavItem[];
  otherViews?: NavItem[];
  systemAlerts?: SystemAlert[];
  user: { email: string; role: string };
  theme?: "dark" | "light";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const light = theme === "light";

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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-7 px-5 py-7 transition-transform duration-200 md:translate-x-0 ${
          light ? "border-r border-border bg-surface text-foreground" : "bg-sidebar text-white"
        } ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-2 px-2">
          <Link href="/" className="flex flex-1 items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />
              </svg>
            </span>
            <span className="flex flex-col">
              <span className={`text-lg font-bold leading-tight ${light ? "text-foreground" : ""}`}>Remote Job Feed</span>
              <span className={`text-xs capitalize ${light ? "text-muted" : "text-sidebar-foreground"}`}>{user.role.replace(/_/g, " ")}</span>
            </span>
          </Link>

          {systemAlerts.length > 0 && (
            <div className="relative shrink-0">
              <button
                onClick={() => setAlertsOpen((v) => !v)}
                aria-label="System alerts"
                className={`relative rounded-lg p-2 transition-colors ${
                  light ? "text-muted hover:bg-black/[0.04] hover:text-foreground" : "text-sidebar-foreground hover:bg-white/10 hover:text-white"
                }`}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 8a5 5 0 0 1 10 0c0 2.5 1 3.5 1 4.5H4c0-1 1-2 1-4.5ZM8 15a2 2 0 0 0 4 0" />
                </svg>
                <span
                  className={`absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white ${
                    systemAlerts.some((a) => a.severity === "red") ? "bg-red-500" : "bg-amber-500"
                  }`}
                >
                  {systemAlerts.length}
                </span>
              </button>

              {alertsOpen && (
                <>
                  <div aria-hidden onClick={() => setAlertsOpen(false)} className="fixed inset-0 z-40" />
                  <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-xl bg-white p-2 text-foreground shadow-lg">
                    <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-foreground/40">System alerts</p>
                    {systemAlerts.map((a) => (
                      <Link
                        key={a.id}
                        href={a.href}
                        onClick={() => {
                          setAlertsOpen(false);
                          setOpen(false);
                        }}
                        className="flex items-start gap-2 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-black/[0.03]"
                      >
                        <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${a.severity === "red" ? "bg-red-500" : "bg-amber-500"}`} />
                        {a.message}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto text-sm font-medium">
          {nav.map((item) => {
            const active = current?.href === item.href;
            return (
              <div key={item.href}>
                {item.section && (
                  <p
                    className={`mb-1 mt-4 px-4 text-xs font-semibold uppercase tracking-wide first:mt-0 ${
                      light ? "text-muted/80" : "text-sidebar-foreground/60"
                    }`}
                  >
                    {item.section}
                  </p>
                )}
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3.5 rounded-xl px-4 py-3 transition-colors ${
                    active
                      ? "bg-accent text-white"
                      : light
                        ? "text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
                        : "text-sidebar-foreground hover:bg-white/10 hover:text-white"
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
              </div>
            );
          })}

          {otherViews.length > 0 && (
            <>
              <p className={`mt-4 px-4 text-xs font-semibold uppercase tracking-wide ${light ? "text-muted/80" : "text-sidebar-foreground/60"}`}>
                Open another view
              </p>
              {otherViews.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3.5 rounded-xl px-4 py-3 transition-colors ${
                    light ? "text-foreground/70 hover:bg-black/[0.04] hover:text-foreground" : "text-sidebar-foreground hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon d={item.d} className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              ))}
            </>
          )}
        </nav>

        <div className={`border-t pt-3 ${light ? "border-border" : "border-white/10"}`}>
          <div className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${light ? "bg-background" : "bg-white/5"}`}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">
              {user.email.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className={`truncate text-sm font-medium ${light ? "text-foreground" : "text-white"}`}>{user.email}</p>
              <p className={`text-xs capitalize ${light ? "text-muted" : "text-sidebar-foreground"}`}>{user.role.replace(/_/g, " ")}</p>
            </div>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                light ? "text-muted hover:bg-black/[0.04] hover:text-foreground" : "text-sidebar-foreground hover:bg-white/10 hover:text-white"
              }`}
            >
              Log out
            </button>
          </form>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-black/[0.06] bg-white/80 px-4 py-4 backdrop-blur-md md:hidden">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="rounded-md p-1.5 text-foreground/60 transition-colors hover:bg-black/[0.04]"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
            </svg>
          </button>
          <h1 className="text-base font-semibold tracking-tight">{current?.label ?? "Dashboard"}</h1>
        </header>
        <main className="animate-fade-in mx-auto max-w-[1280px] p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
