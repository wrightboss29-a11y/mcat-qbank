const {app,BrowserWindow,Menu,shell,ipcMain,dialog,nativeTheme,screen}=require('electron');
const path=require('path'),fs=require('fs');
let win=null,closing=false;
const fromApp=e=>e.senderFrame&&String(e.senderFrame.url).startsWith('file:');
// Daily backup files in the app's data folder (30 kept), written atomically so a crash cannot leave half a file.
const bdir=()=>path.join(app.getPath('userData'),'backups');
const parse=t=>{try{const o=JSON.parse(t);return o&&typeof o==='object'?o:null}catch{return null}};
const size=o=>o?Object.keys(o.answers||{}).length+Object.keys(o.notes||{}).length+(o.custom||[]).length+(o.exams||[]).length:0;
const read=f=>{try{return fs.readFileSync(f,'utf8')}catch{return null}};
// Atomic and flushed to disk, so a crash or power cut cannot leave half a file.
function put(f,text){fs.mkdirSync(path.dirname(f),{recursive:true});const t=f+'.tmp',fd=fs.openSync(t,'w');try{fs.writeFileSync(fd,text);fs.fsyncSync(fd)}catch(e){fs.closeSync(fd);try{fs.unlinkSync(t)}catch{}throw e}fs.closeSync(fd);fs.renameSync(t,f)}
// The file just written is never the one removed, even if older names carry later dates from a wrong clock.
const prune=(dir,re,n,just)=>fs.readdirSync(dir).filter(x=>re.test(x)&&x!==just).sort().slice(0,just?1-n:-n).forEach(x=>fs.unlinkSync(path.join(dir,x)));
// The later of two saves by what is inside them. File names follow the computer's clock, which can be wrong.
const later=(a,b)=>(a.epoch||0)-(b.epoch||0)||(a.ts||0)-(b.ts||0);
// One file a day per folder, 30 kept. Only files with our own name pattern are ever removed.
function writeInto(dir,pre,json){
  const o=parse(json),day=new Date().toISOString().slice(0,10),f=path.join(dir,pre+day+'.json'),old=read(f);
  const e=path.join(dir,pre+day+'-earlier.json'),was=read(e);
  if(old&&size(parse(old))>size(o)&&!(was&&size(parse(was))>=size(parse(old))))put(e,old); // keep the fullest copy of the day too
  put(f,json);
  // 30 days are kept. Before an old one goes, the fullest copy ever seen is set aside, and today's is never the one to go.
  const days=fs.readdirSync(dir).filter(x=>x.startsWith(pre)&&/^\d{4}-\d\d-\d\d\.json$/.test(x.slice(pre.length))&&path.join(dir,x)!==f).sort(),best=path.join(dir,pre+'fullest.json');
  for(const x of days.slice(0,Math.max(0,days.length-29))){const p=path.join(dir,x),t=read(p);if(size(parse(t))>Math.max(size(o),size(parse(read(best)))))put(best,t);fs.unlinkSync(p)}
  prune(dir,new RegExp('^'+pre+'\\d{4}-\\d\\d-\\d\\d-earlier\\.json$'),30);
}
// The extra folder the user picked, for example in iCloud Drive.
const folderFile=()=>path.join(app.getPath('userData'),'backup-folder.json');
const folderInfo=()=>parse(read(folderFile()))||{},extraFolder=()=>folderInfo().folder||null;
let extraError='';
// Each Mac writes its own files, so two sharing one folder never overwrite each other. Computer names repeat and change, so it is a saved random id.
function macId(){const i=folderInfo();if(!/^[a-z0-9]{8}$/.test(i.id)){i.id=require('crypto').randomBytes(4).toString('hex');put(folderFile(),JSON.stringify(i))}return i.id}
function copyOutside(json){
  const dir=extraFolder();if(!dir)return;
  try{if(!fs.existsSync(dir))throw new Error('the folder is not there');writeInto(dir,'mcat-qbank-auto-'+macId()+'-',json);extraError=''}catch(e){extraError=e.message}
}
function writeBackup(json){
  if(!size(parse(json)))return null; // never replace a good backup with an empty one; null means there was nothing to copy
  let ok=true;try{writeInto(bdir(),'mcatqb-',json)}catch{ok=false}
  copyOutside(json);return ok; // the extra folder still gets its copy when the first one fails
}
// Copies taken before something is replaced. Those made before a whole reset or restore are counted apart, so small ones cannot push them out.
function writeSafety(json,whole){try{if(!size(parse(json)))return false;const pre=whole?'replaced-':'safety-',name=pre+Date.now()+'.json';put(path.join(bdir(),name),json);prune(bdir(),new RegExp('^'+pre+'\\d+\\.json$'),whole?10:20,name);return true}catch{return false}}
const fromPage=(e,j)=>fromApp(e)&&typeof j==='string'&&j.length<2e8;
ipcMain.handle('snapshot',(e,j,whole)=>fromPage(e,j)?writeSafety(j,whole===true):false);
ipcMain.handle('backup',(e,j)=>fromApp(e)&&typeof j==='string'&&j.length<2e8?writeBackup(j):false);
// Second copy of the progress, written by this process so a force-quit or crash cannot lose the last seconds (the page's own storage is flushed lazily).
const progFile=()=>path.join(app.getPath('userData'),'progress.json');
let savedOk=true; // whether the last write reached the disk
ipcMain.handle('persist',(e,o)=>{if(!o||!fromPage(e,o.s))return false;
  try{savedOk=false;const f=progFile(),old=parse(read(f)),was=old&&parse(old.s),now=parse(o.s);if(!now)return false;
    if(old&&was){put(f+'.prev',JSON.stringify(old));if(size(was)&&!size(now))writeSafety(old.s)}
    put(f,JSON.stringify({s:o.s,q:typeof o.q==='string'?o.q:null,f:typeof o.f==='string'?o.f:null}));return savedOk=true}catch{return false}});
// The full backup beside it: one readable file with the saved data, the unfinished session, every question and the history.
const WHOLE='MCAT QBank full backup';
const fullFile=()=>path.join(app.getPath('userData'),WHOLE+'.json');
const extraFull=()=>extraFolder()&&path.join(extraFolder(),WHOLE+' '+macId()+'.json');
const fuller=f=>f.replace(/\.json$/,' (fuller).json');
const keepDamaged=f=>{try{fs.mkdirSync(bdir(),{recursive:true});fs.copyFileSync(f,path.join(bdir(),'damaged-'+Date.now()+'-'+path.basename(f).replace(/\W+/g,'-')+'.json'))}catch{}};
// The one before is kept as .prev, and a fuller one is set aside before an emptier one takes its place. Then it is read back.
function putFull(f,text){
  const now=parse(text)?.data;if(!now)throw new Error('not a backup');
  const old=read(f),was=old&&parse(old)?.data;
  if(was){put(f+'.prev',old);if(size(now)<size(was)&&size(was)>size(parse(read(fuller(f)))?.data))put(fuller(f),old)}
  else if(old)keepDamaged(f);
  put(f,text);
  if(read(f)!==text)throw new Error('the backup did not read back'); // the same text that parsed above
}
let bankPart=''; // the built-in questions, sent once by the page: several MB that never change
ipcMain.handle('bank-part',(e,j)=>{if(fromPage(e,j))bankPart=j});
ipcMain.handle('full-backup',(e,a,b)=>{if(!fromPage(e,a)||!fromPage(e,b)||!bankPart)return false;
  const text=a+bankPart+b;let ok=true;try{putFull(fullFile(),text)}catch{ok=false}
  const x=extraFull();if(x)try{if(!fs.existsSync(extraFolder()))throw new Error('the folder is not there');putFull(x,text)}catch(err){extraError=err.message}
  return ok});
// Only these two files can be shown, never a path from the page.
ipcMain.handle('reveal',(e,which)=>{if(!fromApp(e))return;const f=which==='full'?fullFile():progFile();if(fs.existsSync(f))shell.showItemInFolder(f)});
// What a saved file holds: its state, and what to hand the page.
const fromProgress=f=>{const o=parse(read(f)),s=o&&parse(o.s);return s?{o:s,f,r:{s:o.s,q:o.q,f:o.f}}:null};
const fromFull=f=>{const o=parse(read(f)),s=o?.data;return s&&typeof s==='object'?{o:s,f,r:{s:JSON.stringify(s),q:o.session?.q??null,f:o.session?.f??null}}:null};
const fromDated=f=>{const t=read(f),o=parse(t);return size(o)?{o,f,r:{s:t,q:null,f:null}}:null};
const answered=o=>Object.keys(o.answers||{}).length;
const emptier=(a,b)=>(a.epoch||0)===(b.epoch||0)&&answered(a)<answered(b)/2&&(a.hist||[]).length<(b.hist||[]).length; // removing answers on purpose never shortens the history
const newestOf=l=>l.filter(Boolean).reduce((top,c)=>!top||later(c.o,top.o)>0?c:top,null);
// The progress file. If it cannot be read, the newest readable copy of all the others, by what is inside them.
ipcMain.handle('load-state',e=>{if(!fromApp(e))return null;
  const main=fromProgress(progFile()),fulls=[fullFile(),fullFile()+'.prev',extraFull(),fuller(fullFile())].filter(Boolean);
  if(main){
    const b=newestOf(fulls.slice(0,2).map(fromFull));
    if(b&&emptier(main.o,b.o)){keepDamaged(progFile());return {...main.r,b:b.r.s,join:true,note:'The progress file on this Mac had far less in it than the full backup, so the two were joined. Both were kept.'}}
    if(b&&later(b.o,main.o)>0){keepDamaged(progFile());return {...b.r,note:'The full backup was newer than the progress file, so it was used. Both were kept.'}}
    return main.r}
  const hurt=[...[progFile(),progFile()+'.prev'].filter(f=>read(f)!=null&&!fromProgress(f)),...[fullFile(),fullFile()+'.prev'].filter(f=>read(f)!=null&&!fromFull(f))];
  hurt.forEach(keepDamaged);
  let dated=[];try{dated=fs.readdirSync(bdir()).filter(x=>/^(mcatqb-\d{4}-\d\d-\d\d(-earlier)?|(safety|replaced)-\d+)\.json$/.test(x)).map(x=>fromDated(path.join(bdir(),x)))}catch{}
  const all=[fromProgress(progFile()+'.prev'),...fulls.map(fromFull),...dated].filter(Boolean),top=newestOf(all);
  if(!top)return hurt.length?{damaged:true}:null;
  const from=top.f===progFile()+'.prev'?'the copy before it':fulls.includes(top.f)?'the full backup':'a dated backup',b=newestOf(all.filter(c=>emptier(top.o,c.o)));
  return {...top.r,...(b?{b:b.r.s,join:true}:{}),note:'The progress file on this Mac '+(read(progFile())==null?'was missing':'could not be read')+', so your progress came back from '+from+'.'+(hurt.length?' The damaged file was kept.':'')}});
// Window size, position, full screen and maximised are remembered between launches. A position no screen shows any more is dropped.
const stateFile=()=>path.join(app.getPath('userData'),'window.json');
const readBounds=()=>{try{const b=JSON.parse(fs.readFileSync(stateFile(),'utf8'));return ['width','height'].every(k=>Number.isInteger(b[k])&&b[k]>=380)?(screen.getAllDisplays().some(({workArea:a})=>b.x<a.x+a.width-80&&b.x+b.width>a.x+80&&b.y<a.y+a.height-40&&b.y>=a.y-40)?b:{width:b.width,height:b.height,full:b.full,max:b.max}):{}}catch{return {}}};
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
// An update is one index.html chosen by the user. It is used instead of the built-in one until a newer app arrives.
const updFile=()=>path.join(app.getPath('userData'),'update','index.html');
const builtIn=path.join(__dirname,'index.html');
const versionOf=t=>(String(t||'').match(/const VERSION='([0-9.]+)'/)||[])[1];
const isNewer=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})>0;
let startTimer=null;
function pageFile(){
  const v=versionOf(read(updFile()));
  if(v&&isNewer(v,versionOf(read(builtIn))||'0'))return updFile();
  if(fs.existsSync(updFile()))fs.renameSync(updFile(),updFile()+'.old'); // the app itself is now as new or newer
  return builtIn;
}
function loadPage(w){
  const f=pageFile();clearTimeout(startTimer);
  if(f!==builtIn)startTimer=setTimeout(()=>{if(w.isDestroyed())return;try{fs.renameSync(updFile(),updFile()+'.failed')}catch{}w.loadFile(builtIn);
    dialog.showMessageBox(w,{type:'warning',message:'The update did not start.',detail:'The previous version is back. If anything is missing, choose File, Import backup, and pick before-update.json in the backup folder. Then copy a problem report in Settings and send it to your Claude session.'})},Number(process.env.MCAT_START_TIMEOUT)||20000);
  w.loadFile(f);
}
ipcMain.handle('ready',e=>{if(fromApp(e))clearTimeout(startTimer)});
ipcMain.handle('update-info',e=>fromApp(e)?{updated:String(e.senderFrame.url).includes('/update/')}:null);
ipcMain.handle('update-install',async e=>{
  if(!fromApp(e)||!win)return null;
  const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'MCAT update',extensions:['html']}]});
  if(r.canceled||!r.filePaths[0])return null;
  if(fs.statSync(r.filePaths[0]).size>1e8)return 'That file is too large to be an update.';
  const t=read(r.filePaths[0]),v=versionOf(t),now=versionOf(read(pageFile()));
  if(!v||!t.includes('<title>MCAT Question Bank</title>')||!t.includes('const SAMPLE=')||!t.includes('mcatApp.ready()'))return 'That file is not an MCAT QBank update.';
  if(!isNewer(v,now))return 'That file is version '+v+', which is not newer than the '+now+' you have.';
  const ok=await dialog.showMessageBox(win,{type:'question',buttons:['Install '+v,'Cancel'],defaultId:0,cancelId:1,message:'Update from '+now+' to '+v+'?',detail:'Your data is copied first. Only install a file from your own Claude session: it can read and change your study data.'});
  if(ok.response!==0)return null;
  const j=await flushNow();if(j){writeBackup(j);writeSafety(j);put(path.join(bdir(),'before-update.json'),j)}
  put(updFile(),t);loadPage(win);return null;
});
const revert=async()=>{if(!win)return;const j=await flushNow();if(j){writeBackup(j);writeSafety(j)}try{fs.renameSync(updFile(),updFile()+'.old')}catch{}loadPage(win)};
ipcMain.handle('update-revert',e=>{if(fromApp(e))return revert()});
ipcMain.handle('folder',async(e,action)=>{
  if(!fromApp(e)||!win)return null;
  if(action==='choose')await chooseFolder();
  if(action==='stop')try{put(folderFile(),JSON.stringify({id:macId()}));extraError=''}catch{}
  return {folder:extraFolder(),error:extraError,main:progFile(),full:fullFile()};
});
// The path only ever comes from this dialog, never from the page.
async function chooseFolder(){
  if(!win)return;
  const r=await dialog.showOpenDialog(win,{properties:['openDirectory','createDirectory'],message:'Choose where extra backup copies go, for example a folder in iCloud Drive'});
  if(r.canceled||!r.filePaths[0])return;
  put(folderFile(),JSON.stringify({...folderInfo(),folder:r.filePaths[0]}));extraError='';
  const j=await flushNow();if(j&&size(parse(j)))copyOutside(j);
  const t=read(fullFile());if(t&&extraFull())try{putFull(extraFull(),t)}catch(e){extraError=e.message}
  command('folder');
}
// Escape, when there is nothing else to get out of.
ipcMain.handle('leave-full',e=>{if(fromApp(e)&&win)win.setFullScreen(false)});
// Reviews due, shown on the Dock icon while the app is open.
ipcMain.handle('badge',(e,n)=>{if(fromApp(e)&&app.dock)app.dock.setBadge(Number.isInteger(n)&&n>0?String(n):'')});
// Right-click: spelling, cut, copy and paste.
function contextMenu(w,p){
  const spell=(p.dictionarySuggestions||[]).slice(0,5).map(s=>({label:s,click:()=>w.webContents.replaceMisspelling(s)}));
  const items=p.isEditable?[...spell,...(spell.length?[{type:'separator'}]:[]),{role:'cut'},{role:'copy'},{role:'paste'},{role:'selectAll'}]:p.selectionText?[{role:'copy'}]:[];
  if(items.length)Menu.buildFromTemplate(items).popup({window:w});
}
function open(){
  const {full,max,...bounds}=readBounds(),w=win=new BrowserWindow({width:1100,height:850,...bounds,...(full?{fullscreen:true}:{}),backgroundColor:nativeTheme.shouldUseDarkColors?'#0c1117':'#f4f6fa',minWidth:380,title:'MCAT Question Bank',webPreferences:{contextIsolation:true,sandbox:true,preload:path.join(__dirname,'preload.js')}});
  if(max)w.maximize();
  loadPage(w);
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return {action:'deny'}});
  w.webContents.on('context-menu',(e,p)=>contextMenu(w,p));
  w.webContents.on('will-navigate',e=>e.preventDefault()); // a file dropped on the window must never take the app's place
  w.webContents.on('render-process-gone',()=>{if(!w.isDestroyed())w.reload()});
  // Closing first asks the page to save, then stores a backup file, so the last answer is never lost.
  w.on('close',async e=>{
    try{fs.writeFileSync(stateFile(),JSON.stringify({...w.getNormalBounds(),full:w.isFullScreen(),max:w.isMaximized()}))}catch{}
    if(closing)return;e.preventDefault();closing=true;
    try{const j=await Promise.race([w.webContents.executeJavaScript('window.__flush?window.__flush():null'),new Promise(r=>setTimeout(r,8000))]);if(typeof j==='string')writeBackup(j)}catch{}
    if(!savedOk){const r=await dialog.showMessageBox(w,{type:'warning',buttons:['Go back','Close and lose them'],defaultId:0,cancelId:0,message:'Your last answers are not saved.',detail:'The disk may be full. Go back, free some space, and close again. You can also use File, Export everything to save to another disk.'});
      if(r.response===0){closing=false;return}}
    w.destroy();
  });
  w.on('closed',()=>{win=null;closing=false});
}
const flushNow=async()=>{try{const j=await win.webContents.executeJavaScript('window.__flush?window.__flush():null');return typeof j==='string'?j:null}catch{return null}};
const fileMenu={label:'File',submenu:[
  {label:'Export everything…',accelerator:'CmdOrCtrl+E',click:async()=>{if(!win)return;let j=null;try{j=await win.webContents.executeJavaScript('window.__full?window.__full():window.__flush?window.__flush():null')}catch{}if(typeof j!=='string')return;
    const r=await dialog.showSaveDialog(win,{defaultPath:'mcat-qbank-full-backup-'+new Date().toISOString().slice(0,10)+'.json',filters:[{name:'Backup',extensions:['json']}]});
    if(!r.canceled&&r.filePath)try{put(r.filePath,j)}catch(e){dialog.showErrorBox('Export failed','No backup was written. '+e.message)}}},
  {label:'Export history spreadsheet…',click:()=>command('history')},
  {label:'Also copy backups to a folder…',click:chooseFolder},
  {label:'Import backup…',click:async()=>{if(!win)return;const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'Backup',extensions:['json','txt']}]});
    if(r.canceled||!r.filePaths[0])return;const st=fs.statSync(r.filePaths[0]);if(st.size>2e8){dialog.showErrorBox('Import','That file is too large to be a backup.');return}
    const ok=await dialog.showMessageBox(win,{type:'warning',buttons:['Replace my progress','Cancel'],defaultId:1,cancelId:1,message:'Replace your current progress with this backup?',detail:'Your current progress is saved first as mcatqb-before-import.json in the backup folder.'});
    if(ok.response!==0)return;const cur=await flushNow();
    try{if(!cur)throw new Error('The app could not hand over your progress.');put(path.join(bdir(),'mcatqb-before-import.json'),cur);writeSafety(cur,true)}
    catch(e){dialog.showErrorBox('Import stopped','Your current progress could not be copied first, so nothing was changed. '+e.message);return}
    win.webContents.send('import-backup',fs.readFileSync(r.filePaths[0],'utf8'))}},
  {label:'Go back to the version that came with the app',click:revert}, // works even if an update broke the Settings screen
  {label:'Show backup folder',click:()=>{fs.mkdirSync(bdir(),{recursive:true});shell.openPath(bdir())}},
  {type:'separator'},{role:'close'}]};
// Menu items that act inside the page.
function command(c){if(win)win.webContents.executeJavaScript('window.__menu&&window.__menu('+JSON.stringify(c)+')').catch(()=>{})}
const goMenu={label:'Go',submenu:[...['Today','Subjects','Practice','Saved','Plan','Stats','Browse','Exams','Bank'].map((label,i)=>({label,accelerator:'CmdOrCtrl+'+(i+1),click:()=>command(label.toLowerCase())})),
  {label:'Notes',click:()=>command('notes')},{type:'separator'},{label:'Settings',accelerator:'CmdOrCtrl+,',click:()=>command('settings')},{label:'Find a question…',accelerator:'CmdOrCtrl+F',click:()=>command('find')}]};
const helpMenu={role:'help',submenu:[{label:'Keyboard shortcuts',accelerator:'CmdOrCtrl+/',click:()=>command('help')}]};
Menu.setApplicationMenu(Menu.buildFromTemplate([{role:'appMenu'},fileMenu,{role:'editMenu'},goMenu,{role:'viewMenu'},{role:'windowMenu'},helpMenu]));
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
  app.whenReady().then(()=>{open();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)open()})});
}
app.on('window-all-closed',()=>app.quit());
