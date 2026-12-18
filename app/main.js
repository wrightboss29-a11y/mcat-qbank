const {app,BrowserWindow,Menu,shell,ipcMain}=require('electron');
const path=require('path');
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
  const w=new BrowserWindow({width:1100,height:850,minWidth:380,title:'MCAT Question Bank',webPreferences:{contextIsolation:true,sandbox:true,preload:path.join(__dirname,'preload.js')}});
  w.loadFile('index.html');
  w.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return {action:'deny'}});
  w.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('file:'))e.preventDefault()});
}
Menu.setApplicationMenu(Menu.buildFromTemplate([{role:'appMenu'},{role:'editMenu'},{role:'viewMenu'},{role:'windowMenu'}]));
app.whenReady().then(()=>{open();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)open()})});
app.on('window-all-closed',()=>app.quit());
