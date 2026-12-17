// node strip.js <mode: one|all> <out.png> [query] : the sale as a film strip (the show's clock is frozen and stepped with INVENTORY.test.seek)
const {chromium}=require('/opt/node-tools/node_modules/playwright');const {execFileSync}=require('child_process');
const mode=process.argv[2]||'one',out=process.argv[3]||'eat_strip.png',qs=process.argv[4]||'';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/mouth/hand/real.html'+qs);await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(400);
if(mode==='one'){await p.click('.iv-card >> nth=5');await p.waitForTimeout(700);await p.screenshot({path:'_picked.png'});await p.click('.iv-sell');}
else{await p.click('.iv-all');await p.waitForTimeout(150);if(await p.evaluate(()=>INVENTORY.test.state().guard)){await p.screenshot({path:'_guard.png'});await p.click('.iv-all');}}
const T=await p.evaluate(()=>INVENTORY.test.state().T);console.log(JSON.stringify(T));
const ts=mode==='one'?[80,T.swell+90,T.swell+260,T.thr+200,T.thr+400,T.last-40,T.last+60,T.chomp+30,T.chomp+200,T.slurp+60,T.slurp+150,T.gulp+120,T.burp+60,T.burp+260,T.lick+60,T.lick+250]
 :[80,T.swell+260,T.thr+250,T.thr+700,T.thr+1300,T.thr+1900,T.last-60,T.last+60,T.chomp+30,T.chomp+220,T.slurp+150,T.gulp+120,T.burp+60,T.burp+300,T.lick+60,T.lick+280];
const files=[];for(let i=0;i<ts.length;i++){await p.evaluate(t=>INVENTORY.test.seek(t),ts[i]);await p.waitForTimeout(60);const f='_f'+String(i).padStart(2,'0')+'.png';await p.screenshot({path:f});files.push(f);}
await p.evaluate(()=>INVENTORY.test.seek(99999));await p.waitForTimeout(100);await p.screenshot({path:'_after_'+mode+'.png'});
console.log(await p.evaluate(()=>JSON.stringify([INVENTORY.test.state(),SOLD.map(a=>a.length),WALLET,API.bag.length,SNDS.join(' ')])));
await b.close();
execFileSync('python3',['-c',`
import sys
from PIL import Image,ImageDraw
fs=sys.argv[2:];ts=sys.argv[1].split(',');cols=4;w,h=640,360
rows=(len(fs)+cols-1)//cols;im=Image.new('RGB',(cols*w,rows*h),(2,4,12));d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    a=Image.open(f).convert('RGB').resize((w,h),Image.NEAREST);x,y=(i%cols)*w,(i//cols)*h;im.paste(a,(x,y));d.rectangle((x,y,x+92,y+18),fill=(0,0,0));d.text((x+4,y+4),ts[i]+' ms',fill=(255,255,255))
im.save('${out}')
`,ts.map(t=>Math.round(t)).join(','),...files]);})();
