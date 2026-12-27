// Passage tables and graphs, the periodic table, cross-out in simulations, passage mix, full review and saved full-length scores.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));const chk=(n,c)=>{if(!c)fail.push(n)};
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const ev=f=>p.evaluate(f);
chk('table and graph',await ev(()=>{const v=passageView({passage:'Intro.\nA | B\n---|---\n1 | 2\nAfter.',fig:{title:'t',x:'x',y:'y',series:[{name:'s',points:[[0,1],[1,2]]}]}});return v.querySelectorAll('tr').length===2&&v.querySelectorAll('th').length===2&&!!v.querySelector('svg polyline')&&v.querySelectorAll('p').length===2}));
chk('every built-in graph draws',await ev(()=>SAMPLE.filter(q=>q.fig).every(q=>!passageView(q).innerHTML.includes('NaN'))));
chk('periodic table',await ev(()=>{const c=[...Array(118)].map((_,i)=>cell(i+1).join());return periodicTable().querySelectorAll('.ptable div').length===118&&new Set(c).size===118&&cell(26).join()==='4,8'&&cell(57).join()==='8,3'&&cell(72).join()==='6,4'&&cell(118).join()==='7,18'}));
chk('science simulation is mostly passages',await ev(()=>{startSim('CP');const n=ui.quiz.ids.length,k=ui.quiz.ids.filter(i=>byId(i).passage).length;return n>=55&&n<=59&&k>=38}));
await p.click('button[aria-label="Cross out choice A"]');
chk('cross out in a simulation',await ev(()=>!!document.querySelector('.choice.struck')));
chk('review shows choice and reasons',await ev(()=>{ui.quiz.picks[ui.quiz.ids[0]]=0;simFinish();const t=document.body.innerText;const ok=t.includes('You chose:')&&!!document.querySelector('details summary');ui.quiz=null;render();return ok}));
chk('full-length score is saved once',await ev(()=>{S.exams=[];startFull();for(let k=0;k<4;k++){simFinish();if(k<3)startSim(FULL[k+1],true)}const e=S.exams;ui.quiz=null;render();return e.length===1&&e[0].name===APPFL&&e[0].total>=472&&Object.keys(e[0].s).length===4}));
// looking is not doing, undo goes back to its own day, a redraw keeps the reading place, CARS is full length
chk('unanswered sim views are not done',await ev(()=>{S.log={};S.answers={};startSim('PS');const Q=ui.quiz;Q.ids.forEach(i=>Q.spent[i]=3000);Q.picks={};Q.t0=Date.now();simFinish();ui.quiz=null;render();return doneToday()===0&&streak()===0}));
chk('undo keeps to its own day',await ev(()=>{S.log={};S.answers={};const q=SAMPLE[50];startQuiz([q.id],'x');ui.quiz.picked=q.answer;ui.quiz.conf='s';submit();
  const d=day();S.log[d-1]=S.log[d];delete S.log[d];ui.quiz.undo.d=d-1;undo();ui.quiz=null;return !S.log[d]&&!S.log[d-1]}));
chk('CARS simulation is full length',await ev(()=>{S.answers={};for(let i=0;i<30;i++){startSim('CARS');if(ui.quiz.ids.length!==53)return false;ui.quiz=null}render();return true}));
await p.setViewportSize({width:380,height:800});
chk('passage keeps its place',await ev(()=>{startSim('CARS');const e=$('.passage');e.scrollTop=200;ui.quiz.picks[ui.quiz.ids[0]]=1;render();const t=$('.passage').scrollTop;ui.quiz=null;render();return t===200}));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
