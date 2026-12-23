const {chromium}=require('playwright');const http=require('http');
const srv=http.createServer((req,res)=>{let b='';req.on('data',d=>b+=d);req.on('end',()=>{res.setHeader('content-type','application/json');res.setHeader('access-control-allow-origin','*');res.setHeader('access-control-allow-headers','*');if(req.method==='OPTIONS'){res.statusCode=204;return res.end()}
 if(req.url.endsWith('/models'))return res.end(JSON.stringify({data:[{id:'m'}]}));
 const prompt=JSON.parse(b).messages.map(m=>m.content).join(' ');globalThis.last=prompt;
 res.end(JSON.stringify({choices:[{message:{content:JSON.stringify({questions:[{topic:'SN2',q:'Which is a good nucleophile?',choices:['a','b','c','d'],answer:1,why:'because',ex:['1','2','3','4']}]})}}]}))})}).listen(0,async()=>{
(async()=>{const port=srv.address().port;const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.evaluate(p=>{AI.on=true;AI.url='http://localhost:'+p+'/v1';AI.model='m';ui.tab='bank';render()},port);
await p.selectOption('#gs','OC');await p.selectOption('#gl','3');await p.fill('#gt','SN2');
await p.click('text=Generate');await p.waitForFunction(()=>S.custom.length>0,null,{timeout:8000});
const r=await p.evaluate(()=>{const q=S.custom[0];return [q.subj,q.section,q.lvl,q.ai,q.ex&&q.ex.length,subjOf(q)]});
console.log(JSON.stringify({r,prompt:/Organic Chemistry/.test(globalThis.last||'')||'n/a',errs}));await b.close();srv.close()})()});
