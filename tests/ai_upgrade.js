// AI upgrade: presets (incl. Magnitude), model finder, API key, <think> stripping, retry on 5xx, JSON-mode fallback.
const http=require('http'),{chromium}=require('playwright');
const seen=[];let fail500=1;
const srv=http.createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','*');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  let b='';req.on('data',d=>b+=d);req.on('end',()=>{
    seen.push({url:req.url,auth:req.headers.authorization||'',body:b?JSON.parse(b):null});
    if(req.url.endsWith('/models')){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({data:[{id:'qwen3-30b-a3b'},{id:'llama3.2:3b'}]}))}
    const j=JSON.parse(b);const prompt=j.messages[0].content;
    if(prompt.includes('FLAKY')&&fail500-->0){res.writeHead(503);return res.end('{}')}
    if(prompt.includes('NOJSONMODE')&&j.response_format){res.writeHead(400);return res.end('{"error":"unsupported"}')}
    const text=prompt.includes('THINK')?'<think>let me reason about this a lot\nmore thoughts</think>\nFinal answer.':prompt.includes('EMPTY')?'<think>only thoughts</think>':'ok '+(j.response_format?'json':'plain');
    res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({choices:[{message:{content:text}}]}));
  });
}).listen(0,async()=>{
  const port=srv.address().port,b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);const out={};
  await p.click('role=tab[name^="Bank"]');
  await p.selectOption('#aip','magnitude');
  out.preset=await p.evaluate(()=>[AI.preset,AI.url]);
  out.presets=await p.evaluate(()=>[...document.querySelectorAll('#aip option')].map(o=>o.textContent));
  await p.selectOption('#aip','custom');await p.fill('#aiu','http://localhost:'+port+'/v1');await p.press('#aiu','Enter');
  await p.fill('#aik','sekrit');await p.press('#aik','Enter');
  await p.fill('#aim','');await p.press('#aim','Enter');
  await p.click('text=Test');out.noModel=await p.evaluate(()=>document.body.innerText.includes('Choose a model first'));
  await p.click('#aif');await p.waitForFunction(()=>ui.msg.startsWith('Found'));
  out.found=await p.evaluate(()=>[ui.models,AI.model,ui.msg]);
  out.auth=seen.filter(s=>s.url.endsWith('/models')).map(s=>s.auth);
  const call=pr=>p.evaluate(async x=>{try{return await chat(x.pr,x.j)}catch(e){return 'ERR '+e.message}},{pr,j:false});
  out.think=await call('THINK');
  out.empty=await call('EMPTY');
  out.retry=[await call('FLAKY'),seen.filter(s=>s.body&&s.body.messages[0].content==='FLAKY').length];
  out.json=await p.evaluate(async()=>[await chat('NOJSONMODE',true),await chat('x',true)]);
  out.jsonReqs=seen.filter(s=>s.body&&s.body.messages[0].content==='NOJSONMODE').map(s=>!!s.body.response_format);
  out.chatAuth=seen.filter(s=>s.url.endsWith('/chat/completions')).every(s=>s.auth==='Bearer sekrit');
  out.maxTokens=seen.find(s=>s.body)?.body.max_tokens;
  await p.click('text=Test');await p.waitForFunction(()=>ui.msg.includes('replied'));out.test=await p.evaluate(()=>ui.msg);
  // wrong model list endpoint: friendly error
  await p.evaluate(()=>{AI.url='http://localhost:1/v1'});await p.click('#aif');await p.waitForFunction(()=>ui.msg.includes('Could not reach'),null,{timeout:8000});
  out.unreachable=true;
  out.errs=errs;console.log(JSON.stringify(out));await b.close();srv.close();
});
