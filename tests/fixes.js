// Regression tests for bugs found in the December audit.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));const chk=(n,c)=>{if(!c)fail.push(n)};
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const ev=(f,a)=>p.evaluate(f,a);
const r=await ev(()=>{const R={},Q=SAMPLE.filter(q=>!q.card),id=i=>Q[i].id;
  // same-day repeats must not stretch the gap; a miss still resets; a late review still grows
  for(let i=0;i<5;i++)grade(Q[0],true,1,'s');{const x=ans(id(0)).due;grade(Q[0],true,1,'s');R.sameDay=ans(id(0)).due===x&&x===day()+30}
  S.answers[id(1)]={ivl:20,ease:2.5,right:3,wrong:0,ms:0,due:day()+10,ld:day()-10,last:'r'};grade(Q[1],true,1,'s');const part=ans(id(1)).ivl;S.answers[id(1)]={ivl:20,ease:2.5,right:3,wrong:0,ms:0,due:day(),ld:day()-20,last:'r'};grade(Q[1],true,1,'s');R.partial=part>20&&part<ans(id(1)).ivl;
  S.answers[id(2)]={ivl:8,ease:2.5,right:3,wrong:0,ms:0,due:day(),ld:day()-8,last:'r'};grade(Q[2],true,1,'s');R.onTime=ans(id(2)).ivl>=20&&ans(id(2)).ivl<=40;
  grade(Q[0],false,1,'s');R.miss=ans(id(0)).ivl===1;
  // an unsuspended leech is not suspended again by its next miss
  for(let i=0;i<8;i++)grade(Q[3],false,1);R.leech=!!S.susp[id(3)];bulk([id(3)],'unsuspend');grade(Q[3],false,1);R.leechAgain=!S.susp[id(3)];
  // undo of the miss that made a leech lifts the suspension, and works with a full history
  for(let i=0;i<7;i++)grade(Q[4],false,1);S.hist=[...Array(HIST_MAX-1)].map((_,i)=>[i,'x',1,1,'s',1,0]).concat([[9,'last',1,1,'s',1,0]]);
  startQuiz([id(4)],'P');ui.quiz.picked=(Q[4].answer+1)%4;ui.quiz.conf='s';submit();const was=!!S.susp[id(4)];undo();R.undo=was&&!S.susp[id(4)]&&!tagsOf(id(4)).includes('leech')&&S.hist.at(-1)[1]==='last'&&ans(id(4)).wrong===7;ui.quiz=null;
  // flashcards in cram mode leave the schedule alone
  importText('[{"front":"F1","back":"B1"}]');const c=S.custom.at(-1).id;startQuiz([c],'Cram',false,{cram:true});ui.quiz.picked=1;cardAnswer('g');R.cardCram=!ans(c);ui.quiz=null;
  // questions never opened in a simulation are not recorded as misses, but still count against the score
  S.answers={};S.susp={};startSim('CP');const n=ui.quiz.ids.length,first=ui.quiz.ids[0];ui.quiz.picks[first]=byId(first).answer;simFinish();R.sim=Object.keys(S.answers).length===1&&ui.quiz.res.length===n;ui.quiz=null;
  // simulations prefer unseen questions
  S.answers={};const cp=simPool('CP');cp.slice(0,200).forEach(q=>S.answers[q.id]={ivl:3,ease:2.5,right:1,wrong:0,ms:0,due:day()+3});startSim('CP');R.unseen=ui.quiz.ids.filter(i=>ans(i)).length<=5;ui.quiz=null;S.answers={};
  // tags: removing by the words typed
  addTag(id(5),'Red Flag');bulk([id(5)],'untag','red flag');R.untag=!tagsOf(id(5)).length;
  // yesterday's misses are not offered as "missed today"
  S.prefs={...S.prefs,retry:2};grade(Q[6],false,1);ans(id(6)).rl-=864e5;R.oldMiss=!relearnIds().includes(id(6));
  // Anki export escapes characters HTML would swallow
  const lt=Q.find(q=>q.q.includes('ΔH < 0'));grade(lt,false,1);R.anki=ankiExport('all').text.includes('ΔH &lt; 0')&&exportMissed().includes('&lt;');
  // blank question refused; exam date sanitised; stale session refused
  R.blank=/invalid/.test(importText('[{"q":"  ","choices":["a","b"],"answer":0}]'));R.exam=load({exam:'soon'}).exam==='';
  pendingQ={left:0,Q:{ids:['gone'],i:0,res:[],title:'x'}};resumeQ();R.stale=ui.quiz===null&&pendingQ===null;
  // rating an answer saved by an old version cannot produce a broken interval
  S.answers[id(7)]={ivl:5,ease:2.5,right:1,wrong:0,ms:0,due:day()};rate(Q[7],'e');R.oldRate=Number.isFinite(ans(id(7)).ivl)&&Number.isFinite(ans(id(7)).ease);
  // deleting a question cannot leave another with the wrong set of choices
  importText(JSON.stringify([{q:'two?',choices:['a','b'],answer:0},{q:'five?',choices:['a','b','c','d','e'],answer:4}]));const [x,y]=S.custom.slice(-2).map(q=>q.id);startQuiz([x,y],'P');del(x);R.del=document.querySelectorAll('.choice').length===5;
  return R});
for(const[k,v]of Object.entries(r))chk(k,v);
await p.keyboard.press('5');chk('fifth choice by key',await ev(()=>ui.quiz.picked===order(ui.quiz,byId(ui.quiz.ids[0]))[4]));
// the timer keeps its value when the page redraws
await ev(()=>{ui.quiz.t0=Date.now()-65000;render()});chk('timer survives redraw',await ev(()=>/^1:0/.test(document.querySelector('#timer').textContent)));
// content: explanations must not name choices by letter or refer to other questions, since both are shuffled
chk('content refs',await ev(()=>SAMPLE.every(q=>![q.q,q.why,...(q.ex||[])].some(t=>/\b([Cc]hoice|[Oo]ption|[Aa]nswer) [A-D]\b|previous (question|problem)/.test(t||'')))));
chk('no duplicate science stems',await ev(()=>{const s=SAMPLE.filter(q=>!q.passage).map(q=>q.q);return new Set(s).size===s.length}));
if(errs.length)fail.push('errs');console.log(JSON.stringify({ok:!fail.length,fail,errs}));await b.close();process.exit(fail.length?1:0)})();
