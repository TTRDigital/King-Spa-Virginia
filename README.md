# King Spa Virginia: redesign on Next.js (staging)

Branch `rory/redesign-staging` (TTR-3731). A fresh Next.js 16 app, separate from the static WordPress copy on the
default branch, built to run on Vercel and to take Sanity in the full build (TTR-3734), so the TTR OS v2 engine can
stage and publish pages. **Not live. Every page is hidden from Google (robots meta and X-Robots-Tag).** Nothing here
touches the live site, its DNS or its Tag Manager.

- `/` the staging start page: both design directions and every page in this round.
- `/a/...` Direction A, `/b/...` Direction B. Same templates and content, two looks (`app/globals.css`).
- Pages in this round: home, one service page, the booking path, one content page in the TTR OS template
  (`components/PostView.tsx`, with `data-ttr-design="<site>-<look>-v1"` on the article). Every other address the
  pages link to answers with a short "comes over in the full build" page.
- Content: `lib/site.ts`, words and photos from the live site (Dec 7, 2026), trimmed to the client's brain rules.
- Tracking: `components/Track.tsx` pushes `phone_call_click`, `generate_lead` and the booking link events to the
  dataLayer. Tag Manager loads only when `NEXT_PUBLIC_GTM_ID` is set, which it is not on previews.
- Site move inventory and redirect map (TTR-3732): `docs/site-move/`.

```
npm install
npm run dev     # http://localhost:3000
npm run build
```
