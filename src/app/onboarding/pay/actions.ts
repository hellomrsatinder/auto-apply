"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const CURRENCIES = ["USD", "EUR", "GBP", "PHP", "INR"] as const;
const SALARY_FLOORS: Record<string, number | null> = {
  any: null,
  "20k": 20_000_00,
  "35k": 35_000_00,
  "50k": 50_000_00,
  "80k": 80_000_00,
};
const COMPANY_SIZES = ["startup", "growing", "large"] as const;

export async function savePay(formData: FormData) {
  const currency = String(formData.get("currency") ?? "");
  const salaryFloor = String(formData.get("min_salary") ?? "any");
  const jobTypes = formData.getAll("job_types").map(String).filter(Boolean);
  const companySizePref = String(formData.get("company_size_pref") ?? "");
  const requireSalaryRange = formData.get("require_salary_range") === "on";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("profiles")
    .update({
      currency: (CURRENCIES as readonly string[]).includes(currency) ? currency : "USD",
      min_salary_cents: SALARY_FLOORS[salaryFloor] ?? null,
      job_types: jobTypes,
      company_size_pref: (COMPANY_SIZES as readonly string[]).includes(companySizePref) ? companySizePref : null,
      require_salary_range: requireSalaryRange,
    })
    .eq("id", user.id);

  redirect("/onboarding/cv");
}
