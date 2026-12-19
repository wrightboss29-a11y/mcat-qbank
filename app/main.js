const {app,BrowserWindow,Menu,shell,ipcMain,dialog}=require('electron');
const path=require('path'),fs=require('fs');
let win=null,closing=false;
const fromApp=e=>e.senderFrame&&String(e.senderFrame.url).startsWith('file:');
// Daily backup files in the app's data folder (14 kept), written atomically so a crash cannot leave half a file.
const bdir=()=>path.join(app.getPath('userData'),'backups');
function writeBackup(json){
  try{const o=JSON.parse(json);if(!o||typeof o!=='object'||!Object.keys(o.answers||{}).length)return false; // never replace a good backup with an empty one
    fs.mkdirSync(bdir(),{recursive:true});
    const f=path.join(bdir(),'mcatqb-'+new Date().toISOString().slice(0,10)+'.json');fs.writeFileSync(f+'.tmp',json);fs.renameSync(f+'.tmp',f);
    fs.readdirSync(bdir()).filter(x=>/^mcatqb-[\d-]+\.json$/.test(x)).sort().slice(0,-14).forEach(x=>fs.unlinkSync(path.join(bdir(),x)));return true}catch{return false}
}
ipcMain.handle('backup',(e,j)=>fromApp(e)&&typeof j==='string'&&j.length<5e7?writeBackup(j):false);
// Second copy of the progress, written by this process so a force-quit or crash cannot lose the last seconds (the page's own storage is flushed lazily).
const progFile=()=>path.join(app.getPath('userData'),'progress.json');
ipcMain.handle('persist',(e,o)=>{if(!fromApp(e)||!o||typeof o.s!=='string'||o.s.length>5e7)return false;
  try{const t=progFile()+'.tmp';fs.writeFileSync(t,JSON.stringify({s:o.s,q:typeof o.q==='string'?o.q:null,f:typeof o.f==='string'?o.f:null}));fs.renameSync(t,progFile());return true}catch{return false}});
ipcMain.handle('load-state',e=>{if(!fromApp(e))return null;try{return JSON.parse(fs.readFileSync(progFile(),'utf8'))}catch{return null}});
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
  w.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return {action:'deny'}});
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
    if(!r.canceled&&r.filePath)fs.writeFileSync(r.filePath,j)}},
  {label:'Import backup…',click:async()=>{if(!win)return;const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'Backup',extensions:['json','txt']}]});
    if(r.canceled||!r.filePaths[0])return;const st=fs.statSync(r.filePaths[0]);if(st.size>5e7){dialog.showErrorBox('Import','That file is too large to be a backup.');return}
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
