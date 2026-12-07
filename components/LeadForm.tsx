"use client";
import { useState } from "react";

// Staging copy of the sign-up form. It sends nothing anywhere yet: it only pushes generate_lead to the data layer,
// so the tag setup can be tested. In the full build (TTR-3734) it posts to TTR OS (forms go to TTR OS, never GoHighLevel).
export function LeadForm({ button, note }: { button: string; note: string }) {
  const [sent, setSent] = useState(false);
  if (sent) return <p className="form-done">Thank you. (Staging preview: nothing was sent.)</p>;
  return (
    <form
      className="lead"
      onSubmit={(e) => {
        e.preventDefault();
        const w = window as unknown as { dataLayer?: unknown[] };
        (w.dataLayer = w.dataLayer || []).push({ event: "generate_lead", form_name: "e_coupon_email" });
        setSent(true);
      }}
    >
      <label>
        First name
        <input name="first_name" autoComplete="given-name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <button className="btn btn-primary" type="submit">
        {button}
      </button>
      <p className="form-note">{note}</p>
    </form>
  );
}
