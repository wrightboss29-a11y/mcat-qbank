const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const order=await p.evaluate(()=>{startQuiz(['ca01','bb01','ca02','bb02','ca03'],'T');return ui.quiz.ids.join(',')});
// answer two questions (one right, one wrong), then check stats by concept and the summary pacing tile
await p.evaluate(()=>{ui.quiz=null;S.prefs={...S.prefs,retry:2};startQuiz(['bb01','ps01'],'T');let Q=ui.quiz;Q.picked=byId('bb01').answer;(ui.quiz.conf=ui.quiz.picked===byId(ui.quiz.ids[ui.quiz.i]).answer?'s':'u',submit());next();Q=ui.quiz;Q.picked=(byId('ps01').answer+1)%4;(ui.quiz.conf=ui.quiz.picked===byId(ui.quiz.ids[ui.quiz.i]).answer?'s':'u',submit());next();Q=ui.quiz;Q.picked=byId(Q.ids[Q.i]).answer;Q.conf='s';submit();next()});
const summary=await p.evaluate(()=>document.body.innerText.includes('Average time (target 1:35)'));
await p.click('text=/^Back to /');await p.click('role=tab[name^="Stats"]');
const fc=await p.evaluate(()=>[...document.querySelectorAll('.stat')].map(e=>e.innerText.replace(/\n/g,' ')).filter(t=>/^FC/.test(t)));
console.log(JSON.stringify({order,summary,fc,errs}));await b.close()})();
