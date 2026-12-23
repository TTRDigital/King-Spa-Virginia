/*
 * Reads one submission of the site's forms (lib/runtime/forms.ts) and checks it: the same fields, limits and
 * rules as public/api/form.php, the SiteGround handler. Keep the two in step.
 */

export type Kind = "newsletter" | "review" | "comment";

export type Submission = {
  kind: Kind;
  subject: string;
  /** Labelled fields, in the order they are shown in the email. */
  fields: Record<string, string>;
  email: string;
  page: string;
};

/** Shorter than this between opening the page and sending is a bot: no person can type that fast. */
export const MIN_OPEN_MS = 2000;

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:".]{2,}$/;

function read(data: FormData, key: string, max = 2000) {
  const v = data.get(key);
  return typeof v === "string" ? v.trim().replace(/\r\n?/g, "\n").slice(0, max) : "";
}

export type Parsed = { ok: true; submission: Submission } | { ok: false; reason: "unknown_form" | "too_fast" | "missing_field" };

export function parseSubmission(data: FormData): Parsed {
  const kind = read(data, "ks_form") as Kind;
  if (!["newsletter", "review", "comment"].includes(kind)) return { ok: false, reason: "unknown_form" };
  if (!(Number(read(data, "ks_t")) >= MIN_OPEN_MS)) return { ok: false, reason: "too_fast" };

  const email = read(data, { newsletter: "form_fields[email]", review: "email-address", comment: "email" }[kind], 200);
  const page = /^\/(?!\/)/.test(read(data, "ks_page", 200)) ? read(data, "ks_page", 200) : "/";
  let subject: string;
  let fields: Record<string, string>;
  let required: string[];
  if (kind === "newsletter") {
    subject = "New newsletter sign-up (virginia.kingspa.com)";
    fields = { Form: read(data, "ks_form_name", 100), "First name": read(data, "form_fields[first_name]", 100), "Last name": read(data, "form_fields[last_name]", 100), Email: email };
    required = [];
  } else if (kind === "review") {
    subject = "New feedback from the Reviews page (virginia.kingspa.com)";
    fields = { "Full name": read(data, "fullname", 200), "Date of visit": read(data, "date", 40), Email: email, Phone: read(data, "phone", 40), Message: read(data, "message", 65525) };
    required = ["Full name", "Message"];
  } else {
    subject = "New comment (virginia.kingspa.com)";
    fields = { Name: read(data, "author", 200), Email: email, Website: read(data, "url", 300), Comment: read(data, "comment", 65525) };
    required = ["Name", "Comment"];
  }
  if (!EMAIL.test(email) || required.some((k) => !fields[k])) return { ok: false, reason: "missing_field" };
  return { ok: true, submission: { kind, subject, fields, email, page } };
}
