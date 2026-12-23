const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.click('role=tab[name^="Practice"]');
await p.click('button:has-text("Full-length exam")');
const out=[];
for(let k=0;k<4;k++){
  const t=await p.evaluate(()=>[ui.quiz.title,ui.quiz.ids.length,!!ui.full]);out.push(t);
  // answer the first question correctly through the app, leave the rest blank
  await p.evaluate(()=>{const Q=ui.quiz;Q.picks[Q.ids[0]]=byId(Q.ids[0]).answer;});
  await p.evaluate(()=>simFinish());
  const txt=await p.evaluate(()=>document.body.innerText);
  out.push([txt.includes('simulation complete'),k<3?txt.includes('section '+(k+1)+' of 4 done'):txt.includes('Full-length exam complete')]);
  if(k<3)await p.click('button:has-text("Start ")');
}
const fin=await p.evaluate(()=>[ui.full.res.map(r=>r.sec),document.body.innerText.match(/Rough total ≈ \d+/)?.[0]]);
// a normal section sim clears the full-length state
await p.click('text=Back to Today');await p.click('role=tab[name^="Practice"]');await p.click('button:has-text("Chem/Phys (")');
const cleared=await p.evaluate(()=>ui.full===null);
console.log(JSON.stringify({out,fin,cleared,errs}));await b.close()})();
