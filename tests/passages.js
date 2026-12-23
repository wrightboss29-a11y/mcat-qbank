// Round 2: passage sets stay whole; Passages only and Category filters.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);const out={};
out.bank=await p.evaluate(()=>{const sci=bank().filter(q=>q.passage&&q.section!=='CARS');
  const ok=sci.every(q=>Array.isArray(q.choices)&&q.choices.length===4&&q.answer>=0&&q.answer<4&&q.why&&CATS[q.cat]);
  const sets={};sci.forEach(q=>sets[q.passage]=(sets[q.passage]||0)+1);return [sci.length,Object.values(sets),ok,new Set(bank().map(q=>q.id)).size===bank().length]});
// pickSets never splits a set
out.sets=await p.evaluate(()=>{let bad=0;for(let i=0;i<200;i++){const n=[5,6,8,10][i%4],got=pickSets(bank().filter(q=>!q.card),n);const cnt={};got.forEach(q=>{if(q.passage)cnt[q.passage]=(cnt[q.passage]||0)+1});
  for(const[k,c]of Object.entries(cnt))if(c!==bank().filter(q=>q.passage===k).length)bad++;if(got.length>n)bad++}return bad});
// UI filters
await p.click('role=tab[name^="Practice"]');
await p.check('#ppass');out.passOnly=await p.evaluate(()=>document.body.innerText.match(/(\d+) questions match/)[1]);
await p.selectOption('#pcat','4C');out.cat=await p.evaluate(()=>document.body.innerText.match(/(\d+) questions match/)[1]);
await p.uncheck('#ppass');await p.selectOption('#pcat','1A');out.cat1A=await p.evaluate(()=>document.body.innerText.match(/(\d+) questions match/)[1]);
await p.selectOption('#pcat','');await p.check('#ppass');await p.selectOption('#pn','5');await p.click('text=Start practice');
out.start=await p.evaluate(()=>{const Q=ui.quiz,ids=Q.ids;return [ids.length,new Set(ids.map(i=>byId(i).passage||i)).size,!!document.querySelector('.passage')]});
out.errs=errs;console.log(JSON.stringify(out));await b.close()})();
