import { site } from "./site";
import type { Look, Page, Post } from "./types";

export const LOOKS = site.looks;
export function lookOf(key: string): Look | undefined {
  return LOOKS.find((l) => l.key === key);
}

/** A site path inside one look: "/day-pass/" in look a is "/a/day-pass/". External links stay as they are. */
export function inLook(look: string, href: string): string {
  if (/^(https?:|tel:|mailto:|#)/.test(href)) return href;
  return `/${look}${href === "/" ? "/" : href}`;
}

export function pageAt(slug: string[]): Page | Post | undefined {
  const path = `/${slug.join("/")}/`;
  return site.pages.find((p) => p.path === path);
}

export const absolute = (path: string) => `${site.liveUrl}${path}`;

/** Every internal page address in the site data (hrefs starting with "/"), home excluded. */
export function sitePaths(): string[] {
  const out = new Set<string>(site.pages.map((p) => p.path));
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) {
        if ((k === "href" || k === "path") && typeof x === "string" && x.startsWith("/") && x !== "/" && !x.startsWith("/photos/")) out.add(x.endsWith("/") ? x : `${x}/`);
        else walk(x);
      }
    }
  };
  walk(site);
  return [...out];
}
