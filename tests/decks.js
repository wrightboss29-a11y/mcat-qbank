// The deck list (folders, New/Learn/Due, studying a deck or a folder) and the settings of one subject.
const {chromium}=require('playwright'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}}),fail=[],errs=[];p.on('pageerror',e=>errs.push(String(e)));
const chk=(n,c,x)=>{if(!c)fail.push(n+(x===undefined?'':': '+JSON.stringify(x)))},ev=(f,a)=>p.evaluate(f,a),ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const tap=n=>p.click(`button[aria-label="${n}"]`),cells=n=>ev(n=>[...document.querySelector(`.decks tr[data-deck="${n}"]`).cells].slice(1,6).map(c=>+c.textContent),n);
const type=async(id,v)=>{await p.fill('#'+id,v);await p.press('#'+id,'Tab')};
await p.goto(url);await ready();
chk('a row per deck, folders open',await ev(()=>[...document.querySelectorAll('.decks tr[data-deck]')].map(r=>r.dataset.deck).join()==='All decks,Behavioral,Psychology,Sociology,Biology,Biochemistry,General Chemistry,Organic Chemistry,Physics & Math,Physics,Essential Equations,CARS'));
chk('numbers are those of counts()',JSON.stringify((await cells('Behavioral')).slice(0,3))===JSON.stringify(await ev(()=>Object.values(counts(['PSY','SOC'])))));
await tap('Behavioral folder');chk('a folder closes',await ev(()=>!document.querySelector('[data-deck="Psychology"]')));
await tap('Behavioral folder');chk('and opens',await ev(()=>!!document.querySelector('[data-deck="Psychology"]')));
await p.click('.decks button:text-is("Behavioral")');chk('a folder studies all in it',await ev(()=>ui.quiz.title==='Behavioral'&&new Set(ui.quiz.ids.map(i=>subjOf(byId(i)))).size===2&&ui.quiz.ids.every(i=>['PSY','SOC'].includes(subjOf(byId(i))))));
await ev(()=>{ui.quiz=null;render()});await p.click('.decks button:text-is("Sociology")');chk('one subject alone',await ev(()=>ui.quiz.ids.length>0&&ui.quiz.ids.every(i=>subjOf(byId(i))==='SOC')));
// young and mature
await ev(()=>{ui.quiz=null;const q=SAMPLE.filter(x=>subjOf(x)==='BIO');S.answers[q[0].id]={ivl:30,ease:2.5,right:4,wrong:0,ms:1,due:day()+9,last:'r'};S.answers[q[1].id]={ivl:5,ease:2.5,right:1,wrong:0,ms:1,due:day()+5,last:'r'};render()});
chk('young and mature',(await cells('Biology')).slice(3).join()==='1,1');
// settings of one subject
await tap('Settings for Psychology');chk('panel opens',await ev(()=>/Settings for Psychology/.test(document.querySelector('.ds h2').textContent)));
await p.selectOption('#ds-new-how','own');await type('ds-new','0');
chk('own number of new',await ev(()=>deck('PSY').new===0&&S.prefs['PSY.new']===0));
await type('ds-ret','85');chk('retention saved, examples live',await ev(()=>deck('PSY').ret===.85&&/85% \(yours\)/.test(document.querySelector('[data-ex]').textContent)));
await type('ds-ret','40');chk('a bad number is refused',await ev(()=>deck('PSY').ret===.85&&/Not saved/.test(document.querySelector('.ds').textContent)&&document.querySelector('#ds-ret').value==='40'));
await type('ds-max','90');await type('ds-gap4','21');await p.check('#ds-never2');
chk('gap and never',await ev(()=>deck('PSY').max===90&&deck('PSY').gaps.join()==='1,0,14,21,0'));
await p.uncheck('#ds-never5');await p.check('#ds-slow');chk('never off, slow on',await ev(()=>deck('PSY').gaps[4]===60&&deck('PSY').slow===true));
chk('rating 1 cannot be never',await ev(()=>!document.querySelector('#ds-never1')));
await p.click('.ds summary:text-is("Advanced: FSRS parameters")');
await type('ds-w','1, 2, 3');chk('too few parameters',await ev(()=>deck('PSY').w===FSRS_W&&/this has 3/.test(document.querySelector('.ds').textContent)));
const w=await ev(()=>'['+FSRS_W.map((x,i)=>i?x:.3).join(' ')+']');await type('ds-w',w);chk('pasted parameters',await ev(()=>deck('PSY').w[0]===.3));
await p.click('.ds summary:text-is("Use these settings for other subjects")');await p.check('#ds-to-SOC');await p.check('#ds-to-BIO');
await p.click('button:text-is("Copy to 2 subjects")');chk('asks twice',await ev(()=>deck('BIO').max!==90));
await p.click('button:text-is("Click again to replace their settings")');
chk('copied, and only there',await ev(()=>['SOC','BIO'].every(k=>JSON.stringify(deck(k))===JSON.stringify(deck('PSY')))&&deck('OC').max===180));
await p.selectOption('#ds-subj','OC');chk('switcher',await ev(()=>/Organic/.test(document.querySelector('.ds h2').textContent)));
// kept after a restart
await ev(()=>flush());await p.reload();await ready();chk('kept after a restart',await ev(()=>deck('PSY').max===90&&deck('BIO').gaps[1]===0));
chk('Today says whose number is its own',await ev(()=>/With their own: .*Psychology 0/.test(document.querySelector('[data-own]').textContent)));
await p.click('role=tab[name="Settings"]');await tap('Settings for Psychology');
const back=()=>p.click('button:text-is("Back to the defaults for this subject")');
await back();await p.click('button:text-is("Click again to reset Psychology")');chk('back to defaults',await ev(()=>JSON.stringify(deck('PSY'))===JSON.stringify(deckDefault('PSY'))&&deck('SOC').max===90));
await p.press('body','Escape');chk('Escape leaves to Settings',await ev(()=>!ui.deck&&ui.tab==='settings'&&!document.querySelector('.ds')));
// the old list of subjects without new questions and the new number never disagree
await ev(()=>{setting('off',['CARS','GC']);ui.tab='subjects';render()});await tap('Settings for CARS');
chk('old list shows as none',(await p.inputValue('#ds-new'))==='0');
await type('ds-new','4');chk('a number takes it off the list',await ev(()=>deck('CARS').new===4&&offSubj().join()==='GC'));
// nothing left says so and offers practice
await ev(()=>{ui.deck=null;setting('CARS.new',0);ui.tab='today';render()});await p.click('.decks button:text-is("CARS")');
chk('nothing left is said',await ev(()=>!ui.quiz&&/Nothing left today in CARS/.test(document.querySelector('.decks').textContent)));
await tap('Practice 10 in CARS');chk('practice 10',await ev(()=>ui.quiz.ids.length>0&&ui.quiz.ids.every(i=>subjOf(byId(i))==='CARS')));
// endless folder, saved and resumed
await ev(()=>{ui.quiz=null;ui.tab='subjects';render()});
chk('stage line',await ev(()=>/New \d+ · Learning 0 · Relearning 0 · Young 1 · Mature 1 · Finished 0/.test(document.querySelector('[data-subj="BIO"] [data-stages]').textContent)));
await p.click('button:text-is("Endless: all of Behavioral")');await ev(()=>flush());await p.reload();await ready();await p.click('text=Resume');
chk('endless folder resumes',await ev(()=>{const Q=ui.quiz;moreEndless(Q);return Q.endless==='Behavioral'&&Q.title==='Endless: all of Behavioral'&&Q.ids.every(i=>['PSY','SOC'].includes(subjOf(byId(i))))}));
console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
