// Vercel (TTR-3984): a page not built yet still opens, so a new draft page shows in a TTR OS draft preview. An address with no page
// is still a 404 (view.tsx notFound).
export { generateStaticParams, generateMetadata, SitePage as default } from "./view";
export const dynamicParams = true;
