// A Mac keeps saved progress under the app's identity, so changing either name strands it.
const b=require('../app/package.json').build;
console.log(JSON.stringify({appId:b.appId,productName:b.productName,errs:[]}));
// The version shown in the app (and used to copy data before an update) must match the package.
const v=require('../app/package.json').version,inApp=(require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').match(/const VERSION='([^']+)'/)||[])[1];
process.exit(b.appId==='local.mcat.qbank'&&b.productName==='MCAT QBank'&&v===inApp?0:1);
