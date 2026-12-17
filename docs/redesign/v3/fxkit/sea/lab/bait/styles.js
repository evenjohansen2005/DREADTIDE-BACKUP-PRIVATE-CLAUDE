// lab only: other icon treatments, to judge against the shipped one
(function(){
function px(id){var c=BAIT.icon(id,16),x=c.getContext('2d');return x.getImageData(0,0,16,16)}
function mk(s){var c=document.createElement('canvas');c.width=c.height=s;c.style.imageRendering='pixelated';return c}
var OUT=[10,16,36];
function isOut(d,i){return d[i+3]>0&&d[i]===OUT[0]&&d[i+1]===OUT[1]&&d[i+2]===OUT[2]}
window.STY={
 B:function(b,s){var im=px(b.id),d=im.data,k=Math.floor(s/16),c=mk(s),x=c.getContext('2d'),T=BAIT.tiers[b.tier],X,Y;
  for(Y=0;Y<16;Y++)for(X=0;X<16;X++){var r=Math.sqrt((X-7.5)*(X-7.5)+(Y-7.5)*(Y-7.5));if(r<8.2){x.fillStyle=r>7?T.d:r>6?T.c:T.f;x.fillRect(X*k,Y*k,k,k)}}
  for(Y=0;Y<16;Y++)for(X=0;X<16;X++){var i=(Y*16+X)*4;if(d[i+3]&&!isOut(d,i)){x.fillStyle='rgb('+d[i]+','+d[i+1]+','+d[i+2]+')';x.fillRect(X*k,Y*k,k,k)}}return c},
 C:function(b,s){var im=px(b.id),d=im.data,k=Math.floor(s/16),c=mk(s),x=c.getContext('2d'),X,Y;
  function body(X,Y){if(X<0||Y<0||X>15||Y>15)return false;var i=(Y*16+X)*4;return d[i+3]>0&&!isOut(d,i)}
  for(Y=0;Y<16;Y++)for(X=0;X<16;X++){var i=(Y*16+X)*4;if(!d[i+3])continue;var r=d[i],g=d[i+1],bl=d[i+2];
   if(body(X,Y)){if(!body(X-1,Y)||!body(X,Y-1)){r=Math.min(255,r+60);g=Math.min(255,g+60);bl=Math.min(255,bl+60)}else if(!body(X+1,Y)||!body(X,Y+1)){r*=.68;g*=.68;bl*=.72}}
   x.fillStyle='rgb('+(r|0)+','+(g|0)+','+(bl|0)+')';x.fillRect(X*k,Y*k,k,k)}return c},
 D:function(b,s){var im=px(b.id),d=im.data,k=Math.floor(s/16),c=mk(s),x=c.getContext('2d'),T=BAIT.tiers[b.tier],X,Y;
  for(Y=0;Y<16;Y++)for(X=0;X<16;X++){var i=(Y*16+X)*4;if(!d[i+3])continue;var lum=(d[i]*3+d[i+1]*6+d[i+2])/10;x.fillStyle=isOut(d,i)?'#0A1024':lum>170?'#fff':lum>100?T.c:T.d;x.fillRect(X*k,Y*k,k,k)}return c}
};})();
