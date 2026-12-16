"use client";

import { useRef, useState, useTransition } from "react";
import { createPlan, deletePlan, updatePlan } from "./plansActions";

export type PlanRow = {
  id: string;
  name: string;
  priceCents: number;
  billingCycle: string;
  autoApplyLimit: number;
  emailApplyLimit: number;
  requiresOwnAiKey: boolean;
  tagline: string | null;
  featurePoints: string[];
  stripePriceId: string | null;
};

function formatPrice(cents: number, cycle: string) {
  if (cents === 0) return "Free";
  return `$${(cents / 100).toFixed(2)} / ${cycle === "yearly" ? "yr" : "mo"}`;
}

export default function PlansPanel({ plans }: { plans: PlanRow[] }) {
  const [pending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function handleCreate(formData: FormData) {
    startTransition(async () => {
      await createPlan(formData);
      formRef.current?.reset();
    });
  }

  function handleUpdate(id: string, formData: FormData) {
    startTransition(async () => {
      await updatePlan(id, formData);
      setEditingId(null);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold tracking-tight">Plans &amp; prices</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Job seeker plans. &quot;Requires own AI key&quot; means seekers on that plan must add their own
          Anthropic/OpenAI key in Settings — CV tailoring and Interview Coach won&apos;t use the shared admin pool
          for them. The tagline and feature points are shown on the public /pricing page. A monthly plan with a
          Stripe price ID gets a real &quot;Subscribe&quot; button there; without one it&apos;s display-only. Assign a
          seeker to a plan from the Users page once they&apos;ve subscribed.
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-black/[0.06]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-xs tracking-wide text-foreground/40 uppercase">
              <th className="px-3 py-2 font-medium">Name</th>
              <th className="px-3 py-2 font-medium">Price</th>
              <th className="px-3 py-2 font-medium">Auto-apply</th>
              <th className="px-3 py-2 font-medium">Email-apply</th>
              <th className="px-3 py-2 font-medium">Own AI key?</th>
              <th className="px-3 py-2 font-medium">Stripe</th>
              <th className="px-3 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((p) =>
              editingId === p.id ? (
                <tr key={p.id} className="border-b border-black/[0.04] bg-surface last:border-b-0">
                  <td colSpan={7} className="px-3 py-3">
                    <form action={(fd) => handleUpdate(p.id, fd)} className="space-y-3">
                      <PlanFields plan={p} />
                      <div className="flex gap-1.5">
                        <button
                          type="submit"
                          disabled={pending}
                          className="rounded-md bg-accent px-3 py-2 text-xs font-medium text-accent-foreground shadow-sm hover:bg-accent-hover disabled:opacity-50"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-md border border-black/10 px-3 py-2 text-xs hover:bg-black/[0.03]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </td>
                </tr>
              ) : (
                <tr key={p.id} className="border-b border-black/[0.04] last:border-b-0">
                  <td className="px-3 py-2 font-medium text-foreground">
                    {p.name}
                    {p.tagline && <div className="text-xs font-normal text-foreground/50">{p.tagline}</div>}
                  </td>
                  <td className="px-3 py-2 text-foreground/70">{formatPrice(p.priceCents, p.billingCycle)}</td>
                  <td className="px-3 py-2 text-foreground/70">{p.autoApplyLimit}/mo</td>
                  <td className="px-3 py-2 text-foreground/70">{p.emailApplyLimit}/mo</td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.requiresOwnAiKey ? "bg-warning-bg text-warning-foreground" : "bg-success-bg text-success-foreground"
                      }`}
                    >
                      {p.requiresOwnAiKey ? "Required" : "Not required"}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.stripePriceId ? "bg-success-bg text-success-foreground" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.stripePriceId ? "Linked" : "Not linked"}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setEditingId(p.id)}
                        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
                      >
                        Edit
                      </button>
                      <button
                        disabled={pending}
                        onClick={() => {
                          if (confirm(`Delete the "${p.name}" plan? This does not remove existing subscriptions.`)) {
                            startTransition(() => deletePlan(p.id));
                          }
                        }}
                        className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ),
            )}
            {plans.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-5 text-center text-sm text-foreground/60">
                  No plans configured yet — create one below.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-black/[0.06] bg-surface p-4">
        <h3 className="text-sm font-semibold tracking-tight">New plan</h3>
        <form ref={formRef} action={handleCreate} className="mt-3 space-y-3">
          <PlanFields />
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
          >
            Create plan
          </button>
        </form>
      </div>
    </div>
  );
}

function PlanFields({ plan }: { plan?: PlanRow }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Name</label>
          <input
            type="text"
            name="name"
            required
            defaultValue={plan?.name}
            placeholder="e.g. Free, Basic, Pro"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Price ($)</label>
          <input
            type="number"
            name="priceDollars"
            min={0}
            step="0.01"
            defaultValue={plan ? plan.priceCents / 100 : 0}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Billing</label>
          <select
            name="billingCycle"
            defaultValue={plan?.billingCycle ?? "monthly"}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm"
          >
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-xs text-foreground/70">
          <input
            type="checkbox"
            name="requiresOwnAiKey"
            defaultChecked={plan?.requiresOwnAiKey ?? true}
            className="h-4 w-4 rounded border-black/20 accent-accent"
          />
          Requires own AI key
        </label>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Auto-apply limit/mo</label>
          <input
            type="number"
            name="autoApplyLimit"
            min={0}
            defaultValue={plan?.autoApplyLimit ?? 0}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Email-apply limit/mo</label>
          <input
            type="number"
            name="emailApplyLimit"
            min={0}
            defaultValue={plan?.emailApplyLimit ?? 0}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-foreground/50">Stripe price ID</label>
          <input
            type="text"
            name="stripePriceId"
            placeholder="price_..."
            defaultValue={plan?.stripePriceId ?? ""}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 font-mono text-sm focus:border-accent focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Tagline (shown on /pricing)</label>
        <input
          type="text"
          name="tagline"
          placeholder="e.g. For a focused, faster job search"
          defaultValue={plan?.tagline ?? ""}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Feature points (one per line, shown on /pricing)</label>
        <textarea
          name="featurePoints"
          rows={4}
          placeholder={"Unlimited job search\n10 auto-applies per month\nPriority support"}
          defaultValue={plan?.featurePoints?.join("\n") ?? ""}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
      </div>
    </>
  );
}
