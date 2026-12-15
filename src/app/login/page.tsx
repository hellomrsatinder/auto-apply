import Link from "next/link";
import { signIn } from "./actions";
import { signInWithGoogle } from "@/lib/auth/oauth";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Log in" };

const VALUE_PROPS = [
  "Every application tracked on your dashboard",
  "Jobs filtered to the country you live in",
  "Quick apply where it's supported, tracked either way",
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-stretch justify-center bg-surface px-4 py-10 sm:py-16">
      <div className="grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl shadow-sm lg:grid-cols-2">
        <div className="animate-fade-in-up border border-black/[0.06] bg-white p-8">
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          {error && (
            <p className="mt-4 rounded-md border border-red-600/15 bg-red-600/5 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <form action={signInWithGoogle}>
            <input type="hidden" name="next" value={next ?? "/dashboard"} />
            <input type="hidden" name="from" value="/login" />
            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-black/10 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-black/[0.03]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
              </svg>
              Continue with Google
            </button>
          </form>
          <div className="my-4 flex items-center gap-3 text-xs text-foreground/40">
            <span className="h-px flex-1 bg-black/10" />
            or with email
            <span className="h-px flex-1 bg-black/10" />
          </div>

          <form action={signIn} autoComplete="on" className="flex flex-col gap-4">
            <input type="hidden" name="next" value={next ?? "/dashboard"} />
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground/50">Email</label>
              <input
                type="email"
                name="email"
                autoComplete="username"
                required
                className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground/50">Password</label>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
                className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-foreground/70">
                <input type="checkbox" name="remember" className="h-4 w-4 rounded border-black/20 accent-accent" />
                Keep me signed in
              </label>
              <Link href="/forgot-password" className="text-sm font-medium text-accent hover:underline">
                Forgot password?
              </Link>
            </div>
            <SubmitButton
              pendingText="Signing in…"
              className="mt-1 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
            >
              Sign in
            </SubmitButton>
          </form>
          <p className="mt-5 text-sm text-foreground/60">
            New to Remote Job Feed?{" "}
            <Link href="/signup" className="font-medium text-accent underline-offset-2 hover:underline">
              Create a free account
            </Link>
          </p>
        </div>

        <div className="animate-fade-in-up hidden flex-col justify-center bg-accent p-8 text-white lg:flex">
          <h2 className="text-2xl font-bold tracking-tight">Pick up where you left off</h2>
          <ul className="mt-6 flex flex-col gap-3 text-sm">
            {VALUE_PROPS.map((v) => (
              <li key={v} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs">
                  ✓
                </span>
                {v}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
