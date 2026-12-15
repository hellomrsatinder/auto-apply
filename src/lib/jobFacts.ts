export type EmploymentType = "full_time" | "part_time" | "contract" | "internship" | null;
export type SeniorityLevel = "junior" | "mid" | "senior" | "lead" | "staff" | "principal" | null;

// Checked least-specific-first so a posting that mentions both ("full-time
// contractor") still lands on the more specific contract/internship/part-time
// read rather than the generic full-time one.
const EMPLOYMENT_TYPE_PATTERNS: { type: NonNullable<EmploymentType>; pattern: RegExp }[] = [
  { type: "internship", pattern: /\binternships?\b|\bintern\b/i },
  { type: "contract", pattern: /\bcontractors?\b|\bcontract(?:ing)?\b|\bfreelance\b/i },
  { type: "part_time", pattern: /\bpart[\s-]?time\b/i },
  { type: "full_time", pattern: /\bfull[\s-]?time\b/i },
];

export function detectEmploymentType(text: string): EmploymentType {
  for (const { type, pattern } of EMPLOYMENT_TYPE_PATTERNS) {
    if (pattern.test(text)) return type;
  }
  return null;
}

// Checked against the title only, most-senior-sounding first, so "Staff"
// and "Principal" aren't misclassified as "senior" just because that word
// also shows up. Also null (not a default) when the title gives no signal.
const SENIORITY_PATTERNS: { level: NonNullable<SeniorityLevel>; pattern: RegExp }[] = [
  { level: "principal", pattern: /\bprincipal\b/i },
  { level: "staff", pattern: /\bstaff\b/i },
  { level: "lead", pattern: /\blead\b/i },
  { level: "senior", pattern: /\bsenior\b|\bsr\.?\b/i },
  { level: "junior", pattern: /\bjunior\b|\bjr\.?\b|\bentry[\s-]?level\b/i },
  { level: "mid", pattern: /\bmid[\s-]?level\b/i },
];

export function detectSeniorityLevel(title: string): SeniorityLevel {
  for (const { level, pattern } of SENIORITY_PATTERNS) {
    if (pattern.test(title)) return level;
  }
  return null;
}
