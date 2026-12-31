// The Save button writes everything at once and only says "Saved" when it did. Also: nothing that would stop an older copy of the app from updating to this one.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),url=require('./lib/serve');
(async()=>{const fail=[],errs=[];const chk=(n,v)=>{if(!v)fail.push(n)};
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>errs.push(String(e)));
const ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded),ev=(f,a)=>p.evaluate(f,a);
await p.goto(url);await ready();
// a change made behind save()'s back still reaches the disk when Save is pressed
await ev(()=>{S.notes.button='kept by the button'});await p.click('#save');await p.waitForSelector('#save:text-is("Saved ✓")');
chk('written at once',await ev(()=>JSON.parse(localStorage.getItem('mcatqb')).notes.button==='kept by the button'));
await p.waitForSelector('#save:text-is("Save")',{timeout:6000});
// on every screen, including part way through a question, where Enter must still submit
await ev(()=>{startQuiz([SAMPLE[0].id],'x')});await p.click('#save');
chk('there during a question',await ev(()=>!!ui.quiz&&!!document.querySelector('#save')&&document.activeElement.id!=='save'));
// a Mac disk that refuses the write is never reported as saved
await ev(()=>{window.mcatApp={persist:async()=>false,backup:async()=>false,snapshot:()=>{},badge:()=>{},ready:()=>{}};ui.quiz=null;render()});
await p.click('#save');await p.waitForSelector('#save:text-is("Not saved")');chk('says why',await ev(()=>!!document.querySelector('#nosave')));
await ev(()=>{mcatApp.persist=async()=>true});await p.click('#save');await p.waitForSelector('#save:text-is("Saved ✓")');chk('clears once it works',await ev(()=>!document.querySelector('#nosave')));
// updates: every installed copy accepts a new file only if it looks like this, and the Mac app finds your data by these names
const root=path.join(__dirname,'..'),page=fs.readFileSync(path.join(root,'index.html'),'utf8'),pkg=JSON.parse(fs.readFileSync(path.join(root,'app','package.json'),'utf8'));
for(const need of['<title>MCAT Question Bank</title>','const SAMPLE=','mcatApp.ready()'])chk('update file marker '+need,page.includes(need));
chk('version matches the app',(page.match(/const VERSION='([0-9.]+)'/)||[])[1]===pkg.version);
chk('small enough to install',Buffer.byteLength(page)<1e8);
chk('the names your data is filed under never change',pkg.name==='mcat-qbank'&&!pkg.productName&&pkg.build.appId==='local.mcat.qbank'&&pkg.build.productName==='MCAT QBank');
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
