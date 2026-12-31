// A full-screen window is filled edge to edge at every text size, the question sits beside its passage or explanation, and Next is always in view.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[],fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
for(const [w,H] of [[1100,850],[1440,900],[1920,1080],[2560,1300]]){const p=await b.newPage({viewport:{width:w,height:H}});p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
  const ev=(f,a)=>p.evaluate(f,a);
  await ev(()=>{const Q=SAMPLE.filter(q=>!q.card);for(let i=0;i<80;i++)grade(Q[i],i%3>0,900,'s')});
  for(const size of ['s','m','xl'])for(const t of ['today','subjects','practice','saved','notes','plan','stats','browse','exams','bank','settings']){
    const r=await ev(([size,t])=>{setting('size',size);ui.tab=t;render();const a=[...document.querySelector('#app').children].map(e=>e.getBoundingClientRect()),f=document.querySelector('footer').getBoundingClientRect();
      return {side:Math.max(...a.slice(0,3).map(x=>Math.max(x.left,innerWidth-x.right))),low:innerHeight-f.bottom,over:document.documentElement.scrollWidth-innerWidth}},[size,t]);
    chk(w+' '+size+' '+t+' fills the window '+JSON.stringify(r),r.side<=70&&r.low<=40&&r.over<=1)}
  const beside=(a,c)=>ev(([a,c])=>{const x=document.querySelector(a).getBoundingClientRect(),y=document.querySelector(c).getBoundingClientRect();return y.left>=x.right-1},[a,c]);
  await ev(()=>{setting('size','m');startQuiz([SAMPLE.filter(q=>q.passage).sort((a,b)=>b.passage.length-a.passage.length)[0].id],'x')});
  chk(w+' question beside the passage',await beside('.passage','.stem'));
  chk(w+' the page itself does not scroll during a question',await ev(()=>document.documentElement.scrollHeight<=innerHeight+1));
  chk(w+' the end of the longest passage can be reached, and stays there after picking an answer',await ev(()=>{const x=document.querySelector('.pane');x.scrollTop=1e5;const t=x.scrollTop;document.querySelector('.choice').click();const y=document.querySelector('.pane');return y.scrollTop===t&&y.lastChild.getBoundingClientRect().bottom<=innerHeight}));
  await ev(()=>{setting('size','xl');setFeel(ui.quiz,3);render()});
  if(w>1100)chk(w+' Submit in view at the largest text',await ev(()=>{const r=document.querySelector('.next .primary').getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight}));
  await ev(()=>submit());
  chk(w+' the result is in view at the largest text',await ev(()=>{const r=document.querySelector('.verdict').getBoundingClientRect();return r.top>0&&r.bottom<innerHeight}));
  await ev(()=>{setting('size','m');render()});
  await ev(()=>{ui.quiz=null;startQuiz([Object.keys(PIC_OF).find(i=>byId(i)?.ex&&!byId(i).passage)],'x');ui.quiz.picked=0;setFeel(ui.quiz,3);submit()});
  chk(w+' explanation beside the question',await beside('.stem','.after'));
  const next=()=>ev(()=>{const r=document.querySelector('.next .primary').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1});
  chk(w+' Next in view after submitting',await next());
  await ev(()=>{ui.quiz=null;startSim('CP')});chk(w+' exam uses two panes',await ev(()=>document.querySelector('.cols').children[1].getBoundingClientRect().left>innerWidth/2-40));
  chk(w+' the whole periodic table fits',await ev(()=>{ui.pt=true;render();const s=document.querySelector('.ptable');return s.getBoundingClientRect().width>200&&s.parentElement.scrollWidth<=s.parentElement.clientWidth+1}));
  await p.close()}
console.log(JSON.stringify({ok:!fail.length&&!errs.length,fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
