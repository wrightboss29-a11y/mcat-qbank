// Mac app: damaged or lost files never cost progress. Run: xvfb-run -a node tests/electron_safety.js
const {_electron}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const app=path.join(__dirname,'..','app'),bin=path.join(app,'node_modules/electron/dist/electron');
const ud=fs.mkdtempSync(path.join(os.tmpdir(),'mcatqb-'));
const launch=async()=>{const e=await _electron.launch({executablePath:bin,args:['--no-sandbox','--user-data-dir='+ud,app],timeout:60000}),w=await e.firstWindow();await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await new Promise(r=>setTimeout(r,500));return[e,w]};
const quit=async e=>{const done=new Promise(r=>e.process().on('exit',r));await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close());await done};
const wipe=()=>{for(const d of['Local Storage','IndexedDB'])fs.rmSync(path.join(ud,d),{recursive:true,force:true})};
const n=w=>w.evaluate(()=>Object.keys(S.answers).length);
(async()=>{const R={},fail=[];const chk=(k,v)=>{R[k]=v;if(!v)fail.push(k)};
let[e,w]=await launch();
await w.evaluate(()=>{const q=SAMPLE.filter(x=>!x.card);for(let i=0;i<5;i++)grade(q[i],true,900,'s')});await new Promise(r=>setTimeout(r,1500));
await w.evaluate(()=>{grade(SAMPLE.filter(x=>!x.card)[5],true,900,'s')});await quit(e);
const main=path.join(ud,'progress.json');
wipe();[e,w]=await launch();chk('browser storage wiped: recovered from progress file',await n(w)===6);await quit(e);
wipe();fs.writeFileSync(main,'{"s":"{broken');[e,w]=await launch();chk('progress file damaged: recovered from previous copy',await n(w)>=5);await quit(e);
wipe();fs.writeFileSync(main,'');fs.writeFileSync(main+'.prev','junk');[e,w]=await launch();chk('both files damaged: recovered from daily backup',await n(w)>=5);
// reset writes a safety file with the progress that was removed
await w.click('role=tab[name^="Bank"]');await w.click('button:has-text("Reset progress")');await w.click('button:has-text("Click again to erase")');await new Promise(r=>setTimeout(r,1500));
const files=fs.readdirSync(path.join(ud,'backups'));const safe=files.filter(f=>/^safety-/.test(f));
chk('safety file written',safe.length>0&&Object.keys(JSON.parse(fs.readFileSync(path.join(ud,'backups',safe.at(-1)),'utf8')).answers).length>=5);
await quit(e);chk('good daily backup survives reset',fs.readdirSync(path.join(ud,'backups')).filter(f=>/^mcatqb-/.test(f)).some(f=>Object.keys(JSON.parse(fs.readFileSync(path.join(ud,'backups',f),'utf8')).answers).length>=5));
wipe();[e,w]=await launch();chk('reset is not undone by old files',await n(w)===0);await quit(e);
console.log(JSON.stringify({ok:!fail.length,fail}));process.exit(fail.length?1:0)})();
