import type { NextConfig } from "next";

// The "forms" service of the Vercel project (/vercel.json): one address, /api/form.php, which answers the site's
// forms on Vercel the way public/api/form.php answers them on SiteGround. The site itself (the "app" service)
// stays a static export on both hosts.
const nextConfig: NextConfig = { poweredByHeader: false };

export default nextConfig;
