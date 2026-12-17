"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripeClient } from "@/lib/stripe";

function withParam(path: string, key: string, value: string) {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${key}=${value}`;
}

// Starts (or resumes) a monthly Stripe Checkout session for a seeker
// subscribing to a plan, then redirects them to Stripe's hosted page.
// The actual plan switch happens in the webhook once they pay - never
// here, since the browser redirect to Stripe can be interrupted or
// abandoned at any point. `returnTo` lets a caller other than /pricing
// (e.g. the onboarding wizard) land back on its own page afterward.
export async function startPlanCheckout(planId: string, returnTo = "/pricing") {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  const userId = userData.user.id;
  const userEmail = userData.user.email;

  const admin = createAdminClient();
  const [{ data: plan }, { data: profile }] = await Promise.all([
    admin.from("plans").select("id, name, stripe_price_id").eq("id", planId).maybeSingle(),
    admin.from("profiles").select("stripe_customer_id").eq("id", userId).maybeSingle(),
  ]);
  if (!plan) throw new Error("That plan no longer exists.");
  if (!plan.stripe_price_id) {
    throw new Error(`"${plan.name}" isn't linked to a Stripe price yet - add one in Settings > Plans & prices first.`);
  }

  const stripe = getStripeClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  let customerId = profile?.stripe_customer_id ?? null;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: userEmail ?? undefined,
      metadata: { job_seeker_id: userId },
    });
    customerId = customer.id;
    await admin.from("profiles").update({ stripe_customer_id: customerId }).eq("id", userId);
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
    success_url: `${siteUrl}${withParam(returnTo, "checkout", "success")}`,
    cancel_url: `${siteUrl}${withParam(returnTo, "checkout", "cancelled")}`,
    client_reference_id: userId,
    metadata: { job_seeker_id: userId, plan_id: plan.id },
    subscription_data: { metadata: { job_seeker_id: userId, plan_id: plan.id } },
  });
  if (!session.url) throw new Error("Stripe didn't return a checkout URL.");

  redirect(session.url);
}

// Sends an already-subscribed seeker to Stripe's hosted Customer Portal,
// where they can change plan, update their card, see invoices, or cancel -
// this is the actual cancellation mechanism the pricing/terms/privacy
// pages promise ("change or cancel any time"), so it has to exist before
// those pages can honestly say it does. Requires a Customer Portal
// configuration to be turned on in the Stripe Dashboard for whichever
// mode (test/live) the account is currently using - if that's missing,
// Stripe's API call itself fails with a clear error.
export async function openBillingPortal(returnTo = "/dashboard/settings") {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  const userId = userData.user.id;

  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("stripe_customer_id").eq("id", userId).maybeSingle();
  if (!profile?.stripe_customer_id) {
    throw new Error("No billing account yet - subscribe to a paid plan first.");
  }

  const stripe = getStripeClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const session = await stripe.billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${siteUrl}${returnTo}`,
  });

  redirect(session.url);
}
