import Link from "next/link";
import { requestPasswordReset } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Forgot password?</h1>
        <p className="mt-2 text-sm text-foreground/60">
          Enter your email and we&apos;ll send you a link to reset your password.
        </p>
        <form action={requestPasswordReset} className="mt-6 flex flex-col gap-4">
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
          <SubmitButton
            pendingText="Sending link…"
            className="mt-1 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Send reset link
          </SubmitButton>
        </form>
        <p className="mt-5 text-sm text-foreground/60">
          Remembered it?{" "}
          <Link href="/login" className="font-medium text-accent underline-offset-2 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
