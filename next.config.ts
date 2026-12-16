import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents/partialPrefetching (Next 16's new caching model) are left
  // off for now - most pages here read per-request Supabase/auth state, and
  // that experimental model needs every dynamic read explicitly annotated.
  // Not worth the risk for a first pass; revisit once the app is stable.
  //
  // pdfjs-dist (via pdf-parse, used for CV text extraction) needs its
  // optional @napi-rs/canvas native binary to polyfill DOMMatrix/Path2D/
  // ImageData under Node. Bundling it through webpack/turbopack loses that
  // native binary on Vercel's build (it works locally only because the
  // darwin binary happens to be resolvable there) - keeping it external
  // leaves it as a plain require() so Vercel's file tracing packages the
  // right platform binary with the function.
  serverExternalPackages: ["pdfjs-dist", "@napi-rs/canvas"],
  // pdfjs-dist's Node path dynamically imports "./pdf.worker.mjs" next to
  // pdf.mjs at runtime (a "fake worker" fallback, since there's no real
  // Worker in Node) - a dynamic import with a runtime-computed path isn't
  // statically traceable, so Vercel's file tracing drops it from the
  // deployed function unless explicitly included here.
  outputFileTracingIncludes: {
    "/**": ["./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs"],
  },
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
