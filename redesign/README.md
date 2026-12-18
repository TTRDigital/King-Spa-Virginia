# King Spa Virginia redesign (Rory, TTR-3733)

Two design directions for the new site, as a separate Next.js app. It is served on the Vercel preview next to
the copy of the live site: Direction A at `/v1/`, Direction B at `/v2/` (see "Vercel preview" in the main
README). Inside the code the directions are still called `a` and `b`; `lib/look.ts` maps them to `v1` and `v2`.

- `npm ci && npm run dev`: open http://localhost:3000/v1/ or /v2/
- `npm run build`: static files in `out/` (scripts/build-vercel.mjs merges them into the preview)

Taken from the branch `claude/next-security-patch` (Rory's `rory/redesign-staging` plus Next.js 16.4.5). Changes
for the combined preview: the `/a` and `/b` segments became `/v1` and `/v2`, the old hub page at `/` was removed
(`/` is the live-site copy), static export with `images.unoptimized`, and Next.js 16.4.6.
