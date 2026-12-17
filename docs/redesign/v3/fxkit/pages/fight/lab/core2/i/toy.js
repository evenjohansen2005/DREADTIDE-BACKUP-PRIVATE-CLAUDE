/* CORE2 variant I "LOOT" (brief 062 + addendum, owner entry 93). The fight as a slot machine:
   every kill throws physical loot that bounces on the deck and is sucked into a rolling counter; a chest pops at every
   wave end; rare GOLD runners cross the deck and must be killed fast; the boss explodes into a fountain.
   Two-way fight: a live simulation plans each stretch of fighting as a dojo clip (enemies wind up and hit back, HP bars,
   3-5 hits per enemy); a card cuts the plan, plays a swarm skill clip (hit part, or the full KILL clip as a FINISHER), and
   a new plan is built from the state at the cut. Knobs: KN. Robots: window.CORE2. */
(function () {
  'use strict';
  var E, COL, W = 256, H = 144, K = 5, GY = 126, HX = 92, FX = 136;
  var KN = {
    heroMax: 160, swing: 340, crit: 7, hitLo: 24, hitHi: 34, wind: 480, atkGap: [1700, 2500], regen: 0.2, secondWind: 0.15,
    foe: { fod: { max: 45, atk: 10 }, norm: { max: 105, atk: 19 }, elite: { max: 240, atk: 28 } }, finishAt: 0.35,
    slots: [0, 26, 52], maxOn: 3, bossEvery: 5, chestRareEvery: 3,
    coin: function () { return 2 + G.wave; }, gem: function () { return 20 + G.wave * 4; },
    loot: { fod: 3, norm: 5, elite: 10 }, gemEvery: 5, finisherMul: 2.5,
    gold: { first: 13.5, every: [26, 34], cross: 5.0, hp: 4, knife: 0.85, coins: 34, gems: 3 },
    zoom: [0.5, 0.63, 0.79], sizeDefault: 1, autoDelay: 1.5
  };
  var SEA_PAL = ['deck', 'tide', 'ember', 'night'];
  var IDS = { fod: ['urchin', 'lampcharm'], norm: ['recruit', 'cadet', 'skeleton', 'juggler', 'smuggler'], elite: ['bruiser'] };
  /* cards: cut = real ms where the HIT part ends (null = the clip only works whole, as a finisher) */
  var SKILLS = {
    keel: { word: 'KEEL', lane: 's1', id: 'keelF', cut: null, dmg: 0, col: '#FFB428' },
    smoke: { word: 'SMOKE', lane: 's2', id: 'smokefan_f', cut: 760, dmg: 70, col: '#C3CBD8' },
    moon: { word: 'MOON', lane: 's1', id: 'moonwellF', cut: 1400, dmg: 95, col: '#FF6FA8' },
    skyfire: { word: 'SKYFIRE', lane: 's2', id: 'skyfire_f', cut: null, dmg: 0, col: '#FF3C6E' },
    lantern: { word: 'LANTERN', lane: 's1', id: 'lanternF', cut: 640, dmg: 85, col: '#FFD23C' },
    beam: { word: 'BEAM', lane: 's3', id: 'lighthouseF', cut: null, dmg: 0, col: '#FFF0A0' }
  };
  var CARDS = [
    { slot: 'WEAPON', icon: 'sword', sk: 'keel', charge: 13, c: 0.3 },
    { slot: 'STYLE', icon: 'fist', sk: 'smoke', charge: 10, c: 0.75 },
    { slot: 'FRUIT', icon: 'fruit', sk: 'moon', charge: 15, c: 0.12 },
    { slot: 'ULTIMATE', icon: 'ult', sk: 'skyfire', charge: 22, c: 0.0 }
  ];
  var NEW_SKILLS = [[0, 'lantern'], [3, 'beam']];   // after boss 1, boss 2 ...
  var BOSSES = ['hoard', 'hourglass', 'owl'];
  var REWARDS = ['h_fireworks', 'h_pinata', 'h_fireworks'];

  /* ------------------------------------------------------------ state */
  var G = { t: 0, speed: 1, auto: true, size: KN.sizeDefault, z: KN.zoom[KN.sizeDefault], zt: KN.zoom[KN.sizeDefault], sea: 0, wave: 1, waveDone: 0, bossN: 0,
    mode: 'boot', heroHp: KN.heroMax, coins: 0, shown: 0, bump: 0, kills: 0, hitN: 0, killN: 0, chestN: 0, uid: 0, pending: [],
    seg: null, skill: null, boss: null, reward: null, land: null, runner: null, nextGold: KN.gold.first, chests: [], loot: [], fly: [], words: [], rings: [], knives: [],
    hand: null, firstTapShown: false, named: {}, queued: -1, heroFlash: 0, lastTap: -9 };
  var LOG = [];
  function log(e, v) { LOG.push({ t: +G.t.toFixed(2), e: e, v: v === undefined ? null : v }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  var R = Math.round;

  /* ------------------------------------------------------------ canvases */
  var ext, Xc, root, world, lab, labC, art, A, hud, Hc, bossCv, bossC, ICON = {}, HEROH = 34, FOEH = {}, GOLDSPR = [];
  function iconCanvas(id, N) { var r = window.ICONKIT.render(id, N), c = document.createElement('canvas'); c.width = r.w; c.height = r.h; var g = c.getContext('2d'), im = g.createImageData(r.w, r.h); im.data.set(r.px); g.putImageData(im, 0, 0); return c; }
  function bboxTop(img) { var g = img.getContext('2d'), d = g.getImageData(0, 0, img.width, img.height).data; for (var y = 0; y < img.height; y++) for (var x = 0; x < img.width; x++) if (d[(y * img.width + x) * 4 + 3] > 40) return y; return 100; }
  function foeHeight(id) { if (!FOEH[id]) FOEH[id] = 130 - bboxTop(E.spr(E.foeH(id), 'idle', 0, true, '', '')); return FOEH[id]; }
  function goldCopy() { var ramp = ['#5A3A08', '#A8600A', '#E89A1C', '#FFD23C', '#FFF4B0'], h = E.foeH('runner');
    for (var k = 0; k < 4; k++) { var s = E.spr(h, 'walkin', k, true, '', ''), c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'); g.drawImage(s, 0, 0); var im = g.getImageData(0, 0, 200, 150), d = im.data;
      for (var i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; var l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, q = ramp[Math.min(4, Math.floor(l * 5.5))], n = parseInt(q.slice(1), 16); d[i] = n >> 16; d[i + 1] = (n >> 8) & 255; d[i + 2] = n & 255; d[i + 3] = 255; }
      g.putImageData(im, 0, 0); GOLDSPR.push(c); } }

  /* camera: world px (1280 x 720 frame) -> screen. Fs = where the fight's ground point sits on screen */
  var FW = [570, 630], FS = [570, 560];
  function camT() { var z = G.z; return { z: z, tx: FS[0] - z * FW[0], ty: FS[1] - z * FW[1] }; }
  function artX(sx) { var c = camT(); return (sx - c.tx) / (c.z * K); }
  function toS(ax, ay) { var c = camT(); return [c.tx + c.z * ax * K, c.ty + c.z * ay * K]; }

  /* ================================================================ THE PLANNER: one stretch of live fighting as a clip */
  var segN = 0;
  function spec(kind) { var ids = IDS[kind], b = KN.foe[kind], sc = 1 + G.sea * 0.35 + (G.wave % KN.bossEvery) * 0.06; return { uid: ++G.uid, kind: kind, id: ids[G.uid % ids.length], max: R(b.max * sc), atk: R(b.atk * (1 + G.sea * 0.2)) }; }
  function waveSpecs(n) { var m = (n - 1) % KN.bossEvery, L;
    if (m === 0) L = ['fod', 'norm', 'fod']; else if (m === 1) L = ['norm', 'fod', 'norm', 'fod']; else if (m === 2) L = ['norm', 'norm', 'fod', 'norm']; else L = ['fod', 'elite', 'norm', 'fod'];
    return L.map(spec); }

  function plan(st) {
    var c = new E.Clip('i_seg', 'LIVE'), B = window.BEATS, ev = [], acts = [], swings = [], flinch = [], heroHist = [[-1e9, st.heroHp]];
    var pal = SEA_PAL[G.sea % SEA_PAL.length]; c.bg = function () { return pal; };
    function slotOf(a, g) { var s = a.slots[0][1]; for (var i = 0; i < a.slots.length; i++) if (a.slots[i][0] <= g) s = a.slots[i][1]; return s; }
    function slotDx(a, g) { var cur = a.slots[0], prev = a.slots[0]; for (var i = 0; i < a.slots.length; i++) if (a.slots[i][0] <= g) { prev = i ? a.slots[i - 1] : a.slots[i]; cur = a.slots[i]; }
      return lerp(KN.slots[prev[1]], KN.slots[cur[1]], eo((g - cur[0]) / 240)); }
    function mk(sp, enterG, hp, slot, fin) {
      var f = new E.Foe(E.foeH(sp.id), FX, enterG, 240), a = { sp: sp, f: f, hp: hp, hist: [[-1e9, hp]], slots: [[-1e9, slot]], arrive: enterG + 240, dead: null, nextAtk: Math.max(0, enterG + 240) + rnd(600, 1400), atk: [], cur: null, fin: fin || null };
      f.pose = function (g) { var dx = slotDx(a, g), len, i;
        for (i = 0; i < a.atk.length; i++) { var k = a.atk[i]; if (k.cancel && g >= k.cancel) continue;
          if (g >= k.w && g < k.s) { len = window.PEOPLE.len(f.h, 'windup') || 4; return { anim: 'windup', tick: Math.min(len - 1, Math.floor((g - k.w) / (KN.wind / len))), dx: dx + 2 }; }
          if (g >= k.s && g < k.s + 240) { len = window.PEOPLE.len(f.h, 'attack') || 4; return { anim: 'attack', tick: Math.min(len - 1, Math.floor((g - k.s) / 60)), dx: dx - 8 * Math.sin(Math.PI * clamp((g - k.s) / 240, 0, 1)) }; } }
        var lastS = a.slots[a.slots.length - 1][0]; if (g < a.arrive || (g - lastS < 240 && g >= lastS)) return { anim: 'walkin', tick: Math.floor(g / 45) & 3, dx: dx };
        return { anim: 'idle', tick: Math.floor(g / 100) % 8, dx: dx }; };
      acts.push(a); c.foes.push(f); return a; }
    (st.foes || []).forEach(function (o, i) { mk(o.sp, -1000, o.hp, i, o.fin); });
    var pending = (st.pending || []).slice(), heroHp = st.heroHp, g = st.opening ? -40 : 0, nextHit = st.firstHit || 260, spawnAt = st.spawnDelay || 0, end = null, crits = 0;
    function alive() { return acts.filter(function (a) { return a.dead === null; }); }
    function reslot(g2) { alive().sort(function (p, q) { return slotOf(p, g2) - slotOf(q, g2); }).forEach(function (a, i) { if (slotOf(a, g2) !== i) a.slots.push([g2, i]); }); }
    function heroHit(a, g2) {
      G.hitN++; var crit = G.hitN % KN.crit === 0, kind = ['a', 'b', 'c'][G.hitN % 3], dmg = R(rnd(KN.hitLo, KN.hitHi) * (crit ? 2.2 : 1)), f = a.f, px = f.posAt(g2).x + slotDx(a, g2);
      swings.push({ b: g2 - 75, kind: crit ? 'c' : kind });
      if (kind === 'a' && !crit) c.fx.push({ type: 'arc', g0: g2 - 22, x: HX + 14, y: GY - 34, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 120 });
      else if (kind === 'b' && !crit) c.fx.push({ type: 'arc', g0: g2 - 22, x: HX + 20, y: GY - 18, r: 18, a0: -2.4, a1: 0.7, th: 5, life: 110, sq: 0.7 });
      else c.fx.push({ type: 'line', g0: g2 - 16, x0: HX + 18, y0: GY - 30, x1: px + 24, y1: GY - 30, w: crit ? 4 : 3, life: 140, col: crit ? COL.pale : undefined, deep: crit ? COL.red : undefined });
      a.hp -= dmg; var kill = a.hp <= 0;
      var o = { dmg: dmg, size: crit ? 3 : 2, ncol: crit ? COL.gold : COL.pale, nshade: crit ? COL.orange : COL.gold, plate: crit ? 'burst' : undefined, kb: 0, stop: kill ? 60 : crit ? 50 : 24, shake: crit || kill ? 2 : 1, star: crit ? 12 : 7, col: crit ? COL.red : undefined, sparks: crit ? 9 : 5, sx: slotDx(a, g2), white: 30, numLife: 460 };
      if (kill) { G.killN++; var death = crit ? 'shatter' : ['star', 'split', 'star', 'shatter'][G.killN % 4]; o.kill = 1; o.death = death; o.launch = [220 + (G.killN % 3) * 50, -420, 12]; }
      c.hit(f, g2, o);
      if (kill) { f.death.hold = o.stop; B.deathFx(c, f, g2, o.death, { life: 380 }); a.dead = g2; if (a.cur) { a.cur.cancel = g2; a.cur = null; } a.hist.push([g2, 0]); reslot(g2 + 90);
        ev.push({ g: g2, e: 'kill', a: a, x: px - 4, kind: a.sp.kind, fin: false }); }
      else { a.hist.push([g2, a.hp]); ev.push({ g: g2, e: 'hit', v: dmg });
        if (!a.fin && a.sp.max >= 100 && a.hp <= a.sp.max * KN.finishAt) { a.fin = g2; ev.push({ g: g2, e: 'finish', a: a }); } }
    }
    function strike(a, g2) {
      var dmg = R(a.sp.atk * rnd(0.85, 1.15)); heroHp -= dmg; flinch.push(g2);
      c.shakes.push({ g: g2, amp: 2, dur: 160, dir: 'x' });
      c.fx.push({ type: 'star', g0: g2, x: HX - 2, y: GY - 28, L: 7, col: COL.red, life: 120 });
      c.nums.push({ g0: g2, x: HX - 14, y: GY - HEROH - 14, v: String(dmg), s: 2, col: '#FF8A7A', shade: COL.redD, life: 520 });
      ev.push({ g: g2, e: 'hurt', v: dmg }); heroHist.push([g2, Math.max(1, heroHp)]); nextHit = Math.max(nextHit, g2 + 180);
      if (heroHp <= KN.heroMax * KN.secondWind) { heroHp = KN.heroMax; heroHist.push([g2 + 260, heroHp]); ev.push({ g: g2 + 260, e: 'wind' }); }
    }
    while (g < 60000) {
      var al = alive(), on = al.length;
      if (pending.length && on < KN.maxOn && g >= spawnAt) { var sp = pending.shift(); mk(sp, g, sp.max, on); spawnAt = g + 520; continue; }
      if (!on && !pending.length) { end = g + 520; break; }
      var front = null; al.forEach(function (a) { if (slotOf(a, g) === 0 && g >= a.arrive && (!front)) front = a; });
      if (front && g >= nextHit && g - front.slots[front.slots.length - 1][0] > 200) { heroHit(front, g); nextHit = g + KN.swing; }
      al = alive();
      al.forEach(function (a) { if (a.dead !== null || g < a.arrive || slotOf(a, g) > 1) return;
        if (!a.cur && g >= a.nextAtk) { a.cur = { w: g, s: g + KN.wind }; a.atk.push(a.cur); ev.push({ g: g, e: 'wind_up', a: a }); }
        if (a.cur && g >= a.cur.s) { strike(a, g); a.cur = null; a.nextAtk = g + rnd(KN.atkGap[0], KN.atkGap[1]); } });
      g += 10;
    }
    c.dur = end; c.keys = [];
    c.hero = function (g2) { var i, fl = null; for (i = flinch.length - 1; i >= 0; i--) if (g2 >= flinch[i]) { fl = flinch[i]; break; }
      if (fl !== null && g2 - fl < 170) return { anim: 'hit', tick: g2 - fl < 80 ? 1 : 2, x: HX - 3 };
      var s = null; for (i = swings.length - 1; i >= 0; i--) if (g2 >= swings[i].b) { s = swings[i]; break; }
      if (!s || g2 - s.b > 560) return E.idle(g2); return E.swing2(g2, s.b, { kind: s.kind, ant: 45, str: 30, lunge: s.kind === 'c' ? 10 : 6 }); };
    var key = 'n' + (++segN); E.def('i_seg', key, function () { return c; });
    return { key: 'i_seg/' + key, c: E.get('i_seg', key), ev: ev, acts: acts, heroHist: heroHist, pendingLeft: pending, slotOf: slotOf, slotDx: slotDx, evi: 0 };
  }
  function histAt(h, g) { var v = h[0][1]; for (var i = 0; i < h.length; i++) if (h[i][0] <= g) v = h[i][1]; return v; }

  /* state of a running plan at real ms t (for a cut) */
  function stateAt(P, t) { var c = P.c, g = c.warp(t), foes = [], pend = [];
    P.acts.forEach(function (a) { if (a.f.enter > g) { pend.push(a.sp); return; } if (a.dead !== null && a.dead <= g) return; foes.push({ sp: a.sp, hp: histAt(a.hist, g), fin: a.fin !== null && a.fin <= g ? a.fin : null, slot: P.slotOf(a, g) }); });
    foes.sort(function (p, q) { return p.slot - q.slot; });
    return { foes: foes, pending: pend.concat(P.pendingLeft), heroHp: histAt(P.heroHist, g) }; }

  /* ================================================================ DIRECTOR */
  function startPlan(st, keepPrev) {
    var P = plan(st); G.seg = P; G.mode = 'fight'; E.setClip(P.key); E.S.paused = true; if (!keepPrev) E.S.prev = null;
  }
  function liveFoes() { if (G.mode !== 'fight' || !G.seg) return []; var P = G.seg, g = P.c.warp(E.S.t);
    return P.acts.filter(function (a) { return a.f.enter <= g && (a.dead === null || a.dead > g); }); }
  function target() { var L = liveFoes(), P = G.seg; if (!L.length) return null; var g = P.c.warp(E.S.t); L.sort(function (p, q) { return P.slotOf(p, g) - P.slotOf(q, g); });
    var a = L[0]; return g >= a.arrive ? a : null; }

  function tickFight(dtms) {
    var P = G.seg, c = P.c; E.S.t += dtms; var t = E.S.t;
    while (P.evi < P.ev.length && c.realOf(P.ev[P.evi].g) <= t) { fire(P.ev[P.evi]); P.evi++; }
    if (t >= c.realDur()) waveEnd();
  }
  function fire(e) {
    if (e.e === 'kill') { G.kills++; log('kill', e.a.sp.id); spillLoot(e.x, GY - 24, e.kind, false); chargeAll(0.06); }
    else if (e.e === 'hit') log('hit', e.v);
    else if (e.e === 'hurt') { log('hurt', e.v); G.heroHp = Math.max(1, G.heroHp - e.v); }
    else if (e.e === 'wind') { log('special', 'second_wind'); G.heroHp = KN.heroMax; G.heroFlash = 1; word('SECOND WIND', 640, 250, '#7CF09A', 64, 1.2); }
    else if (e.e === 'finish') { if (!G.named.finish) { G.named.finish = 1; } }
  }
  function waveEnd() {
    var P = G.seg, st = stateAt(P, P.c.realDur() + 1); G.heroHp = st.heroHp;
    G.waveDone++; G.heroHp = Math.min(KN.heroMax, G.heroHp + KN.heroMax * KN.regen);
    dropChest();
    if (G.waveDone % KN.bossEvery === KN.bossEvery - 1 && G.m2) { G.wave++; log('wave', G.wave); startBoss(); return; }
    G.wave++; log('wave', G.wave);
    startPlan({ foes: [], pending: waveSpecs(G.wave), heroHp: G.heroHp, spawnDelay: 650, firstHit: 900 }, true);
  }

  /* ------------------------------------------------------------ cards */
  function chargeAll(x) { CARDS.forEach(function (cd) { if (cd.c < 1) cd.c = Math.min(1, cd.c + x); }); }
  function tickCards(dt) {
    var busy = G.mode !== 'fight';
    CARDS.forEach(function (cd, i) { if (cd.c < 1 && !busy) { cd.c = Math.min(1, cd.c + dt / cd.charge); if (cd.c >= 1) cd.full = G.t; } if (cd.c >= 1 && cd.full === undefined) cd.full = G.t; });
    if (G.mode === 'boss') { var bt = G.boss.t; CARDS.forEach(function (cd, i) { if (cd.c >= 1 && G.auto && G.t - cd.full > KN.autoDelay && bt > 2800 && bt < 7400) bossCard(i); }); return; }
    if (G.mode !== 'fight' || !target()) return;
    if (G.queued >= 0 && CARDS[G.queued].c >= 1) { var q = G.queued; G.queued = -1; fireCard(q); return; }
    if (!G.auto) return;
    var best = -1; CARDS.forEach(function (cd, i) { if (cd.c >= 1 && G.t - cd.full >= KN.autoDelay && (best < 0 || cd.full < CARDS[best].full)) best = i; });
    if (best >= 0) fireCard(best);
  }
  function fireCard(i) {
    var cd = CARDS[i], sk = SKILLS[cd.sk], P = G.seg, t = E.S.t, tg = target(); if (!tg) { G.queued = i; return; }
    var st = stateAt(P, t); G.heroHp = st.heroHp;
    var tgt = st.foes[0], rest = st.foes.slice(1), killMode = sk.cut === null || tgt.hp <= sk.dmg, finisher = killMode && (tgt.fin !== null || tgt.hp <= tgt.sp.max * KN.finishAt);
    cd.c = 0; cd.full = undefined; cd.fired = G.t; log('card', sk.word);
    var c = E.DEFS[sk.lane][sk.id](); if (c.foes[0]) { c.foes[0].h = E.foeH(tgt.sp.id); }
    c.count = null;
    var key = 'k' + (++segN); E.def('i_sk', key, function () { return c; }); E.setClip('i_sk/' + key); E.S.prev = null; E.S.paused = true; c = E.get('i_sk', key);
    var killT = c.kills.length ? c.realOf(c.kills[0]) : c.realDur() * 0.6;
    G.skill = { c: c, card: i, sk: sk, tgt: tgt, rest: rest, pending: st.pending, kill: killMode, fin: finisher, killT: killT, done: false, endT: killMode ? c.realDur() : sk.cut, t0: G.t };
    G.mode = 'skill'; G.seg = null;
    if (finisher) { log('special', 'finisher'); word('FINISHER', 640, 210, sk.col, 76, 1.0); }
  }
  function tickSkill(dtms) {
    var S = G.skill; E.S.t += dtms; var t = E.S.t;
    if (S.kill && !S.done && t >= S.killT) { S.done = true; G.kills++; log('kill', S.tgt.sp.id); var f = S.c.foes[0], p = f ? f.posAt(S.c.kills[0] || 0) : { x: FX }; spillLoot(p.x - 4, GY - 26, S.tgt.sp.kind, S.fin); chargeAll(0.06); }
    if (t >= S.endT) {
      var foes = S.rest.slice(); if (!S.kill) { var h = S.tgt.hp - S.sk.dmg; foes.unshift({ sp: S.tgt.sp, hp: h, fin: S.tgt.fin || (h <= S.tgt.sp.max * KN.finishAt ? 1 : null) }); log('hit', S.sk.dmg); }
      G.skill = null;
      if (!foes.length && !S.pending.length) { startPlan({ foes: [], pending: [], heroHp: G.heroHp }, false); return; }
      startPlan({ foes: foes, pending: S.pending, heroHp: G.heroHp, firstHit: 240, spawnDelay: 150 }, false);
    }
  }

  /* ------------------------------------------------------------ boss (M2 world) */
  function startBoss() {
    var id = BOSSES[G.bossN % BOSSES.length], b = M2.get(id); G.mode = 'boss'; E.S.clip = null; G.boss = { b: b, t: 0, hp: 1, card: 0, hurt: false, dead: false, cards: [] };
    log('boss_in', id); G.zt = 1;
  }
  function bossCard(i) { var cd = CARDS[i], sk = SKILLS[cd.sk]; cd.c = 0; cd.full = undefined; log('card', sk.word); G.boss.card = Math.min(0.6, G.boss.card + 0.2); G.boss.cards.push({ t: G.boss.t, i: i, col: sk.col, word: sk.word }); log('hit', 900); }
  function tickBoss(dtms) {
    var B = G.boss, b = B.b; B.t += dtms; var k = b.keys;
    var scripted = B.t < k.trick + 500 ? 1 : B.t < k.brk ? 1 - 0.95 * clamp((B.t - k.trick - 500) / (k.brk - k.trick - 500), 0, 1) : 0;
    B.hp = Math.min(scripted, 1 - B.card); if (B.t >= k.brk) B.hp = 0;
    if (!B.hurt && B.t >= k.trick) { B.hurt = true; var d = R(KN.heroMax * 0.34); G.heroHp = Math.max(1, G.heroHp - d); log('hurt', d); B.hurtT = B.t; B.hurtV = d;
      if (G.heroHp <= KN.heroMax * KN.secondWind) { G.heroHp = KN.heroMax; log('special', 'second_wind'); G.heroFlash = 1; word('SECOND WIND', 640, 250, '#7CF09A', 64, 1.2); } }
    if (!B.dead && B.t >= k.brk) { B.dead = true; log('boss_dead', b.id); log('special', 'fountain'); fountain(); }
    if (B.t >= b.dur) { G.boss = null; G.bossN++; startReward(); }
  }
  function drawBoss() { var B = G.boss; M2.render(B.b, Math.min(B.t, B.b.dur - 1), bossC); labC.setTransform(1, 0, 0, 1, 0, 0); labC.imageSmoothingEnabled = false; labC.drawImage(bossCv, 0, 0);
    labC.drawImage(bossCv, 1277, 0, 1, 96, 360, 0, 920, 96); }   // their own name bar and counter are replaced by ours

  /* ------------------------------------------------------------ reward (m6 haul clip) then the NEW skill lands on a card */
  function startReward() {
    var id = REWARDS[(G.bossN - 1) % REWARDS.length], c = E.DEFS.m6[id](); c.count = null; var key = 'r' + (++segN); E.def('i_rw', key, function () { return c; });
    E.setClip('i_rw/' + key); E.S.prev = null; E.S.paused = true; G.mode = 'reward'; G.reward = { c: E.get('i_rw', key) };
  }
  function tickReward(dtms) { E.S.t += dtms; if (E.S.t >= G.reward.c.realDur()) { G.reward = null; landSkill(); } }
  function landSkill() {
    var ns = NEW_SKILLS[(G.bossN - 1) % NEW_SKILLS.length]; G.land = { t: 0, card: ns[0], sk: ns[1] }; log('reward', SKILLS[ns[1]].word);
    G.sea++; G.waveDone++; G.wave++; log('wave', G.wave);
    startPlan({ foes: [], pending: waveSpecs(G.wave), heroHp: Math.min(KN.heroMax, G.heroHp + KN.heroMax * 0.5), spawnDelay: 900, firstHit: 1200 }, false);
  }

  /* ================================================================ LOOT */
  function spillLoot(x, y, kind, fin) {
    var n = KN.loot[kind] || 4, gem = G.killN % KN.gemEvery === 0; if (fin) { n = R(n * KN.finisherMul); gem = true; }
    for (var i = 0; i < n; i++) addLoot('coin', x, y, rnd(-70, 110), rnd(-200, -110));
    if (gem) addLoot('gem', x, y, rnd(-20, 50), -230);
    if (fin) { G.rings.push({ x: x, y: y, t: 0, col: '#FFD23C', r: 26 }); }
  }
  function addLoot(kind, x, y, vx, vy, delay) { G.loot.push({ k: kind, x: x, y: y, vx: vx, vy: vy, gy: GY + rnd(-1, 7), st: 'air', rest: 0, d: delay || 0, spin: Math.random() * 4, v: kind === 'gem' ? KN.gem() : KN.coin() }); }
  function tickLoot(dt) {
    G.loot.forEach(function (o) {
      if (o.d > 0) { o.d -= dt; return; }
      o.spin += dt * 12;
      if (o.st === 'air') { o.vy += 640 * dt; o.x += o.vx * dt; o.y += o.vy * dt; var lo = artX(20), hi = artX(1260); if (o.x < lo) { o.x = lo; o.vx = Math.abs(o.vx); } if (o.x > hi) { o.x = hi; o.vx = -Math.abs(o.vx) * 0.5; }
        if (o.y >= o.gy && o.vy > 0) { o.y = o.gy; o.vy *= -0.42; o.vx *= 0.6; if (Math.abs(o.vy) < 38) { o.st = 'rest'; o.vy = 0; } } }
      else if (o.st === 'rest') { o.rest += dt; if (o.rest > 0.42 + (o.k === 'gem' ? 0.3 : 0)) suck(o); }
    });
    G.loot = G.loot.filter(function (o) { return o.st !== 'gone'; });
    G.fly.forEach(function (f) { f.t += dt; if (f.t >= f.dur && !f.done) { f.done = true; G.coins += f.v; G.bump = 1; } });
    G.fly = G.fly.filter(function (f) { return !f.done; });
  }
  function counterPos() { return [1118, 40]; }
  function suck(o) { o.st = 'gone'; var s = toS(o.x, o.y), cp = counterPos(); G.fly.push({ k: o.k, x0: s[0], y0: s[1], x1: cp[0], y1: cp[1], t: 0, dur: 0.38 + Math.random() * 0.18 + (o.k === 'gem' ? 0.15 : 0), v: o.v, sz: G.z * K, spin: o.spin }); }
  function magnet(sx, sy) { G.loot.forEach(function (o) { if (o.st !== 'gone' && o.d <= 0) suck(o); }); G.rings.push({ sx: sx, sy: sy, t: 0, col: '#FFF4D8', r: 30, screen: 1 }); G.chests.forEach(function (ch) { if (ch.st === 'wait') ch.open = Math.min(ch.open, ch.t); }); }

  function dropChest() {
    G.chestN++; var rare = G.chestN % KN.chestRareEvery === 0; G.chests.push({ x: 150, y: -20, vy: 0, st: 'fall', t: 0, open: 0.75, rare: rare });
    if (!G.named.loot) { G.named.loot = 1; word('LOOT', 640, 200, '#FFD23C', 80, 1.1); }
  }
  function tickChests(dt) {
    G.chests.forEach(function (ch) { ch.t += dt;
      if (ch.st === 'fall') { ch.vy += 700 * dt; ch.y += ch.vy * dt; if (ch.y >= GY) { ch.y = GY; if (ch.vy > 90) ch.vy *= -0.3; else { ch.st = 'wait'; ch.t = 0; } } }
      else if (ch.st === 'wait' && ch.t >= ch.open) { ch.st = 'open'; ch.t = 0; log('special', ch.rare ? 'chest_rare' : 'chest'); }
      else if (ch.st === 'open' && !ch.spilled && ch.t >= 0.22) { ch.spilled = true; var n = ch.rare ? 16 : 10; for (var i = 0; i < n; i++) addLoot('coin', ch.x, GY - 10, rnd(-60, 70), rnd(-260, -150), i * 0.025); addLoot('gem', ch.x, GY - 10, rnd(-10, 20), -280, 0.1); if (ch.rare) { addLoot('gem', ch.x, GY - 10, -30, -300, 0.18); addLoot('gem', ch.x, GY - 10, 30, -260, 0.26); } }
      else if (ch.st === 'open' && ch.t > 1.6) ch.st = 'gone'; });
    G.chests = G.chests.filter(function (ch) { return ch.st !== 'gone'; });
  }
  function fountain() { var x = 202, y = 92; for (var i = 0; i < 60; i++) addLoot(i % 9 === 0 ? 'gem' : 'coin', x + rnd(-10, 10), y, rnd(-150, 60), rnd(-330, -180), i * 0.018); G.rings.push({ x: x, y: y, t: 0, col: '#FFD23C', r: 46 }); word('JACKPOT', 640, 180, '#FFD23C', 96, 1.4); }

  /* ------------------------------------------------------------ GOLD runner */
  function tickGold(dt) {
    if (!G.runner && G.mode === 'fight' && G.t >= G.nextGold) { G.runner = { t: 0, hp: KN.gold.hp, hits: [], knife: 0.6, dead: null, x0: artX(1310), x1: artX(-40) }; log('special', 'gold'); if (!G.named.gold) { G.named.gold = 1; word('GOLD!', 640, 200, '#FFD23C', 80, 1.1); } G.nextGold = G.t + rnd(KN.gold.every[0], KN.gold.every[1]); }
    var r = G.runner; if (!r) return; r.t += dt;
    if (r.dead === null) {
      r.x = lerp(r.x0, r.x1, r.t / KN.gold.cross); r.y = GY - 4;
      if (Math.random() < dt * 5) addLoot('coin', r.x, GY - 20, rnd(-20, 20), -120);
      if (G.auto && G.mode !== 'boss') { r.knife -= dt; if (r.knife <= 0) { r.knife = KN.gold.knife; G.knives.push({ t: 0, x0: HX + 8, y0: GY - 26 }); } }
      if (r.t >= KN.gold.cross) { G.runner = null; log('special', 'gold_escaped'); return; }
    } else if (r.t - r.dead > 0.9) G.runner = null;
    G.knives.forEach(function (k) { k.t += dt; if (k.t >= 0.2 && !k.done) { k.done = true; if (G.runner && G.runner.dead === null) hitGold(); } });
    G.knives = G.knives.filter(function (k) { return !k.done; });
  }
  function hitGold() { var r = G.runner; r.hp--; r.hits.push(r.t); log('hit', 1); for (var i = 0; i < 3; i++) addLoot('coin', r.x, GY - 22, rnd(-40, 60), rnd(-200, -120));
    if (r.hp <= 0) { r.dead = r.t; G.kills++; log('kill', 'gold'); var fast = r.t < KN.gold.cross * 0.5; log('special', fast ? 'jackpot_fast' : 'jackpot');
      var n = KN.gold.coins * (fast ? 2 : 1); for (var j = 0; j < n; j++) addLoot(j % 11 === 0 ? 'gem' : 'coin', r.x, GY - 24, rnd(-120, 120), rnd(-340, -160), j * 0.012);
      G.rings.push({ x: r.x, y: GY - 24, t: 0, col: '#FFD23C', r: 40 }); word(fast ? 'JACKPOT x2' : 'JACKPOT', 640, 190, '#FFD23C', 88, 1.3); } }

  function word(s, x, y, col, size, life) { G.words.push({ s: s, x: x, y: y, col: col, size: size, life: life, t: 0 }); }

  /* ================================================================ DRAW: art layer (world space, 256 x 144) */
  function px(x, y, w, h, c) { A.fillStyle = c; A.fillRect(R(x), R(y), w, h); }
  function drawCoin(g, x, y, spin, s) { var w = [3, 2, 1, 2][Math.floor(spin) & 3]; g.fillStyle = '#7A4A08'; g.fillRect(R(x - w / 2 - 0.5) - 0, R(y) - 1, w + 1, 4); g.fillStyle = '#FFD23C'; g.fillRect(R(x - w / 2), R(y) - 1, w, 3); if (w > 1) { g.fillStyle = '#FFF4B0'; g.fillRect(R(x - w / 2), R(y) - 1, 1, 1); } }
  function drawGem(g, x, y) { x = R(x); y = R(y); g.fillStyle = '#1A4CA8'; g.fillRect(x - 2, y - 2, 5, 3); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x, y + 2, 1, 1); g.fillStyle = '#3C96FF'; g.fillRect(x - 1, y - 2, 3, 3); g.fillStyle = '#BFE0FF'; g.fillRect(x - 1, y - 2, 1, 1); g.fillStyle = '#FFFFFF'; g.fillRect(x + 2, y - 4, 1, 1); }
  function bar(x, y, w, frac, col, flash) { x = R(x); y = R(y); px(x - 1, y - 1, w + 2, 4, '#140C1C'); px(x, y, w, 2, '#3A1422'); px(x, y, Math.max(0, R(w * clamp(frac, 0, 1))), 2, flash ? '#FFFFFF' : col); px(x, y, Math.max(0, R(w * clamp(frac, 0, 1))), 1, flash ? '#FFF4D8' : shade(col)); }
  function shade(c) { return c === '#E8402C' ? '#FF8A7A' : c === '#3FBF5F' ? '#B8F07C' : '#FFF4D8'; }
  function drawArt() {
    A.setTransform(1, 0, 0, 1, 0, 0); A.clearRect(0, 0, 640, 360); A.setTransform(1, 0, 0, 1, 192, 108); var blink = (Math.floor(G.t * 8) & 1) === 1;
    /* shadows + chests */
    G.chests.forEach(function (ch) { var x = R(ch.x), y = R(ch.y), rare = ch.rare, op = ch.st === 'open', sq = ch.st === 'wait' ? (Math.floor(ch.t * 20) & 1) : 0;
      px(x - 9, GY, 18, 2, 'rgba(20,12,28,0.45)');
      if (op) { var u = clamp(ch.t / 0.3, 0, 1), cl = rare ? ['#3C96FF', '#BFE0FF'] : ['#FFB428', '#FFF0B0']; A.fillStyle = cl[0]; for (var i = 0; i < 4; i++) A.fillRect(x - 6 + i * 3, y - 10 - R(70 * u), 2, R(70 * u)); A.fillStyle = cl[1]; A.fillRect(x - 3, y - 10 - R(60 * u), 6, R(60 * u)); }
      px(x - 8 + sq, y - 9, 16, 9, '#6B3A18'); px(x - 8 + sq, y - 9, 16, 1, '#A8642C'); px(x - 8 + sq, y - 6, 16, 1, rare ? '#3C96FF' : '#FFC83A'); px(x - 1 + sq, y - 7, 3, 3, rare ? '#BFE0FF' : '#FFF0A0');
      if (op) { px(x - 9, y - 17, 18, 4, '#8A4A20'); px(x - 9, y - 17, 18, 1, '#C07040'); } else { px(x - 8 + sq, y - 13, 16, 4, '#8A4A20'); px(x - 8 + sq, y - 13, 16, 1, '#C07040'); px(x - 8 + sq, y - 10, 16, 1, '#3A1E0C'); }
      px(x - 9 + sq, y - 14, 1, 14, '#2A1408'); px(x + 8 + sq, y - 14, 1, 14, '#2A1408'); });
    /* extra live foes during a skill (the clip only holds its target) */
    if (G.mode === 'skill' && G.skill) { G.skill.rest.forEach(function (o, i) { var x = FX + KN.slots[Math.min(2, i + 1)] + 6; E.fig(A, E.foeH(o.sp.id), { anim: 'idle', tick: Math.floor(G.t * 10) % 8, x: x, y: GY, flip: true }); bar(x - 8, GY - foeHeight(o.sp.id) - 6, 16, o.hp / o.sp.max, COL.red, o.fin && blink); }); }
    /* the GOLD runner */
    var r = G.runner; if (r && r.x !== undefined) { var dead = r.dead !== null, da = dead ? r.t - r.dead : 0; if (!dead || da < 0.5) {
      var img = GOLDSPR[Math.floor(r.t * 14) & 3], yy = dead ? GY - 4 - 80 * da + 200 * da * da : r.y, hitRecent = r.hits.length && r.t - r.hits[r.hits.length - 1] < 0.12;
      px(r.x - 8, GY - 3, 16, 2, 'rgba(20,12,28,0.4)'); A.save(); if (dead) { A.translate(R(r.x), R(yy) - 20); A.rotate(da * 10); A.drawImage(img, -100, -110); } else A.drawImage(img, R(r.x) - 100 + (hitRecent ? 2 : 0), R(yy) - 130); A.restore();
      if (Math.floor(G.t * 10) % 3 === 0) px(r.x + rnd(-8, 8), yy - rnd(4, 30), 1, 1, '#FFFFFF');
      if (!dead) bar(r.x - 8, yy - foeHeight('runner') - 6, 16, r.hp / KN.gold.hp, '#FFD23C', false); } }
    G.knives.forEach(function (k) { var rr = G.runner; if (!rr) return; var u = k.t / 0.2, x = lerp(k.x0, rr.x, u), y = lerp(k.y0, GY - 20, u) - Math.sin(Math.PI * u) * 10; px(x - 3, y, 6, 1, '#E8ECF4'); px(x + 2, y - 1, 2, 3, '#C3CBD8'); });
    /* loot on the deck / in the air */
    G.loot.forEach(function (o) { if (o.d > 0) return; if (o.st === 'rest') px(o.x - 1, o.gy + 2, 3, 1, 'rgba(20,12,28,0.4)'); if (o.k === 'gem') drawGem(A, o.x, o.y); else drawCoin(A, o.x, o.y, o.spin); });
    /* HP bars over heads (live plan) */
    if (G.mode === 'fight' && G.seg) { var P = G.seg, g = P.c.warp(E.S.t);
      P.acts.forEach(function (a) { if (a.f.enter > g || (a.dead !== null && a.dead <= g)) return; var p = a.f.posAt(g), x = p.x + P.slotDx(a, g), hp = histAt(a.hist, g), fin = a.fin !== null && a.fin <= g;
        bar(x - 8, GY - foeHeight(a.sp.id) - 6, 16, hp / a.sp.max, a.sp.kind === 'elite' ? '#AF5AFF' : COL.red, fin && blink);
        a.atk.forEach(function (k) { if (g >= k.w && g < k.s && !(k.cancel && g >= k.cancel)) { var yy = GY - foeHeight(a.sp.id) - 16; px(x - 1, yy, 3, 6, '#140C1C'); px(x, yy + 1, 1, 3, '#FF4040'); px(x, yy + 5, 1, 1, '#FF4040'); } }); });
      var hp2 = P.c.hero(g), hh = histAt(P.heroHist, g); bar(hp2.x - 10, GY - HEROH - 8, 20, hh / KN.heroMax, '#3FBF5F', G.heroFlash > 0 && blink); }
    else if (G.mode === 'skill' && G.skill) { var S = G.skill; if (!S.kill || E.S.t < S.killT) { var f0 = S.c.foes[0]; if (f0) { var g2 = S.c.warp(E.S.t), p2 = f0.posAt(g2); if (f0.visible(g2)) bar(p2.x - 8, GY - foeHeight(S.tgt.sp.id) - 6, 16, S.tgt.hp / S.tgt.sp.max, COL.red, (S.tgt.fin !== null) && blink); } } }
  }

  /* ================================================================ DRAW: HUD (screen space 1280 x 720) */
  function font(s) { Hc.font = s + "px 'Jersey 25', monospace"; }
  function text(s, x, y, size, col, al, sh) { font(size); Hc.textAlign = al || 'center'; Hc.textBaseline = 'middle'; var o = Math.max(2, R(size / 12)); Hc.fillStyle = sh || '#140C1C'; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o]].forEach(function (d) { Hc.fillText(s, x + d[0], y + d[1]); }); Hc.fillStyle = col; Hc.fillText(s, x, y); }
  function plateBox(x, y, w, h, fill, rim) { Hc.fillStyle = '#140C1C'; Hc.fillRect(x - 3, y - 3, w + 6, h + 6); Hc.fillStyle = rim || '#C98A1C'; Hc.fillRect(x, y, w, h); Hc.fillStyle = fill || '#1C2458'; Hc.fillRect(x + 3, y + 3, w - 6, h - 6); }
  var BTN = {};
  function drawHud() {
    Hc.setTransform(1, 0, 0, 1, 0, 0); Hc.clearRect(0, 0, 1280, 720); Hc.imageSmoothingEnabled = false;
    /* deck below the world when zoomed out */
    /* plate */
    var bossIn = KN.bossEvery - 1 - (G.waveDone % KN.bossEvery), ptxt = G.mode === 'boss' ? 'SEA ' + (G.sea + 1) + '   BOSS' : 'SEA ' + (G.sea + 1) + '   WAVE ' + G.wave + '   BOSS IN ' + Math.max(1, bossIn);
    plateBox(410, 10, 460, 56, '#1C2458', G.mode === 'boss' ? '#E8402C' : '#C98A1C'); text(ptxt, 640, 37, 40, G.mode === 'boss' ? '#FF8A7A' : '#FFF4D8');
    /* boss bar under the plate */
    if (G.mode === 'boss') { var B = G.boss; plateBox(410, 76, 460, 46, '#2A0C14', '#7A1622'); Hc.fillStyle = '#3A1422'; Hc.fillRect(420, 100, 440, 14); Hc.fillStyle = '#E8402C'; Hc.fillRect(420, 100, R(440 * B.hp), 14); Hc.fillStyle = '#FF8A7A'; Hc.fillRect(420, 100, R(440 * B.hp), 4); text(B.b.name, 640, 88, 26, '#FFD8C8'); }
    /* AUTO and 2x beside the plate, SIZE at the left */
    BTN.auto = [276, 14, 120, 50]; plateBox(276, 14, 120, 50, G.auto ? '#1C2458' : '#5A2A08', G.auto ? '#C98A1C' : '#FF8A2C'); text(G.auto ? 'AUTO' : 'MANUAL', 336, 39, G.auto ? 34 : 30, G.auto ? '#FFF4D8' : '#FFC080');
    BTN.speed = [884, 14, 80, 50]; plateBox(884, 14, 80, 50, G.speed > 1 ? '#5A3A08' : '#1C2458', '#C98A1C'); text(G.speed > 1 ? '2x' : '1x', 924, 39, 34, G.speed > 1 ? '#FFD23C' : '#FFF4D8');
    BTN.size = [14, 14, 110, 50]; plateBox(14, 14, 110, 50, '#1C2458', '#6A7AC0'); text('SIZE ' + (G.size + 1), 69, 39, 30, '#DCE6FF');
    /* coin counter (rolling digits) */
    drawCounter();
    /* loot in flight to the counter */
    G.fly.forEach(function (f) { var u = clamp(f.t / f.dur, 0, 1), e = u * u, x = lerp(f.x0, f.x1, e), y = lerp(f.y0, f.y1, e) - Math.sin(Math.PI * u) * 90, s = R(lerp(f.sz, 5, u));
      if (f.k === 'gem') { Hc.fillStyle = '#1A4CA8'; Hc.fillRect(R(x - s * 2), R(y - s * 2), s * 5, s * 3); Hc.fillStyle = '#3C96FF'; Hc.fillRect(R(x - s), R(y - s * 2), s * 3, s * 3); Hc.fillStyle = '#FFFFFF'; Hc.fillRect(R(x - s), R(y - s * 2), s, s); }
      else { var w = [3, 2, 1, 2][Math.floor(f.spin + f.t * 14) & 3]; Hc.fillStyle = '#7A4A08'; Hc.fillRect(R(x - w * s / 2 - s / 2), R(y - s), (w + 1) * s, s * 4); Hc.fillStyle = '#FFD23C'; Hc.fillRect(R(x - w * s / 2), R(y - s), w * s, s * 3); } });
    /* screen rings */
    G.rings.forEach(function (rg) { var u = rg.t / 0.45, p = rg.screen ? [rg.sx, rg.sy] : toS(rg.x, rg.y), rr = R(lerp(6, rg.r * (rg.screen ? 1 : G.z * K / 5 * 3), eo(u))); Hc.strokeStyle = rg.col; Hc.lineWidth = Math.max(2, R(8 * (1 - u))); Hc.beginPath(); Hc.arc(R(p[0]), R(p[1]), rr, 0, 7); Hc.stroke(); });
    /* words over heads: FINISH */
    if (G.mode === 'fight' && G.seg) { var P = G.seg, g = P.c.warp(E.S.t); P.acts.forEach(function (a) { if (a.fin === null || a.fin > g || a.f.enter > g || (a.dead !== null && a.dead <= g)) return; var x = a.f.posAt(g).x + P.slotDx(a, g), s = toS(x, GY + 5); text('FINISH', s[0], s[1] + 8, 30, (Math.floor(G.t * 6) & 1) ? '#FFD23C' : '#FFF4D8'); }); }
    if (G.runner && G.runner.dead === null && G.runner.x !== undefined && (!G.auto || G.runner.t < 1.6)) { var s2 = toS(G.runner.x, GY - foeHeight('runner') - 16); text('TAP', s2[0], s2[1], 34, '#FFD23C'); }
    /* boss: the big hit on the captain */
    if (G.mode === 'boss' && G.boss.hurtT !== undefined && G.boss.t - G.boss.hurtT < 900) { var a2 = G.boss.t - G.boss.hurtT, hb = G.boss.b.hero ? G.boss.b.hero(G.boss.t) : { x: M2.HX }; text('-' + G.boss.hurtV, hb.x * 4, 360 - a2 * 0.06, 64, '#FF8A7A', 'center', '#7A1622'); }
    if (G.mode === 'boss') G.boss.cards.forEach(function (bc) { var a3 = G.boss.t - bc.t; if (a3 < 0 || a3 > 700) return; var u = a3 / 700; Hc.globalAlpha = 0.28 * (1 - u); Hc.fillStyle = bc.col; Hc.fillRect(0, 0, 1280, 720); Hc.globalAlpha = 1; var ic = ICON[CARDS[bc.i].icon + '88']; Hc.drawImage(ic, R(900 - 132 * (1 + (1 - u))), R(380 - 132 * (1 + (1 - u))), R(264 * (1 + (1 - u))), R(264 * (1 + (1 - u)))); text('900', 1000, 260 - u * 60, 80, '#FFD23C'); });
    /* cards */
    drawCards();
    /* hero HP, big, left of the cards */
    var hpF = G.heroHp / KN.heroMax, hfl = G.heroFlash > 0 && (Math.floor(G.t * 10) & 1);
    plateBox(112, 640, 300, 56, '#140C1C', hfl ? '#7CF09A' : '#3A6A3A'); Hc.fillStyle = '#3A1422'; Hc.fillRect(122, 650, 280, 36); Hc.fillStyle = hfl ? '#FFFFFF' : hpF < 0.3 ? '#E8402C' : '#3FBF5F'; Hc.fillRect(122, 650, R(280 * hpF), 36); Hc.fillStyle = hfl ? '#FFFFFF' : hpF < 0.3 ? '#FF8A7A' : '#B8F07C'; Hc.fillRect(122, 650, R(280 * hpF), 8);
    text(R(G.heroHp) + ' / ' + KN.heroMax, 262, 669, 30, '#FFF4D8'); Hc.drawImage(ICON.hero44, 56, 642, 52, 52);
    /* words */
    G.words.forEach(function (w) { var u = w.t / w.life, sc = u < 0.12 ? 1.4 - 0.4 * (u / 0.12) : 1; if (u > 0.85 && (Math.floor(w.t * 20) & 1)) return; text(w.s, w.x, w.y - u * 20, R(w.size * sc), w.col, 'center', '#7A1622'); });
    /* the new skill landing on a card */
    if (G.land) { var L = G.land, u2 = clamp(L.t / 1.1, 0, 1), cr = cardRect(L.card), tx = lerp(640, cr[0] + cr[2] / 2, eo(u2)), ty = lerp(300, cr[1] + 40, eo(u2)), ss = R(lerp(200, 70, eo(u2)));
      if (u2 < 1) { Hc.fillStyle = 'rgba(6,4,12,' + (0.4 * (1 - u2)).toFixed(2) + ')'; Hc.fillRect(0, 0, 1280, 720); Hc.drawImage(ICON[CARDS[L.card].icon + '88'], R(tx - ss / 2), R(ty - ss / 2), ss, ss); text('NEW: ' + SKILLS[L.sk].word, 640, lerp(170, 120, u2), 64, '#FFD23C'); } }
    /* hand on the first full card */
    if (G.hand) { var hc = cardRect(G.hand.i), bob = Math.sin(G.t * 10) * 6; drawHand(hc[0] + hc[2] / 2 + 10, hc[1] - 34 + bob); }
  }
  function drawHand(x, y) { Hc.fillStyle = '#140C1C'; Hc.fillRect(x - 13, y - 30, 26, 40); Hc.fillStyle = '#FFE0C0'; Hc.fillRect(x - 10, y - 4, 20, 12); Hc.fillRect(x - 4, y - 27, 8, 26); Hc.fillStyle = '#E0A070'; Hc.fillRect(x - 10, y + 4, 20, 4); }
  function cardRect(i) { return [436 + i * 106, 606, 98, 106]; }
  function drawCards() {
    CARDS.forEach(function (cd, i) { var r = cardRect(i), sk = SKILLS[cd.sk], full = cd.c >= 1, pulse = full ? (Math.sin(G.t * 9) * 0.5 + 0.5) : 0, shake = cd.wig && G.t - cd.wig < 0.3 ? R(Math.sin(G.t * 80) * 4) : 0, x = r[0] + shake, y = r[1] - (full ? 6 : 0);
      plateBox(x, y, r[2], r[3], full ? '#2A2050' : '#1C2458', full ? (pulse > 0.5 ? '#FFF0A0' : '#FFC83A') : '#C98A1C');
      /* charge: the part still to fill gets a navy veil (icon stays bright) */
      Hc.drawImage(ICON[cd.icon + '44'], x + 27, y + 8, 44, 44);
      Hc.fillStyle = '#0E1430'; Hc.fillRect(x + 8, y + 82, r[2] - 16, 12); Hc.fillStyle = full ? '#FFD23C' : '#5FD4FF'; Hc.fillRect(x + 8, y + 82, R((r[2] - 16) * cd.c), 12); Hc.fillStyle = full ? '#FFF4B0' : '#C8F4FF'; Hc.fillRect(x + 8, y + 82, R((r[2] - 16) * cd.c), 3);
      if (full && !G.auto) text('TAP', x + r[2] / 2, y - 16, 34, '#FFD23C'); text(sk.word, x + r[2] / 2, y + 64, sk.word.length > 6 ? 22 : 26, full ? '#FFF4B0' : '#DCE6FF');
      if (G.queued === i) text('NEXT', x + r[2] / 2, y - 16, 26, '#C8F4FF'); });
  }
  var ODO = { v: 0 };
  function drawCounter() {
    ODO.v += (G.coins - ODO.v) * 0.22; if (Math.abs(G.coins - ODO.v) < 0.06) ODO.v = G.coins;
    var x = 1040, y = 12, w = 228, h = 58, bp = G.bump; plateBox(x, y, w, h, '#1C2458', bp > 0.5 ? '#FFF0A0' : '#C98A1C');
    var ic = ICON.coin44, s = R(44 * (1 + 0.25 * bp)); Hc.drawImage(ic, x + 30 - s / 2, y + 29 - s / 2, s, s);
    var v = ODO.v, digs = Math.max(1, String(Math.floor(G.coins)).length), dw = 22, sx = x + w - 14 - digs * dw, fr = v % 1, fsz = 40;
    var str = String(Math.floor(v)); text(str, x + w - 14, y + 30 - R(bp * 4), R(fsz * (1 + 0.15 * bp)), '#FFD23C', 'right', '#7A4A08');
  }

  /* ================================================================ LOOP */
  var last = 0;
  function frame(now) {
    var real = last ? Math.min(50, now - last) : 16; last = now; var dms = real * G.speed, dt = dms / 1000;
    try { step(dms, dt, real / 1000); render(); } catch (e) { console.error(e); ERR.push(String(e && e.stack || e)); }
    requestAnimationFrame(frame);
  }
  var ERR = [], SIZES = {};
  function step(dms, dt, rdt) {
    G.t += dt;
    if (G.mode === 'fight') tickFight(dms); else if (G.mode === 'skill') tickSkill(dms); else if (G.mode === 'boss') tickBoss(dms); else if (G.mode === 'reward') tickReward(dms);
    if (G.land) { G.land.t += dt; if (G.land.t >= 1.1 && !G.land.done) { G.land.done = true; CARDS[G.land.card].sk = G.land.sk; CARDS[G.land.card].c = 1; CARDS[G.land.card].full = G.t; CARDS[G.land.card].wig = G.t; } if (G.land.t > 1.4) G.land = null; }
    tickCards(dt); tickLoot(dt); tickChests(dt); tickGold(dt);
    G.words.forEach(function (w) { w.t += dt; }); G.words = G.words.filter(function (w) { return w.t < w.life; });
    G.rings.forEach(function (r) { r.t += dt; }); G.rings = G.rings.filter(function (r) { return r.t < 0.45; });
    G.bump = Math.max(0, G.bump - dt * 6); G.heroFlash = Math.max(0, G.heroFlash - dt / 1.2);
    /* hand: the first full card, until it fires */
    if (!G.firstTapShown) { var fc = -1; CARDS.forEach(function (cd, i) { if (cd.c >= 1 && fc < 0) fc = i; }); if (fc >= 0) { G.hand = { i: fc }; } if (G.hand && CARDS[G.hand.i].c < 1) { G.hand = null; G.firstTapShown = true; } }
    /* camera size eases; boss pulls out */
    var zt = G.mode === 'boss' ? 1 : KN.zoom[G.size]; G.z += (zt - G.z) * Math.min(1, rdt * 5); if (Math.abs(G.z - zt) < 0.002) G.z = zt;
  }
  function render() {
    var c = camT(); world.style.transform = 'translate(' + c.tx.toFixed(1) + 'px,' + c.ty.toFixed(1) + 'px) scale(' + c.z.toFixed(4) + ')';
    if (G.mode === 'boss') drawBoss();
    drawExt(c);
    drawArt(); drawHud();
  }

  /* the world image is smaller than the screen at the default size: its edge rows and columns are stretched outward
     (the deck scenes are horizontal bands, so sky, sea, rail and deck continue to the screen edges) */
  function drawExt(c) { var x0 = R(c.tx), y0 = R(c.ty), w = R(1280 * c.z), h = R(720 * c.z), x1 = x0 + w, y1 = y0 + h; Xc.imageSmoothingEnabled = false;
    if (x0 > 0) Xc.drawImage(lab, 0, 0, 1, 720, 0, y0, x0, h); if (x1 < 1280) Xc.drawImage(lab, 1279, 0, 1, 720, x1, y0, 1280 - x1, h);
    if (y0 > 0) { Xc.drawImage(lab, 0, 0, 1280, 1, x0, 0, w, y0); Xc.drawImage(lab, 0, 0, 1, 1, 0, 0, Math.max(0, x0), y0); Xc.drawImage(lab, 1279, 0, 1, 1, x1, 0, 1280 - x1, y0); }
    if (y1 < 720) { Xc.drawImage(lab, 0, 719, 1280, 1, x0, y1, w, 720 - y1); Xc.drawImage(lab, 0, 719, 1, 1, 0, y1, Math.max(0, x0), 720 - y1); Xc.drawImage(lab, 1279, 719, 1, 1, x1, y1, 1280 - x1, 720 - y1); } }

  /* ================================================================ INPUT */
  function inR(p, r) { return p[0] >= r[0] && p[0] <= r[0] + r[2] && p[1] >= r[1] && p[1] <= r[1] + r[3]; }
  function tapAt(x, y) {
    var p = [x, y]; G.lastTap = G.t;
    if (inR(p, BTN.auto)) { setAuto(!G.auto); return 'auto'; }
    if (inR(p, BTN.speed)) { G.speed = G.speed > 1 ? 1 : 2; return 'speed'; }
    if (inR(p, BTN.size)) { setSize((G.size + 1) % 3); return 'size'; }
    for (var i = 0; i < 4; i++) if (inR(p, cardRect(i))) { tapCard(i); return 'card' + i; }
    if (inR(p, [1040, 12, 228, 58])) { G.bump = 1; magnet(x, y); return 'counter'; }
    var r = G.runner; if (r && r.dead === null && r.x !== undefined) { var s = toS(r.x, GY - 16), rad = 70 * G.z; if (Math.abs(x - s[0]) < rad && Math.abs(y - s[1]) < rad * 1.4) { hitGold(); G.rings.push({ sx: x, sy: y, t: 0, col: '#FFD23C', r: 40, screen: 1 }); return 'gold'; } }
    magnet(x, y); return 'world';
  }
  function tapCard(i) { var cd = CARDS[i];
    if (cd.c < 1) { cd.wig = G.t; return; }
    if (G.mode === 'fight' && target()) fireCard(i); else if (G.mode === 'boss' && G.boss.t > 2600 && G.boss.t < 7600) bossCard(i); else { G.queued = i; cd.wig = G.t; } }
  function setAuto(on) { G.auto = !!on; return G.auto; }
  function setSize(n) { G.size = clamp(n | 0, 0, 2); SIZES[G.size] = 1; return G.size; }
  function fit() { var w = window.innerWidth, h = window.innerHeight, s = Math.min(w / 1280, h / 720); root.style.transform = 'translate(' + R((w - 1280 * s) / 2) + 'px,' + R((h - 720 * s) / 2) + 'px) scale(' + s + ')'; root._s = s; root._ox = (w - 1280 * s) / 2; root._oy = (h - 720 * s) / 2; }

  /* ================================================================ BOOT */
  function boot() {
    root = document.getElementById('root'); ext = document.getElementById('ext'); Xc = ext.getContext('2d'); world = document.getElementById('world'); lab = document.getElementById('lab'); labC = lab.getContext('2d'); art = document.getElementById('art'); A = art.getContext('2d'); A.imageSmoothingEnabled = false;
    hud = document.getElementById('hud'); Hc = hud.getContext('2d'); bossCv = document.createElement('canvas'); bossCv.width = 1280; bossCv.height = 720; bossC = bossCv.getContext('2d');
    fit(); window.addEventListener('resize', fit);
    root.addEventListener('pointerdown', function (ev) { var x = (ev.clientX - root._ox) / root._s, y = (ev.clientY - root._oy) / root._s; tapAt(x, y); });
    window.addEventListener('keydown', function (ev) { if (ev.key === '1' || ev.key === '2' || ev.key === '3') setSize(+ev.key - 1); });
    ['sword', 'fist', 'fruit', 'ult', 'coin', 'hero', 'gem'].forEach(function (id) { ICON[id + '44'] = iconCanvas(id, 44); ICON[id + '88'] = iconCanvas(id, 88); });
    E = window.DJ; COL = E.COL;
    /* draw first: the engine's sprite warm-up (seconds on a busy machine) is skipped by reporting zero frames while it
       counts its jobs; sprites are then drawn on first use. The bosses are baked behind, after the fight is running. */
    window.PEOPLE.ready(function () { var len0 = window.PEOPLE.len; window.PEOPLE.len = function () { return 0; };
      E.boot(function () { setTimeout(function () { M2.boot(function () { G.m2 = true; }); }, 400); (function () {
      HEROH = 130 - bboxTop(E.spr(E.hero, 'idle', 0, false, '', '')); goldCopy();
      /* opens mid-swing: one fodder already being cut down */
      G.pending = waveSpecs(1); var first = G.pending.shift(); first.max = 20;
      startPlan({ foes: [{ sp: first, hp: 20 }], pending: G.pending, heroHp: KN.heroMax, opening: true, firstHit: 40, spawnDelay: 250 }, false);
      log('wave', 1); window.CORE2.ready = true; var lw = document.getElementById('loadw'); if (lw) lw.style.display = 'none'; requestAnimationFrame(frame); })(); }); window.PEOPLE.len = len0; });
  }

  window.CORE2 = { ready: false, KN: KN,
    state: function () { return { t: +G.t.toFixed(2), mode: G.mode, sea: G.sea + 1, wave: G.wave, waveDone: G.waveDone, coins: G.coins, heroHp: R(G.heroHp), auto: G.auto, speed: G.speed, size: G.size, zoom: +G.z.toFixed(3), heroPct: +((HEROH * K * G.z) / 720 * 100).toFixed(1),
      cards: CARDS.map(function (c) { return { slot: c.slot, skill: SKILLS[c.sk].word, charge: +c.c.toFixed(2) }; }), foes: liveFoes().length, loot: G.loot.length + G.fly.length, runner: !!G.runner, errors: ERR.slice() }; },
    tap: function (i) { if (i === undefined) return null; tapCard(i); return true; }, tapAt: tapAt, auto: setAuto, speed: function (n) { G.speed = n; return n; }, size: setSize,
    log: function () { return LOG.slice(); }, sizesUsed: function () { return Object.keys(SIZES); }, cardRect: cardRect, runnerScreen: function () { var r = G.runner; if (!r || r.dead !== null || r.x === undefined) return null; return toS(r.x, GY - 16); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
