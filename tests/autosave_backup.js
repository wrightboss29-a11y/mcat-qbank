// The autosave timer, the full backup file, and moving to another computer with it.
const {chromium}=require('playwright'),url=require('./lib/serve'),fs=require('fs'),path=require('path'),os=require('os');
// a stand-in for the Mac app that only records what it is asked to write
const mac=()=>{window.__calls={persist:[],full:[]};let bank='';window.mcatApp={load:async()=>null,persist:async o=>{__calls.persist.push(o.s);return true},backup:async()=>true,snapshot:()=>{},badge:()=>{},ready:()=>{},onImport:()=>{},folder:async()=>({main:'/d/progress.json',full:'/d/MCAT QBank full backup.json'}),updateInfo:async()=>({}),
  bankPart:async j=>{bank=j},full:async(a,b)=>{__calls.full.push({at:Date.now(),text:a+bank+b});return !window.__diskFull},reveal:async()=>{}}};
(async()=>{const fail=[],errs=[],R={};const chk=(n,v)=>{if(!v)fail.push(n)};const b=await chromium.launch();
const ready=p=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded&&document.querySelector('#app').children.length>0,null,{timeout:20000});
const page=async(init,clock)=>{const c=await b.newContext({acceptDownloads:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));if(clock)await p.clock.install({time:new Date('2027-01-10T12:00:00Z')});if(init)await p.addInitScript(init);await p.goto(url);await ready(p);return p};
const fill=p=>p.evaluate(()=>{const q=SAMPLE.filter(x=>!x.card);for(let i=0;i<40;i++)grade(q[i],i%4!==0,3000,'s',i%4!==0?4:1,i%4!==0?q[i].answer:(q[i].answer+1)%q[i].choices.length);
  S.notes[q[1].id]='my note';S.flags[q[2].id]=true;setting('exam','2027-03-05');setting('PSY.ret',.85);S.time[day()]=900;importText(JSON.stringify([{section:'BB',topic:'Mine',q:'My own question?',choices:['a','b','c','d'],answer:1,why:'w'}]));save()});
const state=p=>p.evaluate(()=>{const o={...S};delete o.ts;delete o.epoch;return JSON.stringify(o)});

// 1. the timer: 5, 10 and 30 minutes by the clock, and only when something changed
let p=await page(mac,true);const n=()=>p.evaluate(()=>__calls.full.length),ev=(f,a)=>p.evaluate(f,a),min=m=>p.clock.runFor(m*6e4);
chk('default is 5 minutes',await ev(()=>P('autosave')===5));
chk('nothing is written for a blank profile',(await min(1),await n()===0));
await fill(p);await min(6);let was=await n();chk('written after the interval',was>0);
await min(20);chk('not written again when nothing changed',await n()===was);
let k=0;for(const every of[5,10,30]){await ev(v=>setting('autosave',v),every);await min(31);
  await ev(k=>{autosave();S.notes.t=k;save()},'n'+k++);await ev(()=>{autoAt=Date.now()});was=await n();
  await min(every-1);chk(every+' min: not early',await n()===was);await ev(k=>{grade(SAMPLE[50+k],true,900,'s',4)},k);
  chk(every+' min: the answer is kept at once',await ev(k=>!!JSON.parse(localStorage.getItem('mcatqb')).answers[SAMPLE[50+k].id],k));
  await min(1.2);chk(every+' min: written on time',await n()===was+1)}
// asleep: the clock jumps without any timer running, and the next tick catches up
was=await n();await ev(()=>{S.notes.sleep='1';save()});await p.clock.setSystemTime(new Date('2027-01-11T12:00:00Z'));await p.clock.runFor(6000);chk('catches up after sleep',await n()===was+1);
await ev(()=>setting('autosave',0));await min(1);was=await n();await ev(()=>{grade(SAMPLE[60],true,900,'s',4);save()});await p.clock.runFor(2000);chk('after every answer',await n()===was+1);
await ev(()=>setting('autosave',30));await min(1);was=await n();
await ev(()=>{S.notes.h='hidden';save();Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));delete document.hidden});await p.clock.runFor(100);chk('written when hidden',await n()===was+1);
was=await n();await ev(()=>{delete S.answers[SAMPLE[60].id];save()});await p.clock.runFor(1500);chk('a removal is written at once',await n()===was+1);
chk('both files hold the same state',await ev(()=>{const f=JSON.parse(__calls.full.at(-1).text).data,m=JSON.parse(__calls.persist.at(-1));return JSON.stringify(f)===JSON.stringify(m)}));
chk('the footer and Save say when',await ev(()=>/Autosaved .*both files/.test(document.querySelector('#sync').textContent)&&/Autosaved .*both files/.test(document.querySelector('#save').title)));
// a failed write is shown and tried again
await ev(()=>{window.__diskFull=true;S.notes.d='1';save();flush()});await p.clock.runFor(500);chk('failed write is shown',await ev(()=>/could NOT/.test(document.querySelector('#nosave')?.textContent||'')));
was=await n();await ev(()=>{window.__diskFull=false});await min(1);chk('and tried again until it works',await n()>was&&await ev(()=>!document.querySelector('#nosave')));
// what one autosave costs the page with a full history
R.ms=await ev(()=>{const all=bank();for(const q of all)S.answers[q.id]||=({ivl:10,ease:2.5,right:3,wrong:1,ms:200000,due:day()+10,t:1,last:'r'});for(let i=0;S.hist.length<15000;i++){const q=all[i%all.length];S.hist.push([1700000000+i,q.id,1,400,'s',3,0,4,0,0])}save(true);
  const t=[];for(let i=0;i<6;i++){S.notes.perf='p'+i;autoWas='';const a=performance.now();flush();t.push(performance.now()-a)}return Math.round(t.slice(1).sort((a,b)=>a-b)[2])}); // the first one builds the question list
chk('an autosave does not freeze the page',R.ms<400); // about 100 ms alone; the limit allows for tests sharing the computer
await p.context().close();

// 2. the download is the full file, and it moves everything to a new profile
p=await page();await fill(p);
await p.evaluate(()=>{startQuiz(bank().filter(q=>!q.card).slice(100,106).map(q=>q.id),'Practice');ui.quiz.picked=0;ui.quiz.conf='g';submit();go(1);render()});await p.waitForTimeout(300);await p.reload();await ready(p);await p.evaluate(()=>{ui.tab='settings';render()});
chk('choices offered',await p.$$eval('#p-autosave option',o=>o.map(x=>x.textContent).join()==='After every answer,Every 5 minutes,Every 10 minutes,Every 30 minutes'));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('button:text-is("Download full backup")')]);
const file=path.join(os.tmpdir(),'mcat-full-'+process.pid+'.json');await dl.saveAs(file);const text=fs.readFileSync(file,'utf8'),o=JSON.parse(text);
const want=await p.evaluate(()=>({bank:bank().length,answered:Object.keys(S.answers).length,hist:S.hist.length,q:bank().find(q=>q.id===S.hist[0][1])}));
chk('header',o.app==='MCAT QBank'&&o.format===1&&!!o.version&&!!o.savedAt&&/Import backup/.test(o.note));
chk('every question',o.questions.length===want.bank&&o.questions.every(q=>q.id&&q.question&&q.subject)&&o.questions.some(q=>q.passage)&&o.questions.some(q=>q.question==='My own question?'&&q.answer===1&&q.explanation==='w'));
chk('summary',o.summary.answered===want.answered&&o.summary.history===want.hist&&o.summary.notes===1&&o.summary.ownQuestions===1&&Object.values(o.summary.stages).reduce((a,b)=>a+b,0)===want.bank&&Object.keys(o.summary.dueByDay).length>0&&Number.isInteger(o.summary.dueNow));
chk('readable history',o.history.length===want.hist&&o.history[0].chosen===want.q.choices[(want.q.answer+1)%want.q.choices.length]&&o.history[0].right===false&&o.history[0].rating===1&&o.history[0].seconds===3&&/^\d{4}-/.test(o.history[0].when));
const before=await state(p);
let f=await page();await f.click('role=tab[name^="Bank"]');await f.setInputFiles('#bf',file);await f.click('button:has-text("Replace my progress")');
await f.waitForFunction(()=>Object.keys(S.answers).length>0);
chk('identical state on a new computer',await state(f)===before);
chk('unfinished session comes too',await f.evaluate(()=>!!pendingQ&&pendingQ.Q.i===1&&!!localStorage.getItem('mcatqb_quiz')));
await f.reload();await ready(f);chk('still there after reload',await state(f)===before&&await f.evaluate(()=>!!pendingQ));
chk('a session already here is kept',await f.evaluate(t=>{const mine=qStr,v=JSON.parse(t);v.session={q:'{"v":1}',f:null};importText(JSON.stringify(v));return qStr===mine},text));
chk('a newer format is refused',await f.evaluate(t=>{const v=JSON.parse(t);v.format=2;v.data.notes={};const had=JSON.stringify(S.notes);return /newer version/.test(importText(JSON.stringify(v)))&&JSON.stringify(S.notes)===had},text));
chk('a file with no usable data never adds its questions as a bank',await f.evaluate(()=>{const c=S.custom.length;importText(JSON.stringify({app:'MCAT QBank',format:1,data:{},questions:[{q:'x?',choices:['a','b'],answer:0}]}));return S.custom.length===c}));
// 3. every older export still opens, and survives a trip through the new file
const dir=path.join(__dirname,'fixtures');
for(const x of fs.readdirSync(dir).filter(x=>/^save-.*\.json$/.test(x))){const old=JSON.parse(fs.readFileSync(path.join(dir,x),'utf8')).mcatqb;
  const g=await page();chk(x+' opens',await g.evaluate(t=>/^Backup restored/.test(importText(t)),old));
  const one=await state(g),full=await g.evaluate(()=>window.__full());const h=await page();await h.evaluate(t=>importText(t),full);chk(x+' moves on',await state(h)===one);
  await g.context().close();await h.context().close()}
chk('data and report still imports',await f.evaluate(()=>/^Backup restored/.test(importText(JSON.stringify({report:'r',data:S})))));
chk('an impossible time in the history does not stop the backup',await f.evaluate(()=>{S.hist.push([1e20,'x',1,1,'',0,0,0]);try{return JSON.parse(window.__full()).history.at(-1).when===null}catch(x){return false}finally{S.hist.pop()}}));
fs.unlinkSync(file);
console.log(JSON.stringify({fail,R,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
