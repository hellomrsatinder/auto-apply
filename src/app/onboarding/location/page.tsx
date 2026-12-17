import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { COUNTRIES } from "@/lib/eligibility";
import { saveLocation } from "./actions";
import OnboardingProgress from "@/components/OnboardingProgress";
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
  { value: "any", label: "Any hours" },
  { value: "4h", label: "Up to 4h" },
  { value: "2h", label: "Up to 2h" },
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
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={2} />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-info-bg text-info-foreground">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12Z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Where can you work from?</h1>
        <p className="mt-2 text-sm text-foreground/60">This is the most important step - it decides which jobs you can actually take.</p>
        <form action={saveLocation} className="mt-6 flex flex-col gap-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Country you live in</label>
            <select
              name="location"
              defaultValue={profile?.location ?? ""}
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              <option value="">Choose a country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Your time zone</label>
            <select
              name="timezone"
              defaultValue={profile?.timezone ?? ""}
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm transition-colors focus:border-accent focus:outline-none"
            >
              <option value="">Choose a time zone</option>
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">
              Are you allowed to work for employers in any other countries?
            </label>
            <ChipMultiGroup name="work_auth" options={WORK_AUTH} defaultValues={profile?.work_auth_countries ?? []} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">
              How many hours can you overlap with a team in another time zone?
            </label>
            <ChipGroup name="overlap_hours" options={OVERLAP_HOURS} defaultValue={profile?.overlap_hours ?? undefined} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">Languages you can work in</label>
            <ChipMultiGroup name="languages" options={LANGUAGES} defaultValues={profile?.languages ?? []} />
          </div>
          <SubmitButton
            pendingText="Saving…"
            className="mt-1 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Continue
          </SubmitButton>
        </form>
        <Link
          href="/onboarding/pay"
          className="mt-4 block text-center text-sm font-medium text-foreground/40 hover:text-foreground/60"
        >
          Skip this step
        </Link>
      </div>
    </div>
  );
}
