const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
// exam 4 days out: a correct stage-1 answer (3 days) should be capped to 2
const cap=await p.evaluate(()=>{const d=new Date(Date.now()+4*864e5);S.exam=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const a=grade({id:'t1'},true,1);return a.due-day()});
await p.evaluate(()=>{S.exam=''});
// force a miss on a known question and tag the cause
await p.evaluate(()=>startQuiz(['bb01'],'T'));
const wrong=await p.evaluate(()=>{const Q=ui.quiz,q=byId('bb01');Q.picked=(q.answer+1)%4;(ui.quiz.conf=ui.quiz.picked===byId(ui.quiz.ids[ui.quiz.i]).answer?'s':'u',submit());return ui.quiz.done});
await p.click('button.chip:text-is("Misread")');
const tagged=await p.evaluate(()=>ans('bb01').cause);
await p.click('text=End session');await p.click('role=tab[name^="Stats"]');
const stats=await p.evaluate(()=>document.body.innerText.includes('Why you miss questions')&&document.body.innerText.includes('Misread'));
const exp=await p.evaluate(()=>exportMissed().split('\n').length+':'+exportMissed().includes('\t'));
console.log(JSON.stringify({cap,wrong,tagged,stats,exp,errs}));await b.close()})();
