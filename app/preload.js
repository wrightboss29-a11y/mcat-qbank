const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('mcatAI',{fetch:(url,opts)=>ipcRenderer.invoke('ai-fetch',{url,opts:{method:opts&&opts.method,headers:opts&&opts.headers,body:opts&&opts.body,timeout:opts&&opts.timeout}})});
