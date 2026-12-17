// node sheet.js out.png cols cellW file1 file2 ... : contact sheet (no captions)
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const [out,cols,cw]=[process.argv[2],+process.argv[3],+process.argv[4]]; const files=process.argv.slice(5);
const imgs=files.map(f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64'));
const b=await chromium.launch(); const p=await b.newPage();
await p.setContent('<body style="margin:0;background:#000"><canvas id=c></canvas></body>');
const buf=await p.evaluate(async({imgs,cols,cw})=>{ const els=await Promise.all(imgs.map(s=>new Promise(r=>{const i=new Image(); i.onload=()=>r(i); i.src=s;})));
 const ch=Math.round(cw*els[0].height/els[0].width), rows=Math.ceil(els.length/cols), c=document.getElementById('c'); c.width=cols*cw+(cols+1)*6; c.height=rows*ch+(rows+1)*6; const g=c.getContext('2d'); g.fillStyle='#111'; g.fillRect(0,0,c.width,c.height);
 els.forEach((im,i)=>g.drawImage(im,6+(i%cols)*(cw+6),6+Math.floor(i/cols)*(ch+6),cw,ch)); return c.toDataURL('image/png'); },{imgs,cols,cw});
fs.writeFileSync(out, Buffer.from(buf.split(',')[1],'base64')); await b.close(); })();
