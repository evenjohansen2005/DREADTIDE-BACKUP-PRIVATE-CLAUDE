/* THE FIRST LAB's clips (animlab/lab.js, copied unchanged except: deaths drawn the lab way, dithered ghosts). They are the baseline every variant must beat (owner verdict, entry 74) and the "first lab" toggle. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, TRAIL = E.TRAIL, MATE_TRAIL = E.MATE_TRAIL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, swing = E.swing, arcFx = E.arcFx, idle = E.idle, foeH = E.foeH;
  function buildLight() {
    var c = new Clip('light', 'LIGHT STRING'), f = new Foe(foeH('recruit'), FX, -260, 200), Pd = 300;
    c.foes.push(f);
    var beats = [{ b: 0 }, { b: Pd, stab: 1 }, { b: Pd * 2, big: 1 }];
    beats.forEach(function (bt, i) { var ct = bt.b + 95; arcFx(c, ct - 30, HX + 7, GY, !!bt.big, false, i === 2);
      if (bt.stab) c.fx.push({ type: 'line', g0: ct - 20, x0: HX + 10, y0: GY - 31, x1: FX + 18, y1: GY - 31, w: 2, life: 140 });
      c.hit(f, ct, i < 2 ? { dmg: [12, 14][i], kb: 5, stop: 50, shake: 2, star: 7, sparks: 6 } : { dmg: 31, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 95, shake: 4, star: 12, sparks: 12, kill: 1, launch: [230, -330, 10] });
      c.keys.push(bt.b + 20, bt.b + 75, ct); });
    c.fx.push({ type: 'dust', g0: 695, x: FX, y: GY, n: 6, dir: 1, seed: 5, life: 320 });
    c.dur = 900; c.keys.push(700, 760, 840);
    c.hero = function (g) { if (g < Pd) return swing(g, 0, {}); if (g < Pd * 2) return swing(g, Pd, { stab: 1, lunge: 9 }); return swing(g, Pd * 2, { lunge: 11 }); };
    return c;
  }

  function buildSword() {
    var c = new Clip('sword', 'SWORD SKILL'), f = new Foe(foeH('cadet'), FX + 6, -250, 200), DASH0 = 190, DASH1 = 265, END_X = 206, CUT = 400;
    c.foes.push(f);
    c.fx.push({ type: 'glint', g0: 110, x: HX - 14, y: GY - 58, life: 90 });
    c.fx.push({ type: 'dust', g0: DASH0, x: HX, y: GY, n: 6, dir: -1, seed: 9, life: 300 });
    c.fx.push({ type: 'speed', g0: DASH0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 12, seed: 4, life: 180 });
    c.fx.push({ type: 'dust', g0: DASH1, x: END_X, y: GY, n: 5, dir: 1, seed: 11, life: 300 });
    c.fx.push({ type: 'line', g0: CUT - 80, x0: FX - 26, y0: GY - 52, x1: FX + 30, y1: GY - 6, w: 4, life: 260 });   // the hair line appears, then the cut
    c.hit(f, CUT, { dmg: 87, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 130, shake: 5, dir: 'xy', star: 15, sparks: 16, col: COL.cyanL, kill: 1, launch: [330, -380, 12], num: [-4, -6] });
    c.fx.push({ type: 'ring', g0: CUT, x: FX, y: GY - 28, r0: 6, r1: 34, th: 3, col: COL.cyan, col2: COL.cyanL, life: 260 });
    c.fx.push({ type: 'debris', g0: CUT, x: FX, y: GY - 20, n: 10, seed: 21, spd: [120, 260], ang: [-2.6, -0.4], grav: 900, life: 520, cols: [COL.wood, COL.woodD, COL.dust], size: 2 });
    c.dur = 820;
    c.keys = [60, 150, DASH0 + 10, DASH0 + 40, DASH1 + 10, CUT - 70, CUT - 30, CUT, CUT + 40, CUT + 120, 560, 680];
    c.hero = function (g) {
      if (g < DASH0) { var u = g / DASH0; return { anim: 'attack', tick: 2, x: HX - 4 * eo(u), sx: 1 + 0.14 * eo(u), sy: 1 - 0.16 * eo(u), trail: TRAIL }; }            // crouch-in
      if (g < DASH1) { var q = (g - DASH0) / (DASH1 - DASH0); return { anim: 'attack', tick: 5, x: lerp(HX - 4, END_X, eo(q)), sx: 1.7, sy: 0.78, trail: TRAIL, smear: 1, ghosts: 1 }; }   // dash-through: smear + after-images
      if (g < DASH1 + 60) return { anim: 'attack', tick: 7, x: END_X + 4 * eo((g - DASH1) / 60), sx: 1.06, sy: 0.94, trail: TRAIL };
      if (g < CUT + 60) return { anim: 'attack', tick: 7, x: END_X + 4, trail: TRAIL };                              // the held beat: nothing moves, then the cut lands
      if (g < 560) return { anim: 'attack', tick: 9, x: END_X + 4, trail: TRAIL };
      var r = (g - 560) / 170; return { anim: 'walkin', tick: Math.floor(g / 50), x: lerp(END_X + 4, HX, eo(r)), y: GY - R(Math.sin(Math.PI * clamp(r, 0, 1)) * 14), trail: TRAIL };   // hop back home
    };
    return c;
  }

  function buildFruit() {
    var c = new Clip('fruit', 'FRUIT SKILL'), f = new Foe(foeH('smuggler'), FX + 40, -250, 200), REL = 360, IMP = 455;
    c.foes.push(f);
    c.fx.push({ type: 'gather', g0: 0, x: HX + 16, y: GY - 30, r: 50, n: 44, seed: 3, life: REL });
    c.fx.push({ type: 'ring', g0: 0, x: HX, y: GY, r0: 30, r1: 6, th: 2, sq: 0.3, col: COL.orange, life: REL });
    c.fx.push({ type: 'ball', g0: REL, x0: HX + 22, y0: GY - 30, x1: f.x - 4, y1: GY - 30, dur: IMP - REL, life: IMP - REL });
    c.fx.push({ type: 'star', g0: REL, x: HX + 22, y: GY - 30, L: 8, col: COL.fire, life: 90 });
    c.hit(f, IMP, { dmg: 248, size: 3, ncol: COL.fire, nshade: COL.red, kb: 0, stop: 100, shake: 6, dir: 'xy', star: 16, sparks: 0, col: COL.fire, kill: 1, launch: [360, -220, 7], num: [0, -8] });
    f.scorch = IMP;
    c.flashes.push({ g0: IMP, dur: 50, col: '#FFC46A', kind: 'invert' });
    c.fx.push({ type: 'ring', g0: IMP, x: f.x - 2, y: GY - 28, r0: 6, r1: 46, th: 4, col: COL.orange, col2: COL.fire, life: 300 });
    c.fx.push({ type: 'ring', g0: IMP + 40, x: f.x - 2, y: GY, r0: 4, r1: 60, th: 3, sq: 0.25, col: COL.dust, life: 320 });
    c.fx.push({ type: 'pillar', g0: IMP + 10, x: f.x, w: 16, h: 72, seed: 8, life: 330 });
    c.fx.push({ type: 'debris', g0: IMP, x: f.x, y: GY - 10, n: 14, seed: 33, spd: [140, 300], ang: [-2.8, -0.3], grav: 900, life: 600, cols: [COL.wood, COL.woodD, COL.woodL, COL.smoke], size: 2 });
    c.fx.push({ type: 'parts', g0: IMP, x: f.x, y: GY - 28, n: 18, seed: 44, spd: [100, 260], ang: [-3.1, 0.5], grav: 300, life: 380, cols: [COL.fire, COL.orange, COL.red, COL.pale], streak: 0.03, size: 1 });
    c.fx.push({ type: 'smoke', g0: IMP + 40, foe: f, life: 820 });
    c.dur = 1000;
    c.keys = [40, 160, 290, REL, REL + 45, IMP, IMP + 30, IMP + 90, IMP + 170, 720, 860];
    c.hero = function (g) {
      if (g < REL) { var tr = Math.floor(g / 33) & 1 && g > 150 ? 1 : 0; return { anim: 'cast', tick: Math.min(2, Math.floor(g / 120)), x: HX + tr - 2, sx: 1 + 0.05 * (g / REL), sy: 1 - 0.05 * (g / REL), trail: COL.orange, outline: g > 200 && (Math.floor(g / 50) & 1) ? COL.orange : null }; }
      if (g < REL + 60) return { anim: 'cast', tick: 4, x: HX + 3, sx: 1.15, sy: 0.9, trail: COL.orange };
      if (g < IMP + 120) return { anim: 'cast', tick: 5, x: HX - 3, trail: COL.orange };                         // recoil
      if (g < IMP + 300) return { anim: 'cast', tick: 7, x: HX - 2, trail: COL.orange };
      return { anim: 'cast', tick: 9, x: HX, trail: COL.orange };
    };
    return c;
  }

  /* ultimate: dim, cut-in (a world stop), flurry with blinks, final blow with an inverted white frame */
  function buildUlt(short) {
    var c = new Clip(short ? 'ultshort' : 'ult', short ? 'ULTIMATE SHORT' : 'ULTIMATE'), f = new Foe(foeH('bruiser'), FX + 8, -250, 200);
    c.foes.push(f);
    var CH = short ? 90 : 150, IN = CH + 90, NH = short ? 3 : 5, GAP = short ? 75 : 80, FIN, i, sides = [[-34, 0, false], [34, 0, true], [-30, -14, false], [32, -18, true], [-26, -30, false]];
    if (!short) { c.stop(CH, 640, 'cutin'); c.cutin = CH; }
    var hits = []; for (i = 0; i < NH; i++) hits.push(IN + 40 + i * GAP);
    FIN = hits[NH - 1] + (short ? 140 : 170);
    f.lift = function (g) { if (g < IN) return 0; if (g < FIN) return -Math.min(34, (g - IN) * 0.09); if (g < FIN + 20) return -34 + 34 * (g - FIN) / 20; return 0; };
    hits.forEach(function (h, k) { var sd = sides[k % 5], hx = f.x + sd[0], hy = GY + sd[1] + f.lift(h); arcFx(c, h - 25, hx, hy, false, sd[2], k & 1);
      c.hit(f, h, { dmg: [44, 51, 47, 58, 62][k], size: 2, kb: 0, stop: 22, shake: 2, star: 8, sparks: 5, white: 30, num: [18 + (k & 1) * 14, 6 - k * 4], numLife: 380 }); });
    var fx0 = f.x, fy0 = GY - 30;
    c.fx.push({ type: 'line', g0: FIN - 10, x0: fx0 - 70, y0: fy0 - 70, x1: fx0 + 60, y1: fy0 + 40, w: 5, life: 320, col: COL.gold, deep: COL.orange });
    c.hit(f, FIN, { dmg: 9999, size: short ? 4 : 5, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: short ? 130 : 190, shake: 8, shakeDur: 450, dir: 'xy', star: 22, starLife: 220, sparks: 22, col: COL.gold, kill: 1, launch: [520, -200, 16], num: [-20, -6], numDelay: 70, numLife: 760 });
    c.flashes.push({ g0: FIN, dur: 66, kind: 'invert' });
    c.fx.push({ type: 'ring', g0: FIN, x: fx0, y: fy0, r0: 8, r1: 70, th: 5, col: COL.gold, col2: COL.orange, life: 380 });
    c.fx.push({ type: 'ring', g0: FIN + 60, x: fx0, y: GY, r0: 6, r1: 90, th: 3, sq: 0.22, col: COL.dust, life: 380 });
    c.fx.push({ type: 'debris', g0: FIN, x: fx0, y: GY - 10, n: 18, seed: 61, spd: [160, 340], ang: [-2.9, -0.2], grav: 900, life: 650, cols: [COL.wood, COL.woodD, COL.woodL, COL.dust], size: 2 });
    c.fx.push({ type: 'speed', g0: FIN, x0: 0, x1: W, y0: 20, y1: H - 20, n: 16, seed: 17, life: 260, col: COL.gold });
    if (!short) c.fx.push({ type: 'speed', g0: CH - 1, x0: 0, x1: W, y0: 30, y1: H - 10, n: 10, seed: 2, life: 120 });
    c.dur = FIN + (short ? 320 : 400);
    c.dim = function (g, t) { if (g < CH) return 0.6 * g / CH; if (g < FIN + 200) return 0.6; return 0.6 * Math.max(0, 1 - (g - FIN - 200) / 150); };
    c.keys = short ? [40, IN - 30, hits[0], hits[1], hits[2], FIN - 60, FIN - 15, FIN, FIN + 0.6, FIN + 60, FIN + 160, FIN + 300] : [60, CH, CH + 0.4, CH + 0.8, IN - 20, hits[0], hits[2], hits[4], FIN - 60, FIN, FIN + 0.5, FIN + 80, FIN + 220, FIN + 380];
    c.hero = function (g) {
      if (g <= CH) return { anim: 'attack', tick: 2, x: HX - 2, sx: 1.08, sy: 0.92, outline: (Math.floor(g / 40) & 1) ? COL.gold : COL.orange, trail: TRAIL };
      if (g < IN) { var q = (g - CH) / (IN - CH); return { anim: 'attack', tick: 5, x: lerp(HX, f.x + sides[0][0], eo(q)), sx: 1.6, sy: 0.8, trail: TRAIL, smear: 1, ghosts: 1 }; }
      for (var k = 0; k < NH; k++) { var h = hits[k], sd = sides[k % 5]; if (g < h + GAP - 40 || k === NH - 1 && g < FIN - 110) { var ly = GY + sd[1] + f.lift(h); var p = swing(g, h - 40, { x: f.x + sd[0] - (sd[2] ? -6 : 6), y: ly, flip: sd[2], ant: 18, str: 22, lunge: 6 }); p.ghosts = g - (h - 40) < 30 ? 1 : 0; return p; } }
      if (g < FIN - 12) { var q2 = (g - (FIN - 110)) / 98; return { anim: 'attack', tick: 2, x: lerp(f.x - 26, f.x - 34, eo(q2)), y: lerp(GY - 30, GY - 62, eo(q2)), outline: COL.gold, trail: TRAIL, ghosts: 1 }; }   // rise above, the last wind-up
      if (g < FIN + 5) return { anim: 'attack', tick: 4, x: f.x - 22, y: GY - 38, sx: 1.2, sy: 1.15, trail: TRAIL, smear: 1 };
      if (g < FIN + 160) return { anim: 'attack', tick: 6, x: f.x - 18, y: lerp(GY - 34, GY, eo((g - FIN) / 160)), trail: TRAIL };
      var r = clamp((g - FIN - 160) / 200, 0, 1); return { anim: r < 1 ? 'attack' : 'victory', tick: r < 1 ? 9 : Math.min(5, Math.floor((g - FIN - 360) / 60)), x: lerp(f.x - 18, HX, eo(r)), y: GY - R(Math.sin(Math.PI * r) * 10), trail: TRAIL };
    };
    return c;
  }

  function buildAssist() {
    var c = new Clip('assist', 'CREW ASSIST'), f = new Foe(foeH('fencer'), FX + 4, -250, 200), SLAM = 355, LAND = 300;
    c.foes.push(f);
    arcFx(c, 65, HX + 7, GY, false, false, false);
    c.hit(f, 95, { dmg: 13, kb: 4, stop: 40, shake: 2, star: 7, sparks: 6 });
    arcFx(c, SLAM - 30, HX + 7, GY, true, false, true);
    c.hit(f, SLAM, { dmg: 26, kb: 0, stop: 0, shake: 0, star: 9, sparks: 6, sx: -4, sy: -6, num: [-16, 0] });
    c.hit(f, SLAM, { dmg: 140, size: 3, ncol: COL.fire, nshade: COL.orange, kb: 0, stop: 90, shake: 6, dir: 'xy', star: 13, sparks: 10, col: COL.fire, kill: 1, launch: [90, -520, 8], num: [12, -10] });
    c.fx.push({ type: 'ring', g0: SLAM, x: FX + 14, y: GY, r0: 4, r1: 54, th: 3, sq: 0.25, col: COL.fire, col2: COL.dust, life: 320 });
    c.fx.push({ type: 'debris', g0: SLAM, x: FX + 14, y: GY - 4, n: 12, seed: 71, spd: [120, 260], ang: [-2.8, -0.4], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 });
    c.fx.push({ type: 'arc', g0: SLAM - 40, x: FX + 24, y: GY - 40, r: 30, a0: Math.PI + 2.4, a1: Math.PI - 1.1, th: 7, life: 150, col: COL.fire, edge: COL.pale, deep: COL.orange });
    c.dur = 820;
    c.keys = [30, 120, 200, 280, SLAM - 30, SLAM, SLAM + 0.5, SLAM + 60, 500, 620, 740];
    c.hero = function (g) { if (g < 260) return swing(g, 0, {}); return swing(g, 260, { lunge: 10 }); };
    c.mate = function (g) {   // leap in from off-screen left, one hammer slam, leap out
      if (g < 0) return null;
      var MX = FX + 30, MY = GY - 34;   // over everyone's heads, lands behind the foe facing left, hammer straight down
      if (g < LAND) { var q = g / LAND; return { anim: 'attack', tick: q < 0.7 ? 1 : 2, x: lerp(-40, MX + 2, q), y: lerp(GY, MY, q) - Math.sin(Math.PI * q) * 62, flip: true, sx: q > 0.75 ? 0.9 : 1, sy: q > 0.75 ? 1.12 : 1, trail: MATE_TRAIL, ghosts: q > 0.2 ? 1 : 0 }; }
      if (g < SLAM) return { anim: 'attack', tick: 4, x: MX, y: lerp(MY, GY, (g - LAND) / (SLAM - LAND)), flip: true, sx: 1.1, sy: 1.2, trail: MATE_TRAIL, smear: 1 };
      if (g < SLAM + 110) return { anim: 'attack', tick: 6, x: MX, y: GY, flip: true, sx: g < SLAM + 40 ? 1.2 : 1, sy: g < SLAM + 40 ? 0.8 : 1, trail: MATE_TRAIL };
      var r = (g - SLAM - 110) / 300; if (r > 1) return null;
      return { anim: 'attack', tick: 9, x: lerp(MX, W + 50, ei(r)), y: GY - Math.sin(Math.PI * Math.min(1, r * 0.7)) * 90 - r * 30, rot: -r * 6.5, flip: true, trail: MATE_TRAIL, ghosts: 1 };
    };
    return c;
  }

  /* farm: weak foes, one cut each, next one already sliding in; coins fly to a counter */
  var FARM_IDS = ['recruit', 'urchin', 'cadet', 'skeleton', 'juggler', 'smuggler', 'runner', 'lampcharm'];
  function buildFarm() {
    var c = new Clip('farm', 'FARM SPEED'), g = 300, k = 0, prev = -250, CNT = [W - 20, 12];
    c.coins = []; c.swings = [];
    while (g < 13900) {
      var crit = k % 6 === 5, f = new Foe(foeH(FARM_IDS[k % FARM_IDS.length]), FX + (k % 2) * 4, prev + 10, 170);
      c.foes.push(f);
      var stab = k % 3 === 1, base = g - 75;
      c.swings.push({ b: base, stab: stab });
      if (!stab) arcFx(c, g - 30, HX + 7, GY, crit, false, k & 1); else c.fx.push({ type: 'line', g0: g - 20, x0: HX + 10, y0: GY - 31, x1: f.x + 16, y1: GY - 31, w: 2, life: 120 });
      c.hit(f, g, { dmg: crit ? 88 : 20 + (k * 7) % 13, size: crit ? 3 : 2, ncol: crit ? COL.gold : COL.pale, nshade: crit ? COL.orange : COL.gold, kb: 0, stop: crit ? 60 : 28, shake: crit ? 4 : 2, star: crit ? 11 : 7, sparks: crit ? 9 : 5, kill: 1, launch: [200 + (k % 3) * 60, -260 - (k % 4) * 40, 9 + (k % 3)] });
      var n = crit ? 6 : 3, rc = rng(k * 13 + 1);
      for (var j = 0; j < n; j++) c.coins.push({ g0: g, x: f.x - 4, y: GY - 30, vx: -40 + rc() * 120, vy: -140 - rc() * 120, burst: 200 + rc() * 60, fly: 260 + j * 25, tx: CNT[0], ty: CNT[1] });
      prev = g; var I = lerp(450, 340, g / 14000); g = Math.round(g + I); k++;
    }
    c.dur = prev + 520;
    c.keys = [];
    var kk = c.kills; [4, 5].forEach(function (i) { c.keys.push(kk[i] - 60, kk[i] - 30, kk[i], kk[i] + 50, kk[i] + 140); }); c.keys.push(kk[11], kk[17] + 200, kk[30] + 100, c.dur - 20);
    c.hero = function (g2) { var s = null; for (var i = c.swings.length - 1; i >= 0; i--) if (g2 >= c.swings[i].b) { s = c.swings[i]; break; } if (!s) return idle(g2); return swing(g2, s.b, { stab: s.stab, ant: 45, str: 30, lunge: 6 }); };
    c.coinAt = function (cn, g2) { var a = g2 - cn.g0; if (a < 0) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, cn.tx, e), y: lerp(by, cn.ty, e) - Math.sin(Math.PI * q) * 20 }; };
    c.count = function (g2) { var n2 = 0, last = -9999; c.coins.forEach(function (cn) { var arr = cn.g0 + cn.burst + cn.fly; if (arr <= g2) { n2++; last = Math.max(last, arr); } }); return { n: n2, bump: g2 - last < 90 }; };
    return c;
  }

  /* the old way: the current page's plain attack (white tell 0.4 s, 10 ticks a second, hot tint, 4 sparks, a 2 s walk-in, a lying body) */
  function buildOld() {
    var c = new Clip('old', 'OLD WAY'), f = new Foe(foeH('recruit'), FX, 0, 0);
    f.oldWalk = 78; f.old = 1; c.foes.push(f);
    var walk = (W + 14 - FX) / 78 * 1000, t0 = walk + 200, i;
    for (i = 0; i < 3; i++) { var ct = t0 + i * 1000 + 400; c.fx.push({ type: 'parts', g0: ct, x: FX - 4, y: GY - 38, n: 4, seed: i + 5, spd: [40, 80], ang: [-2.4, -0.6], grav: 300, life: 300, cols: [COL.gold, COL.fire, COL.orange], size: 1 }); f.hits.push({ g: ct, kb: 0, old: 1 }); c.nums.push({ g0: ct, x: FX, y: GY - 70, v: String([12, 14, 31][i]), s: 2, col: COL.pale, shade: COL.gold, flat: 1 }); }
    var kill = t0 + 2000 + 400; f.oldDeath = kill; c.shakes.push({ g: kill, amp: 2, dur: 160, dir: 'x' });
    c.dur = kill + 1500;
    c.keys = [500, 1500, walk, t0 + 100, t0 + 300, t0 + 400, t0 + 450, t0 + 700, t0 + 1400, kill, kill + 500, kill + 1200];
    c.hero = function (g) { if (g < t0) return idle(g); var a = g - t0; if (a < 3000) return { anim: 'attack', tick: Math.floor((a % 1000) / 100), x: HX }; return idle(g); };
    return c;
  }


  function labify(c) { c.foes.forEach(function (f) { if (f.death && f.death.kind === 'launch') f.death.kind = 'lab'; }); var h = c.hero; c.hero = function (g) { var p = h(g); if (p && p.ghosts) p.dg = '#5FD4FF'; return p; }; if (c.mate) { var m = c.mate; c.mate = function (g) { var p = m(g); if (p && p.ghosts) p.dg = MATE_TRAIL; return p; }; } return c; }
  E.def('light', 'lab', function () { return labify(buildLight()); });
  E.def('sword', 'lab', function () { return labify(buildSword()); });
  E.def('fruit', 'lab', function () { return labify(buildFruit()); });
  E.def('ult', 'lab', function () { var c = labify(buildUlt(false)); c.cutins.push({ g: c.cutin, style: 'band', text: 'TIDE BREAKER!' }); return c; });
  E.def('ultshort', 'lab', function () { return labify(buildUlt(true)); });
  E.def('assist', 'lab', function () { return labify(buildAssist()); });
  E.def('farm', 'lab', function () { return labify(buildFarm()); });
  E.def('old', 'lab', function () { return buildOld(); });
})();
