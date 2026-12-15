import Link from "next/link";
import { signUp } from "./actions";
import { signInWithGoogle } from "@/lib/auth/oauth";
import SubmitButton from "@/components/SubmitButton";
import { COUNTRIES } from "@/lib/eligibility";

export const metadata = { title: "Sign up" };

const SUPPORT_EMAIL = "help@remotelyjobs.example";

const VALUE_PROPS = [
  "Only jobs open to the country you live in",
  "Salary shown on every job, when the employer publishes one",
  "Every application tracked on your dashboard, from sent to shortlisted",
  "You approve every application. We never apply for you.",
];

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; as?: string; email?: string; location?: string }>;
}) {
  const { error, as, email, location } = await searchParams;
  const hiring = as === "hiring";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-stretch justify-center bg-surface px-4 py-10 sm:py-16">
      <div className="grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl shadow-sm lg:grid-cols-2">
        <div className="animate-fade-in-up border border-black/[0.06] bg-white p-8">
          <h1 className="text-2xl font-semibold tracking-tight">Create your free account</h1>

          <div className="mt-5 flex rounded-xl bg-background p-1 text-sm">
            <Link
              href="/signup"
              className={`flex-1 rounded-lg py-2 text-center font-medium transition-colors ${
                !hiring ? "bg-white text-accent shadow-sm" : "text-foreground/50"
              }`}
            >
              I&apos;m looking for a job
            </Link>
            <Link
              href="/signup?as=hiring"
              className={`flex-1 rounded-lg py-2 text-center font-medium transition-colors ${
                hiring ? "bg-white text-accent shadow-sm" : "text-foreground/50"
              }`}
            >
              I&apos;m hiring
            </Link>
          </div>

          {error && (
            <p className="mt-4 rounded-md border border-red-600/15 bg-red-600/5 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {hiring ? (
            <div className="mt-6">
              <p className="text-sm text-foreground/70">
                Employer sign-up isn&apos;t self-serve yet. Email us and we&apos;ll get your account set
                up to post roles.
              </p>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("I'd like to post jobs")}`}
                className="mt-4 inline-block rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover"
              >
                Email us to get started
              </a>
            </div>
          ) : (
            <>
              <form action={signInWithGoogle}>
                <input type="hidden" name="next" value="/onboarding/role" />
                <input type="hidden" name="from" value="/signup" />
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

              <form action={signUp} className="flex flex-col gap-4">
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
                    defaultValue={email ?? ""}
                    className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/50">Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={10}
                    className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-foreground/40">At least 10 characters.</p>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/50">Country you live in</label>
                  <select
                    name="location"
                    defaultValue={location ?? ""}
                    className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
                  >
                    <option value="">Choose a country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-foreground/40">
                    So we only show jobs you&apos;re allowed to take.
                  </p>
                </div>
                <label className="flex items-start gap-2 text-sm text-foreground/70">
                  <input
                    type="checkbox"
                    required
                    className="mt-0.5 h-4 w-4 rounded border-black/20 accent-accent"
                  />
                  I&apos;m 16 or older
                </label>

                <SubmitButton
                  pendingText="Creating account…"
                  className="mt-1 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
                >
                  Create account
                </SubmitButton>
              </form>

              <p className="mt-4 text-xs text-foreground/50">
                By creating an account you agree to our{" "}
                <Link href="/terms" className="text-accent underline underline-offset-2 hover:no-underline">
                  Terms
                </Link>{" "}
                and confirm you&apos;ve read our{" "}
                <Link href="/privacy" className="text-accent underline underline-offset-2 hover:no-underline">
                  Privacy policy
                </Link>
                . We never sell your personal data.
              </p>
            </>
          )}

          <p className="mt-5 text-sm text-foreground/60">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-accent underline-offset-2 hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <div className="animate-fade-in-up hidden flex-col justify-center bg-accent p-8 text-white lg:flex">
          <h2 className="text-2xl font-bold tracking-tight">Find a remote job you can actually take</h2>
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
