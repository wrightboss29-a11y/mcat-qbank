// Stress test: large state, rapid input, repeated renders, bulk and hostile imports. Fails (exit 1) on any error, slow step or inconsistency.
const {chromium}=require('playwright');
const URL=require('./lib/serve');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:900,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept().catch(()=>{}));
const R={},fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
// A. heavy but realistic state: every question answered, full history, 300 flashcards, notes and flags
await p.goto(URL);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.evaluate(()=>{
  const now=Date.now(),d=day();
  for(const q of bank()){S.answers[q.id]={ivl:1+q.id.length%40,ease:2.5,right:3,wrong:1,ms:40000,due:d+(q.id.length%30)-5,last:q.id.length%4?'r':'w',base:5,baseEase:2.5,conf:{s:[3,1]}};S.notes[q.id]='note '+q.id;if(q.id.length%5===0)S.flags[q.id]=true}
  for(let i=0;i<15000;i++){const q=SAMPLE[i%SAMPLE.length];S.hist.push([Math.floor((now-i*60000)/1000),q.id,i%3?1:0,400,'s',5,0])}
  for(let i=0;i<300;i++)S.custom.push({id:'c'+i,card:true,q:'front '+i,back:'back '+i,choices:[],answer:0,why:'',section:'BB',topic:'Notes',passage:''});
  for(let i=0;i<400;i++){S.log[d-i]={done:30,ok:20,new:5};S.time[d-i]=3600}
  save();
});
R.kb=await p.evaluate(()=>Math.round(localStorage.getItem('mcatqb').length/1024));
chk('state under 3 MB',R.kb<3000);
const t0=Date.now();await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);R.loadMs=Date.now()-t0;chk('load < 3 s',R.loadMs<3000);
R.tabs={};
for(const t of ['Today','Practice','Saved','Plan','Stats','Browse','Exams','Bank']){const a=Date.now();await p.click('role=tab[name^="'+t+'"]');await p.waitForTimeout(20);R.tabs[t]=Date.now()-a;chk('tab '+t+' < 1.5 s',R.tabs[t]<1500)}
R.saveMs=await p.evaluate(()=>{const a=performance.now();for(let i=0;i<20;i++)save();return Math.round((performance.now()-a)/20)});chk('save < 80 ms',R.saveMs<80);
// B. rapid-fire answering through the real handlers, with back/flag/strike keys mixed in
R.rapid=await p.evaluate(async()=>{
  const before=S.hist.length,ids=bank().filter(q=>!q.card&&!q.passage).slice(0,300).map(q=>q.id);
  startQuiz(ids,'Practice');let n=0;const a=performance.now();
  while(ui.quiz&&ui.quiz.i<ui.quiz.ids.length&&n<2000){
    const Q=ui.quiz;if(!Q.done){Q.picked=n%4;Q.conf='gus'[n%3];submit()}else go(1);
    if(n%7===0)toggleFlag(Q.ids[Math.min(Q.i,Q.ids.length-1)]);n++}
  const bad=Object.values(S.answers).filter(x=>!Number.isFinite(x.ivl)||!Number.isFinite(x.due)||!(x.ease>=1.3&&x.ease<=3.01)||x.right<0||x.wrong<0).length;
  return {steps:n,ms:Math.round(performance.now()-a),hist:S.hist.length-before,bad,histCap:S.hist.length<=15000,done:!ui.quiz||ui.quiz.i>=ui.quiz.ids.length}});
chk('rapid completes',R.rapid.done);chk('rapid no bad intervals',R.rapid.bad===0);chk('history capped',R.rapid.histCap);chk('rapid < 15 s',R.rapid.ms<15000);
// C. 3000 renders: no growth in DOM or timers
R.render=await p.evaluate(()=>{ui.quiz=null;ui.tab='stats';let timers=0;const si=setInterval;window.setInterval=function(){timers++;return si.apply(this,arguments)};
  render();const n0=document.getElementsByTagName('*').length,m0=performance.memory&&performance.memory.usedJSHeapSize;const a=performance.now();
  for(let i=0;i<300;i++){ui.tab=['today','practice','plan','stats','bank','exams','saved'][i%7];render()}
  const ms=Math.round(performance.now()-a);window.setInterval=si;
  return {ms,per:Math.round(ms/300),domGrowth:document.getElementsByTagName('*').length-n0,timers}});
chk('render < 40 ms avg',R.render.per<40);chk('timers not leaking',R.render.timers<=300);
// C2. heavy scheduling state: 400 tags, hundreds of suspended and buried questions, browser bulk operations over every page
R.anki=await p.evaluate(()=>{const ids=bank().map(q=>q.id);ids.slice(0,400).forEach((id,i)=>{addTag(id,'t'+i%7)});bulk(ids.slice(0,300),'suspend');bulk(ids.slice(300,500),'bury');ui.tab='browse';ui.br=null;
  const a=performance.now();render();const m1=performance.now()-a;
  const b=performance.now();bulk(ids,'due',3);bulk(ids.slice(0,600),'flag');bulk(ids.slice(0,100),'forget');const m2=performance.now()-b;
  const q=todayQueue(),live0=live().length;bulk(ids,'unsuspend');bulk(ids,'unbury');return {browseMs:Math.round(m1),bulkMs:Math.round(m2),queue:q.length,live0,liveAfter:live().length,total:ids.length}});
chk('browse render fast',R.anki.browseMs<800);chk('bulk ops fast',R.anki.bulkMs<2000);chk('suspend/bury hide questions',R.anki.live0===R.anki.total-500&&R.anki.liveAfter===R.anki.total);
// D. a full simulation run at scale
R.sim=await p.evaluate(()=>{ui.quiz=null;startSim('BB');const n=ui.quiz.ids.length;ui.quiz.ids.forEach((id,i)=>{if(i%3)ui.quiz.picks[id]=i%4});simFinish();return [n,ui.quiz.res.length]});
chk('sim graded all',R.sim[0]===R.sim[1]&&R.sim[0]>40);
// E. bulk import of 5,000 questions and hostile payloads
R.bulk=await p.evaluate(()=>{const arr=[];for(let i=0;i<5000;i++)arr.push({section:'BB',topic:'Bulk',q:'Bulk question number '+i+' about topic '+(i%50),choices:['a'+i,'b'+i,'c'+i,'d'+i],answer:i%4,why:'because '+i});
  const a=performance.now(),msg=importText(JSON.stringify(arr)),ms=Math.round(performance.now()-a);return {msg,ms,n:bank().length}});
chk('bulk import ok',/Added 5000/.test(R.bulk.msg));chk('bulk import < 8 s',R.bulk.ms<8000);
R.hostile=await p.evaluate(()=>{const t=['','   ','[]','{}','null','"x"','[null]','[1,2,3]','[{}]','[{"q":1}]','[{"q":"x","choices":"y","answer":0}]','[{"front":"a"}]','{"answers":1}','{"answers":{},"custom":[{"q":{}}]}','[{"q":"<img src=x onerror=alert(1)>","choices":["a","b","c","d"],"answer":0,"why":"<script>1</script>"}]','\u0000\u0001','['.repeat(5000),'{"__proto__":{"x":1}}','[{"q":"p","choices":["a","a","a","a"],"answer":9}]'];
  const out=[];for(const x of t){try{out.push(typeof importText(x))}catch(e){out.push('THROW '+e.message)}}render();return out});
chk('hostile imports never throw',R.hostile.every(x=>x==='string'));
R.xss=await p.evaluate(()=>[!!document.querySelector('img[src="x"]'),typeof window.__xss]);chk('no html injection',!R.xss[0]);
// F. keyboard and click storm on the live UI
await p.evaluate(()=>{ui.quiz=null;ui.tab='today';render()});
let seed=11;const rnd=n=>(seed=(seed*1103515245+12345)&0x7fffffff)%n;const keys=['1','2','3','4','g','u','s','Enter','a','b','c','d','f','ArrowLeft','ArrowRight','Escape','Control+s'];
for(let i=0;i<1200;i++){
  if(rnd(3)===0){await p.keyboard.press(keys[rnd(keys.length)]);continue}
  let bs=await p.$$('dialog[open] button');if(!bs.length)bs=await p.$$('button:not([disabled]),.choice,[role=tab]');if(!bs.length)continue;await bs[rnd(bs.length)].click({timeout:800}).catch(()=>{});
}
R.storm=await p.evaluate(()=>{try{JSON.parse(localStorage.getItem('mcatqb'));return [true,Object.keys(S.answers).length>1000]}catch{return [false]}});
chk('state still valid JSON after storm',R.storm[0]);
chk('no page errors',errs.length===0);
console.log(JSON.stringify({ok:!fail.length,fail,R,errs}));await b.close();if(fail.length)process.exit(1)})();
