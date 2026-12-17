// dev check: open, screenshot at given seconds, print log summary + errors. node dev.js [secs...] [--w=844 --h=390]
const { chromium } = require('playwright'); const path = require('path');
const args = process.argv.slice(2); const W = +(args.find(a=>a.startsWith('--w='))||'--w=1280').slice(4), H = +(args.find(a=>a.startsWith('--h='))||'--h=720').slice(4);
const secs = args.filter(a=>!a.startsWith('--')).map(Number);
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:W,height:H}}); const errs=[];
 p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type()==='error') errs.push('CONSOLE ' + m.text()); });
 p.on('requestfailed', r => errs.push('REQFAIL ' + r.url()));
 await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/c/index.html'); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, {timeout: 90000});
 const t0 = Date.now();
 for (const s of secs) { const wait = s*1000 - (Date.now()-t0); if (wait>0) await p.waitForTimeout(wait); await p.screenshot({path: path.join('/tmp/claude-0/s/856526756403/scratchpad', 'c_dev_' + s + '.png')}); }
 const st = await p.evaluate(() => ({s: CORE2.state(), log: CORE2.log()}));
 console.log(JSON.stringify(st.s)); console.log(st.log.map(l=>l.t+':'+l.e+(l.v!==undefined?'='+l.v:'')).join(' '));
 console.log('ERRORS', errs.length, errs.slice(0,10).join('\n')); await b.close(); })();
