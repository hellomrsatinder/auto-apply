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
  const isPrefetch =
    request.headers.get("next-router-prefetch") === "1" ||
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
