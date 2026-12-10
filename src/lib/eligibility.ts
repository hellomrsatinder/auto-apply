// "I live in" region check: a plain substring match against the free-text
// `region_restriction` field jobs already carry (set by the scraper or an
// admin) - not a verified eligibility check, just a quick heads-up.
export const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Germany",
  "France",
  "Spain",
  "Portugal",
  "Poland",
  "India",
  "Brazil",
  "Mexico",
  "Philippines",
  "Nigeria",
  "Australia",
];

const ALIASES: Record<string, string[]> = {
  "United States": ["us only", "u.s.", "usa", "us residents", "us-based"],
  "United Kingdom": ["uk only", "u.k.", "britain"],
};

export function isLikelyEligible(regionRestriction: string | null, country: string | null) {
  if (!country) return true;
  if (!regionRestriction) return true;
  const r = regionRestriction.toLowerCase();
  if (r.includes("worldwide") || r.includes("anywhere") || r.includes("global")) return true;
  if (r.includes(country.toLowerCase())) return true;
  return (ALIASES[country] ?? []).some((alias) => r.includes(alias));
}
