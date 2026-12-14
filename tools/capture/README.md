# Capture tools: copying live changes into the site

These scripts bring changes made on the live WordPress site (virginia.kingspa.com)
into this repository's built-in content (`lib/data`). They are not part of the
website build. Python 3 with `beautifulsoup4`, `lxml` and `html5lib`; Node with
this folder's packages (`npm install` here). Work in a scratch folder (`$CAP`
below), never inside the repository.

## 1. Fetch the live pages

One request a second (SiteGround shows a bot check to fast clients):

```bash
mkdir -p $CAP/raw
# each page as <key>.html: "/" -> _home, "/about/faq/" -> about_faq
curl -sS -o $CAP/raw/about_faq.html https://virginia.kingspa.com/about/faq/
# the 404 page: $CAP/raw/404.html from https://virginia.kingspa.com/this-page-does-not-exist-404/
# sitemaps: $CAP/{sitemap_index,post-sitemap,page-sitemap,category-sitemap}.xml
```

The live cache sometimes serves an old copy. To check a page, fetch it again with
`?anything=<number>` added (a fresh render) and compare.

## 2. Convert

```bash
python3 -I convert.py $CAP $OUT [keys...]      # writes $OUT/lib/data/pages/<key>.json (+ chrome.json from _home)
python3 -I browser_nesting.py $CAP $OUT          # posts whose HTML is unbalanced: sections placed as browsers do
python3 -I datadiff.py $OUT <repo>               # what differs from the repository's data
```

Convert into a separate `$OUT` folder first. A page that did not change on live
converts to exactly the JSON already in `lib/data`, which also checks the
converter. Copy the changed and new pages' JSON into `lib/data/pages`, and
`chrome.json` when the header, footer or popups changed.

New photos: `$CAP/downloads.json` lists every upload the pages use. Download the
ones `public/images/wp` does not have yet, then remove their metadata:
`python3 -I strip_meta.py <files>`.

## 3. Stylesheets

`lib/data/css/<key>.css` is the live page's CSS, merged and trimmed to what the
page uses. When a page changes on live:

```bash
node css-sync.mjs $CAP <repo> <key> --write
```

This replaces the page's own Elementor CSS (`post-<id>.css`) with the live file's
rules, in place. For a new page, start from a page that loads the same stylesheets:
`--base <key>`. A new widget type brings its stylesheet:
`--add-src widget-posts --before 10` (inserted before the header's rules, as live
orders them; `--only <regex>`, `--all` for state classes scripts add later).
`class-check.mjs` lists classes the live CSS styles that our file never mentions
(theme classes such as `content-area` show up on every page and need nothing).

## 4. Sitemaps and redirects

```bash
python3 -I capture_sitemaps.py $CAP <repo>       # lib/data/sitemaps.json
python3 -I redirect_check.py <repo>              # every 301 in public/.htaccess vs where live lands
```

## 5. Check

Build, serve `out/` (`python3 -m http.server 8080` in `out/`) and compare every
element's size and position with live:

```bash
node layout-compare.mjs http://localhost:8080 paths.txt result.json 390 1024 1440
```
