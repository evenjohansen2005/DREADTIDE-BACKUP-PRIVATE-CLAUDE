// tiny CSV reader shared by the analysis one-offs
const fs=require('fs');
module.exports=f=>{const t=fs.readFileSync(f,'utf8').trim().split(/\r?\n/);const p=l=>{const o=[];let c='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(q){if(ch=='"'&&l[i+1]=='"'){c+='"';i++}else if(ch=='"')q=false;else c+=ch}else if(ch=='"')q=true;else if(ch==','){o.push(c);c=''}else c+=ch}o.push(c);return o};const h=p(t[0]);return t.slice(1).map(l=>{const r=p(l),o={};h.forEach((k,i)=>o[k]=r[i]);return o})};
