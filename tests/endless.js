// Endless study never runs out, stays in its subject, starts a new round after everything, survives a reload and ends with a score.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));const chk=(n,c)=>{if(!c)fail.push(n)};
const url='file://'+path.join(__dirname,'..','index.html'),ev=(f,a)=>p.evaluate(f,a),ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.goto(url);await ready();
// answers n questions correctly, moving on each time
const play=n=>ev(n=>{for(let i=0;i<n;i++){const Q=ui.quiz,q=byId(Q.ids[Q.i]);if(q.card){Q.picked=1;cardAnswer('g')}else{Q.picked=q.answer;Q.conf='s';submit()}next()}},n);
await p.click('text=Endless: all subjects');chk('starts',await ev(()=>ui.quiz.endless==='all'&&ui.quiz.ids.length>=10));
await play(60);chk('keeps going',await ev(()=>ui.quiz.i===60&&ui.quiz.i<ui.quiz.ids.length-1));
chk('no repeats in a round',await ev(()=>new Set(ui.quiz.ids).size===ui.quiz.ids.length));
await p.reload();await ready();await p.click('text=Resume');await play(1);
chk('resumes and goes on',await ev(()=>ui.quiz.endless==='all'&&ui.quiz.i===61));
await p.click('button:has-text("Finish")');chk('score on finish',await ev(()=>/complete/.test(document.body.innerText)&&/61 \/ 61/.test(document.body.innerText)));
await ev(()=>{ui.quiz=null;ui.tab='subjects';render()});await p.click('button[aria-label="Endless Sociology"]');
const n=await ev(()=>live().filter(q=>subjOf(q)==='SOC').length);await play(n+25);
chk('second round, same subject',await ev(()=>ui.quiz.round===2&&ui.quiz.ids.every(id=>subjOf(byId(id))==='SOC')&&ui.quiz.i<ui.quiz.ids.length-1));
chk('first round asked everything once',await ev(n=>new Set(ui.quiz.ids.slice(0,n)).size===n,n));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
