"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "");
  const location = String(formData.get("location") ?? "").trim();

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // location is applied to the profile row in /auth/callback, once the
      // confirmation flow gives us an authenticated session RLS will accept
      // a profiles update from (handle_new_user only sets full_name/role).
      data: { full_name: fullName, location: location || null },
      emailRedirectTo: `${siteUrl}/auth/callback?next=/onboarding/role`,
    },
  });

  if (error) {
    redirect(`/signup?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/signup/check-email?email=${encodeURIComponent(email)}`);
}
