import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import ReplyBox from "./ReplyBox";

export const metadata = { title: "Conversation" };

function one<T>(v: T | T[] | null | undefined): T | null {
  return Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
}

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/messages");
  if (role !== "job_seeker" && role !== "hiring_person") redirect("/dashboard");

  const { id } = await params;
  const supabase = await createClient();

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, job_seeker_id, companies(name), jobs(id, title), job_seeker:profiles!job_seeker_id(full_name)")
    .eq("id", id)
    .maybeSingle();
  // RLS already scopes this to participants only - a null result here means
  // either the conversation doesn't exist or this user isn't in it, and
  // there's no safe way to tell those apart, so both 404.
  if (!conversation) notFound();

  const { data: messages } = await supabase
    .from("messages")
    .select("id, sender_profile_id, body, created_at")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("profile_id", user.id)
    .eq("type", "message")
    .eq("link", `/dashboard/messages/${id}`)
    .is("read_at", null);

  const company = one(conversation.companies);
  const job = one(conversation.jobs);
  const seeker = one(conversation.job_seeker);
  const headerTitle = role === "job_seeker" ? company?.name ?? "Unknown company" : seeker?.full_name ?? "A candidate";

  return (
    <div className="flex h-[75vh] flex-col rounded-xl border border-black/[0.06] bg-white shadow-sm">
      <div className="border-b border-black/[0.06] p-4">
        <p className="font-semibold">{headerTitle}</p>
        {job && <p className="text-sm text-foreground/60">Re: {job.title}</p>}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {(messages ?? []).length === 0 && <p className="text-sm text-foreground/60">No messages yet - say hello.</p>}
        {(messages ?? []).map((m) => {
          const mine = m.sender_profile_id === user.id;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                  mine ? "bg-accent text-accent-foreground" : "bg-background text-foreground/80"
                }`}
              >
                <p className="whitespace-pre-line">{m.body}</p>
                <p className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-foreground/40"}`}>
                  {new Date(m.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <ReplyBox conversationId={id} />
    </div>
  );
}
