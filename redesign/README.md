# King Spa Virginia redesign (Rory, TTR-3733)

Two design directions for the new site, as a separate Next.js app. It is the `redesign` service of the Vercel project, next
to the copy of the live site: Direction A at `/v1/`, Direction B at `/v2/` (see "Vercel preview" in the main
README). Its build files are served from `/redesign/_next/` (`assetPrefix`, moved there by
`scripts/move-assets.mjs`) so they never mix with the live-site copy's `/_next/`. Inside the code the directions are still called `a` and `b`; `lib/look.ts` maps them to `v1` and `v2`.

- `npm ci && npm run dev`: open http://localhost:3000/v1/ or /v2/
- `npm run build`: static files in `out/`

Taken from the branch `claude/next-security-patch` (Rory's `rory/redesign-staging` plus Next.js 16.4.5). Changes
for the combined preview: the `/a` and `/b` segments became `/v1` and `/v2`, the old hub page at `/` was removed
(`/` is the live-site copy), static export with `images.unoptimized`, the `/redesign` asset prefix, and Next.js 16.4.6.
