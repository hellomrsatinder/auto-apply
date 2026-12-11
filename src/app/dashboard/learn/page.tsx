import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import { flattenJobSkills, type JobSkillsJoin } from "@/lib/matching";
import { LEARNING_PATHS } from "./paths";
import StepCheckbox from "./StepCheckbox";

export const metadata = { title: "Learn" };

export default async function LearnPage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/learn");
  if (role !== "job_seeker") redirect("/dashboard");

  const supabase = await createClient();
  const [{ data: jobs }, { data: mySkillRows }, { data: progressRows }, { data: posts }] = await Promise.all([
    supabase.from("jobs").select("job_skills(skill_id, skills(name))").eq("status", "active").limit(300),
    supabase.from("profile_skills").select("skill_id").eq("profile_id", user.id),
    supabase.from("learning_progress").select("path_key, step_key").eq("job_seeker_id", user.id),
    supabase.from("blog_posts").select("id, title, slug, published_at").eq("status", "published").order("published_at", { ascending: false }).limit(5),
  ]);

  const mySkillIds = new Set((mySkillRows ?? []).map((r) => r.skill_id));
  const demand = new Map<string, number>();
  for (const j of (jobs ?? []) as { job_skills: JobSkillsJoin }[]) {
    for (const s of flattenJobSkills(j.job_skills)) {
      if (mySkillIds.has(s.skillId)) continue;
      demand.set(s.name, (demand.get(s.name) ?? 0) + 1);
    }
  }
  const gaps = [...demand.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  const done = new Set((progressRows ?? []).map((r) => `${r.path_key}:${r.step_key}`));

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Learn</h1>
      <p className="mt-1 text-sm text-foreground/60">Skills worth adding, learning paths to work through, and news from the blog.</p>

      {gaps.length > 0 && (
        <div className="mt-5 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">Skills to add</h2>
          <p className="mt-1 text-xs text-foreground/50">Most in-demand skills across active postings that aren&apos;t on your profile yet.</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {gaps.map(([name, count]) => (
              <span key={name} className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-medium text-warning-foreground">
                {name} · {count}
              </span>
            ))}
          </div>
          <Link href="/dashboard/cv" className="mt-2 inline-block text-xs font-medium text-accent hover:underline">
            Add skills on your CV page →
          </Link>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {LEARNING_PATHS.map((path) => {
          const doneCount = path.steps.filter((s) => done.has(`${path.key}:${s.key}`)).length;
          return (
            <div key={path.key} className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <p className="font-medium">{path.title}</p>
              <p className="mt-1 text-xs text-foreground/50">{path.description}</p>
              <div className="mt-2 h-1.5 rounded-full bg-background">
                <div className="h-1.5 rounded-full bg-accent" style={{ width: `${(doneCount / path.steps.length) * 100}%` }} />
              </div>
              <div className="mt-3 space-y-1.5">
                {path.steps.map((step) => (
                  <StepCheckbox key={step.key} pathKey={path.key} stepKey={step.key} done={done.has(`${path.key}:${step.key}`)} label={step.label} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5">
        <h2 className="text-base font-semibold tracking-tight">This week in remote work</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(posts ?? []).length === 0 && <p className="text-sm text-foreground/60">No posts published yet.</p>}
          {posts?.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
              <p className="font-medium">{post.title}</p>
              {post.published_at && <p className="mt-1 text-xs text-foreground/40">{new Date(post.published_at).toLocaleDateString()}</p>}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
