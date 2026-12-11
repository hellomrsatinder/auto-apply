export const metadata = { title: "Check your email" };

export default function ForgotPasswordCheckEmailPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
        <p className="mt-3 text-sm text-foreground/60">
          If that email has an account, we&apos;ve sent a link to reset the password. Click it to
          choose a new one.
        </p>
      </div>
    </div>
  );
}
