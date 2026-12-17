/* MOCK of window.SLICE (the contract in SPEC.md), for building and testing the HUD before slice.js exists.
   A fake fight on a timer: waves of ~7 s, boss at wave 5 (3 segments, break windows, last stand at segment 2),
   reward, roll, level up, second wind, pushed. Draws a plain deck on canvas#fight so insets can be judged.
   Test hooks: SLICE.test.{hurt(n), secondwind(), pushed(), jump(wave), finish(bool), coins(n), fast(k)} */
(function () {
  'use strict';
  var L = {}, LOG = [], T = 0, K = 1;
  var CARD = { keel: ['KEEL BREAKER', 'KEEL', 4], smoke: ['SMOKE FAN', 'SMOKE', 7], moon: ['MOONWELL', 'MOON', 10], sky: ['SKYFIRE SALUTE', 'SKYFIRE', 25], wire: ['LIVE WIRE', 'WIRE', 10], snuff: ['LANTERN SNUFF', 'SNUFF', 10], beacon: ['LIGHTHOUSE', 'BEACON', 10] };
  var ROLLS = ['wire', 'snuff', 'beacon', 'moon'];
  function card(slot, key) { return { slot: slot, key: key, name: CARD[key][0], word: CARD[key][1], cd: CARD[key][2], charge: 0.4, ready: false, finish: false, queued: false, isNew: false, newT: 0 }; }
  var S = { phase: 'fight', sea: 1, wave: 1, bossIn: 4, best: 0, coins: 0, lv: 1, xp: 0, xpMax: 60, hero: { hp: 1000, max: 1000, lastStand: false }, auto: true, speed: 1, size: 2, waveMode: 'together',
    cards: [card('WEAPON', 'keel'), card('STYLE', 'smoke'), card('FRUIT', 'moon'), card('ULTIMATE', 'sky')], boss: null, roll: { unlocked: false, cost: 150, canAfford: false }, goal: 'BEAT THE BOSS', clip: null };
  var waveT = 0, clipT = 0, fin = false, forceFin = null, bossT = 0, breakT = 0, rollN = 0, phaseT = 0, sw = false, autoT = [0, 0, 0, 0];
  function emit(n, d) { (L[n] || []).forEach(function (f) { try { f(d || {}); } catch (e) { console.error(e); } }); }
  function log(e, v) { LOG.push({ t: +T.toFixed(2), e: e, v: v }); }
  function coin(n, x, y) { S.coins += n; emit('coin', { n: n, x: x === undefined ? 700 + Math.random() * 300 : x, y: y === undefined ? 380 + Math.random() * 80 : y }); }
  function xp(n) { S.xp += n; while (S.xp >= S.xpMax) { S.xp -= S.xpMax; S.xpMax = Math.round(S.xpMax * 1.6); S.lv++; S.hero.max = Math.round(S.hero.max * 1.1); S.hero.hp = S.hero.max; emit('levelup', { lv: S.lv }); log('special', 'levelup'); } }
  function kill(finisher) { var x = 720 + Math.random() * 260, y = 420; emit('kill', { x: x, y: y, finisher: !!finisher }); log('kill', finisher ? 'finisher' : ''); coin(finisher ? 12 : 6, x, y); xp(9); }
  function hurt(n) { S.hero.hp = Math.max(0, S.hero.hp - n); emit('hurt', { dmg: n }); log('hurt', n);
    if (S.hero.hp / S.hero.max <= 0.15) { if (!sw) { sw = true; S.hero.hp = Math.round(S.hero.max * 0.5); emit('secondwind'); log('special', 'second_wind'); } else if (S.hero.hp <= 0) pushed(); } }
  function pushed() { S.phase = 'pushed'; phaseT = 1.5; emit('pushed'); log('special', 'pushed'); }
  function nextWave() { S.wave++; S.best = Math.max(S.best, S.wave - 1); S.bossIn = (5 - (S.wave % 5)) % 5; waveT = 0; fin = false; emit('wave', { n: S.wave }); log('wave', S.wave);
    S.hero.hp = Math.min(S.hero.max, S.hero.hp + Math.round(S.hero.max * 0.15));
    if (S.bossIn === 0) { S.phase = 'boss'; bossT = 0; breakT = 0; S.boss = { name: ['THE HOARD', 'OLD BEACON', 'BARON HOURGLASS'][(S.wave / 5 - 1) % 3], hp: 4200, max: 4200, segs: 3, seg: 0, breakOpen: false }; emit('boss_in', { name: S.boss.name }); log('boss_in', S.boss.name); } }
  function fire(i) { var c = S.cards[i], form = (c.finish || c.key === 'sky') ? 'kill' : 'hit'; c.charge = 0; c.ready = false; c.queued = false; S.clip = { card: i }; clipT = 1.3; emit('card', { i: i, form: form }); log('card', c.word);
    if (S.phase === 'boss' && S.boss) { if (S.boss.breakOpen) { S.boss.hp = Math.max(0, S.boss.max * (1 - (S.boss.seg + 1) / 3)); segDone(); } else S.boss.hp = Math.max(1, S.boss.hp - 260); }
    else if (form === 'kill') { kill(true); if (fin) { kill(); kill(); waveT = 99; } } else waveT += 1.2; }
  function segDone() { S.boss.breakOpen = false; breakT = 0; S.boss.seg++; coin(40, 940, 360); log('payoff', 'segment');
    if (S.boss.seg >= 3) { emit('boss_dead'); log('boss_dead', S.boss.name); S.boss = null; S.hero.lastStand = false; S.phase = 'reward'; phaseT = 2.6; coin(140, 900, 380); xp(60); emit('reward', { coins: 140, xp: 60 }); log('reward', 140);
      S.roll.unlocked = true; S.goal = 'ROLL A NEW SKILL'; if (S.wave % 10 === 0) S.sea++; } }
  var SL = window.SLICE = { ready: true, insets: { top: 92, bottom: 204 }, mock: true,
    state: function () { var o = JSON.parse(JSON.stringify(S)); o.t = T; o.roll.canAfford = S.coins >= S.roll.cost; o.cards.forEach(function (c) { delete c.cd; delete c.newT; }); return o; },
    tap: function (i) { var c = S.cards[i]; if (!c) return 'notready'; if (!c.ready || S.clip) { c.queued = true; emit('queued', { i: i, ready: c.ready }); return 'queued'; } fire(i); return 'fired'; },
    roll: function () { if (!S.roll.unlocked) return 'locked'; if (S.coins < S.roll.cost) return 'poor'; S.coins -= S.roll.cost; S.roll.cost = Math.round(S.roll.cost * 1.8); var k = ROLLS[rollN++ % ROLLS.length], c = card('FRUIT', k); c.isNew = true; c.newT = 6; c.charge = 1; S.cards[2] = c; S.goal = 'REACH WAVE 10'; emit('rolled', { i: 2, name: c.name, word: c.word }); log('special', 'rolled'); return 'rolled'; },
    setAuto: function (b) { S.auto = !!b; }, setSpeed: function (n) { S.speed = n === 2 ? 2 : 1; }, setSize: function (n) { S.size = Math.max(1, Math.min(3, n | 0)); }, setWaveMode: function (s) { S.waveMode = s === 'drip' ? 'drip' : 'together'; },
    on: function (n, f) { (L[n] = L[n] || []).push(f); }, log: function () { return LOG.slice(); },
    secondsLeft: function (i) { var c = S.cards[i]; return c ? Math.max(0, (1 - c.charge) * c.cd) : 0; },
    test: { hurt: hurt, secondwind: function () { sw = false; hurt(S.hero.hp - Math.round(S.hero.max * 0.1)); }, pushed: function () { sw = true; S.hero.hp = 0; pushed(); }, finish: function (b) { forceFin = b; },
      coins: function (n) { coin(n); }, fast: function (k) { K = k; }, jump: function (w) { S.wave = w - 1; S.phase = 'fight'; S.boss = null; nextWave(); } } };
  function step(dt) { dt *= S.speed * K; T += dt;
    if (S.phase === 'pushed') { phaseT -= dt; if (phaseT <= 0) { S.phase = 'fight'; S.hero.hp = S.hero.max; S.wave = Math.max(1, S.wave - 1); waveT = 0; S.boss = null; S.bossIn = (5 - (S.wave % 5)) % 5 || 5; } return; }
    if (S.clip) { clipT -= dt; if (clipT <= 0) S.clip = null; }
    if (!S.clip && S.phase !== 'pushed') for (var q = 0; q < 4; q++) if (S.cards[q].queued && S.cards[q].ready) { fire(q); break; }
    S.cards.forEach(function (c, i) { c.charge = Math.min(1, c.charge + dt / c.cd); c.ready = c.charge >= 1; if (c.isNew) { c.newT -= dt; if (c.newT <= 0) c.isNew = false; }
      c.finish = c.ready && (forceFin === null ? (S.phase === 'boss' ? !!(S.boss && S.boss.breakOpen) : false) : forceFin);
      if (c.ready && S.auto && !S.clip) { autoT[i] += dt; if (autoT[i] > (c.finish ? 0 : 1.2)) { autoT[i] = 0; fire(i); } } else if (!c.ready) autoT[i] = 0; });
    if (S.phase === 'reward') { phaseT -= dt; if (phaseT <= 0) { S.phase = 'fight'; nextWave(); } return; }
    if (S.phase === 'boss' && S.boss) { bossT += dt; var b = S.boss, floor = b.max * (1 - (b.seg + 1) / 3);
      if (!b.breakOpen) { b.hp = Math.max(floor, b.hp - dt * 230); if (b.hp <= floor + 0.5) { b.breakOpen = true; breakT = 2.5; emit('boss_break', { seg: b.seg }); log('special', 'break'); } }
      else { breakT -= dt; if (breakT <= 0) { segDone(); } }
      if (Math.random() < dt * 0.5) hurt(40 + Math.floor(Math.random() * 30));
      if (S.boss && S.boss.seg === 1 && !S.hero.lastStand && S.boss.hp < S.boss.max * 0.55) { hurt(Math.round(S.hero.max * 0.35)); S.hero.lastStand = true; emit('laststand'); log('special', 'last_stand'); }
      return; }
    waveT += dt; fin = waveT > 4.6; if (Math.random() < dt * 0.45) hurt(25);
    if (S.wave === 1 && waveT > 1 && LOG.filter(function (l) { return l.e === 'kill'; }).length === 0) kill();
    if (waveT > 7) { kill(fin); kill(); if (S.wave > 1) kill(); emit('cleared', { n: S.wave }); log('payoff', 'cleared'); nextWave(); } }
  /* the stand-in deck */
  var cv = document.getElementById('fight'), X = cv && cv.getContext('2d'), last = performance.now();
  function draw() { if (!X) return; var w = cv.width, h = cv.height, g = X.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0B1030'); g.addColorStop(0.55, '#1C2A66'); g.addColorStop(0.56, '#243A7A'); g.addColorStop(0.68, '#1A2C60'); X.fillStyle = g; X.fillRect(0, 0, w, h);
    X.fillStyle = '#6A4426'; X.fillRect(0, 470, w, h - 470); X.fillStyle = '#8A5A30'; X.fillRect(0, 470, w, 6); for (var y = 500; y < h; y += 34) { X.fillStyle = '#4A2C14'; X.fillRect(0, y, w, 3); }
    X.fillStyle = '#E8853A'; X.fillRect(430, 362, 56, 140); X.fillStyle = '#2A6E68'; X.fillRect(424, 410, 68, 60);                     /* captain stand-in, 27% of 720 would be 194 px: shown 140 */
    var n = S.phase === 'boss' ? 1 : 3; for (var i = 0; i < n; i++) { X.fillStyle = S.phase === 'boss' ? '#B8283C' : '#8A6A4A'; var bw = S.phase === 'boss' ? 150 : 56, bh = S.phase === 'boss' ? 280 : 140; X.fillRect(700 + i * 110, 502 - bh, bw, bh); }
    X.strokeStyle = 'rgba(255,255,255,.18)'; X.setLineDash([8, 8]); X.strokeRect(0.5, SL.insets.top + 0.5, w - 1, h - SL.insets.top - SL.insets.bottom - 1); X.setLineDash([]); }
  function loop(now) { var dt = Math.min(0.1, (now - last) / 1000); last = now; if (!document.hidden) step(dt); draw(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
})();
