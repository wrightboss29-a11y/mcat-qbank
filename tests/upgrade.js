// Your data must survive every new version. These are real saves made by older releases (tests/fixtures).
// When a release changes what is saved, add a save from the release before it.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const fx=path.join(__dirname,'fixtures'),url=require('./lib/serve');
(async()=>{const fail=[],errs=[];
for(const f of fs.readdirSync(fx).filter(f=>/^save-.*\.json$/.test(f))){
  const store=JSON.parse(fs.readFileSync(path.join(fx,f))),old=JSON.parse(store.mcatqb);
  const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>errs.push(f+' '+e));
  const chk=(n,c)=>{if(!c)fail.push(f+': '+n)},ready=()=>p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
  await p.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');for(const[k,v]of Object.entries(s))if(v)localStorage.setItem(k,v)}},store);
  await p.goto(url);await ready();
  for(const when of['first open','after reload']){
    const now=await p.evaluate(()=>JSON.parse(JSON.stringify(S)));
    for(const k of['answers','notes','flags','tags','susp','bury','log','opt','exams','cars','focus','exam','perDay','hist'])
      chk(when+' '+k,JSON.stringify(now[k])===JSON.stringify(old[k]));
    chk(when+' settings',JSON.stringify(now.prefs)===JSON.stringify(old.prefs||{}));
    chk(when+' own questions',old.custom.every(q=>now.custom.some(c=>c.id===q.id&&c.q===q.q&&JSON.stringify(c.choices)===JSON.stringify(q.choices))));
    chk(when+' every answered question still exists',await p.evaluate(()=>Object.keys(S.answers).every(id=>byId(id))));
    if(when==='first open'){
      chk('safety copy before the update',await p.evaluate(()=>autoBaks().some(x=>x.kind==='safety'&&/before update/.test(x.why)&&x.n>0)));
      chk('says what came across: '+await p.evaluate(()=>ui.msg),await p.evaluate(()=>{const t=document.querySelector('#app').innerText;return t.includes('Everything came across: '+Object.keys(S.answers).length+' studied question')&&t.includes(S.custom.length+' questions of your own')}));
      await p.waitForTimeout(300);await p.reload();await ready();{const m=await p.evaluate(()=>ui.msg);chk('and only once: '+m,!m)}}
  }
  await p.click('button:has-text("Resume")');
  const was=JSON.parse(store.mcatqb_quiz).Q;
  chk('unfinished session resumes',await p.evaluate(w=>ui.quiz&&ui.quiz.i===w.i&&ui.quiz.ids.join()===w.ids.join(),was));
  await b.close();
}
// Progress is filed by question id, so an id may never disappear or be used twice.
const b=await chromium.launch(),p=await b.newPage();await p.goto(url);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
const ids=await p.evaluate(()=>SAMPLE.map(q=>q.id)),have=new Set(ids);
const gone=fs.readFileSync(path.join(fx,'question-ids.txt'),'utf8').split('\n').filter(i=>i&&!have.has(i));
if(gone.length)fail.push('question ids removed: '+gone.slice(0,5));if(have.size!==ids.length)fail.push('duplicate question id');
await b.close();console.log(JSON.stringify({fail,errs}));process.exit(fail.length||errs.length?1:0)})();
