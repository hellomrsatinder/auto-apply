import type { UserRole } from "@/lib/types";

export type NavItem = {
  href: string;
  label: string;
  d: string;
  badge?: number;
  badgeColor?: "amber" | "red" | "accent";
  // Renders a group heading above this item - set it on the first item of
  // a new group only, same as the mockup's "Find / Apply / Grow" sections.
  section?: string;
};

export type SeekerNavBadges = { notifications?: number; queue?: number; messages?: number };

const ICONS = {
  grid: "M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z",
  users: "M7 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 17c0-2.8 2.2-5 5-5s5 2.2 5 5M14 9a2.2 2.2 0 1 0 0-4.4M18 17c0-2.3-1.6-4.2-4-4.8",
  shield: "M10 2 3 5v5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5l-7-3ZM7.5 10l1.8 1.8L13 8",
  rss: "M3 17c0-7.7 6.3-14 14-14M3 17c0-4.4 3.6-8 8-8M3 13.5a3.5 3.5 0 0 1 3.5 3.5M3 17h.01",
  copy: "M7 7V3.8c0-.4.4-.8.8-.8h8.4c.4 0 .8.4.8.8v8.4c0 .4-.4.8-.8.8H13M3.8 7h8.4c.4 0 .8.4.8.8v8.4c0 .4-.4.8-.8.8H3.8c-.4 0-.8-.4-.8-.8V7.8c0-.4.4-.8.8-.8Z",
  dollar: "M10 2v16M13.5 5.5c0-1.4-1.6-2.5-3.5-2.5S6.5 4.1 6.5 5.5 8.1 8 10 8s3.5 1.1 3.5 2.5-1.6 2.5-3.5 2.5-3.5-1.1-3.5-2.5",
  briefcase: "M4 7h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM7 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 11h14",
  search: "M9 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11ZM16.5 16.5l-3.4-3.4",
  layout: "M3 4h14v4H3zM3 10h6v6H3zM11 10h6v6h-6z",
  pencil: "M12.5 2.5a2.1 2.1 0 0 1 3 3L6 15l-4 1 1-4Z",
  sliders: "M4 4h12M4 10h12M4 16h12M6 2v4M11 8v4M8 14v4",
  globe: "M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM2 10h16M10 2c2 2.2 3 5 3 8s-1 5.8-3 8c-2-2.2-3-5-3-8s1-5.8 3-8Z",
  building: "M4 17V4a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v13M4 17h11M4 17H2.5M15 17H17M7 6h1M11 6h1M7 9.5h1M11 9.5h1M7 13h1M11 13h1",
  bell: "M5 8a5 5 0 0 1 10 0c0 2.5 1 3.5 1 4.5H4c0-1 1-2 1-4.5ZM8 15a2 2 0 0 0 4 0",
  mail: "M3 5h14v10H3zM3 5l7 6 7-6",
  mic: "M10 2a3 3 0 0 1 3 3v5a3 3 0 1 1-6 0V5a3 3 0 0 1 3-3ZM5 10a5 5 0 0 0 10 0M10 15v3M7 18h6",
  book: "M3 5.5A1.5 1.5 0 0 1 4.5 4H10v12H4.5A1.5 1.5 0 0 0 3 17.5zM17 5.5A1.5 1.5 0 0 0 15.5 4H10v12h5.5a1.5 1.5 0 0 1 1.5 1.5z",
  chart: "M4 16V9M10 16V4M16 16v-7M3 16h14",
  inbox: "M3 8l1.8-4.5a1 1 0 0 1 .93-.63h8.54a1 1 0 0 1 .93.63L17 8M3 8v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M3 8h4.3l1 2h3.4l1-2H17",
};

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", d: ICONS.grid },
  { href: "/manage", label: "All jobs", d: ICONS.briefcase },
  { href: "/admin/users", label: "Users & roles", d: ICONS.users },
  { href: "/admin/companies", label: "Companies", d: ICONS.building },
  { href: "/admin/revenue", label: "Revenue", d: ICONS.dollar },
  { href: "/admin/sources", label: "Job sources", d: ICONS.rss },
  { href: "/admin/moderation", label: "Fraud & spam", d: ICONS.shield },
  { href: "/admin/duplicates", label: "Duplicate rules", d: ICONS.copy },
  { href: "/admin/ads-consent", label: "Ads & consent", d: ICONS.layout },
  { href: "/admin/blog", label: "Blog content", d: ICONS.pencil },
  { href: "/admin/settings", label: "Settings", d: ICONS.sliders },
];

export const ADMIN_OTHER_VIEWS: NavItem[] = [
  { href: "/admin/blog", label: "Blog editor", d: ICONS.pencil },
  { href: "/", label: "Public site", d: ICONS.globe },
];

export const MANAGE_NAV_ITEM: NavItem = { href: "/manage", label: "Manage jobs", d: ICONS.briefcase };

export function getJobSeekerNav(badges: SeekerNavBadges = {}): NavItem[] {
  return [
    { href: "/dashboard", label: "Dashboard", d: ICONS.grid },
    { href: "/dashboard/notifications", label: "Notifications", d: ICONS.bell, badge: badges.notifications, badgeColor: "accent" },
    { href: "/dashboard/matches", label: "Job matches", d: ICONS.search, section: "Find" },
    { href: "/dashboard/salary", label: "Salary insights", d: ICONS.dollar },
    { href: "/dashboard/alerts", label: "Job alerts", d: ICONS.rss },
    { href: "/dashboard/cv", label: "CV & tailoring", d: ICONS.pencil, section: "Apply" },
    { href: "/dashboard/queue", label: "Apply queue", d: ICONS.inbox, badge: badges.queue, badgeColor: "amber" },
    { href: "/dashboard/applications", label: "Applications", d: ICONS.briefcase },
    { href: "/dashboard/messages", label: "Messages", d: ICONS.mail, badge: badges.messages, badgeColor: "red" },
    { href: "/dashboard/interview", label: "Interview Coach", d: ICONS.mic, section: "Grow" },
    { href: "/dashboard/learn", label: "Learn", d: ICONS.book },
    { href: "/dashboard/analytics", label: "Search analytics", d: ICONS.chart },
    { href: "/dashboard/settings", label: "Settings", d: ICONS.sliders },
  ];
}

export function getHiringPersonNav(badges: SeekerNavBadges = {}): NavItem[] {
  return [
    { href: "/dashboard", label: "Dashboard", d: ICONS.grid },
    { href: "/dashboard#job-posts", label: "Job posts", d: ICONS.briefcase },
    { href: "/dashboard#applicants", label: "Applicants", d: ICONS.users },
    { href: "/dashboard/messages", label: "Messages", d: ICONS.mail, badge: badges.messages, badgeColor: "red" },
  ];
}

export function getDashboardNav(role: UserRole | null, badges?: SeekerNavBadges): NavItem[] {
  if (role === "super_admin") return ADMIN_NAV;
  if (role === "jobs_manager") return [MANAGE_NAV_ITEM];
  if (role === "job_seeker") return getJobSeekerNav(badges);
  if (role === "hiring_person") return getHiringPersonNav(badges);
  return [];
}

export function getOtherViews(role: UserRole | null): NavItem[] {
  if (role === "super_admin") return ADMIN_OTHER_VIEWS;
  return [];
}
