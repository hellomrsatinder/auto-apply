import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { scoreJob, flattenJobSkills, type JobSkillsJoin } from "@/lib/matching";

export default async function JobMatchCard({
  jobId,
  jobSkillsJoin,
}: {
  jobId: string;
  jobSkillsJoin: JobSkillsJoin;
}) {
  const jobSkills = flattenJobSkills(jobSkillsJoin);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let scored: ReturnType<typeof scoreJob> | null = null;
  if (user) {
    const { data: rows } = await supabase.from("profile_skills").select("skill_id").eq("profile_id", user.id);
    const seekerSkillIds = new Set((rows ?? []).map((r) => r.skill_id));
    scored = scoreJob(jobSkills, seekerSkillIds);
  }

  return (
    <div className="animate-fade-in-up rounded-2xl bg-accent p-5 text-white shadow-sm">
      <h2 className="font-semibold">Check my score for this job</h2>
      {jobSkills.length > 0 ? (
        <>
          <p className="mt-2 text-xs font-medium text-white/70">Skills this job is tagged with</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {jobSkills.map((s) => (
              <span
                key={s.skillId}
                className={`rounded-full px-2.5 py-1 text-xs ${
                  scored?.matchedSkills.includes(s.name) ? "bg-white text-accent" : "bg-white/15"
                }`}
              >
                {s.name}
              </span>
            ))}
          </div>
          {user ? (
            scored?.matchPct != null ? (
              <p className="mt-3 text-sm">
                <span className="text-2xl font-bold">{scored.matchPct}%</span> match, based on the
                skills on your profile.
              </p>
            ) : (
              <p className="mt-3 text-xs text-white/70">Add skills to your profile to see a real match.</p>
            )
          ) : (
            <p className="mt-3 text-xs text-white/70">
              <Link href={`/login?next=/jobs/${jobId}`} className="underline">
                Sign in
              </Link>{" "}
              to see your match against the skills on your profile.
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-xs text-white/70">
          This job isn&apos;t tagged with specific skills yet, so we can&apos;t score it against your
          profile.
        </p>
      )}
      <p className="mt-3 text-[11px] text-white/50">Nothing here is shared with the employer.</p>
    </div>
  );
}
