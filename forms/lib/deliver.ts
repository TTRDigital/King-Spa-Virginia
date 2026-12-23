/*
 * Delivers a submission, after the way TTR's other Vercel sites do it (cielo-arlington, lib/lead.ts):
 * - email through Postmark (POSTMARK_SERVER_TOKEN) or Resend (RESEND_API_KEY), to LEAD_EMAIL_TO from LEAD_EMAIL_FROM;
 * - newsletter sign-ups also to a GoHighLevel inbound webhook (GHL_WEBHOOK_URL). Feedback and comments never go
 *   there: they are private messages, not sign-ups.
 * Settings come from the environment only (this repository is public). Nothing a guest wrote is logged.
 */
import type { Submission } from "./submission.ts";

type Env = Record<string, string | undefined>;
export type Delivery = "sent" | "failed" | "not_configured";

const clean = (v: string | undefined) => v?.trim().replace(/^(["'])([^"']*)\1$/, "$2").trim() || "";

async function post(name: string, url: string, headers: Record<string, string>, body: unknown) {
  let last = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 600));
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
        body: JSON.stringify(body),
        // A moved address would be followed as an empty GET, whose 200 delivers nothing.
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });
      if (res.ok) return;
      last = `answered ${res.status}`;
      if (res.status !== 429 && res.status < 500) break;
    } catch (err) {
      last = err instanceof Error ? err.name : "network error";
    }
  }
  // Not the answer's text: a mail service can repeat the guest's address in it.
  throw new Error(`${name} ${last}`);
}

export async function deliver(s: Submission, env: Env = process.env): Promise<Delivery> {
  const tasks: Promise<void>[] = [];

  const to = clean(env.LEAD_EMAIL_TO).split(/[,;]/).map((a) => a.trim()).filter(Boolean);
  const from = clean(env.LEAD_EMAIL_FROM);
  const postmark = clean(env.POSTMARK_SERVER_TOKEN);
  const resend = clean(env.RESEND_API_KEY);
  const missing = [!postmark && !resend && "POSTMARK_SERVER_TOKEN", !to.length && "LEAD_EMAIL_TO", !from && "LEAD_EMAIL_FROM"].filter(Boolean);
  const text = `${Object.entries(s.fields).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nPage: https://virginia.kingspa.com${s.page}\nSent: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC\n`;
  if (!missing.length) {
    tasks.push(
      postmark
        ? post("Postmark", clean(env.POSTMARK_API_URL) || "https://api.postmarkapp.com/email", { "X-Postmark-Server-Token": postmark }, {
            From: from,
            To: to.join(","),
            ReplyTo: s.email,
            Subject: s.subject,
            TextBody: text,
            MessageStream: clean(env.POSTMARK_MESSAGE_STREAM) || "outbound",
            Tag: `website-${s.kind}`,
          })
        : post("Resend", clean(env.RESEND_API_URL) || "https://api.resend.com/emails", { Authorization: `Bearer ${resend}` }, { from, to, reply_to: s.email, subject: s.subject, text }),
    );
  }

  const webhook = clean(env.GHL_WEBHOOK_URL);
  if (s.kind === "newsletter" && /^https?:\/\//.test(webhook)) {
    const first = s.fields["First name"];
    const last = s.fields["Last name"];
    tasks.push(
      post("GoHighLevel", webhook, {}, {
        source: "Website form",
        form: s.fields.Form || "newsletter",
        tags: ["website-newsletter"],
        submitted_at: new Date().toISOString(),
        name: `${first} ${last}`.trim(),
        first_name: first,
        last_name: last,
        email: s.email,
        page_url: `https://virginia.kingspa.com${s.page}`,
      }),
    );
  }

  if (missing.length) console.error(`[forms] email is off, ${s.kind} form: ${missing.join(", ")} not set in Vercel`);
  if (!tasks.length) return "not_configured";
  const results = await Promise.allSettled(tasks);
  for (const r of results) if (r.status === "rejected") console.error(`[forms] ${s.kind} delivery failed: ${r.reason?.message}`);
  return results.some((r) => r.status === "fulfilled") ? "sent" : "failed";
}
