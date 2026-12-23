const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.addInitScript(()=>{
 window.__sets=[];
 const remote={ts:Date.now()+1e6,json:JSON.stringify({ts:1,answers:{bb01:{stage:2,right:2,wrong:0,ms:5000,due:1,last:'r'}},flags:{bb02:true},notes:{},custom:[],exam:'',log:{}})};
 window.claude={use:async n=>({
  user:{id:async()=>'u1'},
  db:{collection:()=>({doc:()=>({get:async()=>({exists:true,data:()=>remote}),set:async v=>{window.__sets++}})})}
 })[n]};
});
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.waitForTimeout(500);
const restored=await p.evaluate(()=>[Object.keys(S.answers),Object.keys(S.flags),sync]);
await p.waitForTimeout(1800);
const sets=await p.evaluate(()=>window.__sets.length);
console.log(JSON.stringify({restored,sets,errs}));
await b.close()})();
