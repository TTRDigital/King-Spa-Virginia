/*
 * Brings a page's stylesheet (lib/data/css/<key>.css) up to date with the live page.
 *
 *   node css-sync.mjs <capture dir> <repo dir> <key> [--base <key>] [--replace <id,id>] [--add] [--write]
 *
 * - Elementor's per-document CSS (post-<id>.css) for the page's own id (and any --replace ids):
 *   the old block in our file is swapped for the live file's rules, in the same place.
 * - Every other stylesheet the live page loads (theme, plugins, inline <style>): rules that
 *   match the live page but are missing from our file are listed (--add appends them at the
 *   position of their stylesheet's nearest rule we do have).
 * --add-src <text> [--before <id>] [--only <regex>] [--all]: add the missing rules of those stylesheets
 *   (--all: also rules that match nothing yet, such as states scripts add later).
 * --base: start from another page's stylesheet (for a new page), dropping that page's own block.
 * Rules are compared after cssnano, with `body` selectors mapped to `.ks-body` as the site does.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import postcss from 'postcss';
import cssnano from 'cssnano';
import * as cheerio from 'cheerio';

const args = process.argv.slice(2);
const [CAP, REPO, KEY] = args;
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const BASE = opt('--base') || KEY;
const WRITE = args.includes('--write');
const ADD = args.includes('--add');
const ALL = args.includes('--all'); // also rules for states the page reaches later (classes added by scripts)

const HOST = 'https://virginia.kingspa.com';
const raw = readFileSync(path.join(CAP, 'raw', `${KEY}.html`), 'utf8');
const $ = cheerio.load(raw);
const bodyCls = $('body').attr('class') || '';
const ownId = (bodyCls.match(/\b(?:page-id|postid)-(\d+)\b/) || [])[1];
const replaceIds = new Set([ownId, ...(opt('--replace') || '').split(',')].filter(Boolean));

/* ---------- sources, in page order ---------- */
const cacheDir = path.join(CAP, 'css-cache');
mkdirSync(cacheDir, { recursive: true });
// One request per file (the ?ver= stamp changes on every render), with curl and a pause between
// requests; a SiteGround bot-check page stops the run instead of being read as CSS.
async function fetchCss(url) {
  const clean = url.replace(/\?.*$/, '');
  const file = path.join(cacheDir, clean.replace(/^https?:\/\//, '').replace(/[^\w.-]+/g, '_'));
  if (existsSync(file)) return readFileSync(file, 'utf8');
  await new Promise((r) => setTimeout(r, 1500));
  const text = execFileSync('curl', ['-sS', '--fail', clean], { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (/sgcaptcha|<html/i.test(text.slice(0, 400))) throw new Error(`bot check instead of CSS for ${clean}; try again later`);
  writeFileSync(file, text);
  return text;
}
const sources = [];
for (const el of $('link[rel~="stylesheet"], style').toArray()) {
  if ($(el).closest('noscript').length) continue;
  if (el.tagName === 'link') {
    let href = $(el).attr('href');
    if (href.startsWith('//')) href = 'https:' + href;
    if (!href.startsWith(HOST)) continue; // Google Fonts etc. are self-hosted in the site's CSS already
    sources.push({ name: href.replace(HOST, '').replace(/\?.*/, ''), css: await fetchCss(href), base: href });
  } else {
    sources.push({ name: `<style#${$(el).attr('id') || '?'}>`, css: $(el).text(), base: HOST + '/' });
  }
}

/* ---------- normalizing ---------- */
const localize = (css, base) =>
  css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => {
    if (/^data:/.test(u)) return m;
    let abs;
    try { abs = new URL(u, base).href; } catch { return m; }
    if (!abs.startsWith(HOST + '/')) return m;
    let p = abs.slice(HOST.length).replace(/[?#].*$/, '');
    if (p.startsWith('/wp-content/uploads/')) p = '/images/wp/' + p.slice('/wp-content/uploads/'.length);
    else if (/^\/wp-content\/(themes|plugins)\//.test(p)) p = '/wp-assets/' + p.slice('/wp-content/'.length);
    return `url(${q}${p}${q})`;
  });
const mapBody = (sel) => (sel === 'body' ? '.ks-body,body' : sel.replace(/^body(?=[.:#[\s>~+])/, '.ks-body'));
async function nano(css) {
  return (await postcss([cssnano({ preset: 'default' })]).process(css, { from: undefined })).css;
}
function bodyMapped(css) {
  const root = postcss.parse(css);
  root.walkRules((r) => { r.selectors = r.selectors.map(mapBody); });
  return root.toString();
}
const ruleKey = (r) => {
  const ctx = []; for (let p = r.parent; p && p.type !== 'root'; p = p.parent) if (p.type === 'atrule') ctx.unshift('@' + p.name + ' ' + p.params);
  return ctx.join('|') + '|' + r.selector + '{' + r.nodes.filter((d) => d.type === 'decl').map((d) => d.prop + ':' + d.value + (d.important ? '!important' : '')).join(';') + '}';
};
const flat = (root) => { const out = []; root.walkRules((r) => { if (r.parent.type === 'atrule' && /keyframes/.test(r.parent.name)) return; for (const s of r.selectors) { const c = r.clone({ selector: s }); c.parent = r.parent; out.push(ruleKey(c)); } }); return out; };

/* ---------- our file ---------- */
const ourFile = path.join(REPO, 'lib/data/css', `${BASE}.css`);
const ours = postcss.parse(readFileSync(ourFile, 'utf8'));
const has = (node, id) => {
  const re = new RegExp(`\\.elementor-${id}(?![\\w-])`);
  if (node.type === 'rule') return re.test(node.selector);
  if (node.type === 'atrule') { let any = false; node.walkRules((r) => { if (re.test(r.selector)) any = true; }); return any; }
  return false;
};

const report = [];
// 1. Elementor document CSS: swap the block.
const dropIds = new Set(replaceIds);
if (BASE !== KEY) {
  const baseRaw = readFileSync(path.join(CAP, 'raw', `${BASE}.html`), 'utf8');
  const bid = (baseRaw.match(/<body[^>]*\b(?:page-id|postid)-(\d+)\b/) || [])[1];
  if (bid) dropIds.add(bid);
}
for (const id of dropIds) {
  const idx = ours.nodes.map((n, i) => (has(n, id) ? i : -1)).filter((i) => i >= 0);
  const src = replaceIds.has(id) ? sources.find((s) => s.name.endsWith(`/post-${id}.css`)) : null;
  const fresh = src ? postcss.parse(bodyMapped(await nano(localize(src.css, src.base)))) : null;
  if (!idx.length) {
    report.push(`post-${id}: no block in ours${fresh ? ', live rules appended at the end' : ''}`);
    if (fresh) ours.append(fresh.nodes);
    continue;
  }
  const first = idx[0], last = idx[idx.length - 1];
  const impure = ours.nodes.slice(first, last + 1).filter((n) => !has(n, id) && n.type !== 'comment').length;
  report.push(`post-${id}: old block ${idx.length} nodes (span ${first}-${last}, ${impure} other nodes inside), ${src ? `live ${fresh.nodes.length} nodes` : 'dropped (base page)'}`);
  const anchor = ours.nodes[first];
  const doomed = idx.map((i) => ours.nodes[i]);
  const marker = postcss.comment({ text: 'ks-anchor' });
  anchor.before(marker);
  for (const n of doomed) {
    if (n.type === 'atrule') {
      const re = new RegExp(`\\.elementor-${id}(?![\\w-])`);
      n.walkRules((r) => { if (re.test(r.selector)) r.remove(); });
      n.walkAtRules((a) => { if (!a.nodes?.length) a.remove(); });
      if (!n.nodes.length) n.remove();
    } else n.remove();
  }
  if (fresh) marker.after(fresh.nodes);
  marker.remove();
}

// 2. Other stylesheets: rules matching the live page that we lack.
const ourKeys = new Set(flat(ours));
const matches = (sel) => {
  const s = sel.replace(/::?[\w-]+(\([^)]*\))?/g, (m) => (/^:(not|is|where|has)\(/.test(m) ? m : '')).replace(/\.ks-body/g, 'body').trim();
  if (!s || s === '*') return true;
  try { return $(s).length > 0; } catch { return false; }
};
const missingBySource = [];
for (const s of sources) {
  if (/\/post-\d+\.css$/.test(s.name) && [...replaceIds].some((id) => s.name.endsWith(`/post-${id}.css`))) continue;
  let root;
  try {
    root = postcss.parse(bodyMapped(await nano(localize(s.css, s.base))));
  } catch (e) {
    report.push(`${s.name}: not valid CSS, skipped (${e.reason ?? e.message})`);
    continue;
  }
  const miss = [];
  root.walkRules((r) => {
    if (r.parent.type === 'atrule' && /keyframes/.test(r.parent.name)) return;
    const keep = r.selectors.filter((sel) => { const c = r.clone({ selector: sel }); c.parent = r.parent; return !ourKeys.has(ruleKey(c)) && (ALL || matches(sel)); });
    if (keep.length) miss.push({ rule: r, sels: keep });
  });
  if (miss.length) missingBySource.push({ s, miss });
}
for (const { s, miss } of missingBySource) {
  report.push(`${s.name}: ${miss.length} matching rules missing`);
  for (const m of miss.slice(0, 6)) report.push(`    ${ruleKey(Object.assign(m.rule.clone({ selector: m.sels.join(',') }), { parent: m.rule.parent })).slice(0, 220)}`);
}
// --add-src <text>: add only the missing rules of stylesheets whose name contains <text>,
// before the first rule of Elementor document --before <id> (keeps live's cascade order).
const ADD_SRC = opt('--add-src');
const BEFORE = opt('--before');
const ONLY = opt('--only') ? new RegExp(opt('--only')) : null; // with --add-src: only selectors matching this
if (ADD_SRC) {
  const at = BEFORE ? ours.nodes.find((n) => has(n, BEFORE)) : null;
  let added = 0;
  for (const { s, miss } of missingBySource) {
    if (!s.name.includes(ADD_SRC)) continue;
    for (const m of miss) {
      if (ONLY && !ONLY.test(m.sels.join(','))) continue;
      const r = m.rule.clone({ selector: m.sels.join(',') });
      let node = r;
      for (let p = m.rule.parent; p && p.type !== 'root'; p = p.parent) if (p.type === 'atrule') { const a = p.clone({ nodes: [] }); a.append(node); node = a; }
      if (at) at.before(node); else ours.append(node);
      added++;
    }
  }
  report.push(`added ${added} rules from *${ADD_SRC}*${at ? ` before .elementor-${BEFORE}` : ' at the end'}`);
}
if (ADD) {
  for (const { miss } of missingBySource) {
    for (const m of miss) {
      const r = m.rule.clone({ selector: m.sels.join(',') });
      let node = r;
      for (let p = m.rule.parent; p && p.type !== 'root'; p = p.parent) if (p.type === 'atrule') { const a = p.clone({ nodes: [] }); a.append(node); node = a; }
      ours.append(node);
    }
  }
}
console.log(`${KEY}${BASE !== KEY ? ` (from ${BASE})` : ''}:\n  ` + report.join('\n  '));
if (WRITE) writeFileSync(path.join(REPO, 'lib/data/css', `${KEY}.css`), ours.toString());
