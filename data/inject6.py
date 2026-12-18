import json,random,re,sys,importlib
sys.path.insert(0,'/home/user/mcat-qbank/data')
P='/home/user/mcat-qbank/index.html'
s=open(P,encoding='utf8').read()
SEC={'BIO':'BB','BC':'BB','GC':'CP','OC':'CP','PHY':'CP','CARS':'CARS'}
rows='';consts='';cnt={};allq=set(re.findall(r'"q": "(.*?)"',s))
for name in sys.argv[1:]:
    assert f'"id": "r6{name}01"' not in s,name
    m=importlib.import_module(name);rnd=random.Random('r6'+name);seen=set();pas=getattr(m,'PAS',{})
    for k,t in pas.items(): consts+=f'const P6{name}{k}='+json.dumps(t,ensure_ascii=False)+';\n'
    for i,t in enumerate(m.Q,1):
        topic,cat,lvl,q,ch,why,ex=t[:7];pk=t[7] if len(t)>7 else None
        assert len(ch)==4 and len(set(ch))==4 and len(ex)==4,(name,i,q)
        assert lvl in (1,2,3) and q not in seen;seen.add(q)
        o=list(range(4));rnd.shuffle(o)
        obj={'id':f'r6{name}{i:02d}','section':SEC[m.SUBJ],'subj':m.SUBJ,'topic':topic,'cat':cat,'lvl':lvl,'q':q,'choices':[ch[k] for k in o],'answer':o.index(0),'why':why,'ex':[ex[k] for k in o]}
        r=json.dumps(obj,ensure_ascii=False)
        if pk: assert pk in pas,(name,i,pk); r=r[:-1]+f',"passage":P6{name}{pk}}}'
        rows+=r+',\n';cnt[name]=i
a=s.index('const SAMPLE=[');s=s[:a]+consts+s[a:]
a=s.index('const SAMPLE=[');mm=re.search(r"\n\];\n",s[a:]);pos=a+mm.start()+1
s=s[:pos]+rows+s[pos:]
open(P,'w',encoding='utf8').write(s);print(cnt,sum(cnt.values()))
