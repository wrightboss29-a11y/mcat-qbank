// Things a daily user runs into: sleep during an exam, coming back to the same place, a filter whose tag is gone, long notes, buried questions, the printed summary, Anki files.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[],fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const ev=(f,a)=>p.evaluate(f,a);
// the computer sleeps two hours in the middle of an exam
await ev(()=>{startSim('CP');simGo(1);window.left=ui.quiz.deadline-Date.now();const now=Date.now;Date.now=()=>now()+72e5});await p.waitForTimeout(1500);
chk('sleep pauses the exam and gives the time back',await ev(()=>!!ui.quiz.paused&&ui.quiz.res.length===0&&Math.abs(ui.quiz.deadline-ui.quiz.paused-left)<5e3));
await p.click('text=Resume');chk('the exam goes on after Resume',await ev(()=>ui.quiz.i===1&&!ui.quiz.paused));await ev(()=>{ui.quiz=null;render()});
await ev(()=>{startQuiz([SAMPLE[0].id],'x');const now=Date.now;Date.now=()=>now()+72e5});await p.waitForTimeout(1500);
chk('sleep is not counted as time on a question',await ev(()=>Date.now()-ui.quiz.t0<1e4));await ev(()=>{ui.quiz=null;render()});
// waking the Mac by pressing a button, before any timer has run
const wake=()=>ev(()=>{const now=Date.now;Date.now=()=>now()+72e5});
await ev(()=>{startQuiz([SAMPLE[1].id,SAMPLE[2].id],'x');ui.quiz.picked=0;setFeel(ui.quiz,3);submit()});await wake();await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.keyboard.press('1');await p.keyboard.press('3');await p.keyboard.press('Enter');
chk('the first answer after waking has a sane time',await ev(()=>{const m=S.answers[SAMPLE[2].id].ms,t=S.hist.at(-1)[3];return m>=0&&m<2e4&&t>=0&&t<200}));
await ev(()=>{ui.quiz=null;startSim('CP');pause()});await wake();await p.click('text=Resume');chk('a paused exam resumes at the first press after waking',await ev(()=>!ui.quiz.paused&&Math.abs(ui.quiz.deadline-Date.now()-95*6e4)<5e3));
await ev(()=>{ui.quiz=null;ui.tab='practice';render()});await wake();await p.click('button:has-text("Chem/Phys (")');chk('an exam started after waking has its full time',await ev(()=>!ui.quiz.paused&&Math.abs(ui.quiz.deadline-Date.now()-95*6e4)<5e3));
await ev(()=>{ui.quiz=null;startQuiz([SAMPLE[3].id],'x');ui.quiz.t0=Date.now()+36e5;ui.quiz.picked=0;setFeel(ui.quiz,3);submit()});chk('a clock set back never saves a negative time',await ev(()=>S.answers[SAMPLE[3].id].ms===0&&S.hist.at(-1)[3]===0));await ev(()=>{ui.quiz=null;render()});
// back to the same place
await ev(()=>{const Q=SAMPLE.filter(q=>!q.card);for(let i=0;i<30;i++)setNote(Q[i].id,'note '+i);setNote(Q[0].id,Array(25).fill('a line').join('\n'));ui.tab='notes';render();scrollTo(0,1200)});
await ev(()=>startQuiz([SAMPLE[5].id],'Notes'));await p.click('text=End session');chk('End session returns to the same place',await ev(()=>ui.tab==='notes'&&Math.abs(scrollY-1200)<5));
await ev(()=>{startQuiz([SAMPLE[5].id],'Notes');ui.quiz.picked=0;setFeel(ui.quiz,3);submit();ui.quiz.i=ui.quiz.ids.length;render()});await p.click('text=Back to Notes');chk('the summary returns there too',await ev(()=>ui.tab==='notes'&&Math.abs(scrollY-1200)<5));
chk('a long note is shown in more than two lines',await ev(()=>[...document.querySelectorAll('textarea[id^=note]')].some(t=>t.clientHeight>300)));
// a tag that no question has any more
for(const t of ['browse','practice'])chk(t+' forgets a tag that is gone',await ev(t=>{const id=SAMPLE[0].id;addTag(id,'odd');ui.tab=t;render();const F=t==='browse'?ui.br:ui.pf;F.tag='odd';render();delTag(id,'odd');render();return F.tag===''},t));
chk('buried questions stay out of Study these',await ev(()=>{ui.tab='browse';S.bury[SAMPLE[0].id]=day()+1;render();[...document.querySelectorAll('button')].find(b=>/^Study these/.test(b.textContent)).click();const r=!ui.quiz.ids.includes(SAMPLE[0].id);ui.quiz=null;S.bury={};render();return r}));
chk('unless buried ones are asked for',await ev(()=>{S.bury[SAMPLE[0].id]=day()+1;ui.br.kw='is:buried';render();const r=/^Study these 1$/m.test(document.querySelector('#app').innerText);S.bury={};ui.br.kw='';render();return r}));
chk('search tips stay open while typing',await ev(async()=>{document.querySelector('.card details summary').click();await new Promise(r=>setTimeout(r,50));ui.br.kw='cell';render();return document.querySelector('.card details').open}));
// the printed page has the summary and nothing else, and its text is not squeezed
await ev(()=>{for(let i=0;i<20;i++){grade(SAMPLE[i],false,900,'s');ans(SAMPLE[i].id).cause=CAUSES[i%3]}ui.tab='plan';ui.sheet=true;render()});
chk('summary lines use the full width',await ev(()=>{const s=document.querySelector('#sheet'),w=s.clientWidth;return [...s.children].filter(e=>e.tagName!=='H2').every(e=>e.clientWidth>w*.9)}));
await p.emulateMedia({media:'print'});chk('only the summary prints',await ev(()=>{const t=document.querySelector('#app').innerText;return t.includes('Top misses')&&!t.includes('CARS daily')&&!t.includes('Study plan')&&!t.includes('Version')}));await p.emulateMedia({media:'screen'});
// Anki's own text export
chk('Anki markup is read, plain < is kept',await ev(()=>{const a=tsvCards('#separator:tab\n#html:true\n2 + 2?\t<div><b>Four</b> &amp; done</div>'),c=tsvCards('Front\tBack\nIs a<b here?\tif a <b, yes');return a[0].back==='Four & done'&&c.length===1&&c[0].front==='Is a<b here?'}));
// timed blocks: running out, or ending early, lists what was not reached and does not grade it
await ev(()=>{startQuiz(SAMPLE.slice(100,105).map(q=>q.id),'T',true);ui.quiz.picked=0;submit();ui.quiz.deadline=Date.now()-1});await p.waitForTimeout(1500);
chk('time up lists all five',await ev(()=>ui.quiz.res.length===5&&ui.quiz.res.filter(r=>r.un).length===4&&document.querySelector('#app').innerText.split('Unanswered').length===5&&!ans(SAMPLE[104].id)));
await ev(()=>{ui.quiz=null;startQuiz(SAMPLE.slice(110,113).map(q=>q.id),'T',true);ui.quiz.picked=0;submit()});await p.click('text=End session');
chk('ending a timed block early shows its results',await ev(()=>ui.quiz&&ui.quiz.res.length===3));await ev(()=>{ui.quiz=null;render()});
// folds and the passage stay as they were in an exam
await ev(()=>{startSim('CP');ui.quiz.ids.some((id,i)=>byId(id).passage&&byId(id).passage.length>900&&(simGo(i),true));const x=document.querySelector('.passage');x.style.maxHeight='120px';x.scrollTop=60;ui.quiz.review=true;render();simGo(ui.quiz.i);document.querySelector('.passage').style.maxHeight='120px'});
await p.click('text=Periodic table');await p.click('.choice');chk('the periodic table stays open after an answer',await ev(()=>document.querySelector('.ptable').closest('details').open));
await p.click('text=Next →');chk('and on the next question',await ev(()=>document.querySelector('.ptable').closest('details').open));await p.click('text=Periodic table');await p.waitForTimeout(50);await p.click('.choice');chk('and stays closed once closed',await ev(()=>!document.querySelector('.ptable').closest('details').open));
await ev(()=>{ui.quiz=null;ui.full={res:[]};startSim('CP',true);simFinish()});chk('the break is at the top after an exam section',await ev(()=>[...document.querySelectorAll('button')].find(b=>/break/.test(b.textContent)).getBoundingClientRect().bottom<innerHeight));
await ev(()=>{ui.quiz=null;ui.full=null;pendingF=null;render()});
// one click is enough after typing in a box
await ev(()=>{startQuiz([SAMPLE[200].id,SAMPLE[201].id],'x');ui.quiz.picked=0;setFeel(ui.quiz,3);submit()});await p.fill('#tg','mytag');
const slow=async s=>{const r=await p.locator(s).last().boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.waitForTimeout(80);await p.mouse.up();await p.waitForTimeout(80)};
await slow('text=Next question');chk('Next works at the first click after typing a tag',await ev(()=>ui.quiz.i===1&&S.tags[SAMPLE[200].id].includes('mytag')));
await ev(()=>{ui.quiz=null;startQuiz([SAMPLE[202].id],'x');ui.quiz.picked=0;setFeel(ui.quiz,3);submit()});await p.fill('#tg','two');await p.click('#note');await p.keyboard.type('foo',{delay:40});
chk('typing in the note right after a tag is kept',await ev(()=>S.notes[SAMPLE[202].id]==='foo'&&!S.flags[SAMPLE[202].id]));
await ev(()=>{ui.quiz=null;ui.tab='practice';render()});await p.fill('#pk','enzyme');await p.waitForTimeout(300);await slow('text=Start practice');chk('Start works at the first click after typing a search',await ev(()=>!!ui.quiz&&ui.quiz.ids.every(id=>/enzym/i.test(JSON.stringify(byId(id))))));
// messages appear by the button that was pressed
await ev(()=>{ui.quiz=null;ui.pf.kw='';ui.tab='exams';render()});await p.click('text=Save score');chk('a score error shows on the screen',await ev(()=>{const r=document.querySelector('.msg').getBoundingClientRect(),s=[...document.querySelectorAll('button')].find(b=>b.textContent==='Save score').getBoundingClientRect();return r.top>s.top&&r.top-s.bottom<40}));
console.log(JSON.stringify({ok:!fail.length&&!errs.length,fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
