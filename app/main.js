const {app,BrowserWindow,Menu,shell,ipcMain,dialog}=require('electron');
const path=require('path'),fs=require('fs');
let win=null,closing=false;
const fromApp=e=>e.senderFrame&&String(e.senderFrame.url).startsWith('file:');
// Daily backup files in the app's data folder (14 kept), written atomically so a crash cannot leave half a file.
const bdir=()=>path.join(app.getPath('userData'),'backups');
const parse=t=>{try{const o=JSON.parse(t);return o&&typeof o==='object'?o:null}catch{return null}};
const size=o=>o?Object.keys(o.answers||{}).length+(o.custom||[]).length:0;
const read=f=>{try{return fs.readFileSync(f,'utf8')}catch{return null}};
// Atomic and flushed to disk, so a crash or power cut cannot leave half a file.
function put(f,text){fs.mkdirSync(path.dirname(f),{recursive:true});const t=f+'.tmp',fd=fs.openSync(t,'w');try{fs.writeFileSync(fd,text);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}fs.renameSync(t,f)}
const prune=(re,n)=>fs.readdirSync(bdir()).filter(x=>re.test(x)).sort().slice(0,-n).forEach(x=>fs.unlinkSync(path.join(bdir(),x)));
function writeBackup(json){
  try{const o=parse(json);if(!size(o))return false; // never replace a good backup with an empty one
    const day=new Date().toISOString().slice(0,10),f=path.join(bdir(),'mcatqb-'+day+'.json'),old=read(f);
    if(old&&size(parse(old))>size(o))put(path.join(bdir(),'mcatqb-'+day+'-earlier.json'),old); // keep the fuller copy too
    put(f,json);prune(/^mcatqb-\d{4}-\d\d-\d\d\.json$/,30);prune(/-earlier\.json$/,30);return true}catch{return false}
}
function writeSafety(json){try{if(!size(parse(json)))return false;put(path.join(bdir(),'safety-'+Date.now()+'.json'),json);prune(/^safety-\d+\.json$/,20);return true}catch{return false}}
const fromPage=(e,j)=>fromApp(e)&&typeof j==='string'&&j.length<2e8;
ipcMain.handle('snapshot',(e,j)=>fromPage(e,j)?writeSafety(j):false);
ipcMain.handle('backup',(e,j)=>fromApp(e)&&typeof j==='string'&&j.length<2e8?writeBackup(j):false);
// Second copy of the progress, written by this process so a force-quit or crash cannot lose the last seconds (the page's own storage is flushed lazily).
const progFile=()=>path.join(app.getPath('userData'),'progress.json');
ipcMain.handle('persist',(e,o)=>{if(!o||!fromPage(e,o.s))return false;
  try{const f=progFile(),old=parse(read(f)),was=old&&parse(old.s),now=parse(o.s);if(!now)return false;
    if(old&&was){put(f+'.prev',JSON.stringify(old));if(size(was)&&!size(now))writeSafety(old.s)}
    put(f,JSON.stringify({s:o.s,q:typeof o.q==='string'?o.q:null,f:typeof o.f==='string'?o.f:null}));return true}catch{return false}});
// The progress file, else the one before it, else the newest backup.
ipcMain.handle('load-state',e=>{if(!fromApp(e))return null;
  for(const f of[progFile(),progFile()+'.prev']){const o=parse(read(f));if(o&&parse(o.s))return o}
  try{for(const x of fs.readdirSync(bdir()).filter(x=>/^mcatqb-\d{4}-\d\d-\d\d\.json$/.test(x)).sort().reverse()){const t=read(path.join(bdir(),x));if(size(parse(t)))return{s:t,q:null,f:null}}}catch{}
  return null});
// Window size and position are remembered between launches.
const stateFile=()=>path.join(app.getPath('userData'),'window.json');
const readBounds=()=>{try{const b=JSON.parse(fs.readFileSync(stateFile(),'utf8'));return ['width','height'].every(k=>Number.isInteger(b[k])&&b[k]>=380)?b:{}}catch{return {}}};
// AI requests go through the main process so a local model server (Ollama, Magnitude, LM Studio) needs no CORS setting.
ipcMain.handle('ai-fetch',async(e,{url,opts})=>{
  if(!e.senderFrame||!String(e.senderFrame.url).startsWith('file:'))return {status:0,error:'blocked'};
  let u;try{u=new URL(url)}catch{return {status:0,error:'bad address'}}
  if(!/^https?:$/.test(u.protocol))return {status:0,error:'bad address'};
  try{
    const r=await fetch(u,{method:opts.method||'GET',headers:opts.headers,body:opts.body,signal:AbortSignal.timeout(opts.timeout||300000)});
    return {status:r.status,ok:r.ok,text:await r.text()};
  }catch(err){return {status:0,error:err&&err.name==='TimeoutError'?'timeout':String(err&&err.message||err)}}
});
function open(){
  const w=win=new BrowserWindow({width:1100,height:850,...readBounds(),minWidth:380,title:'MCAT Question Bank',webPreferences:{contextIsolation:true,sandbox:true,preload:path.join(__dirname,'preload.js')}});
  w.loadFile('index.html');
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return {action:'deny'}});
  w.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('file:'))e.preventDefault()});
  w.webContents.on('render-process-gone',()=>{if(!w.isDestroyed())w.reload()});
  // Closing first asks the page to save, then stores a backup file, so the last answer is never lost.
  w.on('close',async e=>{
    try{fs.writeFileSync(stateFile(),JSON.stringify(w.getNormalBounds()))}catch{}
    if(closing)return;e.preventDefault();closing=true;
    try{const j=await Promise.race([w.webContents.executeJavaScript('window.__flush?window.__flush():null'),new Promise(r=>setTimeout(r,3000))]);if(typeof j==='string')writeBackup(j)}catch{}
    w.destroy();
  });
  w.on('closed',()=>{win=null;closing=false});
}
const flushNow=async()=>{try{const j=await win.webContents.executeJavaScript('window.__flush?window.__flush():null');return typeof j==='string'?j:null}catch{return null}};
const fileMenu={label:'File',submenu:[
  {label:'Export backup…',accelerator:'CmdOrCtrl+E',click:async()=>{if(!win)return;const j=await flushNow();if(!j)return;
    const r=await dialog.showSaveDialog(win,{defaultPath:'mcat-qbank-backup-'+new Date().toISOString().slice(0,10)+'.json',filters:[{name:'Backup',extensions:['json']}]});
    if(!r.canceled&&r.filePath)try{put(r.filePath,j)}catch(e){dialog.showErrorBox('Export failed','No backup was written. '+e.message)}}},
  {label:'Import backup…',click:async()=>{if(!win)return;const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'Backup',extensions:['json','txt']}]});
    if(r.canceled||!r.filePaths[0])return;const st=fs.statSync(r.filePaths[0]);if(st.size>2e8){dialog.showErrorBox('Import','That file is too large to be a backup.');return}
    const ok=await dialog.showMessageBox(win,{type:'warning',buttons:['Replace my progress','Cancel'],defaultId:1,cancelId:1,message:'Replace your current progress with this backup?',detail:'Your current progress is saved first as mcatqb-before-import.json in the backup folder.'});
    if(ok.response!==0)return;const cur=await flushNow();if(cur)try{fs.mkdirSync(bdir(),{recursive:true});fs.writeFileSync(path.join(bdir(),'mcatqb-before-import.json'),cur)}catch{}
    win.webContents.send('import-backup',fs.readFileSync(r.filePaths[0],'utf8'))}},
  {label:'Show backup folder',click:()=>{fs.mkdirSync(bdir(),{recursive:true});shell.openPath(bdir())}},
  {type:'separator'},{role:'close'}]};
Menu.setApplicationMenu(Menu.buildFromTemplate([{role:'appMenu'},fileMenu,{role:'editMenu'},{role:'viewMenu'},{role:'windowMenu'}]));
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
  app.whenReady().then(()=>{open();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)open()})});
}
app.on('window-all-closed',()=>app.quit());
