import type { NextConfig } from "next";

// Rory's redesign (TTR-3733), built as static files for the combined Vercel deployment: the live-site copy at /,
// Direction A at /v1/, Direction B at /v2/ (scripts/build-vercel.mjs). Hidden from Google: the robots meta in
// app/layout.tsx and the X-Robots-Tag header in /vercel.json. Photos are served as they are (no image optimizer
// in a static export).
const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
