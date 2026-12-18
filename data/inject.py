import json,random,re,sys
sys.path.insert(0,'/home/user/mcat-qbank/data')
import bb,cp,ps
P='/home/user/mcat-qbank/index.html'
s=open(P).read()
have=set(re.findall(r"\{id:'(\w+)'",s))
out=[];seen=set()
for sec,pre,L in (('BB','r4b',bb.BB),('CP','r4c',cp.CP),('PS','r4p',ps.PS)):
    rnd=random.Random(pre)
    for i,(topic,cat,q,ch,why) in enumerate(L,1):
        assert len(ch)==4 and len(set(ch))==4,(pre,i,q)
        assert q not in seen,(pre,i);seen.add(q)
        order=list(range(4));rnd.shuffle(order)
        choices=[ch[k] for k in order];ans=order.index(0)
        id=f'{pre}{i:02d}';assert id not in have
        o={'id':id,'section':sec,'topic':topic}
        if cat:o['cat']=cat
        o.update(q=q,choices=choices,answer=ans,why=why);out.append(o)
txt=''.join(json.dumps(o,ensure_ascii=False)+',\n' for o in out)
m=re.search(r"\n\];\n",s[s.index('const SAMPLE=['):])
pos=s.index('const SAMPLE=[')+m.start()+1
assert 'r4b01' not in s
s=s[:pos]+txt+s[pos:]
open(P,'w').write(s)
import collections;print(len(out),collections.Counter(o['answer'] for o in out))
