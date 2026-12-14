"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function toggleLearningStep(pathKey: string, stepKey: string, done: boolean) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/learn");

  if (done) {
    const { error } = await supabase
      .from("learning_progress")
      .insert({ job_seeker_id: data.user.id, path_key: pathKey, step_key: stepKey });
    if (error && error.code !== "23505") throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from("learning_progress")
      .delete()
      .eq("job_seeker_id", data.user.id)
      .eq("path_key", pathKey)
      .eq("step_key", stepKey);
    if (error) throw new Error(error.message);
  }
  revalidatePath("/dashboard/learn");
}
