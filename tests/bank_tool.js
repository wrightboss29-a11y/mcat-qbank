// tests/lib/bank.js puts question corrections into index.html: only the named field may change, and nothing is written if one correction is bad.
const {patch}=require('./lib/bank'),fs=require('fs'),fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
const Q=()=>new Map([{id:'a1',q:'Say "ex": [1]?',choices:['x','y'],answer:0,why:'w',ex:['r0','r1']},{id:'a2',q:'q',choices:['x','y'],answer:1,why:'w',ex:['r0','r1']}].map(q=>[q.id,q]));
const T='const SAMPLE=[\n{"id":"a1","q":"Say \\"ex\\": [1]?","choices":["x","y"],"answer":0,"why":"w","ex":["r0","r1"]},\n{"id": "a2", "q": "q", "choices": ["x", "y"], "answer": 1, "why": "w", "ex": ["r0", "r1"]}\n];';
let r=patch(T,[{id:'a1',ex:{1:'new $& "one"'}},{id:'a2',ex:{0:'two'}}],Q());
chk('both styles of line',!r.bad.length&&r.n===2);
const L=r.text.split('\n').slice(1,3).map(l=>JSON.parse(l.replace(/,$/,'')));
chk('only that reason changed',JSON.stringify(L)===JSON.stringify([{id:'a1',q:'Say "ex": [1]?',choices:['x','y'],answer:0,why:'w',ex:['r0','new $& "one"']},{id:'a2',q:'q',choices:['x','y'],answer:1,why:'w',ex:['two','r1']}]));
for(const[n,f]of Object.entries({'unknown question':{id:'zz',why:'x'},'changing an id':{id:'a1',cat:'1A'},'empty reason':{id:'a1',ex:{1:' '}},'no such choice':{id:'a1',ex:{5:'x'}},'fewer reasons than choices':{id:'a1',ex:['only']},'key out of range':{id:'a1',answer:2},'closing tag':{id:'a1',why:'</script>'},'choice named by letter':{id:'a1',ex:{1:'Same as choice B.'}}}))chk('refuses '+n,patch(T,[f],Q()).bad.length>0);
// every built-in question can be reached
(async()=>{const {chromium}=require('playwright'),b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));const file=require('path').join(__dirname,'..','index.html');
await p.goto('file://'+file);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const qs=await p.evaluate(()=>SAMPLE);await b.close();
const t=fs.readFileSync(file,'utf8');r=patch(t,qs.map(({id,q,choices,answer,why,ex})=>({id,q,choices,answer,why,ex})),new Map(qs.map(q=>[q.id,q])));
chk('every question found and unchanged '+r.bad.slice(0,3),!r.bad.length&&r.n===0&&r.text===t);
// each wrong choice says why, in more than a few words
const thin=qs.flatMap(q=>q.choices.map((c,i)=>i!==q.answer&&(q.ex?.[i]||'').split(/\s+/).length<8&&q.id+'/'+i).filter(Boolean));chk('thin reasons '+thin.length+' '+thin.slice(0,5),!thin.length);
console.log(JSON.stringify({ok:!fail.length,fail,errs}));if(fail.length||errs.length)process.exit(1)})();
