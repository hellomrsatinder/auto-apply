import { requireJobsManager } from "@/lib/manage/guard";

export const metadata = { title: "Manage jobs" };

export default async function ManageLayout({ children }: { children: React.ReactNode }) {
  await requireJobsManager();
  return <div className="animate-fade-in">{children}</div>;
}
