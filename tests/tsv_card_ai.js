const http=require('http'),{chromium}=require('playwright');
const srv=http.createServer((req,res)=>{res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  let b='';req.on('data',d=>b+=d);req.on('end',()=>{res.writeHead(200,{'Content-Type':'application/json'});
    res.end(JSON.stringify({choices:[{message:{content:'Sure: '+JSON.stringify({cards:[{front:'Key idea of competitive inhibition?',back:'Km up, Vmax unchanged.'}]})}}]}))})
}).listen(0,async()=>{
  const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
  // tab-separated import: Anki-style <br>, optional section and topic, junk lines skipped, JSON still works
  const tsv=await p.evaluate(()=>{const m=importText('Front one\tBack<br>line two\tPS\tMemory\nno tab here\nFront two\tBack two');return [m,S.custom.map(c=>[c.card,c.section,c.topic,c.back])]});
  const bad=await p.evaluate(()=>importText('just some words'));
  // flashcard written by the local model from a missed question
  await p.evaluate(port=>{AI.on=true;AI.url='http://localhost:'+port+'/v1';AI.model='mock';startQuiz(['bb01'],'T');const Q=ui.quiz,q=byId('bb01');Q.picked=(q.answer+1)%4;(ui.quiz.conf=ui.quiz.picked===byId(ui.quiz.ids[ui.quiz.i]).answer?'s':'u',submit())},srv.address().port);
  await p.click('text=Make a flashcard');await p.waitForTimeout(500);
  const card=await p.evaluate(()=>{const c=S.custom.at(-1);return [c.card,c.q,c.back,c.topic,c.fc,document.body.innerText.includes('It appears as a new card')]});
  await p.evaluate(()=>{ui.quiz=null;ui.tab='practice';render()});
  const opt=await p.evaluate(()=>[...document.querySelectorAll('#pn option')].map(o=>o.value).join(','));
  console.log(JSON.stringify({tsv,bad,card,opt,errs}));await b.close();srv.close();
});
