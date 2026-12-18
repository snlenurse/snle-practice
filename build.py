import json, re, csv
from collections import Counter

files = {x['i']: x for x in json.load(open('files.json'))}
d = json.load(open('dedup.json'))

KW = {
 'Pediatrics': r'\b(child|children|infant|toddler|newborn|neonat\w*|baby|pediatric|preschool\w*|school-age|adolescent|teen\w*|kawasaki|hirschsprung|intussusception|pyloric|cleft|tetralogy|croup|epiglottitis|wilms|phenylketonuria|pku|kwashiorkor|marasmus|vaccin\w* schedule|apgar|erikson|piaget|nicu|month-old|year-old (boy|girl)|\d+-year-old child|sids|bronchiolitis|rsv|hydrocephalus|spina bifida|cerebral palsy|down syndrome|ortolani|barlow|ddh|circumcis\w*|hypospadias|imperforate)\b',
 "Women's Health": r'\b(pregnan\w*|gestation\w*|labor|labour|delivery|postpartum|antepartum|prenatal|antenatal|fetal|fetus|uterus|uterine|placenta\w*|cervix|cervical dilat\w*|lochia|fundal|fundus|breastfeed\w*|lactat\w*|mastitis|contracepti\w*|iud|menstrua\w*|menopaus\w*|ovar\w*|preeclampsia|eclampsia|gtpal|gravida|para\b|primigravida|multigravida|episiotomy|oxytocin|rhogam|amniotic|abortion|miscarriage|ectopic|hcg|trimester|pap smear|vulvar|vagina\w*|obstetric\w*|midwi\w*|ivf|infertil\w*|mammogra\w*)\b',
 'Mental Health': r'\b(schizophreni\w*|psych\w*|depress\w*|bipolar|mania|manic|anxiety|panic|phobia|obsessive|ocd|ptsd|delusion\w*|hallucinat\w*|suicid\w*|lithium|antidepressant|ssri|maoi|tricyclic|haloperidol|antipsychotic|neuroleptic|dementia|alzheimer|delirium|autism|adhd|anorexia|bulimia|substance|alcohol withdrawal|defense mechanism|denial|projection|splitting|therapeutic communication|ect\b|electroconvulsive|personality disorder|borderline|echolalia|clang|flight of ideas|grief|kubler|dissociative|somatic)\b',
 'Management & Leadership': r'\b(leader\w*|manag\w*|delegat\w*|head nurse|charge nurse|conflict|staff\w*|autocratic|democratic|laissez|transformational|transactional|bureaucratic|budget|quality improvement|incident report|sbar|isbar|accountab\w*|ethic\w*|autonomy|beneficence|maleficence|justice|veracity|fidelity|confidential\w*|privacy|hipaa|informed consent|malpractice|negligence|battery|assault|false imprisonment|research\w*|hypothes\w*|sampling|variable|validity|reliab\w*|p-value|qualitative|quantitative|phenomenolog\w*|ethnograph\w*|grounded theory|evidence-based|systematic review|meta-analysis|informatics|electronic health|telehealth|team\w* development|storming|forming|norming|tuckman|change theory|lewin|prioriti\w* .* assign|float nurse|uap|unlicensed|nursing assistant|organizational|decentrali\w*|centrali\w*|empower\w*|lifelong learning|accreditation|policy|policies)\b',
 'Pharmacology': r'\b(mg|mcg|ml/hr|gtt|drops? per minute|dose|dosage|tablet\w*|medication\w*|drug\w*|antidote|naloxone|digoxin|warfarin|heparin|insulin|furosemide|lasix|antibiotic\w*|penicillin|vancomycin|aminoglycoside|tetracycline|morphine|opioid|benzodiazepine|beta.?blocker|ace inhibitor|statin|nitroglycerin|potassium chloride|magnesium sulfate|side effect|adverse effect|toxicity|contraindicated drug|reconstitut\w*|infusion rate|flow rate)\b',
 'Fundamentals': r'\b(vital signs?|blood pressure measure\w*|pulse|temperature|hand hygiene|hand washing|isolation|precaution\w*|ppe|infection control|sterile|aseptic|bed bath|hygiene|position\w*|body mechanics|fall\w*|restraint\w*|pressure (ulcer|injury)|braden|wound|dressing|catheter\w*|ngt|nasogastric|enema|bowel|urine specimen|documentation|nursing process|nursing diagnosis|assessment|maslow|communication|teaching|vaccine storage|prevention|community|screening|epidemic|endemic|pandemic|immuni\w*|tuberculosis|tb\b|cpr|bls|oxygen|suction\w*|ambulat\w*|crutch\w*|cane|walker|range of motion|nutrition|diet|feeding)\b',
}
ORDER = ['Pediatrics', "Women's Health", 'Mental Health', 'Management & Leadership', 'Pharmacology', 'Fundamentals']


def classify(q):
    t = (q['stem'] + ' ' + ' '.join(q['opts'].values())).lower()
    st = q['stem'].lower()
    score = {}
    for k, r in KW.items():
        score[k] = len(re.findall(r, st)) * 2 + len(re.findall(r, t))
    if score['Pharmacology'] and re.search(r'\b(calculat\w*|how many (ml|tablets|mg)|gtt|ml/hr|available)\b', st):
        return 'Pharmacology'
    best = max(ORDER, key=lambda k: (score[k], -ORDER.index(k)))
    return best if score[best] >= 2 else 'Medical-Surgical'


out = []
for o in d:
    o['section'] = classify(o)
    o['needs_review'] = []
    if not o['ans']: o['needs_review'].append('no answer')
    if o['conflict']: o['needs_review'].append('sources disagree on answer')
    if len(o['opts']) != 4: o['needs_review'].append(f"{len(o['opts'])} options")
    out.append(o)

secs = ['Fundamentals', 'Pharmacology', 'Medical-Surgical', 'Mental Health', "Women's Health", 'Pediatrics', 'Management & Leadership']
out.sort(key=lambda o: (secs.index(o['section']), -o['times'], o['stem']))
bank = []
for n, o in enumerate(out, 1):
    bank.append(dict(id=n, section=o['section'], question=o['stem'],
                     options=[o['opts'].get(k, '') for k in sorted(o['opts'])],
                     answer=sorted(o['opts']).index(o['ans']) if o['ans'] and o['ans'] in o['opts'] else None,
                     repeated=o['times'] >= 3, times_seen=o['times'], last_seen=o['last_seen'],
                     needs_review=o['needs_review'], rationale=None, arabic=None,
                     sources=[files[f]['name'] for f in o['files']][:5]))
json.dump(bank, open('/home/claude/bank/SNLE_question_bank.json', 'w'), ensure_ascii=False, indent=1)

with open('/home/claude/bank/SNLE_question_bank.csv', 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f)
    w.writerow(['ID', 'Section', 'Question', 'A', 'B', 'C', 'D', 'E', 'Answer', 'Times seen', 'Repeated', 'Last seen', 'Needs review'])
    for b in bank:
        op = b['options'] + [''] * (5 - len(b['options']))
        w.writerow([b['id'], b['section'], b['question'], *op[:5],
                    'ABCDE'[b['answer']] if b['answer'] is not None else '', b['times_seen'],
                    'yes' if b['repeated'] else '', b['last_seen'], '; '.join(b['needs_review'])])

c = Counter(b['section'] for b in bank)
ready = [b for b in bank if not b['needs_review']]
cr = Counter(b['section'] for b in ready)
print('total', len(bank), '| ready (answer, 4 options, no conflict)', len(ready))
for s in secs: print(f'  {s:25s} {c[s]:6d}  ready {cr[s]:6d}')
print('repeated (3+ files)', sum(b['repeated'] for b in bank))
