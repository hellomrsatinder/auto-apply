import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { savePay } from "./actions";
import OnboardingShell from "@/components/OnboardingShell";
import SubmitButton from "@/components/SubmitButton";
import { ChipGroup, ChipMultiGroup, ToggleRow } from "@/components/OnboardingChips";

export const metadata = { title: "Pay and job type" };

const CURRENCIES = [
  { value: "USD", label: "USD $" },
  { value: "EUR", label: "EUR €" },
  { value: "GBP", label: "GBP £" },
  { value: "PHP", label: "PHP ₱" },
  { value: "INR", label: "INR ₹" },
];

const SALARY_FLOORS = [
  { value: "any", label: "Any", cents: null as number | null },
  { value: "20k", label: "$20k+", cents: 20_000_00 },
  { value: "35k", label: "$35k+", cents: 35_000_00 },
  { value: "50k", label: "$50k+", cents: 50_000_00 },
  { value: "80k", label: "$80k+", cents: 80_000_00 },
];

const JOB_TYPES = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "freelance", label: "Freelance" },
];

const COMPANY_SIZES = [
  { value: "startup", label: "Startup (1-50)" },
  { value: "growing", label: "Growing (51-500)" },
  { value: "large", label: "Large (500+)" },
];

export default async function OnboardingPayPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("currency, min_salary_cents, job_types, company_size_pref, require_salary_range")
    .eq("id", user.id)
    .single();

  const salaryFloorValue =
    SALARY_FLOORS.find((f) => f.cents === (profile?.min_salary_cents ?? null))?.value ?? "any";

  return (
    <OnboardingShell step={3}>
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-semibold text-accent">Step 3 of 7</span>
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">Pay and job type</h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          We&apos;ll put jobs that meet your pay first. You can change this any time.
        </p>
      </div>

      <form action={savePay} className="flex flex-col gap-[26px]">
        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">What&apos;s the lowest yearly salary you&apos;d accept?</span>
          <span className="text-[13px] text-muted">Before tax. We&apos;ll still show jobs a little below this, marked clearly.</span>
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Currency"
              name="currency"
              defaultValue={profile?.currency ?? "USD"}
              className="w-[120px] rounded-[10px] border border-input-border bg-white px-[13px] py-3 text-sm font-normal text-foreground focus:border-accent focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <ChipGroup name="min_salary" options={SALARY_FLOORS} defaultValue={salaryFloorValue} />
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">What type of work?</span>
          <ChipMultiGroup name="job_types" options={JOB_TYPES} defaultValues={profile?.job_types ?? []} />
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">Company size you prefer</span>
          <span className="text-[13px] text-muted">Optional.</span>
          <ChipGroup name="company_size_pref" options={COMPANY_SIZES} defaultValue={profile?.company_size_pref ?? undefined} />
        </div>

        <ToggleRow
          name="require_salary_range"
          label="Only show jobs with a salary range"
          caption="Every employer post on Remote Job Feed has one. This also hides partner-feed jobs that don't list pay."
          defaultChecked={profile?.require_salary_range ?? false}
        />

        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-[22px]">
          <Link
            href="/onboarding/location"
            className="rounded-xl border border-input-border bg-white px-[21px] py-3 text-[15px] font-semibold text-foreground no-underline"
          >
            Back
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/onboarding/cv" className="px-4 py-3 text-[15px] font-semibold text-muted no-underline">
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
