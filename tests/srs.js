const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);
// 1. interval ladder, ease, miss reset
const ladder=await p.evaluate(()=>{const q={id:'z'},o=[];for(const ok of [true,true,true,true,false,true]){const a=grade(q,ok,1);a.due=day();a.ld=day()-a.ivl;o.push([a.ivl,+a.ease.toFixed(2)])}return o});
// 2. rating adjusts from the base and does not compound
const rating=await p.evaluate(()=>{const q={id:'r'};grade(q,true,1);ans('r').due=day();ans('r').ld=day()-3;grade(q,true,1);const base=ans('r').ivl;
  rate(q,'e');const e1=ans('r').ivl;rate(q,'e');const e2=ans('r').ivl;rate(q,'h');const h1=ans('r').ivl;rate(q,'g');return [base,e1,e2,h1,ans('r').ivl]});
// 3. progress saved before per-question intervals existed migrates (old stage 2 = 7 days)
const legacy=await p.evaluate(()=>{S.answers.old={stage:2,right:1,wrong:0,ms:1,due:0,last:'r'};const a=grade({id:'old'},true,1);return a.ivl});
// 4. exam cap still applies
const cap=await p.evaluate(()=>{const d=new Date(Date.now()+4*864e5);S.exam=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const a=grade({id:'c'},true,1);S.exam='';return a.due-day()});
// 5. leech: missed 3 times
const lee=await p.evaluate(()=>{const q={id:'l'};for(let i=0;i<3;i++)grade(q,false,1);return leech(ans('l'))});
// 7. no rating row after a miss; rating row after a correct answer
await p.evaluate(()=>{startQuiz(['bb01'],'T');const Q=ui.quiz,q=byId('bb01');Q.picked=(q.answer+1)%4;(ui.quiz.conf=ui.quiz.picked===byId(ui.quiz.ids[ui.quiz.i]).answer?'s':'u',submit())});
const noRate=await p.evaluate(()=>!document.body.innerText.includes('How did it feel?'));
await p.evaluate(()=>{startQuiz(['bb02'],'T');const Q=ui.quiz;Q.picked=byId('bb02').answer;(ui.quiz.conf=ui.quiz.picked===byId(ui.quiz.ids[ui.quiz.i]).answer?'s':'u',submit())});
const hasRate=await p.evaluate(()=>document.body.innerText.includes('How did it feel?'));
console.log(JSON.stringify({ladder,rating,legacy,cap,lee,noRate,hasRate,errs}));await b.close()})();
