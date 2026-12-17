/* THE BOSS CHEST: three reveal styles (brief 089). A 640 x 360 art canvas shown at 2x on a 1280 x 720 stage; text at screen resolution.
   Every frame is a pure function of (style, rarity, seed, virtual ms). Style C pauses its virtual clock at each lock gate until the player taps.
   The weapons are m4's (../swarm/m4-weapons arts.js), drawn by m4's native pixel rasteriser (M4.drawW), loaded read-only. */
(function () {
  'use strict';
  var AW = 640, AH = 360, R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }

  /* ------------------------------------------------ the ladder (ONE for the game) */
  var LAD = [
    { n: 'COMMON', c: '#C8D0DC', d: '#6A7488' }, { n: 'UNCOMMON', c: '#5CE06A', d: '#1E7A34' }, { n: 'RARE', c: '#4AA0FF', d: '#1E4E8A' },
    { n: 'EPIC', c: '#B060FF', d: '#4A2080' }, { n: 'LEGENDARY', c: '#FFD23C', d: '#A86A10' }, { n: 'MYTHICAL', c: '#FF2E63', d: '#7A0A28' }, { n: 'CALAMITY', c: '#FFFFFF', d: '#140C1C' }];
  var ODDS = [50, 25, 15, 7, 2.5, 0.45, 0.05];   // sample odds, sum 100
  var SHOW = [800, 1000, 1400, 2200, 3200, 4500, 6000];   // ms from start to the item in hand (brief 089 spec 4)
  var HOLD = [0, 0, 0, 350, 450, 600, 900];
  var SHAKE = [0, 0, 0, 0, 3, 5, 6];   // screen px, only from LEGENDARY
  /* weapons by rarity: m4's ids with a complete drawing (lantern, serpent, comet: the head is drawn by their clip; horizon, frame: no hand weapon) */
  var POOL = [['rustcut', 'belaypin', 'boathook', 'cleaver', 'mop'], ['rustcut', 'belaypin', 'boathook', 'cleaver', 'mop'], ['spyglass', 'tideglass', 'compass', 'coral', 'boardaxe'],
    ['fanfold', 'piston', 'lodestone', 'clamshell', 'skysail', 'quill'], ['lighthouse', 'starglass', 'belltoll', 'helm', 'figurehead', 'hourglass'], ['watcher', 'shadowspear', 'aurora', 'starforge'],
    ['mainmast', 'worldanchor', 'whale', 'mimic']];
  var NAMES = { rustcut: 'RUSTED CUTLASS', belaypin: 'BELAYING PIN', boathook: 'BOAT HOOK', cleaver: 'GALLEY CLEAVER', mop: 'DECK MOP', spyglass: 'SPYGLASS BLADE', tideglass: 'TIDE-GLASS SABRE',
    compass: 'COMPASS RAPIER', coral: 'CORAL CLUB', boardaxe: 'BOARDING AXE', fanfold: 'FANFOLD CUTLASS', piston: 'POWDER-PISTON SWORD', lodestone: 'LODESTONE MAUL', clamshell: 'CLAMSHELL BLADE',
    skysail: 'SKYSAIL GLAIVE', quill: 'INK QUILL', lighthouse: 'LIGHTHOUSE LANCE', starglass: 'STARGLASS SABRE', belltoll: 'BELLTOLL HAMMER', helm: 'HELM DISC', figurehead: 'FIGUREHEAD SPEAR',
    hourglass: 'HOURGLASS DIRK', watcher: 'WATCHING BLADE', shadowspear: 'SHADOW SPEAR', aurora: 'AURORA GLAIVE', starforge: 'STARFORGE BLADE', mainmast: 'THE MAINMAST', worldanchor: 'THE WORLD ANCHOR',
    whale: 'THE WHALE', mimic: 'THE MIMIC CHEST' };
  var STATE_S = { spyglass: 1 };

  /* ------------------------------------------------ places (art px) */
  var CAPX = 150, FEET = 252, CX = 268, CXC = 214, CBY = 254;   // CXC: style C puts the chest at arm's length   // captain, chest on the deck
  var SEAX = 238, SEAY = 182, BOOM = [234, 92];      // style B: where the chest comes up, the tackle on the boom
  var CREW = [[44, 'brakka'], [78, 'tide']];

  /* ------------------------------------------------ timelines */
  function plan(style, r) {
    var T = SHOW[r], H = HOLD[r], F = clamp(0.14 * T, 260, 600), O = clamp(0.08 * T, 120, 400), p = { T: T, r: r, style: style, steps: [], gates: [], H: H, F: F, O: O };
    if (style === 'A') {
      var D = clamp(0.18 * T, 280, 700), C = T - D - F - O - H; p.land = D * 0.75; p.lightAt = p.land; p.climb0 = D; p.climb1 = D + C;
      for (var k = 1; k <= r; k++) p.steps.push(D + C * ((k - 1) + 0.55) / r * 0.94);
    } else if (style === 'B') {
      var S = clamp(0.2 * T, 300, 900), C2 = T - S - F - O - H; p.lightAt = 0; p.climb0 = 0; p.climb1 = C2; p.S = S; p.breach = C2 + H; p.land = C2 + H + S - 40;
      for (k = 1; k <= r; k++) p.steps.push(C2 * ((k - 1) + 0.6) / r * 0.94);
    } else {
      var D3 = clamp(0.12 * T, 220, 450), N = r <= 1 ? 1 : r <= 3 ? 2 : 3, G = (T - D3 - H - O - F) / N; p.land = D3 * 0.8; p.lightAt = p.land; p.N = N; p.climb0 = D3; p.climb1 = D3 + N * G;
      var per = [], left = r; for (k = 0; k < N; k++) { var n = Math.floor(r / N) + (k >= N - (r % N) ? 1 : 0); per.push(n); }
      for (k = 0; k < N; k++) { var g = D3 + k * G; p.gates.push(g); var st = Math.min(240, G / (per[k] + 0.6)); for (var j = 0; j < per[k]; j++) p.steps.push(g + 40 + j * st); }
      p.tapStep = per;
    }
    p.open = p.climb1 + H; p.fly = p.open + O; p.hand = T; p.stamp = T + 80;
    if (style === 'B') { p.open = p.breach + S; p.fly = p.open + O; }
    return p;
  }
  function level(p, t) { var n = 0; p.steps.forEach(function (s) { if (t >= s) n++; }); return n; }
  function lastStepAt(p, t) { var a = -1e9; p.steps.forEach(function (s) { if (t >= s) a = s; }); return a; }
  function stepAtLevel(p, n) { return n <= 0 ? (p.lightAt || 0) : p.steps[n - 1]; }

  /* ------------------------------------------------ setup */
  var view = document.getElementById('view'), V = view.getContext('2d'); V.imageSmoothingEnabled = false;
  var art = document.createElement('canvas'); art.width = AW; art.height = AH; var X = art.getContext('2d'); X.imageSmoothingEnabled = false;
  var IMG = {}, me = null, crew = [], HANDS = {}, ready = false;
  ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.src = 'deck-' + k + '.png'; IMG[k] = im; });
  var ERR = [];
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });

  /* the hand: the captain drawn with his cutlass and without; the weapon pixels give the grip (nearest the body) and the angle */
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
  function rect(x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function pool(x, y, r, col, a) { X.fillStyle = rgba(col, a); for (var dy = -4; dy <= 4; dy++) { var w = Math.sqrt(Math.max(0, 1 - dy * dy / 20.25)) * r; X.fillRect(R(x - w), R(y + dy), R(2 * w), 1); } }
  var INK = '#140C1C', WD = '#4A2E1A', WM = '#6B4428', WL = '#86592C', WH = '#AC7A40', IR = '#4A5468', IL = '#9AA6B8', ID = '#262A36', BR = '#C98A1C', BL = '#FFE27A', BD = '#8A5A14';

  /* light rays escaping the lid gap: a fan of solid shafts behind the chest, built from 1 px rows (whole pixels, no smooth edges) */
  function rays(cx, gy, col, L, n, len) {
    /* a halo hugging the lid, then a few broad shafts that fan up out of the gap */
    for (var s = 0; s < len * 0.45; s++) { var hw = 38 + s * 0.6; X.fillStyle = rgba(col, (0.10 + 0.16 * L) * (1 - s / (len * 0.45))); X.fillRect(R(cx - hw), R(gy - s), R(2 * hw), 1); }
    var k = Math.min(5, 2 + Math.ceil(n / 2));
    for (var i = 0; i < k; i++) {
      var an = k === 1 ? 0 : (-0.75 + 1.5 * i / (k - 1)), a = 0.14 + 0.2 * L, w0 = 6;
      X.fillStyle = rgba(col, a);
      for (var s2 = 0; s2 < len; s2++) { var y = gy - s2, x = cx + Math.sin(an) * (s2 * 1.1 + 20), w = w0 + s2 * 0.22; X.fillRect(R(x - w / 2), R(y), R(w), 1); }
    }
  }

  /* the chest: 70 x 54 art px (140 x 108 on screen). o: { lid 0..1, col, L, cracks, lockGone, sq, glint, jx } */
  function chest(cx, by, o) {
    var sq = o.sq || 0, w = 70 + sq * 2, bh = 34 - sq, x0 = R(cx - w / 2 + (o.jx || 0)), bt = by - bh, col = o.col, L = o.L || 0, lid = o.lid || 0;
    cx = x0 + w / 2;
    /* body */
    rect(x0, bt, w, bh, INK); rect(x0 + 1, bt + 1, w - 2, bh - 2, WM);
    for (var y = bt + 1; y < by - 2; y += 8) { rect(x0 + 1, y, w - 2, 1, WL); if (y + 7 < by - 1) rect(x0 + 1, y + 7, w - 2, 1, WD); }
    rect(x0 + 1, by - 3, w - 2, 2, WD);
    [x0 + 8, x0 + w - 14].forEach(function (bx) { rect(bx, bt, 6, bh, INK); rect(bx + 1, bt + 1, 4, bh - 2, IR); rect(bx + 1, bt + 1, 1, bh - 2, IL); rect(bx + 4, bt + 1, 1, bh - 2, ID);
      for (var ry = bt + 4; ry < by - 3; ry += 7) rect(bx + 2, ry, 2, 2, IL); });
    rect(x0, by - 7, 6, 7, INK); rect(x0 + 1, by - 6, 4, 5, IR); rect(x0 + w - 6, by - 7, 6, 7, INK); rect(x0 + w - 5, by - 6, 4, 5, IR);
    /* interior light when open */
    if (lid > 0) { var op = clamp(lid * 2, 0, 1); rect(x0 + 2, bt - 1, w - 4, 3, col); if (col !== '#FFFFFF') rect(x0 + 6, bt - 1, w - 12, 1, '#FFFFFF'); else rect(x0 + 6, bt - 1, w - 12, 1, '#FFF8E8'); }
    /* the lock plate */
    if (!o.lockGone && !o.padlock) {
      var lx = R(cx - 7), ly = bt - 4; rect(lx, ly, 14, 17, INK); rect(lx + 1, ly + 1, 12, 15, BR); rect(lx + 1, ly + 1, 12, 1, BL); rect(lx + 1, ly + 1, 1, 15, BL); rect(lx + 1, ly + 14, 12, 2, BD);
      if (o.glint) { var gx = lx + 1 + R(o.glint * 14); if (gx < lx + 13) { rect(gx, ly + 1, 2, 15, '#FFF4D8'); } }
      /* keyhole: the light leaks through it */
      var kc = L > 0 ? col : INK; rect(cx - 2, ly + 4, 4, 4, INK); rect(cx - 1, ly + 8, 2, 5, INK); if (L > 0) { rect(cx - 1, ly + 5, 2, 2, kc); rect(cx - 1, ly + 8, 2, 4, kc); if (L > 0.5) rect(cx - 1, ly + 5, 1, 1, '#FFFFFF'); }
      var cr = o.cracks || 0; X.fillStyle = INK;
      if (cr >= 1) { rect(lx + 3, ly + 2, 1, 3, INK); rect(lx + 4, ly + 5, 1, 2, INK); rect(lx + 3, ly + 7, 1, 3, INK); if (L > 0) rect(lx + 4, ly + 7, 1, 2, col); }
      if (cr >= 2) { rect(lx + 10, ly + 3, 1, 4, INK); rect(lx + 9, ly + 7, 1, 3, INK); rect(lx + 10, ly + 10, 1, 3, INK); if (L > 0) rect(lx + 9, ly + 4, 1, 3, col); }
      if (cr >= 3) { rect(lx + 2, ly + 11, 10, 1, INK); if (L > 0) rect(lx + 3, ly + 12, 8, 1, col); }
    }
    /* the lid */
    var lt = bt - 20;
    if (lid <= 0) {
      for (var j = 0; j < 20; j++) { var ins = j === 0 ? 4 : j === 1 ? 2 : j === 2 ? 1 : 0; rect(x0 + ins, lt + j, w - 2 * ins, 1, INK); if (j > 0 && j < 19) rect(x0 + ins + 1, lt + j, w - 2 * ins - 2, 1, j < 4 ? WH : j % 6 === 0 ? WD : j % 6 === 1 ? WL : WM); }
      [x0 + 8, x0 + w - 14].forEach(function (bx) { rect(bx, lt + 1, 6, 19, INK); rect(bx + 1, lt + 2, 4, 17, IR); rect(bx + 1, lt + 2, 1, 17, IL); });
      rect(x0 + 1, bt - 3, w - 2, 2, BR); rect(x0 + 1, bt - 3, w - 2, 1, BL);
      /* the gap: the light leaks out between lid and body */
      if (L > 0) { rect(x0 + 1, bt - 1, w - 2, 1, col); if (L > 0.45) rect(x0 + 14, bt - 1, w - 28, 1, '#FFFFFF'); }
      else rect(x0 + 1, bt - 1, w - 2, 1, INK);
    } else {
      var pop = R(Math.sin(Math.PI * clamp(lid * 1.6, 0, 1)) * 10);
      if (lid < 0.5) { var h = Math.max(2, R(20 * (1 - 2 * lid))); rect(x0, bt - 2 - h - pop, w, h, INK); rect(x0 + 1, bt - 1 - h - pop, w - 2, h - 2, WL); rect(x0 + 1, bt - 3 - pop, w - 2, 1, BR); }
      else { var hu = Math.max(2, R(14 * (2 * lid - 1))); rect(x0 - 2, bt - 3 - hu - pop, w + 4, hu + 1, INK); rect(x0 - 1, bt - 2 - hu - pop, w + 2, hu - 1, WD);
        [x0 + 7, x0 + w - 13].forEach(function (bx) { rect(bx, bt - 2 - hu - pop, 6, hu - 1, ID); }); rect(x0 - 1, bt - 3 - pop, w + 2, 1, BD); }
    }
  }

  /* dust puffs: solid pixel clouds that spread and shrink */
  function dust(x, y, age, n, size, seed) {
    if (age < 0 || age > 600) return; var rr = rng(seed), u = age / 600;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, sp = 20 + rr() * 40 * size, px = x + side * (30 + sp * eo(u)), py = y - 2 - rr() * 6 * size - 10 * eo(u) * rr(), s = R((3 + rr() * 4 * size) * (1 - u * 0.8));
      if (s < 1) continue; rect(px - s / 2, py - s / 2, s, s, u < 0.5 ? '#D8B888' : '#A88A68'); }
  }
  function sparks(x, y, age, n, col, seed, sp) {
    if (age < 0 || age > 500) return; var rr = rng(seed), s = age / 1000;
    for (var i = 0; i < n; i++) { var an = rr() * 6.283, v = (60 + rr() * 120) * (sp || 1), px = x + Math.cos(an) * v * s, py = y + Math.sin(an) * v * s * 0.8 + 200 * s * s; rect(px, py, 2, 2, i % 3 ? col : '#FFFFFF'); }
  }

  /* ------------------------------------------------ the frame */
  var cur = null;   // { style, r, wid, seed, p, grade, roll, serial }
  function newShow(style, r, seed, wid) {
    var rr = rng(Math.floor(hash(seed, 77) * 4294967295)), pl = POOL[r], id = wid || pl[Math.floor(rr() * pl.length)], roll = R((r >= 6 ? 90 + rr() * 10 : rr() * 100) * 10) / 10;
    var gr = roll >= 90 ? 'S' : roll >= 70 ? 'A' : roll >= 45 ? 'B' : roll >= 20 ? 'C' : 'D';
    return { style: style, r: r, wid: id, def: M4ART[id], seed: seed, p: plan(style, r), grade: gr, roll: roll.toFixed(1), serial: 1 + Math.floor(rr() * 9999) };
  }

  function render(sh, t, realT) {
    var p = sh.p, r = sh.r, st = sh.style, n = level(p, t), col = LAD[n].c, lit = t >= p.lightAt;
    var since = t - lastStepAt(p, t), flare = lit ? Math.exp(-Math.max(0, since) / 180) : 0;
    var L = lit ? clamp(0.3 + 0.7 * n / 6 + 0.25 * flare, 0, 1) : 0;
    var inHold = t >= p.climb1 && t < p.open && p.H > 0, opening = t >= p.open, after = t - p.hand;
    /* scene reactions, keyed to the honest current level */
    var tintK = 0, tintCol = null;
    if (n >= 4 && !(n >= 6 && t >= stepAtLevel(p, 6))) { tintCol = n >= 5 ? '#FF2E63' : '#FFB020'; tintK = eo((t - stepAtLevel(p, n >= 5 ? 5 : 4)) / 500) * (n >= 5 ? 0.5 : 0.55); if (after > 0) tintK *= 1 - eo(after / 1600) * 0.7; }
    var inkK = 0; if (n >= 6) { var i0 = stepAtLevel(p, 6); inkK = t < p.fly ? 1 : 1 - eo((t - p.fly) / 500); if (t < i0) inkK = 0; }
    var dimK = lit ? 0.12 + 0.33 * n / 6 + (inHold ? 0.12 : 0) : 0; if (opening) dimK *= 1 - eo((t - p.open) / 700) * 0.5; if (after > 0) dimK *= 1 - eo(after / 1200) * 0.6;

    /* ---- background */
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
    var bounce = 0;
    if ((st === 'A' || st === 'C') && t >= p.land && t < p.land + 160) bounce = R(Math.sin(Math.PI * (t - p.land) / 160) * [1, 1, 1, 2, 2, 3, 3][r]);
    if (st === 'B' && t >= p.land && t < p.land + 160) bounce = R(Math.sin(Math.PI * (t - p.land) / 160) * [1, 1, 1, 1, 2, 2, 3][r]);
    X.drawImage(IMG.sky, 0, 0);
    /* mythical and up: the sky and the sea react (red sky bands, the sea lit from below in long swells) */
    if (n >= 5 && !(n >= 6 && t >= stepAtLevel(p, 6))) { var mk = eo((t - stepAtLevel(p, 5)) / 600) * (after > 0 ? 1 - eo(after / 1800) * 0.7 : 1);
      X.globalCompositeOperation = 'color'; X.fillStyle = rgba('#C01040', 0.7 * mk); X.fillRect(0, 0, AW, 155); X.globalCompositeOperation = 'source-over';
      for (var sw = 0; sw < 7; sw++) { var sy = 160 + sw * 6, off = (t * 0.03 * (1 + sw * 0.3) + sw * 70) % 160; X.fillStyle = rgba('#FF6A8A', (0.25 + 0.1 * Math.sin(t / 200 + sw)) * mk); for (var sx = -160 + off; sx < AW; sx += 160) X.fillRect(R(sx), sy, 70 - sw * 4, 1); }
      for (var lb = 0; lb < 3; lb++) { var lt0 = (t + lb * 977) % 2400; if (lt0 < 90) { var bx0 = 80 + ((lb * 211 + Math.floor((t + lb * 977) / 2400) * 137) % 480); X.fillStyle = rgba('#FFD0DC', 0.9 * mk); for (var by0 = 0, bxx = bx0; by0 < 150; by0 += 10) { bxx += R((hash(by0, lb + Math.floor(t / 2400)) - 0.5) * 12); X.fillRect(bxx, by0, 2, 11); } } } }
    /* style B: the sea glows where the chest is coming up */
    if (st === 'B') drawSeaGlow(sh, t, col, L, inHold);
    X.drawImage(IMG.ship, 0, 0);
    if (st === 'B') drawHaulBehind(sh, t, col, L);
    X.drawImage(IMG.us, 0, bounce > 0 ? 0 : 0);
    X.drawImage(IMG.deck, 0, bounce);
    if (n >= 6 && t >= p.fly) { var dk = (1 - eo((t - p.fly) / 2600)) * 0.45; X.globalCompositeOperation = 'screen'; X.fillStyle = rgba('#FFE8B0', dk); X.fillRect(0, 0, AW, 200); X.globalCompositeOperation = 'source-over'; }
    if (tintK > 0) { X.globalCompositeOperation = 'color'; X.fillStyle = rgba(tintCol, tintK); X.fillRect(0, 0, AW, AH); X.globalCompositeOperation = 'source-over'; }
    if (dimK > 0) { X.fillStyle = 'rgba(12,6,24,' + dimK.toFixed(3) + ')'; X.fillRect(0, 0, AW, AH); }

    /* ---- the chest's position */
    var cpos = chestPos(sh, t), cy = cpos.y + bounce;
    /* light on the deck and rays behind the chest */
    var onDeck = cpos.front;
    if (lit && onDeck && !opening) { pool(cpos.x, CBY + bounce, 34 + 40 * L, col, 0.22 + 0.3 * L); rays(cpos.x, cy - 34, col, L, 5 + n, R(18 + 70 * L * L + 20 * flare + (n >= 6 ? 150 * eo((t - stepAtLevel(p, 6)) / Math.max(1, p.open - stepAtLevel(p, 6))) : 0))); }
    if (opening) drawBeam(sh, t, cpos.x, cy);

    /* ---- crew (B) and the captain */
    if (st === 'B') drawCrew(sh, t, bounce);
    drawCaptain(sh, t, bounce);
    if (st === 'B') drawHaulFront(sh, t, col, L);

    /* ---- the chest in front */
    if (onDeck) {
      var lid = opening ? clamp((t - p.open) / Math.max(120, p.O * 0.8), 0, 1) : 0, jx = 0, sq = 0;
      if (t >= p.land && t < p.land + 120 && !opening) sq = R(Math.sin(Math.PI * (t - p.land) / 120) * (2 + r * 0.6));
      if (!inHold && !opening && t > p.climb0 && t < p.climb1 && n > 0) { var wob = (0.4 + n / 6) * (0.5 + flare); jx = R((hash(Math.floor(realOr(t, realT) / 50), 9) - 0.5) * 2 * wob); cy -= R(flare * (2 + n * 0.7)); }
      var cracks = 0, lockGone = opening;
      if (st === 'C') { var tapsDone = p.gates.filter(function (g) { return t >= g + 1; }).length; cracks = Math.min(3, tapsDone); lockGone = tapsDone >= p.N; if (tapsDone > 0 && p.N > 1) cracks = Math.max(cracks, tapsDone >= p.N ? 3 : tapsDone); }
      var glint = 0; if (st === 'C' && cur && cur.waiting) glint = ((realT || 0) % 900) / 600;
      chest(cpos.x, cy, { col: col, L: L, lid: lid, sq: sq, jx: jx, cracks: cracks, lockGone: lockGone, glint: glint, padlock: st === 'C' });
      if (st === 'C' && !lockGone) padlock(cpos.x + jx, cy, col, L, cracks, glint, t, p);
      /* the gap flare spreads sideways past the chest */
      if (lit && !opening) { rect(cpos.x - 35 - 18 * L, cy - 35, 70 + 36 * L, 1, rgba(col, 0.55 * L)); if (flare > 0.3) rect(cpos.x - 35 - 34 * flare, cy - 35, 70 + 68 * flare, 1, rgba('#FFFFFF', 0.6 * flare)); }
    }
    /* landing dust */
    if (st === 'A' || st === 'C') dust(cpos.x, CBY, t - p.land, st === 'A' ? 6 + r * 3 : 4 + r, st === 'A' ? 0.6 + r * 0.25 : 0.5 + r * 0.12, sh.seed);
    if (st === 'B') dust(cpos.x, CBY, t - p.land, 4 + r, 0.5 + r * 0.15, sh.seed);
    /* step flares: sparks from the gap */
    p.steps.forEach(function (s, k) { sparks(cpos.x, cy - 35, t - s, 6 + k * 2, LAD[k + 1].c, sh.seed + k * 31); });
    /* C: the lock breaks */
    if (st === 'C') p.gates.forEach(function (g, k) { sparks(cpos.x, cy - 26, t - g, k === p.N - 1 ? 14 : 8, k === p.N - 1 ? BL : '#FFF4D8', sh.seed + 100 + k, 0.8); strikeStar(cpos.x, cy - 24, t - g, LAD[level(p, g + 41)].c); if (k === p.N - 1) { lockShards(cpos.x, cy - 26, t - g, sh.seed); fallingLock(cpos.x, cy - 30, t - g); } });
    /* the weapon */
    drawWeapon(sh, t, cpos.x, cy);
    /* the opening burst */
    if (opening) { var oa = t - p.open; sparks(cpos.x, cy - 40, oa, 16 + r * 6, col, sh.seed + 7, 1 + r * 0.25); if (oa < 140) { rect(cpos.x - 60 - r * 20, cy - 37, 120 + r * 40, 3, rgba('#FFFFFF', 0.8 * (1 - oa / 140))); } }

    /* ---- calamity: paper and ink (white on black) */
    if (inkK > 0) inkify(inkK, sh, t);
  }
  function realOr(t, rt) { return rt === undefined ? t : rt; }

  function chestPos(sh, t) {
    var p = sh.p, st = sh.style;
    if (st === 'A') { var fall = p.land; if (t < fall) { var u = t / fall; return { x: CX, y: lerp(-70, CBY, u * u), front: true }; } return { x: CX, y: CBY, front: true }; }
    if (st === 'C') { if (t < p.land) { var u3 = t / p.land; return { x: CXC, y: lerp(CBY - 90, CBY, u3 * u3), front: true }; } return { x: CXC, y: CBY, front: true }; }
    /* B: under water until the breach; then up out of the sea, swung over the rail, down on the deck */
    if (t < p.breach) return { x: SEAX, y: SEAY + 40, front: false, under: true };
    var b = (t - p.breach) / p.S;
    if (b < 0.4) { var q = eo(b / 0.4); return { x: SEAX, y: lerp(SEAY + 40, 150, q), front: false, rising: true }; }
    if (b < 0.75) { var q2 = (b - 0.4) / 0.35; return { x: lerp(SEAX, CX, q2), y: lerp(150, 140, Math.sin(Math.PI * q2)) - 14 * Math.sin(Math.PI * q2), front: true }; }
    var q3 = clamp((b - 0.75) / 0.25, 0, 1); return { x: CX, y: lerp(146, CBY, q3 * q3), front: true };
  }

  function drawSeaGlow(sh, t, col, L, hold) {
    var p = sh.p, b = t < p.breach ? 0 : (t - p.breach) / p.S, rise = clamp(t / Math.max(1, p.climb1), 0, 1);
    if (b > 0.6) return;
    var R0 = 16 + 54 * rise * (0.6 + 0.4 * L), fade = b > 0 ? 1 - b / 0.6 : 1;
    /* light shafts up through the water from the chest below */
    for (var sh2 = 0; sh2 < 5; sh2++) { var sx2 = SEAX + (sh2 - 2) * R0 * 0.34, ww = 3 + R0 * 0.08; X.fillStyle = rgba(col, (0.18 + 0.25 * L) * fade); X.fillRect(R(sx2 - ww / 2), 156, R(ww), SEAY - 156 + 20); }
    pool(SEAX, SEAY, R0, col, (0.35 + 0.4 * L) * fade); pool(SEAX, SEAY, R0 * 0.6, col, (0.4 + 0.4 * L) * fade); pool(SEAX, SEAY, R0 * 0.3, '#FFFFFF', 0.5 * L * fade);
    /* ripples: rings that move outward; in the HOLD the water goes still (rings freeze, flat) */
    var tt = hold ? p.climb1 : t;
    for (var k = 0; k < 3; k++) { var ph = ((tt / 700) + k / 3) % 1, rr = R0 + 6 + ph * 30, a = (1 - ph) * 0.6 * fade; if (hold) a = 0.18 * fade; X.fillStyle = rgba(col, a); X.fillRect(R(SEAX - rr), SEAY + (k % 2), R(rr * 0.4), 1); X.fillRect(R(SEAX + rr * 0.6), SEAY + (k % 2), R(rr * 0.4), 1); }
    /* the splash when it breaks the surface */
    var ba = t - p.breach; if (ba >= 0 && ba < 520) { var rr2 = rng(sh.seed + 5), u = ba / 520; for (var i = 0; i < 14 + sh.r * 4; i++) { var vx = (rr2() - 0.5) * 120, vy = -(80 + rr2() * 160 + sh.r * 20), s = ba / 1000, x = SEAX + vx * s, y = SEAY + vy * s + 600 * s * s; if (y > SEAY + 2) continue; rect(x, y, 3, 3, i % 3 ? '#C8F4FF' : col); } rect(SEAX - 40 - 30 * u, SEAY - 1, 80 + 60 * u, 2, rgba('#FFFFFF', 0.7 * (1 - u))); }
  }
  function ropeLine(x0, y0, x1, y1, c, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); X.fillStyle = c; for (var i = 0; i <= n; i++) X.fillRect(R(lerp(x0, x1, i / n)), R(lerp(y0, y1, i / n)), w || 1, w || 1); }
  function haulEnd(sh, t) { var c = chestPos(sh, t); if (c.under) return { x: SEAX, y: SEAY + 6 }; return { x: c.x, y: c.y - 56 }; }
  function drawHaulBehind(sh, t, col, L) {
    var p = sh.p, c = chestPos(sh, t);
    if (c.front && t > p.land) return;
    var e = haulEnd(sh, t), rc = c.under ? rgba(col, 0.5 + 0.5 * L) : '#C9A87C';
    if (!c.front) { ropeLine(BOOM[0] - 1, BOOM[1], e.x - 1, e.y, '#8C6B4A', 2); ropeLine(BOOM[0] + 1, BOOM[1], e.x + 1, e.y, c.under ? rc : '#C9A87C', 2); }
    if (c.rising) { X.save(); X.beginPath(); X.rect(0, 0, AW, SEAY + 2); X.clip(); pool(c.x, c.y - 30, 40, col, 0.3); chest(c.x, c.y, { col: col, L: L }); X.restore(); }
  }
  function drawHaulFront(sh, t, col, L) {
    var p = sh.p, c = chestPos(sh, t), e = haulEnd(sh, t);
    var glow = t < p.breach ? L : 0.3;
    /* the hauling line from the tackle on the boom down to the crew's hands; it glows with the light below */
    var hx = CREW[1][0] + 10, hy = FEET - 30;
    ropeLine(BOOM[0], BOOM[1], hx, hy, '#8C6B4A', 2); ropeLine(BOOM[0], BOOM[1] + 1, hx, hy + 1, rgba(col, 0.35 + 0.6 * glow));
    ropeLine(hx, hy, CREW[0][0] + 10, hy + 2, '#8C6B4A');
    rect(BOOM[0] - 3, BOOM[1] - 2, 6, 6, INK); rect(BOOM[0] - 2, BOOM[1] - 1, 4, 4, IR);
    if (c.front && t < p.land) { ropeLine(BOOM[0], BOOM[1] + 3, e.x, e.y, '#C9A87C'); }
  }
  function drawCrew(sh, t, bounce) {
    var p = sh.p, pulling = t < p.breach + p.S * 0.75, still = t >= p.climb1 && t < p.breach;
    CREW.forEach(function (c, i) { var h = crew[i]; if (!h) return; var tick = pulling ? (still ? 0 : Math.floor(t / 260 + i) % 2) : 0, an = pulling ? 'crouch' : 'idle';
      if (!pulling) tick = Math.floor(t / 100) % PEOPLE.len(h, 'idle');
      PEOPLE.draw(X, h, c[0] - (pulling && !still ? (tick ? 2 : 0) : 0), FEET + bounce, { size: 'stage', anim: an, tick: tick, noWeapon: true }); });
  }
  function pose(sh, t) {
    var p = sh.p;
    if (sh.style === 'C' && t < p.hand) { var ga = -1e9; p.gates.forEach(function (g) { if (t >= g) ga = g; }); var dl = t - ga;
      if (dl < 260) return { anim: 'flurry_c', tick: Math.min(PEOPLE.len(me, 'flurry_c') - 1, Math.floor((dl + 60) / 100)) };
      if (cur && cur.waiting) return { anim: 'crouch', tick: 0 }; }
    if (t < p.hand) return { anim: 'idle', tick: Math.floor(t / 100) % Math.max(1, PEOPLE.len(me, 'idle')) };
    var vl = Math.max(1, PEOPLE.len(me, 'victory')); return { anim: 'victory', tick: Math.min(vl - 1, Math.floor((t - p.hand) / 100)) };
  }
  function drawCaptain(sh, t, bounce) { var ps = pose(sh, t); PEOPLE.draw(X, me, CAPX, FEET + bounce, { size: 'stage', anim: ps.anim, tick: ps.tick, noWeapon: true }); }

  function drawBeam(sh, t, x, by) {
    var p = sh.p, r = sh.r, col = LAD[r].c, a = t - p.open, after = t - p.hand, fade = after > 0 ? 1 - clamp(after / 700, 0, 1) : 1, grow = eo(a / Math.max(120, p.O));
    if (fade <= 0) return; var top = r >= 4 ? 0 : by - 34 - (60 + 30 * r) * grow, bw = (18 + 7 * r) * grow;
    for (var y = R(top); y < by - 34; y++) { var q = (by - 34 - y) / Math.max(1, by - 34 - top), w = bw * (0.7 + 0.9 * q);
      X.fillStyle = rgba(col, 0.28 * fade); X.fillRect(R(x - w), y, R(2 * w), 1); X.fillStyle = rgba(col, 0.5 * fade); X.fillRect(R(x - w * 0.55), y, R(w * 1.1), 1); X.fillStyle = rgba('#FFFFFF', 0.75 * fade); X.fillRect(R(x - w * 0.18), y, R(Math.max(1, w * 0.36)), 1); }
    pool(x, CBY, 60 + 14 * r, col, 0.35 * fade);
  }

  /* style C: a big iron padlock on the hasp; every crack is a line of the light inside */
  function padlock(cx, by, col, L, cracks, glint, t, p) {
    var ga = -1e9; p.gates.forEach(function (g) { if (t >= g) ga = g; }); var sw = t - ga < 400 ? R(Math.sin((t - ga) / 40) * 4 * (1 - (t - ga) / 400)) : 0;
    var x = R(cx - 11 + sw), y = by - 34 - 2;   // the shackle hangs from the lid's edge
    rect(x + 4, y - 6, 14, 3, INK); rect(x + 4, y - 6, 3, 10, INK); rect(x + 15, y - 6, 3, 10, INK); rect(x + 5, y - 5, 12, 1, IL); rect(x + 5, y - 5, 1, 8, IL); rect(x + 16, y - 5, 1, 8, IR);
    rect(x, y + 3, 22, 20, INK); rect(x + 1, y + 4, 20, 18, IR); rect(x + 1, y + 4, 20, 2, IL); rect(x + 1, y + 4, 2, 18, IL); rect(x + 1, y + 19, 20, 3, ID);
    rect(x + 3, y + 7, 16, 1, BR); rect(x + 3, y + 17, 16, 1, BR);
    var kc = L > 0 ? col : INK; rect(x + 9, y + 9, 4, 4, INK); rect(x + 10, y + 13, 2, 4, INK); if (L > 0) { rect(x + 10, y + 10, 2, 2, kc); rect(x + 10, y + 13, 2, 3, kc); }
    if (glint) { var gx = x + 1 + R(glint * 22); if (gx < x + 20) rect(gx, y + 4, 2, 18, '#E8EEF8'); }
    var lc = L > 0 ? col : INK, wc = L > 0.5 ? '#FFFFFF' : lc;
    if (cracks >= 1) { [[4, 5], [5, 7], [4, 9], [6, 11], [5, 13], [7, 15]].forEach(function (q) { rect(x + q[0], y + 3 + q[1], 2, 2, lc); }); rect(x + 5, y + 10, 1, 4, wc); }
    if (cracks >= 2) { [[16, 5], [15, 7], [17, 9], [15, 11], [16, 13], [14, 15], [15, 17]].forEach(function (q) { rect(x + q[0], y + 3 + q[1], 2, 2, lc); }); rect(x + 16, y + 10, 1, 5, wc); }
    if (cracks >= 3) { rect(x + 2, y + 14, 18, 2, lc); rect(x + 4, y + 14, 14, 1, wc); }
    if (L > 0 && cracks > 0) { X.fillStyle = rgba(col, 0.25 * L); X.fillRect(x - 4, y, 30, 26); }
  }
  function strikeStar(x, y, age, col) { if (age < 0 || age > 220) return; var s = age < 60 ? 1 : 1 - (age - 60) / 160, L1 = R(16 * s), L2 = R(8 * s);
    rect(x - L1, y - 1, 2 * L1, 3, '#FFFFFF'); rect(x - 1, y - L1, 3, 2 * L1, '#FFFFFF'); rect(x - L2, y - L2, 3, 3, col); rect(x + L2 - 2, y - L2, 3, 3, col); rect(x - L2, y + L2 - 2, 3, 3, col); rect(x + L2 - 2, y + L2 - 2, 3, 3, col); }
  function fallingLock(x, y, age) { if (age < 0 || age > 900) return; var s = age / 1000, px = x + 30 + 50 * Math.min(s, 0.6) - 11, py = Math.min(CBY - 20, y - 90 * s + 800 * s * s); if (age > 600 && (Math.floor(age / 60) & 1)) return; rect(px, py, 22, 20, INK); rect(px + 1, py + 1, 20, 18, IR); rect(px + 1, py + 1, 20, 2, IL); }
  function lockShards(x, y, age, seed) { if (age < 0 || age > 600) return; var rr = rng(seed + 77), s = age / 1000; for (var i = 0; i < 6; i++) { var vx = (rr() - 0.5) * 160, vy = -60 - rr() * 100, px = x + vx * s, py = y + vy * s + 500 * s * s; rect(px, py, 3, 3, INK); rect(px, py, 2, 2, i % 2 ? BR : BL); } }

  /* the weapon: out of the chest, a spinning arc, into the captain's hand */
  function drawWeapon(sh, t, cx, cy) {
    var p = sh.p, def = sh.def; if (!def || t < p.fly) return; var s = STATE_S[sh.wid] || 0;
    var ps = pose(sh, Math.max(t, p.hand)), h = hand(ps.anim, ps.tick), hx = CAPX + h.dx, hy = FEET + h.dy, endAng = h.ang;
    if (t < p.hand) { var u = (t - p.fly) / (p.hand - p.fly), q = eo(u), x = lerp(cx, hx, q), y = lerp(cy - 50, hy, q) - Math.sin(Math.PI * u) * (40 + sh.r * 10), ang = endAng + (1 - q) * 720;
      M4.drawW(X, def, x, y, ang, s, 0);
      for (var k = 1; k <= 3; k++) { var u2 = Math.max(0, u - k * 0.05), q2 = eo(u2); rect(lerp(cx, hx, q2) - 1, lerp(cy - 50, hy, q2) - Math.sin(Math.PI * u2) * (40 + sh.r * 10) - 1, 3, 3, rgba(LAD[sh.r].c, 0.7 - k * 0.18)); }
      return; }
    M4.drawW(X, def, hx, hy, endAng, s, 0);
    var a = t - p.hand; if (a < 300) sparks(hx, hy - 10, a, 10 + sh.r * 3, LAD[sh.r].c, sh.seed + 55, 0.8);
    if (sh.r >= 5 && a >= 0 && a < 700) { var rr = eo(a / 700) * (sh.r >= 6 ? 150 : 100), al = 1 - a / 700, rc = sh.r >= 6 ? '#FFFFFF' : LAD[5].c; X.fillStyle = rgba(rc, 0.9 * al);
      for (var q = 0; q < 160; q++) { var an = q / 160 * 6.283; X.fillRect(R(CAPX + Math.cos(an) * rr), R(FEET + Math.sin(an) * rr * 0.28), 2, 2); } }
  }

  /* paper and ink, white on black: an edge becomes white, everything else ink black; the light stays white */
  var INKC = document.createElement('canvas'); INKC.width = AW; INKC.height = AH; var IX = INKC.getContext('2d');
  function inkify(k, sh, t) {
    var im = X.getImageData(0, 0, AW, AH), d = im.data, o = IX.createImageData(AW, AH), od = o.data, lum = new Float32Array(AW * AH), i;
    for (i = 0; i < AW * AH; i++) lum[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) { i = y * AW + x; var l = lum[i], e = 0;
      if (x < AW - 1 && Math.abs(l - lum[i + 1]) > 26) e = 1; if (y < AH - 1 && Math.abs(l - lum[i + AW]) > 26) e = 1; if (l > 225) e = 1;
      var v = e ? 244 : 8, j = i * 4; od[j] = v; od[j + 1] = e ? 238 : 6; od[j + 2] = e ? 226 : 14; od[j + 3] = 255; }
    IX.putImageData(o, 0, 0); X.globalAlpha = k; X.drawImage(INKC, 0, 0); X.globalAlpha = 1;
  }

  /* ------------------------------------------------ the stamp (screen resolution) */
  function stamp(sh, t) {
    var p = sh.p, a = t - p.stamp; if (a < 0) return; var rk = LAD[sh.r], band = sh.r === 1 ? LAD[1] : rk, cal = sh.r === 6;
    var pop = a < 160 ? 1 + 0.18 * (1 - eo(a / 160)) : 1, x = 640, y = 40, w = 590, h = 400;
    V.save(); V.translate(x + w / 2, y + h / 2); V.scale(pop, pop); V.translate(-w / 2, -h / 2);
    V.fillStyle = '#05030A'; V.fillRect(-6, -6, w + 12, h + 12); V.fillStyle = cal ? '#06040C' : '#161230'; V.fillRect(0, 0, w, h);
    V.fillStyle = band.c; V.fillRect(0, 0, w, 6); V.fillRect(0, h - 6, w, 6); V.fillRect(0, 0, 6, h); V.fillRect(w - 6, 0, 6, h);
    V.fillStyle = band.c; V.fillRect(6, 6, w - 12, 50); V.fillStyle = cal ? '#140C1C' : '#140C1C'; V.font = '44px "Jersey 25"'; V.textAlign = 'center'; V.textBaseline = 'middle'; V.fillText(band.n, w / 2, 32);
    /* the weapon, big (rasterised natively at this size: same pixel grid) */
    var def = sh.def, big = BIG[sh.wid]; if (!big && def) { big = {}; for (var q in def) big[q] = def[q]; big.id = def.id + '_stamp'; big.k = clamp(105 / (def.lenAt ? def.lenAt(1) : def.len), 1.2, 4.2); BIG[sh.wid] = big; }
    if (big) { var AN = 52, rs = M4.raster(big, AN, STATE_S[sh.wid] || 0, 0, false), cxw = w / 2, cyw = 165, L2 = (def.lenAt ? def.lenAt(STATE_S[sh.wid] || 0) : def.len) * big.k, sa = Math.sin(AN * Math.PI / 180), ca = Math.cos(AN * Math.PI / 180);
      var gx = cxw - L2 * sa, gy = cyw + L2 * ca; V.imageSmoothingEnabled = false;
      V.fillStyle = rgba(band.c, 0.22); V.fillRect(40, cyw - 3, w - 80, 6);
      V.drawImage(rs.c, 0, 0, rs.c.width, rs.c.height, R(gx) - rs.ox * 2, R(gy) - rs.oy * 2, rs.c.width * 2, rs.c.height * 2); }
    V.fillStyle = '#05030A'; V.font = '52px "Jersey 25"'; V.fillText(NAMES[sh.wid] || sh.wid, w / 2 + 3, 290 + 3); V.fillStyle = cal ? '#FFFFFF' : '#FFE9B0'; V.fillText(NAMES[sh.wid] || sh.wid, w / 2, 290);
    V.font = '44px "Jersey 25"'; V.fillStyle = band.c; V.textAlign = 'right'; V.fillText(sh.grade + ' ' + sh.roll, w / 2 - 20, 345); V.textAlign = 'left'; V.fillStyle = '#C9C2DE'; V.fillText('#' + sh.serial, w / 2 + 20, 345);
    V.font = '22px "Jersey 25"'; V.fillStyle = '#8A84A6'; V.textAlign = 'right'; V.fillText('sample numbers', w - 16, h - 22);
    V.restore();
  }
  var BIG = {};

  /* ------------------------------------------------ live loop */
  var seen = {}, style = 'A', last = 0, seedN = 1, measured = [];
  function shakeOf(sh, t) {
    var p = sh.p, m = SHAKE[sh.r]; if (!m) return [0, 0]; var n = level(p, t), a = 0;
    if (t >= p.land && t < p.land + 220) a = Math.max(a, m * 0.8 * (1 - (t - p.land) / 220));
    if (t > p.climb0 && t < p.climb1) a = Math.max(a, m * 0.45 * n / 6 + m * 0.5 * Math.exp(-Math.max(0, t - lastStepAt(p, t)) / 160));
    if (t >= p.open && t < p.open + 500) a = Math.max(a, m * (1 - (t - p.open) / 500));
    var b = Math.floor(t / 40); return [R((hash(b, 1) - 0.5) * 2 * a), R((hash(b, 2) - 0.5) * 2 * a)];
  }
  function blit(sh, t) {
    var s = sh ? shakeOf(sh, t) : [0, 0]; V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.fillStyle = '#05030A'; V.fillRect(0, 0, 1280, 720);
    V.drawImage(art, 0, 0, AW, AH, s[0] - 8, s[1] - 8, 1296, 736);   // 8 px of bleed so a shake never shows an edge
    if (sh) stamp(sh, t);
  }
  function start(st, r, seed, wid) {
    seedN = seed === undefined ? (seedN * 1103515245 + 12345) >>> 0 : seed; cur = newShow(st, r, seedN % 100000, wid);
    cur.t0 = performance.now(); cur.virt = 0; cur.waited = 0; cur.gate = 0; cur.waiting = false; cur.waitT = 0; cur.handReal = null;
    document.querySelectorAll('#bar .r').forEach(function (b) { b.classList.toggle('on', +b.dataset.r === r); });
  }
  function tick(now) {
    requestAnimationFrame(tick); if (!ready) return; var dt = last ? Math.min(50, now - last) : 16; last = now;
    if (!cur) { idleFrame(now); return; }
    var p = cur.p;
    if (cur.waiting) { cur.waitT += dt; if (cur.waitT > 2600) tapLock(); }
    else { var nv = cur.virt + dt; if (cur.style === 'C' && cur.gate < p.gates.length && nv >= p.gates[cur.gate]) { nv = p.gates[cur.gate]; cur.waiting = true; cur.waitT = 0; } cur.virt = nv; }
    if (cur.virt >= p.hand && cur.handReal === null) { cur.handReal = now - cur.t0; seen[cur.r] = true; measured.push({ style: cur.style, r: cur.r, ms: Math.round(cur.handReal), waited: Math.round(cur.waited) }); }
    if (cur.waiting) cur.waited += dt;
    render(cur, cur.virt, now); blit(cur, cur.virt);
  }
  function idleFrame(now) { /* before the first show: the deck, the captain, a closed chest */
    var sh = newShow('A', 0, 1); sh.p.lightAt = 1e9; render(sh, sh.p.climb0 + 1, now); blit(null, 0); }
  function tapLock() { if (!cur || !cur.waiting) return false; cur.waiting = false; cur.gate++; cur.virt += 0.5; return true; }
  function skip() { if (!cur || !seen[cur.r] || cur.virt >= cur.p.hand) return false; cur.virt = cur.p.hand; cur.waiting = false; cur.gate = cur.p.gates.length; return true; }

  view.addEventListener('pointerdown', function (e) {
    if (!cur) return; var b = view.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * AW, y = (e.clientY - b.top) / b.height * AH;
    var onChest = Math.abs(x - (cur.style === 'C' ? CXC : CX)) < 45 && y > CBY - 70 && y < CBY + 6;
    if (cur.style === 'C' && cur.waiting && onChest) { tapLock(); return; }
    skip();
  });
  document.querySelectorAll('#bar .st').forEach(function (b) { b.addEventListener('click', function () { style = b.dataset.s; document.querySelectorAll('#bar .st').forEach(function (o) { o.classList.toggle('on', o === b); }); if (cur) start(style, cur.r); }); });
  document.querySelectorAll('#bar .r').forEach(function (b) { b.addEventListener('click', function () { start(style, +b.dataset.r); }); });
  function rollR() { var x = Math.random() * 100, acc = 0; for (var i = 0; i < 7; i++) { acc += ODDS[i]; if (x < acc) return i; } return 0; }
  var oddsEl = document.getElementById('odds'); oddsEl.innerHTML = LAD.map(function (l, i) { return '<div><span style="color:' + l.c + '">' + l.n + '</span><span>' + ODDS[i] + '%</span></div>'; }).join('');
  var rollB = document.getElementById('roll');
  rollB.addEventListener('pointerdown', function () { oddsEl.classList.add('show'); });
  rollB.addEventListener('pointerup', function () { setTimeout(function () { oddsEl.classList.remove('show'); }, 900); });
  rollB.addEventListener('click', function () { start(style, rollR()); });

  /* ------------------------------------------------ boot */
  PEOPLE.ready(function () {
    me = PEOPLE.avatar(); crew = CREW.map(function (c) { return PEOPLE.crewmate(c[1]); });
    var n = 0; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = IMG[k]; if (im.complete) n++; else im.onload = function () { if (++n === 4) go(); }; }); if (n === 4) go();
    function go() { (document.fonts ? document.fonts.load('22px "Jersey 25"') : Promise.resolve()).then(function () { ready = true; setTimeout(function () { if (!cur) start('A', 2); }, 400); }); }
  });
  requestAnimationFrame(tick);

  /* ------------------------------------------------ test hooks (strips and checks) */
  window.CHEST = {
    LAD: LAD, ODDS: ODDS, SHOW: SHOW, plan: plan, seen: seen, measured: measured, errors: function () { return ERR.slice(); }, ready: function () { return ready; },
    play: function (st, r, seed, wid) { style = st; start(st, r, seed, wid); return cur.p; },
    state: function () { return cur ? { virt: cur.virt, waiting: cur.waiting, gate: cur.gate, hand: cur.p.hand, handReal: cur.handReal, wid: cur.wid } : null; },
    tap: tapLock, skip: skip, stop: function () { cur = null; },
    /* a still at virtual ms (taps assumed at their gates) */
    frame: function (st, r, seed, ms, wid) { var sh = newShow(st, r, seed, wid); document.querySelectorAll('#bar .r').forEach(function (b) { b.classList.toggle('on', +b.dataset.r === r); }); document.querySelectorAll('#bar .st').forEach(function (b) { b.classList.toggle('on', b.dataset.s === st); }); var p = sh.p; cur = null; ready = false; render(sh, ms, ms); blit(sh, ms); return { hand: p.hand, wid: sh.wid }; },
    resume: function () { ready = true; }
  };
})();
