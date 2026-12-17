const {chromium}=require('/opt/node-tools/node_modules/playwright');
const poses=[{},{blink:1},{happy:1,lick:.4,fat:5},{sad:1,look:[.6,1]},{pup:1,mo:.6,drool:.5,hy:-1},{wide:1,pup:1,sq:1.4,mo:.5},{cheek:1,blink:1},{mo:1,hy:-3,wide:1,sq:-1,fat:9},{wag:3,ear:-2,sq:.34,look:[1,0]}];
(async()=>{const b=await chromium.launch();const out=[];for(const h of ['real.html','real_orig.html']){const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/mouth/hand/'+h);await p.waitForFunction(()=>window.READY);
out.push(await p.evaluate(ps=>ps.map(q=>INVENTORY.test.cat(q,1).toDataURL().length+':'+INVENTORY.test.cat(q,1).toDataURL().slice(-60)),poses));}
console.log(out[0].map((v,i)=>v===out[1][i]?'same':'DIFF').join(' '));await b.close();})();
