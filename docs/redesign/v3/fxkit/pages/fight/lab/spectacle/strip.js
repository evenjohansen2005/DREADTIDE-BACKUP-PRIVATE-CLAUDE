// node strip.js <a|b> <cond js returning true when to tap> <tapx> <tapy> <offsets ms list> <out prefix> [second cond;x;y]
const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const [which,cond,tx,ty,offs,out]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/spectacle/'+which+'/index.html?manual=1');await p.waitForTimeout(300);await p.evaluate(()=>{FX.mute=true});
let t=0;for(;t<60000;t+=1000/60){await p.evaluate(()=>SLICE.G.advance(1000/60));if(await p.evaluate("("+cond+")()"))break;}
console.log('cond at',Math.round(t));await p.mouse.click(+tx,+ty);let now=0,i=0;
for(const o of offs.split(',').map(Number)){await p.evaluate(ms=>SLICE.G.advance(ms),o-now);now=o;await p.screenshot({path:out+'_'+String(i++).padStart(2,'0')+'.png'});}
console.log('errors',JSON.stringify(errs),JSON.stringify(await p.evaluate(()=>({e:SLICE.G.errors,ph:SLICE.S.phase,log:SLICE.S.superLog,ans:SLICE.S.answerLog}))));await b.close();})();
