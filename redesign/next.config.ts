import type { NextConfig } from "next";

// Rory's redesign (TTR-3733), the "redesign" service of the Vercel project (/vercel.json): Direction A at /v1/,
// Direction B at /v2/, next to the live-site copy at / (the "app" service). Hidden from Google: the robots meta in
// app/layout.tsx and the X-Robots-Tag header in /vercel.json. Photos are served as they are (no image optimizer
// in a static export).
const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  trailingSlash: true,
  images: { unoptimized: true },
  // Both apps have /_next/ build files, so this one's are served from /redesign/_next/ (moved there by
  // scripts/move-assets.mjs after the build). Not in `next dev`, which serves them at /_next/.
  assetPrefix: process.env.NODE_ENV === "production" ? "/redesign" : undefined,
};

export default nextConfig;
