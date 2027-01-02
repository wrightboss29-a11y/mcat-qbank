// Confidence-aware scheduling, relearning, reason check, mastery, external cards, AI explanation check (mock model).
const http=require('http'),{chromium}=require('playwright');
const srv=http.createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  let b='';req.on('data',d=>b+=d);req.on('end',()=>{
    const text=b.includes('Student')&&b.includes('verdict')?'{"verdict":"partial","feedback":"Mentions the enzyme but not why Km rises."}':'{"verdict":"x"}';
    res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({choices:[{message:{content:text}}]}));
  });
}).listen(0,async()=>{
  const port=srv.address().port,b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);
  const out={};
  // 1. confidence is required untimed; schedule by confidence
  out.gate=await p.evaluate(()=>{startQuiz(['bb01'],'T');const Q=ui.quiz;Q.picked=byId('bb01').answer;submit();return Q.done});
  out.sched=await p.evaluate(()=>{const r={};
    for(const [id,c] of [['bb01','s'],['bb02','u'],['bb03','g']]){S.answers={};startQuiz([id],'T');const Q=ui.quiz;Q.picked=byId(id).answer;Q.conf=c;submit();const a=ans(id);r[c]=[a.ivl,a.ease]}
    S.answers={};startQuiz(['bb01'],'T');let Q=ui.quiz;Q.picked=(byId('bb01').answer+1)%4;Q.conf='s';submit();const a=ans('bb01');r.sm=[a.ivl,a.ease,a.over];return r});
  // 2. a miss requeues up to twice; relearning leaves the schedule alone; summary counts first attempts
  out.re=await p.evaluate(()=>{S.answers={};S.prefs={...S.prefs,retry:2};startQuiz(['bb01','bb02'],'T');let Q=ui.quiz;const q=()=>byId(Q.ids[Q.i]);
    Q.picked=(q().answer+1)%4;Q.conf='u';submit();const len1=Q.ids.length,due1=ans('bb01').due;next();
    Q.picked=q().answer;Q.conf='s';submit();next();                    // bb02 correct
    Q.picked=(q().answer+1)%4;Q.conf='u';submit();const len2=Q.ids.length;next();   // bb01 again, wrong again
    Q.picked=q().answer;Q.conf='s';submit();const a=ans('bb01');
    return [len1,len2,a.relearned,a.due===due1,a.wrong,Q.res.filter(x=>!x.re).length]});
  // 3. right-reason check caps the interval and does not compound
  out.reason=await p.evaluate(()=>{S.answers={};startQuiz(['bb01'],'T');const Q=ui.quiz,q=byId('bb01');Q.picked=q.answer;Q.conf='s';submit();
    const a=ans('bb01');a.ivl=a.base=21;resched(q);const r=[];reason(q,'n');r.push(a.ivl);reason(q,'p');r.push(a.ivl);reason(q,'y');r.push(a.ivl);rate(q,'e');r.push(a.ivl);return r});
  // 4. mastery levels and stats / practice filters
  out.mast=await p.evaluate(()=>[null,{last:'w',ivl:1},{last:'r',ivl:8},{last:'r',ivl:30,right:3,wrong:0},{last:'r',ivl:30,right:3,wrong:0,reason:'n'}].map(phase));
  await p.evaluate(()=>{S.answers={bb01:{ivl:30,ease:2.5,right:3,wrong:0,ms:1,due:99999,last:'r',conf:{s:[3,0]}},bb02:{ivl:1,ease:2,right:0,wrong:1,ms:1,due:0,last:'w',over:1,conf:{s:[0,1]}},bb03:{ivl:5,ease:2,right:1,wrong:0,ms:1,due:0,last:'r',reason:'n'}};ui.quiz=null;ui.tab='stats';render()});
  out.stats=await p.evaluate(()=>[document.body.innerText.includes('Do you really know it?'),document.body.innerText.includes('You were sure and wrong 1 time. 1 correct answer was marked lucky')]);
  await p.evaluate(()=>{ui.quiz=null;render()});await p.click('role=tab[name^="Practice"]');
  out.filt=[];for(const v of ['over','lucky']){await p.selectOption('#ps',v);out.filt.push(await p.evaluate(()=>document.body.innerText.match(/\d+ questions match/)[0]))}
  // 5. external-question card: logs only source/key/takeaway, reviews with the same ladder
  out.ext=await p.evaluate(()=>{const m=importText(JSON.stringify([{ext:true,src:'UWorld #123',key:'C',back:'Km up',section:'BB',topic:'Enzymes'}]));
    const c=S.custom.find(x=>x.ext);return [m,!!c&&c.card,c&&c.q,c&&c.back]});
  out.extBad=await p.evaluate(()=>importText(JSON.stringify([{ext:true,src:'x'}])));
  // 6. AI explanation check on a correct answer sets the reason flag (partial caps interval at 4)
  await p.evaluate(port=>{AI.on=true;AI.url='http://localhost:'+port+'/v1';AI.model='mock';S.answers={};startQuiz(['bb01'],'T');const Q=ui.quiz,q=byId('bb01');Q.picked=q.answer;Q.conf='s';submit();ui.mine['bb01']='because enzymes';render()},port);
  await p.click('text=Check my explanation');await p.waitForFunction(()=>ui.ai['bb01m']&&ui.ai['bb01m'].text,null,{timeout:5000});
  out.check=await p.evaluate(()=>[ui.ai.bb01m.text,ans('bb01').reason,ans('bb01').ivl<=4]);
  out.errs=errs;console.log(JSON.stringify(out));await b.close();srv.close();
});
