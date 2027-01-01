// Weak spots: what the history says to work on, how study leans on it, and the stats periods.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),fail=[],errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(url);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const chk=(n,c,x)=>{if(!c)fail.push(n+(x===undefined?'':': '+JSON.stringify(x)))},ev=(f,a)=>p.evaluate(f,a);
const kinds=await ev(()=>{const t=(q,o={})=>typesOf({q,choices:['one','two','three','four'],...o}).join();return [
  t('Which enzyme catalyzes this step?'),t('All of the following raise it EXCEPT:'),t('A patient takes a drug for a week. What happens?'),
  t('What is the speed?',{choices:['5 m/s','10 m/s','2 m/s','1 m/s']}),t('What is the product?',{choices:['2-Butanol','1-Butene','2-Butene','1-Butanol']}),
  t('Which added control would best show this?'),t('What does Table 1 show?',{passage:'Table 1\nGroup | Score\nA | 2'}),typesOf({card:true,q:'x'}).join()]});
chk('question types come from the wording',JSON.stringify(kinds)===JSON.stringify(['recall','not,recall','apply','calc','recall','design,recall','passage,data','']),kinds);
await ev(()=>{window.put=(q,ago,ok,conf='u')=>S.hist.push([Math.round(Date.now()/1e3)-ago*86400,q.id,ok?1:0,300,conf,0,0,3]);
  window.pool=t=>SAMPLE.filter(q=>q.topic===t&&!q.card&&!q.passage);window.names=o=>o.map(x=>x.dim+':'+x.key)});
const few=await ev(()=>{S=blank();pool('Optics').slice(0,3).forEach(q=>put(q,0,false));pool('Genetics').slice(0,30).forEach((q,i)=>put(q,0,i%5!==0));
  const s=spots(S.hist),o=s.list.find(x=>x.dim==='topic'&&x.key==='Optics');return [names(s.weak),o.rate,o.score<.8]});
chk('three answers are not enough, and are pulled toward the overall rate',!few[0].includes('topic:Optics')&&few[1]===1&&few[2],few);
const age=await ev(()=>{S=blank();const q=pool('Optics').slice(0,10);q.forEach(q=>put(q,90,false));q.forEach(q=>put(q,0,true));const a=spots(S.hist).list.find(x=>x.dim==='topic');return a.rate});
chk('recent answers count more',Math.abs(age-1/9)<.01,age); // 90 days is three half lives
const lean=await ev(()=>{S=blank();setting('perDay',10);window.bad=pool('Optics');bad.slice(0,8).forEach(q=>put(q,2,false,'s'));pool('Genetics').slice(0,40).forEach(q=>put(q,2,true));
  for(const q of SAMPLE)if(bad.slice(0,8).includes(q))S.answers[q.id]={ivl:3,ease:2.5,right:0,wrong:1,ms:1,last:'w',due:day()+3,cause:'Misread',ld:day()-2,over:1};
  const t=weakTargets(),n=()=>{const f=todayCards().fresh.map(byId);return [f.length,f.filter(q=>t.some(o=>inSpot(o)(q))).length]};
  const share=l=>l.filter(q=>!S.answers[q.id]&&t.some(o=>inSpot(o)(q))).length;
  const on=n();setting('lean','off');const off=[];for(let i=0;i<20;i++)off.push(n()[1]);setting('lean','on');
  setting('focus',['9A']);const f=todayCards().fresh.map(byId);const foc=[f.filter(q=>catOf(q)==='9A').length];setting('focus',[]);
  return {t:names(t),on,off:off.reduce((a,b)=>a+b,0)/20,foc,w:weakSet(),wc:weakCats().cats}});
chk('the weak topic is found',lean.t.includes('topic:Optics')&&!lean.t.includes('topic:Genetics')&&lean.wc.includes('4D'),lean);
chk('new questions lean toward it',lean.on[0]===10&&lean.on[1]>=6,lean);
chk('off: no lean',lean.off<lean.on[1],lean);
chk('Plan focus wins',lean.foc[0]>=6,lean.foc);
chk('the drill names it and starts with it',lean.w.weak.includes('Optics')&&await ev(ids=>byId(ids[0]).topic==='Optics',lean.w.ids),lean.w);
await ev(()=>{ui.tab='today';render()});await p.click('text=Drill weak spots');chk('Today drills weak spots',await ev(()=>{const ok=!!ui.quiz&&ui.quiz.title==='Weak topics';ui.quiz=null;return ok}));
// off: the drills behave as in 1.9.0 (3 answers under 75% is enough), and on again works at once
const off=await ev(()=>{const keep=JSON.stringify(S.hist);setting('lean','off');pool('Circuits').slice(0,3).forEach(q=>S.answers[q.id]={ivl:1,ease:2.5,right:0,wrong:1,ms:1,last:'w',due:day()});
  ui.tab='today';render();const t=document.querySelector('#app').innerText,w=weakSet().weak,c=weakCats().cats;
  Object.assign(ui,{tab:'stats',sv:'overview'});render();const line=document.querySelector('[data-weak]').innerText.replace(/\s+/g,' ');
  return {w,c,topics:t.includes('Drill weak topics: '),spots:t.includes('Drill weak spots'),line,same:keep===JSON.stringify(S.hist)}});
chk('off: 1.9.0 drills, no weak spot button, one line on stats',off.w.includes('Circuits')&&off.c.includes('4C')&&off.topics&&!off.spots&&off.same&&off.line==='Learning your weak spots is off. Turn on',off);
await p.click('[data-weak] button');chk('turned on again from stats',await ev(()=>{const ok=P('lean')==='on'&&weakSet().weak.includes('Optics')&&document.querySelector('[data-weak]').innerText.includes('Optics');pool('Circuits').slice(0,3).forEach(q=>delete S.answers[q.id]);return ok}));
chk('the setting says what it does',await ev(()=>{ui.tab='settings';render();return PREFS.lean[4].length>0&&document.querySelector('label[for=p-lean]').innerText.includes(PREFS.lean[4])}));
const say=await ev(()=>{Object.assign(ui,{tab:'stats',sv:'overview',sr:'14',ssj:''});S.hist=S.hist.filter(e=>byId(e[1]).topic==='Genetics');pool('Optics').slice(0,8).forEach((q,i)=>put(q,20,i>5));pool('Optics').slice(0,8).forEach((q,i)=>put(q,1,i<4,'s'));S.hist.sort((a,b)=>a[0]-b[0]);render();return document.querySelector('[data-weak]').innerText.replace(/\s+/g,' ')});
chk('stats say it in plain words, with the trend and the reason',/You miss \d in 10 Optics questions 16 answers · getting better/.test(say)&&say.includes('answers you were sure of')&&say.includes('reason for a miss: Misread'),say);
await p.click('[data-weak] button[aria-label="Practice Optics"]');chk('a weak spot can be practised',await ev(()=>{const ok=ui.quiz.ids.every(id=>byId(id).topic==='Optics');ui.quiz=null;render();return ok}));
const chips=await ev(()=>{ui.tab='stats';ui.sr='30';render();return [...document.querySelectorAll('.stats>.row .chip')].map(x=>x.textContent)});
chk('periods',chips.join()==='7 days,14 days,1 month,2 months,3 months,1 year,All time',chips);
chk('every period draws, and an unknown one falls back to a month',await ev(()=>{for(const[k]of STAT_TABS){ui.sv=k;for(const r of ['7','14','30','60','90','365','all','bad',undefined]){ui.sr=r;render();if(/NaN|undefined|Infinity/.test(document.querySelector('.stats').innerText))return false}}ui.sv='overview';ui.sr='bad';render();return document.querySelector('.stats [aria-pressed=true]').textContent==='1 month'}));
const more=await ev(()=>{S=blank();for(const q of pool('Genetics').slice(0,5))grade(q,true,3000,'s',4);ui.tab='stats';ui.sr='30';ui.sv='reviews';render();
  const btn=[...document.querySelectorAll('[data-buttons] tr')].find(r=>r.cells[0].textContent.startsWith('4 ')).cells[1].textContent,mem=document.querySelector('[data-memory]').innerText.replace(/\s+/g,' ');ui.sv='habits';render();return [btn,mem,document.querySelector('.stats').innerText.includes('New questions per day')]});
chk('answer buttons, memory today and new per day',more[0].startsWith('5')&&more[1].includes('100%')&&more[1].includes('5 of 5')&&more[2],more);
for(const w of[320,390,1100]){await p.setViewportSize({width:w,height:800});for(const s of['overview','reviews','habits']){const o=await ev(s=>{ui.sv=s;render();return document.documentElement.scrollWidth-innerWidth},s);chk('no sideways scroll '+w+' '+s,o<=1,o)}}
const ms=await ev(()=>{const id=SAMPLE.map(q=>q.id);S.hist=[];for(let i=0;i<HIST_MAX;i++)S.hist.push([Math.round(Date.now()/1e3)-(HIST_MAX-i)*900,id[i%id.length],i%3?1:0,400,'s',5,0,3]);const t=performance.now();spots(S.hist);return performance.now()-t});
chk('a full history is scored quickly: '+Math.round(ms)+' ms',ms<300);
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
