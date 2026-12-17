// node closeup.js : closeup.png = eight key frames of the sale (cute, anticipation, the grin, fully open, fish inside, chomp, chew, back to cute), the cat only, 8 screen px per art px
const {chromium}=require('/opt/node-tools/node_modules/playwright');const {execFileSync}=require('child_process');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/mouth/jaw/real.html');await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(300);
const clip={x:0,y:0,width:520,height:500},fs=[];const shot=async()=>{const f='/tmp/claude-0/s/856526756403/scratchpad/_c'+fs.length+'.png';await p.screenshot({path:f,clip});fs.push(f)};
await p.click('.iv-card >> nth=5');await p.waitForTimeout(500);await p.evaluate(()=>INVENTORY.test.seek(0));await shot();await p.evaluate(()=>INVENTORY.test.play());await p.click('.iv-sell');
const T=await p.evaluate(()=>INVENTORY.test.state().T);
for(const t of [T.swell*.55,T.swell-15,T.thr+280,T.last-50,T.chomp+125,T.chomp+250,T.lick+300]){await p.evaluate(t=>INVENTORY.test.seek(t),t);await p.waitForTimeout(60);await shot();}
await b.close();
execFileSync('python3',['-c',`
import sys
from PIL import Image
fs=sys.argv[1:];w,h=1040,1000;im=Image.new('RGB',(4*w+40,2*h+24),(2,4,12))
for i,f in enumerate(fs): im.paste(Image.open(f).convert('RGB').resize((w,h),Image.NEAREST),(8+(i%4)*(w+8),8+(i//4)*(h+8)))
im.save('closeup.png')
`,...fs]);})();
