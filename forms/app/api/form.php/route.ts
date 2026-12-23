import { deliver } from "../../../lib/deliver.ts";
import { recaptchaOk, sameSite, tooMany } from "../../../lib/protect.ts";
import { parseSubmission } from "../../../lib/submission.ts";

/*
 * The site's forms on Vercel (newsletter, private feedback, comments). They post to /api/form.php on both hosts:
 * on SiteGround that is public/api/form.php, here it is this route (/vercel.json sends the address to it).
 * The page (lib/runtime/forms.ts) says thank you only for {"ok": true}, which is answered only when the message
 * was handed to the mail service or the webhook. Everything else, a missing setting included, is an error the
 * guest sees. There is no filter on the words of a message: it would silently drop real guests.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const reply = (status: number) => Response.json({ ok: status === 200 }, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

export async function POST(req: Request) {
  if (!sameSite(req.headers)) return reply(403);
  const ip = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "").trim();
  if (ip && tooMany(ip)) return reply(429);

  let data: FormData;
  try {
    data = await req.formData();
  } catch {
    return reply(400);
  }
  const parsed = parseSubmission(data);
  if (!parsed.ok) return reply(400);
  const token = data.get("g-recaptcha-response");
  if (!(await recaptchaOk(parsed.submission.kind, typeof token === "string" ? token : "", ip))) return reply(400);

  return reply({ sent: 200, failed: 502, not_configured: 503 }[await deliver(parsed.submission)]);
}
