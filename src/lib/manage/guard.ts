import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";

export async function requireJobsManager() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/manage");
  if (role !== "jobs_manager" && role !== "super_admin") redirect("/");

  return { userId: user.id };
}
