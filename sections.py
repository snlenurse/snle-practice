import json, re, csv
from collections import Counter
b = json.load(open('SNLE_question_bank.json'))
R = lambda p: re.compile(p, re.I)
F = 'Nursing Fundamentals'; A = 'Adult Nursing'; M = 'Maternal-Child Nursing'; L = 'Nursing Management and Leadership'
rules = {
 'ethics': R(r'\b(ethic\w*|autonomy|beneficence|maleficence|veracity|fidelity|justice|malpractice|negligence|battery|assault|false imprisonment|informed consent|consent|advocacy|accountab\w*|scope of practice|lifelong)\b'),
 'research': R(r'\b(research\w*|hypothes\w*|sampl\w*|variable|validity|reliab\w*|p-value|qualitative|quantitative|phenomenolog\w*|ethnograph\w*|grounded theory|evidence-based|systematic review|meta-analysis|correlation|study design|pico)\b'),
 'informatics': R(r'\b(informatics|electronic (health|record|documentation)|ehr|telehealth|tele\w*nursing|computer|artificial intelligence|\bai\b|password|system is down|downtime)\b'),
 'quality': R(r'\b(incident report|near miss|sentinel|medication error|wrong (medication|patient|dose)|quality (improvement|indicator)|root cause|audit|fall prevention program|patient safety)\b'),
 'teams': R(r'\b(conflict|delegat\w*|leadership style|autocratic|democratic|laissez|transformational|transactional|team\w*|storming|norming|forming|collaborat\w*|sbar|isbar|handover|hand-off|uap|unlicensed|nursing assistant|float)\b'),
 'resources': R(r'\b(staffing|shortage|workload|budget|schedul\w*|assignment|care delivery model|primary nursing|functional nursing|team nursing|total patient care|decentrali\w*|centrali\w*|organizational|empower\w*|supplies)\b'),
 'community': R(r'\b(community|epidemic|endemic|pandemic|prevalence|incidence|primary prevention|secondary prevention|tertiary prevention|home visit|vector|outbreak|herd immunity|hajj|school nurse|mortality rate|screening program|public health)\b'),
 'critical': R(r'\b(icu|intensive care|ventilat\w*|intubat\w*|cardiac arrest|cpr|code blue|defibrillat\w*|ecg|ekg|dysrhythmia|arrhythmia|ventricular|atrial fibrillation|abg|arterial blood gas|acidosis|alkalosis|shock|sepsis|icp|intracranial|gcs|glasgow|burns?\b|trauma|triage|emergency)\b'),
 'surgical': R(r'\b(surg\w*|post-?op\w*|pre-?op\w*|\w*ectomy|\w*otomy|\w*ostomy|\w*plasty|anesthe\w*|pacu|incision|chest tube|drain|fracture|cast|traction|amputat\w*|arthroplasty|wound dehiscence|evisceration)\b'),
 'neonatal': R(r'\b(newborn|neonat\w*|nicu|apgar|meconium|vitamin k|preterm infant|premature infant|phototherapy|hyperbilirubin\w*|heat loss|first (day|hours) of life|fontanel\w*|circumcis\w*|ballard|lga|sga|cord clamp\w*)\b'),
 'gyn': R(r'\b(contracepti\w*|iud|menstrua\w*|menopaus\w*|ovar\w*|pap smear|cervical cancer|breast (cancer|self)|mammogra\w*|endometriosis|infertil\w*|ivf|sexually transmitted|sti\b|gonorrh\w*|chlamydia|syphilis|vulvar|vagin\w* (infection|discharge)|amenorrh\w*|dysmenorrh\w*|hysterectomy|turner)\b'),
 'pedsurg': R(r'\b(cleft|pyloric|hirschsprung|intussusception|tonsillectomy|tracheoesophageal|diaphragmatic hernia|hypospadias|imperforate|myelomeningocele|shunt|appendectomy|club ?foot|ddh)\b'),
 'pharm': R(r'\b(mg|mcg|ml/hr|gtt|tablet\w*|dose|dosage|antidote|side effect|adverse|toxicity|drug|medication\w*|reconstitut\w*)\b'),
 'assess': R(r'\b(assess\w* (technique|finding)|auscultat\w*|palpat\w*|percuss\w*|inspection|heart sound|breath sound|lung sound|murmur|reflex|rinne|weber|snellen|pupil|vital sign|pulse|blood pressure|temperature|respiratory rate|cranial nerve)\b'),
 'educ': R(r'\b(teach\w*|educat\w*|health promotion|lifestyle|discharge instruction)\b'),
 'comm': R(r'\b(therapeutic communication|communicat\w*|interpreter|best response|respond)\b'),
 'basic': R(r'\b(anatomy|physiology|hormone|produced by|secreted|electrolyte|normal (value|range)|ph of|oxygen carrier|erythrocyte|chamber)\b'),
}
def has(k, t): return bool(rules[k].search(t))
def place(q):
    t = q['question'] + ' ' + ' '.join(q['options']); s = q['section']
    if s == 'Management & Leadership':
        if has('research', t): return L, 'Research and Evidence Based Practice'
        if has('informatics', t): return L, 'Nursing informatics'
        if has('ethics', t): return F, 'Professionalism'
        if has('quality', t): return L, 'Quality and safe patient care'
        if has('resources', t): return L, 'Resources to support patient care'
        return L, 'Nursing teams and interprofessional relations'
    if s == 'Mental Health': return A, 'Mental/psychiatric nursing'
    if s == 'Pediatrics':
        if has('neonatal', t): return M, 'Neonatal nursing'
        if has('pedsurg', t) or has('surgical', q['question']): return M, 'Pediatric surgical'
        return M, 'Pediatric medical'
    if s == "Women's Health":
        if has('neonatal', q['question']): return M, 'Neonatal nursing'
        if has('gyn', t): return M, 'Gynecology'
        return M, 'Maternity nursing'
    if s == 'Pharmacology': return F, 'Pharmacology'
    if has('community', t): return A, 'Community nursing'
    if s == 'Fundamentals':
        if has('ethics', t): return F, 'Professionalism'
        if has('quality', t): return F, 'Quality and Safety Management'
        if has('informatics', t): return F, 'Communication and Information Technology'
        if has('assess', t): return F, 'Physical assessment'
        if has('educ', t): return F, 'Health Education and Promotion'
        if has('comm', t): return F, 'Communication and Information Technology'
        if has('basic', t): return F, 'Basic sciences'
        return F, 'Fundamentals of nursing'
    if has('critical', t): return A, 'Critical care nursing'
    if has('surgical', t): return A, 'Surgical nursing'
    return A, 'Medical nursing'
order = [F, A, M, L]
for q in b:
    q['section'], q['subsection'] = place(q)
    q['question_display'] = ('⭐ ' if q['repeated'] else '') + q['question']
b.sort(key=lambda q: (order.index(q['section']), q['subsection'], -q['times_seen']))
for n, q in enumerate(b, 1): q['id'] = n
json.dump(b, open('SNLE_question_bank.json', 'w'), ensure_ascii=False, indent=1)
with open('SNLE_question_bank.csv', 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f)
    w.writerow(['ID', 'Section', 'Subsection', 'Question', 'A', 'B', 'C', 'D', 'E', 'Answer', 'Repeated', 'Times seen', 'Last seen', 'Needs review'])
    for q in b:
        op = q['options'] + [''] * (5 - len(q['options']))
        w.writerow([q['id'], q['section'], q['subsection'], q['question_display'], *op[:5],
                    'ABCDE'[q['answer']] if q['answer'] is not None else '', '⭐' if q['repeated'] else '',
                    q['times_seen'], q['last_seen'], '; '.join(q['needs_review'])])
c = Counter((q['section'], q['subsection']) for q in b); cs = Counter(q['section'] for q in b)
cr = Counter(q['section'] for q in b if not q['needs_review'])
for s in order:
    print(f'{s}: {cs[s]} (ready {cr[s]})')
    for (ss, sub), n in sorted(c.items()):
        if ss == s: print(f'   {sub}: {n}')
