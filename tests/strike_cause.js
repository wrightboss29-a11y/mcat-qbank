const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.evaluate(()=>startQuiz(['bb01','bb02'],'T'));
// cross out with the button and with right-click; picking still works; striking does not select
await p.click('button.x >> nth=0');
await p.click('.choice >> nth=1',{button:'right'});
const struck=await p.evaluate(()=>[document.querySelectorAll('.choice.struck').length,ui.quiz.picked]);
await p.click('button.x >> nth=0');                                   // un-cross the first
const undone=await p.evaluate(()=>document.querySelectorAll('.choice.struck').length);
await p.click('.choice >> nth=2');await p.keyboard.press('s');await p.keyboard.press('Enter');
const after=await p.evaluate(()=>[document.querySelectorAll('button.x').length,document.querySelectorAll('.choice.struck').length]);
await p.keyboard.press('Enter');                                       // next question starts clean
const next=await p.evaluate(()=>document.querySelectorAll('.choice.struck').length);
// practice filter by cause
const f=await p.evaluate(()=>{S.answers.bb03={ivl:1,ease:2,right:0,wrong:1,ms:1,due:0,last:'w',cause:'Misread'};S.answers.bb04={ivl:1,ease:2,right:0,wrong:1,ms:1,due:0,last:'w',cause:'Time'};ui.quiz=null;ui.tab='practice';render();return 1});
await p.selectOption('#pc','Misread');
const m1=await p.textContent('.card p.muted');
await p.selectOption('#pc','Time');const m2=await p.textContent('.card p.muted');
await p.selectOption('#pc','');const m3=await p.textContent('.card p.muted');
console.log(JSON.stringify({struck,undone,after,next,m:[m1,m2,m3],errs}));await b.close()})();
