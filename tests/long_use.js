// Years of use and imported banks: every question has a subject, imports keep it, and nothing is dropped, slow or lost.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await (await b.newContext()).newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));const chk=(n,c)=>{if(!c)fail.push(n)};
const url=require('./lib/serve'),ev=(f,a)=>p.evaluate(f,a),ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded,null,{timeout:60000});
await p.goto(url);await ready();
chk('every built-in question has a subject',await ev(()=>SAMPLE.every(q=>SUBJ[q.subj])));
chk('audit moves',await ev(()=>['r4c16 GC Gases','r6genchem403 BC Protein techniques','r4p44 SOC Social interaction'].every(s=>{const[i,k,...t]=s.split(' ');return subjOf(byId(i))===k&&byId(i).topic===t.join(' ')})));
chk('subject names on import',await ev(()=>{const names=['Biochemistry','Organic Chemistry','General Chemistry','Physics','Sociology','Psychology','Biology','orgo','Chem/Phys'];
  importText('subject,question,A,B,answer\n'+names.map(n=>n+',Q '+n+',x,y,A').join('\n'));return S.custom.slice(-9).map(subjOf).join()==='BC,OC,GC,PHY,SOC,PSY,BIO,OC,GC'}));
chk('same stem, different passage is kept',await ev(()=>{const n=S.custom.length;importText(JSON.stringify(['one','two'].map(x=>({q:'Main idea?',choices:['a','b'],answer:0,passage:x}))));return S.custom.length===n+2}));
chk('same file twice adds nothing',await ev(()=>{const t='question,A,B,answer\nOnce?,x,y,A';importText(t);return importText(t).startsWith('Added 0')}));
chk('two external misses, one source',await ev(()=>{const n=S.custom.length;for(const key of['A','C'])importText(JSON.stringify([{ext:true,src:'UW',key,subj:'PHY',topic:'Optics'}]));return S.custom.length===n+2&&subjOf(S.custom[n])==='PHY'&&S.custom[n].section==='CP'}));
chk('blank column does not move the answer',await ev(()=>{importText('question,A,B,C,D,answer\nGap?,first,,third,fourth,C');const q=S.custom.at(-1);importText('question,A,B,C,D,answer\nEmpty key?,first,,third,fourth,B');return q.choices[q.answer]==='third'&&S.custom.at(-1)===q}));
// a bank far past the ~5 MB browser store
const t=await ev(()=>{const w='x'.repeat(900);for(let i=0;i<8000;i++){S.custom.push({id:'cz'+i,section:'BB',subj:'BIO',topic:'t',q:i+w,choices:['a','b'],answer:0,why:'',passage:''});if(i<2000)S.flags['cz'+i]=true}
  save(true);ui.tab='saved';const s=performance.now();render();return {ms:performance.now()-s,lsOk}});
chk('saved tab stays quick ('+Math.round(t.ms)+' ms)',t.ms<1000);chk('the test fills the browser store',t.lsOk===false);
await p.waitForTimeout(800);await ev(()=>{S.notes.last='kept';save()});await p.waitForTimeout(400);
chk('says it saved',await ev(()=>/backup store/.test(syncText())));
await p.reload();await ready();
chk('nothing lost past the limit',await ev(()=>S.notes.last==='kept'&&S.custom.length>=8000&&Object.keys(S.flags).length===2000));
chk('large copies are capped',await ev(()=>{for(let i=0;i<14;i++){S.notes.n=String(i);keep('safety','t')}const n=autoBaks().filter(x=>x.kind==='safety').length;return n>=3&&n<10}));
// from the bug hunt
await p.evaluate(()=>{S.custom=[];S.flags={};S.answers={};S.susp={};save(true)});await p.reload();await ready();
chk('importing the built-ins adds nothing',await ev(()=>importText(JSON.stringify(SAMPLE)).startsWith('Added 0')));
chk('delete, back, undo leaves other history alone',await ev(()=>{importText(JSON.stringify([{q:'Mine?',choices:['a','b'],answer:0}]));const a=SAMPLE[0].id,c=S.custom.at(-1).id;
  startQuiz([a,c,SAMPLE[1].id],'t');ui.quiz.picked=byId(a).answer;ui.quiz.conf='s';submit();next();ui.quiz.picked=1;ui.quiz.conf='s';submit();del(c);go(-1);undo();go(1);return !!ans(a)&&ui.quiz.ids.every(byId)}));
chk('later endless rounds are graded',await ev(()=>{ui.quiz=null;S.prefs={...S.prefs,retry:2}; // today's miss only returns with same-day retries on
  startEndless('SOC');const first=ui.quiz.ids[0];let seen=0;
  for(let i=0;i<300&&seen<3;i++){const Q=ui.quiz,q=byId(Q.ids[Q.i]),miss=q.id===first&&!seen;if(q.id===first&&Q.re[first]==null)seen++;if(q.card){Q.picked=1;cardAnswer('g')}else{Q.picked=miss?(q.answer+1)%4:q.answer;Q.conf='s';submit();next()}}
  ui.quiz=null;return ans(first).right>=2&&ans(first).last==='r'}));
// past the storage limit: two windows, and resuming where you were
await ev(()=>{const w='x'.repeat(900);for(let i=0;i<8000;i++)S.custom.push({id:'cy'+i,section:'BB',subj:'BIO',topic:'t',q:i+w,choices:['a','b'],answer:0,why:'',passage:''});save(true)});
await p.waitForTimeout(800);await p.reload();await ready();
const p2=await p.context().newPage();p2.on('pageerror',e=>errs.push(String(e)));await p2.goto(url);await p2.waitForFunction(()=>typeof loaded!=='undefined'&&loaded,null,{timeout:60000});
await ev(()=>{S.notes.fromA='1';save()});await p.waitForTimeout(500);
await p2.evaluate(()=>{S.notes.fromB='1';save()});await p2.waitForTimeout(500);await p2.close();
await p.reload();await ready();chk('two windows keep both changes',await ev(()=>S.notes.fromA==='1'&&S.notes.fromB==='1'));
await ev(()=>{startQuiz(SAMPLE.slice(0,6).map(q=>q.id),'Keep place');for(let i=0;i<4;i++){ui.quiz.picked=0;ui.quiz.conf='s';submit();if(ui.quiz.done)next()}});
const at=await ev(()=>ui.quiz.i);await p.waitForTimeout(600);await p.reload();await ready();
chk('resumes at the same place past the limit',await ev(at=>!!pendingQ&&pendingQ.Q.i===at,at));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
