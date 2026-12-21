import csv,json,re,collections
R='/home/claude/snle-practice/'
r=list(csv.DictReader(open(R+'data/SNLE_question_bank.csv',encoding='utf-8-sig')))
nr=[x for x in r if x['Needs review']]
q={x['id']:x for x in json.load(open(R+'questions.json'))}
sim={x['id']:x for x in json.load(open('/home/claude/work/solve/sim.json'))}
J=[r'⭐',r'\ufe0f',r'[☑✅✔️⸻]',r'\(?\bGHAITH PDF p\.?\s*\d+\)?',r'^\s*Question\s*\d+\s*',r'^\s*Q\s*\d+[\.\):]\s*',
   r'\s*(Correct\s*)?Answer\s*[:\-]\s*[A-E]?\b.*$',r'\s*Rationale\s*:.*$',r'\s*Explanation\s*:.*$',r'\s+\d{1,3}\.\s*$',r'\s*[A-E]\s*$(?<=\s[A-E])']
def cl(s,opt=False):
  s=s or ''
  for p in J[:-1] if not opt else J[:2]+J[2:3]+J[6:10]:
    s=re.sub(p,'',s,flags=re.I)
  return re.sub(r'\s+',' ',s).strip(' -–•:')
stats=collections.Counter(); items=[]
for x in nr:
  i=int(x['ID']); st=cl(x['Question']); op=[cl(x[k],True) for k in 'ABCDE' if x[k].strip()]
  op=[o for o in op if o and o not in('…','...')]
  s=sim[i]
  if s['sim']>=0.6: stats['dup_auto']+=1; continue
  if len(st)<8 or len(op)<3 or len(set(o.lower() for o in op))<3: stats['junk']+=1; continue
  it=dict(id=i,sec=x['Section'],q=st,o=op)
  if x['Answer']: it['k']=x['Answer']
  if 'disagree' in x['Needs review']: it['dis']=1
  if s['sim']>=0.3:
    m=q[s['match']]; it['m']=[m['id'],m['q'][:110],m['o'][m['a']][:50]]
  items.append(it)
order=['Nursing Fundamentals','Pharmacology','Medical-Surgical','Mental Health',"Women's Health",'Pediatrics','Management & Leadership']
items.sort(key=lambda t:(order.index(t['sec']) if t['sec'] in order else 9,t['id']))
print(stats,len(items),collections.Counter(t['sec'] for t in items))
N=40
for b in range(0,len(items),N):
  with open(f'/home/claude/work/solve/in/{b//N:03d}.txt','w') as f:
    for t in items[b:b+N]:
      f.write(f"#{t['id']} [{t['sec'][:6]}]{' K='+t['k'] if 'k' in t else ''}{' DIS' if 'dis' in t else ''}\n{t['q']}\n")
      for L,o in zip('ABCDE',t['o']): f.write(f"  {L}) {o}\n")
      if 'm' in t: f.write(f"  ~site {t['m'][0]}: {t['m'][1]} => {t['m'][2]}\n")
json.dump(items,open('/home/claude/work/solve/items.json','w'),ensure_ascii=False)
print((len(items)+N-1)//N,'batches')
