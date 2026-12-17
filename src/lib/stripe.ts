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

// Stripe secret keys are prefixed sk_live_/rk_live_ in live mode and
// sk_test_/rk_test_ in test mode - this is the only reliable way to tell
// which mode a deploy is running in short of calling the API. Pricing,
// legal and account copy all read this instead of assuming "configured"
// means "charges real money", since a test-mode key runs real Checkout
// sessions end-to-end but never moves real funds.
export function getStripeMode(): "live" | "test" | "unconfigured" {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return "unconfigured";
  return secretKey.startsWith("sk_live_") || secretKey.startsWith("rk_live_") ? "live" : "test";
}
