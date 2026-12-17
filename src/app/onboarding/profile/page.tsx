import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveProfileDetails } from "./actions";
import OnboardingShell from "@/components/OnboardingShell";
import SubmitButton from "@/components/SubmitButton";
import { ToggleRow } from "@/components/OnboardingChips";
import SkillsEditor from "@/app/dashboard/cv/SkillsEditor";

export const metadata = { title: "Check your profile" };

function profileStrength(signals: { headline: boolean; bio: boolean; skillsCount: number; resume: boolean; history: boolean }) {
  const skillsOk = signals.skillsCount >= 3;
  const missing: string[] = [];
  if (!signals.headline) missing.push("a headline");
  if (!skillsOk) {
    const remaining = 3 - signals.skillsCount;
    missing.push(`${remaining} more skill${remaining === 1 ? "" : "s"}`);
  }
  if (!signals.bio) missing.push("a short bio");
  if (!signals.resume) missing.push("your CV");
  if (!signals.history) missing.push("your education or experience");

  const pct = ([signals.headline, signals.bio, skillsOk, signals.resume, signals.history].filter(Boolean).length) * 20;
  const label = pct >= 100 ? "Excellent" : pct >= 80 ? "Strong" : pct >= 60 ? "Good" : pct >= 40 ? "Getting there" : "Starting out";
  const hint = missing.length > 0 ? `Add ${missing.slice(0, 2).join(" and ")} to reach ${Math.min(100, pct + 20)}%.` : "Your profile is complete.";
  return { pct, label, hint };
}

export default async function OnboardingProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: mySkillRows }, { data: allSkills }, { count: educationCount }, { count: experienceCount }] =
    await Promise.all([
      supabase.from("profiles").select("headline, bio, resume_url, discoverable").eq("id", user.id).single(),
      supabase.from("profile_skills").select("skills(id, name)").eq("profile_id", user.id),
      supabase.from("skills").select("id, name").order("name"),
      supabase.from("profile_education").select("id", { count: "exact", head: true }).eq("job_seeker_id", user.id),
      supabase.from("profile_experience").select("id", { count: "exact", head: true }).eq("job_seeker_id", user.id),
    ]);

  const mySkills = ((mySkillRows ?? []) as { skills: { id: string; name: string } | { id: string; name: string }[] | null }[])
    .map((r) => (Array.isArray(r.skills) ? r.skills[0] : r.skills))
    .filter((s): s is { id: string; name: string } => !!s);

  const strength = profileStrength({
    headline: !!profile?.headline,
    bio: !!profile?.bio,
    skillsCount: mySkills.length,
    resume: !!profile?.resume_url,
    history: (educationCount ?? 0) > 0 || (experienceCount ?? 0) > 0,
  });

  return (
    <OnboardingShell step={5}>
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-semibold text-accent">Step 5 of 7</span>
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">Check your profile</h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          We filled this in from your CV. Make sure it sounds like you.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-[18px] rounded-[18px] bg-background px-5 py-[18px]">
        <span
          className="flex h-16 w-16 flex-none items-center justify-center rounded-full"
          style={{ background: `conic-gradient(var(--accent) ${strength.pct}%, var(--input-border) 0)` }}
        >
          <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-background text-sm font-bold text-foreground">
            {strength.pct}%
          </span>
        </span>
        <div className="flex min-w-[260px] flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-semibold text-foreground">Profile strength: {strength.label}</span>
          <span className="text-[13px] text-muted">{strength.hint}</span>
        </div>
      </div>

      <form action={saveProfileDetails} className="flex flex-col gap-[26px]">
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
          Headline
          <input
            type="text"
            name="headline"
            defaultValue={profile?.headline ?? ""}
            placeholder="A short line about you"
            className="w-full rounded-[10px] border border-input-border bg-white px-[13px] py-3 text-sm font-normal text-foreground focus:border-accent focus:outline-none"
          />
          <span className="text-xs font-normal text-muted">Shown at the top of your applications.</span>
        </label>

        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">Skills</span>
          <span className="text-[13px] text-muted">We found these in your CV. Remove any that aren&apos;t right.</span>
          <SkillsEditor mySkills={mySkills} allSkills={allSkills ?? []} />
        </div>

        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
          About you (optional)
          <textarea
            name="bio"
            rows={3}
            defaultValue={profile?.bio ?? ""}
            placeholder="A couple of sentences about what you're looking for"
            className="w-full resize-y rounded-[10px] border border-input-border bg-white px-[13px] py-3 text-sm font-normal text-foreground focus:border-accent focus:outline-none"
          />
        </label>

        <ToggleRow
          name="discoverable"
          label="Let verified employers find me"
          caption="Off by default. If you turn it on, verified employers hiring in your country can see your headline, skills and experience, but not your contact details, and invite you to apply."
          defaultChecked={profile?.discoverable ?? false}
        />

        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-[22px]">
          <Link
            href="/onboarding/cv"
            className="rounded-xl border border-input-border bg-white px-[21px] py-3 text-[15px] font-semibold text-foreground no-underline"
          >
            Back
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/onboarding/alerts" className="px-4 py-3 text-[15px] font-semibold text-muted no-underline">
              Skip for now
            </Link>
            <SubmitButton
              pendingText="Saving…"
              className="rounded-xl bg-accent px-[22px] py-3.5 text-[15px] font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Continue
            </SubmitButton>
          </div>
        </div>
      </form>
    </OnboardingShell>
  );
}
