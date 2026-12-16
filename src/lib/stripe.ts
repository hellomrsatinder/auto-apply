import Stripe from "stripe";

let client: Stripe | null = null;

// Lazily constructed so a deploy with no Stripe keys configured yet doesn't
// crash at import time - only code paths that actually need Stripe (the
// checkout action, the webhook route) ever call this.
export function getStripeClient(): Stripe {
  if (!client) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) throw new Error("STRIPE_SECRET_KEY is not configured.");
    client = new Stripe(secretKey);
  }
  return client;
}
