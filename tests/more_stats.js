// Stats: the retention table, reviews by stage, difficulty and stability, and answers changed before submitting.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));
const chk=(n,c,got)=>{if(!c)fail.push(n+(got===undefined?'':': '+JSON.stringify(got)))},ready=g=>g.waitForFunction(()=>typeof loaded!=='undefined'&&loaded),ev=(f,a)=>p.evaluate(f,a);
await p.goto(url);await ready(p);
// where the right and the wrong choices are on screen for the question in front
const spot=()=>ev(()=>{const Q=ui.quiz,id=Q.ids[Q.i],q=byId(id),o=order(Q,q),r=o.indexOf(q.answer),w=[0,1,2,3].filter(i=>i!==r);return {r,w,idx:o}});
const click=i=>p.locator('.choice').nth(i).click(),key=i=>p.keyboard.press('qwer'[i]),last=()=>ev(()=>S.hist.at(-1));
const send=async()=>{await p.keyboard.press('s');await p.keyboard.press('Enter')},onward=()=>p.keyboard.press('Enter'),blur=()=>ev(()=>document.activeElement?.blur());
await ev(()=>{S=blank();ui.tab='today';startQuiz(SAMPLE.filter(q=>!q.passage&&!q.card).slice(0,6).map(q=>q.id),'T')});
let s=await spot();await click(s.w[0]);await click(s.r);await blur();await send();let e=await last();
chk('clicks: wrong then right keeps the first pick',e.length===11&&e[9]===s.idx[s.r]&&e[10]===s.idx[s.w[0]],e);await onward();
s=await spot();await key(s.r);await key(s.w[0]);await send();e=await last();chk('keys: right then wrong',e.length===11&&e[10]===s.idx[s.r]&&e[9]===s.idx[s.w[0]],e);await onward();
s=await spot();await key(s.w[0]);await key(s.w[1]);await send();e=await last();chk('wrong to wrong',e.length===11&&e[10]===s.idx[s.w[0]],e);await onward();
s=await spot();await key(s.w[0]);await key(s.r);await key(s.w[0]);await send();e=await last();chk('back to the first pick is no change',e.length===10,e);await onward();
s=await spot();await key(s.r);await send();await ev(()=>undo());await blur();await key(s.w[0]);await send();e=await last();chk('a change after Undo, the answer seen, is not counted',e.length===10,e);
await ev(()=>{ui.quiz=null;startSim(SAMPLE.find(q=>q.id==='bb01').section)});s=await spot();await click(s.w[0]);await click(s.r);await blur();await ev(()=>simFinish());
e=await ev(()=>S.hist.findLast(x=>!x[8]));chk('simulation keeps it too',e.length===11&&e[10]===s.idx[s.w[0]],e);
const tiles=()=>ev(()=>{ui.quiz=null;ui.tab='stats';ui.sv='accuracy';ui.ssj='';render();return [...document.querySelectorAll('[data-changes] .tile b')].map(x=>+x.textContent)});
let t=await tiles();chk('tiles: wrong to right, right to wrong, wrong to wrong',t.join()==='2,1,1',t);
// kept through a reload, a load, a merge and the full backup on another computer
const changed=g=>g.evaluate(()=>S.hist.filter(x=>x.length===11).map(x=>x[10]).join()),was=await changed(p);
await ev(()=>save(true));await p.reload();await ready(p);chk('reload',await changed(p)===was,await changed(p));
chk('load and merge',await ev(w=>[load(JSON.parse(JSON.stringify(S))),merge(blank(),S),merge(S,blank())].every(x=>x.hist.filter(e=>e.length===11).map(e=>e[10]).join()===w),was));
const full=await ev(()=>window.__full()),c=await b.newContext(),o=await c.newPage();o.on('pageerror',x=>errs.push(String(x)));await o.goto(url);await ready(o);await o.evaluate(x=>importText(x),full);chk('another computer',await changed(o)===was);await c.close();
// retention: [days ago, right, gap, first time, left blank]
await ev(()=>{S=blank();const now=Math.round(Date.now()/1e3),add=(id,[d,ok,gap,first=0,blank_=0])=>S.hist.push([now-d*86400,id,ok,100,'',gap,first,3,...(blank_?[1]:[])]);
  const bc=SAMPLE.filter(q=>subjOf(q)==='BC').map(q=>q.id);[[400,1,2],[200,1,30],[20,0,20],[5,1,21],[1,1,1],[0,1,5],[0,0,40],[0,1,0,1],[0,0,9,0,1],[0,0,0]].forEach((x,i)=>add(bc[i],x));
  add(SAMPLE.find(q=>subjOf(q)==='PSY').id,[0,0,3,1]);S.log[day()-400]={done:1,ok:1,new:0};ui.tab='stats';ui.sv='reviews';ui.sr='7';ui.ssj=subjOf(byId('bb01'));render()});
const table=()=>ev(()=>[...document.querySelectorAll('[data-retention] tr')].slice(1).map(r=>[...r.cells].map(c=>c.innerText.replace(/\s+/g,' ').trim()).join('|')));
const want=['Today|100% 1|0% 1|50% 2','Yesterday|100% 1|–|100% 1','Last 7 days|100% 2|50% 2|75% 4','Last month|67% 3|50% 2|60% 5','Last year|67% 3|67% 3|67% 6','All time|75% 4|67% 3|71% 7'];
let r=await table();chk('retention, whatever the range',r.join(';')===want.join(';'),r);
await ev(()=>{const e=S.hist.find(x=>x[1]===SAMPLE.filter(q=>subjOf(q)==='BC')[5].id);S.hist.push([e[0]+1,e[1],0,9,'',14,0,0]);render()});r=await table();chk('a second answer the same day is not a memory test',r.join(';')===want.join(';'),r);
await ev(()=>{S.hist.pop();render()});
const psy=await ev(()=>{ui.ssj='PSY';render();return document.querySelector('[data-retention]').innerText});chk('retention follows the subject',!psy.includes('%'),psy);
const stages=()=>ev(()=>{const f=[...document.querySelectorAll('.plot')].find(x=>x.querySelector('.area').getAttribute('aria-label').startsWith('Reviews over time by stage'));
  return [...f.querySelectorAll('tr')].slice(1).reduce((a,tr)=>a.map((v,i)=>v+ +tr.cells[i+1].textContent),[0,0,0,0])});
await ev(()=>{ui.ssj='';ui.sr='all';render()});let v=await stages();chk('reviews by stage add up',v.join()==='2,2,3,3',v);
await ev(()=>{ui.sr='7';render()});v=await stages();chk('and follow the range',v.join()==='2,2,1,2',v);
v=await ev(()=>{S=blank();const id=SAMPLE.map(q=>q.id),a=(k,fs,fd,more)=>S.answers[id[k]]={right:1,wrong:0,ivl:3,due:day()+3,fs,fd,...more};
  a(0,2,1);a(1,10,5.4);a(2,40,5.6);a(3,100,10);a(4,500,10);a(5,500,10,{fin:true});S.susp[id[6]]=true;a(6,500,10);ui.tab='stats';ui.sv='cards';render();
  return [...document.querySelectorAll('.plot table')].map(t=>[...t.rows].slice(1).map(r=>+r.cells[1].textContent).join())});
chk('difficulty and stability',v.join(';')==='1,0,0,0,1,1,0,0,0,2;1,1,1,1,1',v);
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
