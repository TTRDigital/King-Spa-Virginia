import Link from "next/link";
import { inLook, lookOf } from "@/lib/look";
import type { Post } from "@/lib/types";
import { Go, Photo } from "./ui";

const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// The content page template the v2 engine publishes into (TTR OS page design gate, TTR-3658): real photo, 3+ sections,
// the named expert's byline, related pages, a call to action, JSON-LD, and the data-ttr-design marker of this look.
export function PostView({ post, look }: { post: Post; look: string }) {
  const marker = lookOf(look)?.marker;
  return (
    <article className="post" data-ttr-design={marker}>
      <header className="post-head">
        <div className="wrap narrow">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href={inLook(look, "/")}>Home</Link> <span aria-hidden="true">/</span>{" "}
            <Link href={inLook(look, post.category.href)}>{post.category.label}</Link>
          </nav>
          <h1>{post.title}</h1>
          <p className="post-dek">{post.dek}</p>
          <div className="byline">
            {post.author.img ? <Photo img={post.author.img} sizes="56px" className="byline-img" /> : <span className="byline-dot" aria-hidden="true">{post.author.name[0]}</span>}
            <p>
              By{" "}
              {post.author.href ? <Link href={inLook(look, post.author.href)}>{post.author.name}</Link> : <strong>{post.author.name}</strong>}, {post.author.role}
              <br />
              <span className="byline-meta">
                Updated {fmt(post.updated)} · {post.readMinutes} min read
              </span>
            </p>
          </div>
        </div>
        <div className="wrap post-hero">
          <Photo img={post.img} sizes="(min-width: 1100px) 1040px, 100vw" priority />
        </div>
      </header>

      <div className="wrap post-grid">
        <aside className="post-toc" aria-label="On this page">
          <p className="toc-h">On this page</p>
          <ol>
            {post.sections.map((s) => (
              <li key={s.h2}>
                <a href={`#${anchor(s.h2)}`}>{s.h2}</a>
              </li>
            ))}
          </ol>
          <div className="aside-card">
            <p className="aside-title">{post.aside.title}</p>
            <p>{post.aside.text}</p>
            <Go link={post.aside.cta} look={look} />
          </div>
        </aside>
        <div className="post-body">
          {post.sections.map((s) => (
            <section key={s.h2} id={anchor(s.h2)}>
              <h2>{s.h2}</h2>
              {s.paras.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {s.bullets ? (
                <ul>
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              ) : null}
              {s.steps ? (
                <ol className="post-steps">
                  {s.steps.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ol>
              ) : null}
            </section>
          ))}
          {post.faq?.length ? (
            <section id="questions">
              <h2>Questions guests ask</h2>
              {post.faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </section>
          ) : null}
          <div className="author-box">
            {post.author.img ? <Photo img={post.author.img} sizes="72px" className="byline-img" /> : <span className="byline-dot big" aria-hidden="true">{post.author.name[0]}</span>}
            <div>
              <p className="author-name">
                {post.author.name}, {post.author.role}
              </p>
              <p>{post.author.bio}</p>
              {post.author.placeholder ? <p className="flag">Staging note: the named author still has to be confirmed with the client.</p> : null}
            </div>
          </div>
        </div>
      </div>

      <section className="sec post-cta">
        <div className="wrap cta-inner">
          <h2>{post.cta.title}</h2>
          <p>{post.cta.body}</p>
          <div className="btn-row">
            <Go link={post.cta.primary} look={look} />
            {post.cta.secondary ? <Go link={post.cta.secondary} look={look} kind="ghost" /> : null}
          </div>
        </div>
      </section>

      <section className="sec related">
        <div className="wrap">
          <h2>Keep reading</h2>
          <ul className="card-grid">
            {post.related.map((c) => (
              <li key={c.title} className="card">
                <Link href={inLook(look, c.href || "/")}>
                  {c.img ? (
                    <div className="card-img">
                      <Photo img={c.img} sizes="(min-width: 900px) 30vw, 100vw" />
                    </div>
                  ) : null}
                  <div className="card-body">
                    {c.meta ? <p className="card-meta">{c.meta}</p> : null}
                    <h3>{c.title}</h3>
                    {c.text ? <p>{c.text}</p> : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
