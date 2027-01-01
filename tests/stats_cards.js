// Stats: card counts, future due with its backlog, per subject calendars and time, and the study day that ends at 3 am.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),fail=[],errs=[];const chk=(n,c,x)=>{if(!c)fail.push(n+(x===undefined?'':': '+JSON.stringify(x)))};
const open=async time=>{const c=await b.newContext({timezoneId:'America/New_York'}),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));await p.clock.install({time:new Date(time)});await p.goto(url);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);return p};
let p=await open('2026-12-30T12:00:00-05:00');let ev=(f,a)=>p.evaluate(f,a);
const show=(tab,o={})=>ev(([tab,o])=>{Object.assign(ui,{tab:'stats',sv:tab,ssj:'',fd:30,bk:false},o);render()},[tab,o]);
const counts=()=>ev(()=>[...document.querySelectorAll('[data-counts] tr')].slice(1).map(r=>+r.cells[1].textContent.replace(/,/g,'')));

await ev(()=>{S=blank()});await show('cards');
let c=await counts();chk('a new student is all New',c[0]===await ev(()=>bank().length)&&c[0]===c[8]&&c.slice(1,8).every(x=>!x),c);
chk('one slice is a whole ring',await ev(()=>{const x=document.querySelector('.donut'),s=x.querySelectorAll('path'),r=s[0].getBoundingClientRect(),w=x.getBoundingClientRect();return s.length===1&&r.width>.9*w.width&&r.height>.9*w.height&&s[0].getAttribute('aria-label').endsWith('(100%)')}));

// one question in each state, then future due: psychology and physics
await ev(()=>{S=blank();window.PS=SAMPLE.filter(q=>subjOf(q)==='PSY');window.PH=SAMPLE.filter(q=>subjOf(q)==='PHY');
  const put=(q,due,o={})=>S.answers[q.id]={ivl:5,ease:2.5,right:2,wrong:0,ms:6e4,last:'r',due:day()+due,ld:day()-5,...o};
  put(PS[0],-3);put(PS[1],0);put(PS[2],1,{ivl:30,right:4});put(PS[3],10);put(PS[4],45);put(PS[5],36500,{fin:true});put(PS[6],2);S.susp[PS[6].id]=true;put(PS[7],-40,{last:'w'});put(PS[8],-2);S.bury[PS[8].id]=day()+1;put(PH[0],1,{last:'w',right:0,wrong:1,ivl:1});put(PH[1],-200)});
await show('cards');c=await counts();chk('each question counted once',c[8]===await ev(()=>bank().length)&&c.slice(0,8).reduce((a,x)=>a+x,0)===c[8]&&c.slice(1,8).join()==='1,1,5,1,1,1,1',c);
await show('cards',{ssj:'PSY'});c=await counts();chk('card counts follow the subject',c[8]===await ev(()=>PS.length)&&c.slice(1,8).join()==='0,1,4,1,1,1,1',c);
chk('the bars per subject add up too',await ev(()=>{ui.ssj='';render();const t=document.querySelector('[data-progress]');return [...t.querySelectorAll('.split')].every(s=>s.getAttribute('aria-label').split(': ')[1].split(', ').reduce((a,x)=>a+ +x.split(' ').pop(),0)===bank().filter(q=>SUBJ[subjOf(q)]===s.getAttribute('aria-label').split(':')[0]).length)&&[...t.querySelectorAll('.tag')].map(x=>x.textContent).join()==='Behavioral,Physics & Math'&&t.textContent.indexOf('Psychology')<t.textContent.indexOf('Biology')}));
await p.focus('.donut path');chk('a slice tells its numbers',await ev(()=>!document.querySelector('#tip').hidden&&/^New: [\d,]+ \(\d+%\)$/.test(document.querySelector('#tip').textContent)));

const future=()=>ev(()=>[...document.querySelectorAll('[data-future] .tile b')].map(x=>x.textContent)),
  bars=()=>ev(()=>[...document.querySelector('.plot table').rows].slice(1).map(r=>[r.cells[0].textContent,[...r.cells].slice(1).reduce((a,x)=>a+(+x.textContent||0),0)]));
await show('reviews');let f=await future(),t=await bars();
// due today P1; tomorrow P2, P8 (buried), H0; day 10 P3; day 45 is outside; backlog P0, P7, H1
chk('month ahead: total, average, tomorrow, backlog',f.slice(0,4).join()==='5,0.2,3,3',f);
chk('month ahead: today is its own bar',t.length===31&&t[0][0]==='Today'&&t[0][1]===1&&t[1][0]==='Tomorrow'&&t[1][1]===3&&t.reduce((a,x)=>a+x[1],0)===5,t.slice(0,3));
await p.check('.stats input[type=checkbox]');t=await bars();
chk('backlog adds the overdue on the days before today',t.reduce((a,x)=>a+x[1],0)===8&&t.findIndex(x=>x[0]==='Today')===30&&t[0][0].endsWith('and earlier')&&t[0][1]===2&&t[27][1]===1,t.filter(x=>x[1]));
for(const[k,n,sum]of[[90,13,6],[365,12,6]]){await show('reviews',{fd:k});t=await bars();f=await future();chk(k+' days in groups',t.length===n+1&&t[0][0]==='Today'&&t.reduce((a,x)=>a+x[1],0)===sum&&+f[0]===sum,[t.length,f]);await show('reviews',{fd:k,bk:true});t=await bars();chk(k+' days with backlog',t.reduce((a,x)=>a+x[1],0)===sum+3,t.filter(x=>x[1]))}
await show('reviews');
chk('each subject has its own future due, backlog and time',await ev(()=>{const x=k=>document.querySelector('[data-fsubj] [data-subj='+k+']').textContent;return x('PSY').includes('4 due · 2 backlog')&&x('PHY').includes('1 due · 1 backlog')&&x('PSY').includes('(your time target)')&&x('PSY').includes('under 1 min a day')&&x('SOC').includes('0 due · 0 backlog')}));
// your own speed sets the minutes: 4 reviews in 31 days at 300 s each
chk('time uses your own average',await ev(()=>{S.hist.push([Math.round(Date.now()/1e3),PS[0].id,1,3000,'s',5,0,3]);render();const t=document.querySelector('[data-fsubj] [data-subj=PSY]').textContent;return t.includes('5:00 a question · about 1 min a day')||t}));
chk('recall by gap, each with its aim',await ev(()=>{setting('PSY.ret',.85);S.hist=[[PS[0],0,1],[PS[1],1,0],[PS[2],8,0],[PS[3],40,0]].map(([q,g,first])=>[Math.round(Date.now()/1e3),q.id,1,300,'s',g,first,3]);render();return [...document.querySelectorAll('[data-recall]')].map(x=>x.textContent.replace(/\s+/g,' ')).join('|')})==='Newfirst time · 1 answer100%|Learninggap under 2 days · 1 answer · aim 85%100%|Younggap of 2 to 20 days · 1 answer · aim 85%100%|Maturegap of 21 days or more · 1 answer · aim 85%100%');

chk('a calendar for each subject, with what is coming',await ev(()=>{const at=d=>Math.round(Date.now()/1e3)-d*86400;S.hist=[[at(3),PS[0].id,1,300,'s',1,0,3],[at(3),PS[1].id,0,300,'s',1,0,3],[at(0),PS[1].id,1,300,'s',1,0,3],[at(1),PH[0].id,1,300,'s',1,0,3],[at(1),PH[1].id,0,0,'s',1,0,0,1]];ui.sv='habits';ui.ssj='';render();
  const x=k=>document.querySelector('[data-cals] [data-subj='+k+']'),p=x('PSY');
  return p.textContent.includes('3 answers · 2 days studied · 3 due in 4 weeks')&&x('PHY').textContent.includes('1 answer · 1 day studied · 1 due in 4 weeks')&&x('SOC').textContent.endsWith('No answers or reviews yet.')&&!x('SOC').querySelector('.cal')&&p.querySelectorAll('.cal i.ahead.st4').length===2&&[...p.querySelectorAll('.cal i')].some(i=>i.title.endsWith(': 2 answers'))}));
chk('with a subject chosen, only its calendar',await ev(()=>{ui.ssj='PHY';render();return document.querySelectorAll('[data-cals]>div').length===1}));
chk('nothing odd on any part',await ev(()=>STAT_TABS.every(([k])=>['','PSY','CARS'].every(s=>{ui.sv=k;ui.ssj=s;ui.bk=true;render();return !/NaN|undefined|Infinity|36500/.test(document.querySelector('.stats').innerText)}))));
chk('a full history stays quick',await ev(()=>{const id=SAMPLE.map(q=>q.id);S.hist=[];for(let i=0;i<HIST_MAX;i++)S.hist.push([Math.round(Date.now()/1e3)-(HIST_MAX-i)*900,id[i%id.length],1,400,'s',5,0,3]);for(const q of SAMPLE)S.answers[q.id]={ivl:9,ease:2.5,right:3,wrong:0,ms:1,last:'r',due:day()+id.indexOf(q.id)%60-20};ui.ssj='';ui.bk=true;return ['reviews','cards','habits'].map(k=>{ui.sv=k;const t=performance.now();render();return Math.round(performance.now()-t)})}).then(m=>Math.max(...m)<700||(console.log('slow',m),false)));
for(const w of[320,390,1100,1680]){await p.setViewportSize({width:w,height:800});for(const s of['reviews','cards','habits']){await show(s,{bk:true});const o=await ev(()=>document.documentElement.scrollWidth-innerWidth);chk('no sideways scroll '+w+' '+s,o<=1,o)}}
await p.context().close();

// The study day: 11:30 pm, 1:30 am and 2:59 am are one day; at 3 am it starts again, with the app left open.
p=await open('2026-12-30T23:30:00-05:00');ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{S=blank();setting('perDay',10);setting('PSY.new',2);window.PS=SAMPLE.filter(q=>subjOf(q)==='PSY'&&!q.passage);window.BI=SAMPLE.filter(q=>subjOf(q)==='BIO'&&!q.passage);
  window.answer=(q,ok)=>{startQuiz([q.id],'t');ui.quiz.picked=ok?q.answer:(q.answer+1)%4;setFeel(ui.quiz,3);submit();ui.quiz=null};
  S.log[day()-1]={done:1,ok:1,new:1,cards:1};S.time[day()]=600;answer(PS[0],true);answer(BI[0],false)});
const facts=()=>ev(()=>({day:day(),done:doneToday(),left:counts(['BIO']).new,psy:counts(['PSY']).new,streak:streak(),min:Math.floor((S.time[day()]||0)/60),forgot:forgottenIds(1).length}));
const at=async time=>{await p.clock.setSystemTime(new Date(time));await p.clock.runFor(6000)};
const first=await facts();chk('11:30 pm',first.done===2&&first.left===9&&first.psy===1&&first.streak===2&&first.min===10&&first.forgot===1,first);
await at('2026-12-31T01:30:00-05:00');await ev(()=>{answer(PS[1],true)});let x=await facts();chk('1:30 am is the same day',x.day===first.day&&x.done===3&&x.psy===0&&x.streak===2&&x.forgot===1,x);
chk('both nights are one study day in the spreadsheet',await ev(()=>new Set(historyCSV().trim().split('\n').slice(1).map(l=>l.split(',').pop())).size===1&&historyCSV().includes('2026-12-31,01:30')&&historyCSV().trim().endsWith(',2026-12-30')));
await ev(()=>{Object.assign(ui,{tab:'stats',sv:'reviews',ssj:'',sr:'30',bk:false});render()});
await at('2026-12-31T02:59:00-05:00');x=await facts();chk('2:59 am is the same day',x.day===first.day&&x.done===3&&x.left===9&&x.min>=10,x);
await p.check('.stats input[type=checkbox]'); // a ticked box keeps the focus, and must not hold the new day back
const tomorrow=()=>ev(()=>document.querySelector('[data-future] .tile:nth-child(3) b').textContent),before=await tomorrow();
await at('2026-12-31T03:00:00-05:00');x=await facts();chk('3:00 am starts again',x.day===first.day+1&&x.done===0&&x.left===10&&x.psy===2&&x.streak===2&&x.min===0&&x.forgot===0,x);
chk('the open stats page redraws itself at 3 am',before==='1'&&await tomorrow()==='0',[before,await tomorrow()]);
chk('today on the stats page starts again',await ev(()=>{ui.sv='overview';render();return document.querySelector('.stats').innerText.replace(/\s+/g,' ')}).then(t=>/Today 0 Done today 0 Flashcards today 0m Time in the app – Correct today/i.test(t)||(console.log(t.slice(0,400)),false)));
await ev(()=>{ui.tab='today';render()});
chk('Today starts again',await ev(()=>document.querySelector('.tiles').textContent.includes('0Done today')));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
