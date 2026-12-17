const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const [,, url,out,w,h,wait]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w||1280,height:+h||720}});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(url);await p.waitForTimeout(+wait||400);await p.screenshot({path:out});console.log('errors',JSON.stringify(errs));await b.close();})();
