// Round 1: practice exam log, exam review mode, AAMC categories.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);const out={};
out.cats=await p.evaluate(()=>[Object.keys(CATS).length,Object.keys(CATS).filter(c=>/^\d/.test(c)).length,Object.keys(TOPIC_CAT).filter(t=>!CATS[TOPIC_CAT[t]]).length,bank().filter(q=>q.section!=='CARS'&&!catOf(q)).length]);
await p.click('role=tab[name^="Exams"]');
// bad score rejected, good score saved
await p.fill('#esCP','140');await p.fill('#esCARS','125');await p.fill('#esBB','126');await p.fill('#esPS','127');await p.click('text=Save score');
out.bad=await p.evaluate(()=>[S.exams.length,document.body.innerText.includes('needs a whole score')]);
await p.fill('#esCP','124');await p.click('text=Save score');
out.ok=await p.evaluate(()=>[S.exams.length,S.exams[0].total]);
await p.fill('#esCP','126');await p.fill('#esCARS','126');await p.fill('#esBB','128');await p.fill('#esPS','129');await p.fill('#ed','2099-01-01');await p.click('text=Save score');
out.trend=await p.evaluate(()=>[S.exams.length,document.body.innerText.includes('+7 points')]);
// log a miss: needs q number and a takeaway or key
await p.click('text=Log miss');out.noN=await p.evaluate(()=>S.custom.length);
await p.selectOption('#rs','CP');out.catList=await p.evaluate(()=>[...document.querySelectorAll('#rc option')].map(o=>o.value).join(','));
await p.selectOption('#rc','5E');await p.selectOption('#rr','Misread');await p.fill('#rn','23');await p.fill('#rt','Delta G sign');await p.click('text=Log miss');
out.miss=await p.evaluate(()=>{const c=S.custom[0];return [S.custom.length,c.ext,c.exam,c.cat,c.section,c.fc,c.cause,c.q,document.querySelector('#rn').value===''||document.querySelector('#rn').value==='23'?'ok':'?']});
await p.fill('#rn','23');await p.fill('#rt','again');await p.click('text=Log miss');
out.dup=await p.evaluate(()=>[S.custom.length,document.body.innerText.includes('already logged')]);
out.logged=await p.evaluate(()=>document.body.innerText.includes('Misses logged: 1'));
// category appears in stats once reviewed; old backup without exams still loads
out.stats=await p.evaluate(()=>{startQuiz([S.custom[0].id],'T');const Q=ui.quiz;Q.picked=1;cardAnswer('g');ui.quiz=null;ui.tab='stats';render();return document.body.innerText.includes('By AAMC content category')&&document.body.innerText.includes('5E')});
out.old=await p.evaluate(()=>{const s=load({answers:{},exams:'x'});return [Array.isArray(s.exams),load({answers:{},exams:[{},{name:'a',date:'d',s:{},total:500}]}).exams.length]});
out.errs=errs;console.log(JSON.stringify(out));await b.close()})();
