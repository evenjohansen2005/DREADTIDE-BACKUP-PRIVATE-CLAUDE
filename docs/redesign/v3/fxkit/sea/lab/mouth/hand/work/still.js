// node still.js <poses.json> <out.png> [scale] [cols] : stills of drawCat(pose), side by side
const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');
const poses=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),out=process.argv[3],k=+(process.argv[4]||4),cols=+(process.argv[5]||poses.length);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/mouth/hand/real.html');await p.waitForFunction(()=>window.READY,null,{timeout:20000});
const url=await p.evaluate(([poses,k,cols])=>{var X0=16,X1=160,Y0=40,Y1=160,w=(X1-X0)*k,h=(Y1-Y0)*k,rows=Math.ceil(poses.length/cols),c=document.createElement('canvas');c.width=cols*w;c.height=rows*h;var x=c.getContext('2d');x.imageSmoothingEnabled=false;
 poses.forEach(function(ps,i){var ox=(i%cols)*w,oy=Math.floor(i/cols)*h;var sky=['#2A2F7A','#4A3A8E','#7A4496','#B8508A','#E86A6E','#FF9A56'];sky.forEach(function(s,j){x.fillStyle=s;x.fillRect(ox,oy+Math.round(h*.88*j/6),w,h)});x.fillStyle='#7C4F29';x.fillRect(ox,oy+(154-Y0)*k,w,h-(154-Y0)*k);x.fillStyle='#02040C';x.fillRect(ox+w-2,oy,2,h);
  var cv=INVENTORY.test.cat(ps,1);x.drawImage(cv,X0,Y0,X1-X0,Y1-Y0,ox,oy,w,h);});return c.toDataURL();},[poses,k,cols]);
fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));await b.close();})();
