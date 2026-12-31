// Mac app: the two files, getting everything back when the progress file is lost, and moving to another Mac. Run: xvfb-run -a node tests/electron_backup.js
const {_electron}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os');
const app=path.join(__dirname,'..','app'),bin=path.join(app,'node_modules/electron/dist/electron');
const tmp=n=>fs.mkdtempSync(path.join(os.tmpdir(),n)),wait=ms=>new Promise(r=>setTimeout(r,ms));
const WHOLE='MCAT QBank full backup',read=f=>fs.readFileSync(f,'utf8'),J=f=>JSON.parse(read(f));
(async()=>{const fail=[],errs=[],R={};const chk=(n,v)=>{if(!v)fail.push(n)};
const launch=async ud=>{const e=await _electron.launch({executablePath:bin,args:['--no-sandbox','--user-data-dir='+ud,app],timeout:60000}),w=await e.firstWindow();w.on('pageerror',x=>errs.push(String(x)));await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await wait(600);return[e,w]};
const quit=async e=>{const done=new Promise(r=>e.process().on('exit',r));await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close());await done};
const state=w=>w.evaluate(()=>{const o={...S};delete o.ts;delete o.epoch;return JSON.stringify(o)});
const count=w=>w.evaluate(()=>Object.keys(S.answers).length);

const ud=tmp('mcatfull-'),extra=tmp('mcatextra-'),full=path.join(ud,WHOLE+'.json'),main=path.join(ud,'progress.json'),bk=path.join(ud,'backups'),other=path.join(extra,WHOLE+' abcd1234.json');
fs.writeFileSync(path.join(ud,'backup-folder.json'),JSON.stringify({folder:extra,id:'abcd1234'}));
let[e,w]=await launch(ud);
chk('a blank profile writes nothing',!fs.existsSync(full));
await w.evaluate(()=>{const q=SAMPLE.filter(x=>!x.card);for(let i=0;i<8;i++)grade(q[i],true,900,'s',4,q[i].answer);S.notes[q[1].id]='my note';setting('exam','2027-03-05');save();autosave()});await wait(1500);
chk('both files written',fs.existsSync(full)&&fs.existsSync(main));
chk('and hold the same state',JSON.stringify(J(full).data)===JSON.stringify(JSON.parse(J(main).s)));
chk('full file has questions and history',J(full).questions.length===await w.evaluate(()=>bank().length)&&J(full).history.length===8&&J(full).history[0].chosen.length>0);
chk('extra folder has this Mac’s own full backup',fs.existsSync(other)&&J(other).summary.answered===8);
// every 5 minutes by the clock: pretend the last one was long ago, and the 5 second tick writes
await w.evaluate(()=>{grade(SAMPLE.filter(x=>!x.card)[8],true,900,'s',4);save()});await wait(1500);
chk('not before its time',J(full).summary.answered===8&&JSON.parse(J(main).s).hist.length===9);
await w.evaluate(()=>{autoAt=Date.now()-3e5});await wait(6500);chk('on time',J(full).summary.answered===9);
chk('previous full backup kept',J(full+'.prev').summary.answered===8);
// Settings: where the files are, and only those two can be shown
await e.evaluate(({shell})=>{global.shown=[];shell.showItemInFolder=f=>global.shown.push(f)});
await w.evaluate(()=>{ui.tab='settings';render()});await w.waitForSelector('button:text-is("Show in Finder")');
for(const b of await w.$$('button:text-is("Show in Finder")'))await b.click();await w.evaluate(()=>mcatApp.reveal('/etc/passwd'));await wait(300);
chk('show in Finder',(await e.evaluate(()=>global.shown)).join()===[main,full,main].join());
// Export everything from the File menu gives the full file
const out=path.join(ud,'export.json');
await e.evaluate(({dialog},f)=>{dialog.showSaveDialog=async()=>({canceled:false,filePath:f})},out);
await e.evaluate(({Menu})=>Menu.getApplicationMenu().items.find(i=>i.label==='File').submenu.items.find(i=>i.label.startsWith('Export everything')).click());
for(let i=0;i<50&&!fs.existsSync(out);i++)await wait(100);await wait(300);
chk('menu export is the full file',J(out).app==='MCAT QBank'&&J(out).questions.length>1000&&J(out).summary.answered===9);
// killed between autosaves (30 minutes): answers from more than a second before are all there
await w.evaluate(()=>{setting('autosave',30);ui.tab='today';render()});await wait(1500);
await w.evaluate(()=>{const q=SAMPLE.filter(x=>!x.card);for(let i=9;i<12;i++)grade(q[i],true,900,'s',4)});await wait(1500);
chk('full backup is behind, as chosen',J(full).summary.answered===9);
for(const d of['Local Storage','IndexedDB'])fs.rmSync(path.join(ud,d),{recursive:true,force:true});
{const done=new Promise(r=>e.process().on('exit',r));process.kill(e.process().pid,'SIGKILL');await done}
[e,w]=await launch(ud);chk('nothing lost to kill -9',await count(w)===12);
// what one autosave costs with a full history
R.ms=await w.evaluate(async()=>{const all=bank(),keepS=JSON.stringify(S);for(const q of all)S.answers[q.id]||=({ivl:10,ease:2.5,right:3,wrong:1,ms:200000,due:day()+10,t:1,last:'r'});for(let i=0;S.hist.length<15000;i++){const q=all[i%all.length];S.hist.push([1700000000+i,q.id,1,400,'s',3,0,4,0,0])}
  const t=[];let whole=0;for(let i=0;i<6;i++){S.notes.perf='p'+i;autoWas='';const a=performance.now();flush();t.push(performance.now()-a);await autoP;whole=performance.now()-a}
  const r={page:Math.round(t.slice(1).sort((a,b)=>a-b)[2]),toDisk:Math.round(whole)};S=load(JSON.parse(keepS));return r});
chk('an autosave does not freeze the page',R.ms.page<400);
R.MB=Math.round(fs.statSync(full).size/1e5)/10;
// reset: the fuller backup is kept beside the emptier one
await w.evaluate(()=>{S.notes={};delete S.notes.perf;ui.tab='bank';ui.msg='';render()});await wait(1500);
const before=await state(w);await quit(e);
chk('closing writes both files',JSON.stringify(J(full).data)===JSON.stringify(JSON.parse(J(main).s)));
const good={main:read(main),full:read(full)};
[e,w]=await launch(ud);await w.click('role=tab[name^="Bank"]');await w.click('button:has-text("Reset progress")');await w.click('button:has-text("Click again to erase")');await wait(2000);
chk('reset is written',J(full).summary.answered===0);
chk('the fuller backup is kept',J(full.replace('.json',' (fuller).json')).summary.answered>=12);
await quit(e);[e,w]=await launch(ud);chk('reset is not undone',await count(w)===0);await quit(e);

// the progress file lost in every way: only the full backup is left, and everything comes back
const empty=JSON.stringify({s:await (async()=>JSON.stringify({v:2,epoch:0,ts:Date.now()+1e6,answers:{},notes:{},custom:[],hist:[]}))(),q:null,f:null});
for(const[name,hurt]of[['truncated',good.main.slice(0,500)],['garbage','\u0000\u0001 not json'],['empty',''],['missing',null],['replaced by an empty state',empty]]){
  for(const x of fs.readdirSync(ud))if(x!=='backup-folder.json')fs.rmSync(path.join(ud,x),{recursive:true,force:true});
  for(const x of fs.readdirSync(extra))fs.rmSync(path.join(extra,x)); // or the reset kept there would rightly win as the newest
  fs.writeFileSync(full,good.full);if(hurt!=null)fs.writeFileSync(main,hurt);
  [e,w]=await launch(ud);
  chk(name+': everything back',await state(w)===before);
  chk(name+': says so',/progress file/.test(await w.evaluate(()=>ui.msg)));
  if(hurt)chk(name+': damaged file kept',fs.readdirSync(bk).some(f=>/^damaged-/.test(f)&&read(path.join(bk,f))===hurt));
  await quit(e);chk(name+': written back',Object.keys(JSON.parse(J(main).s).answers).length===12)}
// a readable progress file that is older loses to the full backup; one that is newer with answers removed on purpose stays as it is
for(const[name,left,dt,hist,want]of[['older copy put back',8,-5000,8,12],['most answers forgotten',3,5000,99,3]]){
  for(const x of fs.readdirSync(ud))if(x!=='backup-folder.json')fs.rmSync(path.join(ud,x),{recursive:true,force:true});for(const x of fs.readdirSync(extra))fs.rmSync(path.join(extra,x));
  const m=JSON.parse(good.main),s=JSON.parse(m.s);s.answers=Object.fromEntries(Object.entries(s.answers).slice(0,left));s.hist=s.hist.slice(0,hist);s.ts+=dt;
  fs.writeFileSync(full,good.full);fs.writeFileSync(main,JSON.stringify({...m,s:JSON.stringify(s)}));[e,w]=await launch(ud);const n=await count(w);chk(name+': '+n,n===want);await quit(e)}
// both main files bad
const bad=()=>{for(const x of fs.readdirSync(ud))if(x!=='backup-folder.json')fs.rmSync(path.join(ud,x),{recursive:true,force:true});fs.writeFileSync(main,'{x');fs.writeFileSync(full,'{y');for(const x of fs.readdirSync(extra))fs.rmSync(path.join(extra,x))};
bad();fs.writeFileSync(full+'.prev',good.full);[e,w]=await launch(ud);chk('both bad: the one before the full backup',await state(w)===before);await quit(e);
bad();fs.mkdirSync(bk);fs.writeFileSync(path.join(bk,'mcatqb-2027-01-01.json'),JSON.stringify(JSON.parse(good.full).data));[e,w]=await launch(ud);chk('both bad: a dated backup',await state(w)===before);await quit(e);
bad();fs.writeFileSync(other,good.full);[e,w]=await launch(ud);chk('all local files bad: the extra folder',await state(w)===before);

// the full backup cannot be written: a visible warning, and it is written once it can be
fs.rmSync(full,{force:true});fs.rmSync(full+'.prev',{force:true});fs.mkdirSync(full);
await w.click('#save');await w.waitForSelector('#save:text-is("No backup copy")',{timeout:8000}).catch(()=>fail.push('Save says it failed'));
chk('warning shown',(await w.textContent('#nosave').catch(()=>'')).includes('could NOT be written'));
fs.rmdirSync(full);await w.waitForFunction(()=>!document.querySelector('#nosave'),null,{timeout:45000}).catch(()=>fail.push('tried again by itself'));
chk('written after retry',fs.existsSync(full)&&J(full).summary.answered===12);
await quit(e);

// another Mac: import the file and everything is the same
const ud2=tmp('mcatnew-'),file=path.join(ud2,'moved.json');fs.writeFileSync(file,good.full);
[e,w]=await launch(ud2);
await e.evaluate(({dialog},f)=>{dialog.showOpenDialog=async()=>({canceled:false,filePaths:[f]});dialog.showMessageBox=async()=>({response:0})},file);
await e.evaluate(({Menu})=>Menu.getApplicationMenu().items.find(i=>i.label==='File').submenu.items.find(i=>i.label.startsWith('Import')).click());
await w.waitForFunction(()=>Object.keys(S.answers).length===12,null,{timeout:15000}).catch(()=>fail.push('import'));await wait(1500);
chk('moved: identical state',await state(w)===before);
chk('moved: both files there',J(path.join(ud2,WHOLE+'.json')).summary.answered===12&&Object.keys(JSON.parse(J(path.join(ud2,'progress.json')).s).answers).length===12);
await quit(e);
console.log(JSON.stringify({ok:!fail.length&&!errs.length,fail,R,errs}));process.exit(fail.length||errs.length?1:0)})();
