import Link from "next/link";
import { COUNTRIES } from "@/lib/eligibility";

export default function NewsletterCta() {
  return (
    <section className="px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl rounded-3xl bg-accent p-8 text-white sm:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-sm">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Remote jobs you can take, in your inbox
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Only jobs open to people in your country. One email a day at most.
            </p>
          </div>

          <div>
            <form action="/signup" method="GET" className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="flex flex-col gap-1.5 text-sm">
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="you@email.com"
                  className="w-full rounded-xl border-none bg-white px-3.5 py-2.5 text-sm text-foreground outline-none placeholder:text-foreground/40 sm:w-56"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                <span>Country you live in</span>
                <select
                  name="location"
                  defaultValue=""
                  className="w-full rounded-xl border-none bg-white px-3.5 py-2.5 text-sm text-foreground outline-none sm:w-40"
                >
                  <option value="">Choose</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-white/90"
              >
                Get job alerts
              </button>
            </form>

            <p className="mt-3 text-xs text-white/75">
              Unsubscribe from any email in one click.{" "}
              <Link href="/privacy" className="underline underline-offset-2 hover:text-white">
                Privacy policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
