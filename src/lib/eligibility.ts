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

export function isWorldwideRegion(regionRestriction: string | null) {
  if (!regionRestriction) return true;
  const r = regionRestriction.toLowerCase();
  return r.includes("worldwide") || r.includes("anywhere") || r.includes("global");
}

// Broad continent-ish buckets for the "open to" filter pills on category
// pages - same substring-matching approach as isLikelyEligible, just with
// wider country lists per bucket. Still just a heads-up, not a verified check.
export const REGION_BUCKETS = [
  { key: "anywhere", label: "Anywhere" },
  { key: "europe", label: "Europe" },
  { key: "united-states", label: "United States" },
  { key: "india", label: "India" },
  { key: "latin-america", label: "Latin America" },
  { key: "asia-pacific", label: "Asia-Pacific" },
] as const;

const BUCKET_TERMS: Record<string, string[]> = {
  europe: [
    "europe", "united kingdom", "uk only", "u.k.", "britain", "germany", "france", "spain",
    "portugal", "poland", "ireland", "netherlands", "italy", "nordics", "sweden", "norway",
    "denmark", "finland", "hungary", "romania",
  ],
  "united-states": ["united states", "us only", "u.s.", "usa", "us residents", "us-based"],
  india: ["india"],
  "latin-america": [
    "latin america", "brazil", "mexico", "argentina", "colombia", "chile", "peru", "uruguay",
  ],
  "asia-pacific": [
    "asia", "pacific", "philippines", "australia", "singapore", "japan", "china", "vietnam",
    "indonesia", "new zealand", "malaysia",
  ],
};

export function matchesRegionBucket(regionRestriction: string | null, bucketKey: string) {
  if (bucketKey === "anywhere") return isWorldwideRegion(regionRestriction);
  if (isWorldwideRegion(regionRestriction)) return true;
  const r = (regionRestriction ?? "").toLowerCase();
  return (BUCKET_TERMS[bucketKey] ?? []).some((term) => r.includes(term));
}
