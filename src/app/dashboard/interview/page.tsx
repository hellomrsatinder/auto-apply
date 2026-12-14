import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import InterviewSession from "./InterviewSession";

export const metadata = { title: "Interview Coach" };

export default async function InterviewPage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/interview");
  if (role !== "job_seeker") redirect("/dashboard");

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Interview Coach</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Answer out loud - your browser transcribes it live, then you can get AI feedback on the transcript.
      </p>
      <div className="mt-5">
        <InterviewSession />
      </div>
    </div>
  );
}
