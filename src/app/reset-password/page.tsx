import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updatePassword } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Set a new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/forgot-password");

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Set a new password</h1>
        {error && (
          <p className="mt-4 rounded-md border border-red-600/15 bg-red-600/5 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <form action={updatePassword} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">New password</label>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              required
              minLength={10}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
            <p className="mt-1 text-xs text-foreground/40">At least 10 characters.</p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Confirm new password</label>
            <input
              type="password"
              name="confirm_password"
              autoComplete="new-password"
              required
              minLength={10}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <SubmitButton
            pendingText="Saving…"
            className="mt-1 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Save new password
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
