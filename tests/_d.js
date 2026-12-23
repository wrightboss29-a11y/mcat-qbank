const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(String(e)));p.on('console',m=>console.log(m.text()));await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);
await p.evaluate(()=>{const q=SAMPLE.filter(x=>!x.card);grade(q[0],true,100,'s')});
await p.click('role=tab[name^="Bank"]');await p.click('button:has-text("Reset progress")');await p.click('button:has-text("Click again to erase")');
console.log(await p.evaluate(()=>JSON.stringify(baks.map(x=>[x.kind,x.why,x.n]))));
console.log(await p.evaluate(async()=>{try{const a=await idbRun('readonly',s=>s.getAll());return JSON.stringify(a.map(x=>x.k||x.slice(0,20)))}catch(e){return 'ERR '+e}}));
await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(500);console.log(await p.evaluate(()=>JSON.stringify(baks.map(x=>[x.kind,x.why,x.n]))));await b.close()})();
