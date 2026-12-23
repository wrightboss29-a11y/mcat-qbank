// Mock OpenAI-compatible server; checks the local-model features without a real model.
const http=require('http'),{chromium}=require('playwright');
const reqs=[];
const srv=http.createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  let b='';req.on('data',d=>b+=d);req.on('end',()=>{
    const j=JSON.parse(b);reqs.push(j);
    if(j.model==='missing'){res.writeHead(404);return res.end('{}')}
    const text=j.response_format?'Here you go: '+JSON.stringify({questions:[
      {q:'Mock variant one '+reqs.length+'?',choices:['a','b','c','d'],answer:1,why:'w'},{q:'Mock variant two '+reqs.length+'?',choices:['a','b','c','d'],answer:2,why:'w'},{q:'Mock variant three '+reqs.length+'?',choices:['a','b','c','d'],answer:0,why:'w'}]}):'EXPLAIN-OK';
    res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({choices:[{message:{content:text}}]}));
  });
}).listen(0,async()=>{
  const port=srv.address().port,b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
  const off=await p.evaluate(()=>aiOn());                      // off until switched on
  await p.click('role=tab[name^="Bank"]');
  await p.check('#aion');await p.fill('#aiu','http://localhost:'+port+'/v1');await p.press('#aiu','Enter');
  await p.fill('#aim','mock');await p.press('#aim','Enter');
  await p.click('button:text-is("Test")');await p.waitForTimeout(400);
  const test=await p.textContent('#msg');
  await p.selectOption('#gn','3');await p.click('button:text-is("Generate")');await p.waitForTimeout(500);
  const gen=await p.evaluate(()=>[S.custom.length,S.custom.every(q=>q.ai),ui.msg]);
  await p.evaluate(()=>{startQuiz(['bb01'],'T');const Q=ui.quiz,q=byId('bb01');Q.picked=(q.answer+1)%4;(ui.quiz.conf=ui.quiz.picked===byId(ui.quiz.ids[ui.quiz.i]).answer?'s':'u',submit())});
  await p.click('text=Why did I miss this?');await p.waitForTimeout(400);
  const ex=await p.evaluate(()=>document.body.innerText.includes('EXPLAIN-OK'));
  await p.click('text=Write 2 new variants');await p.waitForTimeout(500);
  const vr=await p.evaluate(()=>[S.custom.length,S.custom.slice(-2).every(q=>q.topic==='Enzyme kinetics'&&q.fc===1)]);
  await p.evaluate(()=>{AI.model='missing'});await p.click('text=Why did I miss this?').catch(()=>{});await p.waitForTimeout(400);
  const nf=await p.evaluate(()=>document.body.innerText.includes('ollama pull missing'));
  await p.evaluate(()=>{AI.model='mock';AI.url='http://localhost:1/v1'});await p.click('text=Why did I miss this?');await p.waitForFunction(()=>document.body.innerText.includes('Could not reach the model'),null,{timeout:8000}).catch(()=>{});
  const down=await p.evaluate(()=>document.body.innerText.includes('Could not reach the model'));
  const lenient=await p.evaluate(()=>[parseQs('Sure! [{"q":"x"}] hope that helps').length,parseQs('not json').length,parseQs('{"questions":[1,2]}').length]);
  console.log(JSON.stringify({off,test,gen,ex,vr,nf,down,lenient,jsonMode:reqs.filter(r=>r.response_format).length,errs}));
  await b.close();srv.close();
});
