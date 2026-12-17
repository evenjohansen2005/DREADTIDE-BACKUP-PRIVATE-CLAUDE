const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));const ids=(process.argv[2]||'ABCDEFGH').split('');
for(const v of ids){await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/bait/variants.html?v='+v);await p.waitForFunction(()=>window.READY);await p.waitForTimeout(150);await p.screenshot({path:'v_'+v+'.png'});
 const s=await p.evaluate(()=>{const o=[];document.querySelectorAll('#stage *').forEach(e=>{if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){const f=parseFloat(getComputedStyle(e).fontSize);if(f<20)o.push(f+':'+e.textContent.slice(0,20))}});return o});if(s.length)console.log(v,'SMALL',s)}
if(!process.argv[2]){const pg=await b.newPage({viewport:{width:2560,height:2880}});await pg.setContent('<body style="margin:0;background:#000">'+ids.map(v=>'<img src="http://127.0.0.1:8765/fxkit/sea/lab/bait/v_'+v+'.png" style="width:1280px;height:720px;display:block;float:left">').join('')+'</body>');await pg.waitForTimeout(800);await pg.screenshot({path:'variants.png'});}
await b.close()})();
