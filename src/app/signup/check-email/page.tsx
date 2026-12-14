import Link from "next/link";

export const metadata = { title: "Check your email" };

export default async function CheckEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 6h16v12H4z" />
            <path d="M4 7l8 6 8-6" />
          </svg>
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Check your email</h1>

        <p className="mt-3 text-sm text-foreground/60">
          We&apos;ve sent a confirmation link to
          {email ? (
            <>
              {" "}
              <span className="font-medium text-foreground">{email}</span>
            </>
          ) : (
            " your inbox"
          )}
          . Click it to activate your account, then log in.
        </p>

        <div className="mt-6 flex items-start gap-2 rounded-lg bg-background px-3 py-2.5 text-left text-xs text-foreground/60">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
          <span>Don&apos;t see it? Check your spam or promotions folder, or give it a minute.</span>
        </div>

        <Link
          href="/login"
          className="mt-6 block rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Back to log in
        </Link>

        <p className="mt-4 text-sm text-foreground/60">
          Wrong email?{" "}
          <Link href="/signup" className="font-medium text-accent underline-offset-2 hover:underline">
            Sign up again
          </Link>
        </p>
      </div>
    </div>
  );
}
