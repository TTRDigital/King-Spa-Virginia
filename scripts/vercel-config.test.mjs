// What must hold before virginia.kingspa.com points at Vercel. Run: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
