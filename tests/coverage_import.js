const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.click('role=tab[name^="Bank"]');
const t=await p.evaluate(()=>[...document.querySelectorAll('.stat')].map(e=>e.innerText.replace(/\n/g,' ')));
const imp=await p.evaluate(()=>importText(JSON.stringify([{section:'PS',topic:'X',q:'Q fc?',choices:['a','b'],answer:0,fc:10},{section:'PS',topic:'X',q:'Q fc2?',choices:['a','b'],answer:0,fc:99}]))+'|'+S.custom.map(q=>q.fc));
console.log(JSON.stringify({t,imp,errs}));await b.close()})();
