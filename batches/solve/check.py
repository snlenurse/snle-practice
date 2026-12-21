import sys,json,re,glob,os
import os
W=os.path.dirname(os.path.abspath(__file__))+'/'
items={t['id']:t for t in json.load(open(W+'items.json'))}
TOP={'F0':(0,'Basic sciences'),'F1':(0,'Communication and Information Technology'),'F2':(0,'Fundamentals of nursing'),'F3':(0,'Health Education and Promotion'),'F4':(0,'Pharmacology'),'F5':(0,'Physical assessment'),'F6':(0,'Professionalism'),'F7':(0,'Quality and Safety Management'),
'A0':(1,'Community nursing'),'A1':(1,'Critical care nursing'),'A2':(1,'Medical nursing'),'A3':(1,'Mental/psychiatric nursing'),'A4':(1,'Surgical nursing'),
'M0':(2,'Gynecology'),'M1':(2,'Maternity nursing'),'M2':(2,'Neonatal nursing'),'M3':(2,'Pediatric medical'),'M4':(2,'Pediatric surgical'),
'L0':(3,'Nursing informatics'),'L1':(3,'Nursing teams and interprofessional relations'),'L2':(3,'Quality and safe patient care'),'L3':(3,'Research and Evidence Based Practice'),'L4':(3,'Resources to support patient care')}
ar=re.compile('[\u0600-\u06FF]')
def parse(b):
  ids=[int(l[1:].split()[0]) for l in open(f'{W}in/{b}.txt') if l.startswith('#')]
  res={};err=[]
  for n,l in enumerate(open(f'{W}out/{b}.txt',encoding='utf-8')):
    l=l.rstrip('\n')
    if not l.strip(): continue
    p=l.split('\t'); i=int(p[0])
    if p[1] in('D','X'): res[i]={'st':p[1]}; continue
    if len(p)!=9: err.append((i,'fields',len(p))); continue
    _,T,A,w,qq,oo,x,xa,qa=p
    it=items[i]; o=it['o'] if oo=='-' else oo.split(';;')
    qs=it['q'] if qq=='-' else qq
    if T not in TOP: err.append((i,'topic',T))
    if len(o)!=4: err.append((i,'opts',len(o)))
    if A not in 'ABCD' or len(A)!=1: err.append((i,'ans',A))
    if not ar.search(xa) or not ar.search(qa): err.append((i,'arabic'))
    s,t=TOP.get(T,(0,''))
    res[i]=dict(st='S',s=s,t=t,q=qs,o=o,a='ABCD'.index(A) if A in 'ABCD' else 0,x=x,xa=xa,qa=qa,w=int(w))
  miss=set(ids)-set(res); extra=set(res)-set(ids)
  if miss: err.append(('missing',sorted(miss)))
  if extra: err.append(('extra',sorted(extra)))
  return res,err
if __name__=='__main__':
  for b in sys.argv[1:]:
    res,err=parse(b); c={}
    for v in res.values(): c[v['st']]=c.get(v['st'],0)+1
    print(b,c,err or 'OK')
