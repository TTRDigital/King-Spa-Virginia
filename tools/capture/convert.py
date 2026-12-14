"""
Converts the live WordPress/Elementor pages (raw server HTML) into the
structured JSON the Next.js site renders: page meta + an Elementor tree
(sections > columns > widgets) whose widget markup is cleaned and localized.

Usage: python3 -I convert.py <capture dir> <output repo dir> [page keys...]
  <capture dir>/raw/<key>.html   pages as live serves them (fetch.py)
  writes <repo>/lib/data/pages/<key>.json, <repo>/lib/data/chrome.json (from _home),
  <repo>/public/images/icons/* and <capture dir>/downloads.json (photos to fetch).
With page keys, only those pages are converted (and chrome only if _home is listed).
"""
import sys, os, re, json, hashlib, glob, base64
from urllib.parse import urlparse, unquote
from bs4 import BeautifulSoup, NavigableString, Comment, Tag

LIVE, REPO = sys.argv[1], sys.argv[2]
ONLY = set(sys.argv[3:])
HOST = 'virginia.kingspa.com'

downloads = {}      # remote url -> local public path
icon_files = {}     # local path -> bytes (extracted base64 images)
inline_scripts = []

# ---------- URLs ----------

def local_upload(url):
    """wp-content/uploads URL -> /images/wp/<same path> (recorded for download)."""
    u = url.split('#')[0].split('?')[0]
    if u.startswith('//'): u = 'https:' + u
    p = urlparse(u)
    if p.netloc not in ('', HOST) or '/wp-content/uploads/' not in p.path:
        return None
    rel = unquote(p.path.split('/wp-content/uploads/', 1)[1])
    rel = re.sub(r'\.(jpe?g|png|gif)\.webp$', r'.\1', rel, flags=re.I)  # EWWW .jpg.webp copies -> original
    local = '/images/wp/' + rel
    downloads['https://%s/wp-content/uploads/%s' % (HOST, rel)] = local
    return local

def local_url(url):
    if not url: return url
    u = url.strip()
    lu = local_upload(u)
    if lu: return lu
    # Theme/plugin files (loader gifs, icons) are served from /wp-assets/.
    m = re.match(r'^(?:https?:)?//%s/wp-content/((?:themes|plugins)/[^?#]+)' % re.escape(HOST), u)
    if m: return '/wp-assets/' + m.group(1)
    for pre in ('https://' + HOST, 'http://' + HOST, '//' + HOST):
        if u == pre: return '/'
        if u.startswith(pre + '/') or u.startswith(pre + '?') or u.startswith(pre + '#'):
            return u[len(pre):]
    return u

def css_urls(text):
    def rep(m):
        q, u = m.group(1), m.group(2)
        return 'url(%s%s%s)' % (q, local_url(u), q)
    return re.sub(r'url\(\s*([\'"]?)([^\'")]+)\1\s*\)', rep, text)

def decode_cf_email(hexstr):
    k = int(hexstr[:2], 16)
    return ''.join(chr(int(hexstr[i:i + 2], 16) ^ k) for i in range(2, len(hexstr), 2))

def largest_from_srcset(srcset):
    best, bw = None, -1
    for part in srcset.split(','):
        bits = part.strip().split()
        if len(bits) == 2 and bits[1].endswith('w'):
            try: w = int(bits[1][:-1])
            except ValueError: continue
            if w > bw: best, bw = bits[0], w
    return best

# ---------- cleaning ----------

def clean(el):
    """Cleans one element subtree in place: lazy images, URLs, icons, scripts."""
    for c in el.find_all(string=lambda s: isinstance(s, Comment)):
        c.extract()
    for ns in el.find_all('noscript'):
        ns.decompose()
    for sc in el.find_all('script'):
        if sc.get('type') == 'application/ld+json':
            continue  # structured data a widget prints (e.g. an accordion's FAQPage) stays where it is
        if 'elfsight' in (sc.get('src') or ''):
            continue  # the Elfsight reviews widget's loader, where the page has it
        inline_scripts.append(str(sc)[:300])
        sc.decompose()
    for st in el.find_all('style'):
        st.string = css_urls(st.get_text())
    for ln in el.find_all('link'):
        # The site's own stylesheets are merged into the page CSS; other hosts' (web fonts) stay in place, as on live.
        if HOST in (ln.get('href') or '') or not (ln.get('href') or '').startswith('http'):
            ln.decompose()
    # Cloudflare email obfuscation -> real address (what visitors see with JS on)
    for sp in el.select('[data-cfemail]'):
        sp.replace_with(decode_cf_email(sp['data-cfemail']))
    for a in el.find_all('a', href=True):
        if '/cdn-cgi/l/email-protection#' in a['href']:
            a['href'] = 'mailto:' + decode_cf_email(a['href'].split('#', 1)[1])
    for img in el.find_all('img'):
        src = img.get('data-src-img') or img.get('data-lazy-src') or img.get('data-src') or img.get('src') or ''
        srcset = img.get('data-srcset-img') or img.get('srcset') or ''
        big = largest_from_srcset(srcset)
        for a in ['data-src-img', 'data-src-webp', 'data-srcset-img', 'data-srcset-webp', 'data-eio', 'data-lazy-src', 'data-src', 'srcset', 'data-lazy-srcset']:
            if a in img.attrs: del img[a]
        if img.get('class'):
            img['class'] = [c for c in img['class'] if c not in ('ewww_webp', 'ewww_webp_lazy_load', 'lazyload')]
            if not img['class']: del img['class']
        if src.startswith('//'): src = 'https:' + src
        if 'tracker.clixtell.com' in src:
            img.decompose(); continue
        local = local_url(src)
        # Prefer the full-size original for the WebP pipeline when the page used a resized copy.
        if big and local_upload(big):
            orig = local_upload(big)
            if re.sub(r'-\d+x\d+(?=\.\w+$)', '', local) == re.sub(r'-\d+x\d+(?=\.\w+$)', '', orig):
                local = orig
        img['src'] = local
    for tag in el.find_all(True):
        for attr in ('href', 'src', 'data-src', 'action', 'poster', 'data-thumbnail', 'xlink:href'):
            v = tag.get(attr)
            if v and isinstance(v, str) and not v.startswith('data:'):
                tag[attr] = local_url(v)
        if tag.get('style'):
            tag['style'] = css_urls(tag['style'])
        if tag.get('data-element_type'): continue  # Elementor's own element settings keep their URLs, as on live
        for k in list(tag.attrs):
            if k.startswith('data-') and isinstance(tag[k], str) and HOST in tag[k]:
                tag[k] = tag[k].replace('https:\\/\\/' + HOST, '').replace('https://' + HOST, '')
    # Embedded base64 bitmaps inside SVG icons -> files (keeps the SVG markup, drops the payload)
    for im in el.find_all(['image']):
        for attr in ('xlink:href', 'href'):
            v = im.get(attr)
            if v and v.startswith('data:image/'):
                m = re.match(r'data:image/(png|jpeg|jpg|webp);base64,(.+)', v, re.S)
                if not m: continue
                data = base64.b64decode(re.sub(r'\s', '', m.group(2)))
                ext = {'jpeg': 'jpg'}.get(m.group(1), m.group(1))
                name = '/images/icons/%s.%s' % (hashlib.sha1(data).hexdigest()[:12], ext)
                icon_files[name] = data
                im[attr] = name

def squash(el):
    """Whitespace-only text between tags: a newline if it had one, else one space."""
    for s in el.find_all(string=True):
        if isinstance(s, NavigableString) and not isinstance(s, Comment) and s.strip(' \t\n\r\f') == '' and s.parent.name not in ('pre', 'textarea', 'script', 'style'):
            s.replace_with('\n' if '\n' in s else ' ')

def inner(el):
    return el.decode_contents().strip()

def attrs_of(el, skip=('class',)):
    out = {}
    for k, v in el.attrs.items():
        if k in skip: continue
        out[k] = ' '.join(v) if isinstance(v, list) else v
    return out

def cls(el):
    return ' '.join(el.get('class') or [])

# ---------- Elementor tree ----------

def is_el(x, *classes):
    return isinstance(x, Tag) and all(c in (x.get('class') or []) for c in classes)

def kids(el):
    return [c for c in el.children if isinstance(c, Tag)]

def widget(el):
    w = {'_type': 'widget', '_key': el.get('data-id'), 'wtype': el.get('data-widget_type'), 'cls': cls(el), 'attrs': attrs_of(el)}
    cont = el.find('div', class_='elementor-widget-container', recursive=False)
    if cont is None:
        w['noContainer'] = True
        cont = el
    ks = kids(cont)
    wtype = w['wtype'] or ''
    text_only = lambda: all(isinstance(c, Tag) or not str(c).strip() for c in cont.children)
    if wtype == 'theme-post-content.default':
        docs = [k for k in ks if is_el(k, 'elementor') and k.get('data-elementor-type')]
        if len(docs) == 1 and len(ks) == 1:
            w['doc'] = document(docs[0])
            return w
    if wtype == 'heading.default' and len(ks) == 1 and text_only() and re.fullmatch(r'h[1-6]|p|div|span', ks[0].name) and 'elementor-heading-title' in (ks[0].get('class') or []):
        h = ks[0]
        w['heading'] = {'tag': h.name, 'cls': cls(h), 'attrs': attrs_of(h), 'html': inner(h)}
        return w
    if wtype == 'text-editor.default':
        w['text'] = inner(cont)
        return w
    if wtype == 'image.default' and len(ks) == 1 and text_only():
        k = ks[0]
        if k.name == 'img':
            w['image'] = {'img': attrs_of(k, ()), 'link': None}
            return w
        if k.name == 'a' and len(kids(k)) == 1 and kids(k)[0].name == 'img' and all(isinstance(c, Tag) or not str(c).strip() for c in k.children):
            w['image'] = {'img': attrs_of(kids(k)[0], ()), 'link': attrs_of(k, ())}
            return w
    w['html'] = inner(cont)
    return w

def column(el):
    wrap = el.find('div', class_='elementor-widget-wrap', recursive=False)
    c = {'_type': 'column', '_key': el.get('data-id'), 'cls': cls(el), 'attrs': attrs_of(el), 'wrapCls': cls(wrap)}
    pre, children = [], []
    for k in kids(wrap):
        if is_el(k, 'elementor-element'):
            children.append(section(k) if k.name == 'section' or is_el(k, 'elementor-section') else widget(k))
        elif not children:
            pre.append(str(k))
        else:
            raise ValueError('unexpected element in column %s: %s' % (c['_key'], str(k)[:100]))
    if pre: c['pre'] = ''.join(pre)
    c['children'] = children
    return c

def section(el):
    s = {'_type': 'section', '_key': el.get('data-id'), 'tag': el.name, 'cls': cls(el), 'attrs': attrs_of(el)}
    pre, cont = [], None
    for k in kids(el):
        if is_el(k, 'elementor-container'):
            cont = k
        elif cont is None:
            pre.append(str(k))
        else:
            raise ValueError('unexpected element after container in section %s' % s['_key'])
    if pre: s['pre'] = ''.join(pre)
    s['containerCls'] = cls(cont)
    s['columns'] = [column(k) for k in kids(cont)]
    return s

def document(el):
    # Unbalanced post HTML can leave the template's last top-level sections inside a section's
    # container (lxml); browsers put them after it. Lift them out, in order.
    for stray in el.select('.elementor-container > section.elementor-top-section'):
        top = stray
        while top.parent is not el and top.parent is not None:
            top = top.parent
        if top.parent is el:
            last = top
            while isinstance(last.next_sibling, Tag) and last.next_sibling.name == 'section' and last.next_sibling.get('data-lifted'):
                last = last.next_sibling
            stray.extract()
            stray['data-lifted'] = '1'
            last.insert_after(stray)
    for s in el.select('[data-lifted]'):
        del s['data-lifted']
    secs = kids(el)
    if len(secs) == 1 and is_el(secs[0], 'elementor-section-wrap'):
        secs = kids(secs[0])
    return {'_type': 'document', 'cls': cls(el), 'attrs': attrs_of(el), 'sections': [section(x) for x in secs]}

def shell_and_docs(el):
    """The region's markup with each Elementor document replaced by <div data-ks-doc="n"></div>."""
    docs = []
    for d in el.select('[data-elementor-type]'):
        if d.find_parent(attrs={'data-elementor-type': True}) is not None: continue
        docs.append(document(d))
        ph = BeautifulSoup('<div data-ks-doc="%d"></div>' % (len(docs) - 1), 'html.parser').div
        d.replace_with(ph)
    return str(el), docs

def prepare(el):
    clean(el)
    squash(el)

# ---------- page meta ----------

def meta(s):
    def m(sel, attr='content'):
        x = s.select_one(sel)
        return x.get(attr) if x else None
    og = {}
    for x in s.select('meta[property^="og:"], meta[property^="article:"], meta[name^="twitter:"]'):
        og[x.get('property') or x.get('name')] = local_url(x.get('content')) if 'image' in (x.get('property') or x.get('name') or '') else x.get('content')
    ld = [json.loads(x.string) for x in s.head.select('script[type="application/ld+json"]') if x.string]
    # Head tags Next.js metadata does not write as the live page had them (property= metas, prev/next).
    extra = {'meta': [[x.get('property') and 'property' or 'name', x.get('property') or x.get('name'), x.get('content')]
                      for x in s.head.select('meta') if re.match(r'(article:tag|ya:)', x.get('property') or x.get('name') or '')],
             'links': [[x['rel'][0], x.get('href')] for x in s.head.select('link[rel=prev], link[rel=next]')]}
    extra['meta'] += [['name', 'robots', x.get('content')] for x in s.head.select('meta[name=robots]')[1:]]  # a second robots tag (another plugin's)
    return {
        'title': s.title.get_text() if s.title else '',
        'description': m('meta[name=description]'),
        'canonical': m('link[rel=canonical]', 'href'),
        'robots': m('meta[name=robots]'),
        'og': og,
        'ldjson': ld,
        **({'headExtra': extra} if extra['meta'] or extra['links'] else {}),
    }

def page_key(fname):
    return os.path.basename(fname)[:-5]

def path_of(key):
    if key == '_home': return '/'
    return '/' + key.replace('_', '/') + '/'

def browser_p(raw):
    # A </p> right after a closed block (the paragraph was already closed by it) is stray:
    # browsers turn it into an empty <p></p>, which takes margin; lxml drops it.
    return re.sub(r'(</(?:table|ul|ol|figure|div|blockquote|h[1-6])>)(\s*)</p>', r'\1\2<p></p>', raw)

def convert_page(fname):
    raw = browser_p(open(fname, encoding='utf-8').read())
    s = BeautifulSoup(raw, 'lxml')
    # Header menu state on this page (WordPress marks the current item and its parents).
    nav = {}
    for li in s.select('#masthead li[id^="menu-item-"]'):
        cur = [c for c in (li.get('class') or []) if c.startswith('current')]
        a = li.find('a', recursive=False) or li.select_one(':scope > div > a')
        if cur or (a is not None and a.get('aria-current')):
            # The item's classes as WordPress wrote them on this page (current-*, page_item, page-item-N)
            # and whether the plugin marked its link active.
            nav[li['id']] = {'cls': ' '.join(li.get('class') or []), 'ariaCurrent': a.get('aria-current') if a is not None else None,
                             **({'linkActive': True} if a is not None and 'hfe-sub-menu-item-active' in (a.get('class') or []) else {})}
    # Header/footer images WordPress lazy-loads on this page (it decides per page; the built-in header and footer have none).
    chrome_lazy = sorted({local_url(im.get('src')) for im in s.select('#masthead img[loading=lazy], #colophon img[loading=lazy]') if not im.find_parent('noscript')})
    content = s.select_one('#content')
    canvas = content is None
    if canvas:
        # Elementor Canvas template: no theme header/footer, the document sits in <body>.
        root = s.body.find('div', attrs={'data-elementor-type': 'wp-page'}, recursive=False)
        wrap = s.new_tag('div'); root.wrap(wrap); content = wrap
        prepare(content)
        shell, docs = shell_and_docs(content)
        shell = '<div data-ks-doc="0"></div>'
    else:
        prepare(content)
        shell, docs = shell_and_docs(content)
    # ast-desktop / ast-header-break-point: Astra sets these per screen size (a phone-rendered cached copy has the second).
    body_cls = [c for c in (s.body.get('class') or []) if c not in ('ast-desktop', 'ast-header-break-point')]
    return {
        'key': page_key(fname),
        'path': path_of(page_key(fname)),
        **meta(s),
        'bodyClass': ' '.join(body_cls),
        'shell': shell,
        'docs': docs,
        'nav': nav,
        **({'chromeLazy': chrome_lazy} if chrome_lazy else {}),
        **({'canvas': True} if canvas else {}),
    }

def convert_chrome(fname):
    s = BeautifulSoup(browser_p(open(fname, encoding='utf-8').read()), 'lxml')
    out = {}
    for name, sel in (('header', '#masthead'), ('footer', '#colophon')):
        el = s.select_one(sel)
        prepare(el)
        for st in el.find_all('style'):
            st.decompose()
        shell, docs = shell_and_docs(el)
        out[name] = {'shell': shell, 'docs': docs}
    pops = []
    for p in s.select('body > .elementor-location-popup'):
        prepare(p)
        pops.append({'id': p.get('data-elementor-id'), 'settings': json.loads(p.get('data-elementor-settings') or '{}'), 'doc': document(p)})
    out['popups'] = pops
    return out

if __name__ == '__main__':
    os.makedirs(os.path.join(REPO, 'lib/data/pages'), exist_ok=True)
    files = sorted(glob.glob(os.path.join(LIVE, 'raw', '*.html')))
    index = []
    for f in files:
        key = page_key(f)
        if key == 'this-page-does-not-exist-404': key = '404'
        if ONLY and key not in ONLY: continue
        data = convert_page(f)
        if key == '404': data['key'] = '404'; data['path'] = '/404/'
        json.dump(data, open(os.path.join(REPO, 'lib/data/pages', key + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        index.append(key)
    if not ONLY or '_home' in ONLY:
        chrome = convert_chrome(os.path.join(LIVE, 'raw', '_home.html'))
        json.dump(chrome, open(os.path.join(REPO, 'lib/data/chrome.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(downloads, open(os.path.join(LIVE, 'downloads.json'), 'w'), indent=0)
    os.makedirs(os.path.join(REPO, 'public/images/icons'), exist_ok=True)
    for name, data in icon_files.items():
        open(os.path.join(REPO, 'public' + name), 'wb').write(data)
    print('pages', len(index), 'downloads', len(downloads), 'icons', len(icon_files))
    print('dropped inline scripts', len(inline_scripts))
    for x in sorted(set(inline_scripts))[:40]: print('  ', x[:200].replace('\n', ' '))
