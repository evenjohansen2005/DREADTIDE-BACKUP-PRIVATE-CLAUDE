// node work/closeup.js : closeup.png = six key frames of the sale, only the cat (the page behind it is hidden), enlarged
const {chromium}=require('/opt/node-tools/node_modules/playwright');const {execFileSync}=require('child_process');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/mouth/hand/real.html');await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(300);
await p.addStyleTag({content:'.iv-sheet{opacity:0}.iv-root{background:#2A2F6A!important}#stage{background:#2A2F6A!important}'});
const clip={x:0,y:20,width:640,height:680},fs=[];
async function shot(t){if(t!=null){await p.evaluate(t=>INVENTORY.test.seek(t),t);}await p.waitForTimeout(60);const f='work/_k'+fs.length+'.png';await p.screenshot({path:f,clip});fs.push(f);}
await p.evaluate(()=>INVENTORY.test.seek(0));await shot(null);
await p.evaluate(()=>INVENTORY.test.play());await p.click('.iv-card >> nth=5',{force:true});await p.waitForTimeout(200);await p.click('.iv-sell',{force:true});
const T=await p.evaluate(()=>INVENTORY.test.state().T);
for(const t of [T.swell-50,T.thr+380,T.last-25,T.chomp+150,T.lick+200])await shot(t);
await b.close();
execFileSync('python3',['-c',`
import sys
from PIL import Image
fs=sys.argv[1:];k=1.5;a=Image.open(fs[0]);w,h=int(a.width*k),int(a.height*k);im=Image.new('RGB',(3*w+8,2*h+4),(2,4,12))
for i,f in enumerate(fs): im.paste(Image.open(f).convert('RGB').resize((w,h),Image.NEAREST),((i%3)*(w+4),(i//3)*(h+4)))
im.save('closeup.png')
`,...fs]);})();
