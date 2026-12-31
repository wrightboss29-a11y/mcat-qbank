// Every way we have found to lose or damage data in the page, each kept from coming back.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const fail=[],errs=[];const chk=(n,v)=>{if(!v)fail.push(n)};const b=await chromium.launch();
const page=async init=>{const c=await b.newContext(),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));if(init)await p.addInitScript(init);await p.goto(url);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded,null,{timeout:20000});return p};
// one damaged value in the main copy: the intact mirror is used instead, and the damaged text is kept
for(const[name,hurt]of[['suspensions as a list',"v.susp=[]"],['history as an object',"v.hist={}"],['counters as text',"v.answers[SAMPLE[0].id].right='1'"],['study time as text',"v.time='x'"],['exam date as a number',"v.exam=5"],['study options as a list',"v.opt=[]"],['one suspension damaged',"v.susp[SAMPLE[1].id]=1"]]){
  const p=await page();
  await p.evaluate(()=>{grade(SAMPLE[0],true,900,'s',4);S.susp[SAMPLE[1].id]=true;S.time[day()]=60;setting('exam','2027-03-05');setting('ret',.85);save(true)});await p.waitForTimeout(400);
  const good=await p.evaluate(()=>JSON.stringify([S.answers,S.susp,S.hist,S.exam,S.opt]));
  await p.evaluate(h=>{const v=JSON.parse(localStorage.getItem('mcatqb'));new Function('v',h)(v);holdSave=true;localStorage.setItem('mcatqb',JSON.stringify(v))},hurt);
  await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
  chk(name+': nothing lost',good===await p.evaluate(()=>JSON.stringify([S.answers,S.susp,S.hist,S.exam,S.opt])));
  chk(name+': damaged text kept',await p.evaluate(()=>autoBaks().some(x=>x.kind==='rescue')));await p.context().close()}
const p=await page(),ev=(f,a)=>p.evaluate(f,a);
chk('ordinary data is not called damaged',await ev(()=>{S=blank();grade(SAMPLE[0],false,900,'u',1);grade(SAMPLE[0],true,900,'s',4);setNote(SAMPLE[0].id,'n');addTag(SAMPLE[0].id,'t');S.susp[SAMPLE[1].id]=true;S.flags[SAMPLE[2].id]=true;S.bury[SAMPLE[3].id]=day()+1;setting('goal',20);setting('off',['PSY']);setting('perDay',20);setting('exam','2027-03-05');S.cars=[{d:iso(),t:[1,2,3],c:[1],n:[2]}];S.time[day()]=5;const c=JSON.stringify(S);return !lossy(JSON.parse(c),load(JSON.parse(c)))}));
chk('small copies cannot push out the one from before a reset',await ev(()=>{baks=[];keep('safety','before reset');const first=baks[0].json;for(let i=0;i<40;i++){S.notes.x='edit '+i;keep('safety','before due of 1 questions')}return baks.some(x=>x.why==='before reset'&&x.json===first)}));
chk('many edits cannot push out the copy from before a delete',await ev(()=>{baks=[];keep('safety','before deleting a question');for(let i=0;i<30;i++){S.notes.x='e'+i;keep('safety','before editing a question')}return baks.some(x=>x.why==='before deleting a question')}));
chk('nothing to back up is not reported as a failure',await ev(async()=>{const was=S;S=blank();setting('exam','2027-03-05');window.mcatApp={backup:async()=>false,snapshot:()=>{}};await dailyBackup(true);const ok=backupOk&&!document.querySelector('#nosave');delete window.mcatApp;S=was;return ok}));
chk('identical copies do not pile up',await ev(()=>{baks=[];for(let i=0;i<30;i++)keep('safety','before check and repair');return baks.length===1}));
chk('editing your own question keeps the old wording',await ev(()=>{S=blank();baks=[];importText('[{"q":"Old words?","choices":["a","b"],"answer":0}]','m',true);editOwn(S.custom[0],{q:'New words?'});return baks.some(x=>x.why==='before editing a question'&&x.json.includes('Old words?'))}));
chk('a backup with an odd character is still offered for restore',await ev(async()=>{S.notes.z='pasted \uFFFD text';const f=new File([JSON.stringify(S)],'backup.json');return /is a backup of your progress/.test(await importFile(f))}));
chk('a restore is newer even if the clock was ahead',await ev(()=>{S=blank();grade(SAMPLE[0],true,900,'s');const later=Date.now()+9e10;S.epoch=later;restore(JSON.parse(JSON.stringify(S)));return S.epoch===later+1}));
chk('no restore over a running exam',await ev(()=>{const copy=JSON.parse(JSON.stringify(S));startSim('CP');const m=restore(copy),still=!!ui.quiz;ui.quiz=null;return still&&/nothing was changed/.test(m)}));
await ev(()=>{S=blank();ui.quiz=null;ui.tab='plan';ui.cars={run:true,t:[600],t0:Date.now(),sc:{}};render()});await p.click('button:text-is("Cancel")');
chk('CARS Cancel asks first',await ev(()=>ui.cars.t.length===1));await p.click('button:has-text("Click again to discard these times")');chk('and then cancels',await ev(()=>ui.cars.t.length===0));
chk('a paused exam keeps the other answers when a question is deleted',await ev(()=>{importText('[{"q":"Mine?","choices":["a","b"],"answer":0,"section":"CP"}]','m',true);startSim('CP');const q=ui.quiz;q.ids.push(S.custom.at(-1).id);q.picks[q.ids[0]]=1;snapQuiz();pendingQ=JSON.parse(qStr);ui.quiz=null;removeOwn([S.custom.at(-1).id],'before removing a bank');resumeQ();const ok=!!ui.quiz&&ui.quiz.ids.every(byId)&&ui.quiz.picks[ui.quiz.ids[0]]===1;ui.quiz=null;return ok}));
await ev(()=>{S=blank();grade(SAMPLE[0],true,900,'s');pendingQ=null;pendingF={res:[{sec:'CP',ok:1,n:2}]};ui.quiz=null;ui.tab='bank';render()});await p.click('button:text-is("Reset progress")');await p.click('button:has-text("Click again to erase")');await p.waitForTimeout(500);
chk('reset leaves a part-done full-length exam',await ev(()=>!!pendingF&&!Object.keys(S.answers).length));
// a Mac app that is slow to hand over its file must not wipe a CARS timing meanwhile
const slow=await page(()=>{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('mcatqb_cars',JSON.stringify({run:false,t:[600,620],t0:0,sc:{},at:Date.now()}))}
  Object.defineProperty(document,'visibilityState',{get:()=>'visible'});window.mcatApp={load:()=>new Promise(r=>setTimeout(()=>r(null),7000)),persist:async()=>true,backup:async()=>true,snapshot:()=>{},badge:()=>{},ready:()=>{},onImport:()=>{},folder:async()=>({}),updateInfo:async()=>null}});
chk('CARS timing survives a slow start',await slow.evaluate(()=>ui.cars.t.join()==='600,620'&&!!localStorage.getItem('mcatqb_cars')));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
