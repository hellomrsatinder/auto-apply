import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveRole } from "./actions";
import OnboardingProgress from "@/components/OnboardingProgress";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Your role" };

const EXAMPLES = ["Senior Product Designer", "Customer Support Lead", "Backend Engineer", "Content Marketer"];

export default async function OnboardingRolePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("headline").eq("id", user.id).single();

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={1} />
        <h1 className="text-2xl font-semibold tracking-tight">What&apos;s your role?</h1>
        <p className="mt-2 text-sm text-foreground/60">
          This shows up on your profile and helps us surface jobs that match your title.
        </p>
        <form action={saveRole} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Job title</label>
            <input
              type="text"
              name="headline"
              defaultValue={profile?.headline ?? ""}
              placeholder="e.g. Senior Product Designer"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            />
            <p className="mt-1 text-xs text-foreground/40">For example: {EXAMPLES.join(", ")}</p>
          </div>
          <SubmitButton
            pendingText="Saving…"
            className="mt-1 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Continue
          </SubmitButton>
        </form>
        <Link
          href="/onboarding/location"
          className="mt-3 block text-center text-sm font-medium text-foreground/40 hover:text-foreground/60"
        >
          Skip this step
        </Link>
      </div>
    </div>
  );
}
