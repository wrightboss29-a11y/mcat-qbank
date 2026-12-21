const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('mcatAI',{fetch:(url,opts)=>ipcRenderer.invoke('ai-fetch',{url,opts:{method:opts&&opts.method,headers:opts&&opts.headers,body:opts&&opts.body,timeout:opts&&opts.timeout}})});
// Backups are written by the main process into the app's data folder; imports arrive from the File menu.
contextBridge.exposeInMainWorld('mcatApp',{backup:j=>ipcRenderer.invoke('backup',j),snapshot:j=>ipcRenderer.invoke('snapshot',j),persist:o=>ipcRenderer.invoke('persist',o),load:()=>ipcRenderer.invoke('load-state'),onImport:cb=>ipcRenderer.on('import-backup',(e,t)=>cb(String(t)))});
