// A Mac keeps saved progress under the app's identity, so changing either name strands it.
const b=require('../app/package.json').build;
console.log(JSON.stringify({appId:b.appId,productName:b.productName,errs:[]}));
process.exit(b.appId==='local.mcat.qbank'&&b.productName==='MCAT QBank'?0:1);
