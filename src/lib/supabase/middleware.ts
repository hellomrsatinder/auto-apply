import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  // Next.js fires several Link-prefetch requests in parallel whenever nav
  // items come into view, each hitting this middleware. If the access
  // token is close to expiry, those concurrent requests all try to refresh
  // it at once - Supabase's refresh tokens are one-time-use, so whichever
  // request's refresh "loses" the race ends up with an already-consumed
  // refresh token and a dead session. That's what made clicking a nav
  // link randomly bounce back to login: the click's own request could
  // lose a race that one of its own prefetches started. Skipping the
  // refresh for prefetch requests avoids starting that race in the first
  // place; the real navigation's own request still refreshes normally,
  // and every protected page checks auth itself regardless of this.
  // next-router-prefetch carries several distinct values depending on
  // prefetch kind (plain "1", runtime "2", app-shell "3") - check for its
  // presence, not a specific value, so none of them slip through. Segment
  // prefetches (next-router-segment-prefetch) are a separate header.
  const isPrefetch =
    request.headers.has("next-router-prefetch") ||
    request.headers.has("next-router-segment-prefetch") ||
    request.headers.get("purpose") === "prefetch" ||
    request.headers.get("sec-purpose")?.includes("prefetch");
  if (isPrefetch) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  // Temporary diagnostic: how many times setAll fires, and with what
  // cookie names, for this middleware pass.
  let setAllCalls = 0;
  const setAllNames: string[] = [];

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          setAllCalls += 1;
          setAllNames.push(...cookiesToSet.map((c) => c.name));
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
  const incomingSbNames = request.cookies.getAll().filter((c) => c.name.startsWith("sb-")).map((c) => c.name);
  const { data, error } = await supabase.auth.getUser();
  supabaseResponse.cookies.set(
    "x-mw-debug",
    encodeURIComponent(
      JSON.stringify({
        path: request.nextUrl.pathname,
        incomingSbNames,
        setAllCalls,
        setAllNames,
        gotUser: !!data.user,
        errMsg: error?.message ?? null,
      }),
    ),
    { path: "/", httpOnly: false },
  );

  return supabaseResponse;
}
