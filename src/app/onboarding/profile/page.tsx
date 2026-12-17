import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveProfileDetails } from "./actions";
import OnboardingProgress from "@/components/OnboardingProgress";
import SubmitButton from "@/components/SubmitButton";
import { CheckboxRow } from "@/components/OnboardingChips";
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
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={5} />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Check your profile</h1>
        <p className="mt-2 text-sm text-foreground/60">We filled this in from your CV where we could - review and tweak it.</p>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-black/[0.06] p-4">
          <div className="relative flex h-14 w-14 flex-none items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent">
            {strength.pct}%
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Profile strength: {strength.label}</p>
            <p className="mt-0.5 text-xs text-foreground/50">{strength.hint}</p>
          </div>
        </div>

        <form action={saveProfileDetails} className="mt-6 flex flex-col gap-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Headline</label>
            <input
              type="text"
              name="headline"
              defaultValue={profile?.headline ?? ""}
              placeholder="A short line about you"
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">About you (optional)</label>
            <textarea
              name="bio"
              rows={3}
              defaultValue={profile?.bio ?? ""}
              placeholder="A couple of sentences about what you're looking for"
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Skills</label>
            <p className="mb-2 text-xs text-foreground/50">We found these in your CV. Remove any that aren&apos;t right.</p>
            <SkillsEditor mySkills={mySkills} allSkills={allSkills ?? []} />
          </div>
          <CheckboxRow
            name="discoverable"
            label="Let verified employers find me"
            caption="Shown at the top of your applications."
            defaultChecked={profile?.discoverable ?? false}
          />
          <SubmitButton
            pendingText="Saving…"
            className="mt-1 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Continue
          </SubmitButton>
        </form>
        <Link
          href="/onboarding/alerts"
          className="mt-4 block text-center text-sm font-medium text-foreground/40 hover:text-foreground/60"
        >
          Skip this step
        </Link>
      </div>
    </div>
  );
}
