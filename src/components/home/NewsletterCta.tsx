import Link from "next/link";
import { COUNTRIES } from "@/lib/eligibility";

export default function NewsletterCta() {
  return (
    <section className="bg-sidebar px-4 py-14 text-white sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Remote jobs you can take, in your inbox
        </h2>
        <p className="mt-2 text-sm text-sidebar-foreground">
          Only jobs open to people in your country. One email a day at most.
        </p>

        <form
          action="/signup"
          method="GET"
          className="mx-auto mt-6 flex max-w-xl flex-col gap-2 rounded-2xl bg-white/5 p-2 sm:flex-row"
        >
          <input
            type="email"
            name="email"
            required
            aria-label="Email"
            placeholder="Email"
            className="w-full flex-1 rounded-xl border-none bg-white/10 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-white/50"
          />
          <select
            name="location"
            defaultValue=""
            aria-label="Country you live in"
            className="w-full rounded-xl border-none bg-white/10 px-3.5 py-2.5 text-sm text-white outline-none sm:w-auto"
          >
            <option value="" className="text-foreground">
              Choose a country
            </option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c} className="text-foreground">
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            Get job alerts
          </button>
        </form>

        <p className="mt-3 text-xs text-sidebar-foreground">
          Unsubscribe from any email in one click.{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-white">
            Privacy policy
          </Link>
        </p>
      </div>
    </section>
  );
}
