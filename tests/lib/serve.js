// The address of the app served over http, for tests that reload. Chromium can hand a reloaded file:// page an
// empty storage when the computer is busy; a served page, like the hosted copy, never does.
const http=require('http'),fs=require('fs'),path=require('path'),port=10000+process.pid%22000,page=fs.readFileSync(path.join(__dirname,'..','..','index.html'));
http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(page)}).listen(port,'127.0.0.1').unref();
module.exports='http://127.0.0.1:'+port+'/';
