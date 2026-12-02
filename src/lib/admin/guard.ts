import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";

export async function requireSuperAdmin() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (role !== "super_admin") redirect("/");

  return { adminId: user.id };
}
