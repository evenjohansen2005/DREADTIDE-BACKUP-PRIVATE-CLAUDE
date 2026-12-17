/* THE WEAPON FINALE (brief 093): the end of every chest. Three variants: 'pose' (F1 HERO POSE), 'showcase' (F2), 'drop' (F3 DECK DROP).
   window.FINALE.play(ctx, item, opts, done): ctx = a 1280 x 720 canvas 2D context; item = { id, name, rarity 0..6, grade 'F'..'S', serial, oneIn };
   opts = { variant, seed }; done('equip' | 'collect') once the choice has played out. Doing nothing for 6 s after the buttons = COLLECT.
   Every frame is a pure function of (variant, item, t, choice, choice time): FINALE.frame(...) draws any moment (strips and checks).
   The scene is a 640 x 360 art canvas at 2x (the chest lab's deck pictures, read-only); the card and buttons at screen resolution.
   Weapons: m4's drawings (../swarm/m4-weapons arts.js) by m4's native pixel rasteriser, a big copy for the card (no image is ever rotated). */
(function () {
  'use strict';
  var AW = 640, AH = 360, R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eb(u) { u = clamp(u, 0, 1); var c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }   // ease out with overshoot
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(h1, h2, u) { var a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), o = '#'; [16, 8, 0].forEach(function (s) { var v = R(lerp((a >> s) & 255, (b >> s) & 255, u)); o += (v < 16 ? '0' : '') + v.toString(16); }); return o; }

  /* ------------------------------------------------ the ladders (rarity = the chest lab's, ONE for the game; grade F..S) */
  var LAD = [
    { n: 'COMMON', c: '#C8D0DC', d: '#6A7488' }, { n: 'UNCOMMON', c: '#5CE06A', d: '#1E7A34' }, { n: 'RARE', c: '#4AA0FF', d: '#1E4E8A' },
    { n: 'EPIC', c: '#B060FF', d: '#4A2080' }, { n: 'LEGENDARY', c: '#FFD23C', d: '#A86A10' }, { n: 'MYTHICAL', c: '#FF2E63', d: '#7A0A28' }, { n: 'CALAMITY', c: '#FFFFFF', d: '#140C1C' }];
  var GRADE = { F: '#9A8C7A', E: '#C9BFA6', D: '#6FD27E', C: '#5CB0FF', B: '#C08AFF', A: '#FFD23C', S: '#FF4A6A' };
  var BT = [700, 900, 1500, 1900, 2800, 3300, 3900];   // ms from start to the buttons, by rarity (brief: <= 1 s, medium, 2.5-4 s)
  var SHK = [0, 0, 2, 3, 6, 8, 10];                       // screen px at the big impact
  var OUT = 900, AFK = 6000;
  var STATE_S = { spyglass: 1 };
  var INK = '#140C1C', CREAM = '#F4ECD8', GOLD = '#FFC440';
  var CAPX = 170, FEET = 252;                             // the captain (art px)
  var SP = [318, 168];                                    // F1: where the weapon bursts out (art px)
  var DX = 246, DY = 258;                                 // F3: where it sticks into the deck (art px)
  var CCX = 960, WCY = 232, SAILY = 420;                  // the card (screen px)
  var EQ = { x: 690, y: 560, w: 330, h: 96 }, CO = { x: 1044, y: 572, w: 200, h: 72 }, BAG = [1080, 608];

  /* ------------------------------------------------ setup */
  var art = document.createElement('canvas'); art.width = AW; art.height = AH; var X = art.getContext('2d'); X.imageSmoothingEnabled = false;
  var IMG = {}, me = null, HANDS = {}, ok = false, waiters = [], ERR = [];
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.src = base + 'deck-' + k + '.png'; IMG[k] = im; });

  function hand(anim, tick) {   /* the captain's grip and blade angle in a pose, from his own cutlass's pixels (as the chest lab does) */
    var key = anim + tick; if (HANDS[key]) return HANDS[key];
    var a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = 200; a.height = b.height = 150;
    PEOPLE.draw(a.getContext('2d'), me, 100, 140, { size: 'stage', anim: anim, tick: tick });
    PEOPLE.draw(b.getContext('2d'), me, 100, 140, { size: 'stage', anim: anim, tick: tick, noWeapon: true });
    var da = a.getContext('2d').getImageData(0, 0, 200, 150).data, db = b.getContext('2d').getImageData(0, 0, 200, 150).data, pts = [];
    for (var i = 0; i < da.length; i += 4) if (da[i + 3] > 100 && (db[i + 3] < 100 || da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2])) pts.push([(i / 4) % 200, Math.floor(i / 800)]);
    var res = { dx: 10, dy: -30, ang: 30 };
    if (pts.length > 4) {
      var g = pts[0], bd = 1e9; pts.forEach(function (q) { var d = (q[0] - 100) * (q[0] - 100) + (q[1] - 110) * (q[1] - 110); if (d < bd) { bd = d; g = q; } });
      var tip = g, fd = -1; pts.forEach(function (q) { var d = (q[0] - g[0]) * (q[0] - g[0]) + (q[1] - g[1]) * (q[1] - g[1]); if (d > fd) { fd = d; tip = q; } });
      res = { dx: g[0] - 100, dy: g[1] - 140, ang: Math.atan2(tip[0] - g[0], -(tip[1] - g[1])) * 180 / Math.PI };
    }
    return (HANDS[key] = res);
  }
  function plen(anim) { return Math.max(1, PEOPLE.len(me, anim)); }

  /* ------------------------------------------------ weapons */
  var COPIES = {};
  function wdef(id) { return window.M4ART && M4ART[id]; }
  function wlen(id) { var d = wdef(id), s = STATE_S[id] || 0; return d ? (d.lenAt ? d.lenAt(s) : d.len) : 20; }
  function copyAt(id, k, tag) { var key = id + tag; if (COPIES[key]) return COPIES[key]; var d = wdef(id), c = {}; for (var q in d) c[q] = d[q]; c.id = d.id + '_' + tag; c.k = k; return (COPIES[key] = c); }
  function bigDef(id) { return copyAt(id, clamp(118 / wlen(id), 2.2, 4.4), 'fin_big'); }    // the card / showcase size (about 3x the hand size)
  function midDef(id) { return copyAt(id, clamp(72 / wlen(id), 1.9, 3.2), 'fin_mid'); }    // F3: stuck in the deck
  function kOf(d) { return d.k || M4.SCALE; }
  function q16(a) { return R(a / 22.5) * 22.5; }   // spins use 16 angles (fewer rasters)
  /* draw a weapon centred on (cx, cy) of context C at sc screen px per art px; aura: outline rings in col */
  function wAt(C, d, id, ang, cx, cy, sc, aura, alpha) {
    var s = STATE_S[id] || 0, L = wlen(id) * kOf(d), a = ang * Math.PI / 180, gx = cx - 0.5 * L * Math.sin(a) * sc, gy = cy + 0.5 * L * Math.cos(a) * sc;
    wGrip(C, d, id, ang, gx, gy, sc, aura, alpha);
  }
  function wGrip(C, d, id, ang, gx, gy, sc, aura, alpha) {
    var s = STATE_S[id] || 0, r = M4.raster(d, ang, s, 0, false), A0 = C.globalAlpha; C.save(); C.imageSmoothingEnabled = false; alpha = A0 * (alpha === undefined ? 1 : clamp(alpha, 0, 1)); C.globalAlpha = alpha;
    if (aura) { [[3, 0.22], [2, 0.5], [1, 1]].forEach(function (q) { var sl = M4.silW(d, ang, s, 0, false, aura), o = q[0] * sc; C.globalAlpha = q[1] * alpha;
      [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { C.drawImage(sl.c, R(gx - sl.ox * sc + v[0] * o), R(gy - sl.oy * sc + v[1] * o), sl.c.width * sc, sl.c.height * sc); }); });
      C.globalAlpha = alpha; }
    C.drawImage(r.c, R(gx - r.ox * sc), R(gy - r.oy * sc), r.c.width * sc, r.c.height * sc); C.restore();
  }

  /* ------------------------------------------------ fx helpers */
  function rect(C, x, y, w, h, c) { C.fillStyle = c; C.fillRect(R(x), R(y), R(w), R(h)); }
  function disc(C, x, y, r, col, a, sy) { if (r <= 0) return; C.fillStyle = rgba(col, a); C.beginPath(); C.ellipse(x, y, r, r * (sy || 1), 0, 0, 6.283); C.fill(); }
  /* glow: stepped discs (hard edges, like the pixel art), not a blur */
  function glow(C, x, y, r, col, a, sy) { for (var k = 4; k >= 1; k--) disc(C, x, y, r * k / 4, col, a * 0.32, sy); }
  function rays(C, x, y, n, len, w, col, a, rot) {
    C.fillStyle = rgba(col, a);
    for (var i = 0; i < n; i++) { var an = rot + i * 6.283 / n, h = w / 2 * (0.7 + 0.6 * hash(i, 3)), l = len * (0.75 + 0.5 * hash(i, 9));
      C.beginPath(); C.moveTo(x, y); C.lineTo(x + Math.cos(an - h) * l, y + Math.sin(an - h) * l); C.lineTo(x + Math.cos(an + h) * l, y + Math.sin(an + h) * l); C.closePath(); C.fill(); }
  }
  function sparks(C, x, y, age, n, col, seed, sp, sz) {
    if (age < 0 || age > 650) return; var rr = rng(seed), s = age / 1000, z = sz || 2;
    for (var i = 0; i < n; i++) { var an = rr() * 6.283, v = (70 + rr() * 150) * (sp || 1), px = x + Math.cos(an) * v * s, py = y + Math.sin(an) * v * s * 0.8 + 220 * s * s, k = age > 450 ? z - 1 : z;
      if (k > 0) rect(C, px, py, k, k, i % 3 ? col : '#FFFFFF'); }
  }
  function dust(C, x, y, age, n, size, seed) {
    if (age < 0 || age > 650) return; var rr = rng(seed), u = age / 650;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, sp = 14 + rr() * 46 * size, px = x + side * (8 + sp * eo(u)), py = y - 2 - rr() * 6 * size - 12 * eo(u) * rr(), s = R((3 + rr() * 4 * size) * (1 - u * 0.8));
      if (s >= 1) rect(C, px - s / 2, py - s / 2, s, s, u < 0.5 ? '#D8B888' : '#A88A68'); }
  }
  /* a thick ring (shockwave) of whole pixels */
  function ring(C, x, y, r, th, sy, col, a) { if (r <= 1) return; C.fillStyle = rgba(col, a); var n = Math.max(24, R(r * 7)); for (var q = 0; q < n; q++) { var an = q / n * 6.283; for (var k = 0; k < th; k++) C.fillRect(R(x + Math.cos(an) * (r - k)), R(y + Math.sin(an) * (r - k) * sy), 2, 2); } }

  /* ------------------------------------------------ one show */
  function newShow(v, item, seed) {
    var r = clamp(item.rarity | 0, 0, 6), T = BT[r];
    return { v: v, it: item, r: r, T: T, col: LAD[r].c, dk: LAD[r].d, seed: seed || 1,
      // key times (ms) per variant
      catchT: R(T * (r <= 1 ? 0.34 : 0.3)), swingT: R(T * 0.42), poseT: R(T * 0.58), cardT: R(T * (r <= 1 ? 0.45 : 0.68)),
      appT: R(T * 0.14), turnT: R(T * 0.62), glideT: R(T * 0.66),
      hitT: R(T * (r <= 1 ? 0.3 : 0.34)) };
  }

  /* ---- the captain and the weapon in his hand (art space) */
  function capPose(sh, t, ch, ct) {
    var v = sh.v, T = sh.T, after = ch ? t - ct : -1;
    if (ch === 'equip' && after >= 0) {
      if (v === 'drop' && after < 160) return { anim: 'walkin', tick: Math.floor(after / 50) % 4, x: lerp(CAPX, DX - 26, eo(after / 160)) };
      var x0 = v === 'drop' ? DX - 26 : CAPX, a0 = v === 'drop' ? after - 160 : v === 'showcase' ? after - 380 : after;
      if (a0 < 0) return { anim: 'idle', tick: Math.floor(t / 100) % plen('idle'), x: x0 };
      return { anim: 'victory', tick: Math.min(plen('victory') - 1, Math.floor(a0 / 90)), x: x0, held: true };
    }
    if (v === 'pose') {
      var held = !(ch === 'collect' && after >= 0);
      if (t < sh.catchT) return { anim: 'idle', tick: Math.floor(t / 100) % plen('idle'), x: CAPX };
      var a = t - sh.catchT, sw = Math.max(1, sh.swingT - sh.catchT), ps = Math.max(1, sh.poseT - sh.swingT);
      if (a < sw * 0.35) return { anim: 'crouch', tick: 0, x: CAPX, held: held };
      if (a < sw) return { anim: 'flurry_a', tick: Math.min(2, Math.floor((a - sw * 0.35) / (sw * 0.65) * 3)), x: CAPX, held: held, swing: (a - sw * 0.35) / (sw * 0.65) };
      return { anim: 'victory', tick: Math.min(plen('victory') - 1, Math.floor((a - sw) / Math.max(60, ps / plen('victory')))), x: CAPX, held: held };
    }
    if (v === 'drop' && t >= sh.hitT && t < sh.hitT + 260) return { anim: 'crouch', tick: 0, x: CAPX };
    return { anim: 'idle', tick: Math.floor(t / 100) % plen('idle'), x: CAPX };
  }

  function scene(sh, t, ch, ct) {
    var v = sh.v, r = sh.r, col = sh.col, id = sh.it.id, d = wdef(id), after = ch ? t - ct : -1, cal = r === 6;
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
    var bounce = 0; if (v === 'drop' && t >= sh.hitT && t < sh.hitT + 180) bounce = R(Math.sin(Math.PI * (t - sh.hitT) / 180) * (1 + r * 0.5));
    X.drawImage(IMG.sky, 0, 0); X.drawImage(IMG.ship, 0, 0); X.drawImage(IMG.us, 0, 0); X.drawImage(IMG.deck, 0, bounce);
    /* the world dims so the weapon is the light; stronger the rarer */
    var dim = [0.18, 0.2, 0.28, 0.34, 0.44, 0.5, 0.78][r], dk = 0;
    if (v === 'pose') dk = dim * eo(t / 300) * (t > sh.poseT ? 1 - 0.3 * eo((t - sh.poseT) / 600) : 1);
    if (v === 'showcase') dk = (dim + 0.3) * eo(t / Math.max(1, sh.appT)) * (t > sh.glideT ? 1 - 0.35 * eo((t - sh.glideT) / 400) : 1);
    if (v === 'drop') dk = dim * eo((t - sh.hitT + 120) / 300);
    if (after >= 0) dk *= 1 - eo(after / 500) * 0.7;
    X.fillStyle = cal ? 'rgba(6,4,12,' + dk.toFixed(3) + ')' : 'rgba(12,6,24,' + dk.toFixed(3) + ')'; X.fillRect(0, 0, AW, AH);

    /* captain */
    var ps = capPose(sh, t, ch, ct), h = hand(ps.anim, ps.tick), hx = ps.x + h.dx, hy = FEET + bounce + h.dy;
    /* light on him when he holds it */
    if (ps.held && r >= 2) glow(X, hx, hy - 10, 26 + r * 6, col, 0.18 + r * 0.03, 1);
    /* F1: the swing smear: a thick crescent in the rarity colour */
    if (v === 'pose' && ps.anim === 'flurry_a' && ps.held) {
      var h0 = hand('crouch', 0), L = wlen(id) * M4.SCALE + 4, a0 = h0.ang * Math.PI / 180, a1 = h.ang * Math.PI / 180, cx = hx, cy = hy, u = clamp(ps.swing, 0, 1), aE = lerp(a0, a1, eo(u * 1.4));
      X.fillStyle = rgba(col, 0.75 * (1 - u * 0.6)); X.beginPath();
      for (var k = 0; k <= 16; k++) { var an = lerp(a0, aE, k / 16); X.lineTo(cx + Math.sin(an) * L * 1.15, cy - Math.cos(an) * L * 1.15); }
      for (k = 16; k >= 0; k--) { an = lerp(a0, aE, k / 16); var w = 0.45 + 0.4 * Math.sin(Math.PI * k / 16); X.lineTo(cx + Math.sin(an) * L * (1.15 - w), cy - Math.cos(an) * L * (1.15 - w)); }
      X.closePath(); X.fill();
      X.fillStyle = rgba('#FFFFFF', 0.8 * (1 - u)); X.beginPath();
      for (k = 0; k <= 16; k++) { an = lerp(a0, aE, k / 16); X.lineTo(cx + Math.sin(an) * L * 1.15, cy - Math.cos(an) * L * 1.15); }
      for (k = 16; k >= 0; k--) { an = lerp(a0, aE, k / 16); X.lineTo(cx + Math.sin(an) * L * 1.02, cy - Math.cos(an) * L * 1.02); }
      X.closePath(); X.fill();
    }
    PEOPLE.draw(X, me, R(ps.x), FEET + bounce, { size: 'stage', anim: ps.anim, tick: ps.tick, noWeapon: true });
    if (ps.held && d) M4.drawW(X, d, hx, hy, h.ang, STATE_S[id] || 0, 0);
    if (ps.held && t - (ch === 'equip' ? ct + (v === 'drop' ? 160 : v === 'showcase' ? 380 : 0) : sh.catchT) < 400) sparks(X, hx, hy - 8, t - (ch === 'equip' ? ct + (v === 'drop' ? 160 : v === 'showcase' ? 380 : 0) : sh.catchT), 12 + r * 4, col, sh.seed + 3, 0.9);

    /* ---- F1: the burst and the flight */
    if (v === 'pose' && d && t < sh.catchT) {
      var fl = sh.catchT * 0.4, fa = t / Math.max(1, fl), bR = (14 + r * 6) * eo(fa);
      if (r >= 2) rays(X, SP[0], SP[1], 5 + r, (50 + r * 22) * eo(t / 200), 0.42, col, 0.22 + r * 0.03, t / 1400);
      glow(X, SP[0], SP[1], bR * 1.6, col, 0.5, 1); disc(X, SP[0], SP[1], bR * 0.5, '#FFFFFF', 0.85 * (1 - eo((t - fl) / 300)), 1);
      if (t >= fl * 0.4) { var u2 = clamp((t - fl) / Math.max(1, sh.catchT - fl), 0, 1), q = eo(u2), ph = hand('crouch', 0), tx = CAPX + ph.dx, ty = FEET + ph.dy,
        x = lerp(SP[0], tx, q), y = lerp(SP[1], ty, q) - Math.sin(Math.PI * u2) * (30 + r * 8), ang = q16(ph.ang + (1 - q) * 1080);
        for (var tr = 3; tr >= 1; tr--) { var u3 = Math.max(0, u2 - tr * 0.06), q3 = eo(u3); disc(X, lerp(SP[0], tx, q3), lerp(SP[1], ty, q3) - Math.sin(Math.PI * u3) * (30 + r * 8) - 8, 5 - tr, col, 0.8 - tr * 0.2, 1); }
        M4.drawW(X, d, x, y, ang, STATE_S[id] || 0, 0); }
    }
    if (v === 'pose' && t >= sh.catchT) { var ca = t - sh.catchT; if (ca < 260) { disc(X, hx, hy - 10, (10 + r * 4) * eo(ca / 120), '#FFFFFF', 0.9 * (1 - ca / 260), 1); }
      if (r >= 4 && ca < 700) ring(X, CAPX, FEET, eo(ca / 700) * (80 + r * 20), 2, 0.28, col, 0.9 * (1 - ca / 700)); }

    /* ---- F3: the drop, the stick, the shockwave */
    if (v === 'drop' && d && !(ch && after >= 160 && ch === 'equip')) {
      var md = midDef(id), Lm = wlen(id) * kOf(md), wob = 0, gy, ang3 = 180;
      if (t < sh.hitT) { var uf = t / Math.max(1, sh.hitT); gy = lerp(-Lm - 30, DY + 6 - Lm, ei(uf));
        var sx = DX; X.fillStyle = rgba(col, 0.55); for (var st = 0; st < 3; st++) X.fillRect(R(sx - 5 + st * 5), R(gy - 60 - st * 14), 3, 60 + st * 10); }
      else { var ha = t - sh.hitT; gy = DY + 6 - Lm; wob = 14 * Math.exp(-ha / 260) * Math.sin(ha / 38); ang3 = 180 + wob; }
      var pull = (ch === 'equip' && after >= 0) ? eo(after / 160) * 10 : 0;
      if (ch === 'collect' && after >= 0) { /* it leaves: the slot stays */ }
      else {
        X.save(); if (t >= sh.hitT) { X.beginPath(); X.rect(0, 0, AW, DY + 1); X.clip(); }
        if (t >= sh.hitT && r >= 2) glow(X, DX, DY - Lm * 0.5, Lm * 0.5, col, 0.28, 1.4);
        var gq = q16(ang3) === 180 ? 180 : ang3;
        wGrip(X, md, id, ang3, DX, gy - pull, 1, t >= sh.hitT ? col : null);
        X.restore();
      }
      if (t >= sh.hitT) { var hb = t - sh.hitT;
        rect(X, DX - 6, DY, 12, 3, INK); rect(X, DX - 14, DY + 1, 6, 1, '#3A2414'); rect(X, DX + 8, DY + 1, 7, 1, '#3A2414'); rect(X, DX - 20, DY + 3, 6, 1, '#3A2414');
        if (hb < 120) { disc(X, DX, DY, 30 + r * 8, '#FFFFFF', 0.9 * (1 - hb / 120), 0.35); }
        ring(X, DX, DY, eo(hb / 650) * (70 + r * 40), 3, 0.3, col, 0.95 * (1 - clamp(hb / 650, 0, 1)));
        if (r >= 3) ring(X, DX, DY, eo((hb - 90) / 650) * (50 + r * 30), 2, 0.3, '#FFFFFF', 0.7 * (1 - clamp((hb - 90) / 650, 0, 1)));
        dust(X, DX, DY + 2, hb, 8 + r * 3, 0.7 + r * 0.2, sh.seed); sparks(X, DX, DY - 6, hb, 10 + r * 5, col, sh.seed + 9, 1 + r * 0.15);
        if (r >= 4 && hb < 900) { var pa = 1 - hb / 900, pw = 14 + r * 3; X.fillStyle = rgba(col, 0.35 * pa); X.fillRect(R(DX - pw), 0, R(pw * 2), DY); X.fillStyle = rgba('#FFFFFF', 0.5 * pa); X.fillRect(R(DX - pw * 0.3), 0, R(pw * 0.6), DY); }
      }
      if (ch === 'equip' && after >= 0 && after < 400) { dust(X, DX, DY + 2, after, 8, 0.6, sh.seed + 4); }
    }
  }

  /* ------------------------------------------------ the card (screen) */
  function sailShape(C, w, h, seed, inflate) {
    /* a torn sail: rows of 4 px, ragged ends, two bites out of the edges */
    var rr = rng(seed), rows = R(h / 4), out = [];
    for (var i = 0; i < rows; i++) { var jl = R(rr() * 4) * 4 + (i % 5 === 2 ? 12 : 0), jr = R(rr() * 4) * 4 + (i % 7 === 4 ? 16 : 0); out.push([-w / 2 + jl - inflate, i * 4 - h / 2, w - jl - jr + inflate * 2, 4]); }
    if (inflate) { out.push([-w / 2 + 8 - inflate, -h / 2 - inflate, w - 16 + inflate * 2, inflate]); out.push([-w / 2 + 8 - inflate, h / 2, w - 16 + inflate * 2, inflate]); }
    return out;
  }
  function fitFont(C, txt, max, size) { var s = size; C.font = s + 'px "Jersey 25"'; while (s > 24 && C.measureText(txt).width > max) { s -= 2; C.font = s + 'px "Jersey 25"'; } return s; }
  function fmtN(n) { n = Math.max(1, R(n)); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function card(V, sh, t, ch, ct) {
    var v = sh.v, r = sh.r, col = sh.col, cal = r === 6, it = sh.it, a = t - sh.cardT, after = ch ? t - ct : -1;
    if (a < 0 && v !== 'showcase') return;
    var fade = after >= 0 ? 1 - eo(after / 220) : 1; if (fade <= 0) return;
    var scale = [0.82, 0.86, 0.92, 0.96, 1, 1, 1][r], slideX = 0, slideY = 0, unf = 1;
    if (v === 'pose') slideX = (1 - eb(a / 320)) * 560;
    if (v === 'drop') slideY = (1 - eb(a / 340)) * 520;
    if (v === 'showcase') unf = eo((t - sh.glideT) / 320);
    V.save(); V.globalAlpha = fade; V.translate(CCX + slideX, 400 + slideY); V.scale(scale, scale); V.translate(-CCX, -400);
    /* backlight behind the weapon: stepped discs and slow rays, bigger by rarity */
    var bl = v === 'showcase' ? eo((t - sh.glideT) / 300) : eo(a / 250);
    if (bl > 0 && v !== 'showcase') {
      glow(V, CCX + 10, WCY, (110 + r * 22) * bl, col, cal ? 0.32 : 0.24 + r * 0.025, 0.9);
      if (r >= 2) rays(V, CCX + 10, WCY, 6 + r, (190 + r * 40) * bl, 0.3, col, 0.1 + r * 0.022, t / 2600);
    }
    /* the sail */
    var sw = 560, shh = 104, sx = CCX, sy = SAILY;
    if (unf > 0) {
      V.save(); V.translate(sx, sy); V.rotate(-0.045); V.scale(unf, 1);
      var seed = 31 + (it.serial || 7);
      V.fillStyle = INK; sailShape(V, sw, shh, seed, 6).forEach(function (q) { V.fillRect(q[0], q[1] + 6, q[2], q[3]); });   // the drop shadow
      V.fillStyle = cal ? '#05030A' : INK; sailShape(V, sw, shh, seed, 5).forEach(function (q) { V.fillRect(q[0], q[1], q[2], q[3]); });
      var cloth = cal ? '#F4F0FF' : col, shade = cal ? '#A8A0C0' : mix(col, LAD[r].d, 0.55), hi = mix(cloth, '#FFFFFF', 0.45);
      sailShape(V, sw, shh, seed, 0).forEach(function (q, i, all) { V.fillStyle = i < 2 ? hi : i > all.length - 5 ? shade : (i % 9 === 5 ? mix(cloth, shade, 0.4) : cloth); V.fillRect(q[0], q[1], q[2], q[3]); });
      /* stitched seams: thick, two of them */
      V.fillStyle = rgba(cal ? '#140C1C' : LAD[r].d, 0.45); [-150, 150].forEach(function (u) { V.fillRect(u, -shh / 2 + 6, 6, shh - 12); });
      /* the name */
      var nm = (it.name || it.id || '').toUpperCase(), fs = fitFont(V, nm, sw - 150, 74); V.textAlign = 'center'; V.textBaseline = 'middle';
      V.fillStyle = cal ? '#FFFFFF' : hi; V.fillText(nm, 40, 4); V.fillStyle = INK; V.fillText(nm, 40, 0);
      V.restore();
    }
    /* rarity tag, EPIC up: a dark ribbon above the sail */
    if (r >= 3 && unf > 0.9) { var tg = LAD[r].n, ta = eo((a - 120) / 200); if (ta > 0) { V.font = '34px "Jersey 25"'; var tw = V.measureText(tg).width + 36, tx = CCX + 170, ty = SAILY - 76 + (1 - ta) * 14;
      V.globalAlpha = fade * ta; V.fillStyle = INK; V.fillRect(R(tx - tw / 2) - 4, ty - 4, R(tw) + 8, 44); V.fillStyle = cal ? '#05030A' : LAD[r].d; V.fillRect(R(tx - tw / 2), ty, R(tw), 36);
      V.fillStyle = col; V.fillRect(R(tx - tw / 2), ty, R(tw), 4); V.textAlign = 'center'; V.textBaseline = 'middle'; V.fillStyle = cal ? '#FFFFFF' : col; V.fillText(tg, tx, ty + 19); V.globalAlpha = fade; } }
    /* the weapon, big */
    var d = wdef(it.id);
    if (d && v !== 'showcase' && !(ch === 'collect' && after >= 0)) { var bd = bigDef(it.id), bob = R(Math.sin(t / 420) * 3) * 2, wa = clamp(a / 160, 0, 1);
      wAt(V, bd, it.id, 52, CCX + 10, WCY + bob, 2, cal ? '#FFFFFF' : col, wa); }
    /* "1 in N" and the serial: small, under the sail */
    if (unf > 0.9) { var na = eo((a - 200) / 220); V.globalAlpha = fade * na; V.textBaseline = 'middle'; V.textAlign = 'left'; V.font = '34px "Jersey 25"';
      var oneIn = '1 in ' + fmtN(it.oneIn || 2), ser = '#' + String(it.serial || 1).padStart(4, '0'); V.fillStyle = INK; V.fillText(oneIn, CCX - 168 + 3, SAILY + 82 + 3); V.fillStyle = CREAM; V.fillText(oneIn, CCX - 168, SAILY + 82);
      var ow = V.measureText(oneIn).width; V.font = '28px "Jersey 25"'; V.fillStyle = INK; V.fillText(ser, CCX - 168 + ow + 24 + 2, SAILY + 84 + 2); V.fillStyle = '#B8B0D0'; V.fillText(ser, CCX - 168 + ow + 24, SAILY + 84); V.globalAlpha = fade; }
    /* the grade: a big painted letter on a scalloped seal, slammed on the sail's left end */
    var gT = (v === 'showcase' ? sh.glideT + 260 : sh.cardT + 180), ga = t - gT;
    if (ga >= 0) { var g = it.grade || 'C', gc = GRADE[g] || '#FFFFFF', gs = ga < 170 ? lerp(2.1, 1, eo(ga / 170)) : 1 + 0.08 * Math.max(0, Math.sin(Math.PI * (ga - 170) / 140)) * (ga < 310 ? 1 : 0), gx = CCX - 262, gy = SAILY + 6;
      V.save(); V.translate(gx, gy); V.scale(gs, gs); V.rotate(-0.08);
      if (ga >= 170 && ga < 520) { var sp2 = rng(sh.seed + 41), ua = (ga - 170) / 350; for (var i = 0; i < 10; i++) { var an = sp2() * 6.283, dd = (58 + sp2() * 40) * eo(ua), z = R((10 - ua * 8) * (0.6 + sp2() * 0.6)); if (z > 0) { V.fillStyle = i % 2 ? gc : INK; V.fillRect(R(Math.cos(an) * dd - z / 2), R(Math.sin(an) * dd - z / 2), z, z); } } }
      V.fillStyle = INK; for (var sc2 = 0; sc2 < 14; sc2++) { var an2 = sc2 / 14 * 6.283; V.beginPath(); V.arc(Math.cos(an2) * 60, Math.sin(an2) * 60, 16, 0, 6.283); V.fill(); }
      V.beginPath(); V.arc(0, 0, 66, 0, 6.283); V.fill();
      V.fillStyle = gc; for (sc2 = 0; sc2 < 14; sc2++) { an2 = sc2 / 14 * 6.283; V.beginPath(); V.arc(Math.cos(an2) * 58, Math.sin(an2) * 58, 11, 0, 6.283); V.fill(); }
      V.beginPath(); V.arc(0, 0, 60, 0, 6.283); V.fill(); V.fillStyle = '#1C1428'; V.beginPath(); V.arc(0, 0, 49, 0, 6.283); V.fill();
      V.textAlign = 'center'; V.textBaseline = 'middle'; V.font = '128px "Jersey 25"'; V.lineJoin = 'round'; V.lineWidth = 10; V.strokeStyle = INK;
      V.fillStyle = mix(gc, INK, 0.5); V.fillText(g, 3, 9); V.strokeText(g, 0, 4); V.fillStyle = gc; V.fillText(g, 0, 4); V.fillStyle = mix(gc, '#FFFFFF', 0.6); V.save(); V.beginPath(); V.rect(-60, -60, 120, 46); V.clip(); V.fillText(g, 0, 4); V.restore();
      if ((g === 'S' || g === 'A') && ga >= 150 && ga < 520) { var ru = (ga - 150) / 370; V.lineWidth = 12 * (1 - ru) + 2; V.strokeStyle = rgba(g === 'S' ? '#FFFFFF' : gc, 1 - ru); V.beginPath(); V.arc(0, 0, 70 + 70 * eo(ru), 0, 6.283); V.stroke(); }
      V.restore(); }
    V.restore();
  }

  /* ---- F2: the showcase weapon (screen) */
  function showcase(V, sh, t, ch, ct) {
    var r = sh.r, col = sh.col, cal = r === 6, id = sh.it.id, d = wdef(id); if (!d) return;
    var after = ch ? t - ct : -1; if (after >= 0) return;   // the choice flight takes over
    var bd = bigDef(id), cx = 640, cy = 300, ang;
    if (t < sh.appT) { /* a gathering star */ var u = t / Math.max(1, sh.appT); glow(V, cx, cy, 30 + 90 * eo(u), col, 0.4 * u, 1); disc(V, cx, cy, 6 + 20 * u, '#FFFFFF', 0.9 * u, 1); return; }
    var a = t - sh.appT, tu = clamp(a / Math.max(1, sh.turnT - sh.appT), 0, 1);
    ang = 52 - 150 * (1 - eo(tu));
    var g = clamp((t - sh.glideT) / 380, 0, 1), ge = eo(g);
    var px = lerp(cx, CCX + 10, ge), py = lerp(cy, WCY, ge) + R(Math.sin(t / 420) * 3) * 2;
    var rl = (1 - ge * 0.35);
    rays(V, px, py, 7 + r, (260 + r * 50) * rl * eo(a / 300), 0.3, col, (0.1 + r * 0.025), t / 2200);
    glow(V, px, py, (130 + r * 26) * eo(a / 260), col, cal ? 0.36 : 0.26 + r * 0.02, 0.9);
    /* motes rising */
    var mr = rng(sh.seed + 13); for (var i = 0; i < 18 + r * 4; i++) { var mx = px + (mr() - 0.5) * 420, sp = 30 + mr() * 40, my = py + 160 - ((a / 1000 * sp + mr() * 300) % 320), z = mr() < 0.3 ? 4 : 2; rect(V, mx, my, z, z, i % 4 ? col : '#FFFFFF'); }
    wAt(V, bd, id, ang, px, py, 2, cal ? '#FFFFFF' : col);
    if (a < 220) { V.fillStyle = rgba('#FFFFFF', 0.85 * (1 - a / 220)); var sl = M4.silW(bd, ang, STATE_S[id] || 0, 0, false, '#FFFFFF'), L = wlen(id) * kOf(bd), an = ang * Math.PI / 180, gx = px - 0.5 * L * Math.sin(an) * 2, gy = py + 0.5 * L * Math.cos(an) * 2;
      V.save(); V.globalAlpha = 1 - a / 220; V.imageSmoothingEnabled = false; V.drawImage(sl.c, R(gx - sl.ox * 2), R(gy - sl.oy * 2), sl.c.width * 2, sl.c.height * 2); V.restore(); }
  }

  /* ---- the choice: flights (screen) */
  function flights(V, sh, t, ch, ct) {
    if (!ch) return; var after = t - ct, id = sh.it.id, d = wdef(id); if (!d || after < 0) return; var r = sh.r, col = sh.col, bd = bigDef(id);
    if (ch === 'collect' && after < 520) { var u = eo(after / 460), sx = sh.v === 'drop' ? DX * 2 : CCX + 10, sy = sh.v === 'drop' ? (DY - wlen(id) * kOf(midDef(id)) * 0.5) * 2 : WCY;
      if (sh.v === 'pose' && t < sh.cardT) { sx = CAPX * 2; sy = (FEET - 20) * 2; }
      var x = lerp(sx, BAG[0], u), y = lerp(sy, BAG[1], u) - Math.sin(Math.PI * u) * 140, sc = lerp(2, 0.5, u);
      if (after < 460) wAt(V, bd, id, q16(52 + after * 1.4), x, y, sc, col);
      for (var k = 1; k <= 3; k++) { var uk = eo(Math.max(0, after - k * 40) / 460); disc(V, lerp(sx, BAG[0], uk), lerp(sy, BAG[1], uk) - Math.sin(Math.PI * uk) * 140, 9 - k * 2, col, 0.7 - k * 0.15, 1); }
    }
    if (ch === 'equip' && sh.v === 'showcase' && after < 380) { var u2 = eo(after / 380), hh = hand('idle', 0), tx = (CAPX + hh.dx) * 2, ty = (FEET + hh.dy) * 2;
      var gx = lerp(CCX + 10, tx, u2), gy = lerp(WCY, ty, u2) - Math.sin(Math.PI * u2) * 80; wAt(V, bd, id, q16(52 + after * 0.9), gx, gy, lerp(2, 2 * M4.SCALE / kOf(bd), u2), col); }
    if (ch === 'equip' && after < 700) { var ea = after - (sh.v === 'drop' ? 160 : sh.v === 'showcase' ? 380 : 0); if (ea >= 0) {
      var cxs = (sh.v === 'drop' ? DX - 26 : CAPX) * 2, cys = FEET * 2; ring(V, cxs, cys, eo(ea / 500) * (160 + r * 40), 4, 0.3, GOLD, 0.95 * (1 - clamp(ea / 500, 0, 1)));
      if (ea < 160) { V.fillStyle = rgba('#FFF4D8', 0.35 * (1 - ea / 160)); V.fillRect(0, 0, 1280, 720); } } }
  }

  /* ---- the buttons (screen) */
  function bagIcon(V, x, y, s, col) {
    var p = function (a, b, w, h, c) { V.fillStyle = c; V.fillRect(R(x + a * s), R(y + b * s), R(w * s), R(h * s)); };
    p(-7, -3, 14, 12, INK); p(-6, -2, 12, 10, '#C9A87C'); p(-6, 5, 12, 3, '#8C6B4A'); p(-4, -6, 8, 4, INK); p(-3, -5, 6, 3, '#C9A87C'); p(-5, -3, 10, 1, '#8C6B4A'); p(-2, 0, 4, 4, col);
  }
  function buttons(V, sh, t, ch, ct) {
    var a = t - sh.T; if (a < 0) return; var after = ch ? t - ct : -1, fade = after >= 0 ? 1 - eo(after / 200) : 1; if (fade <= 0 && !(ch === 'collect' && after < OUT)) return;
    var rise = (1 - eo(a / 180)) * 40;
    V.save(); V.globalAlpha = Math.max(0, fade) * eo(a / 140);
    /* EQUIP NOW: big, gold, alive */
    var pul = 1 + 0.025 * Math.sin(a / 160), e = EQ; V.save(); V.translate(e.x + e.w / 2, e.y + e.h / 2 + rise); V.scale(pul, pul);
    disc(V, 0, 6, e.w * 0.62, GOLD, 0.16 + 0.06 * Math.sin(a / 160), 0.42);
    V.fillStyle = INK; V.fillRect(-e.w / 2 - 5, -e.h / 2 - 5, e.w + 10, e.h + 16); V.fillStyle = '#E07A10'; V.fillRect(-e.w / 2, -e.h / 2, e.w, e.h + 6);
    V.fillStyle = GOLD; V.fillRect(-e.w / 2, -e.h / 2, e.w, e.h - 4); V.fillStyle = '#FFF0A8'; V.fillRect(-e.w / 2, -e.h / 2, e.w, 7); V.fillRect(-e.w / 2, -e.h / 2, 7, e.h - 4);
    var gl = ((a % 1800) / 1800) * (e.w + 120) - 60 - e.w / 2; if (gl < e.w / 2 - 14) { V.fillStyle = 'rgba(255,255,255,0.55)'; V.fillRect(R(Math.max(-e.w / 2, gl)), -e.h / 2 + 7, 14, e.h - 11); }
    V.textAlign = 'center'; V.textBaseline = 'middle'; V.font = '64px "Jersey 25"'; V.fillStyle = '#FFF0A8'; V.fillText('EQUIP NOW', 0, 2); V.fillStyle = '#3A1A02'; V.fillText('EQUIP NOW', 0, -1);
    V.restore();
    /* COLLECT: smaller, beside it; it fills up while the player waits (6 s, then it collects by itself) */
    var c = CO, fillU = ch ? 0 : clamp(a / AFK, 0, 1), cy = c.y + rise;
    V.fillStyle = INK; V.fillRect(c.x - 4, cy - 4, c.w + 8, c.h + 12); V.fillStyle = '#16122A'; V.fillRect(c.x, cy, c.w, c.h + 4); V.fillStyle = '#2C2650'; V.fillRect(c.x, cy, c.w, c.h);
    V.fillStyle = '#463E7A'; V.fillRect(c.x, cy, R(c.w * fillU), c.h); V.fillStyle = '#4C4480'; V.fillRect(c.x, cy, c.w, 5);
    var bump = ch === 'collect' && after >= 440 && after < 640 ? 1 + 0.35 * Math.sin(Math.PI * (after - 440) / 200) : 1;
    V.save(); V.globalAlpha = 1; V.translate(BAG[0], BAG[1] + rise); V.scale(bump, 1 / Math.sqrt(bump)); bagIcon(V, 0, 0, 3, sh.col); V.restore(); V.globalAlpha = Math.max(0, fade) * eo(a / 140);
    V.font = '38px "Jersey 25"'; V.textAlign = 'left'; V.fillStyle = INK; V.fillText('COLLECT', c.x + 64 + 2, cy + c.h / 2 + 2); V.fillStyle = CREAM; V.fillText('COLLECT', c.x + 64, cy + c.h / 2);
    V.restore();
    if (ch === 'collect' && after >= 0 && after < OUT) { V.save(); V.globalAlpha = 1; V.translate(BAG[0], BAG[1]); V.scale(bump, 1 / Math.sqrt(bump)); bagIcon(V, 0, 0, 3, sh.col); V.restore();
      if (after >= 440) sparks(V, BAG[0], BAG[1] - 10, after - 440, 14 + sh.r * 3, sh.col, sh.seed + 61, 1, 4); }
  }

  /* ------------------------------------------------ one frame */
  function shakeOf(sh, t, ch, ct) {
    var m = SHK[sh.r], at = sh.v === 'drop' ? sh.hitT : sh.v === 'pose' ? sh.catchT : sh.appT, a = t - at;
    if (!m || a < 0 || a > 380) return [0, 0]; var k = m * (1 - a / 380), b = Math.floor(t / 40); return [R((hash(b, 1) - 0.5) * 2 * k), R((hash(b, 2) - 0.5) * 2 * k)];
  }
  function draw(V, sh, t, ch, ct) {
    var s = shakeOf(sh, t, ch, ct);
    scene(sh, t, ch, ct);
    V.save(); V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.fillStyle = '#05030A'; V.fillRect(0, 0, 1280, 720);
    V.drawImage(art, 0, 0, AW, AH, s[0] - 8, s[1] - 8, 1296, 736);
    /* the reveal flash: size of show = size of event */
    var ft = sh.v === 'drop' ? sh.hitT : sh.v === 'pose' ? sh.catchT : sh.appT, fa = t - ft;
    if (sh.r >= 4 && fa >= 0 && fa < 200) { V.fillStyle = rgba(sh.r === 6 ? '#FFFFFF' : mix(sh.col, '#FFFFFF', 0.5), (sh.r >= 5 ? 0.6 : 0.38) * (1 - fa / 200)); V.fillRect(0, 0, 1280, 720); }
    /* a soft dark band behind the card so the deck never fights it */
    var ca = sh.v === 'showcase' ? t - sh.glideT : t - sh.cardT, cf = (ch ? 1 - eo((t - ct) / 300) : 1) * eo(ca / 300);
    if (ca >= 0 && cf > 0) { for (var k = 0; k < 8; k++) { V.fillStyle = 'rgba(8,4,16,' + (0.07 * cf).toFixed(3) + ')'; V.fillRect(560 + k * 30, 0, 1280, 720); } }
    V.translate(s[0], s[1]);
    if (sh.v === 'showcase') showcase(V, sh, t, ch, ct);
    card(V, sh, t, ch, ct);
    buttons(V, sh, t, ch, ct);
    flights(V, sh, t, ch, ct);
    V.restore();
  }

  /* ------------------------------------------------ live */
  function inRect(x, y, b) { return x >= b.x - 6 && x <= b.x + b.w + 6 && y >= b.y - 6 && y <= b.y + b.h + 10; }
  function play(V, item, opts, done) {
    opts = opts || {}; var sh = newShow(opts.variant || 'pose', item, opts.seed || (1 + Math.floor(Math.random() * 99999))), t0 = performance.now(), off = 0, ch = null, ct = 0, fin = false, live = true, cv = V.canvas;
    function now() { return performance.now() - t0 + off; }
    function choose(c) { if (ch || fin) return; var t = now(); if (t < sh.T) { off += sh.T - t; t = sh.T; } ch = c; ct = t; }
    function onDown(e) { var b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 1280, y = (e.clientY - b.top) / b.height * 720, t = now();
      if (ch) return; if (t < sh.T) { off += sh.T - t; return; } if (inRect(x, y, EQ)) choose('equip'); else if (inRect(x, y, CO)) choose('collect'); }
    function onKey(e) { if (e.key === 'Enter') choose('equip'); }
    cv.addEventListener('pointerdown', onDown); addEventListener('keydown', onKey);
    function loop() { if (!live) return; var t = now();
      if (!ch && t >= sh.T + AFK) choose('collect');
      if (ch && t - ct >= OUT && !fin) { fin = true; draw(V, sh, ct + OUT, ch, ct); stop(); if (done) done(ch); return; }
      draw(V, sh, t, ch, ct); requestAnimationFrame(loop); }
    function stop() { live = false; cv.removeEventListener('pointerdown', onDown); removeEventListener('keydown', onKey); }
    requestAnimationFrame(loop);
    return { stop: stop, choose: choose, t: now, show: sh };
  }

  window.FINALE = {
    variants: ['pose', 'showcase', 'drop'], BT: BT, OUT: OUT, AFK: AFK, LAD: LAD, GRADE: GRADE,
    play: play,
    /* a still: variant, item, t (ms), optional choice and its time */
    frame: function (V, item, opts, t, choice, ct) { var sh = newShow((opts && opts.variant) || 'pose', item, (opts && opts.seed) || 7); draw(V, sh, t, choice || null, ct || 0); return { T: sh.T }; },
    ready: function (cb) { if (ok) cb(); else waiters.push(cb); },
    errors: function () { return ERR.slice(); }
  };
  PEOPLE.ready(function () {
    me = PEOPLE.avatar();
    var n = 0; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = IMG[k]; if (im.complete && im.naturalWidth) n++; else im.addEventListener('load', function () { if (++n === 4) go(); }); }); if (n === 4) go();
    function go() { (document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve()).then(function () { ok = true; waiters.splice(0).forEach(function (f) { f(); }); }); }
  });
})();
