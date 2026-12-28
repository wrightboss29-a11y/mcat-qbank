// Screens with real data on them: nothing runs off the side, today is in view, and keyboard focus stays put after a redraw.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),errs=[],fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
for(const w of [320,380,768,1280]){const p=await b.newPage({viewport:{width:w,height:800}});p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.evaluate(()=>{const Q=SAMPLE.filter(q=>!q.card);for(let i=0;i<60;i++){grade(Q[i],i%3>0,900,'s');if(i<8)setNote(Q[i].id,'note '+i);if(i%4===0)S.flags[Q[i].id]=true;S.answers[Q[i].id].due=day()-2+i%6}
  for(let i=0;i<4;i++)S.exams.push({id:'e'+i,name:'AAMC Practice Exam '+(i+1),date:'2026-12-0'+(i+1),s:{CP:124+i,CARS:123,BB:125,PS:126},total:498+i});for(let d=0;d<190;d+=3)S.log[day()-d]={done:9,ok:6,new:2,cards:9};S.exam='2027-01-29'});
for(const t of ['today','subjects','practice','saved','notes','plan','stats','browse','exams','bank','settings'])for(const v of t==='stats'?['overview','accuracy','reviews','habits']:['']){const o=await p.evaluate(([t,v])=>{ui.tab=t;ui.sv=v;ui.br=null;render();if(t==='browse'){ui.br.info=ui.br.shown[0];render()}return document.documentElement.scrollWidth-innerWidth},[t,v]);if(o>1)fail.push(w+' '+t+' '+v+' '+o);
  if(v==='habits')chk(w+' today is in view in the calendar',await p.evaluate(()=>{const c=[...document.querySelectorAll('.heat i')].filter(i=>i.style.visibility!=='hidden').at(-1).getBoundingClientRect(),r=document.querySelector('.heatwrap').getBoundingClientRect();return c.right<=r.right+1&&c.left>=r.left-1}))}
if(w===1280){await p.evaluate(()=>{ui.tab='today';render()});await p.keyboard.press('Tab');for(let i=0;i<12;i++){if(await p.evaluate(()=>document.activeElement.textContent==='Stats'))break;await p.keyboard.press('Tab')}
  await p.keyboard.press('Enter');chk('focus stays on the tab',await p.evaluate(()=>ui.tab==='stats'&&document.activeElement.textContent==='Stats'));
  await p.evaluate(()=>{ui.tab='browse';render()});await p.focus('tbody tr:nth-child(3) input');await p.keyboard.press('Space');chk('focus stays on the checkbox',await p.evaluate(()=>document.activeElement.checked&&document.activeElement.getAttribute('aria-label')==='Select '+ui.br.shown[2]));
  chk('a late question says overdue',await p.evaluate(()=>{const id=Object.keys(S.answers).find(k=>S.answers[k].due===day()-2);ui.br.info=id;render();const t=document.querySelector('.preview').innerText;return t.includes('Overdue by 2 days')&&!t.includes('Due in -')}))}
await p.close()}
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
