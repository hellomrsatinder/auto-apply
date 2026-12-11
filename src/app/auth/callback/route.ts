import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // handle_new_user() only sets full_name/role at insert time, before
      // the signup form's location choice exists in a row RLS will let us
      // write to - apply it here, now that confirmation gives us a real
      // session, without overwriting a value the user already changed.
      const { data: userData } = await supabase.auth.getUser();
      const metaLocation = userData?.user?.user_metadata?.location;
      if (userData?.user && metaLocation) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("location")
          .eq("id", userData.user.id)
          .single();
        if (profile && !profile.location) {
          await supabase.from("profiles").update({ location: metaLocation }).eq("id", userData.user.id);
        }
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=Could not confirm email`);
}
