import Link from "next/link";
import { signIn } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Log in</h1>
        {error && (
          <p className="mt-4 rounded-md border border-red-600/15 bg-red-600/5 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <form action={signIn} autoComplete="on" className="mt-6 flex flex-col gap-4">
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
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-xs font-medium text-foreground/50">Password</label>
              <Link href="/forgot-password" className="text-xs font-medium text-accent underline-offset-2 hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground/70">
            <input type="checkbox" name="remember" className="h-4 w-4 rounded border-black/20 accent-accent" />
            Remember me
          </label>
          <SubmitButton
            pendingText="Logging in…"
            className="mt-1 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Log in
          </SubmitButton>
        </form>
        <p className="mt-5 text-sm text-foreground/60">
          No account yet?{" "}
          <Link href="/signup" className="font-medium text-accent underline-offset-2 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
