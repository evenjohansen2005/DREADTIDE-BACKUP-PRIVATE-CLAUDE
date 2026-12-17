/* THE WEAPON REVEAL, ROUND 2 (brief 097, 2026-12-15): the reveal SHOWS how insane the item is.
   window.FINALE2 = { variants: ['hero','altar'], play(ctx, item, opts, done), frame(ctx, item, opts, ms), ready(cb), plan(item, opts), flashes(item, opts), errors() }
   item = { id (m4 id), name, rarity 0..6, grade 'F'..'S', serial, oneIn, mark (null | 'thunderstruck'), dmg, equippedDmg }
   opts = { variant: 'hero' | 'altar', drawBackdrop(ctx, ms) optional, choice, choiceT (frame only: draw the outro of a choice) }; done('equip' | 'collect').
   Every frame is a pure function of (item, opts, ms): the demo is the weapon's REAL m4 clip, seeked to the exact ms on a hidden dojo canvas (#lab)
   and copied in at 0.8 (5 screen px per art px -> 4: whole pixels). The world around it (captain, weapon, rays) is drawn at 4 screen px per art px too.
   Needs before it: shared/state.js, shared/people.js, dojo engine + labclips/clips/clips2/skills, m4 base/weapons/arts/items_a-d (all read-only).
   Copied from finale.js (brief 093, read-only): helpers, the torn sail, the seal, the buttons, the bag. */
(function () {
  'use strict';
  var R = Math.round, PI2 = Math.PI * 2, D2R = Math.PI / 180;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eb(u) { u = clamp(u, 0, 1); var c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(h1, h2, u) { var a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), o = '#'; [16, 8, 0].forEach(function (s) { var v = R(lerp((a >> s) & 255, (b >> s) & 255, u)); o += (v < 16 ? '0' : '') + v.toString(16); }); return o; }

  /* ------------------------------------------------ ladders and knobs (every number here is a knob) */
  var LAD = [
    { n: 'COMMON', c: '#C8D0DC', d: '#3A4660' }, { n: 'UNCOMMON', c: '#5CE06A', d: '#1E6A34' }, { n: 'RARE', c: '#4AA0FF', d: '#1E3E7A' },
    { n: 'EPIC', c: '#B060FF', d: '#3A1670' }, { n: 'LEGENDARY', c: '#FFD23C', d: '#8A4A08' }, { n: 'MYTHICAL', c: '#FF2E63', d: '#6A0A26' }, { n: 'CALAMITY', c: '#19D3C5', d: '#0B1026' }];   // brief 101: CALAMITY = the sea (teal on abyss navy, foam crests): ART-DIRECTION rule 3
  /* CALAMITY = the most colourful: four saturated colours in solid bands (never a moving rainbow shimmer: that colour code means Robux) */
  var CALP = ['#E8FFF9', '#19D3C5', '#19D3C5', '#19D3C5'];   // brief 101: no rainbow (097): foam crest over teal bands; the sky bands use CALSKY (navy -> teal)
  var CALSKY = ['#0B1026', '#0B1026', '#0B1026', '#19D3C5'];
  var GRADE = { F: '#9A8C7A', E: '#C9BFA6', D: '#6FD27E', C: '#5CB0FF', B: '#C08AFF', A: '#FFD23C', S: '#FF4A6A' }, GI = { F: 0, E: 1, D: 2, C: 3, B: 4, A: 5, S: 6 };
  var GRADE_ADD = 0.2;                                    // S adds +20% time, F adds 0
  var TOSS = 800, SHORT = [2500, 2500, 2700], SHORT_IN = 450;   // brief 101: short card = 450 ms intro + >= 2,050 ms card             // ms to the bag (toss) / to the buttons (short card) for COMMON, UNCOMMON (grade C+), RARE
  /* full shows, ms before the grade factor: [intro, demo, splash, card]  (HERO) and [open, rise, splash, card] (ALTAR); sums 2500 / 3500 / 4500 / 5500 */
  var FULL_H = { 3: [350, 1300, 0, 2000], 4: [450, 1500, 600, 2100], 5: [600, 1900, 600, 2300], 6: [800, 2200, 600, 2600] };   // brief 101 (lead, owner: 'too fast'): the card holds >= 2,000 ms before the buttons
  var FULL_A = { 3: [350, 750, 0, 2000], 4: [450, 900, 600, 2100], 5: [600, 1200, 600, 2400], 6: [800, 1500, 600, 2800] };
  var ALTAR_DEMO = { 3: 1300, 4: 1500, 5: 1900, 6: 2200 };   // ALTAR plays the demo after EQUIP NOW
  var MARK_MS = 520, WIPE = 140, AFK = 6000, OUT = 900, VS_MS = 600;
  var SHK = [0, 0, 2, 3, 5, 7, 9];
  /* the element of each m4 weapon (m4 has no element field: this table is read from each weapon's idea text in items_a-d.js) */
  var ELEM = { starforge: 'fire', comet: 'fire', piston: 'fire', lantern: 'fire', lighthouse: 'fire',
    starglass: 'ice', aurora: 'ice', hourglass: 'ice',
    skysail: 'lightning', belltoll: 'lightning', mainmast: 'lightning', frameblade: 'lightning',
    tideglass: 'water', coral: 'water', clamshell: 'water', serpent: 'water', whale: 'water', worldanchor: 'water', horizon: 'water', figurehead: 'water', oar: 'water', mop: 'water', boathook: 'water' };
  var STATE_S = { spyglass: 1 };
  var INK = '#140C1C', CREAM = '#F4ECD8', GOLD = '#FFC440', UP = '#5CE06A', GREY = '#9A9AA8', BOLT = '#7A5CFF', BOLTL = '#D8D0FF';
  var K4 = 4, HOLD = ['idle', 0, 56.25], EQ_POSE = ['land', 0, 101.25];   // idle faces the viewer (attack poses show his back); a long weapon is raised to 45 deg so it clears his head                                             // screen px per art px for the world
  var PANEL = { x: 128, y: 40, w: 1024, h: 576 };         // the demo window: the dojo canvas (1280x720 at 5x) at 0.8
  var EQ = { x: 690, y: 572, w: 330, h: 96 }, CO = { x: 1044, y: 584, w: 200, h: 72 }, BAG = [1080, 620];
  var HERO = { fx: 250, fy: 668 }, ALT = { fx: 196, fy: 668, cx: 600, cy: 664, wx: 600, wy: 290 };

  /* ------------------------------------------------ setup */
  var E = null, M4 = null, ok = false, waiters = [], ERR = [], IMG = {}, BG = null, LO = null, LX = null, lab = null, demoOK = false;
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.src = base + 'deck-' + k + '.png'; IMG[k] = im; });
  LO = document.createElement('canvas'); LO.width = 320; LO.height = 180; LX = LO.getContext('2d'); LX.imageSmoothingEnabled = false;

  /* ------------------------------------------------ weapons */
  var COPIES = {};
  function wdef(id) { return window.M4ART && M4ART[id]; }
  function wlen(id) { var d = wdef(id), s = STATE_S[id] || 0; return d ? (d.lenAt ? d.lenAt(s) : d.len) : 20; }
  function copyAt(id, k, tag) { var key = id + tag + R(k * 100); if (COPIES[key]) return COPIES[key]; var d = wdef(id), c = {}; for (var q in d) c[q] = d[q]; c.id = d.id + '_' + tag + R(k * 100); c.k = k; return (COPIES[key] = c); }
  function heldDef(id) { var L = wlen(id); return copyAt(id, Math.min(M4.SCALE, 1.25 * 58 / L), 'f2h'); }      // in his hand: a calamity is capped at 1.25x his height
  function floatDef(id) { return copyAt(id, clamp(78 / wlen(id), 1.1, 3.2), 'f2f'); }                      // floating over the altar: about 78 art px = 312 screen px
  function splashDef(id) { return copyAt(id, clamp(170 / wlen(id), 1.4, 7), 'f2s'); }                     // the splash: about 170 art px = 680 screen px
  function smallDef(id) { return copyAt(id, clamp(30 / wlen(id), 0.8, 2), 'f2t'); }                       // the toss
  function holdAng(id) { return wlen(id) * kOf(heldDef(id)) > 48 ? 45 : HOLD[2]; }
  function kOf(d) { return d.k || M4.SCALE; }
  function q64(a) { return R(a / 5.625) * 5.625; }
  /* a weapon with its grip at (gx, gy), sc screen px per art px; aura = outline rings in col (array = one colour per ring) */
  function wGrip(V, d, id, ang, gx, gy, sc, aura, alpha) {
    var s = STATE_S[id] || 0, r = M4.raster(d, ang, s, 0, false); V.save(); V.imageSmoothingEnabled = false; var A0 = alpha === undefined ? 1 : clamp(alpha, 0, 1);
    if (aura) { [[3, 0.3], [2, 0.6], [1, 1]].forEach(function (q, i) { var col = Array.isArray(aura) ? aura[i % aura.length] : aura, sl = M4.silW(d, ang, s, 0, false, col), o = q[0] * sc; V.globalAlpha = q[1] * A0;
      [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { V.drawImage(sl.c, R(gx - sl.ox * sc + v[0] * o), R(gy - sl.oy * sc + v[1] * o), sl.c.width * sc, sl.c.height * sc); }); }); }
    V.globalAlpha = A0; V.drawImage(r.c, R(gx - r.ox * sc), R(gy - r.oy * sc), r.c.width * sc, r.c.height * sc); V.restore();
    return { gx: gx, gy: gy, L: wlen(id) * kOf(d) * sc, ang: ang };
  }
  /* centred on (cx, cy) */
  function wAt(V, d, id, ang, cx, cy, sc, aura, alpha) { var L = wlen(id) * kOf(d), a = ang * D2R; return wGrip(V, d, id, ang, cx - 0.5 * L * Math.sin(a) * sc, cy + 0.5 * L * Math.cos(a) * sc, sc, aura, alpha); }

  /* ------------------------------------------------ the captain, at 4x (the dojo's own sprites: feet at 100,130 of 200x150; no weapon, no builder arc) */
  function plen(anim) { return Math.max(1, window.PEOPLE.len(E.hero, anim)); }
  function capSpr(anim, tick) { return E.spr(E.hero, anim, tick, false, '#010101', '', 1); }
  function drawCap(V, anim, tick, fx, fy, k) { k = k || K4; var s = capSpr(anim, tick); V.save(); V.imageSmoothingEnabled = false; V.drawImage(s, 0, 0, 200, 150, R(fx - 100 * k), R(fy - 130 * k), 200 * k, 150 * k); V.restore(); }
  function gripOf(anim, tick) { var g = M4.grip(anim, tick, false); return g || M4.grip('idle', 0, false) || { dx: 8, dy: -30, ang: 40 }; }
  /* the captain holding the weapon in a pose: returns where the weapon is (for arcs and glows) */
  function capHold(V, sh, anim, tick, fx, fy, o) {
    o = o || {}; var g = gripOf(anim, tick), hx = fx + g.dx * K4, hy = fy + g.dy * K4, ang = o.ang === undefined ? g.ang : o.ang, d = heldDef(sh.it.id);
    var back = g.dx < -1 || !!o.behind;   // a back hand holds it behind him (brief 101: o.behind = raised over his head, his head and hand in front of the grip)
    if (back) wGrip(V, d, sh.it.id, q64(ang), hx, hy, K4, o.aura);
    drawCap(V, anim, tick, fx, fy);
    var w = back ? { gx: hx, gy: hy, L: wlen(sh.it.id) * kOf(d) * K4, ang: q64(ang) } : wGrip(V, d, sh.it.id, q64(ang), hx, hy, K4, o.aura);
    return w;
  }

  /* ------------------------------------------------ pixel helpers */
  function rect(V, x, y, w, h, c) { V.fillStyle = c; V.fillRect(R(x), R(y), R(w), R(h)); }
  function disc(V, x, y, r, col, a, sy) { if (r <= 0) return; V.fillStyle = rgba(col, a); V.beginPath(); V.ellipse(x, y, r, r * (sy || 1), 0, 0, PI2); V.fill(); }
  function glow(V, x, y, r, col, a, sy) { for (var k = 4; k >= 1; k--) disc(V, x, y, r * k / 4, col, a * 0.32, sy); }
  function pline(V, x0, y0, x1, y1, w, col) { V.fillStyle = col; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / Math.max(1, w * 0.5))); for (var i = 0; i <= n; i++) V.fillRect(R(lerp(x0, x1, i / n) - w / 2), R(lerp(y0, y1, i / n) - w / 2), w, w); }
  function pathPx(V, pts, w, col) { for (var i = 1; i < pts.length; i++) pline(V, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, col); }
  /* rays on the low-res FX canvas (4 screen px per pixel); cols cycles per ray */
  function rays(C, x, y, n, len, w, cols, a, rot, r0) {
    for (var i = 0; i < n; i++) { var an = rot + i * PI2 / n, h = w / 2 * (0.7 + 0.6 * hash(i, 3)), l = len * (0.75 + 0.5 * hash(i, 9)), q = r0 || 0; C.fillStyle = rgba(cols[i % cols.length], a);
      C.beginPath(); C.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q); C.lineTo(x + Math.cos(an - h) * l, y + Math.sin(an - h) * l); C.lineTo(x + Math.cos(an + h) * l, y + Math.sin(an + h) * l); C.closePath(); C.fill(); }
  }
  function sparks(V, x, y, age, n, cols, seed, sp, sz) {
    if (age < 0 || age > 650) return; var rr = rng(seed), s = age / 1000, z = sz || 6;
    for (var i = 0; i < n; i++) { var an = rr() * PI2, v = (180 + rr() * 380) * (sp || 1), px = x + Math.cos(an) * v * s, py = y + Math.sin(an) * v * s * 0.8 + 700 * s * s, k = age > 450 ? z - 2 : z;
      if (k > 0) rect(V, px, py, k, k, i % 3 ? cols[i % cols.length] : '#FFFFFF'); }
  }
  function dust(V, x, y, age, n, seed, spread) {
    if (age < 0 || age > 700) return; var rr = rng(seed), u = age / 700;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, sp = 30 + rr() * (spread || 120), px = x + side * (16 + sp * eo(u)), py = y - 4 - rr() * 14 - 30 * eo(u) * rr(), s = R((8 + rr() * 12) * (1 - u * 0.8) / 4) * 4;
      if (s >= 4) rect(V, px - s / 2, py - s / 2, s, s, u < 0.5 ? '#D8B888' : '#A88A68'); }
  }
  function ring(V, x, y, r, th, sy, col, a) { if (r <= 1) return; V.fillStyle = rgba(col, a); var n = Math.max(24, R(r * 3)); for (var q = 0; q < n; q++) { var an = q / n * PI2; V.fillRect(R(x + Math.cos(an) * r - th / 2), R(y + Math.sin(an) * r * sy - th / 2), th, th); } }
  function fmtN(n) { n = Math.max(1, R(n)); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function ord(n) { var s = ['TH', 'ST', 'ND', 'RD'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  /* big text with a thick ink outline; fill = one colour or a list of colour bands (top to bottom) */
  function bigText(V, txt, x, y, size, fill, al, hi) {
    V.save(); V.font = size + 'px "Jersey 25"'; V.textAlign = al || 'left'; V.textBaseline = 'middle'; V.lineJoin = 'round';
    var o = Math.max(4, R(size / 14)); V.fillStyle = INK; V.fillText(txt, x + o, y + o * 1.4); V.lineWidth = o * 2; V.strokeStyle = INK; V.strokeText(txt, x, y);
    if (Array.isArray(fill)) { var h = size * 0.72, top = y - h / 2; fill.forEach(function (c, i) { V.save(); V.beginPath(); V.rect(x - 4000, top + h * i / fill.length - (i ? 0 : 60), 8000, h / fill.length + (i === fill.length - 1 ? 60 : 0)); V.clip(); V.fillStyle = c; V.fillText(txt, x, y); V.restore(); }); }
    else { V.fillStyle = fill; V.fillText(txt, x, y); if (hi) { V.save(); V.beginPath(); V.rect(x - 4000, y - size, 8000, size * 0.62); V.clip(); V.fillStyle = hi; V.fillText(txt, x, y); V.restore(); } }
    V.restore();
  }

  /* ------------------------------------------------ the plan: one show = item + variant -> phase times */
  function plan(item, opts) {
    var v = (opts && opts.variant) === 'altar' ? 'altar' : 'hero', r = clamp(item.rarity | 0, 0, 6), gi = GI[item.grade] === undefined ? 3 : GI[item.grade], gf = 1 + GRADE_ADD * gi / 6;
    var mk = item.mark === 'thunderstruck' ? MARK_MS : 0, kind = r <= 1 && gi <= 2 ? 'toss' : r <= 2 ? 'short' : 'full', p = { mk: mk };
    var eq = item.equippedDmg || 0, dmg = item.dmg || 0, worse = eq > 0 && dmg < eq, pct = eq > 0 ? R((dmg / eq - 1) * 100) : null;
    if (kind === 'toss') { p.i0 = mk; p.i1 = p.T = mk + TOSS; }
    else if (kind === 'short') { var Ts = R(SHORT[r] * gf); p.i0 = mk; p.i1 = mk + SHORT_IN; p.d0 = p.d1 = p.s0 = p.s1 = p.i1; p.c0 = p.i1; p.T = mk + Ts; }
    else { var ph = (v === 'hero' ? FULL_H : FULL_A)[r].map(function (x) { return R(x * gf); }); p.i0 = mk; p.i1 = mk + ph[0]; p.d0 = p.i1; p.d1 = p.d0 + ph[1]; p.s0 = p.d1; p.s1 = p.s0 + ph[2]; p.c0 = p.s1; p.T = p.c0 + ph[3]; }
    var demoLen = kind === 'full' ? (v === 'hero' ? p.d1 - p.d0 : R(ALTAR_DEMO[r] * gf)) : 0;
    var cols = r === 6 ? CALP : [LAD[r].c, mix(LAD[r].c, '#FFFFFF', 0.45)];
    var sh = { v: v, it: item, r: r, gi: gi, gf: gf, kind: kind, p: p, T: p.T, col: LAD[r].c, dk: LAD[r].d, cols: cols, worse: worse, pct: pct, elem: ELEM[item.id] || 'none', seed: (item.serial || 7) * 7 + 3, demoLen: demoLen };
    sh.win = demoWindow(sh, demoLen - 2 * WIPE);
    sh.out = kind === 'toss' ? 400 : (v === 'altar' && kind === 'full' ? 320 + demoLen + 700 : OUT);
    return sh;
  }
  /* the slice of the m4 clip that the demo shows: it ends ~380 ms after the hit nearest the clip's best frame */
  function demoWindow(sh, L) {
    if (!demoOK || L <= 0) return null; var c; try { c = E.get('m4', sh.it.id + '_s'); } catch (e) { return null; } if (!c) return null;
    var real = c.realDur(), best = c.best === undefined ? real * 0.45 : c.realOf(Math.floor(c.best)), f = c.foes[0], hits = f ? f.hits.map(function (h) { return { r: c.realOf(h.g), g: h.g }; }) : [];
    var hit = null; hits.forEach(function (h) { if (!hit && h.r >= best - 150) hit = h; }); if (!hit && hits.length) hit = hits[hits.length - 1]; if (!hit) hit = { r: best, g: c.warp(best) };
    var end = Math.min(real, hit.r + 380), start = Math.max(0, end - L); if (end - start < L) end = Math.min(real, start + L);
    var fx = f ? f.posAt(hit.g).x : E.FX;
    return { key: 'm4/' + sh.it.id + '_s', clip: c, a: start, b: end, hit: hit.r, fx: fx };
  }

  /* ------------------------------------------------ backdrop (or the host's) */
  function backdrop(V, sh, t, opts) {
    if (opts && opts.drawBackdrop) { V.save(); opts.drawBackdrop(V, t); V.restore(); }
    else { if (!BG) { BG = document.createElement('canvas'); BG.width = 640; BG.height = 360; var b = BG.getContext('2d'); ['sky', 'ship', 'us', 'deck'].forEach(function (k) { if (IMG[k].naturalWidth) b.drawImage(IMG[k], 0, 0); }); }
      V.imageSmoothingEnabled = false; V.drawImage(BG, 0, 0, 640, 360, 0, 0, 1280, 720); }
    /* the world sinks into the rarity's own dark colour (never grey), stronger the rarer */
    var dim = [0.25, 0.28, 0.4, 0.5, 0.56, 0.62, 0.66][sh.r] * eo((t - sh.p.i0 + 150) / 400);
    if (sh.kind === 'toss') dim *= 0.5;
    V.fillStyle = rgba(mix(sh.dk, '#05030A', 0.35), dim); V.fillRect(0, 0, 1280, 720);
    if (sh.r === 6 && t > sh.p.i0) { var u = eo((t - sh.p.i0) / 700); for (var i = 0; i < 4; i++) { V.fillStyle = rgba(CALSKY[i], (i < 3 ? 0.4 : 0.16) * u); V.fillRect(0, i * 110, 1280, 110); } }   // calamity: the sky itself turns to the abyss (navy, a teal glow at the horizon)
  }

  /* ------------------------------------------------ ITS ELEMENT FILLS THE SCREEN */
  function element(V, sh, t, layer) {
    var e = sh.elem, a = t - sh.p.i0; if (a < 0 || sh.kind === 'toss') return; var u = eo(a / 900), n, i, rr;
    if (layer === 'back') {
      if (e === 'fire') { for (i = 0; i < 6; i++) { V.fillStyle = rgba(i < 3 ? '#FF8A2C' : '#E8402C', 0.07 * u); V.fillRect(0, 720 - 40 * (i + 1), 1280, 40 * (i + 1)); }
        n = 60 + sh.r * 10; for (i = 0; i < n; i++) { var sp = 90 + hash(i, 1) * 160, y = 760 - ((a * sp / 1000 + hash(i, 2) * 800) % 820), x = hash(i, 3) * 1280 + Math.sin(a / 300 + i) * 18, z = hash(i, 4) < 0.25 ? 12 : hash(i, 4) < 0.6 ? 8 : 4, life = 1 - (760 - y) / 820;
          rect(V, R(x / 4) * 4, R(y / 4) * 4, z, z, life > 0.6 ? '#FFD23C' : life > 0.3 ? '#FF8A2C' : '#E8402C'); } }
      if (e === 'water') { n = 8; for (i = 0; i < n; i++) { var cyc = 900 + hash(i, 5) * 500, ph = ((a + hash(i, 6) * cyc) % cyc) / cyc, side = i % 2 ? 1 : -1, x0 = side > 0 ? 1280 - hash(i, 7) * 260 : hash(i, 7) * 260;
          for (var k = 0; k < 9; k++) { var q = ph - k * 0.025; if (q < 0) continue; var px = x0 - side * q * (260 + hash(i, 8) * 200), py = 720 - (q * 900 - q * q * 820) * (0.7 + hash(i, 9) * 0.6), z = k < 2 ? 12 : 8; rect(V, R(px / 4) * 4, R(py / 4) * 4, z, z, k < 3 ? '#C8F4FF' : '#5FD4FF'); } }
        for (i = 0; i < 3; i++) { var wy = 690 - i * 14, off = (a * (0.05 + i * 0.03)) % 64; V.fillStyle = rgba(i ? '#5FD4FF' : '#C8F4FF', 0.45 * u); for (var wx = -64 + off; wx < 1280; wx += 64) V.fillRect(R(wx), wy, 36, 8); } }
      if (e === 'none' || sh.r === 6) { var cs = sh.cols; n = 34 + sh.r * 8; for (i = 0; i < n; i++) { var tw = (a / 90 + hash(i, 11) * 20) % 20; if (tw > 9) continue; var sx = R(hash(i, 12) * 316) * 4, sy = R(hash(i, 13) * 150) * 4, s = tw < 3 ? 4 : tw < 6 ? 8 : 4; V.fillStyle = rgba(cs[i % cs.length], u);
          V.fillRect(sx - s, sy, s * 2 + 4, 4); V.fillRect(sx, sy - s, 4, s * 2 + 4); } }
    }
    if (layer === 'front') {
      if (e === 'ice') { /* frost creeps in from the edges: blocks of white / cyan / blue */
        var fu = eo(a / 1600), cols = ['#FFFFFF', '#C8F4FF', '#5FD4FF', '#2A6FB0'];
        for (var side2 = 0; side2 < 4; side2++) { var Ln = side2 < 2 ? 160 : 90; for (i = 0; i < Ln; i++) { var d = R((14 + 40 * hash(i, side2 + 20) + 22 * hash(R(i / 3), side2 + 30)) * fu / 4) * 4 * (side2 < 2 ? 1 : 1.3);
            for (var l = 0; l < 4; l++) { var dd = d * (1 - l * 0.24); if (dd < 4) continue; V.fillStyle = rgba(cols[l], 0.85 - l * 0.12);
              if (side2 === 0) V.fillRect(i * 8, 0, 8, dd); else if (side2 === 1) V.fillRect(i * 8, 720 - dd, 8, dd); else if (side2 === 2) V.fillRect(0, i * 8, dd, 8); else V.fillRect(1280 - dd, i * 8, dd, 8); } } } }
      if (e === 'lightning') { /* a bolt crawls along the screen edges until the buttons come, then along the buttons */
        var tb = Math.floor(a / 70); if (t < sh.T) { for (i = 0; i < 2; i++) { var top = i === 0, pts = [], x2 = 0; while (x2 <= 1280) { pts.push([x2, (top ? 18 : 700) + (hash(tb + i * 9, R(x2)) - 0.5) * 26]); x2 += 40 + hash(R(x2), tb) * 40; } if ((tb + i) % 3 !== 0) { pathPx(V, pts, 8, rgba(BOLT, 0.8 * u)); pathPx(V, pts, 4, rgba(BOLTL, 0.95 * u)); } } } }
    }
  }
  function buttonArcs(V, sh, t, rects) {
    if (sh.elem !== 'lightning' && !sh.it.mark) return; var tb = Math.floor(t / 60);
    rects.forEach(function (b, j) { var per = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h], [b.x, b.y]], st = (tb * 0.11 + j * 0.37) % 1, pts = [], tot = 2 * (b.w + b.h);
      for (var k = 0; k <= 10; k++) { var d = ((st + k * 0.035) % 1) * tot, x, y; if (d < b.w) { x = b.x + d; y = b.y; } else if (d < b.w + b.h) { x = b.x + b.w; y = b.y + d - b.w; } else if (d < 2 * b.w + b.h) { x = b.x + b.w - (d - b.w - b.h); y = b.y + b.h; } else { x = b.x; y = b.y + b.h - (d - 2 * b.w - b.h); }
        pts.push([x + (hash(tb, k + j * 20) - 0.5) * 22, y + (hash(tb + 5, k + j * 20) - 0.5) * 22]); }
      pathPx(V, pts, 8, BOLT); pathPx(V, pts, 4, BOLTL); });
  }
  /* THUNDERSTRUCK: blue-violet arcs crawl along any weapon (code overlay from its grip, angle and length) */
  function weaponArcs(V, w, t, seed) {
    if (!w) return; var a = w.ang * D2R, ux = Math.sin(a), uy = -Math.cos(a), nx = Math.cos(a), ny = Math.sin(a), tb = Math.floor(t / 70);
    for (var j = 0; j < 2; j++) { var pts = [], n = 7; for (var k = 0; k <= n; k++) { var s = k / n, off = (k === 0 || k === n) ? 0 : (hash(tb + j * 31, k + seed) - 0.5) * 34; pts.push([w.gx + ux * w.L * s + nx * off, w.gy + uy * w.L * s + ny * off]); }
      if ((tb + j) % 4 === 3) continue; pathPx(V, pts, 8, BOLT); pathPx(V, pts, 4, BOLTL); }
    var tx = w.gx + ux * w.L, ty = w.gy + uy * w.L; if (tb % 2) { rect(V, tx - 10, ty - 2, 20, 4, BOLTL); rect(V, tx - 2, ty - 10, 4, 20, BOLTL); }
  }

  /* ------------------------------------------------ the torn sail (copied from finale.js) */
  function sailShape(w, h, seed, inflate) {
    var rr = rng(seed), rows = R(h / 4), out = [];
    for (var i = 0; i < rows; i++) { var jl = R(rr() * 4) * 4 + (i % 5 === 2 ? 12 : 0), jr = R(rr() * 4) * 4 + (i % 7 === 4 ? 16 : 0); out.push([-w / 2 + jl - inflate, i * 4 - h / 2, w - jl - jr + inflate * 2, 4]); }
    if (inflate) { out.push([-w / 2 + 8 - inflate, -h / 2 - inflate, w - 16 + inflate * 2, inflate]); out.push([-w / 2 + 8 - inflate, h / 2, w - 16 + inflate * 2, inflate]); }
    return out;
  }
  function fitFont(V, txt, max, size) { var s = size; V.font = s + 'px "Jersey 25"'; while (s > 26 && V.measureText(txt).width > max) { s -= 2; V.font = s + 'px "Jersey 25"'; } return s; }
  function sail(V, sh, cx, cy, sw, shh, unf) {
    if (unf <= 0) return; var r = sh.r, it = sh.it, cal = r === 6, seed = 31 + (it.serial || 7);
    V.save(); V.translate(cx, cy); V.rotate(-0.04); V.scale(unf, 1);
    V.fillStyle = INK; sailShape(sw, shh, seed, 7).forEach(function (q) { V.fillRect(q[0], q[1] + 8, q[2], q[3]); });
    V.fillStyle = INK; sailShape(sw, shh, seed, 6).forEach(function (q) { V.fillRect(q[0], q[1], q[2], q[3]); });
    var rows = sailShape(sw, shh, seed, 0), cloth = sh.col, shade = mix(sh.col, sh.dk, 0.5), hi = mix(cloth, '#FFFFFF', 0.45);
    rows.forEach(function (q, i, all) { var c = cal ? CALP[Math.min(3, Math.floor(i / all.length * 4))] : cloth; V.fillStyle = i < 2 ? mix(c, '#FFFFFF', 0.45) : i > all.length - 4 ? mix(c, '#140C1C', 0.35) : (i % 9 === 5 ? mix(c, shade, 0.35) : c); V.fillRect(q[0], q[1], q[2], q[3]); });
    V.fillStyle = rgba(cal ? '#140C1C' : sh.dk, 0.4); [-sw * 0.3, sw * 0.3].forEach(function (u) { V.fillRect(R(u), -shh / 2 + 6, 6, shh - 12); });
    var nm = (it.name || it.id || '').toUpperCase(), fs = fitFont(V, nm, sw - 70, 80); V.textAlign = 'center'; V.textBaseline = 'middle';
    V.fillStyle = cal ? '#FFFFFF' : hi; V.fillText(nm, 0, 5); V.fillStyle = INK; V.fillText(nm, 0, 0);
    V.restore();
  }
  function ribbon(V, txt, x, y, size, bg, fg, a) {
    if (a <= 0) return; V.save(); V.globalAlpha *= a; V.font = size + 'px "Jersey 25"'; var tw = V.measureText(txt).width + 36, h = size + 6;
    rect(V, x - tw / 2 - 5, y - 5, tw + 10, h + 12, INK); rect(V, x - tw / 2, y, tw, h, bg); rect(V, x - tw / 2, y, tw, 5, fg);
    V.textAlign = 'center'; V.textBaseline = 'middle'; V.fillStyle = INK; V.fillText(txt, x + 2, y + h / 2 + 4); V.fillStyle = fg; V.fillText(txt, x, y + h / 2 + 2); V.restore();
  }

  /* ------------------------------------------------ THE GRADE SEAL SLAMS: it falls, dents the deck, cracks spread */
  function sealAt(V, sh, t, x, y, t0) {
    var ga = t - t0, FALL = 210; if (ga < 0) return; var g = sh.it.grade || 'C', gc = GRADE[g] || '#FFFFFF', big = sh.gi >= 5, sc = big ? 1.12 : 0.92;
    var yy = ga < FALL ? lerp(-160, y, ei(ga / FALL)) : y, sqY = 1, sqX = 1;
    if (ga >= FALL && ga < FALL + 160) { var q = (ga - FALL) / 160; sqY = 1 - 0.22 * Math.sin(Math.PI * q) ; sqX = 1 + 0.14 * Math.sin(Math.PI * q); }
    if (ga >= FALL) { /* the dent and the cracks on the deck */
      var ca = ga - FALL, cu = eo(ca / 320), rr = rng(sh.seed + 77), nC = big ? 9 : 6;
      disc(V, x, y + 56 * sc, 88 * sc, '#140C1C', 0.55, 0.3); disc(V, x, y + 56 * sc, 60 * sc, '#05030A', 0.5, 0.26);
      for (var i = 0; i < nC; i++) { var an = (i / nC) * PI2 + rr() * 0.5, L = (70 + rr() * (big ? 150 : 90)) * cu, px = x, py = y + 56 * sc, pts = [[px, py]], segs = 4;
        for (var s = 1; s <= segs; s++) { an += (rr() - 0.5) * 0.9; px += Math.cos(an) * L / segs; py += Math.sin(an) * L / segs * 0.32; pts.push([px, py]); }
        pathPx(V, pts, 8, INK); pathPx(V, pts.map(function (p) { return [p[0], p[1] - 4]; }), 4, '#C9925A'); }
      if (ca < 700) { dust(V, x, y + 56 * sc, ca, big ? 22 : 14, sh.seed + 5, big ? 200 : 130); sparks(V, x, y + 30, ca, big ? 22 : 12, [gc, '#FFFFFF'], sh.seed + 9, 1, 8); }
      if (ca < 420) ring(V, x, y + 56 * sc, eo(ca / 420) * (big ? 260 : 170), 8, 0.32, gc, 0.9 * (1 - ca / 420));
    }
    V.save(); V.translate(x, yy); V.scale(sc * sqX, sc * sqY); V.rotate(-0.08);
    V.fillStyle = INK; for (var k = 0; k < 14; k++) { var a2 = k / 14 * PI2; V.beginPath(); V.arc(Math.cos(a2) * 60, Math.sin(a2) * 60, 16, 0, PI2); V.fill(); }
    V.beginPath(); V.arc(0, 0, 66, 0, PI2); V.fill();
    V.fillStyle = gc; for (k = 0; k < 14; k++) { a2 = k / 14 * PI2; V.beginPath(); V.arc(Math.cos(a2) * 58, Math.sin(a2) * 58, 11, 0, PI2); V.fill(); }
    V.beginPath(); V.arc(0, 0, 60, 0, PI2); V.fill(); V.fillStyle = '#1C1428'; V.beginPath(); V.arc(0, 0, 49, 0, PI2); V.fill();
    V.textAlign = 'center'; V.textBaseline = 'middle'; V.font = '128px "Jersey 25"'; V.lineJoin = 'round'; V.lineWidth = 10; V.strokeStyle = INK;
    V.fillStyle = mix(gc, INK, 0.5); V.fillText(g, 3, 9); V.strokeText(g, 0, 4); V.fillStyle = gc; V.fillText(g, 0, 4); V.fillStyle = mix(gc, '#FFFFFF', 0.6); V.save(); V.beginPath(); V.rect(-60, -60, 120, 46); V.clip(); V.fillText(g, 0, 4); V.restore();
    V.restore();
  }

  /* ------------------------------------------------ the card text block: rarity tag, mark tag, 1 in N, serial, THE Nth EVER, VS YOURS */
  function cardText(V, sh, t, L) {
    var it = sh.it, r = sh.r, a = t - sh.p.c0, C = Math.max(1, sh.T - sh.p.c0);
    sail(V, sh, L.sx, L.sy, L.sw, 112, eo(a / 260));
    if (r >= 3) ribbon(V, LAD[r].n, L.sx + L.sw * 0.28, L.sy - 104, 40, r === 6 ? '#0B1026' : sh.dk, r === 6 ? CALP[1] : sh.col, eo((a - 120) / 200));
    if (it.mark === 'thunderstruck') ribbon(V, 'THUNDERSTRUCK', L.sx - L.sw * 0.22, L.sy - 104, 40, '#1E1448', BOLTL, eo((a - 60) / 200));
    var na = eo((a - 200) / 220); if (na > 0) { V.save(); V.globalAlpha = na;
      var oneIn = '1 in ' + fmtN(it.oneIn || 2), fs = r >= 5 ? 76 : 64; bigText(V, oneIn, L.tx, L.ty, fs, r === 6 ? CALP : r >= 4 ? sh.col : CREAM, 'left', r >= 4 && r < 6 ? mix(sh.col, '#FFFFFF', 0.5) : null);
      V.font = fs + 'px "Jersey 25"'; var ow = V.measureText(oneIn).width; bigText(V, '#' + String(it.serial || 1).padStart(4, '0'), L.tx + ow + 26, L.ty + 6, 46, '#D8D0F0', 'left');
      if (it.serial && it.serial <= 10) bigText(V, 'THE ' + ord(it.serial) + ' EVER', L.tx, L.ty + 62, 50, r === 6 ? CALP : sh.col, 'left');
      V.restore(); }
    /* VS YOURS: counts up over 600 ms, green with an up arrow; worse = grey and small */
    if (sh.pct !== null) { var v0 = sh.p.c0 + R(C * 0.3), va = t - v0; if (va >= 0) { var cu = eo(va / VS_MS), val = R(sh.pct * cu), y = L.vy + (it.serial && it.serial <= 10 ? 30 : 0), x = L.tx, pop = va < VS_MS + 160 && va > VS_MS ? 1 + 0.12 * Math.sin(Math.PI * (va - VS_MS) / 160) : 1;
      V.save(); V.translate(x, y); V.scale(pop, pop);
      if (!sh.worse) { var sz = 84; V.fillStyle = INK; V.beginPath(); V.moveTo(0, -46); V.lineTo(40, 4); V.lineTo(16, 4); V.lineTo(16, 40); V.lineTo(-16, 40); V.lineTo(-16, 4); V.lineTo(-40, 4); V.closePath(); V.save(); V.translate(26, 6); V.fill(); V.restore(); V.translate(26, 0);
        V.fillStyle = UP; V.beginPath(); V.moveTo(0, -36); V.lineTo(30, 0); V.lineTo(10, 0); V.lineTo(10, 32); V.lineTo(-10, 32); V.lineTo(-10, 0); V.lineTo(-30, 0); V.closePath(); V.fill(); V.translate(-26, 0);
        var vt = '+' + String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '%'; bigText(V, vt, 70, 0, sz, UP, 'left', '#C8FFB0'); V.font = sz + 'px "Jersey 25"'; var pw = V.measureText(vt).width; bigText(V, 'DMG', 70 + pw + 18, 10, 46, '#C8FFB0', 'left'); }
      else { bigText(V, '-' + Math.abs(val) + '% DMG', 0, 0, 52, GREY, 'left'); }
      V.restore(); } }
  }

  /* ------------------------------------------------ the buttons (copied from finale.js; WORSE swaps which one is gold) */
  function bagIcon(V, x, y, s, col) { var p = function (a, b, w, h, c) { V.fillStyle = c; V.fillRect(R(x + a * s), R(y + b * s), R(w * s), R(h * s)); };
    p(-7, -3, 14, 12, INK); p(-6, -2, 12, 10, '#C9A87C'); p(-6, 5, 12, 3, '#8C6B4A'); p(-4, -6, 8, 4, INK); p(-3, -5, 6, 3, '#C9A87C'); p(-5, -3, 10, 1, '#8C6B4A'); p(-2, 0, 4, 4, col); }
  function goldBtn(V, b, txt, a, rise, bag, col) {
    var pul = 1 + 0.025 * Math.sin(a / 160); V.save(); V.translate(b.x + b.w / 2, b.y + b.h / 2 + rise); V.scale(pul, pul);
    disc(V, 0, 6, b.w * 0.62, GOLD, 0.16 + 0.06 * Math.sin(a / 160), 0.42);
    V.fillStyle = INK; V.fillRect(-b.w / 2 - 5, -b.h / 2 - 5, b.w + 10, b.h + 16); V.fillStyle = '#E07A10'; V.fillRect(-b.w / 2, -b.h / 2, b.w, b.h + 6);
    V.fillStyle = GOLD; V.fillRect(-b.w / 2, -b.h / 2, b.w, b.h - 4); V.fillStyle = '#FFF0A8'; V.fillRect(-b.w / 2, -b.h / 2, b.w, 7); V.fillRect(-b.w / 2, -b.h / 2, 7, b.h - 4);
    var gl = ((a % 1800) / 1800) * (b.w + 120) - 60 - b.w / 2; if (gl < b.w / 2 - 14) { V.fillStyle = 'rgba(255,255,255,0.55)'; V.fillRect(R(Math.max(-b.w / 2, gl)), -b.h / 2 + 7, 14, b.h - 11); }
    V.textAlign = 'center'; V.textBaseline = 'middle'; V.font = '64px "Jersey 25"'; var ox = bag ? 30 : 0; if (bag) bagIcon(V, -b.w / 2 + 44, 0, 3.4, col);
    V.fillStyle = '#FFF0A8'; V.fillText(txt, ox, 2); V.fillStyle = '#3A1A02'; V.fillText(txt, ox, -1); V.restore();
  }
  function darkBtn(V, b, txt, a, rise, fillU, bag, col) {
    var cy = b.y + rise; rect(V, b.x - 4, cy - 4, b.w + 8, b.h + 12, INK); rect(V, b.x, cy, b.w, b.h + 4, '#16122A'); rect(V, b.x, cy, b.w, b.h, '#2C2650');
    rect(V, b.x, cy, b.w * fillU, b.h, '#463E7A'); rect(V, b.x, cy, b.w, 5, '#4C4480');
    if (bag) bagIcon(V, b.x + 36, cy + b.h / 2 + 2, 3, col);
    V.font = '38px "Jersey 25"'; V.textAlign = bag ? 'left' : 'center'; V.textBaseline = 'middle'; var tx = bag ? b.x + 64 : b.x + b.w / 2; V.fillStyle = INK; V.fillText(txt, tx + 2, cy + b.h / 2 + 2); V.fillStyle = CREAM; V.fillText(txt, tx, cy + b.h / 2);
  }
  function buttons(V, sh, t, ch, ct) {
    var a = t - sh.T; if (a < 0 || sh.kind === 'toss') return; var after = ch ? t - ct : -1, fade = after >= 0 ? 1 - eo(after / 200) : 1; if (fade <= 0) return;
    var rise = (1 - eo(a / 180)) * 40, fillU = ch ? 0 : clamp(a / AFK, 0, 1);
    V.save(); V.globalAlpha = fade * eo(a / 140);
    if (!sh.worse) { goldBtn(V, EQ, 'EQUIP NOW', a, rise); darkBtn(V, CO, 'COLLECT', a, rise, fillU, true, sh.col); }
    else { goldBtn(V, EQ, 'COLLECT', a, rise, true, sh.col); darkBtn(V, CO, 'EQUIP', a, rise, fillU, false); }
    V.restore();
    if (fade > 0.5) buttonArcs(V, sh, t, [EQ, CO]);
  }

  /* ------------------------------------------------ THE DEMO: the weapon's real m4 clip, once, in a window; its damage number pops big */
  function demoPanel(V, sh, t, d0, d1, w) {
    var a = t - d0, D = d1 - d0; if (a < 0 || a >= D) return;
    var inU = eo(a / WIPE), outU = ei((a - (D - WIPE)) / WIPE), P = PANEL, slant = 120;
    var x0 = lerp(1400, P.x, inU) - (a > D - WIPE ? outU * 1500 : 0);
    /* speed lines outside the window in the rarity colours (the cut-in) */
    var tb = Math.floor(t / 50); for (var i = 0; i < 26; i++) { var y = R(hash(i, tb) * 180) * 4, len = 200 + hash(i, tb + 7) * 600, x = (hash(i + 40, tb) * 1600) - 160; rect(V, x, y, len, i % 3 ? 8 : 12, rgba(sh.cols[i % sh.cols.length], 0.55 * inU * (1 - outU))); }
    V.save(); V.beginPath(); V.moveTo(x0 + slant * 0.5, P.y - 14); V.lineTo(x0 + P.w + 14 + slant * 0.5, P.y - 14); V.lineTo(x0 + P.w + 14 - slant * 0.5, P.y + P.h + 14); V.lineTo(x0 - 14 - slant * 0.5, P.y + P.h + 14); V.closePath();
    V.fillStyle = INK; V.fill(); V.clip();
    var ca = clamp(a - WIPE, 0, D - 2 * WIPE);
    if (w) { var ms = Math.min(w.b, w.a + ca), c = w.clip, keep = c.nums; c.nums = []; try { E.seek(w.key, ms); } catch (e) { ERR.push('seek ' + e.message); } c.nums = keep;
      V.imageSmoothingEnabled = false; V.drawImage(lab, 0, 0, 1280, 720, R(x0), P.y, P.w, P.h); }
    else fallbackDemo(V, sh, ca, x0);
    V.restore();
    /* the frame: ink, rarity colour, ink (thick) */
    V.save(); var fr = function (o, col) { V.strokeStyle = col; V.lineWidth = 8; V.beginPath(); V.moveTo(x0 + slant * 0.5 - o, P.y - o); V.lineTo(x0 + P.w + slant * 0.5 + o, P.y - o); V.lineTo(x0 + P.w - slant * 0.5 + o, P.y + P.h + o); V.lineTo(x0 - slant * 0.5 - o, P.y + P.h + o); V.closePath(); V.stroke(); };
    fr(16, INK); fr(8, sh.r === 6 ? CALP[Math.floor(t / 120) % 4] : sh.col); fr(0, INK); V.restore();
    /* THE NUMBER: item.dmg pops huge at the hit */
    var hitA = w ? (w.hit - w.a) : (D - 2 * WIPE) * 0.55, na = ca - hitA;
    if (a > WIPE && na >= 0 && a < D - WIPE) { var s = na < 70 ? 1.5 - 0.5 * eo(na / 70) : 1, nx = clamp(x0 + (w ? w.fx * 4 - P.x * 0 : 700) + 40, 420, 1000), ny = P.y + 150 - Math.min(30, na * 0.05);
      V.save(); V.translate(nx, ny); V.scale(s, s); bigText(V, fmtN(sh.it.dmg || 0), 0, 0, 150, sh.r === 6 ? CALP : sh.col, 'center', sh.r === 6 ? null : mix(sh.col, '#FFFFFF', 0.6)); V.restore();
      if (na < 500) sparks(V, nx, ny, na, 26, sh.cols, sh.seed + 3, 1.2, 12); }
  }
  /* if the m4 clip cannot run: a big swing with the weapon's own colour (never used when the dojo is loaded) */
  function fallbackDemo(V, sh, ca, x0) {
    V.fillStyle = mix(sh.dk, '#05030A', 0.3); V.fillRect(x0, PANEL.y, PANEL.w, PANEL.h); var u = clamp(ca / 600, 0, 1), anim = u < 0.3 ? 'crouch' : 'attack', tk = u < 0.3 ? 0 : Math.min(plen('attack') - 1, Math.floor((u - 0.3) / 0.7 * plen('attack')));
    capHold(V, sh, anim, tk, x0 + 380, PANEL.y + PANEL.h - 40, { aura: sh.col });
  }

  /* ------------------------------------------------ SPLASH FREEZE: 600 ms, speed lines in the rarity colour, the weapon huge at ~30 degrees, the captain behind it */
  function splash(V, sh, t, s0, s1) {
    var a = t - s0; if (a < 0 || t >= s1) return; var id = sh.it.id, tb = Math.floor(a / 60), cx = 660, cy = 330;
    V.fillStyle = mix(sh.dk, '#05030A', 0.25); V.fillRect(0, 0, 1280, 720);
    LX.setTransform(1, 0, 0, 1, 0, 0); LX.clearRect(0, 0, 320, 180);
    rays(LX, cx / 4, cy / 4, 28, 320, 0.13, sh.cols, 0.95, tb * 0.05 + 0.1, 16);
    rays(LX, cx / 4, cy / 4, 18, 320, 0.05, ['#FFFFFF'], 0.8, tb * 0.05 + 0.31, 30);
    V.imageSmoothingEnabled = false; V.drawImage(LO, 0, 0, 1280, 720);
    /* the captain behind it: big, lit by it */
    var vk = plen('victory') - 1; drawCap(V, 'victory', vk, 330, 790, 6);
    /* the weapon, huge, aura in the rarity colours */
    var d = splashDef(id), w = wAt(V, d, id, 60, cx + (a < 90 ? (1 - eo(a / 90)) * 120 : 0), cy, 4, sh.r === 6 ? CALP : [sh.col, mix(sh.col, '#FFFFFF', 0.5), '#FFFFFF']);
    if (sh.it.mark === 'thunderstruck') weaponArcs(V, w, t, 5);
    bigText(V, LAD[sh.r].n, 640, 650, 120, sh.r === 6 ? CALP : sh.col, 'center', sh.r === 6 ? null : mix(sh.col, '#FFFFFF', 0.55));
    if (a < 110) { V.fillStyle = rgba('#FFFFFF', 0.55 * (1 - a / 110)); V.fillRect(0, 0, 1280, 720); }   // one flash at the freeze
  }

  /* ------------------------------------------------ the mark plays first */
  function markPrelude(V, sh, t) {
    if (!sh.p.mk || t >= sh.p.mk + 200) return; var a = t, u = a < sh.p.mk ? 1 : 1 - (a - sh.p.mk) / 200;
    V.fillStyle = rgba('#120A34', 0.72 * u * eo(a / 120)); V.fillRect(0, 0, 1280, 720);
    if (a > 70 && a < 340) { var pts = [], x = 640, y = -10, tb = Math.floor(a / 50); while (y < 730) { pts.push([x, y]); x += (hash(tb, R(y)) - 0.5) * 120; x = clamp(x, 420, 860); y += 48; } pts.push([640, 730]);   // brief 101: the bolt spans the WHOLE band (top to bottom), fat
      pathPx(V, pts, 44, rgba(BOLT, 0.55 * u)); pathPx(V, pts, 24, rgba('#4FC3FF', u)); pathPx(V, pts, 10, rgba(BOLTL, u)); }
    var s = a < 160 ? lerp(1.7, 1, eo(a / 160)) : 1; V.save(); V.globalAlpha = u; V.translate(640, 330); V.scale(s, s); bigText(V, 'THUNDERSTRUCK', 0, 0, 104, [BOLTL, '#A898FF', BOLT], 'center'); V.restore();
  }

  /* ------------------------------------------------ the scene per framing */
  function lightBehind(V, sh, t, x, y, r0, a0) {   // stepped glow + rays on the low-res canvas, in the rarity colours
    LX.setTransform(1, 0, 0, 1, 0, 0); LX.clearRect(0, 0, 320, 180);
    var rr = (r0 || 1) * (24 + sh.r * 6);
    for (var k = 4; k >= 1; k--) { LX.fillStyle = rgba(sh.r === 6 ? CALP[k - 1] : sh.col, (a0 || 1) * (0.1 + 0.04 * sh.r)); LX.beginPath(); LX.arc(x / 4, y / 4, rr * k / 4, 0, PI2); LX.fill(); }
    if (sh.r >= 2) rays(LX, x / 4, y / 4, 8 + sh.r * 2, 60 + sh.r * 18, 0.22, sh.cols, (a0 || 1) * (0.16 + sh.r * 0.035), t / 2600);
    V.imageSmoothingEnabled = false; V.drawImage(LO, 0, 0, 1280, 720);
  }
  function heroScene(V, sh, t, ch, ct) {
    var p = sh.p, id = sh.it.id, after = ch ? t - ct : -1, aura = sh.r === 6 ? CALP : sh.r >= 3 ? [sh.col, mix(sh.col, '#FFFFFF', 0.5)] : null;
    var SP = [820, 300];
    if (t < p.i1) {   /* the intro: the rarity colour first (a star at SP), then the weapon bursts out and spins into his hand */
      var a = t - p.i0, I = p.i1 - p.i0, fl = I * 0.45; if (a >= 0) { lightBehind(V, sh, t, SP[0], SP[1], eo(a / fl) * 1.1, 1);
        disc(V, SP[0], SP[1], (20 + sh.r * 6) * eo(a / fl), '#FFFFFF', 0.85 * (1 - eo((a - fl) / 300)), 1); }
      drawCap(V, a < 0 ? 'idle' : 'idle', Math.floor(t / 100) % plen('idle'), HERO.fx, HERO.fy);
      if (a >= fl) { var u = clamp((a - fl) / (I - fl), 0, 1), gp = gripOf('crouch', 0), tx = HERO.fx + gp.dx * K4, ty = HERO.fy + gp.dy * K4, q = eo(u), x = lerp(SP[0], tx, q), y = lerp(SP[1], ty, q) - Math.sin(Math.PI * u) * 140;
        wAt(V, heldDef(id), id, q64(gp.ang + (1 - q) * 1080), x, y, K4, aura); }
      return null;
    }
    /* after the intro: he stands big at the left holding it (victory pose climbs, then holds) */
    if (t < p.s1) return null;   // he is IN the demo window and behind the splash
    var b = t - p.c0, anim = HOLD[0], tk = Math.floor(t / 110) % plen('idle'), ang = holdAng(id);
    if (b < 200) { anim = 'crouch'; tk = 0; ang = lerp(200, 360 + holdAng(id), eo(b / 200)) % 360; }   // he lands from the splash, weapon swinging up
    else { anim = 'victory'; tk = Math.min(plen('victory') - 1, 1 + Math.floor((b - 200) / 110)); ang = gripOf('victory', tk).ang; }   // brief 101: RAISE IT: the weapon held straight UP over his head (victory grip), at 4 px per art px
    if (ch === 'equip' && after >= 0) { var ea = after; if (ea < 160) { anim = 'crouch'; tk = 0; ang = lerp(holdAng(id) + 360, 300, eo(ea / 160)) % 360; } else { anim = EQ_POSE[0]; tk = Math.min(EQ_POSE[1], plen(EQ_POSE[0]) - 1); ang = lerp(300, 360 + EQ_POSE[2], eo((ea - 160) / 120)) % 360; } }
    if (ch === 'collect' && after >= 0) { drawCap(V, 'idle', Math.floor(t / 100) % plen('idle'), HERO.fx, HERO.fy); return null; }
    var gw = gripOf(anim, tk), ra = b < 600 ? eo(b / 300) : lerp(1, 0.3, eo((b - 600) / 300)); lightBehind(V, sh, t, HERO.fx + gw.dx * K4 + 20, HERO.fy + gw.dy * K4 - 70, 1.2, ra);   // brief 101: once the card is up the light/rays drop to 30%
    return capHold(V, sh, anim, tk, HERO.fx, HERO.fy, { aura: aura, ang: q64(ang), behind: anim === 'victory' });
  }
  /* the open chest, 5 px per art px */
  function chest(V, x, y, open, col, t) {
    var k = 5, p = function (a, b, w, h, c) { V.fillStyle = c; V.fillRect(R(x + a * k), R(y + b * k), R(w * k), R(h * k)); };
    var lift = open;   // 0 closed .. 1 open
    if (lift > 0) { p(-20, -18 - 10 * lift, 40, 11 * lift + 1, INK); p(-19, -17 - 10 * lift, 38, 10 * lift, '#6B4428'); p(-19, -17 - 10 * lift, 38, 2, '#8A5A34'); p(-6, -17 - 10 * lift, 3, 10 * lift, '#C98A1C'); p(3, -17 - 10 * lift, 3, 10 * lift, '#C98A1C'); }
    p(-21, -16, 42, 18, INK); p(-20, -15, 40, 16, '#6B4428'); p(-20, -15, 40, 3, '#8A5A34'); p(-20, -3, 40, 2, '#4A2E1A');
    p(-14, -15, 4, 16, '#C98A1C'); p(10, -15, 4, 16, '#C98A1C'); p(-14, -15, 4, 1, '#FFE27A'); p(10, -15, 4, 1, '#FFE27A');
    p(-3, -10, 6, 6, INK); p(-2, -9, 4, 4, '#E8B840'); p(-1, -8, 2, 2, INK);
    if (lift > 0) { p(-19, -17, 38, 3, col); p(-17, -17, 34, 1, '#FFFFFF'); }
    if (lift === 0) { p(-21, -24, 42, 9, INK); p(-20, -23, 40, 7, '#6B4428'); p(-20, -23, 40, 2, '#8A5A34'); p(-14, -23, 4, 8, '#C98A1C'); p(10, -23, 4, 8, '#C98A1C'); }
  }
  function altarScene(V, sh, t, ch, ct) {
    var p = sh.p, id = sh.it.id, after = ch ? t - ct : -1, aura = sh.r === 6 ? CALP : sh.r >= 3 ? [sh.col, mix(sh.col, '#FFFFFF', 0.5)] : null;
    var a = t - p.i0, full = sh.kind === 'full', O = full ? p.i1 - p.i0 : R((p.i1 - p.i0) * 0.4), U = full ? p.d1 - p.d0 : (p.i1 - p.i0) - O;
    var shakeC = a > O * 0.3 && a < O ? R(Math.sin(a / 22) * 4) : 0, open = a < O ? 0 : eo((a - O) / 120);
    /* the pillar of light (low-res canvas), from the chest to the sky; calamity = four coloured pillars */
    var pu = a < O ? 0 : eo((a - O) / 300), gone = (ch === 'equip' && after > 320) || (ch === 'collect' && after > 400) ? 1 - eo((after - (ch === 'equip' ? 320 : 400)) / 300) : 1;
    if (pu > 0) { LX.setTransform(1, 0, 0, 1, 0, 0); LX.clearRect(0, 0, 320, 180); var cx = ALT.cx / 4, wd = (10 + sh.r * 3) * pu;
      if (sh.r === 6) CALP.forEach(function (c, i) { var off = (i - 1.5) * 9 * pu + Math.sin(t / 300 + i) * 2; LX.fillStyle = rgba(c, 0.5 * gone); LX.fillRect(R(cx + off - 5), 0, 10, R(ALT.cy / 4 - 18)); });
      LX.fillStyle = rgba(sh.col, 0.22 * gone); LX.fillRect(R(cx - wd * 1.6), 0, R(wd * 3.2), R(ALT.cy / 4 - 18));
      LX.fillStyle = rgba(sh.col, 0.4 * gone); LX.fillRect(R(cx - wd), 0, R(wd * 2), R(ALT.cy / 4 - 18));
      LX.fillStyle = rgba('#FFFFFF', 0.5 * gone); LX.fillRect(R(cx - wd * 0.35), 0, R(wd * 0.7), R(ALT.cy / 4 - 18));
      for (var k = 0; k < 8; k++) { var yy = (180 - ((t * 0.06 + k * 37) % 200)); LX.fillStyle = rgba('#FFFFFF', 0.5 * gone); LX.fillRect(R(cx - wd + hash(k, 3) * wd * 2), R(yy), 1, 8); }
      rays(LX, ALT.wx / 4, ALT.wy / 4, 8 + sh.r * 2, 50 + sh.r * 16, 0.2, sh.cols, (0.14 + sh.r * 0.03) * pu * gone, t / 2600);
      V.imageSmoothingEnabled = false; V.drawImage(LO, 0, 0, 1280, 720); }
    chest(V, ALT.cx + shakeC, ALT.cy, open, sh.col, t);
    if (a >= O && a < O + 500) { sparks(V, ALT.cx, ALT.cy - 90, a - O, 20 + sh.r * 4, sh.cols, sh.seed + 1, 1, 8); ring(V, ALT.cx, ALT.cy - 10, eo((a - O) / 500) * (180 + sh.r * 40), 8, 0.3, sh.col, 0.9 * (1 - (a - O) / 500)); }
    /* the captain reaches up */
    var held = ch === 'equip' && after >= 300, ret = null, fd = floatDef(id);
    if (!held) { var reach = a > O ? 'cast' : 'idle', rt = reach === 'cast' ? Math.min(plen('cast') - 1, Math.floor((a - O) / 110)) : Math.floor(t / 100) % plen('idle'); drawCap(V, reach, rt, ALT.fx, ALT.fy); }
    /* the weapon: rises out of the chest, floats in the pillar */
    if (a >= O && !(ch === 'collect' && after >= 0) && !held) {
      var ru = eo((a - O) / Math.max(1, U)), L = wlen(id) * kOf(fd) * K4, fy = lerp(ALT.cy + L * 0.5, ALT.wy, ru) + R(Math.sin(t / 420) * 2) * 4, ang = ru < 1 ? 0 : q64(Math.sin((t - p.T) / 900) * 10 + 0);
      var fx = ALT.wx, fyy = fy;
      if (ch === 'equip' && after >= 0) { var gp = gripOf(HOLD[0], HOLD[1]), fu = eo(after / 300); fx = lerp(ALT.wx, ALT.fx + gp.dx * K4, fu); fyy = lerp(fy, ALT.fy + gp.dy * K4 - L * 0.5, fu); }
      V.save(); if (ru < 1) { V.beginPath(); V.rect(0, 0, 1280, ALT.cy - 85); V.clip(); }
      ret = wAt(V, fd, id, ang, fx, fyy, K4, aura); V.restore();
    }
    if (held) { var dEnd = sh.demoLen + 320, pz = after < dEnd + 160 ? HOLD : EQ_POSE; ret = capHold(V, sh, pz[0], pz[0] === 'idle' ? Math.floor(t / 110) % plen('idle') : pz[1], ALT.fx, ALT.fy, { aura: aura, ang: q64(pz[0] === 'idle' ? holdAng(id) : pz[2]) }); }
    return ret;
  }

  /* ------------------------------------------------ the toss (COMMON / UNCOMMON at F-D): 0.8 s into the bag, a small name, no card */
  function toss(V, sh, t) {
    var a = t - sh.p.i0, D = sh.p.T - sh.p.i0, id = sh.it.id; if (a < 0) return; var u = clamp(a / D, 0, 1), sd = smallDef(id);
    var sx = 640, sy = 360, bx = BAG[0] + 100, by = BAG[1];
    bagIcon(V, bx, by + (a > D - 60 && a < D + 140 ? -R(Math.sin(Math.PI * (a - D + 60) / 200) * 8) : 0), 5, sh.col);
    if (a < 160) { glow(V, sx, sy, 60 * eo(a / 160), sh.col, 0.5); }
    if (u < 1) { var x = lerp(sx, bx, ei(u)), y = lerp(sy, by, ei(u)) - Math.sin(Math.PI * u) * 220; wAt(V, sd, id, q64(a * 0.9), x, y, K4); }
    var na = a - D * 0.35; if (na > 0) { V.save(); V.globalAlpha = 1 - clamp((a - D - 200) / 200, 0, 1); bigText(V, (sh.it.name || id).toUpperCase(), bx - 40, by - 70, 40, sh.col, 'right');
      if (sh.pct !== null && !sh.worse) bigText(V, '+' + sh.pct + '%', bx - 40, by - 28, 34, UP, 'right'); V.restore(); }
    if (a >= D - 40 && a < D + 360) sparks(V, bx, by - 10, a - D + 40, 14, [sh.col, '#FFFFFF'], sh.seed + 5, 0.8, 6);
  }

  /* ------------------------------------------------ the choice outros */
  function outro(V, sh, t, ch, ct, w) {
    if (!ch) return; var after = t - ct; if (after < 0) return;
    if (ch === 'collect' && after < 900) { /* the weapon shrinks into the bag with a puff */
      var u = eo(after / 520), sc = after < 140 ? 4 : after < 280 ? 3 : after < 420 ? 2 : 1, sx = w ? w.gx : 640, sy = w ? w.gy : 300, id = sh.it.id, d = sh.v === 'altar' ? floatDef(id) : heldDef(id);
      if (after < 520) wAt(V, d, id, q64(40 + after * 1.2), lerp(sx, BAG[0], u), lerp(sy, BAG[1], u) - Math.sin(Math.PI * u) * 160, sc, sh.col);
      var bump = after >= 500 && after < 700 ? 1 + 0.35 * Math.sin(Math.PI * (after - 500) / 200) : 1; V.save(); V.translate(BAG[0], BAG[1]); V.scale(bump, 1 / Math.sqrt(bump)); bagIcon(V, 0, 0, 4, sh.col); V.restore();
      if (after >= 500) { dust(V, BAG[0], BAG[1] + 10, after - 500, 10, sh.seed + 61, 60); sparks(V, BAG[0], BAG[1] - 10, after - 500, 14 + sh.r * 3, sh.cols, sh.seed + 61, 1, 6); }
    }
    if (ch === 'equip') { var e0 = sh.v === 'altar' ? (sh.kind === 'full' ? 320 + sh.demoLen : 300) : 0, ea = after - e0;
      if (ea >= 0 && ea < 1200) { var fx = sh.v === 'altar' ? ALT.fx : HERO.fx, fy = sh.v === 'altar' ? ALT.fy : HERO.fy;
        ring(V, fx, fy, eo(ea / 520) * (200 + sh.r * 40), 10, 0.3, GOLD, 0.95 * (1 - clamp(ea / 520, 0, 1)));
        var pa = eo(ea / 140), s = ea < 140 ? lerp(1.6, 1, pa) : 1; V.save(); V.globalAlpha = 1 - clamp((ea - 1000) / 200, 0, 1); V.translate(fx + 240, fy - 290); V.scale(s, s); bigText(V, 'EQUIPPED', 0, 0, 72, GOLD, 'center', '#FFF0A8'); V.restore(); } }   // brief 101: 72 px (>= 60), held 1 s
  }

  /* ------------------------------------------------ one frame */
  function shakeOf(sh, t) {
    var m = SHK[sh.r], at = []; if (sh.kind === 'full') at.push(sh.p.s0, sh.p.c0 + R((sh.T - sh.p.c0) * 0.18) + 210); else if (sh.kind === 'short') at.push(sh.p.c0 + R((sh.T - sh.p.c0) * 0.18) + 210);
    var o = [0, 0]; at.forEach(function (x) { var a = t - x; if (!m || a < 0 || a > 300) return; var k = m * (1 - a / 300), b = Math.floor(t / 40); o[0] += R((hash(b, 1) - 0.5) * 2 * k); o[1] += R((hash(b, 2) - 0.5) * 2 * k); }); return o;
  }
  function layout(sh) {
    if (sh.v === 'hero') return { sx: 880, sy: 196, sw: 600, tx: 650, ty: 316, vy: 430, seal: [578, 616] };
    return { sx: 1000, sy: 190, sw: 500, tx: 760, ty: 306, vy: 420, seal: [398, 616] };
  }
  function draw(V, sh, t, ch, ct, opts) {
    V.save(); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.imageSmoothingEnabled = false;
    var s = shakeOf(sh, t); V.translate(s[0], s[1]);
    backdrop(V, sh, t, opts);
    if (sh.kind === 'toss') { toss(V, sh, t); markPrelude(V, sh, t); V.restore(); return; }
    element(V, sh, t, 'back');
    var after = ch ? t - ct : -1, cardOn = t >= sh.p.c0, cf = after >= 0 ? 1 - eo(after / 260) : 1, L = layout(sh);
    if (cardOn && cf > 0) { /* a soft dark band behind the card */ for (var k = 0; k < 8; k++) { V.fillStyle = 'rgba(8,4,16,' + (0.06 * cf * eo((t - sh.p.c0) / 300)).toFixed(3) + ')'; V.fillRect((sh.v === 'hero' ? 520 : 680) + k * 30, 0, 1280, 720); } }
    var w = sh.v === 'hero' ? heroScene(V, sh, t, ch, ct) : altarScene(V, sh, t, ch, ct);
    if (w && sh.it.mark === 'thunderstruck' && t >= sh.p.i1) weaponArcs(V, w, t, 3);
    if (cardOn && cf > 0) { V.save(); V.globalAlpha = cf; sealAt(V, sh, t, L.seal[0], L.seal[1], sh.p.c0 + R((sh.T - sh.p.c0) * 0.18)); cardText(V, sh, t, L); V.restore(); }
    element(V, sh, t, 'front');
    buttons(V, sh, t, ch, ct);
    if (sh.kind === 'full' && sh.v === 'hero') demoPanel(V, sh, t, sh.p.d0, sh.p.d1, sh.win);
    if (sh.kind === 'full' && sh.v === 'altar' && ch === 'equip') demoPanel(V, sh, t, ct + 320, ct + 320 + sh.demoLen, sh.win);
    if (sh.kind === 'full') splash(V, sh, t, sh.p.s0, sh.p.s1);
    /* the rarity flash at the reveal (LEGENDARY up), one */
    var fa = t - (sh.p.i0 + R((sh.p.i1 - sh.p.i0) * 0.45)); if (sh.r >= 4 && fa >= 0 && fa < 160 && sh.v === 'hero') { V.fillStyle = rgba(mix(sh.r === 6 ? CALP[1] : sh.col, '#FFFFFF', 0.5), 0.5 * (1 - fa / 160)); V.fillRect(-20, -20, 1320, 760); }
    var fo = t - (sh.p.i0 + (sh.kind === 'full' ? sh.p.i1 - sh.p.i0 : R((sh.p.i1 - sh.p.i0) * 0.4))); if (sh.r >= 4 && fo >= 0 && fo < 160 && sh.v === 'altar') { V.fillStyle = rgba(mix(sh.r === 6 ? CALP[1] : sh.col, '#FFFFFF', 0.5), 0.5 * (1 - fo / 160)); V.fillRect(-20, -20, 1320, 760); }
    outro(V, sh, t, ch, ct, w);
    markPrelude(V, sh, t);
    V.restore();
  }

  /* ------------------------------------------------ live */
  function inRect(x, y, b) { return x >= b.x - 6 && x <= b.x + b.w + 6 && y >= b.y - 6 && y <= b.y + b.h + 10; }
  function warmShow(sh) { if (!M4 || !wdef(sh.it.id)) return; var id = sh.it.id; try { M4.raster(splashDef(id), 60, STATE_S[id] || 0, 0, false); M4.raster(floatDef(id), 0, STATE_S[id] || 0, 0, false); } catch (e) { ERR.push('warm ' + e.message); } }
  function play(V, item, opts, done) {
    opts = opts || {}; var sh = plan(item, opts); warmShow(sh); var t0 = performance.now(), off = 0, ch = null, ct = 0, fin = false, live = true, cv = V.canvas, shownAt = null;
    function now() { return performance.now() - t0 + off; }
    function choose(c) { if (ch || fin) return; var t = now(); if (t < sh.T) { off += sh.T - t; t = sh.T; } ch = c; ct = t; }
    function onDown(e) { var b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 1280, y = (e.clientY - b.top) / b.height * 720, t = now();
      if (ch || sh.kind === 'toss') return; if (t < sh.T) { if (t > 1000) off += sh.T - t; return; }   // a tap after 1 s skips to the buttons
      var eqHit = inRect(x, y, EQ), coHit = inRect(x, y, CO); if (sh.worse) { if (eqHit) choose('collect'); else if (coHit) choose('equip'); } else { if (eqHit) choose('equip'); else if (coHit) choose('collect'); } }
    function onKey(e) { if (e.key === 'Enter' && sh.kind !== 'toss') choose(sh.worse ? 'collect' : 'equip'); }
    cv.addEventListener('pointerdown', onDown); addEventListener('keydown', onKey);
    function loop() { if (!live) return; var t = now();
      if (shownAt === null && t >= sh.T) shownAt = R(performance.now() - t0);
      if (sh.kind === 'toss' && !ch && t >= sh.T) { ch = 'collect'; ct = sh.T; }
      if (!ch && t >= sh.T + AFK) choose('collect');
      if (ch && t - ct >= sh.out && !fin) { fin = true; draw(V, sh, ct + sh.out, ch, ct, opts); stop(); if (done) done(ch); return; }
      draw(V, sh, t, ch, ct, opts); requestAnimationFrame(loop); }
    function stop() { live = false; cv.removeEventListener('pointerdown', onDown); removeEventListener('keydown', onKey); }
    requestAnimationFrame(loop);
    return { stop: stop, choose: choose, t: now, show: sh, buttonsAt: function () { return shownAt; } };
  }
  /* full-screen flashes of a show (for the flash-safety check): times in ms */
  function flashes(item, opts) { var sh = plan(item, opts), f = []; if (sh.kind === 'full' && sh.p.s1 > sh.p.s0) f.push(sh.p.s0);
    if (sh.r >= 4 && sh.kind !== 'toss') f.push(sh.v === 'hero' ? sh.p.i0 + R((sh.p.i1 - sh.p.i0) * 0.45) : sh.p.i0 + (sh.kind === 'full' ? sh.p.i1 - sh.p.i0 : R((sh.p.i1 - sh.p.i0) * 0.4)));
    return f.sort(function (a, b) { return a - b; }); }

  window.FINALE2 = {
    variants: ['hero', 'altar'], LAD: LAD, CALP: CALP, GRADE: GRADE, ELEM: ELEM, AFK: AFK,
    play: play, plan: plan, flashes: flashes,
    frame: function (V, item, opts, ms) { opts = opts || {}; var sh = plan(item, opts); draw(V, sh, ms, opts.choice || null, opts.choiceT || 0, opts); return { T: sh.T, out: sh.out }; },
    ready: function (cb) { if (ok) cb(); else waiters.push(cb); },
    demoRuns: function () { return demoOK; },
    _pose: function (V, item, anim, tick, x, y, ang) { var sh = plan(item, {}); return capHold(V, sh, anim, tick, x, y, { ang: ang }); },
    errors: function () { return ERR.concat(E && E.errors ? E.errors() : []); }
  };

  /* boot: the dojo engine draws m4 clips into a canvas with id "lab" (made here, hidden, if the page has none) */
  function boot() {
    E = window.DJ; M4 = window.M4; if (!E || !M4 || !window.M4ART || !window.PEOPLE) { ERR.push('FINALE2 needs PEOPLE, DJ, M4, M4ART'); return; }
    lab = document.getElementById('lab'); if (!lab) { lab = document.createElement('canvas'); lab.id = 'lab'; lab.width = 1280; lab.height = 720; lab.style.display = 'none'; document.body.appendChild(lab); }
    window.PEOPLE.ready(function () {
      var go = function () { M4.warm(function () { demoOK = true; var n = 0; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = IMG[k]; if (im.complete && im.naturalWidth) n++; else im.addEventListener('load', function () { if (++n === 4) fin(); }); }); if (n === 4) fin(); }); };
      function fin() { BG = null; (document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve()).then(function () { ok = true; waiters.splice(0).forEach(function (f) { f(); }); }); }
      if (E.ready) go(); else E.boot(go);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
