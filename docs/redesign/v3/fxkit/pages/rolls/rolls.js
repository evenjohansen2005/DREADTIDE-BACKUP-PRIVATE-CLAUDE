/* ROLLS: roll a DREADFRUIT or a CREW mate (pages/rolls, brief 280 JOB 3, 2026-12-17, Fable helper).
   One canvas, 1280 x 584 (the shell's body box). EVERY piece of art sits on ONE grid: 3 screen px per art px (the scene is drawn in a
   427 x 195 art canvas and shown at 3x; the UI plates, fruits, faces and stars use the same 3 px). Text is canvas text at its own size.
   FRUITS: the Dread Tree on its rock, one pod on the branch in front of the moon. ROLL: the pod RIPENS through the rarity colours while LUCK climbs.
   Before every step the next colour rises 33% into the pod; then it either floods (a step up) or falls back (the roll stops there). It is the same
   every time (owner 278, THE TIDE), so it never lies. CREW: a pier, a signal lantern and a fog bank: the same language in the fog.
   ALL DATA IS MOCK: see NOTES.md.   window.PAGE_ROLLS = { open(stage, opts), test: {...} } */
(function () {
  'use strict';
  var W = 1280, H = 584, K = 3, AW = 427, AH = 195, R = Math.round, INK = '#0A1226', CREAM = '#FFF4D0', GOLD = '#FFD23C', NAVY = '#141C3A', MUTE = '#9FB0D8', BRASS = '#E0A040', BRASS_D = '#8A5A1E';
  /* the rarity ladder (ART-DIRECTION rule 3). b = the body colour where it differs from the light colour (CALAMITY = the sea breaking: navy + teal + foam) */
  var T = [
    { id: 'common', name: 'COMMON', c: '#C8D0DC', d: '#7E88A0', l: '#F4F8FF' }, { id: 'uncommon', name: 'UNCOMMON', c: '#5CE06A', d: '#2A9A44', l: '#C8FFC8' },
    { id: 'rare', name: 'RARE', c: '#4AA0FF', d: '#1D4F9E', l: '#BFE0FF' }, { id: 'epic', name: 'EPIC', c: '#B060FF', d: '#5A2A9E', l: '#E4C8FF' },
    { id: 'legendary', name: 'LEGENDARY', c: '#FFD23C', d: '#A8741A', l: '#FFF6C8' }, { id: 'mythical', name: 'MYTHICAL', c: '#FF2E63', d: '#8A1038', l: '#FFC0D0' },
    { id: 'calamity', name: 'CALAMITY', c: '#19D3C5', b: '#16306A', d: '#0B1026', l: '#E8FFF9' }];
  function bodyC(i) { return T[i].b || T[i].c; }
  /* ---------------- KNOBS (all mock): odds in percent (each list adds to exactly 100), prices, pity, show timing ---------------- */
  var FR = [
    { id: 'gulls', name: 'GULLS', t: 2, pct: 60, line: 'TEN THOUSAND GULLS CARRY ONE ENEMY OFF' },
    { id: 'salt', name: 'SALT STATUES', t: 3, pct: 27, line: 'ONE HIT TURNS THE FRONT ROW TO SALT' },
    { id: 'undertow', name: 'UNDERTOW', t: 4, pct: 10, line: 'THE SEA DRAINS, THEN HITS BACK AS A FIST' },
    { id: 'lantern', name: 'LANTERN', t: 5, pct: 2.7, line: 'ONE LIGHT. THEY ALL WALK INTO THE JAWS' },
    { id: 'moonfall', name: 'MOONFALL', t: 6, pct: 0.3, line: 'THE MOON DROPS ON THEIR SHIP' }];
  var CPCT = { knox: 55, vesper: 12, nettle: 12, fathom: 12, kuroshio: 4.5, marrow: 2, barnaby: 2, biscuit: 0.5 }, CT = { RARE: 2, EPIC: 3, LEGENDARY: 4, MYTHICAL: 5 };
  var FEATURED = 'kuroshio', RATEUP = 3;                      /* the banner mate; x3 is already inside CPCT (1.5% -> 4.5%, taken from KNOX) */
  var PRICE = { 1: 40, 10: 360 }, PITY = { fruit: 300, crew: 200 }, CONF = { fruit: { start: 0, max: 6 }, crew: { start: 1, max: 5 } };
  var BR = [0, 450, 500, 900, 1200, 1500, 1900], HO = [0, 300, 450, 700, 900, 1100, 1300];   /* the held breath before a step, and the hold after it, per level */
  var CR = [], POOL = {};
  /* the mock player of this page */
  var M = { fruit: { id: 'gulls', stars: 2 }, store: [null], free: { fruit: 1, crew: 1 }, pity: { fruit: 212, crew: 148 }, mates: { knox: 2, vesper: 1 } };   /* used only OUTSIDE the game */
  /* 307-B THE ONE PLAYER (fxkit/game/DATA-CONTRACT.md). In the game (state.js gives PLAYER.crew) M is a view of PLAYER: M.fruit = PLAYER.fruit (null = none yet), M.store =
     PLAYER.fruitStore, M.free = PLAYER.rollsFree, M.pity = PLAYER.rollsPity (the same objects, so the page's own -- and [0] = write PLAYER), M.mates = stars of the rollable
     mates in PLAYER.crew.owned. A crew roll adds to PLAYER.crew.owned AT ONCE (the first copy = the mate at 0 stars, every repeat +1 copy and +1 star, up to 5), so leaving
     during the show loses nothing. A ROLL spends items.roll_fruit / roll_crew first, then the free roll, then gems (brief 307-B). */
  var GP = null;
  function bindGame() { var P = window.PLAYER; if (!P || !P.crew || !P.crew.owned) return; GP = P; if (!P.fruitStore) P.fruitStore = [null]; if (!P.rollsFree) P.rollsFree = { fruit: 1, crew: 1 };
    if (!P.rollsPity) P.rollsPity = { fruit: PITY.fruit, crew: PITY.crew }; if (P.fruit === undefined) P.fruit = null; pullGame(); }
  function pullGame() { if (!GP) return; M.fruit = GP.fruit || null; M.store = GP.fruitStore; M.free = GP.rollsFree; M.pity = GP.rollsPity; M.mates = {};
    Object.keys(GP.crew.owned).forEach(function (id) { if (CPCT[id] !== undefined) M.mates[id] = Math.min(5, GP.crew.owned[id].stars | 0); }); }
  function pushFruit() { if (!GP) return; GP.fruit = M.fruit ? { id: M.fruit.id, stars: M.fruit.stars } : null; M.fruit = GP.fruit; if (GP.changed) GP.changed('fruit'); }
  function hasMate(id) { return GP ? !!GP.crew.owned[id] : !!M.mates[id]; }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function back(u) { u = clamp(u, 0, 1); var s = 1.70158; u -= 1; return u * u * ((s + 1) * u + s) + 1; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(a, b, u) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), f = function (s) { return R(lerp((x >> s) & 255, (y >> s) & 255, u)); }; return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1); }
  function comma(n) { return ('' + Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hash(a, b) { var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function s3(v) { return R(v / 3) * 3; }
  function pctS(p) { return (p % 1 ? p.toFixed(1) : '' + p) + '%'; }
  function oneIn(p) { return R(100 / p); }
  function luckOfPct(p) { return Math.max(1, R(Math.pow(100 / p, 1.5))); }
  /* art-canvas drawing (hard pixels, no anti-aliasing) */
  function ar(q, x, y, w, h, c) { if (c) q.fillStyle = c; q.fillRect(R(x), R(y), R(w), R(h)); }
  function adisc(q, x, y, rad, c) { if (c) q.fillStyle = c; var ri = Math.ceil(rad); for (var dy = -ri; dy <= ri; dy++) { var v = rad * rad - dy * dy; if (v < 0) continue; var w = Math.floor(Math.sqrt(v) + 0.3); q.fillRect(R(x) - w, R(y) + dy, w * 2 + 1, 1); } }
  function apoly(q, pts, c) { if (c) q.fillStyle = c; var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, r2) { return p - r2; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) q.fillRect(xa, y, xb - xa, 1); } } }

  var cv, g, host, stage, A, aq, shellOn = false, fast = false, ERR = [];
  var S = { tab: 'fruit' };
  var V = { t: 0, last: 0, hits: [], hover: null, show: null, pop: null, luck: 1, cheer: -1e9, jig: -1e9, tabT: 0, toast: null, pause: false };
  function font(px) { return px + 'px "Jersey 25", monospace'; }
  function tw(s, px) { g.font = font(px); return g.measureText(s).width; }
  function txt(s, x, y, px, col, al, o) { o = o || {}; g.font = font(px); g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; x = R(x); y = R(y);
    var ow = o.ow === undefined ? (px >= 56 ? 9 : px >= 28 ? 6 : 4) : o.ow; if (ow) { g.strokeStyle = o.oc || INK; g.lineWidth = ow; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
  function fit(s, x, y, px, maxW, col, al, o) { var p = px; while (p > 16 && tw(s, p) > maxW) p -= 1; txt(s, x, y, p, col, al, o); return p; }
  function wrap(s, px, maxW) { var ws = s.split(' '), out = [], cur = ''; ws.forEach(function (w) { var n = cur ? cur + ' ' + w : w; if (tw(n, px) > maxW && cur) { out.push(cur); cur = w; } else cur = n; }); if (cur) out.push(cur); return out; }
  /* a plate on the 3-px grid: ink, edge, fill, notched corners */
  function plate(x, y, w, h, fill, edge, o) { o = o || {}; x = s3(x); y = s3(y); w = s3(w); h = s3(h); g.fillStyle = INK; g.fillRect(x + 3, y, w - 6, h); g.fillRect(x, y + 3, w, h - 6);
    g.fillStyle = edge; g.fillRect(x + 6, y + 3, w - 12, h - 6); g.fillRect(x + 3, y + 6, w - 6, h - 12); g.fillStyle = fill; g.fillRect(x + 9, y + 6, w - 18, h - 12); g.fillRect(x + 6, y + 9, w - 12, h - 18);
    if (o.hi) { g.fillStyle = o.hi; g.fillRect(x + 9, y + 6, w - 18, 3); } }
  /* candy bands: four flat steps from the dark to the light of a rarity (no smooth gradient), with twinkling 3-px specks */
  function bands(x, y, w, h, ti, seed) { x = s3(x); y = s3(y); w = s3(w); h = s3(h); var t = T[ti], cols = ti === 6 ? ['#0B1026', '#10204A', '#16306A', '#1C4A86'] : [mix(t.d, INK, 0.45), t.d, mix(t.d, t.c, 0.45), mix(t.d, t.c, 0.8)], n = 4, bh = Math.ceil(h / n / 3) * 3;
    for (var i = 0; i < n; i++) { g.fillStyle = cols[n - 1 - i]; g.fillRect(x, y + i * bh, w, Math.min(bh, h - i * bh)); }
    for (i = 0; i < 9; i++) { var on = Math.sin(V.t / 420 + i * 2.1 + seed) > 0.35; if (!on) continue; var sx = x + s3(hash(seed, i) * (w - 12)) + 3, sy = y + s3(hash(seed, i + 40) * (h - 12)) + 3; g.fillStyle = t.l; g.fillRect(sx, sy, 3, 3); if (i % 3 === 0) { g.fillRect(sx - 3, sy, 9, 3); g.fillRect(sx, sy - 3, 3, 9); } } }
  function hit(id, x, y, w, h, fn) { V.hits.push({ id: id, x: x, y: y, w: w, h: h, fn: fn }); }
  var PILL = { lime: ['#6FD62A', '#A6F25A', '#DCFFA8', '#2E8A12', '#12300A'], gold: ['#FFC83C', '#FFE070', '#FFF6C8', '#A86A10', '#3A2408'], navy: ['#24347A', '#3044A0', '#6078D8', '#101838', '#FFFFFF'] };
  /* THE BUY BUTTON (BUY-BUTTONS.md, in pixel): a fat pill, a gloss band on the top half, a 3-px highlight row, a dark lip under it, a shine sweep every 3.6 s */
  function pill(id, x, y, w, h, kind, fn, o) { o = o || {}; x = s3(x); y = s3(y); w = s3(w); h = s3(h); var c = PILL[kind], dn = V.hover === id ? 3 : 0, lip = 9 - dn; y += dn; h -= dn;
    g.fillStyle = INK; g.fillRect(x + 6, y, w - 12, h); g.fillRect(x + 3, y + 3, w - 6, h - 6); g.fillRect(x, y + 6, w, h - 12);
    g.fillStyle = c[3]; g.fillRect(x + 6, y + 3, w - 12, h - 6); g.fillRect(x + 3, y + 6, w - 6, h - 12);
    var bh = h - 6 - lip; g.fillStyle = c[0]; g.fillRect(x + 6, y + 3, w - 12, bh); g.fillRect(x + 3, y + 6, w - 6, bh - 6);
    g.fillStyle = c[1]; g.fillRect(x + 6, y + 3, w - 12, s3(bh / 2)); g.fillRect(x + 3, y + 6, w - 6, s3(bh / 2) - 3);
    g.fillStyle = c[2]; g.fillRect(x + 9, y + 6, w - 18, 3);
    if (o.shine) { var ph = ((V.t + (o.shine * 900)) % 3600) / 520; if (ph < 1) { g.save(); g.beginPath(); g.rect(x + 6, y + 3, w - 12, bh); g.clip(); g.fillStyle = 'rgba(255,255,255,0.55)'; var sx = x - 60 + ph * (w + 90); for (var ry = 0; ry < bh; ry += 3) g.fillRect(s3(sx - ry * 0.6), y + 3 + ry, 27, 3); g.fillStyle = 'rgba(255,255,255,0.3)'; for (ry = 0; ry < bh; ry += 3) g.fillRect(s3(sx - ry * 0.6) + 36, y + 3 + ry, 9, 3); g.restore(); } }
    hit(id, x, y - dn, w, h + dn, fn); return { x: x, y: y, w: w, h: bh + 3, ink: c[4] }; }

  /* ---------------- ART (art px; shown at 3) ---------------- */
  var ART = {}, FRUIT = {}, FACE = {}, SILC = {};
  function bakeFruits() { var X = window.PIX, L = function () { return X.L(32, 32); };
    /* GULLS: a round sea-blue fruit with a gull's face and two white wings */
    var a = L(); a.poly([[9, 17], [1, 8], [5, 8], [7, 11], [9, 10], [12, 14]], '#F4F8FF'); a.poly([[23, 17], [31, 8], [27, 8], [25, 11], [23, 10], [20, 14]], '#F4F8FF');
    a.atop(function () { a.poly([[1, 8], [5, 8], [4, 11]], '#9AA8C4'); a.poly([[31, 8], [27, 8], [28, 11]], '#9AA8C4'); a.rect(6, 12, 3, 1, '#C4D0E4'); a.rect(23, 12, 3, 1, '#C4D0E4'); });
    var b = L(); b.ell(16, 19, 9.5, 9.5, '#4AA0FF'); b.atop(function () { b.ell(19, 23, 9, 8, '#2A6ACC'); b.ell(15, 18, 8.5, 8, '#4AA0FF'); b.rect(10, 13, 4, 2, '#BFE0FF'); b.rect(9, 15, 2, 2, '#BFE0FF'); b.ell(16, 24, 5, 3, '#EAF4FF');
      b.rect(11, 18, 3, 3, INK); b.rect(18, 18, 3, 3, INK); b.px(11, 18, '#FFFFFF'); b.px(18, 18, '#FFFFFF'); b.poly([[14, 21], [18, 21], [16, 25]], '#FFB02A'); b.rect(15, 21, 2, 1, '#FFE08A'); });
    var c = L(); c.rect(15, 6, 2, 4, '#6A4A2A'); c.poly([[17, 7], [22, 4], [23, 7], [19, 9]], '#5CE06A'); c.atop(function () { c.rect(19, 7, 3, 1, '#2A9A44'); });
    FRUIT.gulls = fin([a, c, b]);
    /* SALT STATUES: a carved violet stone head crusted with white salt cubes */
    b = L(); b.poly([[9, 11], [23, 11], [27, 17], [24, 29], [8, 29], [5, 17]], '#B060FF'); b.atop(function () { b.poly([[18, 11], [23, 11], [27, 17], [24, 29], [19, 29], [21, 18]], '#7A3ACC'); b.poly([[9, 11], [13, 11], [9, 18], [5, 17]], '#E4C8FF');
      b.rect(10, 18, 4, 2, '#3A1A70'); b.rect(18, 18, 4, 2, '#3A1A70'); b.rect(15, 17, 2, 6, '#D8B0FF'); b.rect(14, 22, 4, 1, '#5A2A9E'); b.rect(12, 25, 8, 1, '#3A1A70'); b.rect(13, 26, 6, 1, '#5A2A9E'); });
    c = L(); c.rect(10, 5, 7, 7, '#FFFFFF'); c.rect(17, 7, 6, 5, '#FFFFFF'); c.rect(6, 9, 4, 4, '#FFFFFF'); c.rect(23, 20, 4, 4, '#FFFFFF'); c.rect(4, 23, 4, 4, '#FFFFFF');
    c.atop(function () { c.rect(15, 5, 2, 7, '#B8C4E0'); c.rect(21, 7, 2, 5, '#B8C4E0'); c.rect(9, 9, 1, 4, '#B8C4E0'); c.rect(10, 11, 7, 1, '#B8C4E0'); c.rect(26, 20, 1, 4, '#B8C4E0'); c.rect(7, 23, 1, 4, '#B8C4E0'); });
    FRUIT.salt = fin([b, c]);
    /* UNDERTOW: a gold fruit with a whirlpool pulling into a dark hole */
    b = L(); b.ell(16, 18, 11, 11, '#FFD23C'); b.atop(function () { b.ell(19, 21, 10, 10, '#C8901E'); b.ell(15, 17, 10, 10, '#FFD23C'); b.ring(16, 18, 8.5, 8.5, 2, '#A8741A'); b.rect(14, 8, 8, 4, '#FFD23C'); b.ring(16, 18, 5, 5, 1.6, '#A8741A'); b.rect(9, 19, 5, 4, '#FFD23C');
      b.ell(16, 18, 3, 3, '#0B1026'); b.px(15, 17, '#19D3C5').px(16, 17, '#19D3C5'); b.rect(8, 11, 4, 2, '#FFF6C8'); b.rect(7, 13, 2, 3, '#FFF6C8'); b.px(22, 10, '#FFFFFF').px(25, 16, '#FFFFFF').px(11, 26, '#FFFFFF'); });
    c = L(); c.rect(15, 4, 2, 4, '#6A4A2A'); c.poly([[16, 5], [9, 2], [7, 5], [12, 7]], '#4AA0FF'); c.atop(function () { c.rect(9, 4, 4, 1, '#BFE0FF'); });
    FRUIT.undertow = fin([c, b]);
    /* LANTERN: a red paper-lantern fruit on a hooked lure stem, lit from inside */
    b = L(); b.poly([[16, 7], [24, 11], [27, 19], [22, 28], [10, 28], [5, 19], [8, 11]], '#FF2E63'); b.atop(function () { b.poly([[21, 9], [24, 11], [27, 19], [22, 28], [19, 28], [23, 19]], '#B8163F'); b.ell(15, 18, 6, 8, '#FFD23C'); b.ell(15, 18, 4, 6, '#FFF6C8'); b.ell(15, 18, 2, 3, '#FFFFFF');
      b.rect(10, 10, 1, 18, '#8A1038'); b.rect(15, 8, 1, 20, '#8A1038'); b.rect(20, 10, 1, 18, '#8A1038'); b.rect(6, 18, 20, 1, '#8A1038'); b.rect(8, 12, 2, 3, '#FFC0D0'); });
    c = L(); c.rect(12, 5, 8, 3, '#8A1038'); c.rect(14, 28, 4, 2, '#8A1038'); c.rect(15, 30, 2, 2, '#FFD23C'); c.curve([16, 5], [17, 0], [24, 2], '#6A4A2A', 2); c.rect(24, 2, 2, 3, '#6A4A2A'); c.atop(function () { c.rect(12, 5, 8, 1, '#FF7A9A'); });
    FRUIT.lantern = fin([b, c]);
    /* MOONFALL: a dark moon with a bright foam crescent, falling (three teal streaks) */
    a = L(); a.line(22, 9, 29, 2, '#19D3C5', 2); a.line(26, 13, 31, 8, '#19D3C5', 2); a.line(17, 6, 22, 1, '#19D3C5', 2); a.px(30, 2, '#E8FFF9').px(23, 1, '#E8FFF9');
    b = L(); b.ell(15, 18, 11, 11, '#16306A'); b.atop(function () { b.ell(18, 15, 9, 9, '#0B1026'); b.ell(21, 12, 3, 3, '#16306A'); });
    c = L(); c.ell(15, 18, 11, 11, '#E8FFF9'); for (var i = 0; i < c.d.length; i++) { var x = i % 32, y = (i / 32) | 0, dx = (x + 0.5 - 19.5) / 9.5, dy = (y + 0.5 - 15) / 9.5; if (dx * dx + dy * dy <= 1) c.d[i] = 0; }
    c.atop(function () { c.rect(4, 16, 2, 6, '#19D3C5'); c.rect(6, 22, 2, 4, '#19D3C5'); c.rect(8, 26, 4, 2, '#19D3C5'); c.rect(12, 28, 5, 1, '#19D3C5'); c.px(7, 14, '#8AF0E4').px(9, 23, '#8AF0E4'); });
    var o = X.L(32, 32); a.outline(INK); a.onto(o); b.onto(o); c.onto(o); o.outline(INK); FRUIT.moonfall = o;
    function fin(list) { var o2 = X.L(32, 32); list.forEach(function (l) { l.onto(o2); }); o2.outline(INK); return o2; } }
  function bakeIcons() { var X = window.PIX, l;
    l = X.L(11, 11); l.poly([[2, 1], [9, 1], [11, 4], [5.5, 10], [0, 4]], '#FF5CA8'); l.atop(function () { l.poly([[2, 1], [5, 1], [4, 4], [0, 4]], '#FFC0DC'); l.poly([[7, 4], [11, 4], [5.5, 10]], '#C83280'); l.px(3, 2, '#FFFFFF'); }); l.outline(INK); ART.gem = l;
    l = X.L(12, 13); l.ring(6, 5, 4, 4.5, 1.6, '#C4D0E4'); l.rect(1, 6, 10, 7, '#E0A040'); l.atop(function () { l.rect(1, 11, 10, 2, '#8A5A1E'); l.rect(2, 7, 8, 1, '#FFE08A'); l.rect(5, 8, 2, 3, INK); }); l.outline(INK); ART.lock = l;
    /* tab pictures: a fruit and a mate's head */
    l = X.L(13, 13); l.ell(6.5, 8, 5, 4.6, '#B060FF'); l.atop(function () { l.ell(8, 9.5, 4, 3.4, '#7A3ACC'); l.rect(3, 5, 2, 2, '#E4C8FF'); }); l.rect(6, 1, 1, 3, '#6A4A2A'); l.rect(7, 1, 3, 2, '#5CE06A'); l.outline(INK); ART.tabfruit = l;
    l = X.L(13, 13); l.poly([[0, 6], [6.5, 0], [13, 6]], '#E0C070'); l.ell(6.5, 8, 4, 4, '#E8B088'); l.atop(function () { l.rect(0, 5, 13, 1, '#A88838'); l.rect(4, 8, 1, 2, INK); l.rect(8, 8, 1, 2, INK); l.rect(5, 11, 3, 1, '#8A4A3A'); }); l.outline(INK); ART.tabcrew = l; }
  function bakeScene() { var X = window.PIX, c, q, i, l;
    /* the night sky, flat bands, stars; a far ship on the horizon */
    c = mk(AW, 119); q = c.getContext('2d'); [['#0A0F28', 0, 34], ['#0E1634', 34, 30], ['#131E44', 64, 28], ['#1A2856', 92, 27]].forEach(function (b2) { ar(q, 0, b2[1], AW, b2[2], b2[0]); });
    for (i = 0; i < 70; i++) { var sx = Math.floor(hash(i, 1) * AW), sy = Math.floor(hash(i, 2) * 100), br = hash(i, 3); ar(q, sx, sy, 1, 1, br > 0.6 ? '#D8E0FF' : '#5A6A9C'); if (br > 0.93) { ar(q, sx - 1, sy, 3, 1, '#D8E0FF'); ar(q, sx, sy - 1, 1, 3, '#D8E0FF'); } }
    apoly(q, [[18, 113], [40, 113], [37, 118], [21, 118]], '#080C22'); ar(q, 28, 98, 1, 15, '#080C22'); apoly(q, [[29, 99], [38, 110], [29, 110]], '#080C22'); apoly(q, [[27, 102], [20, 110], [27, 110]], '#080C22'); ART.sky = c;
    c = mk(AW, AH - 118); q = c.getContext('2d'); ar(q, 0, 0, AW, AH - 118, '#0C1638'); ar(q, 0, 0, AW, 1, '#2A3E78'); for (i = 0; i < 60; i++) { var wy = 3 + Math.floor(hash(i, 5) * 72), wx = Math.floor(hash(i, 6) * AW), ww = 4 + Math.floor(hash(i, 7) * 14); ar(q, wx, wy, ww, 1, hash(i, 8) > 0.5 ? '#1A2A5C' : '#14204A'); } ART.sea = c;
    /* the rock of the Dread Tree */
    l = X.L(AW, AH); l.poly([[14, 195], [30, 152], [46, 141], [228, 141], [244, 152], [266, 195]], '#221C36'); l.atop(function () { l.rect(46, 141, 182, 2, '#5A4E7C'); l.poly([[30, 152], [46, 141], [52, 143], [40, 156]], '#3A3256'); l.poly([[228, 141], [244, 152], [266, 195], [250, 195], [232, 150]], '#161226');
      [[70, 150, 16], [120, 160, 22], [170, 148, 12], [200, 166, 18], [90, 174, 30]].forEach(function (k2) { l.line(k2[0], k2[1], k2[0] + k2[2], k2[1] + 5, '#161226', 1); }); [[60, 144], [140, 145], [190, 144]].forEach(function (k3) { l.rect(k3[0], k3[1], 6, 1, '#3A3256'); }); });
    l.outline(INK); ART.rock = l;
    /* THE DREAD TREE: black, dead, one long branch for the fruit. Hang point = (96, 31) in the layer */
    l = X.L(120, 112); var bark = '#1C1630';
    l.poly([[28, 110], [34, 82], [30, 62], [35, 42], [45, 42], [47, 60], [53, 80], [56, 110]], bark); l.poly([[43, 54], [70, 35], [97, 24], [100, 27], [73, 41], [47, 62]], bark); l.poly([[34, 64], [15, 42], [6, 22], [9, 21], [19, 37], [37, 54]], bark);
    l.poly([[35, 44], [38, 22], [33, 6], [36, 5], [43, 21], [45, 44]], bark); l.line(40, 24, 56, 9, bark, 2); l.line(16, 40, 3, 42, bark, 2); l.line(70, 35, 78, 20, bark, 2); l.line(9, 26, 2, 14, bark, 2); l.rect(95, 25, 2, 6, bark);
    l.poly([[28, 110], [14, 111], [30, 100]], bark); l.poly([[56, 110], [72, 111], [54, 98]], bark); l.poly([[40, 110], [44, 111], [42, 102]], bark);
    l.atop(function () { l.line(33, 84, 30, 64, '#4A3E6C', 1); l.line(31, 62, 35, 44, '#4A3E6C', 1); l.line(47, 59, 72, 37, '#5E5288', 1); l.line(72, 36, 96, 25, '#5E5288', 1); l.line(36, 42, 38, 22, '#4A3E6C', 1); l.line(33, 62, 16, 42, '#4A3E6C', 1); l.line(30, 108, 34, 86, '#3A3056', 1);
      l.ell(44, 86, 3, 4.5, '#08060E'); l.line(50, 92, 52, 108, '#0E0A1A', 1); l.line(38, 66, 42, 78, '#0E0A1A', 1); });
    l.outline(INK); ART.tree = l;
    /* the pier (crew tab) with its lantern post */
    l = X.L(AW, AH); l.rect(0, 141, AW, 3, '#A8743E'); l.rect(0, 144, AW, 6, '#5E3A1A'); for (i = 0; i < AW; i += 15) l.rect(i, 141, 1, 3, '#6A4422'); l.rect(0, 150, AW, 2, '#2E1A0C');
    for (i = 20; i < AW; i += 62) { l.rect(i, 152, 7, 43, '#3A2212'); l.rect(i, 152, 2, 43, '#5E3A1A'); } l.rect(0, 166, AW, 3, '#2E1A0C');
    l.rect(62, 76, 3, 65, '#7A5230'); l.rect(62, 76, 14, 2, '#7A5230'); l.rect(62, 76, 1, 65, '#A8743E'); l.rect(74, 78, 1, 4, '#8A94A8'); l.rect(60, 139, 7, 2, '#5E3A1A'); l.outline(INK); ART.pier = l; }
  function bakeFaces() { window.C276.M.forEach(function (m) { if (CPCT[m.id] === undefined) return; var b = mk(96, 96), c = mk(29, 26), q = c.getContext('2d'), t = T[CT[m.rar]], sy = m.id === 'biscuit' ? 59 : m.id === 'fathom' ? 27 : m.id === 'kuroshio' || m.id === 'barnaby' ? 29 : 31;
      ar(q, 0, 0, 29, 26, mix(t.d, INK, 0.5)); ar(q, 0, 13, 29, 13, mix(t.d, INK, 0.25)); try { window.C276.drawMate(b.getContext('2d'), m.id, 48, 90, 1, { plain: true }); } catch (e) { ERR.push('face ' + e.message); } q.drawImage(b, 35, sy, 29, 26, 0, 0, 29, 26); FACE[m.id] = c; }); }
  function drawL(l, x, y) { l.draw(g, s3(x), s3(y), K); }

  /* ---------------- the roll: results and the show's timeline ---------------- */
  function pool(tab) { return POOL[tab]; }
  function byId(tab, id) { return pool(tab).filter(function (p) { return p.id === id; })[0]; }
  function rollOne(tab, force) { var P = pool(tab), top = P[P.length - 1], it = null; M.pity[tab]--;
    if (force) it = byId(tab, force); else if (M.pity[tab] <= 0) it = top; else { var u = Math.random() * 100, acc = 0; for (var i = 0; i < P.length; i++) { acc += P[i].pct; if (u < acc) { it = P[i]; break; } } it = it || P[0]; }
    if (it === top) M.pity[tab] = PITY[tab]; return it; }
  function reachLuck(tab, lvl) { var s = 0; pool(tab).forEach(function (p) { if (p.t >= lvl) s += p.pct; }); return s >= 100 ? 1 : luckOfPct(s); }
  function buildShow(tab, items) { var cf = CONF[tab], best = 0, i; for (i = 1; i < items.length; i++) if (items[i].t > items[best].t || (items[i].t === items[best].t && items[i].pct < items[best].pct)) best = i;
    var Rv = items[best].t, segs = [], t = 0, ups = {}; function seg(n, d, L) { segs.push({ n: n, t0: t, d: d, L: L }); t += d; }
    seg('shake', 700, cf.start); for (var L = cf.start + 1; L <= Rv; L++) { seg('breath', BR[L], L); seg('surge', 120, L); ups[L] = t; seg('hold', HO[L], L); }
    if (Rv < cf.max) { seg('breath', BR[Rv + 1], Rv + 1); seg('stall', 400, Rv + 1); seg('fall', 450, Rv + 1); }
    seg('drop', 800, Rv); seg('crack', 400, Rv); var tR = t; seg('reveal', 1e9, Rv);
    var owned = {}, cop = {}; for (var k in M.mates) owned[k] = M.mates[k]; if (GP) for (k in GP.crew.owned) cop[k] = GP.crew.owned[k].copies || 1;
    var res = items.map(function (it) { var o = { it: it }; if (tab === 'fruit') o.dup = !!M.fruit && it.id === M.fruit.id; else if (GP) { var c = cop[it.id] || 0; o.isNew = !c; cop[it.id] = c + 1; o.stars = Math.min(5, c); } else { o.isNew = !owned[it.id]; owned[it.id] = Math.min(5, (owned[it.id] || 0) + 1); o.stars = owned[it.id]; } return o; });
    return { tab: tab, res: res, sel: best, best: best, R: Rv, segs: segs, ups: ups, tR: tR, ts: 0, start: cf.start, max: cf.max, n: items.length, applied: false, colAt: 1300 + 250 * (Rv - 2) }; }
  function stateAt(sh, ts) { var sg = sh.segs[0], i; for (i = 0; i < sh.segs.length; i++) if (ts >= sh.segs[i].t0) sg = sh.segs[i];
    var e = ts - sg.t0, u = clamp(e / sg.d, 0, 1), lvl = sh.start, L, f = 0, att = null, lastUp = -1e9; for (L in sh.ups) if (ts >= sh.ups[L]) { lvl = Math.max(lvl, +L); lastUp = Math.max(lastUp, sh.ups[L]); }
    if (sg.n === 'breath') { f = 0.33 * eo(u); att = sg.L; } else if (sg.n === 'surge') { f = 0.33 + 0.67 * u; att = sg.L; } else if (sg.n === 'stall') { f = 0.33; att = sg.L; } else if (sg.n === 'fall') { f = 0.33 * (1 - ei(u)); att = sg.L; }
    return { n: sg.n, e: e, u: u, lvl: lvl, att: att, f: f, upE: ts - lastUp, rev: ts - sh.tR }; }
  function ticketsOf(tab) { var P = window.PLAYER; return P && P.items ? (P.items['roll_' + tab] | 0) : 0; }
  function startRoll(tab, n, force) { if (V.show || V.pop) return false; var P = window.PLAYER, key = 'roll_' + tab, tick = ticketsOf(tab) >= n, free = !tick && n === 1 && M.free[tab] > 0, cost = tick || free ? 0 : PRICE[n];
    if (!tick && !free && P && P.gems < cost) { say('NOT ENOUGH GEMS: ' + cost + ' NEEDED'); return false; }
    if (tick) { P.items[key] -= n; if (P.itemsBought && P.itemsBought[key] > P.items[key]) P.itemsBought[key] = P.items[key]; if (P.changed) P.changed('items'); }   /* bought ones are spent last */
    else if (free) M.free[tab]--; else if (P) { P.gems -= cost; if (P.changed) P.changed('gems'); }
    V.spent = tick ? 'item' : free ? 'free' : 'gems';
    var items = []; for (var i = 0; i < n; i++) items.push(rollOne(tab, i === 0 ? force : null)); var old = M.fruit; V.show = buildShow(tab, items); V.show.old = old; V.luck = 1; V.luckFrom = 1;
    if (GP) { if (tab === 'crew') { V.show.applied = true; items.forEach(function (it) { var e = GP.crew.owned[it.id]; if (e) { e.copies = (e.copies || 1) + 1; e.stars = Math.min(5, e.copies - 1); } else GP.crew.owned[it.id] = { stars: 0, copies: 1 }; }); pullGame(); if (GP.changed) GP.changed('crew'); }
      else if (!M.fruit) { var b = V.show.res[V.show.best].it; M.fruit = { id: b.id, stars: 1 }; pushFruit(); }   /* no fruit yet: the best one is yours at once (EAT IT is the only choice) */
      else { GP.rollsPending = { tab: 'fruit', ids: items.map(function (it) { return it.id; }), old: { id: old.id, stars: old.stars } }; }   /* 310-C (307-B fault b): the EAT / STORE / KEEP choice is saved until it is made */
      if (GP.changed) GP.changed('rolls'); }
    return true; }
  function skip() { var sh = V.show; if (sh && sh.ts > 1000 && sh.ts < sh.tR) sh.ts = sh.tR; }
  function cur(sh) { return sh.res[sh.sel]; }
  function endShow() { V.show = null; V.tabT = V.t; }
  function applyCrew(sh) { if (sh.applied) return; sh.applied = true; sh.res.forEach(function (r2) { M.mates[r2.it.id] = Math.min(5, (M.mates[r2.it.id] || 0) + 1); }); }
  function fruitAct(kind) { var sh = V.show, r2 = cur(sh), old = sh.old || null;
    if (r2.dup && old) { old.stars = Math.min(5, old.stars + 1); say(r2.it.name + ' IS RIPER: ' + old.stars + ' STARS'); }
    else if (kind === 'eat') { M.fruit = { id: r2.it.id, stars: 1 }; say('YOU ATE ' + r2.it.name); }
    else if (kind === 'store') { M.store[0] = old; M.fruit = { id: r2.it.id, stars: 1 }; say(byId('fruit', old.id).name + ' IS IN STORAGE'); }
    else if (old) { M.fruit = old; say('YOU KEPT ' + byId('fruit', old.id).name); }
    if (r2.dup && old) M.fruit = old; if (GP) GP.rollsPending = null; pushFruit(); endShow(); }
  /* 310-C: a player who left during a fruit roll's show (another page, a reload) finds the same result waiting at its choice: EAT IT / STORE / KEEP. PLAYER.rollsPending =
     { tab: 'fruit', ids: [fruit ids rolled], old: {id, stars} } is written when a roll starts with a fruit in hand and cleared when the choice is made. */
  function resumePending() { var pd = GP && GP.rollsPending; if (!pd) return; var items = (pd.ids || []).map(function (id) { return byId('fruit', id); }).filter(Boolean);
    if (!items.length || !M.fruit) { GP.rollsPending = null; return; } S.tab = 'fruit'; V.show = buildShow('fruit', items); V.show.old = M.fruit; V.show.ts = V.show.tR + V.show.colAt; V.luck = 1; V.luckFrom = 1; V.resumed = true; say('YOUR ROLL WAITED FOR YOU: PICK'); }
  function say(s) { if (shellOn && window.SHELL && SHELL.sign) { try { SHELL.sign(s, 2200); } catch (e) { } } V.toast = { s: s, t0: V.t }; V.said = s; }

  /* ---------------- the scene (art canvas) ---------------- */
  var MOON = { fruit: [140, 74], crew: [128, 78] };
  function burst(q, cx, cy, e, n, seed, cols, sp) { if (e < 0 || e > 900) return; for (var i = 0; i < n; i++) { var a = hash(seed, i) * 6.2832, v = sp * (0.35 + hash(seed, i + 99) * 0.75), life = 500 + hash(seed, i + 7) * 400; if (e > life) continue;
      var x = cx + Math.cos(a) * v * e / 1000, y = cy + Math.sin(a) * v * e / 1000 + 90 * (e / 1000) * (e / 1000), sz = hash(seed, i + 31) > 0.6 ? 2 : 1; ar(q, x, y, sz, sz, cols[i % cols.length]); } }
  function rays(q, cx, cy, n, rad, col, alpha, rot) { q.globalAlpha = alpha; for (var i = 0; i < n; i++) { var a0 = rot + i * 6.2832 / n, a1 = a0 + 3.1416 / n * 0.8; apoly(q, [[cx, cy], [cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad], [cx + Math.cos(a1) * rad, cy + Math.sin(a1) * rad]], col); } q.globalAlpha = 1; }
  function rain(q, e, col, col2, n) { if (e < 0) return; for (var i = 0; i < n; i++) { var x = Math.floor(hash(i, 61) * 270), y = Math.floor((hash(i, 62) * AH + e * 0.03 * (1 + hash(i, 63))) % 150), on = Math.sin(e / 160 + i) > -0.2; if (!on) continue; ar(q, x, y, 1, 1, col); if (i % 3 === 0) { ar(q, x - 1, y, 3, 1, col2); ar(q, x, y - 1, 1, 3, col2); } } }
  function moon(q, cx, cy, ti, halo, dark) { var c = ti === null ? ['#F4F0D8', '#D8D2B0', '#FFFFFF'] : ti === 6 ? ['#E8FFF9', '#19D3C5', '#FFFFFF'] : [T[ti].l, T[ti].c, '#FFFFFF'];
    if (halo !== null) { q.globalAlpha = 0.16; adisc(q, cx, cy, 46, T[halo].c); q.globalAlpha = 0.22; adisc(q, cx, cy, 39, T[halo].c); q.globalAlpha = 1; } else { adisc(q, cx, cy, 39, '#172452'); adisc(q, cx, cy, 35, '#1E2E64'); }
    adisc(q, cx, cy, 32, c[0]); [[-12, -10, 6], [10, 6, 8], [-6, 14, 4], [14, -14, 3], [-20, 4, 3]].forEach(function (k2) { adisc(q, cx + k2[0], cy + k2[1], k2[2], c[1]); adisc(q, cx + k2[0] - 1, cy + k2[1] - 1, k2[2] - 1.4, c[0]); });
    if (dark) { q.globalAlpha = dark; adisc(q, cx, cy, 32, '#0B1026'); q.globalAlpha = 1; } }
  /* the pod: one drawing for every size and colour. f = how far the NEXT colour has risen from the bottom (0..1) */
  var RAD = [8, 9, 11, 13, 16, 19, 22];
  function pod(q, cx, top, lvl, f, nxt, o) { o = o || {}; var r = RAD[lvl] + (o.punch || 0), rx = r + (o.sq || 0), ry = R(r * 1.14) - (o.sq || 0), cy = top + ry + 3, a = T[lvl], b = T[Math.min(6, nxt === null || nxt === undefined ? lvl : nxt)], x, y, dx, dy, v;
    var line = cy + ry + 1 - f * (2 * ry + 2);
    if (!o.noStem) { ar(q, cx - 1, top - 4, 3, 8, INK); ar(q, cx, top - 4, 1, 7, '#6A4A2A'); }
    for (y = -ry - 1; y <= ry + 1; y++) for (x = -rx - 1; x <= rx + 1; x++) { dx = (x) / (rx + 1.2); dy = (y) / (ry + 1.2); if (dx * dx + dy * dy <= 1) ar(q, cx + x, cy + y, 1, 1, INK); }
    for (y = -ry; y <= ry; y++) for (x = -rx; x <= rx; x++) { dx = x / (rx + 0.3); dy = y / (ry + 0.3); v = dx * dx + dy * dy; if (v > 1) continue;
      var up = cy + y >= line + (((x + cx) & 3) === 0 ? 1 : 0) && f > 0, t = up ? b : a, bc = up ? bodyC(Math.min(6, nxt)) : bodyC(lvl), col = bc;
      if (dx + dy > 0.62) col = t.d; else if (dx < -0.3 && dy < -0.38 && v < 0.74) col = t.l; else if (v > 0.8 && dx > 0) col = t.d;
      if (x === 0 && y > -ry * 0.3) col = t.d; if (Math.abs(x) === R(rx * 0.55) && y > -ry * 0.55 && y < ry * 0.7 && r >= 10) col = dx > 0 ? t.d : mix(bc, t.d, 0.5);
      ar(q, cx + x, cy + y, 1, 1, col); }
    if (f > 0 && f < 1) { ar(q, cx - rx, R(line), rx * 2 + 1, 1, b.l); }
    return { cx: cx, cy: cy, r: r, ry: ry }; }
  function captain(q, x, y, anim, tick, extra) { var o = { size: 'stage', anim: anim, tick: tick, k: 1, flip: true }; if (extra) for (var k in extra) o[k] = extra[k];
    q.fillStyle = 'rgba(6,4,16,0.5)'; q.fillRect(x - 13, y, 26, 2); q.fillRect(x - 9, y + 2, 18, 1); try { return PEOPLE.draw(q, V.me, x, y, o); } catch (e) { if (ERR.length < 5) ERR.push('captain ' + e.message); } }
  function seaLayer(q, ti, glow, mx, sunk) { q.drawImage(ART.sea, 0, 118); if (!sunk) { var c = ti === null || ti === undefined ? '#B8B494' : T[ti].c; for (var i = 0; i < 12; i++) { var w = 22 - i * 1.5 + ((i * 7) % 5), ph = Math.sin(V.t / 600 + i) > 0 ? 1 : 0; ar(q, mx - w / 2 + ph, 121 + i * 5, w, 1, c); } }
    if (glow) { q.globalAlpha = glow; ar(q, 0, 119, AW, AH - 119, T[ti].c); q.globalAlpha = 1; for (i = 0; i < 26; i++) { ar(q, Math.floor(hash(i, 81) * AW), 122 + Math.floor(hash(i, 82) * 70), 3 + Math.floor(hash(i, 83) * 8), 1, T[ti].l); } } }

  function sceneFruit(q, st, sh) { var t = V.t, tick = Math.floor(t / 100), mx = MOON.fruit[0], my = MOON.fruit[1], lvl = st ? st.lvl : 0, rev = st ? st.rev : -1, Rv = sh ? sh.R : 0, inRev = st && rev >= 0, sel = sh ? cur(sh) : null;
    var mTint = null, halo = null, moonY = my, sunk = false, glow = 0, seaT = null, dark = 0;
    if (st) { halo = st.lvl >= 2 ? st.lvl : null; if (st.att >= 4 && !inRev) dark = 0.18 + 0.08 * (st.att - 4); }
    if (inRev && Rv >= 4) { seaT = Rv; glow = Rv >= 5 ? 0.3 : 0.14; } if (inRev && Rv >= 5) mTint = Rv;
    if (inRev && Rv === 6) { var fe = clamp((rev - 250) / 1100, 0, 1); moonY = my + ei(fe) * 84; sunk = fe >= 0.62; }
    q.drawImage(ART.sky, 0, 0); if (st && st.att === 6 && !inRev) { q.globalAlpha = 0.5; ar(q, 0, 0, AW, 119, '#060A1C'); q.globalAlpha = 1; }
    if (inRev && Rv >= 3) rays(q, mx, my, 12, 170, T[Rv].c, Rv >= 5 ? 0.3 : 0.2, t / 5000);
    moon(q, mx, moonY, mTint, halo, st && !inRev ? 0.34 : 0); seaLayer(q, seaT, glow, mx, sunk || moonY > my + 20);
    if (inRev && Rv === 6) { var ie = rev - 250 - 1100 * 0.72; if (ie > 0) { var hgt = Math.min(1, ie / 220) * 66 * Math.max(0, 1 - Math.max(0, ie - 500) / 1100); q.save(); q.beginPath(); q.rect(0, 120, AW, AH); q.clip(); q.globalAlpha = 0.45; adisc(q, mx, 146, 40, '#19D3C5'); q.globalAlpha = 0.5; adisc(q, mx, 146, 32, '#8AF0E4'); q.globalAlpha = 1; q.restore(); if (hgt > 1) [[-36, 0.55], [-18, 0.9], [0, 1], [18, 0.85], [36, 0.5]].forEach(function (k2, i) { var h2 = hgt * k2[1], bx = mx + k2[0]; apoly(q, [[bx - 11, 119], [bx - 6, 119 - h2 * 0.8], [bx - 2, 119 - h2], [bx + 4, 119 - h2 * 0.92], [bx + 8, 119 - h2 * 0.6], [bx + 11, 119]], '#E8FFF9'); apoly(q, [[bx - 6, 119], [bx - 2, 119 - h2 * 0.6], [bx + 3, 119 - h2 * 0.5], [bx + 6, 119]], '#19D3C5'); });
        var rw = Math.min(200, ie * 0.16); ar(q, mx - rw, 120, rw * 2, 2, '#E8FFF9'); ar(q, mx - rw * 0.7, 124, rw * 1.4, 1, '#19D3C5'); burst(q, mx, 116, ie, 40, 606, ['#E8FFF9', '#19D3C5', '#8AF0E4'], 150); } }
    ART.rock.draw(q, 0, 0, 1);
    var jx = 0; if (st && st.n === 'shake') jx = Math.floor(st.e / 70) % 2 ? 1 : -1; else if (t - V.jig < 420) jx = Math.floor((t - V.jig) / 70) % 2 ? 1 : -1;
    var TX = 44 + jx, TY = 31, hx = TX + 96, hy = TY + 31, capX = 190, capY = 141, P = null;
    ART.tree.draw(q, TX, TY, 1); if (dark) { q.globalAlpha = dark + 0.12; ar(q, 0, 0, AW, AH, '#04060F'); q.globalAlpha = 1; }
    /* the captain: he hits the trunk, waits, then holds the fruit up */
    var anim = 'idle', tk = tick, ex = null; if (st && st.n === 'shake') { anim = 'attack'; tk = Math.floor(st.e / 100); ex = { trail: '#C8D0DC' }; } else if (inRev || t - V.cheer < 1300) { anim = 'victory'; }
    var handX = capX - 8, handY = capY - 76;
    /* the pod on the branch, or falling into his hand */
    if (!st) { P = pod(q, hx + (Math.sin(t / 900) > 0.6 ? 1 : 0), hy, 0, 0, null); }
    else if (st.n !== 'drop' && st.n !== 'crack' && !inRev) { var trem = st.att ? (Math.floor(st.e / Math.max(40, 150 - st.u * 100)) % 2) : 0, sq = st.att && st.n !== 'fall' ? trem : 0, punch = st.upE >= 0 && st.upE < 110 ? 2 : 0;
      if (st.att >= 3) { q.globalAlpha = 0.25; adisc(q, hx, hy + RAD[lvl] + 3, RAD[lvl] + 7 + trem, T[lvl].c); q.globalAlpha = 1; }
      P = pod(q, hx + (st.att && st.n === 'breath' ? (trem ? 1 : 0) : 0), hy, lvl, st.f, st.att, { sq: sq, punch: punch });
      if (st.att >= 5) for (var i = 0; i < 6; i++) { var oa = st.e / (260 - st.u * 120) + i * 1.047, orr = P.r + 9; ar(q, P.cx + Math.cos(oa) * orr, P.cy + Math.sin(oa) * orr * 0.8, 2, 2, T[lvl].l); }
      if (st.upE >= 0 && st.upE < 900) burst(q, P.cx, P.cy, st.upE, 14 + lvl * 6, 300 + lvl, [T[lvl].c, T[lvl].l, T[Math.max(0, lvl - 1)].c], 70 + lvl * 16);
      if (st.n === 'shake') burst(q, TX + 44, TY + 40, st.e - 200, 12, 55, ['#3A3056', '#1C1630'], 60); }
    else if (st.n === 'drop') { var u = st.u, ry0 = R(RAD[lvl] * 1.14), px = lerp(hx, handX, eo(u)), py = lerp(hy, handY - ry0 * 2 - 6, u) - Math.sin(u * 3.1416) * 26; P = pod(q, R(px), R(py), lvl, 0, null, { noStem: true }); }
    else if (st.n === 'crack') { var ry1 = R(RAD[lvl] * 1.14), sh2 = Math.floor(st.e / 45) % 2; P = pod(q, handX + (sh2 ? 1 : -1), handY - ry1 * 2 - 6, lvl, 0, null, { noStem: true, sq: sh2 }); ar(q, P.cx - 1, P.cy - P.ry, 2, R(P.ry * 2 * st.u), T[lvl].l); }
    captain(q, capX, capY, anim, tk, ex);
    if (inRev) { var bob = Math.sin(t / 420) > 0 ? 1 : 0, fy = handY - 40 - bob - (rev < 120 ? 3 : 0), fxx = handX - 16, cx2 = fxx + 16, cy2 = fy + 16;
      q.globalAlpha = 0.28; adisc(q, cx2, cy2, 24, T[Rv].c); q.globalAlpha = 0.3; adisc(q, cx2, cy2, 19, T[Rv].l); q.globalAlpha = 1;
      FRUIT[sel.it.id].draw(q, fxx, fy, 1); burst(q, cx2, cy2, rev, 26 + Rv * 8, 900 + Rv, [T[Rv].c, T[Rv].l, T[Rv].d], 90 + Rv * 18);
      for (i = 0; i < 5; i++) { var sa = t / 700 + i * 1.257; var px2 = cx2 + Math.cos(sa) * 25, py2 = cy2 + Math.sin(sa) * 20; ar(q, px2 - 1, py2, 3, 1, T[Rv].l); ar(q, px2, py2 - 1, 1, 3, T[Rv].l); }
      if (Rv >= 4) rain(q, rev, T[Rv].l, T[Rv].c, 18 + (Rv - 4) * 14); }
    V.fx = { tree: [TX * 3 + 60, TY * 3, 150, 330], cap: [capX * 3 - 54, capY * 3 - 174, 108, 174] }; }

  function fogEll(q, cx, cy, rx, ry, c0, c1, line) { for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) { var dy = (y + 0.5 - cy) / ry, v = 1 - dy * dy; if (v <= 0) continue; var w = Math.floor(rx * Math.sqrt(v)); ar(q, R(cx) - w, y, w * 2, 1, y >= line ? c1 : c0); } }
  function sil(id) { if (SILC[id]) return SILC[id]; var c = mk(96, 96), q = c.getContext('2d'); try { window.C276.drawMate(q, id, 48, 90, 1, { plain: true }); } catch (e) { ERR.push('sil ' + e.message); } q.globalCompositeOperation = 'source-in'; q.fillStyle = '#070A1A'; q.fillRect(0, 0, 96, 96); SILC[id] = c; return c; }
  function mate(q, id, x, y, o) { try { window.C276.drawMate(q, id, x, y, 1, o || {}); } catch (e) { if (ERR.length < 5) ERR.push('mate ' + e.message); } }
  function sceneCrew(q, st, sh) { var t = V.t, tick = Math.floor(t / 100), mx = MOON.crew[0], my = MOON.crew[1], lvl = st ? st.lvl : 0, rev = st ? st.rev : -1, Rv = sh ? sh.R : 0, inRev = st && rev >= 0, sel = sh ? cur(sh) : null, i;
    q.drawImage(ART.sky, 0, 0); if (inRev && Rv >= 3) rays(q, mx, my, 12, 170, T[Rv].c, Rv >= 5 ? 0.3 : 0.2, t / 5000);
    moon(q, mx, my, inRev && Rv >= 5 ? Rv : null, st && lvl >= 2 ? lvl : null, st && !inRev && st.n !== 'crack' ? 0.34 : 0); seaLayer(q, inRev && Rv >= 4 ? Rv : null, inRev && Rv >= 4 ? (Rv >= 5 ? 0.3 : 0.14) : 0, mx, false);
    if (inRev && Rv === 5) { [[22, 120, 0], [92, 70, 1], [206, 100, 2], [258, 134, 4]].forEach(function (k2, n) { var h2 = eo((rev - 200 - n * 160) / 900) * k2[1]; for (var y = 0; y < h2; y++) { var v = y / k2[1], w = R(lerp(19, 4, v)), xo = R(Math.sin(v * 5 + k2[2] + t / 500) * 5 * v * 2); ar(q, k2[0] + xo - w / 2 - 1, 150 - y, w + 2, 1, INK); ar(q, k2[0] + xo - w / 2, 150 - y, w, 1, '#D0284E'); ar(q, k2[0] + xo + w / 2 - R(w / 3), 150 - y, R(w / 3), 1, '#8A1038'); if (y % 7 === 3) ar(q, k2[0] + xo - w / 2 + 1, 150 - y, 2, 2, '#FFC0D0'); } }); }
    ART.pier.draw(q, 0, 0, 1);
    /* the owned mates wait on the pier behind the captain */
    var own = GP ? (GP.crew.deck || []).filter(Boolean) : Object.keys(M.mates), capX = 180, capY = 141; if (!st) own.slice(0, 2).forEach(function (id, n) { mate(q, id, 216 + n * 32, 141, { tick: tick + n * 3, flip: true }); });
    if (st && st.att >= 4 && !inRev) { q.globalAlpha = 0.3 + 0.08 * (st.att - 4); ar(q, 0, 0, AW, AH, '#04060F'); q.globalAlpha = 1; }
    /* the lantern: its flame is the rarity colour */
    var lc = st ? T[lvl] : { c: '#FFB02A', l: '#FFE8A0', d: '#A8641A' }, lit = st ? lvl >= 2 : true, lx = 71, ly = 82;
    if (lit) { q.globalAlpha = 0.16; adisc(q, lx + 3, ly + 5, 22, lc.c); q.globalAlpha = 0.22; adisc(q, lx + 3, ly + 5, 14, lc.c); q.globalAlpha = 1; }
    ar(q, lx - 1, ly - 1, 9, 13, INK); ar(q, lx, ly, 7, 2, '#8A94A8'); ar(q, lx, ly + 9, 7, 2, '#5A6478'); ar(q, lx, ly + 2, 7, 7, lit ? lc.c : '#2A3250'); if (lit) { ar(q, lx + 2, ly + 3 + (tick % 2), 3, 5 - (tick % 2), lc.l); ar(q, lx + 3, ly + 5, 1, 2, '#FFFFFF'); }
    /* the fog bank: the next colour rises 33% into it, then floods or falls back */
    var f = st ? st.f : 0, nx = st && st.att ? T[Math.min(6, st.att)] : null, base = ['#27305A', '#34406E', '#465488'], line = 152 - f * 86, hide = st && (st.n === 'drop' || st.n === 'crack' || inRev) ? clamp(st.n === 'drop' ? st.u * 0.5 : 0.5, 0, 0.5) : 0;
    var c0 = base.map(function (b2, n) { return st && lvl >= 2 ? mix(b2, n === 2 ? T[lvl].c : T[lvl].d, n === 2 ? 0.5 : 0.45) : b2; }), c1 = nx ? base.map(function (b2, n) { return mix(b2, n === 2 ? nx.c : nx.d, n === 2 ? 0.7 : 0.55); }) : c0;
    /* someone is in there */ if (!inRev && !(st && (st.n === 'drop' || st.n === 'crack'))) { }
    [[10, 118, 34, 34, 0], [44, 126, 30, 26, 0], [-4, 92, 26, 22, 1], [30, 100, 30, 20, 1], [62, 132, 22, 18, 1], [8, 132, 40, 16, 2], [48, 112, 18, 12, 2], [20, 84, 16, 10, 2]].forEach(function (k2, n) { var dx = R(Math.sin(t / 1900 + n * 1.3) * 3) - R(hide * 30); fogEll(q, k2[0] + dx, k2[1], k2[2], k2[3], c0[k2[4]], c1[k2[4]], line); });
    if (st && !inRev && st.n !== 'drop' && st.n !== 'crack') { var by = Math.floor(t / 300) % 2; ar(q, 26, 108 + by, 12, 30, '#141A38'); adisc(q, 32, 104 + by, 7, '#141A38'); if (st.att) { ar(q, 29, 103 + by, 2, 2, T[lvl].l); ar(q, 34, 103 + by, 2, 2, T[lvl].l); } [[40, 136, 24, 12, 2], [14, 138, 22, 10, 2]].forEach(function (k2) { fogEll(q, k2[0], k2[1], k2[2], k2[3], c0[2], c1[2], line); }); }
    if (st && st.upE >= 0 && st.upE < 900) burst(q, lx + 3, ly + 5, st.upE, 14 + lvl * 6, 400 + lvl, [T[lvl].c, T[lvl].l], 70 + lvl * 16);
    if (st && st.att >= 5 && !inRev) for (i = 0; i < 6; i++) { var oa = st.e / (260 - st.u * 120) + i * 1.047; ar(q, lx + 3 + Math.cos(oa) * 16, ly + 5 + Math.sin(oa) * 13, 2, 2, T[lvl].l); }
    /* the newcomer: a shape walks out of the fog, stands on the moon, then the colour comes */
    var mxx = 128;
    if (st && st.n === 'drop') { var wx = R(lerp(34, mxx, st.u)), hop = Math.floor(st.e / 130) % 2; q.drawImage(sil(sel.it.id), wx - 48, 141 - 90 - hop); }
    else if (st && st.n === 'crack') { q.globalAlpha = st.u * 0.45; adisc(q, mxx, 112, 36, T[Rv].c); q.globalAlpha = 1; q.drawImage(sil(sel.it.id), mxx - 48 + (Math.floor(st.e / 50) % 2), 141 - 90); }
    else if (inRev) { mate(q, sel.it.id, mxx, 141, { tick: tick, stars: sel.stars, red: Rv === 5 && rev > 1400 }); burst(q, mxx, 110, rev, 26 + Rv * 8, 950 + Rv, [T[Rv].c, T[Rv].l, T[Rv].d], 90 + Rv * 18); if (Rv >= 4) rain(q, rev, T[Rv].l, T[Rv].c, 18 + (Rv - 4) * 14); }
    var anim = 'idle', tk = tick; if (st && st.n === 'shake') { anim = 'victory'; tk = Math.floor(st.e / 100); } else if (inRev || t - V.cheer < 1300) anim = 'victory';
    captain(q, capX, capY, anim, tk);
    V.fx = { cap: [capX * 3 - 54, capY * 3 - 174, 108, 174], lantern: [lx * 3 - 30, ly * 3 - 24, 90, 210], mates: st ? [] : own.slice(0, 2).map(function (id, n) { return [id, (216 + n * 32) * 3 - 36, 141 * 3 - 174, 72, 174]; }), bubble: inRev && rev > 450 ? [mxx * 3 - 36, 141 * 3 - (sel.it.id === 'biscuit' ? 180 : 249)] : null }; }

  /* ---------------- UI ---------------- */
  var CX = 840, CWD = 428;
  function tabs() { [['fruit', 'FRUITS', ART.tabfruit], ['crew', 'CREW', ART.tabcrew]].forEach(function (tb, i) { var on = S.tab === tb[0], x = 12 + i * 186, y = on ? 9 : 12, id = 'tab_' + tb[0];
      plate(x, y, 177, 54, on ? '#2A3A78' : (V.hover === id ? '#24347A' : NAVY), on ? GOLD : BRASS_D, { hi: on ? '#5A6CB8' : null }); drawL(tb[2], x + 12, y + 6); txt(tb[1], x + 60, y + 39, 32, on ? GOLD : CREAM, 'left', { ow: 6 });   /* 316-P2: the open tab is lit navy + gold words, not a gold button (the gold ROLL is the one NEXT) */
      hit(id, x, 6, 177, 60, function () { setTab(tb[0]); }); }); }
  function gemPrice(x, y, n, px, col, al) { var w = tw('' + n, px) + 39, x0 = al === 'center' ? x - w / 2 : x; drawL(ART.gem, x0, y - 28); txt('' + n, x0 + 39, y, px, col, 'left'); }
  function rollButtons(tab, y) { var tk = ticketsOf(tab), free = M.free[tab] > 0, pop = back((V.t - V.tabT) / 320), dy = s3((1 - pop) * 30), b, w = tk > 0 || free ? 258 : 208;   /* 316-P2: the gold ROLL 1 is the wider one when it is the NEXT */
    if (tk > 0) { b = pill('roll1', CX, y + dy, w, 108, 'gold', function () { startRoll(tab, 1); }, { shine: 1 }); txt('ROLL 1', b.x + b.w / 2, b.y + 48, 40, '#FFFFFF', 'center', { ow: 6, oc: '#5A3608' }); fit((tab === 'fruit' ? 'FRUIT' : 'CREW') + ' REROLL x' + tk, b.x + b.w / 2, b.y + 84, 26, w - 24, '#FFFFFF', 'center', { ow: 6, oc: '#5A3608' }); }
    else if (free) { b = pill('roll1', CX, y + dy, w, 108, 'gold', function () { startRoll(tab, 1); }, { shine: 1 }); txt('FREE ROLL', b.x + b.w / 2, b.y + 48, 40, '#FFFFFF', 'center', { ow: 6, oc: '#5A3608' }); txt('1 FREE TODAY', b.x + b.w / 2, b.y + 84, 26, '#FFFFFF', 'center', { ow: 6, oc: '#5A3608' }); }
    else { b = pill('roll1', CX, y + dy, w, 108, 'lime', function () { startRoll(tab, 1); }, { shine: 1 }); txt('ROLL 1', b.x + b.w / 2, b.y + 46, 40, '#FFFFFF', 'center', { ow: 6, oc: '#12300A' }); gemPrice(b.x + b.w / 2, b.y + 86, PRICE[1], 36, '#FFFFFF', 'center'); }
    /* brief 316-P2: ONE primary. While ROLL 1 is gold (a free roll or rerolls in hand), ROLL 10 steps down: a smaller navy pill, so the gold one is the NEXT. With neither, ROLL 10 stays the big lime one. */
    if (tk > 0 || free) { b = pill('roll10', CX + w + 12, y + dy + 12, CWD - w - 12, 84, 'navy', function () { startRoll(tab, 10); }); txt('ROLL 10', b.x + b.w / 2, b.y + 36, 32, '#FFFFFF', 'center', { ow: 6, oc: '#101838' }); if (tk >= 10) fit('USES 10', b.x + b.w / 2, b.y + 66, 22, b.w - 24, '#C8D4FF', 'center', { ow: 0 }); else gemPrice(b.x + b.w / 2, b.y + 68, PRICE[10], 28, '#FFFFFF', 'center'); return; }
    b = pill('roll10', CX + w + 12, y + dy, w, 108, 'lime', function () { startRoll(tab, 10); }, { shine: 3 }); txt('ROLL 10', b.x + b.w / 2, b.y + 46, 40, '#FFFFFF', 'center', { ow: 6, oc: '#12300A' }); if (tk >= 10) fit('USES 10 REROLLS', b.x + b.w / 2, b.y + 84, 24, w - 24, '#FFFFFF', 'center'); else gemPrice(b.x + b.w / 2, b.y + 86, PRICE[10], 36, '#FFFFFF', 'center'); }
  function pity(tab, y) { var P = pool(tab), top = P[P.length - 1], left = M.pity[tab], u = 1 - left / PITY[tab]; plate(CX, y, CWD, 54, '#0E1430', V.hover === 'pity' ? BRASS : BRASS_D);
    fit(top.name + ' FOR SURE IN ' + left + ' ROLLS', CX + 15, y + 26, 22, CWD - 30, CREAM, 'left'); g.fillStyle = INK; g.fillRect(CX + 15, y + 33, CWD - 30, 12); g.fillStyle = '#1C2850'; g.fillRect(CX + 18, y + 36, CWD - 36, 6); g.fillStyle = T[top.t].c; g.fillRect(CX + 18, y + 36, s3((CWD - 36) * u), 6);
    hit('pity', CX, y, CWD, 54, function () { say('EVERY ROLL COUNTS DOWN. AT 0 THE NEXT ROLL IS ' + top.name); }); }
  function starsRow(x, y, n) { try { window.C276.stars(g, s3(x), s3(y), K, n, 5); } catch (e) { } }
  function columnFruit() { var f = M.fruit ? byId('fruit', M.fruit.id) : null, ti = f ? f.t : 0, y = 36, bob = Math.sin(V.t / 520) > 0 ? 3 : 0, id = 'myfruit';
    txt('YOUR FRUIT', CX + 3, 27, 24, MUTE, 'left');
    if (!f) { plate(CX, y, CWD, 153, '#0E1430', V.hover === id ? '#FFFFFF' : '#2E3C74'); plate(CX + 15, y + 15, 90, 90, '#141C3A', '#2E3C74'); txt('?', CX + 60, y + 90, 72, '#5A6AA0', 'center', { ow: 6 });
      txt('NO FRUIT YET', CX + 120, y + 72, 44, '#FFFFFF', 'left', { ow: 8 }); fit('YOUR FIRST ROLL GOES IN THIS SLOT', CX + 15, y + 135, 22, CWD - 30, CREAM, 'left');
      hit(id, CX, y - 24, CWD, 177, function () { say('ROLL BELOW: THE FRUIT YOU GET GOES HERE'); }); } else { plate(CX, y, CWD, 153, T[ti].d, V.hover === id ? '#FFFFFF' : T[ti].c); g.save(); g.beginPath(); g.rect(CX + 6, y + 6, CWD - 12, 141); g.clip(); bands(CX + 6, y + 6, CWD - 12, 141, ti, 3); g.restore();
    drawL(FRUIT[f.id], CX + 9, y + 12 - bob);   /* 316-P2: inside the plate, no longer over the YOUR FRUIT label */ txt(f.name + '!', CX + 114, y + 51, 44, '#FFFFFF', 'left', { ow: 8 }); starsRow(CX + 111, y + 63, M.fruit.stars); fit(f.line, CX + 15, y + 135, 22, CWD - 30, '#FFFFFF', 'left');
    hit(id, CX, y - 24, CWD, 177, function () { V.pop = { kind: 'fruit', id: f.id, t0: V.t }; }); }
    /* storage: one free slot, more for Robux (locked, mock) */
    txt('STORAGE', CX + 3, 219, 24, MUTE, 'left'); for (var i = 0; i < 3; i++) { var sx = CX + i * 111, sy = 228, sid = 'slot' + i, st = i === 0 ? M.store[0] : null, hv = V.hover === sid;
      plate(sx, sy, 102, 102, i === 0 ? '#0E1430' : '#141230', i === 0 ? (hv ? BRASS : BRASS_D) : (hv ? '#B060FF' : '#4A3A7C'));
      if (i === 0) { if (st) drawL(FRUIT[st.id], sx + 3, sy + 3); else txt('EMPTY', sx + 51, sy + 60, 24, '#5A6AA0', 'center', { ow: 0 }); } else { drawL(ART.lock, sx + 33, sy + 12); txt('ROBUX', sx + 51, sy + 84, 22, '#D8C0FF', 'center'); }
      (function (ii) { hit(sid, sx, sy, 102, 102, function () { if (ii > 0) { say('MORE STORAGE SLOTS: SOLD FOR ROBUX IN THE STORE (LATER)'); return; } if (!M.store[0]) { say('EMPTY. STORE A FRUIT HERE INSTEAD OF LOSING IT'); return; } var o = M.fruit; M.fruit = M.store[0]; M.store[0] = o; pushFruit(); say('SWAPPED: YOU NOW HOLD ' + byId('fruit', M.fruit.id).name); }); })(i); }
    var note = wrap(M.store[0] ? 'TAP TO SWAP' : 'A NEW FRUIT REPLACES YOURS', 20, 84); note.forEach(function (s, n) { txt(s, CX + 339, 252 + n * 22, 20, MUTE, 'left'); });
    rollButtons('fruit', 348); pity('fruit', 468); txt('ODDS ARE ON THE FRUITS BELOW', CX + CWD / 2, 558, 22, MUTE, 'center'); }
  function columnCrew() { var m = byId('crew', FEATURED), ti = m.t, y = 96, B = window.C276_BUST, id = 'banner', bob = Math.sin(V.t / 520) > 0 ? 3 : 0;
    plate(CX, y, CWD, 174, T[ti].d, V.hover === id ? '#FFFFFF' : T[ti].c); g.save(); g.beginPath(); g.rect(CX + 6, y + 6, CWD - 12, 162); g.clip(); bands(CX + 6, y + 6, CWD - 12, 162, ti, 5); g.restore();
    g.save(); g.beginPath(); g.rect(CX + 6, 0, 246, y + 168); g.clip(); B.bust(FEATURED).draw(g, CX + 6, y + 168 - 252 - bob, K); g.restore();
    /* a sticker, slapped on */ g.fillStyle = INK; g.fillRect(CX + 252, y - 27, 177, 42); g.fillStyle = '#FF2E63'; g.fillRect(CX + 255, y - 24, 171, 36); g.fillStyle = '#FF7A9A'; g.fillRect(CX + 255, y - 24, 171, 3); txt('FEATURED', CX + 340, y + 5, 30, '#FFFFFF', 'center', { ow: 6, oc: '#5A0A20' });
    fit(m.name + '!', CX + 414, y + 66, 46, 168, '#FFFFFF', 'right', { ow: 8 }); txt(RATEUP + 'x CHANCE', CX + 414, y + 104, 32, '#FFF6C8', 'right'); txt(pctS(m.pct) + ' A ROLL', CX + 414, y + 134, 24, '#FFFFFF', 'right'); txt('LEGENDARY', CX + 414, y + 160, 22, INK, 'right', { ow: 0 });
    hit(id, CX, 0, CWD, y + 174, function () { V.pop = { kind: 'crew', id: FEATURED, t0: V.t }; });
    fit('RATE-UP LASTS 24 H AFTER YOU BEAT HIM', CX + CWD / 2, y + 204, 22, CWD - 6, CREAM, 'center');
    var n = Object.keys(M.mates).length; txt('YOUR CREW  ' + n + ' / 8', CX + CWD / 2, y + 234, 22, MUTE, 'center');
    rollButtons('crew', 348); pity('crew', 468); txt('ODDS ARE ON THE MATES BELOW', CX + CWD / 2, 558, 22, MUTE, 'center'); }
  /* the value ladder = the odds, always on screen (COMMON rule 13 / Roblox: odds before buying, in percent, adding to 100) */
  function ladder(tab, st, sh) { var P = pool(tab), n = P.length, fr = tab === 'fruit', w = fr ? 159 : 99, gp = 3, y = 447, h = 132, x0 = 12;
    P.forEach(function (p, i) { var x = x0 + i * (w + gp), id = 'odds_' + p.id, t = T[p.t], lit = !st ? 1 : st.rev >= 0 ? (cur(sh).it.id === p.id ? 2 : 0) : (st.lvl === p.t ? 2 : st.lvl > p.t ? 0 : 1), hv = V.hover === id, up = lit === 2 ? 6 : 0;
      plate(x, y - up, w, h, lit === 2 ? t.d : '#0E1430', lit === 0 ? mix(t.c, INK, 0.6) : hv ? '#FFFFFF' : t.c);
      if (fr) { if (lit === 2) { g.save(); g.beginPath(); g.rect(x + 6, y - up + 6, w - 12, h - 12); g.clip(); bands(x + 6, y - up + 6, w - 12, h - 12, p.t, i); g.restore(); } drawL(FRUIT[p.id], x + 3, y + 3 - up); txt(pctS(p.pct), x + w - 9, y + 45 - up, p.pct < 10 && p.pct % 1 ? 26 : 30, lit === 0 ? mix(t.c, INK, 0.4) : t.c, 'right'); if (p.pct < 34) txt('1 IN ' + oneIn(p.pct), x + w - 9, y + 72 - up, 18, CREAM, 'right'); fit(p.name, x + w / 2, y + 120 - up, 24, w - 12, '#FFFFFF', 'center'); }
      else { g.imageSmoothingEnabled = false; g.drawImage(FACE[p.id], 0, 0, 29, 26, x + 6, y + 6 - up, 87, 78); if (lit === 0) { g.fillStyle = 'rgba(10,18,38,0.55)'; g.fillRect(x + 6, y + 6 - up, 87, 78); } fit(p.name, x + w / 2, y + 105 - up, 20, w - 9, '#FFFFFF', 'center'); txt(pctS(p.pct), x + w / 2, y + 126 - up, 22, t.c, 'center'); }
      if (!st) hit(id, x, y, w, h, function () { V.pop = { kind: tab, id: p.id, t0: V.t }; }); }); }
  function luckPlate(st, sh) { var tgt = st.rev >= 0 ? luckOfPct(cur(sh).it.pct) : reachLuck(sh.tab, st.lvl); if (tgt !== V.luckTo) { V.luckFrom = V.luck; V.luckTo = tgt; V.luckT = V.t; } V.luck = R(lerp(V.luckFrom, V.luckTo, fast ? 1 : eo((V.t - V.luckT) / 500)));
    var bump = st.upE >= 0 && st.upE < 130 ? 6 : 0, ti = Math.max(st.lvl, 0), c = T[ti]; plate(12, 12, 348, 96, '#0E1430', st.lvl >= 2 ? c.c : BRASS_D); txt('LUCK', 30, 48, 30, CREAM, 'left'); txt('x' + comma(V.luck), 345, 90 - bump, 60, st.lvl >= 2 ? c.c : '#FFFFFF', 'right', { ow: 8 });
    if (st.lvl >= 2) txt(T[st.lvl].name, 345, 42, 24, c.c, 'right'); }
  function tile(x, y, w, h, head, val, col) { plate(x, y, w, h, '#0E1430', '#2E3C74'); txt(head, x + w / 2, y + 27, 20, MUTE, 'center', { ow: 0 }); fit(val, x + w / 2, y + 60, 30, w - 12, col || '#FFFFFF', 'center'); }
  function resultWords(sh, st) { var r2 = cur(sh), t = T[r2.it.t], u = fast ? 1 : back((st.rev - 150) / 260); if (st.rev < 150) return; var dy = s3((1 - u) * -40);
    txt(t.name + (sh.tab === 'fruit' ? ' FRUIT!' : ' MATE!'), 24, 60 + dy, 44, t.c, 'left', { ow: 8 }); fit(r2.it.name, 24, 138 + dy, 88, sh.tab === 'fruit' ? 440 : 330, '#FFFFFF', 'left', { ow: 10 });
    txt(pctS(r2.it.pct) + ' A ROLL,  1 IN ' + oneIn(r2.it.pct), 27, 174 + dy, 30, CREAM, 'left'); }
  function columnResult(sh, st) { var e = st.rev - sh.colAt; if (!fast && e < 0) return; var u = fast ? 1 : back(e / 300), dx = s3((1 - u) * 60), x = CX + dx, r2 = cur(sh), it = r2.it, t = T[it.t], b, y;
    if (sh.tab === 'fruit') { var old = sh.old ? byId('fruit', sh.old.id) : null;
      plate(x, 15, CWD, 180, '#0E1430', t.c); txt(r2.dup ? 'THE SAME FRUIT: IT RIPENS' : 'A NEW FRUIT', x + 18, 51, 26, t.c, 'left'); txt('LUCK x' + comma(luckOfPct(it.pct)), x + 18, 96, 40, '#FFFFFF', 'left');
      wrap(it.line, 22, CWD - 36).slice(0, 2).forEach(function (s, n) { txt(s, x + 18, 132 + n * 24, 22, CREAM, 'left'); }); if (r2.dup && sh.old) starsRow(x + 222, 60, Math.min(5, sh.old.stars + 1));
      y = 207; if (r2.dup) { b = pill('act_ok', x, y, CWD, 66, 'gold', function () { fruitAct('ok'); }); txt('NICE', b.x + b.w / 2, b.y + 42, 36, b.ink, 'center', { ow: 0 }); }
      else { b = pill('act_eat', x, y, CWD, 66, 'gold', function () { fruitAct('eat'); }); txt('EAT IT', b.x + 18, b.y + 42, 36, b.ink, 'left', { ow: 0 }); fit(old ? 'REPLACES ' + old.name : 'YOUR FIRST FRUIT', b.x + b.w - 15, b.y + 39, 22, 222, '#5A3608', 'right', { ow: 0 });
        y += 72; if (old && !M.store[0]) { b = pill('act_store', x, y, CWD, 66, 'navy', function () { fruitAct('store'); }); txt('EAT IT', b.x + 18, b.y + 42, 36, '#FFFFFF', 'left'); fit('AND STORE ' + old.name, b.x + b.w - 15, b.y + 39, 22, 240, '#D8E0FF', 'right', { ow: 0 }); y += 72; }
        if (old) { b = pill('act_keep', x, y, CWD, 66, 'navy', function () { fruitAct('keep'); }); fit('KEEP ' + old.name, b.x + 18, b.y + 42, 36, 250, '#FFFFFF', 'left'); txt('THROW IT BACK', b.x + b.w - 15, b.y + 39, 22, '#D8E0FF', 'right', { ow: 0 }); } }
      if (sh.n > 1) txt('BEST OF 10. TAP ANOTHER TO PICK IT', x + CWD / 2, 435, 22, CREAM, 'center'); }
    else { var m = it.m; plate(x, 15, CWD, 123, '#0E1430', t.c); txt(r2.isNew ? 'A NEW MATE!' : 'YOU HAVE ' + (it.id === 'biscuit' ? 'IT' : it.id === 'vesper' || it.id === 'nettle' ? 'HER' : 'HIM') + ': +1 STAR', x + 18, 51, 26, r2.isNew ? '#7CFFB2' : t.c, 'left'); txt(m.arch, x + 18, 78, 22, CREAM, 'left'); starsRow(x + 15, 87, r2.stars);
      tile(x, 147, 138, 75, 'DAMAGE', m.dmg, GOLD); tile(x + 144, 147, 138, 75, 'RECHARGE', m.rech); tile(x + 288, 147, 141, 75, 'REACH', m.reach);
      plate(x, 231, CWD, 78, '#0E1430', '#2E3C74'); txt('CREW MOVE', x + 18, 258, 20, MUTE, 'left', { ow: 0 }); fit(m.move, x + 18, 294, 34, CWD - 36, '#FFFFFF', 'left');
      b = pill('act_ok', x, 321, CWD, 72, 'gold', function () { applyCrew(sh); endShow(); }); txt(sh.n > 1 ? 'ALL ABOARD' : 'WELCOME ABOARD', b.x + b.w / 2, b.y + 45, 38, b.ink, 'center', { ow: 0 });
      if (sh.n > 1) txt('ALL 10 JOIN. TAP ONE TO SEE IT', x + CWD / 2, 432, 22, CREAM, 'center'); } }
  function tray(sh, st) { var e = st.rev - sh.colAt; if (!fast && e < 0) return; var w = 117, gp = 9, x0 = 15, y = 447, h = 132, fr = sh.tab === 'fruit';
    sh.res.forEach(function (r2, i) { var a = fast ? 1 : (e - i * 70) / 200; if (a < 0) return; var dy = s3((1 - back(a)) * 40), x = x0 + i * (w + gp), on = i === sh.sel, t = T[r2.it.t], id = 'tray' + i, up = on ? 6 : 0;
      plate(x, y + dy - up, w, h, on ? t.d : '#0E1430', V.hover === id ? '#FFFFFF' : t.c); if (on) { g.save(); g.beginPath(); g.rect(x + 6, y + dy - up + 6, w - 12, h - 12); g.clip(); bands(x + 6, y + dy - up + 6, w - 12, h - 12, r2.it.t, i); g.restore(); }
      if (fr) drawL(FRUIT[r2.it.id], x + 9, y + dy - up + 3); else { g.drawImage(FACE[r2.it.id], 0, 0, 29, 26, x + 15, y + dy - up + 9, 87, 78); }
      var tag = fr ? t.name : (r2.isNew ? 'NEW' : '+1 STAR'); fit(tag, x + w / 2, y + dy - up + 120, 22, w - 12, fr ? t.c : (r2.isNew ? '#7CFFB2' : CREAM), 'center');
      hit(id, x, y, w, h, function () { sh.sel = i; }); }); }
  function bubble(s, x, y) { var px = 40, w = s3(tw(s, px) + 36), h = 60; x = s3(x); y = s3(y); g.fillStyle = INK; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillRect(x + 9, y + h + 3, 24, 6); g.fillRect(x + 9, y + h + 9, 15, 6); g.fillStyle = '#FFFFFF'; g.fillRect(x, y, w, h); g.fillRect(x + 12, y + h, 18, 6); g.fillRect(x + 12, y + h + 6, 9, 6); txt(s, x + 18, y + 44, px, INK, 'left', { ow: 0 }); }
  function popup() { var Pp = V.pop; if (!Pp) return; var u = fast ? 1 : back((V.t - Pp.t0) / 240), it = byId(Pp.kind, Pp.id), t = T[it.t], fr = Pp.kind === 'fruit', cw = fr ? 600 : 780, ch = fr ? 330 : 438, x = s3((W - cw) / 2), y = s3((H - ch) / 2 + (1 - u) * 36);
    g.fillStyle = 'rgba(6,8,24,0.74)'; g.fillRect(0, 0, W, H); hit('shade', 0, 0, W, H, function () { V.pop = null; }); plate(x, y, cw, ch, NAVY, t.c, { hi: '#3A4C8A' }); hit('popbody', x, y, cw, ch, function () { });
    if (fr) { plate(x + 21, y + 21, 138, 138, t.d, t.c); g.save(); g.beginPath(); g.rect(x + 27, y + 27, 126, 126); g.clip(); bands(x + 27, y + 27, 126, 126, it.t, 9); g.restore(); drawL(FRUIT[it.id], x + 42, y + 42);
      fit(it.name, x + 177, y + 78, 60, cw - 250, '#FFFFFF', 'left', { ow: 8 }); txt(t.name + ' FRUIT', x + 180, y + 114, 28, t.c, 'left'); txt(pctS(it.pct) + ' A ROLL,  1 IN ' + oneIn(it.pct), x + 180, y + 150, 26, CREAM, 'left');
      plate(x + 21, y + 177, cw - 42, 60, '#0E1430', '#2E3C74'); fit(it.line, x + 39, y + 216, 26, cw - 78, '#FFFFFF', 'left');
      txt('GOES IN YOUR FRUIT SLOT. ONE FRUIT AT A TIME.', x + 24, y + 273, 22, MUTE, 'left'); txt('THE SAME FRUIT AGAIN MAKES IT RIPER (+1 STAR).', x + 24, y + 300, 22, MUTE, 'left'); }
    else { var m = it.m, own = M.mates[it.id] || 0, got = hasMate(it.id), tx = x + 324, w2 = cw - 324 - 24; try { window.C276.drawCard(g, it.id, x + 18, y + 21, { stars: own }); } catch (e) { }
      txt(pctS(it.pct) + ' A ROLL,  1 IN ' + oneIn(it.pct), tx, y + 78, 28, t.c, 'left'); txt(got ? 'IN YOUR CREW, ' + own + ' STAR' + (own === 1 ? '' : 'S') : 'NOT FOUND YET', tx, y + 108, 22, got ? '#7CFFB2' : MUTE, 'left');
      plate(tx, y + 123, w2, 78, '#0E1430', '#2E3C74'); txt('CREW MOVE', tx + 15, y + 150, 20, MUTE, 'left', { ow: 0 }); fit(m.move, tx + 15, y + 186, 34, w2 - 30, '#FFFFFF', 'left');
      var tw3 = s3((w2 - 12) / 3); tile(tx, y + 210, tw3, 75, 'DAMAGE', m.dmg, GOLD); tile(tx + tw3 + 6, y + 210, tw3, 75, 'RECHARGE', m.rech); tile(tx + 2 * tw3 + 12, y + 210, tw3, 75, 'REACH', m.reach);
      txt('GOOD WITH', tx, y + 318, 22, MUTE, 'left'); txt(m.syn, tx + 105, y + 318, 26, '#FFFFFF', 'left'); txt('"' + m.shout + '"', tx, y + 357, 30, CREAM, 'left');
      txt('THE SAME MATE AGAIN = +1 STAR (UP TO 5).', tx, y + 399, 20, MUTE, 'left'); }
    plate(x + cw - 54, y + 9, 45, 45, '#8A1E2A', '#FF5A4A'); txt('X', x + cw - 31, y + 43, 30, CREAM, 'center'); hit('popx', x + cw - 60, y + 3, 57, 57, function () { V.pop = null; }); }
  function toast() { var Tt = V.toast; if (!Tt || shellOn) return; var e = V.t - Tt.t0; if (e > 2400) { V.toast = null; return; } var w = tw(Tt.s, 22) + 42; plate(640 - w / 2, 390, w, 42, NAVY, BRASS); txt(Tt.s, 640, 419, 22, CREAM, 'center', { ow: 0 }); }

  /* ---------------- frame ---------------- */
  function frame(now) { var dt = V.last ? Math.min(64, now - V.last) : 16; V.last = now; V.t += dt; var sh = V.show, st = null;
    if (sh) { if (!V.pause) sh.ts += dt * (fast ? 30 : 1); st = stateAt(sh, sh.ts); }
    V.hits = []; var tab = sh ? sh.tab : S.tab;
    try { aq.clearRect(0, 0, AW, AH); if (tab === 'fruit') sceneFruit(aq, st, sh); else sceneCrew(aq, st, sh); } catch (e) { if (ERR.length < 8) ERR.push('scene ' + e.message); }
    /* the whole scene shakes by whole art pixels on a step up and on the reveal */
    var sx = 0, sy = 0; if (st && !fast) { var se = st.rev >= 0 ? st.rev : st.upE, amp = st.rev >= 0 ? Math.max(1, sh.R - 1) : Math.max(0, st.lvl - 2); if (se >= 0 && se < 360 && amp) { var k = 1 - se / 360; sx = R(Math.sin(se / 23) * amp * k); sy = R(Math.cos(se / 17) * amp * k); }
      if (st.att >= 5 && st.rev < 0 && st.n === 'breath') { var beat = (st.e % (520 - st.u * 260)); if (beat < 70) sy += 1; }
      if (sh.R === 6 && st.rev > 1040 && st.rev < 1700) { sx += R(Math.sin(st.rev / 19) * 3 * (1 - (st.rev - 1040) / 660)); sy += R(Math.cos(st.rev / 13) * 3 * (1 - (st.rev - 1040) / 660)); } }
    g.fillStyle = '#0A0F28'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.drawImage(A, 0, 0, AW, AH, sx * 3, sy * 3, AW * 3, AH * 3);
    /* a coloured flash (never white) on the reveal, EPIC and up */
    if (st && st.rev >= 0 && st.rev < 300 && sh.R >= 3 && !fast) { g.fillStyle = hexA(T[sh.R].c, 0.45 * (1 - st.rev / 300)); g.fillRect(0, 0, W, H); }
    /* the scene answers taps */
    if (!sh && V.fx) { if (V.fx.tree) hit('tree', V.fx.tree[0], V.fx.tree[1], V.fx.tree[2], V.fx.tree[3], function () { V.jig = V.t; say('THE DREAD TREE GROWS ONE FRUIT AT A TIME'); }); if (V.fx.lantern) hit('lantern', V.fx.lantern[0], V.fx.lantern[1], V.fx.lantern[2], V.fx.lantern[3], function () { say('THE LANTERN CALLS A NEW MATE OUT OF THE FOG'); });
      hit('captain', V.fx.cap[0], V.fx.cap[1], V.fx.cap[2], V.fx.cap[3], function () { V.cheer = V.t; }); (V.fx.mates || []).forEach(function (m) { hit('mate_' + m[0], m[1], m[2], m[3], m[4], function () { V.pop = { kind: 'crew', id: m[0], t0: V.t }; }); }); }
    if (!sh) { g.fillStyle = 'rgba(8,12,34,0.62)'; g.fillRect(828, 0, 452, H); g.fillStyle = '#24306A'; g.fillRect(828, 0, 3, H); tabs(); if (tab === 'fruit') columnFruit(); else columnCrew(); ladder(tab, null, null); }
    else if (st.rev < 0) { hit('skip', 0, 0, W, H, skip); ladder(tab, st, sh); luckPlate(st, sh); if (sh.ts > 1000) txt('TAP TO SKIP', 1262, 36, 22, MUTE, 'right'); if (sh.n > 1) txt('THE BEST OF 10', 372, 48, 26, CREAM, 'left'); }
    else { luckPlate(st, sh); V.hits = []; g.fillStyle = 'rgba(8,12,34,0.62)'; var ce = fast ? 1 : clamp((st.rev - sh.colAt) / 300, 0, 1); if (ce > 0) { g.globalAlpha = ce; g.fillRect(828, 0, 452, H); g.globalAlpha = 1; }
      g.fillStyle = '#0A0F28'; resultWordsBg(); resultWords(sh, st); if (sh.tab === 'crew' && V.fx && V.fx.bubble) bubble(cur(sh).it.m.shout, V.fx.bubble[0], V.fx.bubble[1]);
      columnResult(sh, st); if (sh.n > 1) tray(sh, st); else ladder(tab, st, sh); }
    popup(); toast();
    requestAnimationFrame(frame); }
  function resultWordsBg() { /* the LUCK plate gives way to the name */ g.drawImage(A, 0, 0, 124, 40, 0, 0, 372, 120); }
  function setTab(id) { if (V.show || S.tab === id) return; S.tab = id; V.tabT = V.t; V.pop = null; }
  function pos(ev) { var b = cv.getBoundingClientRect(); return { x: (ev.clientX - b.left) * W / b.width, y: (ev.clientY - b.top) * H / b.height }; }
  function find(p) { for (var i = V.hits.length - 1; i >= 0; i--) { var h = V.hits[i]; if (p.x >= h.x && p.x < h.x + h.w && p.y >= h.y && p.y < h.y + h.h) return h; } return null; }
  function bind() {
    cv.addEventListener('pointermove', function (ev) { var h = find(pos(ev)); V.hover = h ? h.id : null; cv.style.cursor = h && !/shade|popbody|skip/.test(h.id) ? 'pointer' : 'default'; });
    cv.addEventListener('pointerup', function (ev) { var h = find(pos(ev)); if (h) { try { h.fn(); } catch (e) { ERR.push('click ' + h.id + ' ' + e.message); } } });
    cv.addEventListener('pointerleave', function () { V.hover = null; });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape') V.pop = null; }); }
  function open(st, opts) { opts = opts || {}; stage = st;
    if (window.SHELL && SHELL.mount && !opts.noshell) { try { SHELL.routes.rerolls = SHELL.routes.rerolls || '../rolls/index.html'; SHELL.mount({ page: 'rerolls', stage: st, fit: true, body: true, persist: !!opts.persist, title: 'ROLLS' }); host = SHELL.body; shellOn = true; } catch (e) { ERR.push('shell ' + e.message); } }
    if (!host) { host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:60px;width:1280px;height:584px;overflow:hidden'; st.appendChild(host); }
    cv = mk(W, H); cv.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:584px;image-rendering:pixelated;touch-action:none'; host.appendChild(cv); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    A = mk(AW, AH); aq = A.getContext('2d');
    /* MOCK: the demo player gets gems to roll with (state.js has 40) */ if (window.PLAYER && opts.gems !== undefined) { PLAYER.gems = opts.gems; if (PLAYER.changed) PLAYER.changed('gems'); }
    window.C276.setup(); CR = window.C276.M.filter(function (m) { return CPCT[m.id] !== undefined; }).map(function (m) { return { id: m.id, name: m.name, t: CT[m.rar], pct: CPCT[m.id], m: m }; }); POOL = { fruit: FR, crew: CR };
    V.me = PEOPLE.avatar(); if (opts.tab) S.tab = opts.tab === 'crew' ? 'crew' : 'fruit';
    bindGame(); bakeFruits(); bakeIcons(); bakeScene(); bakeFaces(); bind(); try { resumePending(); } catch (e) { ERR.push('resume ' + e.message); } requestAnimationFrame(frame); }

  window.PAGE_ROLLS = { open: open, FR: FR, T: T, test: {
    state: function () { var sh = V.show, st = sh ? stateAt(sh, sh.ts) : null; return { tab: S.tab, show: sh ? { tab: sh.tab, n: sh.n, R: sh.R, ts: Math.round(sh.ts), tR: sh.tR, seg: st.n, lvl: st.lvl, att: st.att, f: +st.f.toFixed(2), sel: sh.sel, ids: sh.res.map(function (r2) { return r2.it.id; }), ups: sh.ups } : null,
      luck: V.luck, fruit: M.fruit ? M.fruit.id : null, stars: M.fruit ? M.fruit.stars : 0, game: !!GP, spent: V.spent || null, tickets: { fruit: ticketsOf('fruit'), crew: ticketsOf('crew') }, store: M.store[0] ? M.store[0].id : null, free: { fruit: M.free.fruit, crew: M.free.crew }, pity: { fruit: M.pity.fruit, crew: M.pity.crew }, mates: JSON.parse(JSON.stringify(M.mates)), gems: window.PLAYER ? PLAYER.gems : null, pop: V.pop ? V.pop.id : null, said: V.said || null,
      odds: { fruit: FR.reduce(function (s, p) { return s + p.pct * 10; }, 0) / 10, crew: CR.reduce(function (s, p) { return s + p.pct * 10; }, 0) / 10 }, pending: GP && GP.rollsPending ? GP.rollsPending.ids.slice() : null, resumed: !!V.resumed, errors: ERR.concat(window.PEOPLE ? PEOPLE.errors : []) }; },
    rects: function () { var o = {}; V.hits.forEach(function (h) { o[h.id] = [h.x + h.w / 2, h.y + h.h / 2 + 60, h.w, h.h]; }); return o; },
    roll: function (tab, n, force) { S.tab = tab; return startRoll(tab, n, force); }, seek: function (ms) { if (V.show) { V.show.ts = ms; V.pause = true; } }, play: function () { V.pause = false; }, end: function () { V.pause = false; if (V.show) endShow(); },
    segs: function () { return V.show ? V.show.segs.map(function (s) { return [s.n, s.t0, s.d, s.L]; }) : null; }, set: function (o) { if (o.tab) setTab(o.tab); if (o.fruit) M.fruit = { id: o.fruit, stars: o.stars || 1 }; if (o.store !== undefined) M.store[0] = o.store ? { id: o.store, stars: 1 } : null; if (o.free !== undefined) { M.free.fruit = M.free.crew = o.free; } },
    get fast() { return fast; }, set fast(v) { fast = !!v; } } };
})();
