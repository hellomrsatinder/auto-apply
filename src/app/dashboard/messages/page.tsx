import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";

export const metadata = { title: "Messages" };

type SeekerConvo = {
  id: string;
  last_message_at: string;
  companies: { name: string } | { name: string }[] | null;
  jobs: { title: string } | { title: string }[] | null;
};

type HiringConvo = {
  id: string;
  last_message_at: string;
  job_seeker: { full_name: string | null } | { full_name: string | null }[] | null;
  jobs: { title: string } | { title: string }[] | null;
};

function one<T>(v: T | T[] | null): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

export default async function MessagesPage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/messages");
  if (role !== "job_seeker" && role !== "hiring_person") redirect("/dashboard");

  const supabase = await createClient();

  const { data: unreadNotifs } = await supabase
    .from("notifications")
    .select("link")
    .eq("profile_id", user.id)
    .eq("type", "message")
    .is("read_at", null);
  const unreadConvoIds = new Set((unreadNotifs ?? []).map((n) => n.link?.split("/").pop()).filter(Boolean));

  let rows: { id: string; lastAt: string; title: string; subtitle: string }[] = [];

  if (role === "job_seeker") {
    const { data } = await supabase
      .from("conversations")
      .select("id, last_message_at, companies(name), jobs(title)")
      .eq("job_seeker_id", user.id)
      .order("last_message_at", { ascending: false });
    rows = ((data ?? []) as unknown as SeekerConvo[]).map((c) => ({
      id: c.id,
      lastAt: c.last_message_at,
      title: one(c.companies)?.name ?? "Unknown company",
      subtitle: one(c.jobs)?.title ?? "",
    }));
  } else {
    const { data: profile } = await supabase.from("profiles").select("company_id").eq("id", user.id).maybeSingle();
    if (profile?.company_id) {
      const { data } = await supabase
        .from("conversations")
        .select("id, last_message_at, job_seeker:profiles!job_seeker_id(full_name), jobs(title)")
        .eq("company_id", profile.company_id)
        .order("last_message_at", { ascending: false });
      rows = ((data ?? []) as unknown as HiringConvo[]).map((c) => ({
        id: c.id,
        lastAt: c.last_message_at,
        title: one(c.job_seeker)?.full_name ?? "A candidate",
        subtitle: one(c.jobs)?.title ?? "",
      }));
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Be careful sharing personal details - never send payment, banking, or ID info over messages.
      </p>

      <div className="mt-5 divide-y divide-black/[0.04] rounded-xl border border-black/[0.06] bg-white shadow-sm">
        {rows.length === 0 && <p className="p-5 text-sm text-foreground/60">No conversations yet.</p>}
        {rows.map((r) => (
          <Link
            key={r.id}
            href={`/dashboard/messages/${r.id}`}
            className={`flex items-center justify-between gap-3 p-4 transition-colors hover:bg-surface ${
              unreadConvoIds.has(r.id) ? "bg-accent-soft" : ""
            }`}
          >
            <div className="min-w-0">
              <p className="font-medium">{r.title}</p>
              {r.subtitle && <p className="text-sm text-foreground/60">{r.subtitle}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {unreadConvoIds.has(r.id) && <span className="h-2 w-2 rounded-full bg-accent" />}
              <span className="text-xs text-foreground/40">{new Date(r.lastAt).toLocaleDateString()}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
