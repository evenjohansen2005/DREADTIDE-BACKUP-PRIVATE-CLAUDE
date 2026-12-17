// lab only: six+ layouts of the BAIT BOX as real pictures, to be judged on one sheet
(function(){
var frC={};
function frame(o){var key=[o.line,o.trim,o.hi,o.face,o.lo,o.lip].join();if(frC[key])return frC[key];var n=16,c=document.createElement('canvas'),x,ring=[],X,Y,i,lip=o.lip===undefined?2:o.lip;c.width=c.height=n;x=c.getContext('2d');
 function inside(a,b){return a>=0&&b>=0&&a<n&&b<n&&Math.min(a,n-1-a)+Math.min(b,n-1-b)>=2}
 for(Y=0;Y<n;Y++)for(X=0;X<n;X++)ring[Y*n+X]=inside(X,Y)?99:-1;
 for(i=0;i<3;i++)for(Y=0;Y<n;Y++)for(X=0;X<n;X++)if(ring[Y*n+X]===99&&[[1,0],[-1,0],[0,1],[0,-1]].some(function(d){var a=X+d[0],b=Y+d[1];return !inside(a,b)?i===0:ring[b*n+a]===i-1}))ring[Y*n+X]=i;
 for(Y=0;Y<n;Y++)for(X=0;X<n;X++){var r=ring[Y*n+X];if(r<0)continue;var t=o.trim?2:1;x.fillStyle=r===0?o.line:(o.trim&&r===1)?o.trim:(Y===t)?o.hi:(Y>=n-t-lip)?o.lo:o.face;x.fillRect(X,Y,1,1)}
 return(frC[key]='url('+c.toDataURL()+')')}
var F={sheet:frame({line:'#05070F',trim:'#FFC440',hi:'#24336A',face:'#131C40',lo:'#0A1024'}),dark:frame({line:'#05070F',hi:'#24336A',face:'#131C40',lo:'#0A1024'}),
 green:frame({line:'#06381A',trim:'#D8FFE2',hi:'#9AF5B4',face:'#2FCB66',lo:'#148A40',lip:3}),grey:frame({line:'#05060E',trim:'#46527E',hi:'#34406C',face:'#1C2548',lo:'#10162E',lip:3}),
 red:frame({line:'#3A0612',trim:'#FFFFFF',hi:'#FF8AA4',face:'#FF3C6E',lo:'#B81A44',lip:3}),gold:frame({line:'#4A2402',trim:'#FFF3D6',hi:'#FFF0A8',face:'#FFC440',lo:'#E07A10',lip:3}),
 pearl:frame({line:'#06283A',trim:'#E6FBFF',hi:'#BFEFFF',face:'#4FB8E0',lo:'#2A7AAE',lip:3})};
BAIT.tiers.forEach(function(t,i){F['t'+i]=frame({line:'#05070F',trim:t.c,hi:'#24336A',face:t.f,lo:'#0A1024'})});
function el(cls,css,html){var d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html!=null)d.innerHTML=html;return d}
function plate(src,css,html,cls){var d=el('fr '+(cls||''),css),i=el('in');d.style.setProperty('--s',src);if(html!=null)i.innerHTML=html;d.appendChild(i);d.inn=i;return d}
function pearl(k){k=k||3;var c=document.createElement('canvas'),x;c.width=c.height=7;x=c.getContext('2d');var m=['..KKK..','.KWWLK.','KWWLLLK','KWLLLDK','KLLLDDK','.KLDDK.','..KKK..'],p={K:'#0A1024',W:'#FFFFFF',L:'#BFEFFF',D:'#6FB8E0'};m.forEach(function(r,Y){for(var X=0;X<7;X++)if(p[r[X]]){x.fillStyle=p[r[X]];x.fillRect(X,Y,1,1)}});c.style.width=c.style.height=7*k+'px';c.style.display='inline-block';c.style.verticalAlign='middle';return c}
function pe(n,k){var s=el('','display:inline-flex;align-items:center;gap:4px;white-space:nowrap');s.appendChild(pearl(k));s.insertAdjacentHTML('beforeend','<span>'+n+'</span>');return s}
var ST={pearls:137,owned:{crust:12,shrimp:3,sinker:1,dynamite:2,tin:4,grub:1},on:'shrimp'};
function known(b){return b.buyable||ST.owned[b.id]!==undefined}
function ic(b,s){return known(b)?BAIT.icon(b.id,s):BAIT.unknownIcon(s,b.id)}
function nm(b){return known(b)?b.n:'???'}
function ln(b){return known(b)?b.line.toUpperCase():'FOUND IN '+b.from}
function pips(t){var s='';for(var i=0;i<4;i++)s+='<i style="display:inline-block;width:8px;height:8px;margin-right:3px;background:'+(i<=t?BAIT.tiers[t].c:'#26315C')+'"></i>';return s}
function head(st,title,w){var sh=plate(F.sheet,'position:absolute;'+(w||'left:20px;top:14px;width:1240px;height:692px')+';border-width:24px;border-image-width:24px');sh.inn.style.inset='-24px';st.appendChild(sh);
 var r=sh.inn;r.appendChild(el('abs ol nw','left:30px;top:22px;font-size:52px;color:#FFC440',title||'BAIT BOX'));
 var pp=plate(F.dark,'position:absolute;right:104px;top:16px;height:64px;width:170px');pp.inn.className='in c';pp.inn.style.fontSize='36px';pp.inn.appendChild(pe(ST.pearls,4));r.appendChild(pp);
 r.appendChild(plate(F.red,'position:absolute;right:22px;top:16px;width:64px;height:64px','<div class="c" style="height:100%;font-size:38px">X</div>'));return r}
function btn(src,css,html){return plate(src,css,'<div class="c nw" style="height:100%;gap:4px">'+html+'</div>')}
function buyBtn(b,n,css,fs){var can=ST.pearls>=b.price*n,d=plate(can?F.pearl:F.grey,css);d.inn.className='in c nw';d.inn.style.cssText+=';gap:6px;font-size:'+(fs||24)+'px;color:'+(can?'#06283A':'#5E6E98');d.inn.innerHTML='<span>x'+n+'</span>';d.inn.appendChild(pe(b.price*n,2));return d}
var L=BAIT.list;

// A: THE CARD WALL: 4 x 4 cards, everything on every card
function A(st){var r=head(st),g=el('abs','left:26px;top:92px;width:1190px;display:flex;flex-wrap:wrap;gap:6px');r.appendChild(g);
 L.forEach(function(b){var on=ST.on===b.id,k=known(b),d=plate(F['t'+b.tier],'width:293px;height:140px'+(on?';outline:4px solid #FFC440;outline-offset:-4px':'')),q=d.inn;
  var i=el('abs','left:8px;top:8px');i.appendChild(ic(b,48));q.appendChild(i);
  q.appendChild(el('abs nw','left:62px;top:8px;font-size:24px',nm(b)));q.appendChild(el('abs nw','left:62px;top:34px;font-size:20px;color:'+BAIT.tiers[b.tier].c,k?'OWN '+(ST.owned[b.id]||0)+(on?' · ON':''):'NOT FOUND'));
  q.appendChild(el('abs grey','left:8px;right:6px;top:60px;font-size:20px;line-height:20px;letter-spacing:0',ln(b)));
  if(b.buyable){q.appendChild(buyBtn(b,1,'position:absolute;left:6px;bottom:6px;width:120px;height:36px',20));q.appendChild(buyBtn(b,10,'position:absolute;right:6px;bottom:6px;width:150px;height:36px',20))}
  g.appendChild(d)})}

// B: THE LEDGER: two columns of rows, buy buttons at the end of every row
function B(st){var r=head(st),g=el('abs','left:26px;top:92px;width:1190px;display:flex;flex-wrap:wrap;gap:4px 10px');r.appendChild(g);
 L.forEach(function(b){var on=ST.on===b.id,k=known(b),d=el('','position:relative;width:590px;height:68px;background:'+(on?'#24336A':'#0B1330')+';border-left:10px solid '+BAIT.tiers[b.tier].c+(on?';outline:4px solid #FFC440;outline-offset:-4px':''));
  var i=el('abs','left:6px;top:10px');i.appendChild(ic(b,48));d.appendChild(i);
  d.appendChild(el('abs nw','left:62px;top:6px;font-size:26px',nm(b)+' <span style="font-size:20px;color:#FFE27A">'+(k&&ST.owned[b.id]?'x'+ST.owned[b.id]:'')+'</span>'));
  d.appendChild(el('abs grey nw','left:62px;top:38px;font-size:20px;letter-spacing:0',ln(b)));
  if(b.buyable){d.appendChild(buyBtn(b,1,'position:absolute;right:112px;top:6px;width:94px;height:56px',20));d.appendChild(buyBtn(b,10,'position:absolute;right:4px;top:6px;width:106px;height:56px',20))}
  g.appendChild(d)})}

// C: THE TACKLE BOX: square compartments on the left, one bait explained on the right
function C(st){var r=head(st,'TACKLE BOX'),g=el('abs','left:26px;top:92px;width:600px;display:flex;flex-wrap:wrap;gap:8px');r.appendChild(g);var sel=BAIT.get('dynamite');
 L.forEach(function(b){var on=ST.on===b.id,k=known(b),d=plate(F['t'+b.tier],'width:142px;height:138px'+(b===sel?';outline:4px solid #fff;outline-offset:-4px':on?';outline:4px solid #FFC440;outline-offset:-4px':'')),q=d.inn;
  var i=el('abs c','left:0;right:0;top:8px');i.appendChild(ic(b,64));q.appendChild(i);
  q.appendChild(el('abs c nw','left:0;right:0;top:76px;font-size:20px;letter-spacing:0',nm(b)));
  var f=el('abs c nw','left:0;right:0;top:102px;font-size:22px;gap:10px;color:#FFE27A',k&&ST.owned[b.id]?'x'+ST.owned[b.id]:'');if(b.buyable&&!ST.owned[b.id]){f.style.color='#BFEFFF';f.appendChild(pe(b.price,2))}else if(!k)f.innerHTML='<span class="dimt">'+b.from+'</span>';q.appendChild(f);
  if(on)q.appendChild(el('abs','right:6px;top:4px;font-size:20px;color:#FFC440','ON'));g.appendChild(d)});
 var p=plate(F['t'+sel.tier],'position:absolute;left:650px;top:92px;width:566px;height:576px'),q=p.inn;r.appendChild(p);
 var i=el('abs c','left:0;right:0;top:30px');i.appendChild(BAIT.icon(sel.id,144));q.appendChild(i);
 q.appendChild(el('abs c ol nw','left:0;right:0;top:190px;font-size:48px',sel.n));
 q.appendChild(el('abs c','left:0;right:0;top:244px;font-size:22px;color:'+BAIT.tiers[sel.tier].c,pips(sel.tier)+'&nbsp;'+BAIT.tiers[sel.tier].n+' BAIT'));
 q.appendChild(el('abs c','left:30px;right:30px;top:284px;font-size:30px;line-height:32px;text-align:center',sel.line.toUpperCase()));
 q.appendChild(el('abs c nw','left:0;right:0;top:366px;font-size:28px;color:#FFE27A','YOU HAVE '+(ST.owned[sel.id]||0)));
 q.appendChild(buyBtn(sel,1,'position:absolute;left:30px;top:410px;width:240px;height:64px',30));q.appendChild(buyBtn(sel,10,'position:absolute;right:30px;top:410px;width:240px;height:64px',30));
 q.appendChild(btn(F.green,'position:absolute;left:30px;right:30px;top:486px;height:70px','<span class="ol2" style="font-size:38px">PUT ON THE HOOK</span>'))}

// D: THE SHELVES: one shelf per tier, cheap at the top, strange at the bottom; a re-buy strip for the bait on the hook
function D(st){var r=head(st),y=90;
 [0,1,2,3].forEach(function(t){var T=BAIT.tiers[t],bs=L.filter(function(b){return b.tier===t}),w=Math.floor((1090-(bs.length-1)*6)/bs.length);
  r.appendChild(el('abs','left:26px;top:'+y+'px;width:92px;height:112px;background:'+T.d+';border-left:8px solid '+T.c+';padding:8px 4px 0 6px;font-size:20px;letter-spacing:0;color:'+T.c,T.n+'<div style="margin-top:8px">'+pips(t)+'</div>'));
  bs.forEach(function(b,j){var on=ST.on===b.id,k=known(b),d=plate(F['t'+t],'position:absolute;left:'+(126+j*(w+6))+'px;top:'+y+'px;width:'+w+'px;height:112px'+(on?';outline:4px solid #FFC440;outline-offset:-4px':'')),q=d.inn;
   var i=el('abs','left:8px;top:8px');i.appendChild(ic(b,48));q.appendChild(i);
   q.appendChild(el('abs nw','left:62px;top:8px;font-size:24px',nm(b)));
   var f=el('abs nw','left:62px;top:34px;font-size:22px;display:flex;gap:12px');if(b.buyable){var pz=pe(b.price,2);pz.style.color='#BFEFFF';f.appendChild(pz)}if(k&&ST.owned[b.id])f.insertAdjacentHTML('beforeend','<span style="color:#FFE27A">x'+ST.owned[b.id]+'</span>');if(!k)f.innerHTML='<span class="dimt">'+b.from+'</span>';q.appendChild(f);
   q.appendChild(el('abs grey','left:8px;right:4px;top:62px;font-size:20px;line-height:20px;letter-spacing:0',ln(b)));r.appendChild(d)});y+=118});
 strip(r,'left:26px;top:566px;width:1190px;height:104px')}
function strip(r,css){var b=BAIT.get(ST.on),p=plate(F.gold,'position:absolute;'+css),q=p.inn;r.appendChild(p);
 var i=el('abs','left:14px;top:12px');i.appendChild(BAIT.icon(b.id,80));q.appendChild(i);
 q.appendChild(el('abs nw','left:106px;top:12px;font-size:22px;color:#4A2402','ON THE HOOK'));q.appendChild(el('abs nw','left:106px;top:36px;font-size:38px;color:#0A1024',b.n+' x'+ST.owned[b.id]));q.appendChild(el('abs nw','left:106px;top:74px;font-size:20px;color:#4A2402;letter-spacing:0',b.line.toUpperCase()));
 q.appendChild(buyBtn(b,1,'position:absolute;right:420px;top:20px;width:170px;height:64px',30));q.appendChild(buyBtn(b,10,'position:absolute;right:230px;top:20px;width:184px;height:64px',30));
 q.appendChild(btn(F.grey,'position:absolute;right:14px;top:20px;width:206px;height:64px','<span style="font-size:28px">TAKE OFF</span>'))}

// E: THE HOOK AND THE BOX: the hook on the left (what is on, buy more), quiet tiles on the right
function E(st){var r=head(st),b=BAIT.get(ST.on),p=plate(F.gold,'position:absolute;left:26px;top:92px;width:300px;height:576px'),q=p.inn;r.appendChild(p);
 q.appendChild(el('abs c nw','left:0;right:0;top:16px;font-size:26px;color:#4A2402','ON THE HOOK'));
 var i=el('abs c','left:0;right:0;top:52px');i.appendChild(BAIT.icon(b.id,144));q.appendChild(i);
 q.appendChild(el('abs c nw','left:0;right:0;top:206px;font-size:44px;color:#0A1024',b.n));q.appendChild(el('abs c nw','left:0;right:0;top:252px;font-size:32px;color:#4A2402','x'+ST.owned[b.id]+' LEFT'));
 q.appendChild(el('abs c','left:14px;right:14px;top:294px;font-size:24px;line-height:26px;text-align:center;color:#0A1024',b.line.toUpperCase()));
 q.appendChild(buyBtn(b,1,'position:absolute;left:14px;right:14px;top:366px;height:60px',30));q.appendChild(buyBtn(b,10,'position:absolute;left:14px;right:14px;top:432px;height:60px',30));
 q.appendChild(btn(F.grey,'position:absolute;left:14px;right:14px;top:502px;height:56px','<span style="font-size:26px">TAKE OFF</span>'));
 var g=el('abs','left:336px;top:92px;width:884px;display:flex;flex-wrap:wrap;gap:6px');r.appendChild(g);
 L.forEach(function(b){var on=ST.on===b.id,k=known(b),d=plate(F['t'+b.tier],'width:215px;height:139px'+(on?';outline:4px solid #FFC440;outline-offset:-4px':'')),q=d.inn;
  var i=el('abs','left:8px;top:8px');i.appendChild(ic(b,48));q.appendChild(i);
  q.appendChild(el('abs','left:60px;right:4px;top:8px;font-size:22px;line-height:22px;letter-spacing:0',nm(b)));
  q.appendChild(el('abs grey','left:8px;right:4px;top:58px;font-size:20px;line-height:20px;letter-spacing:0',ln(b)));
  var f=el('abs nw','left:8px;right:8px;bottom:6px;font-size:22px;display:flex;justify-content:space-between');if(b.buyable){var pz=pe(b.price,2);pz.style.color='#BFEFFF';f.appendChild(pz)}else f.innerHTML='<span class="dimt">'+(k?'':'')+'</span>';f.insertAdjacentHTML('beforeend','<span style="color:#FFE27A">'+(k&&ST.owned[b.id]?'x'+ST.owned[b.id]:'')+'</span>');q.appendChild(f);g.appendChild(d)})}

// F: THE WHEEL: one bait large in the middle, its neighbours beside it, arrows
function Fv(st){var r=head(st),idx=9,xs=[-2,-1,0,1,2];
 xs.forEach(function(o){var b=L[idx+o],big=o===0,w=big?400:o*o===1?230:160,h=big?470:o*o===1?300:210,x=608-w/2+o*(big?0:1)*(o*o===1?330:270)+(o*o===4?(o>0?-20:20):0),y=big?110:o*o===1?190:236;
  var d=plate(F['t'+b.tier],'position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px'),q=d.inn;r.appendChild(d);
  var i=el('abs c','left:0;right:0;top:'+(big?24:14)+'px');i.appendChild(ic(b,big?144:o*o===1?96:64));q.appendChild(i);
  q.appendChild(el('abs c nw','left:0;right:0;top:'+(big?182:o*o===1?120:86)+'px;font-size:'+(big?44:o*o===1?26:20)+'px;letter-spacing:0',nm(b)));
  if(big){q.appendChild(el('abs c','left:0;right:0;top:232px;font-size:22px;color:'+BAIT.tiers[b.tier].c,pips(b.tier)+'&nbsp;'+BAIT.tiers[b.tier].n));q.appendChild(el('abs c','left:20px;right:20px;top:262px;font-size:28px;line-height:30px;text-align:center',b.line.toUpperCase()));
   q.appendChild(el('abs c nw','left:0;right:0;top:330px;font-size:26px;color:#FFE27A','YOU HAVE '+(ST.owned[b.id]||0)));q.appendChild(buyBtn(b,1,'position:absolute;left:16px;top:368px;width:176px;height:58px',26));q.appendChild(buyBtn(b,10,'position:absolute;right:16px;top:368px;width:186px;height:58px',26))}
  else if(o*o===1)q.appendChild(el('abs c grey','left:10px;right:10px;top:160px;font-size:20px;line-height:20px;text-align:center;letter-spacing:0',ln(b)))});
 r.appendChild(el('abs ol','left:40px;top:300px;font-size:80px;color:#FFC440','&lt;'));r.appendChild(el('abs ol','right:40px;top:300px;font-size:80px;color:#FFC440','&gt;'));
 var dots=el('abs c','left:0;right:0;top:600px;gap:8px');L.forEach(function(b,i){dots.appendChild(el('','width:'+(i===idx?26:16)+'px;height:16px;background:'+(i===idx?'#fff':BAIT.tiers[b.tier].c)))});r.appendChild(dots);
 r.appendChild(btn(F.green,'position:absolute;left:430px;top:628px;width:380px;height:50px','<span class="ol2" style="font-size:30px">PUT ON THE HOOK</span>'))}

// G: THE DRAWER: the sea stays in view; a low drawer with icons only and one bait explained
function G(st){st.querySelector('.dim').style.background='rgba(2,4,12,.25)';var sh=plate(F.sheet,'position:absolute;left:20px;top:420px;width:1240px;height:286px;border-width:24px;border-image-width:24px');sh.inn.style.inset='-24px';st.appendChild(sh);var r=sh.inn,sel=BAIT.get(ST.on);
 r.appendChild(el('abs ol nw','left:26px;top:14px;font-size:40px;color:#FFC440','BAIT'));var pp=el('abs nw','left:150px;top:20px;font-size:30px');pp.appendChild(pe(ST.pearls,3));r.appendChild(pp);
 r.appendChild(plate(F.red,'position:absolute;right:16px;top:12px;width:56px;height:56px','<div class="c" style="height:100%;font-size:32px">X</div>'));
 var g=el('abs','left:22px;top:170px;display:flex;gap:4px');r.appendChild(g);
 L.forEach(function(b){var on=ST.on===b.id,k=known(b),d=plate(F['t'+b.tier],'width:71px;height:96px'+(on?';outline:4px solid #FFC440;outline-offset:-4px':'')),q=d.inn;var i=el('abs c','left:0;right:0;top:8px');i.appendChild(ic(b,48));q.appendChild(i);
  q.appendChild(el('abs c nw','left:0;right:0;top:62px;font-size:22px;color:'+(ST.owned[b.id]?'#FFE27A':'#BFEFFF'),ST.owned[b.id]?'x'+ST.owned[b.id]:b.buyable?b.price:'?'));g.appendChild(d)});
 var i=el('abs','left:280px;top:74px');i.appendChild(BAIT.icon(sel.id,80));r.appendChild(i);
 r.appendChild(el('abs nw','left:372px;top:78px;font-size:38px',sel.n+' <span style="color:#FFE27A">x'+ST.owned[sel.id]+'</span>'));r.appendChild(el('abs nw grey','left:372px;top:120px;font-size:26px',sel.line.toUpperCase()));
 r.appendChild(buyBtn(sel,1,'position:absolute;right:270px;top:84px;width:150px;height:64px',28));r.appendChild(buyBtn(sel,10,'position:absolute;right:100px;top:84px;width:164px;height:64px',28))}

// H: SHELVES + HOOK: D's shelves with icon-first tiles and E's hook panel (the hybrid)
function H(st){var r=head(st),b=BAIT.get(ST.on),p=plate(F.gold,'position:absolute;left:26px;top:92px;width:270px;height:576px'),q=p.inn;r.appendChild(p);
 q.appendChild(el('abs c nw','left:0;right:0;top:16px;font-size:26px;color:#4A2402','ON THE HOOK'));
 var i=el('abs c','left:0;right:0;top:52px');i.appendChild(BAIT.icon(b.id,144));q.appendChild(i);
 q.appendChild(el('abs c nw','left:0;right:0;top:206px;font-size:44px;color:#0A1024',b.n));q.appendChild(el('abs c nw','left:0;right:0;top:252px;font-size:32px;color:#4A2402','x'+ST.owned[b.id]+' LEFT'));
 q.appendChild(el('abs c','left:14px;right:14px;top:294px;font-size:24px;line-height:26px;text-align:center;color:#0A1024',b.line.toUpperCase()));
 q.appendChild(buyBtn(b,1,'position:absolute;left:14px;right:14px;top:366px;height:60px',30));q.appendChild(buyBtn(b,10,'position:absolute;left:14px;right:14px;top:432px;height:60px',30));
 q.appendChild(btn(F.grey,'position:absolute;left:14px;right:14px;top:502px;height:56px','<span style="font-size:26px">TAKE OFF</span>'));
 var y=92;[0,1,2,3].forEach(function(t){var T=BAIT.tiers[t],bs=L.filter(function(b){return b.tier===t}),w=Math.floor((912-(bs.length-1)*6)/bs.length),h=t===0?124:t===3?160:140;
  r.appendChild(el('abs nw','left:306px;top:'+y+'px;font-size:20px;letter-spacing:0;color:'+T.c,pips(t)+' '+T.n));
  bs.forEach(function(b,j){var on=ST.on===b.id,k=known(b),d=plate(F['t'+t],'position:absolute;left:'+(306+j*(w+6))+'px;top:'+(y+22)+'px;width:'+w+'px;height:'+(h-28)+'px'+(on?';outline:4px solid #FFC440;outline-offset:-4px':'')),q=d.inn;
   var i=el('abs','left:8px;top:8px');i.appendChild(ic(b,48));q.appendChild(i);
   q.appendChild(el('abs','left:60px;right:4px;top:6px;font-size:22px;line-height:22px;letter-spacing:0',nm(b)));
   var f=el('abs nw','left:60px;top:'+(w<200&&nm(b).length>10?52:30)+'px;font-size:22px;display:flex;gap:10px');if(b.buyable){var pz=pe(b.price,2);pz.style.color='#BFEFFF';f.appendChild(pz)}if(k&&ST.owned[b.id])f.insertAdjacentHTML('beforeend','<span style="color:#FFE27A">x'+ST.owned[b.id]+'</span>');if(!k)f.innerHTML='<span class="dimt">'+b.from+'</span>';q.appendChild(f);
   q.appendChild(el('abs grey','left:8px;right:4px;bottom:6px;font-size:20px;line-height:20px;letter-spacing:0',ln(b)));r.appendChild(d)});y+=h+4})}
window.V={A:A,B:B,C:C,D:D,E:E,F:Fv,G:G,H:H,names:{A:'CARD WALL',B:'LEDGER',C:'TACKLE BOX',D:'SHELVES + STRIP',E:'HOOK + TILES',F:'WHEEL',G:'DRAWER',H:'HOOK + SHELVES'}};
})();
