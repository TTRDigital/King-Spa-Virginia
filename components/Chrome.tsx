import Link from "next/link";
import { site } from "@/lib/site";
import { inLook } from "@/lib/look";
import { Go } from "./ui";

export function Header({ look }: { look: string }) {
  return (
    <header className="top">
      {site.notice ? <p className="notice">{site.notice}</p> : null}
      <div className="top-row wrap">
        <Link href={inLook(look, "/")} className="mark" aria-label={`${site.name} home`}>
          <span className="mark-brand">{site.brand}</span>
          <span className="mark-place">{site.place}</span>
        </Link>
        <nav className="nav-desk" aria-label="Main">
          {site.nav.map((n) => (
            <Link key={n.href} href={inLook(look, n.href)}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="top-actions">
          <a className="top-call" href={`tel:${site.tel}`} aria-label={`Call ${site.phone}`}>
            {site.phone}
          </a>
          <Go link={site.primary} look={look} className="top-cta" />
        </div>
        <details className="nav-phone">
          <summary aria-label="Menu">
            <span />
            <span />
            <span />
          </summary>
          <nav aria-label="Main (phone)">
            {site.nav.map((n) => (
              <Link key={n.href} href={inLook(look, n.href)}>
                {n.label}
              </Link>
            ))}
            <a href={`tel:${site.tel}`}>Call {site.phone}</a>
          </nav>
        </details>
      </div>
    </header>
  );
}

export function Footer({ look }: { look: string }) {
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div>
          <p className="foot-brand">
            {site.brand} <span>{site.place}</span>
          </p>
          <p className="foot-tag">{site.tagline}</p>
        </div>
        <div>
          <h2 className="foot-h">Visit</h2>
          <p>
            {site.address.street}
            <br />
            {site.address.city}, {site.address.region} {site.address.zip}
          </p>
          <p>
            <a href={`tel:${site.tel}`}>{site.phone}</a>
          </p>
          <p>
            <a href={site.address.mapUrl} target="_blank" rel="noopener">
              Get directions
            </a>
          </p>
        </div>
        <div>
          <h2 className="foot-h">Hours</h2>
          {site.hours.map((h) => (
            <p key={h.label}>
              <strong>{h.label}</strong>
              <br />
              {h.value}
            </p>
          ))}
        </div>
        <div>
          <h2 className="foot-h">Explore</h2>
          <ul className="foot-links">
            {site.nav.map((n) => (
              <li key={n.href}>
                <Link href={inLook(look, n.href)}>{n.label}</Link>
              </li>
            ))}
          </ul>
          <ul className="foot-social">
            {site.social.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="wrap foot-small">{site.footerNote}</p>
    </footer>
  );
}

/** Phone-only bar at the bottom: call and the main action, always one thumb away. */
export function ActionBar({ look }: { look: string }) {
  return (
    <div className="actionbar">
      <a href={`tel:${site.tel}`} className="btn btn-ghost">
        Call
      </a>
      <Go link={site.primary} look={look} />
    </div>
  );
}
