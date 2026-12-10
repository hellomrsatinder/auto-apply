import Link from "next/link";
import { signUp } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Sign up" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
        {error && (
          <p className="mt-4 rounded-md border border-red-600/15 bg-red-600/5 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <form action={signUp} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Full name</label>
            <input
              type="text"
              name="full_name"
              required
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Email</label>
            <input
              type="email"
              name="email"
              required
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Password</label>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <SubmitButton
            pendingText="Creating account…"
            className="mt-1 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Sign up
          </SubmitButton>
        </form>
        <p className="mt-5 text-sm text-foreground/60">
          Every new account starts as a job seeker. Already have one?{" "}
          <Link href="/login" className="font-medium text-accent underline-offset-2 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
