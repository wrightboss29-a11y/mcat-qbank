// Mac-app behaviour, run under Linux Electron: saves on close, backup file, window size, resume after relaunch, one instance.
// Run: xvfb-run -a node tests/electron.js
const {_electron}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const app=path.join(__dirname,'..','app'),bin=path.join(app,'node_modules/electron/dist/electron');
const ud=fs.mkdtempSync(path.join(os.tmpdir(),'mcatqb-'));
const launch=()=>_electron.launch({executablePath:bin,args:['--no-sandbox','--user-data-dir='+ud,app],timeout:60000});
(async()=>{const R={},fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
let e=await launch(),w=await e.firstWindow();const errs=[];w.on('pageerror',x=>errs.push(String(x)));
await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
R.api=await w.evaluate(()=>[typeof window.mcatApp.backup,typeof window.mcatAI.fetch]);chk('preload api',R.api.join()==='function,function');
R.menus=await e.evaluate(({Menu})=>Menu.getApplicationMenu().items.map(i=>i.label));chk('File menu',R.menus.includes('File'));
await w.evaluate(()=>{startQuiz(bank().filter(q=>!q.card).slice(0,5).map(q=>q.id),'Practice');ui.quiz.picked=0;ui.quiz.conf='g';submit();go(1);S.notes.close='last-answer';save()});
// close the window the way a user does; the app must flush and write a backup before exiting
await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setFullScreen(true));await new Promise(r=>setTimeout(r,800));
await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close());
await new Promise(r=>e.process().on('exit',r));
const bdir=path.join(ud,'backups'),files=fs.existsSync(bdir)?fs.readdirSync(bdir):[];
R.backup=files;chk('backup file written',files.length===1&&/^mcatqb-\d{4}-\d\d-\d\d\.json$/.test(files[0]));
const bj=files.length?JSON.parse(fs.readFileSync(path.join(bdir,files[0]),'utf8')):{};
chk('backup has the last note',bj.notes&&bj.notes.close==='last-answer');chk('backup has the answer',Object.keys(bj.answers||{}).length===1);
R.bounds=fs.existsSync(path.join(ud,'window.json'))&&JSON.parse(fs.readFileSync(path.join(ud,'window.json'),'utf8'));chk('window size saved',R.bounds&&R.bounds.width>=380);
chk('full screen saved',R.bounds.full===true);fs.writeFileSync(path.join(ud,'window.json'),JSON.stringify({...R.bounds,x:9000,y:9000})); // as if the second monitor is gone
// relaunch: progress and the unfinished session are still there
e=await launch();w=await e.firstWindow();w.on('pageerror',x=>errs.push(String(x)));await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
R.again=await w.evaluate(()=>[Object.keys(S.answers).length,S.notes.close,/unfinished session/.test(document.body.innerText)]);
chk('progress kept after relaunch',R.again[0]===1&&R.again[1]==='last-answer');chk('resume offered',R.again[2]);
R.win=await e.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];return [w.isFullScreen(),w.getNormalBounds().x]});chk('opens in full screen again',R.win[0]);chk('never on a screen that is gone',R.win[1]<5000);
// a second launch hands over to the first instance instead of opening a second copy
const second=_electron.launch({executablePath:bin,args:['--no-sandbox','--user-data-dir='+ud,app],timeout:15000}).catch(()=>null);
await new Promise(r=>setTimeout(r,4000));
R.windows=await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().length);chk('single instance',R.windows===1);
// importing a backup through the menu path restores it
await w.evaluate(t=>window.__imp=t,JSON.stringify({...bj,notes:{close:'imported'}}));
await e.evaluate(({BrowserWindow},t)=>BrowserWindow.getAllWindows()[0].webContents.send('import-backup',t),JSON.stringify({...bj,notes:{close:'imported'}}));
await new Promise(r=>setTimeout(r,500));
R.imp=await w.evaluate(()=>[S.notes.close,ui.tab]);chk('menu import restores',R.imp[0]==='imported'&&R.imp[1]==='bank');
// an empty state never replaces a good backup
await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.executeJavaScript("S=blank();window.__flush()"));
await e.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close());await new Promise(r=>e.process().on('exit',r));
const after=JSON.parse(fs.readFileSync(path.join(bdir,files[0]),'utf8'));R.keep=Object.keys(after.answers).length;chk('good backup kept',R.keep===1);
chk('no page errors',!errs.length);
try{(await second)&&await (await second).close()}catch{}
console.log(JSON.stringify({ok:!fail.length,fail,R,errs}));process.exit(fail.length?1:0)})();
