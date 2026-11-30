import Link from "next/link";
import { signUp } from "./actions";

export const metadata = { title: "Sign up" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold">Create your account</h1>
      {error && (
        <p className="mt-4 rounded-md bg-red-600/10 px-3 py-2 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
      <form action={signUp} className="mt-6 flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-xs text-foreground/60">Full name</label>
          <input
            type="text"
            name="full_name"
            required
            className="w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-foreground/60">Email</label>
          <input
            type="email"
            name="email"
            required
            className="w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-foreground/60">Password</label>
          <input
            type="password"
            name="password"
            required
            minLength={6}
            className="w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-foreground px-4 py-2 text-sm text-background"
        >
          Sign up
        </button>
      </form>
      <p className="mt-4 text-sm text-foreground/70">
        Every new account starts as a job seeker. Already have one?{" "}
        <Link href="/login" className="underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
