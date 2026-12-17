/* shared data + helpers for the Log mockups (lab only). */
(function(){
var C=window.CREATURES,PIX=window.PIX,L=window.LOG={};
var ZN=[['SHALLOWS','#C3CBD8'],['REEF','#50D76E'],['OPEN BLUE','#3C96FF'],['TWILIGHT','#AF5AFF'],['THE WRECK','#FFB428'],['THE ABYSS','#FF3C6E'],['THE TRENCH','#E6ECF8'],['THE VENTS','#FF7A3A'],['THE GRAVEYARD','#8CFFE0'],['THE VOID','#A99CFF']];
L.TIERC=['#C3CBD8','#50D76E','#3C96FF','#AF5AFF','#FFB428','#FF3C6E','#FFFFFF'];
L.FIN=[{id:'normal',n:'NORMAL',c:'#DCE6FF'},{id:'gold',n:'GOLD',c:'#FFD24A'},{id:'diamond',n:'DIAMOND',c:'#BFF6FF'},{id:'rainbow',n:'RAINBOW',c:'#FF7AD9'},{id:'festive',n:'FESTIVE',c:'#7CF2B0'}];
L.fin=function(id){return L.FIN.filter(function(f){return f.id===id})[0]};
var kinds=C.list.filter(function(s){return !s.kind});
// HOME ZONE of a kind (a proposal): its own `zone` if it has one, else the zone its rarity is named after (tier 0 -> SHALLOWS ... tier 6 -> THE TRENCH)
L.home=function(sp){return sp.zone||sp.tier};
L.Z=ZN.map(function(z,i){return {i:i,n:z[0],c:z[1],kinds:kinds.filter(function(s){return L.home(s)===i}),reached:i<=5}});
L.the=function(z){return /^THE /.test(z.n)?z.n:'THE '+z.n};
var q=/[?&]s=(\w+)/.exec(location.search);L.mode=q?q[1]:'mid';
// a mid-game save: 20 of 49 kinds
var have={sardine:[41,.4],eel:[17,2.1],bobber:[23,.3],flounder:[12,1.8],clown:[9,.2],paperboat:[6,.1],
 puffer:[14,1.2],parrot:[8,3.4],angel:[11,.9],grouper:[5,22],butterfly:[7,.6],crab:[3,1.5],
 cutlass:[6,4.8],squid:[4,7.5],barracuda:[2,19],lion:[3,1.1],shark:[2,410],angler:[1,12],koi:[1,6.6],kraken:[1,88]};
var fins={sardine:['gold','diamond'],eel:['gold'],bobber:['gold','festive'],clown:['gold'],puffer:['gold'],angel:['gold'],parrot:['festive']};
if(L.mode==='claim'){have.keyfish=[1,2.2];}
if(L.mode==='gold'){fins.flounder=['gold'];fins.eel=['gold','diamond'];}
L.log={};Object.keys(have).forEach(function(k){var v={};(fins[k]||[]).forEach(function(f){v[f]=1});L.log[k]={n:have[k][0],best:have[k][1],v:v}});
L.claimed={'0normal':1};
L.owns=function(sp,fin){var l=L.log[sp.id];return !!l&&(fin==='normal'||!!l.v[fin])};
L.cnt=function(z,fin){return z.kinds.filter(function(s){return L.owns(s,fin||'normal')}).length};
L.done=function(z,fin){return L.cnt(z,fin)===z.kinds.length};
L.rew=function(z,fin){var t=L.the(z);return {normal:'+10% BELI IN '+t,gold:'x2 BELI IN '+t,diamond:'+1 LUCK FOREVER',rainbow:'RAINBOW ROD SKIN',festive:'+5 ROLLS'}[fin||'normal']};
L.total=function(){var n=0;kinds.forEach(function(s){if(L.log[s.id])n++});return {n:n,of:kinds.length,pct:Math.round(n/kinds.length*100)}};
L.kg=function(b){return (b>=100?Math.round(b):b.toFixed(1))+' kg'};
function tint(cv,color){var c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;var x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(cv,0,0);return c}
// a sprite fitted in a box. look: 'col' | a finish id | '#colour' (silhouette)
L.spr=function(sp,look,w,h,kpx){var b=C.box(sp),u=Math.min(w/(b.x1-b.x0),h/(b.y1-b.y0));kpx=kpx||(u*4/sp.px>=3?3:2);
 var sil=look[0]==='#',fr=PIX.frames(sp,sil?'sil':'col',u,1,1,kpx),src=fr.f[0];
 if(sil)src=tint(src,look);else if(look!=='col'&&look!=='normal')src=PIX.special(src,look,3);
 var c=document.createElement('canvas');c.width=src.width;c.height=src.height;c.getContext('2d').drawImage(src,0,0);
 var k=Math.min(1,w/fr.w,h/fr.h);c.style.width=Math.round(fr.w*k)+'px';c.style.height=Math.round(fr.h*k)+'px';return c};
function hue(a){var h=a*6,i=Math.floor(h)%6,f=h-Math.floor(h),p=[[255,74,106],[255,180,40],[255,242,106],[90,240,138],[90,200,255],[180,107,255]],A=p[i],B=p[(i+1)%6];return 'rgb('+Math.round(A[0]+(B[0]-A[0])*f)+','+Math.round(A[1]+(B[1]-A[1])*f)+','+Math.round(A[2]+(B[2]-A[2])*f)+')'}
// a pixel medal, 13 x 16 art pixels. st: 2 earned, 1 in progress, 0 locked
L.medal=function(fin,st,k){k=k||4;var c=document.createElement('canvas');c.width=13;c.height=16;var x=c.getContext('2d'),X,Y,col=L.fin(fin).c;
 function p(X,Y,f){x.fillStyle=f;x.fillRect(X,Y,1,1)}
 for(Y=0;Y<6;Y++)for(X=3;X<10;X++){var e=X===3||X===9||Y===0;p(X,Y,st===2?(e?'#05070F':(X<6?'#FF3C6E':X<7?'#fff':'#3C96FF')):(e?'#05070F':st?'#34406C':'#1C2548'))}
 for(Y=4;Y<16;Y++)for(X=0;X<13;X++){var d=Math.hypot(X-6,Y-10);if(d>6.2)continue;var rim=d>5.1,inn=d>3.9&&d<=5.1;
  var f=fin==='rainbow'?hue((Math.atan2(Y-10,X-6)/6.2832+1)%1):col;
  if(st===2)p(X,Y,rim?'#05070F':inn?f:(X+Y<15?'#fff':f));else if(st===1)p(X,Y,rim?'#05070F':inn?f:'#1C2548');else p(X,Y,rim?'#05070F':inn?'#34406C':'#131C40')}
 if(st===2){x.globalAlpha=.55;x.fillStyle=fin==='rainbow'?'#fff':col;x.fillRect(3,7,7,7);x.globalAlpha=1;[[6,7],[5,9],[6,9],[7,9],[4,9],[8,9],[6,8],[5,10],[6,10],[7,10],[5,11],[7,11],[4,12],[8,12]].forEach(function(q){p(q[0],q[1],'#05070F')})}
 c.style.width=13*k+'px';c.style.height=16*k+'px';return c};
L.pips=function(z,fin,color){var n=L.cnt(z,fin),h='<div class="pips">';z.kinds.forEach(function(s,i){h+='<i class="'+(i<n?'on':i===n?'next':'')+'"'+(i<n?' style="background:'+(color||z.c)+'"':'')+'></i>'});return h+'</div>'};
L.el=function(tag,cls,css,html){var d=document.createElement(tag||'div');if(cls)d.className=cls;if(css)d.style.cssText=css;if(html!=null)d.innerHTML=html;return d};
L.frame=function(o){return window.UI.frame(o)};
})();
