// Question-bank import: CSV/TSV/JSON files, quoting, reasons for skipped rows, named banks.
const fs=require('fs'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file:///home/user/mcat-qbank/index.html');await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);await p.waitForTimeout(300);const out={};
const dir='/tmp/claude-0/-home-user/7806a5ca-ec26-5f86-9993-2a4fde89c3ad/scratchpad/';
fs.writeFileSync(dir+'a.csv','﻿Section,Topic,Category,Passage,Question,A,B,C,D,Answer,Explanation\r\nBio/Biochem,Enzymes,1A,"Passage line one\nline two, with comma",Q one?,"yes, really",no,maybe,never,A,"Because ""quotes"" and, commas"\r\nChem/Phys,Circuits,4C,,Q two?,1,2,3,4,3,third\r\nBB,x,,,Bad row?,only,,,,B,no\r\nBB,x,,,Q one?,a,b,c,d,A,dup\r\nCARS,,CW,,Q five?,a,b,c,d,d,ok\r\n');
fs.writeFileSync(dir+'b.tsv','question\tchoices\tanswer\twhy\tsection\tbank\nTab q?\tred | green | blue\tgreen\tbecause\tPS\tMy UWorld notes\n');
fs.writeFileSync(dir+'c.json',JSON.stringify([{q:'Json q?',choices:['a','b'],answer:1,why:'w',section:'PS',topic:'t'},{q:'No answer?',choices:['a','b'],answer:5}]));
await p.click('role=tab[name^="Bank"]');
await p.setInputFiles('#bf',[dir+'a.csv']);await p.waitForFunction(()=>ui.msg&&ui.msg.includes('a.csv'));
out.csv=await p.evaluate(()=>{const c=S.custom;const q1=c.find(x=>x.q==='Q one?'),q2=c.find(x=>x.q==='Q two?'),q5=c.find(x=>x.q==='Q five?');
  return [c.length,q1.choices[0],q1.answer,q1.why,q1.passage,q1.section,q1.cat,q1.pack,q2.answer,q2.section,q5.answer,q5.section,q5.cat,ui.msg]});
await p.setInputFiles('#bf',[dir+'b.tsv',dir+'c.json']);await p.waitForFunction(()=>ui.msg&&ui.msg.includes('c.json'));
out.multi=await p.evaluate(()=>{const t=S.custom.find(x=>x.q==='Tab q?'),j=S.custom.find(x=>x.q==='Json q?');return [S.custom.length,t.answer,t.pack,j.pack,ui.msg.split('\n').length,/item 2: the correct answer/.test(ui.msg)]});
// named bank via the name box; the flashcard/TSV path still works
await p.fill('#bn','Prep book 1');await p.setInputFiles('#bf',[dir+'c.json']);await p.waitForFunction(()=>ui.msg.includes('already in your bank'));
out.dup=await p.evaluate(()=>ui.msg);
out.banks=await p.evaluate(()=>[...document.querySelectorAll('.item b')].map(e=>e.textContent));
// remove a bank (two clicks) deletes its questions and progress
await p.evaluate(()=>{const id=S.custom.find(x=>x.pack==='a').id;S.answers[id]={ivl:1,right:1,wrong:0,ms:0,due:0,ease:2.5};});
await p.click('role=button[name="Remove bank a"]');out.first=await p.evaluate(()=>S.custom.length);
await p.click('role=button[name^="Remove bank a"]');
out.removed=await p.evaluate(()=>[S.custom.some(x=>x.pack==='a'),S.custom.length,Object.keys(S.answers).length]);
out.junk=await p.evaluate(()=>[importText('hello world'),importText('question\nonly header'),importText('[1,2]')]);
out.errs=errs;console.log(JSON.stringify(out));await b.close()})();
