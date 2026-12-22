import type { NextConfig } from "next";

/*
 * Static export for SiteGround (Apache) hosting: `npm run build` writes plain
 * HTML/CSS/JS to `out/`, which goes into public_html.
 *
 * What a static host has no Node server for lives elsewhere:
 * - redirects, security headers (CSP) and caching: public/.htaccess
 * - forms (newsletter, review feedback, comments): public/api/form.php
 * - images: WebP copies made before the build by scripts/optimize-images.mjs,
 *   picked by lib/image-loader.ts
 * - CMS updates: rebuild and upload (.github/workflows/deploy-siteground.yml),
 *   started by a push, a Sanity webhook or the "Run workflow" button
 */
/*
 * Vercel (TTR-3984): the same site, built as a normal Next.js app so TTR OS draft previews work there (a signed
 * /api/preview link turns on draft mode and the pages read Sanity drafts). The SiteGround build is unchanged: still
 * a static export. Files only the Vercel build needs end in .vercel.ts(x) and are left out of the static export;
 * files only the static export needs end in .static.ts(x) and are left out on Vercel.
 */
const onVercel = !!process.env.VERCEL;
const only = onVercel ? "vercel" : "static";

const nextConfig: NextConfig = {
  ...(onVercel ? {} : { output: "export" as const }),
  pageExtensions: [`${only}.tsx`, `${only}.ts`, "tsx", "ts"],
  // /about/ -> about/index.html, which Apache serves as is (the WordPress URLs end in a slash too).
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // Keep in sync with WIDTHS in scripts/optimize-images.mjs.
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [96, 256, 384],
    qualities: [75],
  },
};

export default nextConfig;
