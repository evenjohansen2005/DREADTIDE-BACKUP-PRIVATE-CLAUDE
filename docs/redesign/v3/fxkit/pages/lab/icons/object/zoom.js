const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();await pg.goto('http://127.0.0.1:8765/fxkit/pages/lab/icons/object/index.html' /* usage: node zoom.js A|B id,id:off,... out.png */);
const [dir,ids]=[process.argv[2],process.argv[3].split(',')];
const d=await pg.evaluate(([dir,ids])=>{const s=8,n=ids.length,c=document.createElement('canvas');c.width=Math.min(n,6)*(22*s+8);c.height=Math.ceil(n/6)*(22*s+8);const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#8A5A33';x.fillRect(0,0,c.width,c.height);
ids.forEach((id,i)=>{const [a,v]=id.split(':');x.drawImage(ICONS.draw(dir,a,v),(i%6)*(22*s+8),Math.floor(i/6)*(22*s+8),22*s,22*s)});return c.toDataURL()},[dir,ids]);
fs.writeFileSync(process.argv[4],Buffer.from(d.split(',')[1],'base64'));await b.close()})();
