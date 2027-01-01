// Read the built-in questions out of index.html in batches, and put corrections back.
//   node tests/lib/bank.js split DIR [size]      writes DIR/batch-01.json, 02 ... (a passage is given once, then "samePassageAs")
//   node tests/lib/bank.js apply FILE.json ...   each file is [{"id":"r5oc18","ex":{"0":"new reason"},"why":"..."}]
// Only the named fields change. Nothing is written unless every correction is valid.
const fs=require('fs'),path=require('path'),FILE=path.join(__dirname,'..','..','index.html');
const load=async()=>{const {chromium}=require('playwright'),b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+FILE);await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded);const q=await p.evaluate(()=>SAMPLE);await b.close();return q};
const LETTER=/\b(?:choice|option|answer)s? \(?[A-E]\b|\b(?:previous|next) question\b/;
const STR='"(?:[^"\\\\]|\\\\.)*"';
function patch(text,fixes,byId){
  const lines=text.split('\n'),at=new Map();lines.forEach((l,i)=>{const m=/^\{.*?"id": ?"([^"]+)"/.exec(l);if(m)at.set(m[1],i)});const bad=[];let n=0;
  for(const f of fixes){const q=byId.get(f.id),i=at.get(f.id);if(!q||i==null){bad.push(f.id+': no such question');continue}
    for(const[k,v]of Object.entries(f)){if(k==='id')continue;
      if(!['ex','why','q','choices','answer'].includes(k)){bad.push(f.id+': cannot change '+k);continue}
      let now=v;if((k==='ex'||k==='choices')&&!Array.isArray(v)){now=[...q[k]];for(const[j,x]of Object.entries(v)){if(!(j in now)){bad.push(f.id+': no choice '+j);continue}now[j]=x}}
      const all=[].concat(now);
      if(k==='answer'?!(Number.isInteger(now)&&now>=0&&now<q.choices.length):all.some(x=>typeof x!=='string'||!x.trim()||/<\//.test(x))||Array.isArray(now)!==Array.isArray(q[k])||all.length!==[].concat(q[k]).length){bad.push(f.id+': bad '+k);continue}
      if(k!=='answer'&&all.some(x=>LETTER.test(x)&&!JSON.stringify(q).includes(x))){bad.push(f.id+': names a choice by letter or another question ('+k+')');continue}
      // quotes inside a JSON string are escaped, so "ex": can only be the field itself
      const l=lines[i],hit=[...l.matchAll(new RegExp('"'+k+'": ?('+STR+'|\\[(?:'+STR+'(?:, ?)?)*\\]|\\d+)','g'))];
      if(hit.length!==1||JSON.stringify(JSON.parse(hit[0][1]))!==JSON.stringify(q[k])){bad.push(f.id+': '+k+' not found as written');continue}
      if(JSON.stringify(now)!==JSON.stringify(q[k])){const m=hit[0],s=m.index+m[0].length-m[1].length;lines[i]=l.slice(0,s)+JSON.stringify(now)+l.slice(s+m[1].length);q[k]=now;n++}}}
  return{text:lines.join('\n'),bad,n};
}
module.exports={patch};
if(require.main===module)(async()=>{const[cmd,...a]=process.argv.slice(2),qs=await load();
  if(cmd==='split'){const size=+a[1]||70;fs.mkdirSync(a[0],{recursive:true});
    const first=new Map(),sets=[];for(const q of qs.filter(q=>!q.id.startsWith('r11')).sort((x,y)=>x.subj<y.subj?-1:x.subj>y.subj?1:0)){const s=q.passage&&first.get(q.passage);if(s)s.push(q);else{const n=[q];sets.push(n);if(q.passage)first.set(q.passage,n)}}
    let b=[],n=0;const out=()=>{if(b.length)fs.writeFileSync(path.join(a[0],'batch-'+String(++n).padStart(2,'0')+'.json'),'[\n'+b.map(x=>JSON.stringify(x)).join(',\n')+'\n]');b=[]};
    for(const s of sets){if(b.length&&b.length+s.length>size)out();s.forEach((q,i)=>b.push({id:q.id,subj:q.subj,topic:q.topic,...(q.passage&&(i?{samePassageAs:s[0].id}:{passage:q.passage})),...(q.fig&&(i&&JSON.stringify(q.fig)===JSON.stringify(s[0].fig)?{sameFigureAs:s[0].id}:{figure:q.fig})),q:q.q,choices:q.choices,answer:q.answer,why:q.why,ex:q.ex}))}out();
    console.log(sets.flat().length+' questions in '+n+' batches');
  }else if(cmd==='apply'){const fixes=a.flatMap(f=>JSON.parse(fs.readFileSync(f,'utf8'))),r=patch(fs.readFileSync(FILE,'utf8'),fixes,new Map(qs.map(q=>[q.id,q])));
    if(r.bad.length){console.log('Nothing written:\n'+r.bad.join('\n'));process.exit(1)}fs.writeFileSync(FILE,r.text);console.log(r.n+' fields changed in '+fixes.length+' questions');
  }else{console.log('split DIR [size] | apply FILE.json ...');process.exit(1)}
})();
