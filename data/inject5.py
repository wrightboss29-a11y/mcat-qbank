import json,random,re,sys,importlib
sys.path.insert(0,'/home/user/mcat-qbank/data')
P='/home/user/mcat-qbank/index.html'
s=open(P).read();assert 'r5oc01' not in s
SEC={'BIO':'BB','BC':'BB','GC':'CP','OC':'CP','PHY':'CP','PSY':'PS','SOC':'PS'}
rows='';cnt={}
for name in ['oc','genchem','bc','biology','phy','psy','soc']:
    m=importlib.import_module(name);rnd=random.Random('r5'+name);seen=set()
    for i,(topic,cat,lvl,q,ch,why,ex) in enumerate(m.Q,1):
        assert len(ch)==4 and len(set(ch))==4 and len(ex)==4,(name,i,q)
        assert lvl in (1,2,3) and q not in seen;seen.add(q)
        o=list(range(4));rnd.shuffle(o)
        obj={'id':f'r5{name[:3] if name=="genchem" else name}{i:02d}','section':SEC[m.SUBJ],'subj':m.SUBJ,'topic':topic,'cat':cat,'lvl':lvl,'q':q,'choices':[ch[k] for k in o],'answer':o.index(0),'why':why,'ex':[ex[k] for k in o]}
        rows+=json.dumps(obj,ensure_ascii=False)+',\n';cnt[name]=i
mm=re.search(r"\n\];\n",s[s.index('const SAMPLE=['):]);pos=s.index('const SAMPLE=[')+mm.start()+1
s=s[:pos]+rows+s[pos:]
open(P,'w').write(s);print(cnt,sum(cnt.values()))
