import type { NextConfig } from "next";

// Staging only (TTR-3733). Every preview stays out of Google: the X-Robots-Tag header here and the robots
// meta in app/layout.tsx. The real redirects come in the full build (TTR-3734) from docs/site-move/redirect-map.csv.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
