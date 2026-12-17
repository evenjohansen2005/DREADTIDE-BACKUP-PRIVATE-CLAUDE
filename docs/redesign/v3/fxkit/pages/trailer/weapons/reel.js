/* DREADTIDE: THE WEAPON REEL (brief 203, JOB C). Written 2026-12-16 by Opus 5.5 (builder C).
   49 weapons from the shelf (m4-weapons 31, army w1 9, army w2 7, m6-rewards 2), baked once to 1-px-per-art-px PNGs in art/ (bake.js / bake6.js),
   shown one at a time on a rarity burst like a slot machine reel: 0.52 s per weapon accelerating to 0.08 s (a blur of blades), a short
   near-miss slow-down on the top calamities, then THE GREAT WAVE slams in.
   ONE PIXEL SIZE PER FRAME: every frame is drawn on an art canvas (screen / P) and scaled up by the whole number P with nearest neighbour;
   only the Jersey 25 words are drawn at screen resolution. P = 15 (vertical) / 10 (16:9) in the reel, 18 / 12 after the slam (a cut on the flash frame).
   ?t=<ms> renders that exact frame (deterministic). ?h=1 = 16:9 1280x720; default = native 9:16 1080x1920. REEL.seek(T) for film.js. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), HZ = Q.has('h') && Q.get('h') !== '0';
  var L = HZ ? {
    SW: 1280, SH: 720, P: 10, PF: 12, wx: 400, wy: 360, wyF: 360, wxF: 400,
    tx: 880, hookY: 96, hookS: 62, cntY: 168, cntS: 44, rarY: 330, rarS: 80, nameY: 440, nameS: 104, nameW: 600,
    fRarY: 190, fRarS: 96, fNameY: 315, fNameS: 128, fNameW: 640, fQY: 445, fQS: 62, fEndY: 525, fEndS: 66
  } : {
    SW: 1080, SH: 1920, P: 17, PF: 19, wx: 540, wy: 890, wyF: 880, wxF: 540,
    tx: 540, hookY: 240, hookS: 92, cntY: 322, cntS: 56, rarY: 1440, rarS: 96, nameY: 1540, nameS: 124, nameW: 960,
    fRarY: 255, fRarS: 120, fNameY: 1500, fNameS: 150, fNameW: 1000, fQY: 255, fQS: 92, fEndY: 255, fEndS: 92
  };
  var cv = document.getElementById('c'); cv.width = L.SW; cv.height = L.SH; var C = cv.getContext('2d');
  var art = document.createElement('canvas'), X = art.getContext('2d');

  var RAR = {
    common: { c: '#C8D0DC', w: 'COMMON' }, uncommon: { c: '#5CE06A', w: 'UNCOMMON' }, rare: { c: '#4AA0FF', w: 'RARE' }, epic: { c: '#B060FF', w: 'EPIC' },
    legendary: { c: '#FFD23C', w: 'LEGENDARY' }, mythical: { c: '#FF2E63', w: 'MYTHICAL' }, calamity: { c: '#19D3C5', w: 'CALAMITY' }
  };
  var NAVY = '#0B1026', TEAL = '#19D3C5', FOAM = '#E8FFF9', INK = '#0A1226';
  /* the reel, rarities climbing; the last entry is the one it stops on */
  var LIST = [
    ['w1/common', 'BILGE CUTLASS', 'common'], ['m4/cleaver', 'GALLEY CLEAVER', 'common'], ['m4/belaypin', 'BELAYING PIN', 'common'], ['w2/common', "DECKHAND'S HOOK", 'common'],
    ['m4/rustcut', 'RUSTED CUTLASS', 'common'], ['m4/oar', "SHIP'S OAR", 'common'], ['m4/mop', 'DECK MOP', 'common'], ['m4/boathook', 'BOAT HOOK', 'common'],
    ['w2/uncommon', 'SEA-GLASS MACHETE', 'uncommon'], ['w1/uncommon', 'BEARDED AXE', 'uncommon'],
    ['w1/rare', "WHALER'S HARPOON", 'rare'], ['m4/tideglass', 'TIDE-GLASS SABRE', 'rare'], ['m4/coral', 'CORAL CLUB', 'rare'], ['w2/rare', 'NARWHAL RAPIER', 'rare'],
    ['m4/spyglass', 'SPYGLASS BLADE', 'rare'], ['m4/boardaxe', 'BOARDING AXE', 'rare'], ['m4/compass', 'COMPASS RAPIER', 'rare'],
    ['w1/epic', 'DROWNED ANCHOR', 'epic'], ['m4/fanfold', 'FANFOLD CUTLASS', 'epic'], ['m4/clamshell', 'CLAMSHELL BLADE', 'epic'], ['w2/epic', 'BROADSIDE MAUL', 'epic'],
    ['m4/lodestone', 'LODESTONE MAUL', 'epic'], ['m4/piston', 'POWDER-PISTON SWORD', 'epic'], ['m4/skysail', 'SKYSAIL GLAIVE', 'epic'], ['m4/quill', 'INK QUILL', 'epic'],
    ['w2/legendary', 'NOONBLADE', 'legendary'], ['m4/helm', 'HELM DISC', 'legendary'], ['m4/belltoll', 'BELLTOLL HAMMER', 'legendary'], ['w1/legendary', "HELMSMAN'S GREATSWORD", 'legendary'],
    ['m4/starglass', 'STARGLASS SABRE', 'legendary'], ['m4/figurehead', 'FIGUREHEAD SPEAR', 'legendary'], ['m4/hourglass', 'HOURGLASS DIRK', 'legendary'], ['m4/lighthouse', 'LIGHTHOUSE LANCE', 'legendary'],
    ['m4/aurora', 'AURORA GLAIVE', 'mythical'], ['m6/blade', 'DAWNSPLITTER', 'mythical'], ['m4/watcher', 'WATCHING BLADE', 'mythical'], ['w2/mythical', "KRAKEN'S OATH", 'mythical'],
    ['m4/starforge', 'STARFORGE BLADE', 'mythical'], ['m6/trident', 'UNDERTOW TRIDENT', 'mythical'], ['m4/shadowspear', 'SHADOW SPEAR', 'mythical'], ['w1/mythical-b', 'BLOOD-TIDE TRIDENT', 'mythical'],
    ['w1/mythical', "KRAKEN'S FANG", 'mythical'],
    ['m4/mimic', 'THE MIMIC CHEST', 'calamity'], ['m4/whale', 'THE WHALE', 'calamity'], ['m4/mainmast', 'THE MAINMAST', 'calamity'], ['m4/worldanchor', 'THE WORLD ANCHOR', 'calamity'],
    ['w1/calamity-b', "LEVIATHAN'S SPINE", 'calamity'], ['w1/calamity', 'THE MAELSTROM EDGE', 'calamity'],
    ['w2/calamity', 'THE GREAT WAVE', 'calamity']
  ];
  var N = LIST.length, FIN = N - 1;
  /* timing: 520 ms per weapon x 0.87 each tick down to 80 ms; the last four before the stop slow down again (the near miss); then the slam */
  var TICKS = [], t = 0, DEC = [130, 200, 300, 460];
  for (var i = 0; i < FIN; i++) { var d = i >= FIN - 4 ? DEC[i - (FIN - 4)] : Math.max(80, Math.round(520 * Math.pow(0.87, i))); TICKS.push({ i: i, t0: t, d: d }); t += d; }
  var SLAM = t, DROP = 110, HIT = SLAM + DROP, END = HIT + 4300;

  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(a, b, k) { var A = hex(a), B = hex(b); return '#' + A.map(function (v, j) { var n = Math.round(v * (1 - k) + B[j] * k); return (n < 16 ? '0' : '') + n.toString(16); }).join(''); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------------- sprites: image + a solid silhouette per rarity colour (for the smear) */
  var IMG = {}, SIL = {}, MASK = {};
  function load(cb) { var left = N; LIST.forEach(function (w) { var im = new Image(); im.onload = function () { IMG[w[0]] = im; prep(w); if (--left === 0) cb(); }; im.onerror = function () { console.error('missing ' + w[0]); if (--left === 0) cb(); }; im.src = 'art/' + w[0] + '.png'; }); }
  function prep(w) { var im = IMG[w[0]], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var g = c.getContext('2d'); g.drawImage(im, 0, 0);
    var d = g.getImageData(0, 0, c.width, c.height); MASK[w[0]] = d; var r = RAR[w[2]].c, s = {};
    [['a', mix(r, '#FFFFFF', 0.35)], ['b', r], ['k', mix(r, '#000000', 0.45)]].forEach(function (q) { var c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; var g2 = c2.getContext('2d'); g2.drawImage(im, 0, 0); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = q[1]; g2.fillRect(0, 0, c.width, c.height); s[q[0]] = c2; });
    SIL[w[0]] = s; }

  /* ---------------- art-canvas painters (everything here is in art px; whole pixels only) */
  var AW, AH, P;
  var M = 3; function setP(p) { P = p; AW = Math.ceil(L.SW / p) + 2 * M; AH = Math.ceil(L.SH / p) + 2 * M; if (art.width !== AW || art.height !== AH) { art.width = AW; art.height = AH; } }
  function rays(cx, cy, n, rot, colA, colB, r0) { // flat wedges, rasterised per art pixel
    var im = X.getImageData(0, 0, AW, AH), d = im.data, A = hex(colA), B = colB ? hex(colB) : null;
    for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy, rr = Math.sqrt(dx * dx + dy * dy); if (rr < (r0 || 0)) continue;
      var a = (Math.atan2(dy, dx) / (2 * Math.PI) + 1 + rot) % 1, k = Math.floor(a * n * 2); var o = (y * AW + x) * 4;
      if (k % 2 === 0) { d[o] = A[0]; d[o + 1] = A[1]; d[o + 2] = A[2]; } else if (B) { d[o] = B[0]; d[o + 1] = B[1]; d[o + 2] = B[2]; } }
    X.putImageData(im, 0, 0); }
  function speedLines(T, rk) { var c = mix(RAR[rk].c, '#FFFFFF', 0.25); X.fillStyle = c;   // falling streaks in the blur phase (1 art px wide, solid)
    for (var k = 0; k < 18; k++) { var x = Math.floor(hash(k * 3.1) * AW), len = 8 + Math.floor(hash(k + 5) * 22), v = 0.18 + hash(k + 11) * 0.2, y = Math.floor((T * v + hash(k + 2) * 400) % (AH + len)) - len;
      X.fillRect(x, y, 1, len); } }
  function disc(cx, cy, r, col) { X.fillStyle = col; for (var dy = -r; dy <= r; dy++) { var w = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy))); X.fillRect(Math.round(cx) - w, Math.round(cy) + dy, 2 * w + 1, 1); } }
  function ring(cx, cy, r, th, col) { var im = X.getImageData(0, 0, AW, AH), d = im.data, c = hex(col); for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) { var rr = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (rr >= r - th && rr < r) { var o = (y * AW + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; } } X.putImageData(im, 0, 0); }
  function sprite(key, cx, cy, img) { var im = img || IMG[key]; if (!im) return; X.drawImage(im, Math.round(cx - im.width / 2), Math.round(cy - im.height / 2)); }

  /* the burst behind a reel weapon */
  function burst(rk, tt, pop, cx, cy) { var c = RAR[rk].c, base = rk === 'calamity' ? NAVY : mix(c, '#07060E', 0.86);
    X.fillStyle = base; X.fillRect(0, 0, AW, AH);
    rays(cx, cy, 10, tt * 0.00006, mix(c, base, 0.7 - pop * 0.15));
    var R0 = 30 + Math.round(pop * 4);
    disc(cx, cy, R0, mix(c, base, 0.7 - pop * 0.2)); disc(cx, cy, R0 - 7, mix(c, base, 0.6 - pop * 0.2)); disc(cx, cy, R0 - 14, mix(c, base, 0.5 - pop * 0.2));
    if (rk === 'calamity') { disc(cx, cy, R0 - 21, mix(TEAL, base, 0.3)); } }

  /* ---------------- words (screen resolution, Jersey 25, 4+ px dark outline, solid drop) */
  function word(s, x, y, size, fill, o) { o = o || {}; C.save(); C.font = size + "px 'Jersey 25'"; C.textAlign = o.al || 'center'; C.textBaseline = 'middle';
    var w = C.measureText(s).width; if (o.maxW && w > o.maxW) { size = Math.floor(size * o.maxW / w); C.font = size + "px 'Jersey 25'"; }
    C.translate(x, y); if (o.k && o.k !== 1) C.scale(o.k, o.k); if (o.alpha !== undefined) C.globalAlpha = o.alpha;
    var lw = Math.max(8, Math.round(size * 0.13)); C.lineJoin = 'round'; C.lineWidth = lw; C.strokeStyle = INK;
    C.strokeText(s, 0, Math.round(size * 0.07)); C.fillStyle = INK; C.fillText(s, 0, Math.round(size * 0.07));
    C.strokeText(s, 0, 0);
    if (o.grad) { var g = C.createLinearGradient(0, -size * 0.35, 0, size * 0.35); o.grad.forEach(function (q) { g.addColorStop(q[0], q[1]); }); C.fillStyle = g; } else C.fillStyle = fill;
    C.fillText(s, 0, 0); C.restore(); }
  function stamp(age, dur) { if (age < 0) return 0; return age < dur ? 1 + 0.3 * (1 - eo(age / dur)) : 1; }

  /* ---------------- one frame */
  function render(T) {
    T = clamp(T, 0, END);
    if (T < SLAM) reelFrame(T); else slamFrame(T - SLAM);
  }
  function tickAt(T) { var k = 0; while (k < TICKS.length - 1 && TICKS[k + 1].t0 <= T) k++; return TICKS[k]; }

  function reelFrame(T) {
    setP(L.P); var tk = tickAt(T), w = LIST[tk.i], loc = T - tk.t0, rk = w[2], prev = tk.i > 0 ? LIST[tk.i - 1] : null;
    var cx = Math.round(L.wx / P) + M, cy = Math.round(L.wy / P) + M, CELL = Math.round(76 * 15 / P * (HZ ? 0.85 : 1));
    var sd = tk.i === 0 ? 0 : Math.min(110, tk.d * 0.5), e = sd ? eo(loc / sd) : 1, off = Math.round((1 - e) * -CELL), moving = e < 1;
    var landAge = loc - sd, pop = landAge >= 0 && landAge < 90 ? 1 - landAge / 90 : 0;
    burst(rk, T, pop, cx, cy);
    if (tk.d <= 140) speedLines(T, rk);
    var bump = (landAge >= 0 && landAge < 70 && tk.d >= 150) ? 1 : 0;   // a 1-art-px landing bump on the slow ticks
    if (moving && prev) { var po = off + CELL; drawSmear(prev[0], cx, cy + po, 1); sprite(prev[0], cx, cy + po); }
    if (moving) drawSmear(w[0], cx, cy + off, 1);
    sprite(w[0], cx, cy + off + bump);
    /* a rarity change gets one coloured flash frame (never white; at most ~1 per 0.6 s) */
    var newR = prev && prev[2] !== rk && loc >= sd && loc < sd + 34;
    if (newR) { X.fillStyle = mix(RAR[rk].c, '#000000', 0.15); X.globalAlpha = 0.55; X.fillRect(0, 0, AW, AH); X.globalAlpha = 1; sprite(w[0], cx, cy + bump); }
    var sh = (newR || (pop > 0.5 && tk.d >= 200)) ? 1 : 0;
    blit(sh ? 0 : 0, sh ? P : 0);
    /* words */
    var rAge = loc - sd; var firstOfR = !prev || prev[2] !== rk;
    word('WAIT FOR THE LAST ONE...', L.tx, L.hookY, L.hookS, '#FFFFFF', { maxW: HZ ? 700 : 1000 });
    word((tk.i + 1 < 10 ? '0' : '') + (tk.i + 1) + ' / ' + N + ' WEAPONS', L.tx, L.cntY, L.cntS, '#C8D0DC');
    if (!moving || tk.d < 150) {
      word(RAR[rk].w, L.tx, L.rarY, L.rarS, RAR[rk].c, { k: firstOfR && tk.i > 0 ? stamp(rAge, 120) : 1, grad: rk === 'calamity' ? [[0, FOAM], [0.5, TEAL], [1, '#0E7C8A']] : null });
      word(w[1], L.tx, L.nameY, L.nameS, '#FFFFFF', { maxW: L.nameW, k: tk.d >= 200 && tk.i > 0 ? stamp(rAge, 90) : 1 });
    }
  }
  function drawSmear(key, cx, cy, dir) { var s = SIL[key]; if (!s) return; var im = s.b; // trailing copies above the falling weapon
    X.drawImage(s.k, Math.round(cx - im.width / 2), Math.round(cy - im.height / 2) - 12 * dir);
    X.drawImage(s.b, Math.round(cx - im.width / 2), Math.round(cy - im.height / 2) - 6 * dir); }
  function blit(dx, dy) { C.imageSmoothingEnabled = false; C.fillStyle = '#000'; C.fillRect(0, 0, L.SW, L.SH); C.drawImage(art, 0, 0, AW, AH, dx - M * P, dy - M * P, AW * P, AH * P); }

  /* THE SLAM: the Great Wave drops in, a teal flash frame, hit-stop, shake, a foam shock ring, the sea rises, the name lands huge */
  function slamFrame(ls) {
    setP(ls < DROP ? L.P : L.PF);
    var w = LIST[FIN], key = w[0], cx = Math.round((ls < DROP ? L.wx : L.wxF) / P) + M, cy = Math.round((ls < DROP ? L.wy : L.wyF) / P) + M, hs = ls - DROP;
    X.fillStyle = NAVY; X.fillRect(0, 0, AW, AH);
    if (ls < DROP) {   // the drop: from above, accelerating, a long smear
      rays(cx, cy, 10, 0, mix(TEAL, NAVY, 0.75));
      var off = Math.round(-(1 - ei(ls / DROP)) * AH * 0.42); drawSmear(key, cx, cy + off, 1); X.drawImage(SIL[key].k, Math.round(cx - IMG[key].width / 2), Math.round(cy + off - IMG[key].height / 2) - 20);
      sprite(key, cx, cy + off); blit(0, 0); return; }
    if (hs < 34) {   // the flash frame (teal, not white) with the weapon in silhouette foam
      X.fillStyle = TEAL; X.fillRect(0, 0, AW, AH); X.drawImage(SIL[key].a, Math.round(cx - IMG[key].width / 2), Math.round(cy - IMG[key].height / 2));
      blit(0, 0); words(hs); return; }
    var spin = hs * 0.00012;
    rays(cx, cy, 12, spin, mix(TEAL, NAVY, 0.55), null);
    var pulse = Math.max(0, 1 - hs / 500), breathe = Math.round(Math.sin(hs / 260) * 1.5);
    disc(cx, cy, 25 + Math.round(pulse * 8) + breathe, mix(TEAL, NAVY, 0.74)); disc(cx, cy, 19 + Math.round(pulse * 6) + breathe, mix(TEAL, NAVY, 0.56)); disc(cx, cy, 13 + Math.round(pulse * 4) + breathe, mix(TEAL, NAVY, 0.36));
    /* the sea rises from the bottom: navy water with a breaking teal crest and a foam lip */
    var lvl = Math.round(AH - (AH * 0.2) * eo(hs / 500)), ph = hs * 0.004;
    for (var x = 0; x < AW; x++) { var top = lvl + Math.round(Math.sin(x * 0.22 + ph) * 2 + Math.sin(x * 0.07 - ph * 0.6) * 3);
      X.fillStyle = '#0E2E52'; X.fillRect(x, top, 1, AH - top); X.fillStyle = '#126A86'; X.fillRect(x, top, 1, 3); X.fillStyle = TEAL; X.fillRect(x, top, 1, 1);
      if ((x + Math.floor(hs / 90)) % 7 < 3) { X.fillStyle = FOAM; X.fillRect(x, top - 1, 1, 2); } }
    /* shock rings */
    if (hs < 700) { var u = hs / 700, r = Math.round(10 + eo(u) * AW * 0.8); ring(cx, cy, r, 3, u < 0.5 ? FOAM : TEAL); if (hs > 120) ring(cx, cy, Math.round(10 + eo((hs - 120) / 700) * AW * 0.6), 2, TEAL); }
    /* a slow heartbeat ring every 1.3 s after the impact keeps the end card alive */
    if (hs > 1300) { var hb = (hs - 1300) % 1300; if (hb < 800) ring(cx, cy, Math.round(14 + eo(hb / 800) * AW * 0.55), 2, hb < 400 ? FOAM : TEAL); }
    /* foam and spray: solid pixels rising and drifting */
    for (var k = 0; k < 46; k++) { var a = hash(k), b = hash(k + 99), sp = 0.010 + 0.02 * hash(k + 7), born = hash(k + 3) * 1600, age = hs - born; if (age < 0) continue;
      var px = Math.round(a * AW + Math.sin(age * 0.004 + k) * 2), py = Math.round(lvl - (age * sp) % (AH * 0.9)), sz = b < 0.25 ? 2 : 1;
      X.fillStyle = b < 0.5 ? FOAM : TEAL; X.fillRect(px, py, sz, sz); }
    /* burst lines: a few short spikes out from the weapon on the impact (filled, 2 art px wide) */
    if (hs < 360) { var u2 = hs / 360; for (var s = 0; s < 10; s++) { var an = s / 10 * Math.PI * 2 + 0.3, r0 = 20 + u2 * 30, r1 = r0 + 10 * (1 - u2); X.fillStyle = s % 2 ? FOAM : TEAL;
      for (var q = r0; q < r1; q += 0.5) { X.fillRect(Math.round(cx + Math.cos(an) * q), Math.round(cy + Math.sin(an) * q), 2, 2); } } }
    /* the weapon, hit-stop then a slow float; a foam glint sweeps over it twice */
    var fl = hs < 100 ? 0 : Math.round(Math.sin((hs - 100) / 420) * 1.2);
    sprite(key, cx, cy + fl);
    glint(key, cx, cy + fl, hs - 650); glint(key, cx, cy + fl, hs - 2300);
    /* shake: whole art px, decaying */
    var amp = hs < 100 ? 2 : 2 * Math.exp(-(hs - 100) / 220), sx = Math.round(Math.sin(hs * 0.09) * amp), sy = Math.round(Math.cos(hs * 0.13) * amp);
    blit(sx * P, sy * P); words(hs);
  }
  function glint(key, cx, cy, age) { if (age < 0 || age > 420) return; var m = MASK[key], im = IMG[key], x0 = Math.round(cx - im.width / 2), y0 = Math.round(cy - im.height / 2), pos = -20 + (age / 420) * (im.height + 40);
    X.fillStyle = FOAM; for (var y = 0; y < im.height; y++) for (var x = 0; x < im.width; x++) { var o = (y * im.width + x) * 4; if (!m.data[o + 3]) continue; var dd = (im.height - y) + x * 0.6 - pos; if (dd >= 0 && dd < 4) X.fillRect(x0 + x, y0 + y, 1, 1); } }
  function words(hs) {
    var rk = RAR.calamity;
    if (HZ || hs < 1600) word('CALAMITY', L.tx, L.fRarY, L.fRarS, TEAL, { k: stamp(hs, 140), grad: [[0, FOAM], [0.45, TEAL], [1, '#0E7C8A']] });
    if (hs >= 140) word('THE GREAT WAVE', L.tx, L.fNameY, L.fNameS, '#FFFFFF', { maxW: L.fNameW, k: stamp(hs - 140, 160), grad: [[0, '#FFFFFF'], [0.6, FOAM], [1, '#9FF3EA']] });
    if (HZ) {
      if (hs >= 1600) word('WHICH ONE IS YOURS?', L.tx, L.fQY, L.fQS, '#FFFFFF', { k: stamp(hs - 1600, 120) });
      if (hs >= 2500) word('DREADTIDE  -  COMING SOON', L.tx, L.fEndY, L.fEndS, FOAM, { k: stamp(hs - 2500, 140), grad: [[0, FOAM], [1, TEAL]] });
    } else {
      if (hs >= 1600 && hs < 2900) word('WHICH ONE IS YOURS?', L.tx, L.fQY, L.fQS, '#FFFFFF', { k: stamp(hs - 1600, 120) });
      if (hs >= 2900) word('DREADTIDE - COMING SOON', L.tx, L.fEndY, L.fEndS, FOAM, { k: stamp(hs - 2900, 140), grad: [[0, FOAM], [1, TEAL]] });
    }
  }

  window.REEL = { ready: false, seek: function (T) { render(T); }, END: END, SLAM: SLAM, HIT: HIT, N: N, TICKS: TICKS, LIST: LIST };
  load(function () { document.fonts.load("100px 'Jersey 25'").then(function () {
    window.REEL.ready = true;
    if (Q.has('t')) render(+Q.get('t'));
    else { var s0 = performance.now(); (function loop() { render((performance.now() - s0) % (END + 600)); requestAnimationFrame(loop); })(); }
  }); });
})();
