// Mac app: a backup folder that cannot be written is reported, nothing is replaced without a copy, and no file can take the app's place.
const {_electron}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os');
const app=path.join(__dirname,'..','app'),bin=path.join(app,'node_modules/electron/dist/electron');
const ud=fs.mkdtempSync(path.join(os.tmpdir(),'mcatloss-')),bk=path.join(ud,'backups'),extra=fs.mkdtempSync(path.join(os.tmpdir(),'mcatextra-'));
(async()=>{const fail=[];const chk=(n,c)=>{if(!c)fail.push(n)},wait=ms=>new Promise(r=>setTimeout(r,ms));
fs.writeFileSync(path.join(ud,'backup-folder.json'),JSON.stringify({folder:extra,id:'abcd1234'}));
const e=await _electron.launch({executablePath:bin,args:['--no-sandbox','--user-data-dir='+ud,app],timeout:60000}),w=await e.firstWindow();await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
// twenty copies dated in the future by a wrong clock: the new one must stay
fs.mkdirSync(bk,{recursive:true});for(let i=0;i<20;i++)fs.writeFileSync(path.join(bk,'safety-'+(Date.now()+9e10+i)+'.json'),'{"answers":{"a":1}}');
await w.evaluate(()=>{grade(SAMPLE[0],true,900,'s');save(true);return mcatApp.snapshot(JSON.stringify(S))});await wait(300);
chk('the newest safety copy is kept',fs.readdirSync(bk).some(f=>/^safety-/.test(f)&&fs.readFileSync(path.join(bk,f),'utf8').includes('"hist"')));
// the backups folder stops being writable
fs.rmSync(bk,{recursive:true,force:true});fs.writeFileSync(bk,'not a folder');for(const f of fs.readdirSync(extra))fs.rmSync(path.join(extra,f));
await w.click('#save');await w.waitForSelector('#save:text-is("No backup copy")',{timeout:8000}).catch(()=>fail.push('Save says there is no backup'));
chk('and a banner says so',(await w.textContent('#nosave').catch(()=>'')).includes('backup copies could NOT'));
chk('the extra folder still gets its copy',fs.readdirSync(extra).length>0);
const other=path.join(ud,'other.json');fs.writeFileSync(other,JSON.stringify({answers:{x1:{right:1,wrong:0}}}));
await e.evaluate(({dialog},f)=>{global.errors=0;dialog.showOpenDialog=async()=>({canceled:false,filePaths:[f]});dialog.showMessageBox=async()=>({response:0});dialog.showErrorBox=()=>{global.errors++}},other);
const imp=()=>e.evaluate(({Menu})=>Menu.getApplicationMenu().items.find(i=>i.label==='File').submenu.items.find(i=>i.label.startsWith('Import')).click());
await imp();await wait(1500);
chk('import stops when your progress cannot be copied first',await w.evaluate(()=>!!S.answers[SAMPLE[0].id]&&!S.answers.x1)&&await e.evaluate(()=>global.errors===1));
fs.rmSync(bk);await w.click('#save');await w.waitForSelector('#save:text-is("Saved ✓")',{timeout:8000}).catch(()=>fail.push('works again'));chk('banner clears',!(await w.$('#nosave')));
await imp();await w.waitForFunction(()=>!!S.answers.x1,null,{timeout:8000}).catch(()=>fail.push('import works once the copy can be made'));
chk('copy of what was replaced',fs.existsSync(path.join(bk,'mcatqb-before-import.json'))&&fs.readdirSync(bk).some(f=>/^replaced-/.test(f)));
// a file dropped on the window makes it navigate: it must not
const page=path.join(ud,'evil.html');fs.writeFileSync(page,'<title>other</title>');const was=w.url();
await w.evaluate(u=>{location.href=u},'file://'+page).catch(()=>{});await wait(1000);chk('no other page takes over',w.url()===was);
await e.close();console.log(JSON.stringify({fail}));process.exit(fail.length?1:0)})();
