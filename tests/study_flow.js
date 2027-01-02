// Today's cards like Anki: what each card is and what is left, the order, bury, study more, and the "studied today" line.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900}}),fail=[],errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(url);const ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await ready();
const chk=(n,c,x)=>{if(!c)fail.push(n+(x===undefined?'':': '+JSON.stringify(x)))},ev=(f,a)=>p.evaluate(f,a);
// 6 reviews (one of them relearning, one learning) and new ones, in psychology only
const seed=()=>ev(()=>{S=blank();ui.quiz=null;ui.tab='today';setting('perDay',5);setting('retry',2);const l=SAMPLE.filter(q=>subjOf(q)==='PSY'&&!q.passage&&!q.card).slice(0,6);
  l.forEach((q,i)=>S.answers[q.id]={ivl:i<2?1:5,ease:2.5,right:i===0?0:2,wrong:i<2?1:0,ms:0,due:day()-6+i,ld:day()-7,last:i<2?'w':'r'});
  setting('off',Object.keys(SUBJ).filter(k=>k!=='PSY'));save();render()});
const bar=()=>ev(()=>{const e=document.querySelector('.studybar');return {state:e.querySelector('[data-state]').dataset.state,left:[...e.querySelectorAll('[data-left]')].map(x=>+x.textContent.split(' ')[1]),now:e.querySelector('.now')?.dataset.left||null}});
const answer=async right=>{await ev(r=>{const Q=ui.quiz,q=byId(Q.ids[Q.i]);Q.picked=r?q.answer:(q.answer+1)%q.choices.length;setFeel(Q,3);submit()},right)};
await seed();
// order
// new ones without a passage: a passage set stays together on purpose, which would break the even spread
const o=await ev(()=>{const was={...S.susp};for(const q of SAMPLE)if(q.passage&&!ans(q.id))S.susp[q.id]=true;const l=todayQueue().map(id=>phase(ans(id)));S.susp=was;return l});
chk('learning and relearning first',o.slice(0,2).sort().join()==='Learning,Relearning',o);
chk('new ones spread evenly among the reviews',o.slice(2).join()==='New,Young,New,Young,New,Young,New,Young,New',o);
chk('reviews oldest first',await ev(()=>{const d=todayQueue().filter(id=>phase(ans(id))==='Young').map(id=>ans(id).due);return d.join()===[...d].sort((a,b)=>a-b).join()}));
for(const[m,re]of[['after',/^(Young,)+(New,)+$/],['before',/^(New,)+(Young,)+$/]])chk(m+' reviews',re.test(await ev(m=>{setting('mix',m);return todayQueue().slice(2).map(id=>phase(ans(id))).join()+','},m)));
chk('passage sets stay together',await ev(()=>{S=blank();setting('perDay',30);const P=SAMPLE.filter(q=>q.passage),set=P.filter(q=>q.passage===P[0].passage);S.answers[set.at(-1).id]={ivl:5,ease:2.5,right:1,wrong:0,ms:0,due:day(),last:'r'};
  for(let n=0;n<10;n++){const q=todayQueue(),at=q.map((id,i)=>byId(id).passage||id),seen=new Set();for(let i=0;i<at.length;i++){if(at[i]!==at[i-1]&&seen.has(at[i]))return false;seen.add(at[i])}}return true}));
// the counts at the top of the card
await seed();await p.click('text=Start today');
let x=await bar();chk('start: state and counts',/Learning|Relearning/.test(x.state)&&x.left.join()==='5,1,1,4'&&x.now===x.state,x);
const first=x.state;await answer(false);x=await bar();
chk('a miss comes back and is counted',x.state===first&&x.now===null&&x.left[1]+x.left[2]===2&&x.left[0]===5&&x.left[3]===4,x);
await p.click('text=Undo answer');x=await bar();chk('undo puts the counts back',x.left.join()==='5,1,1,4'&&x.now===first,x);
await answer(true);x=await bar();chk('a right answer goes down',x.left[1]+x.left[2]===1,x);
await ev(()=>next());const two=await bar();await p.click('text=← Back');x=await bar();chk('Back shows what it was, same counts',x.state===first&&x.left.join()===two.left.join(),[x,two]);
await ev(()=>next());await answer(true);await ev(()=>next());
const before=await bar(),len=await ev(()=>ui.quiz.ids.length),sum=a=>a.reduce((t,n)=>t+n,0);
await p.keyboard.press('-');x=await bar();
chk('- buries until tomorrow',await ev(()=>Object.values(S.bury).includes(day()+1))&&sum(x.left)===sum(before.left)-1&&await ev(()=>ui.quiz.ids.length)===len-1,[before,x]);
await p.click('[data-hid] button');x=await bar();chk('and can be undone',x.left.join()===before.left.join()&&await ev(()=>!Object.keys(S.bury).length),x);
await p.click('button:has-text("Suspend (@)")');x=await bar();chk('suspend counts down',sum(x.left)===sum(before.left)-1,x);
await p.click('button:has-text("Bury until tomorrow (-)")');x=await bar();chk('the bury button too',sum(x.left)===sum(before.left)-2,x);
await p.keyboard.press('Escape');await p.waitForTimeout(100);await p.click('button:text-is("Resume")');chk('resume keeps the counts',(await bar()).left.join()===x.left.join());
await p.reload();await ready();await ev(()=>{ui.tab='today';render()});await p.click('button:text-is("Resume")');chk('so does a reload',(await bar()).left.join()===x.left.join(),await bar());
// to the end: everything counts down to zero, then congratulations and study more
const finish=()=>ev(()=>{while(ui.quiz.i<ui.quiz.ids.length){const Q=ui.quiz,q=byId(Q.ids[Q.i]);if(!Q.done){Q.picked=q.answer;setFeel(Q,3);submit()}next()}});
const text=()=>ev(()=>document.querySelector('#app').innerText);
await finish();
// the suspended and buried ones made room for another new one, so the day is not finished yet
chk('no congratulations while some are left',!(await text()).includes('Congratulations')&&await ev(()=>todayQueue().length===1));
await ev(()=>startDeck(null,'Today'));await finish();
chk('congratulations at the end',(await text()).includes('Congratulations, you have finished all decks for today.'),await text());
await ev(()=>{ui.quiz=null;ui.tab='today';render()});
chk('studied line matches done today',await ev(()=>{const t=document.querySelector('[data-studied]').textContent;return t.startsWith('Studied '+doneToday()+' questions in ')&&/today \([\d.]+ s each\)$/.test(t)}),await text());
await p.click('.decks button:text-is("Psychology")');await p.click('text=10 more new today');
x=await bar();chk('10 more new',x.left.join()==='10,0,0,0'&&await ev(()=>ui.quiz.ids.length===10&&ui.quiz.title==='Psychology'&&ui.quiz.deck.keys.join()==='PSY'&&perDay()===5),x);
chk('gone on the next study day',await ev(()=>{const was=todayCards().fresh.length;S.prefs['today.more'].d--;const now=todayCards().fresh.length;S.prefs['today.more'].d++;return was===10&&now===0}));
// reviews past the limit, and a subject with its own limit
chk('20 more reviews, respecting an own limit',await ev(()=>{S=blank();ui.quiz=null;setting('off',Object.keys(SUBJ).filter(k=>k!=='PSY'));setting('PSY.new',1);setting('PSY.rev',5);for(const q of SAMPLE.filter(q=>subjOf(q)==='PSY').slice(0,40))S.answers[q.id]={ivl:5,ease:2.5,right:1,wrong:0,ms:0,due:day()-1,last:'r'};
  const a=todayCards(['PSY']).due.length,k=moreFor(['PSY'],'rev');studyMore(k,'rev',20);const b=todayCards(['PSY']).due.length,n=moreFor(['PSY'],'new');studyMore(n,'new',10);return a===5&&k==='PSY'&&b===25&&todayCards(['PSY']).fresh.length===11&&moreFor(['CARS'],'new')===undefined}));
chk('more after studying past the limit still gives ten',await ev(()=>{S=blank();setting('perDay',5);setting('retry',2);for(const q of SAMPLE.filter(q=>subjOf(q)==='BIO').slice(0,30))grade(q,true,900,'u');studyMore(moreFor(['BIO'],'new'),'new',10);return todayCards(['BIO']).fresh.length===10}));
// other sessions: the state only
await seed();await ev(()=>startQuiz([SAMPLE[0].id],'Practice'));x=await bar();chk('practice shows the state, no counts',x.state==='New'&&!x.left.length,x);
await ev(()=>{ui.quiz=null;startSim('CP')});chk('a simulation has no bar',await ev(()=>!document.querySelector('.studybar')));
// the Subjects page studies today's cards
await seed();await ev(()=>{ui.tab='subjects';render()});await p.click('button[aria-label="Study today in Psychology"]');
chk('study today from a subject',(await bar()).left.join()==='5,1,1,4');
chk('a miss comes back 12 cards later, or as set',await ev(()=>{const at=n=>{S=blank();setting('retry',2);if(n)setting('missgap',n);pendingQ=null;const ids=SAMPLE.filter(q=>!q.card&&!q.passage).slice(0,30).map(q=>q.id);startQuiz(ids,'gap');const q=byId(ui.quiz.ids[0]);ui.quiz.picked=(q.answer+1)%q.choices.length;setFeel(ui.quiz,2);submit();const k=ui.quiz.ids.indexOf(q.id,1);ui.quiz=null;return k};const got=[at(),at(5),at(20)];return JSON.stringify(got)==='[12,5,20]'||got})===true);
chk('endless: a late miss still waits its turn',await ev(()=>{S=blank();setting('retry',2);pendingQ=null;ui.quiz=null;startEndless('all');const Q=ui.quiz;if(!Q)return 'no start';Q.i=Q.ids.length-2;const id=Q.ids[Q.i],q=byId(id);Q.picked=(q.answer+1)%q.choices.length;setFeel(Q,2);render();submit();const k=ui.quiz.ids.indexOf(id,ui.quiz.i+1)-ui.quiz.i;ui.quiz=null;return k===12||k})===true);
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
