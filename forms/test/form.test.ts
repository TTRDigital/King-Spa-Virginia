// The form route against a fake mail service: nothing leaves this machine. Run: npm test
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { POST } from "../app/api/form.php/route.ts";

type Call = { url: string; body: Record<string, unknown> };
const realFetch = globalThis.fetch;
const realError = console.error;
const SETTINGS = ["POSTMARK_SERVER_TOKEN", "RESEND_API_KEY", "LEAD_EMAIL_TO", "LEAD_EMAIL_FROM", "GHL_WEBHOOK_URL", "RECAPTCHA_SECRET_ELEMENTOR", "RECAPTCHA_SECRET_CF7"];
let calls: Call[];
let logs: string[];
let answer: (url: string) => Response;
let ip = 0;

beforeEach(() => {
  for (const k of SETTINGS) delete process.env[k];
  calls = [];
  logs = [];
  answer = () => Response.json({});
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url: String(url), body: typeof init.body === "string" ? JSON.parse(init.body) : Object.fromEntries(init.body as URLSearchParams) });
    return answer(String(url));
  }) as typeof fetch;
  console.error = (...a) => void logs.push(a.join(" "));
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

const email = () => Object.assign(process.env, { POSTMARK_SERVER_TOKEN: "t", LEAD_EMAIL_TO: "a@example.com, B Smith <b@example.com>", LEAD_EMAIL_FROM: '"KING SPA" <site@example.com>' });
const FORMS = {
  newsletter: { ks_form: "newsletter", ks_form_name: "Footer Newsletter", "form_fields[first_name]": "Ana", "form_fields[last_name]": "Lee", "form_fields[email]": "guest@example.org" },
  review: { ks_form: "review", fullname: "Ana Lee", date: "2026-12-20", "email-address": "guest@example.org", phone: "7035550100", message: "Please write to my other address, ana@gmail.com, or on WhatsApp. Is there a free gift?" },
  comment: { ks_form: "comment", author: "Ana", email: "guest@example.org", url: "https://example.org", comment: "Thank you!" },
};
async function send(fields: Record<string, string>, headers: Record<string, string> = {}) {
  const data = new FormData();
  for (const [k, v] of Object.entries({ ks_t: "9000", ks_page: "/reviews/", ...fields })) data.set(k, v);
  const res = await POST(new Request("https://virginia.kingspa.com/api/form.php", { method: "POST", body: data, headers: { host: "virginia.kingspa.com", origin: "https://virginia.kingspa.com", "x-real-ip": `203.0.113.${++ip}`, ...headers } }));
  return [res.status, ((await res.json()) as { ok: boolean }).ok];
}

test("without settings no form says thank you, and the log names what is missing but not the guest", async () => {
  for (const f of Object.values(FORMS)) assert.deepEqual(await send(f), [503, false]);
  assert.equal(calls.length, 0);
  assert.match(logs[0], /POSTMARK_SERVER_TOKEN, LEAD_EMAIL_TO, LEAD_EMAIL_FROM not set/);
  assert.ok(!logs.join().includes("guest@"));
});

test("half the email settings are no settings", async () => {
  email();
  delete process.env.LEAD_EMAIL_FROM;
  assert.deepEqual(await send(FORMS.review), [503, false]);
});

test("each form is emailed once with its fields, to everyone on the list", async () => {
  email();
  for (const f of Object.values(FORMS)) assert.deepEqual(await send(f), [200, true]);
  assert.equal(calls.length, 3);
  for (const c of calls) assert.deepEqual([c.url, c.body.To, c.body.ReplyTo], ["https://api.postmarkapp.com/email", "a@example.com,B Smith <b@example.com>", "guest@example.org"]);
  assert.match(String(calls[1].body.TextBody), /ana@gmail\.com, or on WhatsApp[\s\S]*Page: https:\/\/virginia\.kingspa\.com\/reviews\//);
});

test("the webhook gets newsletter sign-ups and never a private message", async () => {
  process.env.GHL_WEBHOOK_URL = "https://hooks.example.com/x";
  assert.deepEqual(await send(FORMS.newsletter), [200, true]);
  assert.deepEqual([calls[0].url, calls[0].body.email, calls[0].body.first_name], ["https://hooks.example.com/x", "guest@example.org", "Ana"]);
  assert.deepEqual(await send(FORMS.review), [503, false]);
  assert.equal(calls.length, 1);
});

test("a mail service that refuses is not a thank you", async () => {
  email();
  answer = () => new Response("guest@example.org is inactive", { status: 422 });
  assert.deepEqual(await send(FORMS.comment), [502, false]);
  assert.ok(!logs.join().includes("guest@"));
});

test("a reCAPTCHA secret, once set, is enforced", async () => {
  email();
  process.env.RECAPTCHA_SECRET_CF7 = "s";
  assert.deepEqual(await send(FORMS.review), [400, false]);
  answer = (url) => Response.json({ success: !url.includes("siteverify") });
  assert.deepEqual(await send({ ...FORMS.review, "g-recaptcha-response": "x" }), [400, false]);
  answer = () => Response.json({ success: true });
  assert.deepEqual(await send({ ...FORMS.review, "g-recaptcha-response": "x" }), [200, true]);
});

test("bots, other sites, bad fields and floods get an error, and nothing is sent", async () => {
  email();
  assert.deepEqual(await send({ ...FORMS.comment, ks_t: "300" }), [400, false]);
  assert.deepEqual(await send({ ...FORMS.comment, ks_t: "" }), [400, false]);
  assert.deepEqual(await send(FORMS.comment, { origin: "https://example.com" }), [403, false]);
  assert.deepEqual(await send({ ...FORMS.comment, email: "nobody" }), [400, false]);
  assert.deepEqual(await send({ ...FORMS.review, message: " " }), [400, false]);
  assert.deepEqual(await send({ ks_form: "other" }), [400, false]);
  assert.equal(calls.length, 0);
  for (let i = 0; i < 10; i++) await send(FORMS.comment, { "x-real-ip": "198.51.100.1" });
  assert.deepEqual(await send(FORMS.comment, { "x-real-ip": "198.51.100.1" }), [429, false]);
});

test("a preview on its own address can use the form", async () => {
  email();
  assert.deepEqual(await send(FORMS.comment, { host: "site-git-x.vercel.app", origin: "https://site-git-x.vercel.app" }), [200, true]);
});
