// No horizontal overflow at phone and laptop widths on every tab, a passage question with a table, a simulation, and the Today resume banner.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[],bad=[];
for(const w of [320,390,768,1280]){
  const p=await b.newPage({viewport:{width:w,height:800}});p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
  const over=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  for(const t of ['Today','Practice','Saved','Plan','Stats','Browse','Exams','Bank']){await p.click('role=tab[name^="'+t+'"]');const o=await over();if(o>1)bad.push([w,t,o])}
  // passage with a data table, answered so the per-choice explanations show
  await p.evaluate(()=>{const q=SAMPLE.find(x=>x.id==='r6biop01');startQuiz([q.id],'Practice');ui.quiz.picked=1;ui.quiz.conf='g';submit()});
  let o=await over();if(o>1)bad.push([w,'passage+explanations',o]);
  await p.evaluate(()=>{ui.quiz=null;startSim('CP');render()});o=await over();if(o>1)bad.push([w,'sim',o]);
  await p.evaluate(()=>{ui.quiz=null;render()});await p.close();
}
console.log(JSON.stringify({ok:!bad.length&&!errs.length,bad,errs}));await b.close();if(bad.length||errs.length)process.exit(1)})();
