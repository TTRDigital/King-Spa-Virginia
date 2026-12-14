/*
 * Compares the rebuilt pages with the live site element by element: the height, page position
 * and width of every Elementor element, heading, paragraph, list item, figure, table and image.
 *
 *   node layout-compare.mjs <ours base URL> <paths file> <out.json> <width>...
 *   e.g. node layout-compare.mjs http://localhost:8080 paths.txt result.json 390 1024 1440
 *
 * Paths file: one path per line ("/", "/price/"...). Analytics/ad hosts are blocked on both sides
 * so no visits are recorded. Runs in the foreground; split the paths file to run several at once.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';

// require() so a globally installed Playwright works too (NODE_PATH=$(npm root -g)).
const { chromium } = createRequire(import.meta.url)('playwright');

const [, , OURS, pathsFile, out, ...widths] = process.argv;
const LIVE = 'https://virginia.kingspa.com';
const TAGS = /googletagmanager|google-analytics|analytics\.google|(^|\.)facebook\.(com|net)|hotjar|clixtell|ahrefs|klaviyo|doubleclick/;
const paths = readFileSync(pathsFile, 'utf8').split('\n').map((p) => p.trim()).filter(Boolean);
const browser = await chromium.launch();

async function measure(ctx, url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const p = await ctx.newPage();
    try {
      await p.goto(url, { waitUntil: 'load', timeout: 60000 });
      await p.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); }
        document.querySelectorAll('.elementor-popup-modal').forEach((e) => e.remove());
        scrollTo(0, 0);
      });
      await p.waitForTimeout(2500);
      const res = await p.evaluate(() => {
        const seen = {};
        return Object.fromEntries([...document.querySelectorAll('[data-id], h1, h2, h3, h4, p, li, figure, table, img')]
          .filter((e) => !e.closest('.elementor-sticky__spacer, .elementor-popup-modal, [class*="elfsight-app"], noscript'))
          .map((e) => {
            let k = e.dataset.id || e.tagName + ':' + (e.tagName === 'IMG' ? e.getAttribute('alt') ?? '' : e.textContent || '').trim().slice(0, 50);
            seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) k += '#' + seen[k];
            const r = e.getBoundingClientRect();
            return [k, [Math.round(r.height), Math.round(r.top + scrollY), Math.round(r.width)]];
          }));
      });
      await p.close();
      return res;
    } catch (e) {
      await p.close();
      if (attempt === 2) return { error: String(e).slice(0, 100) };
    }
  }
}

const rows = [];
for (const w of widths.map(Number)) {
  const mk = () => browser.newContext({ viewport: { width: w, height: 900 }, ignoreHTTPSErrors: true, userAgent: w < 768 ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : undefined });
  const ctxs = [await mk(), await mk()];
  for (const c of ctxs) await c.route((u) => TAGS.test(u.hostname), (r) => r.abort());
  for (const path of paths) {
    const a = await measure(ctxs[0], LIVE + path);
    const n = await measure(ctxs[1], OURS + path);
    const diffs = Object.keys(a).filter((k) => n[k] && (Math.abs(n[k][0] - a[k][0]) > 2 || Math.abs(n[k][1] - a[k][1]) > 4 || Math.abs(n[k][2] - a[k][2]) > 2));
    rows.push({ w, path, n: Object.keys(a).length, diffs: diffs.length, missing: Object.keys(a).filter((k) => !n[k]).length, extra: Object.keys(n).filter((k) => !a[k]).length, sample: diffs.slice(0, 4).map((k) => `${k.slice(0, 50)} live ${a[k]} ours ${n[k]}`) });
  }
  for (const c of ctxs) await c.close();
}
writeFileSync(out, JSON.stringify(rows, null, 1));
await browser.close();
