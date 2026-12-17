/* S4 STRANGE FRUITS, part C: FOLDING PAGE, LOADED PIP, BACKSPRING (mythical), SEAM RIPPER (mythical). Each: short + full form. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, rng = E.rng, dith = E.dith;
  var K = window.S4, T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;
  function vict(T, g0, x) { T.pose(g0, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - g0) / 60)), x: x === undefined ? HX : x }; }); }
  function idleAt(T, g0, g1, x) { T.pose(g0, g1, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x }; }); }
  var TMP = null; function tmp() { if (!TMP) { TMP = document.createElement('canvas'); TMP.width = W; TMP.height = H; } return TMP; }

  /* ================================================================ 9. FOLDING PAGE (legendary: paper; the world turns to a paper day) */
  var PAPER = '#FFF8E8', PAPD = '#D8C8A8', PAPL = '#FFFFFF', CRE = '#B8A684';
  function sheet(X, x, y, w, h, flapT) { x = R(x); y = R(y); w = Math.max(2, R(w)); h = Math.max(2, R(h)); var x0 = x - (w >> 1), y0 = y - h, fo = flapT !== undefined, b0 = fo ? y0 + (h >> 1) : y0, bh = fo ? h - (h >> 1) : h;
    X.fillStyle = COL.ink; X.fillRect(x0 - 1, b0 - 1, w + 2, bh + 2); X.fillStyle = PAPER; X.fillRect(x0, b0, w, bh); X.fillStyle = PAPD; X.fillRect(x0 + w - 2, b0, 2, bh); X.fillRect(x0, y0 + h - 2, w, 2);
    X.fillStyle = CRE; if (w > 8) X.fillRect(x0 + (w >> 1), b0, 1, bh); if (h > 8 && !fo) X.fillRect(x0, y0 + (h >> 1), w, 1); X.fillStyle = PAPL; X.fillRect(x0, b0, w, 1);
    if (flapT !== undefined) { var hh = h >> 1, fh = Math.max(1, R(hh * Math.abs(Math.cos(flapT * Math.PI)))), back = flapT > 0.5, mid = y0 + hh;
      if (!back) { X.fillStyle = COL.ink; X.fillRect(x0 - 1, mid - fh - 1, w + 2, fh + 1); X.fillStyle = PAPER; X.fillRect(x0, mid - fh, w, fh); X.fillStyle = PAPL; X.fillRect(x0, mid - fh, w, 1); }
      else { X.fillStyle = COL.ink; X.fillRect(x0 - 1, mid, w + 2, fh + 1); X.fillStyle = PAPD; X.fillRect(x0, mid, w, fh); X.fillStyle = CRE; X.fillRect(x0, mid + fh - 1, w, 1); } } }
  function crane(X, x, y, s, flap) { x = R(x); y = R(y); var w = flap ? -3 : 3;
    var body = [[-6, 0], [0, -2], [6, 0], [0, 2]], wingL = [[-1, -1], [-5, -6 + w], [1, -1]], neck = [[4, -1], [8, -7], [9, -7], [6, 0]];
    [body, wingL, neck].forEach(function (pts) { var P = pts.map(function (p) { return [x + p[0] * s, y + p[1] * s]; }); X.fillStyle = COL.ink; for (var i = 0; i < P.length; i++) pline(X, P[i][0], P[i][1], P[(i + 1) % P.length][0], P[(i + 1) % P.length][1], 2 + (s > 1 ? 1 : 0)); fillTri(X, P, PAPER); }); X.fillStyle = COL.red; px(X, x + 9 * s, y - 7 * s, s, s); }
  function fillTri(X, P, col) { var minY = 1e9, maxY = -1e9; P.forEach(function (p) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }); X.fillStyle = col; for (var y = Math.ceil(minY); y <= maxY; y++) { var xs = []; for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) X.fillRect(R(xs[i]), y, Math.max(1, R(xs[i + 1] - xs[i])), 1); } }
  K.reg('page', { name: 'FOLDING PAGE', rarity: 'legendary', foe: 'recruit',
    idea: 'the foe is folded away like a letter: a sheet unfolds in three snaps, wraps him (his boots stick out), then folds in half, in half, in half, until he is a square the size of a coin that becomes a paper crane and flies off',
    ideaFull: 'NEW BEAT: the hero claps and the WHOLE PICTURE folds in half on the square (the right half swings over the left, its paper back shows), slams, unfolds, and a crane as tall as the foe bursts out',
    port: 'medium: sheet sprites at each fold size, a flap frame per fold; the screen fold = two big image labels (left/right half) with the right one scaled in X and a pre-made paper-back image (no masks)',
    weak: 'the screen fold scales a snapshot non-uniformly (stretched pixels for 120 ms); the crane is a simple 3-piece drawing' }, function (full) {
    var T = T0({ name: 'FOLDING PAGE', rarity: 'legendary', foe: 'recruit', trail: COL.pale, gcols: [COL.pale, PAPER, CRE] }, full), c = T.c, f = T.f, cx = T.cx, CH = 200, WRAP = 380, F = [470, 570, 660, 740], SQ = 800;
    var sizes = [[34, 62], [34, 31], [17, 31], [17, 15], [9, 8]];
    T.charge(0, CH); T.palm(CH, 520);
    T.bgAt(WRAP, full ? 1300 : SQ + 200, 's4paper');
    function sz(g) { var k = F.filter(function (p) { return g >= p + 60; }).length; return sizes[k]; }
    function flapAt(g) { for (var i = 0; i < F.length; i++) if (g >= F[i] && g < F[i] + 60) return (g - F[i]) / 60; return undefined; }
    c.fx.push({ type: 's4fn', g0: 140, life: SQ - 140, fn: function (X, g) {
      if (g < CH) { sheet(X, HX + 18, GY - 30, 6, 6); return; }
      if (g < WRAP) { var q = (g - CH) / (WRAP - CH), st = q < 0.33 ? [8, 8] : q < 0.66 ? [16, 16] : [32, 32]; sheet(X, lerp(HX + 18, cx, eo(q)), lerp(GY - 26, GY - 14, q) - Math.sin(Math.PI * q) * 16, st[0], st[1]); return; }
      var s = sz(g), fl = flapAt(g), cur = fl !== undefined ? sizes[F.filter(function (p) { return g >= p + 60; }).length] : s;
      if (g < F[0] + 60) T.foe(X, g, { anim: 'idle', tick: 0, x: f.x, y: GY, clipY: [124, 131] });
      sheet(X, cx + 2, GY - 1 - (g < F[0] + 60 ? 6 : 0), cur[0], cur[1], fl);
      if (g < F[0] && (Math.floor(g / 60) & 1)) { X.fillStyle = CRE; pline(X, cx - 8, GY - 40, cx + 6, GY - 30, 1); pline(X, cx - 4, GY - 20, cx + 10, GY - 26, 1); } } });
    T.own(WRAP, 5000, function () {});
    F.forEach(function (p, i) { hit(T, p + 60, { kb: 0, stop: 40 + i * 15, star: 6 - i, sparks: 3, col: PAPL, sy: 14 - i * 6 }); c.fx.push({ type: 'ring', g0: p + 60, x: cx + 2, y: GY - 12 + i * 4, r0: 4, r1: 20 - i * 3, th: 1, col: PAPL, life: 140 }); });
    if (!full) {
      kill(T, SQ, { dmg: 1900, death: 'sink', noFx: 1, stop: 140, shake: 3, star: 0, sparks: 0, num: [-6, 8] });
      c.fx.push({ type: 's4fn', g0: SQ, life: 600, fn: function (X, g, a) { var q = a / 600; crane(X, cx + 2 + 120 * ei(q), GY - 4 - 110 * eo(q) + Math.sin(a / 40) * 2, 1, Math.floor(a / 70) & 1); } });
      T.coins(SQ + 60, cx + 2, GY - 6, 5, { gap: 50 });
      vict(T, SQ + 100);
      return fin(T, 1500, [100, CH + 40, 300, WRAP + 20, F[0] + 30, F[1] + 30, F[2] + 30, F[3] + 30, SQ, SQ + 0.5, 1000, 1200, 1400], F[0] + 30);
    }
    var CL = 860, FO = 900, SL = 1020, UN = 1140, BURST = 1260;
    c.fx.push({ type: 's4fn', g0: SQ, life: FO - SQ + 120, fn: function (X, g) { sheet(X, cx + 2, GY - 1, 9, 8); } });
    T.pose(SQ, FO, function (g) { return g < CL ? { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX } : { anim: 'cast', tick: g < CL + 40 ? 3 : 5, x: HX, sx: g < CL + 40 ? 1.08 : 1 }; });
    var X0 = cx + 44; function theta(g) { if (g < FO) return 0; if (g < SL) return Math.PI * ei((g - FO) / (SL - FO)); if (g < SL + 120) return Math.PI; if (g < UN + 120) return Math.PI * (1 - eo((g - SL - 120) / (UN + 120 - SL - 120))); return 0; }
    c.stop(SL, 120);
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return; var th = theta(g); if (th <= 0) return;
      var cv = tmp(), tg = cv.getContext('2d'); tg.imageSmoothingEnabled = false; tg.clearRect(0, 0, W, H); tg.drawImage(X.canvas, 0, 0); var wR = W - X0, cs = Math.cos(th), pw = Math.max(1, R(Math.abs(cs) * wR));
      X.fillStyle = '#0A0614'; X.fillRect(X0, 0, wR, H);
      if (cs > 0) X.drawImage(cv, X0, 0, wR, H, X0, 0, pw, H);
      else { X.fillStyle = COL.ink; X.fillRect(X0 - pw - 1, 0, pw + 2, H); X.fillStyle = PAPER; X.fillRect(X0 - pw, 0, pw, H); X.fillStyle = PAPD; X.fillRect(X0 - pw, 0, Math.max(1, R(pw * 0.15)), H); X.fillStyle = CRE; for (var k = 1; k < 4; k++) X.fillRect(X0 - R(pw * k / 4), 0, 1, H); X.fillRect(X0 - pw, H >> 1, pw, 1); }
      X.fillStyle = COL.white; X.fillRect(X0, 0, 1, H); };
    kill(T, SL, { dmg: 7200, death: 'sink', noFx: 1, stop: 10, shake: 8, star: 0, sparks: 0, num: [-6, -4], size: 4, count: 260, countFrom: 1000 });
    c.nums[c.nums.length - 1].rd = 400;
    c.fx.push({ type: 's4fn', g0: BURST, life: 900, fn: function (X, g, a) { var q = clamp(a / 800, 0, 1), s = a < 60 ? 1 : a < 120 ? 2 : 3; crane(X, cx + 2 + 90 * ei(q), GY - 20 - 100 * eo(q) + Math.sin(a / 50) * 3, s, Math.floor(a / 90) & 1); } });
    c.fx.push({ type: 'parts', g0: BURST, x: cx, y: GY - 20, n: 16, seed: 3, spd: [80, 200], ang: [-3, -0.1], grav: 300, life: 600, cols: [PAPER, PAPD, CRE], size: 2 });
    T.coins(BURST + 100, cx + 2, GY - 20, 8, { gap: 45, per: 60 });
    T.pose(FO, 1e9, function (g) { return g < BURST ? { anim: 'cast', tick: 5, x: HX } : { anim: 'victory', tick: Math.min(5, Math.floor((g - BURST) / 60)), x: HX }; });
    return fin(T, 2400, [100, WRAP + 20, F[0] + 30, F[2] + 30, SQ + 20, FO + 60, SL - 30, SL + 0.5, UN + 20, BURST + 60, BURST + 300, 1800, 2300], SL - 25);
  });

  /* ================================================================ 10. LOADED PIP (legendary: dice; the hit count is rolled in front of you) */
  var PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function die(X, x, y, s, face, edge, left, glow) { x = R(x); y = R(y); var h = 7 * s;
    if (edge) { X.fillStyle = COL.ink; for (var r = -h - 1; r <= h + 1; r++) { var w = h + 1 - Math.abs(r); X.fillRect(x - w, y - h + r, 2 * w + 1, 1); } for (r = -h; r <= h; r++) { var w2 = h - Math.abs(r); X.fillStyle = r < 0 ? '#F4ECD8' : '#C8B898'; X.fillRect(x - w2, y - h + r, 2 * w2 + 1, 1); } X.fillStyle = COL.ink; px(X, x - 2, y - h - 3, 2, 2); px(X, x + 2, y - h + 2, 2, 2); return; }
    X.fillStyle = COL.ink; X.fillRect(x - h - 1, y - 2 * h - 1, 2 * h + 3, 2 * h + 3); X.fillStyle = glow ? COL.pale : '#F4ECD8'; X.fillRect(x - h, y - 2 * h, 2 * h + 1, 2 * h + 1); X.fillStyle = '#C8B898'; X.fillRect(x + h - 1, y - 2 * h, 2, 2 * h + 1); X.fillRect(x - h, y - 1, 2 * h + 1, 2);
    (PIPS[face] || []).slice(0, left === undefined ? 9 : left).forEach(function (p) { X.fillStyle = face === 1 ? COL.red : COL.ink; X.fillRect(x + p[0] * 4 * s / 1.5 - s, y - h + p[1] * 4 * s / 1.5 - s, 2 * s, 2 * s); }); }
  K.reg('dice', { name: 'LOADED PIP', rarity: 'legendary', foe: 'smuggler', dx: 22,
    idea: 'the hit count is rolled in front of you: a big die bounces, teeters between 4 and 5 (an honest climb that stops at the truth), lands 5, and its five pips fly off the face one by one as five shots (the face empties as you count)',
    ideaFull: 'NEW BEAT: a second die is thrown; it teeters... 5 again: DOUBLES; the deck turns gold and both dice leap, slam together into one giant die and drop on him',
    port: 'easy: die = 6 face sprites + 1 edge sprite, pips = one small sprite on paths; DOUBLES word pre-rendered; gold deck pre-made',
    weak: 'the tumble is face/edge alternation (no real cube rotation); the pips are small black dots on the dark sky' }, function (full) {
    var T = T0({ name: 'LOADED PIP', rarity: 'legendary', foe: 'smuggler', dx: 22, trail: COL.gold, gcols: [COL.pale, COL.gold, '#F4ECD8'] }, full), c = T.c, f = T.f, cx = T.cx, CH = 200, DX = cx - 24;
    T.charge(0, CH); T.palm(CH, 700);
    function roll(g0, xs, xe, faces) { return function (g) { var a = g - g0; if (a < 0) return null; var b1 = 180, b2 = 300, st = 420;
      if (a < b1) { var q = a / b1; return { x: lerp(xs, xs + (xe - xs) * 0.6, q), y: GY - Math.sin(Math.PI * q) * 34 - (1 - q) * 22, edge: Math.floor(a / 50) & 1, face: faces[Math.floor(a / 50) % faces.length] }; }
      if (a < b2) { var q2 = (a - b1) / (b2 - b1); return { x: lerp(xs + (xe - xs) * 0.6, xs + (xe - xs) * 0.9, q2), y: GY - Math.sin(Math.PI * q2) * 14, edge: Math.floor(a / 60) & 1, face: faces[(Math.floor(a / 60) + 1) % faces.length] }; }
      if (a < st) { var q3 = (a - b2) / (st - b2); return { x: lerp(xs + (xe - xs) * 0.9, xe, eo(q3)), y: GY, edge: q3 > 0.45 && q3 < 0.75, face: q3 < 0.45 ? 4 : 5, teeter: q3 > 0.45 && q3 < 0.75 }; }
      return { x: xe, y: GY, face: 5, landed: a - st }; }; }
    var D1 = roll(CH, HX + 18, DX, [2, 6, 3, 1, 4]), FIRE = CH + 420 + 140, GAP = 80;
    function shotPos(i, g) { var a = g - (FIRE + i * GAP); if (a < 0) return null; var q = a / 70; if (q > 1) return null; var p = PIPS[5][i]; return { x: lerp(DX + p[0] * 5, cx + 2, q), y: lerp(GY - 14 + p[1] * 5, GY - 32 + (i % 3) * 6, q) - Math.sin(Math.PI * q) * 8 }; }
    c.fx.push({ type: 's4fn', g0: CH, life: full ? 2000 : 1100, fn: function (X, g) { var d = D1(g); if (!d) return; var left = 5 - Math.max(0, Math.min(5, Math.floor((g - FIRE) / GAP) + 1)); if (g < FIRE || (full && g >= DBL)) left = 5;
      if (full && g >= JUMP) return; if (!full && g > FIRE + 5 * GAP + 200 && (Math.floor(g / 50) & 1)) return; if (!full && g > FIRE + 5 * GAP + 360) return;
      die(X, d.x, d.y, 2, d.face, d.edge, d.landed !== undefined ? left : undefined, d.landed !== undefined && d.landed < 80);
      for (var i = 0; i < 5; i++) { var s = shotPos(i, g); if (s) { X.fillStyle = COL.ink; disc(X, s.x, s.y, 3, 1); X.fillStyle = '#4A5468'; disc(X, s.x, s.y, 2, 1); X.fillStyle = COL.pale; px(X, s.x - 1, s.y - 1); X.fillStyle = COL.gold; pline(X, s.x - 6, s.y, s.x - 3, s.y, 1); } } } });
    c.fx.push({ type: 'dust', g0: CH + 180, x: HX + 18 + (DX - HX - 18) * 0.6, y: GY, n: 4, dir: 1, seed: 2, life: 240 });
    c.fx.push({ type: 'glint', g0: CH + 420, x: DX + 6, y: GY - 14, s: 7, life: 160, col: COL.pale });
    for (var i = 0; i < 4; i++) hit(T, FIRE + i * GAP + 70, { kb: 1, stop: 30, star: 6, sparks: 4 });
    if (!full) {
      kill(T, FIRE + 4 * GAP + 70, { dmg: 500, death: 'star', launch: [280, -360, 11], stop: 150, shake: 4 });
      vict(T, FIRE + 5 * GAP + 120);
      return fin(T, 1500, [100, CH + 90, CH + 240, CH + 360, CH + 400, CH + 430, FIRE + 40, FIRE + 2 * GAP + 40, FIRE + 4 * GAP + 70, FIRE + 4 * GAP + 70.5, 1250, 1400], CH + 470);
    }
    hit(T, FIRE + 4 * GAP + 70, { kb: 2, stop: 90, star: 10, shake: 2 });
    var T2 = FIRE + 5 * GAP + 120, D2 = roll(T2, HX + 18, cx + 34, [6, 1, 3, 2, 4]), DBL = T2 + 420, JUMP = DBL + 360, CLAP = JUMP + 160, DROP = CLAP + 200;
    T.charge(T2 - 120, T2); T.palm(T2, JUMP);
    c.fx.push({ type: 's4fn', g0: T2, life: 2000, fn: function (X, g) { if (g >= JUMP) return; var d = D2(g); if (d) die(X, d.x, d.y, 2, d.face, d.edge, undefined, d.landed !== undefined && d.landed < 120); } });
    c.word(DBL, 'DOUBLES!', { x: 128, y: 26, col: COL.gold, sh: '#7A4A08', size: 90, dur: 700 });
    T.bgAt(DBL, DROP + 500, 's4gold');
    c.stop(DBL, 260);
    c.fx.push({ type: 's4fn', g0: JUMP, life: DROP - JUMP + 400, fn: function (X, g) { if (g < CLAP) { var q = eo((g - JUMP) / (CLAP - JUMP)); die(X, lerp(DX, cx - 14, q), GY - 50 * q, 2, 5); die(X, lerp(cx + 34, cx + 18, q), GY - 50 * q, 2, 5); return; }
      if (g < DROP) { var q2 = (g - CLAP) / (DROP - CLAP); die(X, cx + 2, GY - 50 - 6 * Math.sin(Math.PI * q2) + 50 * ei(Math.max(0, (q2 - 0.5) * 2)) * 1, 3, 5, false, undefined, q2 < 0.15); return; }
      die(X, cx + 2, GY + 2, 3, 5, false); } });
    c.fx.push({ type: 'ring', g0: CLAP, x: cx + 2, y: GY - 66, r0: 4, r1: 30, th: 2, col: COL.gold, col2: COL.pale, life: 200 });
    T.own(DROP, 5000, function () {});
    kill(T, DROP, { dmg: 5500, death: 'sink', noFx: 1, stop: 190, shake: 8, size: 4, num: [-6, -8] });
    B.boom(c, DROP, cx + 2, GY - 4, { r: 44 });
    T.coins(DROP + 200, cx + 2, GY - 30, 10, { gap: 40, per: 55 });
    vict(T, DROP + 150);
    return fin(T, DROP + 1000, [100, CH + 400, FIRE + 2 * GAP + 40, T2 + 200, T2 + 380, DBL + 20, DBL + 150, JUMP + 80, CLAP + 20, CLAP + 120, DROP, DROP + 0.5, DROP + 300, DROP + 700], DBL + 120);
  });

  /* ================================================================ 11. BACKSPRING (MYTHICAL: clockwork; the clip itself runs backwards) */
  function clockFace(X, x, y, r, a1, a2, col) { X.fillStyle = COL.ink; disc(X, x, y, r + 2, 1); X.fillStyle = '#C98A1C'; disc(X, x, y, r + 1, 1); X.fillStyle = col || '#FFF4D8'; disc(X, x, y, r - 1, 1);
    X.fillStyle = COL.ink; for (var i = 0; i < 12; i++) { var an = i / 12 * 6.283; X.fillRect(R(x + Math.cos(an) * (r - 3)), R(y + Math.sin(an) * (r - 3)), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    X.fillStyle = COL.ink; pline(X, x, y, x + Math.cos(a1) * r * 0.55, y + Math.sin(a1) * r * 0.55, 2); X.fillStyle = COL.red; pline(X, x, y, x + Math.cos(a2) * r * 0.85, y + Math.sin(a2) * r * 0.85, 1); X.fillStyle = COL.gold; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); }
  function gear(X, x, y, r, an, col) { X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); for (var i = 0; i < 6; i++) { var a = an + i * 1.047; X.fillRect(R(x + Math.cos(a) * (r + 1)) - 1, R(y + Math.sin(a) * (r + 1)) - 1, 3, 3); } X.fillStyle = col || '#C98A1C'; disc(X, x, y, r, 1); for (i = 0; i < 6; i++) { var b = an + i * 1.047; px(X, x + Math.cos(b) * (r + 1), y + Math.sin(b) * (r + 1), 1, 1); } X.fillStyle = COL.ink; px(X, x, y, 1, 1); }
  K.reg('spring', { name: 'BACKSPRING', rarity: 'mythical', foe: 'fencer', dx: 12,
    idea: 'time is the weapon: three strikes land, a brass clock cut-in, then the whole clip REWINDS (everything plays backwards: the hero walks back, the numbers un-pop), and the stored hits are released at once by three of him on one frame',
    ideaFull: 'NEW BEAT: on the release the world freezes to paper and ink; only the hero moves: he walks up to the frozen foe, winds a giant key in his back three clicks, steps back, snaps; time resumes and the foe spins off in gears and springs',
    port: 'medium: the rewind is the SAME sprite timeline played backwards (any tween system can run a clip in reverse) + a pre-made brass deck; the echoes are 2 tinted copies of one frame; the ink freeze is a palette frame',
    weak: 'the rewind looks like a replay (the brass palette and the clock are what tell it); 3.3 s short form is long for a skill' }, function (full) {
    var T = T0({ name: 'BACKSPRING', rarity: 'mythical', foe: 'fencer', dx: 12, trail: COL.gold, noShout: 1, gcols: [COL.pale, COL.gold, '#C98A1C'] }, full), c = T.c, f = T.f, cx = T.cx, HITS = [220, 380, 540], HXS = [HX, HX + 5, HX + 10], REL = 2150;
    T.charge(0, 160);
    HITS.forEach(function (h, i) { T.pose(h - 60, h + 100, function (g) { var a = g - h; if (a < 0) return { anim: 'dash', tick: 0, x: lerp(i ? HXS[i - 1] : HX, HXS[i], eo((a + 60) / 60)) }; return { anim: 'palm', tick: a < 50 ? 3 : 4, x: HXS[i], sx: a < 30 ? 1.1 : 1, sy: a < 30 ? 0.92 : 1 }; }); hit(T, h, { kb: 0, star: 8, sparks: 5, dmg: 300, size: 2, num: [-22 + i * 18, 4 - i * 6] }); c.fx.push({ type: 's4fn', g0: h, life: 260, fn: function (X, g, a) { gear(X, cx - 6 + (i - 1) * 6, GY - 36 - a * 0.06, 3, a * 0.03); } }); });
    T.pose(640, 760, function (g) { return { anim: 'palm', tick: 4, x: HXS[2] }; });
    T.pose(2000, REL, function (g) { return { anim: 'crouch', tick: 3, x: HXS[2], outline: Math.floor(g / 40) & 1 ? COL.gold : null }; });
    T.pose(REL, 2900, function (g) { var a = g - REL; return { anim: 'palm', tick: a < 60 ? 3 : 4, x: HXS[2], sx: a < 40 ? 1.12 : 1, sy: a < 40 ? 0.9 : 1 }; });
    c.cutins.push({ g: 700, text: 'BACKSPRING!', tx: 640, ty: 600, size: 120, slide: false, textCol: COL.gold, draw: function (L, age, dur) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); var u = clamp(age / 160, 0, 1), r = R(44 * eo(u)); for (var i = 0; i < 3; i++) gear(L, 128 + [-54, 56, 40][i], 60 + [-26, -30, 30][i], 8 + i * 2, -age * 0.01 * (i & 1 ? 1 : -1), '#8A5A24'); clockFace(L, 128, 58, r, -age * 0.02, -age * 0.09); if (age > dur - 90) { L.fillStyle = '#2A1A0C'; L.fillRect(0, 0, W, R(H * ei((age - dur + 90) / 90))); } } });
    var pieces = [[220, 0, 220], [60, 220, 220], [160, 220, 380], [60, 380, 380], [160, 380, 540], [80, 540, 540], [160, 540, 700], [640, 700, 700, 'cutin'], [620, 700, 100, 'rev'], [150, 2000, REL], [240, REL, REL]];
    var RX = cx + 2;
    c.bg = function (g, t) { var p = c.pieceAt ? c.pieceAt(t) : null; if (p && p.p.kind === 'rev') return 's4brass'; if (g >= 2000 && g < REL + 120) return 's4brass'; if (full && g >= FRZ && g < GO) return 'ink'; return 'deck'; };
    var FRZ = REL + 260, KEY = FRZ + 260, TURNS = [KEY + 60, KEY + 160, KEY + 260], BACK = KEY + 360, GO = BACK + 260, POP = GO + 300;
    c.paint = function (X, g, t, layer) { var p = c.pieceAt(t);
      if (layer === 'top' && p && p.p.kind === 'rev') { var u = p.u; X.fillStyle = '#5A3A18'; for (var i = 0; i < 3; i++) { var y = R(((u * 3 + i / 3) % 1) * H); X.fillRect(0, y, W, 2); } X.fillStyle = COL.ink; X.fillRect(8, 8, 26, 14); X.fillStyle = COL.gold; for (var k = 0; k < 2; k++) { for (var r = 0; r < 9; r++) { var w = R(r < 5 ? r : 8 - r); X.fillRect(12 + k * 10 + (4 - w), 11 + r, w + 1, 1); } }
        clockFace(X, 210, 30, 16, -u * 25, -u * 120); }
      if (layer === 'back' && g >= REL - 60 && g < REL + 260) { var a = g - REL; [26, 13].forEach(function (o) { E.fig(X, T.h, { anim: a < 0 ? 'crouch' : 'palm', tick: a < 0 ? 3 : a < 60 ? 3 : 4, x: HXS[2] - o, flip: false, nw: 1, mode: 'edge:' + COL.gold }); }); } };
    c.fx.push({ type: 'ring', g0: REL, x: RX - 4, y: GY - 30, r0: 6, r1: 40, th: 3, col: COL.gold, col2: COL.pale, life: 300 });
    if (!full) {
      kill(T, REL, { dmg: 2700, death: 'shatter', stop: 0, shake: 7, size: 4, count: 260, countFrom: 900 });
      gearsOut(c, REL, cx);
      pieces.push([900, REL, REL + 900]); K.timeline(c, pieces); T.pose(REL + 300, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - REL - 300) / 60)), x: HXS[2] }; });
      c.dur = REL + 900; var tR = realTimes(pieces); c.keys = [100, tR[1] + 10, tR[3] + 10, tR[5] + 10, tR[7] + 200, tR[7] + 500, tR[8] + 120, tR[8] + 330, tR[8] + 520, tR[9] + 60, tR[10] + 20, tR[10] + 160, tR[11] + 300, tR[11] + 700]; c.best = tR[8] + 330; return finT(T, c);
    }
    hit(T, REL, { kb: 3, stop: 0, star: 14, shake: 5, dmg: 900, size: 3 });
    pieces.push([POP + 500 - REL, REL, POP + 500]); K.timeline(c, pieces);
    function fpos(g) { return { x: f.x + 6, y: GY - 6 }; }
    T.own(FRZ, 99999, function (X, g) { if (g >= POP) return; var p = fpos(g); if (g < GO) { E.fig(X, f.h, { anim: 'hurt_air', tick: 1, x: p.x, y: p.y, flip: true, mode: 'fill:' + COL.ink }); }
      else E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(g / 30) & 3, x: p.x, y: p.y - R(10 * Math.sin((g - GO) / 300 * Math.PI)), flip: true });
      var kx = p.x + 16, ky = p.y - 34, turn = TURNS.filter(function (q) { return g >= q; }).length, spin = g >= GO ? (g - GO) * 0.05 : (g >= TURNS[0] ? ((g - TURNS[0]) % 100) / 100 * 3.14 : 0); if (g < KEY) return;
      X.fillStyle = COL.ink; X.fillRect(kx - 8, ky - 1, 10, 3); X.fillStyle = COL.gold; X.fillRect(kx - 7, ky, 9, 1); var bw = Math.max(1, R(Math.abs(Math.cos(spin)) * 6)); X.fillStyle = COL.ink; X.fillRect(kx + 1, ky - 7, bw * 2 + 3, 15); X.fillStyle = COL.gold; X.fillRect(kx + 2, ky - 6, bw * 2 + 1, 13); X.fillStyle = COL.goldD; X.fillRect(kx + 2, ky - 1, bw * 2 + 1, 3); });
    TURNS.forEach(function (q) { c.fx.push({ type: 'star', g0: q, x: f.x + 22, y: GY - 40, L: 5, col: COL.gold, life: 80, inInvert: 1 }); });
    T.pose(FRZ, KEY, function (g) { var q = (g - FRZ) / (KEY - FRZ); return { anim: 'walkin', tick: Math.floor(g / 60) & 3, x: lerp(HXS[2], f.x - 22, q) }; });
    T.pose(KEY, BACK, function (g) { var tn = TURNS.filter(function (q) { return g >= q; }).length; return { anim: 'cast', tick: 3 + (tn & 1) * 2, x: f.x - 22 }; });
    T.pose(BACK, GO, function (g) { var p = B.hop(g, BACK, 180, f.x - 22, HX, 12); p.trail = COL.gold; return g < BACK + 180 ? p : { anim: 'palm', tick: g < GO - 40 ? 2 : 4, x: HX }; });
    c.fx.push({ type: 's4fn', g0: GO - 30, life: 120, fn: function (X) { X.fillStyle = COL.pale; pline(X, HX + 14, GY - 44, HX + 20, GY - 50, 1); pline(X, HX + 18, GY - 40, HX + 25, GY - 42, 1); } });
    T.pose(GO, 1e9, function (g) { return g < POP + 100 ? { anim: 'palm', tick: 4, x: HX } : { anim: 'victory', tick: Math.min(5, Math.floor((g - POP - 100) / 60)), x: HX }; });
    kill(T, POP, { dmg: 9999, death: 'sink', noFx: 1, stop: 0, shake: 7, size: 4, count: 300, countFrom: 2700, num: [0, -6] });
    gearsOut(c, POP, f.x + 6);
    c.dur = POP + 500; var tF = realTimes(pieces); c.keys = [100, tF[1] + 10, tF[5] + 10, tF[7] + 300, tF[8] + 200, tF[8] + 480, tF[10] + 20, tF[11] + 150, tF[11] + (KEY - REL) + 80, tF[11] + (TURNS[2] - REL), tF[11] + (GO - REL) + 30, tF[11] + (POP - REL) + 10, tF[11] + (POP - REL) + 300]; c.best = tF[11] + (TURNS[1] - REL) + 20; return finT(T, c);
  });
  function realTimes(pieces) { var o = [], t = 0; pieces.forEach(function (p) { o.push(t); t += p[0]; }); o.push(t); return o; }
  function finT(T, c) { var keys = c.keys, best = c.best; var cc = fin(T, c.dur, [0], 0); cc.keys = keys; cc.best = best; return cc; }
  function gearsOut(c, g, x) { var rr = rng(g); var gs = []; for (var i = 0; i < 12; i++) gs.push({ vx: (rr() - 0.4) * 260, vy: -120 - rr() * 220, r: 2 + Math.floor(rr() * 3), sp: (rr() - 0.5) * 0.04, col: i % 3 ? '#C98A1C' : '#9AA6B8' });
    c.fx.push({ type: 's4fn', g0: g, life: 900, fn: function (X, gg, a) { var s = a / 1000; gs.forEach(function (q, i) { var y = GY - 30 + q.vy * s + 0.5 * 800 * s * s; if (y > GY + 2) y = GY + 2; if (a > 700 && (i & 1)) return; gear(X, x - 6 + q.vx * s, y, q.r, a * q.sp, q.col); });
      X.fillStyle = '#9AA6B8'; for (var k = 0; k < 3; k++) { var sx = x - 6 + (k - 1) * 40 * s * 2, sy = GY - 40 - 160 * s + 400 * s * s; for (var j = 0; j < 8; j++) px(X, sx + Math.cos(j * 1.3 + a * 0.02) * 3, sy + j * 1.2, 1, 1); } } }); }

  /* ================================================================ 12. SEAM RIPPER (MYTHICAL: the picture is a garment and it has a zip) */
  var VOID = '#140828', VOIDL = '#3A1E6C';
  function seam(X, x0, y0, x1, y1, open, g) { var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 2) return; var nx = -dy / L, ny = dx / L, n = Math.ceil(L), i, s;
    if (open > 0.3) { var left = [], right = []; for (i = 0; i <= n; i += 2) { s = i / n; var h = open * Math.sin(Math.PI * s); left.push([x0 + dx * s + nx * h, y0 + dy * s + ny * h]); right.unshift([x0 + dx * s - nx * h, y0 + dy * s - ny * h]); } var poly = left.concat(right);
      var minY = 1e9, maxY = -1e9; poly.forEach(function (p) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }); X.fillStyle = VOID; for (var y = Math.ceil(minY); y <= maxY; y++) { var xs = []; for (var k = 0; k < poly.length; k++) { var a = poly[k], b = poly[(k + 1) % poly.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (p, q) { return p - q; }); for (k = 0; k + 1 < xs.length; k += 2) X.fillRect(R(xs[k]), y, Math.max(1, R(xs[k + 1] - xs[k])), 1); }
      var rr = rng(7); for (i = 0; i < 26; i++) { s = rr(); var hh = open * Math.sin(Math.PI * s) * (rr() * 1.6 - 0.8), sx = x0 + dx * s + nx * hh, sy = y0 + dy * s + ny * hh; X.fillStyle = (Math.floor(g / 90) + i) % 5 ? (i % 3 ? COL.pale : '#C9A0FF') : VOIDL; px(X, sx, sy, i % 7 === 0 ? 2 : 1, 1); } }
    for (i = 0; i <= n; i += 3) { s = i / n; var h2 = open * Math.sin(Math.PI * s); for (var side = -1; side <= 1; side += 2) { var tx = x0 + dx * s + nx * h2 * side, ty = y0 + dy * s + ny * h2 * side, off = ((i / 3) & 1) ? 1 : -1; if (open <= 0.3) { tx += nx * off; ty += ny * off; } X.fillStyle = COL.ink; X.fillRect(R(tx) - 1, R(ty) - 1, 3, 3); X.fillStyle = ((i / 3) & 1) ? COL.gold : '#D8E0EA'; X.fillRect(R(tx), R(ty), 2, 1); if (open <= 0.3) break; } } }
  function tab(X, x, y) { x = R(x); y = R(y); X.fillStyle = COL.ink; X.fillRect(x - 3, y - 2, 7, 11); X.fillStyle = COL.gold; X.fillRect(x - 2, y - 1, 5, 9); X.fillStyle = COL.goldD; X.fillRect(x - 1, y + 3, 3, 4); X.fillStyle = COL.pale; X.fillRect(x - 2, y - 1, 1, 3); }
  K.reg('seam', { name: 'SEAM RIPPER', rarity: 'mythical', foe: 'cadet', dx: 8,
    idea: 'the picture has a zip: he pinches a gold pull out of thin air and drags it down through the foe; the scene opens along a toothed seam onto a starry void, the foe falls into it, and the hero zips it shut (coins spit out of the closing seam)',
    ideaFull: 'NEW BEAT: he finds a second pull at the top edge and unzips the WHOLE SCREEN top to bottom: the two halves of the picture slide apart, the foe tumbles away tiny in the void between, and it zips back up from the bottom',
    port: 'medium: the seam = a sprite sheet of the opening (8 frames) + a tooth strip; the void a tiled star image; the full screen split = two big image labels (left/right halves of the stage frame) moved apart over a void image (no masks)',
    weak: 'the diagonal seam\'s teeth are small at phone size; the falling-in is a stepped shrink (non-whole scale for 60 ms)' }, function (full) {
    var T = T0({ name: 'SEAM RIPPER', rarity: 'mythical', foe: 'cadet', dx: 8, trail: '#C9A0FF', noShout: 1, gcols: [COL.pale, COL.gold, '#C9A0FF'] }, full), c = T.c, f = T.f, cx = T.cx, PIN = 200, CUT = 230, DRAG0 = 300, DRAG1 = 520, FALL = 560, GONE = 720, ZIP0 = 780, ZIP1 = 900;
    var S0 = { x: cx - 26, y: GY - 76 }, S1 = { x: cx + 26, y: GY + 4 };
    T.charge(0, PIN);
    c.stop(CUT, 640, 'cutin'); c.cutins.push({ g: CUT, text: 'SEAM RIPPER!', tx: 640, ty: 590, size: 120, slide: false, textCol: '#FF8070', draw: function (L, age, dur) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); var u = eo(clamp(age / 260, 0, 1)); seam(L, 8, 60, 8 + 240 * u, 60, 12 * u, age); tab(L, 8 + 240 * u, 56); if (age > dur - 90) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, R(H * ei((age - dur + 90) / 90))); } } });
    function tabPos(g) { if (g < DRAG0) return { x: S0.x, y: S0.y }; if (g < DRAG1) { var q = eo((g - DRAG0) / (DRAG1 - DRAG0)); return { x: lerp(S0.x, S1.x, q), y: lerp(S0.y, S1.y, q) }; } if (g < ZIP0 || (full && g < ZIP1)) return { x: S1.x, y: S1.y }; if (g < ZIP1) { var q2 = ei((g - ZIP0) / (ZIP1 - ZIP0)); return { x: lerp(S1.x, S0.x, q2), y: lerp(S1.y, S0.y, q2) }; } return null; }
    function openAt(g) { if (g < DRAG0) return 0; if (g < DRAG1) return 14 * eo((g - DRAG0) / (DRAG1 - DRAG0)); if (g < ZIP0) return 14; if (g < ZIP1) return 14 * (1 - ei((g - ZIP0) / (ZIP1 - ZIP0))); return 0; }
    var ENDS = full ? 1700 : ZIP1 + 60;
    c.fx.push({ type: 's4fn', g0: PIN, life: ENDS - PIN, fn: function (X, g) { var tp = tabPos(g), op = openAt(g); if (full && g >= ZIP0) op = 14; if (full && g >= SPLIT0) return;
      var ex = g < DRAG1 ? (tp ? tp.x : S1.x) : S1.x, ey = g < DRAG1 ? (tp ? tp.y : S1.y) : S1.y; if (g >= ZIP0 && !full && tp) { seam(X, S0.x, S0.y, tp.x, tp.y, op, g); seam(X, tp.x, tp.y, S1.x, S1.y, 0, g); } else seam(X, S0.x, S0.y, ex, ey, op, g);
      if (tp) tab(X, tp.x - 1, tp.y - 2); } });
    T.pose(PIN, DRAG0, function (g) { return { anim: 'cast', tick: 3, x: HX, sx: g < PIN + 40 ? 1.08 : 1 }; });
    T.pose(DRAG0, ZIP0 - 40, function (g) { var q = eo(clamp((g - DRAG0) / (DRAG1 - DRAG0), 0, 1)); return { anim: q < 1 ? 'dash' : 'palm', tick: q < 1 ? 0 : 4, x: lerp(HX, cx - 40, q) }; });
    T.pose(ZIP0 - 40, ZIP1 + 120, function (g) { var a = g - ZIP0; return { anim: a < 0 ? 'crouch' : 'cast', tick: a < 0 ? 0 : 5, x: cx - 40, sx: a >= 0 && a < 40 ? 1.1 : 1 }; });
    T.own(FALL, 5000, function (X, g) { if (g >= GONE) return; var q = (g - FALL) / (GONE - FALL), s = q < 0.35 ? 1 : q < 0.7 ? 0.5 : 0.25, mx = (S0.x + S1.x) / 2, my = (S0.y + S1.y) / 2 + 20;
      E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(g / 50) & 3, x: lerp(f.x, mx + 6, eo(q)), y: R(lerp(GY, my + 20, eo(q))), flip: true, sx: s, sy: s, mode: q > 0.5 ? 'tint:' + VOIDL + ':0.5' : '' }); });
    hit(T, FALL - 40, { kb: 0, stop: 60, star: 8, shake: 2, col: '#C9A0FF' });
    if (!full) {
      kill(T, ZIP1, { dmg: 6600, death: 'sink', noFx: 1, stop: 170, shake: 5, star: 12, size: 4, num: [-10, -20] });
      T.coins(ZIP1 + 20, cx, GY - 36, 8, { gap: 40, per: 50 });
      T.home(ZIP1 + 120, 220, cx - 40); T.pose(ZIP1 + 340, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - ZIP1 - 340) / 60)), x: HX }; });
      return fin(T, 1650, [100, PIN + 20, CUT + 0.3, CUT + 0.7, 360, 460, DRAG1 + 20, 600, 680, ZIP0 + 60, ZIP1, ZIP1 + 0.5, 1200, 1450], 600);
    }
    var SPLIT0 = 1000, SPLIT1 = 1160, HOLD = 1480, CLOSE = 1600, XS = cx - 4;
    T.pose(ZIP0 - 40, SPLIT0, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: cx - 40 }; });
    T.pose(SPLIT0 - 120, SPLIT0, function (g) { return { anim: 'jump', tick: 0, x: cx - 40, y: GY - R(6 * Math.sin((g - SPLIT0 + 120) / 120 * Math.PI)) }; });
    T.pose(SPLIT0, CLOSE + 100, function (g) { return { anim: 'cast', tick: g < SPLIT0 + 60 ? 3 : 5, x: cx - 40 }; });
    function gap(g) { if (g < SPLIT0) return 0; if (g < SPLIT1) return 30 * eo((g - SPLIT0) / (SPLIT1 - SPLIT0)); if (g < HOLD) return 30; if (g < CLOSE) return 30 * (1 - ei((g - HOLD) / (CLOSE - HOLD))); return 0; }
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return; var d = R(gap(g)); if (g < SPLIT0 - 40 || g > CLOSE + 40) return;
      var cv = tmp(), tg = cv.getContext('2d'); tg.imageSmoothingEnabled = false; tg.clearRect(0, 0, W, H); tg.drawImage(X.canvas, 0, 0);
      X.fillStyle = VOID; X.fillRect(0, 0, W, H); var rr = rng(11); for (var i = 0; i < 60; i++) { var sx = rr() * W, sy = rr() * H; X.fillStyle = (i + Math.floor(g / 80)) % 6 ? (i % 3 ? COL.pale : '#C9A0FF') : VOIDL; px(X, sx, sy, i % 9 === 0 ? 2 : 1, 1); }
      if (d > 4 && g < HOLD + 60) { var q = clamp((g - SPLIT0) / (HOLD - SPLIT0), 0, 1); E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(g / 60) & 3, x: XS + 6, y: R(GY - 30 + 60 * q), flip: true, sx: 0.5, sy: 0.5, mode: 'tint:' + VOIDL + ':0.4' }); }
      X.drawImage(cv, 0, 0, XS, H, -d, 0, XS, H); X.drawImage(cv, XS, 0, W - XS, H, XS + d, 0, W - XS, H);
      var zy = g < HOLD ? H : R(H * (1 - ei((g - HOLD) / (CLOSE - HOLD))));
      for (var y = 0; y < H; y += 3) { var op = y < zy ? d : 0; [-1, 1].forEach(function (s) { var tx = XS + s * op + (op ? (s < 0 ? -1 : 0) : ((y / 3) & 1 ? 0 : -1)); X.fillStyle = COL.ink; X.fillRect(tx - 1, y - 1, 3, 3); X.fillStyle = (y / 3) & 1 ? COL.gold : '#D8E0EA'; X.fillRect(tx, y, 2, 1); }); }
      if (g >= SPLIT0 - 40 && g < CLOSE + 40) tab(X, XS - 1, g < HOLD ? R(lerp(-4, H - 10, eo(clamp((g - SPLIT0 + 40) / 200, 0, 1)))) : zy - 6); };
    c.stop(CLOSE, 180);
    kill(T, CLOSE, { dmg: 9999, death: 'sink', noFx: 1, stop: 0, shake: 8, star: 0, sparks: 0, size: 4, count: 280, countFrom: 1000, num: [-20, -20] });
    c.fx.push({ type: 'ring', g0: CLOSE, x: XS, y: 8, r0: 4, r1: 30, th: 2, col: COL.gold, col2: COL.pale, life: 260 });
    T.coins(CLOSE + 60, XS, 20, 10, { gap: 35, per: 70 });
    T.home(CLOSE + 100, 220, cx - 40); T.pose(CLOSE + 320, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - CLOSE - 320) / 60)), x: HX }; });
    return fin(T, 2400, [100, CUT + 0.5, 420, 600, 680, 900, SPLIT0 + 40, SPLIT1, 1300, HOLD + 60, CLOSE, CLOSE + 0.5, CLOSE + 300, 2200], 1300);
  });
})();
