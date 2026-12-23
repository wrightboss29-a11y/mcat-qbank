const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.click('role=tab[name^="Practice"]');
const label=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>/simulation|Chem\/Phys \(/.test(b.textContent)).map(b=>b.textContent));
await p.click('button:has-text("Chem/Phys (")');
const n=await p.evaluate(()=>ui.quiz.ids.length);
await p.keyboard.press('2');await p.keyboard.press('ArrowRight');await p.keyboard.press('f');await p.keyboard.press('ArrowLeft');
const keys=await p.evaluate(()=>[ui.quiz.i,Object.keys(ui.quiz.picks).length,Object.keys(ui.quiz.flags).length]);await p.keyboard.press('2');
// answer first two, flag third, skip rest
await p.locator('.choice').first().click();await p.click('text=Next →');
await p.locator('.choice').nth(1).click();await p.click('text=Next →');
await p.click('text=Flag for review');
const noGrade=await p.evaluate(()=>[Object.keys(S.answers).length,S.hist.length,!!document.querySelector('.verdict')]);
await p.click('text=Review all');
const rev=await p.evaluate(()=>document.body.innerText.match(/\d+ of \d+ answered · \d+ unanswered · \d+ flagged/)[0]);
await p.click('button[aria-label^="Question 1,"]');
const back=await p.evaluate(()=>[ui.quiz.i,ui.quiz.review]);
await p.click('text=Review all');
await p.click('text=Finish and grade');const still=await p.evaluate(()=>!!ui.quiz.sim&&ui.quiz.i<ui.quiz.ids.length);
await p.click('text=Really finish and grade?');
const end=await p.evaluate(()=>[document.body.innerText.includes('simulation complete'),Object.keys(S.answers).length,S.hist.length,document.body.innerText.includes('Unanswered'),ui.quiz.res.length]);
// timeout path
await p.click('text=Back to Today');await p.click('role=tab[name^="Practice"]');await p.click('button:has-text("Psych/Soc (")');
await p.evaluate(()=>{ui.quiz.deadline=Date.now()+1500});
await p.waitForTimeout(2800);
const to=await p.evaluate(()=>document.body.innerText.includes('simulation complete'));
// too-few-questions message
await p.click('text=Back to Today');await p.evaluate(()=>{SAMPLE.length=0;render()});await p.click('role=tab[name^="Practice"]');await p.click('button:has-text("CARS (")');
const few=await p.evaluate(()=>[!!ui.quiz,document.body.innerText.includes('needs at least 8')]);
console.log(JSON.stringify({keys,label,n,noGrade,rev,back,still,end,to,few,errs}));await b.close()})();
