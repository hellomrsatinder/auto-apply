// Deterministic job<->seeker matching, not AI: a seeker's skill overlap
// with a job's tagged skills. Jobs with no tagged skills can't be scored
// (null, not 0 - "unknown" and "no overlap" are different things, and
// showing 0% for untagged jobs would be misleading).
export type ScoredJob = {
  matchPct: number | null;
  matchedSkills: string[];
  missingSkills: string[];
};

export function scoreJob(jobSkills: { skillId: string; name: string }[], seekerSkillIds: Set<string>): ScoredJob {
  if (jobSkills.length === 0) return { matchPct: null, matchedSkills: [], missingSkills: [] };
  const matched = jobSkills.filter((s) => seekerSkillIds.has(s.skillId));
  const missing = jobSkills.filter((s) => !seekerSkillIds.has(s.skillId));
  return {
    matchPct: Math.round((matched.length / jobSkills.length) * 100),
    matchedSkills: matched.map((s) => s.name),
    missingSkills: missing.map((s) => s.name),
  };
}

export type JobSkillsJoin = {
  skill_id: string;
  skills: { name: string } | { name: string }[] | null;
}[];

// Supabase returns an embedded one-to-one relation as an object normally,
// but typed (and sometimes shaped) as an array in a few edge cases - this
// is the same defensive unwrap used elsewhere in this codebase (e.g.
// src/app/jobs/page.tsx).
export function flattenJobSkills(jobSkills: JobSkillsJoin | null | undefined): { skillId: string; name: string }[] {
  return (jobSkills ?? [])
    .map((js) => {
      const name = Array.isArray(js.skills) ? js.skills[0]?.name : js.skills?.name;
      return name ? { skillId: js.skill_id, name } : null;
    })
    .filter((s): s is { skillId: string; name: string } => !!s);
}
