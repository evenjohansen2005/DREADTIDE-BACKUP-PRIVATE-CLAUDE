/* Judge 3 play sessions: real clock, real mouse clicks. From "/home/user/Ny mappe": node docs/redesign/v3/fxkit/pages/fight/lab/judge3/play.js [seconds] [only, e.g. Aatt]
   Six sessions in parallel (A, B, C x auto, attentive). Shots every 5 s into shots/<id>_<mode>_NNN.png, state every 0.4 s into log_<id>_<mode>.json */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const D = __dirname, S = path.join(D, 'shots'), BASE = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/';
const SECS = +(process.argv[2] || 190);
const ST = {
  A: () => { const F = PROOF.F; return { t: +F.t.toFixed(1), kills: F.kills, beli: Math.round(F.beli), mode: F.mode, wave: F.wave, call: +F.call.toFixed(2), nuke: F.boss ? F.boss.nuke : 0, hp: Math.round(F.hero.hp), crew: F.mates.map(m => m.id).join(','), calls: F.stats.calls, tapped: F.stats.callsTapped, bossBtn: document.getElementById('bossBtn').textContent, prob: document.getElementById('prob').textContent, ans: document.getElementById('ans').textContent, loss: document.getElementById('loss').style.display === 'block' ? document.getElementById('lossDo').textContent : null, words: document.querySelectorAll('#fx > *').length, toast: document.getElementById('toast').textContent, won: F.bossWon, lost: F.bossLost, island: F.island }; },
  B: () => { const s = PROOF.state(); s.white = document.getElementById('guard').className.indexOf('white') >= 0; s.rule = document.getElementById('rule').textContent; return s; },
  C: () => PROOF.test.state()
};
async function session(id, mode) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], log = [], acts = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(BASE + 'loop' + id + '/proof/index.html?seed=' + (mode === 'auto' ? 7 : 23));
  await p.waitForFunction(() => window.PROOF && PROOF.ready, null, { timeout: 30000 });
  const t0 = Date.now(); let shot = 0, clicks = 0, last = {}, mem = {};
  const el = () => (Date.now() - t0) / 1000;
  const click = async (x, y, why) => { await p.mouse.click(x, y); clicks++; acts.push({ t: +el().toFixed(1), why }); };
  const clickSel = async (sel, why) => { const bb = await p.locator(sel).first().boundingBox(); if (bb) await click(bb.x + bb.width / 2, bb.y + bb.height / 2, why); };
  if (mode === 'att' && id === 'A') await clickSel('#autoBtn', 'auto off');
  while (el() < SECS) {
    const s = await p.evaluate(ST[id]); s.rt = +el().toFixed(1); log.push(s);
    if (el() >= shot * 5) { await p.screenshot({ path: path.join(S, id + '_' + mode + '_' + String(shot).padStart(3, '0') + '.png') }); shot++; }
    if (mode === 'att') {
      if (id === 'A') {
        if (s.loss) { await p.waitForTimeout(1500); await p.screenshot({ path: path.join(S, 'A_att_loss.png') }); await clickSel('#lossDo', 'loss card: ' + s.loss); }
        else if (s.call >= 1) { /* my moment: the broadside wind-up on a boss, else a fresh wave, else after 8 s of holding */
          mem.held = mem.held || el();
          const fresh = mem.waveAt && el() - mem.waveAt < 2;
          if ((s.mode === 'boss' && s.nuke > 0) || (s.mode !== 'boss' && (fresh || el() - mem.held > 8)) || (s.mode === 'boss' && el() - mem.held > 14)) { await clickSel('#call', 'ALL HANDS (' + (s.mode === 'boss' ? 'boss' : fresh ? 'fresh wave' : 'held 8 s') + ')'); mem.held = 0; }
        } else mem.held = 0;
        if (s.wave !== last.wave) mem.waveAt = el();
        if (el() > 40 && s.mode !== "boss" && /READY, TAP/.test(s.bossBtn) && !mem.bossAsked) { await clickSel('#bossBtn', 'go for the boss'); mem.bossAsked = el(); }
        if (mem.bossAsked && el() - mem.bossAsked > 20 && s.mode !== 'boss') mem.bossAsked = 0;
        if (!mem.swapped && el() > 70 && s.mode !== 'boss' && /BENCH|NOT ON DECK/i.test(s.ans)) { const nm = (s.ans.match(/^([A-Z]+)/) || [])[1]; if (nm) { const els = await p.$$('.bench'); for (const e of els) if ((await e.textContent()).toUpperCase().startsWith(nm)) { const bb = await e.boundingBox(); await click(bb.x + 20, bb.y + 20, 'bench ' + nm); await clickSel('#card0', 'into a slot'); mem.swapped = 1; break; } } }
      }
      if (id === 'B') {
        if (s.white && !mem.g) { await p.waitForTimeout(350); await clickSel('#guard', 'guard'); mem.g = 1; } if (!s.white) mem.g = 0;
        if (el() > 62 && !mem.p1) { await clickSel('#presets button:nth-of-type(2)', 'preset 2 (no order)'); mem.p1 = 1; }
        if (el() > 100 && !mem.p2) { await clickSel('#bEdit', 'open EDIT'); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(S, 'B_att_edit.png') }); await clickSel('#bEdit', 'close EDIT'); mem.p2 = 1; }
        if (el() > 125 && !mem.p3) { await clickSel('#presets button:nth-of-type(3)', 'preset 3 (burn)'); mem.p3 = 1; }
        if (el() > 150 && !mem.p4) { await clickSel('#bBoss', 'call the boss'); mem.p4 = 1; }
      }
      if (id === 'C') {
        if (s.phase === 'fork' && s.forks !== mem.f) { mem.f = s.forks; await p.waitForTimeout(900);
          const bold = s.leg >= 4 || s.hull > 620; if ((bold ? 'bold' : 'calm') !== s.fork.wren) await click(bold ? 938 : 538, 260, (bold ? 'RED' : 'GREEN') + ' against Wren, hull ' + Math.round(s.hull) + ' leg ' + s.leg + ' ' + s.fork.calm + '|' + s.fork.bold); }
        if (s.phase === 'sunk' && !mem.sunk) { mem.sunk = 1; await p.waitForTimeout(400); await p.screenshot({ path: path.join(S, 'C_att_sunk.png') }); }
      }
    }
    last = s; await p.waitForTimeout(id === 'B' && mode === 'att' ? 120 : 400);
  }
  fs.writeFileSync(path.join(D, 'log_' + id + '_' + mode + '.json'), JSON.stringify({ errs, clicks, acts, log }));
  console.log(id, mode, 'clicks', clicks, 'errors', JSON.stringify(errs), 'final', JSON.stringify(log[log.length - 1]).slice(0, 600));
  await b.close();
}
(async () => { const only = process.argv[3]; const jobs = []; for (const id of ['A', 'B', 'C']) for (const m of ['auto', 'att']) if (!only || only === id + m) jobs.push(session(id, m).catch(e => console.log(id, m, 'FAILED', String(e)))); await Promise.all(jobs); })();
