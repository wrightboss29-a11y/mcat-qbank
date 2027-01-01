// Previous tests on the Practice tab: what is kept, that reviewing changes nothing, that it survives a reload, a backup and a merge.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}}),fail=[],errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(url);const ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await ready();
const chk=(n,c,x)=>{if(!c)fail.push(n+(x===undefined?'':': '+JSON.stringify(x)))},ev=(f,a)=>p.evaluate(f,a);
// answer the card in front: true right, false wrong
const answer=right=>ev(r=>{const Q=ui.quiz,q=byId(Q.ids[Q.i]);Q.picked=r?q.answer:(q.answer+1)%q.choices.length;setFeel(Q,3);submit()},right);
await ev(()=>{S=blank();S.custom=[{id:'own-1',q:'Own question one',choices:['aa','bb','cc','dd'],answer:0,why:'Because.',section:'PS',topic:'T',subj:'PSY'}];setting('again',0);save();ui.tab='practice';render()});
const plain=()=>ev(()=>SAMPLE.filter(q=>!q.passage&&!q.card).slice(0,3).map(q=>q.id));
// a finished practice block
const ids=['own-1',...(await plain()).slice(0,2)];
await ev(l=>startQuiz(l,'Practice'),ids);
await answer(false);await ev(()=>next());await answer(true);await ev(()=>next());await answer(true);
chk('not kept while it runs',await ev(()=>S.blocks.length===0));
await ev(()=>next());
let k=await ev(()=>S.blocks);
chk('finished block kept',k.length===1&&k[0].title==='Practice'&&k[0].r.length===3&&k[0].r.filter(e=>e[2]).length===2&&k[0].r[0][0]==='own-1'&&k[0].r[0][1]===1,k);
// ended part way, and what is never kept
await ev(l=>{leaveQuiz();startQuiz(l,'Weak topics')},ids);await answer(true);await ev(()=>next());await p.click('button:has-text("End session")');
chk('an ended drill keeps what was answered',await ev(()=>S.blocks.length===2&&S.blocks[0].title==='Weak topics'&&S.blocks[0].r.length===1));
await ev(l=>startQuiz(l,'Today',false,{deck:{keys:null}}),ids);await answer(true);await p.click('button:has-text("End session")');
await ev(()=>{startEndless('all')});await answer(true);await p.click('button:has-text("Finish")');
chk('today and endless are not kept',await ev(()=>S.blocks.length===2),await ev(()=>S.blocks.map(x=>x.title)));
// a block left unfinished and then replaced has ended
await ev(l=>{leaveQuiz();startQuiz(l,'Cram',false,{cram:true})},ids);await answer(false);await ev(()=>{park('practice');ui.swapOk=true;startQuiz(['own-1'],'Notes',false,{peek:true});ui.swapOk=false;leaveQuiz()});
chk('a replaced block is kept',await ev(()=>S.blocks.length===3&&S.blocks[0].title==='Cram'&&S.blocks[0].cram));
// timed and simulation
await ev(l=>startQuiz(l,'Timed block',true),ids);await answer(true);await p.click('button:has-text("End session")');
chk('a timed block lists what was not reached',await ev(()=>S.blocks[0].r.length===3&&S.blocks[0].r.filter(e=>e[1]==null).length===2));
chk('timed summary still reviews every question',await ev(()=>document.querySelectorAll('.duo>.item').length===3));
await ev(()=>{leaveQuiz();startSim('CP');const Q=ui.quiz;Q.picks[Q.ids[0]]=byId(Q.ids[0]).answer;simFinish()});
chk('simulation kept',await ev(()=>S.blocks.length===5&&/simulation/.test(S.blocks[0].title)&&S.blocks[0].r.length===ui.quiz.ids.length));
// review: nothing in the schedule or history moves
await ev(()=>{leaveQuiz();ui.tab='practice';render()});
chk('listed newest first',await ev(()=>[...document.querySelectorAll('[data-past] b')].map(x=>x.textContent).join()===S.blocks.map(x=>x.title).join()));
const state=()=>ev(()=>JSON.stringify([S.answers,S.hist,S.log,S.blocks]));
const before=await state();
await p.locator('[data-past] button:has-text("Review")').last().click();
const text=()=>ev(()=>document.querySelector('[data-review]').innerText);
chk('review shows pick, answer and explanation',/You chose: bb/.test(await text())&&/Answer: aa/.test(await text())&&/Because\./.test(await text()),await text());
await p.click('text=← Back to Practice');chk('back closes it',await ev(()=>!document.querySelector('[data-review]')&&!!document.querySelector('[data-past]')));
chk('reviewing changed nothing',before===await state());
// an edited and then a deleted question
await ev(()=>{const q=byId('own-1');q.choices=['only','two'];q.et=Date.now()+1e4;ui.past=S.blocks.at(-1).at;render()});
chk('edited question',/edited this question/.test(await text())&&/Answer: only/.test(await text()),await text());
await ev(()=>{S.custom=[];delete S.answers['own-1'];render()});
chk('deleted question',/no longer in your bank/.test(await text()),await text());
chk('nothing to retry once the only miss is gone',await p.locator('button:has-text("Retry missed")').count()===0);
await ev(()=>{ui.quiz=null;ui.past=null;setting('again',0);const l=SAMPLE.filter(q=>!q.passage&&!q.card).slice(5,7).map(q=>q.id);startQuiz(l,'Practice')});await answer(false);await ev(()=>next());await answer(true);await ev(()=>{next();leaveQuiz();ui.tab='practice';render()});
await p.locator('[data-past] button:has-text("Retry missed (1)")').first().click();chk('retry missed starts the miss',await ev(()=>ui.quiz?.ids.length===1&&ui.quiz.title==='Retry missed'));
await ev(()=>{ui.quiz=null;ui.tab='practice';render()});
// reload, the full backup on another computer, merging two copies, the cap and a damaged entry
const n=await ev(()=>S.blocks.length),kept=await ev(()=>JSON.stringify(S.blocks));
await p.reload();await ready();chk('survives a reload',kept===await ev(()=>JSON.stringify(S.blocks)));
const file=await ev(()=>window.__full());
const other=await(await b.newContext()).newPage();other.on('pageerror',e=>errs.push(String(e)));await other.goto(url);await other.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
chk('in the full backup and back on another computer',kept===await other.evaluate(f=>{restoreFull(JSON.parse(f));return JSON.stringify(S.blocks)},file));
chk('merge keeps both, newest first',await ev(n=>{const a=load({...S,ts:2}),o=load({...S,ts:1,blocks:[{at:1,title:'Other computer',r:[['x',0,1,5]]},S.blocks[0]]}),m=merge(a,o);return m.blocks.length===n+1&&m.blocks.at(-1).title==='Other computer'&&m.blocks[0].at===S.blocks[0].at},n));
chk('capped, damaged dropped',await ev(()=>{const l=load({blocks:[{at:5},null,...Array.from({length:130},(_,i)=>({at:1000-i,title:'t',r:[]}))]}).blocks;return l.length===100&&l[0].at===1000&&merge(load({blocks:l}),load({blocks:[{at:2000,title:'n',r:[]}]})).blocks.length===100}));
// Show filter
const count=v=>ev(v=>{ui.tab='practice';ui.pf.status=v;render();return parseInt([...document.querySelectorAll('p.muted')].find(x=>/questions match/.test(x.textContent)).textContent)},v);
await ev(()=>{const l=SAMPLE.filter(q=>!q.passage&&!q.card).slice(10,12);S=blank();S.answers[l[0].id]={ivl:3,ease:2.5,right:1,wrong:0,ms:0,due:day()+3,last:'r'};S.flags[l[1].id]=true});
chk('right last time',await count('right')===1);chk('saved for later',await count('saved')===1);
// the badge on the study card
await ev(()=>{ui.pf.status='all';const q=SAMPLE.find(x=>!x.passage&&!x.card);S.answers={[q.id]:{ivl:30,ease:2.5,right:4,wrong:0,ms:0,due:day(),last:'r'}};startQuiz([q.id],'Practice')});
const badge=await ev(()=>{const e=document.querySelector('.studybar [data-state]'),c=getComputedStyle(e),probe=h('i',{style:'color:var(--due)'});document.body.append(probe);const due=getComputedStyle(probe).color;probe.remove();return {word:e.textContent,solid:c.backgroundColor===due}});
chk('a mature card has a solid green badge saying so',badge.word==='Mature'&&badge.solid,badge);
// a timed block that was left and discarded counts what was never answered
await ev(()=>{S=blank();ui.quiz=null;const l=SAMPLE.filter(q=>!q.passage&&!q.card).slice(20,24).map(q=>q.id);startQuiz(l,'Timed block',true)});await answer(true);await ev(()=>{park('today');dropQ()});
chk('a discarded timed block is scored out of all of it',await ev(()=>S.blocks[0].r.length===4&&S.blocks[0].r.filter(e=>e[2]).length===1),await ev(()=>JSON.stringify(S.blocks[0])));
chk('retry leaves suspended and finished questions alone',await ev(()=>{const r=S.blocks[0].r;S.susp[r[1][0]]=true;S.answers[r[2][0]]={fin:true,ivl:1,right:1,wrong:0,ms:0,due:day()+36500};ui.tab='practice';render();return document.querySelector('[data-past]').innerText.includes('Retry missed (1)')}));
chk('a retry after today\'s cards stays out of Previous tests',await ev(()=>{S=blank();const q=SAMPLE.find(x=>!x.passage&&!x.card);startQuiz([q.id],'Today',false,{deck:{keys:null}});ui.quiz.picked=(q.answer+1)%4;ui.quiz.conf='s';setting('again',0);submit();next();
  const btn=[...document.querySelectorAll('button')].find(x=>x.textContent.startsWith('Retry missed'));if(!btn)return false;btn.click();ui.quiz.picked=q.answer;ui.quiz.conf='s';submit();next();return S.blocks.length===0}));
await b.close();console.log(JSON.stringify({fail,errs}));process.exit(fail.length||errs.length?1:0)})();
