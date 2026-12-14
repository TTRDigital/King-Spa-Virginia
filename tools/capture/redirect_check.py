"""
Checks the 301 rules in public/.htaccess against the live site, by where a visitor finally lands
(live may pass through an intermediate URL; the rules here go straight to the final page):
simple path rules (^path/?$ -> target) and the old ?p=<id> links (RewriteCond on the query string).
Usage: python3 -I redirect_check.py <repo dir>   (one request a second)
"""
import sys, re, subprocess, time
REPO = sys.argv[1]
HOST = 'https://virginia.kingspa.com'
cases = []
cond = None
for line in open(REPO + '/public/.htaccess'):
    c = re.match(r"\s*RewriteCond %\{QUERY_STRING\} .*?\(\?:p\|page_id\)=(\d+)", line)
    if c: cond = c.group(1); continue
    m = re.match(r'\s*RewriteRule \^([A-Za-z0-9_./-]+?)(/\?)?\$ https://%\{HTTP_HOST\}(\S*) \[R=301', line)
    if m: cases.append(('/%s%s' % (m.group(1), '/' if m.group(2) else ''), m.group(3)))
    q = re.match(r'\s*RewriteRule \^\(\?:index\\\.php\)\?\$ https://%\{HTTP_HOST\}(\S*) \[R=301', line)
    if q and cond: cases.append(('/?p=' + cond, q.group(1)))
    if not line.strip().startswith('RewriteCond'): cond = None
bad = 0
for path, target in cases:
    out = subprocess.run(['curl', '-sSL', '-o', '/dev/null', '-w', '%{http_code} %{url_effective}', HOST + path], capture_output=True, text=True).stdout.split(' ', 1)
    final = out[1].replace(HOST, '') if len(out) > 1 else ''
    if final != target or out[0] != '200':
        bad += 1
        print('DIFF', path, '| ours ->', target, '| live ->', out[0], final)
    time.sleep(1)
print(len(cases), 'redirects checked,', bad, 'differ')
