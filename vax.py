# يجهّز vax.json (جدول التطعيمات + أسئلتها) من questions.json. الأسئلة الأصلية تبقى مكانها.  python3 vax.py
import json, re, os
R = os.path.dirname(os.path.abspath(__file__))
P = re.compile(r'vaccin|immuni[sz]ation|\bBCG\b|\bMMR\b|\bDTaP\b|\bTdap\b|\bDPT\b|\bDTP\b|\bOPV\b|\bIPV\b|\bHPV\b|\bMCV4\b|\bHib\b', re.I)
# أسئلة إجابتها أو خياراتها تتعارض مع الجدول: موقوفة لين تنراجع
HOLD = {18383, 12099, 12105, 20000, 1559, 10139, 20273, 19546, 18744}
# فيها كلمة تطعيم بس مو عن التطعيمات
OUT = {355,367,671,2471,2614,2643,615,616,6711,8163,10463,10555,19591,11049,19598,18811,19062,19981,20400,20776,19827,20206,7758,2985,3003,11698,3214,3981,18685,
       19361,19621,19641,19642,22653,10141,6495,6483,6598,7863,19851,20235,6535,6515,6717,6725,6336,6376,8446,3937,2823,6351,18994,12018,6323,6659,6371,9936,19360}
N = {'BCG': 'الدرن (السل)', 'Hepatitis B': 'الالتهاب الكبدي (ب)', 'IPV': 'شلل الأطفال المعطل (إبرة)', 'OPV': 'شلل الأطفال الفموي (نقط)', 'DTaP': 'الثلاثي البكتيري: الدفتيريا والكزاز والسعال الديكي',
     'Hib': 'المستدمية النزلية', 'PCV': 'البكتيريا العقدية الرئوية', 'Rota': 'فيروس الروتا', 'Measles': 'الحصبة المفرد', 'MCV4': 'الحمى الشوكية الرباعي', 'MMR': 'الثلاثي الفيروسي: الحصبة والنكاف والحصبة الألمانية',
     'Varicella': 'الجديري المائي', 'Hepatitis A': 'الالتهاب الكبدي (أ)', 'Tdap': 'الثلاثي البكتيري (جرعة منشطة)', 'HPV': 'فيروس الورم الحليمي (للبنات)'}
A = [('At birth', 'عند الولادة', 'Hepatitis B'), ('2 months', 'عمر شهرين', 'IPV,DTaP,Hepatitis B,Hib,PCV,Rota'), ('4 months', 'عمر 4 شهور', 'IPV,DTaP,Hepatitis B,Hib,PCV,Rota'),
     ('6 months', 'عمر 6 شهور', 'BCG,OPV,IPV,DTaP,Hepatitis B,Hib,PCV,Rota'), ('9 months', 'عمر 9 شهور', 'Measles,MCV4'), ('12 months', 'عمر 12 شهر', 'OPV,MMR,PCV,MCV4'),
     ('18 months', 'عمر 18 شهر', 'OPV,DTaP,Hib,MMR,Varicella,Hepatitis A'), ('24 months', 'عمر 24 شهر', 'Hepatitis A'), ('4-6 years', 'دخول أول ابتدائي', 'OPV,DTaP,MMR,Varicella'),
     ('11 years', 'عمر 11 سنة', 'Tdap,HPV'), ('12 years', 'عمر 12 سنة', 'HPV'), ('18 years', 'عمر 18 سنة', 'MCV4')]
S = [('hajj', '🕋', 'Hajj vaccines', 'تطعيمات الحج', r'hajj|pilgrim'),
     ('safe', '⚠️', 'Contraindications & storage', 'الموانع والحفظ', r'contraindicat|steroid|prednis|temperature|stor(ed|age)|live (attenuated )?vaccine|NOT (be exposed|receive)|suppress|potency|effectiveness|cold chain|antibiotic allergy|recurrent wheez'),
     ('care', '💬', 'Side effects & teaching', 'الأعراض الجانبية والتثقيف', r'side effect|reaction|fever|swelling|refus|hesitan|misinform|typically leave|complication|redness|\bcare for her baby|benefits|main effect|describe it|diarrhea'),
     ('sched', '📅', 'Schedule by age', 'التطعيم حسب العمر', r'immunization schedule|vaccine schedule|vaccination schedule|well-child|the schedule|(at|protects?) .*12 months|\bmonths?\b|\d+-month|at birth|first dose|when (is|should)|years of age|12 years'),
     ('adult', '👵', 'Adults, elderly & HPV', 'تطعيمات الكبار وكبار السن', r'elder|older|adult|HPV|papilloma|pregnan|diabet|\d\d-year|age 65|over 65|cervical'),
     ('tb', '🫁', 'BCG & TB', 'الدرن', r'BCG|tubercul|\bTB\b'),
     ('com', '🛡️', 'Immunity & community', 'المناعة والوقاية بالمجتمع', r'immunity|mortality|deaths|graph|chart|community|prevention|outbreak|campaign|nurses receive|global'),
     ('mix', '💉', 'Vaccine types & routes', 'أنواع التطعيمات وطريقة إعطائها', r'.')]
qs = json.load(open(R + '/questions.json', encoding='utf-8'))
pool, seen = [], set()
for q in qs:
    if q['id'] in OUT | HOLD or not (P.search(q['q']) or P.search(q['o'][q['a']])): continue
    pool.append(q)
pool.sort(key=lambda q: (-(q.get('r') or 0), -min(len(q['q']), 260), q['id']))
sets, cap = {k[0]: [] for k in S}, {}
stop = re.compile(r'\b(vaccin\w*|prevention|level|of|the|and|then|at|birth|months?|by|a|it|is|to|for|mass|national|campaign|program|administer|give|recommended|age|years?|route|in|outer|upper|arm|aspect|conjugate|quadrivalent|acwy|menacwy)\b|[^a-z0-9]')
for q in pool:
    k = next(s[0] for s in S if re.search(s[4], q['q'], re.I))
    a = ''.join(sorted(stop.sub(' ', q['o'][q['a']].lower()).split()))
    if cap.get((k, a), 0) >= 3: continue   # نفس الفكرة: 3 أسئلة بالكثير
    cap[k, a] = cap.get((k, a), 0) + 1; sets[k].append(q)
out = dict(names=N, ages=[[e, a, v.split(',')] for e, a, v in A], sets=[dict(k=s[0], e=s[1], en=s[2], ar=s[3], qs=sorted(sets[s[0]], key=lambda q: q['id'])) for s in S])
order = ['sched', 'mix', 'care', 'safe', 'tb', 'adult', 'com', 'hajj']; out['sets'].sort(key=lambda s: order.index(s['k']))
T = []   # كل قسم يتقسم اختبارات من 20 سؤال تقريبًا
for x in out['sets']:
    n = max(1, round(len(x['qs']) / 20)); L = len(x['qs'])
    for i in range(n): T.append({**x, 'en': x['en'] + (f' {i + 1}' if n > 1 else ''), 'ar': x['ar'] + (f' {i + 1}' if n > 1 else ''), 'qs': x['qs'][L * i // n:L * (i + 1) // n]})
out['sets'] = T
json.dump(out, open(R + '/vax.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__':
    print(len(pool), 'pool'); 
    for s in out['sets']: print(s['k'], len(s['qs']))
