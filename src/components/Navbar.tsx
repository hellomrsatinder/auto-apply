import Link from "next/link";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import MobileNav from "./MobileNav";

export default async function Navbar() {
  const { user, role } = await getCurrentUser();
  const isSuperAdmin = role === "super_admin";
  const isJobsManager = role === "jobs_manager";
  const isStaff = isSuperAdmin || isJobsManager;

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
              {!isStaff && (
                <Link
                  href="/dashboard"
                  className="rounded-md px-3 py-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground"
                >
                  My applications
                </Link>
              )}
              {(isJobsManager || isSuperAdmin) && (
                <Link
                  href="/manage"
                  className="rounded-md px-3 py-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground"
                >
                  Manage jobs
                </Link>
              )}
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
        <MobileNav isAuthed={!!user} isSuperAdmin={isSuperAdmin} isJobsManager={isJobsManager} />
      </nav>
    </header>
  );
}
