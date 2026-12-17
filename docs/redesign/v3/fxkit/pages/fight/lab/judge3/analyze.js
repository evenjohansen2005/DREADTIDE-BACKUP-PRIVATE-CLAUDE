const fs=require('fs');
for(const id of ['A','B','C'])for(const m of ['auto','att']){const j=JSON.parse(fs.readFileSync('log_'+id+'_'+m+'.json'));const L=j.log;console.log('=====',id,m,'clicks',j.clicks,'errs',j.errs.length);
 console.log(' acts:',j.acts.map(a=>a.t+' '+a.why).join(' | ').slice(0,1500));
 // per-minute kills and game-time vs real-time
 for(const mark of [60,120,180]){const s=L.filter(x=>x.rt<=mark).pop();console.log('  @'+mark+'s real: gameT',(+s.t).toFixed(0),'kills',s.kills,id==='A'?('beli '+s.beli+' mode '+s.mode+' wave '+s.wave+' won '+s.won+' lost '+s.lost+' isl '+s.island):id==='B'?('links '+s.links+' ults '+s.ults+' isl '+s.island+' beli '+Math.round(s.beli)+' guards '+JSON.stringify(s.guards)):('forks '+s.forks+' ports '+s.ports+' stars '+s.stars+' bounty '+s.bounty+' hold '+s.hold+' sinks '+s.sinks+' hull '+Math.round(s.hull)));}
 // longest stretch without a kill, and phase/mode timeline
 let lk=L[0].kills,lt=L[0].rt,worst=0,wAt=0;for(const s of L){if(s.kills!==lk){if(s.rt-lt>worst){worst=s.rt-lt;wAt=lt;}lk=s.kills;lt=s.rt;}}console.log('  longest real stretch without a kill:',worst.toFixed(1),'s from',wAt);
 let tl=[],prev=null;for(const s of L){const k=id==='A'?s.mode+':'+s.prob.slice(0,22):id==='B'?(s.en?s.en.kind:'none')+':i'+s.island:s.phase+(s.phase==='fork'&&s.fork?'('+s.fork.calm+'|'+s.fork.bold+'>'+s.fork.wren+')':'');if(k!==prev){tl.push(s.rt.toFixed(0)+' '+k);prev=k;}}console.log('  timeline:',tl.join(' ; ').slice(0,2600));
}
