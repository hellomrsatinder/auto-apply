import { getAdsReadiness } from "@/lib/admin/adsReadiness";

export const metadata = { title: "Admin · Ads & consent" };

const SLOTS = [
  { id: "home-top", label: "Home · below hero", page: "/" },
  { id: "jobs-listing-top", label: "Job list · above results", page: "/jobs" },
  { id: "job-detail-top", label: "Job detail · above description", page: "/jobs/[id]" },
];

export default async function AdsConsentPage() {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const { checklist, doneCount } = await getAdsReadiness();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-foreground/50">Overview / Ads &amp; consent</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Ads &amp; consent</h1>
      </div>

      <div className={`rounded-xl p-5 shadow-sm ${doneCount === checklist.length ? "bg-success-bg" : "bg-warning-bg"}`}>
        <p className={`font-medium ${doneCount === checklist.length ? "text-success-foreground" : "text-warning-foreground"}`}>
          {doneCount === checklist.length ? "Ready to apply for AdSense" : "Almost ready to apply for AdSense"}
        </p>
        <p className={`mt-0.5 text-sm ${doneCount === checklist.length ? "text-success-foreground" : "text-warning-foreground"}`}>
          {doneCount} of {checklist.length} checks pass.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground/80">Readiness checklist</h2>
          <ul className="mt-4 space-y-4">
            {checklist.map((c) => (
              <li key={c.label} className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${
                    c.done ? "bg-success-bg text-success-foreground" : "bg-warning-bg text-warning-foreground"
                  }`}
                >
                  {c.done ? "✓" : "!"}
                </span>
                <div>
                  <p className="text-sm font-medium">{c.label}</p>
                  <p className="text-xs text-foreground/50">{c.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground/80">Ad placements</h2>
          <table className="mt-4 w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-foreground/40">
                <th className="pb-2 pr-4 font-medium">Placement</th>
                <th className="pb-2 pr-4 font-medium">Page</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {SLOTS.map((s) => (
                <tr key={s.id} className="border-t border-black/[0.04]">
                  <td className="py-2.5 pr-4 font-medium">{s.label}</td>
                  <td className="py-2.5 pr-4 text-foreground/60">{s.page}</td>
                  <td className="py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${adsenseClient ? "bg-success-bg text-success-foreground" : "bg-slate-100 text-slate-600"}`}>
                      {adsenseClient ? "Active" : "Placeholder"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-xs text-foreground/50">
            Ads never appear on dashboards, apply forms, or sign-in pages, and Pro members see
            none. Each slot is clear of Apply and Save buttons.
          </p>
        </div>
      </div>
    </div>
  );
}
