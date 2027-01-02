// Anki-style features and memory upgrades: retention, fuzz, leeches, suspend/bury, tags, browser, custom study, cram, missed-later queue, options, day rollover.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1000,height:900}});const p=await ctx.newPage();const errs=[],fail=[],R={};p.on('pageerror',e=>errs.push(String(e)));
const chk=(n,c)=>{if(!c)fail.push(n)};
await p.goto(require('./lib/serve'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const ev=(f,a)=>p.evaluate(f,a);
// 1. desired retention rescales the first interval; the default is unchanged
R.ret=await ev(()=>{const out={};const ids=SAMPLE.filter(q=>!q.card).slice(0,3).map(q=>q.id);
  for(const [i,r] of [[0,.8],[1,.9],[2,.95]]){S.opt={ret:r};S.answers[ids[i]]={ivl:10,ease:2.5,right:2,wrong:0,ms:0,due:day(),ld:day()-10,last:'r'};grade(byId(ids[i]),true,1000,'s');out[r]=S.answers[ids[i]].ivl}S.opt={};return out});
chk('retention 0.8 stretches',R.ret[0.8]>R.ret[0.9]);chk('retention 0.95 shortens',R.ret[0.95]<R.ret[0.9]);
// 2. fuzz keeps intervals within +-5% and actually varies them
R.fuzz=await ev(()=>{S.opt={fuzz:true};const seen=new Set();for(let i=0;i<200;i++){const id=SAMPLE[i].id;S.answers[id]={ivl:7,ease:2.5,right:3,wrong:0,ms:0,due:0};grade(byId(id),true,1000,'s');seen.add(S.answers[id].ivl)}S.opt={};return [...seen].sort()});
chk('fuzz varies',R.fuzz.length>=2);chk('fuzz in range',Math.max(...R.fuzz)/Math.min(...R.fuzz)<=1.17);
// 3. leech: the eighth miss suspends and tags the question, and it leaves the queues
R.leech=await ev(()=>{const id=SAMPLE[6].id;delete S.answers[id];for(let i=0;i<7;i++)grade(byId(id),false,1000,'s');const before=[!!S.susp[id],tagsOf(id).slice()];grade(byId(id),false,1000,'s');
  return [before,!!S.susp[id],tagsOf(id),dueIds().includes(id),live().some(q=>q.id===id)]});
chk('not a leech at 7',R.leech[0][0]===false);chk('leech at 8',R.leech[1]===true&&R.leech[2].includes('leech'));chk('leech leaves queues',R.leech[3]===false&&R.leech[4]===false);
// 4. suspend and bury remove questions from the queue, practice pool and simulations
R.sus=await ev(()=>{const q=SAMPLE.filter(x=>x.section==='CP'&&!x.card)[3];const before=simPool('CP').length;bulk([q.id],'suspend');const a=simPool('CP').length;bulk([q.id],'unsuspend');bulk([q.id],'bury');const b2=[buried(q.id),simPool('CP').length];S.bury[q.id]=day();const b3=buried(q.id);bulk([q.id],'unbury');return [before,a,b2,b3,simPool('CP').length]});
chk('suspend removes from sim',R.sus[1]===R.sus[0]-1);chk('bury hides today',R.sus[2][0]===true&&R.sus[2][1]===R.sus[0]-1);chk('bury expires',R.sus[3]===false);chk('unbury restores',R.sus[4]===R.sus[0]);
// 5. tags and filters
R.tag=await ev(()=>{delTag(SAMPLE[6].id,'leech');delete S.susp[SAMPLE[6].id];const a=SAMPLE[10].id,c=SAMPLE[11].id;addTag(a,'  Red Flag, ');addTag(c,'red flag');addTag(a,'x');delTag(a,'x');return [tagsOf(a),tagsOf(c),allTags()]});
chk('tag normalised',R.tag[0].join()==='red-flag'&&R.tag[1].join()==='red-flag');
await p.click('role=tab[name^="Practice"]');await p.selectOption('#ptag','red-flag');
R.tagPool=await ev(()=>/(\d+) questions match/.exec(document.body.innerText)[1]);chk('practice tag filter',R.tagPool==='2');
// 6. browser: filter, select, bulk suspend, forget, set due, info
await p.click('role=tab[name^="Browse"]');
await p.selectOption('#bs','tagged');R.brTagged=await ev(()=>document.querySelectorAll('tbody tr').length);chk('browse tagged',R.brTagged===2);
await p.click('button:has-text("Select this page")');await p.click('button:has-text("Suspend")');
R.brSusp=await ev(()=>[tagsOf(SAMPLE[10].id).length>0,!!S.susp[SAMPLE[10].id],!!S.susp[SAMPLE[11].id]]);chk('bulk suspend',R.brSusp[1]&&R.brSusp[2]);
await p.selectOption('#bs','suspended');await p.click('button:has-text("Select this page")');await p.click('button:has-text("Unsuspend")');
chk('bulk unsuspend',await ev(()=>!S.susp[SAMPLE[10].id]&&!S.susp[SAMPLE[11].id]));
await ev(()=>{grade(byId(SAMPLE[10].id),true,1000,'s');render()});await p.selectOption('#bs','tagged');
await p.click('button[aria-label="Info '+await ev(()=>SAMPLE[10].id)+'"]');R.info=await ev(()=>document.querySelector('[data-info]')?.innerText||'');chk('card info shows history',/right/.test(R.info)&&/interval/.test(R.info));
await p.click('button:has-text("Close")');
await p.click('input[aria-label="Select '+await ev(()=>SAMPLE[10].id)+'"]');await p.selectOption('#bdue','7');await p.click('button:has-text("Set due date")');
R.due=await ev(()=>ans(SAMPLE[10].id).due-day());chk('set due date',R.due===7);
await p.click('input[aria-label="Select '+await ev(()=>SAMPLE[10].id)+'"]');await p.click('button:has-text("Forget")');await p.click('button:has-text("Click again to forget")');
chk('forget makes it new',await ev(()=>!ans(SAMPLE[10].id)&&S.hist.some(e=>e[1]===SAMPLE[10].id)));
// 7. custom study sets
R.cs=await ev(()=>{const ids=SAMPLE.filter(q=>!q.card).slice(20,26).map(q=>q.id);ids.forEach((id,i)=>{S.answers[id]={ivl:5,ease:2.5,right:1,wrong:0,ms:0,due:day()+(i<3?2:20),last:'r'}});
  S.hist.push([Math.floor(Date.now()/1000),ids[5],0,300,'s',3,0]);return [aheadIds(3).length>=3,aheadIds(3).every(id=>ans(id).due<=day()+3),forgottenIds(3).includes(ids[5]),forgottenIds(3).length]});
chk('review ahead',R.cs[0]&&R.cs[1]);chk('forgotten recently',R.cs[2]);
await p.click('role=tab[name^="Practice"]');await p.click('button:has-text("Start (")>>nth=0').catch(()=>{});
chk('custom study starts a quiz',await ev(()=>!!ui.quiz&&/Review ahead/.test(ui.quiz.title)));await ev(()=>{ui.quiz=null;render()});
// 8. cram changes nothing
R.cram=await ev(()=>{const id=SAMPLE[40].id;delete S.answers[id];const h0=S.hist.length;startQuiz([id],'Cram',false,{cram:true});ui.quiz.picked=0;ui.quiz.conf='s';submit();const r=[!!ans(id),S.hist.length-h0,ui.quiz.res.length,ui.quiz.done];ui.quiz=null;return r});
chk('cram leaves schedule alone',R.cram[0]===false&&R.cram[1]===0&&R.cram[2]===1&&R.cram[3]===true);
// 9. a miss waits until tomorrow by default
chk('a miss waits until tomorrow',await ev(()=>{const id=SAMPLE[43].id,q=byId(id);delete S.answers[id];startQuiz([id],'x');const Q=ui.quiz;Q.picked=(q.answer+1)%4;Q.conf='s';submit();const n=Q.ids.length;ui.quiz=null;render();
  return n===1&&ans(id).due===day()+1&&!relearnIds().length&&!document.querySelector('[data-relearn]')&&subjRank(q)!==0}));
chk('a miss is not pushed back by the review limit',await ev(()=>{const keep=S;S=blank();S.opt={maxRev:1};const[a,b,c]=SAMPLE.filter(q=>!q.card&&!q.passage).slice(50,53).map(q=>q.id);
  const put=(id,due,last)=>S.answers[id]={ivl:1,ease:2.5,right:1,wrong:1,ms:0,due,ld:day()-3,last};put(a,day()-9,'r');put(b,day(),'w');put(c,day(),'w');const d=todayCards(null).due;S=keep;return d.length===2&&d.includes(b)&&d.includes(c)}));
chk('today\'s miss stays out of the final week and endless',await ev(()=>{const keep=S;S=blank();const id=SAMPLE.filter(q=>!q.card&&!q.passage&&subjOf(q)==='BIO')[3].id;grade(byId(id),false,1000,'s');
  S.exam=new Date(Date.now()+3*864e5).toISOString().slice(0,10);const w=todayQueue(null).includes(id);S.exam='';for(const q of bank())if(q.id!==id)S.answers[q.id]={ivl:30,ease:2.5,right:3,wrong:0,ms:0,due:day()+30,last:'r'};
  let e=false;for(let i=0;i<40&&!e;i++){const Q={endless:'BIO',seen:{},round:1,ids:[],re:{}};moreEndless(Q);e=Q.ids.includes(id)}S=keep;return !w&&!e}));
// same-day retries, for those who turn them on: missed-later queue
await ev(()=>{S.prefs={...S.prefs,retry:2}});
R.rl=await ev(()=>{const id=SAMPLE[41].id;delete S.answers[id];for(const q of bank())if(ans(q.id))delete ans(q.id).rl;grade(byId(id),false,1000,'s');const t=ans(id).rl-Date.now();ui.tab='today';ui.quiz=null;render();
  const wait=document.querySelector('[data-relearn]').innerText;ans(id).rl=Date.now()-1;render();const ready=document.querySelector('[data-relearn]').innerText;return [t>5.9e5&&t<=6e5,/will be ready/.test(wait),/ready to try again/.test(ready),relearnReady()]});
chk('rl set to ten minutes',R.rl[0]);chk('banner waits',R.rl[1]);chk('banner ready',R.rl[2]&&R.rl[3]===1);
await p.click('button:has-text("Try missed again")');
R.rl2=await ev(()=>{const Q=ui.quiz,id=Q.ids[0],q=byId(id);Q.picked=q.answer;Q.conf='s';const due=ans(id).due;submit();return [Q.relearn,ans(id).rl===undefined,ans(id).due===due]});
chk('relearn pass clears timer, keeps schedule',R.rl2[0]&&R.rl2[1]&&R.rl2[2]);
R.rl3=await ev(()=>{ui.quiz=null;const id=SAMPLE[42].id;delete S.answers[id];grade(byId(id),false,1000,'s');ans(id).rl=Date.now()-1;startQuiz([id],'x',false,{relearn:true,cram:true});const Q=ui.quiz;Q.picked=(byId(id).answer+1)%4;Q.conf='s';submit();return ans(id).rl>Date.now()+5e5});
chk('relearn miss resets timer',R.rl3);
// 10. interval preview on the rating buttons
R.prev=await ev(()=>{ui.quiz=null;const q=SAMPLE.find(x=>x.id==='bb01');delete S.answers[q.id];startQuiz([q.id],'P');ui.quiz.picked=q.answer;ui.quiz.conf='u';submit();return [...document.querySelectorAll('button.chip')].map(x=>x.textContent).filter(t=>/^[2-5] \w+ · \d+d$/.test(t))});
chk('interval preview',R.prev.length===4);
// 11. day rollover
R.roll=await ev(()=>{ui.quiz=null;const d0=day();S.opt={roll:4};const d1=day();S.opt={};return [d0,d1]});
await p.clock.setFixedTime(new Date('2026-12-20T03:00:00'));
R.roll3=await ev(()=>{const a=day();S.opt={roll:4};const b=day();S.opt={};return [a-b]});chk('3 am belongs to the previous day with a 4 am rollover',R.roll3[0]===1);
await p.clock.setFixedTime(new Date('2026-12-20T05:00:00'));chk('5 am is the new day',await ev(()=>{const a=day();S.opt={roll:4};const b=day();S.opt={};return a===b}));
// 12. options: order, review limit, persistence and sanitising
R.opts=await ev(()=>{S.opt={order:'category',maxRev:5};for(const q of SAMPLE.slice(0,20))S.answers[q.id]={ivl:2,ease:2.5,right:1,wrong:0,ms:0,due:day()-1,last:'r'};S.perDay=30;const t=todayQueue();const due=t.filter(id=>ans(id)).length;const fresh=t.filter(id=>!ans(id)).map(id=>catOf(byId(id))||'~');
  const sorted=fresh.every((c,i)=>i===0||fresh[i-1].localeCompare(c,undefined,{numeric:true})<=0);S.opt={};return [due,sorted,fresh.length]});
chk('review limit',R.opts[0]<=5);chk('category order kept',R.opts[1]&&R.opts[2]>5);
R.load=await ev(()=>{const s=load({answers:{},opt:{ret:5,fuzz:'yes',roll:9,maxRev:30,leechAt:8,order:'bad',evil:1},susp:{a:true,b:1},bury:{a:3,b:'x'},tags:{a:['ok',5,'x'.repeat(40)],b:'no'}});return [s.opt,s.susp,s.bury,s.tags]});
chk('options sanitised',JSON.stringify(R.load[0])==='{"maxRev":30,"leechAt":8}'&&JSON.stringify(R.load[1])==='{"a":true}'&&JSON.stringify(R.load[2])==='{"a":3}'&&JSON.stringify(R.load[3])==='{"a":["ok"]}');
// 13. the options panel works from the page and survives a reload
await ev(()=>{ui.quiz=null;ui.tab='today';render()});await p.click('summary:has-text("Study options")');await p.selectOption('#o-ret','0.95');await p.check('#o-fuzz');
await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);R.persist=await ev(()=>[OPT().ret,OPT().fuzz]);chk('options persist',R.persist.join()==='0.95,true');
chk('no page errors',!errs.length);
console.log(JSON.stringify({ok:!fail.length,fail,R,errs}));await b.close();process.exit(fail.length?1:0)})();
