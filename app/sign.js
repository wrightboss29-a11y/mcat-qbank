// macOS calls a downloaded app with no signature "damaged". This seals it with a free ("ad-hoc") signature.
// Off a Mac it needs rcodesign: cargo install apple-codesign
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
exports.default=async ctx=>{
  const app=path.join(ctx.appOutDir,ctx.packager.appInfo.productFilename+'.app');
  if(process.platform==='darwin')execFileSync('codesign',['--force','--deep','--sign','-',app],{stdio:'inherit'});
  else execFileSync(process.env.RCODESIGN||'rcodesign',['sign',app],{stdio:'inherit'});
  if(!fs.existsSync(path.join(app,'Contents/_CodeSignature/CodeResources')))throw new Error('the app is not signed: '+app);
};
