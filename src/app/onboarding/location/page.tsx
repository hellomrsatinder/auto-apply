import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { COUNTRIES } from "@/lib/eligibility";
import { saveLocation } from "./actions";
import OnboardingProgress from "@/components/OnboardingProgress";
import SubmitButton from "@/components/SubmitButton";

export const metadata = { title: "Where you work" };

export default async function OnboardingLocationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("location").eq("id", user.id).single();

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={2} />
        <h1 className="text-2xl font-semibold tracking-tight">Where do you work from?</h1>
        <p className="mt-2 text-sm text-foreground/60">
          We use this to only show you jobs you&apos;re actually eligible for.
        </p>
        <form action={saveLocation} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Country you live in</label>
            <select
              name="location"
              defaultValue={profile?.location ?? ""}
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              <option value="">Choose a country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <SubmitButton
            pendingText="Saving…"
            className="mt-1 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Continue
          </SubmitButton>
        </form>
        <Link
          href="/onboarding/cv"
          className="mt-3 block text-center text-sm font-medium text-foreground/40 hover:text-foreground/60"
        >
          Skip this step
        </Link>
      </div>
    </div>
  );
}
