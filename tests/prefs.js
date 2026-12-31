// Every setting changes what it says it changes, survives a restart and a sync, and the new Stats numbers match the history.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1100,height:800}}),p=await c.newPage(),errs=[],fail=[];const chk=(n,v)=>{if(!v)fail.push(n)};p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>m.type()==='log'&&process.stdout.write(m.text()+'\n'));
const ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.goto(url);await ready();const ev=(f,a)=>p.evaluate(f,a);
chk('defaults behave as before',await ev(()=>MAX_IVL===180&&TARGET_S===95&&P('again')===2&&P('rate')==='y'&&P('start')==='today'&&!offSubj().length));
chk('a bad stored value counts as the default',await ev(()=>{S.prefs={size:'huge',again:'2',goal:-1};const r=P('size')==='m'&&P('again')===2&&P('goal')===0;S.prefs={};return r}));
// every control on the page changes its own setting
await ev(()=>{ui.tab='settings';render()});
for(const k of await ev(()=>Object.keys(PREFS))){const n=await ev(k=>PREFS[k][2].length,k),i=await ev(k=>PREFS[k][2].findIndex(c=>c[0]===PREFS[k][3]),k),j=(i+1)%n;
  await p.selectOption('#p-'+k,{index:j});chk('control '+k,await ev(([k,j])=>P(k)===PREFS[k][2][j][0],[k,j]))}
await p.selectOption('#p-theme',{index:2});chk('theme from Settings',await ev(()=>theme()==='dark'&&document.querySelector('#theme').value==='dark'));
await p.selectOption('#p-perday','20');for(const n of['Psychology','Sociology']){await p.click(`button[aria-label="Settings for ${n}"]`);await p.selectOption('#ds-new-how','own');await p.fill('#ds-new','0');await p.press('#ds-new','Tab');await p.click('button:text-is("← Back")')}
chk('new per day and subjects',await ev(()=>perDay()===20&&deck('PSY').new===0&&deck('SOC').new===0));await ev(()=>{setting('off',['PSY','SOC']);for(const k of['PSY','SOC'])setting(k+'.new',null);render()});
await p.click('button:text-is("Put these settings back to normal")');chk('back to normal',await ev(()=>Object.keys(PREFS).every(k=>P(k)===PREFS[k][3])&&!offSubj().length&&theme()===''));
// look
await ev(()=>{setting('size','xl');setting('accent','rose');setting('font','sans');setting('start','stats');ui.tab='today';render()});
chk('look applies',await ev(()=>document.querySelector('#app').style.zoom==='1.3'&&document.documentElement.dataset.accent==='rose'));
chk('colour really changes',await ev(()=>{const g=()=>getComputedStyle(document.querySelector('.tabs [aria-selected="true"]')).color,a=g();document.documentElement.dataset.accent='teal';const z=g();applyPrefs();return a!==z}));
for(const w of [320,768,1100]){await p.setViewportSize({width:w,height:800});for(const t of ['today','stats','settings','practice','browse']){const o=await ev(t=>{ui.tab=t;ui.sv='overview';render();return document.documentElement.scrollWidth-innerWidth},t);chk('biggest text fits '+w+' '+t+' '+o,o<=1)}}
await p.setViewportSize({width:1100,height:800});await ev(()=>flush());await p.waitForTimeout(300);await p.reload();await ready();
chk('kept after restart, opens on Stats',await ev(()=>P('size')==='xl'&&ui.tab==='stats'&&document.querySelector('#app').style.zoom==='1.3'));
await ev(()=>{for(const k of['size','accent','font','start'])setting(k,PREFS[k][3])});
// answering
await ev(()=>{S.answers={};S.hist=[];S.log={};for(const [k,v] of [['rate','n'],['shuffle','n'],['clock','n'],['topic','n'],['pics','n'],['each','fold'],['again',0],['target',150]])setting(k,v);ui.tab='today';startQuiz([Object.keys(PIC_OF).find(i=>byId(i)?.ex),SAMPLE[1].id],'x')});
chk('no rating, clock, or topic',await ev(()=>!document.querySelector('[data-feel]')&&!document.querySelector('#timer')&&!document.querySelector('.tag')&&TARGET_S===150));
chk('choices in written order',await ev(()=>[...document.querySelectorAll('.choice span')].map(e=>e.textContent).join('|')===byId(ui.quiz.ids[0]).choices.join('|')));
await ev(()=>{const q=byId(ui.quiz.ids[0]);ui.quiz.picked=(q.answer+1)%4;render()});await p.keyboard.press('1');chk('a number picks again when not rating',await ev(()=>ui.quiz.picked===0));
await ev(()=>{const q=byId(ui.quiz.ids[0]);ui.quiz.picked=(q.answer+1)%4;render();document.activeElement.blur()});await p.keyboard.press('Enter');
chk('submits without a rating, no repeat, no pictures, reasons folded',await ev(()=>ui.quiz.done&&ui.quiz.ids.length===2&&!document.querySelector('.pics')&&document.querySelector('details.exs')&&!document.querySelector('details.exs').open&&S.hist.length===1&&S.hist[0][4]===''));
await ev(()=>{setting('again',3);ui.quiz=null;for(const k of['rate','shuffle','clock','topic','pics','each','target'])setting(k,PREFS[k][3]);S.answers={};startQuiz([SAMPLE[1].id],'x');for(let i=0;i<8&&ui.quiz.i<ui.quiz.ids.length;i++){const q=byId(ui.quiz.ids[ui.quiz.i]);ui.quiz.picked=(q.answer+1)%4;setFeel(ui.quiz,2);submit();next()}});
chk('comes back up to 3 times',await ev(()=>ui.quiz.ids.length===4));
// study
chk('unticked subjects never read as all seen',await ev(()=>{S=blank();setting('off',Object.keys(SUBJ));const a=pace();setting('off',[]);return /take new questions/.test(a)&&/unseen/.test(pace())}));
chk('subjects off bring no new questions',await ev(()=>{ui.quiz=null;S=blank();setting('perDay',30);for(const k of Object.keys(SUBJ))if(k!=='BIO')setting('off',[...offSubj(),k]);const q=todayQueue();return q.length===30&&q.every(i=>subjOf(byId(i))==='BIO')}));
chk('longest gap',await ev(()=>{S=blank();setting('maxivl',180);const id=SAMPLE[1].id;S.answers[id]={ivl:100,ease:2.5,right:5,wrong:0,ms:0,due:day(),last:'r',ld:day()-100};const a=grade(byId(id),true,900,'s',4).ivl;setting('maxivl',30);S.answers[id]={ivl:25,ease:2.5,right:5,wrong:0,ms:0,due:day(),last:'r',ld:day()-25};return a>45&&grade(byId(id),true,900,'s',4).ivl===30}));
chk('longest gap also holds when reviewing early',await ev(()=>{S=blank();setting('maxivl',30);const id=SAMPLE[1].id;S.answers[id]={ivl:150,ease:2.5,right:5,wrong:0,ms:0,due:day()+100,last:'r',ld:day()-50};return grade(byId(id),true,900,'s',4).ivl===30}));
chk('topic stays hidden on a flashcard until it is turned over',await ev(()=>{S=blank();S.custom=[{id:'card-t',card:true,q:'front',why:'back',choices:['a'],answer:0,section:'BB',subj:'BIO',topic:'Zebra topic'}];setting('topic','n');startQuiz(['card-t'],'x');const t=()=>document.querySelector('.tag').textContent,a=t();ui.quiz.picked=1;render();const z=t();ui.quiz=null;S.custom=[];setting('topic','y');return a==='Flashcard'&&z.includes('Zebra topic')}));
chk('repair leaves a long gap alone',await ev(()=>{S=blank();setting('maxivl',45);S.answers[SAMPLE[1].id]={ivl:120,ease:2.5,right:5,wrong:0,ms:0,due:day()+120,last:'r'};checkData();return S.answers[SAMPLE[1].id].ivl===120}));
chk('quick set size and daily goal on Today',await ev(()=>{S=blank();setting('quick',5);setting('goal',20);ui.tab='today';ui.msg='';render();const btn=[...document.querySelectorAll('button')].find(b=>b.textContent==='Quick 5 random');btn.click();const n=ui.quiz.ids.length;ui.quiz=null;render();return n>=5&&n<8&&document.querySelector('[data-goal]').textContent==='Daily goal: 0 of 20'}));
chk('week can start on Sunday',await ev(()=>{S=blank();setting('week','sun');ui.tab='stats';ui.sv='habits';render();const lab=document.querySelector('[aria-label^="Average answers by weekday"]').getAttribute('aria-label');const cells=[...document.querySelectorAll('.heat i')].filter(i=>i.style.visibility!=='hidden').length;setting('week','mon');return lab.includes('Sun: ')&&lab.indexOf('Sun: ')<lab.indexOf('Mon: ')&&cells===26*7+(day()+4)%7+1}));
// sync: the later change wins, both ways, and an older app's state does not wipe them
chk('later change wins',await ev(()=>{const a=blank(),z=blank();a.ts=5;z.ts=9;a.prefs={goal:40,off:['PSY']};a.setT={goal:200,off:200};z.prefs={goal:20,off:[],size:'l'};z.setT={goal:100,off:300,size:100};const m=merge(a,z),n=merge(z,a);return [m,n].every(x=>x.prefs.goal===40&&x.prefs.off.length===0&&x.prefs.size==='l')}));
chk('a state without settings keeps them',await ev(()=>{const a=blank(),old=blank();delete old.prefs;a.ts=1;old.ts=9;a.prefs={goal:40};a.setT={goal:5};return merge(a,old).prefs.goal===40&&load(JSON.parse(JSON.stringify(a))).prefs.goal===40}));
chk('reset keeps settings',await ev(async()=>{S=blank();setting('accent','blue');ui.tab='bank';ui.quiz=null;render();const go=()=>[...document.querySelectorAll('button')].find(b=>/erase answers|Reset progress/.test(b.textContent)).click();go();go();await new Promise(r=>setTimeout(r,500));return S.prefs.accent==='blue'}));
// new stats against a history made here
chk('new stats match',await ev(()=>{S=blank();setting('goal',20);const q=subj=>SAMPLE.filter(x=>!x.card&&subjOf(x)===subj),B=q('BIO').slice(0,3),P_=q('PHY').slice(0,1);
  grade(B[0],false,10000,'u',3);grade(B[0],true,20000,'s',4);grade(B[1],false,10000,'u',3);grade(B[2],true,20000,'s',4);grade(P_[0],true,40000,'s',4);for(const x of[B[0],B[0],B[1],B[2],P_[0]])countAnswer(x);
  ui.tab='stats';ui.sv='overview';ui.sr='30';ui.ssj='';render();const txt=s=>document.querySelector(s).textContent.replace(/\s+/g,' ');
  const goal=txt('[data-goals]').startsWith('5 / 20Today0 of 30Days you reached it0'),time=/^Biology1m60%|^Biology\s*1m\s*60%/.test(txt('[data-times]'));
  ui.sv='cards';render();const prog=txt('[data-progress]').includes('Biology3 of ');
  ui.sv='accuracy';render();const turned=txt('[data-turned]')==='All time: you have missed 2 questions at some point, and got 1 of them right the last time.',speed=txt('[data-speed]')==='0:27Average when right0:10Average when wrong';
  [...document.querySelectorAll('button')].find(b=>b.textContent==='Practice the ones still wrong').click();const still=ui.quiz.ids.join()===B[1].id;ui.quiz=null;
  ui.tab='stats';ui.sv='habits';render();const hab=document.querySelector('.stats').textContent.includes('5Answers per day you study')&&document.querySelector('.stats').textContent.includes('This line appears once you have answers on two different days.');
  S.hist.unshift([Math.round(Date.now()/1e3)-86400*2,B[0].id,1,300,'s',1,0,4]);render();const line=!!document.querySelector('[aria-label^="Time per question"]');
  if(!(goal&&prog&&time&&turned&&speed&&still&&hab&&line))console.log(JSON.stringify({goal,prog,time,turned,speed,still,hab,line,t:txt('.stats').slice(0,600)}));return goal&&prog&&time&&turned&&speed&&still&&hab&&line}));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
