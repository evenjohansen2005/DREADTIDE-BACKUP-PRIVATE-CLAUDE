/* S6 ULTIMATES, items 10-11: SPLASH PAGE (the game turns into a comic page), BUTTON BASH (the HUD's own buttons are the weapon). */
(function () {
  'use strict';
  var E = DJ, K = window.S6, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px;
  var T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;
  var MY = '#FF2E63', MYD = '#5A0A18', MYL = '#FFC0D0', PAGE = '#F4ECD8';
  function heroP(X, p) { if (!p || p.hide) return; E.fig(X, p.h || E.hero, { anim: p.anim, tick: p.tick, x: p.x, y: p.y === undefined ? GY : p.y, flip: p.flip, trail: p.trail || MY, sx: p.sx, sy: p.sy, rot: p.rot, nw: p.nw === undefined ? 0 : p.nw }); }
  function frameBox(X, x, y, w, h, fill) { X.fillStyle = COL.ink; X.fillRect(x - 2, y - 2, w + 4, h + 4); if (fill) { X.fillStyle = fill; X.fillRect(x, y, w, h); } }
  /* a jagged comic burst (white, ink edge) */
  function burst(X, x, y, rx, ry, n, col) { var pts = []; for (var i = 0; i < n * 2; i++) { var a = i / (n * 2) * Math.PI * 2, r = i & 1 ? 0.62 : 1; pts.push([x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]); }
    [[COL.ink, 2], [col || COL.white, 0]].forEach(function (L) { X.fillStyle = L[0]; for (var yy = R(y - ry - 3); yy <= R(y + ry + 3); yy++) { var xs = []; for (var k = 0; k < pts.length; k++) { var A = pts[k], Bp = pts[(k + 1) % pts.length]; if ((A[1] <= yy && Bp[1] > yy) || (Bp[1] <= yy && A[1] > yy)) xs.push(A[0] + (yy - A[1]) / (Bp[1] - A[1]) * (Bp[0] - A[0])); } xs.sort(function (p, q) { return p - q; }); for (k = 0; k + 1 < xs.length; k += 2) { var x0 = R(xs[k]) - L[1], x1 = R(xs[k + 1]) + L[1]; X.fillRect(x0, yy, Math.max(1, x1 - x0), 1); } } }); }
  function speedLines(X, cx0, cy0, n, seed, col) { var rr = rng(seed); X.fillStyle = col || COL.ink; for (var i = 0; i < n; i++) { var a = rr() * Math.PI * 2, r0 = 50 + rr() * 30, r1 = 200; pline(X, cx0 + Math.cos(a) * r0, cy0 + Math.sin(a) * r0 * 0.7, cx0 + Math.cos(a) * r1, cy0 + Math.sin(a) * r1 * 0.7, i % 3 === 0 ? 2 : 1); } }

  /* ================================================================ 10. SPLASH PAGE (the screen becomes a comic page) */
  K.reg('comic', { name: 'SPLASH PAGE', rarity: 'mythical', foe: 'cadet',
    idea: 'the cut-in is a COMIC PAGE: three panels slam down one after another (his eyes, the foe sweating, the blade an inch from him); then the hero bursts out of his panel and the hit is a full splash panel: ink border round the whole screen, speed lines, the number inside a jagged burst',
    ideaFull: 'NEW BEAT: the first hit throws the foe into a panel GUTTER that drops between them; he smashes through the panel wall into the next panel, the hero follows through the hole and ends it there',
    port: 'easy: panels are image labels (bust, foe bust, a 2x crop image), gutters are white rects with ink edges, the burst is one image, speed lines one image per frame (2 frames), gutter pieces x 6',
    weak: 'panel C is a 2x crop of the live frame (mixed pixel size by design); the burst has no lettering (by design: no words in the fight)' }, function (full) {
    var T = T0({ name: 'SPLASH PAGE', rarity: 'mythical', foe: 'cadet', trail: MY, noShout: 1, sword: 1 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 200, CIMS = 900, D0 = 220, HIT1 = 290, GUT = 360, SMASH = 470, D2 = 520, HIT2 = 600, SPL = full ? HIT2 : HIT1, OFF0 = SPL + 360, GX = 174;
    c.stop(CI, CIMS, 'cutin'); c.cutins.push({ g: CI, text: 'SPLASH PAGE!', tx: 260, ty: 640, size: 64, slide: false, textCol: MY, draw: function (L, age, dur) {
            L.fillStyle = PAGE; L.fillRect(0, 0, W, H);
      var A = age > 0, Bv = age > 180, Cv = age > 360, sl = function (a0) { return R(Math.max(0, 1 - (age - a0) / 80) * -10); };
      if (A) { frameBox(L, 6, 6 + sl(0), 90, 132, '#FFE0A0'); L.save(); L.beginPath(); L.rect(6, 6, 90, 132); L.clip(); speedLines(L, 51, 60, 30, 3, '#E8A040'); var bc = K.blank('ci10', 84, 84), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 3); L.drawImage(bc, 9, 20 + sl(0)); L.restore(); }
      if (Bv) { frameBox(L, 102, 6 + sl(180), 148, 60, '#C8D8F0'); L.save(); L.beginPath(); L.rect(102, 6, 148, 60); L.clip(); var fc = K.blank('ci10b', 56, 56), fg = fc.getContext('2d'); window.PEOPLE.draw(fg, f.h, 0, 0, { size: 'bust', k: 2 }); L.drawImage(fc, 150, 8 + sl(180)); L.fillStyle = '#9FE8FF'; disc(L, 200, 22, 3, 1); L.fillRect(199, 16, 3, 4); L.fillStyle = COL.ink; L.fillRect(218, 14, 4, 22); L.fillRect(218, 40, 4, 4); L.restore(); }
      if (Cv) { frameBox(L, 102, 72 + sl(360), 148, 66); L.save(); L.beginPath(); L.rect(102, 72, 148, 66); L.clip(); L.drawImage(SV(), 84, 88, 74, 33, 102, 72 + sl(360), 148, 66); L.restore(); }
      if (age > dur - 100) { var q = ei((age - dur + 100) / 100); L.fillStyle = PAGE; L.fillRect(0, 0, W, R(H * q)); } } });
    var SVc = null; function SV() { if (!SVc) { SVc = document.createElement('canvas'); SVc.width = W; SVc.height = H; } return SVc; }
    /* keep a copy of the clean frame for panel C (taken each frame before the cut-in) */
    T.pose(0, CI, function (g) { return { anim: 'crouch', tick: 3, x: HX - 3 * eo(g / CI), sx: 1.06, sy: 0.94 }; });
    c.fx.push({ type: 'glint', g0: 130, x: HX - 12, y: GY - 56, life: 90 });
    T.pose(CI, HIT1 + 1, function (g) { return g < D0 ? { anim: 'crouch', tick: 3, x: HX - 3 } : g < HIT1 - 30 ? { anim: 'dash', tick: 0, x: lerp(HX - 3, cx - 26, eo((g - D0) / (HIT1 - 30 - D0))), sx: 1.35, sy: 0.88, smear: 1 } : E.swing2(g, HIT1 - 50, { kind: 'a', ant: 20, str: 30, lunge: 10, x: cx - 26 }); });
    T.pose(HIT1, full ? D2 : 1e9, function (g) { var a = g - HIT1; return a < 300 || full ? { anim: 'flurry_a', tick: 2, x: cx - 26 + 10 } : (a < 520 ? B.hop(g, HIT1 + 300, 220, cx - 16, HX, 12) : { anim: 'victory', tick: Math.min(5, Math.floor((a - 520) / 60)), x: HX }); });
    c.fx.push({ type: 'arc', g0: HIT1 - 14, x: cx - 6, y: GY - 40, r: 32, a0: 1.2, a1: -2.2, th: 7, life: 160, col: COL.white, edge: COL.ink, deep: COL.ink });
    if (!full) { kill(T, HIT1, { dmg: 9999, death: 'split', stop: 300, shake: 7, size: 4, col: COL.white, num: [-2, 4], count: 260, countFrom: 3000 }); }
    else {
      hit(T, HIT1, { kb: 0, stop: 90, shake: 4, star: 12, col: COL.white });
      T.own(HIT1 + 1, 1e9, function (X, g) { var x, y, an = 'tumble';
        if (g < SMASH) { var q = (g - HIT1) / (SMASH - HIT1); x = lerp(f.x, GX - 6, ei(q)); y = GY - 10 - 20 * Math.sin(q * Math.PI); } else if (g < HIT2) { var q2 = (g - SMASH) / (HIT2 - SMASH); x = lerp(GX + 4, GX + 30, eo(q2)); y = GY - 16 + 10 * q2; an = 'hurt_air'; } else return;
        E.fig(X, f.h, { anim: an, tick: Math.floor(g / 40) & 3, x: x, y: y, flip: true }); });
      T.pose(D2, 1e9, function (g) { var a = g - D2; if (a < HIT2 - D2 - 30) return { anim: 'dash', tick: 0, x: lerp(cx - 16, GX + 4, eo(a / (HIT2 - D2 - 30))), sx: 1.35, sy: 0.88, smear: 1 }; var b2 = g - HIT2; if (b2 < 320) return E.swing2(g, HIT2 - 40, { kind: 'd', ant: 10, str: 30, lunge: 4, x: GX + 6 }); if (b2 < 540) return B.hop(g, HIT2 + 320, 220, GX + 6, HX, 16); return { anim: 'victory', tick: Math.min(5, Math.floor((b2 - 540) / 60)), x: HX }; });
      c.stop(SMASH, 120); c.shakes.push({ g: SMASH, amp: 5, dur: 200, dir: 'xy' });
      c.nums.push({ g0: HIT2, x: GX + 28, y: GY - 70, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 260, from: 3000, to: 9999 }); c.kills.push(HIT2);
      c.stop(HIT2, 300); c.shakes.push({ g: HIT2, amp: 7, dur: 300, dir: 'xy' });
      c.fx.push({ type: 'shards', g0: HIT2, life: 760, blocks: E.shatterBlocks(f.h, 'hit', 1, true, GX + 30, GY - 6, GX + 20, GY - 36, 9, 1.2) });
    }
    var IX = full ? GX + 30 : f.x - 6, IY = GY - 34;
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return;
      if (g < CI) { SV().getContext('2d').drawImage(X.canvas, 0, 0); }
      /* the gutter (full): drops in, the foe smashes through it */
      if (full && g >= GUT && g < OFF0) { var dy = R(lerp(-H, 0, eo(clamp((g - GUT) / 70, 0, 1)))); if (g >= SMASH) { var a = (g - SMASH) / 1000, rr = rng(3); for (var i = 0; i < 7; i++) { var py = i * 22, hole = py > 60 && py < 120; var vx = hole ? 80 + rr() * 80 : 0, vy = hole ? -60 + rr() * 60 : 0; if (!hole) { frameBox(X, GX, py, 6, 20, COL.white); continue; } X.save(); X.translate(R(GX + 3 + vx * a), R(py + 10 + vy * a + 500 * a * a)); X.rotate(a * 6 * (i & 1 ? 1 : -1)); frameBox(X, -3, -10, 6, 20, COL.white); X.restore(); } }
        else frameBox(X, GX, dy, 6, H, COL.white); }
      /* the splash panel: ink border round the whole screen, speed lines, the burst behind the number */
      if (g >= SPL && g < OFF0) { var u = clamp((g - SPL) / 60, 0, 1), bw = R(6 * u); speedLines(X, IX, IY, 34, Math.floor(g / 50), COL.ink); X.fillStyle = COL.ink; X.fillRect(0, 0, W, bw); X.fillRect(0, H - bw, W, bw); X.fillRect(0, 0, bw, H); X.fillRect(W - bw, 0, bw, H); X.fillStyle = COL.white; X.fillRect(bw, bw, W - 2 * bw, 1); X.fillRect(bw, H - bw - 1, W - 2 * bw, 1); X.fillRect(bw, bw, 1, H - 2 * bw); X.fillRect(W - bw - 1, bw, 1, H - 2 * bw);
        burst(X, full ? GX + 28 : f.x - 2, GY - 76, 34 * eo(u) + 1, 16 * eo(u) + 1, 9, '#FFE070'); heroP(X, c.hero(g)); } };
    c.nums.forEach(function (n) { n.y = GY - 80; });
    var keys = [100, CI + 0.1, CI + 0.3, CI + 0.5, CI + 0.8, D0 + 40, HIT1, HIT1 + 0.5, HIT1 + 200, OFF0 + 100, OFF0 + 400];
    if (full) keys = [100, CI + 0.3, CI + 0.8, HIT1, GUT + 40, SMASH - 20, SMASH, SMASH + 60, D2 + 40, HIT2, HIT2 + 0.6, HIT2 + 200, OFF0 + 100, OFF0 + 500];
    return fin(T, OFF0 + 900, keys, full ? SMASH + 60 : HIT1 + 0.6);
  });

  /* ================================================================ 11. BUTTON BASH (the HUD's own skill buttons drop on him like crates) */
  function tileCanvas(i, g, c) { var cv = K.blank('tc' + i, 17, 17), x = cv.getContext('2d'); x.translate(-K.TILE.x[i] + 1, -K.TILE.y + 1); K.tile(x, i, i === 3 ? -1 : g, c); return cv; }
  K.reg('bash', { name: 'BUTTON BASH', rarity: 'mythical', foe: 'bruiser',
    idea: 'the HUD itself is the weapon: the four skill buttons pop out of their slots one after another, grow as they fly into the world and drop on the foe like crates (fist, blade, fruit), and the last one, the pink ultimate button at 3x, flattens him; they all fly back into their slots',
    ideaFull: 'NEW BEAT: the hero jumps up, rips the goal plate off the top of the screen, rides it down like a board onto the foe, and the plate flies back up reading SHIP 7/10',
    port: 'easy: the HUD buttons are already image labels: move + whole-number scale them; empty slot images; the goal plate is one label (its text swapped)',
    weak: 'the 3x ultimate button has big pixels next to 1x art (intended, but mixed scale); the stack of buttons hides most of the foe for ~300 ms' }, function (full) {
    var T = T0({ name: 'BUTTON BASH', rarity: 'mythical', foe: 'bruiser', trail: MY, noShout: 1, gcols: [COL.pale, MY, COL.gold] }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 200, POP = [240, 330, 420, 520], LAND = [320, 410, 500, 640], SC = [2, 2, 2, 3], BACK = 900, RET = 1020, J0 = 1000, RIDE = 1160, SLAM = 1300, UPP = 1420;
    c.stop(CI, 600, 'cutin'); c.cutins.push({ g: CI, text: 'BUTTON BASH!', tx: 640, ty: 640, size: 112, slide: false, textCol: '#FF8070', draw: function (L, age) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); for (var i = 0; i < 4; i++) { var cv = tileCanvas(i, 1000, c), on = age > i * 110, k = i === 3 ? 6 : 3, x = [22, 70, 118, 166][i], y = i === 3 ? 6 : 40; if (!on) continue; L.drawImage(cv, 0, 0, 17, 17, x, y + R(Math.max(0, 1 - (age - i * 110) / 60) * -20), 17 * k, 17 * k); } var bc = K.blank('ci11', 56, 56), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 2); if (age > 380) L.drawImage(bc, 172, 18); } });
    T.charge(0, CI);
    T.pose(CI, 1e9, function (g) { var a = g - CI, cue = POP.filter(function (p) { return g >= p; }).length; return { anim: cue && g < BACK ? 'cast' : 'palm', tick: cue && g < BACK ? 3 + (cue & 1) * 2 : 2, x: HX, sx: POP.some(function (p) { return g >= p && g < p + 40; }) ? 1.1 : 1 }; });
    /* a tile's flight: from its slot, up in an arc, grows, drops onto the foe's head (stacked) */
    var stackY = [GY - 58, GY - 58 - 34, GY - 58 - 68, GY - 58 - 8];
    function tpos(i, g) { var x0 = K.TILE.x[i] + 7, y0 = K.TILE.y + 7, x1 = f.x + 2, k = SC[i], yLand = i === 3 ? GY - 22 : stackY[i] + 17 * k / 2 + 2;
      if (g < POP[i]) return { x: x0, y: y0, k: 1, home: 1 };
      if (g < LAND[i]) { var q = (g - POP[i]) / (LAND[i] - POP[i]); return { x: lerp(x0, x1, q), y: lerp(y0, yLand, q) - Math.sin(q * Math.PI) * 70 - (i === 3 ? 30 * Math.sin(q * Math.PI) : 0), k: q < 0.35 ? 1 : k, rot: 0 }; }
      if (g < BACK) { var sq = i === 3 ? clamp((g - LAND[3]) / 60, 0, 1) : 0; return { x: x1 + (i < 3 && g >= LAND[3] ? (i - 1) * 30 * eo(clamp((g - LAND[3]) / 200, 0, 1)) : 0), y: (i < 3 && g >= LAND[3] ? lerp(yLand, GY - 12, eo(clamp((g - LAND[3]) / 200, 0, 1))) : yLand), k: k }; }
      if (g < RET) { var q2 = eo((g - BACK) / (RET - BACK)); return { x: lerp(x1 + (i < 3 ? (i - 1) * 30 : 0), x0, q2), y: lerp(i < 3 ? GY - 12 : yLand, y0, q2) - Math.sin(q2 * Math.PI) * 30, k: q2 > 0.6 ? 1 : k }; }
      return { x: x0, y: y0, k: 1, home: 1 }; }
    function squash(g) { if (g < LAND[0]) return 1; var n = LAND.filter(function (l) { return g >= l; }).length; if (n < 4) return 1 - 0.06 * n; return g < BACK ? 0.4 : lerp(0.4, 1, eo(clamp((g - BACK) / 160, 0, 1))); }
    T.own(LAND[0], full ? 1e9 : RET + 400, function (X, g) { var sy = squash(g); if (full && g >= SLAM) { if (g >= SLAM + 300) return; sy = 0.3; } E.fig(X, f.h, { anim: g >= LAND[3] ? 'hit' : 'hit', tick: 1, x: f.x, y: GY, flip: true, sx: sy < 0.5 ? 1.3 : 1, sy: sy }); });
    LAND.forEach(function (g, i) { c.stop(g, i === 3 ? 240 : 60); c.shakes.push({ g: g, amp: i === 3 ? 8 : 3, dur: i === 3 ? 300 : 120, dir: 'xy' }); c.fx.push({ type: 'star', g0: g, x: f.x - 6, y: (i === 3 ? GY - 26 : stackY[i] + 16), L: i === 3 ? 16 : 8, col: i === 3 ? MYL : COL.pale, life: 110 }); c.fx.push({ type: 'dust', g0: g, x: f.x - 6, y: GY, n: 5 + i * 2, dir: i & 1 ? 1 : -1, seed: g, life: 320 }); });
    if (!full) { c.nums.push({ g0: LAND[3], x: f.x + 52, y: GY - 60, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 260, from: 3000, to: 9999 }); c.kills.push(LAND[3]); c.fx.push({ type: 'puff', g0: RET + 200, x: f.x - 6, y: GY - 10, n: 10, r: 18, seed: 5, life: 420 }); T.coins(RET + 220, f.x - 6, GY - 10, 9, { gap: 36, per: 60 }); }
    else {
      c.nums.push({ g0: LAND[3], x: f.x + 52, y: GY - 60, v: '5000', s: 3, col: COL.pale, shade: MY, life: 500 });
      T.pose(J0, 1e9, function (g) { if (g < RIDE) { var q = (g - J0) / (RIDE - J0); return { anim: 'jump', tick: 0, x: lerp(HX, 128, eo(q)), y: lerp(GY, 24, eo(q)) }; } if (g < SLAM) { var q2 = (g - RIDE) / (SLAM - RIDE); return { anim: 'land', tick: 0, x: lerp(128, f.x - 6, q2), y: lerp(24, GY - 14, ei(q2)) - 2 }; } var a = g - SLAM; if (a < 200) return { anim: 'land', tick: a < 60 ? 0 : 2, x: f.x - 6, y: GY - 14 + (a < 60 ? 2 : 0) }; if (a < 420) return B.hop(g, SLAM + 200, 220, f.x - 6, HX, 20, GY - 14); return { anim: 'victory', tick: Math.min(5, Math.floor((a - 420) / 60)), x: HX }; });
      c.stop(RIDE, 120); c.stop(SLAM, 260); c.shakes.push({ g: SLAM, amp: 9, dur: 360, dir: 'xy' }); B.boom(c, SLAM, f.x - 6, GY - 6, { cols: [MY, MYL], r: 44 }); c.fx.push({ type: 'crack', g0: SLAM, x: f.x - 6, y: GY, n: 8, seed: 5, life: 900 });
      c.nums.push({ g0: SLAM, x: f.x - 6, y: GY - 74, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 300, from: 1000, to: 9999 }); c.kills.push(SLAM); c.fx.push({ type: 'puff', g0: SLAM + 300, x: f.x - 6, y: GY - 10, n: 10, r: 18, seed: 5, life: 420 }); T.coins(SLAM + 320, f.x - 6, GY - 10, 10, { gap: 34, per: 60 });
      c.goal = function (g) { return g >= UPP + 160 ? 'SHIP 7/10' : 'SHIP 6/10'; }; c.fx.push({ type: 'ring', g0: UPP + 160, x: 128, y: 10, r0: 4, r1: 44, th: 2, col: COL.gold, col2: COL.pale, life: 360 });
    }
    /* the plate's flight (full): ripped off the top, ridden down, flies back */
    function plate(g) { if (!full || g < RIDE) return { x: 0, y: 0, home: 1 }; if (g < SLAM) { var q = (g - RIDE) / (SLAM - RIDE); return { x: R(lerp(0, f.x - 6 - 128, q)), y: R(lerp(0, GY - 14 - 10, ei(q))) }; } if (g < UPP) return { x: f.x - 6 - 128, y: GY - 24 }; if (g < UPP + 160) { var q2 = eo((g - UPP) / 160); return { x: R(lerp(f.x - 6 - 128, 0, q2)), y: R(lerp(GY - 24, 0, q2)) }; } return { x: 0, y: 0, home: 1 }; }
    c.hudAt = function (X, g, t) { var pl = plate(g); if (pl.home) K.hud(c, X, g, t, { only: 'top' }); else { K.hud(c, X, g, t, { only: 'top' }); X.fillStyle = COL.ink; X.fillRect(91, 2, 74, 17); X.fillStyle = '#0A0E20'; X.fillRect(93, 4, 70, 13); X.save(); X.beginPath(); X.rect(91 + pl.x, 2 + pl.y, 74, 17); X.clip(); X.translate(pl.x, pl.y); K.hud(c, X, g, t, { only: 'top' }); X.restore(); }
      for (var i = 0; i < 4; i++) { var p = tpos(i, g); var x0 = K.TILE.x[i], y0 = K.TILE.y; if (p.home) { X.save(); K.tile(X, i, i === 3 && g >= POP[3] ? g : -1, c); X.restore(); } else { X.fillStyle = COL.ink; X.fillRect(x0 - 1, y0 - 1, 17, 17); X.fillStyle = '#0A0E20'; X.fillRect(x0, y0, 15, 15); } } };
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return; for (var i = 0; i < 4; i++) { var p = tpos(i, g); if (p.home) continue; var cv = tileCanvas(i, g, c), k = p.k, w = 17 * k; X.drawImage(cv, 0, 0, 17, 17, R(p.x - w / 2), R(p.y - w / 2), w, w); }
      if (full && g >= J0 && g < SLAM + 420) heroP(X, c.hero(g)); };
    var keys = [100, CI + 0.5, POP[0] + 40, LAND[0], POP[1] + 40, LAND[1], LAND[2], POP[3] + 60, LAND[3], LAND[3] + 0.6, BACK + 60, RET + 60, RET + 300];
    if (full) keys = [100, CI + 0.5, LAND[0], LAND[2], LAND[3] + 0.6, BACK + 60, J0 + 80, RIDE + 0.5, RIDE + 80, SLAM, SLAM + 0.6, UPP + 80, UPP + 200, UPP + 600];
    var hr = c.hero; if (full) c.hero = function (g) { return g >= J0 && g < SLAM + 420 ? { hide: 1, anim: 'idle', tick: 0, x: HX } : hr(g); }; if (full) { var hr2 = hr; c.paint = (function (p0) { return function (X, g, t, layer, ox, oy) { if (layer === 'top' && g >= J0 && g < SLAM + 420) { p0(X, g, t, layer, ox, oy); heroP(X, hr2(g)); return; } p0(X, g, t, layer, ox, oy); }; })(c.paint); }
    return fin(T, full ? UPP + 900 : RET + 900, keys, full ? RIDE + 80 : LAND[3] + 0.6);
  });
})();
