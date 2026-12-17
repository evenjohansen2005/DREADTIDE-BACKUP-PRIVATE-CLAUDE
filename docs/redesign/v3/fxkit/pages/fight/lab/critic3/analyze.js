const fs=require('fs'),path=require('path');
for(const k of process.argv.slice(2)){const L=JSON.parse(fs.readFileSync(path.join(__dirname,k,'log.json')));const ev=L.ev,dur=L.dur;
const routine=new Set(['spawn','kill','tell','parry','superTapped','superAuto','hitTaken','start']);
const cnt={};ev.forEach(e=>cnt[e.type]=(cnt[e.type]||0)+1);
// first occurrence of each type
const first={};ev.forEach(e=>{if(!(e.type in first))first[e.type]=e.t});
const firsts=Object.entries(first).sort((a,b)=>a[1]-b[1]);
// longest gap between non-routine events
let nr=ev.filter(e=>!routine.has(e.type)).map(e=>e.t);nr=[0,...nr,dur];let g=0,ga=0;for(let i=1;i<nr.length;i++)if(nr[i]-nr[i-1]>g){g=nr[i]-nr[i-1];ga=nr[i-1]}
let nf=[0,...firsts.map(f=>f[1]),dur],g2=0,g2a=0;for(let i=1;i<nf.length;i++)if(nf[i]-nf[i-1]>g2){g2=nf[i]-nf[i-1];g2a=nf[i-1]}
const perMin=m=>{const o={};ev.filter(e=>e.t>=m*60&&e.t<(m+1)*60).forEach(e=>o[e.type]=(o[e.type]||0)+1);return o};
const kills=ev.filter(e=>e.type==='kill').map(e=>e.t);
console.log('=== '+k,'dur',dur.toFixed(1),'kills',L.final.total,'beli',L.final.stats.beli,'beli/min',Math.round(L.final.stats.beli/dur*60),'clicks',L.clicks,'clicks/min',(L.clicks/dur*60).toFixed(1),'island',L.final.island,'lost',L.final.lost,'bossTimes',L.final.bossTimes.map(x=>x.toFixed(1)),'fps',L.fps.toFixed(0));
console.log(' stats',JSON.stringify(L.final.stats).replace(/,"killClock.*/,''));
console.log(' counts',JSON.stringify(cnt));console.log(' events/min (all)',(ev.length/dur*60).toFixed(1),' distinct types',Object.keys(cnt).length,' non-routine/min',((nr.length-2)/dur*60).toFixed(1));
console.log(' longest gap w/o non-routine event',g.toFixed(1),'s from t=',ga.toFixed(0),'| longest gap w/o a first-ever event type',g2.toFixed(1),'from',g2a.toFixed(0));
console.log(' firsts',firsts.map(f=>f[0]+'@'+f[1].toFixed(0)).join(' '));
for(let m=0;m<Math.ceil(dur/60);m++)console.log(' min',m+1,JSON.stringify(perMin(m)));
console.log(' timeline non-routine:',ev.filter(e=>!routine.has(e.type)).map(e=>e.t.toFixed(0)+':'+e.type+(e.x!==null&&typeof e.x!=='object'?'('+e.x+')':'')).join(' '));
}
