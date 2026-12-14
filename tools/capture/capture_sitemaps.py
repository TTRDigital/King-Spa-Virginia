"""
Copies the live site's Rank Math sitemaps into lib/data/sitemaps.json (entries, order, dates, photos).
Usage: python3 -I capture_sitemaps.py <capture dir> <repo dir>
  reads <capture dir>/sitemap_index.xml and <capture dir>/{post,page,category}-sitemap.xml
"""
import sys, os, re, json
import xml.etree.ElementTree as ET

CAP, REPO = sys.argv[1], sys.argv[2]
HOST = 'https://virginia.kingspa.com'
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9', 'image': 'http://www.google.com/schemas/sitemap-image/1.1'}

def img(u):
    return re.sub(r'^https://virginia\.kingspa\.com/wp-content/uploads/', HOST + '/images/wp/', u)

out = {}
for kind in ('post', 'page', 'category'):
    root = ET.parse(os.path.join(CAP, '%s-sitemap.xml' % kind)).getroot()
    out[kind] = []
    for u in root.findall('s:url', NS):
        loc = u.findtext('s:loc', namespaces=NS)
        lm = u.findtext('s:lastmod', namespaces=NS)
        out[kind].append({'path': loc.replace(HOST, '') or '/', 'lastmod': lm, 'images': [img(i.findtext('image:loc', namespaces=NS)) for i in u.findall('image:image', NS)]})
idx = ET.parse(os.path.join(CAP, 'sitemap_index.xml')).getroot()
out['index'] = {}
for s in idx.findall('s:sitemap', NS):
    m = re.search(r'/(post|page|category)-sitemap\.xml', s.findtext('s:loc', namespaces=NS))
    if m: out['index'][m.group(1)] = s.findtext('s:lastmod', namespaces=NS)
json.dump(out, open(os.path.join(REPO, 'lib/data/sitemaps.json'), 'w'), ensure_ascii=False, indent=1)
print({k: len(v) for k, v in out.items()})
