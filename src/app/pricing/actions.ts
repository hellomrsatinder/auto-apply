"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripeClient } from "@/lib/stripe";

// Starts (or resumes) a monthly Stripe Checkout session for a seeker
// subscribing to a plan, then redirects them to Stripe's hosted page.
// The actual plan switch happens in the webhook once they pay - never
// here, since the browser redirect to Stripe can be interrupted or
// abandoned at any point.
export async function startPlanCheckout(planId: string) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) redirect(`/login?next=/pricing`);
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
    success_url: `${siteUrl}/pricing?checkout=success`,
    cancel_url: `${siteUrl}/pricing?checkout=cancelled`,
    client_reference_id: userId,
    metadata: { job_seeker_id: userId, plan_id: plan.id },
    subscription_data: { metadata: { job_seeker_id: userId, plan_id: plan.id } },
  });
  if (!session.url) throw new Error("Stripe didn't return a checkout URL.");

  redirect(session.url);
}
