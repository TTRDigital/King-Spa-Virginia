import { site } from "./site";
import type { Look, Page, Post } from "./types";

export const LOOKS = site.looks;

/**
 * Where each look lives in the combined deployment (the live-site copy at /): Direction A at /v1/,
 * Direction B at /v2/. The looks keep their keys ("a", "b") in the code and the stylesheet.
 */
const SEGMENT: Record<string, string> = { a: "v1", b: "v2" };
export const segmentOf = (key: string) => SEGMENT[key] ?? key;
/** The look a URL segment stands for: "v1" is look "a". */
export const keyOf = (segment: string) => Object.entries(SEGMENT).find(([, s]) => s === segment)?.[0] ?? segment;

export function lookOf(key: string): Look | undefined {
  return LOOKS.find((l) => l.key === keyOf(key));
}

/** A site path inside one look: "/day-pass/" in look a is "/v1/day-pass/". External links stay as they are. */
export function inLook(look: string, href: string): string {
  if (/^(https?:|tel:|mailto:|#)/.test(href)) return href;
  return `/${segmentOf(look)}${href === "/" ? "/" : href}`;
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
