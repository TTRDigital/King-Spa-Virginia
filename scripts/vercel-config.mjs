// Writes /vercel.json: one Vercel project with three services,
//   app       this repository's site, the copy of the live site, at /
//   forms     the answer to the site's forms (forms/) at /api/form.php; PHP doesn't run on Vercel
//   redesign  Rory's redesign (redesign/): Direction A at /v1/, Direction B at /v2/, its photos at /photos/
//             and its build files at /redesign/. On previews only: on virginia.kingspa.com these addresses go
//             to the app, which has no such pages (404).
// Every address except virginia.kingspa.com is kept out of search engines.
// The app's redirects, rewrites and headers are read from public/.htaccess, so old WordPress addresses behave
// on Vercel as they do on SiteGround. Run it after changing public/.htaccess:  node scripts/vercel-config.mjs
// `node scripts/vercel-config.mjs --check` (in the deploy workflow) fails when vercel.json is out of date.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const htaccess = readFileSync(`${root}public/.htaccess`, "utf8");

// The one public address: "missing" means that a rule applies on every other host.
const notLive = [{ type: "host", value: "virginia.kingspa.com" }];

/** Photos in public/images/wp/ named like a resized copy (photo-300x200.jpg) whose original isn't there. */
function sizedPhotos() {
  const dir = `${root}public/images/wp/`;
  return readdirSync(dir, { recursive: true })
    .map((f) => f.replaceAll("\\", "/"))
    .filter((f) => /-\d+x\d+\.\w+$/.test(f) && !existsSync(dir + f.replace(/-\d+x\d+(\.\w+)$/, "$1")))
    .sort();
}

export function buildConfig() {
  const lines = htaccess.split("\n").map((l) => l.trim());
  const redirects = [];
  const rewrites = [];

  // Old WordPress addresses (the "end of old URLs" block): RewriteRule ^old/?$ https://%{HTTP_HOST}/new/ [R=301,...]
  for (const l of lines) {
    const m = l.match(/^RewriteRule \^([a-z0-9/_-]+)\/\?\$ https:\/\/%\{HTTP_HOST\}(\/\S*) \[R=301,L,NC\]$/);
    if (m) redirects.push({ source: `/${m[1]}/`, destination: m[2], permanent: true });
  }

  // WordPress short links: ?p=, ?page_id=, ?cat=, ?tag_ID= on / and /index.php.
  for (let i = 0; i < lines.length - 1; i++) {
    const c = lines[i].match(/^RewriteCond %\{QUERY_STRING\} \(\?:\^\|&\)(\(\?:p\|page_id\)|cat|tag_ID)=(\d+)\(\?:&\|\$\)$/);
    const r = lines[i + 1].match(/^RewriteRule \^\(\?:index\\\.php\)\?\$ https:\/\/%\{HTTP_HOST\}(\/\S*) \[R=301,L,QSD\]$/);
    if (!c || !r) continue;
    const keys = c[1] === "(?:p|page_id)" ? ["p", "page_id"] : [c[1]];
    for (const key of keys)
      for (const source of ["/", "/index.php"])
        // Vercel keeps the ?p= on the new address, so /?p=<home page> would redirect to itself forever. It shows the home page as it is.
        if (source !== r[1]) redirects.push({ source, has: [{ type: "query", key, value: c[2] }], destination: r[1], permanent: true });
  }

  const categories = htaccess.match(/\^blog\/category\/\(([a-z|-]+)\)\/\$/)[1];
  redirects.push(
    { source: "/index.html", destination: "/", permanent: true },
    { source: "/index.php", destination: "/", permanent: true },
    // Blog paging: /blog/1/ -> /blog/
    { source: "/blog/:n(0*1)/", destination: "/blog/", permanent: true },
    { source: "/blog/page/:n(0*1)/", destination: "/blog/", permanent: true },
    // WordPress uploads -> public/images/wp/ (resized copies and WebP twins -> the original, except the few resized
    // photos that are here without their original).
    ...sizedPhotos().map((f) => ({ source: `/wp-content/uploads/${f}`, destination: `/images/wp/${f}`, permanent: true })),
    { source: "/wp-content/uploads/elementor/google-fonts/fonts/:f*", destination: "/fonts/:f*", permanent: true },
    { source: "/wp-content/uploads/:f(.+?)-:w(\\d+)x:h(\\d+).:ext(jpe?g|png|gif).webp", destination: "/images/wp/:f.:ext", permanent: true },
    { source: "/wp-content/uploads/:f(.+\\.(?:jpe?g|png|gif)).webp", destination: "/images/wp/:f", permanent: true },
    { source: "/wp-content/uploads/:f(.+?)-:w(\\d+)x:h(\\d+).:ext(jpe?g|png|gif|webp)", destination: "/images/wp/:f.:ext", permanent: true },
    { source: "/wp-content/uploads/:f+", destination: "/images/wp/:f+", permanent: true },
    // Sitemaps as WordPress / Rank Math named them.
    { source: "/:s(sitemap|wp-sitemap).xml", destination: "/sitemap_index.xml", permanent: true },
    { source: "/wp-sitemap-posts-post-:n(\\d+).xml", destination: "/post-sitemap.xml", permanent: true },
    { source: "/wp-sitemap-posts-page-:n(\\d+).xml", destination: "/page-sitemap.xml", permanent: true },
    { source: "/wp-sitemap-taxonomies-category-:n(\\d+).xml", destination: "/category-sitemap.xml", permanent: true },
    { source: "/wp-sitemap-:s([a-z0-9_-]+).xml", destination: "/sitemap_index.xml", permanent: true },
  );

  rewrites.push(
    // /blog/category/<category>/ shows /blog/category/blog/<category>/ (same canonical), as on the live site.
    { source: `/blog/category/:c(${categories})/`, destination: "/blog/category/blog/:c/" },
    // Blog paging for the "Load More" posts list.
    { source: "/blog/:n(0+)/", destination: "/blog/" },
    { source: "/blog/page/:n(0+)/", destination: "/blog/" },
    { source: "/blog/page/:n([2-4])/", destination: "/blog/:n/" },
    { source: "/blog/:n([5-9]|[1-9][0-9]+)/", destination: "/blog/4/" },
    { source: "/blog/page/:n([5-9]|[1-9][0-9]+)/", destination: "/blog/4/" },
    { source: "/:s(post|page|category)-sitemap1.xml", destination: "/:s-sitemap.xml" },
    // The Sanity Studio is one page; its inner URLs (/cms/structure/...) load it.
    { source: "/cms/(.+)", destination: "/cms/" },
  );

  // Security headers and the Content-Security-Policy from public/.htaccess. The CSP covers the live-site copy
  // only, not the Studio (/cms), which loads many Sanity hosts.
  const header = (name) => htaccess.match(new RegExp(`Header always set ${name} "([^"]+)"`))[1];
  const security = ["X-Frame-Options", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy", "Strict-Transport-Security"]
    .map((key) => ({ key, value: header(key) }));
  const appHeaders = [
    { source: "/((?!cms(?:/|$)).*)", headers: [{ key: "Content-Security-Policy", value: header("Content-Security-Policy") }] },
    { source: "/(.*)\\.(js|css|woff2?)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/(.*)\\.(webp|avif|jpe?g|png|gif|svg|ico)", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
  ];

  return {
    $schema: "https://openapi.vercel.sh/vercel.json",
    services: {
      app: {
        root: ".",
        framework: "nextjs",
        // On Vercel the build leaves out api/form.php, the SiteGround form handler (scripts/strip-next-runtime.mjs).
        buildCommand: "npm run build",
        redirects,
        rewrites,
        headers: appHeaders,
      },
      forms: { root: "forms", framework: "nextjs", buildCommand: "npm run build" },
      redesign: {
        root: "redesign",
        framework: "nextjs",
        buildCommand: "npm run build",
        headers: [{ source: "/redesign/_next/static/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
      },
    },
    trailingSlash: true,
    // Public paths: the forms, the redesign's (not on the real address), then everything else to the live-site copy.
    rewrites: [
      { source: "/api/form.php", destination: { service: "forms" } },
      { source: "/:dir(v1|v2|photos|redesign)", missing: notLive, destination: { service: "redesign" } },
      { source: "/:dir(v1|v2|photos|redesign)/(.*)", missing: notLive, destination: { service: "redesign" } },
      { source: "/(.*)", destination: { service: "app" } },
    ],
    headers: [
      { source: "/(.*)", headers: security },
      // Any other address (vercel.app, a preview) is kept out of search results.
      { source: "/(.*)", missing: notLive, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ],
  };
}

export const configText = () => JSON.stringify(buildConfig(), null, 2) + "\n";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    if (readFileSync(`${root}vercel.json`, "utf8") !== configText()) {
      console.error("vercel.json is out of date with public/.htaccess: run `node scripts/vercel-config.mjs` and commit it.");
      process.exit(1);
    }
  } else {
    writeFileSync(`${root}vercel.json`, configText());
    const { app } = buildConfig().services;
    console.log(`vercel.json: app service with ${app.redirects.length} redirects and ${app.rewrites.length} rewrites`);
  }
}
