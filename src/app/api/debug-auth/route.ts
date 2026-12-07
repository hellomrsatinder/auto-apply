import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

// Temporary diagnostic route for the production login-bounce bug.
// Reports only cookie names (never values) and the getUser() outcome.
// Remove once the root cause is found.
export async function GET() {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const sbCookies = allCookies.filter((c) => c.name.startsWith("sb-"));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  return NextResponse.json({
    allCookieNames: allCookies.map((c) => c.name),
    sbCookieNames: sbCookies.map((c) => c.name),
    sbCookieCount: sbCookies.length,
    getUser: {
      ok: !error && !!data.user,
      userId: data.user?.id ?? null,
      errorMessage: error?.message ?? null,
      errorStatus: error?.status ?? null,
    },
  });
}
