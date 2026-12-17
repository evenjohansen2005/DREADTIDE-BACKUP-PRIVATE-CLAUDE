/* S5 BEAST FRUITS, part C: ANGLER LURE, SHARK DECK, CHIMERA SHIFT (mythical). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, rng = E.rng, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px;
  var K = window.S5, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin, Z = window.S5B, P = Z.P, OUT = Z.OUT, outlined = Z.outlined, ell = Z.ell, vol = Z.vol, poly = Z.poly, quad = Z.quad, body = Z.body, pose = Z.pose;
  // run-time palettes (a pre-made background image each in the port)
  E.PAL.abyss = { sky: '#04030A', sky2: '#070612', sky3: '#0A0A1C', sea: '#070C1C', seaL: '#101A36', rail: '#0C0806', post: '#140E0A', railL: '#1E1410', under: '#0C0806', deck: '#140E0A', deckL: '#1E1410', deckD: '#0A0604', star: '#2A2A48' };

  /* ================================================================ 9. ANGLER LURE (legendary): the lights go out; only his lure shines */
  function angler(X, x, y, mouth, lure, lit) { var w = 96, h = 80; outlined(X, x - 40, y - h + 2, w, h, function (c) { var cx = 40, by = h - 2, cy = by - 22, m = mouth || 0, i;
      var D = lit ? ['#2a1a20', '#4a2c3a', '#7a4a50'] : P.angler, RIM = '#FFB03C';
      // lower jaw (juts forward, teeth up)
      poly(c, [[cx - 18, cy + 6], [cx + 30, cy + 2 + m * 8], [cx + 34, cy + 10 + m * 8], [cx + 14, by - 2], [cx - 14, by - 2], [cx - 22, cy + 12]], D[0]);
      poly(c, [[cx - 16, cy + 7], [cx + 28, cy + 3 + m * 8], [cx + 30, cy + 7 + m * 8], [cx - 14, cy + 11]], D[1]);
      // the mouth: a dark red cave between the jaws
      if (m > 0.05) poly(c, [[cx - 8, cy + 2], [cx + 30, cy - 4 - m * 22], [cx + 30, cy + 2 + m * 8], [cx - 8, cy + 6]], '#3a0a18');
      Z.teeth(c, cx + 2, cx + 32, cy + 3 + m * 8, 6, 5 + m * 3, -1, '#fff4d8');
      // the head/body lifts with the mouth (upper jaw rotates up)
      var up = m * 18; vol(c, cx - 2, cy - 4 - up * 0.5, 24, 17, D, true);
      poly(c, [[cx - 6, cy - 2 - up * 0.3], [cx + 32, cy - 6 - up * 1.1], [cx + 30, cy - 2 - up * 0.9], [cx - 4, cy + 3 - up * 0.2]], D[0]);
      Z.teeth(c, cx + 4, cx + 32, cy - 5 - up, 6, 6 + m * 4, 1, '#fff4d8');
      // the light of his own lure: an orange rim on the side facing it
      c.fillStyle = RIM; for (i = -12; i <= 6; i++) { var ry = cy - 4 - up * 0.5 + i, rx = Math.sqrt(Math.max(0, 1 - (i / 17) * (i / 17))) * 24; c.fillRect(R(cx - 2 + rx * 0.98), R(ry), 1, 1); }
      Z.angryEye(c, cx + 6, cy - 12 - up * 0.6, 2);
      Z.crest(c, cx - 12, cy - 19 - up * 0.5, 2.4, -Math.PI / 2 - 0.5, 3);
      Z.scarfBand(c, cx - 26, cy - 8, 4, 14);
      poly(c, [[cx - 24, cy], [cx - 36, cy - 8], [cx - 34, cy + 8]], D[1]);
    }); }
  function lureAt(X, sx, sy, lx, ly, g) { var mx = (sx + lx) / 2, my = Math.min(sy, ly) - 16, n = Math.max(20, R(Math.hypot(lx - sx, ly - sy) * 1.3)); for (var i = 0; i <= n; i++) { var p = quad([sx, sy], [mx, my], [lx, ly], i / n); X.fillStyle = OUT; X.fillRect(R(p[0]) - 1, R(p[1]) - 1, 3, 3); } for (i = 0; i <= n; i++) { var p2 = quad([sx, sy], [mx, my], [lx, ly], i / n); X.fillStyle = i / n > 0.6 ? '#C87A30' : '#6a4a90'; X.fillRect(R(p2[0]), R(p2[1]), 1, 1); }
    var pulse = Math.floor(g / 90) & 1; X.fillStyle = '#5a2a10'; disc(X, lx, ly, 12 + pulse, 1); X.fillStyle = '#8a4a18'; disc(X, lx, ly, 8 + pulse, 1); X.fillStyle = '#FFB03C'; disc(X, lx, ly, 4, 1); X.fillStyle = COL.pale; disc(X, lx, ly, 2, 1); X.fillStyle = COL.white; X.fillRect(R(lx) - 1, R(ly) - 1, 1, 1); }
  K.reg('angler', { name: 'ANGLER LURE', rarity: 'legendary', beast: 'anglerfish (full change)', foe: 'smuggler',
    idea: 'a LURE: the lanterns go out, the deck is black, only the glowing bulb on his forehead shines; the foe, dazed, walks toward the light, step by step... and out of the dark the jaws open round it: CHOMP; the lights come back, he is gone, coins spat out',
    ideaFull: 'NEW BEAT: he does not wait: the lure flies off on its line like a fishing cast, hooks the foe at the far rail, and the angler REELS him in, skidding across the deck straight into the jaws',
    port: 'easy: darkness = a pre-made dark palette + the lanterns swapped off; the light pool = 2 round light sprites; angler = 3 mouth frames with an orange rim baked on; line = a dotted chain of 1 px labels',
    weak: 'in the dark the angler\'s body is barely visible on purpose (only rim, teeth, eye); the foe\'s daze is shown only by a slow walk' }, function (full) {
    var T = T0({ name: 'ANGLER LURE', rarity: 'legendary', foe: 'smuggler', dx: full ? 76 : 56, trail: '#FFB03C' }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 220, { r: 28 }), DARK = pop + 60, AX = HX - 4;
    Z.hide(T, pop - 20, 9000);
    var stalk = function (m) { return [AX + 2, GY - 66 - m * 10]; }, home = [AX + 34, GY - 46];
    var WALK0 = DARK + 160, OPEN = full ? DARK + 760 : WALK0 + 720, CHOMP = OPEN + 130, LIGHT = CHOMP + 200, BK = LIGHT + 260;
    var CAST = DARK + 140, HOOK = CAST + 220, REEL = HOOK + 120;
    var stopX = AX + 30;   // where the foe ends up (in the mouth)
    function mouthAt(g) { if (g < OPEN) return 0; if (g < CHOMP) return eo((g - OPEN) / (CHOMP - OPEN - 20)); if (g < CHOMP + 40) return lerp(1, 0, (g - CHOMP) / 40); return 0; }
    function lure(g) { var m = mouthAt(g);
      if (!full) { var sw = Math.sin(g / 140) * 6, back = clamp((g - WALK0) / (OPEN - WALK0), 0, 1); return [lerp(home[0] + 22, home[0] + 8, back) + sw * (1 - back), home[1] + Math.cos(g / 170) * 3 - m * 14]; }
      if (g < CAST) return [home[0] + 22, home[1]]; var b = body(f, g);
      if (g < HOOK) { var p = quad([home[0] + 22, home[1]], [lerp(home[0], b.x, 0.5), 20], [b.x - 2, b.top + 10], ei((g - CAST) / (HOOK - CAST))); return p; }
      if (g < CHOMP) return [b.x - 2, b.top + 10]; return [home[0] + 8, home[1] - m * 14]; }
    if (!full) Z.carry(f, [{ g0: WALK0, g1: CHOMP, hold: 1, fn: function (u, g) { var steps = 6, st = Math.min(steps, Math.floor(u * steps * 1.15)), part = u * steps * 1.15 - st, q = Math.min(1, (st + eo(Math.min(1, part * 2.5))) / steps); return { x: lerp(f.x, stopX, q), y: GY }; } }]);
    else Z.carry(f, [{ g0: REEL, g1: CHOMP - 20, hold: 1, fn: function (u) { return { x: lerp(f.x, stopX, ei(u)), y: GY - 6 * Math.sin(Math.PI * u), rot: -0.4 * u }; } }]);
    Z.gone(f, CHOMP);
    f.pose = function (g) { if (g >= WALK0 && g < CHOMP) { if (full && g >= REEL) return { anim: 'hurt_air', tick: 2, keep: 1 }; if (full) return { anim: 'hit', tick: 1, keep: 1 }; return { anim: 'walkin', tick: Math.floor(g / 110) & 3, keep: 1 }; } return null; };
    T.bgAt(DARK, LIGHT, 'abyss');
    c.lit = function (g) { if (g < DARK) return [1, 1, 1]; if (g < LIGHT) return [0, 0, 0]; var a = g - LIGHT; return [a > 0 ? 1 : 0, a > 80 ? 1 : 0, a > 160 ? 1 : 0]; };
    c.moon = function (g) { if (g >= DARK && g < LIGHT) return { hide: 1 }; return null; };
    c.paint = function (X, g, t, layer) { if (g < pop || g >= BK) return; var dk = g >= DARK && g < LIGHT;
      if (layer === 'back' && dk) { var l = lure(g); ell(X, l[0], GY + 2, 34, 6, '#2e1c10'); ell(X, l[0], GY + 2, 24, 4, '#4a2e16'); ell(X, l[0], GY + 2, 13, 2, '#6a4220'); }
      if (layer === 'front') { var m = mouthAt(g); angler(X, AX, GY, m, null, !dk); var s = stalk(m), l2 = lure(g); lureAt(X, s[0], s[1], l2[0], l2[1], g);
        if (!full && dk && g >= WALK0 && g < OPEN) { var b = body(f, g); X.fillStyle = '#FFB03C'; for (var i = 0; i < 6; i++) { var an = g / 90 + i; X.fillRect(R(b.x + Math.cos(an) * (2 + i)), R(b.top - 6 + Math.sin(an) * (1 + i * 0.5)), 1, 1); } }
        if (full && g >= HOOK && g < CHOMP) { var b2 = body(f, g); X.fillStyle = COL.pale; X.fillRect(R(b2.x - 2), R(b2.top + 10), 2, 2); } }
      // the foe is lit by the lure: an orange outline in the dark (a pool of light), drawn as his silhouette rim
    };
    c.dim = function (g) { return 0; };
    c.stop(OPEN + 40, 140);    // the jaws hang open: a beat of silence
    if (full) { c.fx.push({ type: 'star', g0: HOOK, x: FX0 - 2, y: GY - 45, L: 8, col: '#FFB03C', life: 100 }); c.stop(HOOK, 60); c.fx.push({ type: 'dust', g0: REEL + 40, x: FX0 - 20, y: GY, n: 6, dir: 1, seed: 4, life: 400 }); c.fx.push({ type: 'speed', g0: REEL, x0: AX + 40, x1: FX0 + 20, y0: GY - 50, y1: GY - 10, n: 6, seed: 3, life: CHOMP - REEL, dir: -1 }); }
    kill(T, CHOMP, { dmg: full ? 3200 : 2400, death: 'lab', star: 0, sparks: 0, stop: 180, shake: 7, size: 4, num: [-30, -30], launch: [0, 0, 0] });
    c.fx.push({ type: 's5marks', g0: CHOMP, x: AX + 30, y: GY - 30, life: 300 });
    c.fx.push({ type: 's5coins', g0: LIGHT + 60, x0: AX + 34, y0: GY - 30, x1: W - 16, y1: 12, n: 7, gap: 40, dur: 420 });
    c.lanternFront = false;
    Z.back(T, BK, { x: HX });
    var keys = [100, pop, DARK + 60];
    if (full) keys.push(CAST + 120, HOOK + 0.5, REEL + 80, REEL + 200); else keys.push(WALK0 + 200, WALK0 + 450, OPEN - 40);
    keys.push(OPEN + 60, CHOMP - 10, CHOMP + 0.5, CHOMP + 120, LIGHT + 100, BK + 120, BK + 380);
    return fin(T, BK + 480, keys, full ? REEL + 120 : OPEN + 100);
  });

  /* ================================================================ 10. SHARK DECK (epic): the deck becomes water; only his fin shows */
  function finAt(X, x, y, h, flip) { var w = R(h * 0.9); outlined(X, x - w, y - h - 2, 2 * w + 2, h + 4, function (c) { var cx = w, by = h + 2, s = flip ? -1 : 1;
      poly(c, [[cx - s * w * 0.8, by], [cx + s * w * 0.2, 0], [cx + s * w * 0.35, h * 0.28], [cx + s * w * 0.55, h * 0.2], [cx + s * w * 0.6, h * 0.5], [cx + s * w * 0.85, h * 0.5], [cx + s * w, by]], P.hair[0]);
      poly(c, [[cx - s * w * 0.6, by - 1], [cx + s * w * 0.15, 2], [cx + s * w * 0.3, h * 0.35], [cx - s * w * 0.1, by - 1]], P.hair[1]);
      c.fillStyle = P.hair[2]; c.fillRect(R(cx + s * w * 0.05), 4, 1, R(h * 0.4)); }, { flip: false }); }
  function shark(X, x, y, ang, mouth) { var S = 44; outlined(X, x - S, y - S, 2 * S, 2 * S, function (c) { var cx = S, cy = S, ca = Math.cos(ang), sa = Math.sin(ang), m = mouth || 0;
      function rp(a) { return a.map(function (q) { return [cx + q[0] * ca - q[1] * sa, cy + q[0] * sa + q[1] * ca]; }); }
      poly(c, rp([[-26, -2], [-38, -12], [-34, 0], [-38, 10], [-26, 3]]), P.shark[0]);
      poly(c, rp([[-28, -4], [-6, -10], [14, -9], [26, -4 - m * 6], [30, 0 - m * 4], [20, 2], [-28, 4]]), P.shark[1]);
      poly(c, rp([[-26, 2], [20, 2], [28, 4 + m * 8], [10, 9], [-10, 8]]), P.belly[1]);
      poly(c, rp([[-20, -6], [0, -9], [12, -8], [-4, -6]]), P.shark[2]);
      if (m > 0.1) { poly(c, rp([[12, 0], [30, -2 - m * 4], [28, 4 + m * 8]]), '#3a0a18'); for (var k = 0; k < 4; k++) { poly(c, rp([[16 + k * 3, -1 - m * k * 0.6], [17 + k * 3, 2], [18 + k * 3, -1 - m * k * 0.6]]), '#fff4d8'); poly(c, rp([[15 + k * 3, 3 + m * 6], [16 + k * 3, 0 + m * 4], [17 + k * 3, 3 + m * 6]]), '#fff4d8'); } }
      // the dorsal fin is his hair
      var fb = rp([[-10, -8], [2, -24], [4, -16], [8, -21], [10, -9]]); poly(c, fb, P.hair[0]); poly(c, rp([[-7, -8], [2, -22], [3, -10]]), P.hair[1]);
      poly(c, rp([[0, 5], [-8, 14], [6, 7]]), P.shark[0]);
      var e = rp([[16, -5]])[0]; Z.angryEye(c, e[0] - 1, e[1] - 1, 1, ca < 0);
      var sc = rp([[6, -8], [6, 6]]); c.fillStyle = P.scarf[1]; pline(c, sc[0][0], sc[0][1], sc[1][0], sc[1][1], 2); c.fillStyle = P.scarf[2]; pline(c, sc[0][0] - 1, sc[0][1], sc[1][0] - 1, sc[1][1], 1);
      c.fillStyle = P.shark[0]; for (k = 0; k < 3; k++) { var gl = rp([[4 - k * 3, -3], [4 - k * 3, 2]]); pline(c, gl[0][0], gl[0][1], gl[1][0], gl[1][1], 1); }
    }); }
  Z.shark = shark;
  K.reg('shark', { name: 'SHARK DECK', rarity: 'epic', beast: 'shark (full change)', foe: 'bruiser',
    idea: 'SUSPENSE: he dives head-first INTO the planks as if the deck were water; only a fin (his hair) cuts through the boards, splinters spraying, behind the foe, in front of him, round again... it stops and sinks. Silence. The shark erupts from under his feet',
    ideaFull: 'NEW BEAT: the eruption only throws him up: the shark dives back in, the fin races to where he will land, and it breaches a second time to catch him in the air',
    port: 'easy: fin = 1 sprite moved along the deck with splinter particles; the deck seam = a dark strip that grows and heals; shark = 1 sprite (2 mouth frames) rotated',
    weak: 'the fin behind the foe is half hidden by him (on purpose, but at phone size it is a flicker); the eruption is fast (150 ms) and a still can catch the shark mid-plank' }, function (full) {
    var T = T0({ name: 'SHARK DECK', rarity: 'epic', foe: 'bruiser', dx: 34, trail: P.hair[1] }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 200, { r: 28 }), DIVE = pop + 140, CIRC = DIVE + 40, STOP = CIRC + 640, SINK = STOP + 140, ERUPT = SINK + 120, GONE = ERUPT + 260;
    Z.hide(T, pop - 20, 9000);
    var FALL = ERUPT + 420, BRE2 = FALL - 40, BK = (full ? BRE2 + 300 : GONE + 220);
    // fin path: from the dive spot, behind the foe (smaller, back layer), round in front (bigger), back toward the hero, then to a stop under the foe
    function finP(g) { var u = clamp((g - CIRC) / (STOP - CIRC), 0, 1), a;
      if (u < 0.3) { a = u / 0.3; return { x: lerp(HX + 20, FX0 + 34, a), y: GY - 4, h: 15, back: 1, fl: false }; }
      if (u < 0.45) { a = (u - 0.3) / 0.15; return { x: FX0 + 34 + 10 * Math.sin(a * Math.PI), y: lerp(GY - 4, GY + 6, a), h: lerp(15, 21, a), back: a < 0.5 ? 1 : 0, fl: true }; }
      if (u < 0.8) { a = (u - 0.45) / 0.35; return { x: lerp(FX0 + 34, FX0 - 44, a), y: GY + 6, h: 21, back: 0, fl: true }; }
      a = (u - 0.8) / 0.2; return { x: lerp(FX0 - 44, FX0 - 2, eo(a)), y: GY + 6 - 3 * a, h: 21, back: 0, fl: false }; }
    function finFull(g) { if (g < FALL - 300) return null; var u = clamp((g - (GONE)) / (BRE2 - GONE), 0, 1); return { x: lerp(FX0 - 20, FX0 + 24, eo(u)), y: GY + 5, h: 21, back: 0, fl: false }; }
    // the shark itself: the dive, the eruption, the second breach
    function sharkP(g) { var a;
      if (g >= pop && g < DIVE + 60) { a = clamp((g - pop) / (DIVE + 60 - pop), 0, 1); return { x: lerp(HX + 4, HX + 26, a), y: lerp(GY - 36, GY + 26, ei(a)) - 14 * Math.sin(Math.PI * a), an: lerp(-0.4, 1.35, a), m: 0 }; }
      if (g >= ERUPT && g < GONE) { a = (g - ERUPT) / (GONE - ERUPT); return { x: FX0 - 2 + 10 * a, y: GY + 30 - 110 * Math.sin(Math.PI * a * 0.9), an: lerp(-1.4, 1.2, a), m: a < 0.5 ? 1 : 0.3 }; }
      if (full && g >= BRE2 && g < BRE2 + 260) { a = (g - BRE2) / 260; return { x: FX0 + 24 + 30 * a, y: GY + 30 - 100 * Math.sin(Math.PI * a), an: lerp(-1.2, 1.3, a), m: a < 0.45 ? 1 : 0.2 }; }
      return null; }
    function splinters(X, x, y, g, n) { var rr = rng(Math.floor(g / 40) * 7 + R(x)); for (var i = 0; i < n; i++) { var dx = -4 - rr() * 14, dy = -rr() * 8; X.fillStyle = OUT; X.fillRect(R(x + dx) - 1, R(y + dy) - 1, 3, 3); X.fillStyle = i & 1 ? COL.woodL : '#B07A44'; X.fillRect(R(x + dx), R(y + dy), 2, 1); } }
    c.paint = function (X, g, t, layer) {
      var fp = (g >= CIRC && g < SINK) ? finP(g) : (full ? (g >= GONE + 40 && g < BRE2 ? finFull(g) : null) : null);
      if (fp) { var hh = g >= STOP && g < SINK ? fp.h * (1 - (g - STOP) / (SINK - STOP)) : fp.h; if (hh > 1 && (layer === 'back' || layer === 'front') && ((layer === 'back') === !!fp.back)) {
          // the cut in the planks: a dark seam left behind (heals after 300 ms)
          for (var k = 1; k <= 8; k++) { var q = (fp && g - k * 30 > CIRC) ? (g >= CIRC && g < SINK ? finP(g - k * 30) : fp) : null; if (!q) continue; X.fillStyle = '#1a0e08'; X.fillRect(R(q.x) - 3, R(q.y), 7, 1); }
          finAt(X, fp.x, fp.y, R(hh), fp.fl); splinters(X, fp.x + (fp.fl ? 8 : -2), fp.y, g, 5); X.fillStyle = '#1a0e08'; X.fillRect(R(fp.x) - 8, R(fp.y), 16, 2); } }
      if (layer === 'front') { var sp = sharkP(g); if (sp) { X.save(); if (g < DIVE + 60) { X.beginPath(); X.rect(0, 0, W, GY + 2); X.clip(); } else { X.beginPath(); X.rect(0, 0, W, GY + 3); X.clip(); } shark(X, sp.x, sp.y, sp.an, sp.m); X.restore(); }
        if ((g >= ERUPT - 20 && g < ERUPT + 120) || (full && g >= BRE2 - 20 && g < BRE2 + 120)) { var hx = g < ERUPT + 120 ? FX0 - 2 : FX0 + 24; X.fillStyle = OUT; X.fillRect(hx - 13, GY + 1, 27, 4); X.fillStyle = '#0a0604'; X.fillRect(hx - 12, GY + 2, 25, 2); } }
    };
    c.fx.push({ type: 'debris', g0: DIVE, x: HX + 24, y: GY, n: 12, seed: 3, spd: [100, 220], ang: [-2.8, -0.4], grav: 800, life: 500, cols: [COL.wood, COL.woodL, '#B07A44'], size: 2 });
    f.pose = function (g) { if (g >= CIRC + 100 && g < ERUPT) return { anim: 'hit', tick: 1 + (Math.floor(g / 140) & 1), keep: 1, dx: (Math.floor(g / 160) & 1) ? 2 : -1 }; return null; };
    c.stop(SINK + 10, 160);   // the fin is gone: silence
    c.fx.push({ type: 'crack', g0: ERUPT - 40, x: FX0, n: 6, r: 26, seed: 8, life: 800 });
    c.fx.push({ type: 'debris', g0: ERUPT, x: FX0, y: GY, n: 18, seed: 5, spd: [140, 320], ang: [-2.6, -0.5], grav: 800, life: 650, cols: [COL.wood, COL.woodL, COL.woodD], size: 2 });
    c.shakes.push({ g: ERUPT, amp: 5, dur: 200, dir: 'xy' });
    if (!full) kill(T, ERUPT + 40, { dmg: 1400, death: 'star', launch: [120, -560, 10], stop: 150, shake: 5, size: 3 });
    else {
      hit(T, ERUPT + 40, { kb: 0, stop: 110, shake: 4, star: 12, sparks: 10 });
      Z.carry(f, [{ g0: ERUPT + 40, g1: FALL + 200, fn: function (u, g) { var a = (g - ERUPT - 40) / (FALL + 200 - ERUPT - 40); return { x: lerp(f.x, f.x + 22, a), y: GY - 120 * Math.sin(Math.PI * Math.min(1, a * 1.05)) + 4, rot: a * 7 }; } }]);
      f.pose = (function (fp0) { return function (g) { if (g >= ERUPT + 40 && g < BRE2 + 60) return { anim: 'tumble', tick: Math.floor(g / 50) & 3, keep: 1 }; return fp0(g); }; })(f.pose);
      c.fx.push({ type: 'debris', g0: BRE2, x: FX0 + 24, y: GY, n: 14, seed: 6, spd: [140, 300], ang: [-2.6, -0.5], grav: 800, life: 600, cols: [COL.wood, COL.woodL], size: 2 });
      c.fx.push({ type: 's5marks', g0: BRE2 + 90, x: FX0 + 30, y: GY - 60, life: 300 });
      kill(T, BRE2 + 90, { dmg: 2600, death: 'shatter', stop: 170, shake: 7, size: 4 });
    }
    // back: the fin runs home and the bite opens on the hero
    Z.back(T, BK, { x: HX });
    var keys = [100, pop + 40, DIVE + 20, CIRC + 120, CIRC + 250, CIRC + 400, STOP - 40, SINK + 0.5, ERUPT + 20, ERUPT + 40.5, ERUPT + 140];
    if (full) keys.push(GONE + 120, BRE2 + 60, BRE2 + 90.5, BRE2 + 200); else keys.push(GONE + 60);
    keys.push(BK + 120, BK + 380);
    return fin(T, BK + 480, keys, full ? BRE2 + 80 : ERUPT + 80);
  });

  /* ================================================================ 11. CHIMERA SHIFT (MYTHICAL): three beasts in one combo, a bite between each */
  K.reg('chimera', { name: 'CHIMERA SHIFT', rarity: 'mythical', beast: 'crab -> storm bird -> whale (chained changes)', foe: 'fencer',
    idea: 'THE FORMS CHAIN: its own cut-in (three beast shapes slam onto black, claw, wing, fluke, then his eye); the crab scuttles in and claw-launches him, THE BITE mid-air, the storm bird dives on him while he is still up',
    ideaFull: 'NEW BEAT: a third form: as he falls the bird bites into a WHALE above him; it lands on him with the whole sea; the scene turns to the deep for the impact',
    port: 'medium: everything is the other items\' sprites (crab, bird, whale) + the bite; the cut-in = 3 silhouette sprites + the hero bust; the deep = a pre-made palette',
    weak: 'it is a remix of three other items (by design: the master of the lane); the crab phase is short (330 ms) and small next to the bird and whale' }, function (full) {
    var T = T0({ name: 'CHIMERA SHIFT', rarity: 'mythical', foe: 'fencer', dx: 34, trail: P.hair[1], noShout: 1 }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var CI = 40; c.stop(CI, 760, 'cutin');
    c.cutins.push({ g: CI, text: 'CHIMERA SHIFT!', textCol: '#FF8070', col: '#FF8070', ty: 118 * 5, tx: 640, al: 'center', size: 80, draw: function (L, age, dur, ix, PP) {
      L.fillStyle = OUT; L.fillRect(0, 0, W, H); var sh = [[0, 'claw'], [150, 'wing'], [300, 'fluke']];
      sh.forEach(function (s, i) { var a = age - s[0]; if (a < 0) return; var sl = a < 70 ? R(lerp(-40, 0, eo(a / 70))) : 0, cx = 46 + i * 82 + (i === 1 ? 0 : 0), cy = 62 + sl;
        L.fillStyle = '#5A0A18'; E.disc(L, cx, 62, 34, 1);
        if (s[1] === 'claw') { Z.crab(L, cx - 16, cy + 30, { open: 0.8 }); }
        if (s[1] === 'wing') Z.bird(L, cx, cy, 1, 'fly');
        if (s[1] === 'fluke') Z.whale(L, cx + 10, cy + 26, 0.62, 0.8, { tail: 1 }); });
      if (age > 440) { var q = eo((age - 440) / 120); L.fillStyle = '#FF2E63'; L.fillRect(0, 98, R(W * q), 3); L.fillRect(W - R(W * q), 104, R(W * q), 1); }
      if (age > 470 && PP) { var by2 = R(lerp(150, 52, eo(Math.min(1, (age - 470) / 90)))); L.fillStyle = '#FF8070'; L.fillRect(98, by2 - 2, 60, 60); L.fillStyle = OUT; L.fillRect(100, by2, 56, 56); PP.draw(L, E.hero, 100, by2, { size: 'bust', k: 2 }); } } });
    // CRAB in, claw launch
    var pop = Z.change(T, CI + 10, 120, { r: 26, stop: 40 }), CLAW = pop + 250, B1 = CLAW + 70, BIRD = B1 + 115, TOP = BIRD + 120, DIVE = TOP + 80, HIT = DIVE + 70;
    Z.hide(T, pop - 20, 9000);
    var B2 = HIT + 30, WHL = B2 + 115, LAND = WHL + 150, END = full ? LAND : HIT;
    function crx(g) { return lerp(HX + 4, FX0 - 60, eo(clamp((g - pop) / (CLAW - pop - 40), 0, 1))); }
    Z.carry(f, [{ g0: CLAW, g1: HIT, fn: function (u, g) { var a = (g - CLAW) / (HIT - CLAW); return { x: f.x + 6 * a, y: GY - 80 * Math.sin(Math.PI * Math.min(1, a * 0.62)), rot: a * 4 }; } }].concat(full ? [{ g0: HIT, g1: LAND, hold: 1, fn: function (u, g) { return { x: f.x + 6, y: lerp(GY - 66, GY, ei(clamp((g - HIT) / (LAND - HIT - 20), 0, 1))), rot: 0 }; } }] : []));
    f.pose = function (g) { if (g >= CLAW && g < (full ? LAND : HIT)) return { anim: g < HIT ? 'tumble' : 'hurt_air', tick: g < HIT ? Math.floor(g / 50) & 3 : 2, keep: 1 }; return null; };
    var top = [FX0 - 36, 24];
    function bp(g) { if (g < TOP) { var u = (g - BIRD) / (TOP - BIRD); return { x: lerp(FX0 - 46, top[0], eo(u)), y: lerp(GY - 60, top[1], eo(u)), w: Math.sin(g / 30), m: 'fly' }; }
      var b = body(f, HIT), an = Math.atan2(b.y - top[1], b.x - top[0]); if (g < HIT) { var q = ei((g - DIVE) / (HIT - DIVE)); if (g < DIVE) return { x: top[0], y: top[1], w: 1, m: 'fly' }; return { x: lerp(top[0], b.x - 6, q), y: lerp(top[1], b.y - 6, q), m: 'dive', an: an }; }
      var u2 = clamp((g - HIT) / 300, 0, 1); return { x: lerp(b.x - 6, HX + 10, eo(u2)), y: lerp(b.y - 6, GY - 44, eo(u2)) - 30 * Math.sin(Math.PI * u2), w: Math.sin(g / 30), m: 'fly' }; }
    T.bgAt(CI, CI + 1, 'void'); T.bgAt(BIRD, HIT + 200, 'void'); if (full) T.bgAt(WHL, LAND + 420, 'tide');
    c.paint = function (X, g, t, layer) {
      if (g >= pop && g < B1 + 50) { if (layer === 'back') Z.shadow(X, crx(g) + 2, 50, 1); if (layer === 'front') { var op = g < CLAW ? eo(clamp((g - pop) / (CLAW - pop - 30), 0, 1)) : 0.1; Z.crab(X, crx(g), GY, { open: op, step: g < CLAW - 40 ? g / 35 : 0 }); } }
      var birdEnd = full ? B2 + 60 : HIT + 300;
      if (g >= BIRD - 20 && g < birdEnd) { var b = bp(g); if (layer === 'front') { if (b.m === 'dive') { X.fillStyle = P.gold[1]; pline(X, top[0], top[1], b.x - 10, b.y - 8, 3); } Z.bird(X, b.x, b.y, b.w, b.m, b.an); } }
      if (full && g >= WHL - 20 && g < LAND + 460) { var wy = g < LAND ? lerp(-20, GY + 2, ei((g - WHL) / (LAND - WHL))) : GY + 3, sq = g >= LAND && g < LAND + 70; if (layer === 'front') Z.whale(X, FX0 - 2, wy, sq ? 1.16 : 1, sq ? 0.74 : 1, {}); if (layer === 'back' && g < LAND) Z.shadow(X, FX0 - 2, R(20 + 70 * ei((g - WHL) / (LAND - WHL))), 2); }
      if (full && layer === 'back' && g >= LAND && g < LAND + 600) { var a = g - LAND, hgt = 14 * Math.sin(Math.PI * clamp(a / 380, 0, 1)); if (hgt > 0.5) for (var x = 0; x < W; x++) { var tp = R(100 - hgt - 3 * Math.sin(x * 0.13 + a * 0.02)); X.fillStyle = OUT; X.fillRect(x, tp - 1, 1, 1); X.fillStyle = '#2FA4C8'; X.fillRect(x, tp, 1, 106 - tp); X.fillStyle = '#9FE8FF'; X.fillRect(x, tp, 1, 1); } }
    };
    c.fx.push({ type: 'star', g0: CLAW, x: FX0 - 8, y: GY - 30, L: 12, col: COL.white, life: 100 }); hit(T, CLAW, { kb: 0, stop: 80, shake: 3, star: 0, sparks: 10 });
    c.fx.push({ type: 's5bite', g0: B1, x: FX0 - 46, y: GY - 50, r: 26, close: 70, hold: 30, open: 90, life: 200 }); Z.popFx(c, B1 + 90, FX0 - 46, GY - 50, null, 16);
    c.fx.push({ type: 'gather', g0: TOP, x: top[0], y: top[1], r: 30, n: 18, seed: 9, life: DIVE - TOP, cols: [P.gold[1], COL.white, '#FF8070'] }); c.stop(DIVE - 1, 80);
    c.fx.push({ type: 'bolt', g0: HIT - 6, x: FX0, y: GY - 60, top: 0, seed: 5, life: 160, col: COL.white, deep: P.gold[1], w: 4 });
    if (!full) { c.flashes.push({ g0: HIT, dur: 34, kind: 'invert', col: '#FF2E63' }); kill(T, HIT, { dmg: 9999, death: 'shatter', stop: 200, shake: 8, size: 4, col: '#FF8070', count: 1, countFrom: 1000 }); c.fx.push({ type: 'crack', g0: HIT, x: FX0, n: 8, r: 40, seed: 3, life: 900, glow: '#FF2E63' }); Z.back(T, HIT + 300, { x: HX + 10 }); T.pose(HIT + 700, 1e9, function (g) { return B.hop(g, HIT + 700, 200, HX + 10, HX, 10); }); }
    else {
      hit(T, HIT, { kb: 0, stop: 110, shake: 5, star: 14, sparks: 12, sparkCols: [P.gold[1], COL.white] });
      c.fx.push({ type: 's5bite', g0: B2, x: FX0 - 10, y: 40, r: 30, close: 70, hold: 30, open: 90, life: 200 }); Z.popFx(c, B2 + 90, FX0 - 10, 40, null, 20); c.stop(WHL - 1, 120);
      c.flashes.push({ g0: LAND, dur: 50, kind: 'invert', col: '#FF2E63' });
      Z.gone(f, LAND); c.fx.push({ type: 'debris', g0: LAND, x: FX0, y: GY - 10, n: 20, seed: 12, spd: [140, 320], ang: [-2.9, -0.2], grav: 800, life: 700, cols: [COL.wood, COL.woodL, '#FF8070'], size: 2 });
      kill(T, LAND, { dmg: 99999, death: 'lab', launch: [0, 0, 0], stop: 220, shake: 9, size: 4, col: '#FF8070', count: 1, countFrom: 10000, num: [0, -44] });
      c.fx.push({ type: 's5splash', g0: LAND, x: FX0 - 50, y: GY, n: 10, seed: 3, life: 600, sheet: 26, sw: 20 }); c.fx.push({ type: 's5splash', g0: LAND, x: FX0 + 46, y: GY, n: 10, seed: 4, life: 600, sheet: 26, sw: 20 });
      c.fx.push({ type: 'crack', g0: LAND, x: FX0, n: 9, r: 56, seed: 6, life: 900, glow: '#FF2E63' });
      Z.back(T, LAND + 460, { x: FX0 - 2 }); T.pose(LAND + 860, 1e9, function (g) { return B.hop(g, LAND + 860, 280, FX0 - 2, HX, 20); });
    }
    var keys = [CI + 0.12, CI + 0.3, CI + 0.5, CI + 0.75, pop + 60, CLAW - 20, CLAW + 0.5, B1 + 60, BIRD + 60, TOP + 40, DIVE + 30, HIT + 0.3, HIT + 0.8, HIT + 150];
    if (full) keys.push(B2 + 60, WHL + 60, LAND - 20, LAND + 0.4, LAND + 0.9, LAND + 200, LAND + 700, LAND + 1100); else keys.push(HIT + 450, HIT + 800);
    return fin(T, full ? LAND + 1200 : HIT + 950, keys, full ? WHL + 100 : CI + 0.75);
  });
  /* ================================================================ 12. INK SQUID (epic): the ink turns the world to paper and ink; only he keeps his colour */
  function squid(X, x, y, ang, pulse, ph) { var S = 40; outlined(X, x - S, y - S, 2 * S, 2 * S, function (c) { var cx = S, cy = S, ca = Math.cos(ang), sa = Math.sin(ang), pu = pulse || 0;
      function rp(a) { return a.map(function (q) { return [cx + q[0] * ca - q[1] * sa, cy + q[0] * sa + q[1] * ca]; }); }
      // trailing arms (behind, -x), wavy
      for (var k = 0; k < 5; k++) { var pts = []; for (var i = 0; i <= 8; i++) { var u = i / 8; pts.push([-8 - u * 24, (k - 2) * 2.4 + Math.sin(u * 5 + (ph || 0) + k) * 3 * u]); } var q = rp(pts); Z.tube(c, q, function (u) { return lerp(2.2, 0.8, u); }, P.kraken, { noLight: 1 }); }
      poly(c, rp([[-10, -7 - pu * 2], [12, -6 - pu * 2], [24, 0], [12, 6 + pu * 2], [-10, 7 + pu * 2]]), P.kraken[0]);
      poly(c, rp([[-9, -6 - pu * 2], [12, -5 - pu * 2], [22, -1], [-9, 0]]), P.kraken[1]); poly(c, rp([[-6, -5], [10, -4], [16, -2], [-6, -2]]), P.kraken[2]);
      // fins at the tip are his crest; scarf round the "neck"
      var t1 = rp([[18, -3]])[0]; Z.crest(c, t1[0], t1[1], 1.8, ang - Math.PI / 2 - 0.6, 3); var t2 = rp([[18, 3]])[0]; Z.crest(c, t2[0], t2[1], 1.8, ang + Math.PI / 2 + 0.6, 3);
      var sc = rp([[-9, -7], [-9, 7]]); c.fillStyle = P.scarf[1]; pline(c, sc[0][0], sc[0][1], sc[1][0], sc[1][1], 2);
      var e = rp([[6, -3]])[0]; Z.eye(c, e[0] - 1, e[1] - 1, 2, 1);
    }); }
  K.reg('squid', { name: 'INK SQUID', rarity: 'epic', beast: 'squid (full change)', foe: 'fencer',
    idea: 'THE WORLD AS A DRAWING: he becomes a squid, swells, and squirts one burst of ink that turns the whole screen to paper and ink (slow motion); in the drawing only HE keeps his colour, darting through the foe in three lashes; colour comes back and the foe falls apart',
    ideaFull: 'NEW BEAT: the ink does not dry: a second paper frame, and the ink he squirted draws itself into a GIANT squid behind the foe, which closes its arms round him',
    port: 'easy-medium: the paper frame = a pale background + pre-made ink silhouettes of the few frames used (rule 12); the squid = 1 sprite + 2 swell frames; the giant = one big ink sprite with 3 arm frames',
    weak: 'the dart is fast even in slow motion; the paper frame is a known trick from the dojo (overkill), here it is the skill itself, not a rare finish' }, function (full) {
    var T = T0({ name: 'INK SQUID', rarity: 'epic', foe: 'fencer', dx: 40, trail: P.kraken[1] }, full), c = T.c, f = T.f, FX0 = f.x + 6;
    var pop = Z.change(T, 0, 200, { r: 26 }), SWELL = pop + 30, SQ = SWELL + 220, P0 = SQ + 110, P1 = P0 + 200, L1 = P1 + 10;
    Z.hide(T, pop - 20, 9000);
    var Q0 = P1 + 260, Q1 = Q0 + 220, END = full ? Q1 : P1;
    c.slow(P0, P1 - P0, 0.3); if (full) c.slow(Q0, Q1 - Q0, 0.4);
    function sq(g) { if (g < P0) return { x: HX + 2, y: GY - 26, an: 0, pu: g >= SWELL && g < SQ ? eo((g - SWELL) / (SQ - SWELL)) : 0 };
      if (g < P1) { var u = (g - P0) / (P1 - P0), wp = [[HX + 2, GY - 26], [FX0 - 16, GY - 48], [FX0 + 18, GY - 18], [FX0 + 40, GY - 46]], k = Math.min(2, Math.floor(u * 3)), uu = u * 3 - k; return { x: lerp(wp[k][0], wp[k + 1][0], eo(uu)), y: lerp(wp[k][1], wp[k + 1][1], eo(uu)), an: Math.atan2(wp[k + 1][1] - wp[k][1], wp[k + 1][0] - wp[k][0]), pu: 0 }; }
      var u2 = clamp((g - P1) / 300, 0, 1); return { x: lerp(FX0 + 40, HX + 4, eo(u2)), y: lerp(GY - 46, GY - 26, eo(u2)) - 24 * Math.sin(Math.PI * u2), an: Math.PI * (u2 < 0.5 ? 1 : 0), pu: 0 }; }
    c.flashes.push({ g0: P0, dur: c.realOf(P1) - c.realOf(P0), kind: 'invert', col: '#E8DCC0' });
    if (full) c.flashes.push({ g0: Q0, dur: c.realOf(Q1) - c.realOf(Q0), kind: 'invert', col: '#E8DCC0' });
    var lashes = [P0 + 60, P0 + 125, P0 + 190];
    c.paint = function (X, g, t, layer) { if (g < pop) return; var s2 = sq(g), paper = (g >= P0 && g < P1) || (full && g >= Q0 && g < Q1);
      if (layer === 'front' && !paper && g < P1 + 320 && !(full && g >= P1 + 300)) squid(X, s2.x, s2.y, s2.an, s2.pu, g / 60);
      if (layer === 'front' && g >= SQ && g < P0 + 1) { var a = g - SQ, r = eo(a / (P0 - SQ)) * 200, rr = rng(5); X.fillStyle = '#140C1C'; for (var i = 0; i < 14; i++) { var an = rr() * 6.28, d = r * (0.3 + rr() * 0.7); E.disc(X, s2.x + 20 + Math.cos(an) * d, s2.y + Math.sin(an) * d * 0.6, 4 + r * 0.12 * rr(), 1); } }
      if (layer === 'top' && paper) {
        if (g < P1) { lashes.forEach(function (lg, i) { if (g < lg) return; var q = clamp((g - lg) / 30, 0, 1), y0 = GY - 54 + i * 14, x0 = FX0 - 22, x1 = FX0 + 22; X.fillStyle = P.kraken[0]; pline(X, x0, y0 + 7, lerp(x0, x1, q), lerp(y0 + 7, y0 - 3, q), 5); X.fillStyle = P.kraken[2]; pline(X, x0, y0 + 6, lerp(x0, x1, q), lerp(y0 + 6, y0 - 4, q), 2); });
          var rs = rng(11); X.fillStyle = '#140C1C'; for (var k = 0; k < 9; k++) { var sx = rs() * W, sy = rs() * 60 + 10; E.disc(X, sx, sy, 1 + rs() * 3, 1); pline(X, sx, sy, sx + (rs() - 0.5) * 20, sy + rs() * 8, 1); } }
        if (full && g >= Q0 && g < Q1) { var gu = eo((g - Q0) / (Q1 - Q0)); X.fillStyle = '#140C1C'; ell(X, FX0 + 30, GY - 78, 26, 30, '#140C1C'); poly(X, [[FX0 + 8, GY - 100], [FX0 + 30, GY - 140], [FX0 + 52, GY - 100]], '#140C1C'); X.fillStyle = '#E8DCC0'; X.fillRect(FX0 + 16, GY - 86, 8, 6); X.fillRect(FX0 + 36, GY - 86, 8, 6); X.fillStyle = '#140C1C'; X.fillRect(FX0 + 19, GY - 85, 3, 4); X.fillRect(FX0 + 39, GY - 85, 3, 4);
          for (var j = 0; j < 4; j++) { var side = j < 2 ? -1 : 1, lv = j % 2, pts = [], ang0 = side < 0 ? Math.PI * 0.75 : Math.PI * 0.25; for (var n = 0; n <= 10; n++) { var u = n / 10, cl = lerp(1.6, 0.2, gu) * side; pts.push([FX0 + 30 + side * 10 + Math.cos(ang0 - cl * u * 1.4) * u * 70 * side * side, GY - 56 + lv * 12 + Math.sin(u * 3 + gu * 4) * 6 * u + (1 - gu) * -20 * u]); } Z.tube(X, pts, function (u) { return lerp(5, 1.5, u); }, ['#140C1C', '#140C1C', '#140C1C'], { noLight: 1 }); } }
        squid(X, s2.x, s2.y, s2.an, 0, g / 40); }
    };
    lashes.forEach(function (lg) { hit(T, lg, { kb: 2, stop: 0, shake: 1, star: 0, sparks: 0, white: 0 }); });
    c.fx.push({ type: 'parts', g0: SQ, x: HX + 20, y: GY - 26, n: 16, seed: 3, spd: [120, 260], ang: [-0.8, 0.8], grav: 100, life: 300, cols: ['#140C1C', '#3A3040'], size: 2 });
    var KG = full ? Q1 : L1;
    if (full) { hit(T, L1, { kb: 0, stop: 80, shake: 3, star: 10, sparks: 8, sparkCols: ['#140C1C', '#3A3040'] }); }
    kill(T, KG, { dmg: full ? 2200 : 900, death: 'shatter', stop: 160, shake: 6, size: full ? 4 : 3, col: '#3A3040', sparkCols: ['#140C1C', '#3A3040', COL.pale] });
    c.fx.push({ type: 'crack', g0: KG, x: FX0, n: 6, r: 30, seed: 4, life: 800 });
    var BK = KG + 320; Z.back(T, BK, { x: HX + 4 });
    var keys = [100, pop + 40, SWELL + 150, SQ + 60, P0 + 20, P0 + 80, P0 + 140, P0 + 195, L1 + 0.5, L1 + 120];
    if (full) keys.push(Q0 + 40, Q0 + 120, Q1 - 20, Q1 + 0.5, Q1 + 150);
    keys.push(BK + 120, BK + 380);
    return fin(T, BK + 480, keys, full ? Q1 - 30 : P0 + 140);
  });
})();
