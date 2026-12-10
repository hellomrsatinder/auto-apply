import Link from "next/link";

export type LearnPost = {
  slug: string;
  title: string;
  category: string | null;
  readMinutes: number;
};

const SAMPLE_LEARNING_PATH = [
  { skill: "Design systems basics", progress: 100 },
  { skill: "Figma variables", progress: 60 },
  { skill: "Accessibility for designers", progress: 15 },
];

export default function LearnAndGrow({ posts }: { posts: LearnPost[] }) {
  return (
    <section className="bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-5xl items-start gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold tracking-wide text-accent uppercase">
            Learn &amp; grow
          </span>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Close the skill gap the job asks for
          </h2>
          <p className="mt-3 max-w-md text-sm text-foreground/60">
            When a job you want lists a skill you&apos;re missing, we suggest a short learning
            path. Plus weekly remote-work news, salary trends and guides written by our team.
          </p>
          <Link href="/blog" className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">
            Browse career guides →
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Your learning path</h3>
              <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-semibold text-foreground/40 uppercase">
                Preview
              </span>
            </div>
            <div className="mt-3 flex flex-col gap-2.5">
              {SAMPLE_LEARNING_PATH.map((item) => (
                <div key={item.skill}>
                  <div className="flex items-center justify-between text-xs text-foreground/60">
                    <span>{item.skill}</span>
                    <span>{item.progress}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-foreground/40">
              Suggested for: Product Designer at Fernway (sample)
            </p>
          </div>

          {posts.length > 0 && (
            <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-foreground">This week in remote work</h3>
              <div className="mt-3 flex flex-col gap-3">
                {posts.map((p) => (
                  <Link key={p.slug} href={`/blog/${p.slug}`} className="block group">
                    <p className="text-sm font-medium text-foreground group-hover:text-accent">
                      {p.title}
                    </p>
                    <p className="mt-0.5 text-xs text-foreground/40">
                      {p.category ?? "Guide"} · {p.readMinutes} min read
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
