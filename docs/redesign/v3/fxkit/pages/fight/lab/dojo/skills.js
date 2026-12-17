/* THE SKILL LIBRARY: skills composed from PARTS (brief 007, part b). A skill = a recipe: rarity, slot, weapon, palette, and a list of parts
   [wind-up, path, impact, aftermath, final] (+ a cut-in for signatures) + ONE flourish. Each part appends hero poses, fx and hits to a shared
   state S and moves the time cursor S.t. compose(recipe) returns a Clip. The parts list (for the composer) is in NOTES.md.
   Rarity sets how much of the screen a skill may use: common the lane; rare marks on the deck; epic the camera; legendary recolours the scene;
   mythical rewrites the screen and has its own cut-in. Every skill shouts its name. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, swing2 = E.swing2, B = window.BEATS;

  /* ------------------------------------------------------------ palettes (a skill's colours: trail, main, light, deep) */
  var PALS = {
    steel: { tr: '#5FD4FF', main: COL.cyan, light: COL.cyanL, deep: COL.cyanD },
    gale: { tr: '#A8F0E0', main: '#5FE0C0', light: '#E0FFF4', deep: '#1E8A78' },
    ember: { tr: COL.orange, main: COL.orange, light: COL.fire, deep: COL.red, fire: [COL.redD, COL.red, COL.orange, COL.fire] },
    frost: { tr: '#BFF4FF', main: '#8FE0FF', light: '#FFFFFF', deep: '#3A7AB8', fire: ['#1E4A80', '#3A7AB8', '#8FE0FF', '#FFFFFF'] },
    shadow: { tr: COL.vioL, main: COL.vio, light: COL.vioL, deep: COL.vioD, fire: [COL.vioD, COL.vio, COL.vioL, COL.pale] },
    storm: { tr: '#FFF4A0', main: '#FFE860', light: '#FFFFFF', deep: '#8A7AD0' },
    bloom: { tr: COL.pink, main: COL.pink, light: '#FFE0F0', deep: '#A0306A' },
    sun: { tr: COL.gold, main: COL.gold, light: COL.pale, deep: COL.orange, fire: [COL.goldD, COL.orange, COL.gold, COL.pale] },
    iron: { tr: '#D8E0EA', main: '#9AA6B8', light: '#FFFFFF', deep: '#4A5468' },
    tide: { tr: COL.seaL, main: COL.sea, light: COL.seaL, deep: COL.seaD, fire: [COL.seaD, COL.sea, COL.seaL, COL.white] }
  };
  var RAR = { common: { band: '#3A4660', col: '#D8E0EA' }, rare: { band: '#1E4E8A', col: '#9FE8FF' }, epic: { band: '#4A2080', col: '#E0C0FF' }, legendary: { band: '#7A4A08', col: COL.gold }, mythical: { band: '#5A0A18', col: '#FF8070' }, master: { band: '#0E3E66', col: COL.gold } };
  var HEROES = {};
  function heroWith(w) { if (!w) return E.hero; if (!HEROES[w]) { var P = window.PEOPLE, g = {}, pg = (window.PLAYER && PLAYER.gear) || {}; for (var k in pg) g[k] = pg[k]; g.weapon = w; HEROES[w] = P.avatar((window.PLAYER && PLAYER.look) || null, g); HEROES[w].id = (HEROES[w].id || 'hero') + '_' + w; } return HEROES[w]; }

  /* ------------------------------------------------------------ the composer */
  function pose(S, g0, g1, fn) { S.segs.push({ g0: g0, g1: g1, fn: fn }); }
  function key(S) { for (var i = 1; i < arguments.length; i++) S.keys.push(arguments[i]); }
  function cx(S) { return S.f.x - 6; }
  function compose(Rc) {
    var c = new Clip('skill', Rc.name), f = new Foe(E.foeH(Rc.foe || 'cadet'), FX + (Rc.foeDx === undefined ? 6 : Rc.foeDx), -250, 200), pal = PALS[Rc.pal || 'steel'];
    c.foes.push(f);
    var S = { c: c, f: f, t: 0, x: HX, y: GY, h: heroWith(Rc.weapon), pal: pal, tr: pal.tr, segs: [], keys: [], R: Rc, dmg: Rc.dmg || 120, total: 0 };
    var rr = RAR[Rc.rarity];
    if (!Rc.parts.some(function (p) { return p[0] === 'cutin'; })) c.shoutAt(0, Rc.name + '!', { band: rr.band, col: rr.col, dur: 560 });
    Rc.parts.forEach(function (p) { PARTS[p[0]](S, p[1] || {}); });
    c.dur = S.t; if (f.death && f.death.hold === undefined) f.death.hold = 100;
    c.hero = function (g) { var sg = null; for (var i = 0; i < S.segs.length; i++) { if (g >= S.segs[i].g0 && g < S.segs[i].g1) { sg = S.segs[i]; break; } } if (!sg) sg = S.segs[S.segs.length - 1]; var p = sg.fn(g); if (p) { if (!p.h) p.h = S.h; if (!p.trail) p.trail = S.tr; } return p; };
    // 10 to 14 key frames
    S.keys.sort(function (a, b) { return a - b; }); var ks = S.keys.filter(function (k, i) { return k >= 0 && k <= c.dur && (i === 0 || k - S.keys[i - 1] > 6); });
    while (ks.length < 10) { var gi = 0, gw = 0; for (var i = 0; i < ks.length - 1; i++) if (ks[i + 1] - ks[i] > gw) { gw = ks[i + 1] - ks[i]; gi = i; } ks.splice(gi + 1, 0, Math.round((ks[gi] + ks[gi + 1]) / 2)); }
    while (ks.length > 14) ks.splice(1 + Math.floor(ks.length / 2) % (ks.length - 2), 1);
    c.keys = ks; c.recipe = Rc; c.S = S;
    if (Rc.flourish) Rc.flourish(c, S);
    return c;
  }

  /* ------------------------------------------------------------ PARTS. Each: (S, o). Poses use the absolute game time g. */
  var PARTS = window.SKILL_PARTS = {
    /* ----- wind-ups */
    crouchGlint: function (S, o) { var t0 = S.t, d = o.ms || 180, x = S.x; S.c.fx.push({ type: 'glint', g0: t0 + d * 0.5, x: x - 12, y: GY - 50, life: 100, s: 6, col: S.pal.light });
      pose(S, t0, t0 + d, function (g) { var u = (g - t0) / d; return { anim: 'crouch', tick: 3, x: x - 3 * eo(u), sx: 1 + 0.1 * eo(u), sy: 1 - 0.1 * eo(u) }; }); key(S, t0 + d * 0.6); S.t += d; },
    chargePalm: function (S, o) { var t0 = S.t, d = o.ms || 260, x = S.x, cs = S.pal.fire || [S.pal.deep, S.pal.main, S.pal.light, COL.pale];
      S.c.fx.push({ type: 'gather', g0: t0, x: x + 16, y: GY - 30, r: o.r || 44, n: o.n || 32, seed: 3, life: d, cols: [cs[3], cs[2], cs[1]] });
      pose(S, t0, t0 + d, function (g) { var a = g - t0, tr = Math.floor(a / 33) & 1 && a > d * 0.4 ? 1 : 0; return { anim: 'palm', tick: Math.min(2, Math.floor(a / 100)), x: x + tr - 1, nw: 1, outline: a > d * 0.55 && (Math.floor(a / 50) & 1) ? S.pal.main : null }; }); key(S, t0 + d * 0.5); S.t += d; },
    raiseHigh: function (S, o) { var t0 = S.t, d = o.ms || 220, x = S.x; S.c.fx.push({ type: 'gather', g0: t0, x: x - 4, y: GY - 62, r: 30, n: 22, seed: 7, life: d, cols: [COL.pale, S.pal.light, S.pal.main] });
      pose(S, t0, t0 + d, function (g) { return { anim: 'downslash', tick: 0, x: x, outline: (Math.floor((g - t0) / 45) & 1) ? S.pal.light : null }; }); key(S, t0 + d * 0.6); S.t += d; },
    stillness: function (S, o) { var t0 = S.t, d = o.ms || 260, x = S.x, c = S.c; var dim0 = c.dim; c.dim = function (g, t) { var v = dim0 ? dim0(g, t) : 0; return g >= t0 && g < t0 + d + 300 ? Math.max(v, 0.5 * Math.min(1, (g - t0) / 80)) : v; };
      pose(S, t0, t0 + d, function () { return { anim: 'crouch', tick: 3, x: x - 2 }; }); key(S, t0 + d * 0.5); S.t += d; },
    /* ----- paths */
    dashThrough: function (S, o) { var t0 = S.t, d = o.ms || 70, x0 = S.x, x1 = o.to || 210; S.c.fx.push({ type: 'speed', g0: t0, x0: 20, x1: W - 20, y0: GY - 52, y1: GY - 6, n: 10, seed: 4, life: 170, col: S.pal.light }); S.c.fx.push({ type: 'dust', g0: t0, x: x0, y: GY, n: 5, dir: -1, seed: 9, life: 260 });
      pose(S, t0, t0 + d, function (g) { return { anim: 'dash', tick: 0, x: lerp(x0, x1, eo((g - t0) / d)), sx: 1.35, sy: 0.86, smear: 1, smearCol: S.pal.light }; }); S.x = x1; S.behind = 1; key(S, t0 + d * 0.5); S.t += d; },
    dashIn: function (S, o) { var t0 = S.t, d = o.ms || 80, x0 = S.x, x1 = S.f.x - (o.gap || 24); S.c.fx.push({ type: 'dust', g0: t0, x: x0, y: GY, n: 5, dir: -1, seed: 9, life: 260 });
      pose(S, t0, t0 + d, function (g) { return { anim: 'dash', tick: 0, x: lerp(x0, x1, eo((g - t0) / d)), sx: 1.3, sy: 0.88, smear: 1, smearCol: S.pal.light }; }); S.x = x1; key(S, t0 + d * 0.6); S.t += d; },
    leap: function (S, o) { var t0 = S.t, d = o.ms || 220, x0 = S.x, x1 = o.x === undefined ? S.f.x - 22 : o.x, y1 = GY - (o.up || 48); pose(S, t0, t0 + d, function (g) { return B.hop(g, t0, d, x0, x1, 18, GY, y1); }); S.x = x1; S.y = y1; key(S, t0 + d * 0.5); S.t += d; },
    blink: function (S, o) { var t0 = S.t, d = o.ms || 60; S.c.fx.push({ type: 'puff', g0: t0, x: S.x, y: GY - 28, n: 8, r: 14, seed: 4, life: 260, cols: [S.pal.light, S.pal.main] }); S.x = o.to || S.f.x + 36; S.c.fx.push({ type: 'puff', g0: t0 + d, x: S.x, y: GY - 28, n: 8, r: 14, seed: 6, life: 260, cols: [S.pal.light, S.pal.main] });
      pose(S, t0, t0 + d, function () { return { hide: 1, anim: 'idle', tick: 0, x: -99 }; }); S.behind = 1; key(S, t0 + 10); S.t += d; },
    projectile: function (S, o) { var t0 = S.t, d = o.ms || 110, x0 = S.x + 22, x1 = S.f.x - 4, cs = S.pal.fire || [S.pal.deep, S.pal.main, S.pal.light, COL.pale], x = S.x;
      if (o.kind === 'crescent') for (var i = 0; i < 5; i++) S.c.fx.push({ type: 'arc', g0: t0 + i * d / 5, x: lerp(x0, x1, i / 4), y: GY - 8, r: 30, a0: -1.5, a1: 1.3, th: 6, life: d / 5 + (i === 4 ? 90 : 10), col: S.pal.main, edge: S.pal.light, deep: S.pal.deep });
      else S.c.fx.push({ type: 'ball', g0: t0, x0: x0, y0: GY - 30, x1: x1, y1: GY - 30, dur: d, life: d, cols: cs, r: o.r || 7, arc: o.arc || 0 });
      pose(S, t0, t0 + d, function (g) { var a = g - t0; return o.palm ? { anim: 'palm', tick: a < 60 ? 3 : 4, x: x, nw: 1, sx: a < 40 ? 1.12 : 1, sy: a < 40 ? 0.92 : 1 } : { anim: 'flurry_a', tick: a < 40 ? 0 : 1, x: x + 4 }; }); key(S, t0 + d * 0.5); S.t += d; },
    chainHook: function (S, o) { var t0 = S.t, d = o.ms || 260, x = S.x, f = S.f, c = S.c, pull = o.pull || 40;
      c.fx.push({ type: 'chain', g0: t0, x0: x + 16, y0: GY - 30, x1: f.x - 8, y1: GY - 32, grow: 70, life: d });
      var kb0 = f.kbAt.bind(f); f.kbAt = function (g) { var v = kb0(g); if (g > t0 + 90 && g < t0 + d + 400) v -= pull * eo(Math.min(1, (g - t0 - 90) / (d - 90))); else if (g >= t0 + d + 400) v -= pull; return v; };
      c.hit(f, t0 + 80, { kb: 0, stop: 40, shake: 1, star: 6, sparks: 4 });
      pose(S, t0, t0 + d, function (g) { return { anim: 'flurry_c', tick: g - t0 < 80 ? 0 : 2, x: x - Math.min(4, (g - t0) * 0.03) }; }); key(S, t0 + 60, t0 + d - 30); S.t += d; },
    waveRide: function (S, o) { var t0 = S.t, d = o.ms || 220, x0 = S.x - 30, x1 = S.f.x - 30; S.c.fx.push({ type: 'wave', g0: t0, x0: -40, x1: S.f.x + 40, h: o.h || 64, w: 140, dur: d + 60, life: (o.life || 900), back: 1 });
      pose(S, t0, t0 + d, function (g) { var q = (g - t0) / d; return { anim: 'jump', tick: 0, x: lerp(x0, x1, eo(q)), y: GY - 30 - Math.sin(Math.PI * q) * 10 }; }); S.x = x1; S.y = GY - 10; key(S, t0 + d * 0.6); S.t += d; },
    /* ----- impacts */
    single: function (S, o) { var t0 = S.t, f = S.f, x = S.x, kind = o.kind || 'c', ct = t0 + (o.wind || 45) + 25;
      if (kind === 'c') S.c.fx.push({ type: 'line', g0: ct - 16, x0: x + 18, y0: GY - 30, x1: f.x + 34, y1: GY - 30, w: 4, life: 170, col: S.pal.light, deep: S.pal.deep });
      else S.c.fx.push({ type: 'arc', g0: ct - 22, x: x + 14, y: GY - (kind === 'a' ? 34 : 18), r: kind === 'a' ? 30 : 20, a0: kind === 'a' ? 1.2 : -2.4, a1: kind === 'a' ? -2.2 : 0.7, th: 7, life: 140, col: S.pal.main, edge: S.pal.light, deep: S.pal.deep });
      S.c.hit(f, ct, hitO(S, o, { dmg: o.dmg || S.dmg })); S.ct = ct;
      pose(S, t0, ct + 160, function (g) { return swing2(g, t0, { kind: kind, ant: o.wind || 45, str: 25, x: x, lunge: o.lunge || 10 }); }); key(S, ct - 10, ct, ct + 60); S.t = ct + 160; },
    delayedCut: function (S, o) { var t0 = S.t, f = S.f, n = o.n || 1, gap = o.gap || 34, rr = rng(o.seed || 12), last = t0 + (o.wait || 80) + (n - 1) * gap, x = S.x;
      for (var i = 0; i < n; i++) { var an = n === 1 ? -0.7 : rr() * Math.PI, L2 = 28 + rr() * 8, g0 = t0 + (o.wait || 80) + i * gap;
        S.c.fx.push({ type: 'line', g0: g0 - 15, x0: cx(S) - Math.cos(an) * L2, y0: GY - 30 - Math.sin(an) * L2, x1: cx(S) + Math.cos(an) * L2, y1: GY - 30 + Math.sin(an) * L2, w: n === 1 ? 4 : 2, life: 200, col: S.pal.light, deep: S.pal.deep });
        if (i < n - 1) S.c.hit(f, g0, { kb: 1, stop: 0, shake: 1, star: 5, sparks: 3, white: 0, col: S.pal.light }); }
      S.c.hit(f, last, hitO(S, o, { dmg: o.dmg || S.dmg })); S.ct = last;
      pose(S, t0, last + 200, function () { return { anim: 'flurry_c', tick: 2, x: x }; }); key(S, t0 + (o.wait || 80), last, last + 80); S.t = last + 200; },
    multi: function (S, o) { var t0 = S.t, f = S.f, n = o.n || 5, gap = o.gap || 75, K3 = ['a', 'b', 'c'], hits = [], sideX = o.side || 30;
      for (var i = 0; i < n; i++) { var h = t0 + 40 + i * gap, fl = !!(i & 1) && !o.oneSide, hx = f.x + (fl ? sideX : -sideX), k = K3[i % 3]; hits.push(h);
        S.c.fx.push({ type: 'arc', g0: h - 22, x: hx + (fl ? -14 : 14), y: GY - (k === 'a' ? 34 : 20) + (S.lift ? S.lift(h) : 0), r: k === 'a' ? 28 : 20, a0: fl ? Math.PI - 1.2 : 1.2, a1: fl ? Math.PI + 2.2 : -2.2, th: 6, life: 120, col: S.pal.main, edge: S.pal.light, deep: S.pal.deep });
        S.c.hit(f, h, { dmg: o.small ? 0 : 30 + i * 7, size: 2, kb: 0, stop: 22, shake: 2, star: 7, sparks: 4, white: 17, col: S.pal.light, num: [16 + (i & 1) * 14, 6 - i * 4], numLife: 380 }); }
      pose(S, t0, t0 + 40 + n * gap, function (g) { for (var k = 0; k < n; k++) if (g < hits[k] + gap - 40 || k === n - 1) { var fl = !!(k & 1) && !o.oneSide; return o.spin ? { anim: 'tumble', tick: Math.floor(g / 40) & 3, x: f.x + (fl ? sideX - 6 : -sideX + 6), y: GY - 10 + (S.lift ? S.lift(g) : 0), flip: fl } : swing2(g, hits[k] - 40, { x: f.x + (fl ? sideX - 6 : -sideX + 6), y: GY + (S.lift ? S.lift(hits[k]) : 0), flip: fl, ant: 18, str: 22, lunge: 6, kind: K3[k % 3] }); } });
      key(S, hits[0], hits[Math.floor(n / 2)], hits[n - 1]); S.t = t0 + 40 + n * gap; S.x = f.x - sideX; },
    uppercut: function (S, o) { var t0 = S.t, f = S.f, up = o.up || 44, x = S.x, ct = t0 + 50; var l0 = f.lift; f.lift = function (g) { return g < ct ? 0 : -up * Math.sin(Math.PI / 2 * Math.min(1, (g - ct) / 180)); }; S.lift = f.lift;
      S.c.fx.push({ type: 'arc', g0: ct - 22, x: x + 14, y: GY - 34, r: 34, a0: 1.2, a1: -2.2, th: 7, life: 150, col: S.pal.main, edge: S.pal.light, deep: S.pal.deep });
      S.c.hit(f, ct, { dmg: 24, kb: 0, stop: 60, shake: 2, star: 9, sparks: 7, sy: -8, col: S.pal.light });
      pose(S, t0, ct + 80, function (g) { return { anim: 'flurry_a', tick: g < ct + 20 ? 0 : 1, x: x }; }); key(S, ct, ct + 60); S.t = ct + 80; },
    spike: function (S, o) { var t0 = S.t, f = S.f, x = S.x, y0 = S.y, ct = t0 + 40;
      S.c.fx.push({ type: 'arc', g0: ct - 30, x: f.x - 10, y: y0 - 20, r: 36, a0: -2.3, a1: 0.7, th: 8, life: 170, col: S.pal.main, edge: S.pal.light, deep: S.pal.deep });
      var o2 = hitO(S, o, { dmg: o.dmg || S.dmg, launch: (o.death === 'star') ? [220, -560, 14] : [140, 300, 0], death: o.death || 'shatter', sy: S.lift ? -40 : 0 }); S.c.hit(f, ct, o2); if (o2.death === 'shatter' || o2.death === 'split') f.death.hold = o2.stop;
      S.c.fx.push({ type: 'crack', g0: ct + 40, x: f.x, n: 7, r: 40, seed: 6, life: 700, glow: S.pal.light }); S.c.fx.push({ type: 'ring', g0: ct + 40, x: f.x, y: GY, r0: 4, r1: 56, th: 3, sq: 0.25, col: S.pal.main, col2: COL.dust, life: 320 });
      pose(S, t0, ct + 220, function (g) { if (g < ct) return { anim: 'downslash', tick: 0, x: x, y: y0 }; if (g < ct + 140) return { anim: 'downslash', tick: g < ct + 60 ? 2 : 3, x: x, y: lerp(y0, GY, eo((g - ct) / 120)), smear: g < ct + 40 ? 1 : 0, smearCol: S.pal.light }; return B.land(g, ct + 140, x); });
      S.ct = ct; S.deathDone = o2.death; S.y = GY; key(S, ct - 20, ct, ct + 0.5, ct + 120); S.t = ct + 220; },
    pillars: function (S, o) { var t0 = S.t, f = S.f, n = o.n || 3, gap = o.gap || 70, cs = S.pal.fire, x = S.x, last = t0 + 40 + (n - 1) * gap;
      for (var i = 0; i < n; i++) { var xx = lerp(x + 40, f.x, n === 1 ? 1 : i / (n - 1)); S.c.fx.push({ type: 'pillar', g0: t0 + 40 + i * gap, x: xx, w: 10 + i * 5, h: 40 + i * 30, seed: 8 + i, life: 300 + i * 40, cols: cs }); S.c.fx.push({ type: 'crack', g0: t0 + 10 + i * gap, x: xx, n: 4, r: 16 + i * 6, seed: 20 + i, life: 700, glow: cs[3] }); S.c.shakes.push({ g: t0 + 40 + i * gap, amp: 2 + i, dur: 120, dir: 'xy' }); }
      S.c.hit(f, last, hitO(S, o, { dmg: o.dmg || S.dmg, launch: [120, -520, 9] })); S.ct = last;
      pose(S, t0, last + 200, function (g) { return { anim: 'palm', tick: g - t0 < 60 ? 3 : 4, x: x, nw: 1 }; }); key(S, t0 + 50, t0 + 40 + gap, last, last + 60); S.t = last + 200; },
    bolts: function (S, o) { var t0 = S.t, f = S.f, n = o.n || 3, gap = o.gap || 110, x = S.x, last = t0 + 60 + (n - 1) * gap;
      for (var i = 0; i < n; i++) { var g0 = t0 + 60 + i * gap, bx = i === n - 1 ? f.x - 4 : f.x - 30 + i * 22; S.c.fx.push({ type: 'bolt', g0: g0 - 30, x: bx, y: i === n - 1 ? GY - 30 : GY, seed: i * 9, life: 200, col: S.pal.light, deep: S.pal.deep, w: i === n - 1 ? 4 : 2 }); if (i === n - 1) S.c.flashes.push({ g0: g0, dur: 50, kind: 'neg', ink: COL.pale, col: '#0A0A20' }); if (i < n - 1) { S.c.fx.push({ type: 'crack', g0: g0, x: bx, n: 4, r: 18, seed: i + 30, life: 600, glow: S.pal.main }); S.c.shakes.push({ g: g0, amp: 3, dur: 140, dir: 'xy' }); } }
      S.c.hit(f, last, hitO(S, o, { dmg: o.dmg || S.dmg, launch: [160, -560, 12] })); S.ct = last;
      pose(S, t0, last + 220, function (g) { return { anim: 'palm', tick: 4, x: x, nw: 1, outline: (Math.floor(g / 40) & 1) ? S.pal.main : null }; }); key(S, t0 + 60, t0 + 60 + gap, last - 10, last, last + 80); S.t = last + 220; },
    maw: function (S, o) { var t0 = S.t, f = S.f, x = S.x, ct = t0 + (o.ms || 320);
      S.c.fx.push({ type: 'floor', g0: t0, x: f.x - 4, r: 40, col: S.pal.deep, life: ct - t0 + 600, back: 1 }); S.c.fx.push({ type: 'vortex', g0: t0 + 40, x: f.x - 4, y: GY - 2, r: 34, n: 30, life: ct - t0 + 300, sq: 0.3, cols: [S.pal.light, S.pal.main, S.pal.deep] });
      for (var i = 0; i < 4; i++) S.c.fx.push({ type: 'arc', g0: t0 + 60 + i * 60, x: f.x - 4 + (i & 1 ? 10 : -10), y: GY - 8, r: 14 + i * 3, a0: i & 1 ? -2.6 : -0.6, a1: i & 1 ? -0.6 : -2.6, th: 4, life: 120, col: S.pal.main, edge: S.pal.light, deep: S.pal.deep });
      f.pose = function (g) { return g >= t0 + 40 && g < ct ? { anim: 'hurt_air', tick: 0, keep: 1, dx: Math.sin(g * 0.08) * 1.5 } : null; };
      S.c.hit(f, ct, hitO(S, o, { dmg: o.dmg || S.dmg, death: 'sink', star: 0, launch: [0, 0, 0] })); S.ct = ct; S.deathDone = 'sink';
      pose(S, t0, ct + 260, function (g) { return { anim: 'palm', tick: g < ct ? 4 : 6, x: x, nw: 1 }; }); key(S, t0 + 80, t0 + 200, ct - 10, ct, ct + 120, ct + 220); S.t = ct + 260; },
    bladeDrop: function (S, o) { var t0 = S.t, f = S.f, ct = t0 + 130;
      S.c.fx.push({ type: 'blade', g0: t0 + 10, x: f.x - 4, y: GY - 6, L: o.L || 120, wd: o.wd || 12, fall: 120, life: 560, col: S.pal.light, deep: S.pal.main, guard: o.guard || COL.gold });
      var o2 = hitO(S, o, { dmg: o.dmg || S.dmg, death: 'shatter', stop: 200 }); S.c.hit(f, ct, o2); f.death.hold = o2.stop; S.c.flashes.push({ g0: ct, dur: 66, kind: 'invert' }); S.ct = ct; S.deathDone = 'shatter';
      S.c.fx.push({ type: 'crack', g0: ct, x: f.x - 4, n: 9, r: 60, seed: 2, life: 800, glow: S.pal.light });
      var x = S.x; pose(S, t0, ct + 260, function () { return { anim: 'downslash', tick: 4, x: x }; }); key(S, t0 + 60, ct - 10, ct, ct + 0.5, ct + 120); S.t = ct + 260; },
    clones: function (S, o) { var t0 = S.t, f = S.f, n = o.n || 3, ct = t0 + 150, c = S.c, sides = [[-40, 0, false], [40, 0, true], [-6, -56, false]];
      for (var i = 0; i < n; i++) (function (i) { var sd = sides[i]; c.more.push(function (g) { if (g < t0 || g > ct + 220) return null; var u = clamp((g - t0) / 120, 0, 1); return { h: S.h, anim: g < ct - 20 ? 'dash' : (i === 2 ? 'downslash' : 'flurry_c'), tick: g < ct - 20 ? 0 : 2, x: f.x + sd[0] * (2 - eo(u)), y: GY + sd[1] * (i === 2 ? 1 - eo(u) * 0.2 : 1), flip: sd[2], mode: 'edge:' + S.pal.light, trail: S.tr }; }); })(i);
      for (i = 0; i < n; i++) c.fx.push({ type: 'line', g0: ct - 14, x0: f.x - 4 + sides[i][0] * 1.3, y0: GY - 30 + sides[i][1] * 0.6, x1: f.x - 4 - sides[i][0] * 0.6, y1: GY - 30 - sides[i][1] * 0.3, w: 3, life: 200, col: S.pal.light, deep: S.pal.deep });
      var o2 = hitO(S, o, { dmg: o.dmg || S.dmg, death: 'shatter' }); c.hit(f, ct, o2); f.death.hold = o2.stop; S.ct = ct; S.deathDone = 'shatter';
      var x = S.x; pose(S, t0, ct + 220, function (g) { return { anim: g < ct ? 'crouch' : 'flurry_c', tick: g < ct ? 3 : 2, x: x }; }); key(S, t0 + 60, t0 + 120, ct, ct + 0.5, ct + 120); S.t = ct + 220; },
    hitHere: function (S, o) { var ct = S.t, x = S.x; S.c.hit(S.f, ct, hitO(S, o, { dmg: o.dmg || S.dmg, launch: o.launch || [360, -260, 9] })); S.ct = ct;
      S.c.fx.push({ type: 'ring', g0: ct, x: S.f.x - 4, y: GY - 28, r0: 6, r1: 36, th: 3, col: S.pal.main, col2: S.pal.light, life: 260 });
      pose(S, ct, ct + 120, function () { return { anim: 'palm', tick: 5, x: x, nw: 1 }; }); key(S, ct, ct + 0.5, ct + 80); S.t = ct + 120; },
    /* ----- aftermaths (residue; the death kind is chosen in the impact's hitO via o.death) */
    deathFx: function (S, o) { if (S.f.death) B.deathFx(S.c, S.f, S.ct, S.f.death.kind, { col: S.pal.light, pow: o.pow }); },
    scorch: function (S, o) { S.c.fx.push({ type: 'floor', g0: S.ct + 40, x: S.f.x - 4, r: o.r || 30, col: o.col || '#2A1008', life: 800, back: 1 }); },
    frost: function (S, o) { S.c.fx.push({ type: 'floor', g0: S.ct - 200, x: S.f.x - 4, r: 46, col: '#BFF4FF', life: 900, back: 1, lv: 0.75 }); },
    petals: function (S, o) { S.c.fx.push({ type: 'petals', g0: o.at === 'start' ? 0 : S.ct, x: 128, y: -10, w: 260, n: o.n || 40, seed: 5, life: o.life || 1400, cols: [COL.pink, '#FFE0F0'] }); },
    boom: function (S, o) { B.boom(S.c, S.ct, S.f.x, GY - 28, { cols: [S.pal.main, S.pal.light], r: o.r || 40, n: o.n || 12 }); },
    /* ----- scene (rarity) */
    camera: function (S, o) { var c = S.c, at = S.ct, f = S.f; c.cam = function (g, t) { var a = B.realAge(c, t, at); return a >= 0 && a < (o.ms || 110) ? { z: 2, x: (S.x + f.x) / 2, y: GY - 34 } : null; }; },
    recolour: function (S, o) { var c = S.c, a0 = o.from === 'start' ? 0 : S.ct - (o.before || 0), a1 = S.ct + (o.ms || 400); var bg0 = c.bg; c.bg = function (g, t) { return g >= a0 && g < a1 ? o.pal : (bg0 ? bg0(g, t) : 'deck'); }; },
    /* ----- final frames */
    hopHome: function (S, o) { var t0 = S.t, d = o.ms || 200, x0 = S.x; pose(S, t0, t0 + d + 1, function (g) { return B.hop(g, t0, d, x0, HX, 12); }); key(S, t0 + d * 0.5); S.t += d; S.x = HX; },
    hold: function (S, o) { var t0 = S.t, d = o.ms || 200, x = S.x, an = o.anim || 'flurry_c', tk = o.tick === undefined ? 2 : o.tick; pose(S, t0, t0 + d + 1, function () { return { anim: an, tick: tk, x: x, nw: o.nw }; }); S.t += d; },
    victory: function (S, o) { var t0 = S.t, d = o.ms || 320, x = S.x; pose(S, t0, t0 + d + 1, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - t0) / 60)), x: x }; }); key(S, t0 + d - 20); S.t += d; },
    /* ----- cut-ins (signatures only) */
    cutin: function (S, o) { var c = S.c, t0 = S.t, rr = RAR[S.R.rarity]; c.stop(t0, o.ms || 600, 'cutin'); var ci = { g: t0, style: o.style || 'band', text: S.R.name + '!', band: o.band || rr.band, band2: o.band2 || S.pal.deep, col: o.col || rr.col, textCol: o.textCol || rr.col, sub: o.sub, bust: S.h, bust2: o.bust2, draw: o.draw, tx: o.tx, ty: o.ty, size: o.size, al: o.al }; c.cutins.push(ci); key(S, t0 + 0.3, t0 + 0.7); var x = S.x; pose(S, t0, t0 + 1, function () { return { anim: 'crouch', tick: 3, x: x, outline: rr.col }; }); }
  };
  function hitO(S, o, base) { var r = S.R.rarity, big = r === 'legendary' || r === 'mythical' || r === 'master';
    var h = { dmg: base.dmg, size: big ? 4 : 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: base.stop || (big ? 160 : r === 'epic' ? 130 : 110), shake: big ? 7 : 5, dir: 'xy', star: base.star === undefined ? 14 : base.star, sparks: 12, sparkCols: [S.pal.light, S.pal.main, COL.pale], col: S.pal.light, kill: 1, launch: base.launch || [300, -420, 11], death: o.death || base.death || 'star', sy: base.sy || 0, num: [-4, -6], numLife: big ? 800 : 600, count: o.count, countFrom: o.countFrom, numDelay: r === 'epic' ? 130 : 0 };   // epic skills punch the camera in: the number waits until it is back
    return h; }

  /* ------------------------------------------------------------ THE LIBRARY: 12 skills + 2 mythical + 1 master */
  var LIB = window.SKILL_LIB = {
    /* STYLE (how you move) */
    galestep: { name: 'GALE STEP', slot: 'style', rarity: 'common', pal: 'gale', dmg: 64, parts: [['crouchGlint', { ms: 140 }], ['dashThrough', { ms: 60 }], ['delayedCut', { n: 1, wait: 90 }], ['deathFx'], ['hopHome']] },
    risingdragon: { name: 'RISING DRAGON', slot: 'style', rarity: 'rare', pal: 'steel', dmg: 140, parts: [['crouchGlint', { ms: 120 }], ['dashIn'], ['uppercut', { up: 40 }], ['leap', { up: 54, ms: 200 }], ['spike', { death: 'shatter' }], ['deathFx'], ['hopHome']] },
    miragerush: { name: 'MIRAGE RUSH', slot: 'style', rarity: 'epic', pal: 'shadow', dmg: 260, parts: [['crouchGlint', { ms: 160 }], ['clones', { n: 3 }], ['deathFx', { pow: 1.3 }], ['camera', { ms: 110 }], ['hopHome']] },
    thousandpetals: { name: 'THOUSAND PETALS', slot: 'style', rarity: 'legendary', pal: 'bloom', dmg: 520, parts: [['stillness', { ms: 220 }], ['petals', { at: 'start', n: 30, life: 2000 }], ['dashThrough', { ms: 60 }], ['delayedCut', { n: 8, gap: 30, wait: 60, seed: 4, death: 'split' }], ['recolour', { pal: 'bloom', before: 320, ms: 500 }], ['deathFx'], ['petals', { n: 50, life: 900 }], ['hold', { ms: 200 }], ['hopHome']] },
    /* WEAPON (its shape decides the move) */
    anchorsmash: { name: 'ANCHOR SMASH', slot: 'weapon', rarity: 'common', weapon: 'pipe', pal: 'iron', dmg: 70, parts: [['raiseHigh', { ms: 160 }], ['leap', { up: 30, ms: 160 }], ['spike', { death: 'star' }], ['deathFx'], ['hopHome']] },
    tridentpierce: { name: 'HARPOON PIERCE', slot: 'weapon', rarity: 'rare', weapon: 'trident', pal: 'tide', dmg: 150, foeDx: 30, parts: [['crouchGlint', { ms: 140 }], ['chainHook', { pull: 34 }], ['single', { kind: 'c', lunge: 16, death: 'split' }], ['deathFx'], ['hold', { ms: 160 }]] },
    twincyclone: { name: 'TWIN CYCLONE', slot: 'weapon', rarity: 'epic', weapon: 'twin', pal: 'steel', dmg: 280, parts: [['crouchGlint', { ms: 150 }], ['dashIn', { gap: 30 }], ['multi', { n: 6, gap: 55, spin: 1, small: 1, side: 22 }], ['single', { kind: 'a', wind: 30, death: 'shatter' }], ['deathFx'], ['camera', { ms: 100 }], ['hopHome']] },
    sunfangcleave: { name: 'SUNFANG CLEAVE', slot: 'weapon', rarity: 'legendary', weapon: 'sunfang', pal: 'sun', dmg: 640, parts: [['raiseHigh', { ms: 300 }], ['bladeDrop', { L: 130, wd: 13 }], ['recolour', { pal: 'gold', before: 130, ms: 420 }], ['deathFx', { pow: 1.5 }], ['boom', { r: 70, n: 18 }], ['victory']] },
    /* FRUIT (the element) */
    embershot: { name: 'EMBER SHOT', slot: 'fruit', rarity: 'common', pal: 'ember', dmg: 80, foeDx: 30, parts: [['chargePalm', { ms: 180, n: 20 }], ['projectile', { ms: 110, palm: 1 }], ['hitHere'], ['scorch'], ['deathFx'], ['hold', { anim: 'palm', tick: 6, nw: 1, ms: 200 }]] },
    frostbloom: { name: 'FROST BLOOM', slot: 'fruit', rarity: 'rare', pal: 'frost', dmg: 160, foeDx: 30, parts: [['chargePalm', { ms: 240 }], ['pillars', { n: 3, gap: 60, death: 'shatter' }], ['frost'], ['deathFx'], ['hold', { anim: 'palm', tick: 6, nw: 1, ms: 220 }]] },
    shadowmaw: { name: 'SHADOW MAW', slot: 'fruit', rarity: 'epic', pal: 'shadow', dmg: 300, parts: [['chargePalm', { ms: 220 }], ['maw', { ms: 300 }], ['camera', { ms: 120 }], ['hold', { anim: 'palm', tick: 7, nw: 1, ms: 160 }]] },
    stormcall: { name: 'STORM CALL', slot: 'fruit', rarity: 'legendary', pal: 'storm', dmg: 600, parts: [['chargePalm', { ms: 260 }], ['bolts', { n: 4, gap: 100 }], ['recolour', { pal: 'storm', from: 'start', ms: 500 }], ['deathFx'], ['boom', { r: 50 }], ['hold', { anim: 'palm', tick: 7, nw: 1, ms: 200 }]] }
  };
  window.SKILL_ORDER = ['galestep', 'anchorsmash', 'embershot', 'risingdragon', 'tridentpierce', 'frostbloom', 'miragerush', 'twincyclone', 'shadowmaw', 'thousandpetals', 'sunfangcleave', 'stormcall', 'abyss', 'eclipse', 'master'];

  /* ------------------------------------------------------------ MYTHICAL 1: ABYSS LEVIATHAN (tide fruit). Own cut-in: the screen floods from
     the bottom, a huge eye opens in the water. The screen is rewritten: the sky becomes the deep, the leviathan's silhouette rises behind the
     deck, its eye flashes, a wall of water rolls across and takes the foe. */
  var LEV = null;
  LIB.abyss = { name: 'ABYSS LEVIATHAN', slot: 'fruit', rarity: 'mythical', pal: 'tide', dmg: 9800, parts: [['chargePalm', { ms: 200 }],
    ['cutin', { ms: 700, tx: 640, ty: 600, size: 110, slide: false, draw: function (L, age, dur) { var u = clamp(age / 200, 0, 1), top = R(H - H * eo(u)); L.fillStyle = '#04101E'; L.fillRect(0, top, W, H - top); L.fillStyle = COL.seaD; for (var x = 0; x < W; x += 2) L.fillRect(x, top + R(Math.sin(x * 0.1 + age * 0.02) * 2), 2, 2);
        if (age > 180) { var op = clamp((age - 180) / 160, 0, 1), ew = R(60 * op), eh = R(26 * Math.min(1, op * 1.4)); L.fillStyle = '#0E2A50'; E.disc(L, 128, 66, 46, 1); L.fillStyle = COL.gold; for (var yy = -eh; yy <= eh; yy++) { var w2 = R(ew * Math.sqrt(Math.max(0, 1 - yy * yy / (eh * eh + 0.01)))); L.fillRect(128 - w2, 66 + yy, 2 * w2 + 1, 1); } L.fillStyle = COL.blk; L.fillRect(124, 66 - eh, 9, 2 * eh + 1); L.fillStyle = COL.white; L.fillRect(112, 58, 4, 3); }
        if (age > dur - 90) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, R(H * ei((age - dur + 90) / 90))); } } }],
    ['hold', { anim: 'palm', tick: 4, nw: 1, ms: 420 }]] ,
    flourish: function (c, S) { var t0 = 200, RISE = t0 + 60, EYE = RISE + 300, WV = EYE + 60, CT = WV + 260, f = S.f; LEV = LEV || E.bossH('leviathan');
      c.bg = function (g) { return g >= t0 ? 'void' : 'deck'; };
      c.paint = function (X, g, t, layer, ox, oy) { if (layer !== 'bg' || g < t0) return; var u = clamp((g - RISE) / 300, 0, 1); X.fillStyle = 'rgba(0,0,0,0)';
        var img = E.spr(LEV, 'idle', Math.floor(g / 150) % 4, true, '', 'fill:#1E4E86'), img2 = E.spr(LEV, 'idle', Math.floor(g / 150) % 4, true, '', 'edge:#5FD4FF'); X.save(); X.translate(R(170 + ox), R(170 - 110 * eo(u) + oy)); X.scale(2, 2); X.drawImage(img2, -101, -130); X.drawImage(img2, -99, -130); X.restore(); X.save(); X.translate(R(170 + ox), R(170 - 110 * eo(u) + oy)); X.scale(2, 2); X.drawImage(img, -100, -130); X.restore();
        if (g >= EYE && g < EYE + 200) { X.fillStyle = (Math.floor((g - EYE) / 40) & 1) ? COL.white : COL.gold; X.fillRect(R(150 + ox), R(170 - 110 * eo(u) - 130 + oy), 8, 5); }
        var rb = rng(Math.floor(g / 60)); X.fillStyle = COL.seaL; for (var i = 0; i < 20; i++) X.fillRect(R(rb() * W), R(H - ((g * 0.05 + i * 31) % H)), 1, 1); };
      c.fx.push({ type: 'wave', g0: WV, x0: W + 40, x1: -60, h: 96, w: 180, dur: 420, life: 700 });
      c.fx.push({ type: 'speed', g0: EYE, x0: 0, x1: W, y0: 10, y1: H - 10, n: 14, seed: 3, life: 300, col: COL.seaL, dir: -1 });
      c.hit(f, CT, { dmg: 9800, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 160, shake: 9, shakeDur: 500, dir: 'xy', star: 20, sparks: 24, sparkCols: [COL.seaL, COL.white], col: COL.white, kill: 1, launch: [-380, -300, -14], death: 'star', numDelay: 80, numLife: 900, count: 260, countFrom: 100 });
      c.flashes.push({ g0: CT, dur: 66, kind: 'neg', ink: COL.seaL, col: COL.blk }); B.deathFx(c, f, CT, 'star');
      c.dur = CT + 520; c.keys = [60, 200, 200.3, 200.6, RISE + 120, EYE + 40, WV + 120, WV + 220, CT, CT + 0.5, CT + 150, CT + 400]; } };
  /* ------------------------------------------------------------ MYTHICAL 2: ECLIPSE (moon fruit). Own cut-in: a black screen, a thin red crescent
     opens like an eye. The screen is rewritten: night falls at once, a moon slides across the sun-less sky, only the hero is lit; twelve cuts of
     moonlight from every side, the foe breaks into pale stars. */
  LIB.eclipse = { name: 'ECLIPSE', slot: 'fruit', rarity: 'mythical', pal: 'shadow', dmg: 9900, parts: [['crouchGlint', { ms: 180 }],
    ['cutin', { ms: 640, tx: 640, ty: 560, size: 130, slide: false, textCol: COL.red, draw: function (L, age, dur) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); var u = clamp(age / 260, 0, 1); L.fillStyle = COL.red; for (var a = 0; a < 200; a++) { var an = -1.3 + 2.6 * a / 200, r2 = 40; L.fillRect(R(128 + Math.cos(an) * r2 * (0.3 + 0.7 * u)), R(60 + Math.sin(an) * r2), 2, 2); } L.fillStyle = COL.pale; L.fillRect(127, 59, 3, 3); if (age > dur - 90) { L.fillStyle = COL.pale; L.fillRect(0, 0, W, R(H * ei((age - dur + 90) / 90))); } } }],
    ['hold', { anim: 'crouch', tick: 3, ms: 760 }]],
    flourish: function (c, S) { var t0 = 180, C0 = t0 + 160, N = 12, GAP = 36, CT = C0 + N * GAP + 60, f = S.f, rr = rng(31);
      c.bg = function (g) { return g >= t0 && g < CT + 300 ? 'void' : 'deck'; };
      c.fx.push({ type: 'moon', g0: t0, x: 200, y: 34, r: 22, life: CT - t0 + 300, col: COL.pale, cut: '#0A0414', back: 1 });
      c.paint = function (X, g, t, layer) { if (layer === 'bg' && g >= t0 && g < CT + 300) { var mx = lerp(240, 170, clamp((g - t0) / (CT - t0), 0, 1)); X.fillStyle = COL.pale; E.disc(X, 190, 34, 23, 1); X.fillStyle = '#0A0414'; E.disc(X, R(mx), 34, 22, 1); X.fillStyle = COL.red; E.ring(X, 190, 34, 24, 1, 1, g > CT - 200 ? 1 : 0.5); } };
      for (var i = 0; i < N; i++) { var an = rr() * Math.PI * 2, L2 = 40, g0 = C0 + i * GAP; c.fx.push({ type: 'line', g0: g0 - 12, x0: f.x - 4 - Math.cos(an) * L2, y0: GY - 30 - Math.sin(an) * L2, x1: f.x - 4 + Math.cos(an) * L2, y1: GY - 30 + Math.sin(an) * L2, w: 2, life: 220, col: COL.pale, deep: COL.vio }); c.hit(f, g0, { kb: 0, stop: i % 4 === 3 ? 30 : 0, shake: 1, star: 0, sparks: 3, sparkCols: [COL.pale, COL.vioL], white: 0 }); }
      c.hit(f, CT, { dmg: 9900, size: 4, ncol: COL.pale, nshade: COL.vioL, kb: 0, stop: 200, shake: 8, shakeDur: 500, dir: 'xy', star: 22, col: COL.pale, sparks: 24, sparkCols: [COL.pale, COL.vioL, COL.red], kill: 1, death: 'shatter', numDelay: 80, numLife: 900, count: 260, countFrom: 1 });
      f.death.hold = 200; B.deathFx(c, f, CT, 'shatter', { pow: 1.6 }); c.flashes.push({ g0: CT, dur: 66, kind: 'invert', col: COL.pale });
      c.fx.push({ type: 'ring', g0: CT, x: f.x - 4, y: GY - 30, r0: 8, r1: 90, th: 4, col: COL.red, col2: COL.pale, life: 400 });
      var h0 = c.hero; c.hero = function (g) { var p = h0(g); if (g >= C0 && g < CT) { var k = Math.floor((g - C0) / GAP), sd = k & 1; p = { anim: ['flurry_a', 'flurry_b', 'flurry_c'][k % 3], tick: 0, x: f.x + (sd ? 30 : -30), y: GY - (k % 3 === 0 ? 10 : 0), flip: !!sd, outline: COL.pale, h: S.h, trail: COL.pale }; } else if (g >= CT && g < CT + 400) p = { anim: 'flurry_c', tick: 2, x: 214, outline: COL.pale, h: S.h, trail: COL.pale }; else if (g >= CT + 400) p = B.hop(g, CT + 400, 200, 214, HX, 12); if (p) p.h = S.h; return p; };
      c.dur = CT + 620; c.keys = [60, 180, 180.3, 180.7, C0 + 20, C0 + GAP * 4, C0 + GAP * 8, C0 + GAP * 11, CT, CT + 0.5, CT + 150, CT + 400, CT + 600]; } };

  /* ------------------------------------------------------------ THE MASTER SKILL: MAELSTROM BREAKER (tide fruit + twin blades; Tide Breaker evolved).
     A two-handed band cut-in (gold over sea) with the sub-line MASTER SKILL. The scene becomes sea, a whirlpool lifts the foe, the wave carries
     the hero in, six spinning cuts from both sides inside the whirlpool, he rises above; the world freezes to paper and ink for one beat while a
     single gold line splits the sky; he brings down a giant blade of water; pillar, shatter, the number counts to 99999, MASTER stamp. */
  LIB.master = { name: 'MAELSTROM BREAKER', slot: 'master', rarity: 'master', weapon: 'twin', pal: 'tide', dmg: 99999, parts: [['crouchGlint', { ms: 160 }],
    ['cutin', { ms: 760, sub: 'MASTER SKILL', tx: 300, ty: 37 * 5, size: 84, al: 'left', draw: function (L, age, dur, ix) { var y0 = 6, h = 62, rr = rng(Math.floor(age / 60)); L.fillStyle = COL.ink; L.fillRect(ix, y0 - 4, W, h + 8); L.fillStyle = COL.seaD; L.fillRect(ix, y0, W, h); L.fillStyle = COL.sea; for (var i = 0; i < 10; i++) { var sx = ((i * 41 + age * 1.1) % (W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 26 + (i * 7) % 30, 2); }
        L.fillStyle = COL.gold; L.fillRect(ix, y0, W, 2); L.fillRect(ix, y0 + h - 2, W, 2); L.fillStyle = COL.goldD; L.fillRect(ix, y0 + 2, W, 1);
        var bx = ix + 14; L.fillStyle = COL.gold; L.fillRect(bx - 3, y0 + 1, 62, h - 2); L.fillStyle = COL.ink; L.fillRect(bx - 1, y0 + 3, 58, h - 6); window.PEOPLE.draw(L, HEROES.twin || DJ.hero, bx, y0 + 4, { size: 'bust', k: 2 });
        L.fillStyle = COL.seaL; E.pline(L, ix + 222, y0 + 12, ix + 246, y0 + 50, 3); E.pline(L, ix + 246, y0 + 12, ix + 222, y0 + 50, 3); L.fillStyle = COL.gold; L.fillRect(ix + 220, y0 + 10, 6, 3); L.fillRect(ix + 242, y0 + 10, 6, 3); } }],
    ['hold', { anim: 'crouch', tick: 3, ms: 1 }]],
    flourish: function (c, S) {
      var f = S.f, T0 = 160, WV = T0 + 40, IN = WV + 200, N = 6, GAP = 62, hits = [], i, RISE, FRZ, CT, rr = rng(77);
      for (i = 0; i < N; i++) hits.push(IN + 30 + i * GAP); RISE = hits[N - 1] + 60; FRZ = RISE + 120; CT = FRZ + 40;   var TOPY = GY - 56;
      f.lift = function (g) { if (g < WV) return 0; if (g < CT) return -Math.min(34, (g - WV) * 0.08); return 0; };
      f.pose = function (g) { return g >= WV && g < CT ? { anim: g < IN ? 'hurt_air' : 'tumble', tick: g < IN ? 0 : Math.floor(g / 60) & 3, keep: 1 } : null; };
      c.bg = function (g) { return g >= T0 ? 'tide' : 'deck'; };
      c.dim = function (g) { return g < T0 ? 0.5 * g / T0 : g < CT ? 0.25 : 0; };
      c.fx.push({ type: 'vortex', g0: WV, x: f.x - 4, y: GY - 34, r: 44, n: 40, life: CT - WV + 200, sq: 0.5, cols: [COL.seaL, COL.white, COL.sea], spin: 2, back: 1 });
      c.fx.push({ type: 'wave', g0: WV, x0: -40, x1: f.x - 10, h: 70, w: 150, dur: 260, life: CT - WV + 100, back: 1 });
      hits.forEach(function (h, k) { var sd = k & 1; c.fx.push({ type: 'arc', g0: h - 20, x: f.x - 4 + (sd ? 12 : -12), y: GY - 34 + f.lift(h) + 6, r: 24 + k * 2, a0: sd ? Math.PI - 1.2 : 1.2, a1: sd ? Math.PI + 2.2 : -2.2, th: 6, life: 110, col: COL.sea, edge: COL.white, deep: COL.seaD });
        c.hit(f, h, { size: 2, kb: 0, stop: 22, shake: 2, star: 7, sparks: 4, sparkCols: [COL.seaL, COL.white], white: 17, col: COL.white, num: [((k * 23) % 50) - 25, -k * 5], numLife: 360 }); });
      c.flashes.push({ g0: FRZ, dur: 240, kind: 'invert', col: '#E8DCC0' });
      c.fx.push({ type: 'line', g0: FRZ, x0: 0, y0: 40, x1: W, y1: 20, w: 3, life: 260, col: COL.gold, deep: COL.goldD, inInvert: 1, keepCol: 1 });
      c.fx.push({ type: 'blade', g0: FRZ + 10, x: f.x - 4, y: GY - 6, L: 136, wd: 14, fall: 30, life: 520, col: COL.seaL, deep: COL.sea, guard: COL.gold, inInvert: 1, keepCol: 1 });   // the water blade is the one coloured thing in the paper freeze
      c.hit(f, CT, { dmg: 99999, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 220, shake: 10, shakeDur: 560, dir: 'xy', star: 26, starLife: 240, sparks: 28, sparkCols: [COL.seaL, COL.white, COL.gold], col: COL.gold, kill: 1, death: 'shatter', num: [-20, -2], numDelay: 300, numLife: 1100, count: 360, countFrom: 1000 });
      f.death.hold = 220; B.deathFx(c, f, CT, 'shatter', { pow: 1.7 }); c.flashes.push({ g0: CT, dur: 66, kind: 'invert' });
      c.fx.push({ type: 'pillar', g0: CT, x: f.x - 4, w: 34, h: 140, seed: 4, life: 460, cols: [COL.seaD, COL.sea, COL.seaL, COL.white] });
      c.fx.push({ type: 'ring', g0: CT, x: f.x - 4, y: GY - 30, r0: 10, r1: 100, th: 5, col: COL.gold, col2: COL.seaL, life: 440 });
      c.fx.push({ type: 'ring', g0: CT + 60, x: f.x - 4, y: GY, r0: 6, r1: 120, th: 3, sq: 0.22, col: COL.seaL, life: 420 });
      c.fx.push({ type: 'crack', g0: CT, x: f.x - 4, n: 10, r: 70, seed: 9, life: 900, glow: COL.seaL });
      c.fx.push({ type: 'parts', g0: CT, x: f.x - 4, y: GY - 20, n: 34, seed: 61, spd: [160, 380], ang: [-2.9, -0.2], grav: 900, life: 760, cols: [COL.seaL, COL.white, COL.sea, COL.gold], size: 2 });
      c.word(CT + 120, 'MASTER', { x: 128, y: 20, col: COL.gold, sh: COL.seaD, size: 160, dur: 800 });
      var h0 = c.hero; c.hero = function (g) { var p;
        if (g < WV) p = h0(g);
        else if (g < IN) { var q = (g - WV) / (IN - WV); p = { anim: 'jump', tick: 0, x: lerp(HX - 20, f.x - 30, eo(q)), y: GY - 30 - Math.sin(Math.PI * q) * 12 }; }
        else if (g < RISE) { var k = Math.min(N - 1, Math.floor((g - IN) / GAP)), sd = k & 1; p = { anim: 'tumble', tick: Math.floor(g / 35) & 3, x: f.x + (sd ? 24 : -26), y: GY - 14 + f.lift(g), flip: !!sd, ghosts: 1, ghostCol: COL.seaD }; }
        else if (g < FRZ) { var q2 = (g - RISE) / (FRZ - RISE); p = { anim: 'jump', tick: 0, x: lerp(f.x - 26, f.x - 22, q2), y: lerp(GY - 30, TOPY, eo(q2)), outline: COL.gold }; }
        else if (g < CT) p = { anim: 'downslash', tick: 0, x: f.x - 22, y: TOPY, outline: COL.gold, glow: COL.gold };
        else if (g < CT + 160) p = { anim: 'downslash', tick: g < CT + 60 ? 2 : 3, x: f.x - 20, y: lerp(TOPY, GY, eo((g - CT) / 120)), smear: g < CT + 40 ? 1 : 0, smearCol: COL.seaL };
        else if (g < CT + 240) p = B.land(g, CT + 160, f.x - 20);
        else if (g < CT + 440) p = B.hop(g, CT + 240, 200, f.x - 20, HX, 10);
        else p = { anim: 'victory', tick: Math.min(5, Math.floor((g - CT - 440) / 60)), x: HX };
        if (p) { p.h = S.h; if (!p.trail) p.trail = COL.seaL; } return p; };
      c.dur = CT + 760; c.keys = [60, 160, 160.3, 160.7, WV + 100, hits[0], hits[2], hits[5], RISE + 60, FRZ + 20, CT, CT + 0.5, CT + 200, CT + 600]; } };

  Object.keys(LIB).forEach(function (k) { E.def('skill', k, function () { return compose(LIB[k]); }); });
})();
