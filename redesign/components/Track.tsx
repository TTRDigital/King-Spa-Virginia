"use client";
import { useEffect } from "react";

// Tracking hooks (TTR-3733, carried into the full build). Phone taps push phone_call_click; booking, store and gift card
// links push their own event (data-event, the names the live Tag Manager already listens for); the forms push
// generate_lead. Tag Manager itself loads only when NEXT_PUBLIC_GTM_ID is set, which it never is on a staging preview,
// so test visits never reach the client's GA4.
export function Track() {
  useEffect(() => {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (href.startsWith("tel:")) w.dataLayer!.push({ event: "phone_call_click", phone_number: href.slice(4), link_text: a.textContent?.trim() });
      const ev = a.getAttribute("data-event");
      if (ev) w.dataLayer!.push({ event: ev, link_url: a.href, link_text: a.textContent?.trim() });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

export function TagManager({ id }: { id?: string }) {
  if (!id) return null;
  const js = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
