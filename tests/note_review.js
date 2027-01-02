// Reviewing your own notes on a growing schedule, and the retired 1.11.0 questions (ids r11...).
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),errs=[],fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
const open=async seed=>{const p=await (await b.newContext()).newPage();p.on('pageerror',e=>errs.push(String(e)));
  if(seed)await p.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');for(const[k,v]of Object.entries(s))localStorage.setItem(k,v)}},seed);
  await p.goto(url);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);return p};
let p=await open(),ev=(f,a)=>p.evaluate(f,a);

// ---------- retired questions
chk('untouched retired questions are nowhere',await ev(()=>{const r=SAMPLE.filter(q=>q.id.startsWith('r11'));return r.length===385&&bank().length===SAMPLE.length-385&&!bank().some(q=>q.id.startsWith('r11'))&&!live().some(q=>q.id.startsWith('r11'))
  &&!todayQueue().some(id=>id.startsWith('r11'))&&r.every(q=>byId(q.id))&&JSON.parse(window.__full()).questions.length===bank().length}));
chk('each way of touching one keeps it',await ev(()=>{const r=SAMPLE.filter(q=>q.id.startsWith('r11')).map(q=>q.id);grade(byId(r[0]),true,900,'s');S.notes[r[1]]='n';S.flags[r[2]]=true;S.tags[r[3]]=['x'];S.susp[r[4]]=true;S.bury[r[5]]=day()-3;S.hist.push([1,r[6],1,1,'s',1,0]);
  const have=new Set(bank().map(q=>q.id));return r.slice(0,7).every(id=>have.has(id))&&!have.has(r[7])&&have.size===SAMPLE.length-385+7}));
chk('and letting go hides it again',await ev(()=>{const id=SAMPLE.filter(q=>q.id.startsWith('r11'))[2].id;delete S.flags[id];return !bank().some(q=>q.id===id)&&!!byId(id)}));
chk('an import cannot take a retired id',await ev(()=>{const q=SAMPLE.filter(x=>x.id.startsWith('r11'))[20];importText(JSON.stringify([{...q,q:'A different question entirely?'}]));return !S.custom.some(c=>c.id===q.id)}));

// ---------- an upgrade from 1.11.0, with retired questions studied and a session parked on untouched ones
{const store=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','save-1.11.0.json'))),S0=JSON.parse(store.mcatqb),Z=JSON.parse(store.mcatqb_quiz);
  S0.notes.r11cars023='kept note';S0.flags.r11cars024=true;Z.Q.ids=['r11cars023','r11cars025'];Z.Q.res=[];Z.Q.i=0;Z.Q.done=false;Z.Q.orders={};Z.Q.picked=null;delete Z.Q.undo;
  p=await open({mcatqb:JSON.stringify(S0),mcatqb_quiz:JSON.stringify(Z)});
  chk('touched ones stay after the upgrade',await ev(()=>{const have=new Set(bank().map(q=>q.id));return have.has('r11cars023')&&have.has('r11cars024')&&!have.has('r11cars025')&&S.notes.r11cars023==='kept note'}));
  chk('a parked session keeps its questions',await ev(()=>pendingQ&&pendingQ.Q.ids.join()==='r11cars023,r11cars025'));}


// ---------- the notes schedule
p=await open();
const Q=await ev(()=>SAMPLE.slice(0,14).map(q=>q.id));
chk('a new note is filed under today, due in two days',await ev(Q=>{setNote(Q[0],'first');const d=S.noteD[Q[0]];return d===day()&&S.noteR[d].due===d+2&&S.noteR[d].step===1},Q));
chk('editing, and clearing then retyping, keep the day',await ev(Q=>{const id=Q[1],t=day();S.notes[id]='old';S.noteT[id]=Date.now()-9*864e5;setNote(id,'edited');const a=S.noteD[id];setNote(id,'');const gone=!noteSets().get(a)?.includes(id);setNote(id,'typed again');return a===t-9&&gone&&S.noteD[id]===a},Q));
chk('a note with no time goes in Earlier notes',await ev(Q=>{S.notes[Q[2]]='x';return noteSets().get(0).includes(Q[2])&&setName(0)==='Earlier notes'},Q));
chk('rated 7: read that evening, then 2, 7, 10, 14, 28 days, then done',await ev(()=>{const d=day();let r={step:1,due:d+2},t=d;const gaps=[];for(let i=0;i<8&&r.due;i++){r=noteRated(d,r,7,t);if(r.due){gaps.push(r.due-t);t=r.due}}return gaps.join()==='2,7,10,14,28'&&r.due===0&&r.step===6}));
chk('unrated, the first review is still followed by 7',await ev(()=>{const d=day()-2,r=noteRated(d,{step:1,due:d+2},7);return r.due-day()===7&&r.step===2}));
chk('each rating scales the next gap',await ev(()=>{const d=day()-9,g=n=>noteRated(d,{step:2,due:day(),last:day()-7},n);return [4,5,6,7,8,9,10].map(n=>g(n).due-day()).join()==='5,6,8,10,15,20,30'&&[4,5,6,7,8,9,10].every(n=>g(n).step===3)}));
chk('1 to 3 come back tomorrow and do not move on',await ev(()=>{const d=day()-9;return [1,2,3].every(n=>{const r=noteRated(d,{step:3,due:day(),last:day()-7},n);return r.due===day()+1&&r.step===3})&&noteRated(day(),{step:1,due:day()+2},2).step===0}));
chk('keep going is every 28 days',await ev(()=>{const r=noteRated(day()-99,{step:6,due:day(),last:day()-28},7);return r.due===day()+28&&r.step===6}));
chk('an exam pulls one last review to two days before it, then nothing',await ev(()=>{const t=day(),E=t+20,at=n=>new Date(n*864e5).toISOString().slice(0,10);S.exam=at(E);
  const far={step:4,due:t+28,last:t},before=noteDue(t-30,far)===E-2,after=noteDue(t-30,{step:5,due:E+12,last:E-2})===null,near=noteDue(t-30,{step:3,due:t+10,last:t})===t+10;
  S.exam=at(t+2);const tomorrow=noteDue(t-3,{step:2,due:t+7,last:t})===null&&noteDue(t-3,{step:2,due:t+7,last:t-1})===t;S.exam=at(t-1);const past=noteDue(t-30,far)===t+28;S.exam='';return before&&after&&near&&tomorrow&&past}));
chk('the plan stops at the exam',await ev(()=>{S.exam=new Date((day()+20)*864e5).toISOString().slice(0,10);const k=[...notePlan().keys()];S.exam='';return k.length>0&&Math.max(...k)<day()+20}));
chk('old sets start one a day, oldest first, recent ones keep their two days',await ev(Q=>{S=blank();const t=day();[[3,30],[4,20],[5,10],[6,1]].forEach(([i,ago])=>{S.notes[Q[i]]='n';S.noteT[Q[i]]=Date.now()-ago*864e5});S.notes[Q[7]]='no time';const ts=S.ts;render();
  const due=[0,t-30,t-20,t-10,t-1].map(d=>S.noteR[d]?.due-t),once=JSON.stringify(S.noteR);render();return due.join()==='0,1,2,3,1'&&JSON.stringify(S.noteR)===once&&notesToReview().length===1},Q));
chk('a missed day stays due and counts from the day it is done',await ev(()=>{const d=day()-30;S.noteR[d].due=day()-4;render();const late=notesToReview().some(x=>x[0]===d);rateNotes(d,7);return late&&S.noteR[d].due===day()+7}));
chk('merge keeps the later review and the earliest day',await ev(()=>{const s=(ts,noteD,noteR)=>({...blank(),ts,noteD,noteR}),A=s(9,{x:20},{5:{step:2,due:30,last:12},6:{step:1,due:8}}),B=s(5,{x:10,y:3},{5:{step:3,due:50,last:15},7:{step:1,due:9}});
  return [merge(A,B),merge(B,A)].every(m=>m.noteD.x===10&&m.noteD.y===3&&m.noteR[5].last===15&&m.noteR[6].due===8&&m.noteR[7].due===9)&&merge(s(9,{},{5:{step:4,due:60,last:20}}),B).noteR[5].step===4}));
chk('damaged records are dropped on load',await ev(()=>{const l=load({noteD:{a:1,b:'x'},noteR:{1:{step:1,due:3},2:null,3:{step:'a'}}});return Object.keys(l.noteD).join()==='a'&&Object.keys(l.noteR).join()==='1'}));

// the screens
await ev(Q=>{S=blank();ui.msg='';const t=day();for(const[id,ago]of[[Q[8],2],[Q[9],2],[Q[10],0]]){S.notes[id]='note '+id;S.noteT[id]=Date.now()-ago*864e5}ui.tab='today';render()},Q);
chk('Today says what is due',(await p.textContent('[data-notes-due]')).startsWith('1 day of notes to review'));
await p.click('button:has-text("Review notes")');
chk('the Notes tab lists the set, tonight\'s read, the plan and every note',await ev(()=>document.querySelectorAll('[data-set]').length===2&&document.querySelector('[data-plan]').rows.length>3&&document.querySelectorAll('[data-note]').length===3));
await p.click('[data-set] button:has-text("Review")');
chk('review shows question, answer, note and ten dated buttons',await ev(()=>{const n=[...document.querySelectorAll('[data-note]')];return n.length===2&&n.every(x=>{const q=byId(x.dataset.note);return x.innerText.includes(q.q.slice(0,30))&&x.innerText.includes('Answer:')&&x.querySelector('textarea').value===S.notes[q.id]})&&document.querySelectorAll('[data-rate]').length===10&&[...document.querySelectorAll('[data-rate] small')].every(x=>x.textContent.trim())}));
await p.fill('[data-note] textarea','better words');
chk('editing on the review screen saves and keeps the set',await ev(Q=>Object.values(S.notes).includes('better words')&&noteSets().get(day()-2).length===2,Q));
for(const w of[390,1280]){await p.setViewportSize({width:w,height:800});const o=await ev(()=>{render();return document.documentElement.scrollWidth-innerWidth});chk('review overflow '+w,o<=1)}
await p.click('[data-rate="9"]');
chk('rating files the next review',await ev(()=>{const r=S.noteR[day()-2];return r.rate===9&&r.due===day()+14&&r.step===2&&!ui.nr&&document.querySelectorAll('[data-set]').length===1&&ui.msg.includes('rated 9')}));
for(const w of[390,1280]){await p.setViewportSize({width:w,height:800});const o=await ev(()=>{render();return document.documentElement.scrollWidth-innerWidth});chk('notes overflow '+w,o<=1)}
chk('finished sets offer keep going',await ev(()=>{const d=day()-2;S.noteR[d]={step:6,due:0,last:day()-1};render();document.querySelector('details [data-set] button').click();return S.noteR[d].due===day()+28}));
const kept=await ev(()=>JSON.stringify([S.noteD,S.noteR]));await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
chk('survives a reload',await ev(k=>JSON.stringify([S.noteD,S.noteR])===k,kept));
const file=await ev(()=>window.__full());p=await open();
chk('a full backup brings it to another computer, and reset keeps it',await ev(async([f,k])=>{importText(f);const came=JSON.stringify([S.noteD,S.noteR])===k;ui.tab='bank';render();ui.confirmReset=true;render();
  [...document.querySelectorAll('button')].find(x=>x.textContent.startsWith('Click again to erase')).click();await new Promise(r=>setTimeout(r,100));return came&&JSON.stringify([S.noteD,S.noteR])===k},[file,kept]));

// old notes from a 1.11.0 save
{const store=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','save-1.11.0.json'))),old=JSON.parse(store.mcatqb);
  p=await open(store);
  chk('old notes are filed without being changed',await ev(o=>{const d=Object.keys(o.notes).map(id=>tsDay(o.noteT[id]));return JSON.stringify(S.notes)===JSON.stringify(o.notes)&&JSON.stringify(S.noteT)===JSON.stringify(o.noteT)&&Object.keys(o.notes).every((id,i)=>S.noteD[id]===d[i]&&S.noteR[d[i]].due>=day())},old));}

console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
