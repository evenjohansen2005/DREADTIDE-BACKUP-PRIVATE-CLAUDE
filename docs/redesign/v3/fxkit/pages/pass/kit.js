/* BATTLE PASS kit (brief 284b final, 2026-12-17): the engine under pass.js. Grown from lab/c274/kit.js (brief 274).
   The CORE block (rewards, rarity colours, pixel helpers, the galleon, the 32-px icons) is COPIED UNCHANGED from lab/round266/pass.js lines 11-190 (the round-266 page)
   (pass.js is not edited and exports none of it). Everything after "KIT PARTS" is new: the BUY-BUTTONS pill, candy cards, stickers,
   the shine sweep, orbiting sparkles, the claim show, the premium offer, the film pane, state, input, test hooks.
   window.KIT = { start(opts), ... , test: { state(), rects(), errors } } */
(function () {
  'use strict';
  /* ================= CORE (copied from pass.js) ================= */
  var W = 1280, H = 584, R = Math.round, INK = '#0A1226', CREAM = '#FFF4D0';
  var RN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
  var RC = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#19D3C5'];
  var RD = ['#5A6478', '#1E6A34', '#1A3E8A', '#4A2080', '#8A5A0E', '#6A0A24', '#118E92'];
  var GHOST = '#7CFFB2', BRASS = '#E0A040', BRASS_D = '#8A5A1E', PLUM = '#3A1E4E', PLUM_D = '#24102F';
  var XPT = 1000, TIERS = 30, SEASON_END = Date.UTC(2027, 0, 14, 0, 0, 0), PRICE = 449;
  var SOURCES = [{ id: 'wave', a: 'WIN A WAVE', xp: 10 }, { id: 'boss', a: 'BEAT A BOSS', xp: 50 }, { id: 'fish', a: 'CATCH A FISH', xp: 3 }, { id: 'daily', a: 'DAILY LOGIN', xp: 250 }];

  /* ---------------- the 60 rewards. r = rarity index (the card frame and the claim show scale with it) ---------------- */
  var FREE = [
    { k: 'beli', n: 50e3, name: ['50K', 'DOUBLOONS'], r: 0 }, { k: 'luck', x: 2, name: ['LUCK x2', '15 MIN'], r: 1 }, { k: 'chest', t: 'regular', name: ['REGULAR', 'CHEST'], r: 0 },
    { k: 'gems', n: 10, name: ['10', 'GEMS'], r: 1 }, { k: 'chest', t: 'gold', name: ['GOLD', 'CHEST'], r: 1 }, { k: 'beli', n: 100e3, name: ['100K', 'DOUBLOONS'], r: 0 },
    { k: 'emote', f: 'grin', name: ['EMOTE', 'GRIN'], r: 1 }, { k: 'luck', x: 2, name: ['LUCK x2', '30 MIN'], r: 1 }, { k: 'gems', n: 15, name: ['15', 'GEMS'], r: 1 },
    { k: 'chest', t: 'diamond', name: ['DIAMOND', 'CHEST'], r: 2 }, { k: 'beli', n: 200e3, name: ['200K', 'DOUBLOONS'], r: 1 }, { k: 'luck', x: 3, name: ['LUCK x3', '15 MIN'], r: 2 },
    { k: 'gems', n: 20, name: ['20', 'GEMS'], r: 2 }, { k: 'title', name: ['TITLE', 'DECKHAND'], r: 1 }, { k: 'chest', t: 'ruby', name: ['RUBY', 'CHEST'], r: 3 },
    { k: 'beli', n: 300e3, name: ['300K', 'DOUBLOONS'], r: 1 }, { k: 'luck', x: 3, name: ['LUCK x3', '30 MIN'], r: 2 }, { k: 'gems', n: 25, name: ['25', 'GEMS'], r: 2 },
    { k: 'emote', f: 'shock', name: ['EMOTE', 'SHOCKED'], r: 2 }, { k: 'chest', t: 'deepsea', name: ['DEEP-SEA', 'CHEST'], r: 4 }, { k: 'beli', n: 500e3, name: ['500K', 'DOUBLOONS'], r: 2 },
    { k: 'luck', x: 5, name: ['LUCK x5', '15 MIN'], r: 3 }, { k: 'gems', n: 30, name: ['30', 'GEMS'], r: 3 }, { k: 'pet', p: 'crab', name: ['DECK CRAB', 'PET'], r: 3 },
    { k: 'chest', t: 'kraken', name: ["KRAKEN'S", 'CHEST'], r: 5 }, { k: 'beli', n: 1e6, name: ['1M', 'DOUBLOONS'], r: 3 }, { k: 'luck', x: 5, name: ['LUCK x5', '30 MIN'], r: 3 },
    { k: 'gems', n: 50, name: ['50', 'GEMS'], r: 3 }, { k: 'title', name: ['TITLE', 'TIDECALLER'], r: 3 }, { k: 'fleet', pal: 'ghost', name: ['GHOST FLEET', 'MYTHICAL SKILL'], r: 5 }
  ];
  var PREM = [
    { k: 'lantern', name: ['GHOST', 'LANTERN'], r: 2 }, { k: 'emote', f: 'smug', name: ['EMOTE', 'SMUG'], r: 1 }, { k: 'sail', c: 'coral', name: ['CORAL', 'SAILS'], r: 1 },
    { k: 'flag', c: 'season', name: ['SEASON 1', 'FLAG'], r: 1 }, { k: 'coat', c: 'storm', name: ['STORM', 'COAT'], r: 2 }, { k: 'chestskin', c: 'barnacle', name: ['BARNACLE', 'CHEST SKIN'], r: 2 },
    { k: 'emote', f: 'joy', name: ['EMOTE', 'TEARS OF JOY'], r: 1 }, { k: 'title', name: ['TITLE', 'SEA DOG'], r: 1 }, { k: 'trail', c: 'frost', name: ['FROST', 'BLADE TRAIL'], r: 2 },
    { k: 'ship', c: 'night', name: ['NIGHT HULL', 'SHIP'], r: 3 }, { k: 'emote', f: 'angry', name: ['EMOTE', 'FURIOUS'], r: 2 }, { k: 'hat', c: 'tricorn', name: ['TRICORN', 'HAT'], r: 2 },
    { k: 'sail', c: 'storm', name: ['STORMCLOTH', 'SAILS'], r: 2 }, { k: 'pet', p: 'parrot', name: ['PARROT', 'PET'], r: 3 }, { k: 'chestskin', c: 'bone', name: ['GILDED BONE', 'CHEST SKIN'], r: 3 },
    { k: 'title', name: ['TITLE', 'STORM RIDER'], r: 2 }, { k: 'emote', f: 'skull', name: ['EMOTE', 'SKULL LAUGH'], r: 3 }, { k: 'coat', c: 'admiral', name: ["ADMIRAL'S", 'COAT'], r: 3 },
    { k: 'trail', c: 'ember', name: ['EMBER', 'BLADE TRAIL'], r: 3 }, { k: 'ship', c: 'coral', name: ['CORAL QUEEN', 'SHIP'], r: 4 }, { k: 'emote', f: 'cool', name: ['EMOTE', 'COOL'], r: 2 },
    { k: 'name', c: '#7CFFB2', name: ['SEAFOAM', 'NAME COLOUR'], r: 3 }, { k: 'hat', c: 'hood', name: ['KRAKEN', 'HOOD'], r: 3 }, { k: 'flag', c: 'pose', name: ['FLAG PLANT', 'VICTORY POSE'], r: 3 },
    { k: 'chestskin', c: 'maw', name: ["KRAKEN'S MAW", 'CHEST SKIN'], r: 4 }, { k: 'title', name: ['TITLE', 'GHOST ADMIRAL'], r: 4 }, { k: 'pet', p: 'ghostcrab', name: ['GHOST CRAB', 'PET'], r: 4 },
    { k: 'coat', c: 'phantom', name: ['PHANTOM', 'CAPTAIN COAT'], r: 4 }, { k: 'sail', c: 'ghost', name: ['TATTERED', 'GHOST SAILS'], r: 4 }, { k: 'fleet', pal: 'ember', name: ['EMBER FLEET', 'SKILL SKIN'], r: 5 }
  ];
  var WHERE = { skill: 'NEW SKILL CARD', reroll: 'IN YOUR HOLD: USE IT ON THE ROLLS PAGE', pearl: 'PAID TO YOUR PURSE', mat: 'IN YOUR HOLD: FOR THE FORGE', beli: 'PAID TO YOUR PURSE', gems: 'PAID TO YOUR PURSE', luck: 'START IT BEFORE A FIGHT', chest: 'IN YOUR HOLD: OPEN IT ON DECK', emote: 'IN YOUR EMOTE WHEEL', title: 'SHOWN OVER YOUR NAME',
    pet: 'IT WALKS YOUR DECK', fleet: 'NEW SKILL CARD', lantern: 'HANGS ON YOUR MAST', sail: 'YOUR SHIP WEARS IT', flag: 'FLIES FROM YOUR MAST', coat: 'YOUR CAPTAIN WEARS IT',
    chestskin: 'YOUR CHESTS LOOK LIKE THIS', trail: 'YOUR CUTLASS LEAVES IT', ship: 'YOUR SHIP WEARS IT', hat: 'YOUR CAPTAIN WEARS IT', name: 'YOUR NAME IN CHAT' };

  /* ---------------- helpers ---------------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function fmt(n) { if (n >= 1e6) return (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M'; if (n >= 1e3) return (n / 1e3).toFixed(n % 1e3 ? 1 : 0) + 'K'; return '' + n; }
  function comma(n) { return ('' + Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hash(a, b) { var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  /* art-px primitives on a small canvas */
  function r(g, x, y, w, h, c) { if (c) g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); }
  function disc(g, x, y, rad, c) { if (c) g.fillStyle = c; var ri = Math.ceil(rad); for (var dy = -ri; dy <= ri; dy++) { var q = rad * rad - dy * dy; if (q < 0) continue; var w = Math.floor(Math.sqrt(q) + 0.3); g.fillRect(R(x) - w, R(y) + dy, w * 2 + 1, 1); } }
  function ell(g, x, y, rx, ry, c) { if (c) g.fillStyle = c; var ri = Math.ceil(ry); for (var dy = -ri; dy <= ri; dy++) { var q = 1 - dy * dy / (ry * ry); if (q < 0) continue; var w = Math.floor(rx * Math.sqrt(q) + 0.3); g.fillRect(R(x) - w, R(y) + dy, w * 2 + 1, 1); } }
  function poly(g, pts, c) { if (c) g.fillStyle = c; var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); } } }
  function line(g, x0, y0, x1, y1, w, c) { if (c) g.fillStyle = c; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor(w / 2); for (var i = 0; i <= n; i++) g.fillRect(R(lerp(x0, x1, i / n)) - o, R(lerp(y0, y1, i / n)) - o, w, w); }
  /* a 1-art-px dark outline around every solid pixel (the game's outline rule) */
  function outline(c, ink) { var w = c.width, h = c.height, o = mk(w + 2, h + 2), g = o.getContext('2d'), src = c.getContext('2d').getImageData(0, 0, w, h).data, x, y;
    g.fillStyle = ink || INK;
    for (y = -1; y <= h; y++) for (x = -1; x <= w; x++) { var me = (x >= 0 && y >= 0 && x < w && y < h) ? src[(y * w + x) * 4 + 3] : 0; if (me > 100) continue;
      var n = 0; for (var dy = -1; dy <= 1 && !n; dy++) for (var dx = -1; dx <= 1; dx++) { if (dx && dy) continue; var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && src[(yy * w + xx) * 4 + 3] > 100) { n = 1; break; } }
      if (n) g.fillRect(x + 1, y + 1, 1, 1); }
    g.drawImage(c, 1, 1); return o; }

  /* ---------------- THE GALLEON (the season's face). Units: a 100 x 92 design; s = art px per unit ---------------- */
  var FLEET_PAL = {
    ghost: { hull: '#0E2A26', hullD: '#081A18', rim: '#7CFFB2', sail: '#2E8A62', sailL: '#4AAA80', yard: '#123A33', port: '#C8FFE0', mast: '#0E1812', glow: '#3ABF86', alpha: 0.82 },
    ember: { hull: '#2A1A14', hullD: '#180E0A', rim: '#FF9A3C', sail: '#D8C8A8', sailL: '#F4E8CC', yard: '#3A2418', port: '#FFE070', mast: '#1A100A', glow: '#FF7A2A', alpha: 0.9 }
  };
  function galleon(pal, s, t) {
    var P = FLEET_PAL[pal], Wd = R(104 * s) + 4, Hd = R(94 * s) + 4, c = mk(Wd, Hd), g = c.getContext('2d');
    function U(v) { return R(v * s) + 2; } function L(v) { return Math.max(1, R(v * s)); }
    function rect(x, y, w, h, col) { r(g, U(x), U(y), L(w), L(h), col); }
    function pl(pts, col) { poly(g, pts.map(function (p) { return [p[0] * s + 2, p[1] * s + 2]; }), col); }
    var masts = [[28, 12], [52, 2], [76, 14]];
    masts.forEach(function (m) { rect(m[0] - 1, m[1], 3, 62 - m[1], P.mast); });
    g.globalAlpha = P.alpha;
    masts.forEach(function (m, i) { var mx = m[0], ty = m[1], rows = [[26, 13, ty + 6], [30, 15, ty + 22], [24, 11, ty + 40]];
      rows.forEach(function (q, j) { var w = q[0] - (i === 1 ? 0 : 2), h = q[1], y = q[2]; if (y + h > 60) h = 60 - y; if (h < 4) return;
        pl([[mx - w / 2, y], [mx + w / 2, y], [mx + w / 2 + 2, y + h], [mx - w / 2 - 2, y + h]], P.sail);
        pl([[mx - w / 2 + 2, y + 2], [mx - 1, y + 2], [mx - 2, y + h - 2], [mx - w / 2, y + h - 2]], P.sailL);
        rect(mx - w / 2 - 1, y - 1, w + 2, 2, P.yard);
        g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;   /* the tears: notches bitten out of the lower edge */
        pl([[mx - w / 4 - 2, y + h + 1], [mx - w / 4 + 2, y + h + 1], [mx - w / 4, y + h - 4]], '#000'); if (j !== 1) pl([[mx + w / 4 - 2, y + h + 1], [mx + w / 4 + 3, y + h + 1], [mx + w / 4 + 1, y + h - 5]], '#000');
        g.restore(); g.globalAlpha = P.alpha;
        rect(mx - w / 2 - 2, y + h - 1, w + 4, 1, P.rim); }); });
    g.globalAlpha = 1;
    masts.forEach(function (m) { pl([[m[0] + 1, m[1]], [m[0] + 11, m[1] + 2], [m[0] + 1, m[1] + 5]], P.rim); });
    line(g, U(86), U(58), U(100), U(44), L(2), P.mast);                                 /* bowsprit */
    pl([[2, 50], [26, 50], [26, 62], [92, 58], [100, 52], [93, 80], [18, 86], [4, 76]], P.hull);   /* hull with the stern castle */
    pl([[10, 76], [93, 72], [93, 80], [18, 86], [6, 78]], P.hullD);
    rect(2, 50, 24, 2, P.rim); rect(26, 60, 66, 2, P.rim); pl([[92, 58], [100, 52], [100, 54], [93, 60]], P.rim);
    for (var i = 0; i < 6; i++) { var px = 30 + i * 10.5, on = 0.6 + 0.4 * Math.sin((t || 0) / 300 + i * 1.7); g.globalAlpha = on; rect(px, 66, 5, 4, P.port); } g.globalAlpha = 1;
    rect(6, 54, 4, 3, P.port); rect(14, 54, 4, 3, P.port);
    return outline(c, '#04080A');
  }
  var GAL = {};
  function galleonCached(pal, s) { var k = pal + s; return GAL[k] || (GAL[k] = galleon(pal, s, 0)); }

  /* ---------------- ICONS (32 x 32 art px, bottom on y 30), cached, outlined ---------------- */
  var ICON = {};
  var FACE = '#F0B888', FACE_D = '#C47A56', MOUTH = '#5A1020';
  var DRAW = {
    beli: function (g) { [[9, 27], [9, 23], [23, 27], [23, 23], [23, 19]].forEach(function (p) { ell(g, p[0], p[1] + 1, 7, 3, '#C87E12'); ell(g, p[0], p[1], 7, 3, '#FFC83A'); r(g, p[0] - 4, p[1] - 1, 3, 1, '#FFF4B0'); });
      disc(g, 16, 17, 9, '#C87E12'); disc(g, 16, 16, 8, '#FFC83A'); disc(g, 16, 16, 5, '#E09A1C'); r(g, 14, 12, 2, 9, '#FFF4B0'); r(g, 16, 12, 3, 2, '#FFF4B0'); r(g, 16, 15, 3, 2, '#FFF4B0'); r(g, 16, 19, 3, 2, '#FFF4B0'); r(g, 11, 10, 3, 2, '#FFFFFF'); },
    pearl: function (g) { poly(g, [[2, 20], [8, 10], [24, 10], [30, 20], [24, 28], [8, 28]], '#7A5A8A'); poly(g, [[4, 20], [9, 12], [23, 12], [28, 20]], '#B890C8'); for (var i = 0; i < 5; i++) g.fillStyle = '#7A5A8A', g.fillRect(7 + i * 4, 12, 1, 8);
      poly(g, [[3, 20], [29, 20], [24, 28], [8, 28]], '#F2D8E8'); poly(g, [[6, 22], [26, 22], [23, 26], [9, 26]], '#FFB8D8'); ell(g, 16, 20, 6, 6, '#C8D0DC'); ell(g, 16, 20, 5, 5, '#FFFFFF'); ell(g, 17, 21, 4, 4, '#E4ECF8'); g.fillStyle = '#FFFFFF'; g.fillRect(13, 17, 2, 2); g.fillStyle = '#9AA6C0'; g.fillRect(18, 23, 2, 1); },
    mat: function (g) { function bar(x, y, a, b, c) { poly(g, [[x + 2, y], [x + 12, y], [x + 14, y + 6], [x, y + 6]], b); g.fillStyle = a; g.fillRect(x + 3, y, 8, 2); g.fillStyle = c; g.fillRect(x, y + 5, 14, 2); g.fillStyle = '#FFFFFF'; g.fillRect(x + 4, y + 1, 3, 1); }
      bar(2, 22, '#C8D4E4', '#8A9AB4', '#56647E'); bar(16, 22, '#C8D4E4', '#8A9AB4', '#56647E'); bar(9, 15, '#D8E2F0', '#9AAAC4', '#62708A'); bar(9, 8, '#E4ECF8', '#A8B6CE', '#6E7C96'); g.fillStyle = '#FFD23C'; g.fillRect(24, 6, 2, 6); g.fillRect(22, 8, 6, 2); },
    gems: function (g) { poly(g, [[8, 8], [24, 8], [30, 14], [16, 30], [2, 14]], '#C2246A'); poly(g, [[8, 8], [24, 8], [28, 14], [4, 14]], '#FF5A9A'); poly(g, [[4, 14], [16, 14], [16, 29]], '#FF5A9A');
      poly(g, [[12, 8], [20, 8], [22, 14], [10, 14]], '#FF8ABA'); r(g, 9, 9, 4, 2, '#FFE0EE'); r(g, 7, 15, 2, 4, '#FFC8E0'); },
    luck: function (g, rw) { var L = RC[rw.r], Ld = RD[rw.r]; r(g, 13, 2, 6, 4, '#A0662E'); r(g, 13, 2, 6, 1, '#D29A5A'); r(g, 14, 6, 4, 4, '#BFE8F0'); ell(g, 16, 20, 9, 10, '#BFE8F0'); ell(g, 16, 21, 8, 8, L); r(g, 8, 18, 16, 3, L); ell(g, 16, 24, 6, 5, Ld);
      r(g, 10, 13, 2, 6, '#FFFFFF'); [[14, 18], [18, 18], [14, 22], [18, 22]].forEach(function (p) { r(g, p[0] - 1, p[1] - 1, 3, 3, '#FFFFFF'); }); r(g, 15, 23, 2, 4, '#FFFFFF'); },
    kraken: function (g) { r(g, 4, 17, 24, 12, '#2A2238'); r(g, 4, 26, 24, 3, '#17121F'); ell(g, 16, 17, 13, 8, '#473B5C'); r(g, 2, 17, 28, 8, '#2A2238'); r(g, 3, 16, 26, 2, '#A092D0');
      [8, 12, 16, 20, 24].forEach(function (x) { r(g, x, 10, 1, 7, '#17121F'); }); [[8, 0], [16, -2], [24, 0]].forEach(function (q) { var x = q[0], y = q[1]; r(g, x - 1, y + 5, 2, 5, '#E05A2E'); r(g, x - 3, y + 3, 2, 3, '#E05A2E'); r(g, x + 1, y + 2, 2, 4, '#FF9454'); r(g, x - 3, y + 3, 1, 1, '#FFB890'); r(g, x + 1, y + 2, 1, 1, '#FFB890'); });
      r(g, 1, 27, 4, 2, '#6A1C44'); r(g, 27, 27, 4, 2, '#6A1C44'); r(g, 0, 25, 2, 2, '#6A1C44'); r(g, 30, 25, 2, 2, '#6A1C44');
      [6, 24].forEach(function (x) { r(g, x, 18, 3, 11, '#6A1C44'); [20, 23, 26].forEach(function (y) { r(g, x + 1, y, 1, 1, '#19D3C5'); }); }); disc(g, 16, 23, 4, '#FFE8C0'); disc(g, 16, 23, 2, '#FFF8E8'); r(g, 14, 21, 1, 1, '#FFFFFF'); },
    emote: function (g, rw) { var f = rw.f, sk = f === 'skull' ? '#F4EEDC' : f === 'angry' ? '#F08A6A' : FACE, sd = f === 'skull' ? '#B8AC90' : FACE_D;
      disc(g, 16, 17, 13, sd); disc(g, 15, 16, 12, sk); r(g, 9, 9, 3, 2, '#FFFFFF');
      if (f === 'grin') { r(g, 10, 12, 3, 4, INK); r(g, 19, 12, 3, 4, INK); r(g, 9, 19, 14, 6, MOUTH); r(g, 10, 19, 12, 2, '#FFFFFF'); r(g, 12, 23, 8, 2, '#E05A6A'); }
      if (f === 'smug') { r(g, 9, 13, 5, 2, INK); r(g, 18, 13, 5, 2, INK); r(g, 9, 11, 5, 1, FACE_D); r(g, 18, 11, 5, 1, FACE_D); r(g, 13, 22, 7, 2, MOUTH); r(g, 19, 20, 2, 2, MOUTH); }
      if (f === 'shock') { disc(g, 11, 13, 3, '#FFFFFF'); disc(g, 20, 13, 3, '#FFFFFF'); r(g, 11, 13, 2, 2, INK); r(g, 20, 13, 2, 2, INK); ell(g, 15, 23, 3, 4, MOUTH); r(g, 24, 4, 3, 6, '#4AA0FF'); }
      if (f === 'joy') { r(g, 8, 13, 2, 1, INK); r(g, 10, 12, 2, 1, INK); r(g, 12, 13, 2, 1, INK); r(g, 18, 13, 2, 1, INK); r(g, 20, 12, 2, 1, INK); r(g, 22, 13, 2, 1, INK);
        r(g, 9, 18, 13, 5, MOUTH); r(g, 10, 18, 11, 2, '#FFFFFF'); r(g, 4, 14, 3, 7, '#4AA0FF'); r(g, 25, 14, 3, 7, '#4AA0FF'); r(g, 4, 14, 1, 2, '#C2E2FF'); }
      if (f === 'angry') { line(g, 8, 10, 13, 13, 2, INK); line(g, 22, 10, 17, 13, 2, INK); r(g, 10, 14, 3, 3, INK); r(g, 18, 14, 3, 3, INK); r(g, 11, 22, 9, 2, MOUTH); r(g, 10, 23, 2, 2, MOUTH); r(g, 19, 23, 2, 2, MOUTH); r(g, 24, 6, 4, 4, '#FF2E63'); }
      if (f === 'cool') { r(g, 6, 11, 20, 5, INK); r(g, 8, 12, 3, 1, '#4AA0FF'); r(g, 18, 12, 3, 1, '#4AA0FF'); r(g, 14, 21, 7, 2, MOUTH); r(g, 20, 19, 2, 2, MOUTH); }
      if (f === 'skull') { r(g, 9, 12, 5, 5, INK); r(g, 18, 12, 5, 5, INK); r(g, 15, 18, 2, 2, INK); r(g, 9, 21, 14, 5, INK); for (var x = 10; x < 22; x += 3) r(g, x, 21, 2, 4, '#F4EEDC'); r(g, 25, 3, 2, 2, '#FFD23C'); r(g, 3, 6, 2, 2, '#FFD23C'); } },
    title: function (g, rw) { var c = RC[rw.r], cd = RD[rw.r]; poly(g, [[1, 13], [7, 13], [7, 25], [1, 25], [4, 19]], cd); poly(g, [[31, 13], [25, 13], [25, 25], [31, 25], [28, 19]], cd);
      r(g, 5, 10, 22, 13, '#E8D8B0'); r(g, 5, 10, 22, 2, '#FFF4DC'); r(g, 5, 21, 22, 2, '#B8A47C'); r(g, 5, 10, 2, 13, c); r(g, 25, 10, 2, 13, c);
      r(g, 9, 15, 4, 3, '#5A3A1E'); r(g, 14, 15, 3, 3, '#5A3A1E'); r(g, 18, 15, 5, 3, '#5A3A1E'); disc(g, 16, 6, 3, c); r(g, 16, 2, 1, 2, '#FFFFFF'); },
    pet: function (g, rw) { var p = rw.p;
      if (p === 'parrot') { r(g, 4, 27, 24, 3, '#6A4426'); r(g, 13, 21, 4, 9, '#2A62C8'); ell(g, 16, 17, 6, 8, '#2EB84A'); ell(g, 18, 18, 3, 6, '#1E7A34'); disc(g, 15, 8, 5, '#E83A2A'); r(g, 12, 6, 3, 3, '#FFFFFF'); r(g, 13, 7, 1, 1, INK);
        poly(g, [[9, 7], [5, 10], [9, 12]], '#F0C040'); r(g, 13, 24, 2, 4, '#F0C040'); r(g, 18, 24, 2, 4, '#F0C040'); return; }
      var body = p === 'ghostcrab' ? '#19D3C5' : '#E8701E', dk = p === 'ghostcrab' ? '#118E92' : '#A83C10';
      if (p === 'ghostcrab') g.globalAlpha = 0.85;
      for (var i = 0; i < 3; i++) { line(g, 9 - i * 2, 25 + i, 5 - i * 2, 29, 1, dk); line(g, 23 + i * 2, 25 + i, 27 + i * 2, 29, 1, dk); }
      ell(g, 16, 23, 10, 6, dk); ell(g, 16, 22, 9, 5, body); r(g, 11, 19, 5, 2, p === 'ghostcrab' ? '#E8FFF9' : '#FFA848');
      disc(g, 5, 14, 4, body); disc(g, 27, 14, 4, body); r(g, 3, 8, 3, 5, body); r(g, 26, 8, 3, 5, body); r(g, 5, 10, 1, 3, dk); r(g, 26, 10, 1, 3, dk); line(g, 7, 17, 10, 21, 2, dk); line(g, 25, 17, 22, 21, 2, dk);
      r(g, 12, 12, 2, 6, dk); r(g, 18, 12, 2, 6, dk); r(g, 11, 10, 4, 4, '#FFFFFF'); r(g, 17, 10, 4, 4, '#FFFFFF'); r(g, 12, 11, 2, 2, INK); r(g, 18, 11, 2, 2, INK); g.globalAlpha = 1; },
    coat: function (g, rw) { var C = { storm: ['#3A5A8A', '#24406A', '#C8D0DC'], admiral: ['#1A2A6A', '#101A48', '#FFC83A'], phantom: ['#1E5A4C', '#123A32', '#7CFFB2'] }[rw.c];
      poly(g, [[8, 4], [24, 4], [30, 11], [28, 30], [19, 30], [16, 12], [13, 30], [4, 30], [2, 11]], C[0]); poly(g, [[16, 12], [19, 30], [28, 30], [28, 24]], C[1]);
      poly(g, [[11, 4], [16, 12], [13, 16], [9, 6]], C[2]); poly(g, [[21, 4], [16, 12], [19, 16], [23, 6]], C[2]); [16, 20, 24].forEach(function (y) { r(g, 11, y, 2, 2, C[2]); r(g, 19, y, 2, 2, C[2]); });
      if (rw.c === 'admiral') { r(g, 2, 8, 7, 3, '#FFC83A'); r(g, 23, 8, 7, 3, '#FFC83A'); r(g, 2, 11, 1, 3, '#FFC83A'); r(g, 29, 11, 1, 3, '#FFC83A'); } },
    hat: function (g, rw) { if (rw.c === 'tricorn') { ell(g, 16, 15, 9, 7, '#3A2418'); r(g, 7, 15, 18, 4, '#3A2418'); poly(g, [[1, 18], [31, 18], [26, 25], [16, 21], [6, 25]], '#2A1A14'); r(g, 3, 18, 26, 2, '#FFC83A'); r(g, 12, 10, 3, 3, '#4E3424'); disc(g, 16, 14, 2, '#F4EEDC'); return; }
      ell(g, 16, 14, 12, 11, '#6A1C44'); r(g, 4, 14, 24, 10, '#6A1C44'); ell(g, 16, 18, 7, 6, '#24102F'); r(g, 6, 9, 3, 2, '#9A3462');
      [5, 11, 21, 27].forEach(function (x, i) { r(g, x - 1, 22, 3, 7 + (i % 2) * 2, '#6A1C44'); r(g, x, 24, 1, 1, '#19D3C5'); r(g, x, 27, 1, 1, '#19D3C5'); }); r(g, 12, 16, 2, 2, '#19D3C5'); r(g, 18, 16, 2, 2, '#19D3C5'); },
    sail: function (g, rw) { var C = { coral: ['#FF7A6A', '#FFD0B0', '#C2503A'], storm: ['#5A6A8A', '#8A9AB8', '#3A4660'], ghost: ['#4AAA80', '#7CFFB2', '#2E8A62'] }[rw.c];
      r(g, 15, 1, 2, 28, '#5A3A1E'); r(g, 5, 4, 22, 2, '#4E3424'); if (rw.c === 'ghost') g.globalAlpha = 0.85;
      poly(g, [[5, 6], [27, 6], [29, 21], [3, 21]], C[0]); r(g, 7, 10, 18, 3, C[1]); r(g, 6, 16, 20, 2, C[2]); if (rw.c === 'ghost') { r(g, 9, 18, 3, 4, 'rgba(0,0,0,0)'); g.clearRect(9, 18, 3, 3); g.clearRect(21, 13, 2, 4); g.clearRect(13, 7, 2, 2); }
      g.globalAlpha = 1; poly(g, [[3, 23], [29, 23], [26, 29], [6, 29]], '#6A4426'); r(g, 3, 23, 26, 1, '#A0662E'); },
    ship: function (g, rw) { var C = { night: ['#141828', '#4AA0FF', '#2A3050', '#8CC2F8'], coral: ['#C2503A', '#FFC83A', '#FFE0C8', '#FF7A6A'] }[rw.c];
      r(g, 15, 1, 2, 20, '#3A2418'); poly(g, [[6, 4], [26, 4], [27, 17], [5, 17]], C[2]); r(g, 7, 9, 18, 2, C[3]); r(g, 9, 2, 14, 2, '#3A2418');
      poly(g, [[1, 18], [31, 17], [27, 29], [5, 29]], C[0]); r(g, 1, 18, 30, 2, C[1]); [8, 14, 20].forEach(function (x) { r(g, x, 22, 3, 2, C[1]); }); },
    chestskin: function (g, rw) { var C = { barnacle: ['#76461F', '#A0662E', '#B4BAC2', '#2A561C'], bone: ['#DDD0AA', '#FBF5E2', '#FFC83A', '#B4A47E'], maw: ['#6A1C44', '#9A3462', '#F4EEDC', '#19D3C5'] }[rw.c];
      r(g, 4, 16, 24, 13, C[0]); ell(g, 16, 16, 12, 7, C[1]); r(g, 4, 16, 24, 2, C[1]); r(g, 4, 18, 24, 2, C[0]);
      if (rw.c === 'barnacle') { [[7, 22], [12, 26], [22, 21], [25, 26], [9, 12]].forEach(function (p) { disc(g, p[0], p[1], 2, C[2]); r(g, p[0], p[1], 1, 1, '#2E3139'); }); r(g, 20, 9, 2, 8, C[3]); r(g, 23, 12, 2, 5, C[3]); }
      if (rw.c === 'bone') { r(g, 8, 10, 3, 19, C[2]); r(g, 21, 10, 3, 19, C[2]); r(g, 4, 25, 24, 1, C[3]); r(g, 14, 19, 4, 5, C[2]); r(g, 15, 21, 2, 2, INK); }
      if (rw.c === 'maw') { for (var x = 5; x < 27; x += 4) poly(g, [[x, 18], [x + 3, 18], [x + 1.5, 22]], C[2]); disc(g, 16, 12, 3, C[3]); r(g, 16, 11, 1, 3, INK); r(g, 5, 26, 22, 3, '#3E0E2A'); }
      r(g, 25, 2, 2, 6, '#FFFFFF'); r(g, 23, 4, 6, 2, '#FFFFFF'); },
    trail: function (g, rw) { var c = rw.c === 'frost' ? '#9CE8FF' : '#FF8A3C', cd = rw.c === 'frost' ? '#4AA0FF' : '#E0501E';
      for (var a = 0; a < 1; a += 0.03) { var an = Math.PI * (0.95 + a * 0.75), rr = 14, th = 1 + a * 4; r(g, 17 + Math.cos(an) * rr, 19 + Math.sin(an) * rr, th, th, a > 0.5 ? c : cd); }
      line(g, 9, 26, 24, 7, 3, '#C8D0DC'); line(g, 10, 24, 24, 7, 1, '#F4F7FB'); r(g, 6, 24, 8, 3, '#FFC83A'); r(g, 5, 27, 3, 3, '#6A4426'); r(g, 22, 5, 3, 3, '#FFFFFF'); },
    lantern: function (g) { ell(g, 16, 18, 13, 12, 'rgba(124,255,178,0.25)'); r(g, 14, 1, 4, 3, '#2E3139'); r(g, 9, 4, 14, 3, '#2E3139'); r(g, 10, 7, 12, 18, '#7CFFB2'); r(g, 12, 9, 8, 14, '#C8FFE0');
      ell(g, 16, 17, 3, 5, '#FFFFFF'); r(g, 9, 7, 2, 18, '#2E3139'); r(g, 21, 7, 2, 18, '#2E3139'); r(g, 15, 7, 2, 18, '#2E3139'); r(g, 8, 25, 16, 3, '#2E3139'); r(g, 11, 28, 10, 2, '#2E3139'); },
    flag: function (g, rw) { if (rw.c === 'pose') { ell(g, 12, 29, 10, 3, '#D8B070'); r(g, 11, 3, 2, 26, '#5A3A1E'); poly(g, [[13, 4], [29, 6], [26, 11], [29, 16], [13, 15]], '#FFC83A'); r(g, 17, 8, 5, 4, '#C87E12'); r(g, 20, 20, 3, 3, '#FFF4B0'); r(g, 4, 22, 2, 2, '#FFF4B0'); return; }
      r(g, 7, 2, 2, 28, '#5A3A1E'); poly(g, [[9, 3], [29, 5], [26, 11], [29, 18], [9, 16]], '#141828'); r(g, 15, 7, 6, 5, '#7CFFB2'); r(g, 16, 9, 1, 1, '#141828'); r(g, 19, 9, 1, 1, '#141828'); line(g, 13, 13, 23, 15, 1, '#7CFFB2'); line(g, 13, 15, 23, 13, 1, '#7CFFB2'); },
    name: function (g, rw) { r(g, 2, 9, 28, 15, '#141828'); r(g, 2, 9, 28, 2, '#2A3050'); var c = rw.c; [[5, 13, 3, 7], [8, 13, 2, 2], [8, 16, 2, 2], [10, 13, 2, 7], [14, 13, 5, 2], [14, 15, 2, 5], [17, 17, 2, 3], [21, 13, 2, 7], [23, 13, 4, 2], [23, 16, 3, 2]].forEach(function (q) { r(g, q[0], q[1], q[2], q[3], c); });
      poly(g, [[22, 25], [28, 25], [25, 31]], c); }
  };
  function iconCanvas(rw) {
    var key = rw.k + (rw.f || rw.c || rw.p || rw.t || rw.pal || '') + rw.r; if (ICON[key]) return ICON[key];
    if (rw.k === 'fleet') return (ICON[key] = galleonCached(rw.pal, 0.42));
    var c = mk(32, 32), g = c.getContext('2d'); (rw.k === 'chest' ? DRAW.kraken : DRAW[rw.k])(g, rw); return (ICON[key] = outline(c, '#0A0612'));
  }
  var CH_SCALE = {};
  function chestScale(m, g) { if (CH_SCALE[m]) return CH_SCALE[m]; for (var s = 0.01; s < 4; s += 0.005) if (window.CHESTS.mult(s, g) === m) return (CH_SCALE[m] = s); return (CH_SCALE[m] = m / 6); }
  /* draw a reward's picture with its bottom-centre at (cx, by), m screen px per art px */
  function drawIcon(g, rw, cx, by, m, t) {
    if (rw.k === 'chest' && rw.t !== 'kraken' && window.CHESTS && CHESTS.mult) {
      try { CHESTS.draw(g, rw.t, (CHESTS.pick && CHESTS.pick[rw.t]) || 'A', cx, by, chestScale(m, g), t || 0, 'closed', { noShadow: true }); return; } catch (e) { ERR.push('chest ' + e.message); }
    }
    var c = iconCanvas(rw); g.imageSmoothingEnabled = false; g.drawImage(c, R(cx - c.width * m / 2), R(by - c.height * m), c.width * m, c.height * m);
  }

  /* ---------------- state ---------------- */
  function font(px) { return px + 'px "Jersey 25", monospace'; }
  /* TEXT ON THE GRID (fix round 284c): Jersey 25 has 2-px stems at 24 px and 4-px stems at 48 px. Every word is drawn once into a small sprite at one of those
     two sizes, its soft edge cut to solid pixels, and a solid dark outline grown around it (2 px, or 4 px for the big size). No soft text edges on the page. */
  var TS = {}, TSn = 0, TM = null;
  function tsize(px) { return px >= 32 ? 48 : 24; }
  /* text on the art grid: every string is set at 12 px (the font's own pixel size), glyph by glyph on whole pixels, cut to hard pixels, given a 1-px ink edge, then blown up x2 (24) or x4 (48) */
  var ADV = {};
  function adv(ch) { var a = ADV[ch]; if (a === undefined) { if (!TM) TM = mk(4, 4).getContext('2d'); TM.font = font(24); a = ADV[ch] = Math.max(1, Math.round(TM.measureText(ch).width)); } return a; }
  function tw12(s) { var w = 0; for (var i = 0; i < s.length; i++) w += adv(s.charAt(i)); return w; }
  function tsprite(s, size, col, o, ink) { var key = size + col + o + ink + s, c = TS[key]; if (c) return c; if (TSn++ > 900) { TS = {}; TSn = 0; }
    var k = size / 24, e = o ? 2 : 0, w = tw12(s), W2 = w + 2 + e * 2, H2 = 32 + e * 2;
    var a = mk(W2, H2), x = a.getContext('2d'); x.font = font(24); x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; var px = e + 1; for (var q = 0; q < s.length; q++) { x.fillText(s.charAt(q), px, e + 24); px += adv(s.charAt(q)); }
    var im = x.getImageData(0, 0, W2, H2), d = im.data, n = W2 * H2, m = new Uint8Array(n), g1 = new Uint8Array(n), i, xx, yy;
    for (i = 0; i < n; i++) m[i] = d[i * 4 + 3] >= 110 ? 1 : 0;
    if (e) for (yy = 0; yy < H2; yy++) for (xx = 0; xx < W2; xx++) { if (!m[yy * W2 + xx]) continue; for (var dy = -e; dy <= e; dy++) for (var dx = -e; dx <= e; dx++) { var X = xx + dx, Y = yy + dy; if (X >= 0 && Y >= 0 && X < W2 && Y < H2) g1[Y * W2 + X] = 1; } }
    var cr = parseInt(col.slice(1, 3), 16), cg = parseInt(col.slice(3, 5), 16), cb = parseInt(col.slice(5, 7), 16), ir = parseInt(ink.slice(1, 3), 16), ig = parseInt(ink.slice(3, 5), 16), ib = parseInt(ink.slice(5, 7), 16);
    for (i = 0; i < n; i++) { if (m[i]) { d[i * 4] = cr; d[i * 4 + 1] = cg; d[i * 4 + 2] = cb; d[i * 4 + 3] = 255; } else if (g1[i]) { d[i * 4] = ir; d[i * 4 + 1] = ig; d[i * 4 + 2] = ib; d[i * 4 + 3] = 255; } else d[i * 4 + 3] = 0; }
    x.putImageData(im, 0, 0); var b = mk(W2 * k, H2 * k), bx = b.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(a, 0, 0, W2 * k, H2 * k); b.tw = w * k; b.pad = (e + 1) * k; b.top = (e + 24) * k; return (TS[key] = b); }
  function hex6(c) { if (c.charAt(0) === '#' && c.length === 7) return c; return '#FFFFFF'; }
  function txt(s, x, y, px, col, al, o) { o = o || {}; s = '' + s; var size = tsize(px), ol = o.ow === 0 ? 0 : (size === 48 ? 4 : 2), c = tsprite(s, size, hex6(col), ol, hex6(o.ink || INK));
    if (o.maxW && c.tw > o.maxW && size === 48) { size = 24; ol = o.ow === 0 ? 0 : 2; c = tsprite(s, size, hex6(col), ol, hex6(o.ink || INK)); }
    var lx = al === 'center' ? x - c.tw / 2 : al === 'right' ? x - c.tw : x; g.drawImage(c, snap(lx) - c.pad, snap(y) - c.top); return size; }
  function tw(s, px) { return tw12('' + s) * (tsize(px) / 24); }
  /* ================= KIT PARTS (new) ================= */
  /* ---------- THE 60 REWARDS, round 284 (his Q3, DECISIONS 2026-12-17 02:44: premium carries POWER: extra chests, rerolls, potions and the GHOST FLEET skill;
     the free track gets chests and a strong rare skill). Every number is a proposal. ---------- */
  /* the reroll die and the lighthouse, redrawn in fix round 284c: three lit faces, shaded pips, a rim light; a tapered tower with a lamp room, rail, rock and two beams */
  DRAW.reroll = function (g, rw) { var F = rw.c === 'fruit', G = rw.c === 'grade', c = F ? '#FF4E92' : G ? '#E09A10' : '#3E96FF', cd = F ? '#B81E62' : G ? '#8A5A0E' : '#1A56B4', cl = F ? '#FFB0D0' : G ? '#FFF0A8' : '#A8D4FF';   /* 289: G = a GRADE reroll: gold pips, no crew hat */
    poly(g, [[16, 7], [28, 13], [28, 25], [16, 31], [4, 25], [4, 13]], '#8E98AE');                       /* the whole cube, in its darkest face colour */
    poly(g, [[16, 7], [28, 13], [16, 19], [4, 13]], '#FFFFFF'); poly(g, [[4, 13], [16, 19], [16, 31], [4, 25]], '#D4DBE8');   /* top face, left face */
    r(g, 5, 13, 1, 12, '#EEF2F8'); r(g, 16, 19, 1, 12, '#6E7890'); r(g, 27, 14, 1, 11, '#A8B2C6'); line(g, 5, 13, 16, 8, 1, '#FFFFFF'); r(g, 5, 24, 11, 1, '#AEB8CC'); r(g, 17, 29, 5, 1, '#6E7890');
    [[15, 11, 3, 2], [9, 13, 2, 1], [21, 13, 2, 1]].forEach(function (q) { r(g, q[0], q[1], q[2], q[3], c); }); r(g, 15, 11, 1, 1, cl);                                  /* top: three pips */
    [[7, 16], [11, 22]].forEach(function (q) { r(g, q[0], q[1], 3, 3, c); r(g, q[0], q[1], 1, 1, cl); r(g, q[0] + 2, q[1] + 2, 1, 1, cd); });                              /* left: two */
    [[19, 21], [23, 17], [23, 24], [19, 27]].forEach(function (q) { r(g, q[0], q[1], 2, 3, cd); });                                                                       /* right: four, in shade */
    if (F) { r(g, 15, 2, 2, 6, '#5A3A1E'); r(g, 15, 2, 1, 6, '#8A5A2E'); poly(g, [[17, 4], [21, 0], [26, 1], [25, 5], [20, 6]], '#2EB84A'); r(g, 20, 2, 4, 1, '#7AE88A'); r(g, 22, 4, 3, 1, '#1E7A34'); }
    else if (!G) { r(g, 9, 5, 14, 2, '#FFC83A'); r(g, 9, 5, 14, 1, '#FFF0A8'); poly(g, [[11, 5], [12, 0], [20, 0], [21, 5]], '#24346A'); r(g, 12, 0, 8, 1, '#3A4E92'); r(g, 15, 2, 2, 2, '#F4EEDC'); } };
  DRAW.skill = function (g, rw) {
    poly(g, [[13, 8], [0, 2], [0, 14]], '#FFE878'); poly(g, [[13, 8], [0, 5], [0, 11]], '#FFF8C8'); poly(g, [[19, 8], [32, 3], [32, 13]], '#FFE878'); poly(g, [[19, 8], [32, 6], [32, 10]], '#FFF8C8');   /* the two beams, a bright core */
    poly(g, [[16, 0], [21, 4], [11, 4]], '#C22A22'); r(g, 15, 0, 2, 1, '#FF8A70'); r(g, 11, 4, 10, 1, '#7A1410');                                       /* the cap */
    r(g, 12, 5, 8, 6, '#2E3139'); r(g, 13, 6, 6, 4, '#FFE878'); r(g, 14, 6, 3, 3, '#FFFFFF'); r(g, 16, 5, 1, 6, '#2E3139');                              /* the lamp room */
    r(g, 9, 11, 14, 2, '#3A3F4A'); r(g, 9, 11, 14, 1, '#6A7284'); r(g, 9, 9, 1, 2, '#3A3F4A'); r(g, 22, 9, 1, 2, '#3A3F4A');                              /* the gallery and its rail */
    poly(g, [[11, 13], [21, 13], [23, 27], [9, 27]], '#F4EEDC'); poly(g, [[18, 13], [21, 13], [23, 27], [19, 27]], '#C8BEA4'); r(g, 11, 13, 1, 14, '#FFFFFF');   /* the tapered tower, a shaded side, a rim light */
    poly(g, [[11, 16], [21, 16], [22, 19], [10, 19]], '#E83A2A'); poly(g, [[18, 16], [21, 16], [22, 19], [19, 19]], '#A81E18'); poly(g, [[10, 22], [22, 22], [23, 25], [9, 25]], '#E83A2A'); poly(g, [[19, 22], [22, 22], [23, 25], [19, 25]], '#A81E18');
    r(g, 15, 24, 2, 3, '#2E3139'); r(g, 14, 14, 2, 2, '#4AA0FF');                                                                                       /* a door, a window */
    poly(g, [[4, 31], [7, 27], [25, 27], [29, 31]], '#4A5262'); r(g, 7, 27, 18, 1, '#7A8498'); r(g, 3, 30, 6, 1, '#9CE8FF'); r(g, 24, 30, 6, 1, '#9CE8FF'); r(g, 12, 29, 4, 1, '#3A3F4A'); };

  /* ---------- THE GHOST FLAGSHIP (fix round 284c): one sprite, drawn in art px, shown at the page's 4 px per art px.
     One story light: a dark hull with a ghost-green rim, glowing portholes, cabin windows and lanterns, torn sails with holes and ragged hems.
     Design space 132 x 80 (u = 1); u scales it (0.34 = the card icon, 0.75 = the claim, 1 = the page). ---------- */
  var GSHIP = {};
  function ghostShip(u) { u = u || 1; if (GSHIP[u]) return GSHIP[u]; var c = mk(R(134 * u) + 2, R(82 * u) + 2), x = c.getContext('2d');
    function U(v) { return R(v * u) + 1; } function N(v) { return Math.max(1, R(v * u)); }
    function rc(a, b, w, h, col) { x.fillStyle = col; x.fillRect(U(a), U(b), N(w), N(h)); } function pl(pts, col) { poly(x, pts.map(function (q) { return [q[0] * u + 1, q[1] * u + 1]; }), col); }
    function ln(a, b, a2, b2, col) { line(x, U(a), U(b), U(a2), U(b2), 1, col); }
    var MAST = '#0A1418', SA = '#1C5C50', SL = '#3FAE88', SD = '#113A38', RIM = '#9CFFCB', masts = [[36, 18], [66, 4], [94, 16]];
    if (u >= 0.6) { ln(66, 5, 4, 50, '#1A4A40'); ln(66, 5, 130, 42, '#1A4A40'); ln(36, 19, 4, 50, '#1A4A40'); ln(94, 17, 130, 42, '#1A4A40'); }
    masts.forEach(function (m) { rc(m[0] - 1, m[1], 2, 58 - m[1], MAST); });
    var SAILS = [[36, 22, 24, 12], [36, 36, 28, 14], [66, 8, 28, 13], [66, 23, 36, 15], [66, 40, 32, 14], [94, 20, 22, 12], [94, 34, 26, 13]];
    SAILS.forEach(function (S2, si) { var mx = S2[0], y = S2[1], w = S2[2], h = S2[3], x0 = mx - w / 2;
      pl([[x0, y], [x0 + w, y], [x0 + w + 2, y + h], [x0 - 2, y + h]], SA); pl([[x0 + 1, y + 1], [x0 + w * 0.36, y + 1], [x0 + w * 0.3, y + h - 1], [x0 - 1, y + h - 1]], SL); pl([[x0 + w * 0.78, y + 1], [x0 + w, y + 1], [x0 + w + 2, y + h], [x0 + w * 0.8, y + h]], SD);
      for (var sm = 5; sm < w - 1; sm += 5) rc(x0 + sm, y + 1, 1, h - 1, SD);                                   /* cloth seams */
      rc(x0, y + R(h * 0.45), w + 1, 1, '#0E302E'); for (var rp = 3; rp < w; rp += 6) rc(x0 + rp, y + R(h * 0.45) + 1, 1, 1, '#58C89A');   /* the reef band and its ties */
      rc(x0, y + 1, w, 1, '#58C89A'); rc(x0 - 2, y + h - 2, w + 4, 2, SD); rc(x0 - 1, y, 1, h, RIM); rc(x0, y + 1, 1, h - 2, '#58C89A');
      for (var pt = 0; pt < 2; pt++) { var ptx = x0 + 4 + hash(si, pt + 60) * (w - 10), pty = y + 3 + hash(si, pt + 70) * (h - 8); rc(ptx, pty, 3, 3, '#2A7C66'); rc(ptx, pty, 3, 1, '#58C89A'); }   /* patches */
      /* torn: a ragged hem, holes and a slit */
      x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (var k = -2; k < w + 3; k += 1 / u) { var d = Math.floor(hash(si * 31 + R(k * u / 2), 7) * 6); if (d > 1) x.fillRect(U(x0 + k), U(y + h) - N(d - 1), 1, N(d)); }
      for (var q = 0; q < 4; q++) { var hx = x0 + 3 + hash(si, q + 20) * (w - 9), hy = y + 2 + hash(si, q + 40) * (h - 8), hw = 2 + R(hash(si, q) * 2), hh = 2 + R(hash(q, si) * 3); x.fillRect(U(hx), U(hy), N(hw), N(hh)); x.fillRect(U(hx + 1), U(hy + hh), N(1), N(1)); x.fillRect(U(hx - 1), U(hy + 1), N(1), N(1)); }
      x.fillRect(U(x0 + w * (0.45 + hash(si, 3) * 0.3)), U(y + h * 0.4), 1, N(h * 0.6)); x.restore();
      rc(mx - w / 2 - 2, y - 1, w + 4, 2, '#0E2A26'); rc(mx - w / 2 - 2, y - 1, w + 4, 1, '#1E5A4A'); });
    pl([[97, 22], [124, 45], [99, 46]], SD); pl([[98, 26], [116, 43], [100, 44]], SA); x.save(); x.globalCompositeOperation = 'destination-out'; x.fillRect(U(104), U(36), N(3), N(3)); x.fillRect(U(110), U(41), N(2), N(4)); x.restore();   /* the jib */
    masts.forEach(function (m, i) { pl([[m[0] + 1, m[1] - 3], [m[0] + 12, m[1] - 1], [m[0] + 8, m[1] + 1], [m[0] + 12, m[1] + 3], [m[0] + 1, m[1] + 2]], i === 1 ? '#7CFFB2' : '#3ABF86'); rc(m[0] - 1, m[1] - 4, 2, 4, MAST); });
    ln(116, 53, 131, 42, MAST); ln(116, 54, 131, 43, MAST);
    /* the hull: dark, planked, with a raised stern castle */
    pl([[4, 48], [28, 48], [28, 58], [108, 58], [118, 52], [128, 49], [123, 63], [114, 74], [24, 78], [10, 72], [4, 62]], '#0F272C'); pl([[6, 68], [118, 68], [114, 74], [24, 78], [10, 72]], '#08171B'); for (var pk = 0; pk < 9; pk++) { rc(14 + pk * 12, 59, 1, 4, '#0A1C20'); rc(20 + pk * 12, 64, 1, 4, '#0A1C20'); } rc(30, 67, 86, 1, '#2E8A6A');
    rc(6, 63, 116, 1, '#1A3A42'); rc(8, 66, 112, 1, '#16323A'); rc(12, 71, 102, 1, '#0E2228');
    rc(4, 48, 24, 1, RIM); rc(28, 58, 80, 1, RIM); ln(108, 58, 118, 52, RIM); ln(118, 52, 128, 49, RIM); rc(27, 48, 1, 10, '#3ABF86'); rc(4, 49, 24, 1, '#1E5A4A'); rc(28, 59, 80, 1, '#1E5A4A');
    for (var b = 0; b < 12; b++) rc(6 + b * 2, 46, 1, 2, '#1E5A4A'); rc(4, 45, 24, 1, '#3ABF86');                         /* the stern rail */
    for (var b2 = 0; b2 < 26; b2++) rc(30 + b2 * 3, 56, 1, 2, '#1E5A4A'); rc(28, 55, 80, 1, '#2E8A6A');                   /* the deck rail */
    [8, 14, 20].forEach(function (wx) { rc(wx - 1, 51, 5, 6, '#07151A'); rc(wx, 52, 3, 4, '#E8FFF9'); rc(wx, 54, 3, 2, '#7CFFB2'); rc(wx + 1, 52, 1, 4, '#07151A'); });   /* cabin windows */
    for (var p = 0; p < 8; p++) { var px = 34 + p * 10; rc(px - 1, 61, 5, 5, '#07151A'); rc(px, 62, 3, 3, '#7CFFB2'); rc(px + 1, 62, 1, 1, '#E8FFF9'); }                   /* portholes */
    [18, 44, 72, 98].forEach(function (sx, i) { rc(sx, 78, 1, 2 + i % 2, '#1E684E'); rc(sx + 3, 77, 1, 2, '#2F8F68'); });                                                    /* weed on the keel */
    rc(126, 50, 3, 3, '#E8FFF9'); rc(127, 53, 1, 2, '#C8D0DC');                                                                                                               /* the figurehead: a skull */
    var o = outline(c, '#04090C'), y2 = o.getContext('2d');
    /* the lights, after the outline: lanterns and their haloes */
    function lamp(a, b) { var X = U(a) + 1, Y = U(b) + 1, n = N(2); y2.fillStyle = 'rgba(124,255,178,0.4)'; y2.fillRect(X - n, Y - n, n * 4, n * 4); y2.fillStyle = '#7CFFB2'; y2.fillRect(X - 1, Y, n + 2, n); y2.fillRect(X, Y - 1, n, n + 2); y2.fillStyle = '#FFFFFF'; y2.fillRect(X, Y, n, n); }
    lamp(1, 42); lamp(131, 39); if (u >= 0.6) { lamp(35, 14); lamp(65, 0); lamp(93, 12); y2.fillStyle = '#0A1418'; y2.fillRect(U(2) + 1, U(44) + 1, 1, N(4)); }
    return (GSHIP[u] = o); }
  /* FIX ROUND (owner 287, DECISIONS 04:04): the pass gives NO weapons and NO weapon chests. Every reward is a FIXED item. The amounts are PLACEHOLDERS until docs/atlas/economy/rewards-286.json lands. */
  FREE = [
    { k: 'beli', n: 50e3, name: ['50K', 'DOUBLOONS'], r: 0 }, { k: 'luck', x: 2, name: ['LUCK x2', '15 MIN'], r: 1 }, { k: 'pearl', n: 200, name: ['200', 'PEARLS'], r: 0 },
    { k: 'gems', n: 10, name: ['10', 'GEMS'], r: 1 }, { k: 'mat', n: 20, name: ['20', 'IRON'], r: 1 }, { k: 'beli', n: 100e3, name: ['100K', 'DOUBLOONS'], r: 0 },
    { k: 'emote', f: 'grin', name: ['EMOTE', 'GRIN'], r: 1 }, { k: 'luck', x: 2, name: ['LUCK x2', '30 MIN'], r: 1 }, { k: 'gems', n: 15, name: ['15', 'GEMS'], r: 1 },
    { k: 'reroll', c: 'fruit', n: 2, name: ['FRUIT', 'REROLL x2'], r: 2 }, { k: 'beli', n: 200e3, name: ['200K', 'DOUBLOONS'], r: 1 }, { k: 'reroll', c: 'fruit', n: 1, name: ['FRUIT', 'REROLL'], r: 2 },
    { k: 'gems', n: 20, name: ['20', 'GEMS'], r: 2 }, { k: 'title', name: ['TITLE', 'DECKHAND'], r: 1 }, { k: 'gems', n: 40, name: ['40', 'GEMS'], r: 3 },
    { k: 'beli', n: 300e3, name: ['300K', 'DOUBLOONS'], r: 1 }, { k: 'luck', x: 3, name: ['LUCK x3', '30 MIN'], r: 2 }, { k: 'gems', n: 25, name: ['25', 'GEMS'], r: 2 },
    { k: 'emote', f: 'shock', name: ['EMOTE', 'SHOCKED'], r: 2 }, { k: 'skill', id: 'beacon', name: ['LIGHTHOUSE', 'RARE SKILL'], r: 2 }, { k: 'beli', n: 500e3, name: ['500K', 'DOUBLOONS'], r: 2 },
    { k: 'reroll', c: 'crew', n: 1, name: ['CREW', 'REROLL'], r: 2 }, { k: 'gems', n: 30, name: ['30', 'GEMS'], r: 3 }, { k: 'pet', p: 'crab', name: ['DECK CRAB', 'PET'], r: 3 },
    { k: 'mat', n: 60, name: ['60', 'IRON'], r: 3 }, { k: 'beli', n: 1e6, name: ['1M', 'DOUBLOONS'], r: 3 }, { k: 'luck', x: 5, name: ['LUCK x5', '15 MIN'], r: 3 },
    { k: 'gems', n: 50, name: ['50', 'GEMS'], r: 3 }, { k: 'title', name: ['TITLE', 'TIDECALLER'], r: 3 }, { k: 'reroll', c: 'crew', n: 3, name: ['CREW', 'REROLL x3'], r: 4 }
  ];
  PREM = [
    { k: 'lantern', name: ['GHOST', 'LANTERN'], r: 2 }, { k: 'reroll', c: 'fruit', n: 1, name: ['FRUIT', 'REROLL'], r: 2 }, { k: 'luck', x: 3, name: ['LUCK x3', '15 MIN'], r: 2 },
    { k: 'flag', c: 'season', name: ['SEASON 1', 'FLAG'], r: 1 }, { k: 'gems', n: 60, name: ['60', 'GEMS'], r: 2 }, { k: 'coat', c: 'storm', name: ['STORM', 'COAT'], r: 2 },
    { k: 'reroll', c: 'crew', n: 1, name: ['CREW', 'REROLL'], r: 2 }, { k: 'luck', x: 3, name: ['LUCK x3', '30 MIN'], r: 2 }, { k: 'trail', c: 'frost', name: ['FROST', 'BLADE TRAIL'], r: 2 },
    { k: 'mat', n: 80, name: ['80', 'IRON'], r: 3 }, { k: 'reroll', c: 'fruit', n: 2, name: ['FRUIT', 'REROLL x2'], r: 3 }, { k: 'hat', c: 'tricorn', name: ['TRICORN', 'HAT'], r: 2 },
    { k: 'luck', x: 5, name: ['LUCK x5', '15 MIN'], r: 3 }, { k: 'pet', p: 'parrot', name: ['PARROT', 'PET'], r: 3 }, { k: 'gems', n: 150, name: ['150', 'GEMS'], r: 4 },
    { k: 'reroll', c: 'crew', n: 2, name: ['CREW', 'REROLL x2'], r: 3 }, { k: 'ship', c: 'night', name: ['NIGHT HULL', 'SHIP'], r: 3 }, { k: 'luck', x: 5, name: ['LUCK x5', '30 MIN'], r: 3 },
    { k: 'coat', c: 'admiral', name: ["ADMIRAL'S", 'COAT'], r: 3 }, { k: 'luck', x: 10, name: ['LUCK x10', '60 MIN'], r: 4 }, { k: 'reroll', c: 'fruit', n: 3, name: ['FRUIT', 'REROLL x3'], r: 3 },
    { k: 'name', c: '#7CFFB2', name: ['SEAFOAM', 'NAME COLOUR'], r: 3 }, { k: 'luck', x: 10, name: ['LUCK x10', '30 MIN'], r: 4 }, { k: 'pet', p: 'ghostcrab', name: ['GHOST CRAB', 'PET'], r: 4 },
    { k: 'gems', n: 400, name: ['400', 'GEMS'], r: 5 }, { k: 'reroll', c: 'crew', n: 3, name: ['CREW', 'REROLL x3'], r: 3 }, { k: 'coat', c: 'phantom', name: ['PHANTOM', 'CAPTAIN COAT'], r: 4 },
    { k: 'sail', c: 'ghost', name: ['TATTERED', 'GHOST SAILS'], r: 4 }, { k: 'title', name: ['TITLE', 'GHOST ADMIRAL'], r: 4 }, { k: 'fleet', pal: 'ghost', name: ['GHOST FLEET', 'MYTHICAL SKILL'], r: 5 }
  ];
  /* 289 + the coordinator's 286 addition: the 30 tiers (FREE and PREMIUM) come from window.REWARDS286 (rewards-286.js = a copy of docs/atlas/economy/rewards-286.json).
     The arrays above are only the fallback when that file is missing. Each json cell becomes one kit reward (its picture = an existing icon of this page, no new art);
     rw.src keeps the json items: a claim pays exactly those (wallet + PLAYER.items, fxkit/game/DATA-CONTRACT.md). No weapons, no weapon chests (DECISIONS 287/288).
     A hoard cell is a CHEST of fixed items (REWARDS286.daily.hoards). 'N HOURS OF AFK GAIN' pays N x the AFK rate. Premium cells carry 'bought' (spent after EARNED);
     a bought LUCK or REROLL cell says 'ODDS SHOWN WHEN USED'. */
  var RW = window.REWARDS286 || null, HOARD = {}, CHK = { 'REGULAR': 'regular', 'GOLD': 'gold', 'DIAMOND': 'diamond', 'RUBY': 'ruby', 'DEEP-SEA': 'deepsea', "KRAKEN'S": 'kraken' };
  function afk() { var P = window.PLAYER; return (P && +P.afkPerHour) || 2900; }   /* 310-C: the fight's PLAYER.afkPerHour, else state.js's measured new-game default (15% of waves 1-5), never the old 50,000 placeholder */
  function hoardLine(items) { return items.map(function (it) { var n = it.n || 1, s = n > 1 ? 's' : ''; switch (it.kind) { case 'gain_hours': return it.h + ' h of AFK gain (' + comma(it.h * afk()) + ' doubloons)'; case 'luck': return 'luck x' + it.x + ' ' + it.min + ' min';
      case 'grade_reroll': return n + ' grade reroll' + s; case 'fruit_reroll': return n + ' fruit reroll' + s; case 'crew_reroll': return n + ' crew reroll' + s; case 'lock': return n + ' lock charm' + s; case 'sure_hammer': return n + ' sure hammer' + s;
      case 'black_pearl': return n + ' black pearl' + s; case 'gems': return it.n + ' gems'; default: return it.kind; } }).join(' + '); }
  function fromJson(cell, prem, tier) { var it = cell.items[0], o, n = it.n || 1, LOOKW = { name: 'NAME COLOUR', deck: 'DECK LIGHTS', effect: 'EFFECT', outfit: 'OUTFIT', pet: 'PET', hull: 'SHIP HULL', sails: 'SAILS', crew: 'CREW OUTFITS', rod: 'FISHING ROD', flag: 'FLAG' };
    var EMO = { 'GRIN': 'grin', 'SHOCKED': 'shock', 'GHOST SALUTE': 'skull' }, PET = { 'DECK CRAB': 'crab', 'GHOST CRAB': 'ghostcrab', 'PARROT': 'parrot' };
    switch (it.kind) {
      case 'gems': o = { k: 'gems', n: it.n, name: ['' + it.n, 'GEMS'], r: it.n < 20 ? 1 : it.n < 50 ? 2 : it.n < 150 ? 3 : 4 }; break;
      case 'gain_hours': o = { k: 'beli', h: it.h, n: it.h * afk(), name: [it.h + (it.h > 1 ? ' HOURS OF' : ' HOUR OF'), 'AFK GAIN'], r: it.h <= 2 ? 1 : it.h <= 6 ? 2 : it.h <= 12 ? 3 : 4 }; break;
      case 'luck': o = { k: 'luck', x: it.x, min: it.min, name: ['LUCK x' + it.x, it.min + ' MIN'], r: it.x <= 2 ? 1 : it.x <= 3 ? 2 : it.x <= 5 ? 3 : it.x <= 10 ? 4 : 5 }; break;
      case 'grade_reroll': o = { k: 'reroll', c: 'grade', n: n, name: ['GRADE', 'REROLL' + (n > 1 ? ' x' + n : '')], r: n > 1 ? 3 : 2 }; break;
      case 'fruit_reroll': o = { k: 'reroll', c: 'fruit', n: n, name: ['FRUIT', 'REROLL' + (n > 1 ? ' x' + n : '')], r: n > 1 ? 3 : 2 }; break;
      case 'crew_reroll': o = { k: 'reroll', c: 'crew', n: n, name: ['CREW', 'REROLL' + (n > 1 ? ' x' + n : '')], r: n > 1 ? 3 : 2 }; break;
      case 'hoard': var ck = CHK[it.chest]; o = { k: 'chest', t: ck, name: [it.chest, 'CHEST'], r: { regular: 1, gold: 2, diamond: 3, ruby: 4, deepsea: 4, kraken: 5 }[ck], hoard: HOARD[ck] || [] }; break;
      case 'skill': o = it.id === 'fleet' ? { k: 'fleet', pal: 'ghost', id: 'fleet', name: [it.name, (it.rarity || 'MYTHICAL') + ' SKILL'], r: 5 } : { k: 'skill', id: it.id, name: [it.name, (it.rarity || 'RARE') + ' SKILL'], r: 2 }; break;
      case 'server': o = { k: 'lantern', look: 'server:' + it.name, name: [it.name, 'FOR THE SERVER'], r: 4 }; break;
      case 'look': var sl = it.slot, nm = it.name.replace(/ \(animated\)/i, ''), w2 = (LOOKW[sl] || 'LOOK') + (it.set ? ' · SET ' + it.set : '');
        if (sl === 'emote') o = { k: 'emote', f: EMO[it.name] || 'grin', name: ['EMOTE', nm], r: 2 };
        else if (sl === 'title') o = { k: 'title', name: ['TITLE', nm.replace(/ \+ CARD FRAME/, '')], r: /ADMIRAL/.test(nm) ? 4 : 2 };
        else if (sl === 'name') o = { k: 'name', c: '#7CFFB2', name: [nm.replace(/ NAME$/, ''), w2], r: 2 };
        else if (sl === 'pet') o = { k: 'pet', p: PET[it.name] || 'crab', name: [nm, w2], r: 3 };
        else if (sl === 'deck') o = { k: 'lantern', name: [nm, w2], r: 3 };
        else if (sl === 'sails') o = { k: 'sail', c: 'ghost', name: [nm, w2], r: 3 };
        else if (sl === 'hull') o = { k: 'ship', c: 'night', name: [nm, w2], r: 3 };
        else if (sl === 'outfit' || sl === 'crew') o = { k: 'coat', c: 'phantom', name: [nm, w2], r: 3 };
        else if (sl === 'flag') o = { k: 'flag', c: 'season', name: [nm, w2], r: 3 };
        else if (sl === 'effect') o = /CHEST/.test(nm) ? { k: 'chestskin', c: 'bone', name: [nm, w2], r: 3 } : { k: 'trail', c: 'frost', name: [nm, w2], r: 3 };
        else o = { k: 'title', name: [nm, w2], r: 3 };
        o.look = 'look:' + sl + ':' + it.name; break;
      default: o = { k: 'gems', n: 0, name: ['?', it.kind], r: 1 }; }
    var SHORTW = { name: 'NAME', deck: 'LIGHTS', effect: 'EFFECT', outfit: 'OUTFIT', pet: 'PET', hull: 'HULL', sails: 'SAILS', crew: 'CREW SKIN', rod: 'ROD', flag: 'FLAG', emote: 'EMOTE', title: 'TITLE' };
    if (it.kind === 'look') o.short = SHORTW[it.slot] || 'LOOK'; else if (it.kind === 'server') o.short = 'SERVER'; else if (it.kind === 'gain_hours') o.short = it.h + 'H AFK';   /* the ladder tiles hold about 10 letters */
    o.src = cell.items; o.bought = !!cell.bought; o.tier = tier; if (o.bought && (o.k === 'luck' || o.k === 'reroll')) o.oddsNote = true;
    if (cell.items.length > 1) { o.more = cell.items.slice(1).map(function (m) { return m.kind === 'gems' ? '+' + m.n + ' GEMS' : m.kind === 'server' ? '+ ' + m.name : m.kind === 'look' ? '+ ' + m.name : '+ ' + m.kind.toUpperCase(); }).join(' '); }
    return o; }
  if (RW && RW.pass && RW.pass.tiers) { Object.keys(RW.daily.hoards).forEach(function (h) { HOARD[CHK[h]] = RW.daily.hoards[h].items; });
    var F2 = [], P2 = []; for (var ti = 1; ti <= TIERS; ti++) { var cell = RW.pass.tiers[ti]; F2.push(fromJson(cell.free, false, ti)); P2.push(fromJson(cell.premium, true, ti)); }
    /* the premium tier 1 cell holds a name colour AND 300 gems: show the gems (the bigger thing), keep the name in 'more' */
    if (RW.pass.tiers[1].premium.items.length > 1 && RW.pass.tiers[1].premium.items[1].kind === 'gems') { var c1 = RW.pass.tiers[1].premium, sw = { items: [c1.items[1], c1.items[0]], bought: c1.bought }; P2[0] = fromJson(sw, true, 1); }
    FREE = F2; PREM = P2; XPT = RW.pass.xp_per_tier || XPT; PRICE = RW.pass.price_robux || PRICE; }
  var POWER = { gems: 0, reroll: 0, luck: 0, look: 0 }; PREM.forEach(function (q) { if (q.k === 'gems') POWER.gems += q.n; else if (q.k === 'mat') { } else if (q.k === 'reroll') POWER.reroll += q.n; else if (q.k === 'luck') POWER.luck++; else if (q.k !== 'fleet') POWER.look++; });
  var ERR = [], cv, g, host, stage, shellOn = false, fast = false, S, CFG = {};
  var V = { t: 0, hits: [], hover: null, down: null, parts: [], show: null, offer: null, queue: [], film: null, born: 0 };
  var LIME = '#7CE81E', SEASON_TXT = 'ENDS 14 JAN 2027';   /* the true end of season 1 (SEASON_END above) */
  var CHLUCK = { regular: 1, gold: 4, diamond: 20, ruby: 100, deepsea: 1000, kraken: 10000 };   /* CHEST4.TYPES[].luck (reveal4v2/chest.js) */
  function snap(v) { return R(v / 2) * 2; }
  function mix(a, b, u) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = 0; for (var s = 16; s >= 0; s -= 8) o |= R(lerp((x >> s) & 255, (y >> s) & 255, u)) << s; return '#' + ('000000' + o.toString(16)).slice(-6); }
  function hit(x, y, w, h, id, fn) { V.hits.push({ x: x, y: y, w: w, h: h, id: id, fn: fn || function () { } }); }
  function hov(id) { return V.hover === id; }
  /* a stepped rounded rectangle (2-px steps) */
  function rr(x, y, w, h, c) { if (c) g.fillStyle = c; if (h < 18 || w < 18) { g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4); return; } g.fillRect(x + 6, y, w - 12, h); g.fillRect(x + 4, y + 2, w - 8, h - 4); g.fillRect(x + 2, y + 4, w - 4, h - 8); g.fillRect(x, y + 8, w, h - 16); }
  function rrPath(x, y, w, h) { g.beginPath(); g.rect(x + 6, y, w - 12, h); g.rect(x + 4, y + 2, w - 8, h - 4); g.rect(x + 2, y + 4, w - 4, h - 8); g.rect(x, y + 8, w, h - 16); }

  /* ---------- THE SHINE SWEEP: a stepped diagonal sheen crossing a box every `period` ms ---------- */
  function shine(x, y, w, h, period, phase, a) { var u = ((V.t + (phase || 0)) % (period || 3400)) / 650; if (u > 1 || fast) return; var bw = Math.max(16, snap(w / 9)), sx = x - bw - h / 2 - 20 + u * (w + bw + h / 2 + 40);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = 'rgba(255,255,255,' + (a || 0.42) + ')'; for (var j = 0; j < h; j += 4) { var ox = snap(sx + (h - j) / 2); g.fillRect(ox, y + j, bw, 4); g.fillRect(ox + bw + 6, y + j, 6, 4); } g.restore(); }

  /* ---------- THE PILL (BUY-BUTTONS rule 7): dark outline, gloss band on the top half, a white highlight row, a dark lip you press down ---------- */
  var PILL = { lime: { f: '#6EDC1A', hi: '#A8F83E', sh: '#48B010', lip: '#226408' }, gold: { f: '#FFC02A', hi: '#FFE268', sh: '#EE980E', lip: '#8A4A06' },
    navy: { f: '#24346A', hi: '#34488A', sh: '#1C2852', lip: '#0C1430' }, red: { f: '#F0364A', hi: '#FF7C88', sh: '#C41C34', lip: '#6A0A1C' }, plum: { f: '#7A3AB8', hi: '#A066E0', sh: '#5A2494', lip: '#2C1050' } };
  function pill(x, y, w, h, kind, down) { x = snap(x); y = snap(y); w = snap(w); h = snap(h); var P = PILL[kind], lip = down ? 2 : 6, dy = down ? 4 : 0, fh = h - dy - lip - 4;
    rr(x, y + dy, w, h - dy, INK); rr(x + 2, y + dy + 2, w - 4, h - dy - 4, P.lip); rr(x + 2, y + dy + 2, w - 4, fh, P.f);
    g.fillStyle = P.hi; g.fillRect(x + 8, y + dy + 4, w - 16, snap(fh * 0.4)); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x + 10, y + dy + 6, w - 22, 2); g.fillRect(x + w - 14, y + dy + 10, 4, 4);
    g.fillStyle = P.sh; g.fillRect(x + 6, y + dy + fh - 4, w - 12, 4); return { x: x + 2, y: y + dy + 2, w: w - 4, h: fh }; }
  function robux(x, y, s) { s = s >= 3 ? 4 : 2; x = snap(x); y = snap(y); var rows = [[3, 10], [2, 11], [1, 12], [1, 12], [0, 13], [0, 13], [0, 13], [0, 13], [0, 13], [1, 12], [1, 12], [2, 11], [3, 10]]; g.fillStyle = INK; rows.forEach(function (q, i) { g.fillRect(x + q[0] * s, y + i * s, (q[1] - q[0]) * s, s); }); g.fillStyle = '#FFFFFF'; rows.forEach(function (q, i) { if (i > 0 && i < 12) g.fillRect(x + (q[0] + 1) * s, y + i * s, (q[1] - q[0] - 2) * s, s); }); g.fillStyle = INK; g.fillRect(x + 5 * s, y + 5 * s, 3 * s, 3 * s); }
  function btn(id, x, y, w, h, kind, label, o) { o = o || {}; var down = V.down === id, bob = (o.bob && !down && !fast && Math.sin(V.t / 240 + (o.phase || 0)) > 0.55) ? -2 : 0, P = PILL[kind];
    var f = pill(x, y + bob, w, h, kind, down); if (kind !== 'navy') shine(f.x, f.y, f.w, f.h, o.period || 3400, o.phase || 0);
    var px = tsize(o.px || 24); if (px === 48 && (f.h < 44 || tw(label, 48) + (o.robux ? 70 : 0) > w - 16)) px = 24; var ty = f.y + f.h / 2 + (px === 48 ? 16 : 8);
    if (o.robux) { var s = px >= 36 ? 4 : 2, lw = tw(label, px), tot = 13 * s + 10 + lw, lx = x + w / 2 - tot / 2; robux(R(lx), R(f.y + f.h / 2 - 6.5 * s), s); txt(label, lx + 13 * s + 10, ty, px, '#FFFFFF', 'left', { ow: 6, ink: P.lip }); }
    else txt(label, x + w / 2, ty, px, '#FFFFFF', 'center', { ow: 6, ink: P.lip, maxW: w - 20 });
    if (hov(id) && !down) { g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(f.x + 4, f.y + 2, f.w - 8, f.h - 4); }
    hit(x, y, w, h, id, o.fn); return f; }

  /* ---------- THE CANDY CARD (BUY-BUTTONS rule 1): a loud two-stop gradient cut into flat stair-stepped bands, twinkling specks, dark outline ---------- */
  function candy(x, y, w, h, cA, cB, o) { o = o || {}; x = snap(x); y = snap(y); w = snap(w); h = snap(h); rr(x, y, w, h, INK);
    g.save(); rrPath(x + 2, y + 2, w - 4, h - 4); g.clip(); g.fillStyle = cB; g.fillRect(x, y, w, h); var n = o.bands || 7, bw = (w + h / 2) / n;
    for (var i = 0; i < n; i++) { g.fillStyle = mix(cA, cB, i / (n - 1)); for (var j = 0; j < h; j += 8) g.fillRect(snap(x + i * bw - (h - j) / 2 + h / 2 - h / 4), y + j, Math.ceil(bw) + 2, 8); }
    if (o.dim) { g.fillStyle = 'rgba(10,18,38,' + o.dim + ')'; g.fillRect(x, y, w, h); }
    if (!o.noSpecks) for (var k = 0; k < Math.max(4, w * h / 9000); k++) { var sx = x + 10 + snap(hash(k, w) * (w - 24)), sy = y + 10 + snap(hash(k, h + 7) * (h - 24)), tw_ = Math.sin(V.t / 400 + k * 2.4); if (tw_ < -0.2) continue; g.fillStyle = 'rgba(255,255,255,' + (tw_ > 0.6 ? 0.9 : 0.45) + ')'; g.fillRect(sx, sy, 2, 2); if (tw_ > 0.6) { g.fillRect(sx - 2, sy, 6, 2); g.fillRect(sx, sy - 2, 2, 6); } }
    g.fillStyle = 'rgba(255,255,255,0.38)'; g.fillRect(x + 6, y + 4, w - 12, 2); g.fillStyle = 'rgba(10,18,38,0.3)'; g.fillRect(x + 4, y + h - 8, w - 8, 4);
    if (o.shine) shine(x + 2, y + 2, w - 4, h - 4, o.shine, o.phase || 0, 0.3); g.restore(); }
  /* chunky title: white, thick dark outline, drop shadow */
  function title(s, x, y, px, col, al, maxW) { var size = tsize(px); if (maxW && size === 48 && tw(s, 48) > maxW) size = 24; var d = size === 48 ? 4 : 2; txt(s, x, y + d, size, '#0A1226', al, {}); return txt(s, x, y, size, col || '#FFFFFF', al, {}); }
  /* a 4-point pixel sparkle */
  function spark(x, y, s, c) { x = snap(x); y = snap(y); g.fillStyle = c || '#FFFFFF'; g.fillRect(x - s * 3, y - 1, s * 6 + 2, 2); g.fillRect(x - 1, y - s * 3, 2, s * 6 + 2); g.fillRect(x - s - 1, y - s - 1, s * 2 + 2, s * 2 + 2); g.fillStyle = '#FFFFFF'; g.fillRect(x - 1, y - 1, 2, 2); }
  function orbit(cx, cy, rx, ry, n, col, front, sp) { for (var i = 0; i < n; i++) { var a = V.t / (sp || 900) + i * Math.PI * 2 / n, sn = Math.sin(a); if ((sn > 0) !== !!front) continue; spark(cx + Math.cos(a) * rx, cy + sn * ry, sn > 0.4 ? 2 : 1, col); } }
  function bobY(ph, amp) { return fast ? 0 : R(Math.sin(V.t / 520 + (ph || 0)) * (amp || 2)) * 2; }
  /* a sticker slapped on a corner: drawn flat, then sheared in whole 2-px steps (pixel-true tilt) */
  var STK = {};   /* stickers are FLAT now (fix round: the 2-px shear made long ones look crooked and cut their text) */
  function sticker(s, cx, cy, fill, tilt, px) { var w0 = snap(tw(s, 24) + 28), h0 = 34, x0 = snap(cx - w0 / 2), y0 = snap(cy - h0 / 2); rr(x0, y0, w0, h0, INK); rr(x0 + 2, y0 + 2, w0 - 4, h0 - 4, fill); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(x0 + 6, y0 + 4, w0 - 12, 2); txt(s, x0 + w0 / 2, y0 + 26, 24, '#FFFFFF', 'center', {}); return w0; }
  /* flat glow: 3 flat rings in a colour */
  function ell2(cx, cy, rx, ry, c) { if (c) g.fillStyle = c; cx = snap(cx); cy = snap(cy); for (var dy = -snap(ry); dy < ry; dy += 2) { var q = 1 - (dy + 1) * (dy + 1) / (ry * ry); if (q <= 0) continue; var w = snap(rx * Math.sqrt(q)); if (w > 0) g.fillRect(cx - w, cy + dy, w * 2, 2); } }
  function poly2(pts, c) { if (c) g.fillStyle = c; var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); } for (var y = snap(y0); y < y1; y += 2) { var xs = [], yc = y + 1; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) { var xa = snap(xs[i]), xb = snap(xs[i + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 2); } } }
  function glow(cx, cy, rad, col, a) { for (var i = 3; i >= 1; i--) ell2(cx, cy, rad * i / 3, rad * i / 3 * 0.8, hexA(col, (a || 0.12))); }
  function rays(cx, cy, n, len, col, a, spin) { g.fillStyle = hexA(col, a); for (var i = 0; i < n; i++) { var an = i * Math.PI * 2 / n + (fast ? 0 : V.t / (spin || 5200)), wd = Math.PI / n * 0.42; poly2([[cx, cy], [cx + Math.cos(an - wd) * len, cy + Math.sin(an - wd) * len], [cx + Math.cos(an + wd) * len, cy + Math.sin(an + wd) * len]]); } }
  function burst(x, y, col, n, pw) { if (fast) return; for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, sp = 0.12 + Math.random() * (pw || 0.4); V.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.18, g: 0.0007, life: 500 + Math.random() * 500, t0: V.t, c: Math.random() < 0.3 ? '#FFFFFF' : col, s: Math.random() < 0.4 ? 6 : 4 }); } }
  function drawParts() { V.parts = V.parts.filter(function (p) { var e = V.t - p.t0; if (e > p.life) return false; g.fillStyle = p.c; g.fillRect(snap(p.x + p.vx * e), snap(p.y + p.vy * e + 0.5 * p.g * e * e), p.s, p.s); return true; }); }

  /* ---------- the reward pictures at three sizes. S: 64 px icons. M: 128 px icons / the real CHEST4 at 2x. L: 192 px / CHEST4 at 3x ---------- */
  var C4 = {};
  function chest4(type, r) { var k = type + r; if (C4[k]) return C4[k]; var c = mk(CHEST4.GW, CHEST4.GH); CHEST4.draw(c.getContext('2d'), type, CHEST4.CX, CHEST4.GY, { rar: r }); return (C4[k] = c); }
  /* S: 2 px per art px (64 px icons; the ladder and the map). M: 4 px (the cards, the offer). L: the claim show on its cut field: 8 px icons, the big CHEST4 chest and the flagship at 4 px. */
  function item(rw, cx, by, size, t) { g.imageSmoothingEnabled = false; var m = size === 'L' ? 8 : size === 'M' ? 4 : 2;
    if (rw.k === 'chest' && size === 'L' && window.CHEST4) { try { var c = chest4(rw.t, rw.r); g.drawImage(c, snap(cx - CHEST4.CX * 4), snap(by - CHEST4.GY * 4), c.width * 4, c.height * 4); return; } catch (e) { ERR.push('chest4 ' + e.message); } }
    if (rw.k === 'fleet' && rw.pal === 'ghost') { var gs = ghostShip(size === 'L' ? 1 : size === 'M' ? 0.3 : 0.23), mm = size === 'S' ? 2 : 4; g.drawImage(gs, snap(cx - gs.width * mm / 2), snap(by - gs.height * mm), gs.width * mm, gs.height * mm); return; }
    if (rw.k === 'fleet') { var gc = galleonCached(rw.pal, size === 'L' ? 1.3 : size === 'M' ? 0.7 : 0.34); g.drawImage(gc, R(cx - gc.width), R(by - gc.height * 2), gc.width * 2, gc.height * 2); return; }
    drawIcon(g, rw, snap(cx), snap(by), m, t); }
  function itemH(rw, size) { if (rw.k === 'chest' && size === 'L') return 270; if (rw.k === 'fleet') return size === 'L' ? 300 : size === 'M' ? 100 : 40; return size === 'L' ? 256 : size === 'M' ? 128 : 64; }
  function oneLine(rw) { return rw.name[0] + ' ' + rw.name[1]; }
  /* ONE concrete line of what you get (BUY-BUTTONS rule 6) */
  function what(rw) { if (rw.k === 'chest' && rw.hoard) return 'holds ' + hoardLine(rw.hoard); if (rw.more) return oneLine(rw).toLowerCase() + ' ' + rw.more.toLowerCase(); switch (rw.k) { case 'beli': return rw.h ? rw.h + ' h of AFK gain: ' + comma(rw.h * afk()) + ' doubloons' : comma(rw.n) + ' doubloons straight to your purse'; case 'gems': return rw.n + ' gems straight to your purse'; case 'pearl': return rw.n + ' pearls straight to your purse'; case 'mat': return rw.n + ' iron for the forge'; case 'luck': return 'x' + rw.x + ' luck for ' + rw.name[1].toLowerCase() + ' of fighting';
    case 'chest': return 'a LUCK x' + comma(CHLUCK[rw.t]) + ' chest to open on deck'; case 'fleet': return 'ghost ships fire on every enemy'; case 'skill': return 'a lighthouse beam burns down the whole line'; case 'reroll': return rw.n + (rw.c === 'fruit' ? ' new roll' + (rw.n > 1 ? 's' : '') + ' for your dreadfruit' : ' new roll' + (rw.n > 1 ? 's' : '') + ' for a crew mate'); default: return WHERE[rw.k].toLowerCase(); } }

  /* ---------- the captain in premium looks (shared/people.js) ---------- */
  var CAP = null, capH = null;
  function captain(cx, by, m, anim, gear) { if (!window.PEOPLE || !PEOPLE.loaded) return false; try { if (!CAP) CAP = mk(120, 120); var key = gear ? 'p' : 'n'; if (!capH) capH = {}; if (!capH[key]) capH[key] = gear ? PEOPLE.avatar(window.PLAYER && PLAYER.look, gear) : PEOPLE.avatar();
      var c = CAP.getContext('2d'); c.clearRect(0, 0, 120, 120); PEOPLE.draw(c, capH[key], 60, 112, { size: 'stage', anim: anim || 'idle', tick: fast ? 0 : Math.floor(V.t / 100) }); g.imageSmoothingEnabled = false; g.drawImage(CAP, R(cx - 60 * m), R(by - 112 * m), 120 * m, 120 * m); return true; } catch (e) { if (ERR.length < 5) ERR.push('captain ' + e.message); return false; } }

  /* ---------- state ---------- */
  function defaults() { if (window.PLAYER && PLAYER.isNewGame) return { total: 0, claimedF: {}, claimedP: {}, premium: false };   /* 289: a NEW GAME (state.js) starts at tier 1 */
    return { total: 6640, claimedF: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, claimedP: {}, premium: false }; }
  function tierOf(x) { return Math.min(TIERS, Math.floor(x / XPT) + 1); }
  function tier() { return tierOf(S.total); }
  function xpIn() { return S.total >= TIERS * XPT ? XPT : S.total % XPT; }
  function stateOf(track, n) { if (n > tier()) return 'future'; if (track === 'p') return !S.premium ? 'locked' : S.claimedP[n] ? 'claimed' : 'ready'; return S.claimedF[n] ? 'claimed' : 'ready'; }
  function readyList() { var out = [], dt = tier(); for (var i = 1; i <= dt; i++) { if (!S.claimedF[i]) out.push(['f', i]); if (S.premium && !S.claimedP[i]) out.push(['p', i]); } return out; }
  function premReady() { var n = 0, dt = tier(); for (var i = 1; i <= dt; i++) if (!S.claimedP[i]) n++; return n; }
  function nextUp() { var L = readyList(), F = L.filter(function (q) { return q[0] === 'f'; }); if (F.length) return F[0]; if (L.length) return L[0]; return ['f', Math.min(TIERS, tier() + 1)]; }
  function rwOf(track, n) { return (track === 'p' ? PREM : FREE)[n - 1]; }
  function addXp(n, fx, fy) { var before = tier(); S.total = Math.min(TIERS * XPT - 1, S.total + n); save(); V.xpFloat = { n: n, x: fx || 640, y: fy || 300, t0: V.t }; if (tier() > before) { V.tierUp = V.t; if (CFG.onTier) CFG.onTier(tier()); } }
  function addTier() { if (V.show) return; S.total = Math.min(TIERS * XPT - 1, (tier()) * XPT + (S.total % XPT)); V.tierUp = V.t; if (CFG.onTier) CFG.onTier(tier()); }

  /* ---------- THE CLAIM SHOW. One engine, three stagings (CFG.stage: 'deep' | 'dig' | 'card'); the size of the show = the rarity ---------- */
  function claim(track, n, from) { if (V.show || V.offer || stateOf(track, n) !== 'ready') return false; var rw = rwOf(track, n);
    if (rw.r <= 1 && rw.k !== 'chest') { /* a small prize pays in place: a hop, a burst, the amount floats. No cut, no rays (the show is kept for RARE and up) */ var f = from || { x: 640, y: 300 }; (track === 'p' ? S.claimedP : S.claimedF)[n] = 1; save(); V.quick = { rw: rw, x: f.x, y: f.y, t0: V.t, tier: n }; burst(f.x, f.y, RC[rw.r], 22, 0.45); V.quickN = (V.quickN || 0) + 1;
      grant(rw, f.x, f.y + 60); if (CFG.onClaimed) CFG.onClaimed(track, n); if (V.queue.length) { var q = V.queue.shift(); claim(q[0], q[1], from); } return true; }
    var lead = fast ? 0 : rw.k === 'fleet' ? 1700 : 620 + (rw.r >= 4 ? 420 : rw.r >= 3 ? 200 : 0);
    V.show = { track: track, tier: n, rw: rw, t0: V.t, lead: lead, hold: fast ? 0 : 900 + 260 * rw.r, hitDone: false, from: from || { x: 640, y: 300 }, phase: 'in' }; return true; }
  /* 289 DATA CONTRACT: what a claim pays. Doubloons and gems fly to the shell's counters (SHELL.coins); everything else is counted in PLAYER.items
     (ids: fxkit/game/DATA-CONTRACT.md); skills go to PLAYER.skills.own; a BOUGHT (premium) cell's items are also counted in PLAYER.itemsBought (spent after EARNED). */
  var ITEMID = { grade_reroll: 'reroll', fruit_reroll: 'roll_fruit', crew_reroll: 'roll_crew', lock: 'lock', sure_hammer: 'hammer', black_pearl: 'black_pearl' };
  function pay(kind, n, x, y) { if (!n) return; var P = window.PLAYER; if (!P) return; if (shellOn && window.SHELL && SHELL.coins) { try { SHELL.coins(x, y, n, kind, fast ? { n: 1 } : undefined); return; } catch (e) { ERR.push('coins ' + e.message); } } P[kind] = (+P[kind] || 0) + n; try { P.changed(kind); } catch (e) { } }
  function addItem(id, n, bought) { var P = window.PLAYER; if (!P || !id) return; P.items = P.items || {}; P.items[id] = (+P.items[id] || 0) + n; if (bought) { P.itemsBought = P.itemsBought || {}; P.itemsBought[id] = (+P.itemsBought[id] || 0) + n; } }
  function giveSkill(id) { var P = window.PLAYER; if (!P) return; P.skills = P.skills || {}; P.skills.own = P.skills.own || {}; var o = P.skills.own; o[id] = o[id] === undefined ? 0 : Math.min(5, o[id] + 1); P.skills.isNew = P.skills.isNew || {}; P.skills.isNew[id] = 1; }
  function payItem(it, bought, x, y) { switch (it.kind) { case 'gems': pay('gems', it.n, x, y); if (bought && window.PLAYER && typeof PLAYER.gemsBought === 'number') PLAYER.gemsBought += it.n; break; case 'gain_hours': pay('beli', it.h * afk(), x, y); break; case 'luck': addItem('luck_x' + it.x + '_' + it.min + 'm', 1, bought); break;
      case 'hoard': (HOARD[CHK[it.chest]] || []).forEach(function (h) { payItem(h, bought, x, y); }); break; case 'skill': giveSkill(it.id); break; case 'look': addItem('look:' + it.slot + ':' + it.name, 1, bought); break; case 'server': addItem('server:' + it.name, 1, bought); break;
      default: addItem(ITEMID[it.kind] || it.kind, it.n || 1, bought); } }
  function grant(rw, x, y) { var P = window.PLAYER;
    if (rw.src) rw.src.forEach(function (it) { payItem(it, rw.bought, x, y); });
    else if (rw.k === 'beli' || rw.k === 'gems' || rw.k === 'pearl') pay(rw.k === 'pearl' ? 'pearls' : rw.k, rw.n, x, y);   /* the fallback arrays (no rewards file) */
    try { if (P) P.changed('items'); } catch (e) { } }
  function claimAll() { var L = readyList(); if (!L.length) return; V.queue = L.slice(1); claim(L[0][0], L[0][1], V.allFrom); }
  function endShow() { var C = V.show; if (!C) return; V.show = null; (C.track === 'p' ? S.claimedP : S.claimedF)[C.tier] = 1; save();
    grant(C.rw, 640, 300);
    if (CFG.onClaimed) CFG.onClaimed(C.track, C.tier); if (V.queue.length) { var q = V.queue.shift(); claim(q[0], q[1]); } }
  function drawShow() { var C = V.show; if (!C) return; var e = V.t - C.t0, rw = C.rw, col = RC[rw.r], u = C.lead ? clamp(e / C.lead, 0, 1) : 1, landed = e >= C.lead, he = e - C.lead, cx = 640, cy = 270, st = rw.k === 'fleet' ? 'fleet' : (CFG.stage || 'card');
    hit(0, 0, W, H, 'shade');
    g.save(); if (landed && rw.r >= 4 && he < 320 && !fast) g.translate(snap(Math.sin(he / 18) * 6 * (1 - he / 320)), snap(Math.cos(he / 23) * 4 * (1 - he / 320)));
    /* the field: a CUT to a plain place (never a see-through overlay over 2-px art) */
    if (st === 'fleet') { var sk = ['#1C1238', '#2A1A48', '#40245A', '#5E2E66', '#84406C', '#B05670']; for (var f0 = 0; f0 < 6; f0++) { g.fillStyle = sk[f0]; g.fillRect(-10, f0 * 68 - 10, W + 20, 80); } for (var s0 = 0; s0 < 40; s0++) { g.fillStyle = s0 % 3 ? '#B8A8E0' : '#FFFFFF'; g.fillRect(snap(hash(s0, 1) * W), snap(hash(s0, 2) * 300), 2, 2); } }
    else if (st === 'deep') { for (var b = 0; b < 8; b++) { g.fillStyle = mix('#0E2A44', '#04101E', b / 7); g.fillRect(-10, b * 73 - 10, W + 20, 84); } for (var i = 0; i < 26; i++) { var by_ = H - ((V.t / (14 + i % 5 * 3) + hash(i, 3) * H) % (H + 20)); g.fillStyle = 'rgba(160,255,220,' + (i % 3 ? 0.25 : 0.5) + ')'; g.fillRect(snap(hash(i, 9) * W), snap(by_), i % 4 ? 4 : 6, i % 4 ? 4 : 6); } }
    else if (st === 'dig') { for (var b2 = 0; b2 < 6; b2++) { g.fillStyle = mix('#1C6FA8', '#2FB6C8', b2 / 5); g.fillRect(-10, b2 * 100 - 10, W + 20, 110); } g.fillStyle = '#0A1226'; ell(g, 640, 560, 600, 190); g.fillStyle = '#E8C47A'; ell(g, 640, 564, 594, 186); g.fillStyle = '#F6DC9A'; ell(g, 600, 548, 480, 150); g.fillStyle = '#C89A52'; ell(g, 640, 470, 130, 30); g.fillStyle = '#5A3A1E'; ell(g, 640, 474, 110, 22); }
    else { g.fillStyle = '#12183A'; g.fillRect(-10, -10, W + 20, H + 20); for (var b3 = 0; b3 < 40; b3++) { g.fillStyle = hexA(col, b3 % 3 ? 0.16 : 0.3); g.fillRect(snap(hash(b3, 1) * W), snap((hash(b3, 2) * H + V.t / 40) % H), 4, 4); } }
    if (landed) { glow(cx, cy - 20, 330, col, 0.1); rays(cx, cy - 20, 6 + rw.r * 2, 380 + rw.r * 70, col, 0.2 + rw.r * 0.02); if (rw.r >= 3) for (var q = 0; q < rw.r - 2; q++) { var rad = 150 + ((he / 5 + q * 110) % 330); g.fillStyle = hexA(col, 0.22 * (1 - (rad - 150) / 330)); for (var a = 0; a < 40; a++) g.fillRect(snap(cx + Math.cos(a * 0.157) * rad), snap(cy - 20 + Math.sin(a * 0.157) * rad * 0.7), 8, 8); } }
    /* the reward arrives (each staging its own way), HITS, then holds */
    var ih = itemH(rw, 'L'), by0 = cy + ih / 2 - 10, ix = cx, iy = by0;
    if (st === 'fleet') { iy = lerp(by0 + ih + 60, by0 + 46, eo(u)); }
    else if (st === 'deep') { iy = lerp(H + ih + 40, by0, eo(u)); g.fillStyle = '#0A1226'; for (var cyn = -10; cyn < iy - ih - 6; cyn += 20) { g.fillRect(cx - 5, cyn, 10, 14); } g.fillStyle = '#8A98A8'; for (var cy2 = -10; cy2 < iy - ih - 6; cy2 += 20) { g.fillRect(cx - 3, cy2 + 2, 6, 10); g.fillRect(cx - 7, cy2 + 12, 14, 6); } g.fillStyle = '#0A1226'; g.fillRect(cx - 18, iy - ih - 10, 36, 12); g.fillStyle = '#C8D0DC'; g.fillRect(cx - 16, iy - ih - 8, 32, 8); }
    else if (st === 'dig') { iy = lerp(470, by0, eo(u)) - Math.sin(u * Math.PI) * 150; if (!landed && !fast && Math.random() < 0.6) V.parts.push({ x: 640 + (Math.random() - 0.5) * 120, y: 462, vx: (Math.random() - 0.5) * 0.5, vy: -0.3 - Math.random() * 0.4, g: 0.0016, life: 520, t0: V.t, c: Math.random() < 0.5 ? '#E8C47A' : '#C89A52', s: 6 }); }
    else { var k = landed ? 1 : 0.5 + 0.5 * eo(u), pw = snap(520 * k), ph = snap(400 * k), dk = landed && he < 110 ? 12 : 0; candy(cx - pw / 2 - dk, cy - ph / 2 + 30 - dk, pw + dk * 2, ph + dk * 2, mix(col, '#FFFFFF', 0.15), RD[rw.r], { shine: 2600 }); iy = by0 - (landed ? 0 : (1 - eo(u)) * -60); }
    if (landed && !C.hitDone) { C.hitDone = true; burst(cx, cy, col, 26 + rw.r * 14, 0.4 + rw.r * 0.08); V.flash = { t0: V.t, col: col, on: rw.r >= 3 }; }
    var pop = landed && he < 90 && !fast ? 8 : 0; if (st !== 'deep' || true) { orbit(ix, iy - ih / 2, ih * 0.75, ih * 0.24, landed ? 6 : 0, col, false); }
    g.save(); if (pop) { g.translate(ix, iy - ih / 2); g.scale(1.0, 1.0); g.translate(-ix, -(iy - ih / 2) - pop); }
    if (rw.k === 'fleet' && landed) { var far = ghostShip(0.34); g.globalAlpha = 0.75; g.drawImage(far, 120, 170 + bobY(1), far.width * 4, far.height * 4); g.drawImage(far, 980, 130 + bobY(2), far.width * 4, far.height * 4); g.globalAlpha = 1; }
    item(rw, ix, iy + (landed ? bobY(0) : 0), 'L', V.t); g.restore();
    if (st === 'fleet') { for (var w0 = 0; w0 < 5; w0++) { g.fillStyle = mix('#1A5A6E', '#06121E', w0 / 4); g.fillRect(-10, 392 + w0 * 40, W + 20, 44); } g.fillStyle = '#E8FFF9'; for (var fx = 0; fx < W; fx += 24) g.fillRect(fx + snap(Math.sin(V.t / 600 + fx) * 4), 390 + (fx / 24 % 2) * 2, 14, 2); if (!landed) for (var fo = 0; fo < 10; fo++) { g.fillStyle = '#E8FFF9'; g.fillRect(snap(cx - 160 + hash(fo, R(V.t / 60)) * 320), snap(380 - hash(fo, 7 + R(V.t / 60)) * 30), 6, 6); } } if (landed) orbit(ix, iy - ih / 2, ih * 0.75, ih * 0.24, 6, col, true);
    if (V.flash && V.flash.on && V.t - V.flash.t0 < 70 && !fast) { g.fillStyle = hexA(V.flash.col, 0.5); g.fillRect(-10, -10, W + 20, H + 20); }
    g.restore();
    if (landed) { var top = rw.k === 'chest' ? (rw.hoard ? hoardLine(rw.hoard).toUpperCase().replace(/ X(\d)/g, ' x$1') : 'TREASURE') : (rw.k === 'fleet' || rw.k === 'skill') ? rw.name[1] : RN[rw.r], big = (rw.k === 'fleet' || rw.k === 'skill') ? rw.name[0] : oneLine(rw); var wy = cy - ih / 2 - 44; title(top, cx, Math.max(46, wy), 34, col, 'center');
      title(big + '!', cx, 470, rw.k === 'fleet' ? 80 : 64, '#FFFFFF', 'center', 1100); txt('TIER ' + C.tier + '  ·  ' + (C.track === 'p' ? 'PREMIUM' : 'FREE') + '  ·  ' + WHERE[rw.k], cx, 504, 24, CREAM, 'center', { ow: 5 });
      if (he >= C.hold) { C.phase = 'hold'; var nx = null; for (var n2 = C.tier + 1; n2 <= TIERS; n2++) { if (!S.claimedF[n2]) { nx = n2; break; } }
        btn('continue', 520, 518, 240, 58, 'gold', V.queue.length ? 'NEXT (' + V.queue.length + ')' : 'CONTINUE', { fn: endShow, bob: true }); if (rw.k === 'fleet' || rw.k === 'skill') btn('film2', 786, 524, 230, 48, 'navy', rw.k === 'fleet' ? 'WATCH HER FIRE' : 'WATCH IT', { fn: function () { film(rw.k === 'fleet' ? 'fleet' : rw.id); }, px: 24 });
        if (nx && !V.queue.length && rw.k !== 'fleet' && rw.k !== 'skill') { var nr = FREE[nx - 1]; txt('NEXT: TIER ' + nx + '  ' + oneLine(nr), 790, 554, 24, RC[nr.r], 'left', { ow: 5 }); }
        if (fast || (he > C.hold + 4200 && rw.k !== 'fleet')) endShow(); } } }

  /* ---------- THE PREMIUM OFFER (one honest candy card; opened only by the player's own tap, never after a claim) ---------- */
  function openOffer() { if (V.show || V.offer) return; V.offer = { t0: V.t }; }
  function buyDemo() { V.offer = null; if (S.premium) return; S.premium = true; save(); V.unlocked = V.t; burst(640, 300, '#FFD23C', 60, 0.7); toast('DEMO: PREMIUM UNLOCKED. NOTHING WAS BOUGHT.'); V.offerDone = V.t; if (CFG.onUnlock) CFG.onUnlock(); }
  function toast(s) { if (shellOn && window.SHELL && SHELL.sign) { try { SHELL.sign(s, 2400); return; } catch (e) { } } V.toast = { s: s, t0: V.t }; }
  function drawOffer() { var O = V.offer; if (!O) return; var e = V.t - O.t0, k = fast ? 1 : e < 90 ? 0.9 : e < 170 ? 1.03 : 1, pw = snap(1120 * k), ph = snap(488 * k), x = snap(640 - pw / 2), y = snap(300 - ph / 2);
    hit(0, 0, W, H, 'shade', function () { V.offer = null; }); g.fillStyle = '#080A1C'; g.fillRect(0, 0, W, H);   /* a CUT to a plain field: the panel's art is 4 px per art px, nothing 2-px shows beside it */
    candy(x, y, pw, ph, '#C24AE0', '#4A1E9A', { shine: 3600, bands: 9 }); hit(x, y, pw, ph, 'panel');
    if (k !== 1) return;
    /* the hero breaks the frame: the GHOST FLEET flagship, your captain in front of her */
    var gg = ghostShip(0.5); glow(x + 176, y + 150, 190, GHOST, 0.1); orbit(x + 176, y + 110, 170, 44, 8, '#E8FFF9', false, 1300); g.drawImage(gg, snap(x + 176 - gg.width * 2), y - 56 + bobY(1), gg.width * 4, gg.height * 4); orbit(x + 176, y + 110, 170, 44, 8, '#E8FFF9', true, 1300);
    captain(x + 176, y + 468 + bobY(0), 4, 'victory', CFG.gear);
    sticker('SEASON 1 ' + SEASON_TXT, x + 176, y + ph - 4, '#F0364A');
    title('PREMIUM PASS!', x + 370, y + 70, 48, '#FFFFFF', 'left'); txt('The GHOST FLEET skill at tier 30, and power on the way up.', x + 372, y + 108, 24, '#FFE8FF', 'left', {});
    var T = [[PREM[29], 'GHOST FLEET'], [PREM[24], comma(POWER.gems) + ' GEMS'], [PREM[20], POWER.reroll + ' REROLLS'], [PREM[22], POWER.luck + ' POTIONS'], [PREM[26], POWER.look + ' LOOKS']];
    for (var i = 0; i < T.length; i++) { var rw = T[i][0], ix = x + 436 + i * 140, iy = y + 270; rr(ix - 66, iy - 132, 132, 172, INK); rr(ix - 64, iy - 130, 128, 168, mix(RC[rw.r], '#1A1040', 0.72)); g.fillStyle = RC[rw.r]; g.fillRect(ix - 60, iy - 128, 120, 4);
      g.save(); g.beginPath(); g.rect(ix - 64, iy - 170, 128, 208); g.clip(); if (rw.k === 'fleet') { var g3 = ghostShip(0.23); g.drawImage(g3, snap(ix - g3.width * 2), snap(iy - 16 - g3.height * 4 + bobY(i * 0.9)), g3.width * 4, g3.height * 4); } else item(rw, ix, iy + bobY(i * 0.9), 'M', V.t); g.restore(); txt(T[i][1], ix, iy + 28, 22, '#FFFFFF', 'center', { ow: 4, maxW: 120 }); }
    var ny = y + 330; [['POWER: A SKILL, GEMS, REROLLS AND LUCK. ALL FIXED, NOTHING RANDOM.', '#FFFFFF'], ['YOU STILL PLAY UP TO TIER 30. NO TIER SKIPS ARE SOLD.', '#7CFFB2'], [premReady() + ' REWARDS ARE YOURS THE MOMENT YOU UNLOCK.', '#FFE878']].forEach(function (L, j) { g.fillStyle = L[1]; g.fillRect(x + 374, ny + j * 28 - 14, 8, 8); txt(L[0], x + 392, ny + j * 28, 24, L[1], 'left', { ow: 5 }); });
    btn('buy', x + 372, y + ph - 90, 330, 76, 'lime', PRICE + ' ROBUX', { robux: true, px: 40, fn: buyDemo, bob: true, period: 2800 });
    txt('one payment, season 1', x + 720, y + ph - 60, 22, '#FFE8FF', 'left', { ow: 4 });
    btn('close', x + pw - 60, y - 14, 56, 56, 'red', 'X', { fn: function () { V.offer = null; }, px: 34 }); }

  /* ---------- THE FILM: the real Ghost Fleet skill clip (pages/skills/films/fleet), 640 x 360 shown at exactly 2x inside the page box (40 px of sky and 96 px of deck planks are cut) ---------- */
  function film(name) { name = typeof name === 'string' ? name : 'fleet'; if (V.film || fast) { if (fast) V.filmAsked = (V.filmAsked || 0) + 1; return; } var base = CFG.filmBase || '../skills/films/', box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;overflow:hidden;background:#04060E;z-index:5;cursor:pointer';
    var v = document.createElement('video'); v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.style.cssText = 'position:absolute;left:0;top:-40px;width:1280px;height:720px;image-rendering:pixelated';
    [name + '.webm', name + '.mp4'].forEach(function (f) { var s = document.createElement('source'); s.src = base + f; v.appendChild(s); }); box.appendChild(v);
    var cap = document.createElement('div'); cap.textContent = (name === 'fleet' ? 'GHOST FLEET  ·  PREMIUM TIER 30' : 'LIGHTHOUSE  ·  FREE TIER 20') + '  ·  TAP TO CLOSE'; cap.style.cssText = 'position:absolute;left:0;right:0;bottom:10px;text-align:center;font:30px "Jersey 25",monospace;color:#7CFFB2;text-shadow:2px 2px 0 #0A1226,-2px 2px 0 #0A1226,2px -2px 0 #0A1226,-2px -2px 0 #0A1226,0 4px 0 #0A1226'; box.appendChild(cap);
    box.addEventListener('pointerup', function () { try { v.pause(); } catch (e) { } host.removeChild(box); V.film = null; }); host.appendChild(box); V.film = { box: box, v: v }; var p = v.play(); if (p && p.catch) p.catch(function () { }); }
  /* a live window into the same clip for a card: src rect -> dst at 2x; returns false until a frame is ready */
  var FV = null;
  function filmFrame(sx, sy, sw, sh, dx, dy) { if (!FV) { FV = document.createElement('video'); FV.muted = true; FV.loop = true; FV.playsInline = true; ['fleet.webm', 'fleet.mp4'].forEach(function (f) { var s = document.createElement('source'); s.src = (CFG.filmBase || '../../../../skills/films/') + f; FV.appendChild(s); }); var p = FV.play(); if (p && p.catch) p.catch(function () { }); }
    if (FV.readyState < 2) return false; try { g.imageSmoothingEnabled = false; g.drawImage(FV, sx, sy, sw, sh, dx, dy, sw * 2, sh * 2); return true; } catch (e) { return false; } }

  /* ---------- small shared pieces ---------- */
  function xpBar(x, y, w, h, col) { x = snap(x); y = snap(y); rr(x, y, w, h, INK); g.fillStyle = '#16203E'; g.fillRect(x + 4, y + 4, w - 8, h - 8); var f = snap((w - 8) * xpIn() / XPT); g.fillStyle = col || GHOST; g.fillRect(x + 4, y + 4, f, h - 8); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 4, y + 4, f, 4); g.fillStyle = 'rgba(10,18,38,0.3)'; g.fillRect(x + 4, y + h - 8, f, 4);
    txt(comma(xpIn()) + ' / ' + comma(XPT) + ' XP', x + w / 2, y + h / 2 + 8, 24, '#FFFFFF', 'center', {}); }
  function tickMark(cx, cy) { rr(cx - 14, cy - 14, 28, 28, INK); rr(cx - 12, cy - 12, 24, 24, '#2FB84A'); g.fillStyle = '#FFFFFF'; g.fillRect(cx - 8, cy, 4, 4); g.fillRect(cx - 4, cy + 4, 4, 4); g.fillRect(cx, cy, 4, 4); g.fillRect(cx + 4, cy - 4, 4, 4); g.fillRect(cx + 8, cy - 8, 2, 4); }
  function lockMark(x, y) { g.fillStyle = INK; g.fillRect(x - 12, y - 4, 24, 20); g.fillRect(x - 10, y - 16, 20, 6); g.fillRect(x - 10, y - 12, 6, 10); g.fillRect(x + 4, y - 12, 6, 10); g.fillStyle = '#FFD23C'; g.fillRect(x - 10, y - 2, 20, 16); g.fillStyle = '#FFF0A8'; g.fillRect(x - 10, y - 2, 20, 2); g.fillStyle = '#C8D0DC'; g.fillRect(x - 8, y - 14, 16, 2); g.fillRect(x - 8, y - 12, 2, 8); g.fillRect(x + 6, y - 12, 2, 8); g.fillStyle = INK; g.fillRect(x - 2, y + 4, 4, 6); }

  function drawQuick() { var Q = V.quick; if (Q) { var e = V.t - Q.t0; if (e > 1100 || fast) V.quick = null; else { var u = e / 1100; g.save(); g.globalAlpha = u > 0.75 ? (1 - u) * 4 : 1; var qs = '+' + oneLine(Q.rw), qw = snap(tw(qs, 48) + 40), qx = snap(Math.min(1100, Q.x + 440)), qy = snap(Q.y - eo(u) * 50); rr(qx - qw / 2, qy - 50, qw, 64, INK); rr(qx - qw / 2 + 2, qy - 48, qw - 4, 60, '#1A2452'); g.fillStyle = RC[Q.rw.r]; g.fillRect(qx - qw / 2 + 6, qy + 6, qw - 12, 4); title(qs, qx, qy, 48, RC[Q.rw.r] === '#C8D0DC' ? '#FFFFFF' : RC[Q.rw.r], 'center'); g.restore(); } }
    var X = V.xpFloat; if (X) { var e2 = V.t - X.t0; if (e2 > 900 || fast) V.xpFloat = null; else title('+' + comma(X.n) + ' XP', X.x, X.y - eo(e2 / 900) * 80, 40, GHOST, 'center'); } }
  /* ---------- input, loop, boot ---------- */
  function pos(ev) { var b = cv.getBoundingClientRect(); return { x: (ev.clientX - b.left) * W / b.width, y: (ev.clientY - b.top) * H / b.height }; }
  function find(p) { for (var i = V.hits.length - 1; i >= 0; i--) { var h = V.hits[i]; if (p.x >= h.x && p.x < h.x + h.w && p.y >= h.y && p.y < h.y + h.h) return h; } return null; }
  function bind() {
    cv.addEventListener('pointerdown', function (ev) { var h = find(pos(ev)); V.down = h ? h.id : null; });
    cv.addEventListener('pointermove', function (ev) { var h = find(pos(ev)); V.hover = h ? h.id : null; cv.style.cursor = h && h.id !== 'shade' && h.id !== 'panel' ? 'pointer' : 'default'; });
    cv.addEventListener('pointerup', function (ev) { var h = find(pos(ev)), d = V.down; V.down = null; if (h && h.id === d) { V.clicks = (V.clicks || 0) + 1; try { h.fn(); } catch (e) { ERR.push('click ' + h.id + ' ' + e.message); } } });
    cv.addEventListener('pointerleave', function () { V.down = null; V.hover = null; });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { V.offer = null; if (V.show && V.show.phase === 'hold') endShow(); } if (CFG.key) CFG.key(ev.key); });
  }
  function save() { if (window.PLAYER) { PLAYER.pass = S; try { PLAYER.changed && PLAYER.changed('pass'); } catch (e) { } } }
  function frame(now) { V.t = now; V.hits = []; g.imageSmoothingEnabled = false;
    try { CFG.draw(g, now); drawQuick(); drawShow(); drawOffer(); drawParts();
      if (V.toast) { var e = now - V.toast.t0; if (e > 2400) V.toast = null; else { var w = tw(V.toast.s, 24) + 40; rr(640 - w / 2, 500, w, 40, INK); rr(642 - w / 2, 502, w - 4, 36, '#141C3A'); txt(V.toast.s, 640, 528, 24, CREAM, 'center', { ow: 0 }); } }
    } catch (err) { if (ERR.length < 8) ERR.push('frame ' + err.message + ' ' + (err.stack || '').split('\n')[1]); }
    requestAnimationFrame(frame); }
  function start(cfg) { CFG = cfg; stage = cfg.stageEl; var q = cfg.q || {}; fast = !!q.fast;
    if (window.SHELL && SHELL.mount && !q.noshell) { try { SHELL.routes.battlepass = SHELL.routes.battlepass || '../pass/index.html'; SHELL.mount({ page: 'battlepass', stage: stage, fit: true, body: true, title: cfg.title || 'BATTLE PASS', persist: !q.fresh }); host = SHELL.body; shellOn = true; if (fast && SHELL.test) SHELL.test.fast = true; } catch (e) { ERR.push('shell ' + e.message); } }
    if (!host) { host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:60px;width:1280px;height:584px;overflow:hidden'; stage.appendChild(host); }
    cv = mk(W, H); cv.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;image-rendering:pixelated;touch-action:none'; host.appendChild(cv); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    V.dev = !!(window.SHELL && SHELL.dev) || !!q.dev; var PS = window.PLAYER && PLAYER.pass; S = (!q.fresh && PS && typeof PS.total === 'number' && PS.claimedF && PS.claimedP) ? PS : defaults();   /* 289: the saved pass, else the demo start */
    if (window.PLAYER && PLAYER.items && PLAYER.items['once:pass']) S.premium = true;   /* bought in the STORE (BATTLE PASS PREMIUM) */ if (q.tier !== undefined) { var tr = clamp(q.tier, 1, TIERS); S.total = (tr - 1) * XPT + clamp(q.xp || 0, 0, XPT - 1); S.claimedF = {}; for (var i = 1; i < tr - 1; i++) S.claimedF[i] = 1; } if (q.premium) S.premium = true; save();
    if (window.CHEST4) { try { CHEST4.bake(); } catch (e) { ERR.push('bake ' + e.message); } }
    bind(); V.born = performance.now(); requestAnimationFrame(frame); window.READY = true; }

  window.KIT = { start: start, W: W, H: H, INK: INK, CREAM: CREAM, GHOST: GHOST, RC: RC, RD: RD, RN: RN, FREE: FREE, PREM: PREM, TIERS: TIERS, XPT: XPT, PRICE: PRICE, WHERE: WHERE, SEASON_TXT: SEASON_TXT, V: V,
    snap: snap, mix: mix, hexA: hexA, hash: hash, clamp: clamp, lerp: lerp, eo: eo, comma: comma, fmt: fmt, mk: mk, r: r, disc: disc, ell: ell, poly: poly, line: line, outline: outline,
    txt: function () { return txt.apply(null, arguments); }, tw: function (s, px) { return tw(s, px); }, title: title, rr: rr, rrPath: rrPath, pill: pill, btn: btn, hit: hit, hov: hov, candy: candy, shine: shine, sticker: sticker, spark: spark, orbit: orbit, bobY: bobY, glow: glow, rays: rays, burst: burst, robux: robux, ell2: ell2, poly2: poly2, ghostShip: ghostShip,
    item: item, itemH: itemH, oneLine: oneLine, what: what, galleon: galleonCached, captain: captain, xpBar: xpBar, tickMark: tickMark, lockMark: lockMark,
    addXp: addXp, POWER: POWER, get dev() { return V.dev; }, tier: tier, xpIn: xpIn, stateOf: stateOf, readyList: readyList, premReady: premReady, nextUp: nextUp, rwOf: rwOf, addTier: addTier, claim: claim, claimAll: claimAll, endShow: endShow, openOffer: openOffer, buyDemo: buyDemo, film: film, filmFrame: filmFrame, toast: toast,
    get S() { return S; }, get fast() { return fast; },
    test: { state: function () { return { tier: tier(), xp: xpIn(), premium: S.premium, claimedF: Object.keys(S.claimedF).map(Number), claimedP: Object.keys(S.claimedP).map(Number), show: V.show ? { track: V.show.track, tier: V.show.tier, phase: V.show.phase } : null, offer: !!V.offer, film: !!V.film, filmAsked: V.filmAsked || 0, ready: readyList().length, clicks: V.clicks || 0, quick: V.quickN || 0, total: S.total, errors: ERR.slice() }; },
      set: function (o) { if (o.tier !== undefined) { S.total = (o.tier - 1) * XPT + (o.xp || 0); S.claimedF = {}; S.claimedP = {}; for (var i = 1; i < o.tier; i++) { S.claimedF[i] = 1; S.claimedP[i] = 1; } } if (o.premium !== undefined) S.premium = !!o.premium; save(); },
      rects: function () { var o = {}; V.hits.forEach(function (h) { o[h.id] = [h.x + h.w / 2, h.y + h.h / 2 + 60, h.w, h.h]; }); return o; }, errors: ERR } };
})();
