import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  // Next.js fires Link-prefetch requests for every nav item in the
  // viewport. next-router-prefetch carries several distinct values
  // depending on prefetch kind (plain "1", runtime "2", app-shell "3") -
  // check for its presence, not a specific value, so none of them slip
  // through. Segment prefetches (next-router-segment-prefetch) are a
  // separate header. Skipping the session refresh for these keeps
  // middleware from doing pointless work on requests nobody is waiting on;
  // the real navigation's own request still refreshes normally.
  const isPrefetch =
    request.headers.has("next-router-prefetch") ||
    request.headers.has("next-router-segment-prefetch") ||
    request.headers.get("purpose") === "prefetch" ||
    request.headers.get("sec-purpose")?.includes("prefetch");
  if (isPrefetch) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Refreshes the auth token if needed - required so Server Components
  // always see a valid session.
  await supabase.auth.getUser();

  return supabaseResponse;
}
