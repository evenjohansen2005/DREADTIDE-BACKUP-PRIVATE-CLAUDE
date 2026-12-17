// ROUND 8 PART A (round 7's driver, extended): exhaustive coverage driver (operator only). Same browser/viewport as the harness (playwright chromium, 844x390; VP=1600x900 for the wide run).
// Round 8 adds: the two-step swap (select, then CONFIRM; a tap in the plate's first second is 'early'; a selection left unconfirmed times out to KEEP),
// the room price tag at levels I and II (shot + a tap on it), GALLEY/BUNKS cooldown (a second tap right after 'act'), a tap on the DODGE point just after
// its window, the remembered chest tap in flight, and the VIEW camera button when the viewport is wide (it is not drawn at 390 px high).
// The game is paused and stepped with TOY.advance(ms) (the page's own fast-forward: plain waiting, no state written).
// Every input is a real mouse click at a CSS point (from TOY.targets() / TOY.test.targetAt, both read-only).
// usage: node cover.js <run> <plan>   plan: main | style | weapon | fruit | ult | keep | extra    env VP=WxH (default 844x390), OUTDIR
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const URL = 'http://127.0.0.1:8766/fxkit/pages/fight/lab/v4/index.html';
const RUN = process.argv[2], PLAN = process.argv[3] || 'main';
const OUT = (process.env.OUTDIR || require('path').join(__dirname, 'runs/r8a')) + '/' + RUN;
const [VW, VH] = (process.env.VP || '844x390').split('x').map(Number); fs.mkdirSync(OUT + '/shots', { recursive: true });
const STEP = 50;
const ORDER = ['style', 'weapon', 'fruit', 'ult'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: VW, height: VH } });
  const errs = []; let phase = 'open';
  p.on('pageerror', e => { const r = { phase, msg: String(e), stack: String(e.stack || '').split('\n').slice(0, 5).join(' | ') }; errs.push(r); console.log('!!!! PAGEERROR', JSON.stringify(r)); });
  p.on('console', m => { if (m.type() === 'error') console.log('console.error:', m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.TOY && window.TOY.ready, null, { timeout: 30000 });
  await p.waitForTimeout(1500); await p.evaluate(() => TOY.pause(true));
  const cov = {}; const hit = (k, v) => { cov[k] = (cov[k] || 0) + 1; };
  const events = []; let lastT = -1, atLastT = 0;
  const newSince = L => { const o = []; let c = atLastT; for (const e of L) { if (e.T > lastT) o.push(e); else if (e.T === lastT) { if (c > 0) c--; else o.push(e); } } if (L.length) { const t = L[L.length - 1].T; atLastT = L.filter(e => e.T === t).length; lastT = t; } return o; };
  const read = () => p.evaluate(() => { const s = TOY.state(); const t = TOY.targets(); return { s: { T: s.T, coins: s.coins, mode: s.mode, voyage: s.voyage, sea: s.sea, kings: s.kings, slots: s.slots, choice: s.choice, stronger: s.stronger, chest: s.chest, maw: s.maw, lv: s.lv, ready: s.ready, brig: s.brig.length, ship: s.ship, ships: s.ships, finale: s.finale }, t, log: s.log }; });
  const scan = (want) => p.evaluate((want) => { for (let y = 20; y < 380; y += 6) for (let x = 6; x < 840; x += 6) if (TOY.test.targetAt(x, y) === want) return [x, y]; return null; }, want);
  let st, tg;
  const refresh = async () => { const r = await read(); st = r.s; tg = r.t; for (const e of newSince(r.log)) { if (['cam', 'camskip', 'view', 'board', 'gun', 'crit', 'lock', 'ship', 'kill', 'sink', 'sunk', 'overboard', 'hold'].includes(e.kind)) continue; events.push(e); } };
  let shotN = 0; const shot = async (why) => { const f = OUT + '/shots/' + String(++shotN).padStart(3, '0') + '-' + why.replace(/[^\w]+/g, '_') + '.png'; await p.screenshot({ path: f }); };
  const click = async (pt, why) => { phase = 'click ' + why + ' T' + st.T; await p.mouse.click(pt[0], pt[1]); await p.evaluate(() => TOY.advance(16)); await refresh(); const last = [...events].reverse().find(e => e.kind === 'tap'); const res = last ? last.n : '?'; hit('tap ' + res); const m = /^(style|weapon|fruit|ult):select$/.exec(res); if (m) chSel = m[1]; return res; };
  const adv = async (ms) => { phase = 'advance T' + st.T; await p.evaluate(ms => TOY.advance(ms), ms); await refresh(); };
  await refresh();
  // per-run bookkeeping
  let nextRoomTap = 0, nextUpg = 0, nextSkill = 0, ri = 0, nextMisc = 0, mi = 0;
  const ROOMCYC = ['guns', 'galley', 'bunks', 'brig', 'hold'];
  const MISC = ['counter', 'goal', 'ship', 'cam'];
  const PRICES = { guns: [20, 160, 400], galley: [60, 220, 520], bunks: [140, 300, 640] }, needLog = [];
  const needDone = {}, lastRoomTapT = {}; let chOpenT = null, chSel = null; let dodgeLateDone = {}, lastDodgePt = null, camN = 0;
  const roomCov = {};   // room|lv -> set of results
  const atkSeen = {};   // per king: attack plan
  let atkN = 0, lastAtkKey = null;
  let chestLateDone = false, chooseTipDone = false, strongerReadDone = false;
  let vplan = {};       // per voyage: choice action, auto flags
  const mainChoice = v => v <= 8 ? ORDER[(v - 1) % 4] : v === 9 ? 'keep' : 'timeout';
  const choicePlan = v => PLAN === 'main' ? mainChoice(v) : (v === 1 && !EX) ? PLAN : 'keep';
  const EX = PLAN === 'extra'; const maxV = PLAN === 'main' ? 11 : 2;
  let busyDone = {};
  const skillUse = {};
  let stepN = 0, lastVoy = 1; const t0 = Date.now();
  while (true) {
    stepN++;
    if (st.voyage > maxV || (PLAN !== 'main' && !EX && st.voyage === 2 && st.T - (vplan.v2T || (vplan.v2T = st.T)) > 25000)) break;
    if (stepN > 400000) { console.log('STEP LIMIT'); break; }
    if (st.voyage !== lastVoy) { lastVoy = st.voyage; await shot('voyage' + st.voyage + '_sea' + st.sea); await adv(1000); await shot('voyage' + st.voyage + '_plate'); }
    const v = st.voyage;
    // 1. opening barrel
    if (tg.barrel) { await click(tg.barrel, 'barrel'); await adv(STEP); continue; }
    // 2. choice plate
    if (!st.choice) { chOpenT = null; chSel = null; }
    if (st.choice) {
      const plan = choicePlan(v);
      if (!vplan['shot' + v]) { vplan['shot' + v] = 1; await shot('choice_v' + v); }
      if (chOpenT === null) chOpenT = st.T; const ca = st.T - chOpenT;
      // round 8: a tap in the plate's first second is ignored ('early'); done once per run on a slot, once on KEEP MINE (main v2)
      if (!vplan['early' + v] && ca < 900 && (v === 1 || (PLAN === 'main' && v === 2))) { vplan['early' + v] = 1; const pt = v === 1 ? tg[ORDER[0]] : tg.keep; if (pt) { const r = await click(pt, 'early tap ' + (v === 1 ? ORDER[0] : 'keep')); hit('early ' + r); await shot('choice_early_v' + v); } await adv(STEP); continue; }
      if (ca < 1100) { await adv(STEP); continue; }
      if (!chooseTipDone) { chooseTipDone = true; const pt = tg.buy; await click(pt, 'UPGRADE during choice'); await adv(300); await shot('choice_upg_tip'); continue; }
      if (EX && !vplan['rc' + v]) { vplan['rc' + v] = 1; await click(tg['room:guns'], 'room during choice'); await adv(300); await shot('choice_room_tap'); continue; }
      if (plan === 'timeout') { if (PLAN === 'main' && v === 11 && !chSel) { await click(tg.ult, 'select ult then leave it'); await shot('choice_selected_unconfirmed_v' + v); } await adv(STEP); continue; }
      if (plan === 'keep') { if (PLAN === 'keep' || (PLAN === 'main' && v === 9)) { if (!chSel) { await click(tg.fruit, 'select fruit before KEEP MINE'); await adv(300); continue; } } await click(tg.keep, 'KEEP MINE'); }
      else {
        if (!chSel) { const other = ORDER[(ORDER.indexOf(plan) + 1) % 4]; if (v === 1 && !vplan.change) { vplan.change = 1; await click(tg[other], 'select ' + other + ' (change mind)'); await adv(400); await shot('choice_sel_' + other); continue; } await click(tg[plan], 'select ' + plan); await adv(300); await shot('choice_sel_' + plan + '_v' + v); continue; }
        if (chSel !== plan) { await click(tg[plan], 'reselect ' + plan); await adv(300); await shot('choice_resel_' + plan + '_v' + v); continue; }
        if (!tg.confirm) { hit('NO CONFIRM TARGET'); await adv(STEP); continue; }
        await click(tg.confirm, 'CONFIRM ' + plan);
      }
      await adv(STEP); continue;
    }
    // 3. stronger plate
    if (st.stronger) {
      if (!vplan['sshot' + v]) { vplan['sshot' + v] = 1; await adv(3500); await shot('stronger_v' + v); if (!st.stronger) continue; }
      if (PLAN === 'main' && v === 10) { await adv(STEP); continue; }   // let it close itself (8 s)
      if (!strongerReadDone) { strongerReadDone = true; await click(tg.stronger, 'stronger body'); await adv(200); continue; }
      if (v === 2 && tg.goal) { await click(tg.goal, 'goal during stronger'); }
      await click(tg.sail, 'SAIL ON'); await adv(STEP); continue;
    }
    // 4. chest
    if (st.chest === 'fly' && !chestLateDone) { const pt = await scan('chest'); if (pt) { chestLateDone = true; const r = await click(pt, 'chest in flight'); hit('chest in flight ' + r); await adv(150); await shot('chest_noted_flight_v' + v); } await adv(STEP); continue; }
    if (st.chest === 'deck') { if (PLAN === 'main' && v === 10) { await adv(STEP); continue; } await shot('chest_deck_v' + v); await click(tg.chest, 'chest'); await adv(STEP); continue; }
    // 5. sea monster attack: per king, attack 1 fail (lesson), 2 dodge, 3 fail, 4 dodge ...
    if (st.maw && st.maw.atk) {
      const key = v + ':' + st.T; // new attack detection
      if (!atkSeen.cur || atkSeen.curV !== v || atkSeen.done) { }
      if (tg.dodge) lastDodgePt = tg.dodge;
      if (!tg.dodge && atkSeen.lastWind === true && atkSeen.n === 3 && !dodgeLateDone[v] && lastDodgePt) { dodgeLateDone[v] = 1; const r = await click(lastDodgePt, 'DODGE just after window'); hit('dodge after window -> ' + r); await shot('dodge_after_window_v' + v); await adv(STEP); continue; }
      if (tg.dodge) {
        if (atkSeen.lastWind !== true) { atkSeen.lastWind = true; atkSeen.n = (atkSeen.v === v ? atkSeen.n : 0) + 1; atkSeen.v = v; atkSeen.dodgedThis = false; }
        const want = atkSeen.n === 2 || atkSeen.n === 4;
        if (want && !atkSeen.dodgedThis) { atkSeen.dodgedThis = true; await adv(400); await shot('dodge_prompt_v' + v); if (tg.dodge) await click(tg.dodge, 'DODGE'); await adv(STEP); continue; }
        // failing: do not tap the scene; skills are still ok (skill buttons win over the lure)
      } else atkSeen.lastWind = false;
    } else atkSeen.lastWind = false;
    // 6. hold fire on a live Sea King until it has struck 3 times (lesson bite failed, one dodged, one failed with a coin loss)
    let riseI = -1; for (let i = events.length - 1; i >= 0; i--) if (events[i].kind === 'maw' && events[i].n === 'rise') { riseI = i; break; }
    const kingAtks = riseI < 0 ? 0 : events.slice(riseI).filter(e => e.kind === 'mawatk').length;
    if (st.maw && !st.maw.dead && kingAtks < (EX ? 4 : 3) && !(st.maw.atk === false && kingAtks === 3)) { await adv(STEP); continue; }
    // 7. skills
    if (st.T >= nextSkill) {
      const r = st.ready.map((x, i) => x ? ORDER[i] : null).filter(Boolean);
      if (r.length) { const n = r[0]; if (tg[n]) { const res = await click(tg[n], 'skill ' + n); nextSkill = st.T + 700; await adv(STEP); continue; } }
    }
    // 8. rooms in turn (buy when affordable, act, cool, deny), UPGRADE, misc
    const atkLive = st.maw && st.maw.atk;
    // round 8: the room's price tag "NEED n MORE" at levels I and II (read from the words drawn this frame), a shot, then a tap on that room
    if (!atkLive && st.mode !== 'open') { for (const rm of ['guns', 'galley', 'bunks']) { const lv = st.lv[rm] || 0, pr = PRICES[rm][lv]; if ((lv === 1 || lv === 2) && !needDone[rm + lv] && pr && st.coins < pr && tg['room:' + rm]) {
      const want = 'NEED ' + (pr - st.coins) + ' MORE'; const ws = JSON.stringify(await p.evaluate(() => TOY.words())); if (!ws.includes(want)) continue;
      needDone[rm + lv] = 1; await shot('need_tag_' + rm + lv); const r = await click(tg['room:' + rm], 'room with NEED tag ' + rm + lv); (roomCov[rm + '|' + lv + '(NEED tag shown)'] = new Set()).add(r.split(':').pop()); needLog.push({ rm, lv, T: st.T, tag: want, tapResult: r }); await adv(STEP); break; } } }
    if (!atkLive && st.T >= nextRoomTap && st.mode !== 'open') {
      const rm = ROOMCYC[ri++ % ROOMCYC.length]; const pt = tg['room:' + rm];
      if (EX && pt && ((rm === 'guns' && (st.lv.guns || 0) >= 2 && st.coins >= 400) || ((rm === 'galley' || rm === 'bunks') && st.coins >= ({galley:60,bunks:140})[rm]))) { nextRoomTap = st.T + 1300; await adv(STEP); continue; }
      if (pt) { const lv = st.lv[rm] || 0; lastRoomTapT[rm] = st.T; const res = await click(pt, 'room ' + rm);
        if (!EX && (rm === 'galley' || rm === 'bunks' || rm === 'guns') && res.endsWith('act') && !roomCov[rm + '|' + lv + '(again)']) { const r3 = await click(pt, 'room again ' + rm); (roomCov[rm + '|' + lv + '(again)'] = new Set()).add(r3.split(':').pop()); await adv(150); await shot('room_cool_' + rm + lv); } const k = rm + '|' + lv; (roomCov[k] = roomCov[k] || new Set()).add(res.split(':').pop());
        if (EX && res.endsWith('act')) { const r3 = await click(pt, 'room again ' + rm); (roomCov[k + '(again)'] = roomCov[k + '(again)'] || new Set()).add(r3.split(':').pop()); }
        if (res.endsWith('bought') && !busyDone[rm + lv]) { busyDone[rm + lv] = 1; await adv(200); await refresh(); const r2 = await click(tg['room:' + rm] || pt, 'room busy ' + rm); (roomCov[rm + '|' + lv + '(buying)'] = roomCov[rm + '|' + lv + '(buying)'] || new Set()).add(r2.split(':').pop()); }
      } else hit('no target room:' + rm);
      nextRoomTap = st.T + 1300; await adv(STEP); continue;
    }
    if (!EX && !atkLive && st.T >= nextUpg && st.mode !== 'open') { const res = await click(tg.buy, 'UPGRADE'); hit('UPGRADE ' + res); nextUpg = st.T + 4000; await adv(STEP); continue; }
    if (!atkLive && st.T >= nextMisc && st.mode !== 'open') { const m = MISC[mi++ % MISC.length]; let pt = m === 'ship' ? await scan('ship') : tg[m]; if (pt) { const res = await click(pt, m); if (m === 'cam' && camN++ < 8) { await adv(600); await shot('cam_' + res.split(':').pop()); } if (m === 'goal' && !vplan['goal' + v]) { vplan['goal' + v] = 1; await adv(400); await shot('goal_chart_v' + v); } } nextMisc = st.T + 9000; await adv(STEP); continue; }
    await adv(STEP);
  }
  // keyboard views at the end
  for (const k of ['1', '2', '3', '3']) { phase = 'key ' + k; await p.keyboard.press(k); await adv(500); }
  await shot('end');
  await refresh();
  const summ = { run: RUN, plan: PLAN, wallS: Math.round((Date.now() - t0) / 1000), end: st, pageErrors: errs, cov, needLog, viewport: VW + 'x' + VH, roomCov: Object.fromEntries(Object.entries(roomCov).map(([k, v]) => [k, [...v]])), events };
  fs.writeFileSync(OUT + '/summary.json', JSON.stringify(summ, null, 1));
  const kinds = {}; for (const e of events) { const k = e.kind + ':' + String(e.n === undefined ? '' : e.n).replace(/:\d+$/, ''); kinds[k] = (kinds[k] || 0) + 1; }
  fs.writeFileSync(OUT + '/eventkinds.json', JSON.stringify(kinds, null, 1));
  console.log('END', RUN, 'T', st.T, 'voyage', st.voyage, 'sea', st.sea, 'kings', st.kings, 'lv', JSON.stringify(st.lv), 'slots', JSON.stringify(st.slots), 'coins', st.coins, 'pageerrors', errs.length, 'wall', summ.wallS + 's');
  await b.close(); process.exit(errs.length ? 3 : 0);
})().catch(e => { console.error('DRIVER FAIL', e); process.exit(1); });
