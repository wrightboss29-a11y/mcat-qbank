// Settings (report, check and repair, restore), the 1-5 rating, and same-day scheduling.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>{if(!/planted/.test(e.message))errs.push(String(e))});const chk=(n,c)=>{if(!c)fail.push(n)};
const url=require('./lib/serve'),ev=f=>p.evaluate(f),ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.goto(url);await ready();
await ev(()=>{S.notes[SAMPLE[0].id]='private words';grade(SAMPLE[0],true,1000,'s');setTimeout(()=>{throw new Error('planted failure')},0)});await p.waitForTimeout(100);
await p.click('role=tab[name="Settings"]');
chk('report has version and errors but no notes',await ev(()=>{const r=problemReport();return r.includes(VERSION)&&r.includes('planted failure')&&!r.includes('private words')}));
await ev(()=>{S.answers[SAMPLE[0].id].ease=9;S.custom.push({id:'d',q:'x',choices:['a','b'],answer:0},{id:'d',q:'x',choices:['a','b'],answer:0})});
await p.click('text=Check and repair my data');
chk('repair fixes and keeps notes',await ev(()=>S.answers[SAMPLE[0].id].ease===3&&S.custom.length===1&&S.notes[SAMPLE[0].id]==='private words'&&/duplicated/.test(ui.msg)));
chk('data-and-report file restores',await ev(()=>{const j=JSON.stringify({report:'r',data:S});delete S.notes[SAMPLE[0].id];return importText(j).startsWith('Backup restored: ')&&S.notes[SAMPLE[0].id]==='private words'}));
// 1-5
await ev(()=>{S.answers={};ui.quiz=null;startQuiz([SAMPLE[1].id,SAMPLE[2].id],'T')});
const pos=await ev(()=>order(ui.quiz,SAMPLE[1]).indexOf(SAMPLE[1].answer));
await p.keyboard.press(String(pos+1));await p.keyboard.press('5');await p.keyboard.press('Enter');
chk('keys pick then rate',await ev(()=>{const a=ans(SAMPLE[1].id);return a.feel===5&&a.conf.s[0]===1&&a.ivl===60}));
chk('higher feel means a longer gap',await ev(()=>{const i=[1,2,3,4,5].map(n=>{const q=SAMPLE[10+n];grade(q,true,1000,confOf(n),n);return ans(q.id).ivl});return i[0]===1&&i.join()===[...i].sort((a,b)=>a-b).join()&&i[4]>i[3]}));
// answering again the same day
chk('right after a miss still returns tomorrow',await ev(()=>{const q=SAMPLE[20];grade(q,false,1000,'s');grade(q,true,1000,'s',5);return ans(q.id).due===day()+1&&ans(q.id).last==='r'}));
chk('a same-day rating cannot push it out',await ev(()=>{const q=SAMPLE[20];rate(q,5);return ans(q.id).due===day()+1}));
chk('a guess then sure the same day stays tomorrow',await ev(()=>{const q=SAMPLE[21];grade(q,true,1000,'g');grade(q,true,1000,'s');return ans(q.id).due===day()+1}));
// theme is remembered, and the menu and rating colours are styled
await ev(()=>{ui.quiz=null;render()});await p.selectOption('#theme','dark');await p.reload();await ready();
chk('dark theme remembered',await ev(()=>document.documentElement.dataset.theme==='dark'&&document.querySelector('#theme').value==='dark'));
await p.selectOption('#theme','');chk('auto clears it',await ev(()=>!document.documentElement.dataset.theme));
chk('rating colours present',await ev(()=>{startQuiz([SAMPLE[0].id],'x');const c=getComputedStyle(document.querySelector('[data-feel="1"]')).borderBottomWidth;ui.quiz=null;return c==='3px'}));
// from the second review
chk('rating after a relearned miss stays tomorrow',await ev(()=>{const q=SAMPLE[30];delete S.answers[q.id];grade(q,false,1000,'s');rate(q,5);ui.quiz=null;return ans(q.id).due===day()+1&&ans(q.id).ease<2.5}));
chk('an early review cannot be stretched by rating',await ev(()=>{const q=SAMPLE[31];S.answers[q.id]={ivl:20,ease:2.5,right:3,wrong:0,ms:0,due:day()+19,ld:day()-1,last:'r'};grade(q,true,1000,'s',5);const d=ans(q.id).due;rate(q,5);reason(q,'y');return ans(q.id).due<=d}));
chk('update copies survive everyday copies',await ev(()=>{keep('safety','before update to 9.9.9');for(let i=0;i<14;i++){S.notes.z=String(i);keep('safety','t')}return autoBaks().some(b=>b.why==='before update to 9.9.9')}));
chk('impossible rating dropped',await ev(()=>{const id=SAMPLE[32].id;const v=load({answers:{[id]:{ivl:3,feel:9,rate:7,right:1,wrong:0,due:1}}});return !('feel' in v.answers[id])&&!('rate' in v.answers[id])}));
// cards done per day, and the 3 am boundary
await ev(()=>{ui.quiz=null;S.log={};S.opt={};const q=SAMPLE[40];importText(JSON.stringify([{front:'Count card',back:'b'}]));
  startQuiz([q.id],'Cram',false,{cram:true});ui.quiz.picked=q.answer;ui.quiz.conf='s';submit();
  startQuiz([S.custom.at(-1).id],'F');ui.quiz.picked=1;cardAnswer(4);ui.quiz=null;render()});
chk('cram and flashcards are counted',await ev(()=>doneToday()===2&&S.log[day()].fc===1));
chk('day ends at 3 am',await ev(()=>{const t=(d,h,m)=>tsDay(new Date(2026,11,d,h,m).getTime());return rollHour()===3&&t(28,2,59)===t(27,23,0)&&t(28,3,0)===t(27,23,0)+1}));
chk('day table',await ev(()=>{ui.tab='stats';ui.sv='habits';render();const r=document.querySelectorAll('[data-days] tr');return r.length===15&&r[1].children[1].textContent==='2'&&r[1].children[2].textContent==='1'}));
chk('cram answers show in every stat',await ev(()=>{ui.quiz=null;S.log={};S.answers={};const q=SAMPLE[41];startQuiz([q.id],'Cram',false,{cram:true});ui.quiz.picked=q.answer;ui.quiz.conf='s';submit();ui.quiz=null;ui.tab='stats';ui.sr='30';render();
  const T=()=>[...document.querySelectorAll('.tiles > *')].map(e=>e.innerText.replace(/\s+/g,' ').toLowerCase()),t=[...(ui.sv='overview',render(),T()),...(ui.sv='habits',render(),T())];return t.some(x=>x.includes('1')&&x.includes('answers'))&&t.some(x=>x.startsWith('1 ')&&x.includes('longest'))}));
chk('every setting says what it does on hover',await ev(()=>{S=blank();ui.quiz=null;ui.deck=null;ui.tab='settings';render();const bare=[...document.querySelectorAll('#app select[id]')].filter(e=>!e.closest('[title]')).map(e=>e.id);
  openDeck('PSY');const rows=[...document.querySelectorAll('.ds .pref')].filter(e=>!e.title).length;closeDeck();ui.tab='today';ui.optOpen=true;render();bare.push(...[...document.querySelectorAll('.opts select,.opts input')].filter(e=>!e.closest('[title]')).map(e=>e.id));
  if(bare.length||rows)console.error(bare.join(),rows);return !bare.length&&!rows}));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
