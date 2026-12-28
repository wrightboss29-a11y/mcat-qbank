// Mac app: menus, the backup folder and history export hooks. Run: xvfb-run -a node tests/electron_extras.js
const {_electron}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const app=path.join(__dirname,'..','app'),bin=path.join(app,'node_modules/electron/dist/electron');
const ud=fs.mkdtempSync(path.join(os.tmpdir(),'mcatqb-')),out=fs.mkdtempSync(path.join(os.tmpdir(),'mcatqb-copies-'));
(async()=>{const fail=[];const chk=(k,v)=>{if(!v)fail.push(k)};
const e=await _electron.launch({executablePath:bin,args:['--no-sandbox','--user-data-dir='+ud,app],timeout:60000}),w=await e.firstWindow();
await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const labels=await e.evaluate(({Menu})=>{const all=[];const walk=m=>m.items.forEach(i=>{all.push(i.label);if(i.submenu)walk(i.submenu)});walk(Menu.getApplicationMenu());return all});
for(const l of ['Export everything…','Export history spreadsheet…','Also copy backups to a folder…','Stats','Find a question…','Keyboard shortcuts'])chk('menu '+l,labels.includes(l));
await e.evaluate(({Menu})=>{const find=m=>m.items.reduce((f,i)=>f||(i.label==='Stats'?i:i.submenu&&find(i.submenu)),null);find(Menu.getApplicationMenu()).click()});
await w.waitForFunction(()=>ui.tab==='stats',null,{timeout:5000}).catch(()=>fail.push('menu opens a tab'));
// choosing a folder writes a copy there at once; a file of your own in it is left alone
fs.writeFileSync(path.join(out,'my-notes.txt'),'keep');
await w.evaluate(()=>{for(const q of SAMPLE.filter(x=>!x.card).slice(0,3))grade(q,true,900,'s')});
await e.evaluate(({dialog},dir)=>{dialog.showOpenDialog=async()=>({canceled:false,filePaths:[dir]})},out);
const info=await w.evaluate(()=>mcatApp.folder('choose'));
const copies=fs.readdirSync(out).filter(f=>/^mcat-qbank-auto-[A-Za-z0-9-]+-\d{4}-\d\d-\d\d\.json$/.test(f));
chk('folder remembered',info&&info.folder===out&&!info.error);
chk('copy written',copies.length===1&&Object.keys(JSON.parse(fs.readFileSync(path.join(out,copies[0]),'utf8')).answers).length===3);
chk('each Mac has its own file name',/^mcat-qbank-auto-[a-z0-9]{8}-/.test(copies[0]));
chk('other files untouched',fs.readFileSync(path.join(out,'my-notes.txt'),'utf8')==='keep');
chk('stop copying',(await w.evaluate(()=>mcatApp.folder('stop'))).folder===null&&fs.existsSync(path.join(out,copies[0])));
// a wrong file chosen in File > Import backup leaves the session in progress alone
await w.evaluate(()=>startQuiz([SAMPLE[0].id,SAMPLE[1].id],'keep'));
await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.send('import-backup','{"not":"a backup"}'));
await new Promise(r=>setTimeout(r,800));
chk('session survives a wrong import',await w.evaluate(()=>ui.quiz&&ui.quiz.title==='keep'&&ui.msg.startsWith('Expected')));
await e.close();console.log(JSON.stringify({ok:!fail.length,fail}));process.exit(fail.length?1:0)})();
