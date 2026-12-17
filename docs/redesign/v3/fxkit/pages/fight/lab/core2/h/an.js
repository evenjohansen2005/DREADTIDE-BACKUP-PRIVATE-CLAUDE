const f=process.argv[2]; const d=JSON.parse(require('fs').readFileSync(f)); const L=d.log; const T0=L[0].t; // first wave log = fight start
const t=x=>+(x.t-T0).toFixed(2); const of=e=>L.filter(x=>x.e===e);
const kills=of('kill').map(t), cards=of('card').map(t), end=150;
function gap(a){ let p=0,m=0; a.concat([end]).forEach(x=>{m=Math.max(m,x-p);p=x}); return +m.toFixed(1); }
const per10=[]; for(let i=0;i<15;i++) per10.push(kills.filter(k=>k>=i*10&&k<i*10+10).length);
const sp={}; of('special').forEach(x=>sp[x.v]=(sp[x.v]||0)+1); const cc={}; of('card').forEach(x=>cc[x.v]=(cc[x.v]||0)+1);
console.log(JSON.stringify({firstKill:kills[0], firstCard:cards[0], bossIn:of('boss_in').map(t), bossDead:of('boss_dead').map(t), reward:of('reward').map(t), kills:kills.length, per10, maxNoKill:gap(kills), maxNoCard:gap(cards), hurt:of('hurt').length, hits:of('hit').length, special:of('special').length, sp, cc, sizes:of('size').map(x=>x.v)}));
