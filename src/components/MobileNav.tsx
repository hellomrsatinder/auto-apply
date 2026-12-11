"use client";

import { useState } from "react";
import Link from "next/link";
import { logout } from "@/app/logout/actions";

export default function MobileNav({
  isAuthed,
  isSuperAdmin,
  isJobsManager,
}: {
  isAuthed: boolean;
  isSuperAdmin: boolean;
  isJobsManager: boolean;
}) {
  const [open, setOpen] = useState(false);
  const isStaff = isSuperAdmin || isJobsManager;

  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle menu"
        aria-expanded={open}
        className="rounded-md p-2 text-foreground/70 transition-colors hover:bg-black/[0.04] hover:text-foreground"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
          {open ? (
            <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
          ) : (
            <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
          )}
        </svg>
      </button>
      {open && (
        <div className="animate-fade-in absolute inset-x-0 top-full border-b border-black/[0.06] bg-white px-4 py-3 shadow-sm">
          <div className="flex flex-col gap-1 text-sm">
            <Link
              href="/jobs"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
            >
              Remote jobs
            </Link>
            <Link
              href="/companies"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
            >
              Companies
            </Link>
            <Link
              href="/salaries"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
            >
              Salaries
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
            >
              Features
            </Link>
            <Link
              href="/blog"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
            >
              Learn
            </Link>
            <Link
              href="/pricing"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
            >
              Pricing
            </Link>
            <Link
              href="/signup"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
            >
              For employers
            </Link>
            <Link
              href="/#faq"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
            >
              FAQ
            </Link>
            {isAuthed ? (
              <>
                {!isStaff && (
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
                  >
                    My applications
                  </Link>
                )}
                {(isJobsManager || isSuperAdmin) && (
                  <Link
                    href="/manage"
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
                  >
                    Manage jobs
                  </Link>
                )}
                {isSuperAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
                  >
                    Admin
                  </Link>
                )}
                <form action={logout}>
                  <button
                    type="submit"
                    onClick={() => setOpen(false)}
                    className="w-full rounded-md px-3 py-2 text-left text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
                  >
                    Log out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-foreground/70 hover:bg-black/[0.04] hover:text-foreground"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="mt-1 rounded-full bg-accent px-3 py-2 text-center font-semibold text-accent-foreground"
                >
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
