import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MobileNav from "./MobileNav";

export default async function Navbar() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data?.user ?? null;

  let isSuperAdmin = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    isSuperAdmin = profile?.role === "super_admin";
  }

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/80 backdrop-blur-md">
      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-accent" />
          Remotely Jobs
        </Link>
        <div className="hidden items-center gap-1 text-sm sm:flex sm:gap-2">
          <Link
            href="/jobs"
            className="rounded-md px-3 py-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground"
          >
            Browse jobs
          </Link>
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-md px-3 py-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground"
              >
                My applications
              </Link>
              {isSuperAdmin && (
                <Link
                  href="/admin"
                  className="rounded-md px-3 py-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/logout"
                className="rounded-md px-3 py-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground"
              >
                Log out
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3 py-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="ml-1 rounded-md bg-accent px-3.5 py-2 font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
        <MobileNav isAuthed={!!user} isSuperAdmin={isSuperAdmin} />
      </nav>
    </header>
  );
}
