import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient({ rememberMe = true }: { rememberMe?: boolean } = {}) {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              // "Remember me" unchecked - drop the expiry so the auth
              // cookies become session cookies (cleared when the browser
              // closes) instead of Supabase's normal long-lived default.
              const finalOptions = rememberMe ? options : { ...options, maxAge: undefined, expires: undefined };
              cookieStore.set(name, value, finalOptions);
            });
          } catch {
            // setAll called from a Server Component - safe to ignore
            // because middleware refreshes the session on every request.
          }
        },
      },
    },
  );
}
