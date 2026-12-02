import { createAdminClient } from "@/lib/supabase/admin";
import DuplicateRow from "./DuplicateRow";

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

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight">Possible duplicates</h2>
      <p className="mt-1 text-sm text-foreground/60">
        Same company, similar title, scraped from two different sources. Pick which copy to
        keep.
      </p>

      {error && <p className="mt-4 text-sm text-red-600">{error.message}</p>}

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
