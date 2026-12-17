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
      <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={4} />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-success-bg text-success-foreground">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
            <path d="M14 3v5h5" />
            <path d="M9 13h6M9 16h6" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Add your CV</h1>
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
          href="/onboarding/profile"
          className="mt-6 block w-full rounded-full bg-accent px-5 py-3 text-center text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Continue
        </Link>
      </div>
    </div>
  );
}
