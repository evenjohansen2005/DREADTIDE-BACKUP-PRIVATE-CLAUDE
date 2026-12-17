/* f4 THE HUD PLAYS ALONG: a whole-flow mockup (Opus 5.5 flow builder f4, owner entries 186, 188, 189, 190; 2026-12-16).
   From the REAL fight (slice2, captured 1:1 in stepped game time: the world canvas and the HUD layer apart, cap.js) to the chest and back; the HUD is a cast member:
   THE KILL (slow motion on the real KEEL BREAKER finisher, a hit-stop, the stage plate's last skull cracks, the plate itself becomes BOSS DEFEATED) ->
   VICTORY (SEA 1 CLEARED is stamped on the plate, the real gold counter ticks 366 -> 556, the LV chip's XP bar fills 0 -> 80) ->
   the DIAMOND CHEST arrives as its own event (b15: overcast, snow, born from ice) while the HUD is still up; the plate names it; the DMG/S chip becomes LUCK
   and makes its first BIG centre moment (x11, the DIAMOND chest's own luck, owner 190); the FIGHT tab turns into CLAIM -> the tap -> a shockwave from the chest
   knocks every HUD piece off its nearest edge -> the seals (b11) -> every stage-up multiplies LUCK by 1/p in a BIG centre moment (b12's honest reels):
   RARE x13, EPIC x24 (b10's gravity), LEGENDARY x90 -> the LV portrait becomes the reaction close-up, the speed lines become the sunburst's rays, the four skill
   cards come back as the crew's comic panels (a08) -> THE WEAPON (b13/w2: the Noonblade, weapon.js; its "1 in N" = the final LUCK, 90) -> EQUIP NOW ->
   back in the real game: every piece returns, the WEAPON card lands with the Noonblade and the game's own NEW tag, the captain fights SEA 2 with it.
   Knobs (honesty check): ?o=UXUUU (the five seals: U surge, X exhale). */
(function () {
  'use strict';
  var R = Math.round, PI2 = Math.PI * 2;
  var Q = new URLSearchParams(location.search);
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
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
  function fmt(n) { return String(R(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var SILS = {}; function sil(img, col) { var k = (img.__id || (img.__id = Math.random().toString(36).slice(2))) + col; if (SILS[k]) return SILS[k]; var c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return (SILS[k] = c); }
  function rays(g, cx, cy, n, len, col, a0, wfrac) { for (var i = 0; i < n; i++) { var an = i / n * PI2 + a0, an2 = an + PI2 / n * (wfrac || 0.5); poly(g, [[cx, cy], [cx + Math.cos(an) * len, cy + Math.sin(an) * len], [cx + Math.cos(an2) * len, cy + Math.sin(an2) * len]], col); } }

  /* ======================================================== LUCK (owner 190): how lucky you are. It starts at the chest type's own rarity (DIAMOND x11) and is multiplied by 1/p
     at every stage-up (DIAMOND's step odds: COMMON -> UNCOMMON certain, then .85, .53, .27). No luck from fighting. The final LUCK is the weapon's "1 in N". */
  var STEP_P = { 2: 1, 3: 0.85, 4: 0.53, 5: 0.27 }, TIERN = { 2: 'UNCOMMON', 3: 'RARE', 4: 'EPIC', 5: 'LEGENDARY' }, TIERC = { 2: '#5CE06A', 3: '#4AA0FF', 4: '#B060FF', 5: '#FFD23C' };

  /* ======================================================== THE PLAN (ms) */
  var OUT = (Q.get('o') || 'UXUUU').toUpperCase().split('');
  var NA = 60, NK = 22, C0 = 3, NC = 100;
  var T = {};
  T.slow0 = 2000; T.slowStep = 110; T.kill = T.slow0 + 20 * T.slowStep;          // A0..A39 real speed, A40..A59 slow motion (the real KEEL BREAKER finisher), then the death
  T.drain = T.kill + 40; T.crack = T.kill + 200; T.skullsOff = T.kill + 420; T.flip1 = T.kill + 650; T.drop = T.kill + 1150; T.cheer = T.kill + 700;
  T.vic = T.kill + 2300; T.vicOut = T.vic + 1700;                                 // VICTORY: SEA 1 CLEARED, gold and XP tick up
  T.chestEv = T.vic + 1900; T.wipe = T.chestEv + 150; T.wide1 = T.wipe + 700; T.cut = T.wide1 + 800;
  T.spike0 = T.cut + 250; T.lean = T.spike0 + 1150; T.fuse = T.lean + 350; T.name = T.fuse + 300; T.luckOn = T.name + 250;
  /* the big centre moments: leap to the centre, the cause tag slams in and multiplies, the reels lock digit by digit, pop, fly back to the dock */
  var MOM = [];
  function moment(t0, v0, v1, tag, label, col, src) { var M = { t0: t0, v0: v0, v1: v1, tag: tag, label: label, col: col, src: src }; M.appear = t0 + 260; M.tagT = t0 + 520; M.hit = M.tagT + 520;
    var nd = fmt(v1).replace(/\D/g, '').length; M.lock = M.hit + 160 + 110 * nd; M.fly = M.lock + 520; M.end = M.fly + 330; MOM.push(M); return M; }
  var LUCK = 11, MD = moment(T.luckOn + 300, 1, 11, 'x11', 'DIAMOND CHEST', '#E8F6FF', [640, 400]);
  T.claimOn = MD.end + 250; T.tap1 = T.claimOn + 1300; T.wave0 = T.tap1 + 80; T.chip2 = T.tap1 + 400;
  T.sealsIn = T.tap1 + 1500;
  var SEALX = [-30, -15, 0, 15, 30], ORDER = [0, 4, 1, 3, 2];
  T.taps = []; T.epic = null; T.res = null;
  (function () { var t = T.sealsIn + 700, tier = 1, lk = LUCK;
    for (var i = 0; i < 5; i++) { var last = i === 4, st = last ? 760 : 420, e = { i: i, seal: ORDER[i], tap: t, snap: t + st, out: OUT[i] || 'X', last: last, from: tier }; T.taps.push(e);
      var next = t + st;
      if (e.out === 'U' && tier < 5) { tier++; e.to = tier; var p = STEP_P[tier], nl = lk / p;
        if (tier === 4) { T.epic = e; e.hang = e.snap + 900; e.slam = e.hang + 380; next = e.slam; }
        if (last && tier === 5) { T.res = e.snap; e.luck = [lk, nl]; lk = nl; break; }
        if (p < 1) { var m = moment(next + (tier === 4 ? 1000 : 600), R(lk), R(nl), 'x' + (1 / p).toFixed(2), TIERN[tier], TIERC[tier], [640, 380]); next = m.end + 500; }
        else next += 1500;
        lk = nl;
      } else { e.to = tier; next += 1250; }
      t = next; }
    if (T.res == null) T.res = t;   // (honesty knob only: a run that stays below LEGENDARY ends its film here)
    T.lkEnd = lk; })();
  T.chipIn = T.res + 200; T.zoom = T.res + 900; T.face = T.res + 1700; T.gold = T.face + 1150; T.burst = T.face + 1350;
  T.panels = T.burst + 650; T.word = T.burst + 1250;
  var ML = moment(T.word + 900, R(T.taps[4].luck ? T.taps[4].luck[0] : 24), R(T.lkEnd), 'x' + (1 / STEP_P[5]).toFixed(2), 'LEGENDARY', TIERC[5], [640, 470]);
  T.wpn = ML.end + 700;
  var WOFF0 = 800;                                                                 // weapon.js time at T.wpn: its knocks; the blast lands 1.15 s after the cut (no 4 flips in a second)
  T.tap = 0; T.ret = 0; T.dur = 0;

  /* ======================================================== ASSETS */
  var IM = {}, pending = 0, ERR = [];
  function load(n, src) { pending++; var im = new Image(); im.onload = function () { pending--; }; im.onerror = function () { ERR.push('missing ' + src); pending--; }; im.src = src; IM[n] = im; return im; }
  function pad(i) { return ('00' + i).slice(-3); }
  for (var i = 0; i < NA; i++) { load('Aw' + i, 'cap/A-w' + pad(i) + '.webp'); load('Ah' + i, 'cap/A-h' + pad(i) + '.webp'); }
  for (i = 0; i < NK; i++) load('Kw' + i, 'cap/K-w' + pad(i) + '.webp');
  for (i = C0; i < NC; i++) { load('Cw' + i, 'cap/C-w' + pad(i) + '.webp'); load('Ch' + i, 'cap/C-h' + pad(i) + '.webp'); }
  load('plate2', 'cap/plate-sea2.png'); load('deck2', 'art/deck-sea2.png'); load('diamond', 'art/type-diamond.png'); load('coins', 'art/coins.png');
  load('sealkit', '../../revealkit-art/seals/seal_iron.png');
  ['captain', 'wren', 'brakka', 'tide'].forEach(function (n) { load('bust_' + n, '../../revealkit-art/busts/busts_' + n + '.png'); });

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
  var HA = null, HC = null, BACKC = null, PLATE = {}, NEWTAG = null, DOCKCLAIM = null;
  function hudText(g, s, x, y, px2, fill, align, stroke) { g.font = px2 + "px 'Jersey 25'"; g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke !== false) { g.lineWidth = Math.max(4, R(px2 / 7)); g.strokeStyle = '#05070F'; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); }
  function bakeBack(face) { var c = mk(230, 126), g = c.getContext('2d'); g.drawImage(face, 0, 0); g.globalCompositeOperation = 'source-atop';
    px(g, 6, 6, 218, 110, '#131C40'); for (var y = 14; y < 108; y += 8) for (var x = 14 + ((y / 8) % 2) * 8; x < 216; x += 16) px(g, x, y, 4, 4, '#1C2858');
    px(g, 10, 10, 210, 4, '#FFC83A'); px(g, 10, 108, 210, 4, '#FFC83A'); px(g, 10, 10, 4, 102, '#FFC83A'); px(g, 216, 10, 4, 102, '#FFC83A');
    poly(g, [[115, 30], [124, 52], [146, 61], [124, 70], [115, 92], [106, 70], [84, 61], [106, 52]], '#05070F'); poly(g, [[115, 34], [122, 54], [142, 61], [122, 68], [115, 88], [108, 68], [88, 61], [108, 54]], '#FFC83A'); poly(g, [[115, 44], [119, 57], [130, 61], [119, 65], [115, 78], [111, 65], [100, 61], [111, 57]], '#FFE27A'); px(g, 111, 57, 8, 8, '#131C40');
    g.globalCompositeOperation = 'source-over'; return c; }
  function bakePlate(src, words, col, size) { var c = mk(368, 78), g = c.getContext('2d'); g.drawImage(src, 0, 0); px(g, 8, 8, 352, 62, '#1E0F40'); px(g, 8, 8, 352, 4, '#3E1E78'); hudText(g, words, 184, 42, size || 46, col); return c; }
  var LCH = {};
  function luckChip(val) { var k = val; if (LCH[k]) return LCH[k]; var c = mk(196, 28), g = c.getContext('2d'); g.drawImage(HA.dmg.c, 0, 0); px(g, 6, 4, 184, 20, '#131C40');
    g.textBaseline = 'middle'; g.font = "22px 'Jersey 25'"; g.textAlign = 'left'; g.fillStyle = '#9FB2E0'; g.fillText('LUCK', 12, 15); hudText(g, 'x' + fmt(val), 186, 15, 24, '#B4F57A', 'right'); return (LCH[k] = c); }
  function bakeClaim(dock) { var c = mk(dock.w, dock.h), g = c.getContext('2d'); g.drawImage(dock.c, 0, 0); var x0 = 226, y0 = 7; px(g, x0, y0, 190, 62, '#FFC440');
    var cx = 264, cy = y0 + 33; px(g, cx - 18, cy - 14, 36, 28, '#3A1A02'); px(g, cx - 15, cy - 11, 30, 10, '#C8782E'); px(g, cx - 15, cy + 2, 30, 9, '#A0561E'); px(g, cx - 15, cy - 1, 30, 3, '#3A1A02'); px(g, cx - 3, cy - 4, 6, 8, '#FFE27A');
    g.font = "40px 'Jersey 25'"; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#3A1A02'; g.fillText('CLAIM', 292, y0 + 33); return c; }

  /* ======================================================== ART-PX HELPERS (b11 / a10) */
  var WAX = { 1: ['#3a2a24', '#6e5a4a', '#b8a58a', '#e0d3b8', '#fff4d6'], 2: ['#0c2a16', '#1d5a32', '#2fa048', '#5CE06A', '#c8ffb0'], 3: ['#0a1638', '#1c3a8a', '#2f6fd6', '#4AA0FF', '#bfe6ff'], 4: ['#1e0a34', '#43197a', '#7d36cc', '#B060FF', '#ecc8ff'], 5: ['#3a2406', '#8a5a10', '#d89a20', '#FFD23C', '#fff0b0'] };
  var MAPFROM = ['#1a1c2a', '#343850', '#565c78', '#828aa6', '#b8c2dc'], SEALF = {};
  function sealFrame(tier, row, col) { var k = tier + '-' + row + '-' + col; if (SEALF[k]) return SEALF[k]; var cv = mk(48, 40), g = cv.getContext('2d'); g.drawImage(IM.sealkit, col * 48, row * 40, 48, 40, 0, 0, 48, 40);
    var id = g.getImageData(0, 0, 48, 40), d = id.data, w = WAX[tier], map = {}; MAPFROM.forEach(function (h, i) { map[h] = hex3(w[i]); }); map['#ffffff'] = hex3('#FFF4D6');
    for (var i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; var h = '#' + [d[i], d[i + 1], d[i + 2]].map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); var m = map[h]; if (m) { d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; } }
    g.putImageData(id, 0, 0); return (SEALF[k] = cv); }
  var HAND = ['..X....', '.XWX...', '.XWX...', '.XWXXX.', 'XXWWWWX', 'XWWWWWX', 'XWWWWWX', '.XWWWX.', '..XXX..'];
  function drawHand(g, x, y) { for (var r = 0; r < HAND.length; r++) for (var k = 0; k < 7; k++) { var ch = HAND[r][k]; if (ch === 'X') px(g, x + k - 2, y + r, 1, 1, '#140c18'); else if (ch === 'W') px(g, x + k - 2, y + r, 1, 1, '#FFF4D6'); } }
  function handAt(c, x, y, k) { c.save(); c.translate(R(x), R(y)); c.scale(k, k); drawHand(c, 0, 0); c.restore(); }
  var STEEL = ['#16121e', '#4c5263', '#838ca0', '#c6cdd9'];
  function drawStrap(g, x, top, bot) { for (var y = top, i = 0; y < bot - 2; y += 3, i++) { if (i % 2 === 0) { px(g, x - 2, y, 5, 4, STEEL[0]); px(g, x - 1, y, 3, 4, STEEL[2]); px(g, x, y + 1, 1, 2, STEEL[0]); px(g, x - 1, y, 1, 1, STEEL[3]); } else { px(g, x - 1, y, 3, 4, STEEL[0]); px(g, x, y, 1, 4, STEEL[3]); } } }
  var TXT = {};
  function word(s, size, fill, line1) { var k = s + size + fill + line1; if (TXT[k]) return TXT[k];
    var cv = mk(10, 10), g = cv.getContext('2d'); g.font = size + "px 'Jersey 25'"; var w = Math.ceil(g.measureText(s).width) + 6, h = size + 6; cv.width = w; cv.height = h; g = cv.getContext('2d'); g.font = size + "px 'Jersey 25'"; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 3, h / 2 + 1);
    var d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (var i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] >= 120 ? 1 : 0;
    var out = mk(w, h), o = out.getContext('2d'), od = o.createImageData(w, h), q = od.data, lc = hex3(line1), fc = hex3(fill), hi = [Math.min(255, fc[0] + 70), Math.min(255, fc[1] + 70), Math.min(255, fc[2] + 70)];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var j = y * w + x, col = null; if (m[j]) col = (y > 0 && !m[j - w]) ? hi : fc;
      else { for (var dy = -1; dy <= 1 && !col; dy++) for (var dx = -1; dx <= 1; dx++) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && m[yy * w + xx]) { col = lc; break; } } if (!col && y > 0 && m[(y - 1) * w + x]) col = lc; }
      if (col) { q[j * 4] = col[0]; q[j * 4 + 1] = col[1]; q[j * 4 + 2] = col[2]; q[j * 4 + 3] = 255; } }
    o.putImageData(od, 0, 0); return (TXT[k] = out); }

  /* the DIAMOND chest: b15's ice skin until the first surge breaks it, then r2a with frost baked on every top edge (LEGENDARY's heat melts it) */
  var FROST = {};
  function frosted(img) { var k = img.src; if (FROST[k]) return FROST[k]; var w = img.width, h = img.height, c = mk(w, h), g = c.getContext('2d'); g.drawImage(img, 0, 0); var d = g.getImageData(0, 0, w, h).data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; if (d[o + 3] < 128) continue; var up = y === 0 || d[o - w * 4 + 3] < 128, up2 = y > 1 && d[o - w * 8 + 3] < 128;
      if (up) px(g, x, y, 1, 1, '#E8F6FF'); else if (up2 && hash(x, y) < 0.55) px(g, x, y, 1, 1, '#A8D4F4'); }
    return (FROST[k] = c); }
  function chestImg(rung, frost) { var im = rung <= 1 ? IM.diamond : window.STAGE.chest('r2a', rung); return frost && rung > 1 ? frosted(im) : im; }
  function tierAt(t) {   /* from PAST snaps only (the ratchet); EPIC shows at its slam, LEGENDARY at the burst */
    var r = 1; T.taps.forEach(function (e) { if (e.out !== 'U' || !e.to || e.to === e.from) return; var at = e.to === 4 ? e.slam : e.to === 5 ? T.burst : e.snap; if (t >= at) r = Math.max(r, e.to); }); return r; }

  /* ======================================================== THE WIDE: the real world, 1:1 */
  function aIdx(t) { if (t < T.slow0) return clamp(Math.floor(t / 50), 0, 39); return clamp(40 + Math.floor((t - T.slow0) / T.slowStep), 40, NA - 1); }
  function kIdx(t) { var a = t - T.kill; if (a < 80) return 0; if (a < 480) return 1; return clamp(2 + Math.floor((a - 480) / 75), 2, NK - 1); }
  function drawWorld(c, t) {
    if (t < T.kill) { c.drawImage(IM['Aw' + aIdx(t)], 0, 0); return; }
    c.drawImage(IM['Kw' + kIdx(t)], 0, 0);
    var w = seg(t, T.wipe, T.wipe + 700); if (w > 0) { for (var y = 0; y < 720; y += 12) { var e = R((w * 1.25 - 0.25 + (hash(y, 7) - 0.5) * 0.18) * 1280); if (e > 0) c.drawImage(IM.plate2, 0, y, e, 12, 0, y, e, 12); } }
  }
  function snow(g, t, W, H, n, sz, seed, sp) { for (var i = 0; i < n; i++) { var life = 3000 + hash(i, seed) * 2500, ph = ((t * sp + hash(i, seed + 1) * life) % life) / life, x = (hash(i, seed + 2) * (W + 40) - 20 + ph * 40 + Math.sin(ph * 9 + i) * 2), y = -4 + ph * (H + 8);
    px(g, x, y, sz, sz, i % 5 ? '#E8F0FA' : '#B8C8DC'); } }
  function snowWide(g, t) { var a = seg(t, T.chestEv, T.wide1); if (a <= 0) return;
    var fr = eo(seg(t, T.wide1 - 200, T.cut)); if (fr > 0) { for (var r = 0; r < 90 * fr; r += 3) ringE(g, 360, 290, r * 2.2, r * 0.36, rgba('#D8ECFF', 0.25 * (1 - r / 90)), 1); for (var f2 = 0; f2 < 90 * fr; f2++) { var an = hash(f2, 1) * PI2, d = hash(f2, 2) * 190 * fr; px(g, 360 + Math.cos(an) * d, 290 + Math.sin(an) * d * 0.2, 2, 1, '#E8F6FF'); } }
    g.globalAlpha = a; snow(g, t, 640, 360, 160, 1, 13, 1); snow(g, t, 640, 360, 40, 2, 17, 1.5); g.globalAlpha = 1; }
  /* the crew cheers: drawn over the real sprites at the world's 2 px ("!" marks that hop, sparkles) */
  function cheer(g, t) { var a = t - T.cheer; if (a < 0 || a > 2600) return; var pts = [[118, 182], [150, 182], [194, 180]];
    pts.forEach(function (p, i) { var aa = a - i * 120; if (aa < 0) return; var hop = R(Math.abs(Math.sin(aa / 170)) * 5); g.globalAlpha = aa > 2200 ? 1 - (aa - 2200) / 400 : 1;
      px(g, p[0] - 1, p[1] - 16 - hop, 4, 8, '#05070F'); px(g, p[0], p[1] - 15 - hop, 2, 6, '#FFF4D6'); px(g, p[0] - 1, p[1] - 7 - hop, 4, 4, '#05070F'); px(g, p[0], p[1] - 6 - hop, 2, 2, '#FFF4D6');
      if ((Math.floor(aa / 140) + i) % 2) { px(g, p[0] + 6, p[1] - 19 - hop, 1, 3, '#FFE27A'); px(g, p[0] + 5, p[1] - 18 - hop, 3, 1, '#FFE27A'); } }); g.globalAlpha = 1; }

  /* ======================================================== THE HUD: stays through the kill, the victory and the chest's arrival; leaves at CLAIM */
  var CH0 = [640, 380];
  function arrive(k) { var b = BOX[k], cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2; return T.wave0 + Math.hypot(cx - CH0[0], cy - CH0[1]) / 1.4; }
  function exitOff(k, t) {
    var a = t - arrive(k), b = BOX[k]; if (a < 0) return [0, 0];
    if (k === 'dock') { var u = seg(a, 0, 520); return [0, R(ei(u) * 92) + (a < 80 ? R(Math.sin(a / 80 * Math.PI) * -4) : 0)]; }
    if (CARDS.indexOf(k) >= 0) return [0, R(ei(seg(a, 260, 640)) * 230) - (a < 260 ? R(Math.sin(seg(a, 0, 260) * Math.PI) * 14) : 0), seg(a, 0, 240)];
    if (k === 'hp' || k === 'cap' || k === 'wren' || k === 'sorrel' || k === 'chip') return [-R(ei(seg(a, 60, 460)) * 420) + (a < 60 ? 5 : 0), 0];
    if (k === 'gold') return [R(ei(seg(a, 60, 460)) * 300) + (a < 60 ? -5 : 0), 0];
    return [0, (a < 70 ? 5 : 0) - R(ei(seg(a, 70, 480)) * (b[1] + b[3] + 20))];
  }
  function drawPiece(c, p, dx, dy, img) { c.drawImage(img || p.c, R(p.x + dx), R(p.y + dy)); }
  function drawFlip(c, img, x, y, w, h, f) { var s = Math.abs(Math.cos(f * Math.PI)), ww = Math.max(2, R(w * s)); c.drawImage(img, R(x + (w - ww) / 2), R(y), ww, h); }
  var GOLD0 = 366, GOLD1 = 556, XP1 = 80;   // the real numbers: the capture's counter before the kill and after the boss's coins landed; XP 0/96 -> 80/96 (the return frames)
  function goldImg(t) { var u = seg(t, T.vic + 450, T.vic + 1350), v = R(lerp(GOLD0, GOLD1, u)); if (u <= 0) return HA.gold.c; var c = mk(204, 60), g = c.getContext('2d'); g.drawImage(HA.gold.c, 0, 0); px(g, 64, 6, 132, 46, '#131C40'); hudText(g, fmt(v), 190, 29, 46, u >= 1 ? '#FFE27A' : '#FFF4D6', 'right'); return c; }
  function chipImg(t) { var u = seg(t, T.vic + 600, T.vic + 1400), v = R(XP1 * u); if (u <= 0) return HA.chip.c; var c = mk(236, 90), g = c.getContext('2d'); g.drawImage(HA.chip.c, 0, 0);
    px(g, 72, 39, 160, 18, '#05070F'); var w = R(158 * v / 96); px(g, 73, 40, w, 16, '#4CB4FF'); px(g, 73, 40, w, 3, '#A8E4FF'); hudText(g, v + '/96', 152, 48, 22, '#FFFFFF'); return c; }
  function drawHUD(c, t) {
    if (t < T.kill) { c.drawImage(IM['Ah' + aIdx(t)], 0, 0); return; }
    var P = HA;
    var wa = t - T.wave0; if (wa > 0 && wa < 1000) { var r = wa * 1.4; c.globalAlpha = 0.85 * (1 - wa / 1000); for (var q = 0; q < 220; q++) { var an = q / 220 * PI2; px(c, CH0[0] + Math.cos(an) * r - 3, CH0[1] + Math.sin(an) * r * 0.8 - 3, 6, 6, q % 2 ? '#E8F6FF' : '#9CC8F0'); } c.globalAlpha = 1; }
    ['dock', 'hp', 'cap', 'wren', 'sorrel', 'chip', 'pause', 'auto', 'speed', 'settings', 'gold', 'modes', 'next'].forEach(function (k) {
      if (k === 'next' && t >= T.kill + 300) return;   // the boss's NEXT-move bar has nothing left to say
      var o = exitOff(k, t), p = P[k], img = k === 'gold' ? goldImg(t) : k === 'chip' ? chipImg(t) : p.c;
      if (p.y + o[1] > 720 || p.y + p.h + o[1] < 0 || p.x + o[0] > 1280 || p.x + p.w + o[0] < 0) return;
      if (k === 'dock') { var ca = t - T.claimOn; if (ca >= 0 && ca < 200) { drawPiece(c, p, 0, 0, ca < 100 ? p.c : DOCKCLAIM); var fl = Math.abs(Math.cos(ca / 200 * Math.PI)); px(c, 226, 643 + R(31 * fl), 190, R(62 * (1 - fl)), '#FFC440'); return; }
        var claimed = t >= T.claimOn + 100, bob = claimed && t < T.tap1 ? R(Math.abs(Math.sin((t - T.claimOn) / 160)) * 3) : 0;
        drawPiece(c, p, 0, o[1], claimed ? DOCKCLAIM : p.c); if (bob) { c.drawImage(DOCKCLAIM, 220, 636, 202, 84, 220, 636 - bob, 202, 84); }
        if (o[1] > 0) { var da = t - arrive('dock'); if (da > 0 && da < 700) for (var d = 0; d < 26; d++) { var u = da / 700; c.globalAlpha = 1 - u; px(c, hash(d, 3) * 1280 + (hash(d, 5) - 0.5) * 40 * u, 636 - eo(u) * (10 + hash(d, 4) * 30), 6, 6, d % 2 ? '#8a5a2c' : '#c8925a'); } c.globalAlpha = 1; }
        return; }
      drawPiece(c, p, o[0], o[1], img);
    });
    CARDS.forEach(function (k) { var o = exitOff(k, t), p = P[k]; if (p.y + o[1] > 720) return; var f = o[2] || 0; drawFlip(c, f < 0.5 ? p.c : BACKC, p.x, p.y + o[1], p.w, p.h, f); });
    var ga = t - T.vic - 300; if (ga >= 0 && ga < 1200) for (var cn = 0; cn < 14; cn++) { var cu = seg(ga, cn * 60, cn * 60 + 420); if (cu <= 0 || cu >= 1) continue; var x = lerp(1010 + (cn % 3) * 20, 1100, ei(cu)), y = lerp(470, 36, ei(cu)) - Math.sin(cu * Math.PI) * 90; px(c, x - 9, y - 9, 18, 18, '#05070F'); px(c, x - 7, y - 7, 14, 14, '#FFC83A'); px(c, x - 3, y - 7, 4, 14, '#FFE27A'); }
    var xa = t - T.vic - 600; if (xa >= 0 && xa < 1300) { c.globalAlpha = xa > 1000 ? 1 - (xa - 1000) / 300 : 1; hudText(c, '+80 XP', 160, 116 - R(eo(xa / 600) * 14), 30, '#A8E4FF'); c.globalAlpha = 1; }
    var gp = t - T.vic - 1350; if (gp >= 0 && gp < 260) { var s = Math.sin(gp / 260 * Math.PI); c.globalAlpha = s * 0.8; c.strokeStyle = '#FFE27A'; c.lineWidth = 4; c.strokeRect(1066 - R(s * 8), 6 - R(s * 6), 208 + R(s * 16), 64 + R(s * 12)); c.globalAlpha = 1; }
    /* CLAIM: the tab rings (in AUTO it would open itself after a 3 s ring); the hand taps it */
    if (t >= T.claimOn + 200 && t < T.tap1 + 260) { var pa = t - T.claimOn - 200, pulse = (pa % 650) / 650; if (t < T.tap1) { c.globalAlpha = 1 - pulse; c.strokeStyle = '#FFE27A'; c.lineWidth = 4; c.strokeRect(222 - R(pulse * 18), 638 - R(pulse * 14), 198 + R(pulse * 36), 78 + R(pulse * 28)); c.globalAlpha = 1; }
      var ha = t - T.tap1; if (ha > -600) { var hx = 330 + (ha < 0 ? R(-ha / 600 * 140) : 0), hy = 676 + (ha < 0 ? R(-ha / 600 * 120) : ha < 120 ? 6 : 0); if (ha >= 0 && ha < 120) { c.globalAlpha = 0.3; px(c, 222, 638, 198, 78, '#05070F'); c.globalAlpha = 1; } handAt(c, hx, hy, 6); } }
    drawPlate(c, t);
  }
  function drawPlate(c, t) {
    var p = HA.plate;
    if (t < T.vicOut + 600) {
      var dropU = eo(seg(t, T.drop, T.drop + 420)), sc = t >= T.drop + 210 ? 2 : 1, cx = lerp(p.x + p.w / 2, 640, dropU), cy = lerp(p.y + p.h / 2, 300, dropU) - R(ei(seg(t, T.vicOut, T.vicOut + 500)) * 560);
      if (t >= T.drop + 420 && t < T.drop + 560) cy += R(Math.sin(seg(t, T.drop + 420, T.drop + 560) * Math.PI) * 10);
      var f1 = t - T.flip1, face = t < T.flip1 + 90 ? 0 : 1, fl = f1 >= 0 && f1 < 180 ? Math.abs(Math.cos(f1 / 180 * Math.PI)) : 1;
      if (face > 0 && t > T.drop + 560) cy += R(Math.sin((t - T.drop) / 260) * 3);
      var w = p.w * sc, h = R(p.h * sc * Math.max(0.04, fl)), sh = shakeAt(t, T.vic + 70, 300, 8, 3);
      c.drawImage(face ? PLATE.defeated : p.c, R(cx - w / 2 + sh[0]), R(cy - h / 2 + sh[1]), w, h);
      if (!face) {
        var dr = eo(seg(t, T.drain, T.drain + 160)), bw = R(223 * dr); if (dr > 0) px(c, 692 - bw, 47, bw, 20, '#12040A');
        var sk = [[714, 41], [749, 41], [786, 41]], ca = t - T.crack;
        if (ca >= 0) { var sx = sk[2][0], sy = sk[2][1], j = ca < 120 ? R(Math.sin(ca / 20) * 2) : 0; line(c, sx + 14 + j, sy, sx + 10 + j, sy + 12, '#05070F', 3); if (ca > 110) { line(c, sx + 10 + j, sy + 12, sx + 18 + j, sy + 26, '#05070F', 3); line(c, sx + 10, sy + 12, sx + 2, sy + 18, '#05070F', 2); } }
        var so = t - T.skullsOff; if (so >= 0) { sk.forEach(function (s) { px(c, s[0] - 1, s[1] - 1, 30, 30, '#1E0F40'); });
          sk.forEach(function (s, i) { var a = so - i * 70; if (a < 0) { c.drawImage(p.c, s[0] - 456, s[1] - 4, 28, 28, s[0], s[1], 28, 28); return; } var u = a / 1000, X = s[0] + (i - 1) * 60 * u, Y = s[1] - 40 * Math.sin(Math.min(1, u * 3) * Math.PI / 2) + 1400 * u * u; if (Y < 720) c.drawImage(p.c, s[0] - 456, s[1] - 4, 28, 28, R(X), R(Y), 28, 28); }); }
      } else {
        var sw = (t - T.flip1 - 200) % 1100; if (t > T.flip1 + 200 && sw >= 0 && sw < 420) shine(c, cx, cy, w, h, sw);
        var va = t - T.vic; if (va >= 0) { var st = va < 70 ? 4 : 2, X2 = R(cx + 40 - PLATE.stamp.width * st / 2 + sh[0]), Y2 = R(cy + h / 2 - 12 - PLATE.stamp.height * st / 2 + sh[1]);
          c.drawImage(PLATE.stamp, X2, Y2, PLATE.stamp.width * st, PLATE.stamp.height * st);
          if (va < 500) { var u2 = va / 500; for (var b = 0; b < 24; b++) { var an = hash(b, 11) * PI2, d = eo(u2) * (80 + hash(b, 12) * 120); c.globalAlpha = 1 - u2; px(c, cx + 40 + Math.cos(an) * d * 1.6, cy + h / 2 + Math.sin(an) * d * 0.6, 8, 8, b % 3 ? '#FFF4D6' : '#5CE06A'); } c.globalAlpha = 1; } }
      }
    }
    if (t >= T.chestEv && t < T.cut) { var rb = t - T.chestEv, inn = eo(seg(rb, 0, 380)), home = eo(seg(t, T.wide1 + 100, T.cut - 100)), big = home < 0.5 ? 2 : 1, bx = lerp(640, p.x + p.w / 2, home), byy = lerp(lerp(-120, 300, inn), p.y + p.h / 2, home);
      if (rb > 380 && rb < 520) byy += R(Math.sin((rb - 380) / 140 * Math.PI) * 10);
      c.drawImage(PLATE.reward, R(bx - p.w * big / 2), R(byy - p.h * big / 2), p.w * big, p.h * big); var swr = (rb - 400) % 1100; if (rb > 400 && swr >= 0 && swr < 420 && big === 2) shine(c, bx, byy, p.w * 2, p.h * 2, swr);
      if (rb < 600 && rb > 300) { var ur = (rb - 300) / 300; for (var bb = 0; bb < 24; bb++) { var anr = hash(bb, 31) * PI2, dr2 = eo(ur) * (100 + hash(bb, 32) * 140); c.globalAlpha = 1 - ur; px(c, 640 + Math.cos(anr) * dr2 * 1.6, 300 + Math.sin(anr) * dr2 * 0.6, 8, 8, bb % 3 ? '#FFF4D6' : '#FFC83A'); } c.globalAlpha = 1; }
      return; }
    if (t >= T.cut) { var ra = t - T.chestEv, o = exitOff('plate', t), y = p.y + o[1], fn = t - T.name, img = fn < 90 ? PLATE.reward : PLATE.diamond, fl2 = fn >= 0 && fn < 180 ? Math.abs(Math.cos(fn / 180 * Math.PI)) : 1, hh = Math.max(2, R(p.h * fl2));
      if (y + p.h > 0) { c.drawImage(img, p.x, R(y + (p.h - hh) / 2), p.w, hh); var sw3 = (ra - 300) % 1300; if (ra > 300 && sw3 >= 0 && sw3 < 420 && o[1] === 0) shine(c, p.x + p.w / 2, y + p.h / 2, p.w, p.h, sw3); } }
  }
  function shine(c, cx, cy, w, h, sw) { var sxp = R(cx - w / 2 + (w + 80) * sw / 420 - 40); c.save(); c.beginPath(); c.rect(R(cx - w / 2 + 8), R(cy - h / 2 + 8), w - 16, h - 16); c.clip(); c.globalAlpha = 0.45; c.fillStyle = '#FFF4D6'; for (var k = 0; k < 3; k++) { c.beginPath(); c.moveTo(sxp + k * 18, cy - h / 2); c.lineTo(sxp + k * 18 + 10, cy - h / 2); c.lineTo(sxp + k * 18 - 30, cy + h / 2); c.lineTo(sxp + k * 18 - 40, cy + h / 2); c.fill(); } c.restore(); c.globalAlpha = 1; }

  /* ======================================================== LUCK on screen: the DMG/S chip becomes LUCK when the chest arrives; every rise is a BIG centre moment */
  function luckAt(t) { var v = 1; MOM.forEach(function (M) { if (t >= M.lock) v = M.v1; }); return v; }
  function momOn(t) { for (var i = 0; i < MOM.length; i++) if (t >= MOM[i].t0 && t < MOM[i].end) return MOM[i]; return null; }
  function chipBox(t) { var p = HA.dmg, k = t >= T.chip2 ? 2 : 1, x = k === 2 ? 1268 - p.w * 2 : p.x; return { x: x, y: p.y, w: p.w * k, h: p.h * k, k: k }; }
  function drawLuckChip(c, t) {
    var p = HA.dmg, fl = t - T.luckOn; if (t < T.kill) return;
    if (fl < 0) { drawPiece(c, p, 0, 0); return; }
    if (t >= T.res + 500 && t < ML.t0) return;
    if (momOn(t)) return;
    var b = chipBox(t), f = fl < 200 ? Math.abs(Math.cos(fl / 200 * Math.PI)) : 1, face = fl < 100 ? p.c : luckChip(luckAt(t)), h = Math.max(2, R(b.h * f));
    var land = -1; MOM.forEach(function (M) { var a = t - M.end; if (a >= 0 && a < 260) land = a; }); var lp = land >= 0 ? R(Math.sin(land / 260 * Math.PI) * 10) : 0;
    var gr = t - T.chip2; if (gr >= 0 && gr < 160) { c.globalAlpha = 1 - gr / 160; c.strokeStyle = '#B4F57A'; c.lineWidth = 4; c.strokeRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12); c.globalAlpha = 1; }
    c.drawImage(face, b.x, R(b.y + (b.h - h) / 2) - lp, b.w, h);
    if (land >= 0) for (var s = 0; s < 14; s++) { var an = hash(s, 77) * PI2, d = land / 260 * 70; px(c, b.x + b.w - 50 + Math.cos(an) * d, b.y + b.h / 2 + Math.sin(an) * d * 0.6, 6, 6, s % 2 ? '#B4F57A' : '#FFF4D6'); }
  }
  /* THE BIG CENTRE MOMENT (refs/01 + 25): drawn into the shot's own pixel grid (k); b12's honest slot reels: a reel shows only a blur until ITS true digit drops in */
  function drawBigLuck(c, t, S, k) {
    var M = momOn(t), KK = window.K; if (!M || !KK) return; var a = t - M.t0, chip = chipBox(M.t0);
    if (a < 260) { var u = eo(a / 260), X = lerp(chip.x, 640 - HA.dmg.w, u), Y = lerp(chip.y, 310 - HA.dmg.h, u) - Math.sin(u * Math.PI) * 50, kk = 2; c.drawImage(luckChip(M.v0), R(X), R(Y), HA.dmg.w * kk, HA.dmg.h * kk); return; }
    var g = S.shot(k), cx = R(640 / k), cy = R(310 / k);
    var fly = seg(t, M.fly, M.end), scale = fly <= 0 ? 1 : fly < 0.34 ? 0.6 : fly < 0.67 ? 0.36 : 0.2;
    var dimA = fly <= 0 ? Math.min(1, (a - 260) / 200) : 1 - fly; g.globalAlpha = 0.45 * dimA; g.fillStyle = '#05070F'; g.fillRect(0, 0, Math.ceil(1280 / k), Math.ceil(720 / k)); g.globalAlpha = 1;
    var rolling = t >= M.hit && t < M.lock + 1, cur = t >= M.lock ? M.v1 : M.v0, str = 'x' + fmt(rolling ? M.v1 : cur);
    var Fbig = R(250 / k * scale), pa = t - M.lock, ap = a - 260;
    if (pa >= 0 && pa < 70) Fbig = R(Fbig * 1.18); else if (ap < 70) Fbig = R(Fbig * 1.12);
    var cb = chipBox(M.end), dest = [(cb.x + cb.w / 2) / k, (cb.y + cb.h / 2) / k];
    var fx = lerp(cx, dest[0], ei(fly)), fy = lerp(cy, dest[1], ei(fly)), sh = pa >= 0 && pa < 260 ? shakeAt(t, M.lock, 260, 3, 41) : [0, 0], st = KK.ST.luck;
    var chars = str.split(''), rs = chars.map(function (ch) { return KK.raster(ch, Fbig, st); }), tw = 0; rs.forEach(function (r) { tw += r.w; });
    var x = R(fx - tw / 2) + sh[0], y = R(fy) + sh[1], di = 0;
    if (fly <= 0) { var lf = Math.max(8, R(Fbig * 0.3)), ly = y - R(Fbig * 0.66); KK.text(g, 'LUCK', lf, KK.ST.luck, fx + sh[0], ly, 'c'); KK.drawClover(g, fx - R(lf * 1.7) + sh[0], ly, R(lf * 0.9), 'luck', 1, 0); KK.drawClover(g, fx + R(lf * 1.7) + sh[0], ly, R(lf * 0.9), 'luck', -1, 0); }
    chars.forEach(function (ch, i) { var r = rs[i], X0 = x - r.ax, Y0 = y - R(r.cy);
      if (/\d/.test(ch) && rolling) { var lockT = M.hit + 160 + 110 * di; di++;
        if (t < lockT) { var cell = r.cap + 2 * st.o + 3, wx = X0 + r.ax - 1, wy = Y0 + r.capTop - st.o - 1, ww = R(r.w) + 2, drop = seg(t, lockT - 110, lockT);
          g.fillStyle = KK.INK; g.fillRect(wx + 1, wy + 1, ww, cell); g.fillStyle = KK.G.line; g.fillRect(wx, wy, ww, cell); g.fillStyle = '#0E2A18'; g.fillRect(wx + 1, wy + 1, ww - 2, cell - 2);
          var spn = R((t - M.hit) * 0.5) % cell; for (var sk = 0; sk < 3; sk++) { var sxk = wx + 2 + R((sk + 0.5) / 3 * (ww - 5)); for (var yk = 0; yk < cell - 2; yk++) { var ph = (yk + spn + sk * 5) % 9; if (ph < 5) { g.fillStyle = ph < 2 ? KK.G.a : KK.G.c; g.fillRect(sxk, wy + 1 + yk, sk === 1 ? 2 : 1, 1); } } }
          if (drop > 0) { g.save(); g.beginPath(); g.rect(wx, wy, ww, cell); g.clip(); g.drawImage(r.c, X0, Y0 - R((1 - eo(drop)) * cell)); g.restore(); }
          x += r.w; return; }
        if (t - lockT < 60) { g.drawImage(KK.raster(ch, Fbig, KK.ST.flash1).c, X0, Y0 - 1); x += r.w; return; } }
      g.drawImage(r.c, X0, Y0); x += r.w; });
    KK.burst(g, t, M.lock, fx, fy, 30, 300, { sp: 0.07, s: 2, life: 600 }); KK.ring(g, t, M.lock, fx, fy, 10, R(600 / k), 520, '#E2FFB0', 1, 0.55, 26); KK.burst(g, t, M.appear, fx, fy, 18, 290, { sp: 0.05, s: 1, life: 420 });
    /* the cause tag: the chest's new stage slams in at the chest, holds, flies into the number and multiplies it */
    if (t >= M.tagT && t < M.hit + 40) { var d = t - M.tagT, s0 = [M.src[0] / k, M.src[1] / k], TF = R(120 / k), tx, ty, F = TF, lab = 1;
      if (d < 120) { F = R(TF * (d < 40 ? 1.5 : d < 80 ? 1.2 : 1)); tx = s0[0]; ty = s0[1]; }
      else if (d < 270) { tx = s0[0]; ty = s0[1] - R(3 * eo((d - 120) / 150)); }
      else { var uu = ei(seg(d, 270, 520)), p0 = [s0[0], s0[1] - 3], p3 = [cx + R(tw / 2) - 4, cy], p1 = [p0[0] - 40, p0[1] - 30], p2 = [p3[0] + 30, p3[1] + 30], pp = KK.bez(p0, p1, p2, p3, uu); tx = pp[0]; ty = pp[1]; F = R(lerp(TF, TF * 0.6, uu)); lab = 0;
        for (var j = 1; j <= 6; j++) { var q = KK.bez(p0, p1, p2, p3, clamp(uu - j * 0.04, 0, 1)); KK.px(g, q[0], q[1], j < 3 ? 2 : 1, j < 3 ? '#FFF4DA' : KK.G.a); } }
      KK.text(g, M.tag, F, KK.ST.cream, tx, ty, 'c'); if (lab) KK.text(g, M.label, Math.max(7, R(TF * 0.45)), KK.ST.word(M.col), tx, ty + R(TF * 0.78), 'c');
      if (d < 380) KK.burst(g, t, M.tagT + 40, s0[0], s0[1], 14, 13, { sp: 0.07, life: 380, s: 1, cols: ['#FFF4DA', '#F2D9A8', M.col] }); }
    S.present(c, k);
  }

  /* ======================================================== SHOT: THE CLOSE (k = 5, the real deck in art px; k = 6 after EPIC's punch) */
  var CL = { x0: 232, y0: 172, by: 100 };
  function closeK(t) { return T.epic && t >= T.epic.slam && t < T.face ? 6 : 5; }
  function deckCrop(g, k) { var W = Math.ceil(1280 / k), H = Math.ceil(720 / k), cx = CL.x0 + 128, cy = CL.y0 + CL.by, by = k === 5 ? CL.by : R(CL.by * 5 / 6), ox = k === 5 ? 128 : R(W / 2);
    g.drawImage(IM.deck2, R(cx - ox), R(cy - by), W, H, 0, 0, W, H); return { W: W, H: H, cx: ox, by: by }; }
  var SHARDS = null;
  function shardsSet() { var S = []; for (var i = 0; i < 11; i++) { var side = i % 2 ? 1 : -1, d = 8 + (i >> 1) * 9; S.push({ x: side * d, h: 26 + hash(i, 2) * 22 - (i >> 1) * 2, w: 5 + R(hash(i, 3) * 3), t: T.spike0 + i * 85 }); } return S; }
  function shotClose(g, t) {
    var k = closeK(t), V = deckCrop(g, k), W = V.W, H = V.H, cx = V.cx, by = V.by, sh = [0, 0], E = T.epic;
    var s1 = shakeAt(t, T.fuse, 400, 3, 2); if (s1[0] || s1[1]) sh = s1; if (E) { var s2 = shakeAt(t, E.slam + 66, 520, 4, 5); if (s2[0] || s2[1]) sh = s2; }
    g.save(); g.translate(sh[0], sh[1]);
    px(g, -8, -8, W + 16, H + 16, rgba('#9AB0D0', 0.10));
    var fr = eo(seg(t, T.cut - 200, T.spike0 + 700)); if (fr > 0) { for (var r = 0; r < 70 * fr; r += 3) ringE(g, cx, by - 2, r * 1.8, r * 0.32, rgba('#D8ECFF', 0.20 * (1 - r / 70)), 1); for (var f2 = 0; f2 < 60 * fr; f2++) { var an = hash(f2, 1) * PI2, d = hash(f2, 2) * 120 * fr; px(g, cx + Math.cos(an) * d, by - 2 + Math.sin(an) * d * 0.22, 2, 1, '#E8F6FF'); } }
    var tier = tierAt(t), TC = TIERC[tier];
    if (tier >= 3) { for (var y = 0; y < by; y++) { var ww = R(30 + y * 0.35); g.fillStyle = rgba(TC, 0.12 + 0.06 * Math.sin(t / 300 + y / 9)); g.fillRect(R(cx - ww / 2), y, ww, 1); } ringE(g, cx, by - 1, 48, 7, rgba(TC, 0.6), 1); ringE(g, cx, by - 1, 62, 9, rgba(TC, 0.3), 1); }
    else if (tier === 2) ringE(g, cx, by - 1, 44, 6, rgba(TC, 0.5), 1);
    if (t < T.fuse) { SHARDS = SHARDS || shardsSet(); var ln = eo(seg(t, T.lean, T.fuse)); SHARDS.forEach(function (s, i) { var a = seg(t, s.t, s.t + 260); if (a <= 0) return; var hgt = s.h * eo(a), bx = cx + s.x, tx = lerp(bx + s.x * 0.15, cx + s.x * 0.15, ln), ty = by - hgt - ln * 6;
      poly(g, [[bx - s.w / 2 - 1, by + 1], [bx + s.w / 2 + 1, by + 1], [tx, ty - 1]], '#1A2A48'); poly(g, [[bx - s.w / 2, by], [bx + s.w / 2, by], [tx, ty]], '#9CC8F0'); poly(g, [[bx - s.w / 2, by], [bx, by], [tx, ty]], '#E8F6FF'); if (a < 1) burst(g, bx, by - 1, t - s.t, 6, ['#E8F6FF', '#9CC8F0'], 30 + i, 0.6, 300, 6); });
      if (ln > 0) disc(g, cx, by - 30, R(2 + ln * 6), rgba('#E8F6FF', 0.6 + 0.4 * ln)); }
    else {
      var ch = chestImg(Math.min(tier, 4), true), w = ch.width, h = ch.height, float = 0, hop = 0;
      if (E && t >= E.snap && t < E.slam) { var fu = seg(t, E.snap, E.hang); float = R(eo(fu) * 22 + (t >= E.hang ? Math.sin((t - E.hang) / 90) : 0)); if (t > E.hang + 250) float = R(lerp(float, 0, ei(seg(t, E.hang + 250, E.slam)))); }
      var sa = E ? t - E.slam : -1; if (sa >= 0 && sa < 140) hop = sa < 70 ? 2 : -1;
      for (var q = 0; q < 3; q++) px(g, cx - w / 2 + 3 + q * 3 - float * 0.3, by - 1 + q, w - 6 - q * 6 + float * 0.6, 1, rgba('#0A0A18', 0.35 - q * 0.08));
      var sink = 0; T.taps.forEach(function (e) { if (e.out === 'X' && t >= e.snap && t < e.snap + 900) sink = 1; });
      var X0 = R(cx - w / 2), Y0 = by - h - float + hop + sink, gem = [cx, Y0 + R(h * 0.52)];
      var rs = t - T.res, LEGW = T.taps[4] && T.taps[4].to === 5; if (LEGW && rs >= 0) { var ra = eo(seg(rs, 0, 300)); g.globalAlpha = 0.45 * ra; rays(g, gem[0], gem[1], 14, 260, '#FFD23C', rs / 2400, 0.22); g.globalAlpha = 0.25 * ra; rays(g, gem[0], gem[1], 14, 260, '#FFF0B0', rs / 2400 + 0.1, 0.1); g.globalAlpha = 1; }
      g.drawImage(ch, X0, Y0);
      if (LEGW && rs >= 0) { disc(g, gem[0], gem[1], R(3 + 2 * Math.sin(rs / 90)), '#FFF0B0'); if (rs < 600) burst(g, gem[0], gem[1], rs, 30, ['#FFD23C', '#FFF0B0', '#FFB020'], 123, 2.4, 600, 10); }
      if (t >= T.sealsIn) T.taps.forEach(function (e) { var sx2 = cx + SEALX[e.seal], top = Y0 + 4, bot = by - 2, syy = Y0 + R(h * 0.5), ina = eo(seg(t, T.sealsIn + e.seal * 90, T.sealsIn + e.seal * 90 + 260)), wax = e.last ? 5 : 1;
        if (t < e.snap) { if (ina <= 0) return; drawStrap(g, sx2, R(lerp(by, top, ina)), bot); var stg = t >= e.tap ? 1 + Math.min(2, Math.floor((t - e.tap) / ((e.snap - e.tap) / 3))) : 0, jit = stg ? R((hash(Math.floor(t / 33), e.i) - 0.5) * 2) : 0;
          g.drawImage(stg ? sealFrame(wax, 2, stg - 1) : sealFrame(wax, 0, 0), sx2 - 24 + jit, syy - 20); }
        else { var a = t - e.snap, up = e.out === 'U'; if (a < 330) g.drawImage(sealFrame(up ? Math.max(2, Math.min(5, e.to)) : 1, 3, Math.min(3, Math.floor(a / 83))), sx2 - 24, syy - 20);
          if (a < 900) { var u = a / 900; for (var hh = 0; hh < 2; hh++) { var cy0 = hh ? syy + 6 : top, len = hh ? bot - syy - 6 : syy - 6 - top; for (var lk = 0; lk < len; lk += 4) px(g, sx2 + (hh ? 1 : -1) * u * 14 * (lk / len) - 1, cy0 + lk + 420 * u * u * (hh ? 0.2 : 1), 3, 3, STEEL[lk % 8 ? 1 : 0]); } }
          if (up) burst(g, sx2, syy, a, 22, WAX[Math.max(2, Math.min(5, e.to))].slice(2), 40 + e.i, 2.2, 700, 30); else { for (var sm2 = 0; sm2 < 10; sm2++) { var la = a - sm2 * 40; if (la < 0 || la > 900) continue; var lu = la / 900; g.globalAlpha = 0.6 * (1 - lu); disc(g, sx2 + Math.sin(lu * 6 + sm2) * 3, syy - lu * 30, 1 + R(lu * 3), '#8f8c9c'); } g.globalAlpha = 1; burst(g, sx2, syy, a, 10, ['#6e6b7c', '#8f8c9c'], 60 + e.i, 0.7, 600, 20); } }
      });
      var first = T.taps[0]; if (first.out === 'U') burst(g, cx, Y0 + h / 2, t - first.snap, 40, ['#E8F6FF', '#9CC8F0', '#5A8AC0', '#C8E4FF'], 91, 2.8, 900, 60);
      T.taps.forEach(function (e) { var a = t - e.tap; if (a < -350 || a > 200) return; var sx3 = cx + SEALX[e.seal], syy2 = Y0 + R(h * 0.5); drawHand(g, sx3 + 4 + (a < 0 ? R(-a / 350 * 30) : 0), syy2 + 2 + (a < 0 ? R(-a / 350 * 20) : a < 80 ? -1 : 0)); });
      if (tier === 2) for (var m = 0; m < 14; m++) { var lf = 1600, ph = ((t + hash(m, 4) * lf) % lf) / lf; px(g, cx - 40 + hash(m, 5) * 80, by - ph * 60, 1, 1, m % 2 ? '#5CE06A' : '#c8ffb0'); }
      if (sa >= 0 && sa < 900) { var ru = eo(sa / 900); ringE(g, cx, by - 1, 10 + ru * 120, 2 + ru * 16, rgba('#B060FF', 1 - ru), 2); ringE(g, cx, by - 1, 6 + ru * 70, 1 + ru * 10, rgba('#ecc8ff', 1 - ru), 1); burst(g, cx, by - 2, sa, 30, ['#3a2a24', '#6e5a4a', '#b8a58a'], 77, 2.4, 800, 50); }
      if (E && t >= E.snap && t < E.slam) for (var dbi = 0; dbi < 16; dbi++) { var fu2 = seg(t, E.snap + hash(dbi, 6) * 300, E.hang), dyb = -eo(fu2) * (8 + hash(dbi, 7) * 26), ff = t > E.hang + 250 ? ei(seg(t, E.hang + 250, E.slam)) : 0; px(g, cx - 60 + hash(dbi, 8) * 120, by - 2 + dyb * (1 - ff), dbi % 3 ? 1 : 2, 1, dbi % 2 ? '#E8F6FF' : '#b8a58a'); }
    }
    snow(g, t, W, H, 70, 1, 3, 1); snow(g, t, W, H, 22, 2, 9, 1.6);
    g.restore();
    var fa = t - T.fuse; if (fa >= 0 && fa < 100) { var inv = fa >= 50, chI = IM.diamond; px(g, 0, 0, W, H, inv ? '#9CC8F0' : '#0B1A34'); g.drawImage(sil(chI, inv ? '#0B1A34' : '#E8F6FF'), R(cx - chI.width / 2), by - chI.height); }
    if (E) { var sl = t - E.slam; if (sl >= 0 && sl < 100) { var inv2 = sl >= 50, ce = chestImg(4, false); px(g, 0, 0, W, H, inv2 ? '#43197a' : '#100A18'); g.drawImage(sil(ce, inv2 ? '#100A18' : '#ecc8ff'), R(cx - ce.width / 2), by - ce.height); } }
    return { cx: cx, by: by, k: k, W: W, H: H };
  }
  function closeUI(c, t, V) {
    var r = tierAt(t); if (r < 2 || r > 4 || t >= T.res || momOn(t)) return;
    var since = -1; T.taps.forEach(function (e) { if (e.to === r && e.out === 'U' && e.to !== e.from) since = t - (r === 4 ? e.slam + 250 : e.snap); });
    var wd2 = word(TIERN[r], r === 4 ? 24 : 16, TIERC[r], '#0A0612'), k2 = V.k, dyy = r === 4 ? -R((1 - eo(seg(since, 0, 260))) * 80) : -R((1 - eo(seg(since, 0, 200))) * 10);
    if (since >= 0) c.drawImage(wd2, R(640 - wd2.width * k2 / 2), 22 + dyy, wd2.width * k2, wd2.height * k2);
  }

  /* ======================================================== LEGENDARY: the LV chip -> the face -> the speed lines become the rays -> the sunburst + the cards as the crew's panels */
  function bust(n, row, col) { return { im: IM['bust_' + n], sx: col * 96, sy: row * 112 }; }
  function shotFace(g, t) {
    var W = 256, H = 144, a = t - T.face, goldU = seg(t, T.gold, T.gold + 150);
    px(g, 0, 0, W, H, goldU > 0.5 ? '#5A2A06' : '#1E0F40');
    var cx = 128, cy = 58; rays(g, cx, cy, 18, 300, goldU > 0.5 ? '#B86A10' : '#2E1866', a / 2600, 0.32);
    for (var l = 0; l < 26; l++) { var an = hash(l, 4) * PI2, r0 = 40 + ((a / 4 + hash(l, 5) * 60) % 60), col = goldU > 0.5 ? '#FFD23C' : '#8A6CD8'; line(g, cx + Math.cos(an) * r0, cy + Math.sin(an) * r0, cx + Math.cos(an) * (r0 + 20 + hash(l, 6) * 30), cy + Math.sin(an) * (r0 + 20 + hash(l, 6) * 30), col, 1); }
    var b = bust('captain', 1, 0), jolt = a < 66 ? 3 : a < 132 ? -1 : 0; g.drawImage(b.im, b.sx, b.sy, 96, 112, cx - 48, H + 14 + jolt - 112, 96, 112);
    for (var y = 0; y < 30; y++) { g.fillStyle = rgba('#FFD23C', 0.16 * (1 - y / 30)); g.fillRect(cx - 40, H - y, 80, 1); }
  }
  function shotBurst(g, t) {
    var W = 320, H = 180, a = t - T.burst, cx = 160, cy = 92, sh = shakeAt(t, T.burst, 420, 3, 8);
    g.save(); g.translate(sh[0], sh[1]);
    px(g, -6, -6, W + 12, H + 12, '#E88A10'); rays(g, cx, cy, 18, 420, '#FFD23C', a / 2600, 0.32); rays(g, cx, cy, 18, 420, '#FFB020', a / 2600 + PI2 / 36, 0.16);
    for (var r = 50; r > 0; r -= 6) disc(g, cx, cy, r, rgba('#FFF0B0', 0.10)); disc(g, cx, cy, 16, rgba('#FFF4D6', 0.6));
    var ch = chestImg(5, false), w = ch.width, h = ch.height, land = eo(seg(a, 0, 260)), Y = R(lerp(H + 10, 166, land)) - h;
    if (a < 900) { for (var s = 0; s < 24; s++) { var la = a - hash(s, 3) * 300; if (la < 0) continue; var u = la / 600; if (u > 1) continue; g.globalAlpha = 0.7 * (1 - u); px(g, cx - w / 2 + hash(s, 4) * w, Y + 6 - u * 30, 2, 2, '#FFF4D6'); } g.globalAlpha = 1; }
    for (var q = 0; q < 3; q++) ringE(g, cx, 166, 56 + q * 14 + (a / 40) % 14, 8 + q * 2, rgba('#FFF4D6', 0.35 - q * 0.1), 1);
    g.drawImage(ch, R(cx - w / 2), Y);
    if (IM.coins.width) for (var cn = 0; cn < 40; cn++) { var st = 200 + hash(cn, 1) * 1800, ca = a - st; if (ca < 0) continue; var x = 8 + hash(cn, 2) * (W - 16), y = -10 + ca * 0.16, flo = 168 + hash(cn, 3) * 8; if (y > flo) { var bt = (y - flo) / 0.16; y = flo - Math.abs(Math.sin(bt / 140)) * 8 * Math.max(0, 1 - bt / 600); }
      g.drawImage(IM.coins, Math.floor((ca / 80 + cn) % 4) * 9, 0, 9, 9, R(x), R(y), 9, 9); }
    g.restore();
    if (a >= 0 && a < 66) { px(g, 0, 0, W, H, '#5A2A06'); g.drawImage(sil(ch, '#FFF0B0'), R(cx - w / 2), 166 - h); }
  }
  var PANEL = [{ n: 'captain', x: 36, y: 70, d: 0 }, { n: 'wren', x: 1014, y: 70, d: 110 }, { n: 'brakka', x: 36, y: 420, d: 220 }, { n: 'tide', x: 1014, y: 420, d: 330 }], PANELC = {};
  function panelFace(i, cheer2, frame) { var k = i + '-' + cheer2 + '-' + frame; if (PANELC[k]) return PANELC[k]; var P = PANEL[i], c = mk(230, 126), g = c.getContext('2d'); g.drawImage(HA[CARDS[i]].c, 0, 0);
    g.save(); g.beginPath(); g.rect(6, 6, 218, 76); g.clip(); px(g, 6, 6, 218, 76, cheer2 ? '#E88A10' : '#5A2A06'); rays(g, 115, 50, 14, 200, cheer2 ? '#FFD23C' : '#B86A10', frame * 0.3, 0.35);
    var b = bust(P.n, 1, cheer2 ? 1 : 0); g.drawImage(b.im, b.sx, b.sy + 24, 96, 40, 115 - 96, 6 + (frame % 2 ? -2 : 0), 192, 80); g.restore();
    px(g, 6, 86, 218, 26, '#FFC83A'); hudText(g, P.n.toUpperCase(), 115, 99, 26, '#FFF4D6');
    return (PANELC[k] = c); }
  function burstUI(c, t) {
    PANEL.forEach(function (P, i) { var a = t - T.panels - P.d; if (a < 0) return; var u = seg(a, 0, 380), y = R(lerp(760, P.y, eo(u))), f = 1 - u, ch2 = a > 900, fa = ch2 ? a - 900 : a, fr = Math.floor(fa / 133) % 2, jolt = fa < 66 ? 8 : fa < 132 ? -4 : 0;
      drawFlip(c, f > 0.5 ? BACKC : panelFace(i, ch2, fr), P.x, y + jolt, 230, 126, f > 0 ? f : 0); });
    var a2 = t - T.word; if (a2 >= 0 && !momOn(t)) { var wd = word('LEGENDARY', 24, '#FFD23C', '#1A0E04'), k = 4, n = Math.min(9, 1 + Math.floor(a2 / 70)), ww = wd.width, cw = (ww - 6) / 9, sh = a2 < 700 ? shakeAt(t, T.word + n * 70 - 70, 70, 4, 21) : [0, 0];
      c.drawImage(wd, 0, 0, R(3 + cw * n), wd.height, R(640 - ww * k / 2) + sh[0], 16 + sh[1], R(3 + cw * n) * k, wd.height * k); }
  }

  /* ======================================================== THE RETURN */
  function cIdx(t) { return clamp(C0 + Math.floor((t - T.ret) / 50), C0, NC - 1); }
  function hudBack(c, t) {
    var a = t - T.ret, P = HC; if (a >= 2100) { c.drawImage(IM['Ch' + cIdx(t)], 0, 0); return; }
    function inU(d, dur) { return seg(a, d, d + (dur || 420)); }
    drawPiece(c, P.dock, 0, R((1 - eo(inU(0, 460))) * 92));
    if (a < 460) for (var d = 0; d < 26; d++) { var du = a / 460; c.globalAlpha = 1 - du; px(c, hash(d, 3) * 1280, 636 - eo(du) * (10 + hash(d, 4) * 30), 6, 6, d % 2 ? '#8a5a2c' : '#c8925a'); } c.globalAlpha = 1;
    ['hp', 'cap', 'wren', 'sorrel', 'chip'].forEach(function (k, i) { var v = back(inU(150 + i * 40, 380)); drawPiece(c, P[k], -R((1 - v) * 420), 0); });
    ['pause', 'auto', 'plate', 'speed', 'settings', 'modes'].forEach(function (k, i) { var v = back(inU(200 + i * 60, 380)), p = P[k]; drawPiece(c, p, 0, -R((1 - v) * (p.y + p.h + 20))); });
    drawPiece(c, P.gold, R((1 - back(inU(300, 380))) * 300), 0);
    var fl = a - 420, dm = P.dmg, lv = R(T.lkEnd); if (fl < 0) c.drawImage(luckChip(lv), 1268 - dm.w * 2, dm.y, dm.w * 2, dm.h * 2); else { var f = fl < 200 ? Math.abs(Math.cos(fl / 200 * Math.PI)) : 1, im = fl < 100 ? luckChip(lv) : dm.c, hh = Math.max(2, R(dm.h * f)); c.drawImage(im, dm.x, R(dm.y + (dm.h - hh) / 2), dm.w, hh); }
    [1, 2, 3].forEach(function (i, j) { var v = inU(500 + j * 90, 420), p = P[CARDS[i]]; if (v > 0) drawFlip(c, v < 0.5 ? panelFace(i, true, 0) : p.c, p.x, R(lerp(740, p.y, eo(v))), p.w, p.h, v); });
    var p0 = P.card0, wa = a - 820;
    if (wa >= 0) { var flip = seg(wa, 120, 420), img0 = flip < 0.5 ? panelFace(0, true, 1) : p0.c, slot = eo(seg(wa, 760, 1080));
      if (wa < 760) { drawFlip(c, img0, 640 - p0.w, 300 - p0.h - R((1 - eo(seg(wa, 0, 200))) * 60), p0.w * 2, p0.h * 2, flip); if (wa > 420) { var gl = (wa - 420) / 340; c.globalAlpha = 0.5 * (1 - gl); for (var r2 = 0; r2 < 20; r2++) { var an = r2 / 20 * PI2; px(c, 640 + Math.cos(an) * (240 + gl * 80) - 4, 300 + Math.sin(an) * (140 + gl * 50) - 4, 8, 8, '#FFD23C'); } c.globalAlpha = 1; } }
      else { var sh = shakeAt(t, T.ret + 1900, 300, 6, 31); c.drawImage(p0.c, R(lerp(640 - p0.w / 2, p0.x, slot)) + sh[0], R(lerp(300 - p0.h / 2, p0.y, slot)) + sh[1]);
        var la = wa - 1080; if (la >= 0) { var ts = la < 70 ? 2 : 1; c.drawImage(NEWTAG.c, R(NEWTAG.x + NEWTAG.w / 2 - NEWTAG.w * ts / 2), R(NEWTAG.y + NEWTAG.h / 2 - NEWTAG.h * ts / 2), NEWTAG.w * ts, NEWTAG.h * ts); if (la < 500) burst(c, p0.x + 115, p0.y + 60, la, 30, ['#FFD23C', '#FFF4D6', '#5CE06A'], 501, 8, 500, 60); } } }
  }
  function tapUI(c, t) { var a = t - T.tap; if (a < -500 || a > 260) return; if (a >= 0 && a < 120) { c.globalAlpha = 0.35; px(c, 708, 576, 336, 84, '#05070F'); c.globalAlpha = 1; }
    handAt(c, 886 + (a < 0 ? R(-a / 500 * 120) : 0), 622 + (a < 0 ? R(-a / 500 * 90) : a < 120 ? 6 : 0), 6); }

  /* ======================================================== THE FRAME */
  var WEAPON = null;
  var PIECE = {
    dur: 80000, T: T,
    draw: function (c, t, S) {
      c.imageSmoothingEnabled = false;
      if (t < T.cut) {
        drawWorld(c, t);
        if (t >= T.cheer) { var gw = S.shot(2); cheer(gw, t); snowWide(gw, t); S.present(c, 2); }
        var dim = seg(t, T.drop, T.drop + 500) * (1 - seg(t, T.vicOut, T.vicOut + 500)); if (dim > 0) { c.globalAlpha = 0.4 * dim; c.fillStyle = '#05070F'; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1; }
        drawHUD(c, t); drawLuckChip(c, t);
        if (t >= T.cut - 66) { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); }
        return;
      }
      if (t < T.zoom) {
        var k = closeK(t), g = S.shot(k), V = shotClose(g, t); S.present(c, k); closeUI(c, t, V);
        if (t < T.wave0 + 1600) drawHUD(c, t);
        drawLuckChip(c, t); drawBigLuck(c, t, S, k);
        var za = t - T.chipIn; if (za >= 0) { var p = HA.chip, slide = eo(seg(za, 0, 260)); c.drawImage(p.c, R(p.x - (1 - slide) * 300), p.y); }
        return;
      }
      if (t < T.face) { var kk = closeK(t), gk = S.shot(kk); shotClose(gk, t); S.present(c, kk); c.globalAlpha = 0.5 * seg(t, T.zoom, T.zoom + 260); c.fillStyle = '#1E0F40'; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1;
        var p2 = HA.chip, za2 = t - T.zoom, s = za2 < 260 ? 1 : za2 < 520 ? 2 : 4, tx = lerp(p2.x + 40, 640, eo(seg(za2, 0, 520))), ty = lerp(p2.y + 36, 330, eo(seg(za2, 0, 520)));
        c.drawImage(p2.c, R(tx - 40 * s), R(ty - 36 * s), p2.w * s, p2.h * s); return; }
      if (t < T.burst) { var gf = S.shot(5); shotFace(gf, t); S.present(c, 5); return; }
      if (t < T.wpn) { var gb = S.shot(4); shotBurst(gb, t); S.present(c, 4); burstUI(c, t); drawLuckChip(c, t); drawBigLuck(c, t, S, 4); return; }
      if (t < T.ret) { WEAPON.draw(c, t - T.wpn + WOFF0, S); tapUI(c, t); return; }
      c.drawImage(IM['Cw' + cIdx(t)], 0, 0); hudBack(c, t);
    }
  };

  function boot() {
    if (pending > 0 || !window.F4WEAPON || !window.K || !document.fonts.check("20px 'Jersey 25'")) { setTimeout(boot, 50); return; }
    WEAPON = window.F4WEAPON; var WT = WEAPON.T;
    T.tap = T.wpn + (WT.btn - WOFF0) + 1500; T.ret = T.tap + 260; T.dur = T.ret + 4600; PIECE.dur = T.dur;
    HA = cut(IM.Ah59); HC = cut(IM.Ch43); BACKC = bakeBack(HA.card0.c); DOCKCLAIM = bakeClaim(HA.dock);
    PLATE.defeated = bakePlate(HA.plate.c, 'BOSS DEFEATED', '#FFF4D6'); PLATE.reward = bakePlate(HA.plate.c, 'REWARD!', '#FFF4D6'); PLATE.diamond = bakePlate(HA.plate.c, 'DIAMOND CHEST', '#E8F6FF');
    var stc = mk(150, 26), sg = stc.getContext('2d'); px(sg, 0, 0, 150, 26, '#05070F'); px(sg, 2, 2, 146, 22, '#5CE06A'); px(sg, 4, 4, 142, 18, '#0C2A16'); sg.font = "20px 'Jersey 25'"; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillStyle = '#C8FFB0'; sg.fillText('SEA 1 CLEARED', 75, 14); PLATE.stamp = stc;
    var tg = mk(72, 34); tg.getContext('2d').drawImage(IM.Ch43, 298, 516, 72, 34, 0, 0, 72, 34); NEWTAG = { c: tg, x: 298, y: 516, w: 72, h: 34 };
    HC.card0.c.getContext('2d').drawImage(HA.card0.c, 0, 0, 66, 34, 0, 0, 66, 34);   // the returning WEAPON card has no NEW tag until it is stamped
    window.F4 = { T: T, err: ERR, tierAt: tierAt, MOM: MOM };
    window.PIECE = PIECE;
  }
  window.STAGE.ready(boot);
})();
