/* CREW + FRUIT CLIPS (brief 307-C, 2026-12-17, Opus 5.5 helper): 13 fight moves of their own, keys cf/<id>, registered with DJ.def('cf', id, build).
   5 FRUITS (the captain does the move): gulls, salt, undertow, lantern, moonfall.  8 CREW (the MATE does it from the crew spot x 46; the captain stands still):
   knox, vesper, nettle, fathom, kuroshio, marrow, barnaby, biscuit.
   Needs only what the fight page already loads: DJ (dojo/engine.js), BEATS (dojo/clips.js), PEOPLE/RIG (shared/people.js), the m1 enemies (m1_cast.js).
   The crew mates' rig records are copied from pages/crew/art/rigs.js and pushed onto RIG.CREW once (only ids not there yet), on the first build.
   Every clip: enemy 0 is the target, stands at x 142 (card fx 142), has a hit before its kill (SPLIT HIT form) and a kill (KILL form). No shouts, words, cut-ins,
   numbers-as-signs or camera; white hit fills are off (white: 0). Everything is drawn on the engine's 256 x 144 art grid in flat colours.
   Globals: window.CREWFRUIT = { keys, meta } only. Loading the file twice does nothing the second time. */
(function () {
  'use strict';
  if (window.CREWFRUIT || !window.DJ) return;
  var E = window.DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, rng = E.rng;
  var OUT = '#0A1226', FOD = 60, REG = 220, ELI = 300, SLOT = [142, 180, 218], MX = 46, PI = Math.PI;
  var RAR = { uncommon: { col: '#5CE06A', word: 'UNCOMMON', t: 2 }, rare: { col: '#4AA0FF', word: 'RARE', t: 3 }, epic: { col: '#B060FF', word: 'EPIC', t: 4 },
    legendary: { col: '#FFD23C', word: 'LEGENDARY', t: 5 }, mythical: { col: '#FF2E63', word: 'MYTHICAL', t: 6 } };
  /* the mates as engine figures (copied from pages/crew/art/rigs.js, 2026-12-17) */
  var RIGS = [
    { id: 'knox', build: 'chunk', skin: 'skin3', hair: ['crest', 'hred'], eyes: 'hteal', top: { k: 'straps', c: 'leather', band: 'brass' }, bottom: { c: 'navy', len: .6, sash: 'crimson', boots: ['bootbrown', .4, 'tan'] }, weapon: { fist: 'w_gauntlet', m: 'iron', g: 'iron', cls: 'fist' }, st: 'brawler', face: { e: 'keen', m: 'grin' } },
    { id: 'vesper', build: 'chunkS', skin: 'skin1', hair: ['bob', 'hblue'], eyes: 'hblue', top: { k: 'coat', c: 'navy', in: 'ivory', tails: 12, collar: 2, cuff: 'brass' }, bottom: { c: 'charcoal', len: 1, boots: ['black', .6, 'brass'] }, weapon: { k: 'stamp', s: 'spyglass' }, st: 'agent', face: { e: 'calm', m: 'line' } },
    { id: 'nettle', build: 'chunkK', skin: 'skin2', hair: ['buns', 'hteal'], eyes: 'hpink', top: { k: 'shirt', c: 'ivory', sl: 1, apron: 'sky' }, bottom: { c: 'plum', len: .5, boots: ['ivory', .5, 'coral'] }, weapon: { k: 'stamp', s: 'w_bottle' }, st: 'carry', face: { e: 'happy', m: 'smile' } },
    { id: 'fathom', build: 'chunkB', skin: 'skin4', hair: ['bald'], top: { k: 'coat', c: 'olive', in: 'charcoal', tails: 13, collar: 2, cuff: 'brass' }, bottom: { c: 'charcoal', len: 1, boots: ['iron', .6, 'brass'] }, weapon: null, st: 'agent', face: { e: 'mask', m: 'line' } },
    { id: 'kuroshio', build: 'chunk', skin: 'skin2', hair: ['long', 'hblack'], eyes: 'hblue', hat: { k: 'kasa', c: 'straw' }, top: { k: 'robe', c: 'indigo', trim: 'ivory', belt: 'rope' }, bottom: { c: 'charcoal', len: 1, baggy: 1.3 }, barefoot: 1, weapon: null, st: 'agent', face: { e: 'mean', m: 'line' } },
    { id: 'marrow', build: 'chunkS', skin: 'skin1', hair: ['mop', 'hblack'], eyes: 'hteal', top: { k: 'coat', c: 'charcoal', in: 'teal', tails: 11, collar: 2, cuff: 'teal' }, bottom: { c: 'black', len: 1, boots: ['black', .5, 'iron'] }, weapon: null, st: 'agent', face: { e: 'tired', m: 'line' } },
    { id: 'barnaby', build: 'chunkF', skin: 'skin3', hair: ['bald'], beard: ['full', 'hwhite'], hat: { k: 'bicorne', c: 'navy', trim: 'brass' }, top: { k: 'coat', c: 'wine', in: 'cream', tails: 12, collar: 2, cuff: 'brass' }, bottom: { c: 'charcoal', len: 1, boots: ['bootbrown', .5, 'brass'] }, weapon: { k: 'pole', len: 34, head: 'w_spear', h: 'wood', m: 'steel', g: 'brass', cls: 'thrust', hold: .45 }, st: 'carry', face: { e: 'shut', m: 'smile' } }
  ];
  function rigs() { var RG = window.RIG; if (!RG || !RG.CREW) return; RIGS.forEach(function (r) { if (!RG.CREW.some(function (x) { return x.id === r.id; })) RG.CREW.push(r); }); }
  function mate(id) { rigs(); return E.mateH(id); }
  if (!E.PAL.cfdusk) E.PAL.cfdusk = { sky: '#3A2A5A', sky2: '#5A3A66', sky3: '#9A5A62', sea: '#3A5A8A', seaL: '#FFC890', rail: '#4A2E1A', post: '#6B4428', railL: '#9A6A3C', under: '#5A3A22', deck: '#7A5030', deckL: '#8E6038', deckD: '#54341C', star: '#FFE8C0' };

  /* ------------------------------------------------------------ raster: a shape function on the art grid, rotated, 1-px #0A1226 outline */
  function raster(X, fn, cx, cy, ang, bb, noOut) {
    var c = Math.cos(ang || 0), s = Math.sin(ang || 0), l = bb[0], t = bb[1], r = bb[2], b = bb[3], pts = [[l, t], [r, t], [l, b], [r, b]], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(function (p) { var wx = cx + p[0] * c - p[1] * s, wy = cy + p[0] * s + p[1] * c; x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); y0 = Math.min(y0, wy); y1 = Math.max(y1, wy); });
    x0 = Math.max(-2, Math.floor(x0) - 2); x1 = Math.min(W + 2, Math.ceil(x1) + 2); y0 = Math.max(-2, Math.floor(y0) - 2); y1 = Math.min(H + 2, Math.ceil(y1) + 2); if (x1 < x0 || y1 < y0) return;
    function at(x, y) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy; return fn(dx * c + dy * s, -dx * s + dy * c); }
    var w = x1 - x0 + 1, h = y1 - y0 + 1, grid = new Array(w * h), i, j;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) grid[j * w + i] = at(x0 + i, y0 + j);
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var col = grid[j * w + i];
      if (col) { X.fillStyle = col; X.fillRect(x0 + i, y0 + j, 1, 1); }
      else if (!noOut && ((i > 0 && grid[j * w + i - 1]) || (i < w - 1 && grid[j * w + i + 1]) || (j > 0 && grid[(j - 1) * w + i]) || (j < h - 1 && grid[(j + 1) * w + i]))) { X.fillStyle = OUT; X.fillRect(x0 + i, y0 + j, 1, 1); } }
  }
  function hash(x, y) { var n = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263) | 0; n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) >>> 0) / 4294967296; }
  /* a tube along points [[x, y, r], ...]: outline pass, body pass, light pass (flat, on the grid) */
  function tube(X, pts, body, light, out) { var i; X.fillStyle = out || OUT; for (i = 0; i < pts.length; i++) disc(X, pts[i][0], pts[i][1], pts[i][2] + 1, 1);
    X.fillStyle = body; for (i = 0; i < pts.length; i++) disc(X, pts[i][0], pts[i][1], pts[i][2], 1);
    if (light) { X.fillStyle = light; for (i = 0; i < pts.length; i++) if (pts[i][2] >= 2) disc(X, pts[i][0] - 1, pts[i][1] - 1, pts[i][2] - 2, 1); } }
  function bez(p0, p1, p2, p3, u) { var v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }
  function rect(X, col, x, y, w, h) { X.fillStyle = col; X.fillRect(R(x), R(y), w, h); }
  function flatRings(X, x, y, rs, cols, sq) { for (var i = 0; i < rs.length; i++) { X.fillStyle = cols[i]; var r = rs[i]; for (var dy = -R(r * (sq || 1)); dy <= R(r * (sq || 1)); dy++) { var w = Math.floor(r * Math.sqrt(Math.max(0, 1 - Math.pow(dy / (r * (sq || 1)), 2)))); X.fillRect(R(x) - w, R(y) + dy, 2 * w + 1, 1); } } }

  /* ------------------------------------------------------------ the timeline: hero segments, mates, a crowd of the fight's enemies */
  function T(o) {
    var c = new Clip('cf', o.name), foes = [];
    o.crowd.forEach(function (q, i) { var f = new Foe(E.foeH(q[0]), SLOT[i], -300, 200); f.hp0 = q[1]; c.foes.push(f); foes.push(f); });
    var tt = { c: c, f: foes[0], foes: foes, segs: [], o: o, P: { bg: [], back: [], front: [], top: [], hud: [] } };
    tt.pose = function (g0, g1, fn) { tt.segs.push({ g0: g0, g1: g1, fn: typeof fn === 'function' ? fn : (function (p) { return function () { return p; }; })(fn) }); };
    tt.paint = function (layer, fn) { tt.P[layer].push(fn); };
    tt.mate = function (fn) { c.more.push(fn); };
    c.hero = function (g) { var p = null; for (var i = tt.segs.length - 1; i >= 0; i--) { var s = tt.segs[i]; if (g >= s.g0 && g < s.g1) { p = s.fn(g); break; } } if (!p) p = { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; if (!p.trail) p.trail = o.trail || COL.cyan; return p; };
    c.bg = function () { return 'cfdusk'; };
    return tt;
  }
  function hit(tt, f, g, o) { o = o || {}; if (o.white === undefined) o.white = 0; if (o.star === undefined) o.star = 8; if (o.kb === undefined) o.kb = 3; if (o.dmg && !o.size) o.size = 2; tt.c.hit(f, g, o); }
  function kill(tt, f, g, o) { o = o || {}; var d = o.death || 'star', big = o.big;
    var h = { dmg: o.dmg, size: o.size || (big ? 3 : 2), ncol: o.ncol || COL.pale, nshade: o.nshade || COL.gold, kb: o.kb || 0, stop: o.stop === undefined ? (big ? 140 : 80) : o.stop, shake: o.shake === undefined ? (big ? 6 : 3) : o.shake, dir: 'xy', star: o.star === undefined ? 12 : o.star, sparks: o.sparks === undefined ? 10 : o.sparks, sparkCols: o.sparkCols, col: o.col || COL.gold, kill: 1, launch: o.launch || [260, -420, 11], death: d, white: 0, num: o.num, numLife: o.numLife || 700 };
    tt.c.hit(f, g, h); if (f.death.hold === undefined) f.death.hold = h.stop || 60; if (o.tint) f.death.tint = o.tint; if (o.inPlace) f.death.inPlace = true;
    window.BEATS.deathFx(tt.c, f, g, d, { col: o.col || COL.pale }); }
  function fin(tt, dur, best) { var c = tt.c, P = tt.P; c.dur = dur; c.best = best; c.keys = [];
    c.paint = function (X, g, t, layer, ox, oy) { if (layer === 'bg') dress(X, ox, oy); (P[layer] || []).forEach(function (fn) { fn(X, g, t, ox, oy); }); };
    return c; }
  /* the lab's sky (the fight paints its own: this layer is keyed out there) */
  function dress(X, ox, oy) { X.save(); X.translate(ox, oy); X.fillStyle = '#FFB878'; for (var dy = -12; dy <= 0; dy++) { var w = Math.floor(Math.sqrt(144 - dy * dy)); X.fillRect(56 - w, 86 + dy, 2 * w + 1, 1); } X.fillStyle = '#FFD8A0'; X.fillRect(44, 84, 26, 1); X.fillRect(48, 81, 18, 1);
    X.fillStyle = '#2A1E44'; for (var x = 150; x < W + 14; x++) { var hh = R(5 + 4 * Math.sin((x - 150) * 0.05) + 2 * Math.sin(x * 0.17)); if (hh > 0) X.fillRect(x, 86 - hh, 1, hh); } X.restore(); }
  function idleP(g, x, h) { return { h: h, anim: 'idle', tick: Math.floor(g / 100) % 8, x: x }; }
  function parts(c, g, x, y, n, cols, o) { o = o || {}; c.fx.push({ type: 'parts', g0: g, x: x, y: y, n: n, seed: o.seed || (g * 3 + 7), spd: o.spd || [90, 240], ang: o.ang || [-3.0, -0.1], grav: o.grav === undefined ? 700 : o.grav, life: o.life || 520, cols: cols, size: o.size || 2, streak: o.streak }); }
  function ringFx(c, g, x, y, r1, col, col2, life, sq, th) { c.fx.push({ type: 'ring', g0: g, x: x, y: y, r0: 3, r1: r1, th: th || 4, col: col, col2: col2, life: life || 320, sq: sq || 1 }); }

  var LIST = [];
  function reg(id, meta, build) { meta.id = id; meta.key = 'cf/' + id; LIST.push(meta); E.def('cf', id, build); }

  /* ================================================================ FRUIT 1. GULLS (uncommon, t2): a swarm */
  var GULL = [['kk.......', '.gg......', '..gg.....', '...wwwwwy', '....www..'], ['.........', '.........', 'kggwwwwwy', '...wwww..', '.........'], ['.........', '...wwwwwy', '..gg.ww..', '.gg......', 'kk.......']], GCOL = { k: '#3A4660', g: '#B8C2D2', w: '#F4F4FA', y: '#FFB03C' };
  function gull(X, x, y, fr, left) { var m = GULL[fr], i, j; x = R(x) - 4; y = R(y) - 2;
    X.fillStyle = OUT; for (j = 0; j < 5; j++) for (i = 0; i < 9; i++) if (m[j][left ? 8 - i : i] !== '.') X.fillRect(x + i - 1, y + j - 1, 3, 3);
    for (j = 0; j < 5; j++) for (i = 0; i < 9; i++) { var ch = m[j][left ? 8 - i : i]; if (ch !== '.') { X.fillStyle = GCOL[ch]; X.fillRect(x + i, y + j, 1, 1); } }
    X.fillStyle = OUT; X.fillRect(x + (left ? 2 : 6), y + (fr === 2 ? 1 : fr === 1 ? 2 : 3), 1, 1); }
  reg('gulls', { name: 'GULLS', rarity: 'uncommon', slot: 'FRUIT', who: 'CAPTAIN', idea: 'A screaming cloud of gulls pours out of the sky, mobs the front enemy and carries him up out of sight.',
    nums: { dmg: '220', hits: '2 + LIFT', rech: '12 s', reach: 'ONE FOE' }, main: { box: [96, 20, 200, 120] } }, function () {
    var t = T({ name: 'GULLS', crowd: [['m1_swinger', REG], ['m1_powder', FOD], ['m1_keg', REG]], trail: '#C8F4FF' }), c = t.c, f = t.f;
    var LIFT0 = 760, KG = 880, NG = 30, ARR = 340, rr = rng(77), G = [];
    for (var i = 0; i < NG; i++) G.push({ d: 110 + i * 11, sx: -40 + rr() * 70, sy: -24 - rr() * 30, cx: 40 + rr() * 50, cy: -20 + rr() * 30, an: rr() * 6.28, rx: 10 + rr() * 18, ry: 6 + rr() * 16, sp: (rr() < 0.5 ? -1 : 1) * (0.007 + rr() * 0.007), ph: Math.floor(rr() * 4), ex: rr() });
    f.lift = function (g) { return g < LIFT0 ? 0 : -(g - LIFT0) * 0.04 - 150 * ei((g - LIFT0) / 900); };
    f.pose = function (g) { return g >= LIFT0 - 40 && g < KG ? { anim: 'hurt_air', tick: (Math.floor(g / 60) & 1) ? 0 : 2, keep: 1 } : null; };
    function orb(q, g) { var p = f.posAt(g), a = q.an + g * q.sp; return { x: p.x - 6 + Math.cos(a) * q.rx, y: p.y - 42 + Math.sin(a) * q.ry, dx: -Math.sin(a) * q.sp }; }
    function gp(q, i, g) { if (g < q.d) return null; var tA = q.d + ARR;
      if (g < tA) { var u = (g - q.d) / ARR, s = u * u * (3 - 2 * u), e = orb(q, tA), x = (1 - s) * (1 - s) * q.sx + 2 * s * (1 - s) * q.cx + s * s * e.x, y = (1 - s) * (1 - s) * q.sy + 2 * s * (1 - s) * q.cy + s * s * e.y; return { x: x, y: y, left: false }; }
      var lifted = f.posAt(1100).y < GY - 20, leave = lifted ? 1900 : 1120 + i * 4;
      if (g < leave) { var o2 = orb(q, g); return { x: o2.x, y: o2.y, left: o2.dx < 0 }; }
      var ol = orb(q, leave), a2 = g - leave; return { x: ol.x + a2 * (0.05 + 0.09 * q.ex), y: ol.y - a2 * (0.10 + 0.05 * q.ex), left: false }; }
    t.paint('front', function (X, g) { for (var i = 0; i < NG; i++) { var q = G[i], p = gp(q, i, g); if (!p || p.y < -6 || p.x > W + 6) continue; var fq = (Math.floor(g / 50) + q.ph) % 4; gull(X, p.x, p.y, fq === 3 ? 1 : fq, p.left); } });
    c.fx.push({ type: 'gather', g0: 0, x: HX + 12, y: GY - 40, r: 16, n: 8, seed: 5, life: 160, cols: ['#FFFFFF', '#C8F4FF'] });
    t.pose(0, 160, function (g) { return { anim: 'palm', tick: Math.min(2, Math.floor(g / 60)), x: HX, nw: 1 }; });
    t.pose(160, 1300, function (g) { var a = g - 160; return { anim: 'palm', tick: a < 60 ? 3 : a < 160 ? 4 : 5 + (Math.floor(a / 140) % 2), x: HX, nw: 1, sx: a < 50 ? 1.1 : 1, sy: a < 50 ? 0.93 : 1 }; });
    [600, 720].forEach(function (g, k) { hit(t, f, g, { dmg: [30, 40][k], kb: 2, stop: 40, shake: 2, star: 7, col: '#FFF4D8', sparks: 0, num: [-6 + k * 8, -4] }); parts(c, g, f.x - 6, GY - 44, 8, ['#F4F4FA', '#C8D0DC'], { spd: [40, 120], grav: 160, life: 700 }); });
    kill(t, f, KG, { dmg: 150, death: 'lab', inPlace: 1, stop: 90, shake: 4, star: 0, sparks: 0, col: '#F4F4FA', num: [0, -8] });
    parts(c, KG, f.x - 6, GY - 50, 16, ['#F4F4FA', '#C8D0DC', '#9AA6B8'], { spd: [60, 160], grav: 120, life: 900, ang: [-3.1, 0] });
    return fin(t, 1650, 1040);
  });

  /* ================================================================ FRUIT 2. SALT STATUES (rare, t3): a crust that turns them to salt */
  var SALT = 'tint:#D2C8B0:0.62';
  reg('salt', { name: 'SALT STATUES', rarity: 'rare', slot: 'FRUIT', who: 'CAPTAIN', idea: 'He slaps the deck: a salt crust races along the boards, climbs the front row, they set into salt statues and crumble.',
    nums: { dmg: '300', hits: '1', rech: '14 s', reach: 'FRONT ROW' }, main: { box: [120, 60, 200, 132] } }, function () {
    var t = T({ name: 'SALT STATUES', crowd: [['m1_swinger', REG], ['m1_powder', FOD], ['m1_hatch', REG]], trail: '#E8E2D4' }), c = t.c, fs = t.foes;
    var SL = 230, SPD = 0.36, X0 = HX + 12, CR = 1060, KG = 1180;
    function xc(g) { return g < SL ? X0 : Math.min(252, X0 + (g - SL) * SPD); }
    fs.forEach(function (f, i) { f.tr = SL + (f.x - 12 - X0) / SPD; f.top = i < 2 ? 1 : 0.42; f.end = i < 2 ? KG + i * 40 : KG + 40;
      f.pose = function (g) { if (g < f.tr || g >= f.end) return null; if (i === 2) return { anim: 'hit', tick: (Math.floor(g / 90) & 1) ? 1 : 2, keep: 1, dx: (Math.floor(g / 45) & 1) ? 1 : 0 }; return { anim: 'hit', tick: 1, keep: 1, dx: g > CR && g < f.end ? ((Math.floor(g / 33) & 1) ? 1 : -1) : 0 }; }; });
    function frac(f, g) { return f.top * eo(clamp((g - f.tr) / 360, 0, 1)); }
    t.paint('back', function (X, g) { var x1 = xc(g), x;   // the crust and its crystals
      for (x = X0; x < x1; x++) { var top = GY - 1 - (hash(x, 3) > 0.6 ? 1 : 0), lead = x1 - x < 4; rect(X, OUT, x, top - 1, 1, 1); rect(X, lead ? '#FFFFFF' : '#E8E2D4', x, top, 1, GY + 2 - top); rect(X, '#B8B0A0', x, GY + 2, 1, 2); }
      for (x = X0 + 3; x < x1; x += 6) { var h0 = hash(x, 9), ht = R((3 + h0 * 8) * eo(clamp((g - SL - (x - X0) / SPD) / 90, 0, 1))), bx = x + R(hash(x, 4) * 3); if (ht < 2) continue;
        for (var r = 0; r < ht; r++) { var hw = Math.max(0, R((1 - r / ht) * 2.6)); rect(X, OUT, bx - hw - 1, GY - 1 - r, 2 * hw + 3, 1); }
        rect(X, OUT, bx, GY - 2 - ht, 1, 1);
        for (r = 0; r < ht; r++) { var hw2 = Math.max(0, R((1 - r / ht) * 2.6)); rect(X, '#F2EEE4', bx - hw2, GY - 1 - r, hw2 + 1, 1); if (hw2 > 0) rect(X, '#B8B0A0', bx + 1, GY - 1 - r, hw2, 1); } } });
    t.paint('front', function (X, g) { fs.forEach(function (f, i) {   // the salt climbing each figure: the foe's own sprite, tinted, from the feet up
      if (g < f.tr || g >= f.end) return; if (f.death && g >= f.death.g) return; if (f.unkilled && g >= f.unkilled) return;
      var p = f.posAt(g), fp = f.pose(g), fr = frac(f, g), row = R(131 - 64 * fr); if (fr <= 0) return;
      E.fig(X, f.h, { anim: fp ? fp.anim : 'idle', tick: fp ? fp.tick : 0, x: p.x + (fp && fp.dx ? fp.dx : 0), y: p.y, flip: true, mode: SALT, clipY: [row, 150] });
      if (fr < f.top) for (var k = 0; k < 5; k++) rect(X, k & 1 ? '#FFFFFF' : '#E8E2D4', p.x - 16 + hash(k, f.x + Math.floor(g / 60)) * 22, GY - 66 + row - 2 - hash(k + 9, g >> 6) * 3, 2, 1);
      if (g > CR) for (var q = 0; q < 3; q++) if (hash(q, Math.floor(g / 80) + i * 5) < 0.5) rect(X, '#FFFFFF', p.x - 14 + hash(q + 3, Math.floor(g / 80)) * 18, GY - 60 + hash(q + 7, Math.floor(g / 80)) * 50, 1, 1); }); });
    t.paint('front', function (X, g) { [0, 1].forEach(function (i) { var f = fs[i]; if (!f.death || g < f.death.g) return; var a = g - f.death.g, h = R(8 * eo(Math.min(1, a / 400))), w = 13; if (h < 1) return;   // the salt pile left behind
      for (var r = 0; r < h; r++) { var hw = R(w * Math.sqrt(1 - r / (h + 1))); rect(X, OUT, f.x - 6 - hw - 1, GY + 1 - r, 2 * hw + 3, 1); } rect(X, OUT, f.x - 6, GY - h, 1, 1);
      for (r = 0; r < h; r++) { var hw2 = R(w * Math.sqrt(1 - r / (h + 1))); rect(X, '#E8E2D4', f.x - 6 - hw2, GY + 1 - r, 2 * hw2 + 1, 1); rect(X, '#B8B0A0', f.x - 6 + R(hw2 * 0.4), GY + 1 - r, R(hw2 * 0.6) + 1, 1); } rect(X, '#FFFFFF', f.x - 9, GY + 2 - h, 3, 1); }); });
    t.pose(0, 120, { anim: 'crouch', tick: 3, x: HX - 2, sx: 1.06, sy: 0.94, nw: 1 });
    t.pose(120, 420, function (g) { var a = g - 120; return { anim: 'downslash', tick: a < 50 ? 0 : a < 90 ? 2 : 3, x: HX + 4, nw: 1, sx: a > 90 && a < 140 ? 1.12 : 1, sy: a > 90 && a < 140 ? 0.9 : 1, trail: '#E8E2D4' }; });
    t.pose(CR - 90, CR + 260, function (g) { var a = g - CR + 90; return { anim: 'palm', tick: a < 90 ? 2 : a < 150 ? 3 : 4, x: HX + 2, nw: 1, trail: '#E8E2D4' }; });
    t.pose(CR + 260, 1e9, function (g) { return g > KG + 200 ? { anim: 'victory', tick: Math.min(5, Math.floor((g - KG - 200) / 70)), x: HX } : { anim: 'idle', tick: 0, x: HX }; });
    c.fx.push({ type: 'ring', g0: SL, x: X0, y: GY, r0: 4, r1: 30, th: 3, sq: 0.25, col: '#E8E2D4', col2: '#FFFFFF', life: 300 }); c.shakes.push({ g: SL, amp: 3, dur: 160, dir: 'x' });
    parts(c, SL, X0, GY - 2, 10, ['#FFFFFF', '#E8E2D4'], { spd: [60, 160], ang: [-2.6, -0.5] });
    fs.forEach(function (f, i) { hit(t, f, R(f.tr + 360), { dmg: [100, 60, 30][i], kb: 0, stop: i === 0 ? 50 : 0, shake: i === 0 ? 2 : 0, star: 0, sparks: 6, sparkCols: ['#FFFFFF', '#E8E2D4'], col: '#E8E2D4', num: [0, -8 - i * 6] }); });
    ringFx(c, CR, HX + 22, GY - 36, 14, '#FFFFFF', '#E8E2D4', 200);
    [0, 1].forEach(function (i) { var f = fs[i], g = KG + i * 40;
      kill(t, f, g, { dmg: 300, death: 'sink', tint: SALT, stop: i ? 40 : 120, shake: i ? 3 : 6, star: 0, sparks: 0, col: '#E8E2D4', num: [0, -14 - i * 10] });
      parts(c, g, f.x - 6, GY - 34, 26, ['#FFFFFF', '#E8E2D4', '#B8B0A0'], { spd: [70, 220], life: 640, ang: [-3.0, -0.1] }); parts(c, g + 60, f.x - 6, GY - 50, 14, ['#E8E2D4', '#B8B0A0', '#8A8478'], { spd: [30, 90], ang: [-2.2, -0.9], life: 560, size: 3, grav: 500 }); });
    hit(t, fs[2], KG + 40, { dmg: 60, kb: 6, stop: 0, shake: 0, star: 0, sparks: 10, sparkCols: ['#FFFFFF', '#E8E2D4'], num: [6, -18] });
    parts(c, KG + 40, fs[2].x - 6, GY - 12, 12, ['#FFFFFF', '#E8E2D4', '#B8B0A0'], { spd: [60, 170] });
    return fin(t, 1900, KG - 40);
  });

  /* ================================================================ FRUIT 3. UNDERTOW (epic, t4): the water drains to us and comes back as a fist */
  function fistFn(tm, L) { return function (x, y) { var part = 0;
      if (x >= -16 && x <= 18 && y >= -21 && y <= 21) { var qx = Math.max(Math.abs(x - 1) - 11, 0), qy = Math.max(Math.abs(y) - 15, 0); if (qx * qx + qy * qy <= 36) part = 1; }
      for (var k = 0; k < 4 && !part; k++) { var ky = -15 + k * 10, dx = x - 16, dy = y - ky; if (dx * dx + dy * dy <= 27) part = 2; }
      if (!part && x <= -10 && x >= -L && Math.abs(y - 2) <= 12 + Math.max(0, (-x - 30) * 0.04)) part = 3;
      if (!part) return null;
      if (part === 1 && y >= 3 && y <= 5 && x >= -12 && x <= 9) return '#1B4E8A';
      if (part !== 3 && x > 6 && (Math.abs(y + 10) < 0.8 || Math.abs(y) < 0.8 || Math.abs(y - 10) < 0.8)) return '#1F7AAA';
      var topY = part === 3 ? 2 - 12 - Math.max(0, (-x - 30) * 0.04) : -21;
      if (y < topY + 3) return hash(Math.floor((x + tm * 0.12) / 3), 1) < 0.5 ? '#E8FFF9' : '#9FE8FF';
      if (y > 12) return '#1B4E8A';
      var band = Math.sin(x * 0.22 - y * 0.12 + tm * 0.03); return band > 0.6 ? '#5FD4FF' : band < -0.5 ? '#1F7AAA' : '#2FA4C8'; }; }
  reg('undertow', { name: 'UNDERTOW', rarity: 'epic', slot: 'FRUIT', who: 'CAPTAIN', idea: 'The water drains off their deck toward us, piles up behind the captain and comes back as a giant fist that punches the row off the ship.',
    nums: { dmg: '450', hits: '2', rech: '16 s', reach: 'ALL' }, main: { box: [110, 50, 250, 110] } }, function () {
    var t = T({ name: 'UNDERTOW', crowd: [['m1_flounder', FOD], ['m1_gunner', REG], ['m1_brawler', REG]], trail: '#5FD4FF' }), c = t.c, fs = t.foes;
    var DR = 150, DRAG = 380, SW0 = 640, PULL = 880, PUNCH = 960, PEND = 1160, BURST = 1240, FY = 78;
    function fist(g) { if (g < SW0) return null;
      if (g < PULL) { var u = eo((g - SW0) / (PULL - SW0)); return { x: 22, y: lerp(136, FY - 6, u), a: -PI / 2, L: 70 }; }
      if (g < PUNCH) { var v = (g - PULL) / (PUNCH - PULL); return { x: lerp(22, 12, eo(v)), y: lerp(FY - 6, FY, v), a: lerp(-PI / 2, 0, eo(Math.min(1, v * 1.6))), L: 70 }; }
      var w = clamp((g - PUNCH) / (PEND - PUNCH), 0, 1), x = lerp(12, 300, Math.pow(w, 0.75)); return { x: x, y: FY, a: 0, L: x + 70 }; }
    var CT = fs.map(function (f) { for (var g = PUNCH; g < PEND; g++) if (fist(g).x + 20 >= f.x - 14) return g; return PEND; });
    function drawFist(X, g, clipL) { var fp = fist(g); if (!fp || g > BURST + 260) return; var fn = fistFn(g, fp.L);
      var cy = fp.y; if (g > BURST) { var lv = ei((g - BURST) / 260), sq = Math.max(0.08, 1 - lv), f0 = fn; cy = lerp(fp.y, GY - 2, lv); fn = function (x, y) { return Math.abs(y / sq) > 24 ? null : f0(x, y / sq); }; }
      X.save(); if (clipL) { X.beginPath(); X.rect(clipL, 0, W, H); X.clip(); }
      raster(X, fn, fp.x, cy, fp.a, [-fp.L - 2, -24, 24, 24]); X.restore(); }
    t.paint('back', function (X, g) {   // the drain: a sheet of water runs off their deck toward us; then the swell behind the captain
      if (g >= DR && g < PUNCH + 100) { var u = clamp((g - DR) / 200, 0, 1), xr = W, xl = lerp(W, 0, u), fade = g > PULL ? 1 - (g - PULL) / 180 : 1;
        if (fade > 0) for (var x = R(xl); x < xr; x++) { rect(X, '#1F7AAA', x, GY - 2, 1, 3); if (((x + Math.floor(g * 0.25)) % 11) < 4) rect(X, '#9FE8FF', x, GY - 2, 1, 1); if (((x * 7 + Math.floor(g * 0.4)) % 23) < 2) rect(X, '#E8FFF9', x, GY - 3, 2, 1); } }
      if (g >= DR + 200 && g < PUNCH + 120) { var hm = g < PULL ? 46 * eo((g - DR - 200) / (PULL - DR - 200)) : 46 * (1 - clamp((g - PUNCH) / 120, 0, 1));
        for (var mx = 0; mx < 70; mx++) { var hh = R(hm * Math.max(0, 1 - Math.pow((mx - 26) / 44, 2))); if (hh < 1) continue; rect(X, OUT, mx, GY - hh - 1, 1, 1); rect(X, '#1F7AAA', mx, GY - hh, 1, hh); rect(X, '#2FA4C8', mx, GY - hh, 1, Math.min(hh, R(hh * 0.45))); rect(X, (mx + Math.floor(g / 50)) % 5 < 2 ? '#E8FFF9' : '#9FE8FF', mx, GY - hh, 1, 2); } }
      drawFist(X, g); });
    t.paint('front', function (X, g) { if (g >= PUNCH) drawFist(X, g, 114); });
    c.dim = function (g) { return g < SW0 ? 0 : g < BURST ? 0.32 * clamp((g - SW0) / 160, 0, 1) : 0.32 * (1 - clamp((g - BURST) / 300, 0, 1)); };
    fs.forEach(function (f, i) { var dg = DRAG + i * 30;
      hit(t, f, dg, { dmg: i === 0 ? 60 : 0, kb: -7, stop: 0, shake: i === 0 ? 2 : 0, star: 0, sparks: 0, num: [0, -6] }); parts(c, dg, f.x - 4, GY - 2, 8, ['#E8FFF9', '#9FE8FF', '#2FA4C8'], { spd: [40, 120], ang: [-2.8, -1.6], life: 380 });
      f.pose = function (g) { return g >= dg && g < PUNCH ? { anim: 'hit', tick: (Math.floor((g + i * 40) / 110) & 1) ? 1 : 2, keep: 1, dx: (Math.floor(g / 55) & 1) ? -1 : 0 } : null; };
      if (i === 0) kill(t, f, CT[0], { dmg: 450, death: 'launch', launch: [420, -460, 12], stop: 140, shake: 9, big: 1, col: '#9FE8FF', ncol: COL.pale, nshade: '#2FA4C8', num: [-8, -10] });
      else kill(t, f, CT[i], { dmg: 450, death: 'launch', launch: [460 + i * 40, -360 - i * 80, 14], stop: 0, shake: 2, col: '#9FE8FF', num: [0, -10 - i * 8] });
      parts(c, CT[i], f.x - 14, FY, 14, ['#E8FFF9', '#9FE8FF', '#5FD4FF', '#2FA4C8'], { spd: [120, 300], ang: [-1.6, 0.6], life: 520 }); });
    parts(c, BURST, 230, FY, 46, ['#E8FFF9', '#9FE8FF', '#5FD4FF', '#2FA4C8'], { spd: [120, 340], ang: [-3.1, 0], life: 800, grav: 600, seed: 44 });
    parts(c, BURST + 80, 150, -6, 40, ['#9FE8FF', '#5FD4FF'], { spd: [20, 60], ang: [1.2, 2.0], life: 700, grav: 500, seed: 45, size: 1 });
    c.fx.push({ type: 'floor', g0: BURST, x: 176, y: GY + 3, r: 80, col: '#2FA4C8', life: 900, lv: 1 });
    c.shakes.push({ g: PUNCH, amp: 5, dur: 260, dir: 'x' });
    c.fx.push({ type: 'speed', g0: PUNCH, x0: 0, x1: W, y0: FY - 30, y1: FY + 30, n: 12, seed: 6, life: 260, col: '#E8FFF9' });
    t.pose(0, DR, function (g) { return { anim: 'palm', tick: Math.min(2, Math.floor(g / 50)), x: HX, nw: 1, trail: '#5FD4FF' }; });
    t.pose(DR, SW0 + 120, function (g) { return { anim: 'palm', tick: 5 + (Math.floor(g / 160) & 1), x: HX - 1, nw: 1, trail: '#5FD4FF' }; });
    t.pose(SW0 + 120, PUNCH, { anim: 'crouch', tick: 0, x: HX - 3, nw: 1, sx: 1.06, sy: 0.94, trail: '#5FD4FF' });
    t.pose(PUNCH, 1e9, function (g) { var a = g - PUNCH; return a > 520 ? { anim: 'victory', tick: Math.min(5, Math.floor((a - 520) / 70)), x: HX } : { anim: 'palm', tick: a < 60 ? 3 : 4, x: HX + 4, nw: 1, sx: a < 60 ? 1.12 : 1, sy: a < 60 ? 0.92 : 1, trail: '#5FD4FF' }; });
    return fin(t, 2050, CT[0] + 20);
  });

  /* ================================================================ FRUIT 4. LANTERN (legendary, t5): one light, they all walk into the jaws */
  function upperJaw(x, y) {   // teeth line at y = 0, the head above; front at x = 0
    if (y > 0) { if (y > 13) return null; var k = Math.floor((x - 2) / 9), tx = x - 2 - k * 9, big = k === 0 || k === 6, tl = big ? 13 : 8; if (k < 0 || k > 15 || tx > 7) return null; var hw = 3.5 * (1 - y / tl); if (Math.abs(tx - 3.5) > hw || y > tl) return null; return tx < 3 ? '#F2EAD2' : '#B8A88A'; }
    var uy = Math.min(1, -y / 100), fr = uy * uy * 52; if (x < fr || y < -150 || x > 172) return null;
    if (y > -3) return '#7A1E30';
    var ex = 44, ey = -42, d = Math.hypot(x - ex, (y - ey) * 1.15);
    if (d < 11) { if (d > 9.6) return OUT; if (Math.abs(x - ex) < 1.2 && d < 8) return OUT; if (d < 3.4 && x < ex - 1 && y < ey - 1) return '#FFF6C8'; return d < 6.5 ? '#FFD23C' : '#C98A1C'; }
    if (d < 14 && y < ey - 4) return '#3A4A6A';
    if (y > -22 && y < -19 && (Math.floor(x) % 11) < 2 && x > 62) return '#19D3C5';
    if (x - fr < 3) return y > -30 ? '#7A5A20' : '#2A3A5A';
    if (y > -8) return '#24304E';
    return y < -60 ? '#101830' : '#141C34'; }
  function lowerJaw(x, y) {   // teeth line at y = 0, the jaw below; the chin juts forward
    if (y < 0) { if (y < -11) return null; var k = Math.floor((x + 2) / 9), tx = x + 2 - k * 9, big = k === 1 || k === 5, tl = big ? 11 : 7, yy = -y; if (k < 0 || k > 15 || tx > 7) return null; var hw = 3.5 * (1 - yy / tl); if (Math.abs(tx - 3.5) > hw || yy > tl) return null; return tx < 3 ? '#F2EAD2' : '#B8A88A'; }
    var fr = -5 + Math.max(0, (y - 14) * 0.5); if (x < fr || y > 96 || x > 170) return null;
    if (y < 3) return '#7A1E30';
    if (x - fr < 3) return y < 20 ? '#7A5A20' : '#2A3A5A';
    if (y < 7) return '#24304E';
    return '#0F1628'; }
  reg('lantern', { name: 'LANTERN', rarity: 'legendary', slot: 'FRUIT', who: 'CAPTAIN', idea: 'The sky goes dark, one angler\'s light hangs in front of them, they shuffle into it and giant jaws close on the whole row.',
    nums: { dmg: '650', hits: '1 + BITE', rech: '20 s', reach: 'ALL' }, main: { box: [110, 30, 256, 140] } }, function () {
    var t = T({ name: 'LANTERN', crowd: [['m1_gunner', REG], ['m1_hatch', REG], ['m1_chief', ELI]], trail: '#FFD23C' }), c = t.c, fs = t.foes, f0 = fs[0];
    var LON = 260, ZAP = 1260, J0 = 1300, SNAP = 1500, SINK = 1900, MXJ = 112, LX = 118, LY = 54;
    function jaws(g) { if (g < J0) return null; var u = ei(clamp((g - J0) / (SNAP - J0), 0, 1)), up = lerp(-14, GY - 36, u), lo = lerp(H + 14, GY - 36, u);
      if (g >= SNAP) { var a = g - SNAP, ch = a < 360 ? R(Math.sin(a / 60) * 1.5) : 0; up += ch; lo -= ch;
        if (f0.unkilled && g >= f0.unkilled + 160) { var o = eo(clamp((g - f0.unkilled - 160) / 320, 0, 1)); up = lerp(GY - 36, -110, o); lo = lerp(GY - 36, H + 110, o); }
        else if (g >= SINK) { var s = ei(clamp((g - SINK) / 420, 0, 1)) * 280; up += s; lo += s; } }
      return { up: up, lo: lo }; }
    function lure(g) { if (g < LON - 120) return null; var j = jaws(g), y = LY + Math.sin(g / 140) * 1.5; if (j && (j.up - 12 < y || g >= SNAP)) y = j.up - 12; var lit = g < SNAP ? 1 : 0; return { x: LX, y: y, lit: lit, on: clamp((g - LON + 120) / 160, 0, 1) }; }
    c.dim = function (g) { return g < 40 ? 0 : g < 360 ? 0.62 * (g - 40) / 320 : g < 2150 ? 0.62 : 0.62 * (1 - clamp((g - 2150) / 350, 0, 1)); };
    t.paint('back', function (X, g) { var L = lure(g); if (!L || !L.lit) return; var p = 1 + (Math.floor(g / 120) & 1);   // the light pool (flat rings)
      flatRings(X, L.x, L.y, [32 + p, 20 + p, 11], ['#2A2216', '#3E3018', '#6A4E1E']); flatRings(X, L.x + 30, GY + 2, [46, 30], ['#3A2C18', '#5A4420'], 0.12); });
    t.paint('front', function (X, g) { var L = lure(g); if (!L) return; var top = jaws(g), sy = top ? top.up - 64 : -40, mxx = 150;   // the stalk and the lure
      var pts = []; for (var i = 0; i <= 20; i++) { var u = i / 20, b = bez([mxx, sy], [mxx - 6, sy + 30], [L.x + 22, L.y - 30], [L.x, L.y - 5], u); pts.push([b[0], b[1], 1]); } tube(X, pts, '#2A3A5A', null);
      var r = R(4 * L.on); if (r < 1) return; if (L.lit) { X.fillStyle = OUT; disc(X, L.x, L.y, r + 1, 1); X.fillStyle = '#FFD23C'; disc(X, L.x, L.y, r, 1); X.fillStyle = '#FFF6C8'; disc(X, L.x - 1, L.y - 1, Math.max(1, r - 2), 1); rect(X, '#FFFFFF', L.x - 1, L.y - 2, 1, 1); }
      else { X.fillStyle = OUT; disc(X, L.x, L.y, r + 1, 1); X.fillStyle = '#5A3A18'; disc(X, L.x, L.y, r, 1); } });
    t.paint('front', function (X, g) { if (g < 420 || g > SNAP) return; fs.forEach(function (f, i) { var p = f.posAt(g), dx = f.pose(g) ? f.pose(g).dx || 0 : 0;   // hypnotised: gold motes circle each head
      for (var k = 0; k < 3; k++) { var a = g * 0.008 + k * 2.09 + i; rect(X, k & 1 ? '#FFD23C' : '#FFF6C8', p.x - 6 + dx + Math.cos(a) * 7, GY - 66 + Math.sin(a) * 2, 2, 2); } }); });
    t.paint('front', function (X, g) { var j = jaws(g); if (!j) return; raster(X, lowerJaw, MXJ, j.lo, 0, [-8, -12, 172, 100]); raster(X, upperJaw, MXJ, j.up, 0, [-2, -152, 174, 14]); });
    fs.forEach(function (f, i) { f.pose = function (g) { if (g < 420) return null; var w = clamp((g - 420) / 840, 0, 1), dx = -R(12 * eo(w)) - i * 2; if (g < ZAP) return { anim: 'walkin', tick: Math.floor(g / 130) & 3, keep: 1, dx: dx }; return { anim: 'hit', tick: 1, keep: 1, dx: dx }; };
      hit(t, f, ZAP + i * 20, { dmg: i === 0 ? 100 : 0, kb: 0, stop: i === 0 ? 60 : 0, shake: 0, star: 0, sparks: 0, num: [0, -6] });
      kill(t, f, SNAP + i * 25, { dmg: 650, death: 'sink', stop: i === 0 ? 200 : 0, shake: i === 0 ? 11 : 0, big: i === 0, star: 0, sparks: 0, col: '#FFD23C', ncol: COL.gold, nshade: COL.orange, num: [0, -40 - i * 8] }); });
    c.fx.push({ type: 'glint', g0: ZAP, x: LX, y: LY, s: 12, life: 200, col: '#FFF6C8' }); ringFx(c, ZAP, LX, LY, 26, '#FFD23C', '#FFF6C8', 260);
    c.fx.push({ type: 'debris', g0: SNAP, x: 186, y: GY - 6, n: 22, seed: 8, spd: [140, 300], ang: [-3.0, -0.15], grav: 900, life: 700, cols: [COL.wood, COL.woodL, '#F2EAD2'], size: 2 });
    c.shakes.push({ g: SINK, amp: 3, dur: 400, dir: 'y' });
    t.pose(0, LON + 200, function (g) { return { anim: 'palm', tick: Math.min(2, Math.floor(g / 70)), x: HX, nw: 1, trail: '#FFD23C' }; });
    t.pose(LON + 200, SNAP + 300, function (g) { return { anim: 'cast', tick: 3, x: HX, nw: 1, trail: '#FFD23C' }; });
    t.pose(SNAP + 300, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - SNAP - 300) / 70)), x: HX }; });
    return fin(t, 2560, SNAP + 10);
  });

  /* ================================================================ FRUIT 5. MOONFALL (mythical, t6): the moon, hooked and dragged down */
  var CRAT = [[-0.32, -0.22, 0.17], [0.26, 0.12, 0.22], [-0.1, 0.46, 0.13], [0.42, -0.4, 0.1], [-0.52, 0.28, 0.1], [0.05, -0.55, 0.09]];
  function moonFn(r, crack) { return function (x, y) { var d2 = x * x + y * y; if (d2 > r * r) return null; var ux = x / r, uy = y / r;
      if (crack > 0) for (var k = 0; k < 4; k++) { var an = k * 1.7 + 0.4, cx = Math.cos(an), cy = Math.sin(an), along = ux * cx + uy * cy, perp = Math.abs(-ux * cy + uy * cx + Math.sin(along * 9 + k) * 0.05); if (along > 0 && along < crack && perp * r < 1.6 + (1 - along) * 0.8) return perp * r < 0.7 ? '#FFC0D0' : '#FF2E63'; }
      for (var i = 0; i < CRAT.length; i++) { var q = CRAT[i], dx = ux - q[0], dy = uy - q[1], dd = Math.sqrt(dx * dx + dy * dy); if (dd < q[2]) return dd > q[2] * 0.72 && dx + dy < 0 ? '#C8B896' : dd > q[2] * 0.72 ? '#FFF4D8' : '#B8A684'; }
      if (ux * 0.7 + uy * 0.7 > 0.55) return '#9A8A6C';
      var l = (ux + 0.35) * (ux + 0.35) + (uy + 0.35) * (uy + 0.35); return l < 0.45 ? '#FFF4D8' : l < 1.1 ? '#E8DCC0' : '#C8B896'; }; }
  function rockFn(s, seed, r0) { return function (x, y) { var a = Math.atan2(y, x), d = Math.sqrt(x * x + y * y), rr = s * (0.72 + 0.18 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + seed * 2)); if (d > rr) return null;
      if (x + y > rr * 0.6) return '#9A8A6C'; if (hash(Math.floor((x + 40) / 4) + seed, Math.floor((y + 40) / 4)) < 0.12) return '#B8A684'; return x + y < -rr * 0.4 ? '#FFF4D8' : '#E8DCC0'; }; }
  reg('moonfall', { name: 'MOONFALL', rarity: 'mythical', slot: 'FRUIT', who: 'CAPTAIN', idea: 'He hooks the moon with a chain, drags it down in two pulls and drops it on their deck; it bursts into rocks.',
    nums: { dmg: '740', hits: '1 + MOON', rech: '22 s', reach: 'ALL' }, main: { box: [100, 0, 256, 144] } }, function () {
    var t = T({ name: 'MOONFALL', crowd: [['m1_keg', REG], ['m1_brawler', REG], ['m1_chief', ELI]], trail: '#FF2E63' }), c = t.c, fs = t.foes;
    var THR = 140, HOOK = 400, Y1 = 560, Y2 = 800, REL = 1060, IMP = 1520, HAND = [HX + 8, GY - 44];
    function moon(g) { var r, x, y;
      if (g < HOOK) { r = 10; x = 204; y = 22; }
      else if (g < Y2 - 80) { var u = eo(clamp((g - Y1) / 160, 0, 1)); r = lerp(10, 22, u); x = lerp(204, 200, u); y = lerp(22, 20, u); }
      else if (g < REL) { var v = eo(clamp((g - Y2) / 160, 0, 1)); r = lerp(22, 38, v); x = lerp(200, 196, v); y = lerp(20, 16, v); if (g > Y2 + 160) { x += (Math.floor(g / 40) & 1); } }
      else { var w = clamp((g - REL) / (IMP - REL), 0, 1); r = lerp(38, 84, ei(w)); x = 196; y = lerp(16, GY - 36, ei(w)); }
      return { x: x, y: y, r: r, crack: g < Y2 ? 0 : clamp((g - Y2) / 600, 0, 0.95) }; }
    function drawMoon(X, g) { if (g > IMP) return; var m = moon(g); X.fillStyle = '#8A1038'; E.ring(X, m.x, m.y, m.r + 4, 2, 1, 1); X.fillStyle = '#FF2E63'; E.ring(X, m.x, m.y, m.r + 2, 1, 1, 1);
      raster(X, moonFn(m.r, m.crack), m.x, m.y, 0, [-m.r - 1, -m.r - 1, m.r + 1, m.r + 1]); }
    c.dim = function (g) { return g < IMP + 700 ? 0.55 * clamp(g / 300, 0, 1) : 0.55 * (1 - clamp((g - IMP - 700) / 500, 0, 1)); };
    t.paint('back', function (X, g) { if (g < REL + 300) drawMoon(X, g);
      if (g > REL && g < IMP + 60) { var w = clamp((g - REL) / (IMP - REL), 0, 1), hw = R(lerp(8, 120, ei(w))); flatRings(X, 196, GY + 1, [hw, R(hw * 0.6)], ['#2A1A2E', '#1A1020'], 0.06); } });
    t.paint('front', function (X, g) { if (g >= REL + 300) drawMoon(X, g);
      if (g < THR || g > IMP) return; var m = moon(g), hx = m.x - m.r * 0.64, hy = m.y + m.r * 0.72, tip;   // the chain
      if (g < HOOK) { var u = eo((g - THR) / (HOOK - THR)); tip = [lerp(HAND[0], hx, u), lerp(HAND[1], hy, u)]; } else tip = [hx, hy];
      var n = Math.max(2, Math.floor(Math.hypot(tip[0] - HAND[0], tip[1] - HAND[1]) / 3)), sag = g < HOOK ? 0 : g < REL ? 2 : 0;
      for (var i = 0; i <= n; i++) { var q = i / n, x = lerp(HAND[0], tip[0], q), y = lerp(HAND[1], tip[1], q) + Math.sin(PI * q) * sag; rect(X, OUT, x - 2, y - 2, 4, 4); rect(X, i & 1 ? '#6E7C92' : '#C8D0DC', x - 1, y - 1, i & 1 ? 2 : 2, 2); }
      raster(X, function (x, y) { if (Math.abs(x) <= 1 && y >= -5 && y <= 2) return '#C8D0DC'; var d = Math.hypot(x, y - 1); if (y >= 0 && d >= 3 && d <= 4.6) return '#9AA6B8'; return null; }, tip[0], tip[1], 0.6, [-6, -6, 6, 6]); });
    t.paint('front', function (X, g) { if (g <= IMP) return; var a = g - IMP; if (a > 1300) return; var rr = rng(91);   // the moon bursts into rocks
      for (var k = 0; k < 14; k++) { var an = -PI + 0.05 + k / 13 * (PI - 0.1) + (rr() - 0.5) * 0.3, d0 = 20 + rr() * 44, sp = 0.12 + rr() * 0.2, s = 12 + rr() * 16, x = 196 + Math.cos(an) * (d0 + sp * a), y = (GY - 36) + Math.sin(an) * d0 * 0.8 - (0.2 + rr() * 0.2) * a + 0.0007 * a * a;
        if (y > H + 30 || x < -30 || x > W + 30) continue; raster(X, rockFn(s, k * 1.3, 0), x, y, a * (rr() - 0.5) * 0.01, [-s - 1, -s - 1, s + 1, s + 1]); } });
    t.paint('front', function (X, g) { if (g < IMP) return; var a = g - IMP, rr = rng(5); for (var k = 0; k < 40; k++) { var x = rr() * W, y0 = rr() * 60 - 20, y = y0 + a * (0.03 + rr() * 0.04); if (a > 1200 || y > GY) continue; rect(X, k % 3 ? '#FFC0D0' : '#FFF4D8', x + Math.sin(a / 200 + k) * 3, y, k % 4 ? 1 : 2, k % 4 ? 1 : 2); } });
    fs.forEach(function (f, i) { f.lift = function (g) { return g < IMP - 420 || g >= IMP ? 0 : -R(7 * eo((g - IMP + 420) / 300)); };
      f.pose = function (g) { return g >= IMP - 420 && g < IMP ? { anim: 'hurt_air', tick: (Math.floor((g + i * 30) / 70) & 1) ? 0 : 2, keep: 1 } : g >= REL - 200 && g < IMP ? { anim: 'hit', tick: 1, keep: 1 } : null; };
      hit(t, f, IMP - 360 + i * 30, { dmg: i === 0 ? 120 : 0, kb: 0, stop: 0, shake: 0, star: 0, sparks: 6, sparkCols: ['#FFC0D0', '#FF2E63'], num: [0, -16] });
      kill(t, f, IMP + i * 30, { dmg: 740, death: 'star', launch: [[-30, -640, 16], [120, -620, -14], [260, -560, 18]][i], stop: i === 0 ? 200 : 0, shake: i === 0 ? 14 : 0, big: i === 0, size: i === 0 ? 4 : 3, star: 0, col: '#FF2E63', ncol: COL.pale, nshade: '#FF2E63', num: [0, -20 - i * 10], numLife: 1000 }); });
    c.slow(IMP - 120, 120, 0.4);
    c.flashes.push({ g0: IMP, dur: 34, kind: 'invert', col: '#FFC0D0' });
    ringFx(c, IMP, 196, GY - 20, 150, '#FF2E63', '#FFC0D0', 520, 0.5, 6); ringFx(c, IMP + 60, 196, GY, 170, '#E8DCC0', null, 600, 0.18, 5);
    c.fx.push({ type: 'debris', g0: IMP, x: 196, y: GY - 6, n: 30, seed: 3, spd: [160, 360], ang: [-3.0, -0.15], grav: 900, life: 800, cols: [COL.wood, COL.woodL, '#E8DCC0', '#9A8A6C'], size: 2 });
    c.fx.push({ type: 'crack', g0: IMP, x: 196, r: 70, n: 9, seed: 5, life: 1300, glow: '#FF2E63' });
    c.shakes.push({ g: Y1, amp: 3, dur: 160, dir: 'y' }); c.shakes.push({ g: Y2, amp: 5, dur: 200, dir: 'y' });
    t.pose(0, THR, { anim: 'crouch', tick: 3, x: HX - 2, sx: 1.06, sy: 0.94, nw: 1 });
    t.pose(THR, HOOK, function (g) { return { anim: 'flurry_a', tick: g < THR + 60 ? 0 : 1, x: HX + 2, nw: 1, smear: g < THR + 40 ? 1 : 0, smearCol: '#C8D0DC', trail: '#FF2E63' }; });
    t.pose(HOOK, REL, function (g) { var y1 = g >= Y1 - 40 && g < Y1 + 120, y2 = g >= Y2 - 40 && g < Y2 + 140; return { anim: 'crouch', tick: 0, x: HX - (y1 || y2 ? 5 : 2), nw: 1, sx: y1 || y2 ? 1.1 : 1.03, sy: y1 || y2 ? 0.9 : 0.97 }; });
    t.pose(REL, 1e9, function (g) { var a = g - REL; return a < IMP - REL + 200 ? { anim: 'palm', tick: 6, x: HX, nw: 1, trail: '#FF2E63' } : { anim: 'victory', tick: Math.min(5, Math.floor((a - IMP + REL - 200) / 70)), x: HX }; });
    return fin(t, 2650, IMP - 40);
  });

  /* ================================================================ CREW helpers: a mate on our deck (x 46), props drawn on the grid */
  function M(tt, h, trail, fn) { tt.mate(function (g) { var p = fn(g); if (!p) return null; if (!p.h) p.h = h; if (!p.trail) p.trail = trail; return p; }); }
  function anchorFn(sc, c1, c2, c3) { return function (x, y) { x /= sc; y /= sc; var d = Math.hypot(x, y - 1);
      if (Math.hypot(x, y + 15) <= 3.6 && Math.hypot(x, y + 15) >= 1.6) return c2;
      if (Math.abs(x) <= 1.6 && y >= -12 && y <= 10) return x < 0 ? c1 : c3;
      if (Math.abs(x) <= 8 && y >= -10 && y <= -8) return c2;
      if (y >= 2 && d >= 9 && d <= 12.4) return y > 8 ? c3 : c2;
      if (Math.abs(Math.abs(x) - 11) <= 2.8 && y >= -2 && y <= 3 && (y + 2) >= Math.abs(Math.abs(x) - 11) * 1.2) return c1;
      return null; }; }
  function cross(X, x, y, c1, c2) { x = R(x); y = R(y); rect(X, OUT, x - 1, y - 3, 3, 7); rect(X, OUT, x - 3, y - 1, 7, 3); rect(X, c1, x, y - 2, 1, 5); rect(X, c1, x - 2, y, 5, 1); rect(X, c2, x, y, 1, 1); }

  /* ================================================================ CREW 1. KNOX: ANCHOR UPPERCUT (rare): the front enemy launched straight up */
  reg('knox', { name: 'ANCHOR UPPERCUT', rarity: 'rare', slot: 'CREW', who: 'KNOX', idea: 'Knox charges under the front enemy and uppercuts him straight up with a ghost anchor; he crashes back down.',
    nums: { dmg: '260', hits: '1 + LANDING', rech: '9 s', reach: 'FRONT' }, main: { box: [100, 10, 170, 130] } }, function () {
    var t = T({ name: 'ANCHOR UPPERCUT', crowd: [['m1_keg', REG], ['m1_brawler', REG], ['m1_gunner', REG]] }), c = t.c, fs = t.foes, f = t.f, kh = mate('knox'), TR = '#FF8A2C';
    var CR0 = 80, DASH = 210, ARR = 330, UP = 440, APEX = 740, LAND = 1040, BACK = 1240, KXP = 118;
    M(t, kh, TR, function (g) {
      if (g < CR0) return idleP(g, MX);
      if (g < DASH) return { anim: 'crouch', tick: 3, x: MX - 2, sx: 1.08, sy: 0.92 };
      if (g < ARR) return { anim: 'dash', tick: 0, x: lerp(MX, KXP, eo((g - DASH) / (ARR - DASH))), ghosts: 1, ghostCol: '#7A3010' };
      if (g < UP - 30) return { anim: 'crouch', tick: 0, x: KXP, sx: 1.12, sy: 0.88 };
      if (g < BACK) { var a = g - UP + 30; return { anim: 'flurry_b', tick: a < 50 ? 0 : 1, x: KXP + 4, y: GY - (a < 260 ? R(10 * Math.sin(PI * a / 260)) : 0), sx: a < 50 ? 0.92 : 1, sy: a < 50 ? 1.1 : 1 }; }
      if (g < BACK + 260) return window.BEATS.hop(g, BACK, 260, KXP + 4, MX, 18, GY, GY, TR);
      return idleP(g, MX); });
    function an(g) { var u = clamp((g - (UP - 40)) / 140, 0, 1), up = g > UP + 100 ? (g - UP - 100) * 0.7 : 0; return { x: lerp(KXP + 22, f.x - 8, u), y: lerp(GY + 6, GY - 44, eo(u)) - up, a: lerp(PI + 0.9, PI - 0.15, eo(u)) }; }
    t.paint('front', function (X, g) { if (g < UP - 40 || g > UP + 220) return; var p = an(g), fade = g > UP + 120;   // the ghost anchor swings up with the fist
      raster(X, anchorFn(2.3, fade ? '#4AA0FF' : '#E8F4FF', fade ? '#1D4F9E' : '#9FD0FF', fade ? '#0E2A5A' : '#4AA0FF'), p.x, p.y, p.a, [-32, -40, 32, 34]); });
    f.lift = function (g) { if (g < UP) return 0; if (g < APEX) return -112 * eo((g - UP) / (APEX - UP)); if (g < LAND) return -112 * (1 - ei((g - APEX) / (LAND - APEX))); return 0; };
    f.pose = function (g) { return g >= UP && g < LAND ? { anim: g < APEX ? 'hurt_air' : 'tumble', tick: g < APEX ? 0 : Math.floor(g / 60) & 3, keep: 1 } : null; };
    hit(t, f, UP, { dmg: 180, size: 3, kb: 0, stop: 110, shake: 6, dir: 'xy', star: 16, col: '#9FD0FF', sparks: 12, sparkCols: ['#FFFFFF', '#9FD0FF', '#4AA0FF'], num: [-10, -6] });
    ringFx(c, UP, f.x - 6, GY - 36, 30, '#9FD0FF', '#FFFFFF', 260);
    c.fx.push({ type: 'vspeed', g0: UP, x0: f.x - 22, x1: f.x + 10, n: 12, seed: 4, life: LAND - UP, col: '#9FD0FF', dir: -1 });
    c.slow(APEX - 80, 160, 0.4);
    kill(t, f, LAND, { dmg: 80, death: 'bounce', launch: [70, -230, 0], stop: 110, shake: 9, big: 1, col: '#4AA0FF', num: [0, -10] });
    window.BEATS.boom(c, LAND, f.x - 6, GY - 8, { r: 44, n: 16, cols: ['#9FD0FF', '#4AA0FF'] }); c.fx.push({ type: 'crack', g0: LAND, x: f.x - 6, r: 30, n: 6, seed: 2, life: 900 });
    fs.slice(1).forEach(function (o, i) { var gi = LAND + 30 + i * 30; hit(t, o, gi, { dmg: 60, kb: 8 + i * 4, stop: 0, shake: 0, star: 0, sparks: 4, num: [6, -6 - i * 10] }); o.lift = function (g) { var a = g - gi; return a < 0 || a > 240 ? 0 : -14 * Math.sin(PI * a / 240); }; o.pose = function (g) { var a = g - gi; return a >= 0 && a < 240 ? { anim: 'hurt_air', tick: 2, keep: 1 } : null; }; });
    return fin(t, 1700, UP + 10);
  });

  /* ================================================================ CREW 2. VESPER: CHECKMATE (epic): three marks that stay */
  function reticle(X, x, y, r, rot, locked) { x = R(x); y = R(y); r = R(r);
    X.fillStyle = OUT; E.ring(X, x, y, r + 1, 3, 1, 1); X.fillStyle = '#B060FF'; E.ring(X, x, y, r, 2, 1, 1); X.fillStyle = '#E4C8FF'; E.ring(X, x, y, r - 2, 1, 1, 1);
    for (var k = 0; k < 4; k++) { var a = rot + k * PI / 2, ca = Math.cos(a), sa = Math.sin(a); X.fillStyle = OUT; pline(X, x + ca * (r - 5), y + sa * (r - 5), x + ca * (r + 4), y + sa * (r + 4), 4); X.fillStyle = locked ? '#FF2E63' : '#E4C8FF'; pline(X, x + ca * (r - 4), y + sa * (r - 4), x + ca * (r + 3), y + sa * (r + 3), 2); }
    if (locked) { rect(X, OUT, x - 2, y - 2, 4, 4); rect(X, '#FF2E63', x - 1, y - 1, 2, 2); } }
  function diamond(X, x, y) { x = R(x); y = R(y); for (var r = -5; r <= 5; r++) { var w = 5 - Math.abs(r); rect(X, OUT, x - w - 1, y + r, 2 * w + 3, 1); } rect(X, OUT, x, y - 6, 1, 1); rect(X, OUT, x, y + 6, 1, 1);
    for (r = -4; r <= 4; r++) { var w2 = 4 - Math.abs(r); rect(X, r < 0 ? '#FF5C84' : '#FF2E63', x - w2, y + r, 2 * w2 + 1, 1); } rect(X, '#FFC0D0', x - 1, y - 2, 1, 2); rect(X, '#8A1038', x + 1, y + 1, 2, 1); }
  reg('vesper', { name: 'CHECKMATE', rarity: 'epic', slot: 'CREW', who: 'VESPER', idea: 'She lifts her spyglass; three crosshairs fly out and lock on three enemies; red marks stay over them; CHECKMATE cuts an X.',
    nums: { dmg: '+80%', hits: '3 MARKS', rech: '12 s', reach: '3 MARKS' }, main: { box: [120, 40, 240, 132] } }, function () {
    var t = T({ name: 'CHECKMATE', crowd: [['m1_hatch', REG], ['m1_gunner', REG], ['m1_chief', ELI]] }), c = t.c, fs = t.foes, vh = mate('vesper'), TR = '#B060FF';
    var RAISE = 140, L = [300, 470, 640], LK = 220, CM = 1100, TIP = [MX + 21, GY - 47];
    M(t, vh, TR, function (g) { if (g < RAISE) return idleP(g, MX); if (g < CM) return { anim: 'cast', tick: Math.min(3, Math.floor((g - RAISE) / 50)), x: MX, nw: 1 }; if (g < CM + 400) return { anim: 'victory', tick: Math.min(5, Math.floor((g - CM) / 60)), x: MX, nw: 1 }; return idleP(g, MX); });
    t.paint('front', function (X, g) { if (g < RAISE + 60 || g >= CM) return; var x = MX + 7, y = GY - 46;   // the spyglass at her eye
      rect(X, OUT, x - 1, y - 2, 16, 5); rect(X, '#A86A18', x, y - 1, 6, 3); rect(X, '#E0A93A', x + 6, y - 1, 5, 3); rect(X, '#FFE08A', x + 6, y - 1, 5, 1); rect(X, '#C98A1C', x + 11, y - 2, 3, 5); rect(X, OUT, x + 11, y - 3, 4, 7); rect(X, '#E0A93A', x + 12, y - 2, 2, 5); rect(X, (Math.floor(g / 90) & 1) ? '#FFFFFF' : '#C8F4FF', x + 14, y - 1, 1, 3); });
    t.paint('back', function (X, g) { if (g < 260 || g > CM + 500) return; var x1 = Math.min(252, 118 + (g - 260) * 0.7), sh = g > CM + 200 ? R((g - CM - 200) * 0.45) : 0;   // the board under their feet
      for (var x = 118 + sh; x < x1 - sh; x += 6) for (var r = 0; r < 2; r++) rect(X, ((x - 118) / 6 + r) & 1 ? '#5A2A9E' : '#1E1236', x, GY + r * 3, 6, 3); });
    t.paint('front', function (X, g) { fs.forEach(function (f, i) { var l0 = L[i], lk = l0 + LK; if (g < l0) return; if (f.death && g >= f.death.g) return; var p = f.posAt(g), tx = p.x - 6, ty = p.y - 34;
        if (g < CM) { if (g < lk) { var u = eo((g - l0) / LK); reticle(X, lerp(TIP[0], tx, u), lerp(TIP[1], ty, u), lerp(22, 11, u), lerp(PI * 0.75, 0, u), false); } else reticle(X, tx, ty, 11 + ((g - lk) < 60 ? 3 : 0), (g - lk) * 0.002, true); }
        else if (g < CM + 80) reticle(X, tx, ty, lerp(11, 3, (g - CM) / 80), 0, true);
        if (g >= lk) diamond(X, tx, p.y - 74 + ((Math.floor(g / 200) & 1) ? 1 : 0)); }); });
    fs.forEach(function (f, i) { var lk = L[i] + LK; hit(t, f, lk, { dmg: i === 0 ? 50 : 0, kb: 0, stop: i === 0 ? 60 : 30, shake: 2, star: 0, sparks: 6, sparkCols: ['#E4C8FF', '#FF2E63'], num: [0, -8] }); ringFx(c, lk, f.x - 6, GY - 34, 22, '#FF2E63', '#FFC0D0', 240); });
    fs.forEach(function (f, i) { var g = CM + 40 + i * 40, cx = f.x - 6, cy = GY - 34;
      c.fx.push({ type: 'line', g0: g - 10, x0: cx - 16, y0: cy - 16, x1: cx + 16, y1: cy + 16, w: 4, col: '#E4C8FF', deep: '#B060FF', life: 280 }); c.fx.push({ type: 'line', g0: g, x0: cx + 16, y0: cy - 16, x1: cx - 16, y1: cy + 16, w: 4, col: '#E4C8FF', deep: '#B060FF', life: 280 });
      if (i === 0) kill(t, f, g, { dmg: 160, death: 'star', launch: [180, -560, 12], stop: 120, shake: 6, big: 1, col: '#B060FF', ncol: COL.pale, nshade: '#B060FF', num: [0, -8] });
      else hit(t, f, g, { dmg: 160, kb: 8, stop: 0, shake: 2, star: 10, col: '#E4C8FF', sparks: 6, num: [0, -8 - i * 6] }); });
    return fin(t, 1750, L[2] + LK + 60);
  });

  /* ================================================================ CREW 3. NETTLE: STING OPERATION (epic): a rain of jellyfish, a heal on us */
  function jelly(X, x, y, g, ph) { x = R(x); y = R(y); var sq = (Math.floor((g + ph) / 140) & 1), W0 = sq ? [6, 9, 11, 11] : [5, 7, 9, 9, 9], i, j;
    for (i = 0; i < 5; i++) { var tx = x - 4 + i * 2, ln = 4 + ((i + Math.floor((g + ph) / 120)) % 4); for (j = 0; j < ln; j++) { var wx = tx + ((j + Math.floor((g + ph) / 100)) % 2); rect(X, OUT, wx - 1, y + W0.length + j - 1, 3, 3); } }
    for (i = 0; i < W0.length; i++) rect(X, OUT, x - (W0[i] >> 1) - 1, y + i - 1, W0[i] + 2, 3);
    for (i = 0; i < 5; i++) { var tx2 = x - 4 + i * 2, ln2 = 4 + ((i + Math.floor((g + ph) / 120)) % 4); for (j = 0; j < ln2; j++) rect(X, j & 1 ? '#FF5CA8' : '#FFD6EC', tx2 + ((j + Math.floor((g + ph) / 100)) % 2), y + W0.length + j, 1, 1); }
    for (i = 0; i < W0.length; i++) rect(X, i === 0 ? '#FFD6EC' : i === W0.length - 1 ? '#C8508F' : '#FF8FC6', x - (W0[i] >> 1), y + i, W0[i], 1);
    rect(X, '#3A1030', x - 2, y + W0.length - 3, 1, 2); rect(X, '#3A1030', x + 2, y + W0.length - 3, 1, 2); rect(X, '#FFFFFF', x - 3, y + 1, 2, 1); }
  reg('nettle', { name: 'STING OPERATION', rarity: 'epic', slot: 'CREW', who: 'NETTLE', idea: 'She throws her jellyfish hat up; it bursts into little jellyfish that drift down and sting every enemy while green crosses heal us.',
    nums: { dmg: '45/s', hits: '8 STINGS', rech: '14 s', reach: 'ALL + HEAL' }, main: { box: [110, 20, 240, 110] } }, function () {
    var t = T({ name: 'STING OPERATION', crowd: [['m1_powder', FOD], ['m1_swinger', REG], ['m1_keg', REG]] }), c = t.c, fs = t.foes, nh = mate('nettle'), TR = '#FF8FC6';
    var THR = 240, POP = 440, KG = 1400, HEAD = [MX + 1, GY - 50], TOP = [128, 14], J = [];
    for (var j = 0; j < 9; j++) { var fi = j % 3, k = Math.floor(j / 3); J.push({ f: fs[fi], fi: fi, ox: [-9, 1, 10][k], a: -PI * 0.9 + j * 0.2, arr: POP + 360 + fi * 70 + k * 130, ph: j * 37 }); }
    function jp(q, g) { if (g < POP) return null; var p = q.f.posAt(Math.min(g, q.f.death ? q.f.death.g : g)), tx = p.x - 6 + q.ox, ty = p.y - 70, s0 = [TOP[0] + Math.cos(q.a) * 24, TOP[1] + 8 + Math.sin(q.a) * 8];
      if (g < POP + 80) { var u0 = eo((g - POP) / 80); return [lerp(TOP[0], s0[0], u0), lerp(TOP[1], s0[1], u0)]; }
      if (g < q.arr) { var u = (g - POP - 80) / (q.arr - POP - 80), s = u * u * (3 - 2 * u); return [lerp(s0[0], tx, s) + Math.sin(g / 90 + q.ph) * 3 * (1 - u), lerp(s0[1], ty, s)]; }
      return [tx, ty + ((Math.floor((g + q.ph) / 140) & 1) ? 1 : 0)]; }
    M(t, nh, TR, function (g) { if (g < 60) return idleP(g, MX); if (g < THR) return { anim: 'cast', tick: Math.min(1, Math.floor((g - 60) / 90)), x: MX - 1, nw: 1, sx: 1.05, sy: 0.95 }; if (g < THR + 240) return { anim: 'cast', tick: 2 + (g > THR + 60 ? 1 : 0), x: MX + 1, nw: 1 }; if (g < KG + 300) return { anim: 'victory', tick: Math.min(5, Math.floor((g - THR - 240) / 70)), x: MX, nw: 1 }; return idleP(g, MX); });
    t.mate(function (g) { if (g < 560 || g > 1100 || (Math.floor(g / 90) & 1)) return null; return { h: E.hero, anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX, mode: 'edge:#7CF08A' }; });   // the heal: a green rim on the captain
    t.paint('front', function (X, g) { if (g < THR) { jelly(X, HEAD[0], HEAD[1] - 2, g, 0); return; }   // the hat, its flight, the rain
      if (g < POP) { var u = (g - THR) / (POP - THR); jelly(X, lerp(HEAD[0], TOP[0], u), lerp(HEAD[1], TOP[1], u) - Math.sin(PI * u) * 22, g, 0); return; }
      J.forEach(function (q) { if (q.f.death && g > q.f.death.g + 120) return; if (q.f.unkilled && g > q.f.unkilled + 60) return; var p = jp(q, g); if (p) jelly(X, p[0], p[1], g, q.ph); }); });
    t.paint('front', function (X, g) { fs.forEach(function (f, i) { var a0 = J[i].arr; if (g < a0 || (f.death && g > f.death.g)) return; var p = f.posAt(g), rr = rng(Math.floor(g / 70) + i * 13);   // stings + poison bubbles
        for (var k = 0; k < 3; k++) rect(X, k & 1 ? '#FFFFFF' : '#FF5CA8', p.x - 14 + rr() * 16, p.y - 60 + rr() * 12, 2, 2);
        for (k = 0; k < 4; k++) { var bt = (g - a0 + k * 150) % 600, bx = p.x - 12 + ((k * 7 + i * 3) % 14), by = p.y - 20 - bt * 0.06; X.fillStyle = OUT; disc(X, bx, by, 2, 1); X.fillStyle = k & 1 ? '#7CE04A' : '#B060FF'; disc(X, bx, by, 1, 1); } }); });
    t.paint('front', function (X, g) { if (g < 560 || g > 1300) return; for (var k = 0; k < 6; k++) { var a = (g - 560 - k * 90); if (a < 0 || a > 600) continue; var bx = k < 3 ? HX - 12 + k * 12 : MX - 10 + (k - 3) * 10; cross(X, bx + Math.sin(a / 100 + k) * 2, GY - 20 - a * 0.07, '#5CE06A', '#E8FFE0'); } });
    ringFx(c, 560, HX, GY, 30, '#5CE06A', '#B8F07C', 360, 0.25); ringFx(c, 620, MX, GY, 24, '#5CE06A', '#B8F07C', 360, 0.25);
    ringFx(c, POP, TOP[0], TOP[1] + 4, 26, '#FF8FC6', '#FFD6EC', 260); parts(c, POP, TOP[0], TOP[1] + 4, 12, ['#FFD6EC', '#FF8FC6', '#FFFFFF'], { spd: [60, 160], grav: 200, life: 420 });
    fs.forEach(function (f, i) { J.filter(function (q) { return q.fi === i; }).forEach(function (q, k) { hit(t, f, q.arr, { dmg: i === 0 ? 45 : 0, kb: 1, stop: i === 0 && k === 0 ? 50 : 0, shake: 1, star: 6, col: '#FF8FC6', sparks: 4, sparkCols: ['#FF5CA8', '#FFFFFF'], num: [k * 6 - 6, -4 - k * 8] }); });
      if (i === 0) kill(t, f, KG, { dmg: 120, death: 'bounce', launch: [40, -200, 0], tint: 'tint:#7CE04A:0.22', stop: 120, shake: 5, star: 10, col: '#7CE04A', ncol: COL.pale, nshade: '#3FBF5F', num: [0, -8] });
      else kill(t, f, KG + i * 50, { dmg: 120, death: 'bounce', launch: [40 + i * 20, -200, 0], tint: 'tint:#7CE04A:0.22', stop: 0, shake: 2, star: 8, col: '#7CE04A', num: [0, -8 - i * 6] });
      parts(c, KG + i * 50, f.x - 6, GY - 60, 8, ['#FFD6EC', '#FF8FC6'], { spd: [60, 140], life: 400 }); });
    return fin(t, 1900, J[6].arr + 30);
  });

  /* ================================================================ CREW 4. FATHOM: ECHO (epic): a ghost of the captain replays the strike, then echoes of the echo */
  function helmet(X, x, y, flash) { raster(X, function (dx, dy) { var d = Math.hypot(dx, dy);
      if (dy > 8 && dy <= 12 && Math.abs(dx) <= 11) return dy > 10 ? '#5E3A14' : '#96601E';
      if (d > 10.5) return null; var vd = Math.hypot(dx - 4, dy + 1);
      if (vd < 5.5) { if (vd > 4.2) return '#5E3A14'; if (flash) return vd < 2 ? '#FFFFFF' : '#B8FFF2'; return (dx - 4 > -2 && dx - 4 < 2 && Math.abs(dy + 2) < 1) ? '#19D3C5' : '#06141C'; }
      if (Math.hypot(dx + 7, dy + 1) < 2.2) return '#5E3A14';
      if (dx + dy < -9) return '#FFE08A'; if (dx > 5 && dy > 2) return '#96601E'; return '#DDA43C'; }, x, y, 0, [-12, -12, 12, 13]); }
  reg('fathom', { name: 'ECHO', rarity: 'epic', slot: 'CREW', who: 'FATHOM', idea: 'Two knocks on the diving helmet (sonar rings); a teal ghost of the captain steps out and replays a strike, then echoes of the echo.',
    nums: { dmg: '70%', hits: 'COPY + 2 ECHOES', rech: '16 s', reach: 'COPY' }, main: { box: [86, 60, 160, 132] } }, function () {
    var t = T({ name: 'ECHO', crowd: [['m1_brawler', REG], ['m1_powder', FOD], ['m1_hatch', REG]] }), c = t.c, fs = t.foes, f = t.f, fh = mate('fathom'), TR = '#19D3C5';
    var K1 = 140, K2 = 320, STR = [700, 980, 1240], GX = 116, HP = [MX + 1, GY - 47];
    M(t, fh, TR, function (g) { var k = (g >= K1 - 60 && g < K1 + 40) || (g >= K2 - 60 && g < K2 + 40); if (k) return { anim: 'cast', tick: 1, x: MX, nw: 1 }; if (g >= K2 + 40 && g < STR[2] + 200) return { anim: 'cast', tick: 3, x: MX, nw: 1 }; return idleP(g, MX); });
    t.paint('front', function (X, g) { var bob = (g >= K1 && g < K1 + 50) || (g >= K2 && g < K2 + 50) ? 1 : 0, fl = (g >= K1 && g < K1 + 90) || (g >= K2 && g < K2 + 90) || STR.some(function (s) { return g >= s && g < s + 60; }); helmet(X, HP[0], HP[1] + bob, fl); });
    var MODES = [['tint:#19D3C5:0.62', '#B8FFF2'], ['tint:#19D3C5:0.78', null], ['tint:#0E6A70:0.8', null]];
    STR.forEach(function (s, e) { var b = s - 80, appear = b - 160;   // ghost e: steps out of the captain, thrusts, breaks into bubbles
      t.mate(function (g) { if (g < appear || g > s + 220) return null; var p;
        if (g < b) p = window.BEATS.hop(g, appear, 160, HX, GX, 14, GY, GY, TR); else p = E.swing2(g, b, { kind: 'c', ant: 50, str: 30, lunge: 12, x: GX, trail: TR });
        p.h = E.hero; p.mode = MODES[e][0]; p.outline = MODES[e][1]; p.trail = TR; if (g > s + 150 && (Math.floor(g / 33) & 1)) return null; return p; });
      parts(c, s + 180, GX + 4, GY - 30, 14, ['#B8FFF2', '#19D3C5', '#0E6A70'], { spd: [30, 90], ang: [-2.2, -0.9], grav: -80, life: 600, size: e === 0 ? 2 : 1, seed: 30 + e });
      c.fx.push({ type: 'arc', g0: s - 18, x: GX + 18, y: GY - 34, r: 26 - e * 3, a0: -1.2, a1: 1.0, th: 7 - e * 2, life: 180, col: '#19D3C5', edge: '#B8FFF2', deep: '#0E6A70' });
      ringFx(c, s, f.x - 6, GY - 34, 34 - e * 6, '#19D3C5', '#B8FFF2', 360, 0.8);
      if (e < 2) hit(t, f, s, { dmg: [90, 60][e], size: 3 - e, kb: 6 - e * 2, stop: e === 0 ? 90 : 60, shake: 4 - e, star: 12 - e * 3, col: '#B8FFF2', sparks: 8, sparkCols: ['#B8FFF2', '#19D3C5'], num: [-8 + e * 10, -4 - e * 10] });
      else kill(t, f, s, { dmg: 40, death: 'star', launch: [220, -520, 12], stop: 120, shake: 6, col: '#19D3C5', ncol: COL.pale, nshade: '#19D3C5', num: [10, -24] }); });
    [K1, K2].forEach(function (k, i) { ringFx(c, k, HP[0] + 4, HP[1], 48 + i * 14, '#19D3C5', '#B8FFF2', 460, 0.8, 3); ringFx(c, k + 120, HP[0] + 4, HP[1], 30 + i * 10, '#0E6A70', null, 360, 0.8, 2); });
    fs.slice(1).forEach(function (o, i) { hit(t, o, STR[0] + 40 + i * 30, { dmg: 30, kb: 3, stop: 0, shake: 0, star: 6, col: '#B8FFF2', sparks: 0, num: [4, -8 - i * 8] }); });
    return fin(t, 1700, STR[0] + 10);
  });

  /* ================================================================ CREW 5. KUROSHIO: ONE STROKE (legendary): one line, then every enemy in two at once */
  reg('kuroshio', { name: 'ONE STROKE', rarity: 'legendary', slot: 'CREW', who: 'KUROSHIO', idea: 'Silence; he is suddenly past the whole row; one gold line hangs in the air; he sheathes and every enemy falls in two at once.',
    nums: { dmg: '900', hits: '1', rech: '18 s', reach: 'WHOLE ROW' }, main: { box: [40, 80, 256, 110] } }, function () {
    var t = T({ name: 'ONE STROKE', crowd: [['m1_swinger', REG], ['m1_brawler', REG], ['m1_chief', ELI]] }), c = t.c, fs = t.foes, kh = mate('kuroshio'), TR = '#FFD23C';
    var GL = 420, D0 = 520, D1 = 590, SH = 1240, HOME = 1620, KX2 = 240, LY = GY - 31;
    function kx(g) { return g < D0 ? MX : g < D1 ? lerp(MX, KX2, (g - D0) / (D1 - D0)) : g < HOME ? KX2 : null; }
    M(t, kh, TR, function (g) { if (g < 200) return idleP(g, MX); if (g < D0) return { anim: 'crouch', tick: 3, x: MX, nw: 1, sx: 1.04, sy: 0.96 };
      if (g < D1) return { anim: 'dash', tick: 0, x: kx(g), nw: 1, ghosts: 1, ghostCol: '#A8741A' }; if (g < SH) return { anim: 'flurry_c', tick: 2, x: KX2, nw: 1 };
      if (g < HOME) return { anim: 'idle', tick: 0, x: KX2, nw: 1 }; if (g < HOME + 300) { var p = window.BEATS.hop(g, HOME, 300, KX2, MX, 34, GY, GY, TR); p.nw = 1; return p; } return idleP(g, MX); });
    t.paint('front', function (X, g) { var x = kx(g); if (x === null || (g >= D0 && g < D1)) return;   // the scabbard at his hip; the bare blade after the cut
      if (g < D1 || g >= SH) { var y = GY - 26; rect(X, OUT, x - 10, y - 1, 21, 4); rect(X, '#1C2233', x - 9, y, 15, 2); rect(X, '#3A4660', x - 9, y, 15, 1); rect(X, '#FFD23C', x + 6, y - 1, 2, 4); rect(X, '#8A5A30', x + 8, y, 3, 2); }
      else { X.fillStyle = OUT; pline(X, x + 6, GY - 30, x + 17, GY - 6, 4); X.fillStyle = '#E8F4FF'; pline(X, x + 6, GY - 30, x + 17, GY - 6, 2); X.fillStyle = '#FFD23C'; pline(X, x + 5, GY - 32, x + 7, GY - 28, 2); } });
    t.paint('front', function (X, g) { if (g < D0 || g > SH + 220) return; var x0 = HX + 16, x1 = Math.min(KX2 - 6, g < D1 ? kx(g) : KX2 - 6), th = g >= SH && g < SH + 60 ? 3 : 2; if (x1 <= x0) return;   // the one gold line
      if (g < SH) { rect(X, OUT, x0, LY - th - 1, x1 - x0, 1); rect(X, OUT, x0, LY + th + 1, x1 - x0, 1); rect(X, '#FFD23C', x0, LY - th, x1 - x0, 2 * th + 1); rect(X, '#FFF6C8', x0, LY, x1 - x0, 1); return; }
      var a = g - SH, sp = R(a * 0.04), cut = R(a * 0.5); [[-1, -sp], [1, sp]].forEach(function (h) { var y = LY + h[1] + (h[0] < 0 ? -2 : 1), w = Math.max(0, x1 - x0 - 2 * cut); rect(X, OUT, x0 + cut, y - 1, w, 4); rect(X, '#FFD23C', x0 + cut, y, w, 2); rect(X, '#FFF6C8', x0 + cut, y + (h[0] < 0 ? 1 : 0), w, 1); }); });
    c.dim = function (g) { return g < 200 ? 0 : g < SH + 200 ? 0.5 * clamp((g - 200) / 200, 0, 1) : 0.5 * (1 - clamp((g - SH - 200) / 300, 0, 1)); };
    c.fx.push({ type: 'glint', g0: GL, x: MX + 7, y: GY - 27, s: 10, life: 220, col: '#FFF6C8' });
    c.fx.push({ type: 'speed', g0: D0, x0: 0, x1: W, y0: GY - 50, y1: GY - 10, n: 10, seed: 9, life: 200, col: '#FFF6C8' });
    fs.forEach(function (f, i) { var gi = R(D0 + (f.x - MX) / (KX2 - MX) * (D1 - D0));
      hit(t, f, gi, { kb: 0, stop: 0, shake: 0, star: 0, sparks: 0 });
      f.pose = function (g) { return g >= gi && g < SH ? { anim: 'hit', tick: 1, keep: 1 } : null; };
      kill(t, f, SH, { dmg: 900, size: 3, death: 'split', stop: i === 0 ? 170 : 0, shake: i === 0 ? 9 : 0, big: i === 0, star: i === 0 ? 0 : 0, sparks: 6, col: '#FFD23C', ncol: COL.gold, nshade: COL.orange, num: [0, -10 - (i & 1) * 12], numLife: 1100 }); });
    c.flashes.push({ g0: SH, dur: 34, kind: 'invert', col: '#3A2A08' });
    return fin(t, 2150, SH + 60);
  });

  /* ================================================================ CREW 6. MARROW: UNSEAL (legendary): the sealed arm becomes a giant claw on ONE enemy */
  reg('marrow', { name: 'UNSEAL', rarity: 'legendary', slot: 'CREW', who: 'MARROW', idea: 'He tears the bandages off his sealed arm; it grows into a giant bone claw across the deck that crushes ONE enemy in its fist.',
    nums: { dmg: '1,600', hits: '3', rech: '22 s', reach: 'ONE' }, main: { box: [40, 30, 170, 130] } }, function () {
    var t = T({ name: 'UNSEAL', crowd: [['m1_chief', ELI], ['m1_hatch', REG], ['m1_powder', FOD]] }), c = t.c, fs = t.foes, f = t.f, mh = mate('marrow'), TR = '#19D3C5';
    var GRIP = 120, TEAR = 300, G0 = 420, G1 = 760, GRAB = 820, SQZ = 1040, CRUSH = 1240, R0 = 1400, R1 = 1740, WRAP = 1880, S = [MX + 8, GY - 34];
    function tgt(g) { var p = f.posAt(Math.min(g, CRUSH)); return [p.x - 4, p.y - 52]; }
    function hand(g) { if (g < G0 || g >= R1) return null; var T0 = tgt(Math.max(g, GRAB)), u;
      if (g < G1) u = eo((g - G0) / (G1 - G0)); else if (g < R0) u = 1; else u = 1 - ei((g - R0) / (R1 - R0));
      var C = [(S[0] + T0[0]) / 2, Math.min(S[1], T0[1]) - 34], end = g < G1 ? [lerp(S[0], T0[0], u), lerp(S[1], T0[1], u)] : g < R0 ? T0 : [lerp(S[0], T0[0], u), lerp(S[1], T0[1], u)]; return { e: end, C: C, u: u }; }
    function open(g) { if (g < GRAB - 70) return 1; if (g < GRAB) return 1 - (g - GRAB + 70) / 70; var rel = f.unkilled || CRUSH + 50; if (g < rel) return 0; return clamp((g - rel) / 120, 0, 1); }
    M(t, mh, TR, function (g) { if (g < GRIP) return idleP(g, MX); if (g < TEAR) return { anim: 'crouch', tick: 0, x: MX - 1, nw: 1, sx: 1.05, sy: 0.95 }; if (g < R1) return { anim: 'palm', tick: 4, x: MX + 2, nw: 1 }; return idleP(g, MX); });
    t.paint('back', function (X, g) { if (g < TEAR || g > R1 + 100) return; flatRings(X, MX + 2, GY + 1, [26, 15], ['#0E3A40', '#156A6A'], 0.2); });
    t.paint('front', function (X, g) { var wrapOn = g < TEAR || g >= WRAP, x = MX + 2;   // the bandaged arm, the strips tearing off
      if (wrapOn) { for (var i = 0; i < 4; i++) { rect(X, OUT, x + 4 + i - 1, GY - 29 + i * 3 - 1, 6, 4); } for (i = 0; i < 4; i++) { rect(X, '#EFE6D0', x + 4 + i, GY - 29 + i * 3, 4, 2); rect(X, '#3A3448', x + 4 + i, GY - 27 + i * 3, 4, 1); } rect(X, '#19D3C5', x + 9, GY - 17, 2, 2); }
      if (g >= TEAR && g < TEAR + 700) { var a = g - TEAR; for (var k = 0; k < 5; k++) { var sx = x + 6 - a * (0.03 + k * 0.012), sy = GY - 26 - a * (0.06 + (k % 3) * 0.02) + 0.00012 * a * a; raster(X, function (dx, dy) { return Math.abs(dx) <= 1 && Math.abs(dy) <= 4 ? (Math.abs(dy) < 1 ? '#3A3448' : '#EFE6D0') : null; }, sx, sy, a * 0.01 * (k + 1), [-3, -6, 3, 6]); } } });
    t.paint('front', function (X, g) { var hd = hand(g); if (!hd) return; var pts = [], n = 26, i;   // the arm: a tube of bone and shadow, teal seals glowing
      for (i = 0; i <= n; i++) { var s = i / n, b = bez(S, [S[0] + 6, S[1] - 20], hd.C, hd.e, s); pts.push([b[0], b[1], R(lerp(5, 9, s))]); }
      tube(X, pts, '#2E2A3E', '#4A4460');
      for (i = 3; i < n; i += 4) { rect(X, '#19D3C5', pts[i][0] - 1, pts[i][1] - 1, 2, 2); rect(X, '#B8FFF2', pts[i][0] - 1, pts[i][1] - 1, 1, 1); }
      for (i = 5; i < n - 2; i += 5) { var px = R(pts[i][0]), py = R(pts[i][1] - pts[i][2] - 1); rect(X, OUT, px - 2, py - 3, 5, 4); rect(X, '#EFE6D0', px - 1, py - 2, 3, 2); rect(X, '#EFE6D0', px, py - 3, 1, 1); }
      var e = hd.e, o = open(g), cx = R(e[0]), cy = R(e[1]);   // the claw: palm + three talons that close around him
      [[0.25, 1.15, 0.9], [1.57, 1.57, 0], [2.9, 2.0, -0.9]].forEach(function (tl, k) { var base = lerp(tl[1], tl[0], o), curl = tl[2] * (1 - o), L = 34, tp = []; for (var j = 0; j <= 9; j++) { var q = j / 9, a = base + curl * q; tp.push([cx + Math.cos(a) * (9 + L * q), cy + Math.sin(a) * (9 + L * q), R(lerp(6, 1.5, q))]); }
        tube(X, tp, '#2E2A3E', '#4A4460'); for (j = 6; j <= 9; j++) { X.fillStyle = j === 6 ? '#B8B0A0' : '#EFE6D0'; disc(X, tp[j][0], tp[j][1], tp[j][2], 1); } });
      X.fillStyle = OUT; disc(X, cx, cy, 14, 1); X.fillStyle = '#2E2A3E'; disc(X, cx, cy, 13, 1); X.fillStyle = '#4A4460'; disc(X, cx - 3, cy - 3, 7, 1);
      [[-6, -9], [0, -12], [6, -9]].forEach(function (kn) { X.fillStyle = OUT; disc(X, cx + kn[0], cy + kn[1], 3, 1); X.fillStyle = '#EFE6D0'; disc(X, cx + kn[0], cy + kn[1], 2, 1); });
      rect(X, '#19D3C5', cx - 3, cy - 1, 6, 3); rect(X, '#B8FFF2', cx - 2, cy, 4, 1); });
    c.dim = function (g) { return g < TEAR ? 0 : g < R1 ? 0.35 * clamp((g - TEAR) / 150, 0, 1) : 0.35 * (1 - clamp((g - R1) / 200, 0, 1)); };
    parts(c, TEAR, MX + 8, GY - 24, 12, ['#19D3C5', '#B8FFF2'], { spd: [60, 160], life: 420 }); ringFx(c, TEAR, MX + 8, GY - 22, 24, '#19D3C5', '#B8FFF2', 300);
    f.lift = function (g) { return g < GRAB ? 0 : -24 * eo((g - GRAB) / 200); };
    f.pose = function (g) { return g >= GRAB && g < CRUSH ? { anim: 'hurt_air', tick: (Math.floor(g / 70) & 1) ? 0 : 2, keep: 1, dx: g >= SQZ && g < SQZ + 120 ? ((Math.floor(g / 30) & 1) ? 1 : -1) : 0 } : null; };
    hit(t, f, GRAB, { dmg: 300, kb: 0, stop: 90, shake: 5, star: 0, sparks: 8, sparkCols: ['#19D3C5', '#EFE6D0'], num: [-10, -10] });
    hit(t, f, SQZ, { dmg: 400, kb: 0, stop: 70, shake: 6, star: 0, sparks: 8, sparkCols: ['#19D3C5', '#EFE6D0'], num: [6, -18] });
    kill(t, f, CRUSH, { dmg: 900, size: 4, death: 'shatter', stop: 170, shake: 11, big: 1, star: 16, col: '#19D3C5', ncol: COL.gold, nshade: '#19D3C5', num: [0, -26], numLife: 1100 });
    ringFx(c, CRUSH, f.x - 6, GY - 54, 44, '#19D3C5', '#B8FFF2', 380);
    fs.slice(1).forEach(function (o, i) { o.pose = function (g) { return g >= CRUSH && g < CRUSH + 300 ? { anim: 'hit', tick: 2, keep: 1, dx: (Math.floor(g / 50) & 1) ? 1 : 0 } : null; }; });
    return fin(t, 2250, SQZ + 10);
  });

  /* ================================================================ CREW 7. BARNABY: STILL GOT IT (legendary): one harpoon through the row */
  function harpoonFn(x, y) { if (x >= -36 && x < -1 && Math.abs(y) <= 1) return y < 0 ? '#B98A52' : '#8A5A30'; if (x >= -38 && x < -34 && Math.abs(y) <= 2) return '#6E7C92';
    if (x >= -1 && x <= 10) { var hw = x < 4 ? 2.2 : 2.2 * (10 - x) / 6; if (Math.abs(y) <= hw) return y < 0 ? '#F4F8FF' : '#9AA6B8'; }
    if (x >= -2 && x <= 3 && Math.abs(y) > 1 && Math.abs(y) <= 4 + (3 - x) * 0.6 && x - 3 < -(Math.abs(y) - 2)) return '#DDE8F4'; return null; }
  reg('barnaby', { name: 'STILL GOT IT', rarity: 'legendary', slot: 'CREW', who: 'BARNABY', idea: 'The old man is asleep (snot bubble); he wakes, hurls one harpoon flat through the row and hauls them into one heap; then dozes off again.',
    nums: { dmg: '700', hits: '1 + HAUL', rech: '15 s', reach: 'PIERCE' }, main: { box: [56, 70, 256, 112] } }, function () {
    var t = T({ name: 'STILL GOT IT', crowd: [['m1_gunner', REG], ['m1_swinger', REG], ['m1_brawler', REG]] }), c = t.c, fs = t.foes, bh = mate('barnaby'), TR = '#C9A87C';
    var WAKE = 420, UP = 640, THR = 840, FLY = 130, HL = [1160, 1280, 1400], CRASH = 1460, NAP = 1900, END = 252;
    function hp(g) { if (g < THR) return null; var u = clamp((g - THR) / FLY, 0, 1), x = lerp(MX + 16, END, u), y = lerp(GY - 48, GY - 34, u) - Math.sin(PI * u) * 14, dy = (GY - 34 - (GY - 48)) - Math.cos(PI * u) * PI * 14, a = Math.atan2(dy, END - MX - 16);
      if (u >= 1) { a = 0.05; y = GY - 34; var pull = 0; HL.forEach(function (h, k) { if (g >= h) pull += 10 * eo(Math.min(1, (g - h) / 80)); }); x = END - pull + (g < HL[0] ? ((Math.floor(g / 40) & 1) ? 1 : 0) : 0); } return { x: x, y: y, a: a, u: u }; }
    M(t, bh, TR, function (g) { if (g < WAKE) return { anim: 'crouch', tick: 3, x: MX, sx: 1.02, sy: 0.96 }; if (g < UP) return { anim: 'getup', tick: Math.min(3, Math.floor((g - WAKE) / 55)), x: MX };
      if (g < THR - 120) return idleP(g, MX); if (g < THR) return { anim: 'flurry_c', tick: 0, x: MX - 3, sx: 1.05, sy: 0.95 };
      if (g < THR + 220) return { anim: 'flurry_c', tick: 1, x: MX + 4, nw: 1 }; if (g < HL[0] - 60) return { anim: 'idle', tick: 0, x: MX, nw: 1 };
      if (g < CRASH + 60) { var j = HL.some(function (h) { return g >= h && g < h + 70; }); return { anim: 'crouch', tick: 0, x: MX - (j ? 4 : 2), nw: 1, sx: j ? 1.08 : 1, sy: j ? 0.92 : 1 }; }
      if (g < NAP) return { anim: 'victory', tick: Math.min(5, Math.floor((g - CRASH - 60) / 70)), x: MX, nw: 1 }; return { anim: 'crouch', tick: 3, x: MX, nw: 1, sx: 1.02, sy: 0.96 }; });
    function bubble(X, x, y, r) { r = R(r); if (r < 1) return; X.fillStyle = OUT; disc(X, x, y, r + 1, 1); X.fillStyle = '#9FE8FF'; disc(X, x, y, r, 1); X.fillStyle = '#E8FFF9'; disc(X, x - R(r * 0.4), y - R(r * 0.4), Math.max(0, R(r * 0.35)), 1); }
    t.paint('front', function (X, g) { if (g < WAKE) bubble(X, MX + 10, GY - 38, 2 + 3 * Math.abs(Math.sin(g / 220))); if (g > NAP + 150) bubble(X, MX + 10, GY - 38, Math.min(5, (g - NAP - 150) / 70)); });
    t.paint('front', function (X, g) { var h = hp(g); if (!h || g > CRASH + 60) return; var tl = [h.x - Math.cos(h.a) * 57, h.y - Math.sin(h.a) * 57], hand = [MX + 10, GY - 38], taut = g >= HL[0] - 60, n = Math.max(2, Math.floor(Math.hypot(tl[0] - hand[0], tl[1] - hand[1]) / 2)), i, pts = [];   // the rope, the harpoon
      for (i = 0; i <= n; i++) { var q = i / n; pts.push([lerp(hand[0], tl[0], q), lerp(hand[1], tl[1], q) + (taut ? 0 : Math.sin(PI * q) * 7 * h.u)]); }
      X.fillStyle = OUT; for (i = 0; i < pts.length; i++) X.fillRect(R(pts[i][0]) - 1, R(pts[i][1]) - 1, 4, 4); for (i = 0; i < pts.length; i++) { X.fillStyle = (i >> 1) & 1 ? '#8A6A3C' : '#C9A87C'; X.fillRect(R(pts[i][0]), R(pts[i][1]), 2, 2); }
      raster(X, function (x, y) { return harpoonFn(x / 1.5, y / 1.5); }, h.x, h.y, h.a, [-60, -9, 18, 9]); });
    var TP = fs.map(function (f) { for (var g = THR; g < THR + FLY; g++) if (hp(g).x + 8 >= f.x - 8) return g; return THR + FLY; });
    fs.forEach(function (f, i) { hit(t, f, TP[i], { dmg: [250, 200, 160][i], kb: 2, stop: i === 0 ? 80 : 0, shake: i === 0 ? 5 : 1, star: 12, col: '#DDE8F4', sparks: 8, num: [0, -8 - i * 8] });
      f.pose = function (g) { return g >= TP[i] && g < CRASH ? { anim: 'hurt_air', tick: (Math.floor((g + i * 50) / 80) & 1) ? 0 : 2, keep: 1 } : null; };
      if (i > 0) HL.forEach(function (h) { hit(t, f, h, { kb: -[0, 12, 18][i], stop: 0, shake: i === 2 ? 2 : 0, star: 0, sparks: 0 }); }); });
    c.fx.push({ type: 'speed', g0: THR, x0: MX, x1: W, y0: GY - 54, y1: GY - 30, n: 8, seed: 3, life: 220, col: '#FFF4D8' });
    c.fx.push({ type: 'glint', g0: UP - 40, x: MX + 6, y: GY - 46, s: 9, life: 220, col: '#FFFFFF' }); ringFx(c, WAKE, MX + 10, GY - 38, 12, '#9FE8FF', '#E8FFF9', 200);
    [0, 1, 2].forEach(function (i) { var f = fs[i]; kill(t, f, CRASH + i * 20, { dmg: [450, 300, 300][i], death: 'launch', launch: [[240, -640, 13], [300, -700, -12], [360, -600, 15]][i], stop: i === 0 ? 160 : 0, shake: i === 0 ? 10 : 0, big: i === 0, col: '#FFD23C', num: [0, -14 - i * 10] }); });
    window.BEATS.boom(c, CRASH, fs[0].x + 4, GY - 26, { r: 50, n: 20, cols: ['#FFD23C', '#FFF4D8'] });
    return fin(t, 2400, TP[2] + 20);
  });

  /* ================================================================ CREW 8. BISCUIT: SNACK TIME (mythical): the rest of the kraken eats the row */
  function bucketFn(x, y) { if (y < -12 || y > 0) return null; var hw = 8 + (-y) / 12 * 1.5; if (y <= -10) { return Math.abs(x) <= 10 ? (y === -12 ? '#E0A86A' : '#C88A4E') : null; } if (Math.abs(x) > hw) return null;
    if (y === -8 || y === -3) return '#6E7C92'; if (x > hw - 4) return '#6A3E20'; if ((Math.floor(x + 20) % 6) === 0) return '#7A4A26'; return '#9A6236'; }
  function babyFn(red) { return function (x, y) { var d = (x * x) / 81 + ((y + 1) * (y + 1)) / 64, dome = y < -3 && (x * x) / 49 + ((y + 7) * (y + 7)) / 64 <= 1;
      if (y < -13 && y > -18 && Math.abs(x) < 4 - (-y - 13) * 0.4) return y > -15 ? '#E8B23E' : '#1C2233';
      if (d > 1 && !dome) return null;
      if (dome && y < -9 && ((x + 20) % 5) === 1 && ((y + 20) % 3) === 0) return '#F2B080';
      if (y > -5 && y < 0 && ((x > -6 && x < -2) || (x > 1 && x < 5))) { var ex = x < 0 ? -4 : 3; if (red) return (x === ex - 1 && y === -4) ? '#FFE0E8' : '#FF2E63'; return (x === ex - 1 && y === -4) ? '#FFFFFF' : '#0A1226'; }
      if (y > 1 && y < 3 && (x < -5 || x > 5)) return '#FF7FA8';
      if (x > 4 && y > -6) return '#E8A86A'; return '#FFD9A0'; }; }
  function cookie(X, x, y, fr) { x = R(x); y = R(y); rect(X, OUT, x - 4, y - 3, 9, 8); rect(X, '#D8A050', x - 3, y - 2, 7, 6); rect(X, '#F0C070', x - 3, y - 2, 7, 1); rect(X, '#B07830', x + 2, y - 1, 1, 5); rect(X, '#8A5A20', x - 2 + fr, y, 1, 1); rect(X, '#8A5A20', x + 1, y + 2 - fr, 1, 1); rect(X, '#8A5A20', x - 1, y + 3 - fr, 1, 1); }
  function tentacle(X, P, gr, r0, back) { var pts = [], n = 44, i; for (i = 0; i <= n; i++) { var s = i / n; if (s > gr) break; var b = bez(P[0], P[1], P[2], P[3], s); pts.push([b[0], b[1], Math.max(1, R(lerp(r0, 1.5, s)))]); } if (pts.length < 2) return;
    tube(X, pts, back ? '#5A0E34' : '#8A1A50', back ? '#7A1A48' : '#C02A62');
    for (i = 3; i < pts.length - 3; i += 3) { var a = pts[i + 1], b2 = pts[i - 1], nx = -(a[1] - b2[1]), ny = a[0] - b2[0], l = Math.hypot(nx, ny) || 1, o = pts[i][2] - 1; if (o < 2) continue; var sx = pts[i][0] + nx / l * o, sy = pts[i][1] + ny / l * o; rect(X, '#FF7FA8', sx - 1, sy - 1, 2, 2); rect(X, '#FFC0D0', sx - 1, sy - 1, 1, 1); } }
  reg('biscuit', { name: 'SNACK TIME', rarity: 'mythical', slot: 'CREW', who: 'BISCUIT', idea: 'The baby kraken in the bucket drops its biscuit among them; its eyes go red; the rest of the kraken rises through their deck and drags the row under.',
    nums: { dmg: '3,000', hits: '1 + GRAB', rech: '40 s', reach: 'EVERYTHING' }, main: { box: [120, 0, 256, 144] } }, function () {
    var t = T({ name: 'SNACK TIME', crowd: [['m1_swinger', REG], ['m1_hatch', REG], ['m1_chief', ELI]] }), c = t.c, fs = t.foes;
    var TOSS = 300, LAND = 620, RED = 740, EYE = 820, T0 = 960, GRAB = 1380, PULL = 1680, BACK = 2160, EAT = 2480, CK = [196, GY - 3];
    var TE = [T0, T0 + 90, T0 + 40], BG = [[204, T0 + 140, -1], [250, T0 + 200, 1]];
    function ckPos(g) { if (g < TOSS) return [MX + 11, GY - 17 - ((Math.floor(g / 160) & 1))]; if (g < LAND) { var u = (g - TOSS) / (LAND - TOSS); return [lerp(MX + 11, CK[0], u), lerp(GY - 17, CK[1], u) - Math.sin(PI * u) * 52]; }
      if (g < BACK) return CK; if (g < EAT) { var v = (g - BACK) / (EAT - BACK); return [lerp(CK[0], MX + 2, v), lerp(CK[1], GY - 24, v) - Math.sin(PI * v) * 60]; } return null; }
    var red = function (g) { return g >= RED && g < EAT + 80; };
    t.paint('back', function (X, g) { var bob = (Math.floor(g / 160) & 1) && g < RED ? 1 : 0, sh = red(g) && g < PULL ? ((Math.floor(g / 40) & 1) ? 1 : -1) : 0;   // Biscuit in the bucket
      raster(X, bucketFn, MX, GY, 0, [-11, -13, 11, 1]); raster(X, babyFn(red(g)), MX + sh, GY - 19 - bob, 0, [-10, -15, 10, 8]);
      for (var k = 0; k < 4; k++) { var side = k < 2 ? -1 : 1, wig = ((Math.floor(g / 140) + k) & 1), pts = [], bx0 = MX + side * (k % 2 ? 4 : 8);   // little tentacles spilling over the rim
        for (var j = 0; j <= 6; j++) { var q = j / 6; pts.push([bx0 + side * (2 + q * 4) + (q > 0.7 ? -side * (q - 0.7) * 8 : 0), GY - 13 + q * (k % 2 ? 6 : 10) + (q > 0.6 ? wig : 0), 1]); }
        tube(X, pts, '#FFD9A0', null); rect(X, '#FF7FA8', pts[3][0], pts[3][1], 1, 1); rect(X, '#FF7FA8', pts[5][0], pts[5][1], 1, 1); }
      if (g >= EAT && g < EAT + 400) { var ch = Math.floor((g - EAT) / 90) & 1; rect(X, OUT, MX - 2, GY - 15, 5, 3); rect(X, ch ? '#7A3A2A' : '#FF7FA8', MX - 1, GY - 14, 3, 1); } });
    t.paint('back', function (X, g) { if (g < EYE || g > PULL + 500) return; var u = g < T0 + 200 ? eo((g - EYE) / (T0 + 200 - EYE)) : 1 - ei(clamp((g - PULL - 100) / 400, 0, 1)), y = lerp(H + 40, GY - 84, u), bl = g > GRAB + 80 && g < GRAB + 150;   // the eye under their ship
      raster(X, function (x, yy) { var d = x * x / 900 + yy * yy / 400; if (d > 1) return null; var e = x * x / 420 + yy * yy / (bl ? 4 : 160); if (e <= 1) { if (bl) return '#5A0E34'; var ir = x * x + yy * yy * 1.3; if (ir < 110) { if (Math.abs(yy) < 2.4 && Math.abs(x) < 8) return OUT; if (x < -2 && yy < -3 && ir < 60) return '#FFC0D0'; return ir < 50 ? '#FF5C84' : '#FF2E63'; } return e > 0.8 ? '#C8A0A8' : '#FFE8E0'; } if (yy < 0 && d > 0.7) return '#3A0820'; return yy < -4 ? '#7A1A48' : '#5A0E34'; }, 226, y, -0.08, [-31, -21, 31, 21]); });
    function wrapP(f, i, g) { var p = f.posAt(Math.min(g, PULL)), bx = f.x + 12, tight = clamp((g - GRAB) / 140, 0, 1), down = g > PULL ? ei(clamp((g - PULL) / 320, 0, 1)) * 170 : 0, w = Math.sin(g / 130 + i) * 4 * (1 - tight);
      return [[bx, H + 16 + down], [bx + 8 + w, GY - 64 + down], [lerp(p.x - 30, p.x - 20, tight), lerp(GY - 104, GY - 80, tight) + down], [lerp(p.x - 24, p.x - 8, tight) + w, lerp(GY - 44, GY - 32, tight) + down]]; }
    t.paint('back', function (X, g) { BG.forEach(function (b, k) { if (g < b[1]) return; var gr = eo((g - b[1]) / 360), dn = g > PULL ? ei(clamp((g - PULL) / 320, 0, 1)) * 170 : 0, sw = Math.sin(g / 160 + k * 2) * 14;   // two more, behind
        tentacle(X, [[b[0], H + 16 + dn], [b[0] + 4, GY - 50 + dn], [b[0] + sw * b[2], GY - 110 + dn], [b[0] - 10 * b[2] + sw, GY - 126 + dn]], gr, 9, true); }); });
    t.paint('back', function (X, g) { fs.forEach(function (f, i) { if (g < TE[i] - 40 || g > PULL + 600) return; var hx = f.x + 12;   // the holes they come through
      X.fillStyle = OUT; for (var dy = -3; dy <= 3; dy++) { var w = R(12 * Math.sqrt(1 - dy * dy / 12)); X.fillRect(hx - w, GY + 3 + dy, 2 * w + 1, 1); } X.fillStyle = '#06040C'; for (dy = -2; dy <= 2; dy++) { var w2 = R(10 * Math.sqrt(1 - dy * dy / 8)); X.fillRect(hx - w2, GY + 3 + dy, 2 * w2 + 1, 1); }
      for (var k = 0; k < 4; k++) { var px = hx - 10 + k * 6; rect(X, OUT, px - 1, GY - 2 - (k & 1) * 2, 4, 4 + (k & 1) * 2); rect(X, '#8A5A34', px, GY - 1 - (k & 1) * 2, 2, 2 + (k & 1) * 2); } }); });
    t.paint('front', function (X, g) { fs.forEach(function (f, i) { if (g < TE[i]) return; var gr = eo(clamp((g - TE[i]) / 380, 0, 1)); tentacle(X, wrapP(f, i, g), gr, 8, false); }); });
    t.paint('front', function (X, g) { var p = ckPos(g); if (p) cookie(X, p[0], p[1], g > TOSS && g < LAND ? (Math.floor(g / 60) & 1) : 0);   // the biscuit, out and home (a small one flicks it back)
      if (g > BACK - 200 && g < BACK + 220) { var u = g < BACK ? eo((g - BACK + 200) / 200) : 1 - ei((g - BACK) / 220); tentacle(X, [[CK[0] + 8, GY + 6], [CK[0] + 10, GY - 10], [CK[0] - 4, GY - 22], [CK[0] - 4, GY - 6]], u, 3, false); } });
    c.dim = function (g) { return g < RED ? 0 : g < BACK ? 0.5 * clamp((g - RED) / 220, 0, 1) : 0.5 * (1 - clamp((g - BACK) / 400, 0, 1)); };
    c.shakes.push({ g: RED, amp: 2, dur: 300, dir: 'y' }); c.shakes.push({ g: T0, amp: 6, dur: 420, dir: 'xy' });
    parts(c, RED, MX, GY - 20, 8, ['#FF2E63', '#FFC0D0'], { spd: [40, 100], life: 380 });
    fs.forEach(function (f, i) { c.fx.push({ type: 'debris', g0: TE[i], x: f.x + 12, y: GY - 2, n: 14, seed: 5 + i, spd: [120, 280], ang: [-2.8, -0.4], grav: 900, life: 620, cols: [COL.wood, COL.woodL, COL.woodD], size: 2 });
      f.pose = function (g) { return g >= GRAB - 120 && g < PULL ? { anim: 'hurt_air', tick: (Math.floor((g + i * 40) / 80) & 1) ? 0 : 2, keep: 1, dx: g >= GRAB ? ((Math.floor(g / 40) & 1) ? 1 : 0) : 0 } : g >= LAND && g < GRAB - 120 ? { anim: 'hit', tick: 1, keep: 1 } : null; };
      hit(t, f, GRAB + i * 30, { dmg: i === 0 ? 600 : 0, kb: 0, stop: i === 0 ? 60 : 0, shake: 3, star: 0, sparks: 8, sparkCols: ['#FF2E63', '#FFC0D0'], num: [0, -16] });
      kill(t, f, PULL + i * 25, { dmg: 2400, size: i === 0 ? 4 : 3, death: 'sink', stop: i === 0 ? 200 : 0, shake: i === 0 ? 12 : 0, big: i === 0, star: 0, sparks: 0, col: '#FF2E63', ncol: COL.pale, nshade: '#FF2E63', num: [0, -30 - i * 10], numLife: 1000 });
      parts(c, PULL + 220 + i * 40, f.x + 12, GY - 2, 18, ['#E8FFF9', '#9FE8FF', '#5FD4FF'], { spd: [140, 300], ang: [-2.0, -1.1], grav: 700, life: 700, seed: 60 + i }); });
    parts(c, EAT, MX, GY - 24, 10, ['#D8A050', '#8A5A20'], { spd: [40, 110], life: 420, size: 1 });
    return fin(t, 2800, GRAB + 40);
  });

  window.CREWFRUIT = { keys: LIST.map(function (m) { return m.key; }), meta: LIST, RAR: RAR };
})();
