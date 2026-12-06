import { createAdminClient } from "@/lib/supabase/admin";
import DuplicateRow from "./DuplicateRow";
import ResolveAllButton from "./DuplicateControls";

export const metadata = { title: "Admin · Duplicates" };

interface Candidate {
  job_a_id: string;
  job_a_title: string;
  job_b_id: string;
  job_b_title: string;
  company_name: string;
  score: number;
}

export default async function DuplicatesPage() {
  const supabase = createAdminClient();
  const { data: candidates, error } = await supabase.rpc("find_duplicate_candidates");

  const candidateCount = (candidates as Candidate[] | null)?.length ?? 0;

  return (
    <div>
      <p className="text-sm text-foreground/50">Overview / Duplicates</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Possible duplicates</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Same company, similar title, scraped from two different sources. Pick which copy to
        keep, or resolve them all at once.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-block rounded-xl bg-accent p-4 text-white shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{candidateCount}</p>
          <p className="text-sm text-white/80">Duplicate candidates found</p>
        </div>
        <ResolveAllButton count={candidateCount} />
      </div>

      {error && <p className="mt-4 text-sm text-danger-foreground">{error.message}</p>}

      <div className="mt-4 space-y-3">
        {(candidates as Candidate[] | null)?.length === 0 && (
          <p className="text-sm text-foreground/60">No duplicate candidates right now.</p>
        )}
        {(candidates as Candidate[] | null)?.map((c) => (
          <DuplicateRow
            key={`${c.job_a_id}-${c.job_b_id}`}
            jobAId={c.job_a_id}
            jobATitle={c.job_a_title}
            jobBId={c.job_b_id}
            jobBTitle={c.job_b_title}
            companyName={c.company_name}
            score={c.score}
          />
        ))}
      </div>
    </div>
  );
}
