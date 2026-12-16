import { createAdminClient } from "@/lib/supabase/admin";
import { getAppSetting } from "@/lib/appSettings";
import ApiKeysPanel, { type ProviderKeyRow } from "./ApiKeysPanel";
import AiProviderKeysPanel, { type AiProviderKeyRow } from "./AiProviderKeysPanel";
import PlansPanel, { type PlanRow } from "./PlansPanel";
import JobsRemotePolicyPanel from "./JobsRemotePolicyPanel";
import QuickApplyCvBuilderPanel from "./QuickApplyCvBuilderPanel";

const SETTINGS_SECTIONS = [
  { key: "general", label: "General" },
  { key: "jobs", label: "Jobs & remote policy" },
  { key: "quick-apply", label: "Quick apply & CV builder" },
  { key: "plans", label: "Plans & prices" },
  { key: "notifications", label: "Notifications" },
  { key: "recruiter-contacts", label: "Recruiter contact data" },
  { key: "api-keys", label: "Enrichment API keys" },
  { key: "ai-providers", label: "AI providers" },
  { key: "privacy", label: "Privacy & data requests" },
  { key: "advertising", label: "Advertising our site" },
  { key: "search", label: "Search & Google Jobs" },
  { key: "security", label: "Security" },
];

function maskKey(apiKey: string) {
  const tail = apiKey.slice(-4);
  return `••••••••${tail}`;
}

export const metadata = { title: "Admin · Settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab = "general" } = await searchParams;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  let apiKeys: ProviderKeyRow[] = [];
  if (tab === "api-keys") {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("provider_credentials")
      .select("id, provider, label, api_key, is_active, created_at")
      .order("created_at", { ascending: false });
    apiKeys = (data ?? []).map((k) => ({
      id: k.id,
      provider: k.provider,
      label: k.label,
      maskedKey: maskKey(k.api_key),
      isActive: k.is_active,
      createdAt: k.created_at,
    }));
  }

  let aiKeys: AiProviderKeyRow[] = [];
  if (tab === "ai-providers") {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("ai_provider_credentials")
      .select("id, provider, label, api_key, is_active, created_at")
      .order("created_at", { ascending: false });
    aiKeys = (data ?? []).map((k) => ({
      id: k.id,
      provider: k.provider,
      label: k.label,
      maskedKey: maskKey(k.api_key),
      isActive: k.is_active,
      createdAt: k.created_at,
    }));
  }

  let plans: PlanRow[] = [];
  if (tab === "plans") {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("plans")
      .select(
        "id, name, price_cents, billing_cycle, auto_apply_limit, email_apply_limit, requires_own_ai_key, tagline, feature_points, stripe_price_id",
      )
      .order("price_cents", { ascending: true });
    plans = (data ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      priceCents: p.price_cents,
      billingCycle: p.billing_cycle,
      autoApplyLimit: p.auto_apply_limit,
      emailApplyLimit: p.email_apply_limit,
      requiresOwnAiKey: p.requires_own_ai_key,
      tagline: p.tagline,
      featurePoints: Array.isArray(p.feature_points) ? (p.feature_points as string[]) : [],
      stripePriceId: p.stripe_price_id,
    }));
  }

  const jobsRemotePolicy =
    tab === "jobs" ? await getAppSetting(createAdminClient(), "jobs_remote_policy") : null;
  const quickApplySettings =
    tab === "quick-apply" ? await getAppSetting(createAdminClient(), "quick_apply_cv_builder") : null;

  return (
    <div>
      <p className="text-sm text-foreground/50">Overview / Settings</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Settings</h1>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
        <nav className="flex flex-col gap-1 rounded-xl border border-black/[0.06] bg-white p-2 shadow-sm">
          {SETTINGS_SECTIONS.map((s) => (
            <a
              key={s.key}
              href={`/admin/settings?tab=${s.key}`}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                tab === s.key ? "bg-accent-soft text-accent" : "text-foreground/70 hover:bg-black/[0.03]"
              }`}
            >
              {s.label}
            </a>
          ))}
        </nav>

        <div className="rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          {tab === "general" ? (
            <div className="space-y-4">
              <h2 className="text-base font-semibold tracking-tight">General</h2>
              <p className="text-sm text-foreground/60">
                Read-only for now — these come from environment configuration, not a settings table.
              </p>
              <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-foreground/50">Site URL</dt>
                  <dd className="font-medium">{siteUrl}</dd>
                </div>
                <div>
                  <dt className="text-foreground/50">AdSense</dt>
                  <dd className="font-medium">{adsenseClient ? "Connected" : "Not connected"}</dd>
                </div>
              </dl>
            </div>
          ) : tab === "api-keys" ? (
            <ApiKeysPanel keys={apiKeys} />
          ) : tab === "ai-providers" ? (
            <AiProviderKeysPanel keys={aiKeys} />
          ) : tab === "plans" ? (
            <PlansPanel plans={plans} />
          ) : tab === "jobs" && jobsRemotePolicy ? (
            <JobsRemotePolicyPanel policy={jobsRemotePolicy} />
          ) : tab === "quick-apply" && quickApplySettings ? (
            <QuickApplyCvBuilderPanel settings={quickApplySettings} />
          ) : (
            <div className="flex flex-col items-start gap-2">
              <h2 className="text-base font-semibold tracking-tight">
                {SETTINGS_SECTIONS.find((s) => s.key === tab)?.label}
              </h2>
              <p className="text-sm text-foreground/60">
                This settings area isn&apos;t built yet — it&apos;s on the roadmap for a future
                update.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
