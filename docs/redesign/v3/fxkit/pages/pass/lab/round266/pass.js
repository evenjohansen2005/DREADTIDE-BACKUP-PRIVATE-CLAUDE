/* THE TIDE PASS, SEASON 1: THE GHOST FLEET (pages/pass, round 266, 2026-12-17, Opus 5.5 helper).
   A season battle pass page inside the game shell. One canvas, 1280 x 584 (the shell's body box), everything on the game's 2-px grid
   (art drawn at art px and blitted at whole multiples: 2x on the page, 6x in the claim close-up, which is a cut to a plain field).
   FREE track: chests (earned, so outside Roblox's paid-random rules), luck charms, Beli, gems, emotes, titles, a pet, THE GHOST FLEET skill at tier 30.
   PREMIUM track: looks only (ships, sails, coats, hats, pets, emotes, chest skins, blade trails, titles, the EMBER FLEET skin). Nothing random and no luck
   is sold, so the premium pass is not a paid random item (atlas/MONETIZATION-PLAN.md section 3).
   XP: 1,000 per tier, 30 tiers; WAVE +10, BOSS +50, FISH +3, DAILY +250 (the plan's pace: about 2 weeks at 30 min a day, about 3 at 15 min).
   window.PAGE_PASS = { open(stage, opts), test: { state(), rects(), addXp(n), claim(track, tier), unlock(), set(o), fast } } */
(function () {
  'use strict';
  var W = 1280, H = 584, R = Math.round, INK = '#0A1226', CREAM = '#FFF4D0';
  var RN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
  var RC = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#19D3C5'];
  var RD = ['#5A6478', '#1E6A34', '#1A3E8A', '#4A2080', '#8A5A0E', '#6A0A24', '#118E92'];
  var GHOST = '#7CFFB2', BRASS = '#E0A040', BRASS_D = '#8A5A1E', PLUM = '#3A1E4E', PLUM_D = '#24102F';
  var XPT = 1000, TIERS = 30, SEASON_END = Date.UTC(2027, 0, 14, 0, 0, 0), PRICE = 449;
  var SOURCES = [{ id: 'wave', a: 'WIN A WAVE', xp: 10 }, { id: 'boss', a: 'BEAT A BOSS', xp: 50 }, { id: 'fish', a: 'CATCH A FISH', xp: 3 }, { id: 'daily', a: 'DAILY LOGIN', xp: 250 }];

  /* ---------------- the 60 rewards. r = rarity index (the card frame and the claim show scale with it) ---------------- */
  var FREE = [
    { k: 'beli', n: 50e3, name: ['50K', 'BELI'], r: 0 }, { k: 'luck', x: 2, name: ['LUCK x2', '15 MIN'], r: 1 }, { k: 'chest', t: 'regular', name: ['REGULAR', 'CHEST'], r: 0 },
    { k: 'gems', n: 10, name: ['10', 'GEMS'], r: 1 }, { k: 'chest', t: 'gold', name: ['GOLD', 'CHEST'], r: 1 }, { k: 'beli', n: 100e3, name: ['100K', 'BELI'], r: 0 },
    { k: 'emote', f: 'grin', name: ['EMOTE', 'GRIN'], r: 1 }, { k: 'luck', x: 2, name: ['LUCK x2', '30 MIN'], r: 1 }, { k: 'gems', n: 15, name: ['15', 'GEMS'], r: 1 },
    { k: 'chest', t: 'diamond', name: ['DIAMOND', 'CHEST'], r: 2 }, { k: 'beli', n: 200e3, name: ['200K', 'BELI'], r: 1 }, { k: 'luck', x: 3, name: ['LUCK x3', '15 MIN'], r: 2 },
    { k: 'gems', n: 20, name: ['20', 'GEMS'], r: 2 }, { k: 'title', name: ['TITLE', 'DECKHAND'], r: 1 }, { k: 'chest', t: 'ruby', name: ['RUBY', 'CHEST'], r: 3 },
    { k: 'beli', n: 300e3, name: ['300K', 'BELI'], r: 1 }, { k: 'luck', x: 3, name: ['LUCK x3', '30 MIN'], r: 2 }, { k: 'gems', n: 25, name: ['25', 'GEMS'], r: 2 },
    { k: 'emote', f: 'shock', name: ['EMOTE', 'SHOCKED'], r: 2 }, { k: 'chest', t: 'deepsea', name: ['DEEP-SEA', 'CHEST'], r: 4 }, { k: 'beli', n: 500e3, name: ['500K', 'BELI'], r: 2 },
    { k: 'luck', x: 5, name: ['LUCK x5', '15 MIN'], r: 3 }, { k: 'gems', n: 30, name: ['30', 'GEMS'], r: 3 }, { k: 'pet', p: 'crab', name: ['DECK CRAB', 'PET'], r: 3 },
    { k: 'chest', t: 'kraken', name: ["KRAKEN'S", 'CHEST'], r: 5 }, { k: 'beli', n: 1e6, name: ['1M', 'BELI'], r: 3 }, { k: 'luck', x: 5, name: ['LUCK x5', '30 MIN'], r: 3 },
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
  var WHERE = { beli: 'PAID TO YOUR PURSE', gems: 'PAID TO YOUR PURSE', luck: 'START IT BEFORE A FIGHT', chest: 'IN YOUR HOLD: OPEN IT ON DECK', emote: 'IN YOUR EMOTE WHEEL', title: 'SHOWN OVER YOUR NAME',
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
  var ERR = [], cv, g, S, ST, host, stage, shellOn = false, fast = false;
  function defaults() { return { total: 6640, shown: 6640, claimedF: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, claimedP: {}, premium: false }; }
  function tierOf(x) { return Math.min(TIERS, Math.floor(x / XPT) + 1); }
  var V = { scroll: 0, target: 0, t: 0, last: 0, hits: [], parts: [], floats: [], toast: null, claim: null, queue: [], panel: null, unlock: null, tierUp: null, shake: 0, hover: null, drag: null, tease: null, pause: 0, stampT: {} };
  var COLW = 124, VX0 = 136, VX1 = 1228, ROWP = 180, ROWF = 352, CARDH = 132, RAILY = 332;
  function colX(tier) { return VX0 + (tier - 1) * COLW - V.scroll; }        /* left edge of a column in page px */
  function colW(tier) { return tier === TIERS ? COLW * 2 : COLW; }
  var MAXS = (TIERS - 1) * COLW + COLW * 2 - (VX1 - VX0);

  /* ---------------- text ---------------- */
  function font(px) { return px + 'px "Jersey 25", monospace'; }
  function txt(s, x, y, px, col, al, o) { o = o || {}; g.font = font(px); g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    if (o.maxW) { var w = g.measureText(s).width; if (w > o.maxW) { px = Math.max(12, Math.floor(px * o.maxW / w)); g.font = font(px); } }
    if (o.ow !== 0) { g.strokeStyle = o.ink || INK; g.lineWidth = o.ow || 6; g.strokeText(s, R(x), R(y)); } g.fillStyle = col; g.fillText(s, R(x), R(y)); return px; }
  function tw(s, px) { g.font = font(px); return g.measureText(s).width; }

  /* ---------------- plates (2-px grid) ---------------- */
  function plate(x, y, w, h, fill, edge, hi, lo) { x = R(x / 2) * 2; y = R(y / 2) * 2; w = R(w / 2) * 2; h = R(h / 2) * 2;
    g.fillStyle = INK; g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4);
    g.fillStyle = edge; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = fill; g.fillRect(x + 6, y + 6, w - 12, h - 12);
    if (hi) { g.fillStyle = hi; g.fillRect(x + 6, y + 6, w - 12, 4); } if (lo) { g.fillStyle = lo; g.fillRect(x + 6, y + h - 10, w - 12, 4); } }
  function goldBtn(x, y, w, h, hot) { plate(x, y, w, h, hot ? '#FFD86A' : '#F4C044', '#8A5A0E', '#FFF0A8', '#C88A1A'); }
  function navyBtn(x, y, w, h, hot) { plate(x, y, w, h, hot ? '#2A3A70' : '#1C2850', '#C8A040', '#34467E', '#141C3A'); }
  function hit(x, y, w, h, id, fn) { V.hits.push({ x: x, y: y, w: w, h: h, id: id, fn: fn }); }
  function hov(id) { return V.hover === id; }

  /* ---------------- the scene ---------------- */
  var SKY = ['#24163A', '#2C1A44', '#36204E', '#442656', '#562C5C', '#6A3460', '#823C62', '#9C4664', '#B65464', '#CC6464', '#E07C68', '#EE9A72'];
  var BG = null;
  function bakeBg() {
    BG = mk(W, H); var b = BG.getContext('2d'), i, y;
    for (i = 0; i < SKY.length; i++) { b.fillStyle = SKY[i]; b.fillRect(0, i * 13, W, 14); }                       /* dusk bands to the horizon at y 156 */
    b.fillStyle = '#F4B27A'; b.fillRect(0, 154, W, 2);
    var SEA = ['#5A3A6A', '#4E3A6E', '#44386C', '#3A3468', '#322F62', '#2A2A5A'];
    for (i = 0; i < SEA.length; i++) { b.fillStyle = SEA[i]; b.fillRect(0, 156 + i * 26, W, 26); }
    for (i = 0; i < 90; i++) { var sx = R(hash(i, 3) * W / 2) * 2, sy = 160 + R(hash(i, 4) * 70) * 2, sw = 8 + R(hash(i, 5) * 12) * 2; b.fillStyle = sy < 230 ? 'rgba(238,154,114,0.55)' : 'rgba(176,140,200,0.35)'; b.fillRect(sx, sy, sw, 2); }
    for (i = 0; i < 40; i++) { b.fillStyle = 'rgba(255,240,220,' + (0.3 + hash(i, 9) * 0.5).toFixed(2) + ')'; var px = R(hash(i, 7) * 640) * 2, py = R(hash(i, 8) * 40) * 2; b.fillRect(px, py, 2, 2); }
    /* the deck below the rail */
    for (y = 350; y < H; y += 26) { b.fillStyle = ((y / 26) | 0) % 2 ? '#6A4426' : '#5E3C22'; b.fillRect(0, y, W, 26); b.fillStyle = '#3A2414'; b.fillRect(0, y + 24, W, 2);
      for (var x = ((y / 26) | 0) % 2 ? 60 : 180; x < W; x += 240) b.fillRect(x, y, 2, 24); b.fillStyle = 'rgba(210,154,90,0.25)'; b.fillRect(0, y, W, 2); }
  }
  function drawRail() {
    g.fillStyle = '#3A2414'; g.fillRect(0, 312, W, 40); g.fillStyle = '#7A4A28'; g.fillRect(0, 314, W, 10); g.fillStyle = '#A0662E'; g.fillRect(0, 314, W, 2); g.fillStyle = '#5A3820'; g.fillRect(0, 340, W, 10);
    for (var x = -(R(V.scroll * 0.5) % 96); x < W; x += 96) { g.fillStyle = '#4E2E18'; g.fillRect(R(x / 2) * 2, 324, 12, 18); }
    /* the rope along the rail, lit ghost green up to the player's progress */
    var pTier = V.shown / XPT + 1, px = colX(1) + COLW / 2 + (Math.min(pTier, TIERS) - 1) * COLW;
    g.fillStyle = '#5A3A1E'; g.fillRect(0, 328, W, 8); g.fillStyle = '#C8A362'; g.fillRect(0, 328, W, 6);
    for (var k = -(R(V.scroll) % 12); k < W; k += 12) { g.fillStyle = '#8A6430'; g.fillRect(R(k / 2) * 2, 328, 4, 6); }
    var lx = clamp(px, 0, W); if (lx > 0) { g.fillStyle = hexA(GHOST, 0.25); g.fillRect(0, 322, R(lx / 2) * 2, 18); g.fillStyle = '#2E8A62'; g.fillRect(0, 328, R(lx / 2) * 2, 8); g.fillStyle = GHOST; g.fillRect(0, 328, R(lx / 2) * 2, 4);
      for (k = -(R(V.scroll) % 12) + R(V.t / 40) % 12; k < lx; k += 12) { g.fillStyle = '#C8FFE0'; g.fillRect(R(k / 2) * 2, 328, 2, 2); } }
  }

  /* ---------------- header ---------------- */
  function header(t) {
    /* the fleet in the sky: two far ships, then the flagship (scale against the crew-sized rail below) */
    var far = galleonCached('ghost', 0.4); g.save(); g.globalAlpha = 0.55; g.drawImage(far, 884, 64 + R(Math.sin(t / 1500) * 2) * 2, far.width * 2, far.height * 2); g.globalAlpha = 0.4; g.drawImage(far, 1182, 30 + R(Math.sin(t / 1300 + 1) * 2) * 2, far.width * 2, far.height * 2); g.restore();
    var big = galleonCached('ghost', 0.82), bx = 966, by = 2 + R(Math.sin(t / 1100) * 2) * 2;
    g.save(); g.globalCompositeOperation = 'lighter'; for (var k = 0; k < 4; k++) { g.fillStyle = hexA('#3ABF86', 0.06); var rx = 210 - k * 40, ry = 92 - k * 16; for (var dy = -ry; dy <= ry; dy += 2) { var w = R(rx * Math.sqrt(1 - dy * dy / (ry * ry)) / 2) * 2; g.fillRect(1100 - w, 92 + dy, w * 2, 2); } } g.restore();
    g.drawImage(big, bx, by, big.width * 2, big.height * 2);
    hit(930, 0, 340, 176, 'fleet', function () { scrollTo(TIERS, true); });
    plate(1046, 136, 224, 36, '#141C3A', '#2E8A62'); txt('TIER 30: GHOST FLEET', 1158, 163, 22, GHOST, 'center', { maxW: 204 });
    /* the season sign */
    plate(16, 12, 410, 124, '#6A4426', '#3A2414', '#8A5A34', '#55361E');
    txt('SEASON 1', 36, 52, 30, GHOST);
    txt('THE GHOST FLEET', 36, 100, 50, CREAM, 'left', { maxW: 376 });
    var left = Math.max(0, SEASON_END - Date.now()), d = Math.floor(left / 864e5), h = Math.floor(left % 864e5 / 36e5);
    txt('ENDS IN ' + d + ' DAYS ' + h + ' H', 36, 126, 22, '#E8D8B0', 'left', { ow: 4 });
    /* the tier medallion */
    var tier = tierOf(V.shown), pu = V.tierUp ? Math.max(0, 1 - (V.t - V.tierUp.t0) / 500) : 0, mr = 56 + R(pu * 6) * 2, cx = 520, cy = 82;
    if (pu > 0) { g.fillStyle = hexA(GHOST, 0.35 * pu); disc(g, cx, cy, mr + 30 * (1 - pu) + 10); }
    disc(g, cx, cy + 4, mr + 4, INK); disc(g, cx, cy, mr + 4, INK); disc(g, cx, cy, mr, BRASS_D); disc(g, cx, cy, mr - 6, BRASS); disc(g, cx, cy, mr - 14, '#1C2850');
    txt('TIER', cx, cy - 16, 22, '#E8D8B0', 'center', { ow: 4 }); txt('' + tier, cx, cy + 32, tier >= 10 ? 54 : 60, CREAM, 'center');
    /* the XP bar */
    var bx0 = 596, bw = 300, byy = 62, inT = tier >= TIERS ? XPT : V.shown - (tier - 1) * XPT, f = clamp(inT / XPT, 0, 1);
    g.fillStyle = INK; g.fillRect(bx0 - 4, byy - 4, bw + 8, 40); g.fillStyle = '#141C3A'; g.fillRect(bx0, byy, bw, 32);
    var fw = R(bw * f / 2) * 2; g.fillStyle = '#2E8A62'; g.fillRect(bx0, byy, fw, 32); g.fillStyle = GHOST; g.fillRect(bx0, byy, fw, 22); g.fillStyle = '#C8FFE0'; g.fillRect(bx0, byy, fw, 4);
    for (var q = 1; q < 10; q++) { g.fillStyle = 'rgba(10,18,38,0.5)'; g.fillRect(bx0 + q * 30, byy + 24, 2, 8); }
    if (V.pause > V.t || pu > 0) { g.fillStyle = hexA('#FFFFFF', 0.5 * pu); g.fillRect(bx0, byy, bw, 32); }
    txt(tier >= TIERS ? 'SEASON COMPLETE' : comma(inT) + ' / ' + comma(XPT) + ' XP', bx0 + bw / 2, byy + 27, 26, CREAM, 'center');
    if (tier < TIERS) { var nx = FREE[tier]; txt(comma(XPT - inT) + ' XP TO TIER ' + (tier + 1), bx0, byy - 14, 22, '#E8D8B0', 'left', { ow: 4 });
      txt('TIER ' + (tier + 1) + ':', bx0, byy + 64, 24, CREAM, 'left'); txt(nx.name.join(' ').replace(' MYTHICAL SKILL', ''), bx0 + tw('TIER ' + (tier + 1) + ': ', 24), byy + 64, 24, RC[nx.r], 'left', { maxW: 220 }); }
    if (V.tierUp && V.t - V.tierUp.t0 < 1200) { var u = (V.t - V.tierUp.t0) / 1200, a = u < 0.15 ? u / 0.15 : u > 0.75 ? (1 - u) / 0.25 : 1, sc = u < 0.15 ? 1.3 - 0.3 * eo(u / 0.15) : 1;
      g.save(); g.globalAlpha = a; plate(430, 132, 180, 44, '#123A33', GHOST); txt('TIER UP!', 520, 164, R(32 * sc), GHOST, 'center'); g.restore(); }
  }

  /* ---------------- the track ---------------- */
  function stateOf(track, tier) { var dt = tierOf(V.shown);
    if (track === 'f') return S.claimedF[tier] ? 'claimed' : tier <= dt ? 'ready' : 'future';
    if (!S.premium) return tier <= dt ? 'lockedReady' : 'locked';
    return S.claimedP[tier] ? 'claimed' : tier <= dt ? 'ready' : 'future'; }
  function card(track, tier, t) {
    var rw = (track === 'f' ? FREE : PREM)[tier - 1], x = colX(tier) + 4, w = colW(tier) - 8, y = track === 'f' ? ROWF : ROWP, h = CARDH, st = stateOf(track, tier), c = RC[rw.r];
    if (x + w < VX0 - 10 || x > VX1 + 10) return;
    var te = V.tease && V.tease.track === track && V.tease.tier === tier ? V.t - V.tease.t0 : -1;
    var bob = st === 'ready' ? R(Math.sin(t / 260 + tier) * 1.5) * 2 : (te >= 0 && te < 900 ? -R(Math.abs(Math.sin(te / 900 * Math.PI * 3)) * 4) * 2 * (1 - te / 900) : 0), cl = V.claim && V.claim.track === track && V.claim.tier === tier ? V.claim : null;
    if (cl && V.t - cl.t0 < 180) bob += 4;   /* anticipation: the card sinks */
    y += bob;
    var prem = track === 'p', dim = st === 'claimed' ? 0.5 : (st === 'locked' || st === 'lockedReady') ? 0.25 : st === 'future' ? 0.12 : 0;
    if (st === 'ready') { var gp = 0.6 + 0.4 * Math.sin(t / 300 + tier); for (var i = 3; i >= 1; i--) { g.fillStyle = hexA(c === RC[0] ? '#FFF4D0' : c, 0.16 * gp); g.fillRect(x - i * 4, y - i * 4, w + i * 8, h + i * 8); } }
    if (prem) plate(x, y, w, h, PLUM, BRASS, '#4E2C66', PLUM_D); else plate(x, y, w, h, '#6A4426', '#3A2414', '#8A5A34', '#55361E');
    g.fillStyle = c; g.fillRect(x + 6, y + 6, w - 12, 6); g.fillStyle = RD[rw.r]; g.fillRect(x + 6, y + 12, w - 12, 2);
    if (tier % 5 === 0) { g.fillStyle = c; g.fillRect(x + 2, y + 2, w - 4, 4); g.fillRect(x + 2, y + h - 6, w - 4, 4); g.fillRect(x + 2, y + 2, 4, h - 4); g.fillRect(x + w - 6, y + 2, 4, h - 4); }
    if (st === 'ready') { var pz = 0.5 + 0.5 * Math.sin(t / 200); g.fillStyle = hexA('#FFFFFF', 0.5 + 0.5 * pz); g.fillRect(x - 2, y - 2, w + 4, 2); g.fillRect(x - 2, y + h, w + 4, 2); g.fillRect(x - 2, y, 2, h); g.fillRect(x + w, y, 2, h); }
    var flying = cl && cl.phase !== 'done' && V.t - cl.t0 >= 180;
    var rdy = st === 'ready' && !cl;
    if (!flying) drawIcon(g, rw, x + w / 2, y + (rdy ? 72 : 82), 2, t);
    var n0 = rw.name[0], n1 = rw.name[1];
    if (rdy) { txt(n0 + ' ' + n1, x + w / 2, y + 94, 20, CREAM, 'center', { maxW: w - 12, ow: 5 }); var hb = hov('c' + track + tier); goldBtn(x + 8, y + h - 36, w - 16, 30, hb); txt('CLAIM', x + w / 2, y + h - 13, 24, '#3A2408', 'center', { ow: 0 }); }
    else { txt(n0, x + w / 2, y + 104, 22, CREAM, 'center', { maxW: w - 14, ow: 5 }); txt(n1, x + w / 2, y + 124, 20, prem ? '#E8C8FF' : '#E8D8B0', 'center', { maxW: w - 14, ow: 5 }); }
    if (dim) { g.fillStyle = 'rgba(14,10,24,' + dim + ')'; g.fillRect(x + 2, y + 2, w - 4, h - 4); }
    if (st === 'lockedReady') { var sw = ((t / 3200 + tier * 0.11) % 2.4) - 0.3; if (sw > 0 && sw < 1) { g.save(); g.beginPath(); g.rect(x + 6, y + 6, w - 12, h - 12); g.clip(); g.fillStyle = 'rgba(255,230,170,0.14)'; var sx = x + sw * (w + 60) - 30; poly(g, [[sx, y], [sx + 12, y], [sx - 28, y + h], [sx - 40, y + h]]); g.restore(); } }
    if (st === 'locked' || st === 'lockedReady') lockIcon(x + w - 22, y + 20);
    if (st === 'claimed') { var sp = V.stampT[track + tier], k = sp ? clamp((V.t - sp) / 220, 0, 1) : 1, sz = R((1.6 - 0.6 * eo(k)) * 7) * 2; tick(x + w - 22, y + 30, sz); }
    if (V.tease && V.tease.track === track && V.tease.tier === tier && V.t - V.tease.t0 < 2400) { var u = (V.t - V.tease.t0) / 2400, a2 = u < 0.1 ? u / 0.1 : u > 0.8 ? (1 - u) / 0.2 : 1;
      g.save(); g.globalAlpha = a2; plate(x + w / 2 - 40, y + 6, 80, 28, '#123A33', GHOST); txt('NEXT', x + w / 2, y + 28, 22, GHOST, 'center', { ow: 0 }); g.restore(); }
    var id = 'c' + track + tier, cx0 = Math.max(x, VX0), cx1 = Math.min(x + w, VX1);
    if (cx1 > cx0) hit(cx0, y, cx1 - cx0, h, id, function () { onCard(track, tier); });
  }
  function lockIcon(x, y) { g.fillStyle = INK; g.fillRect(x - 10, y - 4, 20, 18); g.fillRect(x - 8, y - 14, 16, 4); g.fillRect(x - 8, y - 12, 4, 8); g.fillRect(x + 4, y - 12, 4, 8);
    g.fillStyle = BRASS; g.fillRect(x - 8, y - 2, 16, 14); g.fillStyle = '#FFE070'; g.fillRect(x - 8, y - 2, 16, 4); g.fillStyle = '#C8C8D8'; g.fillRect(x - 6, y - 12, 2, 10); g.fillRect(x + 4, y - 12, 2, 10); g.fillRect(x - 6, y - 12, 12, 2); g.fillStyle = INK; g.fillRect(x - 2, y + 4, 4, 6); }
  function tick(cx, cy, s) { var u = s / 14; g.save(); g.translate(cx, cy); function p(pts, c) { poly(g, pts.map(function (q) { return [R(q[0] * u) * 2 / 2, R(q[1] * u)]; }), c); }
    disc(g, 0, 0, 20 * u + 4, INK); disc(g, 0, 0, 20 * u, '#2E8A62'); disc(g, 0, -2 * u, 18 * u, '#3ABF86');
    p([[-12, -1], [-6, -7], [-2, -2], [9, -13], [14, -8], [-2, 8]], INK); p([[-10, -1], [-6, -5], [-2, 0], [9, -11], [12, -8], [-2, 6]], '#FFFFFF'); g.restore(); }
  function buoys(t) {
    var dt = tierOf(V.shown);
    for (var tier = 1; tier <= TIERS; tier++) { var cx = colX(tier) + COLW / 2; if (tier === TIERS) cx = colX(tier) + COLW; if (cx < VX0 - 30 || cx > VX1 + 30) continue;
      var cur = tier === dt, got = tier <= dt, rr = cur ? 22 : 18, pz = cur ? R(Math.sin(t / 220)) * 2 : 0;
      if (cur) { g.fillStyle = hexA(GHOST, 0.3); disc(g, cx, RAILY, rr + 10 + pz); }
      disc(g, cx, RAILY, rr + 2, INK); disc(g, cx, RAILY, rr, got ? (cur ? '#FFD86A' : BRASS) : '#1C2850'); disc(g, cx, RAILY - 2, rr - 4, got ? (cur ? '#FFE9A0' : '#F0B860') : '#24305C');
      txt('' + tier, cx, RAILY + 9, cur ? 30 : 24, got ? '#3A2408' : '#C8D0DC', 'center', { ow: 0 });
      if (tier % 5 === 0) { g.fillStyle = INK; g.fillRect(cx - 4, RAILY - rr - 14, 8, 12); g.fillStyle = tier === 25 || tier === 30 ? RC[5] : BRASS; g.fillRect(cx - 2, RAILY - rr - 12, 4, 8); } }
  }
  function trackArea(t) {
    g.save(); g.beginPath(); g.rect(VX0 - 4, ROWP - 40, VX1 - VX0 + 8, 360); g.clip();
    for (var tier = 1; tier <= TIERS; tier++) { card('p', tier, t); card('f', tier, t); }
    buoys(t); g.restore();
    /* the row labels (fixed) */
    plate(6, ROWP + 2, 124, CARDH - 4, PLUM, BRASS, '#4E2C66', PLUM_D); txt('PREMIUM', 68, ROWP + 56, 26, '#FFD86A', 'center', { maxW: 108 });
    if (S.premium) txt('ACTIVE', 68, ROWP + 84, 22, GHOST, 'center'); else { lockIcon(68, ROWP + 86); txt(PRICE + ' R$', 68, ROWP + 120, 22, '#E8C8FF', 'center'); }
    hit(6, ROWP + 2, 124, CARDH - 4, 'plabel', function () { openPanel(); });
    plate(6, ROWF + 2, 124, CARDH - 4, '#6A4426', '#3A2414', '#8A5A34', '#55361E'); txt('FREE', 68, ROWF + 60, 30, CREAM, 'center'); txt('FOR ALL', 68, ROWF + 90, 22, '#E8D8B0', 'center', { ow: 4 });
    /* scroll arrows on the rail */
    arrow(VX0 - 18, RAILY, -1, V.scroll > 2); arrow(1254, RAILY, 1, V.scroll < MAXS - 2);
  }
  function arrow(cx, cy, dir, on) { var id = 'arrow' + dir; navyBtn(cx - 20, cy - 20, 40, 40, hov(id)); g.fillStyle = on ? CREAM : '#5A6478';
    poly(g, dir < 0 ? [[cx + 6, cy - 10], [cx + 6, cy + 10], [cx - 8, cy]] : [[cx - 6, cy - 10], [cx - 6, cy + 10], [cx + 8, cy]]); hit(cx - 20, cy - 20, 40, 40, id, function () { V.target = clamp(V.target + dir * COLW * 6, 0, MAXS); }); }
  function scrollTo(tier, smooth) { var tgt = clamp((tier - 1) * COLW - (VX1 - VX0) / 2 + COLW / 2, 0, MAXS); V.target = tgt; if (!smooth) V.scroll = tgt; }

  /* ---------------- the bottom bar: XP sources (test) + CLAIM ALL + premium ---------------- */
  function bottom(t) {
    txt('EARN PASS XP (TEST):', 16, 510, 22, '#E8D8B0', 'left', { ow: 4 });
    SOURCES.forEach(function (s, i) { var x = 16 + i * 162, y = 516, id = 'src' + s.id; navyBtn(x, y, 154, 56, hov(id)); txt(s.a, x + 77, y + 26, 22, CREAM, 'center', { ow: 0, maxW: 140 }); txt('+' + comma(s.xp) + ' XP', x + 77, y + 48, 22, GHOST, 'center', { ow: 0 });
      hit(x, y, 154, 56, id, function () { addXp(s.xp, x + 77, 60 + y); }); });
    var x2 = 664, y2 = 516; navyBtn(x2, y2, 96, 56, hov('src1000')); txt('+1 TIER', x2 + 48, y2 + 26, 22, CREAM, 'center', { ow: 0 }); txt('TEST', x2 + 48, y2 + 48, 20, '#8A9AB8', 'center', { ow: 0 });
    hit(x2, y2, 96, 56, 'src1000', function () { addXp(XPT, x2 + 48, 60 + y2); });
    var n = readyList().length; if (n > 1) { var x3 = 774; goldBtn(x3, 516, 170, 56, hov('all')); txt('CLAIM ALL (' + n + ')', x3 + 85, 552, 26, '#3A2408', 'center', { ow: 0, maxW: 150 }); hit(x3, 516, 170, 56, 'all', claimAll); }
    var bx = 960, by = 500, bw = 306, bh = 72;
    if (S.premium) { plate(bx, by, bw, bh, PLUM, BRASS, '#4E2C66', PLUM_D); txt('PREMIUM ACTIVE', bx + bw / 2, by + 34, 30, '#FFD86A', 'center'); txt('ALL 30 PREMIUM REWARDS OPEN', bx + bw / 2, by + 60, 20, '#E8C8FF', 'center', { ow: 4, maxW: bw - 24 }); }
    else { var hot = hov('buy'); goldBtn(bx, by, bw, bh, hot); txt('UNLOCK PREMIUM', bx + 20, by + 40, 32, '#3A2408', 'left', { ow: 0 }); robux(bx + 22, by + 50); txt(PRICE + '', bx + 46, by + 64, 24, '#3A2408', 'left', { ow: 0 });
      var rd = readyCount(); if (rd > 0) txt(rd + ' READY NOW', bx + bw - 18, by + 64, 22, '#6A3A08', 'right', { ow: 0 });
      hit(bx, by, bw, bh, 'buy', function () { openPanel(); }); }
  }
  function robux(x, y) { g.fillStyle = INK; poly(g, [[x + 1, y - 1], [x + 17, y - 1], [x + 19, y + 7], [x + 17, y + 15], [x + 1, y + 15], [x - 1, y + 7]]); g.fillStyle = '#3A2408'; poly(g, [[x + 2, y + 1], [x + 16, y + 1], [x + 17, y + 7], [x + 16, y + 13], [x + 2, y + 13], [x + 1, y + 7]]); g.fillStyle = '#F4C044'; g.fillRect(x + 6, y + 4, 6, 6); }
  function readyCount() { var dt = tierOf(V.shown), n = 0; for (var i = 1; i <= dt; i++) if (!S.claimedP[i]) n++; return n; }
  function readyList() { var out = [], dt = tierOf(V.shown); for (var i = 1; i <= dt; i++) { if (!S.claimedF[i]) out.push(['f', i]); if (S.premium && !S.claimedP[i]) out.push(['p', i]); } return out; }

  /* ---------------- XP ---------------- */
  function addXp(n, fx, fy) { var cap = (TIERS - 1) * XPT + XPT; V.floats.push({ text: '+' + comma(n) + ' XP', x0: fx, y0: fy - 60, x1: 746, y1: 78, t0: V.t, n: n });
    for (var i = 0; i < 6; i++) V.parts.push({ x: fx, y: fy - 60, vx: (Math.random() - 0.5) * 0.5, vy: -0.4 - Math.random() * 0.4, life: 500, t0: V.t, c: GHOST, s: 4 }); }
  function stepXp(dt) {
    V.floats = V.floats.filter(function (f) { var u = (V.t - f.t0) / (fast ? 1 : 420); if (u >= 1) { S.total = Math.min(S.total + f.n, TIERS * XPT); save(); return false; } return true; });
    if (V.pause > V.t) return;
    if (V.shown < S.total) { var before = tierOf(V.shown), sp = Math.max(500, (S.total - V.shown) * 2.2); V.shown = Math.min(S.total, V.shown + sp * dt / 1000); if (fast) V.shown = S.total;
      var after = tierOf(V.shown); if (after > before) { V.shown = Math.max(V.shown, (after - 1) * XPT); tierUp(after); } }
  }
  function tierUp(tier) { V.tierUp = { tier: tier, t0: V.t }; V.pause = V.t + (fast ? 0 : 520); scrollTo(tier, !fast);
    var cx = colX(tier) + COLW / 2; for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2; V.parts.push({ x: 520, y: 82, vx: Math.cos(a) * 0.35, vy: Math.sin(a) * 0.35, life: 600, t0: V.t, c: i % 2 ? GHOST : '#FFD86A', s: 4 }); }
    V.newCard = { tier: tier, t0: V.t }; }

  /* ---------------- CLAIM: the reward pops, the next tier teases ---------------- */
  function onCard(track, tier) { var st = stateOf(track, tier);
    if (st === 'ready') return claim(track, tier);
    if (st === 'locked' || st === 'lockedReady') return openPanel(tier);
    if (st === 'future') { V.tease = { track: track, tier: tier, t0: V.t }; toast('REACH TIER ' + tier + ' TO CLAIM: ' + comma((tier - 1) * XPT - Math.floor(V.shown)) + ' XP TO GO'); } }
  function claim(track, tier, quick) {
    if (V.claim) { V.queue.push([track, tier]); return; }
    var rw = (track === 'f' ? FREE : PREM)[tier - 1]; if (stateOf(track, tier) !== 'ready') return;
    (track === 'f' ? S.claimedF : S.claimedP)[tier] = 1; save();
    var x = colX(tier) + 4, w = colW(tier) - 8, y = track === 'f' ? ROWF : ROWP;
    var small = rw.r === 0 || quick, hold = small ? 0 : 900 + 260 * rw.r;
    V.claim = { track: track, tier: tier, rw: rw, t0: V.t, from: { x: x + w / 2, y: y + 82 }, small: small, hold: hold, phase: 'go', quick: !!quick };
    if (fast) V.claim.t0 -= 100000;
  }
  function claimAll() { var L = readyList(); L.forEach(function (q, i) { if (i === 0) claim(q[0], q[1], true); else V.queue.push([q[0], q[1], true]); }); }
  /* times: 0-180 anticipation (card sinks), 180-460 the picture leaps to the centre and grows, 460 HIT, then HOLD, then release 300 ms */
  function stepClaim() {
    var C = V.claim; if (!C) return; var e = V.t - C.t0, rw = C.rw;
    if (C.small) { if (e > 180 && !C.burst) { C.burst = 1; burst(C.from.x, C.from.y - 20, rw.r, 14); pay(rw, C.from.x, C.from.y); V.stampT[C.track + C.tier] = V.t; }
      if (e > 700) end(); return; }
    if (e > 460 && !C.hit) { C.hit = 1; burst(640, 250, rw.r, 26 + rw.r * 8); if (rw.r >= 4) V.shake = V.t; }
    if (C.phase === 'go' && e > 460 + C.hold) C.phase = 'wait';
    if (C.phase === 'wait' && e > 460 + C.hold + 2600) release();
    if (C.phase === 'out' && V.t - C.tOut > 320) { pay(rw, C.from.x, C.from.y); V.stampT[C.track + C.tier] = V.t; burst(C.from.x, C.from.y - 30, rw.r, 10); end(); }
  }
  function release() { var C = V.claim; if (!C || C.phase === 'out') return; C.phase = 'out'; C.tOut = V.t; }
  function end() { var C = V.claim; V.claim = null;
    if (V.queue.length) { var q = V.queue.shift(); setTimeout(function () { claim(q[0], q[1], q[2]); }, fast ? 0 : 120); return; }
    /* the next tier teases: the nearest reward not yet reached on the FREE track (an earnable goal, never a sales prompt) */
    var dt = tierOf(V.shown); if (dt < TIERS) { V.tease = { track: 'f', tier: dt + 1, t0: V.t + 250 }; scrollTo(dt + 1, true); } }
  function pay(rw, x, y) { if (rw.k === 'beli' || rw.k === 'gems') { var kind = rw.k === 'beli' ? 'beli' : 'gems';
      if (shellOn && window.SHELL && SHELL.coins) { try { SHELL.coins(x, y + 60, rw.n, kind); } catch (e) { ERR.push('coins ' + e.message); } } else if (window.PLAYER) { PLAYER[kind] = (PLAYER[kind] || 0) + rw.n; } }
    if (window.PLAYER) { PLAYER.passItems = PLAYER.passItems || []; PLAYER.passItems.push(rw.name.join(' ')); } }
  function burst(x, y, rr, n) { for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, sp = 0.15 + Math.random() * (0.25 + rr * 0.06); V.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.15, g: 0.0006, life: 500 + rr * 120 + Math.random() * 300, t0: V.t, c: Math.random() < 0.3 ? '#FFFFFF' : RC[rr], s: rr >= 3 && Math.random() < 0.4 ? 6 : 4 }); } }
  function drawClaim(t) {
    var C = V.claim; if (!C || C.small) { if (C && C.small) { var e0 = V.t - C.t0; if (e0 > 180) { var u0 = seg(e0, 180, 700), yy = C.from.y - 20 - eo(u0) * 40; g.save(); g.globalAlpha = 1 - seg(e0, 500, 700); drawIcon(g, C.rw, C.from.x, C.from.y - eo(u0) * 30, 2, t);
          txt(C.rw.k === 'beli' || C.rw.k === 'gems' ? '+' + fmt(C.rw.n) : C.rw.name[0], C.from.x, yy - 50, 30, RC[C.rw.r], 'center'); g.restore(); } } return; }
    var e = V.t - C.t0, rw = C.rw, rr = rw.r, col = RC[rr], out = C.phase === 'out' ? seg(V.t - C.tOut, 0, 300) : 0;
    var dimA = 0.97 * seg(e, 180, 420) * (1 - out);
    g.fillStyle = rr >= 5 ? 'rgba(2,8,18,' + dimA.toFixed(3) + ')' : 'rgba(12,8,24,' + dimA.toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    if (e < 180) return;
    var cx = 640, cy = rw.k === 'fleet' ? 270 : 300;
    var u = seg(e, 180, 460), hitU = seg(e, 460, 560), big = rw.k === 'fleet' ? 2 : 6;
    var m = e < 460 ? Math.max(2, R(lerp(2, big, eo(u)))) : (e < 540 ? big + 1 : big);
    var px = lerp(C.from.x, cx, eo(u)), py = lerp(C.from.y, cy, eo(u));
    if (out) { px = lerp(cx, C.from.x, eo(out)); py = lerp(cy, C.from.y, eo(out)); m = Math.max(2, R(lerp(big, 2, eo(out)))); }
    if (e >= 460 && !out) {
      /* the stage behind the reward: rings + rays in the rarity colour (more layers the rarer) */
      g.save(); g.globalCompositeOperation = 'lighter';
      var ringR = 40 + eo(hitU) * (180 + rr * 40); g.fillStyle = hexA(col, 0.4 * (1 - hitU)); for (var a = 0; a < 64; a++) { var an = a / 64 * Math.PI * 2; g.fillRect(R((cx + Math.cos(an) * ringR) / 2) * 2 - 3, R((cy - 60 + Math.sin(an) * ringR * 0.8) / 2) * 2 - 3, 6, 6); }
      if (rr >= 1) { var nR = 6 + rr * 2, rot = (V.t - C.t0) / (rr >= 4 ? 1600 : 2600); for (var i = 0; i < nR; i++) { var a1 = rot + i * Math.PI * 2 / nR, L = 200 + rr * 30, wd = 0.06 + rr * 0.006;
        g.fillStyle = hexA(col, 0.06 + 0.015 * rr);   /* rays carry the RARITY colour only: one cue per rarity, never faked */ poly(g, [[cx, cy - 70], [cx + Math.cos(a1 - wd) * L, cy - 70 + Math.sin(a1 - wd) * L], [cx + Math.cos(a1 + wd) * L, cy - 70 + Math.sin(a1 + wd) * L]]); } }
      for (var k = 0; k < 4; k++) { g.fillStyle = hexA(col, 0.07); disc(g, cx, cy - 70, 150 - k * 30 + 6 * Math.sin(V.t / 300)); }
      if (rr >= 5) { for (var q = 0; q < 3; q++) { var ph = ((V.t - C.t0) / 1800 + q / 3) % 1, rq = 60 + ph * 420; g.fillStyle = hexA(col, 0.3 * (1 - ph)); for (var b = 0; b < 72; b++) { var an2 = b / 72 * Math.PI * 2; g.fillRect(R((cx + Math.cos(an2) * rq) / 2) * 2, R((cy - 70 + Math.sin(an2) * rq * 0.6) / 2) * 2, 4, 4); } } }
      g.restore();
      if (rr >= 3 && e < 540) { g.fillStyle = hexA(col, 0.22); g.fillRect(0, 0, W, H); }   /* one coloured impact frame, never white */
    }
    if (rw.k === 'fleet') { var gc = galleonCached(rw.pal, 1.25); var fm = e < 460 && !out ? Math.max(1, R(lerp(1, 2, eo(u)))) : out ? 2 - (out > 0.5 ? 1 : 0) : 2;
      g.save(); g.globalAlpha = e < 460 ? 0.4 + 0.6 * u : 1 - out * 0.6; g.drawImage(gc, R(px - gc.width * fm / 2), R(py - gc.height * fm + 20), gc.width * fm, gc.height * fm); g.restore(); }
    else drawIcon(g, rw, px, py, m, t);
    if (e >= 520 && !out) { var tu = seg(e, 520, 760), ta = eo(tu), ty = 420 + (1 - ta) * 20; g.save(); g.globalAlpha = ta;
      var CH1 = { regular: 'THE EVERYDAY CHEST', gold: '1 IN 4 CHESTS', diamond: '1 IN 11 CHESTS', ruby: '1 IN 33 CHESTS', deepsea: '1 IN 111 CHESTS', kraken: '1 IN 1,000 CHESTS' };   /* DECISIONS 19:41: chest type rarity, not an item rarity */
      txt(rw.k === 'chest' ? CH1[rw.t] : RN[rr], cx, cy + (rw.k === 'fleet' ? 70 : 40), 30, col, 'center');
      txt(rw.k === 'beli' || rw.k === 'gems' ? '+' + fmt(rw.n) + (rw.k === 'beli' ? ' BELI' : ' GEMS') : rw.name.join(' ').replace(' MYTHICAL SKILL', ''), cx, ty + 30, 64, CREAM, 'center', { maxW: 1000, ow: 8 });
      txt('TIER ' + C.tier + (C.track === 'f' ? ' · FREE' : ' · PREMIUM') + '  ·  ' + WHERE[rw.k], cx, ty + 66, 24, '#E8D8B0', 'center', { ow: 5 });
      if (rw.k === 'luck') txt('YOUR CHESTS START WITH x' + rw.x + ' LUCK FOR ' + rw.name[1].replace(' MIN', ' MINUTES OF FIGHTING'), cx, ty + 96, 22, RC[rr], 'center', { ow: 5 });
      if (rw.k === 'fleet' && rw.pal === 'ghost') txt('A FLEET OF GHOST SHIPS FIRES ON EVERY BOARDER', cx, ty + 96, 22, GHOST, 'center', { ow: 5 });
      if (e > 460 + C.hold) txt('TAP TO CONTINUE', cx, 572, 22, 'rgba(232,216,176,' + (0.6 + 0.4 * Math.sin(V.t / 250)).toFixed(2) + ')', 'center', { ow: 4 });
      g.restore(); }
    hit(0, 0, W, H, 'claimtap', function () { if (e > 460 + Math.min(C.hold, 600)) release(); });
  }

  /* ---------------- PREMIUM: the tease panel and the (demo) unlock ---------------- */
  function openPanel(tier) { if (V.claim) return; V.panel = { t0: V.t, tier: tier || 0 }; }
  function drawPanel(t) {
    var P = V.panel; if (!P) return; var e = V.t - P.t0, a = seg(e, 0, 180), h0 = V.hits.length;
    g.fillStyle = 'rgba(8,6,18,' + (0.8 * a).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    var y0 = R(lerp(40, 20, eo(a)) / 2) * 2, x0 = 110, pw = 1060, ph = 548; g.save(); g.globalAlpha = a;
    plate(x0, y0, pw, ph, PLUM, BRASS, '#4E2C66', PLUM_D);
    /* left: the EMBER FLEET over a dusk sea (the top premium reward, big) */
    var sx = x0 + 18, sy = y0 + 18, sw = 500, sh = 360; g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
    for (var i = 0; i < SKY.length; i++) { g.fillStyle = SKY[i]; g.fillRect(sx, sy + i * 22, sw, 22); } g.fillStyle = '#3A3468'; g.fillRect(sx, sy + 264, sw, 96); g.fillStyle = '#4E3A6E'; g.fillRect(sx, sy + 264, sw, 12);
    for (i = 0; i < 4; i++) { g.fillStyle = hexA('#FF7A2A', 0.07); disc(g, sx + 250, sy + 180, 200 - i * 40); }
    var gc = galleonCached('ember', 1.1), bob = R(Math.sin(V.t / 900) * 2) * 2; g.drawImage(gc, sx + 250 - gc.width, sy + 286 - gc.height * 2 + bob, gc.width * 2, gc.height * 2);
    g.restore(); g.fillStyle = INK; g.fillRect(sx - 2, sy - 2, sw + 4, 2); g.fillRect(sx - 2, sy + sh, sw + 4, 2); g.fillRect(sx - 2, sy, 2, sh); g.fillRect(sx + sw, sy, 2, sh);
    txt('TIER 30: THE EMBER FLEET', sx + sw / 2, sy + 40, 30, '#FFB060', 'center');
    txt('YOUR GHOST FLEET IN BONE AND EMBER', sx + sw / 2, sy + sh - 16, 22, '#F4E8CC', 'center', { ow: 5 });
    /* the strip of the best premium looks */
    var picks = [10, 14, 20, 25, 28, 27], px0 = sx, py0 = sy + sh + 14;
    picks.forEach(function (tr, k) { var rw = PREM[tr - 1], bx = px0 + k * 84; plate(bx, py0, 78, 92, '#24102F', RC[rw.r]); drawIcon(g, rw, bx + 39, py0 + 74, 2, t); txt('T' + tr, bx + 39, py0 + 88, 18, '#E8C8FF', 'center', { ow: 4 }); });
    /* right: what it is, in plain words */
    var rx = x0 + 540, ry = y0 + 66;
    txt('TIDE PASS PREMIUM', rx, ry, 44, '#FFD86A', 'left', { maxW: 500 });
    var rd = readyCount(), lines = [
      ['30 MORE REWARDS THIS SEASON', CREAM], ['SHIPS, SAILS, COATS, HATS, PETS, EMOTES', '#E8C8FF'], ['CHEST SKINS AND BLADE TRAILS', '#E8C8FF'],
      [rd > 0 ? rd + ' OF THEM ARE YOURS THE MOMENT YOU UNLOCK' : 'EVERY TIER YOU REACH OPENS ONE MORE', GHOST],
      ['LOOKS ONLY: NO CHESTS, NO LUCK FOR ROBUX', '#FFB060'], ['THE GHOST FLEET SKILL IS FREE FOR EVERYONE', '#E8D8B0']];
    lines.forEach(function (L, k) { txt(L[0], rx, ry + 52 + k * 40, 24, L[1], 'left', { ow: 5, maxW: 500 }); });
    var by = y0 + ph - 118; goldBtn(rx, by, 300, 76, hov('pbuy')); txt('UNLOCK PREMIUM', rx + 22, by + 42, 32, '#3A2408', 'left', { ow: 0 }); robux(rx + 24, by + 52); txt(PRICE + ' ROBUX', rx + 48, by + 66, 22, '#3A2408', 'left', { ow: 0 });
    hit(rx, by, 300, 76, 'pbuy', function () { buyDemo(); });
    navyBtn(rx + 320, by, 170, 76, hov('pback')); txt('BACK', rx + 405, by + 48, 30, CREAM, 'center', { ow: 0 }); hit(rx + 320, by, 170, 76, 'pback', function () { V.panel = null; });
    txt('DEMO PAGE: NO ROBUX ARE SPENT HERE', rx, y0 + ph - 18, 20, '#A892C0', 'left', { ow: 4 });
    g.restore();
    V.hits.splice(h0, 0, { x: 0, y: 0, w: W, h: H, id: 'pshade', fn: function () { } });   /* swallows clicks behind the panel; the panel's buttons stay on top */
  }
  function buyDemo() { V.panel = null; S.premium = true; save(); V.unlock = { t0: V.t }; scrollTo(1, true); toast('DEMO: PREMIUM UNLOCKED. NOTHING WAS BOUGHT.'); }
  function drawUnlock() { var U = V.unlock; if (!U) return; var e = V.t - U.t0, dt = tierOf(V.shown);
    for (var tier = 1; tier <= dt; tier++) { var at = 300 + tier * 110, k = e - at; if (k < 0 || k > 500) continue; var x = colX(tier) + COLW - 26, y = ROWP + 20 + R(k / 40) * 2;
      if (k < 30) burst(x, ROWP + 20, 4, 6); g.save(); g.globalAlpha = 1 - k / 500; lockIcon(x, y); g.restore(); }
    if (e < 1400) { var a = e < 200 ? e / 200 : e > 1100 ? (1400 - e) / 300 : 1; g.save(); g.globalAlpha = a; plate(560, 98, 420, 76, PLUM, BRASS); txt('PREMIUM UNLOCKED', 770, 150, 44, '#FFD86A', 'center'); g.restore(); }
    if (e > 400 + dt * 110 + 600) V.unlock = null; }

  function toast(s) { V.toast = { s: s, t0: V.t }; if (shellOn && window.SHELL && SHELL.sign) { try { SHELL.sign(s, 2200); return; } catch (e) { } } }
  function drawToast() { var T = V.toast; if (!T || shellOn) return; var e = V.t - T.t0; if (e > 2400) { V.toast = null; return; } g.save(); g.globalAlpha = e > 2000 ? (2400 - e) / 400 : 1; var w = tw(T.s, 24) + 40; plate(640 - w / 2, 470, w, 40, '#141C3A', BRASS); txt(T.s, 640, 498, 24, CREAM, 'center', { ow: 0 }); g.restore(); }

  /* ---------------- particles + floats ---------------- */
  function drawParts() { V.parts = V.parts.filter(function (p) { var e = V.t - p.t0; if (e > p.life) return false; var x = p.x + p.vx * e, y = p.y + p.vy * e + 0.5 * (p.g || 0) * e * e;
      g.globalAlpha = 1 - e / p.life; g.fillStyle = p.c; g.fillRect(R(x / 2) * 2, R(y / 2) * 2, p.s, p.s); g.globalAlpha = 1; return true; }); }
  function drawFloats() { V.floats.forEach(function (f) { var u = eo((V.t - f.t0) / 420), x = lerp(f.x0, f.x1, u), y = lerp(f.y0, f.y1, u) - Math.sin(u * Math.PI) * 40; txt(f.text, x, y, 30, GHOST, 'center'); }); }

  /* ---------------- frame ---------------- */
  function frame(now) {
    var dt = V.last ? Math.min(64, now - V.last) : 16; V.last = now; V.t += dt;
    V.scroll += (V.target - V.scroll) * Math.min(1, dt / 120); if (Math.abs(V.target - V.scroll) < 0.5) V.scroll = V.target;
    stepXp(dt); stepClaim();
    V.hits = []; var t = V.t;
    g.save(); if (V.shake && V.t - V.shake < 320) { var k = 1 - (V.t - V.shake) / 320; g.translate(R((Math.random() - 0.5) * 8 * k) * 2 / 2, R((Math.random() - 0.5) * 8 * k)); }
    g.drawImage(BG, 0, 0); header(t); drawRail(); trackArea(t); bottom(t); drawUnlock(); drawFloats(); drawParts(); drawClaim(t); drawPanel(t); drawToast();
    g.restore();
    requestAnimationFrame(frame);
  }

  /* ---------------- input ---------------- */
  function pos(ev) { var b = cv.getBoundingClientRect(); return { x: (ev.clientX - b.left) * W / b.width, y: (ev.clientY - b.top) * H / b.height }; }
  function find(p) { for (var i = V.hits.length - 1; i >= 0; i--) { var h = V.hits[i]; if (p.x >= h.x && p.x < h.x + h.w && p.y >= h.y && p.y < h.y + h.h) return h; } return null; }
  function bind() {
    cv.addEventListener('pointerdown', function (ev) { var p = pos(ev); V.drag = { x: p.x, s: V.target, moved: false, inTrack: p.y > ROWP - 20 && p.y < ROWF + CARDH && p.x > VX0 && p.x < VX1 && !V.claim && !V.panel }; });
    cv.addEventListener('pointermove', function (ev) { var p = pos(ev), h = find(p); V.hover = h ? h.id : null; cv.style.cursor = h && h.id !== 'pshade' ? 'pointer' : 'default';
      if (V.drag && V.drag.inTrack && Math.abs(p.x - V.drag.x) > 8) { V.drag.moved = true; V.target = V.scroll = clamp(V.drag.s - (p.x - V.drag.x), 0, MAXS); } });
    cv.addEventListener('pointerup', function (ev) { var p = pos(ev), d = V.drag; V.drag = null; if (d && d.moved) return; var h = find(p); if (h) { try { h.fn(); } catch (e) { ERR.push('click ' + h.id + ' ' + e.message); } } });
    cv.addEventListener('wheel', function (ev) { if (V.claim || V.panel) return; ev.preventDefault(); V.target = clamp(V.target + (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY), 0, MAXS); }, { passive: false });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { V.panel = null; release(); } if (ev.key === 'ArrowRight') V.target = clamp(V.target + COLW * 3, 0, MAXS); if (ev.key === 'ArrowLeft') V.target = clamp(V.target - COLW * 3, 0, MAXS); });
  }

  /* ---------------- persistence ---------------- */
  function save() { if (window.PLAYER) { PLAYER.pass = S; try { PLAYER.changed && PLAYER.changed('pass'); } catch (e) { } } }

  function open(st, opts) {
    opts = opts || {}; stage = st;
    if (window.SHELL && SHELL.mount && !opts.noshell) { try { SHELL.routes.battlepass = SHELL.routes.battlepass || '../pass/lab/round266/index.html'; SHELL.mount({ page: 'battlepass', stage: st, fit: true, body: true, persist: !!opts.persist, title: 'TIDE PASS' }); host = SHELL.body; shellOn = true; } catch (e) { ERR.push('shell ' + e.message); } }
    if (!host) { host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:60px;width:1280px;height:584px;overflow:hidden'; st.appendChild(host); }
    cv = mk(W, H); cv.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;image-rendering:pixelated;touch-action:none'; host.appendChild(cv); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    S = (window.PLAYER && PLAYER.pass && !opts.fresh) ? PLAYER.pass : defaults(); if (opts.set) set(opts.set); V.shown = S.total; save();
    bakeBg(); bind(); scrollTo(tierOf(V.shown), false); requestAnimationFrame(frame);
  }
  function set(o) { if (o.tier !== undefined || o.xp !== undefined) { var tr = clamp(o.tier || tierOf(S.total), 1, TIERS); S.total = (tr - 1) * XPT + clamp(o.xp || 0, 0, XPT - 1); V.shown = S.total; S.claimedF = {}; S.claimedP = {}; for (var i = 1; i < tr - 1; i++) S.claimedF[i] = 1; }
    if (o.premium !== undefined) S.premium = !!o.premium; if (o.claimAllBefore) { for (var j = 1; j <= TIERS; j++) { if (j < o.claimAllBefore) { S.claimedF[j] = 1; if (S.premium) S.claimedP[j] = 1; } } }
    if (V.last) scrollTo(tierOf(V.shown), false); save(); }

  window.PAGE_PASS = { open: open, FREE: FREE, PREM: PREM, test: {
    state: function () { return { total: S.total, shown: Math.round(V.shown), tier: tierOf(V.shown), premium: S.premium, claimedF: Object.keys(S.claimedF).map(Number), claimedP: Object.keys(S.claimedP).map(Number), claim: V.claim ? { track: V.claim.track, tier: V.claim.tier, phase: V.claim.phase } : null, panel: !!V.panel, queue: V.queue.length, ready: readyList().length, errors: ERR.slice(), scroll: Math.round(V.scroll) }; },
    rects: function () { var o = {}; V.hits.forEach(function (h) { o[h.id] = [h.x + h.w / 2, h.y + h.h / 2 + 60, h.w, h.h]; }); return o; },
    addXp: function (n) { addXp(n, 640, 300); }, claim: claim, unlock: buyDemo, set: set, scrollTo: scrollTo, release: release, openPanel: openPanel,
    get fast() { return fast; }, set fast(v) { fast = !!v; } } };
})();
