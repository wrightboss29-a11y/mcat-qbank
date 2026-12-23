const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.click('role=tab[name^="Practice"]');
await p.click('summary:has-text("Equation and constant sheet")');
const r=await p.evaluate(()=>{const d=document.querySelector('details');return [d.open,d.querySelectorAll('p').length,d.textContent.includes('Michaelis')||d.textContent.includes('Vmax'),d.textContent.includes(']')]});
console.log(JSON.stringify({r,errs}));await b.close()})();
