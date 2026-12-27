// Picking the longest choice must score about what guessing does (25%), or length gives the answer away.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const pickLongest=await p.evaluate(()=>{const Q=SAMPLE.filter(q=>!q.card);return 100*Q.reduce((t,q)=>{const l=q.choices.map(c=>c.length),m=Math.max(...l);return t+(l[q.answer]===m?1/l.filter(x=>x===m).length:0)},0)/Q.length});
const fail=pickLongest>28?['picking the longest scores '+pickLongest.toFixed(1)+'%']:[];
console.log(JSON.stringify({pickLongest:+pickLongest.toFixed(1),fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
