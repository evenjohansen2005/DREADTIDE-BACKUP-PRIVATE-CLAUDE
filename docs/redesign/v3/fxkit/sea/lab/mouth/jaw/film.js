// node film.js <mode: one|all> <out.png> <t0> <t1> <step> [cols] : the cat only, every <step> ms of the show, enlarged (crop of the stage)
const {chromium}=require('/opt/node-tools/node_modules/playwright');const {execFileSync}=require('child_process');
const [mode,out,t0,t1,st,cols]=[process.argv[2],process.argv[3],+process.argv[4],+process.argv[5],+process.argv[6],+(process.argv[7]||6)];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/mouth/jaw/real.html');await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(300);
if(mode==='one'){await p.click('.iv-card >> nth=5');await p.waitForTimeout(500);await p.click('.iv-sell');}else{await p.click('.iv-all');await p.waitForTimeout(150);if(await p.evaluate(()=>INVENTORY.test.state().guard))await p.click('.iv-all');}
const T=await p.evaluate(()=>INVENTORY.test.state().T);console.log(JSON.stringify(T));
const files=[],ts=[];for(let t=t0;t<=t1;t+=st){await p.evaluate(t=>INVENTORY.test.seek(t),t);await p.waitForTimeout(40);const f='/tmp/claude-0/s/856526756403/scratchpad/_m'+files.length+'.png';await p.screenshot({path:f,clip:{x:0,y:24,width:440,height:520}});files.push(f);ts.push(t);}
await b.close();
execFileSync('python3',['-c',`
import sys
from PIL import Image,ImageDraw
out=sys.argv[1];cols=int(sys.argv[2]);ts=sys.argv[3].split(',');fs=sys.argv[4:];w,h=440,520
rows=(len(fs)+cols-1)//cols;im=Image.new('RGB',(cols*w,rows*h),(2,4,12));d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    a=Image.open(f).convert('RGB').resize((w,h),Image.NEAREST);x,y=(i%cols)*w,(i//cols)*h;im.paste(a,(x,y));d.rectangle((x,y,x+60,y+14),fill=(0,0,0));d.text((x+3,y+2),ts[i]+' ms',fill=(255,255,255))
im.save(out)
`,out,String(cols),ts.join(','),...files]);})();
