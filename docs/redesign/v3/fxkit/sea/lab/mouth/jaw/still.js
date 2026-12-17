// node still.js <poses.json> <out.png> [cols] [scale] [crop x0,y0,x1,y1 in art px] : stills of drawCat(pose) side by side
const {chromium}=require('/opt/node-tools/node_modules/playwright');const {execFileSync}=require('child_process');const fs=require('fs');
const poses=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),out=process.argv[3],cols=+(process.argv[4]||4),sc=+(process.argv[5]||4),crop=process.argv[6]||'20,36,190,160';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/mouth/jaw/real.html');await p.waitForFunction(()=>window.READY,null,{timeout:20000});
const urls=await p.evaluate(ps=>ps.map(q=>{const c=INVENTORY.test.cat(q,1);const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const x=d.getContext('2d');x.fillStyle=q.bg||'#141C3C';x.fillRect(0,0,d.width,d.height);x.fillStyle='#3A2A22';x.fillRect(0,154,d.width,6);x.drawImage(c,0,0);return d.toDataURL()}),poses);
await b.close();const files=urls.map((u,i)=>{const f='/tmp/claude-0/s/856526756403/scratchpad/_s'+i+'.png';fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));return f});
execFileSync('python3',['-c',`
import sys
from PIL import Image
out,cols,sc,crop=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),[int(v) for v in sys.argv[4].split(',')];fs=sys.argv[5:]
w,h=(crop[2]-crop[0])*sc,(crop[3]-crop[1])*sc;rows=(len(fs)+cols-1)//cols;im=Image.new('RGB',(cols*(w+8)+8,rows*(h+8)+8),(2,4,12))
for i,f in enumerate(fs):
    a=Image.open(f).convert('RGB').crop(crop).resize((w,h),Image.NEAREST);im.paste(a,(8+(i%cols)*(w+8),8+(i//cols)*(h+8)))
im.save(out)
`,out,String(cols),String(sc),crop,...files]);})();
