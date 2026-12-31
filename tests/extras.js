// Flags, suspend with undo, Browse search and preview, exports, adding questions with undo, pause, highlight, shortcuts and reports.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[],fail=[];p.on('pageerror',e=>errs.push(String(e)));const chk=(n,c)=>{if(!c)fail.push(n)};
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const ev=(f,a)=>p.evaluate(f,a);
chk('old saved flag is red',await ev(()=>{S.flags={[SAMPLE[0].id]:true};return flagOf(SAMPLE[0].id)===1&&load(JSON.parse(JSON.stringify(S))).flags[SAMPLE[0].id]===true}));
chk('flag colours survive a reload',await ev(()=>{setFlag(SAMPLE[1].id,3);return load(JSON.parse(JSON.stringify(S))).flags[SAMPLE[1].id]===3&&flagOf(SAMPLE[1].id)===3}));
// suspend before answering, then undo
await ev(()=>{S.susp={};startQuiz([SAMPLE[5].id,SAMPLE[6].id,SAMPLE[7].id],'x')});const first=await ev(()=>ui.quiz.ids[0]);
await p.keyboard.press('@');
chk('suspend removes it from the session',await ev(id=>S.susp[id]&&!ui.quiz.ids.includes(id)&&ui.quiz.ids.length===2&&!!document.querySelector('[data-hid]'),first));
await p.click('[data-hid] button');
chk('undo brings it back',await ev(id=>!S.susp[id]&&ui.quiz.ids[0]===id&&ui.quiz.ids.length===3,first));
await p.keyboard.press('Alt+Digit4');chk('option 4 flags blue',await ev(id=>flagOf(id)===4,first));
chk('suspend keeps results lined up',await ev(()=>{const Q=ui.quiz;Q.picked=byId(Q.ids[0]).answer;Q.conf='s';submit();const n=Q.res.length,id=Q.ids[0];next();suspendHere();return Q.res.length===n&&Q.ids[0]===id&&Q.ids.length===2}));
chk('timed blocks cannot suspend',await ev(()=>{ui.quiz=null;startQuiz([SAMPLE[5].id,SAMPLE[6].id],'t',true);suspendHere();const ok=ui.quiz.ids.length===2;return ok}));
// pause stops the clock
chk('pause and resume keep the time',await ev(async()=>{const left=ui.quiz.deadline-Date.now();pause();const shown=!!document.querySelector('[data-paused]')&&!document.querySelector('.choices');await new Promise(r=>setTimeout(r,600));unpause();return shown&&Math.abs((ui.quiz.deadline-Date.now())-left)<200}));
await ev(()=>{ui.quiz=null;S.susp={};S.flags={[SAMPLE[5].id]:2};ui.tab='browse';ui.br=null;render()});
chk('search operators',await ev(()=>{const n=t=>bank().filter(searchFilter(t)).length;const q=SAMPLE[5];S.tags={[q.id]:['hard']};
  return n('flag:orange')===1&&n('tag:hard')===1&&n('-tag:hard')===bank().length-1&&n('subject:cars')===bank().filter(x=>subjOf(x)==='CARS').length&&n('is:new')>0&&n('flag:orange -flag:orange')===0&&n('"'+q.q.slice(0,30).toLowerCase()+'"')>=1&&n('wrong:>999')===0}));
await p.fill('#bk','flag:orange');await p.press('#bk','Enter');
chk('search box filters',await ev(()=>document.querySelectorAll('tbody tr').length===1));
await p.click('tbody button.link');chk('preview shows the answer',await ev(()=>document.querySelector('[data-info]').innerText.includes('✓')));
await p.fill('#bk','');await p.press('#bk','Enter');await p.click('button:has-text("Select all ")');
chk('select all matching',await ev(()=>Object.values(ui.br.sel).filter(Boolean).length===bank().length));
await ev(()=>{ui.br.sel={};ui.br.info=null;ui.br.cur=0;render();document.activeElement.blur()});
await p.keyboard.press('ArrowDown');await p.keyboard.press('Space');await p.keyboard.press('@');
chk('browse keys select and suspend',await ev(()=>{const id=ui.br.shown[1];return ui.br.sel[id]===true&&S.susp[id]===true}));
// add questions, undo, and round-trip your own questions
chk('export of your questions imports again',await ev(()=>{S.susp={};S.custom=[];importText(JSON.stringify([{q:'Own question one?',choices:['a','b','c','d'],answer:2,why:'w',section:'BB'},{front:'F1',back:'B1'},{ext:true,src:'Book (p. 3)',key:'B',back:'note'}]));
  const out=myQuestions(),before=S.custom.map(c=>c.q+'|'+(c.back||c.answer)).join();if(!importText(out).startsWith('Added 0'))return false;S.custom=[];importText(out);return S.custom.map(c=>c.q+'|'+(c.back||c.answer)).join()===before}));
chk('undo an import',await ev(async()=>{S.custom=[];const keepId=SAMPLE[0].id;S.notes[keepId]='mine';await addingQuestions(()=>importText('[{"q":"Temp?","choices":["a","b"],"answer":0}]'));const added=S.custom.length===1&&ui.added.length===1;
  ui.tab='bank';render();[...document.querySelectorAll('button')].find(x=>x.textContent.startsWith('Undo: remove')).click();return added&&S.custom.length===0&&S.notes[keepId]==='mine'}));
chk('history spreadsheet is safe to open',await ev(()=>{S.hist=[];grade(SAMPLE[3],true,4000,'s');S.custom=[{id:'z1',q:'=HYPERLINK("x")',choices:['a','b'],answer:0,topic:'t',section:'BB',subj:'BIO'}];grade(S.custom[0],false,1000,'g');const t=historyCSV();return t.split('\n').length===4&&t.includes("\"'=HYPERLINK(\"\"x\"\")\"")&&daysCSV().startsWith('study day,')}));
chk('a reported question reaches the problem report',await ev(()=>{S.tags={};S.notes[SAMPLE[9].id]='bad key';ui.quiz=null;startQuiz([SAMPLE[9].id],'x');ui.quiz.picked=0;ui.quiz.conf='s';submit();document.querySelector('[data-report]').click();const ok=problemReport().includes(SAMPLE[9].id+' (bad key)');ui.quiz=null;return ok}));
chk('menu commands',await ev(()=>{window.__menu('stats');const a=ui.tab==='stats';window.__menu('find');const f=ui.tab==='browse'&&document.activeElement.id==='bk';window.__menu('help');const d=document.querySelector('#keys').open;document.querySelector('#keys').close();
  startQuiz([SAMPLE[1].id],'x');window.__menu('today');const s=!ui.quiz&&ui.tab==='today'&&pendingQ?.Q.ids[0]===SAMPLE[1].id;dropQ();return a&&f&&d&&s}));
chk('highlight is kept through a redraw',await ev(()=>{startQuiz([SAMPLE.find(q=>q.passage).id],'x');const t=document.querySelector('.passage').firstElementChild.firstChild,r=new Range();r.setStart(t,0);r.setEnd(t,12);getSelection().removeAllRanges();getSelection().addRange(r);addMark();render();
  const m=CSS.highlights.get('mark');const ok=m&&[...m][0].toString().length===12;ui.quiz=null;render();return !!ok&&!CSS.highlights.get('mark')}));
// permanent ids: a changed choice is the same question
chk('a changed choice keeps id and history',await ev(()=>{ui.quiz=null;S.custom=[];const bank=a=>JSON.stringify([{q:'Stem for ids?',choices:a,answer:0,why:'w',topic:'T',section:'BB'}]);
  importText(bank(['one','two','three','four']),'p',true);const q=S.custom[0],id=q.id;grade(q,true,900,'s');const hist=JSON.stringify(S.answers[id]);
  const m=importText(bank(['one','two','three','FOUR']),'other name',true);return m.includes('Updated 1')&&S.custom.length===1&&S.custom[0].id===id&&byId(id).choices[3]==='FOUR'&&JSON.stringify(S.answers[id])===hist&&byId(id).pack==='p'}));
chk('the id wins over new wording',await ev(()=>{const id=S.custom[0].id,out=JSON.parse(myQuestions());out[0].q='Reworded stem?';out[0].choices[0]='uno';const m=importText(JSON.stringify(out),'x',true);
  return out[0].id===id&&m.includes('Updated 1')&&S.custom.length===1&&byId(id).q==='Reworded stem?'&&!!S.answers[id]&&importText(myQuestions(),'x',true).startsWith('Added 0; skipped 1')}));
chk('a different question with the same stem is added, not merged',await ev(()=>{importText('[{"q":"Reworded stem?","choices":["w","x","y","z"],"answer":1}]','p',true);return S.custom.length===2}));
chk('a hand-typed id shared by two banks does not overwrite',await ev(()=>{S.custom=[];importText('[{"id":"1","q":"First bank q1?","choices":["a","b"],"answer":0}]','a',true);importText('[{"id":"1","q":"Second bank q1?","choices":["c","d"],"answer":0}]','b',true);
  return S.custom.length===2&&S.custom[0].q==='First bank q1?'&&S.custom[0].id.startsWith('a:1.')}));
chk('forms and AI never update',await ev(()=>{const n=S.custom.length;importText('[{"q":"First bank q1?","choices":["a","b"],"answer":1}]');return S.custom[0].answer===0&&S.custom.length===n}));
chk('undo puts a changed question back',await ev(async()=>{await addingQuestions(()=>importText('[{"id":"1","q":"First bank q1?","choices":["a","B!"],"answer":0}]','a',true));ui.tab='bank';render();
  const changed=S.custom[0].choices[1]==='B!';[...document.querySelectorAll('button')].find(x=>x.textContent.startsWith('Undo: restore')).click();return changed&&S.custom[0].choices[1]==='b'}));
chk('undo keeps a question you have since used',await ev(async()=>{S.custom=[];await addingQuestions(()=>importText('[{"q":"Used?","choices":["a","b"],"answer":0}]'));S.notes[S.custom[0].id]='n';ui.tab='bank';render();
  return ![...document.querySelectorAll('button')].some(x=>x.textContent.startsWith('Undo: remove'))}));
chk('no undo after a restore',await ev(async()=>{const backup=JSON.stringify({...blank(),custom:[{id:'zz1',q:'R?',choices:['a','b'],answer:0,topic:'t',section:'BB'}],answers:{zz1:{ivl:1,right:1,wrong:0,due:0}}});
  await addingQuestions(()=>importText(backup));return S.custom.length===1&&!ui.added}));
// banks never mix, whatever their row numbers and choices
chk('two numbered banks with the same choices stay apart',await ev(()=>{S.custom=[];S.answers={};const row=(q,a)=>'id,question,A,B,C,D,answer\n1,'+q+',Increases,Decreases,Stays the same,Cannot be known,'+a+'\n';
  importText(row('What happens to pressure as a gas is heated in a rigid box?','A'),'Physics',true);grade(S.custom[0],true,900,'s');importText(row('What happens to heart rate after a beta blocker?','B'),'Physiology',true);
  const two=S.custom.length===2&&S.custom[0].id.startsWith('physics:1.')&&S.custom[1].id.startsWith('physiology:1.')&&!S.answers[S.custom[1].id];
  importText(row('What happens to pressure as a gas is warmed in a rigid box?','A'),'Physics',true);return two&&S.custom.length===2&&S.custom[0].q.includes('warmed')&&!!S.answers[S.custom[0].id]}));
chk('the same stem in another bank with another answer is a new question',await ev(()=>{S.custom=[];const f=(l,a)=>JSON.stringify([{q:'Which statement is correct?',choices:['ATP','NADH','CO2',l],answer:a}]);importText(f('Water',1),'A',true);importText(f('Light',3),'B',true);return S.custom.length===2}));
chk('flashcards with the same back stay apart',await ev(()=>{S.custom=[];importText('[{"id":"1","front":"Is ATP needed?","back":"Yes"}]','A',true);importText('[{"id":"1","front":"Is oxygen needed?","back":"Yes"}]','B',true);return S.custom.length===2}));
chk('a 1.6.0 save with a bare id still updates',await ev(()=>{S.custom=[{id:'7',pack:'Old',q:'Old stem here?',choices:['a','b','c','d'],answer:0,topic:'T',section:'BB',passage:'P text',ex:['ra','rb','rc','rd'],why:'w'}];S.answers={7:{ivl:3,ease:2.5,right:1,wrong:0,ms:0,due:1}};
  importText('id,question,A,B,C,D,answer\n7,Old stem here?,a,b,C fixed,d,A\n','Old',true);const q=S.custom[0];return S.custom.length===1&&q.id==='7'&&q.choices[2]==='C fixed'&&q.passage==='P text'&&q.ex.join()==='ra,rb,,rd'}));
chk('undo leaves a later hand edit',await ev(async()=>{S.custom=[];importText('[{"id":"1","q":"Edit me?","choices":["a","b"],"answer":0}]','a',true);await addingQuestions(()=>importText('[{"id":"1","q":"Edit me?","choices":["a","B!"],"answer":0}]','a',true));S.custom[0].why='mine';ui.tab='bank';render();
  return ![...document.querySelectorAll('button')].some(x=>x.textContent.startsWith('Undo: restore'))}));
await ev(()=>{S.custom=[];ui.tab='bank';render()});await p.setInputFiles('#bf',{name:'back.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({answers:{[await ev(()=>SAMPLE[2].id)]:{ivl:3,ease:2.5,right:4,wrong:0,ms:0,due:1}}}))});
await p.waitForFunction(()=>ui.askRestore);chk('a backup file asks first',await ev(()=>!S.answers[SAMPLE[2].id]?.right||S.answers[SAMPLE[2].id].right!==4));await p.click('button:has-text("Replace my progress with back.json")');chk('and restores on the second click',await ev(()=>S.answers[SAMPLE[2].id]?.right===4));
// suspend and its undo never double-count
chk('suspend undo disappears once you answer',await ev(()=>{S.susp={};ui.quiz=null;startQuiz([SAMPLE[20].id,SAMPLE[21].id,SAMPLE[22].id],'x');suspendHere();const Q=ui.quiz;Q.picked=byId(Q.ids[0]).answer;Q.conf='s';submit();return !document.querySelector('[data-hid]')&&Q.hid===null}));
chk('@ after answering keeps the repeat',await ev(()=>{S.susp={};ui.quiz=null;startQuiz([SAMPLE[23].id,SAMPLE[24].id],'x');const Q=ui.quiz,q=byId(Q.ids[0]);Q.picked=(q.answer+1)%q.choices.length;Q.conf='s';submit();const n=Q.ids.length;suspendHere();const on=S.susp[q.id];suspendHere();return on===true&&!S.susp[q.id]&&Q.ids.length===n}));
chk('undo answer keeps a report',await ev(()=>{const id=ui.quiz.ids[ui.quiz.i];addTag(id,REPORT);undo();return tagsOf(id).includes(REPORT)}));
chk('option keys do nothing while typing',await ev(()=>{const a=document.createElement('textarea');document.body.append(a);a.focus();const before=JSON.stringify(S.flags);a.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit2',key:'2',altKey:true,bubbles:true}));a.remove();return JSON.stringify(S.flags)===before}));
// Browse search
await ev(()=>{ui.quiz=null;S.susp={};S.flags={};ui.tab='browse';ui.br=null;render()});
chk('search folds typography and names bad filters',await ev(()=>{const n=t=>bank().filter(searchFilter(t)).length;return n('hardy-weinberg')>0&&n('co2')>6&&n('\u201ccell cycle\u201d')===n('"cell cycle"')&&n('subject:bio')===bank().filter(q=>subjOf(q)==='BIO').length&&badFilters('is:typo flag:1').join()==='is:typo'}));
await p.click('#bk');await p.keyboard.type('enzyme',{delay:20});await p.waitForTimeout(400);
chk('search as you type keeps the cursor',await ev(()=>ui.br.kw==='enzyme'&&document.activeElement.id==='bk'&&ui.br.all.length<bank().length));
await ev(()=>{ui.br.kw='';ui.br.sel={};render()});await p.click('tbody tr:nth-child(1) input');await p.click('tbody tr:nth-child(6) input',{modifiers:['Shift']});
chk('shift-click selects a range',await ev(()=>Object.values(ui.br.sel).filter(Boolean).length===6));
await ev(()=>{ui.br.sel={};ui.br.cur=0;render()});await p.focus('tbody tr:nth-child(5) input');await p.keyboard.press('Space');chk('space ticks the focused row',await ev(()=>Object.keys(ui.br.sel).filter(k=>ui.br.sel[k]).join()===ui.br.shown[4]));
await p.focus('.card details summary');await p.keyboard.press('Enter');chk('search tips open by keyboard',await ev(()=>document.querySelector('.card details').open));
chk('an open edit does not hide the verdict',await ev(()=>{S.custom=[{id:'cedit0000000',q:'E?',choices:['a','b'],answer:0,topic:'t',section:'BB',subj:'BIO',why:'w'}];ui.edit='cedit0000000';startQuiz(['cedit0000000'],'x');ui.quiz.picked=0;ui.quiz.conf='s';submit();const ok=!!document.querySelector('.verdict');ui.quiz=null;S.custom=[];ui.tab='browse';render();return ok}));
await p.click('tbody tr:nth-child(40) button.link');chk('preview is on screen',await ev(()=>{const r=document.querySelector('.preview').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}));
for(const w of [320,380,1280]){await p.setViewportSize({width:w,height:800});for(const t of ['browse','settings','bank']){const o=await ev(t=>{ui.quiz=null;ui.br=null;ui.tab=t;render();return document.documentElement.scrollWidth-innerWidth},t);if(o>1)fail.push('overflow '+w+' '+t+' '+o)}}
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
