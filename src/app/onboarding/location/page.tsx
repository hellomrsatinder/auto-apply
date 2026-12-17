import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { COUNTRIES } from "@/lib/eligibility";
import { saveLocation } from "./actions";
import OnboardingShell from "@/components/OnboardingShell";
import SubmitButton from "@/components/SubmitButton";
import { ChipGroup, ChipMultiGroup } from "@/components/OnboardingChips";

export const metadata = { title: "Where you can work" };

const TIMEZONES = [
  "UTC-8 Pacific (Los Angeles)",
  "UTC-6 Central (Chicago/Mexico City)",
  "UTC-5 Eastern (New York/Bogotá)",
  "UTC-3 (São Paulo/Buenos Aires)",
  "UTC+0 (London/Lisbon)",
  "UTC+1 (Berlin/Paris/Lagos)",
  "UTC+2 (Cairo/Johannesburg)",
  "UTC+3 (Nairobi/Moscow)",
  "UTC+5:30 (Mumbai/Kolkata)",
  "UTC+7 (Bangkok/Jakarta)",
  "UTC+8 (Manila/Singapore)",
  "UTC+9 (Tokyo/Seoul)",
  "UTC+10 (Sydney)",
];

const WORK_AUTH = [
  { value: "none", label: "None - just where I live" },
  { value: "us", label: "United States" },
  { value: "uk", label: "United Kingdom" },
  { value: "eu", label: "European Union" },
  { value: "canada", label: "Canada" },
  { value: "australia", label: "Australia" },
];

const OVERLAP_HOURS = [
  { value: "any", label: "Any hours, I'm flexible" },
  { value: "4h", label: "Up to 4 hours" },
  { value: "2h", label: "Up to 2 hours" },
  { value: "normal", label: "Only my normal hours" },
];

const LANGUAGES = [
  { value: "english", label: "English" },
  { value: "spanish", label: "Spanish" },
  { value: "portuguese", label: "Portuguese" },
  { value: "tagalog", label: "Tagalog" },
  { value: "hindi", label: "Hindi" },
  { value: "french", label: "French" },
];

export default async function OnboardingLocationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("location, timezone, overlap_hours, work_auth_countries, languages")
    .eq("id", user.id)
    .single();

  return (
    <OnboardingShell step={2}>
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-semibold text-accent">Step 2 of 7</span>
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">Where can you work from?</h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          This is the most important step. It&apos;s how we make sure every job you see is one you&apos;re allowed to
          take.
        </p>
      </div>

      <form action={saveLocation} className="flex flex-col gap-[26px]">
        <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
            Country you live in
            <select
              name="location"
              defaultValue={profile?.location ?? ""}
              className="w-full rounded-[10px] border border-input-border bg-white px-[13px] py-3 text-sm font-normal text-foreground focus:border-accent focus:outline-none"
            >
              <option value="">Choose a country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <span className="text-xs font-normal text-muted">We use this to show only jobs open to you.</span>
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
            Your time zone
            <select
              name="timezone"
              defaultValue={profile?.timezone ?? ""}
              className="w-full rounded-[10px] border border-input-border bg-white px-[13px] py-3 text-sm font-normal text-foreground focus:border-accent focus:outline-none"
            >
              <option value="">Choose a time zone</option>
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">
            Are you allowed to work for employers in any other countries?
          </span>
          <span className="text-[13px] text-muted">
            Optional. Only choose places where you already have the right to work, for example through citizenship or
            a work permit.
          </span>
          <ChipMultiGroup name="work_auth" options={WORK_AUTH} defaultValues={profile?.work_auth_countries ?? []} />
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">
            How many hours can you overlap with a team in another time zone?
          </span>
          <ChipGroup name="overlap_hours" options={OVERLAP_HOURS} defaultValue={profile?.overlap_hours ?? undefined} />
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">Languages you can work in</span>
          <ChipMultiGroup name="languages" options={LANGUAGES} defaultValues={profile?.languages ?? []} />
        </div>

        <aside className="flex items-start gap-3 rounded-2xl bg-background p-[18px] text-sm leading-relaxed text-muted">
          <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent">
            i
          </span>
          <span>
            <strong className="text-foreground">Why we ask:</strong> Many &quot;remote&quot; jobs can only hire in
            certain countries. Knowing where you can work lets us hide those jobs, so you never apply for one you
            can&apos;t take.
          </span>
        </aside>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-[22px]">
          <Link
            href="/onboarding/role"
            className="rounded-xl border border-input-border bg-white px-[21px] py-3 text-[15px] font-semibold text-foreground no-underline"
          >
            Back
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/onboarding/pay" className="px-4 py-3 text-[15px] font-semibold text-muted no-underline">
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
