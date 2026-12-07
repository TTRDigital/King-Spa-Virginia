import Link from "next/link";
import { site } from "@/lib/site";
import { inLook } from "@/lib/look";
import type { Block } from "@/lib/types";
import { Eyebrow, Go, Photo } from "./ui";
import { LeadForm } from "./LeadForm";

export function Blocks({ blocks, look }: { blocks: Block[]; look: string }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} b={b} look={look} />
      ))}
    </>
  );
}

function BlockView({ b, look }: { b: Block; look: string }) {
  switch (b.t) {
    case "intro":
      return (
        <section className={`sec intro ${b.img ? "has-img" : ""}`}>
          <div className="wrap intro-grid">
            <div className="intro-text">
              {b.eyebrow ? <Eyebrow>{b.eyebrow}</Eyebrow> : null}
              <h2>{b.title}</h2>
              {b.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {b.img ? (
              <div className="intro-img">
                <Photo img={b.img} sizes="(min-width: 900px) 45vw, 100vw" />
              </div>
            ) : null}
          </div>
        </section>
      );
    case "cards":
      return (
        <section className={`sec cards cards-${b.style || "photo"}`} id={b.id}>
          <div className="wrap">
            <div className="sec-head">
              {b.eyebrow ? <Eyebrow>{b.eyebrow}</Eyebrow> : null}
              <h2>{b.title}</h2>
              {b.intro ? <p>{b.intro}</p> : null}
            </div>
            <ul className="card-grid">
              {b.items.map((c) => {
                const inner = (
                  <>
                    {c.img ? (
                      <div className="card-img">
                        <Photo img={c.img} sizes="(min-width: 1100px) 30vw, (min-width: 700px) 45vw, 100vw" />
                      </div>
                    ) : null}
                    <div className="card-body">
                      {c.meta ? <p className="card-meta">{c.meta}</p> : null}
                      <h3>{c.title}</h3>
                      {c.text ? <p>{c.text}</p> : null}
                      {c.href ? <span className="card-more">Learn more</span> : null}
                    </div>
                  </>
                );
                return (
                  <li key={c.title} className="card">
                    {c.href ? <Link href={inLook(look, c.href)}>{inner}</Link> : <div>{inner}</div>}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      );
    case "list":
      return (
        <section className="sec list">
          <div className="wrap list-grid">
            <div>
              <h2>{b.title}</h2>
              {b.intro ? <p>{b.intro}</p> : null}
              <ul className="ticks">
                {b.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
            {b.img ? (
              <div className="list-img">
                <Photo img={b.img} sizes="(min-width: 900px) 40vw, 100vw" />
              </div>
            ) : null}
          </div>
        </section>
      );
    case "steps":
      return (
        <section className="sec steps">
          <div className="wrap">
            <div className="sec-head">
              {b.eyebrow ? <Eyebrow>{b.eyebrow}</Eyebrow> : null}
              <h2>{b.title}</h2>
              {b.intro ? <p>{b.intro}</p> : null}
            </div>
            <ol className="step-list">
              {b.items.map((s, i) => (
                <li key={s.title}>
                  <span className="step-n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );
    case "prices":
      return (
        <section className="sec prices">
          <div className="wrap">
            <div className="sec-head">
              {b.eyebrow ? <Eyebrow>{b.eyebrow}</Eyebrow> : null}
              <h2>{b.title}</h2>
              {b.intro ? <p>{b.intro}</p> : null}
            </div>
            <ul className="price-grid">
              {b.items.map((p) => (
                <li key={p.name} className="price">
                  <h3>{p.name}</h3>
                  <p className="price-num">
                    {p.was ? <s aria-label={`was ${p.was}`}>{p.was}</s> : null} <strong>{p.price}</strong>
                  </p>
                  {p.note ? <p className="price-note">{p.note}</p> : null}
                  {p.cta ? <Go link={p.cta} look={look} /> : null}
                </li>
              ))}
            </ul>
            {b.notes ? (
              <ul className="price-notes">
                {b.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      );
    case "split":
      return (
        <section className={`sec split ${b.flip ? "flip" : ""}`}>
          <div className="wrap split-grid">
            <div className="split-img">
              <Photo img={b.img} sizes="(min-width: 900px) 50vw, 100vw" />
            </div>
            <div className="split-text">
              {b.eyebrow ? <Eyebrow>{b.eyebrow}</Eyebrow> : null}
              <h2>{b.title}</h2>
              {b.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {b.bullets ? (
                <ul className="ticks">
                  {b.bullets.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              ) : null}
              {b.cta ? <Go link={b.cta} look={look} kind="ghost" /> : null}
            </div>
          </div>
        </section>
      );
    case "faq":
      return (
        <section className="sec faq">
          <div className="wrap narrow">
            <h2>{b.title}</h2>
            {b.items.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      );
    case "gallery":
      return (
        <section className="sec gallery">
          <div className="wrap">
            <h2>{b.title}</h2>
            <ul className="gal-grid">
              {b.imgs.map((g) => (
                <li key={g.src}>
                  <Photo img={g} sizes="(min-width: 900px) 25vw, 50vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    case "rating":
      return (
        <section className="sec rating">
          <div className="wrap rating-row">
            <p className="rating-score">{b.score}</p>
            <p className="rating-text">{b.text}</p>
            {b.link ? <Go link={b.link} look={look} kind="text" /> : null}
          </div>
        </section>
      );
    case "visit":
      return (
        <section className="sec visit" id="visit">
          <div className="wrap visit-grid">
            <div>
              <h2>{b.title}</h2>
              <p className="visit-addr">
                {site.address.street}
                <br />
                {site.address.city}, {site.address.region} {site.address.zip}
              </p>
              <p>
                <a href={`tel:${site.tel}`}>{site.phone}</a>
              </p>
              <Go link={{ label: "Get directions", href: site.address.mapUrl, external: true }} look={look} kind="ghost" />
            </div>
            <dl className="visit-hours">
              {site.hours.map((h) => (
                <div key={h.label}>
                  <dt>{h.label}</dt>
                  <dd>{h.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      );
    case "form":
      return (
        <section className="sec form-sec">
          <div className="wrap narrow">
            <h2>{b.title}</h2>
            <p>{b.intro}</p>
            <LeadForm button={b.button} note={b.note} />
          </div>
        </section>
      );
    case "cta":
      return (
        <section className="sec cta-band">
          <div className="wrap cta-inner">
            <h2>{b.title}</h2>
            <p>{b.body}</p>
            <div className="btn-row">
              <Go link={b.primary} look={look} />
              {b.secondary ? <Go link={b.secondary} look={look} kind="ghost" /> : null}
            </div>
          </div>
        </section>
      );
  }
}
