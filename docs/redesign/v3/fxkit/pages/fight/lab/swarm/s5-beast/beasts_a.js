/* S5 BEAST FRUITS, part A: KRAKEN GRIP, THUNDERBIRD, CRAB GUARD, SEA SERPENT.
   The hero changes shape for the move (THE BITE cue), every beast keeps his orange crest and teal scarf. Short + full (full = a NEW BEAT). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, rng = E.rng, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px;
  var K = window.S5, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin, Z = window.S5B, P = Z.P, OUT = Z.OUT, outlined = Z.outlined, ell = Z.ell, vol = Z.vol, poly = Z.poly, tube = Z.tube;

  /* ---------------------------------------------------------------- shared helpers (exported for parts B and C as S5B.x) */
  /* move a foe along custom paths: segs [{g0, g1, fn(u, g) -> {x, y, rot}}]; outside them the engine's own motion */
  function carry(f, segs) { var base = f.posAt.bind(f); f.posAt = function (g) { for (var i = segs.length - 1; i >= 0; i--) { var s = segs[i]; if (g >= s.g0 && (g < s.g1 || s.hold)) { var p = s.fn(clamp((g - s.g0) / (s.g1 - s.g0), 0, 1), g); return { x: p.x, y: p.y, rot: p.rot || 0 }; } } return base(g); }; }
  function gone(f, g1) { var v = f.visible.bind(f); f.visible = function (g) { return g >= g1 ? false : v(g); }; }
  function quad(a, b, c, u) { var v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]; }
  /* a wiggling curve from a to c bending through b; n points; wiggle amplitude wig with phase ph */
  function curve(a, b, c, n, wig, ph) { var pts = []; for (var i = 0; i <= n; i++) { var u = i / n, p = quad(a, b, c, u), p2 = quad(a, b, c, Math.min(1, u + 0.02)), dx = p2[0] - p[0], dy = p2[1] - p[1], d = Math.hypot(dx, dy) || 1; var w = (wig || 0) * Math.sin(u * 7 + (ph || 0)) * Math.sin(Math.PI * u); pts.push([p[0] - dy / d * w, p[1] + dx / d * w]); } return pts; }
  /* draw a tentacle (kraken palette) along pts, thick at pts[0] */
  function tentacle(X, pts, r0, r1, pal) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); var m = r0 + 3;
    outlined(X, x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m, function (c) { var loc = pts.map(function (p) { return [p[0] - x0 + m, p[1] - y0 + m]; }); tube(c, loc, function (u) { return lerp(r0, r1, u); }, pal || P.kraken, { dots: { every: 5, col: '#ffd8c0' } }); }); }
  /* foe body centre (the flipped figure's body is ~6 px right of posAt x) */
  function body(f, g) { var p = f.posAt(g); return { x: p.x + 6, y: p.y - 28, top: p.y - 55, feet: p.y }; }
  function pose(T, g0, g1, an, tk, x, extra) { T.pose(g0, g1, function (g) { var p = { anim: an, tick: typeof tk === 'function' ? tk(g) : tk, x: x === undefined ? HX : (typeof x === 'function' ? x(g) : x), nw: 1 }; if (extra) { var e = extra(g); for (var k in e) p[k] = e[k]; } return p; }); }
  Z.carry = carry; Z.gone = gone; Z.quad = quad; Z.curve = curve; Z.tentacle = tentacle; Z.body = body; Z.pose = pose;

  /* ================================================================ 1. KRAKEN GRIP (epic): his arms become two tentacles that travel UNDER the deck */
  K.reg('kraken', { name: 'KRAKEN GRIP', rarity: 'epic', beast: 'kraken (arms only)', foe: 'bruiser',
    idea: 'a HIDDEN PATH: his arms become two tentacles, they slip down between the planks, a bump runs under the deck to the foe, the planks burst and they wrap him, lift him over the hero\'s head and slam him on the other side',
    ideaFull: 'NEW BEAT: the slam is only the first: a rhythm of three (left, right, left, each harder), then a windmill over his head and a throw over the horizon',
    port: 'medium: tentacle = a chain of ~14 round segment sprites (thick to thin) placed along a curve each frame; suckers baked in; the plank bump = 6 plank sprites nudged up; coils = 2 ring sprites (back half / front half)',
    weak: 'the bump under the deck is only 2-3 px high (reads in motion, not in a still); two tentacles cross the hero\'s legs for ~200 ms' }, function (full) {
    var T = T0({ name: 'KRAKEN GRIP', rarity: 'epic', foe: 'bruiser', dx: 36, trail: P.kraken[1] }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 240, { r: 30 }), SEAM = HX + 46, DIVE = pop + 200, BURST = DIVE + 230, LIFT = BURST + 160, SLAM = LIFT + 260;
    var hand = [HX + 32, GY - 26], hand2 = [HX + 2, GY - 33];
    pose(T, pop - 20, 6000, 'palm', function (g) { return g < DIVE ? 6 : 7; }, HX, function (g) { return { outline: g > DIVE + 40 && g < BURST && (Math.floor(g / 50) & 1) ? P.kraken[2] : null }; });
    // the foe: looks down at the bump, then is wrapped, lifted and slammed
    f.pose = function (g) { if (g >= DIVE + 80 && g < BURST) return { anim: 'hit', tick: 1 + (Math.floor(g / 90) & 1), keep: 1, dx: (Math.floor(g / 60) & 1) ? 1 : 0 }; if (g >= BURST && g < 5000) return { anim: 'hurt_air', tick: 2, keep: 1 }; return null; };
    var slamX = [HX - 46, HX + 64, HX - 50], slams = full ? [SLAM, SLAM + 300, SLAM + 560] : [SLAM], segs = [];
    segs.push({ g0: BURST, g1: LIFT, fn: function (u) { return { x: f.x, y: GY - 16 * eo(u) }; } });
    var from = [f.x, GY - 16];
    slams.forEach(function (s, i) { var s0 = i === 0 ? LIFT : slams[i - 1] + 60, to = [slamX[i], GY]; (function (fr, to, s0, s) { segs.push({ g0: s0, g1: s, fn: function (u) { var q = ei(u), p = quad(fr, [lerp(fr[0], to[0], 0.5), GY - 96], to, q); return { x: p[0], y: p[1], rot: (to[0] < fr[0] ? -1 : 1) * q * 3.2 }; } }); segs.push({ g0: s, g1: s + 60, hold: 1, fn: function () { return { x: to[0], y: GY, rot: 0 }; } }); })(from, to, s0, s); from = to; });
    var FLING = SLAM + 900;
    if (full) segs.push({ g0: slams[2] + 60, g1: FLING, fn: function (u) { var a = -Math.PI / 2 - u * Math.PI * 4, rr = 40; return { x: HX + 6 + Math.cos(a) * rr * 1.2, y: GY - 62 + Math.sin(a) * rr * 0.55, rot: u * 9 }; } });
    carry(f, segs);
    // tentacle tip target for each time
    function tipOf(g) { var b = body(f, g); return [b.x, b.y + 2]; }
    var RET = (full ? FLING : SLAM) + 60;
    c.paint = function (X, g, t, layer) {
      if (layer === 'back') {
        // the plank bump running under the deck
        if (g >= DIVE && g < BURST + 40) { var u = clamp((g - DIVE - 30) / (BURST - DIVE - 30), 0, 1), bx = lerp(SEAM, FX0, ei(u)); for (var k = -8; k <= 8; k++) { var hgt = R(3 * Math.cos(k / 8 * Math.PI / 2)); if (hgt <= 0) continue; X.fillStyle = '#7A4E2C'; X.fillRect(R(bx + k), GY - 1 - hgt + 4, 1, hgt); X.fillStyle = '#8A5A34'; X.fillRect(R(bx + k), GY - 1 - hgt + 4, 1, 1); } X.fillStyle = OUT; X.fillRect(SEAM - 3, GY + 3, 7, 1); }
        // the back halves of the coils round the foe
        if (g >= BURST + 40 && g < RET) { var b2 = body(f, g); [[-4, 11], [8, 12]].forEach(function (cl) { X.fillStyle = P.kraken[0]; ring(X, b2.x, b2.y + cl[0], cl[1], 2, 0.33, 1); }); }
      }
      if (layer === 'front') {
        var grow = clamp((g - pop) / 160, 0, 1); if (g < pop || g >= RET + 260) return;
        var ret = g > RET ? 1 - clamp((g - RET) / 260, 0, 1) : 1, ph = g / 70;
        drawT(X, g, 0); } if (layer === 'back' && g >= pop && g < RET + 260) drawT(X, g, 1); };
    function drawT(X, g, only) { var grow = clamp((g - pop) / 160, 0, 1), ret = g > RET ? 1 - clamp((g - RET) / 260, 0, 1) : 1, ph = g / 70;
        [hand, hand2].forEach(function (h0, i) { var pts; if (i !== only) return;
          if (g < DIVE) { var L = 60 * grow; pts = Z.curve(h0, [h0[0] + L * 0.5, GY + 2], [h0[0] + L * (i ? 0.8 : 1), GY + 2 - (i ? 4 : 0) - 6 * Math.sin(ph + i)], 14, 3, ph + i * 2); }
          else if (g < BURST) { var dv = clamp((g - DIVE) / 120, 0, 1); pts = Z.curve(h0, [lerp(h0[0] + 30, SEAM - 4, dv), GY + 4], [SEAM + i * 2, GY + 4 + 6 * dv], 14, 2 * (1 - dv), ph + i * 2); }
          else { var tip = tipOf(g), rise = clamp((g - BURST) / 50, 0, 1); var root = [FX0 - 4 + i * 8, GY + 6];
            // from the hand down into the seam (a short stub) and from the burst hole up to him
            pts = Z.curve(h0, [h0[0] + 14, GY + 2], [SEAM + i * 2, GY + 6], 8, 1, ph); Z.tentacle(X, pts, 5, 3.2);
            var mid = [lerp(root[0], tip[0], 0.5) + (i ? 10 : -10), Math.min(root[1], tip[1]) - 30 * (g > LIFT ? 1 : 0.2)];
            var t2 = [lerp(root[0], tip[0] + (i ? 6 : -6), rise * ret), lerp(root[1], tip[1] + (i ? 6 : -4), rise * ret)];
            pts = Z.curve(root, mid, t2, 14, 2, ph + i); Z.tentacle(X, pts, 4, 1.6); return; }
          Z.tentacle(X, pts, 5, 1.5); }); }
    var paint0 = c.paint; c.paint = function (X, g, t, layer) { paint0(X, g, t, layer); if (layer !== 'front' || g < pop) return;
        if (g >= BURST && g < RET) { X.fillStyle = OUT; X.fillRect(FX0 - 9, GY + 3, 19, 3); X.fillStyle = '#2c1a0e'; X.fillRect(FX0 - 8, GY + 4, 17, 1); }
        if (g >= BURST + 40 && g < RET) { var b3 = body(f, g); [[-4, 11], [8, 12]].forEach(function (cl, j) { var pts2 = []; for (var a = 0; a <= 12; a++) { var an = a / 12 * Math.PI; pts2.push([b3.x + Math.cos(an) * cl[1], b3.y + cl[0] + Math.sin(an) * cl[1] * 0.33]); } Z.tentacle(X, pts2, 3, 2.4); }); }
    };
    c.fx.push({ type: 'debris', g0: BURST, x: FX0, y: GY, n: 14, seed: 4, spd: [120, 260], ang: [-2.6, -0.5], grav: 800, life: 600, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 });
    c.fx.push({ type: 'dust', g0: BURST, x: FX0, y: GY, n: 6, dir: 1, seed: 6, life: 300 });
    c.stop(BURST, 70); c.shakes.push({ g: BURST, amp: 3, dur: 140, dir: 'xy' });
    slams.forEach(function (s, i) { var last = i === slams.length - 1 && !full;
      c.fx.push({ type: 'crack', g0: s, x: slamX[i] + 6, n: 5 + i, r: 22 + i * 6, seed: 3 + i, life: 700 }); B.boom(c, s, slamX[i] + 6, GY - 6, { r: 24 + i * 8, n: 10 + i * 4 });
      if (last) kill(T, s, { dmg: 640, death: 'shatter', stop: 140, shake: 6 }); else hit(T, s, { dmg: [260, 380, 520][i], size: 3, kb: 0, stop: 90 + i * 30, shake: 4 + i * 2, star: 12, sparks: 10 }); });
    if (full) { kill(T, FLING, { dmg: 2400, death: 'star', launch: [260, -520, 12], stop: 160, shake: 6, size: 4 }); c.fx.push({ type: 'speed', g0: FLING, x0: HX, x1: W, y0: 10, y1: 80, n: 7, seed: 9, life: 200 }); }
    var BK = RET + 280; Z.back(T, BK);
    var keys = [120, 250, pop, pop + 120, DIVE + 40, DIVE + 140, BURST + 20, BURST + 90, LIFT + 120, SLAM - 30, SLAM + 0.5, SLAM + 100];
    if (full) keys.push(slams[1] - 40, slams[1] + 0.5, slams[2] + 0.5, slams[2] + 200, FLING - 60, FLING + 0.5, FLING + 200);
    keys.push(BK + 120, BK + 400);
    return fin(T, BK + 520, keys, full ? slams[2] - 60 : LIFT + 150);
  });

  /* ================================================================ 2. THUNDERBIRD (legendary): he becomes a storm bird, climbs to the moon, dives as a bolt */
  /* bird at (x, y) (body centre), wing phase w (-1 down .. 1 up), mode 'fly' | 'dive' (folded, angle an), s = scale step 1 or 2 */
  function bird(X, x, y, w, mode, an) { var S = 46, PB = P.storm;
    outlined(X, x - S, y - S, 2 * S, 2 * S, function (c) { var cx = S, cy = S;
      function rot(p) { if (mode !== 'dive') return [cx + p[0], cy + p[1]]; var ca = Math.cos(an), sa = Math.sin(an); return [cx + p[0] * ca - p[1] * sa, cy + p[0] * sa + p[1] * ca]; }
      function rp(arr) { return arr.map(rot); }
      if (mode === 'dive') {
        // folded: a spear of feathers pointing along +x (rotated), gold edges = the lightning
        poly(c, rp([[-26, -7], [10, -6], [22, 0], [10, 6], [-26, 7], [-18, 0]]), PB[0]); poly(c, rp([[-24, -6], [10, -5], [20, -1], [-20, -1]]), PB[1]); poly(c, rp([[-22, -5], [8, -4], [14, -3], [-20, -3]]), PB[2]);
        poly(c, rp([[-26, -7], [-36, -12], [-30, -2]]), P.scarf[1]); poly(c, rp([[-26, 7], [-38, 10], [-30, 2]]), P.scarf[0]);
        poly(c, rp([[18, -2], [27, 1], [18, 3]]), P.gold[1]);
        var e = rot([12, -3]); Z.eye(c, e[0], e[1], 1); var cr = rot([6, -6]); Z.crest(c, cr[0], cr[1], 1.6, an - Math.PI * 0.85, 3);
        c.fillStyle = P.gold[1]; [[-20, -7], [-8, -6], [4, -6]].forEach(function (q) { var a = rot(q); c.fillRect(R(a[0]), R(a[1]), 2, 1); });
        return; }
      // spread wings: each wing = a fan polygon whose tip height follows w
      for (var s = -1; s <= 1; s += 2) { var tipY = -26 * w, mid = -10 * w;
        var wing = [[s * 4, -4], [s * 18, mid - 6], [s * 40, tipY - 4], [s * 43, tipY + 2], [s * 36, tipY + 8], [s * 30, tipY + 6], [s * 28, mid + 10 + tipY * 0.2], [s * 20, mid + 8], [s * 16, 6 + mid * 0.3], [s * 4, 4]];
        poly(c, wing.map(function (p) { return [cx + p[0], cy + p[1]]; }), PB[0]);
        poly(c, wing.slice(0, 6).concat([[s * 22, mid + 2], [s * 6, 0]]).map(function (p) { return [cx + p[0], cy + p[1] - 1]; }), PB[1]);
        poly(c, [[s * 6, -4], [s * 18, mid - 6], [s * 30, mid - 6 + (tipY - mid) * 0.6], [s * 18, mid - 2], [s * 6, -1]].map(function (p) { return [cx + p[0], cy + p[1]]; }), PB[2]);
        // gold lightning trim on the trailing feathers
        c.fillStyle = P.gold[1]; for (var k = 0; k < 4; k++) { var fx = s * (22 + k * 5), fy = lerp(mid + 8, tipY + 7, k / 3); c.fillRect(R(cx + fx), R(cy + fy), 2, 1); c.fillRect(R(cx + fx + s), R(cy + fy + 1), 1, 1); } }
      // tail streamers (his scarf)
      poly(c, [[cx - 3, cy + 6], [cx - 8, cy + 22], [cx - 4, cy + 20], [cx, cy + 8]], P.scarf[1]); poly(c, [[cx + 1, cy + 6], [cx + 6, cy + 24], [cx + 9, cy + 20], [cx + 4, cy + 7]], P.scarf[0]);
      vol(c, cx, cy + 1, 7, 9, PB); ell(c, cx + 1, cy + 4, 4, 5, P.belly[1]); c.fillStyle = P.belly[2]; c.fillRect(cx - 1, cy + 1, 2, 2);
      vol(c, cx + 3, cy - 10, 5, 5, PB); Z.crest(c, cx + 2, cy - 14, 1.6, -Math.PI / 2 - 0.25, 3);
      poly(c, [[cx + 7, cy - 11], [cx + 14, cy - 8], [cx + 7, cy - 6]], P.gold[1]); c.fillStyle = P.gold[0]; c.fillRect(cx + 7, cy - 8, 6, 1);
      Z.angryEye(c, cx + 3, cy - 12, 1);
      // talons
      c.fillStyle = P.gold[0]; c.fillRect(cx - 3, cy + 9, 1, 3); c.fillRect(cx + 3, cy + 9, 1, 3); c.fillStyle = P.gold[1]; c.fillRect(cx - 4, cy + 12, 3, 1); c.fillRect(cx + 2, cy + 12, 3, 1);
    }); }
  Z.bird = bird;
  K.reg('tbird', { name: 'THUNDERBIRD', rarity: 'legendary', beast: 'storm bird (full change)', foe: 'cadet',
    idea: 'the VERTICAL: he turns into a storm bird, climbs to the moon with three wingbeats (the deck dust blows away, the sky turns to storm), spreads, folds and comes down as the lightning itself',
    ideaFull: 'NEW BEAT: the dive does not kill: the talons grab him, carry him all the way up past the moon, and drop him; he falls the whole height of the screen into the deck',
    port: 'easy: bird = 3 wing frames + 1 folded dive frame (rotated), a gold streak sprite; storm = pre-made palette; carry = the foe sprite pinned under the talons',
    weak: 'the climb is 300 ms of the hero small at the top of the screen (findable by the gold trim, but small); the dive streak is a straight line' }, function (full) {
    var T = T0({ name: 'THUNDERBIRD', rarity: 'legendary', foe: 'cadet', dx: 34, trail: P.gold[1] }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 230, { r: 30 }), TOP = pop + 330, DIVE = TOP + 230, HIT = DIVE + 80, top = [FX0 - 34, 30];
    Z.hide(T, pop - 20, 9000);
    // bird path
    var UP = full ? HIT + 360 : 0, DROP = UP + 40, LAND = DROP + 330, HOME0 = full ? LAND + 120 : HIT + 80, BK = HOME0 + 320;
    function bp(g) { var u;
      if (g < TOP) { u = (g - pop) / (TOP - pop); return { x: lerp(HX + 2, top[0], eo(u)), y: lerp(GY - 30, top[1], eo(u)) + 4 * Math.sin(u * Math.PI * 3), w: Math.sin(g / 34), m: 'fly' }; }
      if (g < DIVE) { u = (g - TOP) / (DIVE - TOP); return { x: top[0] + (Math.floor(g / 40) & 1), y: top[1] - 3 * eo(u), w: u < 0.7 ? 1 : lerp(1, 0.6, (u - 0.7) / 0.3), m: 'fly' }; }
      var an = Math.atan2(GY - 30 - top[1], FX0 - top[0]);
      if (g < HIT) { u = ei((g - DIVE) / (HIT - DIVE)); return { x: lerp(top[0], FX0 - 4, u), y: lerp(top[1], GY - 34, u), m: 'dive', an: an }; }
      if (!full) { u = clamp((g - HIT) / (HOME0 + 320 - HIT), 0, 1); return { x: lerp(FX0 - 4, HX + 2, eo(u)), y: lerp(GY - 34, GY - 40, eo(u)) - 26 * Math.sin(Math.PI * u), w: Math.sin(g / 30), m: 'fly' }; }
      if (g < UP) { u = eo((g - HIT) / (UP - HIT)); return { x: lerp(FX0 - 4, FX0 + 6, u), y: lerp(GY - 34, 18, u), w: Math.sin(g / 28), m: 'fly' }; }
      if (g < LAND + 120) { u = clamp((g - UP) / (LAND + 120 - UP), 0, 1); return { x: lerp(FX0 + 6, FX0 + 40, u), y: 18 + 8 * Math.sin(u * 3), w: Math.sin(g / 40), m: 'fly' }; }
      u = clamp((g - LAND - 120) / 320, 0, 1); return { x: lerp(FX0 + 40, HX + 2, eo(u)), y: lerp(26, GY - 40, eo(u)) - 10 * Math.sin(Math.PI * u), w: Math.sin(g / 30), m: 'fly' }; }
    BK = full ? LAND + 440 : HIT + 400;
    T.bgAt(pop + 120, full ? LAND + 200 : HIT + 260, 'storm');
    c.moon = function (g) { if (g >= TOP - 60 && g < DIVE) return { x: 210, y: 24, r: 11, glow: 1 }; return null; };
    c.paint = function (X, g, t, layer) {
      if (layer === 'back' && g >= pop && g < BK) { var b = bp(g), sw = Math.max(4, R(26 - (GY - b.y) * 0.18)); Z.shadow(X, b.x, sw, 1); }
      if (layer === 'front') {
        if (g >= pop && g < BK) { var b2 = bp(g);
          if (b2.m === 'dive') { var tail = Math.max(0, (g - DIVE) / (HIT - DIVE)); X.fillStyle = P.gold[0]; pline(X, top[0], top[1], b2.x - 12, b2.y - 10, 5); X.fillStyle = P.gold[1]; pline(X, top[0], top[1], b2.x - 12, b2.y - 10, 3); X.fillStyle = COL.white; pline(X, lerp(top[0], b2.x, tail * 0.5), lerp(top[1], b2.y, tail * 0.5), b2.x - 12, b2.y - 10, 1); }
          if (full && g >= HIT && g < UP) { var fb = body(f, g); }
          bird(X, b2.x, b2.y, b2.w, b2.m, b2.an);
          if (g >= TOP && g < DIVE && (Math.floor(g / 45) & 1)) { X.fillStyle = P.gold[1]; for (var k = 0; k < 2; k++) { var x0 = b2.x - 42 + k * 84; pline(X, x0, b2.y - 20, x0 + (k ? -6 : 6), b2.y - 8, 1); pline(X, x0 + (k ? -6 : 6), b2.y - 8, x0 + (k ? -2 : 2), b2.y, 1); } } }
        if (g >= pop + 20 && g < TOP) { var q = (g - pop) / (TOP - pop); if (Math.floor(g / 90) % 2 === 0) { X.fillStyle = COL.pale; for (var i = 0; i < 5; i++) { var lx = HX - 40 + i * 22 + (g % 90) * 0.6; pline(X, lx, GY - 4 - i * 2, lx + 14, GY - 4 - i * 2, 1); } } }
      } };
    // three wingbeats: a puff of deck dust on each downstroke
    [pop + 40, pop + 140, pop + 240].forEach(function (g0, i) { c.fx.push({ type: 'dust', g0: g0, x: HX + 2, y: GY, n: 5, dir: i & 1 ? -1 : 1, seed: 20 + i, life: 300 }); c.fx.push({ type: 'parts', g0: g0, x: HX, y: GY - 40 - i * 25, n: 3, seed: 30 + i, spd: [20, 50], ang: [0.5, 2.6], grav: 60, life: 500, cols: [P.storm[1], P.gold[1]], size: 1 }); });
    c.fx.push({ type: 'gather', g0: TOP, x: top[0], y: top[1], r: 36, n: 24, seed: 9, life: DIVE - TOP, cols: [P.gold[1], COL.white, P.gold[2]] });
    c.stop(DIVE - 10, 90);
    f.pose = function (g) { if (g >= TOP - 80 && g < HIT) return { anim: 'hit', tick: 1, keep: 1, dx: (Math.floor(g / 70) & 1) ? 1 : 0 }; if (full && g >= HIT && g < LAND) return { anim: g < DROP ? 'hurt_air' : 'tumble', tick: g < DROP ? 2 : Math.floor(g / 50) & 3, keep: 1 }; return null; };
    c.fx.push({ type: 'bolt', g0: HIT - 6, x: FX0, y: GY - 10, top: 0, seed: 5, life: 200, col: COL.white, deep: P.gold[1], w: 5 });
    c.flashes.push({ g0: HIT, dur: 34, kind: 'invert', col: P.gold[1] });
    c.fx.push({ type: 'crack', g0: HIT, x: FX0, n: 7, r: 34, seed: 3, life: 900, glow: P.gold[1] });
    if (!full) kill(T, HIT, { dmg: 1800, death: 'shatter', col: P.gold[1], stop: 170, shake: 8, sparkCols: [P.gold[1], COL.white, '#9FE8FF'], size: 4 });
    else {
      hit(T, HIT, { dmg: 900, size: 3, kb: 0, stop: 130, shake: 6, star: 14, sparks: 12, sparkCols: [P.gold[1], COL.white] });
      Z.carry(f, [{ g0: HIT + 20, g1: UP, fn: function (u, g) { var b = bp(g); return { x: b.x - 6, y: b.y + 66, rot: 0 }; } },
        { g0: DROP, g1: LAND, fn: function (u) { return { x: FX0 + 2, y: lerp(18 + 66 - 10, GY, ei(u)), rot: 0 }; } }, { g0: UP, g1: DROP, fn: function () { return { x: FX0, y: 74 }; } }]);
      c.fx.push({ type: 'vspeed', g0: DROP + 120, x0: FX0 - 10, x1: FX0 + 22, n: 6, seed: 4, life: 200 });
      kill(T, LAND, { dmg: 3600, death: 'shatter', col: P.gold[1], stop: 190, shake: 9, size: 4 }); B.boom(c, LAND, FX0 + 6, GY - 4, { r: 46, n: 18 }); c.fx.push({ type: 'crack', g0: LAND, x: FX0 + 6, n: 8, r: 44, seed: 7, life: 900 });
    }
    Z.back(T, BK);
    var keys = [100, 230, pop, pop + 90, pop + 200, TOP, TOP + 120, DIVE + 20, HIT - 10, HIT + 0.3, HIT + 120];
    if (full) keys.push(HIT + 200, UP, DROP + 120, LAND - 40, LAND + 0.5, LAND + 150);
    keys.push(BK + 100, BK + 380);
    return fin(T, BK + 500, keys, full ? UP - 120 : TOP + 120);
  });

  /* ================================================================ 3. CRAB GUARD (rare): the foe swings first, CLANG off the shell, then the claw */
  /* crab at (x, feet y): o = { guard 0..1 (pulled into the shell), open 0..1 (big claw), step (leg phase), hold (big claw clamped on something) } */
  function crab(X, x, y, o) { var S = 40, g = o.guard || 0, op = o.open || 0, st = o.step || 0;
    outlined(X, x - S, y - 2 * S + 6, 2 * S + 50, 2 * S, function (c) { var cx = S, cy = 2 * S - 6, sy = cy - 14 + R(6 * g), i;
      // legs (3 a side), tucked when guarding
      for (var s = -1; s <= 1; s += 2) for (i = 0; i < 3; i++) { var lift = (Math.floor(st + i + (s > 0 ? 1 : 0)) & 1) ? 2 : 0, kx = cx + s * (10 + i * 5), ky = sy + 2, fx = cx + s * (18 + i * 6 - g * 8), fy = cy - lift;
        c.fillStyle = P.crab[0]; pline(c, kx, ky, kx + s * 4, ky - 3 + g * 3, 2); pline(c, kx + s * 4, ky - 3 + g * 3, fx, fy, 2); c.fillStyle = P.crab[2]; c.fillRect(R(kx + s * 4), R(ky - 3 + g * 3), 1, 1); }
      // small claw (back)
      vol(c, cx - 22 + g * 6, sy - 2, 4, 3, P.crab);
      // shell
      vol(c, cx, sy, 21, 11 - g * 2, P.crab); ell(c, cx, sy + 7 - g * 2, 16, 3, P.crab[0]);
      c.fillStyle = P.crab[2]; [[-12, -4], [-4, -7], [5, -6], [13, -3]].forEach(function (q) { c.fillRect(cx + q[0], sy + q[1], 2, 1); });
      c.fillStyle = P.crab[0]; [[-8, 0], [0, 2], [9, 0]].forEach(function (q) { c.fillRect(cx + q[0], sy + q[1], 3, 1); });
      // his crest on the shell and the scarf round the eye stalks
      Z.crest(c, cx - 2, sy - 9 + g * 2, 2, -Math.PI / 2 - 0.2, 3);
      var eh = R((1 - g) * 7);
      if (eh > 0) { c.fillStyle = P.crab[0]; c.fillRect(cx + 5, sy - 9 - eh, 2, eh + 1); c.fillRect(cx + 11, sy - 8 - eh, 2, eh + 1); Z.eye(c, cx + 4, sy - 11 - eh, 1, 1); Z.eye(c, cx + 10, sy - 10 - eh, 1, 1); }
      else { c.fillStyle = OUT; c.fillRect(cx + 5, sy - 8, 2, 1); c.fillRect(cx + 11, sy - 7, 2, 1); }
      Z.scarfBand(c, cx + 3, sy - 9, 11, 3);
      // the BIG claw on the right: arm + two pincers rotating about a pivot
      var ax = cx + 18 - g * 6, ay = sy - 2, pvx = ax + 14 - g * 4, pvy = ay - 10 + g * 8, ang = lerp(0.12, 0.9, op);
      c.fillStyle = P.crab[0]; pline(c, ax, ay, pvx, pvy, 6); c.fillStyle = P.crab[1]; pline(c, ax, ay - 1, pvx, pvy - 1, 3);
      function pincer(a, len, wid, pal) { var dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx; poly(c, [[pvx + nx * wid, pvy + ny * wid], [pvx + dx * len * 0.6 + nx * wid * 1.2, pvy + dy * len * 0.6 + ny * wid * 1.2], [pvx + dx * len, pvy + dy * len], [pvx + dx * len * 0.5 - nx * 1, pvy + dy * len * 0.5 - ny * 1], [pvx - nx * 2, pvy - ny * 2]], pal); }
      var up = -0.25 - ang, lo = -0.25 + ang * 0.7;
      pincer(lo, 24, 6, P.crab[0]); pincer(lo, 22, 4.5, P.crab[1]); pincer(up, 31, 9, P.crab[0]); pincer(up, 29, 7.5, P.crab[1]);
      var tx = pvx + Math.cos(up) * 27, ty = pvy + Math.sin(up) * 27; c.fillStyle = P.crab[2]; c.fillRect(R(lerp(pvx, tx, 0.4)), R(lerp(pvy, ty, 0.4)) - 2, 4, 1);
      vol(c, pvx, pvy, 8, 7, P.crab);
      c.fillStyle = '#fff4d8'; for (i = 2; i < 6; i++) { c.fillRect(R(pvx + Math.cos(up) * i * 4.6 + 1), R(pvy + Math.sin(up) * i * 4.6 + 3), 2, 1); c.fillRect(R(pvx + Math.cos(lo) * i * 3.6 + 1), R(pvy + Math.sin(lo) * i * 3.6 - 3), 2, 1); }
    }); }
  Z.crab = crab;
  K.reg('crab', { name: 'CRAB GUARD', rarity: 'rare', beast: 'armoured crab (full change)', foe: 'fencer',
    idea: 'a COUNTER: he becomes a crab and pulls into his shell; the foe attacks FIRST, his blade bounces off with a CLANG and he staggers; the big claw opens slowly... SNAP, he is cut in two',
    ideaFull: 'NEW BEAT: the claw grabs instead of cutting; the crab scuttles SIDEWAYS across the deck with him (legs clicking), heaves him over the rail into the sea, splash, and scuttles back',
    port: 'easy: crab = 1 body sprite + 3 claw angle frames + 2 leg frames + guard frame; clang = spark sprite; the toss = the foe sprite on an arc behind the rail strip',
    weak: 'the foe\'s attack is his own small lunge (not a big swing); the claw is the only big shape, the body is a flat oval from the front' }, function (full) {
    var T = T0({ name: 'CRAB GUARD', rarity: 'rare', foe: 'fencer', dx: 30, trail: P.crab[1] }, full), c = T.c, f = T.f;
    var pop = Z.change(T, 0, 200, { r: 28 }), GUARD = pop + 80, LUNGE = GUARD + 90, CLANG = LUNGE + 110, OPEN = CLANG + 160, SNAP = OPEN + 190;
    Z.hide(T, pop - 20, 9000);
    var cx0 = HX + 4, FXL = HX + 58, rail = 206, TOSS = SNAP + 360, SEA = TOSS + 300, BACK0 = full ? SEA + 60 : SNAP + 260, BK = BACK0 + 260;
    function crx(g) { if (!full || g < SNAP + 40) return cx0; if (g < TOSS) return lerp(cx0, rail - 50, eo((g - SNAP - 40) / (TOSS - SNAP - 40))); if (g < BACK0) return rail - 50; return lerp(rail - 50, cx0, eo((g - BACK0) / 240)); }
    // the foe lunges at the shell, bounces back, staggers, then is held (full)
    Z.carry(f, [{ g0: LUNGE, g1: CLANG, fn: function (u) { return { x: lerp(f.x, FXL, ei(u)), y: GY }; } }, { g0: CLANG, g1: OPEN, fn: function (u) { return { x: lerp(FXL, FXL + 14, eo(u)), y: GY }; } }, { g0: OPEN, g1: SNAP, hold: !full, fn: function () { return { x: FXL + 14, y: GY }; } }].concat(full ? [
      { g0: SNAP, g1: TOSS, fn: function (u, g) { return { x: crx(g) + 46, y: GY - 10 }; } }, { g0: TOSS, g1: SEA, fn: function (u) { var p = quad([rail - 4, GY - 10], [rail + 10, 10], [rail + 20, 104], u); return { x: p[0], y: p[1], rot: u * 6 }; } }] : []));
    if (full) Z.gone(f, SEA);
    f.pose = function (g) { if (g >= LUNGE - 60 && g < CLANG) return { anim: 'attack', tick: Math.min(3, Math.floor((g - LUNGE + 60) / 50)), keep: 1 }; if (g >= CLANG && g < SNAP) return { anim: 'hit', tick: 2, keep: 1, dx: (Math.floor(g / 80) & 1) ? 1 : -1 }; if (full && g >= SNAP) return { anim: 'hurt_air', tick: 2, keep: 1 }; return null; };
    c.paint = function (X, g, t, layer) {
      if (layer === 'back' && g >= pop && g < BK) Z.shadow(X, crx(g) + 2, 50, 1);
      if (layer === 'front' && g >= pop && g < BK) {
        var gd = g < GUARD ? 0 : g < CLANG + 60 ? clamp((g - GUARD) / 60, 0, 1) : 1 - clamp((g - CLANG - 60) / 80, 0, 1), op = 0;
        if (g >= CLANG + 100 && g < SNAP) op = eo((g - CLANG - 100) / (SNAP - CLANG - 140)); if (g >= SNAP) op = full && g < TOSS ? 0 : (g < SNAP + 120 ? 0 : 0.2);
        var st = full && g >= SNAP + 40 && g < BK ? g / 35 : 0, x = crx(g) + (g >= SNAP && g < SNAP + 40 ? 2 : 0);
        crab(X, x, GY, { guard: gd, open: op, step: st });
        if (g >= OPEN + 60 && g < SNAP && (Math.floor(g / 60) & 1)) { X.fillStyle = COL.white; var gx = x + 64, gy = GY - 66; X.fillRect(gx - 3, gy, 7, 1); X.fillRect(gx, gy - 3, 1, 7); }
        if (full && g >= TOSS - 40 && g < TOSS + 80) { X.fillStyle = COL.pale; for (var i = 0; i < 3; i++) pline(X, x + 30, GY - 30 - i * 8, x + 56, GY - 60 - i * 6, 1); }
      }
      if (full && layer === 'bg' && g >= SEA - 10 && g < SEA + 600) { Z.railOver(X, c.bg ? c.bg(g, t) || 'deck' : 'deck', 0, 0); }
    };
    c.fx.push({ type: 'star', g0: CLANG, x: FXL - 4, y: GY - 30, L: 14, col: COL.white, life: 120 }); c.fx.push({ type: 'ring', g0: CLANG, x: FXL - 6, y: GY - 30, r0: 4, r1: 22, th: 2, col: COL.pale, col2: P.gold[1], life: 180 });
    c.fx.push({ type: 'parts', g0: CLANG, x: FXL - 6, y: GY - 30, n: 12, seed: 5, spd: [100, 240], ang: [-2.6, 0.4], grav: 500, life: 300, cols: [COL.white, P.gold[1], COL.orange], size: 1 });
    c.stop(CLANG, 110); c.shakes.push({ g: CLANG, amp: 3, dur: 120, dir: 'x' }); c.word(CLANG, 'CLANG', { x: FXL - 8, y: GY - 74, size: 46, col: COL.pale, sh: P.crab[0], dur: 420, tilt: -0.1 });
    c.fx.push({ type: 'dizzy', g0: CLANG + 60, x: FXL + 20, y: GY - 60, life: SNAP - CLANG - 60 });
    if (!full) { kill(T, SNAP, { dmg: 520, death: 'split', stop: 140, shake: 5, col: P.crab[2] }); }
    else { hit(T, SNAP, { dmg: 260, size: 2, kb: 0, stop: 90, shake: 3, star: 10 }); kill(T, TOSS, { dmg: 980, death: 'lab', stop: 100, shake: 4, size: 3, launch: [0, 0, 0] }); c.fx.push({ type: 's5splash', g0: SEA, x: rail + 18, y: 98, n: 10, seed: 7, life: 600, floor: 100, sheet: 18, sw: 16 }); c.fx.push({ type: 's5coins', g0: SEA + 120, x0: rail + 18, y0: 90, x1: W - 16, y1: 12, n: 5, gap: 40, dur: 420 }); }
    Z.back(T, BK - 60, { x: HX });
    var keys = [120, pop, GUARD + 60, LUNGE + 60, CLANG + 0.3, CLANG + 100, OPEN + 60, SNAP - 20, SNAP + 0.5, SNAP + 120];
    if (full) keys.push(SNAP + 200, TOSS, TOSS + 150, SEA + 40, SEA + 200);
    keys.push(BK + 100, BK + 350);
    return fin(T, BK + 480, keys, full ? SNAP + 220 : SNAP - 20);
  });

  /* ================================================================ 4. SEA SERPENT (epic): over the rail, through the SEA behind the ship, up behind the foe */
  function serpentDraw(X, pts, head, open, sub) { if (pts.length < 2) return; var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); var m = 32;
    outlined(X, x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m, function (c) { var loc = pts.map(function (p) { return [p[0] - x0 + m, p[1] - y0 + m]; }), n = loc.length;
      var S = tube(c, loc.slice().reverse(), function (u) { return lerp(2, 8.5, Math.min(1, u * 1.6)); }, P.serp, { dots: { every: 6, col: P.scarf[2] } });
      // the crest continues as a fin along the back
      for (var i = 4; i < n - 3; i += 3) { var p = loc[i], q = loc[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d; if (ny > 0) { nx = -nx; ny = -ny; } var r = lerp(8.5, 2.5, i / n); poly(c, [[p[0] + nx * (r - 1) - dx / d * 2, p[1] + ny * (r - 1) - dy / d * 2], [p[0] + nx * (r + 4), p[1] + ny * (r + 4)], [p[0] + nx * (r - 1) + dx / d * 2, p[1] + ny * (r - 1) + dy / d * 2]], i % 2 ? P.hair[1] : P.hair[0]); }
      if (!head) return;
      var h = loc[0], hn = loc[Math.min(3, n - 1)], an = Math.atan2(h[1] - hn[1], h[0] - hn[0]), ca = Math.cos(an), sa = Math.sin(an);
      function rp(arr) { return arr.map(function (q) { var kk = 1.55; return [h[0] + kk * (q[0] * ca - q[1] * sa), h[1] + kk * (q[0] * sa + q[1] * ca)]; }); }
      var o = (open || 0) * 0.9;
      poly(c, rp([[-6, -6], [8, -5 - o * 6], [14, -3 - o * 9], [13, 0 - o * 4], [-2, 2], [-8, 2]]), P.serp[1]);
      poly(c, rp([[-6, 1], [-2, 2], [12, 3 + o * 6], [10, 6 + o * 6], [-6, 6]]), P.serp[0]);
      if (o > 0.15) { poly(c, rp([[0, 1], [12, -1 - o * 3], [11, 3 + o * 5]]), '#3a0a18'); for (var k = 0; k < 3; k++) { poly(c, rp([[3 + k * 3, -1 - o * k], [4 + k * 3, 2 - o * k], [5 + k * 3, -1 - o * k]]), '#fff4d8'); } }
      c.fillStyle = P.serp[2]; var hl = rp([[0, -5], [6, -5]]); pline(c, hl[0][0], hl[0][1], hl[1][0], hl[1][1], 1);
      var e = rp([[3, -3]])[0]; Z.angryEye(c, e[0] - 1, e[1] - 1, 1, ca < 0);
      var cr = rp([[-4, -6]])[0]; Z.crest(c, cr[0], cr[1], 2.4, an - Math.PI / 2 - 0.5, 3);
      var sc = rp([[-9, -5], [-9, 3]]); c.fillStyle = P.scarf[1]; pline(c, sc[0][0], sc[0][1], sc[1][0], sc[1][1], 2);
    }); }
  Z.serpentDraw = serpentDraw;
  K.reg('serpent', { name: 'SEA SERPENT', rarity: 'epic', beast: 'sea serpent (full change)', foe: 'smuggler',
    idea: 'a PATH THROUGH THE SEA: he becomes a serpent, pours over the rail into the sea, three humps run along BEHIND the ship (the foe watches them pass), the head rears up behind him, hisses, and strikes down over the rail',
    ideaFull: 'NEW BEAT: the bite holds; the coils come over the rail and wrap him three times (squeeze, squeeze, SQUEEZE), then the serpent drags him backwards over the rail into the sea; bubbles; coins float up',
    port: 'medium: body = ~30 round segment sprites following the head\'s past positions; the rail is a separate strip drawn over it (no masks); head 3 frames (closed, open, bite)',
    weak: 'the humps are behind the rail posts and partly hidden at phone size; the pour over the rail draws body over the rail for a few frames' }, function (full) {
    var T = T0({ name: 'SEA SERPENT', rarity: 'epic', foe: 'smuggler', dx: 28, trail: P.serp[2] }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 220, { r: 28 }), POUR = pop + 160, SWIM = POUR + 140, REAR = SWIM + 460, STRIKE = REAR + 200, BITE = STRIKE + 70;
    Z.hide(T, pop - 20, 9000);
    var WRAP = BITE + 80, DRAG = WRAP + 520, UNDER = DRAG + 220, OUT0 = full ? UNDER + 260 : BITE + 160, LEAP = OUT0 + 300, BK = LEAP + 20;
    // the head's path (game time) -> [x, y, layer]  layer 'd' = on the deck (in front of the rail), 's' = in the sea (behind it)
    function hp(g) { var u;
      if (g < POUR) { u = clamp((g - pop) / (POUR - pop), 0, 1); return [HX + 6 + 6 * u, GY - 10 - 44 * eo(u), 'd']; }
      if (g < SWIM) { u = (g - POUR) / (SWIM - POUR); var p = quad([HX + 12, GY - 54], [HX - 10, 50], [HX - 30, 100], u); return [p[0], p[1], 's']; }
      if (g < REAR) { u = (g - SWIM) / (REAR - SWIM); return [lerp(HX - 30, FX0 + 52, u), 92 + 18 * Math.sin(u * Math.PI * 3 - Math.PI / 2) * -1 - 4, 's']; }
      if (g < STRIKE) { u = eo((g - REAR) / (STRIKE - REAR)); return [lerp(FX0 + 52, FX0 + 40, u), lerp(96, 34, u), 's']; }
      if (g < BITE) { u = ei((g - STRIKE) / (BITE - STRIKE)); return [lerp(FX0 + 40, FX0 + 12, u), lerp(34, GY - 44, u), 's']; }
      if (!full || g >= UNDER) { var g2 = full ? g - UNDER + BITE : g; if (g2 < OUT0 - (full ? UNDER - BITE : 0) + 200) { }
        var s0 = full ? UNDER : BITE; u = clamp((g - s0) / (LEAP - s0), 0, 1); if (u < 0.6) { var q = u / 0.6; return [lerp(FX0 + 12, HX + 30, q), 98 - 20 * Math.sin(Math.PI * q * 2), 's']; } q = (u - 0.6) / 0.4; var p2 = quad([HX + 30, 98], [HX + 20, 30], [HX + 6, GY - 30], q); return [p2[0], p2[1], q > 0.55 ? 'd' : 's']; }
      if (g < DRAG) return [FX0 + 12 + (Math.floor(g / 60) & 1), GY - 44, 's'];
      u = ei((g - DRAG) / (UNDER - DRAG)); var p3 = quad([FX0 + 12, GY - 44], [FX0 + 40, 40], [FX0 + 60, 104], u); return [p3[0], p3[1], 's']; }
    var NB = 34, DT = 16;
    function bodyPts(g) { var arr = []; for (var i = 0; i < NB; i++) { var gg = Math.max(pop, g - i * DT); arr.push(hp(gg)); } return arr; }
    var openAt = function (g) { if (g >= REAR && g < STRIKE) return eo((g - REAR) / (STRIKE - REAR)); if (g >= STRIKE && g < BITE) return 1; if (g >= BITE && g < BITE + 60) return 0.2; return 0; };
    c.paint = function (X, g, t, layer) { if (g < pop || g >= BK) return; var pts = bodyPts(g), pal = c.bg ? c.bg(g, t) || 'deck' : 'deck';
      if (layer === 'bg') { var sea = pts.filter(function (p) { return p[2] === 's'; }); if (sea.length > 1) { X.save(); X.beginPath(); X.rect(0, 0, W, 101); X.clip(); serpentDraw(X, sea, pts[0][2] === 's', openAt(g)); X.restore(); Z.railOver(X, pal, 0, W);
          // white water where the body cuts the surface
          sea.forEach(function (p, i) { if (i % 3 === 0 && Math.abs(p[1] - 96) < 4) { X.fillStyle = COL.white; X.fillRect(R(p[0]) - 3, 99, 7, 1); X.fillStyle = '#9FE8FF'; X.fillRect(R(p[0]) - 5, 100, 3, 1); X.fillRect(R(p[0]) + 3, 100, 3, 1); } }); } }
      if (layer === 'front') { var dk = pts.filter(function (p) { return p[2] === 'd'; }); if (dk.length > 1) serpentDraw(X, dk, pts[0][2] === 'd', 0); if (dk.length) Z.shadow(X, dk[dk.length - 1][0], 20, 1); }
      if (full && layer === 'front' && g >= WRAP && g < DRAG + 60) { var b = body(f, g), sq = g < WRAP + 80 ? eo((g - WRAP) / 80) : 1; [[-14, 0], [-2, 1], [10, 2]].forEach(function (cl, j) { if (g < WRAP + j * 90) return; var k = 1 - 0.18 * ((g > WRAP + 180 + j * 110 && g < WRAP + 260 + j * 110) ? 1 : 0); var pts2 = []; for (var a = 0; a <= 14; a++) { var an = a / 14 * Math.PI; pts2.push([b.x + Math.cos(an) * 12 * k, b.y + cl[0] + Math.sin(an) * 4]); } Z.tentacle(X, pts2, 4, 3.5, P.serp); }); }
    };
    c.fx.push({ type: 's5splash', g0: SWIM - 40, x: HX - 26, y: 98, n: 8, seed: 3, life: 500, floor: 100 });
    c.stop(STRIKE - 1, 120); c.shakes.push({ g: REAR + 60, amp: 2, dur: 200, dir: 'x' });
    f.pose = function (g) { if (g >= SWIM + 160 && g < BITE) return { anim: 'hit', tick: 1 + (Math.floor(g / 110) & 1), keep: 1, dx: (Math.floor(g / 50) & 1) ? 1 : 0 }; if (full && g >= BITE && g < UNDER + 300) return { anim: 'hurt_air', tick: 2, keep: 1 }; return null; };
    c.fx.push({ type: 's5marks', g0: BITE, x: FX0 + 2, y: GY - 44, life: 360 });
    if (!full) kill(T, BITE, { dmg: 760, death: 'shatter', stop: 140, shake: 5, col: P.serp[2] });
    else {
      hit(T, BITE, { kb: 0, stop: 90, shake: 3, star: 10 });
      [WRAP + 180, WRAP + 290, WRAP + 400].forEach(function (g0, i) { if (i < 2) hit(T, g0, { kb: 0, stop: 60 + i * 20, shake: 2 + i, star: 0, sparks: 5, num: [6 + i * 6, -8 - i * 6] }); else hit(T, g0, { dmg: 640, size: 3, kb: 0, stop: 140, shake: 6, star: 14, sparks: 10, num: [10, -20] }); });
      Z.carry(f, [{ g0: BITE, g1: DRAG, fn: function () { return { x: f.x, y: GY - 2 }; } }, { g0: DRAG, g1: UNDER, fn: function (u, g) { var h = hp(g); return { x: h[0] - 10, y: h[1] + 40, rot: u * 2 }; } }]);
      Z.gone(f, UNDER - 40); kill(T, UNDER - 40, { dmg: 1100, num: [-40, 34], death: 'lab', stop: 0, shake: 4, star: 0, sparks: 0, launch: [0, 0, 0] });
      c.fx.push({ type: 's5splash', g0: UNDER - 30, x: FX0 + 56, y: 98, n: 12, seed: 9, life: 650, floor: 100, sheet: 22, sw: 18 });
      c.fx.push({ type: 's5coins', g0: UNDER + 120, x0: FX0 + 56, y0: 96, x1: W - 16, y1: 12, n: 6, gap: 40, dur: 420 });
    }
    c.fx.push({ type: 's5splash', g0: LEAP - 160, x: HX + 30, y: 98, n: 8, seed: 5, life: 500, floor: 100 });
    Z.back(T, BK, { x: HX });
    var keys = [120, pop, POUR - 20, POUR + 80, SWIM + 120, SWIM + 300, REAR + 120, STRIKE + 0.5, BITE + 0.3, BITE + 100];
    if (full) keys.push(WRAP + 150, WRAP + 400.5, DRAG + 100, UNDER, UNDER + 200);
    keys.push(LEAP - 100, BK + 100, BK + 380);
    return fin(T, BK + 500, keys, full ? WRAP + 330 : STRIKE + 0.5);
  });
})();
