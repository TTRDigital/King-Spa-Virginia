"""
Some blog posts have unbalanced <div>s in their content. Browsers (HTML5 parsing)
then close the post template early and place its last sections directly in
<main>, outside the template's <div class="elementor elementor-21211">, so the
template's CSS no longer applies to them. convert.py parsed with lxml, which nests
them inside. This moves those sections into a "bare" document (sections only, no
wrapper) right after the template, so the rebuilt page nests them as browsers do.

Usage: python3 -I browser_nesting.py <capture dir> <repo dir>   (reads <capture dir>/raw/<key>.html)
"""
import sys, os, json, glob
from bs4 import BeautifulSoup

LIVE, REPO = sys.argv[1], sys.argv[2]
for f in sorted(glob.glob(os.path.join(REPO, 'lib/data/pages/*.json'))):
    key = os.path.basename(f)[:-5]
    raw_file = os.path.join(LIVE, "raw", ("this-page-does-not-exist-404" if key == "404" and not os.path.exists(os.path.join(LIVE, "raw", "404.html")) else key) + ".html")
    if not os.path.exists(raw_file): continue
    s = BeautifulSoup(open(raw_file, encoding='utf-8').read(), 'html5lib')
    main = s.select_one('main.site-main')
    if main is None: continue
    loose = [x['data-id'] for x in main.find_all('section', recursive=False) if x.get('data-id')]
    if not loose: continue
    page = json.load(open(f, encoding='utf-8'))
    if len(page['docs']) != 1 or '<div data-ks-doc="0"></div>' not in page['shell']:
        print('skip (unexpected layout)', key); continue
    doc = page['docs'][0]
    moved = [x for x in doc['sections'] if x.get('_key') in loose]
    if [x['_key'] for x in moved] != loose or doc['sections'][-len(moved):] != moved:
        print('skip (sections not at the end)', key, loose); continue
    doc['sections'] = doc['sections'][:-len(moved)]
    page['docs'].append({'_type': 'document', 'bare': True, 'cls': '', 'attrs': {}, 'sections': moved})
    page['shell'] = page['shell'].replace('<div data-ks-doc="0"></div>', '<div data-ks-doc="0"></div>\n<div data-ks-doc="1"></div>')
    with open(f, 'w', encoding='utf-8') as out:
        json.dump(page, out, ensure_ascii=False, separators=(',', ':'))
    print('moved', key, loose)
