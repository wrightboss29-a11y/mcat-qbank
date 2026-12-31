const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+require('path').join(__dirname,'..','index.html'));await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);
await p.click('role=tab[name^="Practice"]');await p.selectOption('#pn','5');await p.check('#ptm');
await p.click('text=Start practice');
await p.keyboard.press('1');await p.keyboard.press('Enter');
const mid=await p.evaluate(()=>[ui.quiz.i,!!document.querySelector('.verdict'),document.querySelector('#timer').textContent,!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Back'))]);
for(let i=0;i<4;i++){await p.keyboard.press('2');await p.keyboard.press('Enter')}
const end=await p.evaluate(()=>[document.body.innerText.includes('Timed block complete'),document.querySelectorAll('.item').length]);
await p.click('text=/^Back to /');
// untimed: retire
await p.click('role=tab[name^="Practice"]');await p.uncheck('#ptm');await p.click('text=Start practice');
await p.keyboard.press('1');await p.keyboard.press('s');await p.keyboard.press('Enter');await p.click('text=Never show again');
const r=await p.evaluate(()=>{const id=ui.quiz.ids[0];return [ans(id).fin,document.body.innerText.includes('will not come back')]});
// timeout path
await p.evaluate(()=>{ui.quiz.timed=true;ui.quiz.deadline=Date.now()+1500;ui.quiz.i=1;ui.quiz.done=false;render()});
await p.waitForTimeout(2600);
const to=await p.evaluate(()=>document.body.innerText.includes('complete'));
console.log(JSON.stringify({mid,end,r,to,errs}));await b.close()})();
