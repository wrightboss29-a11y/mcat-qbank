// Data safety: nothing the user did may be lost or become unreadable. Round trips, corruption, wiped storage,
// destructive actions, and account sync between devices (with the real 256 KB per-document limit).
const {chromium}=require('playwright');const URL=require('./lib/serve');
(async()=>{const b=await chromium.launch(),errs=[],fail=[],R={};const chk=(n,c)=>{if(!c)fail.push(n)};
const open=async(ctx,init)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e)));if(init)await init(p);await p.goto(URL);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForFunction(()=>document.querySelector('#app').children.length>0);await p.waitForTimeout(150);return p};
const fill=p=>p.evaluate(()=>{const q=SAMPLE.filter(x=>!x.card);for(let i=0;i<60;i++)grade(q[i],i%4!==0,3000,'gus'[i%3]);S.notes[q[1].id]='my note';S.flags[q[2].id]=true;addTag(q[3].id,'mine');S.susp[q[4].id]=true;S.bury[q[5].id]=day()+1;S.opt={ret:.85};S.exam='2027-01-15';S.perDay=15;
  S.exams.push({id:'e1',name:'PE1',date:'2026-12-12',s:{CP:125,CARS:124,BB:126,PS:127},total:502});S.cars.push({d:'2026-12-20',t:[60,70,80],c:[5,4,6],n:[6,6,6]});S.time[day()]=900;
  importText(JSON.stringify([{section:'BB',topic:'Mine',q:'My own question?',choices:['a','b','c','d'],answer:1,why:'w'},{front:'f',back:'b'}]));save();render()}); // a screen is always drawn after a change, which is when old notes are filed for review
const state=p=>p.evaluate(()=>{const o={...S};delete o.ts;delete o.time;return JSON.stringify(o)});
const fresh=()=>b.newContext();
// 1. everything survives a reload, including fields a newer version might add
let ctx=await fresh(),p=await open(ctx);await fill(p);await p.evaluate(()=>{S.fromTheFuture={a:1};save()});
const s0=await state(p);await p.waitForTimeout(700);await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(200);chk('round trip',await state(p)===s0);chk('unknown field kept',await p.evaluate(()=>S.fromTheFuture&&S.fromTheFuture.a===1));
// 2. damaged or wiped browser storage is recovered from the second copy, and the damaged text is kept
const bad={garbage:'\u0000\u0001not json',truncated:'{"answers":{"bb01":{"ivl":3',nul:'null',array:'[]',wrongType:'{"v":2,"ts":9e15,"answers":"x","custom":5}',number:'7'};
for(const[n,v]of Object.entries(bad)){await p.evaluate(v=>{removeEventListener('pagehide',flush);S.__x=0;delete S.__x;localStorage.setItem('mcatqb',v)},v);
  await p.evaluate(()=>{window.__noflush=1;save=()=>{};keep=()=>{}});await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(250);
  const got=await p.evaluate(()=>[Object.keys(S.answers).length,S.custom.length,S.notes[SAMPLE.filter(x=>!x.card)[1].id]]);chk('recovers from '+n,got[0]===60&&got[1]===2&&got[2]==='my note')}
chk('damaged data kept',await p.evaluate(()=>autoBaks().some(x=>x.kind==='rescue')));
await p.evaluate(()=>{save=()=>{};keep=()=>{};localStorage.removeItem('mcatqb')});await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(250);chk('recovers after storage wiped',await p.evaluate(()=>Object.keys(S.answers).length===60));
// 3. one damaged number does not cost the rest of the history
R.repair=await p.evaluate(()=>{const n=load({answers:{a:{ivl:'x',ease:null,right:2,wrong:'y',due:5,conf:{zz:[1],s:[1,2]}},b:null,c:7},hist:[[1,'a',1,2,'s',1,0],['bad','a',1,2,'s',1,0],5],notes:{a:5,b:'ok'}});return [n.answers,n.hist.length,n.notes]});
chk('repairs values',R.repair[0].a.ivl===1&&R.repair[0].a.wrong===0&&R.repair[0].a.right===2&&Object.keys(R.repair[0]).length===1&&R.repair[1]===1&&R.repair[2].b==='ok');
// 4. destructive actions can be undone from Bank
await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(250);chk('cars sessions kept',await p.evaluate(()=>S.cars.length===1&&S.exams.length===1&&S.custom.length===2));const before=await p.evaluate(()=>JSON.stringify(S.answers));
await p.click('role=tab[name^="Bank"]');await p.click('button:has-text("Reset progress")');await p.click('button:has-text("Click again to erase")');
chk('reset clears',await p.evaluate(()=>!Object.keys(S.answers).length));await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);chk('reset stays after reload',await p.evaluate(()=>!Object.keys(S.answers).length));
await p.click('role=tab[name^="Bank"]');await p.click('button:has-text("Restore safety copy: before reset")');await p.click('button:has-text("Click again to replace")');
chk('reset undone',await p.evaluate(()=>JSON.stringify(S.answers))===before);
chk('empty backup refused',await p.evaluate(()=>/nothing was changed/.test(importText('{"answers":{}}'))&&Object.keys(S.answers).length===60));
await p.evaluate(()=>bulk(Object.keys(S.answers),'forget'));chk('forget has a safety copy',await p.evaluate(()=>autoBaks().some(x=>x.kind==='safety'&&/forget/.test(x.why)&&x.n===60)));
await ctx.close();
// 5. random damage never crashes the app
ctx=await fresh();p=await open(ctx);await fill(p);
R.fuzz=await p.evaluate(()=>{const good=JSON.stringify(S);let seed=3,n=0;const rnd=k=>(seed=(seed*1103515245+12345)&0x7fffffff)%k,junk=[null,1,-1,'x',[],{},true,[null],{a:null},1e308];
  const walk=(o,d)=>{for(const k of Object.keys(o)){if(rnd(12)===0)o[k]=junk[rnd(junk.length)];else if(o[k]&&typeof o[k]==='object'&&d<3)walk(o[k],d+1)}};
  const errs=[];for(let i=0;i<300;i++){const v=JSON.parse(good);walk(v,0);try{S=load(v);ui.quiz=null;ui.br=null;for(const t of ['today','practice','saved','plan','stats','browse','exams','bank']){ui.tab=t;render()}todayQueue();n++}catch(e){errs.push(e.message)}}
  S=load(JSON.parse(good));return [n,[...new Set(errs)].slice(0,5)]});
chk('fuzzed state always renders',R.fuzz[0]===300);await ctx.close();
// 6. account sync between devices
const store=new Map();let failReads=false,writes=0;
const cloudInit=async page=>{await page.exposeFunction('dbOp',(op,path,data)=>{if(op==='get'){if(failReads)throw new Error('offline');return store.has(path)?store.get(path):null}
    if(op==='del'){store.delete(path);return}if(data.length>262144)throw new Error('document too large');writes++;store.set(path,data)});
  await page.addInitScript(()=>{const doc=path=>({get:async()=>{const t=await dbOp('get',path);return {exists:t!=null,data:()=>t==null?undefined:JSON.parse(t)}},set:o=>dbOp('set',path,JSON.stringify(o)),delete:()=>dbOp('del',path)});
    window.claude={use:async n=>n==='db'?{collection:c=>({doc:d=>doc(c+'/'+d)})}:n==='user'?{id:async()=>'u1'}:null}})};
const man=()=>JSON.parse(store.get('data/users/u1/state'));const wait=p=>p.evaluate(async()=>{clearTimeout(dbT);await push();while(pushing)await new Promise(r=>setTimeout(r,50));return sync});
const A=await fresh(),a=await open(A,cloudInit);await a.waitForTimeout(400);await fill(a);
// big history: far past the single-document limit
await a.evaluate(()=>{for(let i=0;i<15000;i++)S.hist.push([1700000000+i,'h'+(i%900),i%2,400,'s',3,0]);S.hist=S.hist.slice(-15000);for(let i=0;i<1100;i++)S.notes['n'+i]=Math.random().toString(36).repeat(20);save()});
R.sizeKB=await a.evaluate(()=>Math.round(JSON.stringify(S).length/1024));chk('big state syncs',await wait(a)==='account');chk('state is larger than one document',R.sizeKB>500);
const B=await fresh(),c=await open(B,cloudInit);await c.waitForTimeout(1200);chk('new device gets everything',await state(c)===await state(a));
// both change offline from each other: neither loses work
const ids=await a.evaluate(()=>SAMPLE.filter(x=>!x.card).slice(100,102).map(x=>x.id));
await a.evaluate(id=>{grade(byId(id),true,1000,'s');S.notes.fromA='A'},ids[0]);await wait(a);
await c.evaluate(id=>{grade(byId(id),true,1000,'s');S.notes.fromB='B';save()},ids[1]);await wait(c);await wait(a);
for(const[n,pg]of[['A',a],['B',c]])chk('merge keeps both on '+n,await pg.evaluate(i=>!!S.answers[i[0]]&&!!S.answers[i[1]]&&S.notes.fromA==='A'&&S.notes.fromB==='B',ids));
// two devices writing at the same instant: the second write has not seen the first, so it is merged, not adopted
const snap=new Map(store);await a.evaluate(()=>{S.notes.raceA='1';save()});await wait(a);
store.clear();for(const[k,v]of snap)store.set(k,v); // c reads the account as it was before a wrote
await c.evaluate(()=>{S.notes.raceB='1';save()});await wait(c);await wait(a);await wait(c);
for(const[n,pg]of[['A',a],['B',c]])chk('race keeps both on '+n,await pg.evaluate(()=>S.notes.raceA==='1'&&S.notes.raceB==='1'));
// an idle device never pushes its old copy over newer work
const ts=man().ts;await c.evaluate(()=>{S.time[day()]=(S.time[day()]||0)+30;save()});await wait(c);chk('time ticks do not move the clock',man().ts===ts);
await a.evaluate(()=>{S.notes.later='x';save()});await wait(a);await c.evaluate(()=>flush());await wait(c);chk('idle device adopts, never overwrites',await c.evaluate(()=>S.notes.later==='x')&&man().ts>ts);
// a deletion made on one device is not brought back by an idle one
await a.evaluate(()=>{delete S.notes.fromA;save()});await wait(a);await wait(c);chk('deletion propagates',await c.evaluate(()=>!('fromA'in S.notes)));
// unreadable account: nothing is written over it
const w0=writes;failReads=true;await a.evaluate(()=>{S.notes.offline='1';save()});chk('offline says device only',await wait(a)==='device');chk('nothing written while unreadable',writes===w0);
failReads=false;chk('syncs again when back',await wait(a)==='account');
// damaged newest version in the account: the previous one is used
const m=man();store.set('data/users/u1/state-'+m.gen+'-0',JSON.stringify({d:'broken'}));
const D=await fresh(),d=await open(D,cloudInit);await d.waitForTimeout(1500);chk('previous version used when newest is damaged',await d.evaluate(()=>Object.keys(S.answers).length>=60));
// format written by earlier versions is still read
store.clear();store.set('data/users/u1/state',JSON.stringify({ts:5,json:JSON.stringify({ts:5,answers:{bb01:{ivl:3,ease:2.5,right:1,wrong:0,ms:0,due:1}},notes:{},custom:[]})}));
const E=await fresh(),e=await open(E,cloudInit);await e.waitForTimeout(600);chk('legacy account copy read',await e.evaluate(()=>!!S.answers.bb01));
// a reset reaches the other device and the old copy does not return
await wait(e);const F=await fresh(),f=await open(F,cloudInit);await f.waitForTimeout(600);await f.click('role=tab[name^="Bank"]');await f.click('button:has-text("Reset progress")');await f.click('button:has-text("Click again to erase")');await wait(f);await wait(e);
chk('reset propagates',await e.evaluate(()=>!Object.keys(S.answers).length));chk('other device keeps a safety copy',await e.evaluate(()=>autoBaks().some(x=>x.kind==='safety'&&x.n===1)));
// 7. a long random session on every tab, then a reload: state is identical and still readable
ctx=await fresh();p=await open(ctx);p.on('dialog',d=>d.dismiss().catch(()=>{}));await fill(p);let seed=5;const rnd=n=>(seed=(seed*1103515245+12345)&0x7fffffff)%n;
for(let i=0;i<1500;i++){if(rnd(4)===0){await p.keyboard.press(['1','2','3','g','u','s','Enter','f','a','ArrowRight','Escape'][rnd(11)]);continue}
  const els=await p.$$('button:not([disabled]),.choice,[role=tab],input[type=checkbox]');if(!els.length)continue;await els[rnd(els.length)].click({timeout:500}).catch(()=>{});
  if(rnd(20)===0){const sels=await p.$$('select');if(sels.length){const x=sels[rnd(sels.length)],v=await x.evaluate(e=>[...e.options].map(o=>o.value));await x.selectOption(v[rnd(v.length)],{timeout:500}).catch(()=>{})}}}
await p.evaluate(()=>{ui.quiz=null;render();save()});const s1=await state(p);await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);chk('state identical after random session and reload',await state(p)===s1);
chk('no page errors',!errs.length);
console.log(JSON.stringify({ok:!fail.length,fail,R:{sizeKB:R.sizeKB,fuzz:R.fuzz},errs:errs.slice(0,5)}));await b.close();process.exit(fail.length?1:0)})();
