import { $, $$, settings } from "./dom";

/*
 * Elementor Pro's "Posts" widget (posts.js, Pro 4.1) and its "Load more" pagination
 * (load-more.js): thumbnails cropped to the card's ratio, and the button that fetches the
 * next page (/blog/2/, /blog/3/) and appends its cards, as on the live site.
 */

/** A card's thumbnail fills its frame by height when the photo is wider than the frame. */
function fitImage(post: HTMLElement) {
  const thumb = $(".elementor-post__thumbnail", post);
  const img = thumb && $<HTMLImageElement>("img", thumb);
  if (!thumb || !img) return;
  const frame = thumb.offsetHeight / thumb.offsetWidth;
  thumb.classList.toggle("elementor-fit-height", img.naturalHeight / img.naturalWidth < frame);
}

function postsWidget(w: HTMLElement) {
  const container = $(".elementor-posts-container", w);
  // Masonry is off on this site's widgets, so the plugin only resets the container's height.
  if (container) container.style.height = "";
  const posts = $$(".elementor-post", w);
  setTimeout(() => {
    container?.classList.toggle("elementor-has-item-ratio", /\d/.test(getComputedStyle(w, ":after").content));
    for (const post of posts) {
      fitImage(post);
      $("img", post)?.addEventListener("load", () => fitImage(post));
    }
  }, 0);
  addEventListener("resize", () => posts.forEach(fitImage));
}

function loadMore(w: HTMLElement) {
  const s = settings<{ pagination_type?: string; load_more_spinner?: { value?: string } }>(w);
  if (s.pagination_type !== "load_more_on_click") return;
  const container = $(".elementor-posts-container", w);
  const button = $(".elementor-button", w);
  const spinnerWrap = $(".e-load-more-spinner", w);
  const spinner = $(".e-load-more-spinner i, .e-load-more-spinner svg", w);
  const anchor = $(".e-load-more-anchor", w);
  if (!s.load_more_spinner?.value) w.classList.add("e-load-more-no-spinner");
  else if (spinnerWrap && button) button.insertAdjacentElement("beforeend", spinnerWrap);
  if (!anchor || !container) return;
  let page = parseInt(anchor.getAttribute("data-page") ?? "", 10);
  const maxPage = parseInt(anchor.getAttribute("data-max-page") ?? "", 10);
  if (page === maxPage || !page) w.classList.add("e-load-more-pagination-end");
  let loading = false;
  button?.addEventListener("click", async (e) => {
    if (loading) return;
    e.preventDefault();
    loading = true;
    spinner?.classList.add("eicon-animation-spin");
    w.classList.add("e-load-more-pagination-loading");
    page++;
    const html = await (await fetch(anchor.getAttribute("data-next-page") ?? "")).text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    loading = false;
    spinner?.classList.remove("eicon-animation-spin");
    w.classList.remove("e-load-more-pagination-loading");
    const id = w.dataset.id;
    for (const post of $$(`[data-id="${id}"] .elementor-posts-container > article`, doc)) container.append(post);
    anchor.setAttribute("data-page", String(page));
    anchor.setAttribute("data-next-page", $(`[data-id="${id}"] .e-load-more-anchor`, doc)?.getAttribute("data-next-page") ?? "");
    if (page === maxPage) w.classList.add("e-load-more-pagination-end");
  });
}

export function initPosts() {
  for (const w of $$(".elementor-widget-posts")) {
    postsWidget(w);
    loadMore(w);
  }
}
