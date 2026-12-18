import json,random,re,sys
sys.path.insert(0,'/home/user/mcat-qbank/data')
import cars
P='/home/user/mcat-qbank/index.html'
s=open(P).read();assert 'const CARS2' not in s
consts=''.join(f"const {n}=`{p}`;\n" for n,t,p,qs in cars.P)
assert all('`' not in p and '${' not in p for n,t,p,qs in cars.P)
rows=''
for n,t,p,qs in cars.P:
    rnd=random.Random(n)
    for i,(cat,q,ch,why) in enumerate(qs,1):
        assert len(set(ch))==4
        o=list(range(4));rnd.shuffle(o)
        rows+='{id:%s,section:"CARS",topic:%s,cat:%s,passage:%s,q:%s,choices:%s,answer:%d,why:%s},\n'%(json.dumps(f'r4{n.lower()}{i}'),json.dumps(t),json.dumps(cat),n,json.dumps(q,ensure_ascii=False),json.dumps([ch[k] for k in o],ensure_ascii=False),o.index(0),json.dumps(why,ensure_ascii=False))
s=s.replace('const SAMPLE=[\n',consts+'const SAMPLE=[\n',1)
m=re.search(r"\n\];\n",s[s.index('const SAMPLE=['):]);pos=s.index('const SAMPLE=[')+m.start()+1
s=s[:pos]+rows+s[pos:]
open(P,'w').write(s);print(len(rows.splitlines()))
