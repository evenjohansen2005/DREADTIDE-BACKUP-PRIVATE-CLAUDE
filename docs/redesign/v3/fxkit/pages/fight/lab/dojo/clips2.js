/* THE DOJO's clips, batch two: crit, overkill, crew assist, ultimate (+ short), boss break. Same rules as clips.js. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, TRAIL = E.TRAIL, MATE_TRAIL = E.MATE_TRAIL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, swing2 = E.swing2, arcFx = E.arcFx, foeH = E.foeH, B = window.BEATS;
  B.letterbox = function (L, u) { var h = R(16 * clamp(u, 0, 1)); if (h <= 0) return; L.fillStyle = COL.blk; L.fillRect(0, 0, W, h); L.fillRect(0, H - h, W, h); };
  B.realAge = function (c, t, g) { return t < 0 ? -1 : t - c.realOf(g); };

  /* ================================================================= CRIT (one light hit, then the crit on the same foe) */
  function critBase(o) {
    var c = new Clip('crit', 'CRIT'), f = new Foe(foeH('cadet'), FX, -250, 190), C1 = 80, CB = 300, CT = CB + 45 + 25;
    c.foes.push(f);
    c.fx.push({ type: 'arc', g0: C1 - 22, x: HX + 14, y: GY - 34, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 130 });
    c.hit(f, C1, { dmg: 13, kb: 4, stop: 50, shake: 1, star: 7, sparks: 6 });
    c.CT = CT; c.f = f;
    c.hero = function (g) { if (g < CB) return swing2(g, 0, { kind: 'a' }); return swing2(g, CB, { kind: 'c', ant: 45, str: 25, lunge: 14 }); };
    c.dur = CT + 560; c.keys = [40, C1, CB + 20, CT - 15, CT, CT + 0.5, CT + 40, CT + 120, CT + 240, CT + 400];
    return c; }
  var CRITC = [COL.red, COL.orange, COL.pale];
  /* a: RED BURST. the number on a red jagged plate, a black impact frame with pale figures */
  E.def('crit', 'a', function () { var c = critBase(), f = c.f, CT = c.CT;
    c.fx.push({ type: 'line', g0: CT - 16, x0: HX + 18, y0: GY - 30, x1: FX + 36, y1: GY - 30, w: 4, life: 170, col: COL.pale, deep: COL.red });
    c.hit(f, CT, { dmg: 88, size: 3, ncol: COL.gold, nshade: COL.orange, plate: 'burst', kb: 0, stop: 100, shake: 4, dir: 'xy', star: 14, col: COL.red, sparks: 12, sparkCols: CRITC, kill: 1, launch: [200, -520, 14], death: 'star', numLife: 700 });
    B.deathFx(c, f, CT, 'star'); c.flashes.push({ g0: CT, dur: 34, kind: 'neg', ink: COL.pale, col: COL.blk }); return c; });
  /* ================================================================= OVERKILL (rare; slow motion) */
  function okBase(cap) {
    var c = new Clip('overkill', cap || 'OVERKILL'), f = new Foe(foeH('bruiser'), FX + 4, -250, 190), CB = 0, CT = 140;
    c.foes.push(f); c.CT = CT; c.f = f;
    c.fx.push({ type: 'glint', g0: 40, x: HX - 12, y: GY - 50, life: 90, s: 7 });
    c.hero = function (g) { if (g < 85) return { anim: 'crouch', tick: 3, x: HX - 3, sx: 1.08, sy: 0.92, trail: TRAIL }; return swing2(g, 85 - 45, { kind: 'c', ant: 45, str: 25, lunge: 16 }); };
    return c; }
  /* b: INK FREEZE. on the hit the scene turns to paper and ink, held in slow motion with cracks over him; then he shatters at full speed */
  E.def('overkill', 'b', function () { var c = okBase(), f = c.f, CT = c.CT, SL = 260, SH = CT + SL;
    c.fx.push({ type: 'line', g0: CT - 16, x0: HX + 18, y0: GY - 30, x1: FX + 40, y1: GY - 30, w: 5, life: 400, col: COL.red, deep: COL.red, inInvert: 1, keepCol: 1 });
    c.hit(f, CT, { dmg: 4812, size: 4, ncol: COL.gold, nshade: COL.red, kb: 0, stop: 90, shake: 3, star: 0, sparks: 0, white: 0, numDelay: 400 });
    c.slow(CT + 1, SL, 0.3);
    var dk = [], rr = rng(5); for (var i = 0; i < 7; i++) { var an = rr() * 6.28, L2 = 10 + rr() * 16; dk.push({ type: 'line', g0: CT + 20 + i * 30, x0: f.x - 4, y0: GY - 30, x1: f.x - 4 + Math.cos(an) * L2, y1: GY - 30 + Math.sin(an) * L2, w: 1, life: SL - i * 30 + 10, col: COL.red, deep: COL.red, grow: 1, inInvert: 1, keepCol: 1, w: 2 }); }
    c.fx = c.fx.concat(dk);
    c.hit(f, SH, { kb: 0, stop: 80, shake: 7, dir: 'xy', star: 18, col: COL.red, sparks: 16, sparkCols: [COL.red, COL.pale, COL.ink], kill: 1, death: 'shatter', white: 0 });
    f.death.hold = 0; B.deathFx(c, f, SH, 'shatter', { pow: 1.4 });
    c.flashes.push({ g0: CT, dur: 90 + SL / 0.3, kind: 'invert', col: '#E8DCC0' });
    c.word(SH, 'OVERKILL', { x: 128, y: 70, col: COL.gold, sh: COL.red, size: 170, dur: 700 });   // graft from zoom-slow: the word on the shatter   // paper and ink for the whole frozen moment
    f.pose = function (g) { return g >= CT && g < SH ? { anim: 'hit', tick: 1, keep: 1 } : null; };
    c.dur = SH + 700; c.keys = [40, 100, CT - 5, CT + 20, CT + 90, CT + 160, CT + 230, SH, SH + 0.5, SH + 80, SH + 240, SH + 480]; return c; });
  /* ================================================================= CREW ASSIST */
  function aBase(cap) { var c = new Clip('assist', cap || 'CREW ASSIST'), f = new Foe(foeH('fencer'), FX + 4, -250, 200); c.foes.push(f); c.f = f; return c; }
  /* b: FROM ABOVE. the hero swings and hops back to make room; the mate drops out of the sky with a downslash: cracks, ring, he pops up */
  E.def('assist', 'b', function () { var c = aBase(), f = c.f, SL = 380, MT = E.mateH('brakka');
    c.fx.push({ type: 'arc', g0: 58, x: HX + 14, y: GY - 34, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 130 }); c.hit(f, 80, { dmg: 13, kb: 4, stop: 45, shake: 1, star: 7, sparks: 6 });
    c.fx.push({ type: 'vspeed', g0: 200, x0: f.x - 16, x1: f.x + 16, n: 8, seed: 5, life: 200, col: COL.fire });
    c.fx.push({ type: 'arc', g0: SL - 30, x: f.x - 6, y: GY - 40, r: 34, a0: -2.3, a1: 0.7, th: 8, life: 170, col: COL.fire, edge: COL.pale, deep: COL.orange });
    c.hit(f, SL, { dmg: 140, size: 3, ncol: COL.fire, nshade: COL.orange, kb: 0, stop: 100, shake: 6, dir: 'xy', star: 13, sparks: 10, col: COL.fire, kill: 1, launch: [60, -560, 8], death: 'star' });
    B.deathFx(c, f, SL, 'star'); c.fx.push({ type: 'crack', g0: SL + 10, x: f.x, n: 7, r: 40, seed: 3, life: 700, glow: COL.fire }); c.fx.push({ type: 'ring', g0: SL, x: f.x, y: GY, r0: 4, r1: 56, th: 3, sq: 0.25, col: COL.fire, col2: COL.dust, life: 320 });
    c.fx.push({ type: 'line', g0: SL - 16, x0: HX + 22, y0: GY - 30, x1: f.x - 6, y1: GY - 30, w: 3, life: 150 });   // graft from from-behind: the hero's thrust lands on the same frame as the slam
    c.hero = function (g) { if (g < 220) return swing2(g, 0, { kind: 'a' }); if (g < SL + 300) return swing2(g, SL - 70, { kind: 'c', ant: 45, str: 25, lunge: 8 }); return B.hop(g, SL + 300, 180, HX + 4, HX, 6); };
    c.mate = function (g) { if (g < 180) return null; var x = f.x - 8;
      if (g < SL - 40) return { h: MT, anim: 'fall', tick: 0, x: x, y: lerp(-70, GY - 30, ei((g - 180) / (SL - 220))), flip: true, trail: MATE_TRAIL };
      if (g < SL) return { h: MT, anim: 'downslash', tick: 0, x: x, y: lerp(GY - 30, GY, (g - SL + 40) / 40), flip: true, trail: MATE_TRAIL };
      if (g < SL + 140) return { h: MT, anim: 'downslash', tick: g < SL + 60 ? 2 : 3, x: x, flip: true, trail: MATE_TRAIL, sx: g < SL + 40 ? 1.15 : 1, sy: g < SL + 40 ? 0.85 : 1 };
      var r = (g - SL - 140) / 280; if (r > 1) return null; return { h: MT, anim: 'jump', tick: 0, x: lerp(x, W + 40, ei(r)), y: GY - Math.sin(Math.PI * Math.min(1, r * 0.8)) * 80, flip: true, trail: MATE_TRAIL }; };
    c.dur = 900; c.keys = [40, 80, 200, 260, SL - 60, SL - 10, SL, SL + 60, SL + 160, SL + 300, 860]; return c; });
  /* ================================================================= ULTIMATE (first time; the short form drops the cut-in) */
  /* e: THE SEA RISES. the band cut-in, then the whole background turns to sea; a wave rolls in from the left and carries him in (surfing); five hits in the wave, the last throws the foe to the sky */
  function ultE(short) {
    var c = new Clip(short ? 'ultshort' : 'ult', short ? 'ULTIMATE SHORT' : 'ULTIMATE'), f = new Foe(foeH('bruiser'), FX + 8, -250, 200), CH = short ? 60 : 150, IN = CH + (short ? 120 : 200), NH = short ? 3 : 5, GAP = short ? 66 : 75, FIN, i;
    c.foes.push(f); if (!short) { c.stop(CH, 640, 'cutin'); c.cutins.push({ g: CH, style: 'band', text: 'TIDE BREAKER!', band: COL.seaD, band2: COL.sea, col: COL.seaL }); }
    var hits = []; for (i = 0; i < NH; i++) hits.push(IN + 20 + i * GAP); FIN = hits[NH - 1] + 150;
    c.fx.push({ type: 'wave', g0: CH, x0: -40, x1: f.x + 40, h: 70, w: 150, dur: IN - CH + 60, life: FIN - CH + 200, back: 1 });
    hits.forEach(function (h, k) { c.fx.push({ type: 'arc', g0: h - 22, x: f.x - 18, y: GY - 34 - k * 3, r: 26, a0: k & 1 ? -2.4 : 1.2, a1: k & 1 ? 0.7 : -2.2, th: 6, life: 120, col: COL.seaL, edge: COL.white, deep: COL.sea });
      c.hit(f, h, { dmg: [44, 51, 47, 58, 62][k], size: 2, kb: 0, stop: 22, shake: 2, star: 7, sparks: 4, sparkCols: [COL.seaL, COL.white], white: 17, num: [18 + (k & 1) * 14, 6 - k * 4], numLife: 380 }); });
    c.hit(f, FIN, { dmg: 9999, size: short ? 4 : 5, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: short ? 130 : 190, shake: 8, shakeDur: 450, dir: 'xy', star: 22, sparks: 22, sparkCols: [COL.seaL, COL.white, COL.gold], col: COL.gold, kill: 1, launch: [200, -640, 16], death: 'star', num: [-20, -6], numDelay: 70, numLife: 800, count: short ? 0 : 260, countFrom: 1000 });   // graft from Tide Breaker II: the number counts up to 9999
    B.deathFx(c, f, FIN, 'star'); c.flashes.push({ g0: FIN, dur: 66, kind: 'invert' });
    c.fx.push({ type: 'pillar', g0: FIN, x: f.x, w: 30, h: 130, seed: 4, life: 420, cols: [COL.seaD, COL.sea, COL.seaL, COL.white] });
    c.fx.push({ type: 'parts', g0: FIN, x: f.x, y: GY - 20, n: 30, seed: 61, spd: [160, 360], ang: [-2.9, -0.2], grav: 900, life: 700, cols: [COL.seaL, COL.white, COL.sea], size: 2 });
    c.bg = function (g) { return g >= CH && g < FIN + 400 ? 'tide' : 'deck'; };
    c.dim = function (g) { return g < CH ? 0.5 * g / CH : g < FIN ? 0.3 : 0; };
    c.hero = function (g) { if (g <= CH) return { anim: 'crouch', tick: 3, x: HX - 2, outline: COL.seaL, trail: TRAIL };
      if (g < IN) { var q = (g - CH) / (IN - CH); return { anim: 'jump', tick: 0, x: lerp(HX - 30, f.x - 34, eo(q)), y: GY - 30 - Math.sin(Math.PI * q) * 10, trail: TRAIL }; }
      for (var k = 0; k < NH; k++) if (g < hits[k] + GAP - 40) return swing2(g, hits[k] - 40, { x: f.x - 26, y: GY - 6 - k * 4, ant: 18, str: 22, lunge: 6, kind: ['a', 'b', 'c', 'a', 'b'][k] });
      if (g < FIN) return { anim: 'crouch', tick: 3, x: f.x - 24, y: GY - 24, trail: TRAIL };
      if (g < FIN + 200) return { anim: 'flurry_a', tick: g < FIN + 40 ? 0 : 1, x: f.x - 22, y: lerp(GY - 24, GY, eo((g - FIN) / 200)), trail: TRAIL };
      return B.hop(g, FIN + 200, 200, f.x - 22, HX, 10); };
    c.dur = FIN + (short ? 300 : 480); c.keys = short ? [30, CH, CH + 70, IN, hits[1], hits[2], FIN - 30, FIN, FIN + 0.5, FIN + 100, FIN + 200, FIN + 290] : [60, CH, CH + 0.3, CH + 0.8, CH + 100, IN, hits[1], hits[3], FIN - 30, FIN, FIN + 0.5, FIN + 100, FIN + 260, FIN + 440]; return c; }
  E.def('ult', 'e', function () { return ultE(false); }); E.def('ultshort', 'e', function () { return ultE(true); });

  /* ================================================================= BOSS BREAK (Brasswick, halved to 95 px; his guard breaks, he staggers) */
  function bossBase() {
    var c = new Clip('boss', 'BOSS BREAK'), f = new Foe(E.bossH('brasswick'), FX + 40, -400, 260), HITS = [80, 330, 580], BRK = 820;
    c.foes.push(f); c.f = f; c.HITS = HITS; c.BRK = BRK;
    f.pose = function (g) { return g >= BRK && g < BRK + 700 ? { anim: 'stagger', tick: 0, keep: g > BRK + 120 } : null; };
    HITS.forEach(function (h, i) { var k = ['a', 'b', 'c'][i]; c.fx.push({ type: 'arc', g0: h - 22, x: HX + 30, y: GY - 40, r: 30, a0: k === 'b' ? -2.4 : 1.2, a1: k === 'b' ? 0.7 : -2.2, th: 6, life: 130 }); c.hit(f, h, { dmg: [120, 135, 150][i], size: 2, kb: 1, stop: 55, shake: 2, star: 8, sparks: 6, white: 33 }); });
    c.hero = function (g) { if (g < 750) { var i = Math.min(2, Math.floor(g / 250)); return swing2(g, i * 250, { kind: ['a', 'b', 'c'][i], x: HX + 16, lunge: 8 }); }
      if (g < BRK) return { anim: 'crouch', tick: 3, x: HX + 14, trail: TRAIL, sx: 1.08, sy: 0.92 };
      if (g < BRK + 160) return { anim: 'flurry_a', tick: g < BRK + 30 ? 0 : 1, x: HX + 24, trail: TRAIL, sx: g < BRK + 30 ? 1.15 : 1, sy: g < BRK + 30 ? 0.9 : 1 };
      return B.hop(g, BRK + 160, 200, HX + 24, HX, 10); };
    c.fx.push({ type: 'dizzy', g0: BRK + 80, x: f.x - 6, y: GY - 100, life: 800 });
    c.dur = BRK + 900; c.keys = [40, 80, 330, 580, 760, BRK - 10, BRK, BRK + 0.5, BRK + 80, BRK + 200, BRK + 400, BRK + 700];
    return c; }
  function guardHit(c, f, BRK, o) { c.hit(f, BRK, { dmg: 900, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 4, stop: o.stop || 180, shake: 7, shakeDur: 380, dir: 'xy', star: 18, sparks: 14, col: COL.seaL, white: 50, num: [-40, 44], numDelay: o.numDelay || 0 }); }
  /* a: GLASS GUARD. a blue bubble around him, cracking more on every hit; the break shatters it into shards */
  E.def('boss', 'a', function () { var c = bossBase(), f = c.f, BRK = c.BRK, HITS = c.HITS, cx = f.x - 6, cy = GY - 50;
    guardHit(c, f, BRK, {}); c.slow(BRK + 1, 150, 0.3);   // graft from chains: the shards fly in slow motion for a moment
    c.paint = function (X, g, t, layer) { if (layer !== 'front' || g >= BRK || g < 0) return; var n = HITS.filter(function (h) { return g >= h; }).length; X.fillStyle = COL.seaL; E.ring(X, cx, cy, 52, 1, 1.05, 0.75); X.fillStyle = COL.sea; E.ring(X, cx, cy, 50, 1, 1.05, 0.5);
      var rr = rng(9); for (var k = 0; k < n * 3; k++) { var an = rr() * 6.28, x0 = cx + Math.cos(an) * 51, y0 = cy + Math.sin(an) * 53; X.fillStyle = COL.white; E.pline(X, x0, y0, x0 - Math.cos(an) * (8 + rr() * 10) + (rr() - 0.5) * 8, y0 - Math.sin(an) * (8 + rr() * 10), 1); } };
    c.fx.push({ type: 'parts', g0: BRK, x: cx, y: cy, n: 40, seed: 3, spd: [120, 300], ang: [-3.14, 3.14], grav: 400, life: 600, cols: [COL.seaL, COL.white, COL.sea], size: 2, streak: 0.03 });
    c.fx.push({ type: 'ring', g0: BRK, x: cx, y: cy, r0: 50, r1: 80, th: 3, col: COL.seaL, col2: COL.white, life: 260 });
    c.word(BRK, 'BREAK!', { x: 110, y: 26, col: COL.seaL, sh: COL.seaD, size: 180, dur: 700, tilt: -0.08 }); return c; });
  /* ================================================================= FARM SPEED: the winners together. Three-silhouette swings, the three death kinds rotating,
     a red-burst crit every 6th kill, ONE ink-freeze overkill; coins fly to the counter. Knobs: FARM. */
  var FARM = { start: 300, until: 13900, gap0: 430, gap1: 330, critEvery: 6, overkillAt: 24, coins: 3, coinsCrit: 6 };
  var FARM_IDS = ['recruit', 'urchin', 'cadet', 'skeleton', 'juggler', 'smuggler', 'runner', 'lampcharm'];
  E.def('farm', 'w', function () {
    var c = new Clip('farm', 'FARM SPEED'), g = FARM.start, k = 0, prev = -250, CNT = [W - 20, 12], OK = null;
    c.coins = []; c.swings = [];
    while (g < FARM.until) {
      var crit = k % FARM.critEvery === FARM.critEvery - 1, ok = k === FARM.overkillAt, f = new Foe(foeH(FARM_IDS[k % FARM_IDS.length]), FX + (k % 2) * 4, prev + 10, 170), kind = ['a', 'b', 'c'][k % 3];
      c.foes.push(f); c.swings.push({ b: g - 75, kind: ok || crit ? 'c' : kind });
      var death = ok ? 'shatter' : crit ? 'shatter' : (k % 3 === 1 ? 'split' : 'star'), stop = ok ? 90 : crit ? 70 : 28;
      if (kind === 'a' && !crit && !ok) c.fx.push({ type: 'arc', g0: g - 22, x: HX + 14, y: GY - 34, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 120 });
      else if (kind === 'b' && !crit && !ok) c.fx.push({ type: 'arc', g0: g - 22, x: HX + 20, y: GY - 18, r: 18, a0: -2.4, a1: 0.7, th: 5, life: 110, sq: 0.7 });
      else c.fx.push({ type: 'line', g0: g - 16, x0: HX + 18, y0: GY - 30, x1: f.x + 30, y1: GY - 30, w: crit || ok ? 4 : 3, life: 140, col: crit ? COL.pale : undefined, deep: crit ? COL.red : undefined });
      c.hit(f, g, { dmg: ok ? 4812 : crit ? 88 : 20 + (k * 7) % 13, size: ok ? 4 : crit ? 3 : 2, ncol: crit || ok ? COL.gold : COL.pale, nshade: crit ? COL.orange : COL.gold, plate: crit ? 'burst' : undefined, kb: 0, stop: stop, shake: ok ? 3 : crit ? 3 : 1, star: crit ? 12 : ok ? 0 : 7, col: crit ? COL.red : undefined, sparks: crit ? 9 : 5, sparkCols: crit ? [COL.red, COL.orange, COL.pale] : undefined, kill: ok ? 0 : 1, launch: [200 + (k % 3) * 60, -420 - (k % 4) * 40, 12], death: death, white: ok ? 0 : 33, numDelay: ok ? 400 : 0, numLife: crit ? 480 : ok ? 900 : 420 });
      if (!ok) { f.death.hold = stop; B.deathFx(c, f, g, death, { life: 380 }); }   // at farm speed the halves must clear before the next foe arrives
      if (crit) c.flashes.push({ g0: g, dur: 34, kind: 'neg', ink: COL.pale, col: COL.blk });
      if (ok) {   /* the rare one: ink freeze */
        var SL = 220, SH = g + SL; OK = g; c.slow(g + 1, SL, 0.3); c.flashes.push({ g0: g, dur: 90 + SL / 0.3, kind: 'invert', col: '#E8DCC0' });
        var rr = rng(k); for (var i = 0; i < 6; i++) { var an = rr() * 6.28, L2 = 10 + rr() * 14; c.fx.push({ type: 'line', g0: g + 20 + i * 30, x0: f.x - 4, y0: GY - 30, x1: f.x - 4 + Math.cos(an) * L2, y1: GY - 30 + Math.sin(an) * L2, w: 2, life: SL - i * 30, col: COL.red, deep: COL.red, grow: 1, inInvert: 1, keepCol: 1 }); }
        (function (f, g) { f.pose = function (q) { return q >= g && q < g + SL ? { anim: 'hit', tick: 1, keep: 1 } : null; }; })(f, g);
        c.hit(f, SH, { kb: 0, stop: 70, shake: 6, dir: 'xy', star: 16, col: COL.red, sparks: 14, sparkCols: [COL.red, COL.pale, COL.ink], kill: 1, death: 'shatter', white: 0 });
        f.death.hold = 0; B.deathFx(c, f, SH, 'shatter', { pow: 1.4 }); c.word(SH, 'OVERKILL', { x: 128, y: 70, col: COL.gold, sh: COL.red, size: 170, dur: 700 });
        c.swings.push({ b: SH + 200, kind: 'idle' }); g = SH + 120;
      }
      var n = crit ? FARM.coinsCrit : ok ? 12 : FARM.coins, rc = rng(k * 13 + 1), kg = ok ? g : g;
      for (var j = 0; j < n; j++) c.coins.push({ g0: kg, x: f.x - 4, y: GY - 30, vx: -40 + rc() * 120, vy: -140 - rc() * 120, burst: 200 + rc() * 60, fly: 260 + j * 25, tx: CNT[0], ty: CNT[1] });
      prev = g; g = Math.round(g + lerp(FARM.gap0, FARM.gap1, g / FARM.until)); k++;
    }
    c.dur = prev + 520;
    var kk = c.kills; c.keys = [kk[4] - 40, kk[4], kk[4] + 60, kk[5] - 20, kk[5], kk[5] + 0.5, kk[5] + 80, OK - 10, OK + 40, OK + 160, kk[FARM.overkillAt] , kk[FARM.overkillAt] + 100, kk[30], c.dur - 20];
    c.hero = function (g2) { var s = null; for (var i = c.swings.length - 1; i >= 0; i--) if (g2 >= c.swings[i].b) { s = c.swings[i]; break; } if (!s) return E.idle(g2); if (s.kind === 'idle') return E.idle(g2); return swing2(g2, s.b, { kind: s.kind, ant: 45, str: 30, lunge: s.kind === 'c' ? 10 : 6 }); };
    c.coinAt = function (cn, g2) { var a = g2 - cn.g0; if (a < 0) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, cn.tx, e), y: lerp(by, cn.ty, e) - Math.sin(Math.PI * q) * 20 }; };
    c.count = function (g2) { var n2 = 0, last = -9999; c.coins.forEach(function (cn) { var arr = cn.g0 + cn.burst + cn.fly; if (arr <= g2) { n2++; last = Math.max(last, arr); } }); return { n: n2, bump: g2 - last < 90 }; };
    return c;
  });
})();
