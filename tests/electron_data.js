// Mac app: a full disk is reported and retried, typing never puts off saving, and the last-resort restore finds the latest copy.
const {_electron}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os');
const app=path.join(__dirname,'..','app'),bin=path.join(app,'node_modules/electron/dist/electron'),ud=fs.mkdtempSync(path.join(os.tmpdir(),'mcatdata-')),prog=path.join(ud,'progress.json'),bk=path.join(ud,'backups');
const launch=async()=>{const e=await _electron.launch({executablePath:bin,args:['--no-sandbox','--user-data-dir='+ud,app],timeout:60000}),w=await e.firstWindow();await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);return[e,w]};
const gone=e=>new Promise(r=>e.process().on('exit',r)),kill=async e=>{const g=gone(e);e.process().kill('SIGKILL');await g},quit=async e=>{const g=gone(e);await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close());await g};
const wipe=()=>{for(const d of['Local Storage','IndexedDB'])fs.rmSync(path.join(ud,d),{recursive:true,force:true})},wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
let[e,w]=await launch();
await w.evaluate(()=>{grade(SAMPLE[0],true,900,'s');grade(SAMPLE[1],true,900,'s');ui.tab='notes';setNote(SAMPLE[0].id,'x');render()});
await w.focus('[data-note] textarea');for(let i=0;i<30;i++){await w.keyboard.type('ab');await wait(100)} // never a pause as long as the save timer
await kill(e);wipe();[e,w]=await launch();const kept=await w.evaluate(()=>S.notes[SAMPLE[0].id].length);chk('steady typing is saved as you go: '+kept+' of 61',kept>=30);
// writes fail: the file cannot be replaced, as on a full disk
fs.mkdirSync(prog+'.tmp');fs.mkdirSync(prog+'.prev.tmp');await w.evaluate(()=>grade(SAMPLE[2],true,900,'s'));
chk('a failed save is shown',await w.waitForSelector('#nosave',{timeout:6000}).then(()=>true,()=>false));chk('and the footer says it',(await w.textContent('#sync')).includes('NOT saved'));
await e.evaluate(({dialog})=>{global.asked=0;dialog.showMessageBox=async()=>{global.asked++;return{response:0}}});await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close());await wait(1500);
chk('closing asks before losing anything',await e.evaluate(()=>global.asked===1)&&await w.evaluate(()=>!!S.answers[SAMPLE[2].id]));
fs.rmdirSync(prog+'.tmp');fs.rmdirSync(prog+'.prev.tmp');chk('it saves by itself once there is room',await w.waitForSelector('#nosave',{state:'detached',timeout:9000}).then(()=>true,()=>false));
await quit(e);chk('and the answer is on disk',!!JSON.parse(JSON.parse(fs.readFileSync(prog,'utf8')).s).answers);
// a backup named a year ahead by a wrong clock is older inside
const s=JSON.parse(JSON.parse(fs.readFileSync(prog,'utf8')).s);fs.writeFileSync(path.join(bk,'mcatqb-2031-01-01.json'),JSON.stringify({...s,ts:s.ts-9e6,answers:{}, notes:{old:'old'}}));
wipe();fs.writeFileSync(prog,'{"s":');fs.writeFileSync(prog+'.prev','');[e,w]=await launch();chk('the latest copy by content wins',await w.evaluate(()=>Object.keys(S.answers).length)===3);chk('damaged files are kept',fs.readdirSync(bk).some(f=>/^damaged-/.test(f)));await quit(e);
// old daily backups go, but not the fullest one
for(let i=1;i<=40;i++)fs.writeFileSync(path.join(bk,'mcatqb-2020-'+String(1+Math.floor(i/28)).padStart(2,'0')+'-'+String(1+i%28).padStart(2,'0')+'.json'),JSON.stringify({answers:Object.fromEntries(Array.from({length:i===3?500:1},(_,k)=>['q'+k,{right:1}]))}));
[e,w]=await launch();await quit(e);const left=fs.readdirSync(bk);chk('30 days are kept',left.filter(f=>/^mcatqb-\d{4}-\d\d-\d\d\.json$/.test(f)).length===30);chk('the fullest copy is set aside',Object.keys(JSON.parse(fs.readFileSync(path.join(bk,'mcatqb-fullest.json'),'utf8')).answers).length===500);
// nothing readable at all: say so
wipe();fs.writeFileSync(prog,'junk');fs.writeFileSync(prog+'.prev','{');fs.rmSync(bk,{recursive:true});[e,w]=await launch();chk('a total loss is never silent',await w.evaluate(()=>document.querySelector('#app').innerText.includes('could not be read')));await quit(e);
fs.rmSync(ud,{recursive:true,force:true});console.log(JSON.stringify({ok:!fail.length,fail}));process.exit(fail.length?1:0)})();
