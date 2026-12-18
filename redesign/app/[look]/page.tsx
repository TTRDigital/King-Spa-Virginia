import type { Metadata } from "next";
import { site } from "@/lib/site";
import { keyOf } from "@/lib/look";
import { Blocks } from "@/components/Blocks";
import { JsonLd } from "@/components/JsonLd";
import { Eyebrow, Go, Photo } from "@/components/ui";

export const metadata: Metadata = { title: site.home.seoTitle, description: site.home.description, alternates: { canonical: "/" } };

export default async function Home({ params }: { params: Promise<{ look: string }> }) {
  const look = keyOf((await params).look);
  const h = site.home.hero;
  return (
    <>
      <JsonLd />
      <section className="hero">
        <div className="hero-img">
          <Photo img={h.img} sizes="100vw" priority />
        </div>
        <div className="wrap hero-text">
          <Eyebrow>{h.eyebrow}</Eyebrow>
          <h1>{h.title}</h1>
          <p className="hero-body">{h.body}</p>
          <div className="btn-row">
            {h.ctas.map((c, i) => (
              <Go key={c.href} link={c} look={look} kind={i === 0 ? "primary" : "ghost"} />
            ))}
          </div>
        </div>
      </section>
      <section className="facts" aria-label="Quick facts">
        <dl className="wrap facts-row">
          {site.home.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Blocks blocks={site.home.blocks} look={look} />
    </>
  );
}
