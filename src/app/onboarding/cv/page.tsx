import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import OnboardingShell from "@/components/OnboardingShell";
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
    <OnboardingShell step={4}>
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-semibold text-accent">Step 4 of 7</span>
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">Add your CV</h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          Upload the CV you already have. We&apos;ll read it to fill in your profile and score your matches.
        </p>
      </div>

      <OnboardingCvUpload
        existingFilename={profile?.resume_url ? (latestVersion?.filename ?? "Your CV") : null}
        existingPath={profile?.resume_url ?? null}
      />

      <aside className="flex items-start gap-3 rounded-2xl bg-background p-[18px] text-sm leading-relaxed text-muted">
        <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent">
          i
        </span>
        <span>
          <strong className="text-foreground">Your CV is private.</strong> We use it to score matches and tailor
          applications. It&apos;s only shared with an employer when you apply to their job. You can delete it any
          time.
        </span>
      </aside>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-[22px]">
        <Link
          href="/onboarding/pay"
          className="rounded-xl border border-input-border bg-white px-[21px] py-3 text-[15px] font-semibold text-foreground no-underline"
        >
          Back
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/onboarding/profile" className="px-4 py-3 text-[15px] font-semibold text-muted no-underline">
            Skip for now
          </Link>
          <Link
            href="/onboarding/profile"
            className="rounded-xl bg-accent px-[22px] py-3.5 text-[15px] font-semibold text-accent-foreground no-underline transition-colors hover:bg-accent-hover"
          >
            Continue
          </Link>
        </div>
      </div>
    </OnboardingShell>
  );
}
