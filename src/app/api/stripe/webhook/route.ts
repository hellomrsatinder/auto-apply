import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripeClient } from "@/lib/stripe";

// Needs the raw, unparsed body to verify Stripe's signature.
export const runtime = "nodejs";

function subscriptionStatusFromStripe(status: Stripe.Subscription.Status): "active" | "past_due" | "canceled" {
  if (status === "active" || status === "trialing") return "active";
  if (status === "past_due" || status === "unpaid") return "past_due";
  return "canceled";
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret) {
    return new Response("Stripe webhook isn't configured.", { status: 400 });
  }

  const rawBody = await request.text();
  const stripe = getStripeClient();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return new Response("Invalid signature.", { status: 400 });
  }

  const admin = createAdminClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const jobSeekerId = session.metadata?.job_seeker_id;
      const planId = session.metadata?.plan_id;
      const stripeSubscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      if (jobSeekerId && planId && stripeSubscriptionId) {
        // A seeker switching plans should only ever have one active row -
        // retire anything else active before recording the new one.
        await admin
          .from("subscriptions")
          .update({ status: "canceled", end_date: new Date().toISOString() })
          .eq("job_seeker_id", jobSeekerId)
          .eq("status", "active");
        await admin.from("subscriptions").upsert(
          {
            job_seeker_id: jobSeekerId,
            plan_id: planId,
            status: "active",
            start_date: new Date().toISOString(),
            end_date: null,
            stripe_subscription_id: stripeSubscriptionId,
          },
          { onConflict: "stripe_subscription_id" },
        );
      }
      break;
    }
    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      await admin
        .from("subscriptions")
        .update({ status: subscriptionStatusFromStripe(subscription.status) })
        .eq("stripe_subscription_id", subscription.id);
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      await admin
        .from("subscriptions")
        .update({ status: "canceled", end_date: new Date().toISOString() })
        .eq("stripe_subscription_id", subscription.id);
      break;
    }
    default:
      break;
  }

  return new Response("ok", { status: 200 });
}
