// What must hold before virginia.kingspa.com points at Vercel. Run: npm test
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { buildConfig, configText } from "./vercel-config.mjs";

const config = buildConfig();
const { redirects } = config.services.app;
const notLive = [{ type: "host", value: "virginia.kingspa.com" }];

test("vercel.json is up to date", () => assert.equal(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"), configText()));

test("search engines are kept out everywhere except on the real address", () => {
  const robots = config.headers.filter((h) => h.headers.some((x) => x.key === "X-Robots-Tag"));
  assert.deepEqual(robots.map((h) => [h.source, h.missing]), [["/(.*)", notLive]]);
  for (const h of config.services.app.headers) assert.ok(!h.headers.some((x) => x.key === "X-Robots-Tag"));
});

test("the sample designs are not on the real address", () => {
  const rules = config.rewrites.filter((r) => r.destination.service === "redesign");
  assert.equal(rules.length, 2);
  for (const r of rules) assert.deepEqual(r.missing, notLive);
  assert.deepEqual(config.rewrites.at(-1), { source: "/(.*)", destination: { service: "app" } });
});

test("old addresses forward once, and never to themselves", () => {
  const to = new Map(redirects.filter((r) => !r.has).map((r) => [r.source, r.destination]));
  for (const r of redirects) {
    assert.notEqual(r.destination, r.source);
    assert.ok(!to.has(r.destination), `${r.source} -> ${r.destination} forwards again`);
  }
  assert.equal(to.get("/promotions/"), "/kingspa-virginia-offers/");
  assert.equal(to.get("/subscribe-thank-you/"), "/");
  assert.equal(to.get("/subscription-confirmation/"), "/");
  assert.equal(to.get("/body-scrub-2/women/cbd-oil/"), "/body-scrub/women/cbd-oil/");
});

test("old addresses that Google sent guests to lead to a page on the same subject, not the home page", () => {
  const to = new Map(redirects.filter((r) => !r.has).map((r) => [r.source, r.destination]));
  assert.equal(to.get("/specials/"), "/kingspa-virginia-offers/");
  assert.equal(to.get("/back-to-school-special/"), "/kingspa-virginia-offers/");
  assert.equal(to.get("/body-scrub-2/"), "/body-scrub/");
  assert.equal(to.get("/benefit-facial-with-peel/"), "/treatments/facial/");
});

test("old photo addresses lead to a photo that is here", () => {
  // The plain-text ones; patterns are covered by the cases below.
  const photos = redirects.filter((r) => r.source.startsWith("/wp-content/uploads/") && !/[:(]/.test(r.source));
  assert.ok(photos.length >= 3);
  for (const r of photos) assert.ok(existsSync(new URL(`../public${r.destination}`, import.meta.url)), r.destination);
  const rules = redirects.filter((r) => r.source.startsWith("/wp-content/uploads/")).map((r) => r.source);
  const at = (start) => rules.findIndex((s) => s.startsWith(start) && s.endsWith(").webp"));
  assert.ok(at("/wp-content/uploads/:f(.+?)-:w") < at("/wp-content/uploads/:f(.+\\.(?:"), "a resized photo's WebP twin goes to the original, not to the resized copy");
});
