const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
// weak drill: 8 answers at 25% on Metabolism -> offered, its questions first
const weak=await p.evaluate(()=>{S.answers.bb02={ivl:1,ease:2,right:2,wrong:6,ms:1,due:0,last:'w'};for(let i=0;i<8;i++)S.hist.push([Math.round(Date.now()/1e3),'bb02',i<2?1:0,300,'u',0,0,3]);ui.tab='today';render();
  const ws=weakSet();return [ws.weak,ws.ids.length>0,byId(ws.ids[0]).topic==='Metabolism',document.body.innerText.includes('Drill weak spots: Metabolism')]});
await p.click('text=Drill weak spots');
const started=await p.evaluate(()=>[ui.quiz.title,byId(ui.quiz.ids[0]).topic==='Metabolism']);
await p.click('text=End session');
// edit a custom question
await p.evaluate(()=>{S.custom.push({id:'cE1',section:'BB',topic:'T',passage:'',q:'Old stem?',choices:['a','b','c','d'],answer:0,why:'old',ai:true});startQuiz(['cE1'],'T');const Q=ui.quiz;Q.picked=1;(ui.quiz.conf=ui.quiz.picked===byId(ui.quiz.ids[ui.quiz.i]).answer?'s':'u',submit())});
await p.click('text=Edit question');
await p.fill('#eq','');await p.click('text=Save changes');
const err=await p.textContent('#emsg');
await p.fill('#eq','New stem?');await p.fill('#ec2','new c');await p.selectOption('#ea','2');await p.fill('#ew','new why');
await p.click('text=Save changes');
const saved=await p.evaluate(()=>{const q=byId('cE1');return [q.q,q.choices[2],q.answer,q.why,ui.edit]});
console.log(JSON.stringify({weak,started,err,saved,errs}));await b.close()})();
