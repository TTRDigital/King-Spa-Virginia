import { site } from "@/lib/site";
import { absolute } from "@/lib/look";
import type { Page, Post } from "@/lib/types";

const DAYS: Record<string, string> = { Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday" };

export function business() {
  return {
    "@type": "DaySpa",
    "@id": `${site.liveUrl}/#business`,
    name: site.name,
    url: `${site.liveUrl}/`,
    telephone: site.tel,
    image: absolute(site.home.hero.img.src),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      postalCode: site.address.zip,
      addressCountry: "US",
    },
    ...(site.geo ? { geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng } } : {}),
    openingHoursSpecification: site.hoursSpec.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => DAYS[d]),
      opens: h.opens,
      closes: h.closes,
    })),
    sameAs: site.social.map((s) => s.url),
  };
}

function crumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absolute(c.path) })),
  };
}

export function JsonLd({ page }: { page?: Page | Post }) {
  const graph: object[] = [business()];
  if (page && page.kind === "post") {
    graph.push({
      "@type": "BlogPosting",
      headline: page.title,
      description: page.description,
      image: absolute(page.img.src),
      datePublished: page.published,
      dateModified: page.updated,
      mainEntityOfPage: absolute(page.path),
      author: { "@type": "Person", name: page.author.name, jobTitle: page.author.role, ...(page.author.href ? { url: absolute(page.author.href) } : {}) },
      publisher: { "@id": `${site.liveUrl}/#business` },
    });
    graph.push(crumbs([{ name: "Home", path: "/" }, { name: page.category.label, path: page.category.href }, { name: page.crumb, path: page.path }]));
    if (page.faq?.length)
      graph.push({
        "@type": "FAQPage",
        mainEntity: page.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      });
  } else if (page) {
    if (page.kind === "service")
      graph.push({ "@type": "Service", name: page.title, description: page.description, provider: { "@id": `${site.liveUrl}/#business` }, url: absolute(page.path) });
    graph.push(crumbs([{ name: "Home", path: "/" }, { name: page.crumb, path: page.path }]));
  }
  const data = { "@context": "https://schema.org", "@graph": graph };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
