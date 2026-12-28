// Stats page: review history is recorded, survives reload, undo removes it, and every section renders.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),c=await b.newContext(),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);const out={};
out.rec=await p.evaluate(()=>{S.hist=[];startQuiz(['bb01','bb02','bb03'],'T');const Q=ui.quiz;
  for(const ok of [true,false]){const q=byId(Q.ids[Q.i]);Q.picked=ok?q.answer:(q.answer+1)%4;Q.conf=ok?'s':'u';submit();if(Q.i<Q.ids.length-1&&!ok&&0)next();next()}
  return [S.hist.length,S.hist[0].length,S.hist[0][2],S.hist[0][6]]});
out.undo=await p.evaluate(()=>{const Q=ui.quiz;const before=S.hist.length;const q=byId(Q.ids[Q.i]);Q.picked=q.answer;Q.conf='s';submit();const mid=S.hist.length;undo();return [before,mid,S.hist.length]});
// pretend 3 days of past activity and app time
await p.evaluate(()=>{const d=day();for(let i=1;i<=3;i++){S.log[d-i*2]={done:10*i,ok:8*i,new:2};S.time[d-i*2]=600*i}S.time[d]=300;
  S.hist.push([Math.round(Date.now()/1e3)-86400*2,'bb04',1,200,'s',30,0],[Math.round(Date.now()/1e3)-86400*2,'bb05',0,150,'u',5,0]);save();ui.quiz=null;ui.tab='stats';render()});
const txt=await p.evaluate(()=>STAT_TABS.map(([k])=>{ui.sv=k;render();return document.body.innerText}).join('\n'));
out.sections=['Today','Answers per day','Minutes in the app per day','Calendar','How often you remember it','Your cards','Intervals','Reviews due in the next 30 days','Time of day','History','By subject','By AAMC content category','Do you really know it?','Road to your exam','Copy history as CSV'].filter(s=>!txt.includes(s));
out.tiles=['Done today','Days studied','Longest streak','Mature (21 days or more)'].filter(s=>!txt.includes(s));
for(const r of ['90 days','1 year','All time','30 days']){await p.click('role=button[name="'+r+'"]')}
out.ranges=await p.evaluate(()=>[ui.sr,document.querySelectorAll('.plot').length,document.querySelectorAll('.heat i').length]);
// persistence: reload keeps history, time and log
await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);
out.persist=await p.evaluate(()=>[S.hist.length>=4,Object.keys(S.time).length,Object.keys(S.log).length>=4]);
// active-time tracker adds time while the page is active
out.timer=await p.evaluate(async()=>{const d=day(),b=S.time[d]||0;lastIn=Date.now();await new Promise(r=>setTimeout(r,5600));return S.time[d]-b});
// old state (no hist/time) and junk entries load
out.old=await p.evaluate(()=>{const s=load({answers:{},hist:[1,[1],[1,'a',1,1,'',1,0]],time:5});return [Array.isArray(s.hist),s.hist.length,typeof s.time]});
// cap
out.cap=await p.evaluate(()=>{S.hist=[];for(let i=0;i<HIST_MAX+50;i++)S.hist.push([1,'x',1,1,'',1,0]);startQuiz(['bb01'],'T');const Q=ui.quiz;Q.picked=1;Q.conf='s';submit();return S.hist.length});
out.errs=errs;console.log(JSON.stringify(out));await b.close()})();
