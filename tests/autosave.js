const {chromium}=require('playwright');
const URL='file://'+require('path').join(__dirname,'..','index.html');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:900,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(URL);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const R={};
// 1. unfinished practice session survives a reload and can be resumed at the same place
await p.evaluate(()=>{startQuiz(bank().filter(q=>!q.card).slice(0,6).map(q=>q.id),'Practice');for(let k=0;k<2;k++){ui.quiz.picked=0;ui.quiz.conf='g';submit();go(1)}render()});
const before=await p.evaluate(()=>[ui.quiz.i,ui.quiz.title,ui.quiz.ids.slice(),Object.keys(S.answers).length]);
await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
R.banner=await p.evaluate(()=>[!!ui.quiz,/unfinished session: Practice, question 3 of \d+/.test(document.body.innerText)]);
await p.click('button:has-text("Resume")');
const after=await p.evaluate(()=>[ui.quiz.i,ui.quiz.title,ui.quiz.ids.slice(),Object.keys(S.answers).length]);
R.resumed=JSON.stringify(before)===JSON.stringify(after);
// the answers made before closing were kept, and finishing the session clears the snapshot
await p.evaluate(()=>{ui.quiz=null;render()});
R.cleared=await p.evaluate(()=>localStorage.getItem('mcatqb_quiz'));
// 2. discard removes it
await p.evaluate(()=>{startQuiz(bank().filter(q=>!q.card).slice(0,4).map(q=>q.id),'Practice')});await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.click('button:has-text("Discard")');await p.click('button:has-text("Click again to discard")');R.discard=await p.evaluate(()=>[!!ui.quiz,localStorage.getItem('mcatqb_quiz'),document.body.innerText.includes('unfinished')]);
// 3. a timed simulation pauses while the app is closed
await p.click('role=tab[name^="Practice"]');await p.click('button:has-text("Psych/Soc (")');
await p.evaluate(()=>{ui.quiz.deadline=Date.now()+600000;ui.quiz.picks[ui.quiz.ids[0]]=1;render()});
await p.waitForTimeout(1200);await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(1500);
await p.click('button:has-text("Resume")');
R.sim=await p.evaluate(()=>{const left=ui.quiz.deadline-Date.now();return [!!ui.quiz.sim,left>590000&&left<=600000,Object.keys(ui.quiz.picks).length]});
// 4. full-length progress survives the break between sections and a close in the middle of a section
await p.evaluate(()=>{ui.quiz=null;startFull()});await p.evaluate(()=>simFinish());
await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
R.fullBreak=await p.evaluate(()=>[document.body.innerText.includes('Full-length exam in progress: 1 of 4')]);
await p.click('button:has-text("Start Cars")').catch(()=>{});await p.click('button:has-text("Start CARS")').catch(()=>{});
R.fullNext=await p.evaluate(()=>[ui.quiz&&ui.quiz.sec,ui.full&&ui.full.res.length]);
await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.click('button:has-text("Resume")');
R.fullMid=await p.evaluate(()=>[ui.quiz.sec,ui.full&&ui.full.res.length]);
// 5. flush on hide/close writes state and a backup
await p.evaluate(()=>{ui.quiz=null;ui.full=null;render();S.notes.zz='note';});
await p.evaluate(()=>dispatchEvent(new Event('pagehide')));
R.flush=await p.evaluate(()=>[JSON.parse(localStorage.getItem('mcatqb')).notes.zz,autoBaks().length>0,/Last saved/.test(document.querySelector('#sync').textContent)]);
// 6. restore the automatic backup from Bank (two clicks)
await p.evaluate(()=>{S.notes.zz='changed';save()});await p.click('role=tab[name^="Bank"]');
await p.click('button:has-text("Restore automatic backup")');await p.click('button:has-text("Click again")');
R.restore=await p.evaluate(()=>S.notes.zz);
// 7. another window's newer progress is adopted
await p.evaluate(()=>{const n=JSON.parse(JSON.stringify(S));n.ts=Date.now()+5000;n.notes.zz='other';dispatchEvent(new StorageEvent('storage',{key:'mcatqb',newValue:JSON.stringify(n)}))});
R.storage=await p.evaluate(()=>S.notes.zz);
// 8. ctrl+s saves
await p.keyboard.press('Control+s');R.ctrls=await p.evaluate(()=>ui.msg);
// 8b. a snapshot that names a deleted question is ignored; a new session replaces an old pending one
await p.evaluate(()=>{ui.quiz=null;ui.full=null;render();localStorage.setItem('mcatqb_quiz',JSON.stringify({v:1,left:0,Q:{ids:['bb01','gone'],i:0,res:[],title:'x'}}));localStorage.removeItem('mcatqb_full')});
await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);R.missing=await p.evaluate(()=>[pendingQ===null,document.body.innerText.includes('unfinished')]);
await p.evaluate(()=>{startQuiz(bank().filter(q=>!q.card).slice(0,3).map(q=>q.id),'Practice');ui.quiz=null;render()});await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.evaluate(()=>{startQuiz(bank().filter(q=>!q.card).slice(0,3).map(q=>q.id),'Practice')});await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
R.stale=await p.evaluate(()=>[pendingQ&&pendingQ.Q.ids.length]);await p.evaluate(()=>{pendingQ=null;localStorage.removeItem('mcatqb_quiz')});
// 9. corrupt storage is kept aside, the app still loads, and the message is shown
const p2=await ctx.newPage();p2.on('pageerror',e=>errs.push(String(e)));
await p2.addInitScript(()=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.setItem('mcatqb','{"answers":{bad')}});
await p2.goto(URL);await p2.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
R.corrupt=await p2.evaluate(()=>[localStorage.getItem('mcatqb_corrupt')==='{"answers":{bad',/damaged|could not be read/.test(document.body.innerText),Object.keys(S.answers).length]);
// 10. storage full: app keeps working and says so
await p2.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')};});
await p2.evaluate(()=>{startQuiz(bank().filter(q=>!q.card).slice(0,3).map(q=>q.id),'Practice');ui.quiz.picked=0;ui.quiz.conf='g';submit();render()});
await p2.waitForTimeout(600);
R.full_storage=await p2.evaluate(()=>[lsOk,/backup store/.test(document.querySelector('#sync').textContent),Object.keys(S.answers).length]);
// what it claims is true: the answers are there after a reload
await p2.reload();await p2.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
R.full_kept=await p2.evaluate(()=>Object.keys(S.answers).length);
// both stores failing: it must say nothing is being saved
await p2.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')};IDBObjectStore.prototype.put=function(){throw new DOMException('full','QuotaExceededError')};S.notes.x='1';save()});
await p2.waitForTimeout(600);R.both_full=await p2.evaluate(()=>/not being saved/.test(syncText()));
const good=R.banner[0]===false&&R.banner[1]&&R.resumed&&R.cleared===null&&R.discard.join()==='false,,false'&&R.sim.join()==='true,true,1'&&R.fullBreak.join()==='true'&&R.fullNext.join()==='CARS,1'&&R.fullMid.join()==='CARS,1'&&R.flush.every(Boolean)&&R.restore==='note'&&R.storage==='other'&&R.ctrls==='Saved.'&&R.corrupt[0]&&R.corrupt[1]&&R.corrupt[2]>0&&R.full_storage[0]===false&&R.full_storage[1]&&R.full_storage[2]>0&&R.full_kept===R.full_storage[2]&&R.both_full&&R.missing.join()==='true,false'&&R.stale[0]===3&&!errs.length;
console.log(JSON.stringify({good,R,errs}));await b.close();if(!good)process.exit(1)})();
