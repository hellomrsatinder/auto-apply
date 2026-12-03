"use client";

import { usePathname } from "next/navigation";

const DASHBOARD_PREFIXES = ["/admin", "/manage", "/dashboard"];

export default function HideOnDashboard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = DASHBOARD_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (isDashboard) return null;
  return <>{children}</>;
}
