/* THE CHEST CHAIN 2: ONE SCENE (brief 098, Opus 5.5 helper, 2026-12-15). BOSS DEFEATED -> the tier chest ARRIVES its own way -> (1 in 15) THUNDERSTRUCK
   -> the rarity climb (the SAME chest grows 1.0 -> 2.2x, each rung SHOUTS its name) -> the grade stamp F..S -> the weapon reveal on the same deck.
   Base: chain.js (brief 091, read only; copied and changed). A 640 x 360 art canvas shown at 2x; words at screen resolution.
   Modules CALLED (read only): CHESTS (models), THUNDER 'stack', KRAKENGIFT 'cradle', CALAMITY 'sea' / 'sky', FINALE2 'hero' (or FINALE round 1).
   Each gets opts.host (brief 099's contract) so it draws OUR deck and OUR chest: no hard cut when it honours it; a 220 ms dissolve when it does not.
   All odds: tools/chain-sim.py (sample numbers). */
(function () {
  'use strict';
  var AW = 640, AH = 360, R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  /* ------------------------------------------------ the tables (tools/chain-sim.py; sample numbers) */
  var LAD = [
    { n: 'COMMON', c: '#C8D0DC' }, { n: 'UNCOMMON', c: '#5CE06A' }, { n: 'RARE', c: '#4AA0FF' }, { n: 'EPIC', c: '#B060FF' },
    { n: 'LEGENDARY', c: '#FFD23C' }, { n: 'MYTHICAL', c: '#FF2E63' }, { n: 'CALAMITY', c: '#19D3C5' }];
  /* CALAMITY is sea-born (lead 2026-12-15: never molten/fire at sea): abyss teal on deep navy with white foam. CAL_CONCEPT = the module concept
     played at the CALAMITY rung: ONE switch, to be replaced by a sea-born concept (a maelstrom / the abyss) when calamity.js has one. */
  var CAL_TEAL = '#19D3C5', CAL_NAVY = '#0B1026', CAL_FOAM = '#E8FFF9', CAL_CONCEPT = 'sea';   // lead 2026-12-15 22:40 UTC: 'sky' is the molten look he rejected (161); 'sea' (the sea opens) until the maelstrom exists
  var TIER_P = [62, 25, 9, 3, 0.9, 0.1];
  var RAR_BY_TIER = [[55, 30, 13, 1.9, 0.1, 0.01, 0.0005], [20, 35, 30, 12, 2.7, 0.28, 0.002], [0, 15, 40, 33, 10, 1.9, 0.01],
    [0, 0, 25, 45, 24, 5.8, 0.05], [0, 0, 0, 40, 45, 14, 0.5], [0, 0, 0, 0, 50, 45, 5]];
  var GRADES = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], GRADE_P = [15, 20, 22, 20, 13, 7.5, 2.5];
  var GCOL = ['#8C8C98', '#B49A70', '#C8D0DC', '#5CE0C0', '#4AA0FF', '#FFD23C', '#FFFFFF'];
  var STORM_P = 1 / 15, STRIKES = { 2: [35, 3], 3: [25, 5], 4: [18, 8], 5: [12, 12], 6: [7, 20], 7: [3, 30] };   // strikes: [% of storms, luck x]
  /* the chest grows with each rarity step (his 156), in WHOLE-PIXEL steps only (lead's style rule 2026-12-15: 1 art px = 2 screen px at 1.0;
     1.5 = 3 px, 2.0 = 4 px, 2.5 = 5 px, 3.0 = 6 px per sprite px), punched in with a thump. Index = rung (COMMON .. CALAMITY). */
  var SCALE = [1.0, 1.5, 2.0, 2.5, 3.0, 3.0, 3.0];   // brief 101: 3x (6 px) at LEGENDARY and up (3.5x for CALAMITY pushed the tall Kraken's chest off the top); every step a whole screen px per art px
  var TNAME = ["DECKHAND'S CHEST", 'GOLD CHEST', 'DIAMOND CHEST', 'RUBY CHEST', 'DEEP-SEA CHEST', "THE KRAKEN'S GIFT"];
  var TCOL = ['#E0B878', '#FFC830', '#8FE8FF', '#FF3048', '#3FF0FF', '#C070FF'];
  var TYPE = ['regular', 'gold', 'diamond', 'ruby', 'deepsea', 'kraken'];
  var DEFPICK = { regular: 'A', gold: 'B', diamond: 'B', ruby: 'B', deepsea: 'A' };
  var POOL = [['rustcut', 'belaypin', 'boathook', 'cleaver', 'mop'], ['rustcut', 'belaypin', 'boathook', 'cleaver', 'mop'], ['spyglass', 'tideglass', 'compass', 'coral', 'boardaxe'],
    ['fanfold', 'piston', 'lodestone', 'clamshell', 'skysail', 'quill'], ['lighthouse', 'starglass', 'belltoll', 'helm', 'figurehead', 'hourglass'], ['watcher', 'shadowspear', 'aurora', 'starforge'],
    ['mainmast', 'worldanchor', 'whale', 'mimic']];
  var NAMES = { rustcut: 'RUSTED CUTLASS', belaypin: 'BELAYING PIN', boathook: 'BOAT HOOK', cleaver: 'GALLEY CLEAVER', mop: 'DECK MOP', spyglass: 'SPYGLASS BLADE', tideglass: 'TIDE-GLASS SABRE',
    compass: 'COMPASS RAPIER', coral: 'CORAL CLUB', boardaxe: 'BOARDING AXE', fanfold: 'FANFOLD CUTLASS', piston: 'POWDER-PISTON SWORD', lodestone: 'LODESTONE MAUL', clamshell: 'CLAMSHELL BLADE',
    skysail: 'SKYSAIL GLAIVE', quill: 'INK QUILL', lighthouse: 'LIGHTHOUSE LANCE', starglass: 'STARGLASS SABRE', belltoll: 'BELLTOLL HAMMER', helm: 'HELM DISC', figurehead: 'FIGUREHEAD SPEAR',
    hourglass: 'HOURGLASS DIRK', watcher: 'WATCHING BLADE', shadowspear: 'SHADOW SPEAR', aurora: 'AURORA GLAIVE', starforge: 'STARFORGE BLADE', mainmast: 'THE MAINMAST', worldanchor: 'THE WORLD ANCHOR',
    whale: 'THE WHALE', mimic: 'THE MIMIC CHEST' };
  var DMG = [60, 90, 160, 420, 1100, 2900, 8400], GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7], EQUIPPED = 340;   // brief 101: the demo hit must FEEL big (finale2.html's scale: LEGENDARY B 1,375, CALAMITY S 14,280); sample numbers
  var STATE_S = { spyglass: 1 };
  function norm(v) { var s = v.reduce(function (a, b) { return a + b; }, 0); return v.map(function (x) { return x / s; }); }
  function pick(v, x) { var n = norm(v), acc = 0; for (var i = 0; i < n.length; i++) { acc += n[i]; if (x < acc) return i; } return n.length - 1; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* LUCK (chain-sim.py): how many times likelier a CALAMITY is than from a REGULAR chest; between anchors a log-interpolated table */
  function sig2(v) { return +v.toPrecision(2); }
  var LUCK = RAR_BY_TIER.map(function (row) { return sig2(norm(row)[6] / norm(RAR_BY_TIER[0])[6]); });   // 1, 4, 20, 100, 1000, 10000
  function tableForLuck(L) {
    var xs = LUCK;
    if (L <= xs[0]) return norm(RAR_BY_TIER[0]);
    if (L >= xs[5]) { var k = norm(RAR_BY_TIER[5]), cal = Math.min(0.5, k[6] * L / xs[5]), rest = k.slice(0, 6).reduce(function (a, b) { return a + b; }, 0);
      return k.slice(0, 6).map(function (q) { return q * (1 - cal) / rest; }).concat([cal]); }
    for (var i = 0; i < 5; i++) if (xs[i] <= L && L <= xs[i + 1]) {
      var w = (Math.log(L) - Math.log(xs[i])) / (Math.log(xs[i + 1]) - Math.log(xs[i])), a = norm(RAR_BY_TIER[i]), b = norm(RAR_BY_TIER[i + 1]);
      return norm(a.map(function (x, j) { var y = b[j]; return x > 0 && y > 0 ? Math.pow(x, 1 - w) * Math.pow(y, w) : (1 - w) * x + w * y; })); }
    return norm(RAR_BY_TIER[0]);
  }
  /* the pill's tag (thresholds printed in NOTES-chain2.md) */
  function luckTag(L, storm) { return L >= 10000 ? "KRAKEN'S LUCK" : storm ? 'STORM LUCK' : L >= 20 ? 'FAIR WINDS' : ''; }
  function tagCol(tg) { return tg === "KRAKEN'S LUCK" ? '#E0A0FF' : tg === 'STORM LUCK' ? '#9FD8FF' : '#FFE9B0'; }

  /* ------------------------------------------------ places (art px) */
  var CAPX = 150, FEET = 252, CX = 272, CBY = 254, SEAX = 318, RAIL = 206, CHEST_W = 64;   // the chest sprite: 64 art px wide (128 screen px at 1.0)
  var INK = '#140C1C';

  /* ------------------------------------------------ setup */
  var view = document.getElementById('view'), V = view.getContext('2d'); V.imageSmoothingEnabled = false;
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  var art = cv(AW, AH), X = art.getContext('2d'), ARTX = X;
  var front = cv(AW, AH), XF = front.getContext('2d');      // effects in FRONT of the chest (the chest itself is drawn on the screen between the two)
  var BK = cv(AW, AH), BX = BK.getContext('2d');           // the host backdrop (for the modules)
  var O = cv(1280, 720), OX = O.getContext('2d');          // the modules draw here; we composite + our words on top
  var SNAP = cv(1280, 720), SX = SNAP.getContext('2d');    // dissolve in/out of a module that does not honour the host
  var KT = cv(600, 700), KTX = KT.getContext('2d');        // the Kraken's chest is drawn at 2x by its module: we halve it
  var TA = cv(480, 480), TAX = TA.getContext('2d');        // a chest at art res for a 2x context
  var TW = cv(480, 480), TWX = TW.getContext('2d');        // the colour wash over the chest's silhouette
  var CAP = cv(200, 150), CAPG = CAP.getContext('2d');
  var IMG = {}, me = null, HANDS = {}, ready = false, ERR = [];
  ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.src = 'deck-' + k + '.png'; IMG[k] = im; });
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  /* brief 097's finale2.js is injected (it is being built at the same time); finale.js (round 1) is loaded by the page as the fallback */
  var HOSTLOG = {};   // per module: how many host.backdrop / host.chest calls it made (= did it honour opts.host)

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
  var C = X;
  function rect(x, y, w, h, c) { C.fillStyle = c; C.fillRect(R(x), R(y), R(w), R(h)); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function disc(x, y, r, col) { C.fillStyle = col; for (var dy = -Math.floor(r); dy <= Math.floor(r); dy++) { var w = Math.sqrt(Math.max(0, r * r - dy * dy)); C.fillRect(R(x - w), R(y + dy), Math.max(1, R(2 * w)), 1); } }
  function ell(x, y, rx, ry, col) { C.fillStyle = col; for (var dy = -Math.floor(ry); dy <= Math.floor(ry); dy++) { var w = rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry))); C.fillRect(R(x - w), R(y + dy), Math.max(1, R(2 * w)), 1); } }
  function pool(x, y, r, col, a) { X.fillStyle = rgba(col, a); var ry = Math.max(4, r * 0.13); for (var dy = -ry; dy <= ry; dy++) { var w = Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry))) * r; X.fillRect(R(x - w), R(y + dy), R(2 * w), 1); } }
  function line(x0, y0, x1, y1, w, col) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); C.fillStyle = col; for (var i = 0; i <= n; i++) C.fillRect(R(lerp(x0, x1, i / n) - w / 2), R(lerp(y0, y1, i / n) - w / 2), w, w); }
  function poly(pts, col) { C.fillStyle = col; C.beginPath(); C.moveTo(R(pts[0][0]), R(pts[0][1])); for (var i = 1; i < pts.length; i++) C.lineTo(R(pts[i][0]), R(pts[i][1])); C.closePath(); C.fill(); }
  function rays(cx, gy, col, L, n, len, s) {
    s = s || 1;
    for (var q = 0; q < len * 0.45; q++) { var hw = (38 + q * 0.6) * s; X.fillStyle = rgba(col, (0.10 + 0.16 * L) * (1 - q / (len * 0.45))); X.fillRect(R(cx - hw), R(gy - q), R(2 * hw), 1); }
    var k = Math.min(7, 2 + Math.ceil(n / 2));
    for (var i = 0; i < k; i++) { var an = k === 1 ? 0 : (-0.8 + 1.6 * i / (k - 1)), a = 0.14 + 0.2 * L; X.fillStyle = rgba(col, a);
      for (var s2 = 0; s2 < len; s2++) { var y = gy - s2, x = cx + Math.sin(an) * (s2 * 1.1 + 20 * s), w = 6 * s + s2 * 0.22; X.fillRect(R(x - w / 2), R(y), R(w), 1); } }
  }
  function sparks(x, y, age, n, col, seed, sp) {
    if (age < 0 || age > 500) return; var rr = rng(seed), s = age / 1000; C = X;
    for (var i = 0; i < n; i++) { var an = rr() * 6.283, v = (60 + rr() * 120) * (sp || 1), px = x + Math.cos(an) * v * s, py = y + Math.sin(an) * v * s * 0.8 + 200 * s * s; rect(px, py, 2, 2, i % 3 ? col : '#FFFFFF'); }
  }
  function dust(x, y, age, n, size, seed) {
    if (age < 0 || age > 600) return; var rr = rng(seed), u = age / 600; C = X;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, sp = 20 + rr() * 40 * size, px = x + side * (30 + sp * eo(u)), py = y - 2 - rr() * 6 * size - 10 * eo(u) * rr(), s = R((3 + rr() * 4 * size) * (1 - u * 0.8));
      if (s < 1) continue; rect(px - s / 2, py - s / 2, s, s, u < 0.5 ? '#D8B888' : '#A88A68'); }
  }
  /* a thick bolt (3 layers, never a thin line) from a to b, jagged by seed */
  function bolt(ax, ay, bx, by, w, seed, a) {
    var rr = rng(seed), n = 9, pts = [[ax, ay]]; for (var i = 1; i < n; i++) { var u = i / n; pts.push([lerp(ax, bx, u) + (rr() - 0.5) * 26, lerp(ay, by, u) + (rr() - 0.5) * 6]); } pts.push([bx, by]); C = X;
    [[w * 2 + 3, '#8A4CFF', 0.55], [w + 1, '#4FC3FF', 0.95], [Math.max(1, w - 1), '#EAF8FF', 1]].forEach(function (L) { for (var j = 1; j < pts.length; j++) line(pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1], L[0], rgba(L[1], L[2] * (a === undefined ? 1 : a))); });
  }

  /* ------------------------------------------------ THE CHEST MODELS (chests.js, kraken.js; read only)
     Every chest is built as ONE art-res sprite (64 art px wide, bottom-centre at SPX, SPY) and drawn on the SCREEN at a whole number of
     screen px per sprite px (2, 3, 4, 5, 6): never a smooth non-integer scale of the sprite. Light, rays, words, particles stay on the art layers. */
  var SPW = 200, SPH = 220, SPX = 100, SPY = 196;
  var SP = cv(SPW, SPH), SPG = SP.getContext('2d');
  function PICK(type) { return (window.CHESTS && CHESTS.pick && CHESTS.pick[type]) || DEFPICK[type]; }
  var DIMS = {};
  function modelInto(g, type, x, by, t, state) {
    state = state || 'closed';
    if (type === 'kraken') { if (!window.KRAKENGIFT) return;
      KTX.clearRect(0, 0, 600, 700); KRAKENGIFT.drawChest(KTX, 300, 650, CHEST_W / 46, t, state);
      g.drawImage(KT, 0, 0, 600, 700, R(x - 150), R(by - 325), 300, 350); return; }
    if (!window.CHESTS) return;
    var inf = CHESTS.info(type, PICK(type)); CHESTS.draw(g, type, PICK(type), x, by, Math.round(CHEST_W / inf.w * 1000) / 1000, t, state);
  }
  /* the chest's height above the floor (art px at 1.0), measured once from its closed sprite */
  function dims(type) {
    if (DIMS[type]) return DIMS[type];
    SPG.clearRect(0, 0, SPW, SPH); modelInto(SPG, type, SPX, SPY, 0, 'closed'); var d = SPG.getImageData(0, 0, SPW, SPH).data, top = SPY - 50;
    for (var y = 0; y < SPH; y++) { var hit = false; for (var x = 0; x < SPW; x++) if (d[(y * SPW + x) * 4 + 3] > 200) { hit = true; break; } if (hit) { top = y; break; } }
    return (DIMS[type] = { h: Math.max(30, SPY - top) });
  }
  function thunderChestFn() { var T = window.THUNDER; return T && (T.drawLightningChest || T.drawChest); }
  var LSC = null, LSC_END = null;   /* LSC_END: from THUNDER's done(): its last frame's scale / the 1.5 step we show it at (no size jump) */   /* the scale that makes THUNDER's Lightning chest 64 art px wide (its opaque box, measured once) */
  function lightningScale() {
    if (LSC) return LSC; var c = cv(480, 480), g = c.getContext('2d'); try { thunderChestFn()(g, 240, 440, 1, 0); } catch (e) { ERR.push('lightning measure: ' + e.message); }
    var d = g.getImageData(0, 0, 480, 480).data, x0 = 1e9, x1 = -1; for (var i = 0; i < 480 * 480; i++) if (d[i * 4 + 3] > 200) { var x = i % 480; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    return (LSC = x1 > x0 ? CHEST_W / (x1 - x0 + 1) : 0.3);
  }
  /* build the CURRENT chest of a show into SP: the tier model, or the Lightning chest; plus the rarity colour washed over its silhouette */
  function buildSprite(sh, t, state, washCol, washA) {
    var type = TYPE[sh.T]; SPG.globalCompositeOperation = 'source-over'; SPG.globalAlpha = 1; SPG.clearRect(0, 0, SPW, SPH);
    var f = sh.light && thunderChestFn(), usedThunder = false;
    if (f) { try { f(SPG, SPX, SPY, LSC_END || lightningScale(), t, { ring: true, halo: true }); usedThunder = true; } catch (e) { ERR.push('THUNDER chest: ' + e.message); } }
    if (!usedThunder) modelInto(SPG, type, SPX, SPY, t, state);
    if (sh.light && !usedThunder) { tintSprite('#6A7CFF', 0.42); lightningOn(SPG, SPX, SPY, dims(type).h, t); }
    if (washA > 0 && washCol) tintSprite(washCol, washA);
    return SP;
  }
  function tintSprite(col, a) {
    TWX.globalCompositeOperation = 'source-over'; TWX.clearRect(0, 0, 480, 480); TWX.drawImage(SP, 0, 0);
    TWX.globalCompositeOperation = 'source-atop'; TWX.fillStyle = col; TWX.fillRect(0, 0, SPW, SPH); TWX.globalCompositeOperation = 'source-over';
    SPG.globalCompositeOperation = 'lighter'; SPG.globalAlpha = clamp(a, 0, 1); SPG.drawImage(TW, 0, 0, SPW, SPH, 0, 0, SPW, SPH); SPG.globalCompositeOperation = 'source-over'; SPG.globalAlpha = 1;
  }
  /* our Lightning chest skin (used when thunder.js exposes no chest drawing): crackling bolts across the chest, a ring at its foot */
  function lightningOn(g, x, by, h, t) {
    var w = CHEST_W, C0 = C; C = g;
    for (var b = 0; b < 3; b++) { var ph = Math.floor(t / 90) + b * 7; if (hash(ph, b) < 0.35) continue; var y0 = by - h * (0.25 + 0.25 * b), rr = rng(ph * 3 + b + 1), pts = [];
      for (var i = 0; i <= 6; i++) pts.push([lerp(x - w * 0.45, x + w * 0.45, i / 6), y0 + (rr() - 0.5) * h * 0.3]);
      [[3, '#8A4CFF'], [2, '#6FD8FF'], [1, '#F4FCFF']].forEach(function (L) { for (var j = 1; j < pts.length; j++) line(pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1], L[0], L[1]); }); }
    for (var q = 0; q < 36; q++) { var an = q / 36 * 6.283 + t / 400; if (hash(q, Math.floor(t / 60)) < 0.4) continue; rect(x + Math.cos(an) * w * 0.62 - 1, by + Math.sin(an) * w * 0.12 - 1, 2, 1, q % 3 ? '#8FD8FF' : '#FFFFFF'); }
    C = C0;
  }
  /* draw the show's chest on any context. ctx px per sprite px = scale x (2 on a 1280-wide context, 1 on a 640 art context) */
  function factorOf(ctx) { return ctx && ctx.canvas && ctx.canvas.width >= 1000 ? 2 : 1; }
  /* host calls are in SCREEN px (host.space = 'screen': kraken.js / calamity.js hand a 1280 x 720 ctx; thunder.js pre-scales its art ctx by 0.5) */
  function hostAny(ctx, sh, x, by, scale, t, state) { var sp = buildSprite(sh, t, state), m = 2 * scale, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sp, R(x - SPX * m), R(by - SPY * m), R(SPW * m), R(SPH * m)); ctx.imageSmoothingEnabled = sm; }
  function chestAny(ctx, sh, x, by, scale, t, state, washCol, washA) {
    var m = scale * factorOf(ctx), sp = buildSprite(sh, t, state, washCol, washA), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sp, R(x - SPX * m), R(by - SPY * m), R(SPW * m), R(SPH * m)); ctx.imageSmoothingEnabled = sm;
  }
  /* 091's pixel tentacle: the internal Kraken arrival (OPEN 36, or when kraken.js is missing) */
  function bez(p0, p1, p2, p3, u) { var v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }
  function tentacle(base, tip, from, to) {
    var p1 = [base[0] + 30, Math.max(20, tip[1] - 80)], p2 = [tip[0] + 90, tip[1] - 70], N = 70; C = X;
    var pts = []; for (var i = 0; i <= N; i++) pts.push(bez(base, p1, p2, tip, i / N));
    function r(u) { return lerp(24, 6, u); }
    for (var pass = 0; pass < 3; pass++) for (i = R(from * N); i <= R(to * N); i++) { var u2 = i / N, q = pts[i];
      if (pass === 0) disc(q[0], q[1], r(u2) + 2, INK); else if (pass === 1) disc(q[0], q[1], r(u2), '#5A2266'); else { disc(q[0] - r(u2) * 0.25, q[1] - r(u2) * 0.3, r(u2) * 0.55, '#7E3A8A'); } }
  }

  /* ------------------------------------------------ the show and its timeline */
  var cfg = { pace: 'FULL' };
  function heightOf(T, n) { return 1.5 * T / 5 + 2.5 * n / 6; }
  function has(name) { return !!(window[name] && typeof window[name].play === 'function') && !/[?&]ext=0/.test(location.search); }
  function newShow(o) {
    var rr = rng(Math.floor(hash(o.seed || 1, 77) * 4294967295)), sh = { pace: o.pace || cfg.pace, seed: o.seed || 1, stream: !!o.stream };
    sh.T = (o.T === undefined || o.T === 'R') ? pick(TIER_P, rr()) : +o.T;
    var stormRoll = rr(), strikeRoll = rr();
    sh.storm = o.storm === 'ON' ? true : o.storm === 'OFF' ? false : stormRoll < STORM_P;
    sh.strikes = sh.storm ? ((o.strikes === undefined || o.strikes === 'R') ? +Object.keys(STRIKES)[pick(Object.keys(STRIKES).map(function (k) { return STRIKES[k][0]; }), strikeRoll)] : +o.strikes) : 0;
    sh.L0 = LUCK[sh.T]; sh.L = sh.L0 * (sh.storm ? STRIKES[sh.strikes][1] : 1);
    var tab = sh.storm ? tableForLuck(sh.L) : norm(RAR_BY_TIER[sh.T]);
    sh.r = (o.r === undefined || o.r === 'R') ? pick(tab, rr()) : +o.r;
    sh.g = (o.g === undefined || o.g === 'R') ? pick(GRADE_P, rr()) : +o.g;
    var pl = POOL[sh.r]; sh.wid = o.wid || pl[Math.floor(rr() * pl.length)]; sh.def = window.M4ART ? M4ART[sh.wid] : null; sh.serial = 1 + Math.floor(rr() * 9999);
    var pS = sh.storm ? STORM_P * norm(Object.keys(STRIKES).map(function (k) { return STRIKES[k][0]; }))[sh.strikes - 2] : 1 - STORM_P;
    var pr = norm(TIER_P)[sh.T] * pS * tab[sh.r] * norm(GRADE_P)[sh.g]; sh.oneIn = pr > 0 ? Math.round(1 / pr) : 0;
    sh.tag = luckTag(sh.L, sh.storm);
    var ext = !sh.stream;
    sh.x = { arr: ext && ((sh.T === 4 && has('CALAMITY')) || (sh.T === 5 && has('KRAKENGIFT'))), storm: ext && sh.storm && has('THUNDER'), cal: ext && has('CALAMITY'),
      fin: ext && (has('FINALE2') || has('FINALE')) && (sh.pace === 'FULL' || sh.r >= 3) };
    var p = plan(sh, 1), tot = p.hand - p.f0;
    if (sh.pace !== 'FULL' && !sh.storm && ((sh.T === 0 && sh.r === 0) || (sh.pace === 'FAST' && sh.r < 3)) && tot > 600) { p = plan(sh, 600 / tot); sh.flick = true; }   /* the flick: <= 0.6 s (FAST only; brief 101: FULL never flicks) */
    sh.p = p; return sh;
  }
  /* brief 101 (lead's urgent change after the owner: "INSANELY too fast"): the minimum holds at FULL pace */
  function antOf(n) { return n < 3 ? 300 : n < 5 ? 350 : 400; }                       // anticipation before rung n (ms)
  function holdOf(n) { return n < 3 ? 750 : [0, 0, 0, 900, 1000, 1100, 1200][n]; }   // the rung word + colour held after the hit (COMMON..RARE 750, EPIC 900 .. CALAMITY 1200)
  var GSTEP = 350, GLAST = 1200, GBREATH = 600, CAPBEAT = 350;
  var EB = [600, 1200, 1600, 1800, 1100, 1800];   // ms per arrival (DEEP-SEA / KRAKEN'S here = the internal fallbacks)
  function plan(sh, k) {
    var full = sh.pace === 'FULL', T = sh.T, r = sh.r, g = sh.g, low = r < 3, p = { k: k, steps: [], gsteps: [], gates: [] }, lowFast = !full && low;
    p.f0 = full ? 600 : 0;
    var t = p.f0; p.entStart = t;
    p.ent = T === 5 ? 'kraken' : T === 4 ? 'sea' : 'fall';
    if (sh.x.arr) { p.gates.push({ at: t, kind: 'arr' }); p.Eb = 0; } else p.Eb = EB[T] * k;
    t += p.Eb; p.land = t;
    p.touch = p.entStart + p.Eb * [0.75, 0.7, 0.0, 0.88, 1, 1][T];
    var beat = (full ? [800, 850, 900, 950, 1000, 1100][T] : (low ? 0 : [0, 250, 300, 350, 400, 500][T])) * k; p.nameAt = p.land; t += beat;   // brief 101 (owner: 'too fast'): the landed chest + its name held >= 800 ms
    if (sh.storm) { p.stormAt = t; if (sh.x.storm) { p.gates.push({ at: t, kind: 'storm' }); p.stormDur = 0; } else p.stormDur = (sh.stream ? 1300 : 2200) * k; t += p.stormDur; p.stormEnd = t; t += 250 * k; }
    p.arrEnd = t;
    /* the rarity climb */
    p.lightAt = t; t += (full ? 0 : (low ? 60 : 120)) * k;
    /* brief 101 (lead's minimum holds, FULL): each rung = ANTICIPATION (250-400 ms: the chest trembles, the light gathers) -> HIT -> the word and colour
       HELD >= 700 ms (EPIC and up 900-1200) before the next rung's anticipation starts */
    p.ant = []; p.hold = [];
    for (var n = 1; n <= r; n++) { var st = full ? (antOf(n) + (n > 1 ? holdOf(n - 1) : 0)) * k : (lowFast ? 70 : 100 * (1 + heightOf(T, n))) * k; t += st; p.steps.push(t); p.ant.push(full ? antOf(n) * k : 0);
      if (n === 6) { if (sh.x.cal) { p.gates.push({ at: t, kind: 'cal' }); p.cal = { at: t, dur: 0 }; } else { p.cal = { at: t, dur: 2400 * k }; t += p.cal.dur; } } }
    var H = [0, 0, 0, 400, 550, 700, 500][r] * (1 + 0.08 * T) * k; if (full) H = Math.max(H, holdOf(r) * k); p.H = H;
    p.climbEnd = t + (full ? 0 : low ? 50 * k : 160 * k); t = p.climbEnd + H;
    /* open, rise, the grade */
    p.open = t; t += (full ? 400 : low ? 60 : 320) * k; p.rise = t; t += (full ? 450 : low ? 50 : 380) * k; p.g0 = t;
    var gm = 1 + 0.05 * T;
    for (var j = 1; j <= g; j++) { var u = (j - 1) / 5, d;
      if (r < 3) d = 16; else if (r === 3) d = 150; else if (r === 4) d = lerp(300, 500, u); else if (r === 5) d = lerp(500, 800, u); else d = lerp(800, 1200, u);
      d *= (r >= 3 ? gm : 1) * k; if (j === g && r >= 4) d += [0, 0, 0, 0, 400, 600, 900][r] * k;
      if (full) { d = Math.max(d, GSTEP * k); if (j === g) d = Math.max(d, GLAST * k); }   // brief 101: >= 350 ms a step; the LAST step 1,200 ms (the last 600 a held breath)
      t += d; p.gsteps.push(t); }
    p.gHold = [40, 40, 60, 300, 600, 1000, 1500][r] * k; if (full) p.gHold = Math.max(p.gHold, 800 * k); p.gEnd = t + p.gHold; t = p.gEnd;
    if (full && sh.x.fin) { p.capUp = t; t += 2 * CAPBEAT * k; }   // brief 101: the captain steps up 2 -> 3 px over two beats before FINALE2's 4 px (no 2 -> 4 jump)
    p.fly = t; if (sh.x.fin) p.gates.push({ at: t, kind: 'fin' });
    t += (full ? Math.max(300, low ? 120 : 500) : low ? 120 : 500) * k; p.hand = t; p.done = t + (low ? (full ? 600 : 250) : 1400);
    /* skip stages (tap after 1 s of a stage jumps to its end state) */
    p.stages = [[0, p.stormAt !== undefined ? p.stormAt : p.arrEnd], [p.stormAt !== undefined ? p.stormAt : p.arrEnd, p.arrEnd], [p.lightAt, p.cal ? p.cal.at : p.open]];
    if (p.cal) p.stages.push([p.cal.at, p.open]); p.stages.push([p.open, p.fly]);
    return p;
  }
  function level(p, t) { var n = 0; p.steps.forEach(function (s) { if (t >= s) n++; }); return t >= p.lightAt ? n : -1; }
  function lastStepAt(p, t) { var a = p.lightAt; p.steps.forEach(function (s) { if (t >= s) a = s; }); return a; }
  function gradeAt(p, t) { var n = 0; p.gsteps.forEach(function (s) { if (t >= s) n++; }); return n; }
  function stormStrikes(sh, t) { var p = sh.p; if (p.stormAt === undefined || sh.x.storm) return []; var out = [], N = sh.strikes, D = p.stormDur * 0.72; for (var i = 0; i < N; i++) out.push(p.stormAt + D * Math.pow((i + 1) / N, 0.7)); return out; }
  function isLight(sh, t) { var p = sh.p; if (!sh.storm || p.stormAt === undefined) return false; if (sh.x.storm) return !!sh.lightDone; return t >= p.stormAt + p.stormDur * 0.8; }
  function luckNow(sh, t) {
    var p = sh.p; if (t < p.land) return 1; if (!sh.storm || t < p.stormAt) return sh.L0;
    if (sh.x.storm) return sh.lightDone ? sh.L : sh.L0;
    if (isLight(sh, t)) return sh.L; var n = stormStrikes(sh, t).filter(function (s) { return t >= s; }).length; return R(sh.L0 * Math.max(1, (STRIKES[sh.strikes][1]) * n / sh.strikes));
  }

  /* where the chest is during the arrival */
  function chestPos(sh, t) {
    var p = sh.p, T = sh.T, u = p.Eb > 0 ? clamp((t - p.entStart) / p.Eb, 0, 1) : 1;
    if (sh.stormPos && t < p.lightAt + 200) { var su = eo((performance.now() - sh.stormPos.at) / 450); return { x: lerp(sh.stormPos.x / 2, CX, su), y: lerp(sh.stormPos.y / 2, CBY, su), vis: true, front: true }; }
    if (t >= p.land || sh.x.arr) return { x: CX, y: CBY, vis: t >= p.land, front: true };
    if (t < p.entStart) return { vis: false };
    if (T === 0) { if (u < 0.75) return { x: CX, y: lerp(-80, CBY, Math.pow(u / 0.75, 2)), vis: true, front: true }; var q = (u - 0.75) / 0.25; return { x: CX, y: CBY - Math.sin(Math.PI * q) * 9 * (1 - q * 0.5), vis: true, front: true }; }
    if (T === 1) { if (u < 0.7) { var q1 = u / 0.7; return { x: lerp(600, CX, eo(q1 * 0.9 + 0.1 * q1)), y: lerp(-70, CBY, q1 * q1), vis: true, front: true, comet: q1 }; } var q2 = (u - 0.7) / 0.3; return { x: CX, y: CBY - Math.sin(Math.PI * q2) * 6 * (1 - q2), vis: true, front: true }; }
    if (T === 2) return { x: CX, y: CBY, vis: u >= 0.8, front: true };
    if (T === 3) { if (u < 0.4) return { vis: false }; var q3 = clamp((u - 0.4) / 0.48, 0, 1); return { x: CX, y: lerp(-70, CBY, 1 - Math.pow(1 - q3, 2.2)), vis: true, front: true }; }
    if (T === 4) { if (u < 0.45) return { x: SEAX, y: lerp(300, 178, eo(u / 0.45)), vis: true, front: false, rising: true };
      if (u < 0.8) { var q4 = (u - 0.45) / 0.35; return { x: lerp(SEAX, CX, q4), y: lerp(178, 160, q4) - 26 * Math.sin(Math.PI * q4), vis: true, front: true }; }
      var q5 = (u - 0.8) / 0.2; return { x: CX, y: lerp(160, CBY, q5 * q5), vis: true, front: true }; }
    var tip = krakenTip(u); return { x: tip[0], y: tip[1] + 56, vis: true, front: true, held: true, tip: tip };
  }
  function krakenTip(u) { if (u < 0.6) { var q = eo(u / 0.6); return [lerp(470, 360, q), lerp(330, 92, q)]; } var q2 = (u - 0.6) / 0.4; q2 = q2 * q2 * (3 - 2 * q2); return [lerp(360, CX, q2), lerp(92, CBY - 56, q2)]; }

  /* ------------------------------------------------ the frame (art canvas) */
  var cur = null;
  /* the scene's mood at t: shared by the frame and by host.backdrop */
  function mood(sh, t) {
    var p = sh.p, n = level(p, t), lit = n >= 0, nn = Math.max(0, n), after = t - p.hand, m = { n: n, nn: nn, lit: lit };
    m.red = 0; if (nn >= 5 && lit) m.red = eo((t - p.steps[4]) / 600) * (after > 0 ? 1 - eo(after / 1800) * 0.7 : 1);
    m.ruby = sh.T === 3 ? (t < p.land ? eo((t - p.entStart) / Math.max(1, p.Eb * 0.3)) : Math.max(0.25, 1 - (t - p.land) / 900)) : 0;
    if (sh.T === 3 && t < p.entStart) m.ruby = 0;
    m.tint = 0; m.tintCol = null; if (nn >= 4 && lit) { m.tintCol = nn >= 5 ? '#FF2E63' : '#FFB020'; m.tint = eo((t - p.steps[nn >= 5 ? 4 : 3]) / 500) * (nn >= 5 ? 0.45 : 0.5); if (after > 0) m.tint *= 1 - eo(after / 1600) * 0.7; }
    var inHold = t >= p.climbEnd && t < p.open && p.H > 0;
    m.dim = lit ? 0.1 + 0.3 * nn / 6 + (inHold ? 0.12 : 0) : 0; if (t >= p.open) m.dim *= 1 - eo((t - p.open) / 700) * 0.4; if (after > 0) m.dim *= 1 - eo(after / 1200) * 0.6;
    if (sh.T === 3 && t < p.land + 600 && t >= p.entStart) m.dim = Math.max(m.dim, 0.3 * (t < p.land ? eo((t - p.entStart) / 400) : 1 - (t - p.land) / 600));
    if (p.ent === 'kraken' && !sh.x.arr && t < p.land + 400) m.dim = Math.max(m.dim, 0.28 * (t < p.land ? 1 : 1 - (t - p.land) / 400));
    m.storm = 0; if (sh.storm && p.stormAt !== undefined && !sh.x.storm) { var sa = t - p.stormAt; m.storm = sa < 0 ? 0 : sa < 300 ? sa / 300 : t < p.stormEnd ? 1 : Math.max(0, 1 - (t - p.stormEnd) / 500); }
    /* the CALAMITY rung: the red MYTHICAL sky turns to the abyss (navy + teal), never fire */
    m.abyss = 0; if (nn >= 6 && lit) { m.abyss = eo((t - p.steps[5]) / 600); m.red *= 1 - m.abyss; m.tintCol = CAL_TEAL; }
    m.cal = 0; if (p.cal && !sh.x.cal && t >= p.cal.at) { var ca = t - p.cal.at; m.cal = ca < 300 ? eo(ca / 300) : t < p.fly ? 1 : 1 - eo((t - p.fly) / 900); }
    m.inHold = inHold; return m;
  }
  function drawBack(G, sh, t, m, bounce) {
    G.drawImage(IMG.sky, 0, 0);
    if (m.ruby > 0) { G.globalCompositeOperation = 'color'; G.fillStyle = rgba('#C0102A', 0.6 * m.ruby); G.fillRect(0, 0, AW, 200); G.globalCompositeOperation = 'source-over'; }
    if (m.red > 0) { G.globalCompositeOperation = 'color'; G.fillStyle = rgba('#C01040', 0.7 * m.red); G.fillRect(0, 0, AW, 155); G.globalCompositeOperation = 'source-over';
      for (var sw = 0; sw < 7; sw++) { var sy = 160 + sw * 6, off = (t * 0.03 * (1 + sw * 0.3) + sw * 70) % 160; G.fillStyle = rgba('#FF6A8A', (0.25 + 0.1 * Math.sin(t / 200 + sw)) * m.red); for (var sx = -160 + off; sx < AW; sx += 160) G.fillRect(R(sx), sy, 70 - sw * 4, 1); } }
    if (m.abyss > 0) { G.globalCompositeOperation = 'color'; G.fillStyle = rgba('#0E3A5A', 0.8 * m.abyss); G.fillRect(0, 0, AW, 200); G.globalCompositeOperation = 'source-over'; }
    if (m.cal > 0) { G.globalCompositeOperation = 'color'; G.fillStyle = rgba(CAL_NAVY, 0.75 * m.cal); G.fillRect(0, 0, AW, 200); G.globalCompositeOperation = 'source-over'; }
    G.drawImage(IMG.ship, 0, 0); G.drawImage(IMG.us, 0, 0);
    return function deck() { G.drawImage(IMG.deck, 0, bounce || 0);
      if (m.tint > 0) { G.globalCompositeOperation = 'color'; G.fillStyle = rgba(m.tintCol, m.tint); G.fillRect(0, 0, AW, AH); G.globalCompositeOperation = 'source-over'; }
      if (m.dim > 0) { G.fillStyle = 'rgba(12,6,24,' + m.dim.toFixed(3) + ')'; G.fillRect(0, 0, AW, AH); }
      if (m.storm > 0) { G.fillStyle = 'rgba(10,12,40,' + (0.42 * m.storm).toFixed(3) + ')'; G.fillRect(0, 0, AW, AH); } };
  }
  function scaleAt(sh, t) { var n = level(sh.p, t), s = n < 0 ? 1 : SCALE[n]; if (sh.storm && (isLight(sh, t) || sh.lightDone)) s = Math.max(s, STORM_FLOOR); return s; }
  var STORM_FLOOR = 2.0;   // brief 101: THUNDER grows the chest to 2x (4 px) and births the Lightning chest at 2x the host chest: the climb starts from there
  function render(sh, t, realT, opt) {
    opt = opt || {}; X = ARTX; C = X; XF.clearRect(0, 0, AW, AH); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
    var p = sh.p, r = sh.r, T = sh.T, m = mood(sh, t), n = m.n, lit = m.lit, nn = m.nn, col = LAD[nn].c;
    var since = t - lastStepAt(p, t), flare = lit ? Math.exp(-Math.max(0, since) / 180) : 0, L = lit ? clamp(0.3 + 0.7 * nn / 6 + 0.25 * flare, 0, 1) : 0;
    var opening = t >= p.open, after = t - p.hand, touchA = t - p.touch;
    var bounce = 0; if (touchA >= 0 && touchA < 160) bounce = R(Math.sin(Math.PI * touchA / 160) * [1, 2, 2, 2, 2, 3][T]);
    var thumpA = lit ? t - lastStepAt(p, t) : 1e9; if (nn > 0 && thumpA >= 0 && thumpA < 120 && !opening) bounce = Math.max(bounce, R(Math.sin(Math.PI * thumpA / 120) * (1 + nn * 0.3)));
    var cpos = chestPos(sh, t), light = isLight(sh, t) || (sh.x.storm && sh.lightDone);
    var deck = drawBack(X, sh, t, m, bounce);
    if (cpos.rising && cpos.vis) { C = X; for (var wq = 0; wq < 6; wq++) { var ww = 46 - wq * 5; rect(cpos.x - ww / 2, cpos.y - 2 + wq * 8, ww, 9, rgba(wq % 2 ? '#6ED8F0' : '#B8F4FF', 0.85)); } chestAny(X, { T: T, light: false }, cpos.x, cpos.y, 1, t, 'closed'); }
    deck();
    if (cpos.rising) { var sa0 = t - p.entStart; if (sa0 < 500) splash(SEAX, RAIL, sa0, sh.seed, '#B8F4FF'); }
    var sc = scaleAt(sh, t), cy = (cpos.y || CBY) + (cpos.front && t >= p.touch ? bounce : 0), onDeck = cpos.vis && cpos.front && t >= p.land;
    var H = dims(TYPE[T]).h * sc, gapY = cy - H * 0.55;
    if (t >= p.entStart) deckMark(sh, t, sc);
    arrivalBack(sh, t, cpos);
    /* the light behind the chest */
    if (lit && onDeck && !opening) { pool(CX, CBY + bounce, (34 + 40 * L) * sc, col, 0.22 + 0.3 * L); if (nn >= 2) rays(CX, gapY, col, L, 5 + nn, R((18 + 70 * L * L + 20 * flare) * Math.min(1.6, sc)), sc); }
    if (m.cal > 0) calamityPillar(t, m.cal, cy, sc, H);
    if (opening) drawBeam(sh, t, CX, cy - H * 0.5, sc);
    if (light && onDeck && !opening) { C = X; ell(CX, cy - H * 0.45, CHEST_W * 0.9 * sc, H * 0.7, rgba('#6A5CFF', 0.14 + 0.05 * Math.sin(t / 90))); }
    var capBig = null;
    if (!opt.noCaptain) { if (p.capUp !== undefined && t >= p.capUp && t < p.fly) capBig = capStep(sh, t, bounce); else drawCaptain(sh, t, bounce); }
    /* the chest */
    var jx = 0; if (lit && !m.inHold && !opening && n > 0) { var wob = (0.4 + nn / 6) * (0.5 + flare); jx = R((hash(Math.floor((realT || t) / 50), 9) - 0.5) * 2 * wob); }
    /* brief 101: the ANTICIPATION before each rung (FULL): the chest trembles harder and harder (whole art px) and sinks 1 px, the NEXT colour gathers under it */
    var antI = -1, antU = 0; if (p.ant && onDeck && !opening) p.steps.forEach(function (s0, i) { var A = p.ant[i]; if (A && t >= s0 - A && t < s0) { antI = i; antU = (t - (s0 - A)) / A; } });
    if (antI >= 0) { jx = R((hash(Math.floor((realT || t) / 40), 19) - 0.5) * 2 * (1 + 2 * antU)); pool(CX, CBY + bounce, (30 + 46 * antU) * sc, LAD[antI + 1].c, 0.12 + 0.4 * antU * antU); }
    var cshow = { T: T, light: light }, state = opening ? 'open' : 'closed', chest = null;
    if (cpos.vis && !opt.noChest) {
      if (cpos.held) { tentacle([476, RAIL + 10], cpos.tip, 0, 1); chest = { sh: cshow, x: cpos.x, by: cpos.y, sc: 1, state: 'closed' }; }
      else if (cpos.front) { var thump = (nn > 0 && thumpA >= 0 && thumpA < 140 && !opening) ? R(Math.sin(Math.PI * thumpA / 140) * (2 + nn)) : 0;   /* the punch: up and down in whole art px */
        chest = { sh: cshow, x: cpos.x + jx, by: cy - thump + (antU > 0.5 ? 1 : 0), sc: t >= p.land ? sc : 1, state: state, wash: lit && nn >= 1 && !opening ? col : null, washA: 0.05 + 0.05 * nn / 6 + 0.45 * flare };   /* a flash of the colour, then the chest keeps its own look */
        if (T === 4 && onDeck) dripping(cpos.x, cy, t, sc); }
    }
    if (!cpos.held && p.ent === 'kraken' && !sh.x.arr && t >= p.land && t < p.land + 450) { var vb = eo((t - p.land) / 450); tentacle([476, lerp(RAIL + 10, 320, vb)], [lerp(CX, 520, vb), lerp(CBY - 56, 340, vb)], 0, 1); }
    X = XF; C = XF;   /* everything below is in front of the chest */
    arrivalFront(sh, t, cpos, cy);
    stormFx(sh, t, cy, sc, H);
    /* the gap flare at each rung */
    if (lit && onDeck && !opening) { C = X; rect(CX - (35 + 18 * L) * sc, gapY - 1, (70 + 36 * L) * sc, 3, rgba(col, 0.55 * L)); if (flare > 0.3) rect(CX - (35 + 34 * flare) * sc, gapY - 1, (70 + 68 * flare) * sc, 3, rgba(col === '#FFFFFF' ? '#FFFFFF' : col, 0.6 * flare)); }   // brief 101: 3 art px (6 screen px), no thin lines (rule 7)
    dust(CX, CBY, touchA, 6 + T * 3, 0.6 + T * 0.25, sh.seed);
    if (lit && onDeck) { if (nn === 0) sparks(CX, gapY, t - p.lightAt, 5, '#FFFFFF', sh.seed + 3, 0.6); p.steps.forEach(function (s, k) { sparks(CX, gapY, t - s, 8 + k * 3, LAD[k + 1].c, sh.seed + k * 31, 1 + k * 0.15); if (k > 0) dust(CX, CBY, t - s, 4 + k, 0.4 + k * 0.1, sh.seed + k); }); }
    if (!opt.noWeapon) drawWeaponArt(sh, t, sc);
    if (opening) { var oa = t - p.open; sparks(CX, cy - H * 0.6, oa, 16 + r * 6, LAD[r].c, sh.seed + 7, 1 + r * 0.25); if (oa < 140) { C = X; rect(CX - (60 + r * 20), cy - H * 0.55, 120 + r * 40, 3, rgba('#FFFFFF', 0.8 * (1 - oa / 140))); } }
    X = ARTX; C = X;
    return { T: T, n: nn, sc: sc, cy: cy, H: H, m: m, chest: chest, t: t, capBig: capBig };
  }
  /* --- the arrivals (behind / in front of the chest) */
  function arrivalBack(sh, t, cpos) {
    var p = sh.p, T = sh.T, a = t - p.entStart, u = p.Eb > 0 ? a / p.Eb : 1; if (a < 0) return; C = X;
    if (T === 3 && !sh.x.arr) {   /* RUBY: a spotlight beam falls, the chest descends in it */
      var bA = clamp((u - 0.15) / 0.25, 0, 1), fade = t < p.land ? 1 : Math.max(0, 1 - (t - p.land) / 700); if (bA <= 0 || fade <= 0) return;
      var bot = lerp(0, CBY, eo(bA)), w = 22 + 10 * Math.sin(t / 120) * 0.2;
      for (var y = 0; y < bot; y++) { var q = y / CBY, ww = (w + 18 * q) * (0.8 + 0.2 * bA); X.fillStyle = rgba('#FF2040', 0.20 * fade); X.fillRect(R(CX - ww * 1.5), y, R(ww * 3), 1); X.fillStyle = rgba('#FF5068', 0.34 * fade); X.fillRect(R(CX - ww * 0.8), y, R(ww * 1.6), 1); X.fillStyle = rgba('#FFD0D8', 0.5 * fade); X.fillRect(R(CX - ww * 0.22), y, R(ww * 0.44), 1); }
      if (bA >= 1) pool(CX, CBY, 64, '#FF3048', 0.35 * fade);
    }
    if (T === 1 && cpos.comet !== undefined) {   /* GOLD: a comet trail */
      for (var k = 14; k >= 1; k--) { var q2 = cpos.comet - k * 0.035; if (q2 < 0) continue; var x = lerp(600, CX, eo(q2 * 0.9 + 0.1 * q2)), y2 = lerp(-70, CBY, q2 * q2) - 28, rd = 16 - k * 0.9;
        disc(x, y2, rd + 3, rgba('#FF8A10', 0.25 * (1 - k / 15))); disc(x, y2, rd, rgba('#FFC830', 0.55 * (1 - k / 15))); disc(x, y2, rd * 0.45, rgba('#FFF4C0', 0.8 * (1 - k / 15))); }
    }
  }
  function arrivalFront(sh, t, cpos, cy) {
    var p = sh.p, T = sh.T, a = t - p.entStart, u = p.Eb > 0 ? a / p.Eb : 1; C = X;
    if (T === 1 && t >= p.touch) {   /* GOLD: a coin geyser */
      var ga = t - p.touch; if (ga < 1400) { var rr = rng(sh.seed + 91);
        for (var i = 0; i < 34; i++) { var vx = (rr() - 0.5) * 170, vy = -(140 + rr() * 170), s = Math.max(0, ga - i * 12) / 1000, px = CX + vx * s, py = CBY - 40 + vy * s + 520 * s * s, fl = Math.floor(ga / 70 + i) % 3;
          if (s <= 0) continue; if (py > CBY + 8 + (i % 5) * 2) py = CBY + 8 + (i % 5) * 2; var al = ga > 1000 ? 1 - (ga - 1000) / 400 : 1;
          rect(px - 3, py - 2, [7, 4, 2][fl] + 1, 5, rgba(INK, al)); rect(px - 2, py - 1, [6, 3, 1][fl], 3, rgba('#FFC830', al)); rect(px - 2, py - 1, 1, 1, rgba('#FFF8D0', al)); } }
      if (ga < 260) { var rq = eo(ga / 260); for (var q = 0; q < 56; q++) { var an = q / 56 * 6.283; rect(CX + Math.cos(an) * (20 + 80 * rq) - 2, CBY + Math.sin(an) * (6 + 16 * rq) - 1, 4, 3, rgba('#FFE070', 1 - rq)); } }
    }
    if (T === 2 && !sh.x.arr && a >= 0 && t < p.land + 600) diamondShell(sh, t, u);
    if (T === 0 && touchFx(t, p)) {}
  }
  function touchFx() { return false; }
  /* DIAMOND: frost runs out in a ring, ice spikes grow into a shell, the shell cracks off */
  function diamondShell(sh, t, u) {
    var rr = rng(sh.seed + 17), N = 16, crack = clamp((u - 0.8) / 0.2, 0, 1), ca = (u - 0.8) * sh.p.Eb; C = X;
    var ringR = 74 * eo(u / 0.3);
    if (u < 1.3) for (var q = 0; q < 80; q++) { var an = q / 80 * 6.283, px = CX + Math.cos(an) * ringR, py = CBY + Math.sin(an) * ringR * 0.2; rect(px - 1, py - 1, 3, 2, rgba(q % 4 ? '#BFF0FF' : '#FFFFFF', 0.9)); }
    var grow = eo(clamp((u - 0.25) / 0.4, 0, 1));
    for (var i = 0; i < N; i++) {
      var an2 = (i + rr() * 0.4) / N * 6.283, bx = CX + Math.cos(an2) * 46, by = CBY + Math.sin(an2) * 9, back = Math.sin(an2) < 0, len = (62 + rr() * 34) * grow, lean = (CX - bx) * 0.55, hw = 7 + rr() * 5;
      var tipx = bx + lean * grow, tipy = by - len;
      if (u < 0.8) { if (grow <= 0) continue;
        poly([[bx - hw, by], [tipx, tipy], [bx + hw, by]], INK); poly([[bx - hw + 1, by - 1], [tipx, tipy + 2], [bx, by - 1]], back ? '#5FB4E8' : '#9EDCFF'); poly([[bx, by - 1], [tipx, tipy + 2], [bx + hw - 1, by - 1]], back ? '#2E7AB8' : '#5FB4E8');
        if (!back) line(bx - hw * 0.3, by - 4, lerp(bx, tipx, 0.7), lerp(by, tipy, 0.7), 2, '#E2F8FF');
      } else if (ca < 700) {   /* the shell cracks off: shards fly outward and fall */
        var s = ca / 1000, dir = Math.cos(an2) >= 0 ? 1 : -1, vx = dir * (60 + rr() * 120), vy = -(80 + rr() * 120), px2 = lerp(bx, tipx, 0.5) + vx * s, py2 = lerp(by, tipy, 0.5) + vy * s + 600 * s * s, rot = s * (6 + i), sz = hw * 1.2;
        var al = 1 - ca / 700; poly([[px2 + Math.cos(rot) * sz, py2 + Math.sin(rot) * sz], [px2 + Math.cos(rot + 2.2) * sz * 0.7, py2 + Math.sin(rot + 2.2) * sz * 0.7], [px2 + Math.cos(rot + 4) * sz * 0.8, py2 + Math.sin(rot + 4) * sz * 0.8]], rgba(i % 2 ? '#9EDCFF' : '#E2F8FF', al));
      }
    }
    if (u >= 0.6 && u < 0.8) { var gl = (u - 0.6) / 0.2; disc(CX, CBY - 40, 30 + 20 * gl, rgba('#BFF0FF', 0.25 * gl)); for (var c2 = 0; c2 < 5; c2++) { var a0 = c2 * 1.3 + 0.4; line(CX, CBY - 44, CX + Math.cos(a0) * 50 * gl, CBY - 44 + Math.sin(a0) * 40 * gl, 2, rgba('#FFFFFF', 0.9)); } }
    if (crack > 0 && ca < 120) disc(CX, CBY - 40, 70, rgba('#E8FAFF', 0.6 * (1 - ca / 120)));
    if (crack > 0) sparks(CX, CBY - 40, ca, 30, '#BFF0FF', sh.seed + 5, 1.4);
  }
  /* internal storm (OPEN 36, or when thunder.js is missing): N strikes, slow then faster; the chest turns to the Lightning chest */
  function stormFx(sh, t, cy, sc, H) {
    if (!sh.storm || sh.x.storm || sh.p.stormAt === undefined) return; var p = sh.p, sts = stormStrikes(sh, t); C = X;
    sts.forEach(function (s, i) { var a = t - s; if (a < 0 || a > 220) return; var al = 1 - a / 220; bolt(CX + (hash(i, sh.seed) - 0.5) * 120, 0, CX + (hash(i, 3) - 0.5) * 16, cy - H * 0.8, 3 + (i === sts.length - 1 ? 2 : 0), sh.seed * 13 + i, al);
      if (a < 70) disc(CX, cy - H * 0.5, 50 + i * 6, rgba('#C8D8FF', 0.45 * (1 - a / 70))); sparks(CX, cy - H * 0.7, a * 2, 14, '#8FD8FF', sh.seed + i * 5, 1.2); });
    var fin = p.stormAt + p.stormDur * 0.8, fa = t - fin;
    if (fa >= 0 && fa < 600) { var rr = rng(sh.seed + 61); for (var j = 0; j < 12; j++) { var vx = (rr() - 0.5) * 240, vy = -60 - rr() * 160, s2 = fa / 1000, px = CX + vx * s2, py = cy - H * 0.5 + vy * s2 + 600 * s2 * s2, w = 5 + R(rr() * 6); rect(px - 1, py - 1, w + 2, 5, INK); rect(px, py, w, 3, ['#6B4428', '#86592C', '#4A5468'][j % 3]); }
      if (fa < 120) disc(CX, cy - H * 0.5, 90, rgba('#B8C8FF', 0.5 * (1 - fa / 120))); }
  }
  function splash(x, y, age, seed, col) { if (age < 0 || age > 520) return; var rr = rng(seed + 5), C0 = C; C = X; for (var i = 0; i < 16; i++) { var vx = (rr() - 0.5) * 140, vy = -(80 + rr() * 170), s = age / 1000, px = x + vx * s, py = y + vy * s + 600 * s * s; if (py > y + 4) continue; rect(px, py, 3, 3, i % 3 ? col : '#FFFFFF'); } C = C0; }
  function dripping(x, by, t, s) { C = X; for (var i = 0; i < 5; i++) { var ph = ((t / 520) + i * 0.37) % 1, dx = x + (-28 + i * 14) * s, y0 = by - 2; rect(dx, y0 + ph * 22, 2, 3, rgba('#7EE8FF', 1 - ph)); } }
  function deckMark(sh, t, sc) {
    var T = sh.T, a = t - sh.p.touch; C = X;
    if (T === 1 && a >= 0) { var rr = rng(sh.seed + 41); for (var i = 0; i < 12; i++) { var side = i % 2 ? 1 : -1, d = (44 + rr() * 40) * sc, x = CX + side * d, y = CBY + 2 + rr() * 8; if (a < 500 + i * 30) continue; rect(x - 2, y - 1, 5, 3, '#8A5A14'); rect(x - 1, y - 1, 3, 2, '#FFD23C'); rect(x - 1, y - 1, 1, 1, '#FFF8D0'); } }
    if (T === 2 && t >= sh.p.land) { var rx = 74 * sc, ry = 13 * sc; X.fillStyle = rgba('#C8F0FF', 0.5);
      for (var q = 0; q < 72; q++) { var an = q / 72 * 6.283, px = CX + Math.cos(an) * rx, py = CBY + Math.sin(an) * ry; X.fillRect(R(px - 1), R(py - 1), 3, 2); if (q % 9 === 0) { X.fillRect(R(px), R(py - 5), 1, 5); X.fillRect(R(px - 1), R(py - 3), 3, 1); } }
      pool(CX, CBY, rx, '#8FE8FF', 0.16); }
    if (T === 4 && t >= sh.p.land) pool(CX, CBY + 1, 50 * sc, '#3FF0FF', 0.18 + 0.08 * Math.sin(t / 220));
    if (T === 5 && t >= sh.p.land) pool(CX, CBY + 1, 56 * sc, '#C070FF', 0.24);
    if (T === 3 && t >= sh.p.land) pool(CX, CBY + 1, 48 * sc, '#FF3048', 0.18);
  }
  function calamityPillar(t, k, cy, sc, H) {
    var w = (40 + 50 * k) * sc / 2.2 * 1.4; C = X;
    for (var y = 0; y < cy - H * 0.6; y++) { var q = y / (cy - H * 0.6), ww = w * (0.55 + 0.45 * q) * (1 + 0.04 * Math.sin(t / 60 + y / 9));
      X.fillStyle = rgba(CAL_TEAL, 0.35 * k); X.fillRect(R(CX - ww), y, R(2 * ww), 1); X.fillStyle = rgba('#7FF0E4', 0.6 * k); X.fillRect(R(CX - ww * 0.55), y, R(ww * 1.1), 1); X.fillStyle = rgba(CAL_FOAM, 0.9 * k); X.fillRect(R(CX - ww * 0.2), y, R(Math.max(2, ww * 0.4)), 1); }
    pool(CX, CBY, 120 * k, CAL_TEAL, 0.4 * k);
  }
  function drawBeam(sh, t, x, topY, sc) {
    var p = sh.p, r = sh.r, col = LAD[r].c, a = t - p.open, fade = t > p.fly ? 1 - clamp((t - p.fly) / 700, 0, 1) : 1, grow = eo(a / 300);
    if (fade <= 0 || r < 2) return; var top = r >= 4 ? 0 : topY - (60 + 30 * r) * grow, bw = (14 + 6 * r) * grow * Math.min(1.5, sc);
    for (var y = R(top); y < topY; y++) { var q = (topY - y) / Math.max(1, topY - top), w = bw * (0.7 + 0.9 * q);
      X.fillStyle = rgba(col, 0.22 * fade); X.fillRect(R(x - w), y, R(2 * w), 1); X.fillStyle = rgba(col, 0.4 * fade); X.fillRect(R(x - w * 0.55), y, R(w * 1.1), 1); X.fillStyle = rgba('#FFFFFF', 0.6 * fade); X.fillRect(R(x - w * 0.18), y, R(Math.max(1, w * 0.36)), 1); }
  }
  function pose(sh, t) { var p = sh.p;
    if (t < p.hand) return { anim: 'idle', tick: Math.floor(t / 100) % Math.max(1, PEOPLE.len(me, 'idle')) };
    var vl = Math.max(1, PEOPLE.len(me, 'victory')); return { anim: 'victory', tick: Math.min(vl - 1, Math.floor((t - p.hand) / 100)) }; }
  /* the captain steps back as the chest outgrows him (so a 2.5x / 3x chest never covers him) */
  function capShiftOf(sc) { return sc >= 3 ? -40 : sc >= 2.5 ? -28 : sc >= 2 ? -12 : 0; }
  function capX(sh, t) { var p = sh.p, n = level(p, t); if (n < 1) return CAPX + capShiftOf(scaleAt(sh, t)); var a = t - lastStepAt(p, t), prev = capShiftOf(Math.max(sh.storm && (isLight(sh, t) || sh.lightDone) ? STORM_FLOOR : 1, SCALE[n - 1]));
    return CAPX + R(lerp(prev, capShiftOf(scaleAt(sh, t)), eo(a / 320))); }
  /* brief 101: the captain steps UP before FINALE2 (which draws him at 4 px at its own spot: feet 250, 668): beat 1 = 3 px where he stands,
     beat 2 = 3 px, half-way to the finale's spot. Returns { x, y (screen px, feet), k (screen px per art px) } for compose(). */
  function capStep(sh, t, bounce) { var p = sh.p, b2 = t >= p.capUp + CAPBEAT * p.k, ps = pose(sh, t), fx = capX(sh, t) * 2, fy = (FEET + bounce) * 2;
    CAPG.clearRect(0, 0, 200, 150); PEOPLE.draw(CAPG, me, 100, 140, { size: 'stage', anim: ps.anim, tick: ps.tick, noWeapon: true });
    return { x: b2 ? R((fx + 250) / 2) : fx, y: b2 ? R((fy + 668) / 2) : fy, k: 3 }; }
  function drawCaptain(sh, t, bounce) { var ps = pose(sh, t); PEOPLE.draw(X, me, capX(sh, t), FEET + bounce, { size: 'stage', anim: ps.anim, tick: ps.tick, noWeapon: true }); }
  function hoverPos(sh, t, sc) { var p = sh.p, top = CBY - dims(TYPE[sh.T]).h * sc, by = top + 10, hy = Math.max(70, Math.min(top - 26, 118)), u = eo((t - p.rise) / Math.max(1, p.g0 - p.rise)); return { x: CX, y: lerp(by + 10, hy, u) + Math.sin(t / 260) * 2 }; }
  function drawWeaponArt(sh, t, sc) {
    var p = sh.p, def = sh.def; if (!def || t < p.fly) return; if (sh.x.fin && !(cur && cur.finFailed)) { if (!(cur && cur.finDone)) return; }
    var s = STATE_S[sh.wid] || 0, ps = pose(sh, Math.max(t, p.hand)), h = hand(ps.anim, ps.tick), hx = capX(sh, t) + h.dx, hy = FEET + h.dy, endAng = h.ang, hp = hoverPos(sh, p.fly, sc);
    if (t < p.hand) { var u = (t - p.fly) / (p.hand - p.fly), q = eo(u), x = lerp(hp.x, hx, q), y = lerp(hp.y, hy, q) - Math.sin(Math.PI * u) * (30 + sh.r * 8), ang = endAng + (1 - q) * 720;
      M4.drawW(X, def, x, y, ang, s, 0); return; }
    M4.drawW(X, def, hx, hy, endAng, s, 0);
    var a = t - p.hand; if (a < 300) sparks(hx, hy - 10, a, 10 + sh.r * 3, LAD[sh.r].c, sh.seed + 55, 0.8);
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
    if (!big) { big = {}; for (var q in def) big[q] = def[q]; big.id = def.id + '_chain2'; big.k = clamp(80 / (def.lenAt ? def.lenAt(1) : def.len), 1.2, 4.0); BIG[key] = big; }
    var s = STATE_S[sh.wid] || 0, rs = M4.raster(big, ang, s, 0, false), L2 = (def.lenAt ? def.lenAt(s) : def.len) * big.k, sa = Math.sin(ang * Math.PI / 180), ca = Math.cos(ang * Math.PI / 180), k = 2 * (scale || 1);
    var gx = x - L2 * sa * (scale || 1), gy = y + L2 * ca * (scale || 1); V.imageSmoothingEnabled = false;
    V.drawImage(rs.c, 0, 0, rs.c.width, rs.c.height, R(gx - rs.ox * k), R(gy - rs.oy * k), R(rs.c.width * k), R(rs.c.height * k));
  }
  /* the LUCK pill: top-centre, the whole time */
  function pill(sh, t, hidden) {
    if (hidden) return; var L = luckNow(sh, t), tg = t >= sh.p.land ? luckTag(L, sh.storm && L === sh.L && L !== sh.L0) : '', k = sh.pillK || 0;
    if (sh.lastL !== L) { sh.lastL = L; sh.pillAt = t; } var a = t - (sh.pillAt || 0), pop = a < 160 ? 1.25 - 0.25 * eo(a / 160) : 1, s = 'LUCK x' + fmt(L);
    V.save(); V.translate(640, 34); V.scale(pop, pop); V.font = '34px "Jersey 25"'; var w = V.measureText(s).width + 36;
    V.fillStyle = '#05030A'; V.fillRect(R(-w / 2) - 3, -22, R(w) + 6, 44); V.fillStyle = '#2A1A0C'; V.fillRect(R(-w / 2), -19, R(w), 38); V.fillStyle = '#FFC440'; V.fillRect(R(-w / 2), -19, R(w), 3); V.fillStyle = '#6A3A10'; V.fillRect(R(-w / 2), 16, R(w), 3);
    txt(s, 0, -1, 34, L >= 1000 ? '#E0A0FF' : L >= 20 ? '#FFE070' : '#F4ECD8', '#05030A', 'center', 2); V.restore();
    if (tg) { var ta = t - (sh.tagAt === undefined || sh.tagTxt !== tg ? (sh.tagAt = t, sh.tagTxt = tg, t) : sh.tagAt), tp = ta < 160 ? 1.3 - 0.3 * eo(ta / 160) : 1; V.save(); V.translate(640, 78); V.scale(tp, tp); txt(tg, 0, 0, 30, tagCol(tg), '#05030A', 'center', 2); V.restore(); }
    void k;
  }
  function screen(sh, t, info) {
    var p = sh.p, r = sh.r, full = sh.pace === 'FULL', stream = sh.stream;
    var bEnd = full ? p.f0 + 120 : 600;
    if (t < bEnd) { var a = t, pop = a < 140 ? 1 + 0.3 * (1 - eo(a / 140)) : 1, al = clamp((bEnd - t) / 160, 0, 1); V.save(); V.globalAlpha = al; V.translate(640, full ? 250 : 140); V.scale(pop, pop);
      txt('BOSS DEFEATED', 0, 0, full ? 112 : 64, '#FFE9B0', '#3A0A12'); V.restore(); }
    /* the tier's NAME as it lands */
    var na = t - p.nameAt, nEnd = p.stormAt !== undefined ? p.stormAt : p.lightAt + 300;
    if (na >= 0 && t < nEnd && !(stream && sh.T < 1)) { var sz = [56, 62, 66, 70, 76, 86][sh.T], pop2 = na < 140 ? 1 + 0.35 * (1 - eo(na / 140)) : 1, al3 = clamp((nEnd - t) / 250, 0, 1), ny = 232;
      V.save(); V.globalAlpha = al3; V.translate(CX * 2, ny); V.scale(pop2, pop2); txt(TNAME[sh.T], 0, 0, stream ? 44 : sz, TCOL[sh.T], '#05030A'); V.restore(); }
    if (sh.storm && !sh.x.storm && t >= p.stormEnd - 300 && t < p.arrEnd + 500) { var la = t - (p.stormEnd - 300); V.save(); V.globalAlpha = clamp((p.arrEnd + 500 - t) / 250, 0, 1); var ps = la < 140 ? 1.4 - 0.4 * eo(la / 140) : 1; V.translate(CX * 2, 170); V.scale(ps, ps); txt('THUNDERSTRUCK!', 0, 0, 74, '#9FD8FF', '#1A0C40'); V.restore(); }
    /* each rung SHOUTS its name as its colour lands */
    var n = level(p, t), c0 = full && r === 0 && n === 0;   // brief 101: FULL shows COMMON too (held from the light to the lid)
    if ((n >= 1 || c0) && t < p.open && !(n === 6 && sh.x.cal)) { var st = c0 ? p.lightAt : p.steps[n - 1], sa = t - st, nx = n < p.steps.length ? p.steps[n] : p.open,
        life = full && p.ant && n < p.steps.length ? Math.max(300, nx - st - p.ant[n] + 150) : clamp(nx - st, 300, 700);   // FULL: held until the next rung's anticipation, then a 150 ms fade
      if (sa < life || n === r) { var big = 64 + R(26 * Math.max(0, n - 1) / 5), sp = sa < 120 ? 1.7 - 0.7 * eo(sa / 120) : 1 + 0.02 * Math.sin(t / 90), al5 = n === r ? clamp((p.open + 200 - t) / 250, 0, 1) : clamp((life - sa) / 120, 0, 1);
        var y = clamp((info.cy - info.H - 18) * 2 - big * 0.4, 120, 380); V.save(); V.globalAlpha = al5; V.translate(CX * 2, y); V.scale(sp, sp); txt(LAD[n].n + '!', 0, 0, big, LAD[n].c, n === 6 ? CAL_NAVY : n === 5 ? '#3A0414' : '#05030A', 'center', Math.max(4, R(big / 12))); V.restore(); } }
    if (info.m.cal > 0 && n === 6) { var ca = t - p.cal.at, s3 = ca < 200 ? 1.6 - 0.6 * eo(ca / 200) : 1; V.save(); V.translate(640, 200); V.scale(s3, s3); txt('CALAMITY!', 0, 0, 150, CAL_TEAL, CAL_NAVY, 'center', 8); V.restore(); }
    /* the weapon over the open chest, the grade beside it */
    var hp = hoverPos(sh, t, info.sc);
    if (t >= p.rise && t < p.fly && sh.def) { var u = eo((t - p.rise) / Math.max(1, p.g0 - p.rise)); V.save(); V.globalAlpha = clamp(u * 3, 0, 1);
      V.fillStyle = rgba(LAD[r].c, 0.22 + 0.1 * Math.sin(t / 200)); for (var dy = -46; dy <= 46; dy += 2) { var w = Math.sqrt(Math.max(0, 46 * 46 - dy * dy)); V.fillRect(R(hp.x * 2 - w), R(hp.y * 2 + dy), R(2 * w), 2); }
      bigWeapon(sh, hp.x * 2, hp.y * 2, 45 + Math.sin(t / 400) * 6, 0.6 + 0.4 * u); V.restore(); }
    if (t >= p.g0 - (r < 3 ? 0 : 150) && t < p.fly + 300) gradeUI(sh, t, hp);
    if (t >= p.hand && (!sh.x.fin || (cur && cur.finFailed))) resultUI(sh, t);
  }
  function gradeUI(sh, t, hp) {
    var p = sh.p, r = sh.r, gi = gradeAt(p, t), x = Math.max(hp.x * 2 + 240, CX * 2 + 64 * scaleAt(sh, t) + 200), y = hp.y * 2 + 0, gc = GCOL[gi], final = t >= p.gsteps[p.gsteps.length - 1] || !p.gsteps.length, fin = final && t >= p.gEnd - p.gHold;
    var last = gi > 0 ? p.gsteps[gi - 1] : p.g0, a = t - last, out = t >= p.fly ? clamp(1 - (t - p.fly) / 300, 0, 1) : 1;
    var big = r >= 4 ? 210 : r >= 3 ? 180 : 160; V.save(); V.globalAlpha = out;
    var pop = a < 110 ? 1.5 - 0.5 * eo(a / 110) : 1; if (gi === 6 && fin) pop *= 1 + 0.04 * Math.sin(t / 80);
    if (a < 160 && gi > 0) { V.fillStyle = rgba(gc, 0.5 * (1 - a / 160)); var rr = 40 + a * 0.7; for (var q = 0; q < 24; q++) { var an = q / 24 * 6.283; V.fillRect(R(x + Math.cos(an) * rr) - 4, R(y + Math.sin(an) * rr) - 4, 8, 8); } }
    if (gi === 6) { V.fillStyle = rgba('#FFD23C', 0.25 + 0.1 * Math.sin(t / 120)); for (var dy = -110; dy <= 110; dy += 2) { var w = Math.sqrt(Math.max(0, 110 * 110 - dy * dy)); V.fillRect(R(x - w), R(y + dy), R(2 * w), 2); } }
    V.save(); V.translate(x, y); V.scale(pop, pop); txt(GRADES[gi], 0, 0, big, gc, gi === 6 ? '#C83A10' : '#05030A', 'center', 8); V.restore();
    /* the F..S ladder: REMOVED (brief 101: 'no small F..S row'; the grade is being redesigned) */
    if (false) { var ly = y + big * 0.62 + 6; V.fillStyle = 'rgba(5,3,10,0.78)'; V.fillRect(R(x - 172), R(ly - 28), 344, 56);
      for (var j = 0; j < 7; j++) { var lx = x - 147 + j * 49, on = j === gi; if (on) { V.fillStyle = rgba(GCOL[j], 0.35); V.fillRect(R(lx - 22), R(ly - 26), 44, 52); } txt(GRADES[j], lx, ly, on ? 50 : 44, j <= gi ? GCOL[j] : '#3A3650', '#05030A', 'center', 3); } }
    V.restore();
  }
  function resultUI(sh, t) {
    var a = t - sh.p.hand, r = sh.r; if (r < 3 && sh.stream) return;
    var x = 1060, al = clamp(a / 150, 0, 1); V.save(); V.globalAlpha = al;
    txt(LAD[r].n + '  ' + GRADES[sh.g], x, 150, r >= 4 ? 64 : 52, LAD[r].c, r === 6 ? CAL_NAVY : '#05030A');
    if (r >= 3 && sh.oneIn) txt('1 in ' + fmt(sh.oneIn), x, 206, 40, '#F4ECD8');
    V.restore();
  }

  /* ------------------------------------------------ the modules, played INSIDE our scene (opts.host) */
  function frozenT(c) { return c.virt; }
  function makeHost(c, name) {
    var log = HOSTLOG[name] = HOSTLOG[name] || { calls: 0, backdrop: 0, chest: 0, captain: 0, played: 0 }; log.played++;
    var t0 = frozenT(c), sc = scaleAt(c, t0);
    return {
      backdrop: function (ctx, ms) { log.backdrop++; c.hostSeen = true; var m = mood(c, t0); C = BX; var dk = drawBack(BX, c, t0 + (ms || 0), m, 0); dk(); C = X;
        deckMarkTo(BX, c, t0, sc); var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(BK, 0, 0, AW, AH, 0, 0, 1280, 720); ctx.imageSmoothingEnabled = sm; },
      chest: function (ctx, x, y, scale, t, state) { log.chest++; c.hostSeen = true; hostAny(ctx, { T: c.T, light: !!c.lightDone || isLight(c, c.virt) }, x, y, scale || sc, t || 0, state); },
      chestPos: { x: CX * 2, y: CBY * 2, scale: sc }, space: 'screen',   /* screen px; scale 1 = the 64 art px sprite at 2 screen px per px (128 px wide) */
      captain: function (ctx, ms, ps) { log.captain++; var f = 2, an = ps === 'cheer' ? 'victory' : ps; if (!an || !(PEOPLE.len(me, an) > 0)) an = 'idle'; var vl = Math.max(1, PEOPLE.len(me, an));
        CAPG.clearRect(0, 0, 200, 150); PEOPLE.draw(CAPG, me, 100, 140, { size: 'stage', anim: an, tick: Math.floor((ms || 0) / 100) % vl, noWeapon: true });
        var sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(CAP, R((capX(c, t0) - 100) * f), R((FEET - 140) * f), 200 * f, 150 * f); ctx.imageSmoothingEnabled = sm; }
    };
  }
  function deckMarkTo(G, c, t, sc) { var X0 = X; X = G; C = G; try { deckMark(c, t, sc); } finally { X = X0; C = X0; } }
  function startExt(kind) {
    var c = cur, name = kind === 'arr' ? (c.T === 5 ? 'KRAKENGIFT' : 'CALAMITY') : kind === 'storm' ? 'THUNDER' : kind === 'cal' ? 'CALAMITY' : (has('FINALE2') ? 'FINALE2' : 'FINALE');
    var bar = document.getElementById('bar'), fin = false, now = performance.now();
    SX.clearRect(0, 0, 1280, 720); SX.drawImage(view, 0, 0);   /* our last frame: the dissolve source if the module ignores the host */
    c.hostSeen = false; c.ext = { kind: kind, name: name, t0: now, handle: null };
    function done(res) { if (fin) return; fin = true; var e = c.ext; if (cur !== c) return;
      if (e && e.kind !== 'fin') { SX.clearRect(0, 0, 1280, 720); SX.drawImage(O, 0, 0); c.outAt = performance.now(); c.outHost = c.hostSeen; }
      c.ext = null; c.gatesDone[kind] = true; c.extMs = c.extMs || {}; c.extMs[kind] = R(performance.now() - now);
      if (kind === 'storm') { c.lightDone = true; if (res && res.pos && res.pos.space === 'screen') c.stormPos = { x: res.pos.x, y: res.pos.y, at: performance.now() }; if (res && res.pos && res.pos.scale) LSC_END = res.pos.scale / (res.pos.space === 'screen' ? 2 : 1) / STORM_FLOOR; }
      if (kind === 'fin') { c.finDone = true; c.finRes = res; c.virt = c.p.hand; c.finEndReal = performance.now(); bar.style.visibility = ''; }
      c.res = c.res || {}; c.res[kind] = res; }
    c.ext.done = done;
    setTimeout(function () { done('timeout'); }, 60000);
    try {
      if (kind === 'fin') {
        var item = { id: c.wid, name: NAMES[c.wid] || c.wid, rarity: c.r, rarityName: LAD[c.r].n, grade: GRADES[c.g], serial: c.serial, oneIn: c.oneIn, tag: c.tag, chest: TNAME[c.T],
          mark: c.storm ? 'thunderstruck' : null, dmg: R(DMG[c.r] * GMUL[c.g]), equippedDmg: EQUIPPED };
        var host = makeHost(c, name), backdrop = function (ctx, ms) { HOSTLOG[name].backdrop++; var inf = render(c, c.p.fly, c.p.fly + (ms || 0), { noCaptain: true, noWeapon: true }); inf.t = c.p.fly + (ms || 0); compose(ctx, inf, [0, 0]); };
        c.finStartReal = now; makeCtx();
        c.ext.handle = name === 'FINALE2' ? window.FINALE2.play(V, item, { variant: 'hero', seed: c.seed, drawBackdrop: backdrop, host: host }, done) : window.FINALE.play(V, item, { variant: 'pose', seed: c.seed }, done);
        var h = c.ext.handle; c.btnH = h; c.btnMs = h && h.show && h.show.T !== undefined ? R(h.show.T) : (window[name] && window[name].BT ? window[name].BT[c.r] : null);
        if (name === 'FINALE') c.finFallback = true;
      } else if (kind === 'storm') {
        c.ext.handle = window.THUNDER.play(OX, { variant: 'stack', strikes: c.strikes, seed: c.seed, luck: c.L0, host: makeHost(c, name) }, done);
      } else if (kind === 'arr' && name === 'KRAKENGIFT') {
        c.ext.handle = window.KRAKENGIFT.play(OX, { variant: 'cradle', host: makeHost(c, name) }, done);
      } else {
        c.ext.handle = window.CALAMITY.play(kind === 'arr' ? noWordCtx() : OX, { concept: kind === 'arr' ? 'sea' : CAL_CONCEPT, tier: c.T, host: makeHost(c, name) }, done);
      }
    } catch (e) { ERR.push(name + ': ' + e.message); if (kind === 'fin') c.finFailed = true; done('error'); }
  }
  /* the DEEP-SEA arrival is calamity.js's 'sea', which stamps the word CALAMITY: a context that drops that one word (the tier name is ours) */
  var NWC = null;
  function noWordCtx() {
    if (NWC) return NWC;
    NWC = new Proxy(OX, { get: function (o, k) { var v = o[k]; if (k === 'fillText' || k === 'strokeText') return function (s) { if (String(s) === 'CALAMITY') return; return v.apply(o, arguments); }; return typeof v === 'function' ? v.bind(o) : v; },
      set: function (o, k, v) { o[k] = v; return true; } });
    return NWC;
  }
  function stopExt(c) { var h = c.ext && c.ext.handle; try { if (h && typeof h.stop === 'function') h.stop(); else if (h) h.stop = true; if (c.ext && c.ext.name === 'THUNDER' && window.THUNDER.stop) THUNDER.stop(); } catch (e) { ERR.push('stop: ' + e.message); } if (c.ext) c.ext.done('skip'); }
  function makeCtx() { V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.globalCompositeOperation = 'source-over'; V.imageSmoothingEnabled = false; return V; }

  /* ------------------------------------------------ live loop */
  var last = 0, seedN = 7, measured = [], speed = 1, tally = null, lastOpts = null;
  function shakeOf(sh, t, info) {
    var p = sh.p, m = [0, 0, 0, 1, 3, 5, 6][sh.r], a = 0;
    if (t >= p.touch && t < p.touch + 220) a = Math.max(a, [1, 2, 3, 3, 3, 4][sh.T] * (1 - (t - p.touch) / 220));
    if (m && t > p.lightAt && t < p.climbEnd) a = Math.max(a, m * 0.5 * Math.exp(-Math.max(0, t - lastStepAt(p, t)) / 160));
    if (m && t >= p.open && t < p.open + 400) a = Math.max(a, m * (1 - (t - p.open) / 400));
    if (sh.r >= 4) p.gsteps.forEach(function (s) { if (t >= s && t < s + 160) a = Math.max(a, (sh.r - 2) * (1 - (t - s) / 160)); });
    stormStrikes(sh, t).forEach(function (s, i) { var d = t - s - 90; if (d >= 0 && d < 260) a = Math.max(a, (3 + i) * (1 - d / 260)); });
    if (info.m.cal > 0) a = Math.max(a, 4);
    var b = Math.floor(t / 40); return [R((hash(b, 1) - 0.5) * 2 * a), R((hash(b, 2) - 0.5) * 2 * a)];
  }
  /* art layer at exactly 2x, the chest sprite at whole screen px, the front layer at 2x */
  function compose(ctx, info, s) {
    var f = factorOf(ctx), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; s = s || [0, 0];
    if (s[0] || s[1]) ctx.drawImage(art, 0, 0, AW, AH, 0, 0, AW * f, AH * f);
    ctx.drawImage(art, 0, 0, AW, AH, s[0], s[1], AW * f, AH * f);
    if (info && info.capBig) { var cb = info.capBig; ctx.drawImage(CAP, 0, 0, 200, 150, R(cb.x - 100 * cb.k) + s[0], R(cb.y - 140 * cb.k) + s[1], 200 * cb.k, 150 * cb.k); }   // brief 101: the captain at 3 px (screen res)
    var c = info && info.chest; if (c) chestAny(ctx, c.sh, c.x * f + s[0], c.by * f + s[1], c.sc, info.t, c.state, c.wash, c.washA);
    ctx.drawImage(front, 0, 0, AW, AH, s[0], s[1], AW * f, AH * f); ctx.imageSmoothingEnabled = sm;
  }
  function blit(sh, t, info) {
    var s = sh ? shakeOf(sh, t, info) : [0, 0]; makeCtx(); V.fillStyle = '#05030A'; V.fillRect(0, 0, 1280, 720);
    compose(V, info, [s[0] * 2, s[1] * 2]);
    if (sh) { screen(sh, t, info); pill(sh, t, false); }
    if (tally) tallyUI();
  }
  function tallyUI() {
    var x = 18, y = 22; V.fillStyle = 'rgba(5,3,10,0.72)'; V.fillRect(x - 10, y - 14, 452, 186);
    txt('OPEN 36   ' + tally.n + ' / 36', x, y + 6, 30, '#FFC440', '#05030A', 'left', 2);
    for (var i = 0; i < 6; i++) { var cx = x + 12 + i * 74, cy = y + 52; V.fillStyle = TCOL[i]; V.fillRect(cx - 10, cy - 12, 22, 22); txt(String(tally.tier[i]), cx + 30, cy, 30, tally.tier[i] ? '#F4ECD8' : '#5A566E', '#05030A', 'center', 2); }
    for (i = 0; i < 7; i++) { var rx = x + 8 + i * 63, ry = y + 102; V.fillStyle = LAD[i].c; V.fillRect(rx - 8, ry - 10, 18, 20); txt(String(tally.rar[i]), rx + 28, ry, 30, tally.rar[i] ? '#F4ECD8' : '#5A566E', '#05030A', 'center', 2); }
    for (i = 0; i < 7; i++) { var gx = x + 8 + i * 63, gy = y + 146; txt(GRADES[i], gx, gy, 32, GCOL[i], '#05030A', 'center', 2); txt(String(tally.grade[i]), gx + 28, gy, 30, tally.grade[i] ? '#F4ECD8' : '#5A566E', '#05030A', 'center', 2); }
    txt('storms ' + tally.storms, x + 330, y + 6, 26, '#9FD8FF', '#05030A', 'left', 2);
  }
  function ctl() { return { T: val('fT'), storm: document.getElementById('fS').value, strikes: val('fK'), r: val('fR'), g: val('fG') }; }
  function val(id) { var v = document.getElementById(id).value; return v === 'R' ? 'R' : +v; }
  function start(o) {
    o = o || {}; if (cur && cur.ext) stopExt(cur);
    seedN = o.seed === undefined ? (seedN * 1103515245 + 12345) >>> 0 : o.seed; o.seed = seedN % 100000; lastOpts = JSON.parse(JSON.stringify(o));
    cur = newShow(o); cur.virt = 0; cur.t0 = performance.now(); cur.handReal = null; cur.gatesDone = {}; cur.ext = null; cur.lightDone = false;
    document.getElementById('bar').style.visibility = cur.stream ? '' : 'hidden';
    return cur;
  }
  function tick(now) {
    requestAnimationFrame(tick); if (!ready) return; var dt = last ? Math.min(50, now - last) : 16; last = now;
    if (!cur) { idleFrame(); return; }
    var c = cur, p = c.p;
    if (c.ext) {
      if (c.ext.kind === 'fin') return;   /* the reveal owns the view (its buttons listen on it) */
      makeCtx(); V.drawImage(O, 0, 0);
      var ia = now - c.ext.t0; if (ia < 220 && !c.hostSeen) { V.globalAlpha = 1 - ia / 220; V.drawImage(SNAP, 0, 0); V.globalAlpha = 1; }
      pill(c, c.virt, c.ext.name === 'THUNDER' || c.ext.name === 'KRAKENGIFT');
      return;
    }
    var nv = c.virt + dt * speed;
    for (var i = 0; i < p.gates.length; i++) { var g = p.gates[i]; if (!c.gatesDone[g.kind] && nv >= g.at) { c.virt = g.at; startExt(g.kind); if (c.ext) return; } }
    c.virt = Math.min(nv, c.finDone ? p.done + 1e9 : nv);
    if (c.virt >= p.hand && c.handReal === null) { c.handReal = now;
      measured.push({ T: c.T, r: c.r, g: c.g, storm: c.storm, pace: c.pace, toHand: R((now - c.t0)), toFinale: c.finStartReal ? R(c.finStartReal - c.t0) : null, toButtons: c.finStartReal && c.btnMs != null ? R(c.finStartReal - c.t0 + c.btnMs) : null, ext: c.extMs || {}, finale: c.finFallback ? 'FINALE (round 1)' : c.x.fin ? 'FINALE2' : 'none' });
      if (c.stream && tally) { tally.n++; tally.tier[c.T]++; tally.rar[c.r]++; tally.grade[c.g]++; if (c.storm) tally.storms++; } }
    var info = render(c, c.virt, now); blit(c, c.virt, info);
    var oa = now - (c.outAt || -1e9); if (oa < 300) { V.globalAlpha = 1 - oa / 300; V.drawImage(SNAP, 0, 0); V.globalAlpha = 1; }
    if (c.virt >= p.done) { if (c.stream) { if (tally && tally.n < 36) start({ stream: true, pace: 'FAST', T: 'R', r: 'R', g: 'R' }); else { c.stream = false; document.getElementById('bar').style.visibility = ''; } } else document.getElementById('bar').style.visibility = ''; }
  }
  var idleSh = null;
  function idleFrame() { if (!idleSh) idleSh = newShow({ T: 0, r: 0, g: 0, seed: 1, pace: 'FULL', storm: 'OFF', stream: true }); var t = idleSh.p.land + 1; var save = idleSh.p.lightAt; idleSh.p.lightAt = 1e9; var i = render(idleSh, t, t); idleSh.p.lightAt = save; blit(null, 0, i); }
  /* TAP OR CLICK TO SKIP: after the first 1 s of a stage, jump to that stage's end state */
  function skip() {
    var c = cur; if (!c) return false; var now = performance.now();
    if (c.ext) { if (c.ext.kind === 'fin') return false; if (now - c.ext.t0 < 1000) return false; stopExt(c); return true; }
    var p = c.p, t = c.virt; if (t >= p.fly) return false;
    for (var i = 0; i < p.stages.length; i++) { var s = p.stages[i]; if (t >= s[0] && t < s[1]) { if (t - s[0] < 1000) return false; c.virt = s[1] - 0.5; return true; } }
    return false;
  }
  view.addEventListener('pointerdown', function () { skip(); });
  document.querySelectorAll('#bar .pc').forEach(function (b) { b.addEventListener('click', function () { cfg.pace = b.dataset.p; document.querySelectorAll('#bar .pc').forEach(function (x) { x.classList.toggle('on', x === b); }); }); });
  document.getElementById('open').addEventListener('click', function () { tally = null; start(ctl()); });
  document.getElementById('replay').addEventListener('click', function () { if (!lastOpts) return; tally = null; var o = JSON.parse(JSON.stringify(lastOpts)); start(o); });
  document.getElementById('open36').addEventListener('click', function () { tally = { n: 0, storms: 0, tier: [0, 0, 0, 0, 0, 0], rar: [0, 0, 0, 0, 0, 0, 0], grade: [0, 0, 0, 0, 0, 0, 0] }; start({ stream: true, pace: 'FAST', T: 'R', r: 'R', g: 'R' }); });

  /* ------------------------------------------------ boot */
  PEOPLE.ready(function () {
    me = PEOPLE.avatar();
    var n = 0; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = IMG[k]; if (im.complete) n++; else im.onload = function () { if (++n === 4) go(); }; }); if (n === 4) go();
    function go() { (document.fonts ? document.fonts.load('22px "Jersey 25"') : Promise.resolve()).then(function () { ready = true; }); }
  });
  requestAnimationFrame(tick);

  /* ------------------------------------------------ test hooks */
  window.CHAIN2 = {
    LUCK: LUCK, tableForLuck: tableForLuck, newShow: newShow, measured: measured, hostLog: function () { return JSON.parse(JSON.stringify(HOSTLOG)); }, errors: function () { return ERR.slice(); }, ready: function () { return ready; },
    play: function (o) { tally = null; return start(o).p; }, skip: skip, stop: function () { if (cur && cur.ext) stopExt(cur); cur = null; }, speed: function (k) { speed = k; },
    state: function () { var c = cur; return c ? { virt: c.virt, T: c.T, r: c.r, g: c.g, storm: c.storm, strikes: c.strikes, L: c.L, ext: c.ext ? c.ext.name : null, finDone: !!c.finDone, done: c.virt >= c.p.done, finStart: c.finStartReal ? R(c.finStartReal - c.t0) : null, btnMs: c.btnMs, btnLive: c.btnH && c.btnH.buttonsAt ? c.btnH.buttonsAt() : null, x: c.x, extMs: c.extMs || {}, res: c.res || {} } : null; },
    open36: function () { document.getElementById('open36').click(); }, tally: function () { return tally; },
    modules: function () { return { CHESTS: !!window.CHESTS, pick: !!(window.CHESTS && CHESTS.pick), THUNDER: !!window.THUNDER, thunderChest: !!thunderChestFn(), KRAKENGIFT: !!window.KRAKENGIFT, CALAMITY: !!window.CALAMITY, FINALE2: !!window.FINALE2, FINALE: !!window.FINALE }; }
  };
})();
