import Link from "next/link";
import { site } from "@/lib/site";
import { LOOKS } from "@/lib/look";

// The staging start page: both design directions side by side, with every page built so far (TTR-3733).
export default function Directions() {
  const pages = [{ label: "Home", path: "/" }, ...site.pages.map((p) => ({ label: `${p.crumb} (${p.kind === "post" ? "content page" : p.kind === "booking" ? "booking path" : "service page"})`, path: p.path }))];
  return (
    <main className="hub">
      <p className="hub-tag">Staging preview, not live. Hidden from Google.</p>
      <h1>{site.name}: two design directions</h1>
      <p>
        The same real content and photos from {site.liveUrl.replace("https://", "")}, in two looks. Every address matches the live site, so nothing moves in Google when
        the new site goes live. Pick one direction (or mix: say what to take from each).
      </p>
      <div className="hub-grid">
        {LOOKS.map((l) => (
          <section key={l.key} className={`hub-card hub-${l.key}`}>
            <h2>
              Direction {l.key.toUpperCase()}: {l.name}
            </h2>
            <p>{l.idea}</p>
            <ul>
              {pages.map((p) => (
                <li key={p.path}>
                  <Link href={`/${l.key}${p.path}`}>{p.label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
