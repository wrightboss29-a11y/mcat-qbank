const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.click('role=tab[name^="Bank"]');
const empty=await p.evaluate(()=>[...document.querySelectorAll('.stat')].filter(e=>/none yet/.test(e.innerText)).map(e=>e.innerText.split('\n')[0]));
const n=await p.evaluate(()=>[bank().length,new Set(bank().map(q=>q.id)).size,bank().every(q=>q.answer<q.choices.length)]);
// typing is not wiped by a late startup render
await p.evaluate(()=>{$('#imp').focus();$('#imp').value='pasted';});
await p.evaluate(()=>{if(!typing())render()});
const kept=await p.evaluate(()=>$('#imp').value);
// shared helpers still work
await p.evaluate(()=>{S.exam='2099-01-01';save()});
const dl=await p.evaluate(()=>daysLeft()>1000);
await p.evaluate(()=>copyOut('x','done'));
const msg=await p.evaluate(()=>ui.msg);
console.log(JSON.stringify({empty,n,kept,dl,msg,errs}));await b.close()})();
