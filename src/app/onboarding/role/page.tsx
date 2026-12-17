import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveRole } from "./actions";
import OnboardingShell from "@/components/OnboardingShell";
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
    <OnboardingShell step={1}>
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-semibold text-accent">Step 1 of 7</span>
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">What do you do?</h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          Tell us the roles you want. We&apos;ll match you with jobs that fit your skills, not just your job title.
        </p>
      </div>

      <form action={saveRole} className="flex flex-col gap-[26px]">
        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">What kind of work are you looking for?</span>
          <span className="text-[13px] text-muted">Choose up to 3.</span>
          <ChipMultiGroup name="categories" options={categoryOptions} defaultValues={selectedCategoryIds} />
        </div>

        <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
            Most recent job title
            <input
              type="text"
              name="recent_job_title"
              defaultValue={profile?.recent_job_title ?? ""}
              placeholder="e.g. Customer Support Lead"
              className="w-full rounded-[10px] border border-input-border bg-white px-[13px] py-3 text-sm font-normal text-foreground focus:border-accent focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
            Years of experience
            <select
              name="years_experience"
              defaultValue={profile?.years_experience ?? ""}
              className="w-full rounded-[10px] border border-input-border bg-white px-[13px] py-3 text-sm font-normal text-foreground focus:border-accent focus:outline-none"
            >
              <option value="">Choose a range</option>
              {YEARS.map((y) => (
                <option key={y.value} value={y.value}>
                  {y.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">Which level fits you best?</span>
          <ChipGroup name="level" options={LEVELS} defaultValue={profile?.experience_level ?? undefined} />
        </div>

        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
          Job titles you&apos;d like (optional)
          <input
            type="text"
            name="desired_titles"
            defaultValue={profile?.desired_titles ?? ""}
            placeholder="e.g. Support Lead, Customer Success Manager"
            className="w-full rounded-[10px] border border-input-border bg-white px-[13px] py-3 text-sm font-normal text-foreground focus:border-accent focus:outline-none"
          />
          <span className="text-xs font-normal text-muted">We use these to rank your matches.</span>
        </label>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-[22px]">
          <Link
            href="/onboarding"
            className="rounded-xl border border-input-border bg-white px-[21px] py-3 text-[15px] font-semibold text-foreground no-underline"
          >
            Back
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/onboarding/location" className="px-4 py-3 text-[15px] font-semibold text-muted no-underline">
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
