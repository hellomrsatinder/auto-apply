import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

// Cached per-request (React's cache()) so Navbar, the admin guard, and any
// page that needs the current user + role only pay for one auth lookup and
// one profiles query per request, instead of each caller repeating both -
// the cross-region round trip to Supabase was the biggest part of page
// load time on authenticated pages.
export const getCurrentUser = cache(async (): Promise<{ user: User | null; role: UserRole | null }> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data?.user ?? null;
  if (!user) return { user: null, role: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return { user, role: (profile?.role as UserRole | undefined) ?? null };
});
