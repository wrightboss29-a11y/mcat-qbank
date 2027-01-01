// Question numbers, Copy for AI, and a parked session: the bar on every tab, endless that survives, and nothing replaced without asking.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1100,height:850},permissions:['clipboard-read','clipboard-write']}),p=await c.newPage(),fail=[],errs=[];p.on('pageerror',e=>errs.push(String(e)));
const ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.goto(url);await ready();
const chk=(n,c,x)=>{if(!c)fail.push(n+(x===undefined?'':': '+JSON.stringify(x)))},ev=(f,a)=>p.evaluate(f,a),tab=n=>p.click('.tabs button:text-matches("^'+n+'")');

// numbers
const first=await ev(()=>{numberAll();return SAMPLE.map(numOf)});
chk('every built-in question has one, unique',new Set(first).size===first.length&&first.every(l=>/^[A-Z]+ \d{3}$/.test(l)),first.slice(0,5));
chk('labelled by subject',await ev(()=>SAMPLE.every(q=>numOf(q).startsWith(NUMTAG[subjOf(q)]+' '))));
chk('derived the same way on a fresh start',await ev(f=>{S=blank();numberAll();return SAMPLE.map(numOf).join()===f.join()},first));
chk('questions added later move nothing',await ev(f=>{S=blank();S.custom=[{id:'c_new',section:'BB',subj:'BIO',topic:'T',q:'Own?',choices:['a','b'],answer:0}];numberAll();const own=numOf(S.custom[0]);S.custom[0].q='Edited?';S.custom[0].subj='PSY';
  SAMPLE.push({id:'zz_later',section:'BB',subj:'BIO',topic:'T',q:'Later?',choices:['a','b'],answer:0});numberAll();const l=numOf(SAMPLE.at(-1));SAMPLE.pop();return SAMPLE.map(numOf).join()===f.join()&&numOf(S.custom[0])===own&&l!==own&&!f.includes(l)&&!f.includes(own)},first));
chk('saved, loaded and merged',await ev(()=>{S=blank();S.custom=[{id:'c1',section:'BB',subj:'BIO',topic:'T',q:'Own?',choices:['a','b'],answer:0}];save(true);const id='c1',own=S.nums[id],st=JSON.parse(localStorage.getItem('mcatqb')),
  old=load({...st,nums:{[id]:'BIO 005'}}),m=merge({...load(st),ts:old.ts+9},{...old,ts:1});return st.nums[id]===own&&load(st).nums[id]===own&&m.nums[id]==='BIO 005'&&Object.keys(m.nums).length>1000}));
chk('numbers alone do not make a copy newer',await ev(()=>{S=blank();save(true);const t=S.ts;S.nums={};save(true);return S.ts===t}));
chk('your number tag is the number, and an unstudied holder moves off it',await ev(()=>{S=blank();numberAll();const bio=SAMPLE.filter(q=>subjOf(q)==='BIO'),[x,y,z]=bio,auto=numOf(x),ny=S.nums[y.id].slice(4),nz=S.nums[z.id];
  addTag(x.id,ny);const a=numOf(x)==='BIO '+ny;save();const moved=numOf(y)!=='BIO '+ny;
  S.answers[z.id]={ivl:1,right:1,wrong:0,ease:2.5,ms:0,due:day()};addTag(x.id,'unused');delTag(x.id,ny);addTag(x.id,nz.slice(4));save();const kept=S.nums[z.id]===nz;delTag(x.id,nz.slice(4));
  addTag(x.id,'7');const seven=numOf(x)==='BIO 007'&&tagsOf(x.id).includes('7');delTag(x.id,'7');return a&&moved&&kept&&seven&&numOf(x)===auto||[a,moved,kept,seven,numOf(x),auto]}));
chk('a full subject goes to four digits',await ev(()=>{S=blank();for(let i=1;i<1000;i++)S.nums['gone'+i]='BIO '+String(i).padStart(3,'0');return /^BIO \d{4}$/.test(numOf(SAMPLE.find(q=>subjOf(q)==='BIO')))}));
chk('search by number',await ev(()=>{S=blank();const q=SAMPLE.find(q=>subjOf(q)==='BIO'),l=numOf(q),n=l.slice(4),f=t=>bank().filter(searchFilter(t));return f(n).includes(q)&&f(l.toLowerCase()).includes(q)&&f(l).every(x=>searchText(x).includes(l.toLowerCase()))&&!f('-'+l.toLowerCase()).includes(q)}));
chk('in the backup and the history sheet',await ev(()=>{S=blank();const q=SAMPLE[0];grade(q,true,1e3);const all=JSON.parse(window.__full());return all.questions[0].number===numOf(q)&&all.data.nums[q.id]===numOf(q)&&historyCSV().includes(numOf(q))}));

// shown on the card, before and after, and copied in the order on screen
await ev(()=>{S=blank();setting('topic','n');window.q=SAMPLE.find(q=>!q.card&&q.passage&&q.ex);S.notes[q.id]='my own note';startQuiz([q.id],'Copy')});
const top=()=>ev(()=>$('.quiz .qhead').innerText.includes(numOf(window.q)));
chk('number before answering, without the subject when that is hidden',await ev(()=>{const [tag,n]=numOf(window.q).split(' '),x=$('.quiz .qhead').innerText;return x.includes(n)&&!x.includes(tag)}));chk('no copy before answering',!await p.$('[data-copy]'));
await ev(()=>{ui.quiz.picked=(q.answer+1)%q.choices.length;setFeel(ui.quiz,3);submit()});chk('number after answering',await top());
await p.click('button:text-is("Copy for AI")');await p.waitForSelector('button:text-is("Copied")');
const text=await ev(()=>navigator.clipboard.readText()),shown=await ev(()=>[...document.querySelectorAll('.choice')].map(x=>x.querySelector('b').textContent+'. '+x.querySelector('span').textContent));
const pos=await ev(()=>{const o=ui.quiz.orders[0];return ['ABCDEF'[o.indexOf(ui.quiz.picked)],'ABCDEF'[o.indexOf(q.answer)],numOf(q),q.passage,q.why,q.ex[o[0]]]});
chk('copied text',text.includes('Question '+pos[2])&&text.includes(shown.join('\n'))&&text.includes('I chose: '+pos[0]+'\n')&&text.includes('Correct answer: '+pos[1]+'\n')&&text.includes(pos[3])&&text.includes(pos[4])&&text.includes('A. '+pos[5])&&text.includes('my own note')&&/choice is right or wrong\.$/.test(text),text.slice(0,900));
chk('focus left the copy button',await ev(()=>document.activeElement===document.body));
await ev(()=>{navigator.clipboard.writeText=()=>Promise.reject(Error('no'));document.execCommand=()=>false});
await p.click('[data-copy]');await p.waitForSelector('textarea[data-copybox]');chk('refused: the text is there to copy',await ev(()=>$('[data-copybox]').value.includes('Correct answer')));
await ev(()=>{ui.quiz=null;ui.br=null;ui.tab='browse';render()});await p.fill('#bk',await ev(()=>numOf(q)));await p.waitForTimeout(400);
chk('browse lists it by number',await ev(()=>[...document.querySelectorAll('tbody .qnum')].some(x=>x.textContent===numOf(q))));
await ev(()=>{ui.br.info=q.id;render()});chk('preview has number and copy',await ev(()=>$('.preview .qnum').textContent===numOf(q)&&!!$('.preview [data-copy]')));
await tab('Notes');chk('notes has number and copy',await ev(()=>$('.noted .qnum').textContent===numOf(q)&&!!$('.noted [data-copy]')));
await ev(()=>{startQuiz([SAMPLE[1].id],'S',true);ui.quiz.picked=0;submit()});chk('timed summary has number and copy',await ev(()=>$('.item .qnum').textContent===numOf(SAMPLE[1])&&!!$('.item [data-copy]')));

// endless: leave by every tab, come back, keep going past where more are queued, also after a reload
await ev(()=>{ui.quiz=null;S=blank();render();startEndless('all')});
const answer=()=>ev(()=>{const Q=ui.quiz;if(!Q.done){const q=byId(Q.ids[Q.i]);if(q.card){cardAnswer(4);return}Q.picked=q.answer;setFeel(Q,3);submit()}next()});
for(let i=0;i<3;i++)await answer();
const was=await ev(()=>[ui.quiz.i,ui.quiz.ids.join(),ui.quiz.res.length]);
const bar=()=>ev(()=>$('.resumebar')?.innerText.replace(/\s+/g,' '));
await tab('Stats');chk('bar on Stats',(await bar())==='Endless: all subjects, question 4 Resume',await bar());
for(const t of['Subjects','Practice','Saved','Notes','Plan','Browse','Exams','Bank','Settings']){await tab(t);if(!await p.$('.resumebar'))fail.push('no bar on '+t)}
await tab('Today');chk('Today keeps its own box',!await p.$('.resumebar')&&await ev(()=>/unfinished session: Endless: all subjects, question 4\./.test($('#app').innerText)));
await tab('Browse');await p.click('.resumebar button');
chk('same place',await ev(w=>ui.quiz.i===w[0]&&ui.quiz.ids.join()===w[1]&&ui.quiz.res.length===w[2],was));
await p.keyboard.press('Escape');await p.reload();await ready();await tab('Settings');await p.click('.resumebar button');
chk('same place after a reload',await ev(w=>ui.quiz.i===w[0]&&ui.quiz.ids.join()===w[1],was));
for(let i=0;i<40;i++)await answer();
chk('more were queued',await ev(()=>ui.quiz.i===43&&ui.quiz.ids.length>44&&ui.quiz.res.length===43&&ui.quiz.ids.every(byId)));
await tab('Stats');await p.reload();await ready();await tab('Stats');await p.click('.resumebar button');chk('and past it',await ev(()=>ui.quiz.i===43&&ui.quiz.res.length===43));

// starting something else asks first
await tab('Subjects');await p.click('button[aria-label="Practice Biology"]');
chk('asked',await ev(()=>!ui.quiz&&$('#swap').open&&pendingQ.Q.i===43));
await p.click('#swap button:text-is("Cancel")');chk('cancel keeps it',await ev(()=>!ui.quiz&&pendingQ.Q.i===43));
await p.click('button[aria-label="Practice Biology"]');await p.keyboard.press('Escape');chk('escape only closes the question',await ev(()=>!ui.quiz&&!$('#swap').open&&!!pendingQ));
await p.click('button[aria-label="Practice Biology"]');await p.click('#swap button:text-is("Resume it")');chk('resume from it',await ev(()=>ui.quiz.endless==='all'&&ui.quiz.i===43));
await tab('Subjects');await p.click('button[aria-label="Practice Biology"]');await p.click('#swap button:text-is("Start new")');
chk('start new',await ev(()=>ui.quiz?.title==='Biology'&&!pendingQ));
await p.keyboard.press('Escape');await ev(()=>startSim('CP'));chk('nothing answered, nothing to ask',await ev(()=>!!ui.quiz?.sim));
// between the sections of a full-length exam, with a study session parked
await ev(()=>{ui.quiz=null;pendingQ=null;ui.full={res:[]};startSim('CP',true);simFinish();ui.quiz=null;render();startEndless('all')});await answer();await tab('Today');
await ev(()=>nextFull());chk('next section asks, exam kept',await ev(()=>$('#swap').open&&!ui.quiz&&pendingF.res.length===1&&!!pendingQ));
await p.click('#swap button:text-is("Start new")');chk('then starts',await ev(()=>ui.quiz.sim&&ui.full.res.length===1&&!pendingF));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
