const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const mk=async(get)=>{const p=await b.newPage();p.on('pageerror',e=>errs.push(String(e)));
 await p.addInitScript(g=>{window.__sets=0;window.claude={use:async n=>({user:{id:async()=>'u'},sample:null,db:{collection:()=>({doc:()=>({get:g==='fail'?async()=>{throw new Error('net')}:async()=>({exists:true,data:()=>({ts:1,json:'{}'})}),set:async()=>{window.__sets++}})})}})[n]}},get);
 await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
 await p.evaluate(()=>{localStorage.setItem('mcatqb',JSON.stringify({ts:5,answers:{},flags:{},notes:{},custom:[],exam:'',log:{}}))});
 await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(400);return p};
const bad=await mk('fail');
await bad.evaluate(()=>save());await bad.waitForTimeout(1800);
const failedRead=await bad.evaluate(()=>[window.__sets,sync]);
// corrupt stored state must not brick the page
const c=await b.newPage();c.on('pageerror',e=>errs.push(String(e)));
await c.goto('file://'+require('path').join(__dirname,'..','index.html'));await c.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await c.evaluate(()=>localStorage.setItem('mcatqb','{"answers":{},"custom":5,"log":null,"flags":[1]}'));
await c.reload();await c.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const alive=await c.evaluate(()=>!!document.querySelector('h1')&&S.custom.length===0&&typeof S.log==='object');
// shortcuts: ctrl+c must not pick an answer; Enter on a focused button must not submit
await c.click('text=Start today');
await c.keyboard.press('Control+c');
const picked=await c.evaluate(()=>ui.quiz.picked);
console.log(JSON.stringify({failedRead,alive,picked,errs}));await b.close()})();
