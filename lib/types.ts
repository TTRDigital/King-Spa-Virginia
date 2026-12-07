// The shape of one King Spa site's content for the staging preview (TTR-3733). The words and photos are the live
// site's own (copied Dec 7, 2026); lib/site.ts holds them. In the full build (TTR-3734) the same shapes move into Sanity.

export type Img = { src: string; w: number; h: number; alt: string };
export type Link = { label: string; href: string; event?: string; external?: boolean };

export type Card = { title: string; text?: string; img?: Img; href?: string; meta?: string };
export type Price = { name: string; price: string; was?: string; note?: string; cta?: Link };

export type Block =
  | { t: "intro"; eyebrow?: string; title: string; body: string[]; img?: Img }
  | { t: "cards"; id?: string; eyebrow?: string; title: string; intro?: string; items: Card[]; style?: "photo" | "plain" }
  | { t: "list"; title: string; intro?: string; items: string[]; img?: Img }
  | { t: "steps"; eyebrow?: string; title: string; intro?: string; items: { title: string; text: string }[] }
  | { t: "prices"; eyebrow?: string; title: string; intro?: string; items: Price[]; notes?: string[] }
  | { t: "split"; eyebrow?: string; title: string; body: string[]; bullets?: string[]; img: Img; flip?: boolean; cta?: Link }
  | { t: "faq"; title: string; items: { q: string; a: string }[] }
  | { t: "gallery"; title: string; imgs: Img[] }
  | { t: "rating"; score: string; text: string; link?: Link }
  | { t: "visit"; title: string }
  | { t: "form"; title: string; intro: string; button: string; note: string }
  | { t: "cta"; title: string; body: string; primary: Link; secondary?: Link };

export type Page = {
  kind: "service" | "booking";
  path: string;
  crumb: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  title: string;
  lead: string;
  img: Img;
  ctas: Link[];
  blocks: Block[];
};

export type Post = {
  kind: "post";
  path: string;
  crumb: string;
  category: { label: string; href: string };
  seoTitle: string;
  description: string;
  title: string;
  dek: string;
  published: string;
  updated: string;
  readMinutes: number;
  author: { name: string; role: string; href?: string; bio: string; img?: Img; placeholder?: boolean };
  img: Img;
  sections: { h2: string; paras: string[]; bullets?: string[]; steps?: string[] }[];
  aside: { title: string; text: string; cta: Link };
  related: Card[];
  faq?: { q: string; a: string }[];
  cta: { title: string; body: string; primary: Link; secondary?: Link };
};

export type Look = { key: "a" | "b"; name: string; idea: string; marker: string };

export type Site = {
  key: "ksva" | "kschi";
  name: string;
  brand: string;
  place: string;
  liveUrl: string;
  tagline: string;
  phone: string;
  tel: string;
  email?: string;
  address: { street: string; city: string; region: string; zip: string; mapUrl: string };
  geo?: { lat: number; lng: number };
  hours: { label: string; value: string }[];
  hoursSpec: { days: string[]; opens: string; closes: string }[];
  social: { label: string; url: string }[];
  nav: Link[];
  primary: Link;
  notice?: string;
  rating?: { value: string; count: string };
  looks: Look[];
  /** Colours per look (CSS custom properties), so each site keeps its own brand colour in both looks. */
  theme: Record<"a" | "b", Record<string, string>>;
  home: {
    seoTitle: string;
    description: string;
    hero: { eyebrow: string; title: string; body: string; img: Img; ctas: Link[] };
    facts: { label: string; value: string }[];
    blocks: Block[];
  };
  pages: (Page | Post)[];
  footerNote: string;
};
