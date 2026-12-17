/* f4 THE HUD PLAYS ALONG: a whole-flow mockup (Opus 5.5 flow builder f4, owner entry 186, 2026-12-16).
   From the REAL fight (slice2, captured 1:1: world canvas + HUD layer, cap.js) -> the Warden falls -> the HUD does not just leave, it PLAYS:
   the stage plate's skulls crack and the plate itself becomes BOSS DEFEATED -> REWARD!; a shockwave from the boss knocks every other piece off its nearest edge;
   the DMG/S chip stays and turns into the LUCK counter that feeds the seals; the LV portrait becomes the reaction close-up; the four skill cards flip over and
   come back as the crew's comic panels at LEGENDARY; after EQUIP NOW everything returns and the WEAPON card lands with the Noonblade and the game's own NEW tag.
   Path: DIAMOND chest (b15's ice birth) -> seals (b11) + counter (b12) -> EPIC gravity (b10) -> LEGENDARY sunburst + comic page (a08) -> THE WEAPON (b13/w2, weapon.js) -> back.
   Knobs (honesty check): ?o=UXUU (seal outcomes: U surge, X exhale), ?leg=0 (the counter's charge does not land LEGENDARY), ?t0=ms (start time). */
(function () {
  'use strict';
  var R = Math.round, PI2 = Math.PI * 2;
  var Q = new URLSearchParams(location.search);
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function sm(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function back(u) { u = clamp(u, 0, 1); var s = 1.7; return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function hex3(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(h, a) { var c = hex3(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function px(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(R(x), R(y), R(w || 1), R(h || 1)); }
  function line(g, x0, y0, x1, y1, col, th) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; g.fillStyle = col; th = th || 1; for (var i = 0; i <= n; i++) g.fillRect(R(x0 + (x1 - x0) * i / n), R(y0 + (y1 - y0) * i / n), th, th); }
  function ringE(g, cx, cy, rx, ry, col, th) { if (rx < 1) return; g.fillStyle = col; var n = Math.max(24, R(rx * 3)); for (var q = 0; q < n; q++) { var a = q / n * PI2; g.fillRect(R(cx + Math.cos(a) * rx), R(cy + Math.sin(a) * ry), th || 1, th || 1); } }
  function disc(g, cx, cy, r, col) { g.fillStyle = col; for (var y = -r; y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y + r * 0.6)); g.fillRect(R(cx - w), R(cy + y), w * 2 + 1, 1); } }
  function poly(g, pts, col) { var y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); g.fillStyle = col;
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var xs = []; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y + 0.5 && b[1] > y + 0.5) || (b[1] <= y + 0.5 && a[1] > y + 0.5)) xs.push(a[0] + (y + 0.5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      if (xs.length >= 2) { xs.sort(function (p, q) { return p - q; }); g.fillRect(R(xs[0]), y, Math.max(1, R(xs[xs.length - 1]) - R(xs[0])), 1); } } }
  function burst(g, x, y, age, n, cols, seed, sp, life, grav) { life = life || 600; if (age < 0 || age > life) return; var u = age / life;
    for (var i = 0; i < n; i++) { var an = hash(seed, i) * PI2, v = (0.4 + hash(seed + 1, i)) * sp, d = v * eo(u) * 30, X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d * 0.85 + (grav === undefined ? 14 : grav) * u * u;
      g.globalAlpha = 1 - u * u; g.fillStyle = cols[i % cols.length]; var z = hash(seed + 2, i) < 0.3 ? 2 : 1; g.fillRect(R(X), R(Y), z, z); } g.globalAlpha = 1; }
  function shakeAt(t, t0, dur, mag, seed) { var a = t - t0; if (a < 0 || a > dur) return [0, 0]; var m = mag * (1 - a / dur), b = Math.floor(t / 33); return [R((hash(b, seed) - 0.5) * 2 * m), R((hash(b, seed + 1) - 0.5) * 2 * m)]; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  var SILS = {}; function sil(img, col) { var k = (img.__id || (img.__id = Math.random().toString(36).slice(2))) + col; if (SILS[k]) return SILS[k]; var c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return (SILS[k] = c); }

  /* ======================================================== THE PLAN (ms) */
  var OUT = (Q.get('o') || 'UXUU').toUpperCase().split(''), LEG = Q.get('leg') !== '0';
  var T = { kill: 3000 };
  T.drain = T.kill + 60; T.crack = T.kill + 260; T.skullsOff = T.kill + 640;
  T.wave0 = T.kill + 120;                                  // the shockwave leaves the boss's body
  T.flip1 = T.kill + 900; T.drop = T.kill + 1400; T.flip2 = T.kill + 2700; T.bannerOut = T.kill + 4000;
  T.wipe = T.kill + 3900; T.wide1 = T.wipe + 700; T.cut = T.wide1 + 900;   // overcast + snow from the left, the frost line, then the close shot
  T.spike0 = T.cut + 250; T.lean = T.spike0 + 1150; T.fuse = T.lean + 350; T.plate = T.fuse + 300; T.sealsIn = T.fuse + 1500;
  var SEALX = [-27, -9, 9, 27], ORDER = [0, 3, 1, 2];
  T.taps = []; (function () { var t = T.sealsIn + 700; for (var i = 0; i < 4; i++) { var last = i === 3, st = last ? 760 : 420; T.taps.push({ i: i, seal: ORDER[i], tap: t, snap: t + st, out: OUT[i] || 'X', last: last }); t += st + (i === 2 ? 2100 : 1850); } })();
  var LAST = T.taps[3]; T.float = LAST.snap; T.hang = LAST.snap + 900; T.slam = T.hang + 380; T.epicWord = T.slam + 250;
  T.charge = T.slam + 1900; T.stream = T.charge + 900; T.res = T.stream + 900;          // the counter's big charge -> its stream into the lock gem -> the resolve
  T.chipIn = T.res + 200; T.zoom = T.res + 900; T.face = T.res + 1700; T.gold = T.face + 1150; T.burst = T.face + 1350;
  T.panels = T.burst + 650; T.word = T.burst + 1250; T.wpn = T.burst + 3400;            // LEGENDARY's end -> THE WEAPON (weapon.js), offset below
  var WOFF0 = 300;                                                                      // weapon.js time at T.wpn
  T.tap = 0; T.ret = 0; T.dur = 0;                                                      // set at boot from weapon.js's T

  /* ======================================================== ASSETS */
  var IM = {}, pending = 0, ERR = [];
  function load(n, src) { pending++; var im = new Image(); im.onload = function () { pending--; }; im.onerror = function () { ERR.push('missing ' + src); pending--; }; im.src = src; IM[n] = im; return im; }
  var NA = 60, NK = 22, C0 = 3, NC = 100;
  function pad(i) { return ('00' + i).slice(-3); }
  for (var i = 0; i < NA; i++) { load('Aw' + i, 'cap/A-w' + pad(i) + '.webp'); load('Ah' + i, 'cap/A-h' + pad(i) + '.webp'); }
  for (i = 0; i < NK; i++) load('Kw' + i, 'cap/K-w' + pad(i) + '.webp');
  for (i = C0; i < NC; i++) { load('Cw' + i, 'cap/C-w' + pad(i) + '.webp'); load('Ch' + i, 'cap/C-h' + pad(i) + '.webp'); }
  load('plate2', 'cap/plate-sea2.png'); load('deck2', 'art/deck-sea2.png'); load('diamond', 'art/type-diamond.png'); load('coins', 'art/coins.png');
  load('sealkit', '../../revealkit-art/seals/seal_iron.png');
  ['captain', 'wren', 'brakka', 'tide'].forEach(function (n) { load('bust_' + n, '../../revealkit-art/busts/busts_' + n + '.png'); });
  load('font', 'art/noonblade.png');

  /* ======================================================== HUD PIECES (cut from the real HUD layer, stage px, 1:1) */
  var BOX = { chip: [8, 2, 236, 90], pause: [250, 8, 96, 65], auto: [352, 8, 98, 65], plate: [456, 4, 368, 78], speed: [832, 8, 104, 65], settings: [941, 8, 121, 65], gold: [1068, 8, 204, 60],
    modes: [556, 84, 168, 35], next: [749, 88, 295, 22], dmg: [1072, 84, 196, 28], wren: [8, 543, 138, 39], sorrel: [151, 543, 137, 39], cap: [8, 584, 120, 22], hp: [8, 606, 284, 34],
    card0: [306, 518, 230, 126], card1: [548, 518, 230, 126], card2: [790, 518, 230, 126], card3: [1032, 518, 230, 126], dock: [0, 636, 1280, 84] };
  var CARDS = ['card0', 'card1', 'card2', 'card3'];
  function cut(img) {
    var P = {}; Object.keys(BOX).forEach(function (k) { var b = BOX[k], c = mk(b[2], b[3]), g = c.getContext('2d'); g.drawImage(img, b[0], b[1], b[2], b[3], 0, 0, b[2], b[3]);
      if (k === 'dock') CARDS.forEach(function (ck) { var cb = BOX[ck]; g.clearRect(cb[0] - b[0], cb[1] - b[1], cb[2], cb[3]); });
      if (k === 'dock') g.clearRect(BOX.hp[0] - b[0], 0, BOX.hp[2], BOX.hp[1] + BOX.hp[3] - b[1]);
      P[k] = { c: c, x: b[0], y: b[1], w: b[2], h: b[3] }; }); return P; }
  var HA = null, HC = null, BACKC = null, PLATE = {}, LUCKC = null;

  /* the card's back (the HUD's own navy + gold rim) */
  function bakeBack(face) { var c = mk(230, 126), g = c.getContext('2d'); g.drawImage(face, 0, 0); g.globalCompositeOperation = 'source-atop';
    px(g, 6, 6, 218, 110, '#131C40'); for (var y = 14; y < 108; y += 8) for (var x = 14 + ((y / 8) % 2) * 8; x < 216; x += 16) px(g, x, y, 4, 4, '#1C2858');
    px(g, 10, 10, 210, 4, '#FFC83A'); px(g, 10, 108, 210, 4, '#FFC83A'); px(g, 10, 10, 4, 102, '#FFC83A'); px(g, 216, 10, 4, 102, '#FFC83A');
    poly(g, [[115, 30], [124, 52], [146, 61], [124, 70], [115, 92], [106, 70], [84, 61], [106, 52]], '#05070F'); poly(g, [[115, 34], [122, 54], [142, 61], [122, 68], [115, 88], [108, 68], [88, 61], [108, 54]], '#FFC83A'); poly(g, [[115, 44], [119, 57], [130, 61], [119, 65], [115, 78], [111, 65], [100, 61], [111, 57]], '#FFE27A'); px(g, 111, 57, 8, 8, '#131C40'); g.globalCompositeOperation = 'source-over'; return c; }
  /* the plate's new faces: BOSS DEFEATED, REWARD! (the plate's own frame and fill; Jersey 25 like the HUD) */
  function bakePlate(src, words, col) { var c = mk(368, 78), g = c.getContext('2d'); g.drawImage(src, 0, 0); px(g, 8, 8, 352, 62, '#1E0F40'); px(g, 8, 8, 352, 4, '#3E1E78');
    g.font = "46px 'Jersey 25'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#05070F'; g.strokeText(words, 184, 42); g.fillStyle = col; g.fillText(words, 184, 42); return c; }
  /* LUCK chip: the DMG/S chip's own plate with new words */
  function luckChip(src, val, big) { var c = mk(196, 28), g = c.getContext('2d'); g.drawImage(src, 0, 0); px(g, 6, 4, 184, 20, '#131C40');
    g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = "22px 'Jersey 25'"; g.textAlign = 'left'; g.fillStyle = '#9FB2E0'; g.fillText('LUCK', 12, 15);
    g.textAlign = 'right'; g.font = (big ? 30 : 24) + "px 'Jersey 25'"; g.lineWidth = 4; g.strokeStyle = '#03060E'; g.strokeText('x' + val, 186, 15); g.fillStyle = '#B4F57A'; g.fillText('x' + val, 186, 15); return c; }

  /* ======================================================== ART-PX HELPERS (from b11 / a10: text thresholded at the shot's pixel size) */
  var TXT = {};
  function word(s, size, fill, line1) { var k = s + size + fill + line1; if (TXT[k]) return TXT[k];
    var cv = mk(10, 10), g = cv.getContext('2d'); g.font = size + "px 'Jersey 25'"; var w = Math.ceil(g.measureText(s).width) + 6, h = size + 6; cv.width = w; cv.height = h; g = cv.getContext('2d'); g.font = size + "px 'Jersey 25'"; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 3, h / 2 + 1);
    var d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (var i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] >= 120 ? 1 : 0;
    var out = mk(w, h), o = out.getContext('2d'), od = o.createImageData(w, h), q = od.data, lc = hex3(line1), fc = hex3(fill), hi = [Math.min(255, fc[0] + 70), Math.min(255, fc[1] + 70), Math.min(255, fc[2] + 70)];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var j = y * w + x, col = null; if (m[j]) col = (y > 0 && !m[j - w]) ? hi : fc;
      else { for (var dy = -1; dy <= 1 && !col; dy++) for (var dx = -1; dx <= 1; dx++) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && m[yy * w + xx]) { col = lc; break; } } if (!col && y > 0 && m[(y - 1) * w + x]) col = lc; }
      if (col) { q[j * 4] = col[0]; q[j * 4 + 1] = col[1]; q[j * 4 + 2] = col[2]; q[j * 4 + 3] = 255; } }
    o.putImageData(od, 0, 0); return (TXT[k] = out); }
  var WAX = { 1: ['#3a2a24', '#6e5a4a', '#b8a58a', '#e0d3b8', '#fff4d6'], 2: ['#0c2a16', '#1d5a32', '#2fa048', '#5CE06A', '#c8ffb0'], 3: ['#0a1638', '#1c3a8a', '#2f6fd6', '#4AA0FF', '#bfe6ff'], 4: ['#1e0a34', '#43197a', '#7d36cc', '#B060FF', '#ecc8ff'] };
  var MAPFROM = ['#1a1c2a', '#343850', '#565c78', '#828aa6', '#b8c2dc'], SEALF = {};
  function sealFrame(tier, row, col) { var k = tier + '-' + row + '-' + col; if (SEALF[k]) return SEALF[k]; var cv = mk(48, 40), g = cv.getContext('2d'); g.drawImage(IM.sealkit, col * 48, row * 40, 48, 40, 0, 0, 48, 40);
    var id = g.getImageData(0, 0, 48, 40), d = id.data, w = WAX[tier], map = {}; MAPFROM.forEach(function (h, i) { map[h] = hex3(w[i]); }); map['#ffffff'] = hex3('#FFF4D6');
    for (var i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; var h = '#' + [d[i], d[i + 1], d[i + 2]].map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); var m = map[h]; if (m) { d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; } }
    g.putImageData(id, 0, 0); return (SEALF[k] = cv); }
  var HAND = ['..X....', '.XWX...', '.XWX...', '.XWXXX.', 'XXWWWWX', 'XWWWWWX', 'XWWWWWX', '.XWWWX.', '..XXX..'];
  function drawHand(g, x, y) { for (var r = 0; r < HAND.length; r++) for (var k = 0; k < 7; k++) { var ch = HAND[r][k]; if (ch === 'X') px(g, x + k - 2, y + r, 1, 1, '#140c18'); else if (ch === 'W') px(g, x + k - 2, y + r, 1, 1, '#FFF4D6'); } }
  var STEEL = ['#16121e', '#4c5263', '#838ca0', '#c6cdd9'];
  function drawStrap(g, x, top, bot) { for (var y = top, i = 0; y < bot - 2; y += 3, i++) { if (i % 2 === 0) { px(g, x - 2, y, 5, 4, STEEL[0]); px(g, x - 1, y, 3, 4, STEEL[2]); px(g, x, y + 1, 1, 2, STEEL[0]); px(g, x - 1, y, 1, 1, STEEL[3]); } else { px(g, x - 1, y, 3, 4, STEEL[0]); px(g, x, y, 1, 4, STEEL[3]); } } }

  /* the climb's chest: one DIAMOND chest; the ice skin (b15) until the first surge breaks it, then the round-2 ladder (r2a) with frost baked on every top edge.
     LEGENDARY's heat melts the frost (the frost goes at the burst). */
  var FROST = {};
  function frosted(img) { var k = img.src; if (FROST[k]) return FROST[k]; var w = img.width, h = img.height, c = mk(w, h), g = c.getContext('2d'); g.drawImage(img, 0, 0); var d = g.getImageData(0, 0, w, h).data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; if (d[o + 3] < 128) continue; var up = y === 0 || d[o - w * 4 + 3] < 128, up2 = y > 1 && d[o - w * 8 + 3] < 128;
      if (up) px(g, x, y, 1, 1, '#E8F6FF'); else if (up2 && hash(x, y) < 0.55) px(g, x, y, 1, 1, '#A8D4F4'); }
    for (var x2 = 3; x2 < w - 3; x2 += 7) { var yy = -1; for (var y2 = Math.floor(h * 0.4); y2 < h * 0.6; y2++) { var o2 = (y2 * w + x2) * 4; if (d[o2 + 3] > 128 && d[o2] + d[o2 + 1] + d[o2 + 2] < 120) { yy = y2; break; } } if (yy > 0 && hash(x2, 9) < 0.7) { px(g, x2, yy, 1, 2 + R(hash(x2, 3) * 2), '#CDE8FF'); } }
    return (FROST[k] = c); }
  function chestImg(rung, frost) { var im = rung === 0 ? IM.diamond : window.STAGE.chest('r2a', rung); return frost && rung > 0 ? frosted(im) : im; }
  function rungAt(t) {   /* computed from PAST snaps only (the ratchet) */
    var r = 0; T.taps.forEach(function (e) { if (t >= e.snap && e.out === 'U' && !e.last) r = r === 0 ? 2 : r + 1; }); if (t >= T.slam && LAST.out === 'U') r = Math.max(r, 2) + 1; if (LEG && t >= T.burst) r = 5; return r; }

  /* ======================================================== THE WIDE (the real world, 1:1) */
  function aIdx(t) { return clamp(Math.floor(t / 50), 0, NA - 1); }
  function kIdx(t) { var a = t - T.kill; if (a < 60) return 0; if (a < 360) return 1; return clamp(2 + Math.floor((a - 360) / 60), 2, NK - 1); }   // a 300 ms hit-stop on the X slash
  function drawWorld(c, t) {
    if (t < T.kill) { c.drawImage(IM['Aw' + aIdx(t)], 0, 0); return; }
    var kf = IM['Kw' + kIdx(t)]; c.drawImage(kf, 0, 0);
    /* the overcast front wipes in from the LEFT in ragged 12-px bands (b15's DIAMOND), onto the real next sea's light (the sea 2 plate) */
    var w = seg(t, T.wipe, T.wipe + 700); if (w > 0) { for (var y = 0; y < 720; y += 12) { var e = R((w * 1.25 - 0.25 + (hash(y, 7) - 0.5) * 0.18) * 1280); if (e > 0) c.drawImage(IM.plate2, 0, y, e, 12, 0, y, e, 12); } }
  }
  /* snow (two depths), whole art px of the shot it is in */
  function snow(g, t, W, H, n, sz, seed, sp) { for (var i = 0; i < n; i++) { var life = 3000 + hash(i, seed) * 2500, ph = ((t * sp + hash(i, seed + 1) * life) % life) / life, x = (hash(i, seed + 2) * (W + 40) - 20 + ph * 40 + Math.sin(ph * 9 + i) * 2), y = -4 + ph * (H + 8);
    px(g, x, y, sz, sz, i % 5 ? '#E8F0FA' : '#B8C8DC'); } }

  /* ======================================================== THE HUD LAYER: each piece's exit and return */
  var BOSS = [1040, 420];
  function arrive(k) { var b = BOX[k], cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2; return T.wave0 + Math.hypot(cx - BOSS[0], cy - BOSS[1]) / 1.6; }   // the shockwave (1.6 px/ms)
  function exitOff(k, t) {   /* [dx, dy, flip(0..1 for cards), gone] */
    var a = t - arrive(k), b = BOX[k]; if (a < 0) return [0, 0];
    if (k === 'dock') { var u = seg(a, 0, 520); return [0, R(ei(u) * 92) + (a < 80 ? R(Math.sin(a / 80 * Math.PI) * -4) : 0)]; }
    if (CARDS.indexOf(k) >= 0) { return [0, R(ei(seg(a, 260, 640)) * 230) - (a < 260 ? R(Math.sin(seg(a, 0, 260) * Math.PI) * 14) : 0), seg(a, 0, 240)]; }
    if (k === 'hp' || k === 'cap' || k === 'wren' || k === 'sorrel') return [-R(ei(seg(a, 60, 460)) * 420) + (a < 60 ? 5 : 0), 0];
    if (k === 'gold' || k === 'settings' || k === 'speed') return [R(ei(seg(a, 60, 460)) * 300) * (k === 'gold' ? 1 : 0) + (a < 60 ? -5 : 0), -R(ei(seg(a, 60, 460)) * (k === 'gold' ? 0 : 140))];
    return [0, (a < 70 ? 5 : 0) - R(ei(seg(a, 70, 480)) * (b[1] + b[3] + 20))];
  }
  function drawPiece(c, p, dx, dy, img) { c.drawImage(img || p.c, R(p.x + dx), R(p.y + dy)); }
  /* a card seen edge-on while it turns: x-squash about its centre in whole screen px (the HUD's own resolution) */
  function drawFlip(c, img, x, y, w, h, f) { var s = Math.abs(Math.cos(f * Math.PI)), ww = Math.max(2, R(w * s)); c.drawImage(img, R(x + (w - ww) / 2), R(y), ww, h); }
  function hudOut(c, t) {
    if (t < T.kill) { c.drawImage(IM['Ah' + aIdx(t)], 0, 0); return; }
    var P = HA;
    /* the shockwave ring (screen, 4 px squares): the cause of every exit */
    var wa = t - T.wave0; if (wa > 0 && wa < 1000) { var r = wa * 1.6; c.globalAlpha = 0.85 * (1 - wa / 1000); for (var q = 0; q < 220; q++) { var an = q / 220 * PI2; px(c, BOSS[0] + Math.cos(an) * r - 3, BOSS[1] + Math.sin(an) * r * 0.8 - 3, 6, 6, q % 2 ? '#FFF4D6' : '#FFD84A'); px(c, BOSS[0] + Math.cos(an) * (r - 14) - 2, BOSS[1] + Math.sin(an) * (r - 14) * 0.8 - 2, 4, 4, '#B06CFF'); } c.globalAlpha = 1; }
    ['dock', 'hp', 'cap', 'wren', 'sorrel', 'chip', 'pause', 'auto', 'speed', 'settings', 'gold', 'modes', 'next'].forEach(function (k) { var o = exitOff(k, t), p = P[k];
      if (p.y + o[1] > 720 || p.y + p.h + o[1] < 0 || p.x + o[0] > 1280 || p.x + p.w + o[0] < 0) return;
      if (k === 'dock' && o[1] > 0) { drawPiece(c, p, 0, o[1]); var da = t - arrive('dock'); if (da > 0 && da < 700) for (var d = 0; d < 26; d++) { var u = da / 700, dx = hash(d, 3) * 1280, dy = 636 - eo(u) * (10 + hash(d, 4) * 30); c.globalAlpha = 1 - u; px(c, dx + (hash(d, 5) - 0.5) * 40 * u, dy, 6, 6, d % 2 ? '#8a5a2c' : '#c8925a'); } c.globalAlpha = 1; return; }
      drawPiece(c, p, o[0], o[1]); });
    CARDS.forEach(function (k, i) { var o = exitOff(k, t), p = P[k]; if (p.y + o[1] > 720) return; var f = o[2] || 0; drawFlip(c, f < 0.5 ? p.c : BACKC, p.x, p.y + o[1], p.w, p.h, f); });
    /* the stage plate: the bar drains, the last skull cracks, all three skulls fall off; then it becomes the event */
    drawPlate(c, t);
    drawLuckChip(c, t);
  }
  function drawPlate(c, t) {
    var p = HA.plate, x = p.x, y = p.y, sc = 1, img = p.c, f1 = t - T.flip1, f2 = t - T.flip2;
    if (t >= T.bannerOut + 600) return;
    var dropU = eo(seg(t, T.drop, T.drop + 420)), cxT = 640, cyT = 300;
    if (t >= T.drop + 210) sc = 2;   // one whole step, under the drop's speed
    var cx = lerp(x + p.w / 2, cxT, dropU), cy = lerp(y + p.h / 2, cyT, dropU) - R(ei(seg(t, T.bannerOut, T.bannerOut + 500)) * 520);
    if (t >= T.drop + 420 && t < T.drop + 560) cy += R(Math.sin(seg(t, T.drop + 420, T.drop + 560) * Math.PI) * 10);
    var face = t < T.flip1 + 90 ? 0 : t < T.flip2 + 90 ? 1 : 2, fl = 1;
    if (f1 >= 0 && f1 < 180) fl = Math.abs(Math.cos(f1 / 180 * Math.PI)); if (f2 >= 0 && f2 < 180) fl = Math.abs(Math.cos(f2 / 180 * Math.PI));
    if (face > 0 && t > T.drop + 560) cy += R(Math.sin((t - T.drop) / 260) * 3);
    var src = face === 0 ? p.c : face === 1 ? PLATE.defeated : PLATE.reward, w = p.w * sc, h = R(p.h * sc * Math.max(0.04, fl)), sh = shakeAt(t, T.flip2 + 90, 360, 8, 3);
    if (face === 2) { var s2 = shakeAt(t, T.flip2 + 700, 260, 5, 4); sh = [sh[0] + s2[0], sh[1] + s2[1]]; }
    c.drawImage(src, R(cx - w / 2 + sh[0]), R(cy - h / 2 + sh[1]), w, h);
    if (face === 0) {
      /* the bar drains (to the empty colour), the third skull cracks in two steps */
      var dr = eo(seg(t, T.drain, T.drain + 200)), bx0 = 469, bx1 = 692, bw = R((bx1 - bx0) * dr); if (dr > 0) px(c, bx1 - bw, 47, bw, 20, '#12040A');
      var sk = [[714, 41], [749, 41], [786, 41]], ca = t - T.crack;
      if (ca >= 0) { var sx = sk[2][0], sy = sk[2][1], j = ca < 120 ? R(Math.sin(ca / 20) * 2) : 0; line(c, sx + 14 + j, sy, sx + 10 + j, sy + 12, '#05070F', 3); if (ca > 110) line(c, sx + 10 + j, sy + 12, sx + 18 + j, sy + 26, '#05070F', 3); if (ca > 110) line(c, sx + 10, sy + 12, sx + 2, sy + 18, '#05070F', 2); }
      var so = t - T.skullsOff; if (so >= 0) { sk.forEach(function (s, i) { var a = so - i * 70; px(c, s[0] - 1, s[1] - 1, 30, 30, '#1E0F40'); if (a < 0) return; });
        sk.forEach(function (s, i) { var a = so - i * 70; if (a < 0) { c.drawImage(HA.plate.c, s[0] - 456, s[1] - 4, 28, 28, s[0], s[1], 28, 28); return; } var u = a / 1000, X = s[0] + (i - 1) * 60 * u, Y = s[1] - 40 * Math.sin(Math.min(1, u * 3) * Math.PI / 2) + 1400 * u * u;
          if (Y < 720) c.drawImage(HA.plate.c, s[0] - 456, s[1] - 4, 28, 28, R(X), R(Y), 28, 28); }); }
    } else {
      /* the shine sweeps the word */
      var sw = (t - (face === 1 ? T.flip1 + 200 : T.flip2 + 200)) % 1100; if (t > T.flip1 + 200 && sw < 420) { var sxp = R(cx - w / 2 + (w + 80) * sw / 420 - 40); c.save(); c.beginPath(); c.rect(R(cx - w / 2 + 16), R(cy - h / 2 + 16), w - 32, h - 32); c.clip(); c.globalAlpha = 0.5; for (var k = 0; k < 3; k++) { c.fillStyle = '#FFF4D6'; c.beginPath(); c.moveTo(sxp + k * 18, cy - h / 2); c.lineTo(sxp + k * 18 + 10, cy - h / 2); c.lineTo(sxp + k * 18 - 30, cy + h / 2); c.lineTo(sxp + k * 18 - 40, cy + h / 2); c.fill(); } c.restore(); c.globalAlpha = 1; }
      if (face === 2) { var ba = t - T.flip2 - 90; if (ba > 0 && ba < 700) { var u2 = ba / 700; for (var b = 0; b < 30; b++) { var an = hash(b, 11) * PI2, d = eo(u2) * (140 + hash(b, 12) * 160); c.globalAlpha = 1 - u2; px(c, cx + Math.cos(an) * d * 1.6, cy + Math.sin(an) * d * 0.7 + 200 * u2 * u2, 8, 8, b % 3 ? '#FFF4D6' : '#B06CFF'); } c.globalAlpha = 1; } }
    }
  }
  /* LUCK: the DMG/S chip stays (it has a job), flips its words and counts the luck that feeds the chest (b12's pops: leap, shake, number pop, sparks) */
  var LUCKV = [[0, 1]];
  function luckAt(t) { var v = 1; T.taps.forEach(function (e, i) { if (t >= e.tap + 60) v = [2, 3, 5, 9][i]; }); if (t >= T.charge) { var u = seg(t, T.charge, T.charge + 700); v = R(lerp(9, 48, ei(u))); } return v; }
  function popAt(t) { var best = -1; T.taps.forEach(function (e) { var a = t - e.tap - 60; if (a >= 0 && a < 300) best = Math.max(best, 1 - a / 300); }); var a2 = t - T.charge - 700; if (a2 >= 0 && a2 < 420) best = Math.max(best, 1.6 * (1 - a2 / 420)); return best; }
  function chipPos(t) { var p = HA.dmg; return [p.x, p.y]; }
  function drawLuckChip(c, t) {
    var p = HA.dmg, fl = t - (T.kill + 700); if (t < T.kill + 700) { drawPiece(c, p, 0, 0); return; }
    if (t >= T.res + 500 && t < T.ret) return;   // it hands the stage to LEGENDARY
    var f = fl < 200 ? Math.abs(Math.cos(fl / 200 * Math.PI)) : 1, face = fl < 100 ? p.c : luckChip(p.c, luckAt(t), popAt(t) > 0.4), pop = popAt(t), lp = pop > 0 ? R(Math.sin(pop * Math.PI) * 10 * Math.min(1.6, pop + 0.4)) : 0, sh = pop > 0 ? R((hash(Math.floor(t / 33), 9) - 0.5) * 6 * pop) : 0;
    var K2 = t >= T.sealsIn - 400 ? 2 : 1, X = 1268 - p.w * K2, Y = p.y;   /* it grows into its job (one whole step) when the seals arrive */
    var h = Math.max(2, R(p.h * f)); c.drawImage(face, X + sh, R(Y + (p.h * K2 - h * K2) / 2) - lp, p.w * K2, h * K2);
    var ga = t - (T.sealsIn - 400); if (ga >= 0 && ga < 160) { c.globalAlpha = 1 - ga / 160; c.strokeStyle = '#B4F57A'; c.lineWidth = 4; c.strokeRect(X - 6, Y - 6, p.w * K2 + 12, p.h * K2 + 12); c.globalAlpha = 1; }
    if (pop > 0) { for (var s = 0; s < 14; s++) { var an = hash(s, Math.floor(t / 100)) * PI2, d = (1 - pop) * 80; px(c, X + p.w * K2 - 60 + Math.cos(an) * d, Y + 14 * K2 + Math.sin(an) * d * 0.6 - lp, 6, 6, s % 2 ? '#B4F57A' : '#FFF4D6'); } }
  }

  /* ======================================================== SHOT: THE CLOSE (k = 5, the real deck in art px; k = 6 after EPIC's punch) */
  var CL = { x0: 232, y0: 172, cx: 128, by: 118 };   // deck crop; the chest's bottom-centre in shot px (k=5)
  function closeK(t) { return t >= T.slam && t < T.face ? 6 : 5; }
  function deckCrop(g, k, t, tint) { var W = Math.ceil(1280 / k), H = Math.ceil(720 / k), cx = CL.x0 + 128, cy = CL.y0 + CL.by;   /* keep the chest's deck point fixed when k changes */
    var sx = R(cx - (k === 5 ? 128 : W / 2)), sy = R(cy - (k === 5 ? CL.by : R(CL.by * 5 / 6))); g.drawImage(IM.deck2, sx, sy, W, H, 0, 0, W, H); return { W: W, H: H, cx: k === 5 ? 128 : R(W / 2), by: k === 5 ? CL.by : R(CL.by * 5 / 6) }; }
  function shardsSet() { var S = []; for (var i = 0; i < 11; i++) { var side = i % 2 ? 1 : -1, d = 8 + (i >> 1) * 9; S.push({ x: side * d, h: 26 + hash(i, 2) * 22 - (i >> 1) * 2, w: 5 + R(hash(i, 3) * 3), t: T.spike0 + i * 85 }); } return S; }
  var SHARDS = null;
  function shotClose(g, t) {
    var k = closeK(t), V = deckCrop(g, k, t), W = V.W, H = V.H, cx = V.cx, by = V.by, sh = [0, 0];
    var s1 = shakeAt(t, T.fuse, 400, 3, 2); if (s1[0] || s1[1]) sh = s1; var s2 = shakeAt(t, T.slam + 66, 520, 4, 5); if (s2[0] || s2[1]) sh = s2;
    g.save(); g.translate(sh[0], sh[1]);
    /* overcast light over the deck + snow */
    px(g, -8, -8, W + 16, H + 16, rgba('#9AB0D0', 0.10));
    /* the frost spreads from the chest's point (rings of rime on the planks) */
    var fr = eo(seg(t, T.cut - 200, T.spike0 + 700)); if (fr > 0) { for (var r = 0; r < 70 * fr; r += 3) ringE(g, cx, by - 2, r * 1.8, r * 0.32, rgba('#D8ECFF', 0.20 * (1 - r / 70)), 1); for (var f2 = 0; f2 < 60 * fr; f2++) { var an = hash(f2, 1) * PI2, d = hash(f2, 2) * 120 * fr; px(g, cx + Math.cos(an) * d, by - 2 + Math.sin(an) * d * 0.22, 2, 1, '#E8F6FF'); } }
    var rung = rungAt(t), resLight = 0;
    /* RARE: light falls on things (a blue shaft from above, rim light on the planks); EPIC: violet */
    var tier = rung >= 5 ? 5 : rung === 4 ? 4 : rung === 3 ? 3 : rung === 2 ? 2 : 1, TC = { 2: '#5CE06A', 3: '#4AA0FF', 4: '#B060FF', 5: '#FFD23C' }[tier];
    if (tier >= 3) { for (var y = 0; y < by; y++) { var ww = R(30 + y * 0.35); g.fillStyle = rgba(TC, 0.10 + 0.06 * Math.sin(t / 300 + y / 9)); g.fillRect(R(cx - ww / 2), y, ww, 1); } ringE(g, cx, by - 1, 48, 7, rgba(TC, 0.55), 1); ringE(g, cx, by - 1, 60, 9, rgba(TC, 0.25), 1); }
    else if (tier === 2) { ringE(g, cx, by - 1, 44, 6, rgba(TC, 0.5), 1); }
    /* the arrival: 11 ice spikes grow (85 ms apart), lean in, FUSE */
    var born = t >= T.fuse;
    if (!born) { SHARDS = SHARDS || shardsSet(); var ln = eo(seg(t, T.lean, T.fuse)); SHARDS.forEach(function (s, i) { var a = seg(t, s.t, s.t + 260); if (a <= 0) return; var hgt = s.h * eo(a), bx = cx + s.x, tx = lerp(bx + s.x * 0.15, cx + s.x * 0.15, ln), ty = by - hgt - ln * 6;
      poly(g, [[bx - s.w / 2 - 1, by + 1], [bx + s.w / 2 + 1, by + 1], [tx, ty - 1]], '#1A2A48'); poly(g, [[bx - s.w / 2, by], [bx + s.w / 2, by], [tx, ty]], '#9CC8F0'); poly(g, [[bx - s.w / 2, by], [bx, by], [tx, ty]], '#E8F6FF'); if (a < 1) burst(g, bx, by - 1, t - s.t, 6, ['#E8F6FF', '#9CC8F0'], 30 + i, 0.6, 300, 6); });
      if (ln > 0) disc(g, cx, by - 30, R(2 + ln * 6), rgba('#E8F6FF', 0.6 + 0.4 * ln)); }
    else {
      var ch = chestImg(rung, true), w = ch.width, h = ch.height, float = 0, hop = 0;
      /* EPIC (b10): gravity lets go, then returns HEAVY */
      if (t >= T.float && t < T.slam && LAST.out === 'U') { var fu = seg(t, T.float, T.hang); float = R(eo(fu) * 22 + (t >= T.hang ? Math.sin((t - T.hang) / 90) * 1 : 0)); if (t > T.hang + 250) float = R(lerp(float, 0, ei(seg(t, T.hang + 250, T.slam)))); }
      var sa = t - T.slam; if (sa >= 0 && sa < 140 && rung === 4) hop = sa < 70 ? 2 : -1;
      /* the shadow on the planks (grows as the chest floats) */
      for (var q = 0; q < 3; q++) px(g, cx - w / 2 + 3 + q * 3 - float * 0.3, by - 1 + q, w - 6 - q * 6 + float * 0.6, 1, rgba('#0A0A18', 0.35 - q * 0.08));
      var sink = 0; T.taps.forEach(function (e) { if (e.out === 'X' && t >= e.snap && t < e.snap + 900) sink = 1; });
      var X0 = R(cx - w / 2), Y0 = by - h - float + hop + sink;
      /* the luck in the space at LEGENDARY's resolve */
      g.drawImage(ch, X0, Y0);
      var gem = [cx, Y0 + R(h * 0.52)];
      /* the seals and straps (before each snap); the strain; the snap */
      if (t >= T.sealsIn) T.taps.forEach(function (e) { var sx2 = cx + SEALX[e.seal], top = Y0 + 4, bot = by - 2, syy = Y0 + R(h * 0.5), ina = eo(seg(t, T.sealsIn + e.seal * 90, T.sealsIn + e.seal * 90 + 260));
        if (t < e.snap) { if (ina <= 0) return; drawStrap(g, sx2, R(lerp(by, top, ina)), bot); var st = t >= e.tap ? 1 + Math.min(2, Math.floor((t - e.tap) / ((e.snap - e.tap) / 3))) : 0, jit = st ? R((hash(Math.floor(t / 33), e.i) - 0.5) * 2) : 0;
          g.drawImage(st ? sealFrame(1, 2, st - 1) : sealFrame(1, 0, 0), sx2 - 24 + jit, syy - 20); }
        else { var a = t - e.snap; if (a < 330) g.drawImage(sealFrame(e.out === 'U' ? Math.min(4, rung === 0 ? 2 : rung) : 1, 3, Math.min(3, Math.floor(a / 83))), sx2 - 24, syy - 20);
          /* the chain halves fall */ if (a < 900) { var u = a / 900; for (var hh = 0; hh < 2; hh++) { var cy0 = hh ? syy + 6 : top, len = hh ? bot - syy - 6 : syy - 6 - top; for (var lk = 0; lk < len; lk += 4) px(g, sx2 + (hh ? 1 : -1) * u * 14 * (lk / len) - 1, cy0 + lk + 420 * u * u * (hh ? 0.2 : 1), 3, 3, STEEL[lk % 8 ? 1 : 0]); } }
          if (e.out === 'U') burst(g, sx2, syy, a, 22, WAX[Math.min(4, Math.max(2, rung))].slice(2), 40 + e.i, 2.2, 700, 30); else { /* the SIGH: grey wax smoke rises */ for (var sm2 = 0; sm2 < 10; sm2++) { var la = a - sm2 * 40; if (la < 0 || la > 900) continue; var lu = la / 900; g.globalAlpha = 0.6 * (1 - lu); disc(g, sx2 + Math.sin(lu * 6 + sm2) * 3, syy - lu * 30, 1 + R(lu * 3), '#8f8c9c'); } g.globalAlpha = 1; burst(g, sx2, syy, a, 10, ['#6e6b7c', '#8f8c9c'], 60 + e.i, 0.7, 600, 20); } }
      });
      /* the ice skin breaks off at the first surge (shards of b15's skin) */
      var first = T.taps[0]; if (first.out === 'U') burst(g, cx, Y0 + h / 2, t - first.snap, 40, ['#E8F6FF', '#9CC8F0', '#5A8AC0', '#C8E4FF'], 91, 2.8, 900, 60);
      /* the pointer taps the seal */
      T.taps.forEach(function (e) { var a = t - e.tap; if (a < -350 || a > 200) return; var sx3 = cx + SEALX[e.seal], syy2 = Y0 + R(h * 0.5); var hx = sx3 + 4 + (a < 0 ? R(-a / 350 * 30) : 0), hy = syy2 + 2 + (a < 0 ? R(-a / 350 * 20) : a < 80 ? -1 : 0); drawHand(g, hx, hy); });
      /* the luck stream: from the LUCK chip into the straining seal (its look depends only on tap and strain: the same for every outcome) */
      var ch0 = [R(1210 / k), R(112 / k)];
      T.taps.forEach(function (e) { var a = t - e.tap; if (a < 0 || a > e.snap - e.tap) return; var to = [cx + SEALX[e.seal], Y0 + R(h * 0.5)]; stream(g, a, ch0, to, 330); });
      var sa2 = t - T.stream; if (sa2 >= 0 && sa2 < T.res - T.stream) { stream(g, sa2, ch0, gem, 260); stream(g, sa2 + 130, ch0, gem, 260); var gl = seg(t, T.stream, T.res); disc(g, gem[0], gem[1], R(2 + gl * 4), rgba('#E2FFB0', 0.4 + 0.5 * gl)); }
      /* UNCOMMON's colour (green motes rise) */
      if (rung === 2) for (var m = 0; m < 14; m++) { var lf = 1600, ph = ((t + hash(m, 4) * lf) % lf) / lf; px(g, cx - 40 + hash(m, 5) * 80, by - ph * 60, 1, 1, m % 2 ? '#5CE06A' : '#c8ffb0'); }
      /* EPIC's ring rolls across the floor, the planks hop */
      if (sa >= 0 && sa < 900 && rung === 4) { var ru = eo(sa / 900); ringE(g, cx, by - 1, 10 + ru * 120, 2 + ru * 16, rgba('#B060FF', 1 - ru), 2); ringE(g, cx, by - 1, 6 + ru * 70, 1 + ru * 10, rgba('#ecc8ff', 1 - ru), 1); burst(g, cx, by - 2, sa, 30, ['#3a2a24', '#6e5a4a', '#b8a58a'], 77, 2.4, 800, 50); }
      /* floating debris while gravity is gone (ice bits, wax) */
      if (t >= T.float && t < T.slam) for (var dbi = 0; dbi < 16; dbi++) { var fu2 = seg(t, T.float + hash(dbi, 6) * 300, T.hang), dyb = -eo(fu2) * (8 + hash(dbi, 7) * 26), ff = t > T.hang + 250 ? ei(seg(t, T.hang + 250, T.slam)) : 0; px(g, cx - 60 + hash(dbi, 8) * 120, by - 2 + dyb * (1 - ff), dbi % 3 ? 1 : 2, 1, dbi % 2 ? '#E8F6FF' : '#b8a58a'); }
    }
    snow(g, t, W, H, 70, 1, 3, 1); snow(g, t, W, H, 22, 2, 9, 1.6);
    g.restore();
    /* the FUSE impact (2 frames), the EPIC slam impacts (2 frames, hide the 5 -> 6 punch) */
    var fa = t - T.fuse; if (fa >= 0 && fa < 100) { var inv = fa >= 50, chI = IM.diamond; px(g, 0, 0, W, H, inv ? '#9CC8F0' : '#0B1A34'); g.drawImage(sil(chI, inv ? '#0B1A34' : '#E8F6FF'), R(cx - chI.width / 2), by - chI.height); }
    var sl = t - T.slam; if (sl >= 0 && sl < 100 && LAST.out === 'U') { var inv2 = sl >= 50, ce = chestImg(4, false); px(g, 0, 0, W, H, inv2 ? '#43197a' : '#100A18'); g.drawImage(sil(ce, inv2 ? '#100A18' : '#ecc8ff'), R(cx - ce.width / 2), by - ce.height); }
    return { cx: cx, by: by, k: k, W: W, H: H };
  }
  function stream(g, a, from, to, per) { for (var m = 0; m < 22; m++) { var kq = ((a / per) + m / 22) % 1; if (a < per && kq > a / per) continue; var c1 = [from[0] - 30, from[1] + 10], c2 = [to[0] + 20, to[1] - 50], u = 1 - kq;
      var x = u * u * u * from[0] + 3 * u * u * kq * c1[0] + 3 * u * kq * kq * c2[0] + kq * kq * kq * to[0], y = u * u * u * from[1] + 3 * u * u * kq * c1[1] + 3 * u * kq * kq * c2[1] + kq * kq * kq * to[1]; px(g, x, y, m % 5 === 0 ? 2 : 1, 1, m % 4 === 0 ? '#E2FFB0' : m % 2 ? '#72E05E' : '#B4F57A'); } }
  function closeUI(c, t, V) {
    /* the DIAMOND CHEST name plate (b15): unrolls from the centre, lands, shines; it leaves when the seals come */
    var pa = t - T.plate, out = seg(t, T.sealsIn - 200, T.sealsIn); if (pa >= 0 && out < 1) { var wd = word('DIAMOND CHEST', 16, '#E8F6FF', '#0B1A34'), u = eo(seg(pa, 0, 165)), ww = R(wd.width * u), k = V.k, dy = pa < 165 ? -3 : pa < 230 ? 1 : 0;
      var g = c; c.save(); c.globalAlpha = 1 - out; var X = R(640 - ww * k / 2), Y = R(V.by * k + 16 + dy * k); c.imageSmoothingEnabled = false; px(c, X - 2 * k, Y - 1 * k, ww * k + 4 * k, wd.height * k + 2 * k, '#3a2414'); px(c, X - k, Y, ww * k + 2 * k, wd.height * k, '#6e4a2c');
      c.drawImage(wd, R((wd.width - ww) / 2), 0, ww, wd.height, X, Y, ww * k, wd.height * k); c.restore(); }
    /* the colour words (UNCOMMON, RARE: small; EPIC falls in big) */
    var r = rungAt(t), names = { 2: ['UNCOMMON', '#5CE06A', '#08200f'], 3: ['RARE', '#4AA0FF', '#0a1226'], 4: ['EPIC', '#B060FF', '#160826'] };
    if (names[r] && t < T.res) { var nm = names[r], wd2 = word(nm[0], r === 4 ? 24 : 16, nm[1], nm[2]), k2 = V.k, since = t - (r === 4 ? T.slam + 250 : lastSnap(t)), dyy = r === 4 ? -R((1 - eo(seg(since, 0, 260))) * 80) : -R((1 - eo(seg(since, 0, 200))) * 10);
      if (since >= 0) c.drawImage(wd2, R(640 - wd2.width * k2 / 2), 22 + dyy * k2 / 5 * 5, wd2.width * k2, wd2.height * k2); }
  }
  function lastSnap(t) { var s = 0; T.taps.forEach(function (e) { if (t >= e.snap) s = e.snap; }); return s; }

  /* ======================================================== LEGENDARY: the LV chip -> the face -> the speed lines become the rays -> the sunburst + the cards as the crew's panels */
  var BR = { captain: 0, wren: 0, brakka: 0, tide: 0 };
  function bust(n, row, col) { return { im: IM['bust_' + n], sx: col * 96, sy: row * 112 }; }
  function rays(g, cx, cy, n, len, col, a0, wfrac) { for (var i = 0; i < n; i++) { var an = i / n * PI2 + a0, an2 = an + PI2 / n * (wfrac || 0.5); poly(g, [[cx, cy], [cx + Math.cos(an) * len, cy + Math.sin(an) * len], [cx + Math.cos(an2) * len, cy + Math.sin(an2) * len]], col); } }
  function shotFace(g, t) {   /* k = 5: the captain lit gold from below, speed lines (purple) that turn gold */
    var W = 256, H = 144, a = t - T.face, goldU = seg(t, T.gold, T.gold + 150);
    px(g, 0, 0, W, H, goldU > 0.5 ? '#5A2A06' : '#1E0F40');
    var cx = 128, cy = 58, rot = a / 2600; rays(g, cx, cy, 18, 300, goldU > 0.5 ? '#B86A10' : '#2E1866', rot, 0.32);
    for (var l = 0; l < 26; l++) { var an = hash(l, 4) * PI2, r0 = 40 + ((a / 4 + hash(l, 5) * 60) % 60), col = goldU > 0.5 ? '#FFD23C' : '#8A6CD8'; line(g, cx + Math.cos(an) * r0, cy + Math.sin(an) * r0, cx + Math.cos(an) * (r0 + 20 + hash(l, 6) * 30), cy + Math.sin(an) * (r0 + 20 + hash(l, 6) * 30), col, 1); }
    var b = bust('captain', 1, 0), jolt = a < 66 ? 3 : a < 132 ? -1 : 0, by = H + 14 + jolt; g.drawImage(b.im, b.sx, b.sy, 96, 112, cx - 48, by - 112, 96, 112);
    /* gold light from below on the face (the chest under him) */
    for (var y = 0; y < 30; y++) { g.fillStyle = rgba('#FFD23C', 0.16 * (1 - y / 30)); g.fillRect(cx - 40, H - y, 80, 1); }
  }
  var COIN = null;
  function shotBurst(g, t) {   /* k = 4: the sunburst, the chest r2a rung 5, coin rain */
    var W = 320, H = 180, a = t - T.burst, cx = 160, cy = 92, sh = shakeAt(t, T.burst, 420, 3, 8);
    g.save(); g.translate(sh[0], sh[1]);
    px(g, -6, -6, W + 12, H + 12, '#E88A10'); rays(g, cx, cy, 18, 420, '#FFD23C', a / 2600, 0.32); rays(g, cx, cy, 18, 420, '#FFB020', a / 2600 + PI2 / 36, 0.16);
    for (var r = 50; r > 0; r -= 6) disc(g, cx, cy, r, rgba('#FFF0B0', 0.10)); disc(g, cx, cy, 16, rgba('#FFF4D6', 0.6));
    var ch = chestImg(5, false), w = ch.width, h = ch.height, land = eo(seg(a, 0, 260)), Y = R(lerp(H + 10, 150, land)) - h;
    /* the frost burns off as steam (the heat of LEGENDARY) */
    if (a < 900) { for (var s = 0; s < 24; s++) { var la = a - hash(s, 3) * 300; if (la < 0) continue; var u = la / 600; if (u > 1) continue; g.globalAlpha = 0.7 * (1 - u); px(g, cx - w / 2 + hash(s, 4) * w, Y + 6 - u * 30, 2, 2, '#FFF4D6'); } g.globalAlpha = 1; }
    for (var q = 0; q < 3; q++) ringE(g, cx, 150, 56 + q * 14 + (a / 40) % 14, 8 + q * 2, rgba('#FFF4D6', 0.35 - q * 0.1), 1);
    g.drawImage(ch, R(cx - w / 2), Y);
    /* coin rain: a08's coin (4 spin frames, 9x9), falling and bouncing on the plank line */
    if (IM.coins.width) for (var cn = 0; cn < 40; cn++) { var st = 200 + hash(cn, 1) * 1800, ca = a - st; if (ca < 0) continue; var x = 8 + hash(cn, 2) * (W - 16), fall = ca * 0.16, y = -10 + fall, flo = 160 + hash(cn, 3) * 14; if (y > flo) { var bt = (y - flo) / 0.16; y = flo - Math.abs(Math.sin(bt / 140)) * 8 * Math.max(0, 1 - bt / 600); }
      var fr = Math.floor((ca / 80 + cn) % 4); g.drawImage(IM.coins, fr * 9, 0, 9, 9, R(x), R(y), 9, 9); }
    g.restore();
    var ia = t - T.burst; if (ia >= 0 && ia < 66) { px(g, 0, 0, W, H, '#5A2A06'); g.drawImage(sil(ch, '#FFF0B0'), R(cx - w / 2), 150 - h); }
  }
  /* the four skill cards come back as the crew's comic panels (the card's own frame, a face in its picture window, two beats of acting) */
  var PANEL = [{ n: 'captain', x: 36, y: 70, d: 0 }, { n: 'wren', x: 1014, y: 70, d: 110 }, { n: 'brakka', x: 36, y: 420, d: 220 }, { n: 'tide', x: 1014, y: 420, d: 330 }];
  var PANELC = {};
  function panelFace(i, cheer, frame) { var k = i + '-' + cheer + '-' + frame; if (PANELC[k]) return PANELC[k]; var P = PANEL[i], c = mk(230, 126), g = c.getContext('2d'); g.drawImage(HA[CARDS[i]].c, 0, 0);
    g.save(); g.beginPath(); g.rect(6, 6, 218, 76); g.clip(); px(g, 6, 6, 218, 76, cheer ? '#E88A10' : '#5A2A06'); rays(g, 115, 50, 14, 200, cheer ? '#FFD23C' : '#B86A10', frame * 0.3, 0.35);
    var b = bust(P.n, 1, cheer ? 1 : 0); g.drawImage(b.im, b.sx, b.sy + 24, 96, 40, 115 - 96, 6 + (frame % 2 ? -2 : 0), 192, 80); g.restore();
    px(g, 6, 86, 218, 26, '#FFC83A'); g.font = "26px 'Jersey 25'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#05070F'; g.strokeText(P.n.toUpperCase(), 115, 99); g.fillStyle = '#FFF4D6'; g.fillText(P.n.toUpperCase(), 115, 99);
    return (PANELC[k] = c); }
  function burstUI(c, t) {
    PANEL.forEach(function (P, i) { var a = t - T.panels - P.d; if (a < 0) return; var u = seg(a, 0, 380), y = R(lerp(760, P.y, eo(u))), f = 1 - u, cheer = a > 900, fa = cheer ? a - 900 : a, fr = Math.floor(fa / 133) % 2, jolt = fa < 66 ? 8 : fa < 132 ? -4 : 0;
      var img = f > 0.5 ? BACKC : panelFace(i, cheer, fr); drawFlip(c, img, P.x, y + jolt, 230, 126, f > 0 ? f : 0); });
    /* LEGENDARY: five beats, letters slam (a08), shine */
    var a2 = t - T.word; if (a2 >= 0) { var wd = word('LEGENDARY', 24, '#FFD23C', '#1A0E04'), k = 4, n = Math.min(9, 1 + Math.floor(a2 / 70)), ww = wd.width, cw = (ww - 6) / 9, sh = a2 < 700 ? shakeAt(t, T.word + n * 70 - 70, 70, 4, 21) : [0, 0];
      c.drawImage(wd, 0, 0, R(3 + cw * n), wd.height, R(640 - ww * k / 2) + sh[0], 16 + sh[1], R(3 + cw * n) * k, wd.height * k); }
  }

  /* ======================================================== THE RETURN: every piece comes back; the WEAPON card lands with the Noonblade and the game's NEW tag */
  function cIdx(t) { return clamp(C0 + Math.floor((t - T.ret) / 50), C0, NC - 1); }
  function hudBack(c, t) {
    var a = t - T.ret, P = HC, live = a >= 2100;
    if (live) { c.drawImage(IM['Ch' + cIdx(t)], 0, 0); return; }
    function inU(d, dur) { return seg(a, d, d + (dur || 420)); }
    var u = eo(inU(0, 460)); drawPiece(c, P.dock, 0, R((1 - u) * 92));                        // the dock rises out of the planks
    if (a < 460) for (var d = 0; d < 26; d++) { var du = a / 460; c.globalAlpha = 1 - du; px(c, hash(d, 3) * 1280, 636 - eo(du) * (10 + hash(d, 4) * 30), 6, 6, d % 2 ? '#8a5a2c' : '#c8925a'); } c.globalAlpha = 1;
    ['hp', 'cap', 'wren', 'sorrel'].forEach(function (k, i) { var v = back(inU(150 + i * 40, 380)); drawPiece(c, P[k], -R((1 - v) * 420), 0); });
    ['chip', 'pause', 'auto', 'plate', 'speed', 'settings', 'modes'].forEach(function (k, i) { var v = back(inU(200 + i * 60, 380)), p = P[k]; drawPiece(c, p, 0, -R((1 - v) * (p.y + p.h + 20))); });
    /* the gold counter returns with the old number, then the boss's real coins land and it rolls to the new one */
    var gv = back(inU(300, 380)), g0 = HA.gold, coinA = a - 760; drawPiece(c, g0, R((1 - gv) * 300), 0, coinA > 360 ? P.gold.c : g0.c);
    if (coinA >= 0 && coinA < 360) for (var cn = 0; cn < 6; cn++) { var cu = seg(coinA, cn * 40, cn * 40 + 240); if (cu <= 0 || cu >= 1) continue; var x = lerp(560 + cn * 40, 1100, cu), y = lerp(470, 36, cu) - Math.sin(cu * Math.PI) * 120; px(c, x - 8, y - 8, 16, 16, '#05070F'); px(c, x - 6, y - 6, 12, 12, '#FFC83A'); px(c, x - 3, y - 6, 4, 12, '#FFE27A'); }
    if (coinA > 360 && coinA < 600) { var pp = Math.sin(seg(coinA, 360, 600) * Math.PI); px(c, 1068, 8 - R(pp * 6), 0, 0, '#000'); }
    /* DMG/S: LUCK flips back */
    var fl = a - 420, dm = P.dmg; if (fl < 0) c.drawImage(luckChip(HA.dmg.c, 48, false), dm.x, dm.y); else { var f = fl < 200 ? Math.abs(Math.cos(fl / 200 * Math.PI)) : 1, im = fl < 100 ? luckChip(HA.dmg.c, 48, false) : dm.c, hh = Math.max(2, R(dm.h * f)); c.drawImage(im, dm.x, R(dm.y + (dm.h - hh) / 2), dm.w, hh); }
    /* STYLE, FRUIT, ULTIMATE: up from the bottom as the crew's faces, they turn back into skills as they land */
    [1, 2, 3].forEach(function (i, j) { var d = 500 + j * 90, v = inU(d, 420), p = P[CARDS[i]], y = R(lerp(740, p.y, eo(v))), f = v; var img = f < 0.5 ? panelFace(i, true, 0) : p.c; if (v > 0) drawFlip(c, img, p.x, y, p.w, p.h, f); });
    /* the WEAPON card: big at the centre (2x), the captain's face turns into the NOONBLADE, then it drops into its slot and the NEW tag stamps */
    var p0 = P.card0, wa = a - 820;
    if (wa >= 0) { var big = wa < 760, flip = seg(wa, 120, 420), img0 = flip < 0.5 ? panelFace(0, true, 1) : p0.c, slot = eo(seg(wa, 760, 1080));
      if (big) { var s = 2, x = 640 - p0.w, y = 300 - p0.h - R((1 - eo(seg(wa, 0, 200))) * 60); drawFlip(c, img0, x, y, p0.w * s, p0.h * s, flip); if (wa > 420 && wa < 760) { var gl = (wa - 420) / 340; c.globalAlpha = 0.5 * (1 - gl); for (var r2 = 0; r2 < 20; r2++) { var an = r2 / 20 * PI2; px(c, 640 + Math.cos(an) * (240 + gl * 80) - 4, 300 + Math.sin(an) * (140 + gl * 50) - 4, 8, 8, '#FFD23C'); } c.globalAlpha = 1; } }
      else { var x2 = lerp(640 - p0.w / 2, p0.x, slot), y2 = lerp(300 - p0.h / 2, p0.y, slot), sh = shakeAt(t, T.ret + 820 + 1080, 300, 6, 31); c.drawImage(p0.c, R(x2) + sh[0], R(y2) + sh[1]);
        var la = wa - 1080; if (la >= 0) { var tag = NEWTAG, ts = la < 70 ? 2 : 1; c.drawImage(tag.c, R(tag.x + tag.w / 2 - tag.w * ts / 2), R(tag.y + tag.h / 2 - tag.h * ts / 2), tag.w * ts, tag.h * ts); if (la < 500) burst(c, p0.x + 115, p0.y + 60, la, 30, ['#FFD23C', '#FFF4D6', '#5CE06A'], 501, 8, 500, 60); } } }
    else { var tagless = P.card0; }
  }
  var NEWTAG = null;
  function tapUI(c, t) { var a = t - T.tap; if (a < -500 || a > 260) return; var bx = 876, by = 618, hx = bx + 10 + (a < 0 ? R(-a / 500 * 120) : 0), hy = by + 4 + (a < 0 ? R(-a / 500 * 90) : a < 120 ? 6 : 0), k = 6;
    if (a >= 0 && a < 120) { c.globalAlpha = 0.35; px(c, 708, 576, 336, 84, '#05070F'); c.globalAlpha = 1; }
    var g = c; g.save(); g.translate(hx, hy); g.scale(k, k); drawHand(g, 0, 0); g.restore(); }

  /* ======================================================== THE FRAME */
  var WEAPON = null, booted = false;
  var PIECE = {
    dur: 60000, T: T,
    draw: function (c, t, S) {
      c.imageSmoothingEnabled = false;
      if (t < T.cut) {   /* the real fight, the fall, REWARD!, the overcast arrives */
        drawWorld(c, t);
        if (t >= T.wide1 - 300) { var gw = S.shot(2); snowWide(gw, t); S.present(c, 2); }
        var dim = seg(t, T.drop, T.drop + 500) * (1 - seg(t, T.wipe, T.wipe + 600)); if (dim > 0) { c.globalAlpha = 0.45 * dim; c.fillStyle = '#05070F'; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1; }
        hudOut(c, t);
        if (t >= T.cut - 66) { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); }
        return;
      }
      if (t < T.zoom) {   /* the close: the ice birth, the seals, EPIC, the resolve */
        var k = closeK(t), g = S.shot(k), V = shotClose(g, t); S.present(c, k); closeUI(c, t, V);
        if (t >= T.sealsIn - 400) drawLuckChip(c, t);
        /* the LV chip comes back for its job: it slides in, then zooms to the face (whole steps) */
        var za = t - T.chipIn; if (za >= 0) { var p = HA.chip, slide = eo(seg(za, 0, 260)); c.drawImage(p.c, R(p.x - (1 - slide) * 300), p.y); }
        return;
      }
      if (t < T.face) { var kk = closeK(t), gk = S.shot(kk), V2 = shotClose(gk, t); S.present(c, kk); c.globalAlpha = 0.5 * seg(t, T.zoom, T.zoom + 260); c.fillStyle = '#1E0F40'; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1;
        var p2 = HA.chip, za2 = t - T.zoom, s = za2 < 260 ? 1 : za2 < 520 ? 2 : 4, fx = p2.x + 40, fy = p2.y + 36, tx = lerp(fx, 640, eo(seg(za2, 0, 520))), ty = lerp(fy, 330, eo(seg(za2, 0, 520)));
        c.drawImage(p2.c, R(tx - 40 * s), R(ty - 36 * s), p2.w * s, p2.h * s); return; }
      if (t < T.burst) { var gf = S.shot(5); shotFace(gf, t); S.present(c, 5); return; }
      if (t < T.wpn) { var gb = S.shot(4); shotBurst(gb, t); S.present(c, 4); burstUI(c, t); return; }
      if (t < T.ret) { WEAPON.draw(c, t - T.wpn + WOFF0, S); tapUI(c, t); return; }
      /* back in the real game */
      c.drawImage(IM['Cw' + cIdx(t)], 0, 0); hudBack(c, t);
    }
  };
  function snowWide(g, t) { var a = seg(t, T.wide1 - 300, T.wide1 + 200); if (a <= 0) return; g.globalAlpha = a; snow(g, t, 640, 360, 160, 1, 13, 1); snow(g, t, 640, 360, 40, 2, 17, 1.5); g.globalAlpha = 1; }

  function boot() {
    if (pending > 0 || !window.F4WEAPON || !document.fonts.check("20px 'Jersey 25'")) { setTimeout(boot, 50); return; }
    WEAPON = window.F4WEAPON; var WT = WEAPON.T;
    T.tap = T.wpn + (WT.btn - WOFF0) + 1900; T.ret = T.tap + 260; T.dur = T.ret + 4600; PIECE.dur = T.dur;
    HA = cut(IM.Ah59); HC = cut(IM.Ch43); BACKC = bakeBack(HA.card0.c);
    PLATE.defeated = bakePlate(HA.plate.c, 'BOSS DEFEATED', '#FFF4D6'); PLATE.reward = bakePlate(HA.plate.c, 'REWARD!', '#FFF4D6');
    var tg = mk(72, 34); tg.getContext('2d').drawImage(IM.Ch43, 298, 516, 72, 34, 0, 0, 72, 34); NEWTAG = { c: tg, x: 298, y: 516, w: 72, h: 34 };
    /* the return's WEAPON card without its NEW tag (the tag is stamped on after it lands): the corner comes from the old card's same corner */
    HC.card0.c.getContext('2d').drawImage(HA.card0.c, 0, 0, 66, 34, 0, 0, 66, 34);
    window.F4 = { T: T, err: ERR, rungAt: rungAt };
    if (Q.get('t0')) { var t0 = +Q.get('t0'); var d0 = PIECE.draw; PIECE.draw = function (c, t, S) { d0(c, (t + t0) % PIECE.dur, S); }; }
    window.PIECE = PIECE;
  }
  window.STAGE.ready(boot);
})();
