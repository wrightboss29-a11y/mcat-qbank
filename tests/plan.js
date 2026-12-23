const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:800},permissions:['clipboard-read','clipboard-write']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.click('role=tab[name="Plan"]');
const before=await p.evaluate(()=>document.querySelectorAll('#app .item').length);
await p.click('text=Fri Jan 15');
const rows=await p.evaluate(()=>[S.exam,document.querySelectorAll('#app .item').length,document.body.innerText.includes('Test day'),document.body.innerText.includes('Taper starts')]);
// CARS daily
await p.click('text=Start timer');await p.click('text=Passage done');await p.click('text=Passage done');await p.click('button:has-text("Finish")');
await p.fill('[aria-label="Passage 1 correct"]','5');await p.fill('[aria-label="Passage 2 correct"]','9');await p.fill('[aria-label="Passage 3 correct"]','4');
await p.click('text=Save session');const bad=await p.evaluate(()=>[S.cars.length,document.querySelector('#cmsg').textContent]);
await p.fill('[aria-label="Passage 2 correct"]','4');await p.click('text=Save session');
const cars=await p.evaluate(()=>[S.cars.length,S.cars[0].c.join(),S.cars[0].t.length,document.body.innerText.includes('Last 1 sessions')]);
// Anki: miss one question
await p.evaluate(()=>{const q=SAMPLE[0];grade(q,false,5000,'u');render()});
const anki=await p.evaluate(()=>{const a=ankiExport('week'),all=ankiExport('all');return [a.n,all.n,a.text.split('\n').slice(0,4).map(l=>l.slice(0,60)),/\{\{c1::/.test(a.text),/\tMCAT::/.test(a.text)]});
await p.click('button:has-text("Copy 1 cloze notes")');
const copied=await p.evaluate(()=>[document.querySelector('#anki')?.value.startsWith('#separator:tab'),ui.msg]);
// sheet
await p.click('text=Show summary');const sheet=await p.evaluate(()=>document.querySelector('#sheet').innerText.slice(0,80));
// final week mode
await p.evaluate(()=>{const d=new Date(Date.now()+3*864e5);S.exam=d.toISOString().slice(0,10);render()});
await p.click('role=tab[name="Today"]');
const fw=await p.evaluate(()=>[finalWeek(),document.body.innerText.includes('Final week'),todayQueue().every(id=>ans(id)),todayQueue().length]);
await p.evaluate(()=>{S.exam=new Date(Date.now()+20*864e5).toISOString().slice(0,10);render()});
const nfw=await p.evaluate(()=>[finalWeek(),todayQueue().some(id=>!ans(id))]);
// old save without cars loads
const old=await p.evaluate(()=>{const v=load({answers:{}});return Array.isArray(v.cars)});
console.log(JSON.stringify({before,rows,bad,cars,anki,copied,sheet,fw,nfw,old,errs}));await b.close()})();
