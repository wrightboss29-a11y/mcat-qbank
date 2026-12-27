const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.click('role=tab[name^="Bank"]');
await p.click('button:text-is("Add flashcard")');                       // empty card is rejected
const empty=await p.evaluate(()=>[S.custom.length,ui.msg]);
await p.selectOption('#cs','GC');await p.fill('#ct','Acids and bases');await p.fill('#cf','Henderson-Hasselbalch?');await p.fill('#cb','pH = pKa + log([A-]/[HA])');
await p.click('button:text-is("Add flashcard")');
const added=await p.evaluate(()=>[S.custom.length,S.custom[0].card,S.custom[0].section,ui.msg,ui.card.front]);
// review it: Enter shows the back, 4 rates Good (3 days); a second card rated 1 (Again) comes back tomorrow
await p.evaluate(()=>{importText(JSON.stringify([{front:'Second card?',back:'Answer two'}]));startQuiz(S.custom.map(c=>c.id),'T')});
await p.keyboard.press('Enter');
const revealed=await p.evaluate(()=>document.body.innerText.includes('pH = pKa')||document.body.innerText.includes('Answer two'));
await p.keyboard.press('4');await p.keyboard.press('Enter');await p.keyboard.press('1');
const sched=await p.evaluate(()=>S.custom.map(c=>[ans(c.id).ivl,ans(c.id).last]));
const done=await p.evaluate(()=>document.body.innerText.includes('complete'));
// rating Easy from the buttons, Back review, delete, export, backup restore, timed block excludes cards
await p.evaluate(()=>{startQuiz([S.custom[0].id],'T')});await p.click('text=Show answer');await p.click('text=Easy (5)');
const easy=await p.evaluate(()=>ans(S.custom[0].id).ivl);
await p.evaluate(()=>{ui.quiz=null;S.answers[S.custom[1].id].last='w';render()});
const exp=await p.evaluate(()=>exportMissed().includes('Answer two'));
const restored=await p.evaluate(()=>{const j=JSON.stringify(S);importText(j);return S.custom.every(c=>c.card)&&S.custom.length===2});
await p.evaluate(()=>{ui.pf.timed=true;ui.pf.sec='ALL';ui.pf.status='all'});
const timedPool=await p.evaluate(()=>{ui.tab='practice';render();return document.body.innerText.match(/(\d+) questions match/)[1]});
await p.evaluate(()=>{ui.quiz=null;startQuiz([S.custom[1].id],'T');ui.quiz.picked=1;ui.quiz.done=false;render()});
await p.click('text=Forgot (1)');
console.log(JSON.stringify({empty,added,revealed,sched,done,easy,exp,restored,timedPool,errs}));await b.close()})();
