// Escape and parking a session, the top bar during reviews, Q W E R, finished questions, colour words and the reading modes.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:850}}),fail=[],errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.addInitScript(()=>{window.left=0;window.mcatApp={leaveFull:()=>window.left++,persist:async()=>true,load:async()=>null,backup:async()=>true,snapshot:async()=>true,onImport(){},badge(){},folder:async()=>({}),updateInfo:async()=>({}),ready(){}}});
const ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.goto(url);await ready();
const chk=(n,c,x)=>{if(!c)fail.push(n+(x===undefined?'':': '+JSON.stringify(x)))},ev=(f,a)=>p.evaluate(f,a),key=k=>p.keyboard.press(k);
const tab=n=>p.click('.tabs button:text-matches("^'+n+'")');
await ev(()=>{window.ids=SAMPLE.filter(q=>!q.card&&!q.passage&&q.choices.length===4).slice(0,8).map(q=>q.id)});

// Q W E R pick the four choices; A-D and 1-4 still do
await ev(()=>startQuiz(ids.slice(0,3),'Keys'));
const at=()=>ev(()=>order(ui.quiz,byId(ui.quiz.ids[ui.quiz.i])).indexOf(ui.quiz.picked));
for(const [k,n] of [['q',0],['w',1],['e',2],['r',3],['Shift+Q',0],['a',0],['d',3],['c',2],['2',1]]){await ev(()=>{ui.quiz.picked=ui.quiz.feel=ui.quiz.conf=null;render()});await key(k);chk('key '+k,await at()===n,await at())}
chk('the hint names them',await ev(()=>/Q W E R/.test($('#app').innerText)&&SHORTCUTS.some(s=>s[0].startsWith('Q W E R'))&&SHORTCUTS.some(s=>s[0]==='Esc')));

// Escape: a text box first, then the session, which is kept and resumed without grading again
chk('the top bar is there',await ev(()=>!!$('#save')&&document.querySelectorAll('.tabs button').length===11&&!document.querySelector('.tabs [aria-selected="true"]')));
await ev(()=>{ui.quiz.picked=byId(ui.quiz.ids[0]).answer;setFeel(ui.quiz,3);submit()});
await p.click('#note');await p.keyboard.type('kept');await key('Escape');
chk('escape leaves the text box only',await ev(()=>!!ui.quiz&&document.activeElement===document.body));
const before=await ev(()=>[S.hist.length,JSON.stringify(ui.quiz.ids),ui.quiz.i]);
await key('Escape');
chk('escape leaves the session',await ev(()=>!ui.quiz&&ui.tab==='today'&&pendingQ.Q.title==='Keys'&&/unfinished session: Keys/.test($('#app').innerText)&&left===0));
await p.reload();await ready();await ev(()=>{window.ids=SAMPLE.filter(q=>!q.card&&!q.passage&&q.choices.length===4).slice(0,8).map(q=>q.id)});
await p.click('button:text-is("Resume")');
chk('resumed as answered',await ev(([n,ids,i])=>ui.quiz.done&&ui.quiz.i===i&&JSON.stringify(ui.quiz.ids)===ids&&S.hist.length===n&&S.notes[ui.quiz.ids[0]]==='kept'&&!!$('.after .verdict'),before));
await key('Enter');chk('enter goes on, no second grade',await ev(n=>ui.quiz.i===1&&S.hist.length===n,before[0]));

// the time already spent on a question is not lost by leaving it
await ev(()=>{ui.quiz.t0=Date.now()-40000});await tab('Stats');
chk('a tab parks and opens',await ev(()=>!ui.quiz&&ui.tab==='stats'&&pendingQ.Q.i===1));
await ev(()=>resumeQ());chk('question time kept',await ev(()=>{const s=(Date.now()-ui.quiz.t0)/1000;return s>=39&&s<45}));
await key('Escape');

// an untimed session is replaced by a new one, once you say so
await ev(()=>startQuiz(ids.slice(3,5),'Second'));chk('asks first',await ev(()=>!ui.quiz&&$('#swap').open&&pendingQ.Q.title==='Keys'));
await p.click('button:text-is("Start new")');chk('untimed is replaced',await ev(()=>ui.quiz?.title==='Second'&&!pendingQ));
await ev(()=>window.__menu('browse'));chk('menu parks',await ev(()=>!ui.quiz&&ui.tab==='browse'&&pendingQ.Q.title==='Second'));

// Browse: Escape closes the preview, then leaves full screen
await ev(()=>{ui.br.info=ids[0];render();document.activeElement.blur()});await key('Escape');chk('preview closes',await ev(()=>!ui.br.info&&left===0));
await key('Escape');chk('then full screen',await ev(()=>left===1));
await key('?');await key('Escape');chk('escape closes a dialog first',await ev(()=>!$('#keys').open&&left===1));

// timed work keeps its time and is not overwritten
await ev(()=>startQuiz(ids.slice(0,3),'Block',true));chk('top bar in a timed block',await ev(()=>!!$('.tabs')));
await ev(()=>{ui.quiz.deadline=Date.now()+100000});await tab('Plan');await p.waitForTimeout(1200);
chk('time stands still while parked',await ev(()=>pendingQ.left>98000&&pendingQ.left<=100000&&ui.tab==='plan'));
await ev(()=>startQuiz(ids.slice(3,5),'Other'));chk('timed asks first',await ev(()=>!ui.quiz&&pendingQ.Q.title==='Block'&&/Resume or discard/.test(ui.msg)));
await ev(()=>startSim('CP'));chk('a simulation asks too',await ev(()=>!ui.quiz));
await ev(()=>resumeQ());chk('resumed with its time',await ev(()=>{const l=ui.quiz.deadline-Date.now();return l>97000&&l<=100000}));
await ev(()=>pause());await key('Escape');chk('escape leaves a paused block',await ev(()=>!ui.quiz&&!!pendingQ));
await ev(()=>{dropQ();startSim('CP')});chk('a simulation keeps its own bar',await ev(()=>!$('.tabs')&&!!$('#save')));
await ev(()=>window.__menu('today'));chk('menu does not leave a simulation',await ev(()=>!!ui.quiz));
await key('w');chk('W picks in a simulation',await ev(()=>order(ui.quiz,byId(ui.quiz.ids[0])).indexOf(ui.quiz.picks[ui.quiz.ids[0]])===1));
await ev(()=>{ui.quiz.t0=Date.now()-30000});await key('Escape');
chk('escape parks a simulation with picks and time',await ev(()=>!ui.quiz&&Object.keys(pendingQ.Q.picks).length===1&&pendingQ.Q.spent[pendingQ.Q.ids[0]]>=29000&&pendingQ.left>0));
await ev(()=>dropQ());
await ev(()=>{startFull()});await key('Escape');await ev(()=>resumeQ());chk('a full-length exam resumes whole',await ev(()=>ui.quiz.sim&&ui.full&&ui.quiz.sec===FULL[0]));
await ev(()=>{ui.quiz=null;ui.full=null;render()});

// a finished session just closes
await ev(()=>{startQuiz([ids[0]],'Done');ui.quiz.picked=0;setFeel(ui.quiz,3);submit();next()});await key('Escape');
chk('summary closes, nothing parked',await ev(()=>!ui.quiz&&!pendingQ));
await ev(()=>{startQuiz([ids[0]],'Done');ui.quiz.picked=0;setFeel(ui.quiz,3);submit();next()});await tab('Exams');
chk('and a tab works from it',await ev(()=>!ui.quiz&&!pendingQ&&ui.tab==='exams'));

// finished questions: never show again, bring it back
await ev(()=>{S=blank();const q=byId(ids[0]);startQuiz([q.id],'Fin');ui.quiz.picked=q.answer;setFeel(ui.quiz,3);submit()});
await p.click('button:text-is("Never show again")');
chk('finished',await ev(()=>ans(ids[0]).fin&&/This one will not come back/.test($('.after').innerText)&&!/36\d{3}/.test($('#app').innerText)));
await p.click('button:text-is("Bring it back")');chk('brought back',await ev(()=>!ans(ids[0]).fin&&ans(ids[0]).due===day()));
chk('never reads well on the chips',await ev(()=>{const q=byId(ids[1]);setting(subjOf(q)+'.gaps',[1,0,0,0,0]);ui.quiz=null;startQuiz([q.id],'N');ui.quiz.picked=q.answer;setFeel(ui.quiz,5);submit();const t=$('.row.feel').innerText;setting(subjOf(q)+'.gaps',null);return /never again/.test(t)&&!/\d{3,}d/.test(t)}));
await ev(()=>{ui.quiz=null;finish(ids[0]);ui.br=null;ui.tab='browse';render();ui.br.st='finished';ui.br.info=ids[0];render()});
chk('Browse shows never, with the way back',await ev(()=>$('tbody tr td:nth-child(7)').textContent==='never'&&/will not come back/.test($('.preview').innerText)&&!/36\d{3}/.test($('#app').innerText)));
await p.click('.preview button:text-is("Bring it back")');chk('back from Browse',await ev(()=>!ans(ids[0]).fin));
chk('stage filters',await ev(()=>{const q=ids.slice(2,5),base={ease:2.5,right:3,wrong:0,ms:1,due:day()+9,last:'r'};S=blank();S.answers[q[0]]={...base,ivl:1,last:'w',right:0,wrong:1};S.answers[q[1]]={...base,ivl:5};S.answers[q[2]]={...base,ivl:40};
  return ['learning','young','mature','finished'].map(s=>bank().filter(BSTATES[s]).map(x=>x.id).join()).join('|')===q.join('|')+'|'&&!badFilters('is:young is:mature is:learning is:finished').length}));

// colour words: enough contrast on both backgrounds, light and dark, and used on the words
for(const theme of ['light','dark']){await ev(t=>{ui.quiz=null;setTheme(t);ui.tab='browse';ui.br=null;render()},theme);
  const low=await ev(()=>{const c=document.createElement('canvas').getContext('2d'),css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),
    lum=h=>{c.fillStyle=h;const [r,g,b]=c.fillStyle.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
    return ['--new','--learn','--due'].flatMap(f=>['--surface','--bg'].map(bg=>{const [x,y]=[lum(css(f)),lum(css(bg))].sort((a,b)=>b-a);return [f,bg,Math.round((x+.05)/(y+.05)*10)/10]})).filter(r=>!(r[2]>=4.5))});
  chk('contrast '+theme,!low.length,low);
  chk('words are coloured '+theme,await ev(()=>{const want=n=>{const d=document.createElement('i');d.style.color='var('+n+')';$('#app').append(d);const c=getComputedStyle(d).color;d.remove();return c},got=(w,n)=>{const e=[...document.querySelectorAll('tbody span')].find(x=>x.textContent===w);return e&&getComputedStyle(e).color===want(n)&&getComputedStyle(e).fontWeight==='600'};
    S=blank();const base={ivl:5,ease:2.5,right:1,wrong:0,ms:1,last:'r'};S.answers[ids[0]]={...base,due:day()};S.answers[ids[1]]={...base,due:day()+9,ivl:1,last:'w'};ui.br={kw:'id:'+ids[0],st:'all',tag:'',sort:'due',page:0,sel:{},tg:'',days:3,info:null};render();
    const due=got('Due','--due');ui.br.kw='id:'+ids[1];render();const red=got('Relearning','--learn');ui.br.kw='id:'+ids[2];render();return due&&red&&got('New','--new')}))}
await ev(()=>setTheme(''));

// reading modes: Standard has no rules of its own, the others are bigger, and none runs off the side
chk('three modes and standard',await ev(()=>PREFS.view[2].map(c=>c[0]).join()==='standard,comfort,large,focus'&&PREFS.view[3]==='standard'&&P('view')==='standard'));
chk('standard is untouched',await ev(()=>[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch{return []}}).every(r=>!r.cssText.includes('data-view="standard"'))&&document.documentElement.dataset.view==='standard'&&$('#app').style.zoom==='1'));
const look=()=>ev(()=>({zoom:+$('#app').style.zoom,small:parseFloat(getComputedStyle($('.muted')).fontSize)}));
await ev(()=>{S=blank();ui.tab='today';ui.msg='';render()});const std=await look();
for(const v of ['comfort','large','focus']){await ev(v=>{setting('view',v);render()},v);const l=await look();chk(v+' is bigger',l.zoom>std.zoom&&l.small>std.small,[std,l])}
for(const [w,H] of [[390,844],[1100,850],[1680,1050]]){await p.setViewportSize({width:w,height:H});
  for(const v of ['standard','comfort','large','focus'])for(const size of ['m','xl']){
    const over=await ev(([v,size])=>{setting('view',v);setting('size',size);const out=[];for(const t of ['today','subjects','practice','saved','notes','plan','stats','browse','exams','bank','settings']){ui.quiz=null;ui.tab=t;render();if(document.documentElement.scrollWidth-innerWidth>1)out.push(t)}
      const q=SAMPLE.find(x=>x.id==='r6biop01');pendingQ=null;startQuiz([q.id],'Look');if(document.documentElement.scrollWidth-innerWidth>1)out.push('question');ui.quiz.picked=1;setFeel(ui.quiz,2);submit();if(document.documentElement.scrollWidth-innerWidth>1)out.push('answered');ui.quiz=null;render();return out},[v,size]);
    chk(w+' '+v+' '+size+' fits sideways',!over.length,over)}}
await ev(()=>{setting('view','focus');setting('size','m');startQuiz(['r6biop01'],'Focus')});
chk('focus is one centred column',await ev(()=>{const r=e=>$(e).getBoundingClientRect(),a=r('.passage'),s=r('.stem'),c=r('.quiz');return s.top>=a.bottom&&Math.abs((c.left+c.right)/2-innerWidth/2)<2&&c.width<innerWidth*.75}));

// the usual window: Submit and Next stay in view under the top bar, and a full screen shows it in full size
await ev(()=>{ui.quiz=null;setting('view','standard')});
for(const [w,H] of [[1100,850],[1440,900],[1680,1050]]){await p.setViewportSize({width:w,height:H});
  const seen=()=>ev(()=>{const r=$('.next .primary').getBoundingClientRect(),t=$('.tabs').getBoundingClientRect();return t.top>=0&&r.top>t.bottom&&r.bottom<=innerHeight&&document.documentElement.scrollHeight<=innerHeight+1});
  await ev(()=>{pendingQ=null;startQuiz(['r6biop01'],'Fit')});chk(w+' Submit in view',await seen());
  await ev(()=>{ui.quiz.picked=1;setFeel(ui.quiz,2);submit()});chk(w+' Next in view',await seen());
  await ev(()=>{ui.quiz=null;ui.tab='today';render()});
  chk(w+' the card is as tall as what is in it, footer at the bottom',await ev(()=>{const c=$('#app>.card'),last=c.lastElementChild.getBoundingClientRect(),f=$('footer').getBoundingClientRect();return c.getBoundingClientRect().bottom-last.bottom<60&&innerHeight-f.bottom<40}))}
// an open edit is never lost to Escape, and a held key acts once
await ev(()=>{S=blank();S.custom=[{id:'c_e',section:'BB',topic:'T',subj:'BIO',q:'Mine?',choices:['a','b'],answer:0,why:'w'}];pendingQ=null;startQuiz(['c_e'],'E');ui.quiz.picked=0;setFeel(ui.quiz,3);submit();ui.edit='c_e';render()});
await p.fill('#eq','typed');await p.keyboard.press('Escape');await p.keyboard.press('Escape');chk('Escape keeps an open edit',await ev(()=>!!ui.quiz&&$('#eq')?.value==='typed'&&/Save or cancel/.test($('#emsg').textContent)));
await ev(()=>{ui.edit=null;pendingQ=null;startQuiz(['r6biop01','c_e'],'Held');ui.quiz.picked=0;setFeel(ui.quiz,3);render();document.activeElement?.blur()});
await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');chk('held Enter submits and stops',await ev(()=>ui.quiz.i===0&&ui.quiz.done));
await ev(()=>{ui.quiz=null});
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
