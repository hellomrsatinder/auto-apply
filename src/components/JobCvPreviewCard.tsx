import Link from "next/link";

export default function JobCvPreviewCard({ jobId, skills }: { jobId: string; skills: string[] }) {
  return (
    <div className="animate-fade-in-up rounded-2xl bg-accent p-5 text-white shadow-sm">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase">Preview</span>
      </div>
      <h2 className="mt-3 font-semibold">Generate a CV made for this job</h2>
      <p className="mt-1 text-xs text-white/70">
        Not live yet. The idea: rewrite your CV around this job&apos;s keywords, and show how well it
        matches before you apply.
      </p>
      {skills.length > 0 && (
        <>
          <p className="mt-4 text-xs font-medium text-white/70">Keywords this job looks for</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skills.slice(0, 6).map((s) => (
              <span key={s} className="rounded-full bg-white/15 px-2.5 py-1 text-xs">
                {s}
              </span>
            ))}
          </div>
        </>
      )}
      <Link
        href={`/jobs/${jobId}/cv-preview`}
        className="mt-4 block w-full rounded-full bg-white px-3.5 py-2 text-center text-sm font-semibold text-accent"
      >
        Generate my CV for this job
      </Link>
    </div>
  );
}
