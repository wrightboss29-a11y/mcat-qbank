// A hard kill 1.5 s after the last answer, with the page's own storage wiped, must still recover progress and the unfinished session from the main-process copy. Run: xvfb-run -a node tests/electron_crash.js
const {_electron}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const app=path.join(__dirname,'..','app'),bin=path.join(app,'node_modules/electron/dist/electron');
const ud=fs.mkdtempSync(path.join(os.tmpdir(),'mcatqb-'));
const launch=()=>_electron.launch({executablePath:bin,args:['--no-sandbox','--user-data-dir='+ud,app],timeout:60000});
(async()=>{let e=await launch(),w=await e.firstWindow();await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await w.evaluate(()=>{startQuiz(bank().filter(q=>!q.card).slice(0,8).map(q=>q.id),'Practice');for(let k=0;k<5;k++){ui.quiz.picked=0;ui.quiz.conf='g';submit();go(1)}render()});
await new Promise(r=>setTimeout(r,1500));
const pid=e.process().pid;fs.rmSync(path.join(ud,'Local Storage'),{recursive:true,force:true});process.kill(pid,'SIGKILL');await new Promise(r=>e.process().on('exit',r));
e=await launch();w=await e.firstWindow();await w.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const R=await w.evaluate(()=>[Object.keys(S.answers).length,/unfinished session/.test(document.body.innerText)]);
console.log(JSON.stringify({R,ok:R[0]>=5&&R[1]}));await e.close();process.exit(R[0]>=5&&R[1]?0:1)})();
