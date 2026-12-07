import Image from "next/image";
import Link from "next/link";
import type { Img, Link as L } from "@/lib/types";
import { inLook } from "@/lib/look";

export function Photo({ img, sizes, priority, className }: { img: Img; sizes: string; priority?: boolean; className?: string }) {
  return (
    <Image
      src={img.src}
      width={img.w}
      height={img.h}
      alt={img.alt}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}

/** One button or text link. Site paths stay inside the look; booking, store and phone links carry their tracking event. */
export function Go({ link, look, kind = "primary", className = "" }: { link: L; look: string; kind?: "primary" | "ghost" | "text"; className?: string }) {
  const href = inLook(look, link.href);
  const cls = `btn btn-${kind} ${className}`.trim();
  const ext = link.external || /^https?:/.test(link.href);
  if (ext || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} data-event={link.event} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>
        {link.label}
        {ext ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} data-event={link.event}>
      {link.label}
    </Link>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}
