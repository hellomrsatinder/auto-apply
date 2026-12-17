import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveRole } from "./actions";
import OnboardingProgress from "@/components/OnboardingProgress";
import SubmitButton from "@/components/SubmitButton";
import { ChipGroup, ChipMultiGroup } from "@/components/OnboardingChips";

export const metadata = { title: "Your work" };

const LEVELS = [
  { value: "entry", label: "Entry level" },
  { value: "mid", label: "Mid level" },
  { value: "senior", label: "Senior" },
  { value: "lead", label: "Lead or manager" },
  { value: "director", label: "Director+" },
];

const YEARS = [
  { value: "lt_1", label: "Less than 1 year" },
  { value: "1_2", label: "1-2 years" },
  { value: "3_5", label: "3-5 years" },
  { value: "6_9", label: "6-9 years" },
  { value: "10_plus", label: "10+ years" },
];

export default async function OnboardingRolePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: categories }, { data: selectedCategories }] = await Promise.all([
    supabase
      .from("profiles")
      .select("experience_level, recent_job_title, years_experience, desired_titles")
      .eq("id", user.id)
      .single(),
    supabase.from("job_categories").select("id, name").order("name"),
    supabase.from("profile_categories").select("category_id").eq("job_seeker_id", user.id),
  ]);

  const categoryOptions = (categories ?? []).map((c) => ({ value: c.id, label: c.name }));
  const selectedCategoryIds = (selectedCategories ?? []).map((r) => r.category_id);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={1} />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <path d="M3 12h18" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">What do you do?</h1>
        <p className="mt-2 text-sm text-foreground/60">Tell us the roles you want so we can match you to the right jobs.</p>
        <form action={saveRole} className="mt-6 flex flex-col gap-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Role categories</label>
            <ChipMultiGroup name="categories" options={categoryOptions} defaultValues={selectedCategoryIds} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Level</label>
            <ChipGroup name="level" options={LEVELS} defaultValue={profile?.experience_level ?? undefined} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Most recent job title</label>
            <input
              type="text"
              name="recent_job_title"
              defaultValue={profile?.recent_job_title ?? ""}
              placeholder="e.g. Customer Support Lead"
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Years of experience</label>
            <select
              name="years_experience"
              defaultValue={profile?.years_experience ?? ""}
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              <option value="">Choose a range</option>
              {YEARS.map((y) => (
                <option key={y.value} value={y.value}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Job titles you&apos;d like (optional)</label>
            <input
              type="text"
              name="desired_titles"
              defaultValue={profile?.desired_titles ?? ""}
              placeholder="e.g. Support Lead, Customer Success Manager"
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <SubmitButton
            pendingText="Saving…"
            className="mt-1 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Continue
          </SubmitButton>
        </form>
        <Link
          href="/onboarding/location"
          className="mt-4 block text-center text-sm font-medium text-foreground/40 hover:text-foreground/60"
        >
          Skip this step
        </Link>
      </div>
    </div>
  );
}
