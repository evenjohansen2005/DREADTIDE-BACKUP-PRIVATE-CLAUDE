/* THE DOJO's clips: each clip's variants, judged in the tournament (docs/ANIMATION-BIBLE.md "Tournament results"). Losers' code is deleted after judging; their strips stay in strips/. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, TRAIL = E.TRAIL, MATE_TRAIL = E.MATE_TRAIL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, swing = E.swing, swing2 = E.swing2, arcFx = E.arcFx, idle = E.idle, foeH = E.foeH;
  var B = window.BEATS = {};   // shared beats (also used by skills.js)

  /* ---------------------------------------------------------------- shared beats */
  /* airborne hero: hop from (x0, y0) to (x1, y1) over dur with apex hgt; jump pose rising, fall pose dropping */
  B.hop = function (g, g0, dur, x0, x1, hgt, y0, y1, tr) { var q = clamp((g - g0) / dur, 0, 1); y0 = y0 === undefined ? GY : y0; y1 = y1 === undefined ? GY : y1; return { anim: q < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(x0, x1, eo(q)), y: lerp(y0, y1, q) - Math.sin(Math.PI * q) * hgt, trail: tr || TRAIL }; };
  B.land = function (g, g0, x, tr) { var a = g - g0; return { anim: 'land', tick: a < 60 ? 0 : 2, x: x, sx: a < 60 ? 1.12 : 1, sy: a < 60 ? 0.88 : 1, trail: tr || TRAIL }; };
  B.boom = function (c, g, x, y, o) { o = o || {}; var cs = o.cols || [COL.gold, COL.orange];
    c.fx.push({ type: 'ring', g0: g, x: x, y: y, r0: 6, r1: o.r || 40, th: o.th || 4, col: cs[0], col2: cs[1], life: o.life || 300 });
    if (o.ground !== 0) c.fx.push({ type: 'ring', g0: g + 30, x: x, y: GY, r0: 4, r1: (o.r || 40) * 1.3, th: 3, sq: 0.25, col: COL.dust, life: 320 });
    c.fx.push({ type: 'debris', g0: g, x: x, y: GY - 10, n: o.n || 12, seed: g + 5, spd: [130, 300], ang: [-2.8, -0.3], grav: 900, life: 580, cols: o.deb || [COL.wood, COL.woodD, COL.woodL, COL.dust], size: 2 }); };
  /* death extras: the pieces a death leaves (shards, halves, twinkle, coin pop) */
  B.deathFx = function (c, f, g, kind, o) { o = o || {}; var p = f.posAt(g);
    if (kind === 'shatter') c.fx.push({ type: 'shards', g0: g, life: 760, blocks: E.shatterBlocks(f.h, 'hit', 1, true, R(p.x), GY, p.x - 14, GY - 30, g + 9, o.pow || 1) });
    if (kind === 'split') { c.fx.push({ type: 'halves', g0: g, life: o.life || 620, img: E.spr(f.h, 'hit', 1, true, '', ''), x: R(p.x), y: GY, cut: 104, col: o.col || COL.cyanL }); c.fx.push({ type: 'line', g0: g - 6, x0: p.x - 34, y0: GY - 22, x1: p.x + 34, y1: GY - 30, w: 3, life: 240, col: o.col || COL.cyanL }); }
    if (kind === 'star') { var sx2 = clamp(R(p.x + 0.36 * 1.3 * f.death.vx), 16, W - 16), sy2 = clamp(R(GY - 30 + 0.36 * 1.3 * f.death.vy), 10, GY - 40); c.fx.push({ type: 'glint', g0: g + 360, x: sx2, y: sy2, s: 9, life: 300, col: COL.gold }); c.fx.push({ type: 'ring', g0: g + 360, x: sx2, y: sy2, r0: 2, r1: 12, th: 1, col: COL.pale, life: 200 }); }
    if (kind === 'pop') { c.fx.push({ type: 'puff', g0: g + 80, x: p.x - 4, y: GY - 28, n: 9, r: 16, seed: g, life: 420 }); c.fx.push({ type: 'parts', g0: g + 80, x: p.x - 4, y: GY - 28, n: 14, seed: g + 2, spd: [120, 240], ang: [-2.9, -0.2], grav: 700, life: 520, cols: [COL.gold, COL.goldD, COL.pale], size: 2 }); c.fx.push({ type: 'ring', g0: g + 80, x: p.x - 4, y: GY - 28, r0: 3, r1: 24, th: 2, col: COL.gold, life: 220 }); }
    if (kind === 'star' || kind === 'split' || kind === 'shatter') c.fx.push({ type: 'parts', g0: g + 40, x: p.x - 6, y: GY - 30, n: 4, seed: g + 77, spd: [90, 170], ang: [-2.4, -0.8], grav: 600, life: 420, cols: [COL.gold, COL.goldD], size: 2 });   // graft from the coin pop: a few coins on every kill
    if (kind === 'bounce') { c.fx.push({ type: 'dust', g0: g + 280, x: p.x + 0.28 * (f.death ? f.death.vx : 0), y: GY, n: 6, dir: 1, seed: g + 3, life: 320 }); }
  };

  /* ================================================================= LIGHT STRING */
  /* b: THREE SILHOUETTES. rising cut (arc high), low chop (arc low, tight), lunge thrust (a straight streak) that launches; each smear somewhere else */
  E.def('light', 'b', function () {
    var c = new Clip('light', 'LIGHT STRING'), f = new Foe(foeH('recruit'), FX, -260, 200), Pd = 290, K3 = ['a', 'b', 'c'];
    c.foes.push(f);
    K3.forEach(function (k, i) { var b = i * Pd, ct = b + 50 + 30;
      if (k === 'a') c.fx.push({ type: 'arc', g0: ct - 22, x: HX + 14, y: GY - 34, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 130 });
      if (k === 'b') c.fx.push({ type: 'arc', g0: ct - 22, x: HX + 20, y: GY - 18, r: 18, a0: -2.4, a1: 0.7, th: 5, life: 120, sq: 0.7 });
      if (k === 'c') { c.fx.push({ type: 'line', g0: ct - 18, x0: HX + 18, y0: GY - 30, x1: FX + 30, y1: GY - 30, w: 4, life: 170 }); c.fx.push({ type: 'line', g0: ct + 10, x0: FX - 16, y0: GY - 48, x1: FX + 14, y1: GY - 12, w: 3, life: 200 }); }   // graft from the dash-through: a late cross-cut on the frozen foe
      c.hit(f, ct, i < 2 ? { dmg: [12, 14][i], kb: 5, stop: 50, shake: 1, star: 7, sparks: 6, sy: i === 1 ? 12 : -6, num: i === 1 ? [10, 8] : [-8, 0] } : { dmg: 31, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 95, shake: 4, star: 12, sparks: 12, kill: 1, launch: [300, -300, 10] });
      c.keys.push(b + 20, ct - 10, ct + 10); });
    c.fx.push({ type: 'dust', g0: 2 * Pd + 80, x: FX, y: GY, n: 6, dir: 1, seed: 5, life: 320 });
    c.fx.push({ type: 'speed', g0: 2 * Pd + 80, x0: FX - 30, x1: W, y0: GY - 50, y1: GY - 10, n: 6, seed: 3, life: 160 });
    c.dur = 880; c.keys.push(700, 800);
    c.hero = function (g) { var i = Math.min(2, Math.floor(g / Pd)); return swing2(g, i * Pd, { kind: K3[i], ant: 50, str: 30, lunge: [6, 8, 14][i] }); };
    return c;
  });
  /* ================================================================= SWORD SKILL */
  /* e: THOUSAND CUTS. dash through, freeze in the follow-through; six cut lines appear around him one after another, the last one bursts */
  E.def('sword', 'e', function () {
    var c = new Clip('sword', 'SWORD SKILL'), f = new Foe(foeH('cadet'), FX + 6, -250, 200), D0 = 180, D1 = 250, EX = 206, C0 = 330, GAPC = 32, FIN = C0 + 6 * GAPC;   // graft from the first lab: a faster cadence (45 -> 32)
    c.foes.push(f);
    c.fx.push({ type: 'glint', g0: 100, x: HX - 14, y: GY - 58, life: 90 });
    c.fx.push({ type: 'speed', g0: D0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 12, seed: 4, life: 180 });
    var rr = rng(12);
    for (var i = 0; i < 6; i++) { var an = rr() * Math.PI, cx = f.x - 4, cy = GY - 30, L2 = 26 + rr() * 10, g0 = C0 + i * GAPC;
      c.fx.push({ type: 'line', g0: g0 - 15, x0: cx - Math.cos(an) * L2, y0: cy - Math.sin(an) * L2, x1: cx + Math.cos(an) * L2, y1: cy + Math.sin(an) * L2, w: 2, life: 160 });
      if (i < 5) c.hit(f, g0, { kb: 1, stop: 0, shake: 1, star: 5, sparks: 3, white: 0 }); }
    c.hit(f, FIN, { dmg: 165, size: 3, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: 130, shake: 5, dir: 'xy', star: 16, sparks: 16, col: COL.cyanL, kill: 1, launch: [300, -400, 12] });
    B.boom(c, FIN, f.x, GY - 28, { cols: [COL.cyan, COL.cyanL], r: 38 });
    c.dur = FIN + 420;
    c.keys = [60, 150, D0 + 30, D1 + 30, C0, C0 + 64, C0 + 128, FIN - 20, FIN, FIN + 100, FIN + 260];
    c.hero = function (g) { if (g < D0) { var u = g / D0; return { anim: 'crouch', tick: 3, x: HX - 4 * eo(u), sx: 1 + 0.1 * eo(u), sy: 1 - 0.1 * eo(u), trail: TRAIL }; }
      if (g < D1) return { anim: 'dash', tick: 0, x: lerp(HX - 4, EX, eo((g - D0) / (D1 - D0))), sx: 1.4, sy: 0.85, trail: TRAIL, smear: 1, ghosts: 1 };
      if (g < FIN + 200) return { anim: 'flurry_c', tick: 2, x: EX, trail: TRAIL };
      return B.hop(g, FIN + 200, 200, EX, HX, 12); };
    return c;
  });

  /* ================================================================= FRUIT SKILL (ember fruit; open palm, no weapon) */
  var F_TR = COL.orange;
  function palm(g, g0, x, o) { o = o || {}; var a = g - g0; return { anim: 'palm', tick: a < 0 ? 0 : a < 60 ? 3 : a < 160 ? 4 : Math.min(7, 5 + Math.floor((a - 160) / 120)), x: x === undefined ? HX : x, trail: F_TR, nw: 1, sx: a >= 0 && a < 50 ? 1.12 : 1, sy: a >= 0 && a < 50 ? 0.92 : 1 }; }
  function charge(g, end, x) { var tr = Math.floor(g / 33) & 1 && g > end * 0.4 ? 1 : 0; return { anim: 'palm', tick: Math.min(2, Math.floor(g / 100)), x: (x === undefined ? HX : x) + tr - 1, trail: F_TR, nw: 1, outline: g > end * 0.55 && (Math.floor(g / 50) & 1) ? COL.orange : null }; }
  var FIREC = [COL.redD, COL.red, COL.orange, COL.fire];
  /* e: ERUPTION LINE. the palm presses toward the deck; three pillars erupt in a line, each nearer, the third under him */
  E.def('fruit', 'e', function () {
    var c = new Clip('fruit', 'FRUIT SKILL'), f = new Foe(foeH('smuggler'), FX + 34, -250, 200), CH = 260, P0 = CH + 40, GAP = 70, IMP = P0 + 2 * GAP;
    c.foes.push(f);
    c.fx.push({ type: 'gather', g0: 0, x: HX + 16, y: GY - 30, r: 44, n: 34, seed: 3, life: CH });
    for (var i = 0; i < 3; i++) { var xx = lerp(HX + 40, f.x, i / 2); c.fx.push({ type: 'pillar', g0: P0 + i * GAP, x: xx, w: 10 + i * 5, h: 40 + i * 30, seed: 8 + i, life: 300 + i * 40 }); c.fx.push({ type: 'crack', g0: P0 + i * GAP - 30, x: xx, n: 4, r: 16 + i * 6, seed: 20 + i, life: 700, glow: COL.fire }); c.shakes.push({ g: P0 + i * GAP, amp: 2 + i, dur: 120, dir: 'xy' }); }
    c.hit(f, IMP, { dmg: 255, size: 3, ncol: COL.fire, nshade: COL.red, kb: 0, stop: 110, shake: 6, dir: 'xy', star: 16, sparks: 0, col: COL.fire, kill: 1, launch: [120, -520, 9] });
    f.scorch = IMP; c.flashes.push({ g0: IMP, dur: 40, col: '#FFC46A', kind: 'invert' });
    c.fx.push({ type: 'floor', g0: IMP + 40, x: f.x - 4, r: 30, col: '#2A1008', life: 700, back: 1 });   // graft from point-blank palm: the scorch mark stays
    c.fx.push({ type: 'debris', g0: IMP, x: f.x, y: GY - 10, n: 14, seed: 33, spd: [140, 300], ang: [-2.4, -0.7], grav: 900, life: 600, cols: [COL.wood, COL.woodD, COL.woodL, COL.smoke], size: 2 });
    c.dur = IMP + 520;
    c.keys = [60, 200, P0 - 10, P0 + 20, P0 + GAP + 20, IMP - 10, IMP, IMP + 60, IMP + 160, IMP + 320, IMP + 480];
    c.hero = function (g) { if (g < CH) return charge(g, CH); var p = palm(g, CH); p.y = GY; return p; };
    return c;
  });

  /* ================================================================= ENEMY DEATH (five kinds; the best three are kept and rotate) */
  function deathClip(kind, o) { o = o || {};
    var c = new Clip('death', 'ENEMY DEATH'), f = new Foe(foeH(o.id || 'recruit'), FX, -240, 190), CT = 80;
    c.foes.push(f);
    arcFx(c, CT - 25, HX + 7, GY, true, false, false);
    c.hit(f, CT, { dmg: o.dmg || 28, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: o.stop || 70, shake: o.shake || 3, star: o.star === undefined ? 11 : o.star, sparks: 8, kill: 1, launch: o.launch || [300, -300, 10], death: kind });
    f.death.hold = o.stop || 70; B.deathFx(c, f, CT, kind, o);
    c.dur = o.dur || 720;
    c.keys = [20, CT - 10, CT, CT + 0.5, CT + 40, CT + 90, CT + 150, CT + 230, CT + 330, CT + 450, CT + 600];
    c.hero = function (g) { return swing2(g, 0, { kind: 'a', ant: 50, str: 30, lunge: 8 }); };
    return c; }
  E.def('death', 'star', function () { return deathClip('star', { launch: [200, -520, 14] }); });          // launched to the sky, a twinkle where he vanishes
  E.def('death', 'shatter', function () { return deathClip('shatter', { stop: 80 }); });                     // breaks into his own pixels
  E.def('death', 'split', function () { return deathClip('split', { stop: 80, star: 0 }); });                // cut in two
  /* the three winners in a row, as they rotate in play: a common kill flies to the sky, a sword kill splits, a heavy kill shatters */
  E.def('death', 'kinds', function () {
    var c = new Clip('death', 'ENEMY DEATH x3'), kinds = ['star', 'split', 'shatter'], ids = ['recruit', 'cadet', 'urchin'], P0 = 420, prev = -240, i;
    for (i = 0; i < 3; i++) { var ct = 80 + i * P0, f = new Foe(foeH(ids[i]), FX, prev + 10, 170); c.foes.push(f); prev = ct;
      arcFx(c, ct - 25, HX + 7, GY, i === 2, false, i === 1);
      c.hit(f, ct, { dmg: [24, 31, 58][i], size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: [60, 80, 90][i], shake: [2, 3, 4][i], star: i === 1 ? 0 : 11, sparks: 8, kill: 1, launch: [[200, -520, 14], [300, -300, 10], [300, -300, 10]][i], death: kinds[i] });
      f.death.hold = [60, 80, 90][i]; B.deathFx(c, f, ct, kinds[i]); c.keys.push(ct - 10, ct, ct + 120, ct + 280); }
    c.dur = 80 + 2 * P0 + 600; c.keys.push(c.dur - 100);
    c.hero = function (g) { var i = Math.min(2, Math.floor(g / P0)); return swing2(g, i * P0, { kind: ['a', 'b', 'c'][i], ant: 50, str: 30, lunge: [8, 8, 12][i] }); };
    return c;
  });
})();
