// shared helpers for the review scripts. Run any script from this folder: node <script>.js
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1';
async function launch(vp, url) {
  const b = await chromium.launch({ args: ['--enable-precise-memory-info'] }), p = await b.newPage({ viewport: vp || { width: 1280, height: 720 } }), errs = [], warns = [];
  p.on('pageerror', e => errs.push('PAGEERROR ' + String(e.stack || e).slice(0, 600)));
  p.on('console', m => { const t = m.text(); if (m.type() === 'error') { if (/Failed to load resource|ERR_|fonts\.g/.test(t)) warns.push('NET ' + t.slice(0, 200)); else errs.push('CONSOLE ' + t.slice(0, 600)); } else if (m.type() === 'warning') warns.push('WARN ' + t.slice(0, 300)); });
  await p.goto(url || URL); await p.waitForFunction('window.SEA_READY', null, { timeout: 20000 });
  return { b, p, errs, warns };
}
async function start(p) { await p.click('#start'); await p.waitForTimeout(300); }
const st = p => p.evaluate(() => SEA.S.state);
// drive one cast with the hooks until idle. opts: grade (p of the wheel at which to hook, default .75), dive (true = take), noHook, onState(st)
async function playCast(p, q, o) {
  o = o || {}; await p.evaluate((q) => { SEA.S.next = 0; SEA.cast(q || undefined); }, q || null); const t0 = Date.now(); let seen = {};
  for (;;) { await p.waitForTimeout(o.step || 60); const s = await st(p); if (!seen[s]) { seen[s] = 1; if (o.onState) await o.onState(s); }
    if (s === 'dive' && o.dive) await p.evaluate(() => SEA.dive());
    if (s === 'bite' && !o.noHook && await p.evaluate(() => SEA.biteP()) > (o.grade || .75)) await p.evaluate(() => SEA.hook());
    if (s === 'haul') await p.evaluate(() => SEA.reel());
    if (s === 'ice') await p.evaluate(() => document.getElementById('world').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 5, clientY: 300 })));
    if (s === 'show' && !o.noSkip) await p.mouse.click(200, 330);
    if (s === 'idle' && Date.now() - t0 > 500) return seen;
    if (Date.now() - t0 > (o.timeout || 90000)) throw new Error('cast never ended, state ' + s + ' q ' + JSON.stringify(q)); }
}
// what is on screen that should never be: NaN, undefined, Infinity, a negative count
async function badText(p) { return p.evaluate(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.nodeValue; if (!t || !t.trim()) continue; const pe = n.parentElement; if (pe && (pe.tagName === 'SCRIPT' || pe.tagName === 'STYLE')) continue; if (/NaN|undefined|Infinity|null|\[object|(^|[^A-Za-z0-9])-\d/.test(t)) out.push(t.trim().slice(0, 80)); } return out; }); }
const money = p => p.evaluate(() => ({ wallet: SEA.S.wallet, pearls: SEA.S.pearls, bag: SEA.S.bag.length, bagWorth: SEA.S.bag.reduce((a, x) => a + x.beli, 0), beliN: document.getElementById('beliN').textContent, pearlN: document.getElementById('pearlN').textContent, bagS: document.getElementById('bagS').textContent, state: SEA.S.state, panel: !!SEA.S.panelOpen, casts: SEA.S.casts }));
module.exports = { launch, start, st, playCast, badText, money, URL };
