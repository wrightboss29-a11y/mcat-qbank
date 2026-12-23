// Robustness: corrupt storage variants load without errors; random clicks/keys never throw.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const out={};
const bad=['{','null','[]','{"answers":5}','{"custom":"x","answers":{"bb01":null}}','{"answers":{"bb01":{"ivl":"x","conf":5,"due":"a"}},"log":7,"flags":[]}','{"custom":[null,1,{"q":3}],"mine":3}'];
out.bad=[];
for(const v of bad){const p=await b.newPage(),e=[];p.on('pageerror',x=>e.push(String(x)));
 await p.addInitScript(v=>{if(!sessionStorage.s){sessionStorage.s=1;localStorage.setItem('mcatqb',v)}},v);
 await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(200);
 out.bad.push([e.length,await p.evaluate(()=>document.body.innerText.includes('MCAT'))]);await p.close()}
const p=await b.newPage(),errs=[];p.on('pageerror',x=>errs.push(String(x)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
p.on('dialog',d=>d.accept().catch(()=>{}));
let seed=7;const rnd=n=>(seed=(seed*1103515245+12345)&0x7fffffff)%n;
const keys=['1','2','3','4','g','u','s','Enter','a','b','c','d'];
for(let i=0;i<600;i++){
 if(rnd(3)===0){await p.keyboard.press(keys[rnd(keys.length)]);continue}
 const bs=await p.$$('button:not([disabled]),.choice');if(!bs.length)continue;
 const el=bs[rnd(bs.length)],t=await el.evaluate(e=>e.textContent);
 await el.click({timeout:1000}).catch(()=>{});
}
out.monkey=errs;console.log(JSON.stringify(out));await b.close()})();
