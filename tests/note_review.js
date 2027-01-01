// Reviewing your own notes on a growing schedule, and the retired 1.11.0 questions (ids r11...).
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),url=require('./lib/serve');
(async()=>{const b=await chromium.launch(),errs=[],fail=[];const chk=(n,c)=>{if(!c)fail.push(n)};
const open=async seed=>{const p=await (await b.newContext()).newPage();p.on('pageerror',e=>errs.push(String(e)));
  if(seed)await p.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');for(const[k,v]of Object.entries(s))localStorage.setItem(k,v)}},seed);
  await p.goto(url);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);return p};
let p=await open(),ev=(f,a)=>p.evaluate(f,a);

// ---------- retired questions
chk('untouched retired questions are nowhere',await ev(()=>{const r=SAMPLE.filter(q=>q.id.startsWith('r11'));return r.length===385&&bank().length===SAMPLE.length-385&&!bank().some(q=>q.id.startsWith('r11'))&&!live().some(q=>q.id.startsWith('r11'))
  &&!todayQueue().some(id=>id.startsWith('r11'))&&r.every(q=>byId(q.id))&&JSON.parse(window.__full()).questions.length===bank().length}));
chk('each way of touching one keeps it',await ev(()=>{const r=SAMPLE.filter(q=>q.id.startsWith('r11')).map(q=>q.id);grade(byId(r[0]),true,900,'s');S.notes[r[1]]='n';S.flags[r[2]]=true;S.tags[r[3]]=['x'];S.susp[r[4]]=true;S.bury[r[5]]=day()-3;S.hist.push([1,r[6],1,1,'s',1,0]);
  const have=new Set(bank().map(q=>q.id));return r.slice(0,7).every(id=>have.has(id))&&!have.has(r[7])&&have.size===SAMPLE.length-385+7}));
chk('and letting go hides it again',await ev(()=>{const id=SAMPLE.filter(q=>q.id.startsWith('r11'))[2].id;delete S.flags[id];return !bank().some(q=>q.id===id)&&!!byId(id)}));
chk('an import cannot take a retired id',await ev(()=>{const q=SAMPLE.filter(x=>x.id.startsWith('r11'))[20];importText(JSON.stringify([{...q,q:'A different question entirely?'}]));return !S.custom.some(c=>c.id===q.id)}));

// ---------- an upgrade from 1.11.0, with retired questions studied and a session parked on untouched ones
{const store=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','save-1.11.0.json'))),S0=JSON.parse(store.mcatqb),Z=JSON.parse(store.mcatqb_quiz);
  S0.notes.r11cars023='kept note';S0.flags.r11cars024=true;Z.Q.ids=['r11cars023','r11cars025'];Z.Q.res=[];Z.Q.i=0;Z.Q.done=false;Z.Q.orders={};Z.Q.picked=null;delete Z.Q.undo;
  p=await open({mcatqb:JSON.stringify(S0),mcatqb_quiz:JSON.stringify(Z)});
  chk('touched ones stay after the upgrade',await ev(()=>{const have=new Set(bank().map(q=>q.id));return have.has('r11cars023')&&have.has('r11cars024')&&!have.has('r11cars025')&&S.notes.r11cars023==='kept note'}));
  chk('a parked session keeps its questions',await ev(()=>pendingQ&&pendingQ.Q.ids.join()==='r11cars023,r11cars025'));}

console.log(JSON.stringify({fail,errs}));await b.close();process.exit(fail.length||errs.length?1:0)})();
