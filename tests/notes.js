// Notes can be written on any question and are all listed with the question and its answer.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));const chk=(n,c)=>{if(!c)fail.push(n)};
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const ev=(f,a)=>p.evaluate(f,a);
chk('empty page says how',await ev(()=>{ui.tab='notes';render();return document.querySelector('.card').innerText.includes('No notes yet')}));
await ev(()=>startQuiz([SAMPLE[0].id,SAMPLE[1].id],'x'));
await p.click('.notefold summary');await p.fill('#note','zebra before answering');
await p.click('.choices button >> nth=0');
chk('note box stays open and typing picks nothing extra',await ev(()=>document.querySelector('.notefold').open&&document.querySelector('#note').value==='zebra before answering'));
await ev(()=>{ui.quiz.conf='s';submit()});await p.fill('#note','zebra after');
chk('note saved after answering',await ev(()=>S.notes[ui.quiz.ids[0]]==='zebra after'));
await ev(()=>{ui.quiz=null;S.custom=[{id:'cnote',card:true,q:'Front side?',back:'Back side',choices:[],answer:0,why:'',passage:'',topic:'t',section:'BB',subj:'BIO'}];startQuiz(['cnote'],'c')});
await p.click('button:has-text("Show answer")');await p.fill('#note','card note');
await ev(()=>{ui.quiz=null;ui.tab='notes';ui.nv=null;render()});
chk('tab counts notes',(await p.textContent('role=tab[name^="Notes"]'))==='Notes (2)');
chk('each note shows question and answer',await ev(()=>[...document.querySelectorAll('[data-note]')].every(d=>{const q=byId(d.dataset.note);return d.innerText.includes(q.q.slice(0,30))&&d.innerText.includes(answerText(q).slice(0,30))&&d.querySelector('textarea').value===S.notes[q.id]})));
await p.click('#nk');await p.keyboard.type('zebra',{delay:20});await p.waitForTimeout(400);
chk('search as you type',await ev(()=>document.querySelectorAll('[data-note]').length===1&&document.activeElement.id==='nk'));
await p.fill('[data-note] textarea','zebra edited');chk('editing here saves',await ev(()=>Object.values(S.notes).includes('zebra edited')));
await p.fill('[data-note] textarea','   ');chk('an emptied note is removed',await ev(()=>noteIds().length===1));
chk('menu opens notes',await ev(()=>{ui.tab='today';window.__menu('notes');return ui.tab==='notes'}));
// merge keeps the note written last, and never throws an untimed one away
chk('the newer note wins a merge',await ev(()=>{const s=(t,notes,noteT)=>({...blank(),ts:t,notes,noteT});const a=merge(s(9,{x:'short'},{x:1}),s(5,{x:'short and longer'},{x:2}));
  const b=merge(s(9,{y:'one'},{}),s(5,{y:'one two'},{}));const c=merge(s(9,{z:'left'},{}),s(5,{z:'right'},{}));const d=merge(s(9,{},{w:3}),s(5,{w:'gone'},{w:1}));
  return a.notes.x==='short and longer'&&b.notes.y==='one two'&&c.notes.z.includes('left')&&c.notes.z.includes('right')&&!('w' in d.notes)}));
chk('a note keeps its text through skewed clocks and a removed question',await ev(()=>{const s=(t,notes,noteT)=>({...blank(),ts:t,notes,noteT});
  S.noteT.sk=Date.now()+180000;const was=S.noteT.sk;setNote('sk','corrected');const later=S.noteT.sk>was;delete S.notes.sk;delete S.noteT.sk;
  return later&&merge(s(9,{},{q:5}),s(5,{q:'kept'},{q:5})).notes.q==='kept'&&!('q' in merge(s(9,{},{q:6}),s(5,{q:'old'},{q:5})).notes)}));
chk('back then next keeps results lined up',await ev(()=>{S.susp={};S.prefs={...S.prefs,retry:2};ui.quiz=null;startQuiz([SAMPLE[30].id,SAMPLE[31].id,SAMPLE[32].id],'x');const Q=ui.quiz,go1=right=>{const q=byId(Q.ids[Q.i]);Q.picked=right?q.answer:(q.answer+1)%4;Q.conf='s';submit()};
  go1(true);next();go1(false);const missed=Q.ids[1],len=Q.ids.length;suspendHere();go(-1);go(1);return Q.ids[1]===missed&&Q.ids.length===len-1&&Q.res[1].id===missed&&Q.done}));
await ev(()=>{S.susp={};ui.quiz=null;startQuiz([SAMPLE[33].id],'x');ui.quiz.picked=0;ui.quiz.conf='s';render()});await p.focus('.notefold summary');await p.keyboard.press('Enter');
chk('Enter on the note heading opens it and does not submit',await ev(()=>!ui.quiz.done&&document.querySelector('.notefold').open));
chk('reset keeps notes and exam scores',await ev(async()=>{ui.quiz=null;S.notes={[SAMPLE[0].id]:'keep me'};S.exams=[{id:'e',name:'n',date:iso(),s:{},total:500}];S.perDay=33;ui.tab='bank';render();ui.confirmReset=true;render();
  [...document.querySelectorAll('button')].find(x=>x.textContent.startsWith('Click again to erase')).click();await new Promise(r=>setTimeout(r,100));return S.notes[SAMPLE[0].id]==='keep me'&&S.exams.length===1&&S.perDay===33&&!Object.keys(S.answers).length}));
chk('the saved text is the whole state',await ev(()=>{S.time={[day()]:5};grade(SAMPLE[40],true,900,'s');return JSON.stringify(load(JSON.parse(localStorage.getItem('mcatqb'))))===JSON.stringify(load(JSON.parse(JSON.stringify(S))))}));
for(const w of [320,380,1280]){await p.setViewportSize({width:w,height:800});const o=await ev(()=>{render();return document.documentElement.scrollWidth-innerWidth});if(o>1)fail.push('overflow '+w+' '+o)}
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
