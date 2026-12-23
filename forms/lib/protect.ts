import type { Kind } from "./submission.ts";

type Env = Record<string, string | undefined>;

/** Same-site posts only: from the real site, or from the address the form was sent to (previews, local tests). */
export function sameSite(headers: Headers) {
  const from = headers.get("origin") || headers.get("referer");
  if (!from) return true;
  try {
    return ["virginia.kingspa.com", headers.get("x-forwarded-host"), headers.get("host")].includes(new URL(from).host);
  } catch {
    return false;
  }
}

/**
 * Google reCAPTCHA v2, for the two forms that show the box. Checked here only when the box's secret key is set;
 * without it the page still asks for the tick, and the time check remains (as on SiteGround).
 */
export async function recaptchaOk(kind: Kind, token: string, ip: string, env: Env = process.env) {
  const secret = { newsletter: env.RECAPTCHA_SECRET_ELEMENTOR, review: env.RECAPTCHA_SECRET_CF7, comment: undefined }[kind]?.trim();
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    console.error("[forms] reCAPTCHA could not be checked");
    return false;
  }
}

const WINDOW_MS = 10 * 60_000;
const LIMIT = 10;
const hits = new Map<string, number[]>();

/** Best effort (each server instance counts for itself): ten posts in ten minutes from one connection. */
export function tooMany(ip: string, now = Date.now()) {
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  const recent = [...(hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS), now];
  hits.set(ip, recent);
  return recent.length > LIMIT;
}
