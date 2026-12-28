// Notes can be written on any question and are all listed with the question and its answer.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));const chk=(n,c)=>{if(!c)fail.push(n)};
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const ev=(f,a)=>p.evaluate(f,a);
chk('empty page says how',await ev(()=>{ui.tab='notes';render();return document.querySelector('.card').innerText.includes('No notes yet')}));
await ev(()=>startQuiz([SAMPLE[0].id,SAMPLE[1].id],'x'));
await p.click('.notefold summary');await p.fill('#note','zebra before answering');
await p.click('.choices button >> nth=0');
chk('note box stays open and typing picks nothing extra',await ev(()=>document.querySelector('.notefold').open&&document.querySelector('#note').value==='zebra before answering'));
await ev(()=>{ui.quiz.conf='s';submit()});await p.fill('#note','zebra after');
chk('note saved after answering',await ev(()=>S.notes[ui.quiz.ids[0]]==='zebra after'));
await ev(()=>{ui.quiz=null;S.custom=[{id:'cnote',card:true,q:'Front side?',back:'Back side',choices:[],answer:0,why:'',passage:'',topic:'t',section:'BB',subj:'BIO'}];startQuiz(['cnote'],'c')});
await p.click('button:has-text("Show answer")');await p.fill('#note','card note');
await ev(()=>{ui.quiz=null;ui.tab='notes';ui.nv=null;render()});
chk('tab counts notes',(await p.textContent('role=tab[name^="Notes"]'))==='Notes (2)');
chk('each note shows question and answer',await ev(()=>[...document.querySelectorAll('[data-note]')].every(d=>{const q=byId(d.dataset.note);return d.innerText.includes(q.q.slice(0,30))&&d.innerText.includes(answerText(q).slice(0,30))&&d.querySelector('textarea').value===S.notes[q.id]})));
await p.click('#nk');await p.keyboard.type('zebra',{delay:20});await p.waitForTimeout(400);
chk('search as you type',await ev(()=>document.querySelectorAll('[data-note]').length===1&&document.activeElement.id==='nk'));
await p.fill('[data-note] textarea','zebra edited');chk('editing here saves',await ev(()=>Object.values(S.notes).includes('zebra edited')));
await p.fill('[data-note] textarea','   ');chk('an emptied note is removed',await ev(()=>noteIds().length===1));
chk('menu opens notes',await ev(()=>{ui.tab='today';window.__menu('notes');return ui.tab==='notes'}));
for(const w of [320,380,1280]){await p.setViewportSize({width:w,height:800});const o=await ev(()=>{render();return document.documentElement.scrollWidth-innerWidth});if(o>1)fail.push('overflow '+w+' '+o)}
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
