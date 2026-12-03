import type { UserRole } from "@/lib/types";

export type NavItem = { href: string; label: string; d: string };

const ICONS = {
  grid: "M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z",
  users: "M7 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 17c0-2.8 2.2-5 5-5s5 2.2 5 5M14 9a2.2 2.2 0 1 0 0-4.4M18 17c0-2.3-1.6-4.2-4-4.8",
  shield: "M10 2 3 5v5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5l-7-3ZM7.5 10l1.8 1.8L13 8",
  rss: "M3 17c0-7.7 6.3-14 14-14M3 17c0-4.4 3.6-8 8-8M3 13.5a3.5 3.5 0 0 1 3.5 3.5M3 17h.01",
  copy: "M7 7V3.8c0-.4.4-.8.8-.8h8.4c.4 0 .8.4.8.8v8.4c0 .4-.4.8-.8.8H13M3.8 7h8.4c.4 0 .8.4.8.8v8.4c0 .4-.4.8-.8.8H3.8c-.4 0-.8-.4-.8-.8V7.8c0-.4.4-.8.8-.8Z",
  dollar: "M10 2v16M13.5 5.5c0-1.4-1.6-2.5-3.5-2.5S6.5 4.1 6.5 5.5 8.1 8 10 8s3.5 1.1 3.5 2.5-1.6 2.5-3.5 2.5-3.5-1.1-3.5-2.5",
  briefcase: "M4 7h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM7 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 11h14",
  search: "M9 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11ZM16.5 16.5l-3.4-3.4",
};

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", d: ICONS.grid },
  { href: "/admin/users", label: "Users", d: ICONS.users },
  { href: "/admin/moderation", label: "Moderation", d: ICONS.shield },
  { href: "/admin/sources", label: "Sources", d: ICONS.rss },
  { href: "/admin/duplicates", label: "Duplicates", d: ICONS.copy },
  { href: "/admin/revenue", label: "Revenue", d: ICONS.dollar },
];

export const MANAGE_NAV_ITEM: NavItem = { href: "/manage", label: "Manage jobs", d: ICONS.briefcase };

export const JOB_SEEKER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", d: ICONS.grid },
  { href: "/jobs", label: "Find jobs", d: ICONS.search },
];

export function getDashboardNav(role: UserRole | null): NavItem[] {
  if (role === "super_admin") return [...ADMIN_NAV, MANAGE_NAV_ITEM];
  if (role === "jobs_manager") return [MANAGE_NAV_ITEM];
  if (role === "job_seeker") return JOB_SEEKER_NAV;
  return [];
}
