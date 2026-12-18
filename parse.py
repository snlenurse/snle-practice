import json, re, html as H

files = json.load(open('files.json'))
QRE = re.compile(r'^\s*\[?(?:Q(?:uestion)?\s*)?(\d{1,3})\s*\*?\s*[\.\):\-\]]\s*(?:Q\s*:\s*)?(.*)$', re.I)
ORE = re.compile(r'^\s*(?:[•▪\-]\s*)?[\(\[]?([A-Ea-e])\s*[\.\)\-:\]]\s*(.+)$')
ARE = re.compile(r'^\s*(?:✅\s*)?(?:correct\s*answer|answer|ans|key)\s*[:;\(\-]?\s*(.*)$', re.I)
KEYRE = re.compile(r'^\s*(\d{1,3})\s*[\.\)\-:]\s*([A-Ea-e])\s*$')
DATE = re.compile(r'(\d{1,2})[-_ ]+(\d{1,2})[-_ ]+(20\d\d)')
SPLIT = re.compile(r'\s(?=[B-E][\.\)]\s)')
MARK = re.compile(r'[✅✔✓■☑]')
DASH = re.compile(r'^\s*[-–•▪]\s+(.+)$')


def date_of(name):
    m = DATE.search(name)
    if m:
        d, mo, y = m.groups()
        if y == '2016' or y == '2015':
            y = '2026' if y == '2016' else '2025'
        return f'{y}-{int(mo):02d}-{int(d):02d}'
    return ''


def letter_from(text, opts):
    t = text.strip()
    m = re.match(r'^\(?([A-Ea-e])\b[\.\):]?', t)
    if m and (len(t) <= 2 or not t[1:2].isalpha()):
        return m.group(1).upper()
    low = re.sub(r'\W+', ' ', t.lower()).strip()
    if not low:
        return None
    for k, v in opts.items():
        vv = re.sub(r'\W+', ' ', v.lower()).strip()
        if vv and (low.startswith(vv[:40]) or vv.startswith(low[:40])):
            return k
    return None


SEP = re.compile(r'^\s*(?:Q-\s*(\d+)\b.*|Question\s*#\s*(\d+)|(\d{1,3})\s*\.?)\s*$', re.I)
SKIP = re.compile(r'^\s*(\(?explanation|rationale|verification|explan|note|tip|why|clinical rationale|snle|smart review|core concept|page|\d+\s*$|https?:|t\.me)', re.I)


def parse_text(lines, fi, auto=False):
    qs, cur, prev, keys = [], None, 0, {}
    state = None  # stem/opts/after

    def close():
        if cur and cur['stem'].strip():
            qs.append(cur)

    for raw in lines:
        line = raw.strip().replace('\f', '')
        if not line:
            continue
        km = KEYRE.match(line)
        if km and state != 'stem':
            n = int(km.group(1))
            if cur is None or state == 'after' or n <= prev:
                keys.setdefault(n, km.group(2).upper())
                continue
        if MARK.search(line) and len(MARK.sub('', line).strip(' "')) == 0:
            if cur and cur['opts'] and not cur['ans']:
                cur['ans'] = max(cur['opts'])
            continue
        dm = DASH.match(line)
        if dm and cur and state in ('stem', 'opts') and not ORE.match(line) and len(cur['opts']) < 5:
            L = chr(65 + len(cur['opts'])); t = dm.group(1)
            if MARK.search(t):
                cur['ans'] = cur['ans'] or L; t = MARK.sub('', t)
            cur['opts'][L] = t.strip(); state = 'opts'
            continue
        sm = SEP.match(line)
        if sm:
            n = int(next(g for g in sm.groups() if g))
            if (n == prev + 1 or n == 1 or prev == 0) and (cur is None or state != 'stem' or not cur['stem']):
                close(); cur = dict(f=fi, n=n, stem='', opts={}, ans=None, ans_text='', note=''); prev = n; state = 'stem'
                continue
        om0 = ORE.match(line)
        if om0 and MARK.search(line) and state in ('stem', None, 'after') or (om0 and MARK.search(line) and cur and om0.group(1).upper() in cur['opts']):
            L = om0.group(1).upper(); txt = MARK.sub('', om0.group(2)).strip()
            for q in qs + ([cur] if cur else []):
                if not q['ans'] and q['opts'] and L not in q['opts']:
                    q['opts'][L] = txt; q['ans'] = L; break
            continue
        if auto and state in (None, 'after') and not SKIP.match(line) and not ORE.match(line) and not ARE.match(line) \
                and not re.search(r'[\u0600-\u06FF]', line) and len(line.split()) >= 4 and not line.startswith('('):
            close(); prev += 1
            cur = dict(f=fi, n=prev, stem=line, opts={}, ans=None, ans_text='', note=''); state = 'stem'
            continue
        if auto and state == 'opts' and len(cur['opts']) >= 4 and not ARE.match(line) and not ORE.match(line) \
                and not SKIP.match(line) and not re.search(r'[\u0600-\u06FF]', line) and len(line.split()) >= 6:
            close(); prev += 1
            cur = dict(f=fi, n=prev, stem=line, opts={}, ans=None, ans_text='', note=''); state = 'stem'
            continue
        qm = QRE.match(line)
        if qm:
            n = int(qm.group(1)); rest = qm.group(2)
            ok = (n == 1) or (prev < n <= prev + 3) or (prev == 0 and n <= 3)
            if re.match(r'^\d{1,2}[-/]\d{2,4}', rest) or re.match(r'^\d', rest):
                ok = False
            if ok and (state in (None, 'opts', 'after') or (state == 'stem' and n == prev + 1 and len(cur['stem']) > 30 and cur['opts'])):
                close()
                cur = dict(f=fi, n=n, stem=rest, opts={}, ans=None, ans_text='', note='')
                prev = n; state = 'stem'
                continue
        if cur is None:
            continue
        am = ARE.match(line)
        if am and state in ('opts', 'stem', 'after') and cur['opts']:
            t = am.group(1)
            L = letter_from(t, cur['opts'])
            if L and not cur['ans']:
                cur['ans'] = L
            cur['ans_text'] = cur['ans_text'] or t
            state = 'after'
            continue
        om = ORE.match(line)
        if om and state in ('stem', 'opts'):
            L = om.group(1).upper(); txt = om.group(2)
            expected = chr(ord('A') + len(cur['opts']))
            if L == expected or (L in 'ABCDE' and L not in cur['opts'] and L > max(cur['opts'] or ['@'])):
                parts = SPLIT.split(txt)
                for j, p in enumerate(parts):
                    LL = L if j == 0 else p[0]
                    pt = p if j == 0 else p[2:].strip()
                    if MARK.search(pt):
                        cur['ans'] = cur['ans'] or LL
                        pt = MARK.sub('', pt).strip()
                    cur['opts'][LL] = pt.strip()
                state = 'opts'
                continue
        if state == 'stem':
            cur['stem'] += ' ' + line
        elif state == 'opts':
            last = max(cur['opts'])
            if re.search(r'[\u0600-\u06FF]', line) and not re.search(r'[A-Za-z]{4}', line):
                cur['note'] += ' ' + line; state = 'after'
            elif len(cur['opts'][last]) < 160:
                cur['opts'][last] += ' ' + line
            else:
                state = 'after'
        else:
            cur['note'] += ' ' + line
    close()
    for q in qs:
        if not q['ans'] and q['n'] in keys and q['f'] == fi:
            q['ans'] = keys[q['n']]
    return qs


def parse_html(src, fi):
    qs = []
    for m in re.finditer(r'question:\s*"((?:[^"\\]|\\.)*)",\s*options:\s*\[(.*?)\],\s*(?:correct|correctIndex):\s*(\d)', src, re.S):
        opts = re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(2))
        od = {}
        for i, o in enumerate(opts):
            od[chr(65 + i)] = re.sub(r'^[a-dA-D]\.\s*', '', o)
        qs.append(dict(f=fi, n=len(qs) + 1, stem=m.group(1), opts=od, ans=chr(65 + int(m.group(3))), ans_text='', note=''))
    return qs


allq = []
for x in files:
    fi = x['i']; src = open(f"txt/{fi:03d}.txt", errors='ignore').read()
    if x['name'].endswith('.html'):
        qs = parse_html(src, fi)
    else:
        qs = parse_text(src.splitlines(), fi)
        qa = parse_text(src.splitlines(), fi, auto=True)
        g = lambda L: sum(1 for q in L if len(q['opts']) >= 3)
        if g(qa) > g(qs) * 1.15:
            qs = qa
    d = date_of(x['name'])
    for q in qs:
        q['date'] = d
        q['stem'] = re.sub(r'\s+', ' ', q['stem']).strip()
        q['opts'] = {k: re.sub(r'\s+', ' ', v).strip() for k, v in q['opts'].items()}
    x['nq'] = len(qs); x['nans'] = sum(1 for q in qs if q['ans'])
    allq += qs
json.dump(files, open('files.json', 'w'), ensure_ascii=False, indent=0)
with open('raw.jsonl', 'w') as f:
    for q in allq:
        f.write(json.dumps(q, ensure_ascii=False) + '\n')
good = [q for q in allq if len(q['opts']) >= 2]
print('parsed', len(allq), '| with >=2 opts', len(good), '| with answer', sum(1 for q in good if q['ans']), '| 4 opts', sum(1 for q in good if len(q['opts']) == 4))
zero = [x for x in files if x['nq'] < 5 and not x['img']]
print('text files with <5 qs:', len(zero))
for x in zero: print('  ', x['pages'], x['words'], x['nq'], x['name'][:70])
