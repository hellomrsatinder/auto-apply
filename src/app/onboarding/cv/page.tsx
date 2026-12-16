import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import OnboardingProgress from "@/components/OnboardingProgress";
import OnboardingCvUpload from "./OnboardingCvUpload";

export const metadata = { title: "Your CV" };

export default async function OnboardingCvPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: latestVersion }] = await Promise.all([
    supabase.from("profiles").select("resume_url").eq("id", user.id).single(),
    supabase
      .from("cv_versions")
      .select("filename")
      .eq("job_seeker_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={3} />
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Add your CV</h1>
        <p className="mt-2 text-sm text-foreground/60">
          This is the CV we&apos;ll use for quick apply and tailoring suggestions. You can always add or replace it
          later from your dashboard.
        </p>
        <div className="mt-6">
          <OnboardingCvUpload
            existingFilename={profile?.resume_url ? (latestVersion?.filename ?? "Your CV") : null}
            existingPath={profile?.resume_url ?? null}
          />
        </div>
        <Link
          href="/onboarding/alerts"
          className="mt-6 block w-full rounded-full bg-accent px-4 py-2.5 text-center text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Continue
        </Link>
      </div>
    </div>
  );
}
