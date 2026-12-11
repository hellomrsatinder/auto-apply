import Link from "next/link";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import { logout } from "@/app/logout/actions";
import MobileNav from "./MobileNav";

export default async function Navbar() {
  const { user, role } = await getCurrentUser();
  const isSuperAdmin = role === "super_admin";
  const isJobsManager = role === "jobs_manager";
  const isStaff = isSuperAdmin || isJobsManager;

  const linkClass =
    "rounded-md px-3 py-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground";

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/80 backdrop-blur-md">
      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link href="/" className="flex items-center gap-2.5 text-base font-bold tracking-tight">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />
              </svg>
            </span>
            <span className="text-lg">Remotely Jobs</span>
          </Link>
          <div className="hidden items-center gap-1 text-sm lg:flex">
            <Link href="/jobs" className={linkClass}>
              Remote jobs
            </Link>
            <Link href="/companies" className={linkClass}>
              Companies
            </Link>
            <Link href="/salaries" className={linkClass}>
              Salaries
            </Link>
            <Link href="/#how-it-works" className={linkClass}>
              Features
            </Link>
            <Link href="/blog" className={linkClass}>
              Learn
            </Link>
            <Link href="/pricing" className={linkClass}>
              Pricing
            </Link>
            <Link href="/signup" className={linkClass}>
              For employers
            </Link>
            <Link href="/#faq" className={linkClass}>
              FAQ
            </Link>
            {user && !isStaff && (
              <Link href="/dashboard" className={linkClass}>
                My applications
              </Link>
            )}
            {(isJobsManager || isSuperAdmin) && (
              <Link href="/manage" className={linkClass}>
                Manage jobs
              </Link>
            )}
            {isSuperAdmin && (
              <Link href="/admin" className={linkClass}>
                Admin
              </Link>
            )}
          </div>
        </div>

        <div className="hidden items-center gap-1 text-sm lg:flex">
          {user ? (
            <form action={logout}>
              <button type="submit" className={linkClass}>
                Log out
              </button>
            </form>
          ) : (
            <>
              <Link href="/login" className={linkClass}>
                Sign in
              </Link>
              <Link
                href="/signup"
                className="ml-1 rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
              >
                Start free
              </Link>
            </>
          )}
        </div>

        <MobileNav isAuthed={!!user} isSuperAdmin={isSuperAdmin} isJobsManager={isJobsManager} />
      </nav>
    </header>
  );
}
