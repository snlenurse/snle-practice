# Appends solved questions from batches/solve/out/*.txt to the END of questions.json (so existing tests and progress don't shift).
# Re-runnable: questions already in questions.json are replaced in place, new ones appended.  Usage: python3 batches/solve/merge.py
import json, os, csv, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H))
sys.path.insert(0, H); import check
check.W = H + '/'; check.items = {t['id']: t for t in json.load(open(H + '/items.json'))}
bank = {int(r['ID']): r for r in csv.DictReader(open(R + '/data/SNLE_question_bank.csv', encoding='utf-8-sig'))}
qp = R + '/questions.json'; qs = json.load(open(qp, encoding='utf-8')); idx = {q['id']: n for n, q in enumerate(qs)}
add = rep = 0; status = {}
for f in sorted(os.listdir(H + '/out')):
    res, err = check.parse(f[:-4])
    if err: print('SKIP', f, err); continue
    for i, v in res.items():
        status[i] = v['st']
        if v['st'] != 'S': continue
        b = bank[i]
        o = dict(id=i, s=v['s'], t=v['t'], q=v['q'], o=v['o'], a=v['a'], x=v['x'], xa=v['xa'], qa=v['qa'])
        if b['Last seen']: o['d'] = b['Last seen']
        if b['Repeated'] == 'yes': o['r'] = 1
        if v['w']: o['w'] = 1
        if i in idx: qs[idx[i]] = o; rep += 1
        else: idx[i] = len(qs); qs.append(o); add += 1
json.dump(qs, open(qp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(status, open(H + '/status.json', 'w'))
from collections import Counter
print('added', add, 'replaced', rep, '| total questions', len(qs), '| status', Counter(status.values()))
