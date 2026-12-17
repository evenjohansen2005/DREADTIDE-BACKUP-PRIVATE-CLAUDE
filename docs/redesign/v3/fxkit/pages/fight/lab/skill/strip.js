/* film strip: node strip.js a "21.0,21.2,..." out.png [crop x y w h]  (frozen time through test.seek, robot hands = perfect) */
const {chromium}=require('/opt/node-tools/node_modules/playwright');const {execFileSync}=require('child_process');
(async()=>{const [,,m,ts,out,cx,cy,cw,ch,cols,scale]=process.argv;const times=ts.split(',').map(Number);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/skill/'+m+'/index.html');await p.waitForTimeout(300);const files=[];
for(const t of times){await p.evaluate(t=>PAGE_FIGHT.test.seek(t,'perfect'),t);const f=`shots/strip_${m}_${t}.png`;await p.screenshot({path:f,clip:{x:+cx||0,y:+cy||0,width:+cw||1280,height:+ch||720}});files.push(f);}
execFileSync('python3',['montage.py',out,cols||'4',scale||'1',...files]);console.log('errors',JSON.stringify(errs));await b.close();})();
