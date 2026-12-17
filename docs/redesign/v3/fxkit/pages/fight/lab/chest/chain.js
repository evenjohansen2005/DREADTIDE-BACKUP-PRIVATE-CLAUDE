/* THE CHEST CHAIN (brief 091, Opus 5.5 helper, 2026-12-15). BOSS DEFEATED -> REWARD: CHEST -> stage 1 CHEST TIER -> stage 2 RARITY -> stage 3 GRADE F..S -> the weapon.
   A 640 x 360 art canvas shown at 2x; words at screen resolution. Every frame is a pure function of (show, virtual ms); V3's tap gates pause the virtual clock.
   Reused read-only from the CHEST lab (chest.js, brief 089): the deck layers, the captain + his hand, the ladder colours, the m4 weapon pool, the SLAM drop, the light rays.
   All odds are PLACEHOLDERS from tools/chain-sim.py ("sample numbers"). */
(function () {
  'use strict';
  var AW = 640, AH = 360, R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }

  /* ------------------------------------------------ the tables (tools/chain-sim.py; sample numbers) */
  var LAD = [
    { n: 'COMMON', c: '#C8D0DC' }, { n: 'UNCOMMON', c: '#5CE06A' }, { n: 'RARE', c: '#4AA0FF' }, { n: 'EPIC', c: '#B060FF' },
    { n: 'LEGENDARY', c: '#FFD23C' }, { n: 'MYTHICAL', c: '#FF2E63' }, { n: 'CALAMITY', c: '#FFF4E0' }];
  var TIER_P = [62, 25, 9, 3, 0.9, 0.1];
  var RAR_BY_TIER = [[55, 30, 13, 1.9, 0.1, 0.0, 0.0005], [20, 35, 30, 12, 2.7, 0.28, 0.002], [0, 15, 40, 33, 10, 1.9, 0.01],
    [0, 0, 25, 45, 24, 5.8, 0.05], [0, 0, 0, 40, 45, 14, 0.5], [0, 0, 0, 0, 50, 45, 5]];
  var GRADES = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], GRADE_P = [15, 20, 22, 20, 13, 7.5, 2.5];
  var GCOL = ['#8C8C98', '#B49A70', '#C8D0DC', '#5CE0C0', '#4AA0FF', '#FFD23C', '#FFFFFF'];
  var UP_P = [20, 25, 30];                     // V3: % per tap that the chest climbs one tier
  var AUTO_UPS = [0.55, 0.33, 0.12];           // V1: how often a chest shows up as a lower tier and climbs (0 / 1 / 2 upgrades)
  var SCALE = [1.0, 1.12, 1.26, 1.42, 1.62, 1.88, 2.2];   // the chest grows with each rarity step (his 156)
  var PAL = [
    { n: 'REGULAR', b: ['#4A2E1A', '#6B4428', '#86592C', '#AC7A40'], band: ['#262A36', '#4A5468', '#9AA6B8'], lock: ['#8A5A14', '#C98A1C', '#FFE27A'], key: null, c: '#C98A1C' },
    { n: 'GOLD', b: ['#3E1A0E', '#5E2614', '#7A341A', '#9C4A24'], band: ['#8A5A14', '#F0B020', '#FFF0A0'], lock: ['#A06A10', '#FFC830', '#FFF8D0'], key: null, c: '#FFC830' },
    { n: 'DIAMOND', b: ['#141838', '#22285A', '#323C7C', '#4858A4'], band: ['#4A6A8C', '#A8D4F4', '#FFFFFF'], lock: ['#4A6A8C', '#A8D4F4', '#FFFFFF'], key: '#6FE0FF', c: '#8FE8FF' },
    { n: 'RUBY', b: ['#36040E', '#740A1C', '#A0162A', '#D2324A'], band: ['#8A5A14', '#E0A020', '#FFE890'], lock: ['#8A5A14', '#E0A020', '#FFE890'], key: null, c: '#FF3048' },
    { n: 'DEEP-SEA', b: ['#08181C', '#12343A', '#1C4A52', '#28646C'], band: ['#1E3A2A', '#3E6A50', '#7AB08A'], lock: ['#1E3A2A', '#3E6A50', '#7AB08A'], key: '#3FF0FF', c: '#3FF0FF' },
    { n: "KRAKEN'S", b: ['#1A0C28', '#3A1C50', '#52306E', '#6E4690'], band: ['#3A1640', '#A048AC', '#E8A8E8'], lock: ['#6A5A40', '#E8DCC0', '#FFF8E8'], key: '#FFB020', c: '#C070FF' }];
  var POOL = [['rustcut', 'belaypin', 'boathook', 'cleaver', 'mop'], ['rustcut', 'belaypin', 'boathook', 'cleaver', 'mop'], ['spyglass', 'tideglass', 'compass', 'coral', 'boardaxe'],
    ['fanfold', 'piston', 'lodestone', 'clamshell', 'skysail', 'quill'], ['lighthouse', 'starglass', 'belltoll', 'helm', 'figurehead', 'hourglass'], ['watcher', 'shadowspear', 'aurora', 'starforge'],
    ['mainmast', 'worldanchor', 'whale', 'mimic']];
  var NAMES = { rustcut: 'RUSTED CUTLASS', belaypin: 'BELAYING PIN', boathook: 'BOAT HOOK', cleaver: 'GALLEY CLEAVER', mop: 'DECK MOP', spyglass: 'SPYGLASS BLADE', tideglass: 'TIDE-GLASS SABRE',
    compass: 'COMPASS RAPIER', coral: 'CORAL CLUB', boardaxe: 'BOARDING AXE', fanfold: 'FANFOLD CUTLASS', piston: 'POWDER-PISTON SWORD', lodestone: 'LODESTONE MAUL', clamshell: 'CLAMSHELL BLADE',
    skysail: 'SKYSAIL GLAIVE', quill: 'INK QUILL', lighthouse: 'LIGHTHOUSE LANCE', starglass: 'STARGLASS SABRE', belltoll: 'BELLTOLL HAMMER', helm: 'HELM DISC', figurehead: 'FIGUREHEAD SPEAR',
    hourglass: 'HOURGLASS DIRK', watcher: 'WATCHING BLADE', shadowspear: 'SHADOW SPEAR', aurora: 'AURORA GLAIVE', starforge: 'STARFORGE BLADE', mainmast: 'THE MAINMAST', worldanchor: 'THE WORLD ANCHOR',
    whale: 'THE WHALE', mimic: 'THE MIMIC CHEST' };
  var STATE_S = { spyglass: 1 };
  function norm(v) { var s = v.reduce(function (a, b) { return a + b; }, 0); return v.map(function (x) { return x / s; }); }
  function pick(v, x) { var n = norm(v), acc = 0; for (var i = 0; i < n.length; i++) { acc += n[i]; if (x < acc) return i; } return n.length - 1; }
  function oneIn(T, r, g) { var p = norm(TIER_P)[T] * norm(RAR_BY_TIER[T])[r] * norm(GRADE_P)[g]; return p > 0 ? Math.round(1 / p) : 0; }
  function tagOf(n, r) { if (r < 3 || !n) return ''; return n >= 25000 ? "KRAKEN'S LUCK" : n >= 5000 ? 'STORM LUCK' : n >= 200 ? 'FAIR WINDS' : ''; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ------------------------------------------------ places (art px) */
  var CAPX = 150, FEET = 252, CX = 272, CBY = 254, SEAX = 318, RAIL = 206;
  var INK = '#140C1C';

  /* ------------------------------------------------ setup */
  var view = document.getElementById('view'), V = view.getContext('2d'); V.imageSmoothingEnabled = false;
  var art = document.createElement('canvas'); art.width = AW; art.height = AH; var X = art.getContext('2d'); X.imageSmoothingEnabled = false;
  var CH = document.createElement('canvas'); CH.width = 160; CH.height = 140; var G = CH.getContext('2d'); G.imageSmoothingEnabled = false;
  var IMG = {}, me = null, HANDS = {}, ready = false, ERR = [];
  ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.src = 'deck-' + k + '.png'; IMG[k] = im; });
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  /* brief 092 / 093 hooks: used when their files exist (a missing file only costs a 404 here) */
  if (!/[?&]ext=0/.test(location.search)) ['calamity.js', 'finale.js'].forEach(function (f) { var s = document.createElement('script'); s.src = f; s.onerror = function () {}; document.head.appendChild(s); });

  function hand(anim, tick) {
    var key = anim + tick; if (HANDS[key]) return HANDS[key];
    var a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = 200; a.height = b.height = 150;
    PEOPLE.draw(a.getContext('2d'), me, 100, 140, { size: 'stage', anim: anim, tick: tick });
    PEOPLE.draw(b.getContext('2d'), me, 100, 140, { size: 'stage', anim: anim, tick: tick, noWeapon: true });
    var da = a.getContext('2d').getImageData(0, 0, 200, 150).data, db = b.getContext('2d').getImageData(0, 0, 200, 150).data, pts = [];
    for (var i = 0; i < da.length; i += 4) if (da[i + 3] > 100 && (db[i + 3] < 100 || da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2])) pts.push([(i / 4) % 200, Math.floor(i / 800)]);
    var res = { dx: 10, dy: -30, ang: 30 };
    if (pts.length > 4) {
      var cx = 100, cy = 110, g = pts[0], bd = 1e9; pts.forEach(function (q) { var d = (q[0] - cx) * (q[0] - cx) + (q[1] - cy) * (q[1] - cy); if (d < bd) { bd = d; g = q; } });
      var tip = g, fd = -1; pts.forEach(function (q) { var d = (q[0] - g[0]) * (q[0] - g[0]) + (q[1] - g[1]) * (q[1] - g[1]); if (d > fd) { fd = d; tip = q; } });
      res = { dx: g[0] - 100, dy: g[1] - 140, ang: Math.atan2(tip[0] - g[0], -(tip[1] - g[1])) * 180 / Math.PI };
    }
    return (HANDS[key] = res);
  }

  /* ------------------------------------------------ drawing helpers */
  var C = X;   // current target for rect()
  function rect(x, y, w, h, c) { C.fillStyle = c; C.fillRect(R(x), R(y), R(w), R(h)); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function disc(x, y, r, col) { C.fillStyle = col; for (var dy = -Math.floor(r); dy <= Math.floor(r); dy++) { var w = Math.sqrt(Math.max(0, r * r - dy * dy)); C.fillRect(R(x - w), R(y + dy), Math.max(1, R(2 * w)), 1); } }
  function pool(x, y, r, col, a) { X.fillStyle = rgba(col, a); var ry = Math.max(4, r * 0.13); for (var dy = -ry; dy <= ry; dy++) { var w = Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry))) * r; X.fillRect(R(x - w), R(y + dy), R(2 * w), 1); } }
  function line(x0, y0, x1, y1, w, col) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); C.fillStyle = col; for (var i = 0; i <= n; i++) C.fillRect(R(lerp(x0, x1, i / n) - w / 2), R(lerp(y0, y1, i / n) - w / 2), w, w); }
  function rays(cx, gy, col, L, n, len, s) {
    s = s || 1;
    for (var q = 0; q < len * 0.45; q++) { var hw = (38 + q * 0.6) * s; X.fillStyle = rgba(col, (0.10 + 0.16 * L) * (1 - q / (len * 0.45))); X.fillRect(R(cx - hw), R(gy - q), R(2 * hw), 1); }
    var k = Math.min(5, 2 + Math.ceil(n / 2));
    for (var i = 0; i < k; i++) { var an = k === 1 ? 0 : (-0.75 + 1.5 * i / (k - 1)), a = 0.14 + 0.2 * L; X.fillStyle = rgba(col, a);
      for (var s2 = 0; s2 < len; s2++) { var y = gy - s2, x = cx + Math.sin(an) * (s2 * 1.1 + 20 * s), w = 6 * s + s2 * 0.22; X.fillRect(R(x - w / 2), R(y), R(w), 1); } }
  }
  /* B BURST: a ring of thick rays shot out from the chest at each step */
  function burst(cx, cy, age, col, n, s) {
    if (age < 0 || age > 460) return; var u = age / 460, a = 0.8 * (1 - u * u), k = 8, r0 = (20 + 26 * eo(u)) * s, r1 = r0 + (40 + 70 * eo(u)) * s;
    for (var i = 0; i < k; i++) { var an = i / k * 6.283 + n * 0.39, hw = (0.13 - 0.05 * u);
      function P(r, d) { return [cx + Math.cos(an + d) * r, cy + Math.sin(an + d) * r * 0.75]; }
      var p0 = P(r0, -hw * 0.4), p1 = P(r1, -hw), p2 = P(r1, hw), p3 = P(r0, hw * 0.4);
      X.fillStyle = rgba(col, a); X.beginPath(); X.moveTo(p0[0], p0[1]); X.lineTo(p1[0], p1[1]); X.lineTo(p2[0], p2[1]); X.lineTo(p3[0], p3[1]); X.closePath(); X.fill();
      var q0 = P(r0, 0), q1 = P(lerp(r0, r1, 0.7), -hw * 0.3), q2 = P(lerp(r0, r1, 0.7), hw * 0.3);
      X.fillStyle = rgba('#FFFFFF', a * 0.8); X.beginPath(); X.moveTo(q0[0], q0[1]); X.lineTo(q1[0], q1[1]); X.lineTo(q2[0], q2[1]); X.closePath(); X.fill(); }
  }
  function sparks(x, y, age, n, col, seed, sp) {
    if (age < 0 || age > 500) return; var rr = rng(seed), s = age / 1000;
    for (var i = 0; i < n; i++) { var an = rr() * 6.283, v = (60 + rr() * 120) * (sp || 1), px = x + Math.cos(an) * v * s, py = y + Math.sin(an) * v * s * 0.8 + 200 * s * s; C = X; rect(px, py, 2, 2, i % 3 ? col : '#FFFFFF'); }
  }
  function dust(x, y, age, n, size, seed) {
    if (age < 0 || age > 600) return; var rr = rng(seed), u = age / 600; C = X;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, sp = 20 + rr() * 40 * size, px = x + side * (30 + sp * eo(u)), py = y - 2 - rr() * 6 * size - 10 * eo(u) * rr(), s = R((3 + rr() * 4 * size) * (1 - u * 0.8));
      if (s < 1) continue; rect(px - s / 2, py - s / 2, s, s, u < 0.5 ? '#D8B888' : '#A88A68'); }
  }

  /* ------------------------------------------------ THE SIX CHESTS (70 x 54 at 1x, drawn into CH, bottom centre at 80,124) */
  var CRACKS = [[[22, 1], [26, 9], [21, 17], [27, 25], [22, 33], [28, 44], [25, 53]], [[50, 2], [46, 12], [52, 21], [46, 31], [52, 41], [48, 53]], [[2, 22], [12, 26], [22, 22], [34, 28]], [[38, 30], [50, 26], [60, 32], [69, 27]], [[10, 38], [16, 46], [12, 53]]];
  var BARN = [[4, 26], [9, 44], [58, 36], [62, 47], [30, 47], [44, 6], [14, 8], [56, 12]];
  function chestArt(tier, o) {
    C = G; G.clearRect(0, 0, 160, 140);
    var P = PAL[tier], sq = o.sq || 0, w = 70 + sq * 2, bh = 34 - sq, cx = 80, by = 124, x0 = R(cx - w / 2), bt = by - bh, lid = o.lid || 0, L = o.L || 0, col = o.col || '#FFFFFF', t = o.t || 0;
    var B = P.b, BA = o.glow ? [P.band[0], o.glow, '#FFFFFF'] : P.band, lk = P.lock;
    /* body */
    rect(x0, bt, w, bh, INK); rect(x0 + 1, bt + 1, w - 2, bh - 2, B[1]);
    for (var y = bt + 1; y < by - 2; y += 8) { rect(x0 + 1, y, w - 2, 1, B[2]); if (y + 7 < by - 1) rect(x0 + 1, y + 7, w - 2, 1, B[0]); }
    rect(x0 + 1, by - 3, w - 2, 2, B[0]);
    if (tier === 3) { rect(x0 + 1, bt + 1, w - 2, 1, lk[2]); rect(x0 + 1, by - 4, w - 2, 1, lk[1]); for (var hx = x0 + 18; hx < x0 + w - 18; hx += 5) rect(hx, bt + 5 + ((hx / 5) % 2) * 2, 2, 1, B[3]); }
    if (tier === 4) { /* bioluminescent veins pulse */ var pa = 0.55 + 0.45 * Math.sin(t / 220);
      [[[18, 6], [24, 12], [20, 20], [26, 28]], [[44, 4], [40, 13], [47, 20], [43, 30]], [[30, 10], [36, 16], [33, 26]]].forEach(function (v) { for (var i = 1; i < v.length; i++) line(x0 + v[i - 1][0], bt + v[i - 1][1], x0 + v[i][0], bt + v[i][1], 2, rgba('#3FF0FF', pa)); });
      for (var i2 = 0; i2 < 3; i2++) rect(x0 + [22, 42, 34][i2], bt + [14, 18, 20][i2], 2, 2, rgba('#E8FFFF', pa)); }
    [x0 + 8, x0 + w - 14].forEach(function (bx) { rect(bx, bt, 6, bh, INK); rect(bx + 1, bt + 1, 4, bh - 2, BA[1]); rect(bx + 1, bt + 1, 1, bh - 2, BA[2]); rect(bx + 4, bt + 1, 1, bh - 2, BA[0]);
      for (var ry = bt + 4; ry < by - 3; ry += 7) {
        if (tier === 2) { rect(bx + 2, ry - 1, 2, 4, '#8FE8FF'); rect(bx + 1, ry, 4, 2, '#8FE8FF'); rect(bx + 2, ry, 1, 1, '#FFFFFF'); }
        else if (tier === 5) { rect(bx + 1, ry, 4, 3, BA[2]); rect(bx + 2, ry + 1, 2, 1, INK); }
        else rect(bx + 2, ry, 2, 2, BA[2]); } });
    /* corners */
    var cw = tier === 1 ? 9 : 6, chh = tier === 1 ? 10 : 7;
    rect(x0, by - chh, cw, chh, INK); rect(x0 + 1, by - chh + 1, cw - 2, chh - 2, BA[1]); rect(x0 + w - cw, by - chh, cw, chh, INK); rect(x0 + w - cw + 1, by - chh + 1, cw - 2, chh - 2, BA[1]);
    if (tier === 1) { rect(x0 + 1, by - chh + 1, cw - 2, 1, BA[2]); rect(x0 + w - cw + 1, by - chh + 1, cw - 2, 1, BA[2]); }
    if (tier === 4) BARN.forEach(function (b, i) { if (b[1] < 20) return; var bx = x0 + b[0], byy = bt + b[1] - 20; rect(bx, byy, 5, 4, '#6A6458'); rect(bx + 1, byy, 3, 3, '#D8D0B8'); rect(bx + 2, byy + 1, 1, 1, '#3A362E'); });
    /* the open lid's light */
    if (lid > 0) { rect(x0 + 2, bt - 1, w - 4, 3, col); rect(x0 + 6, bt - 1, w - 12, 1, '#FFFFFF'); }
    /* the lock */
    var keyC = L > 0 ? col : (P.key || INK);
    if (tier === 5) {   /* a beak, hooked downward */
      var bw = [16, 16, 15, 14, 13, 12, 10, 9, 8, 6, 5, 4, 3], ly0 = bt - 5;
      for (var j = 0; j < bw.length; j++) { var xx = R(cx - bw[j] / 2 - j * 0.35); rect(xx - 1, ly0 + j, bw[j] + 2, 1, INK); rect(xx, ly0 + j, bw[j], 1, j < 2 ? lk[2] : j % 4 === 3 ? lk[0] : lk[1]); }
      rect(cx - 6, ly0 + 13, 4, 2, INK); rect(cx - 5, ly0 + 12, 2, 2, lk[1]);
      rect(cx - 2, ly0 + 2, 4, 4, INK); rect(cx - 1, ly0 + 3, 2, 2, keyC); if (L > 0.5 || !L) rect(cx - 1, ly0 + 3, 1, 1, '#FFF4C0');
    } else {
      var lx = R(cx - 7), ly = bt - 4, lw = tier === 1 ? 16 : 14; lx = R(cx - lw / 2);
      rect(lx, ly, lw, 17, INK); rect(lx + 1, ly + 1, lw - 2, 15, lk[1]); rect(lx + 1, ly + 1, lw - 2, 1, lk[2]); rect(lx + 1, ly + 1, 1, 15, lk[2]); rect(lx + 1, ly + 14, lw - 2, 2, lk[0]);
      rect(cx - 2, ly + 4, 4, 4, INK); rect(cx - 1, ly + 8, 2, 5, INK);
      if (L > 0 || P.key) { rect(cx - 1, ly + 5, 2, 2, keyC); rect(cx - 1, ly + 8, 2, 4, keyC); if (L > 0.5) rect(cx - 1, ly + 5, 1, 1, '#FFFFFF'); }
      if (tier === 3) { rect(cx - 2, ly + 1, 4, 2, '#FF5060'); }
    }
    /* the lid */
    var lt = bt - 20;
    if (lid <= 0) {
      for (var k = 0; k < 20; k++) { var ins = k === 0 ? 4 : k === 1 ? 2 : k === 2 ? 1 : 0; rect(x0 + ins, lt + k, w - 2 * ins, 1, INK); if (k > 0 && k < 19) rect(x0 + ins + 1, lt + k, w - 2 * ins - 2, 1, k < 4 ? B[3] : k % 6 === 0 ? B[0] : k % 6 === 1 ? B[2] : B[1]); }
      [x0 + 8, x0 + w - 14].forEach(function (bx) { rect(bx, lt + 1, 6, 19, INK); rect(bx + 1, lt + 2, 4, 17, BA[1]); rect(bx + 1, lt + 2, 1, 17, BA[2]);
        if (tier === 2) { rect(bx + 2, lt + 7, 2, 4, '#8FE8FF'); rect(bx + 1, lt + 8, 4, 2, '#8FE8FF'); rect(bx + 2, lt + 8, 1, 1, '#FFFFFF'); }
        if (tier === 5) { rect(bx + 1, lt + 6, 4, 3, BA[2]); rect(bx + 2, lt + 7, 2, 1, INK); rect(bx + 1, lt + 13, 4, 3, BA[2]); rect(bx + 2, lt + 14, 2, 1, INK); } });
      rect(x0 + 1, bt - 3, w - 2, 2, lk[1]); rect(x0 + 1, bt - 3, w - 2, 1, lk[2]);
      if (tier === 1) for (var gx = x0 + 3; gx < x0 + w - 3; gx += 6) rect(gx, lt + 2, 2, 2, '#FFE890');
      if (tier === 3) {   /* the ruby eye: opens before the lid does */
        var e = clamp(o.eye || 0, 0, 1), ey = lt + 10, ew = [6, 12, 16, 18, 16, 12, 6];
        for (var q = 0; q < 7; q++) { rect(cx - ew[q] / 2 - 1, ey - 3 + q, ew[q] + 2, 1, INK); rect(cx - ew[q] / 2, ey - 3 + q, ew[q], 1, '#E0A020'); }
        var oh = R(e * 3); for (q = -oh; q <= oh; q++) { var iw = ew[q + 3] - 4; if (iw > 0) rect(cx - iw / 2, ey + q, iw, 1, Math.abs(q) < 2 ? '#FF2040' : '#B0081E'); }
        if (oh > 0) { rect(cx - 1, ey - Math.min(oh, 2), 2, Math.min(oh, 2) * 2 + 1, INK); rect(cx + 2, ey - 1, 1, 1, '#FFE0E8'); }
        else rect(cx - 8, ey, 16, 1, INK);
      }
      if (tier === 4) { BARN.forEach(function (b) { if (b[1] >= 20) return; var bx = x0 + b[0], byy = lt + b[1]; rect(bx, byy, 5, 4, '#6A6458'); rect(bx + 1, byy, 3, 3, '#D8D0B8'); rect(bx + 2, byy + 1, 1, 1, '#3A362E'); });
        [4, 22, 44, 60].forEach(function (sx, i) { var len = 7 + (i * 5) % 9, sw = Math.sin(t / 300 + i) * 1.5; for (var q2 = 0; q2 < len; q2++) { rect(x0 + sx + sw * q2 / len, bt - 2 + q2, 2, 1, q2 % 3 ? '#2E7A3A' : '#4AA050'); } }); }
      if (L > 0) { rect(x0 + 1, bt - 1, w - 2, 1, col); if (L > 0.45) rect(x0 + 14, bt - 1, w - 28, 1, '#FFFFFF'); } else rect(x0 + 1, bt - 1, w - 2, 1, INK);
    } else {
      var pop = R(Math.sin(Math.PI * clamp(lid * 1.6, 0, 1)) * 10);
      if (lid < 0.5) { var h = Math.max(2, R(20 * (1 - 2 * lid))); rect(x0, bt - 2 - h - pop, w, h, INK); rect(x0 + 1, bt - 1 - h - pop, w - 2, h - 2, B[2]); rect(x0 + 1, bt - 3 - pop, w - 2, 1, lk[1]); }
      else { var hu = Math.max(2, R(14 * (2 * lid - 1))); rect(x0 - 2, bt - 3 - hu - pop, w + 4, hu + 1, INK); rect(x0 - 1, bt - 2 - hu - pop, w + 2, hu - 1, B[0]);
        [x0 + 7, x0 + w - 13].forEach(function (bx) { rect(bx, bt - 2 - hu - pop, 6, hu - 1, BA[0]); }); rect(x0 - 1, bt - 3 - pop, w + 2, 1, lk[0]); }
    }
    /* B CRACK: glowing cracks of the next material spread over the skin */
    if (o.crack && o.crack.k > 0) { var segs = 0; CRACKS.forEach(function (c) { segs += c.length - 1; }); var show = o.crack.k * segs, cc = o.crack.col;
      CRACKS.forEach(function (c) { for (var i = 1; i < c.length && show > 0; i++, show--) { var u = Math.min(1, show), ax = x0 + c[i - 1][0], ay = lt + c[i - 1][1], bx2 = lerp(ax, x0 + c[i][0], u), by2 = lerp(ay, lt + c[i][1], u);
        line(ax, ay, bx2, by2, 4, rgba(cc, 0.35)); line(ax, ay, bx2, by2, 2, cc); line(ax, ay, bx2, by2, 1, '#FFFFFF'); } }); }
    C = X;
  }
  function drawChest(tier, cx, by, s, o) { chestArt(tier, o); var w = R(160 * s), h = R(140 * s); X.drawImage(CH, 0, 0, 160, 140, R(cx - 80 * s), R(by - 124 * s), w, h); }

  /* the Kraken's tentacle (a fat bezier of discs; suckers on the inside) */
  function bez(p0, p1, p2, p3, u) { var v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }
  function tentacle(base, tip, from, to) {
    var p1 = [base[0] + 30, Math.max(20, tip[1] - 80)], p2 = [tip[0] + 90, tip[1] - 70], N = 70; C = X;
    var pts = []; for (var i = 0; i <= N; i++) { var u = i / N; pts.push(bez(base, p1, p2, tip, u)); }
    function r(u) { return lerp(24, 6, u); }
    for (var pass = 0; pass < 3; pass++) for (i = R(from * N); i <= R(to * N); i++) { var u2 = i / N, q = pts[i];
      if (pass === 0) disc(q[0], q[1], r(u2) + 2, INK); else if (pass === 1) disc(q[0], q[1], r(u2), '#5A2266'); else { disc(q[0] - r(u2) * 0.25, q[1] - r(u2) * 0.3, r(u2) * 0.55, '#7E3A8A'); disc(q[0] - r(u2) * 0.35, q[1] - r(u2) * 0.45, Math.max(1, r(u2) * 0.2), '#A860B0'); } }
    for (i = Math.max(R(from * N), 3); i <= R(to * N) - 2; i += 4) { var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, nx = dy / dl, ny = -dx / dl, rr = r(i / N);
      var sx = a[0] + nx * rr * 0.62, sy = a[1] + ny * rr * 0.62; disc(sx, sy, Math.max(1.5, rr * 0.3), '#E8B8D8'); disc(sx, sy, Math.max(0.8, rr * 0.15), '#8A4A80'); }
  }

  /* ------------------------------------------------ the show and its timeline */
  var cfg = { chain: 'V1', pace: 'FULL', vTier: 'A', vRar: 'A', vGrade: 'A' };
  function heightOf(T, n) { return 1.5 * T / 5 + 2.5 * n / 6; }
  function newShow(o) {
    var rr = rng(Math.floor(hash(o.seed || 1, 77) * 4294967295)), sh = { chain: o.chain || cfg.chain, pace: o.pace || cfg.pace, vTier: o.vTier || cfg.vTier, vRar: o.vRar || cfg.vRar, vGrade: o.vGrade || cfg.vGrade, seed: o.seed || 1 };
    var T, ups, taps = [];
    if (o.T === undefined || o.T === 'R') {
      if (sh.chain === 'V3') { var base = pick(TIER_P, rr()); T = base; ups = 0; for (var i = 0; i < 3; i++) { var ok = T < 5 && rr() * 100 < UP_P[i]; taps.push(ok); if (ok) { T++; ups++; } } }
      else { T = pick(TIER_P, rr()); ups = Math.min(T, pick([AUTO_UPS[0] * 100, AUTO_UPS[1] * 100, AUTO_UPS[2] * 100], rr())); }
    } else {
      T = +o.T; ups = (o.U === undefined || o.U === 'R') ? Math.min(T, pick([55, 33, 12], rr())) : Math.min(T, +o.U);
      if (sh.chain === 'V3') { ups = Math.min(ups, 3); var slots = [0, 1, 2].sort(function () { return rr() - 0.5; }).slice(0, ups); for (i = 0; i < 3; i++) taps.push(slots.indexOf(i) >= 0); }
    }
    sh.T = T; sh.ups = ups; sh.S0 = T - ups; sh.taps = taps;
    sh.r = (o.r === undefined || o.r === 'R') ? pick(RAR_BY_TIER[T], rr()) : +o.r;
    sh.g = (o.g === undefined || o.g === 'R') ? pick(GRADE_P, rr()) : +o.g;
    var pl = POOL[sh.r]; sh.wid = o.wid || pl[Math.floor(rr() * pl.length)]; sh.def = window.M4ART ? M4ART[sh.wid] : null; sh.serial = 1 + Math.floor(rr() * 9999);
    sh.oneIn = oneIn(T, sh.r, sh.g); sh.tag = tagOf(sh.oneIn, sh.r);
    sh.ext = (o.ext === undefined) ? true : o.ext;
    var p = plan(sh, 1), tot = p.hand - p.f0;
    if (((sh.T === 0 && sh.r === 0) || (sh.pace === 'FAST' && sh.r < 3)) && tot > 600) p = plan(sh, 600 / tot);   /* the flick: <= 0.6 s */
    sh.p = p; return sh;
  }
  function plan(sh, k) {
    var full = sh.pace === 'FULL', T = sh.T, r = sh.r, g = sh.g, low = r < 3, p = { k: k, holds: [], cracks: [], gates: [], steps: [], gsteps: [] };
    p.f0 = full ? 600 : 0;            /* FULL: "BOSS DEFEATED" alone for 0.6 s first; FAST: the banner rides over the drop */
    var t = p.f0, S0 = sh.S0, ent = S0 >= 5 ? 'kraken' : S0 === 4 ? 'sea' : 'fall';
    var lowFast = !full && low;
    var Eb = (ent === 'kraken' ? 1800 : ent === 'sea' ? 1100 : 230 + (full ? [0, 90, 130, 170, 0, 0][S0] : 0)) * k;
    function U(to) { return (lowFast ? 140 : 300 * (1 + 1.5 * to / 5)) * k; }
    p.ent = ent; p.entStart = t; p.Eb = Eb; p.holdAt = ent === 'kraken' ? 0.6 : ent === 'sea' ? 0.45 : 0.62;
    var tier = S0, upList = []; for (var i = 1; i <= sh.ups; i++) upList.push(S0 + i);
    if (sh.chain === 'V1' && sh.vTier === 'A') {   /* A: it upgrades in the air with a flash */
      var hs = t + Eb * p.holdAt; upList.forEach(function (to) { p.holds.push({ start: hs, dur: U(to), to: to }); hs += U(to); });
      t += Eb + p.holds.reduce(function (a, h) { return a + h.dur; }, 0);
    } else t += Eb;
    p.land = t;
    if (sh.chain === 'V1' && sh.vTier === 'B') { t += 60 * k; upList.forEach(function (to) { p.cracks.push({ start: t, dur: U(to), to: to }); t += U(to); }); }
    if (sh.chain === 'V3') { t += 120 * k; var cur = S0; for (i = 0; i < 3; i++) { var ok = sh.taps[i], to = ok ? cur + 1 : cur; p.gates.push({ start: t, dur: ok ? U(to) : 260 * k, ok: ok, to: to, from: cur }); t += ok ? U(to) : 260 * k; cur = to; } }
    var beat = (full ? [0, 300, 450, 600, 700, 800][T] : (low ? 0 : [0, 150, 250, 300, 400, 500][T])) * k;
    p.nameAt = p.land; t += beat;
    /* stage 2: the rarity climb */
    p.lightAt = t; t += (low ? 60 : 120) * k;
    for (var n = 1; n <= r; n++) { var st = (lowFast ? 70 : 100 * (1 + heightOf(T, n))) * k; t += st; p.steps.push(t);
      if (n === 6) { p.cal = { at: t, dur: 2400 * k }; t += p.cal.dur; } }
    var H = [0, 0, 0, 400, 550, 700, 500][r] * (1 + 0.08 * T) * k; p.H = H;
    p.climbEnd = t + (low ? 50 * k : 160 * k); t = p.climbEnd + H;
    /* stage 3: open, the weapon rises, the grade climbs */
    p.open = t; t += (low ? 60 : 320) * k; p.rise = t; t += (low ? 50 : 380) * k; p.g0 = t;
    var gm = 1 + 0.05 * T;
    for (var j = 1; j <= g; j++) { var u = (j - 1) / 5, d;
      if (r < 3) d = 16; else if (r === 3) d = 150; else if (r === 4) d = lerp(300, 500, u); else if (r === 5) d = lerp(500, 800, u); else d = lerp(800, 1200, u);
      d *= (r >= 3 ? gm : 1) * k; if (j === g && r >= 4) d += [0, 0, 0, 0, 400, 600, 900][r] * k;   /* the held breath before the last step */
      t += d; p.gsteps.push(t); }
    p.gHold = [40, 40, 60, 300, 600, 1000, 1500][r] * k; p.gEnd = t + p.gHold; t = p.gEnd;
    p.fly = t; t += (low ? 120 : 500) * k; p.hand = t; p.done = t + (low ? 250 : 1400);
    return p;
  }
  function tierAt(sh, t) { var p = sh.p, T = sh.S0;
    p.holds.forEach(function (h) { if (t >= h.start + h.dur * 0.55) T = h.to; }); p.cracks.forEach(function (h) { if (t >= h.start + h.dur * 0.7) T = h.to; });
    p.gates.forEach(function (h) { if (h.ok && t >= h.start + h.dur * (sh.vTier === 'B' ? 0.7 : 0.55)) T = h.to; }); return T; }
  function level(p, t) { var n = 0; p.steps.forEach(function (s) { if (t >= s) n++; }); return t >= p.lightAt ? n : -1; }
  function lastStepAt(p, t) { var a = p.lightAt; p.steps.forEach(function (s) { if (t >= s) a = s; }); return a; }
  function gradeAt(p, t) { var n = 0; p.gsteps.forEach(function (s) { if (t >= s) n++; }); return n; }

  /* where the chest is during stage 1 */
  function entProgress(p, t) { var a = t - p.entStart, held = 0, inHold = null;
    p.holds.forEach(function (h) { if (t >= h.start + h.dur) held += h.dur; else if (t >= h.start) { held += t - h.start; inHold = h; } });
    return { u: clamp((a - held) / p.Eb, 0, 1), hold: inHold }; }
  function chestPos(sh, t) {
    var p = sh.p; if (t >= p.land) return { x: CX, y: CBY, front: true };
    var e = entProgress(p, t), u = e.u, drift = e.hold ? Math.sin((t - e.hold.start) / 90) * 1.5 : 0;
    if (p.ent === 'fall') return { x: CX, y: lerp(-90, CBY, u * u) + drift, front: true };
    if (p.ent === 'sea') {
      if (u < 0.45) return { x: SEAX, y: lerp(300, 178, eo(u / 0.45)) + drift, front: false, rising: true };
      if (u < 0.8) { var q = (u - 0.45) / 0.35; return { x: lerp(SEAX, CX, q), y: lerp(178, 160, q) - 26 * Math.sin(Math.PI * q), front: true }; }
      var q3 = (u - 0.8) / 0.2; return { x: CX, y: lerp(160, CBY, q3 * q3), front: true };
    }
    var tip = krakenTip(u); return { x: tip[0], y: tip[1] + 56 + drift, front: true, held: true };
  }
  function krakenTip(u) {   /* 0..0.6: up out of the sea with the chest high; 0.6..1: it lays the chest on the deck */
    if (u < 0.6) { var q = eo(u / 0.6); return [lerp(470, 360, q), lerp(330, 92, q)]; }
    var q2 = (u - 0.6) / 0.4; q2 = q2 * q2 * (3 - 2 * q2); return [lerp(360, CX, q2), lerp(92, CBY - 56, q2)];
  }
  function krakenBack(v) { var q = eo(v); return [lerp(CX, 520, q), lerp(CBY - 56, 340, q)]; }

  /* ------------------------------------------------ the frame */
  var cur = null;
  function render(sh, t, realT) {
    C = X; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
    var p = sh.p, r = sh.r, T = tierAt(sh, t), n = level(p, t), lit = n >= 0, nn = Math.max(0, n), col = LAD[nn].c;
    var since = t - lastStepAt(p, t), flare = lit ? Math.exp(-Math.max(0, since) / 180) : 0;
    var L = lit ? clamp(0.3 + 0.7 * nn / 6 + 0.25 * flare, 0, 1) : 0;
    var opening = t >= p.open, after = t - p.hand, inHold = t >= p.climbEnd && t < p.open && p.H > 0;
    var calOn = p.cal && t >= p.cal.at && t < p.cal.at + p.cal.dur, calK = 0;
    if (p.cal && t >= p.cal.at) { var ca = t - p.cal.at; calK = ca < 300 ? eo(ca / 300) : t < p.fly ? 1 : 1 - eo((t - p.fly) / 900); }
    /* scene reactions (one new element per rung) */
    var tintK = 0, tintCol = null;
    if (nn >= 4 && lit) { tintCol = nn >= 5 ? '#FF2E63' : '#FFB020'; tintK = eo((t - p.steps[nn >= 5 ? 4 : 3]) / 500) * (nn >= 5 ? 0.45 : 0.5); if (after > 0) tintK *= 1 - eo(after / 1600) * 0.7; if (calK > 0) tintK *= 1 - calK; }
    var dimK = lit ? 0.1 + 0.3 * nn / 6 + (inHold ? 0.12 : 0) : 0; if (opening) dimK *= 1 - eo((t - p.open) / 700) * 0.4; if (after > 0) dimK *= 1 - eo(after / 1200) * 0.6;
    if (p.ent === 'kraken' && t < p.land + 400) dimK = Math.max(dimK, 0.28 * (t < p.land ? 1 : 1 - (t - p.land) / 400));
    var bounce = 0, landA = t - p.land; if (landA >= 0 && landA < 160) bounce = R(Math.sin(Math.PI * landA / 160) * [1, 1, 2, 2, 2, 3][T]);
    var thumpA = lit ? t - lastStepAt(p, t) : 1e9; if (nn > 0 && thumpA >= 0 && thumpA < 120 && !opening) bounce = Math.max(bounce, R(Math.sin(Math.PI * thumpA / 120) * (1 + nn * 0.3)));

    X.drawImage(IMG.sky, 0, 0);
    if (nn >= 5 && lit) { var mk = eo((t - p.steps[4]) / 600) * (after > 0 ? 1 - eo(after / 1800) * 0.7 : 1);
      X.globalCompositeOperation = 'color'; X.fillStyle = rgba('#C01040', 0.7 * mk); X.fillRect(0, 0, AW, 155); X.globalCompositeOperation = 'source-over';
      for (var sw = 0; sw < 7; sw++) { var sy = 160 + sw * 6, off = (t * 0.03 * (1 + sw * 0.3) + sw * 70) % 160; X.fillStyle = rgba('#FF6A8A', (0.25 + 0.1 * Math.sin(t / 200 + sw)) * mk); for (var sx = -160 + off; sx < AW; sx += 160) X.fillRect(R(sx), sy, 70 - sw * 4, 1); }
      for (var lb = 0; lb < 3; lb++) { var lt0 = (t + lb * 977) % 2400; if (lt0 < 90) { var bx0 = 80 + ((lb * 211 + Math.floor((t + lb * 977) / 2400) * 137) % 480); X.fillStyle = rgba('#FFD0DC', 0.9 * mk); for (var by0 = 0, bxx = bx0; by0 < 150; by0 += 10) { bxx += R((hash(by0, lb + Math.floor(t / 2400)) - 0.5) * 12); X.fillRect(bxx, by0, 2, 11); } } } }
    if (calK > 0) { X.globalCompositeOperation = 'color'; X.fillStyle = rgba('#5A1080', 0.75 * calK); X.fillRect(0, 0, AW, 200); X.globalCompositeOperation = 'source-over'; }
    X.drawImage(IMG.ship, 0, 0);
    X.drawImage(IMG.us, 0, 0);
    var cpos = chestPos(sh, t), s0 = 1;
    /* DEEP-SEA: it comes up from the sea behind the rail (the deck layer hides what is still under water) */
    if (cpos.rising) { var wy = cpos.y; C = X; for (var wq = 0; wq < 6; wq++) { var ww = 46 - wq * 5; rect(cpos.x - ww / 2, wy - 2 + wq * 8, ww, 9, rgba(wq % 2 ? '#6ED8F0' : '#B8F4FF', 0.85)); }
      drawChest(sh.S0 === T ? T : T, cpos.x, wy, 1, { t: t }); dripping(cpos.x, wy, t, 1); }
    X.drawImage(IMG.deck, 0, bounce);
    if (tintK > 0) { X.globalCompositeOperation = 'color'; X.fillStyle = rgba(tintCol, tintK); X.fillRect(0, 0, AW, AH); X.globalCompositeOperation = 'source-over'; }
    if (dimK > 0) { X.fillStyle = 'rgba(12,6,24,' + dimK.toFixed(3) + ')'; X.fillRect(0, 0, AW, AH); }
    if (cpos.rising) { var sa = t - p.entStart; if (sa < 500) splash(SEAX, RAIL, sa, sh.seed, '#B8F4FF'); }

    /* the chest grows with each rarity step (a thump) */
    var sc = 1; if (lit) { var tgt = SCALE[nn], prev = SCALE[Math.max(0, nn - 1)], u = nn > 0 ? clamp(thumpA / 140, 0, 1) : 1; sc = nn > 0 ? prev + (tgt - prev) * (u + Math.sin(u * Math.PI) * 0.25) : 1; }
    var cy = cpos.y + (cpos.front && t >= p.land ? bounce : 0);
    var onDeck = cpos.front && t >= p.land;
    /* things on the deck under the chest: the tier's mark */
    if (onDeck) deckMark(sh, T, t, sc);
    /* the light behind the chest */
    var gapY = cy - 35 * sc;
    if (lit && onDeck && !opening) {
      if (sh.vRar === 'A') { pool(CX, CBY + bounce, (34 + 40 * L) * sc, col, 0.22 + 0.3 * L); if (nn >= 2) rays(CX, gapY, col, L, 5 + nn, R((18 + 70 * L * L + 20 * flare) * Math.min(1.6, sc)), sc); }
      else { pool(CX, CBY + bounce, (30 + 30 * L) * sc, col, 0.18 + 0.25 * L); C = X; disc(CX, cy - 26 * sc, (30 + 6 * Math.sin(t / 150)) * sc, rgba(col, 0.10 + 0.08 * nn)); }
    }
    if (calK > 0) calamityPillar(sh, t, calK, cy, sc);
    if (opening) drawBeam(sh, t, CX, cy, sc);

    drawCaptain(sh, t, bounce);

    /* the chest */
    var lid = opening ? clamp((t - p.open) / Math.max(60, (r < 3 ? 60 : 280) * p.k), 0, 1) : 0, jx = 0, sq = 0;
    if (landA >= 0 && landA < 120 && !opening) sq = R(Math.sin(Math.PI * landA / 120) * (2 + T * 0.5));
    if (lit && !inHold && !opening && n > 0) { var wob = (0.4 + nn / 6) * (0.5 + flare); jx = R((hash(Math.floor((realT || t) / 50), 9) - 0.5) * 2 * wob); }
    var ups = upgradeFx(sh, t), crack = null; if (ups && ups.kind === 'crack') crack = { k: ups.k, col: PAL[ups.to].c };
    if (ups && ups.kind !== 'crack' && ups.shiver) jx += R((hash(Math.floor(t / 30), 4) - 0.5) * 4);
    if (ups && ups.kind === 'crack') jx += R((hash(Math.floor(t / 40), 5) - 0.5) * 2 * ups.k * 2);
    var eye = T === 3 ? clamp((t - p.land) / 300, 0, 1) : 0;
    var opt = { col: col, L: L, lid: lid, sq: sq, t: t, glow: (sh.vRar === 'B' && lit && nn >= 1) ? col : null, crack: crack, eye: eye };
    if (cpos.held) { var tip = krakenTip(entProgress(p, t).u); X.save(); X.beginPath(); X.rect(0, 0, AW, RAIL + 4); X.rect(0, RAIL + 4, 420, AH); X.clip(); tentacle([476, RAIL + 10], tip, 0, 1); X.restore(); drawChest(T, cpos.x + jx, cy, 1, opt); X.save(); X.beginPath(); X.rect(0, 0, AW, RAIL + 4); X.rect(0, RAIL + 4, 420, AH); X.clip(); tentacle([476, RAIL + 10], tip, 0.86, 1); X.restore(); splash(476, RAIL + 2, (t - p.entStart) % 600, 3, '#D8C8F0'); }
    else if (cpos.front) { drawChest(T, cpos.x + jx, cy, t >= p.land ? sc : 1, opt); if (T === 4) dripping(cpos.x, cy, t, sc); }
    if (p.ent === 'kraken' && t >= p.land && t < p.land + 450) { var vb = (t - p.land) / 450; X.save(); X.beginPath(); X.rect(0, 0, AW, RAIL + 4); X.rect(0, RAIL + 4, 420, AH); X.clip(); tentacle([476, lerp(RAIL + 10, 320, vb)], krakenBack(vb), 0, 1); X.restore(); }
    if (ups) upgradeFlash(sh, ups, cpos.x, cy, t);
    /* the gap flare */
    if (lit && onDeck && !opening && sh.vRar === 'A') { C = X; rect(CX - (35 + 18 * L) * sc, gapY, (70 + 36 * L) * sc, 1, rgba(col, 0.55 * L)); if (flare > 0.3) rect(CX - (35 + 34 * flare) * sc, gapY, (70 + 68 * flare) * sc, 1, rgba('#FFFFFF', 0.6 * flare)); }
    if (lit && onDeck && sh.vRar === 'B') p.steps.forEach(function (s, k) { burst(CX, cy - 26 * sc, t - s, LAD[k + 1].c, k, sc); });
    dust(CX, CBY, landA, 6 + T * 3, 0.6 + T * 0.25, sh.seed);
    if (lit && onDeck) { if (nn === 0) sparks(CX, gapY, t - p.lightAt, 5, '#FFFFFF', sh.seed + 3, 0.6); p.steps.forEach(function (s, k) { sparks(CX, gapY, t - s, 6 + k * 2, LAD[k + 1].c, sh.seed + k * 31); if (k > 0) dust(CX, CBY, t - s, 4 + k, 0.4 + k * 0.1, sh.seed + k); }); }
    drawWeaponArt(sh, t, cy, sc);
    if (opening) { var oa = t - p.open; sparks(CX, cy - 40 * sc, oa, 16 + r * 6, LAD[r].c, sh.seed + 7, 1 + r * 0.25); if (oa < 140) { C = X; rect(CX - (60 + r * 20), cy - 37 * sc, 120 + r * 40, 3, rgba('#FFFFFF', 0.8 * (1 - oa / 140))); } }
    return { T: T, n: nn, sc: sc, cy: cy, calOn: calOn, calK: calK };
  }
  function splash(x, y, age, seed, col) { if (age < 0 || age > 520) return; var rr = rng(seed + 5), C0 = C; C = X; for (var i = 0; i < 16; i++) { var vx = (rr() - 0.5) * 140, vy = -(80 + rr() * 170), s = age / 1000, px = x + vx * s, py = y + vy * s + 600 * s * s; if (py > y + 4) continue; rect(px, py, 3, 3, i % 3 ? col : '#FFFFFF'); } C = C0; }
  function dripping(x, by, t, s) { C = X; for (var i = 0; i < 5; i++) { var ph = ((t / 520) + i * 0.37) % 1, dx = x + (-28 + i * 14) * s, y0 = by - 2; rect(dx, y0 + ph * 22, 2, 3, rgba('#7EE8FF', 1 - ph)); } }
  function deckMark(sh, T, t, sc) {
    var a = t - sh.p.land; C = X;
    if (T === 1) { var rr = rng(sh.seed + 41); for (var i = 0; i < 9; i++) { var side = i % 2 ? 1 : -1, d = (40 + rr() * 34) * sc, u = eo(clamp((a - i * 25) / 260, 0, 1)), x = CX + side * d * u, y = CBY - 2 + rr() * 6 - Math.sin(Math.PI * u) * 14; if (a < i * 25) continue;
      rect(x - 2, y - 1, 5, 3, '#8A5A14'); rect(x - 1, y - 1, 3, 2, '#FFD23C'); rect(x - 1, y - 1, 1, 1, '#FFF8D0'); } }
    if (T === 2) { var f = eo(clamp(a / 300, 0, 1)), rx = (50 + 10 * f) * sc, ry = 9 * sc; X.fillStyle = rgba('#C8F0FF', 0.55 * f);
      for (var q = 0; q < 72; q++) { var an = q / 72 * 6.283, px = CX + Math.cos(an) * rx, py = CBY + Math.sin(an) * ry; X.fillRect(R(px - 1), R(py - 1), 3, 2); if (q % 9 === 0) { X.fillRect(R(px), R(py - 5), 1, 5); X.fillRect(R(px - 1), R(py - 3), 3, 1); } }
      X.fillStyle = rgba('#8FE8FF', 0.18 * f); pool(CX, CBY, rx, '#8FE8FF', 0.18 * f); }
    if (T === 4) pool(CX, CBY + 1, 46 * sc, '#3FF0FF', 0.18 + 0.08 * Math.sin(t / 220));
    if (T === 5) pool(CX, CBY + 1, 52 * sc, '#C070FF', 0.22);
    if (T === 3) pool(CX, CBY + 1, 44 * sc, '#FF3048', 0.16);
  }
  /* the chest-tier upgrade in progress: { kind: 'flash'|'crack', k, to, start, dur } */
  function upgradeFx(sh, t) {
    var p = sh.p, list = p.holds.map(function (h) { return { h: h, kind: 'flash' }; }).concat(p.cracks.map(function (h) { return { h: h, kind: 'crack' }; }))
      .concat(p.gates.filter(function (h) { return h.ok; }).map(function (h) { return { h: h, kind: sh.vTier === 'B' ? 'crack' : 'flash' }; }));
    for (var i = 0; i < list.length; i++) { var h = list[i].h, a = t - h.start; if (a >= 0 && a < h.dur + 400) {
      if (list[i].kind === 'crack') return { kind: 'crack', k: clamp(a / (h.dur * 0.7), 0, 1) * (a < h.dur * 0.7 ? 1 : 0), to: h.to, a: a, dur: h.dur, burstAt: h.dur * 0.7 };
      return { kind: 'flash', shiver: a < h.dur * 0.55, to: h.to, a: a, dur: h.dur, burstAt: h.dur * 0.55 }; } }
    return null;
  }
  function upgradeFlash(sh, u, x, by, t) {
    var col = PAL[u.to].c, b = u.a - u.burstAt, cyc = by - 28;
    if (u.kind === 'flash' && u.a < u.burstAt) { C = X; var gl = u.a / u.burstAt; disc(x, cyc, 30 + 10 * gl, rgba(col, 0.12 + 0.2 * gl)); rect(x - 36, cyc + 10 - 60 * gl, 72, 2, rgba('#FFFFFF', 0.7)); }
    if (b >= 0 && b < 420) { var q = b / 420, rr = (24 + 70 * eo(q)); C = X;
      for (var i = 0; i < 64; i++) { var an = i / 64 * 6.283; rect(x + Math.cos(an) * rr - 2, cyc + Math.sin(an) * rr * 0.8 - 2, 4, 4, rgba(col, 1 - q)); }
      if (b < 50) disc(x, cyc, 40, rgba('#FFFFFF', 0.55 * (1 - b / 50)));
      sparks(x, cyc, b, 22, col, sh.seed + u.to * 13, 1.3);
      if (u.kind === 'crack') { var rr2 = rng(sh.seed + u.to), old = PAL[u.to - 1].b; for (var j = 0; j < 14; j++) { var vx = (rr2() - 0.5) * 220, vy = -60 - rr2() * 140, s = b / 1000, px = x + vx * s, py = cyc + vy * s + 600 * s * s, w = 4 + R(rr2() * 5); rect(px - 1, py - 1, w + 2, 5, INK); rect(px, py, w, 3, old[1 + (j % 3)]); } }
    }
  }
  function calamityPillar(sh, t, k, cy, sc) {
    var w = (40 + 50 * k) * sc / 2.2 * 1.4, top = 0; C = X;
    for (var y = top; y < cy - 30 * sc; y++) { var q = (y - top) / (cy - 30 * sc - top), ww = w * (0.55 + 0.45 * q) * (1 + 0.04 * Math.sin(t / 60 + y / 9));
      X.fillStyle = rgba('#FFB040', 0.35 * k); X.fillRect(R(CX - ww), y, R(2 * ww), 1); X.fillStyle = rgba('#FFE8A0', 0.6 * k); X.fillRect(R(CX - ww * 0.55), y, R(ww * 1.1), 1); X.fillStyle = rgba('#FFFFFF', 0.9 * k); X.fillRect(R(CX - ww * 0.2), y, R(Math.max(2, ww * 0.4)), 1); }
    pool(CX, CBY, 120 * k, '#FFD060', 0.4 * k);
  }
  function drawBeam(sh, t, x, by, sc) {
    var p = sh.p, r = sh.r, col = LAD[r].c, a = t - p.open, fade = t > p.fly ? 1 - clamp((t - p.fly) / 700, 0, 1) : 1, grow = eo(a / 300);
    if (fade <= 0 || r < 2) return; var top = r >= 4 ? 0 : by - 34 * sc - (60 + 30 * r) * grow, bw = (14 + 6 * r) * grow * Math.min(1.5, sc);
    for (var y = R(top); y < by - 34 * sc; y++) { var q = (by - 34 * sc - y) / Math.max(1, by - 34 * sc - top), w = bw * (0.7 + 0.9 * q);
      X.fillStyle = rgba(col, 0.22 * fade); X.fillRect(R(x - w), y, R(2 * w), 1); X.fillStyle = rgba(col, 0.4 * fade); X.fillRect(R(x - w * 0.55), y, R(w * 1.1), 1); X.fillStyle = rgba('#FFFFFF', 0.6 * fade); X.fillRect(R(x - w * 0.18), y, R(Math.max(1, w * 0.36)), 1); }
  }
  function pose(sh, t) { var p = sh.p;
    if (t < p.hand) return { anim: 'idle', tick: Math.floor(t / 100) % Math.max(1, PEOPLE.len(me, 'idle')) };
    var vl = Math.max(1, PEOPLE.len(me, 'victory')); return { anim: 'victory', tick: Math.min(vl - 1, Math.floor((t - p.hand) / 100)) }; }
  function drawCaptain(sh, t, bounce) { var ps = pose(sh, t); PEOPLE.draw(X, me, CAPX, FEET + bounce, { size: 'stage', anim: ps.anim, tick: ps.tick, noWeapon: true }); }
  function hoverPos(sh, t, sc) { var p = sh.p, by = CBY - 56 * sc, hy = Math.min(by - 34, 118), u = eo((t - p.rise) / Math.max(1, p.g0 - p.rise)); return { x: CX, y: lerp(by + 10, hy, u) + Math.sin(t / 260) * 2 }; }
  /* the weapon flying to the hand (art res); while hovering it is drawn big at screen res (see screen()) */
  function drawWeaponArt(sh, t, cy, sc) {
    var p = sh.p, def = sh.def; if (!def || t < p.fly) return; if (cur && cur.finaleOwned) return; var s = STATE_S[sh.wid] || 0;
    var ps = pose(sh, Math.max(t, p.hand)), h = hand(ps.anim, ps.tick), hx = CAPX + h.dx, hy = FEET + h.dy, endAng = h.ang, hp = hoverPos(sh, p.fly, sc);
    if (t < p.hand) { var u = (t - p.fly) / (p.hand - p.fly), q = eo(u), x = lerp(hp.x, hx, q), y = lerp(hp.y, hy, q) - Math.sin(Math.PI * u) * (30 + sh.r * 8), ang = endAng + (1 - q) * 720;
      M4.drawW(X, def, x, y, ang, s, 0); C = X;
      for (var k = 1; k <= 3; k++) { var u2 = Math.max(0, u - k * 0.05), q2 = eo(u2); rect(lerp(hp.x, hx, q2) - 1, lerp(hp.y, hy, q2) - Math.sin(Math.PI * u2) * (30 + sh.r * 8) - 1, 3, 3, rgba(LAD[sh.r].c, 0.7 - k * 0.18)); }
      return; }
    M4.drawW(X, def, hx, hy, endAng, s, 0);
    var a = t - p.hand; if (a < 300) sparks(hx, hy - 10, a, 10 + sh.r * 3, LAD[sh.r].c, sh.seed + 55, 0.8);
    if (sh.r >= 4 && a >= 0 && a < 700) { var rr = eo(a / 700) * (sh.r >= 6 ? 150 : 100), al = 1 - a / 700; X.fillStyle = rgba(LAD[sh.r].c, 0.9 * al);
      for (var q3 = 0; q3 < 160; q3++) { var an = q3 / 160 * 6.283; X.fillRect(R(CAPX + Math.cos(an) * rr), R(FEET + Math.sin(an) * rr * 0.28), 2, 2); } }
  }

  /* ------------------------------------------------ screen layer: words, the big weapon, the grade */
  function txt(s, x, y, size, fill, edge, align, ow) {
    V.font = size + 'px "Jersey 25"'; V.textAlign = align || 'center'; V.textBaseline = 'middle'; var o = ow || Math.max(3, R(size / 14));
    V.fillStyle = edge || '#05030A'; for (var dx = -o; dx <= o; dx += o) for (var dy = -o; dy <= o + o; dy += o) if (dx || dy) V.fillText(s, x + dx, y + dy);
    V.fillStyle = fill; V.fillText(s, x, y);
  }
  var BIG = {};
  function bigWeapon(sh, x, y, ang, scale) {
    var def = sh.def; if (!def) return; var key = sh.wid, big = BIG[key];
    if (!big) { big = {}; for (var q in def) big[q] = def[q]; big.id = def.id + '_chain'; big.k = clamp(80 / (def.lenAt ? def.lenAt(1) : def.len), 1.2, 4.0); BIG[key] = big; }
    var s = STATE_S[sh.wid] || 0, rs = M4.raster(big, ang, s, 0, false), L2 = (def.lenAt ? def.lenAt(s) : def.len) * big.k, sa = Math.sin(ang * Math.PI / 180), ca = Math.cos(ang * Math.PI / 180), k = 2 * (scale || 1);
    var gx = x - L2 * sa * (scale || 1), gy = y + L2 * ca * (scale || 1); V.imageSmoothingEnabled = false;
    V.drawImage(rs.c, 0, 0, rs.c.width, rs.c.height, R(gx - rs.ox * k), R(gy - rs.oy * k), R(rs.c.width * k), R(rs.c.height * k));
  }
  function screen(sh, t, info) {
    var p = sh.p, r = sh.r, full = sh.pace === 'FULL', stream = !!(cur && cur.stream);
    /* BOSS DEFEATED -> REWARD: CHEST */
    var bEnd = full ? p.f0 + 120 : 600;
    if (t < bEnd) { var a = t, pop = a < 140 ? 1 + 0.3 * (1 - eo(a / 140)) : 1, al = clamp((bEnd - t) / 160, 0, 1); V.save(); V.globalAlpha = al; V.translate(640, full ? 250 : 120); V.scale(pop, pop);
      txt('BOSS DEFEATED', 0, 0, full ? 112 : 64, '#FFE9B0', '#3A0A12'); V.restore(); }
    var rcA = t - (full ? p.f0 - 150 : 120), rcEnd = p.land + (p.gates.length ? 0 : 250);
    if (rcA >= 0 && t < rcEnd) { var al2 = clamp(rcA / 120, 0, 1) * clamp((rcEnd - t) / 200, 0, 1); V.save(); V.globalAlpha = al2; txt('REWARD: CHEST', 640, full ? 330 : 180, full ? 52 : 40, '#FFC440', '#05030A'); V.restore(); }
    /* the chest's name once it is on the deck (GOLD and up) */
    var Tn = info.T; if (t >= p.land && Tn >= 1 && t < p.lightAt + 700 && !stream) { var na = t - p.land, sz = [0, 52, 56, 60, 64, 72][Tn], pop2 = na < 120 ? 1 + 0.25 * (1 - eo(na / 120)) : 1, al3 = clamp((p.lightAt + 700 - t) / 250, 0, 1);
      V.save(); V.globalAlpha = al3; V.translate(CX * 2, 140); V.scale(pop2, pop2); txt(PAL[Tn].n + ' CHEST', 0, 0, sz, PAL[Tn].c, '#05030A'); V.restore(); }
    else if (stream && t >= p.land && Tn >= 2 && t < p.lightAt + 400) txt(PAL[Tn].n, CX * 2, 150, 44, PAL[Tn].c);
    /* V3: the tap gates */
    if (p.gates.length && t >= p.gates[0].start - 120 && t < p.lightAt + 300) gatesUI(sh, t);
    /* the calamity word (placeholder until brief 092's file is there) */
    if (info.calOn) { var ca = t - p.cal.at, s3 = ca < 200 ? 1.6 - 0.6 * eo(ca / 200) : 1, al4 = ca < 1600 ? 1 : clamp((p.cal.dur - ca) / 500, 0, 1);
      V.save(); V.globalAlpha = al4; V.translate(640, 200); V.scale(s3, s3); txt('CALAMITY', 0, 0, 150, '#FFF4E0', '#7A0A28', 'center', 8); V.restore(); }
    /* the weapon over the open chest, the grade beside it */
    var hp = hoverPos(sh, t, info.sc);
    if (t >= p.rise && t < p.fly && sh.def) { var u = eo((t - p.rise) / Math.max(1, p.g0 - p.rise)); V.save(); V.globalAlpha = clamp(u * 3, 0, 1);
      V.fillStyle = rgba(LAD[r].c, 0.22 + 0.1 * Math.sin(t / 200)); for (var dy = -46; dy <= 46; dy += 2) { var w = Math.sqrt(Math.max(0, 46 * 46 - dy * dy)); V.fillRect(R(hp.x * 2 - w), R(hp.y * 2 + dy), R(2 * w), 2); }
      bigWeapon(sh, hp.x * 2, hp.y * 2, 45 + Math.sin(t / 400) * 6, 0.6 + 0.4 * u); V.restore(); }
    if (t >= p.g0 - (r < 3 ? 0 : 150)) gradeUI(sh, t, hp);
    /* the result */
    if (t >= p.hand && !(cur && cur.finaleOwned)) resultUI(sh, t);
  }
  function gatesUI(sh, t) {
    var p = sh.p, waiting = cur && cur.waiting, gi = cur ? cur.gate : 3;
    for (var i = 0; i < 3; i++) { var g = p.gates[i], x = CX * 2 - 120 + i * 120, y = 230, done = t >= g.start + 1 && !(waiting && gi === i), on = waiting && gi === i, res = done ? (g.ok ? PAL[g.to].c : '#5A566E') : '#1A1830';
      V.fillStyle = '#05030A'; V.fillRect(x - 46, y - 26, 92, 52); V.fillStyle = res; V.fillRect(x - 42, y - 22, 84, 44); if (on) { V.fillStyle = rgba('#FFC440', 0.5 + 0.5 * Math.sin(t / 90)); V.fillRect(x - 42, y - 22, 84, 4); V.fillRect(x - 42, y + 18, 84, 4); }
      txt(done ? (g.ok ? 'UP!' : '-') : UP_P[i] + '%', x, y, 34, done && g.ok ? '#140C1C' : '#F4ECD8', done && g.ok ? res : '#05030A', 'center', 2); }
    if (waiting) { var pu = 1 + 0.08 * Math.sin(t / 90); V.save(); V.translate(CX * 2, 300); V.scale(pu, pu); txt('TAP', 0, 0, 64, '#FFC440'); V.restore(); }
  }
  function gradeUI(sh, t, hp) {
    var p = sh.p, r = sh.r, gi = gradeAt(p, t), x = hp.x * 2 + 230, y = hp.y * 2 + 10, gc = GCOL[gi], final = t >= p.gsteps[p.gsteps.length - 1] || !p.gsteps.length, fin = final && t >= p.gEnd - p.gHold;
    var last = gi > 0 ? p.gsteps[gi - 1] : p.g0, a = t - last, inFly = t >= p.fly;
    if (inFly) { x = lerp(x, 1060, eo((t - p.fly) / 300)); y = lerp(y, 220, eo((t - p.fly) / 300)); }
    var big = r >= 4 ? 200 : r >= 3 ? 170 : 150;
    if (sh.vGrade === 'A') {   /* A STAMP: each letter slams in */
      var pop = a < 110 ? 1.5 - 0.5 * eo(a / 110) : 1; if (gi === 6 && fin) pop *= 1 + 0.04 * Math.sin(t / 80);
      if (a < 160 && gi > 0) { V.fillStyle = rgba(gc, 0.5 * (1 - a / 160)); var rr = 40 + a * 0.7; for (var q = 0; q < 24; q++) { var an = q / 24 * 6.283; V.fillRect(R(x + Math.cos(an) * rr) - 4, R(y + Math.sin(an) * rr) - 4, 8, 8); } }
      if (gi === 6) { V.fillStyle = rgba('#FFD23C', 0.25 + 0.1 * Math.sin(t / 120)); for (var dy = -110; dy <= 110; dy += 2) { var w = Math.sqrt(Math.max(0, 110 * 110 - dy * dy)); V.fillRect(R(x - w), R(y + dy), R(2 * w), 2); } }
      V.save(); V.translate(x, y); V.scale(pop, pop); txt(GRADES[gi], 0, 0, big, gc, gi === 6 ? '#C83A10' : '#05030A', 'center', 8); V.restore();
      /* the ladder of letters under it: where it is on F..S */
      if (r >= 3 && !inFly) for (var j = 0; j < 7; j++) { var lx = x - 105 + j * 35, ly = y + big * 0.62; txt(GRADES[j], lx, ly, 30, j <= gi ? GCOL[j] : '#3A3650', '#05030A', 'center', 2); }
    } else {   /* B REEL: a drum of letters spinning and slowing to a stop */
      var cell = 150, wH = cell * 1.2, wW = 170, pos;   /* pos: fractional letter index shown at the centre */
      if (!p.gsteps.length) pos = 0; else { var tt = t, ni = gradeAt(p, tt), s0 = ni > 0 ? p.gsteps[ni - 1] : p.g0, s1 = ni < p.gsteps.length ? p.gsteps[ni] : null;
        pos = s1 === null ? ni : ni + eo(clamp((tt - s0) / Math.max(1, s1 - s0), 0, 1)) * (r < 3 ? 1 : 0) + (r >= 3 && s1 !== null ? Math.pow(clamp((tt - s0) / Math.max(1, s1 - s0), 0, 1), 3) : 0); }
      if (fin || t >= p.gEnd) pos = gi;
      V.fillStyle = '#05030A'; V.fillRect(x - wW / 2 - 8, y - wH / 2 - 8, wW + 16, wH + 16); V.fillStyle = '#3A2414'; V.fillRect(x - wW / 2 - 4, y - wH / 2 - 4, wW + 8, wH + 8);
      V.fillStyle = '#1A1020'; V.fillRect(x - wW / 2, y - wH / 2, wW, wH);
      V.save(); V.beginPath(); V.rect(x - wW / 2, y - wH / 2, wW, wH); V.clip();
      for (var k = Math.floor(pos) - 1; k <= Math.floor(pos) + 2; k++) { if (k < 0 || k > 6) continue; var ly2 = y + (k - pos) * -cell; txt(GRADES[k], x, ly2, 150, GCOL[k], '#05030A', 'center', 6); }
      V.fillStyle = 'rgba(5,3,10,0.55)'; V.fillRect(x - wW / 2, y - wH / 2, wW, 26); V.fillRect(x - wW / 2, y + wH / 2 - 26, wW, 26); V.restore();
      V.fillStyle = gc; V.fillRect(x - wW / 2 - 22, y - 6, 14, 12); V.fillRect(x + wW / 2 + 8, y - 6, 14, 12);
      if (fin && gi === 6) { V.fillStyle = rgba('#FFD23C', 0.5 + 0.3 * Math.sin(t / 90)); V.fillRect(x - wW / 2 - 8, y - wH / 2 - 8, wW + 16, 6); V.fillRect(x - wW / 2 - 8, y + wH / 2 + 2, wW + 16, 6); }
    }
  }
  function resultUI(sh, t) {
    var a = t - sh.p.hand, r = sh.r; if (r < 3 && cur && cur.stream) return;
    var x = 1060, al = clamp(a / 150, 0, 1); V.save(); V.globalAlpha = al;
    txt(LAD[r].n, x, 92, r >= 4 ? 64 : 52, LAD[r].c, r === 6 ? '#7A0A28' : '#05030A');
    if (r >= 3) { var tg = sh.tag; if (tg) { var pop = a < 160 ? 1.4 - 0.4 * eo(a / 160) : 1; V.save(); V.translate(x, 350); V.scale(pop, pop); txt(tg, 0, 0, tg === "KRAKEN'S LUCK" ? 52 : 44, tg === "KRAKEN'S LUCK" ? '#E0A0FF' : tg === 'STORM LUCK' ? '#8FE8FF' : '#FFE9B0'); V.restore(); }
      if (sh.oneIn) txt('1 in ' + fmt(sh.oneIn), x, tg ? 404 : 350, 40, '#F4ECD8'); }
    V.restore();
  }

  /* ------------------------------------------------ live loop */
  var seen = {}, last = 0, seedN = 7, measured = [], speed = 1, stream = null, tally = null;
  function shakeOf(sh, t, info) {
    var p = sh.p, m = [0, 0, 0, 1, 3, 5, 6][sh.r], a = 0;
    if (t >= p.land && t < p.land + 220) a = Math.max(a, [1, 1, 2, 2, 3, 4][sh.T] * (1 - (t - p.land) / 220));
    if (m && t > p.lightAt && t < p.climbEnd) a = Math.max(a, m * 0.5 * Math.exp(-Math.max(0, t - lastStepAt(p, t)) / 160));
    if (m && t >= p.open && t < p.open + 400) a = Math.max(a, m * (1 - (t - p.open) / 400));
    if (sh.r >= 4 && p.gsteps.length) p.gsteps.forEach(function (s) { if (t >= s && t < s + 160) a = Math.max(a, (sh.r - 2) * (1 - (t - s) / 160)); });
    if (info.calOn) a = Math.max(a, 4);
    var b = Math.floor(t / 40); return [R((hash(b, 1) - 0.5) * 2 * a), R((hash(b, 2) - 0.5) * 2 * a)];
  }
  function blit(sh, t, info) {
    var s = sh ? shakeOf(sh, t, info) : [0, 0]; V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.imageSmoothingEnabled = false; V.fillStyle = '#05030A'; V.fillRect(0, 0, 1280, 720);
    V.drawImage(art, 0, 0, AW, AH, s[0] - 8, s[1] - 8, 1296, 736);
    if (sh) screen(sh, t, info);
    if (tally) tallyUI();
  }
  function tallyUI() {
    var x = 18, y = 22; V.fillStyle = 'rgba(5,3,10,0.72)'; V.fillRect(x - 10, y - 14, 452, 186);
    txt('OPEN 36   ' + tally.n + ' / 36', x, y + 6, 30, '#FFC440', '#05030A', 'left', 2);
    for (var i = 0; i < 6; i++) { var cx = x + 12 + i * 74, cy = y + 52; V.fillStyle = PAL[i].c; V.fillRect(cx - 10, cy - 12, 22, 22); V.fillStyle = '#05030A'; V.fillRect(cx - 10, cy - 2, 22, 2);
      txt(String(tally.tier[i]), cx + 30, cy, 30, tally.tier[i] ? '#F4ECD8' : '#5A566E', '#05030A', 'center', 2); }
    for (i = 0; i < 7; i++) { var rx = x + 8 + i * 63, ry = y + 102; V.fillStyle = LAD[i].c; V.fillRect(rx - 8, ry - 10, 18, 20); txt(String(tally.rar[i]), rx + 28, ry, 30, tally.rar[i] ? '#F4ECD8' : '#5A566E', '#05030A', 'center', 2); }
    for (i = 0; i < 7; i++) { var gx = x + 8 + i * 63, gy = y + 146; txt(GRADES[i], gx, gy, 32, GCOL[i], '#05030A', 'center', 2); txt(String(tally.grade[i]), gx + 28, gy, 30, tally.grade[i] ? '#F4ECD8' : '#5A566E', '#05030A', 'center', 2); }
  }
  function ctl() { return { T: val('fT'), U: val('fU'), r: val('fR'), g: val('fG') }; }
  function val(id) { var v = document.getElementById(id).value; return v === 'R' ? 'R' : +v; }
  function start(o) {
    o = o || {}; seedN = o.seed === undefined ? (seedN * 1103515245 + 12345) >>> 0 : o.seed; o.seed = seedN % 100000;
    cur = newShow(o); cur.virt = 0; cur.t0 = performance.now(); cur.f0Real = null; cur.handReal = null; cur.gate = 0; cur.waiting = false; cur.waitT = 0; cur.stream = !!o.stream; cur.ext = null;
    return cur;
  }
  function useExt(name) { return cur && cur.ext !== false && !cur.stream && window[name] && typeof window[name].play === 'function' && !/[?&]ext=0/.test(location.search); }
  /* briefs 092 / 093 take the 1280 x 720 view's 2D context (they draw the whole frame and listen on its canvas) */
  function makeCtx() { V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.globalCompositeOperation = 'source-over'; V.imageSmoothingEnabled = false; return V; }
  function tick(now) {
    requestAnimationFrame(tick); if (!ready) return; var dt = last ? Math.min(50, now - last) : 16; last = now;
    if (!cur) { idleFrame(); return; }
    if (cur.ext) return;   /* brief 092 / 093 own the canvas */
    var p = cur.p, adv = dt * speed;
    if (cur.waiting) { cur.waitT += dt * speed; if (cur.waitT > (cur.stream || cur.pace === 'FAST' ? 250 : 1600)) tap(); }
    else { var nv = cur.virt + adv;
      if (cur.gate < p.gates.length && nv >= p.gates[cur.gate].start) { nv = p.gates[cur.gate].start; cur.waiting = true; cur.waitT = 0; }
      if (p.cal && !cur.calDone && nv >= p.cal.at && useExt('CALAMITY')) { nv = p.cal.at; cur.virt = nv; runExt('CALAMITY'); return; }
      if (!cur.finDone && nv >= p.fly && useExt('FINALE') && (cur.pace === 'FULL' || cur.r >= 3))   /* FAST below EPIC stays a flick */ { nv = p.fly; cur.virt = nv; runExt('FINALE'); return; }
      cur.virt = nv; }
    if (cur.virt >= p.f0 && cur.f0Real === null) cur.f0Real = now;
    if (cur.virt >= p.hand && cur.handReal === null) { cur.handReal = now; seen[cur.r] = true;
      measured.push({ T: cur.T, r: cur.r, g: cur.g, pace: cur.pace, chain: cur.chain, ms: Math.round((now - (cur.f0Real || cur.t0)) * speed), withBanner: Math.round((now - cur.t0) * speed), plan: Math.round(p.hand - p.f0) });
      if (cur.stream && tally) { tally.n++; tally.tier[cur.T]++; tally.rar[cur.r]++; tally.grade[cur.g]++; } }
    var info = render(cur, cur.virt, now); blit(cur, cur.virt, info);
    if (cur.stream && cur.virt >= p.done) { if (tally && tally.n < 36) start({ stream: true, pace: 'FAST', chain: 'V1', T: 'R', r: 'R', g: 'R' }); else { stream = null; cur.stream = false; } }
  }
  function runExt(name) {
    var c = cur, fin = false, bar = document.getElementById('bar'); c.ext = name; bar.style.visibility = 'hidden';   /* their buttons sit where the lab bar is */
    function done(choice) { if (fin) return; fin = true; bar.style.visibility = ''; if (cur !== c) return; c.ext = null; if (name === 'CALAMITY') { c.calDone = true; c.virt = c.p.cal.at + c.p.cal.dur; } else { c.finDone = true; c.choice = choice; c.virt = c.p.hand; } }
    setTimeout(function () { done('timeout'); }, 25000);
    try { if (name === 'CALAMITY') window.CALAMITY.play(makeCtx(), { concept: c.T === 5 ? 'kraken' : c.T === 4 ? 'sea' : 'sky', tier: c.T }, done);
      else window.FINALE.play(makeCtx(), { id: c.wid, name: NAMES[c.wid] || c.wid, rarity: c.r, rarityName: LAD[c.r].n, grade: GRADES[c.g], serial: c.serial, oneIn: c.oneIn, tag: c.tag, chest: PAL[c.T].n }, { variant: 'pose', seed: c.seed }, done); }
    catch (e) { ERR.push(name + ': ' + e.message); c.ext = false; done(); }
  }
  var idleSh = null;
  function idleFrame() { if (!idleSh) { idleSh = newShow({ T: 0, U: 0, r: 0, g: 0, seed: 1, pace: 'FULL', chain: 'V1' }); } var t = idleSh.p.land + 1; idleSh.p.lightAt = 1e9; var i = render(idleSh, t, t); blit(null, 0, i); }
  function tap() { if (!cur || !cur.waiting) return false; cur.waiting = false; cur.gate++; cur.virt += 0.5; return true; }
  function skip() {
    if (!cur || !seen[cur.r] || cur.virt >= cur.p.hand || cur.waiting) return false; var p = cur.p;
    if (cur.r >= 5) { if (cur.virt >= p.g0) return false; cur.virt = p.g0; } else cur.virt = p.hand;
    cur.gate = p.gates.length; cur.calDone = true; return true;
  }
  view.addEventListener('pointerdown', function (e) { if (!cur || cur.ext) return; if (cur.waiting) { tap(); return; } skip(); });
  function syncBar(o) { var m = { cv: o.chain || cfg.chain, pc: o.pace || cfg.pace }; document.querySelectorAll('#bar .cv').forEach(function (b) { b.classList.toggle('on', b.dataset.v === m.cv); });
    document.querySelectorAll('#bar .pc').forEach(function (b) { b.classList.toggle('on', b.dataset.p === m.pc); });
    ['tier', 'rar', 'grade'].forEach(function (k) { var v = o['v' + k.charAt(0).toUpperCase() + k.slice(1)] || cfg['v' + k.charAt(0).toUpperCase() + k.slice(1)]; document.querySelectorAll('#bar .vt[data-k="' + k + '"]').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); }); }
  function setOn(sel, el) { document.querySelectorAll(sel).forEach(function (b) { b.classList.toggle('on', b === el); }); }
  document.querySelectorAll('#bar .cv').forEach(function (b) { b.addEventListener('click', function () { cfg.chain = b.dataset.v; setOn('#bar .cv', b); }); });
  document.querySelectorAll('#bar .pc').forEach(function (b) { b.addEventListener('click', function () { cfg.pace = b.dataset.p; setOn('#bar .pc', b); }); });
  document.querySelectorAll('#bar .vt').forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.k; cfg['v' + k.charAt(0).toUpperCase() + k.slice(1)] = b.dataset.v; setOn('#bar .vt[data-k="' + k + '"]', b); }); });
  document.getElementById('open').addEventListener('click', function () { tally = null; start(ctl()); });
  document.getElementById('open36').addEventListener('click', function () { tally = { n: 0, tier: [0, 0, 0, 0, 0, 0], rar: [0, 0, 0, 0, 0, 0, 0], grade: [0, 0, 0, 0, 0, 0, 0] }; stream = true; start({ stream: true, pace: 'FAST', chain: 'V1', T: 'R', r: 'R', g: 'R' }); });

  /* ------------------------------------------------ boot */
  PEOPLE.ready(function () {
    me = PEOPLE.avatar();
    var n = 0; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = IMG[k]; if (im.complete) n++; else im.onload = function () { if (++n === 4) go(); }; }); if (n === 4) go();
    function go() { (document.fonts ? document.fonts.load('22px "Jersey 25"') : Promise.resolve()).then(function () { ready = true; setTimeout(function () { if (!cur) start({ T: 1, U: 1, r: 3, g: 4 }); }, 400); }); }
  });
  requestAnimationFrame(tick);

  /* ------------------------------------------------ test hooks */
  window.CHAIN = {
    PAL: PAL, LAD: LAD, plan: plan, newShow: newShow, oneIn: oneIn, seen: seen, measured: measured, errors: function () { return ERR.slice(); }, ready: function () { return ready; },
    play: function (o) { tally = null; return start(o).p; }, tap: tap, skip: skip, stop: function () { cur = null; },
    state: function () { return cur ? { virt: cur.virt, waiting: cur.waiting, gate: cur.gate, hand: cur.p.hand, handReal: cur.handReal, T: cur.T, r: cur.r, g: cur.g, ext: cur.ext, done: cur.virt >= cur.p.done } : null; },
    speed: function (k) { speed = k; }, open36: function () { document.getElementById('open36').click(); }, tally: function () { return tally; },
    frame: function (o, ms) { syncBar(o); var sh = newShow(o); cur = null; ready = false; var i = render(sh, ms, ms); blit(sh, ms, i); return { hand: sh.p.hand, f0: sh.p.f0, wid: sh.wid, T: sh.T, S0: sh.S0, r: sh.r, g: sh.g, oneIn: sh.oneIn, tag: sh.tag }; },
    resume: function () { ready = true; }, extLoaded: function () { return { calamity: !!window.CALAMITY, finale: !!window.FINALE }; }
  };
})();
