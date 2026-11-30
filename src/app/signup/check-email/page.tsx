export const metadata = { title: "Check your email" };

export default function CheckEmailPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Check your email</h1>
      <p className="mt-4 text-sm text-foreground/70">
        We sent you a confirmation link. Click it to activate your account,
        then log in.
      </p>
    </div>
  );
}
