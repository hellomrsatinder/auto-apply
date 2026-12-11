import { COUNTRIES } from "@/lib/eligibility";

export default function JobAlertsBanner() {
  return (
    <div>
      <div className="animate-fade-in-up flex flex-col gap-4 rounded-2xl bg-accent p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">Remote jobs you can take, in your inbox</h2>
          <p className="mt-1 text-sm text-white/70">
            Only jobs open to people in your country. One email a day at most.
          </p>
        </div>
        <form className="flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            placeholder="you@email.com"
            className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white outline-none placeholder:text-white/50"
          />
          <select className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white outline-none">
            <option className="text-foreground">Country you live in</option>
            {COUNTRIES.map((c) => (
              <option key={c} className="text-foreground">
                {c}
              </option>
            ))}
          </select>
          <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-accent">
            Get job alerts
          </button>
        </form>
      </div>
      <p className="mt-3 text-center text-[11px] text-foreground/30">
        Get job alerts isn&apos;t wired up yet — coming soon.
      </p>
    </div>
  );
}
