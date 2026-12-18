import json, re
from collections import Counter, defaultdict

files = {x['i']: x for x in json.load(open('files.json'))}
raw = [json.loads(l) for l in open('raw.jsonl')]
JUNK = re.compile(r'(SNLE\s*smart\s*review|SNLEsmart|https?://\S+|t\.me/\S+|\S*4nurse-sa\.com|DR\.?\s*SALAH\s*SNLE|\(\s*\)|\bPage\s*\d+)', re.I)


def clean(t):
    t = JUNK.sub(' ', t)
    t = re.sub(r'^\s*\[\d+\]\s*(?:Q\s*:)?\s*', '', t)
    t = re.sub(r'\brst\b', 'first', t)
    t = re.sub(r'^\s*(?:Q\s*-?\s*)?\d{1,4}\s*\*?\s*[\.\)\-:]\s*', '', t)
    t = re.sub(r'^\s*(?:Q\s*-?\s*)?\d{1,4}\s*\*?\s*[\.\)\-:]\s*', '', t)
    return re.sub(r'\s+', ' ', t).strip(' -•')


for q in raw:
    q['stem'] = clean(q['stem'])
    q['opts'] = {k: clean(v) for k, v in q['opts'].items()}
STOP = set('the a an of to and or in on for with is are was be by at as that this which what who whom how when where why most best first should nurse nurses patient patients client clients following would will most likely does do has have from his her their its it into after before during'.split())


def norm(t):
    return re.sub(r'[^a-z0-9 ]+', ' ', t.lower()).split()


def ok(q):
    st = q['stem']
    if len(q['opts']) < 3 or len(st) < 15 or len(st) > 700 or any(not v for v in q['opts'].values()):
        return False
    latin = len(re.findall(r'[A-Za-z]', st))
    if latin < 0.6 * len(re.sub(r'\s', '', st)):
        return False
    if len(max(q['opts'].values(), key=len)) > 300:
        return False
    return True


qs = [q for q in raw if ok(q)]
print('clean candidates', len(qs), 'of', len(raw))

parent = list(range(len(qs)))


def find(i):
    while parent[i] != i:
        parent[i] = parent[parent[i]]; i = parent[i]
    return i


def union(a, b):
    a, b = find(a), find(b)
    if a != b: parent[b] = a


k1, k2 = {}, {}
for i, q in enumerate(qs):
    w = norm(q['stem'])
    s = ' '.join(w)[:180]
    if len(s) > 25:
        if s in k1: union(k1[s], i)
        else: k1[s] = i
    ow = frozenset(' '.join(norm(v)) for v in q['opts'].values())
    content = sorted({x for x in w if x not in STOP and len(x) > 3}, key=lambda x: (-len(x), x))[:4]
    key = (ow, tuple(sorted(content)))
    if len(content) >= 2:
        if key in k2: union(k2[key], i)
        else: k2[key] = i

# fuzzy pass: block on rare content words, Jaccard on stem tokens + option overlap
df = Counter()
toks = []
for q in qs:
    t = {x for x in norm(q['stem']) if x not in STOP and len(x) > 2}
    toks.append(t); df.update(t)
block = defaultdict(list)
for i, t in enumerate(toks):
    for w in sorted(t, key=lambda x: (df[x], x))[:2]:
        block[w].append(i)
for w, ids in block.items():
    if len(ids) > 400:
        continue
    for a in range(len(ids)):
        ia = ids[a]
        for b in range(a + 1, len(ids)):
            ib = ids[b]
            if find(ia) == find(ib): continue
            A, B = toks[ia], toks[ib]
            if not A or not B: continue
            j = len(A & B) / len(A | B)
            if j >= 0.72:
                oa = {' '.join(norm(v)) for v in qs[ia]['opts'].values()}
                ob = {' '.join(norm(v)) for v in qs[ib]['opts'].values()}
                if len(oa & ob) >= 2 or j >= 0.9:
                    union(ia, ib)

groups = defaultdict(list)
for i in range(len(qs)):
    groups[find(i)].append(i)


def answer_text(q):
    return ' '.join(norm(q['opts'].get(q['ans'], ''))) if q['ans'] else None


out = []
for g in groups.values():
    mem = [qs[i] for i in g]
    votes = Counter(answer_text(q) for q in mem if answer_text(q))
    best = max(mem, key=lambda q: (bool(q['ans']), len(q['opts']) == 4, q['date'], len(q['stem'])))
    ans = None; conflict = False
    if votes:
        top, c = votes.most_common(1)[0]
        conflict = len(votes) > 1 and votes.most_common(2)[1][1] >= c * 0.5
        for k, v in best['opts'].items():
            if ' '.join(norm(v)) == top:
                ans = k
        if ans is None and best['ans']:
            ans = best['ans']
    srcf = sorted({q['f'] for q in mem})
    dates = sorted({q['date'] for q in mem if q['date']})
    out.append(dict(stem=best['stem'], opts=best['opts'], ans=ans, conflict=conflict,
                    times=len(srcf), files=srcf, last_seen=dates[-1] if dates else ''))
json.dump(out, open('dedup.json', 'w'), ensure_ascii=False)
c = Counter(o['times'] for o in out)
print('unique questions', len(out), '| answered', sum(1 for o in out if o['ans']),
      '| answer conflicts', sum(1 for o in out if o['conflict']), '| seen in 3+ files', sum(1 for o in out if o['times'] >= 3))
