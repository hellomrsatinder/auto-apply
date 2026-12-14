import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import NotificationRow, { type NotificationItem } from "./NotificationRow";
import PreferenceToggle from "./PreferenceToggle";
import { markAllNotificationsRead } from "./actions";

export const metadata = { title: "Notifications" };

const EVENT_TYPES: { key: string; label: string }[] = [
  { key: "message", label: "New messages" },
  { key: "job_alert", label: "Job alert matches" },
];

function groupLabel(date: Date): string {
  const now = new Date();
  const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, now)) return "Today";
  if (isSameDay(date, yesterday)) return "Yesterday";
  return "Earlier";
}

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/notifications");

  const { filter } = await searchParams;
  const supabase = await createClient();

  let query = supabase.from("notifications").select("*").eq("profile_id", user.id).order("created_at", { ascending: false }).limit(100);
  if (filter === "unread") query = query.is("read_at", null);
  else if (filter && filter !== "all") query = query.eq("type", filter);

  const [{ data: notifications }, { data: prefRows }] = await Promise.all([
    query,
    supabase.from("notification_preferences").select("event_type, in_app, email").eq("profile_id", user.id),
  ]);

  const prefs = new Map((prefRows ?? []).map((p) => [p.event_type, p]));
  const unreadTotal = (notifications ?? []).filter((n) => !n.read_at).length;

  const groups = new Map<string, NotificationItem[]>();
  for (const n of (notifications ?? []) as NotificationItem[]) {
    const label = groupLabel(new Date(n.created_at));
    groups.set(label, [...(groups.get(label) ?? []), n]);
  }

  const tabs = [
    { key: "all", label: "All" },
    { key: "unread", label: "Unread" },
    { key: "message", label: "Messages" },
  ];
  const active = filter ?? "all";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
          <p className="mt-1 text-sm text-foreground/60">{unreadTotal} unread</p>
        </div>
        <form action={markAllNotificationsRead}>
          <button type="submit" className="text-sm font-medium text-accent hover:underline">
            Mark all as read
          </button>
        </form>
      </div>

      <div className="mt-4 flex gap-2">
        {tabs.map((t) => (
          <a
            key={t.key}
            href={`/dashboard/notifications${t.key === "all" ? "" : `?filter=${t.key}`}`}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              active === t.key ? "bg-accent text-accent-foreground" : "bg-background text-foreground/70 hover:bg-black/[0.05]"
            }`}
          >
            {t.label}
          </a>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          {(notifications ?? []).length === 0 ? (
            <p className="p-4 text-sm text-foreground/60">Nothing here yet.</p>
          ) : (
            [...groups.entries()].map(([label, items]) => (
              <div key={label} className="mb-4 last:mb-0">
                <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-foreground/40">{label}</p>
                <div className="space-y-1">
                  {items.map((n) => (
                    <NotificationRow key={n.id} n={n} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">What we notify you about</h2>
          <table className="mt-3 w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-foreground/40">
                <th className="pb-2 font-medium">Event</th>
                <th className="pb-2 font-medium">In-app</th>
                <th className="pb-2 font-medium">Email</th>
                <th className="pb-2 font-medium">Push</th>
              </tr>
            </thead>
            <tbody>
              {EVENT_TYPES.map((e) => {
                const pref = prefs.get(e.key);
                return (
                  <tr key={e.key} className="border-t border-black/[0.04]">
                    <td className="py-2 pr-2">{e.label}</td>
                    <td className="py-2">
                      <PreferenceToggle eventType={e.key} channel="in_app" checked={pref?.in_app ?? true} />
                    </td>
                    <td className="py-2">
                      <PreferenceToggle eventType={e.key} channel="email" checked={pref?.email ?? false} />
                    </td>
                    <td className="py-2">
                      <input type="checkbox" disabled title="Push isn't available yet" className="h-4 w-4 opacity-40" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
