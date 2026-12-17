import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { savePay } from "./actions";
import OnboardingProgress from "@/components/OnboardingProgress";
import SubmitButton from "@/components/SubmitButton";
import { ChipGroup, ChipMultiGroup, CheckboxRow } from "@/components/OnboardingChips";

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
  { value: "startup", label: "Startup 1-50" },
  { value: "growing", label: "Growing 51-500" },
  { value: "large", label: "Large 500+" },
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
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={3} />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-warning-bg text-warning-foreground">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v10M9 9.5c0-1.4 1.3-2.5 3-2.5s3 .8 3 2-1.3 2-3 2-3 1-3 2.5 1.3 2.5 3 2.5 3-1 3-2.5" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Pay and job type</h1>
        <p className="mt-2 text-sm text-foreground/60">We&apos;ll put jobs that meet your pay first.</p>
        <form action={savePay} className="mt-6 flex flex-col gap-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Currency</label>
            <select
              name="currency"
              defaultValue={profile?.currency ?? "USD"}
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Lowest yearly salary you&apos;d accept</label>
            <ChipGroup name="min_salary" options={SALARY_FLOORS} defaultValue={salaryFloorValue} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">What type of work?</label>
            <ChipMultiGroup name="job_types" options={JOB_TYPES} defaultValues={profile?.job_types ?? []} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Company size you prefer</label>
            <ChipGroup name="company_size_pref" options={COMPANY_SIZES} defaultValue={profile?.company_size_pref ?? undefined} />
          </div>
          <CheckboxRow
            name="require_salary_range"
            label="Only show jobs with a salary range"
            defaultChecked={profile?.require_salary_range ?? false}
          />
          <SubmitButton
            pendingText="Saving…"
            className="mt-1 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Continue
          </SubmitButton>
        </form>
        <Link
          href="/onboarding/cv"
          className="mt-4 block text-center text-sm font-medium text-foreground/40 hover:text-foreground/60"
        >
          Skip this step
        </Link>
      </div>
    </div>
  );
}
