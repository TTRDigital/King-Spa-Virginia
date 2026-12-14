/*
 * Classes used on a converted page that the live page's CSS styles but our stylesheet never mentions.
 *   node class-check.mjs <capture dir> <data repo dir> <css repo dir> <key> [css key]
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
const [CAP, DATA, CSSREPO, KEY, CSSKEY = KEY] = process.argv.slice(2);
const page = JSON.parse(readFileSync(path.join(DATA, 'lib/data/pages', `${KEY}.json`), 'utf8'));
const classes = new Set();
const walk = (o) => {
  if (Array.isArray(o)) return o.forEach(walk);
  if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) { if ((k === 'cls' || k === 'containerCls' || k === 'wrapCls' || k === 'class') && typeof v === 'string') v.split(/\s+/).forEach((c) => c && classes.add(c)); walk(v); } return; }
  if (typeof o === 'string' && o.includes('<')) { const $ = cheerio.load(o, null, false); $('[class]').each((_, e) => $(e).attr('class').split(/\s+/).forEach((c) => c && classes.add(c))); }
};
walk(page);
const ours = readFileSync(path.join(CSSREPO, 'lib/data/css', `${CSSKEY}.css`), 'utf8');
const raw = readFileSync(path.join(CAP, 'raw', `${KEY}.html`), 'utf8');
const $ = cheerio.load(raw);
let live = $('style').map((_, e) => $(e).text()).get().join('\n');
const cache = path.join(CAP, 'css-cache');
for (const el of $('link[rel~="stylesheet"]').toArray()) {
  const href = ($(el).attr('href') || '').replace(/\?.*$/, '').replace(/^https?:\/\//, '').replace(/^\/\//, '');
  const f = path.join(cache, href.replace(/[^\w.-]+/g, '_'));
  if (existsSync(f)) live += '\n' + readFileSync(f, 'utf8');
}
const esc = (c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const missing = [...classes].filter((c) => new RegExp(`\\.${esc(c)}(?![\\w-])`).test(live) && !new RegExp(`\\.${esc(c)}(?![\\w-])`).test(ours));
console.log(KEY, `${classes.size} classes, styled on live but not in ${CSSKEY}.css:`, missing.length ? missing.join(' ') : 'none');
