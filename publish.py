# يجهّز ملفات الموقع الصغيرة (مجلد q/) من questions.json + fixes.json.  شغّله بعد أي تعديل على الأسئلة:  python3 publish.py
# questions.json stays the source (append only, never re-sort: tests are positional). The site only loads q/*.json.
import json, os, re, hashlib, datetime, glob
R = os.path.dirname(os.path.abspath(__file__)); Q = R + '/q'
CH = 500  # questions per file = 25 tests (must be a multiple of 20)
SUBS = [  # official SCFHS blueprint topics; key -> topics.  Keys are stored in users' progress: never rename.
  [('fund', ['Fundamentals of nursing']), ('pharm', ['Pharmacology']), ('assess', ['Physical assessment']), ('prof', ['Professionalism']), ('edu', ['Health Education and Promotion']), ('comm', ['Communication and Information Technology']), ('safe', ['Quality and Safety Management']), ('basic', ['Basic sciences'])],
  [('med', ['Medical nursing']), ('surg', ['Surgical nursing']), ('crit', ['Critical care nursing']), ('psy', ['Mental/psychiatric nursing']), ('com', ['Community nursing'])],
  [('mat', ['Maternity nursing', 'Gynecology']), ('child', ['Neonatal nursing', 'Pediatric medical', 'Pediatric surgical'])],
  [('team', ['Nursing teams and interprofessional relations']), ('res', ['Research and Evidence Based Practice']), ('reso', ['Resources to support patient care']), ('info', ['Nursing informatics']), ('qual', ['Quality and safe patient care'])],
]
qs = json.load(open(R + '/questions.json', encoding='utf-8'))
fx = json.load(open(R + '/fixes.json', encoding='utf-8'))
for q in qs:
    q.update(fx.get(str(q['id']), {}))
    assert len(q['o']) == 4 and 0 <= q['a'] < 4 and q['x'] and q['q'], q['id']
assert len({q['id'] for q in qs}) == len(qs)
json.dump(qs, open(R + '/questions.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

os.makedirs(Q, exist_ok=True); keep = {'meta.json'}
def put(name, obj):
    b = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode(); open(f'{Q}/{name}.json', 'wb').write(b)
    keep.add(name + '.json'); return hashlib.sha1(b).hexdigest()[:8]
def unit(key, a): return dict(n=len(a), c=[put(f'{key}-{k}', a[k * CH:k * CH + CH]) for k in range((len(a) + CH - 1) // CH)])

# questions with 'nb' (batch id, e.g. 2612) stay in their own box per section (unit key n<batch>s<section>), so old tests and users' progress never shift.
sec = [[q for q in qs if q['s'] == s and not q.get('nb')] for s in range(4)]
K = {str(s): unit(str(s), sec[s]) for s in range(4)}
for s, subs in enumerate(SUBS):
    assert {q['t'] for q in sec[s]} == {t for _, ts in subs for t in ts}, 'unknown topic in section %d' % s
    for key, ts in subs: K[key] = unit(key, [q for q in sec[s] if q['t'] in ts])
rep = [q for q in qs if q.get('r') and not q.get('nb')]
news = sorted({q['nb'] for q in qs if q.get('nb')}, reverse=True); nk = {}
for b in news:
    for s in range(4):
        a = [q for q in qs if q.get('nb') == b and q['s'] == s]
        if a: nk[f'n{b}s{s}'] = a; K[f'n{b}s{s}'] = unit(f'n{b}s{s}', a)
meta = dict(n=len(qs), K=K, news=list(nk), subs=[[k for k, _ in x] for x in SUBS], rep=dict(n=len(rep), h=put('rep', rep), s=[sum(1 for q in rep if q.get('s') == i) for i in range(4)]), ids=put('ids', [[q['id'] for q in a] for a in sec + list(nk.values())]))

# daily compilations: days packed into files, whole days only
by = {}
for q in qs:
    if q.get('d'): by.setdefault(q['d'], []).append(q)
packs, cur = [], []
for d in sorted(by):
    if cur and (len(cur) >= 400 or cur[-1]['d'][:7] != d[:7]): packs.append(cur); cur = []
    cur = cur + by[d]
if cur: packs.append(cur)
days = []; ph = []
for i, p in enumerate(packs):
    ph.append(put(f'd-{i}', p)); at = 0
    for d in sorted({q['d'] for q in p}): days.append([d, len(by[d]), i, at]); at += len(by[d])
meta['days'] = days; meta['packs'] = ph

# hospital game: same scenario rules as before.  Daily challenge is fixed ahead per date (days already written are never changed).
kw = re.compile(r'\b(patient|client|nurse|child|mother|woman|man|infant|newborn|toddler|baby)\b', re.I)
pool = [sorted([q for q in a if 90 <= len(q['q'].encode('utf-16-le')) // 2 <= 420 and kw.search(q['q'])], key=lambda q: q['id']) for a in sec]
def h32(t):
    h = 2166136261
    for c in t: h = ((h ^ ord(c)) * 16777619) & 0xffffffff
    return h
meta['game'] = put('game', [q for a in pool for q in sorted(a, key=lambda q: h32('g%d' % q['id']))[:80]])
ORD = [[1, 2, 0], [2, 1, 3], [1, 0, 2], [0, 1, 2], [1, 3, 2], [2, 0, 1], [1, 2, 3]]
qid = {q['id']: q for q in qs}
plan = json.load(open(R + '/daily_plan.json')) if os.path.exists(R + '/daily_plan.json') else {}
t0 = datetime.date.today()
for k in range(-1, 400):
    d = (t0 + datetime.timedelta(k)).isoformat()
    if d not in plan: h = h32('snle' + d); plan[d] = [pool[s][(h >> (i * 3)) % len(pool[s])]['id'] for i, s in enumerate(ORD[h % 7])]
json.dump(plan, open(R + '/daily_plan.json', 'w'), separators=(',', ':'))
mon = {}
for d, ids in plan.items():
    if d >= (t0 - datetime.timedelta(1)).isoformat(): mon.setdefault(d[:7], {})[d] = [qid[i] for i in ids]
meta['dc'] = {m: put('dc-' + m, v) for m, v in sorted(mon.items())}
json.dump(meta, open(Q + '/meta.json', 'w'), separators=(',', ':'))
for f in glob.glob(Q + '/*.json'):
    if os.path.basename(f) not in keep: os.remove(f)
print(len(qs), 'questions |', len(keep), 'files |', {k: v['n'] for k, v in K.items()}, '| rep', len(rep), '| game', [len(p) for p in pool], '| packs', len(packs))
