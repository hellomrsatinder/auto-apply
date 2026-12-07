import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";

export async function requireSuperAdmin() {
  const { user, role } = await getCurrentUser();
  if (!user) {
    // Temporary diagnostic: capture exactly why this request's own
    // getUser() call failed, inline in the redirect, since a separate
    // follow-up request can't tell us what THIS request saw.
    const cookieStore = await cookies();
    const sbNames = cookieStore.getAll().map((c) => c.name).filter((n) => n.startsWith("sb-"));
    const supabase = await createClient();
    const { error } = await supabase.auth.getUser();
    const debug = encodeURIComponent(`cookies=${sbNames.join(",")}|err=${error?.message ?? "none"}|status=${error?.status ?? "n/a"}`);
    redirect(`/login?next=/admin&debug=${debug}`);
  }
  if (role !== "super_admin") redirect("/");

  return { adminId: user.id };
}
