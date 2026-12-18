import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { LOOKS, inLook, keyOf, pageAt, segmentOf, sitePaths } from "@/lib/look";
import { Blocks } from "@/components/Blocks";
import { JsonLd } from "@/components/JsonLd";
import { PostView } from "@/components/PostView";
import { Eyebrow, Go, Photo } from "@/components/ui";

// Every internal address the preview links to: the pages built in this round, and the rest as NotBuilt, so no link dead-ends.
export function generateStaticParams() {
  return LOOKS.flatMap((l) => sitePaths().map((path) => ({ look: segmentOf(l.key), slug: path.split("/").filter(Boolean) })));
}

export async function generateMetadata({ params }: { params: Promise<{ look: string; slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = pageAt(slug);
  if (!p) return { title: `${site.name} (staging)` };
  return { title: p.seoTitle, description: p.description, alternates: { canonical: p.path } };
}

export default async function SitePage({ params }: { params: Promise<{ look: string; slug: string[] }> }) {
  const { look: segment, slug } = await params;
  const look = keyOf(segment);
  const p = pageAt(slug);
  if (!p) return <NotBuilt look={look} path={`/${slug.join("/")}/`} />;
  if (p.kind === "post")
    return (
      <>
        <JsonLd page={p} />
        <PostView post={p} look={look} />
      </>
    );
  return (
    <>
      <JsonLd page={p} />
      <section className={`page-hero page-${p.kind}`}>
        <div className="page-hero-img">
          <Photo img={p.img} sizes="100vw" priority />
        </div>
        <div className="wrap page-hero-text">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href={inLook(look, "/")}>Home</Link> <span aria-hidden="true">/</span> <span>{p.crumb}</span>
          </nav>
          <Eyebrow>{p.eyebrow}</Eyebrow>
          <h1>{p.title}</h1>
          <p className="hero-body">{p.lead}</p>
          <div className="btn-row">
            {p.ctas.map((c, i) => (
              <Go key={c.href + c.label} link={c} look={look} kind={i === 0 ? "primary" : "ghost"} />
            ))}
          </div>
        </div>
      </section>
      <Blocks blocks={p.blocks} look={look} />
    </>
  );
}

// Pages not designed in this round: the address is the live one, and the full build (TTR-3734) brings the page over.
function NotBuilt({ look, path }: { look: string; path: string }) {
  return (
    <section className="sec notbuilt">
      <div className="wrap narrow">
        <Eyebrow>Staging preview</Eyebrow>
        <h1>This page comes over in the full build</h1>
        <p>
          The design round covers the home page, one service page, the booking path and one content page. {path} keeps its address and moves to the new site with all its
          content in the full build.
        </p>
        <div className="btn-row">
          <Go link={{ label: "Back to the home page", href: "/" }} look={look} />
          <Go link={{ label: "See this page on the live site", href: `${site.liveUrl}${path}`, external: true }} look={look} kind="ghost" />
        </div>
      </div>
    </section>
  );
}
