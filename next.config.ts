import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents/partialPrefetching (Next 16's new caching model) are left
  // off for now - most pages here read per-request Supabase/auth state, and
  // that experimental model needs every dynamic read explicitly annotated.
  // Not worth the risk for a first pass; revisit once the app is stable.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
