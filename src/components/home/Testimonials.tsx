import { avatarColor, initials } from "@/lib/avatar";

const SAMPLE_REVIEWS = [
  {
    quote:
      "The country filter alone saved me hours. I stopped applying to \"remote\" jobs that turned out to be region-limited.",
    name: "Ana R.",
    role: "Product designer · Lisbon",
  },
  {
    quote: "I found a role I actually qualified for within a week of filtering by skill.",
    name: "Kwame A.",
    role: "Frontend developer · Accra",
  },
  {
    quote: "Having salary ranges on every listing up front saved me from wasting time on lowball roles.",
    name: "Lena F.",
    role: "Data analyst · Berlin",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">What members say</h2>
        <p className="mt-2 text-sm font-medium text-warning-foreground">
          Sample quotes for the design. Replace with real, verified member reviews before launch.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SAMPLE_REVIEWS.map((r) => (
            <div
              key={r.name}
              className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 text-left shadow-sm"
            >
              <p className="text-warning-foreground">★★★★★</p>
              <p className="mt-2.5 text-sm text-foreground/70">{r.quote}</p>
              <div className="mt-4 flex items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColor(r.name)}`}
                >
                  {initials(r.name)}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{r.name}</p>
                  <p className="text-xs text-foreground/40">{r.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
