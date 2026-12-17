(function(){
var L=LOG,el=L.el,V=window.LOGV={},Z=L.Z,FIN=L.FIN;
function sheet(){var st=document.getElementById('stage'),s=el('div','px abs','left:20px;top:14px;width:1240px;height:692px');st.appendChild(s);var i=el('div','in');s.appendChild(i);return i}
function head(root,light){var t=L.total();
 root.appendChild(el('div','abs ol','left:30px;top:20px;font-size:52px;color:#FFC440','THE LOG'));
 var m=el('div','abs','left:230px;top:16px;height:64px;display:flex;align-items:center;gap:16px');root.appendChild(m);
 m.innerHTML='<div style="font-size:44px" class="ol">'+t.pct+'%</div><div><div style="font-size:24px;margin-bottom:4px" class="'+(light?'':'grey')+'">'+t.n+' OF '+t.of+' KINDS</div><div style="width:250px;height:20px;background:#05070F;padding:4px"><div style="width:'+t.pct+'%;height:100%;background:#FFC440"></div></div></div>'+
 '<div class="pxd" style="height:60px;margin-left:14px"><div class="in c nw" style="padding:0 18px;position:relative;inset:auto;margin:-18px;height:60px;font-size:28px">TOTAL BONUS&nbsp;<span class="grn">+10% BELI</span></div></div>';
 var x=el('div','pxr abs','right:22px;top:16px;width:64px;height:64px','<div class="in c" style="font-size:38px">X</div>');root.appendChild(x);
 var b=el('div','abs','left:24px;top:94px;width:1192px;height:578px');root.appendChild(b);return b}
function claimBtn(z,fin,w,h){var done=L.done(z,fin),cl=L.claimed[z.i+fin];
 return '<div class="'+(cl?'':done?'pxb glow':'pxo')+'" style="width:'+w+'px;height:'+h+'px;position:relative;flex:none"><div class="in c ol2" style="font-size:'+(cl?28:36)+'px;color:'+(cl?'#7CF29A':done?'#fff':'#7E8FB3')+';text-shadow:'+(done&&!cl?'':'none')+'">'+(cl?'CLAIMED':done?'CLAIM!':'CLAIM')+'</div></div>'}
function left(z,fin){var m=z.kinds.length-L.cnt(z,fin);return m}
function card(sp,fin,w,h,o){o=o||{};var own=L.owns(sp,fin),lg=L.log[sp.id],d=el('div','pxd','width:'+w+'px;height:'+h+'px;position:relative;flex:none'),i=el('div','in');d.appendChild(i);
 var bx=el('div','abs c','left:8px;right:8px;top:'+(o.top||30)+'px;bottom:36px');bx.appendChild(L.spr(sp,own?fin:(lg&&fin!=='normal'?'#2A3A70':'#1C2A55'),w-34,h-(o.top||30)-44));i.appendChild(bx);
 i.appendChild(el('div','abs nw','left:10px;right:10px;bottom:8px;font-size:'+(o.fs||24)+'px;overflow:hidden;text-overflow:ellipsis;text-align:center;color:'+(own?'#fff':'#5E6E98'),own||(lg&&fin!=='normal')?sp.name.toUpperCase():'???'));
 if(own&&!o.noct)i.appendChild(el('div','abs grey','left:10px;top:7px;font-size:22px','x'+lg.n+' · '+L.kg(lg.best)));
 if(own){d.style.borderImageSource=L.frame({line:'#05070F',trim:fin==='normal'?L.TIERC[sp.tier]:L.fin(fin).c,hi:'#24336A',face:'#131C40',lo:'#0A1024'})}
 return d}
V._card=card;V._sheet=sheet;V._head=head;V._claim=claimBtn;

// ---------- A: zone tabs on the left + grid
V.A=function(){var r=sheet(),b=head(r),sel=Z[1],fin='normal';
 var rail=el('div','abs','left:0;top:0;width:300px;height:578px;display:flex;flex-direction:column;gap:2px');b.appendChild(rail);
 Z.forEach(function(z){var n=L.cnt(z),on=z===sel,d=el('div','abs','position:relative;height:56px;background:'+(on?'#24336A':'#0B1330')+';border-left:10px solid '+(z.reached?z.c:'#26315C')+';display:flex;align-items:center;padding:0 12px;font-size:28px;'+(on?'outline:4px solid #FFC440;outline-offset:-4px;':''));
  d.innerHTML=z.reached?'<span style="color:'+z.c+'">'+z.n+'</span><span style="margin-left:auto;color:'+(L.done(z)?'#7CF29A':'#fff')+'">'+(L.done(z)?'DONE':n+'/'+z.kinds.length)+'</span>':'<span class="dim">???</span><span class="dim" style="margin-left:auto">LOCKED</span>';rail.appendChild(d)});
 var p=el('div','abs','left:320px;top:0;width:872px;height:578px');b.appendChild(p);
 var m=left(sel,fin);
 p.innerHTML='<div style="display:flex;align-items:center;gap:20px;height:60px"><div class="ol" style="font-size:56px;color:'+sel.c+'">'+L.the(sel)+'</div>'+L.pips(sel,fin)+'<div style="font-size:32px">'+L.cnt(sel,fin)+' OF '+sel.kinds.length+'</div></div>'+
 '<div class="pxd" style="height:92px;margin-top:10px;position:relative"><div class="in" style="display:flex;align-items:center;gap:18px;padding:0 14px 0 22px"><div><div style="font-size:38px;color:#FFE27A">'+(m?m+' MORE TO GO!':'SET COMPLETE!')+'</div><div style="font-size:28px;margin-top:4px">REWARD: <span class="grn">'+L.rew(sel,fin)+'</span></div></div><div style="margin-left:auto">'+claimBtn(sel,fin,200,68)+'</div></div></div>'+
 '<div id="ft" style="display:flex;gap:6px;margin-top:10px"></div><div id="g" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"></div>';
 FIN.forEach(function(f,i){var n=L.cnt(sel,f.id),lock=i>0&&!L.done(sel,FIN[i-1].id),t=el('div','','flex:1;height:60px;background:'+(f.id===fin?'#24336A':'#0B1330')+';display:flex;align-items:center;gap:8px;padding:0 8px;font-size:24px;'+(f.id===fin?'outline:4px solid #FFC440;outline-offset:-4px':''));
  t.appendChild(L.medal(f.id,L.done(sel,f.id)?2:n?1:0,3));t.insertAdjacentHTML('beforeend','<div><div style="color:'+f.c+'">'+f.n+'</div><div class="grey">'+n+'/'+sel.kinds.length+'</div></div>');p.querySelector('#ft').appendChild(t)});
 sel.kinds.forEach(function(sp){p.querySelector('#g').appendChild(card(sp,fin,211,160))});
};

// ---------- B: a sea chart, each zone a region with a progress ring
V.B=function(){var r=sheet(),b=head(r),sel=Z[1];
 var map=el('div','abs','left:0;top:0;width:800px;height:578px;background:#0A1838;outline:4px solid #05070F;overflow:hidden');b.appendChild(map);
 var cv=document.createElement('canvas');cv.width=200;cv.height=145;cv.style.cssText='width:800px;height:580px;position:absolute';map.appendChild(cv);var x=cv.getContext('2d');
 var pos=[[30,24],[78,18],[128,26],[170,44],[140,74],[92,66],[44,76],[36,116],[90,118],[150,120]];
 for(var Y=0;Y<145;Y++){x.fillStyle='rgb('+Math.round(14-Y*.06)+','+Math.round(40-Y*.2)+','+Math.round(90-Y*.4)+')';x.fillRect(0,Y,200,1)}
 x.fillStyle='rgba(255,255,255,.05)';for(var i=0;i<200;i+=20)x.fillRect(i,0,1,145);for(i=0;i<145;i+=20)x.fillRect(0,i,200,1);
 for(i=0;i<9;i++){var a=pos[i],c=pos[i+1],n=Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/4);for(var k=1;k<n;k++){x.fillStyle=Z[i+1].reached?'#FFE27A':'#33406E';x.fillRect(Math.round(a[0]+(c[0]-a[0])*k/n),Math.round(a[1]+(c[1]-a[1])*k/n),1,1)}}
 Z.forEach(function(z,i){var n=L.cnt(z),pc=n/z.kinds.length,X=pos[i][0]*4,Y=pos[i][1]*4,on=z===sel;
  var d=el('div','abs c','left:'+(X-46)+'px;top:'+(Y-46)+'px;width:92px;height:92px;border-radius:50%;background:conic-gradient('+(z.reached?z.c:'#26315C')+' '+(pc*360)+'deg,#05070F 0);'+(on?'outline:4px solid #FFC440;outline-offset:4px':''));
  d.innerHTML='<div class="c" style="width:68px;height:68px;border-radius:50%;background:#0B1330;font-size:28px;color:'+(z.reached?'#fff':'#5E6E98')+'">'+(z.reached?(L.done(z)?'<span class="grn">DONE</span>':n+'/'+z.kinds.length):'?')+'</div>';map.appendChild(d);
  map.appendChild(el('div','abs ol2 nw','left:'+(X-100)+'px;width:200px;text-align:center;top:'+(Y+50)+'px;font-size:26px;color:'+(z.reached?z.c:'#5E6E98'),z.reached?z.n:'???'))});
 var p=el('div','pxd abs','left:816px;top:0;width:376px;height:578px');b.appendChild(p);var q=el('div','in','padding:16px 18px');p.appendChild(q);var m=left(sel,'normal');
 q.innerHTML='<div class="ol2" style="font-size:44px;color:'+sel.c+'">'+L.the(sel)+'</div><div style="font-size:30px;color:#FFE27A;margin-top:10px">'+m+' MORE TO GO!</div><div style="margin-top:8px">'+L.pips(sel)+'</div><div id="g" style="display:flex;flex-wrap:wrap;gap:6px 8px;margin-top:12px"></div><div style="font-size:26px;margin-top:10px">REWARD:<br><span class="grn">'+L.rew(sel)+'</span></div><div id="md" style="display:flex;gap:6px;margin-top:10px;align-items:center"></div>';
 sel.kinds.forEach(function(sp){var own=L.owns(sp,'normal'),c=el('div','c','width:78px;height:62px;background:#0A1024');c.appendChild(L.spr(sp,own?'col':'#26356A',70,54,2));q.querySelector('#g').appendChild(c)});
 FIN.forEach(function(f){q.querySelector('#md').appendChild(L.medal(f.id,L.done(sel,f.id)?2:L.cnt(sel,f.id)?1:0,3))});
 q.insertAdjacentHTML('beforeend','<div class="abs" style="right:16px;bottom:16px">'+claimBtn(sel,'normal',160,62)+'</div>');
};

// ---------- C: the captain's book, two pages per zone, stamps
V.C=function(){var st=document.getElementById('stage'),sel=Z[1];
 var paper=L.frame({line:'#2A1808',trim:'#8A5A30',hi:'#FFF8E0',face:'#EBD9A8',lo:'#C9B27A'});
 var bk=el('div','abs','left:20px;top:14px;width:1240px;height:692px;border:24px solid transparent;border-image:'+paper+' 6 fill / 24px;image-rendering:pixelated;color:#2A1808');st.appendChild(bk);var r=el('div','in','inset:-24px');bk.appendChild(r);
 var t=L.total();
 r.innerHTML='<div class="abs" style="left:618px;top:10px;width:6px;bottom:60px;background:#8A5A30"></div><div class="abs" style="left:606px;top:10px;width:30px;bottom:60px;background:linear-gradient(90deg,transparent,rgba(90,54,24,.25),transparent)"></div>'+
 '<div class="abs" style="left:34px;top:22px;font-size:26px;color:#8A5A30">CAPTAIN\'S LOG · PAGE 2 OF 10</div><div class="abs" style="left:34px;top:52px;font-size:60px;color:#1B4A28">'+L.the(sel)+'</div>'+
 '<div class="abs" style="left:360px;top:66px;font-size:34px">'+L.cnt(sel)+' OF '+sel.kinds.length+' CAUGHT</div>'+
 '<div id="g" class="abs" style="left:30px;top:124px;width:580px;display:flex;flex-wrap:wrap;gap:8px"></div>'+
 '<div class="abs" style="left:654px;top:22px;font-size:26px;color:#8A5A30">WHOLE BOOK: '+t.pct+'% · '+t.n+' OF '+t.of+' · BONUS +10% BELI</div><div class="abs" style="left:654px;top:52px;font-size:44px">FILL THE PAGE, GET THE PRIZE</div><div id="rw" class="abs" style="left:654px;top:108px;width:556px"></div>'+
 '<div id="bm" class="abs" style="left:24px;right:24px;bottom:12px;height:44px;display:flex;gap:4px"></div>';
 r.appendChild(el('div','pxr abs','right:14px;top:10px;width:56px;height:56px;color:#fff','<div class="in c" style="font-size:34px">X</div>'));
 sel.kinds.forEach(function(sp){var own=L.owns(sp,'normal'),c=el('div','','width:139px;height:122px;border:3px dashed #B39A62;position:relative;'+(own?'border:3px solid #5A3618;background:#F6E9C4':''));var bx=el('div','abs c','left:0;right:0;top:6px;height:74px');bx.appendChild(L.spr(sp,own?'col':'#BDA670',120,70,2));c.appendChild(bx);
  c.appendChild(el('div','abs nw','left:4px;right:4px;bottom:6px;font-size:22px;text-align:center;overflow:hidden;text-overflow:ellipsis;color:'+(own?'#2A1808':'#A08850'),own?sp.name.toUpperCase():'???'));r.querySelector('#g').appendChild(c)});
 FIN.forEach(function(f,i){var n=L.cnt(sel,f.id),done=L.done(sel,f.id),m=sel.kinds.length-n,row=el('div','','height:92px;display:flex;align-items:center;gap:14px;border-bottom:3px dashed #B39A62');
  row.innerHTML='<div class="c" style="width:78px;height:78px;border-radius:50%;flex:none;border:'+(done?'5px solid #C02A3A;color:#C02A3A;transform:rotate(-12deg);font-size:24px':'4px dashed #B39A62;color:#A08850;font-size:26px')+'">'+(done?'DONE':n+'/'+sel.kinds.length)+'</div><div style="flex:1"><div style="font-size:32px">'+f.n+' SET'+(i===0?' <span style="color:#C02A3A">· '+m+' TO GO!</span>':'')+'</div><div style="font-size:26px;color:#1B6A34;margin-top:2px">'+L.rew(sel,f.id)+'</div></div>';r.querySelector('#rw').appendChild(row)});
 Z.forEach(function(z){r.querySelector('#bm').appendChild(el('div','c nw','flex:1;font-size:22px;background:'+(z.reached?z.c:'#B39A62')+';color:#0A1024;border:3px solid #2A1808;'+(z===sel?'transform:translateY(-8px);height:52px':''),z.reached?z.n.replace('THE ',''):'???'))});
};

// ---------- D: a depth scroll that mirrors the sea, a shelf per zone
V.D=function(){var r=sheet(),b=head(r);b.style.overflow='hidden';
 var deep=['#1E5AA8','#17488E','#123A78','#1A2A66','#161E50','#120F38','#0A0A24','#140A14','#081414','#06040E'];
 Z.slice(0,5).forEach(function(z,i){var n=L.cnt(z),m=z.kinds.length-n,done=L.done(z),row=el('div','abs','left:0;top:'+(i*134)+'px;width:1192px;height:130px;background:'+deep[i]+';outline:4px solid #05070F;border-left:14px solid '+z.c);b.appendChild(row);
  row.innerHTML='<div class="abs" style="left:14px;top:10px;width:230px"><div class="ol2" style="font-size:36px;color:'+z.c+'">'+z.n+'</div><div style="font-size:26px;margin:8px 0 8px">'+(done?'<span class="grn">COMPLETE</span>':n+' OF '+z.kinds.length+(m===1?' · <span style="color:#FFE27A">1 TO GO!</span>':''))+'</div></div>'+
  '<div class="sh abs" style="left:246px;top:8px;width:640px;height:96px;display:flex;gap:4px;align-items:flex-end"></div><div class="abs" style="left:246px;top:104px;width:640px;height:10px;background:#7C4F29;box-shadow:inset 0 3px #A8733E,inset 0 -3px #4A2C14"></div>'+
  '<div class="abs" style="left:900px;top:10px;width:280px;font-size:24px"><div class="grey">REWARD</div><div class="grn" style="margin:4px 0 8px">'+L.rew(z)+'</div><div class="md" style="display:flex;gap:4px"></div></div>';
  z.kinds.forEach(function(sp){var own=L.owns(sp,'normal'),c=el('div','c','width:88px;height:96px;flex-direction:column;justify-content:flex-end');c.appendChild(L.spr(sp,own?'col':'#0A1230',84,70,2));row.querySelector('.sh').appendChild(c)});
  FIN.forEach(function(f){row.querySelector('.md').appendChild(L.medal(f.id,L.done(z,f.id)?2:L.cnt(z,f.id)?1:0,2))});
  if(done)row.insertAdjacentHTML('beforeend','<div class="abs grn" style="right:14px;bottom:10px;font-size:24px">CLAIMED</div>')});
 b.appendChild(el('div','abs c ol2','left:0;bottom:0;width:1192px;height:44px;background:linear-gradient(transparent,#05070F 60%);font-size:26px;color:#FFE27A','▼ DEEPER: THE ABYSS · ??? · ??? · ??? · ???'));
};

// ---------- E: a sticker album
V.E=function(){var r=sheet(),b=head(r),sel=Z[1];
 var tabs=el('div','abs','left:0;top:0;width:1192px;height:50px;display:flex;gap:4px');b.appendChild(tabs);
 Z.forEach(function(z){tabs.appendChild(el('div','c nw','flex:1;font-size:22px;background:'+(z===sel?'#F4EEDC':z.reached?'#24336A':'#0B1330')+';color:'+(z===sel?'#0A1024':z.reached?z.c:'#5E6E98')+';border-bottom:6px solid '+(z.reached?z.c:'#26315C'),z.reached?z.n.replace('THE ','')+' '+L.cnt(z)+'/'+z.kinds.length:'???'))});
 var pg=el('div','abs','left:0;top:50px;width:1192px;height:528px;background:#F4EEDC;color:#0A1024;background-image:radial-gradient(#D9D0B4 2px,transparent 2px);background-size:24px 24px');b.appendChild(pg);
 pg.innerHTML='<div class="abs" style="left:22px;top:12px;font-size:48px;color:#1B6A34">'+L.the(sel)+' PAGE</div><div class="abs" style="left:380px;top:24px;font-size:30px">STICK ALL '+sel.kinds.length+' · <span style="color:#C02A3A">1 EMPTY SPOT LEFT!</span></div><div id="g" class="abs" style="left:22px;top:72px;width:1150px;display:flex;flex-wrap:wrap;gap:14px 16px"></div>'+
 '<div class="abs" style="left:22px;bottom:12px;right:22px;height:74px;display:flex;gap:10px;align-items:center;font-size:26px"><span>FOIL PAGES:</span><span id="fp" style="display:flex;gap:8px;flex:1"></span></div>';
 var rot=[-3,2,-1,3,-2,1,2];
 sel.kinds.forEach(function(sp,i){var own=L.owns(sp,'normal'),c=el('div','','width:274px;height:170px;position:relative;'+(own?'background:#fff;border:4px solid #0A1024;box-shadow:5px 5px 0 rgba(10,16,36,.3);transform:rotate('+rot[i]+'deg)':'border:4px dashed #9A917A'));var bx=el('div','abs c','left:0;right:0;top:10px;height:112px;'+(own?'background:'+sel.c+'44;margin:0 8px':''));bx.appendChild(L.spr(sp,own?'col':'#D6CDB2',220,96,3));c.appendChild(bx);
  c.appendChild(el('div','abs nw','left:4px;right:4px;bottom:10px;font-size:24px;text-align:center;overflow:hidden;text-overflow:ellipsis;color:'+(own?'#0A1024':'#9A917A'),own?sp.name.toUpperCase():'???'));pg.querySelector('#g').appendChild(c)});
 pg.querySelector('#g').appendChild(el('div','c','width:274px;height:170px;border:5px dashed #C02A3A;flex-direction:column;gap:8px;font-size:26px;color:#C02A3A;text-align:center','<div style="font-size:34px">PRIZE</div><div style="color:#1B6A34">'+L.rew(sel).replace(' IN ','<br>IN ')+'</div>'));
 FIN.slice(1).forEach(function(f){var n=L.cnt(sel,f.id),d=el('div','c nw','flex:1;height:62px;gap:8px;border:4px solid #0A1024;background:'+(f.id==='rainbow'?'linear-gradient(90deg,#FF9AB0,#FFE08A,#A8F5C0,#A8DCFF,#D8B4FF)':f.c));d.appendChild(L.medal(f.id,n?1:0,2));d.insertAdjacentHTML('beforeend',f.n+' '+n+'/'+sel.kinds.length);pg.querySelector('#fp').appendChild(d)});
};

// ---------- F: the medal wall
V.F=function(){var r=sheet(),b=head(r);
 var w=el('div','abs','left:0;top:0;width:800px;height:578px');b.appendChild(w);
 var hd=el('div','','height:40px;display:flex;align-items:center;font-size:24px');hd.innerHTML='<div style="width:250px" class="grey">ZONE</div>'+FIN.map(function(f){return '<div style="width:110px;text-align:center;color:'+f.c+'">'+f.n+'</div>'}).join('');w.appendChild(hd);
 Z.forEach(function(z){var row=el('div','','height:52px;margin-bottom:2px;display:flex;align-items:center;background:#0B1330;border-left:10px solid '+(z.reached?z.c:'#26315C'));
  row.appendChild(el('div','nw','width:240px;padding-left:12px;font-size:28px;color:'+(z.reached?z.c:'#5E6E98'),z.reached?z.n:'???'));
  FIN.forEach(function(f){var n=L.cnt(z,f.id),done=L.done(z,f.id),c=el('div','c','width:110px;gap:6px;font-size:24px');c.appendChild(L.medal(f.id,done?2:n?1:0,3));if(z.reached&&!done)c.insertAdjacentHTML('beforeend','<span class="'+(n?'':'dim')+'">'+n+'/'+z.kinds.length+'</span>');if(z.i===1&&f.id==='normal')c.style.cssText+=';outline:4px solid #FFE27A;height:52px';row.appendChild(c)});w.appendChild(row)});
 var sel=Z[1],p=el('div','pxd abs','left:816px;top:0;width:376px;height:578px');b.appendChild(p);var q=el('div','in','padding:16px 18px;text-align:center');p.appendChild(q);
 q.innerHTML='<div style="font-size:30px;color:#FFE27A">NEXT MEDAL</div><div id="m" class="c" style="margin:12px 0"></div><div class="ol2" style="font-size:38px;color:'+sel.c+'">'+L.the(sel)+'</div><div style="font-size:28px;margin:8px 0">6 OF 7 · <span style="color:#FFE27A">1 TO GO!</span></div><div class="c">'+L.pips(sel)+'</div><div class="grey" style="font-size:24px;margin-top:16px">STILL MISSING</div><div id="ms" class="c" style="height:110px"></div><div style="font-size:26px">REWARD:<br><span class="grn">'+L.rew(sel)+'</span></div>';
 q.querySelector('#m').appendChild(L.medal('normal',1,8));var ms=sel.kinds.filter(function(s){return !L.owns(s,'normal')})[0];q.querySelector('#ms').appendChild(L.spr(ms,'#26356A',260,100,3));
};
})();
