"""
Compares converted page JSON (<new repo dir>) with the repository's lib/data, leaf by leaf.
Usage: python3 -I datadiff.py <new repo dir> [repo dir] [page keys...]
"""
import glob, os, re, json, difflib, collections, sys
NEW = sys.argv[1]
OLD = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
KEYS = set(sys.argv[3:])
def leaves(o, p=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from leaves(v, p + '/' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from leaves(v, p + '/' + str(i))
    else: yield p, o
kinds = collections.defaultdict(list); n = 0; same = 0
for f in sorted(glob.glob(NEW + '/lib/data/pages/*.json')) + [NEW + '/lib/data/chrome.json']:
    rel = f.split('/lib/data/')[1]
    key = os.path.basename(rel)[:-5]
    if KEYS and key not in KEYS: continue
    old = os.path.join(OLD, 'lib/data', rel)
    if not os.path.exists(f): continue
    if not os.path.exists(old): print('NEW FILE', rel); continue
    A = dict(leaves(json.load(open(old)))); B = dict(leaves(json.load(open(f))))
    if A == B: same += 1; continue
    n += 1
    for k in list(A) + [k for k in B if k not in A]:
        a, b = A.get(k), B.get(k)
        if a == b: continue
        if not (isinstance(a, str) and isinstance(b, str)):
            kinds['struct ' + re.sub(r'\d+', 'N', k)[-50:]].append((rel, str(a)[:100], str(b)[:100])); continue
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
        for o in sm.get_opcodes():
            if o[0] == 'equal': continue
            ctx = re.sub(r'\d', '', a[max(0, o[1] - 14):o[1]])
            kinds[(ctx, o[0])].append((rel, a[o[1]:o[2]][:100], b[o[3]:o[4]][:100]))
print('identical', same, 'changed', n)
for k, v in sorted(kinds.items(), key=lambda x: -len(x[1]))[:60]:
    print(len(v), repr(k)[:80], sorted(set(r for r, _, _ in v))[:3], repr(v[0][1:])[:220])
