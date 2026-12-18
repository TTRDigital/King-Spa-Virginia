import { notFound } from "next/navigation";
import { LOOKS, keyOf, lookOf, segmentOf } from "@/lib/look";
import { site } from "@/lib/site";
import { ActionBar, Footer, Header } from "@/components/Chrome";
import { TagManager, Track } from "@/components/Track";

export function generateStaticParams() {
  return LOOKS.map((l) => ({ look: segmentOf(l.key) }));
}

export default async function LookLayout({ children, params }: { children: React.ReactNode; params: Promise<{ look: string }> }) {
  const look = keyOf((await params).look);
  if (!lookOf(look)) notFound();
  return (
    <div className="site" data-look={look} data-site={site.key} style={site.theme[look as "a" | "b"] as React.CSSProperties}>
      <TagManager id={process.env.NEXT_PUBLIC_GTM_ID} />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header look={look} />
      <main id="main">{children}</main>
      <Footer look={look} />
      <ActionBar look={look} />
      <Track />
    </div>
  );
}
