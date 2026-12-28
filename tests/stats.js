// Stats: the numbers agree with the answers behind them, for every range, subject and part of the page.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));const chk=(n,c)=>{if(!c)fail.push(n)};
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const ev=(f,a)=>p.evaluate(f,a);
chk('an empty history draws every part',await ev(()=>{ui.tab='stats';return STAT_TABS.every(([k])=>['7','30','90','365','all'].every(r=>['','PHY'].every(s=>{ui.sv=k;ui.sr=r;ui.ssj=s;render();return !/NaN|undefined|Infinity/.test(document.querySelector('.stats').innerText)})))}));
// 40 days ago: 10 biology answers, 5 right. Last week: 10 biology (8 right) and 10 physics (4 right), a fifth of them slow.
await ev(()=>{S=blank();ui.sr='30';ui.ssj='';ui.sv='overview';S.exam=new Date(Date.now()+40*864e5).toISOString().slice(0,10);
  const put=(subj,ago,n,right)=>SAMPLE.filter(q=>subjOf(q)===subj&&q.lvl===2&&!q.card).slice(0,n).forEach((q,i)=>{const d=day()-ago,ok=i<right?1:0,a=S.answers[q.id]||(S.answers[q.id]={ivl:3,ease:2.5,right:0,wrong:0,ms:0,due:day()+i+1}),L=S.log[d]||(S.log[d]={done:0,ok:0,new:0,cards:0,fc:0});
    S.hist.push([Math.round(Date.now()/1e3)-ago*86400,q.id,ok,i<2?1500:400,'s',a.right+a.wrong?3:0,a.right+a.wrong?0:1,ok?5:2]);ok?a.right++:a.wrong++;a.last=ok?'r':'w';L.done++;L.ok+=ok;L.cards++;if(a.right+a.wrong===1)L.new++});
  put('BIO',40,10,5);put('BIO',5,10,8);put('PHY',4,10,4);S.log[day()-4].cards+=3;S.time[day()-4]=1200;render()});
const text=()=>ev(()=>document.querySelector('.stats').innerText.replace(/\s+/g,' '));
let t=await text();chk('headline: '+t.slice(60,260),t.includes('You answered 23 questions in the last 30 days and got 60% right, up 10 points on the period before.'));
chk('stacked columns add up',await ev(()=>{const r=[...document.querySelectorAll('.plot table')][0].rows;let s=[0,0,0];for(const x of [...r].slice(1))[1,2,3].forEach(i=>s[i-1]+=+x.cells[i].textContent);return s.join()==='12,8,3'}));
chk('road to the exam',/of [\d,]+ questions seen/.test(t)&&t.includes('new a day'));
await p.selectOption('#ssj','PHY');t=await text();chk('one subject',t.includes('You answered 10 questions in the last 30 days and got 40% right.')&&t.includes('Physics only'));
await p.selectOption('#ssj','');await p.click('.seg button:has-text("Accuracy")');
chk('subject rows, weakest first, with the change',await ev(()=>{const r=[...document.querySelectorAll('.stat.two')].slice(0,2).map(x=>x.innerText.replace(/\s+/g,' '));return r[0].startsWith('Physics')&&r[0].endsWith('40%')&&r[1].startsWith('Biology')&&r[1].endsWith('80%')&&r[1].includes('▲ 30 points')}));
chk('difficulty table',await ev(()=>[...document.querySelectorAll('.grid tr')].some(r=>r.cells[0].textContent==='Physics'&&r.cells[2].textContent==='40%10'&&r.cells[1].textContent==='')));
t=await text();chk('rating and speed',await ev(()=>{const g=[...document.querySelectorAll('.plot table')].map(t=>[...t.rows].slice(1).map(r=>r.cells[1].textContent).join());return g[0]==='–,0%,–,–,100%'&&g[1]==='–,50%,–,100%'})); // 16 quick answers, 8 right; 4 slow ones, all right
await p.focus('.area');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');chk('arrow keys read a chart',await ev(()=>!document.querySelector('#tip').hidden&&document.querySelector('#tip').textContent==='2 Shaky: 0% · 8 answers'));
await p.click('button[aria-label="Practice Physics"]');chk('a name starts practice',await ev(()=>{const ok=ui.quiz&&ui.quiz.ids.every(id=>subjOf(byId(id))==='PHY');ui.quiz=null;return ok}));
await ev(()=>{ui.sv='reviews';const q=SAMPLE.find(x=>subjOf(x)==='PHY'&&!x.card);S.answers[q.id].wrong=7;S.answers[q.id].right=1;render()});
chk('due counts',await ev(()=>{const r=[...document.querySelectorAll('.plot')][0].querySelector('table').rows,shown=[...r].slice(1).reduce((s,x)=>s+ +x.cells[1].textContent,0);return shown===Object.values(S.answers).filter(a=>a.due>day()&&a.due<=day()+30).length&&r.length===31}));
await p.click('button[aria-label^="Look at"]');chk('most missed opens in Browse',await ev(()=>ui.tab==='browse'&&document.querySelectorAll('tbody tr').length===1&&!!document.querySelector('.preview')));
await ev(()=>{ui.tab='stats';ui.sv='habits';render()});t=await text();chk('habits',t.includes('Best day')&&t.includes('33 Answers, all time')&&t.includes('20m Time, all time'));
for(const w of [320,380,768,1280]){await p.setViewportSize({width:w,height:800});for(const s of ['overview','accuracy','reviews','habits']){const o=await ev(s=>{ui.sv=s;render();return document.documentElement.scrollWidth-innerWidth},s);if(o>1)fail.push('overflow '+w+' '+s+' '+o)}}
const ms=await ev(()=>{const id=SAMPLE.map(q=>q.id);S.hist=[];for(let i=0;i<HIST_MAX;i++)S.hist.push([Math.round(Date.now()/1e3)-(HIST_MAX-i)*1500,id[i%id.length],i%3?1:0,400,'s',5,0,3]);ui.sr='all';let m=0;for(const[k]of STAT_TABS){ui.sv=k;const t=performance.now();render();m=Math.max(m,performance.now()-t)}return m});chk('a full history draws fast: '+Math.round(ms)+' ms',ms<700);
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
