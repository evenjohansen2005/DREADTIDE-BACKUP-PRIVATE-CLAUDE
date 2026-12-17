/* THE SEA MONSTER AND THE ZOOM OUT (brief 037, toy-maker, 2026-12-14)
   A normal deck fight for 8 s; the water darkens; the camera PULLS BACK until the deck, the hero and the boarders are one ship seen from
   the side on a wide sea (3.1 x wider); a shadow passes under the hull; a SEA KING rises, many times taller than the ship; it breathes
   and watches the ship, telegraphs one attack, flinches when hit, and dies; the camera comes back to the deck. Three kings on a switch.
   EVERYTHING ON SCREEN IS A PURE FUNCTION OF THE CYCLE TIME t (ms) and the chosen king, so strips can seek any frame.
   The world is drawn in world px (1 world px = 1 art px of the deck view); the camera crops it and scales it to the screen.
   window.SK = { ready, pause(on), seek(ms), advance(ms), king(id), state(), errors(), times() } */
(function () {
  'use strict';
  var H = 144, W = 312, VH = 450, VW = 975, SAFE = { x0: 21, y0: 15, x1: 291, y1: 129 };
  var disp, D, KD = 1, OFFX = 0, DPR = 1, WB, WX, SL, SX, HB, HX;
  var P, hero, FOES = {}, SPR = {}, KC = {}, KING = null, KID = 'leviathan';
  var COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', red: '#E8402C', redD: '#7A1622', redL: '#FF8A70', pale: '#FFF4D8', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', dust: '#C9A87C', foam: '#E8F6FF', foamD: '#8FB8D0' };
  var TRAIL = '#5FD4FF';

  /* ============================================================ KNOBS: the script (ms in the cycle) and every number */
  var KN = {
    deckEnd: 8000, dark: [9000, 11000], zoom: [9000, 12300], shadow: [11000, 13900], rise: [13900, 16300], roar: [16100, 17400],
    fight: 17500, hitEvery: 540, hits: 17, atk: [20700, 21900, 22500, 23200],   // wind, strike, strike end, recovered
    deathLen: 3600, lightBack: 2400, zoomBack: [2900, 5600], cycleTail: 6200,
    killEvery: 600, coinsPerKill: 4, wideTop: -340, wideLeft: -200, levels: 4,
    hitDmg: [1840, 2210, 1960, 2470, 2080, 4980], kingHp: 40000, vol: 0.3
  };
  var KINGPOS = { leviathan: { fx: 0.70, sink: 30 }, angler: { fx: 0.69, sink: 18 }, turtle: { fx: 0.68, sink: 0 } };

  /* ============================================================ helpers */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function dith(level, x, y) { if (level >= 1) return true; if (level <= 0) return false; if (level >= 0.75) return ((x + 2 * y) & 3) !== 0; if (level >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
  function dpx(c, x, y, lv, s) { x = R(x); y = R(y); if (dith(lv, x, y)) c.fillRect(x, y, s || 1, s || 1); }
  function disc(c, x, y, r, lv) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); if (lv >= 1) c.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) c.fillRect(x + dx, y + dy, 1, 1); } }
  function pline(c, x0, y0, x1, y1, w, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) { var x = R(lerp(x0, x1, i / n)) - o, y = R(lerp(y0, y1, i / n)) - o; if (lv === undefined || dith(lv, x, y)) c.fillRect(x, y, w || 1, w || 1); } }
  function ring(c, x, y, r, th, sq, lv) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dpx(c, x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1), lv === undefined ? 1 : lv, th); } }
  function mixHex(a, b, u) { var A = SCULPT.hex(a), B = SCULPT.hex(b); return '#' + [0, 1, 2].map(function (i) { return ('0' + R(lerp(A[i], B[i], u)).toString(16)).slice(-2); }).join(''); }
  function decay(t, t0, amp, tau, per) { var a = t - t0; if (a < 0 || a > tau * 5) return 0; return amp * Math.exp(-a / tau) * Math.sin(a / per * Math.PI * 2); }

  /* ============================================================ figures (PEOPLE, cached; feet at (100, 130) of a 200 x 150 frame) */
  function spr(h, anim, tick, flip, mode) {
    var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (mode || ''), s = SPR[key]; if (s) return s;
    var c = mk(200, 150), g = c.getContext('2d');
    if (!mode) P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: h === hero ? TRAIL : undefined });
    else { g.drawImage(spr(h, anim, tick, flip, ''), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = mode; g.fillRect(0, 0, 200, 150); }
    SPR[key] = c; return c;
  }
  function fig(c, h, x, y, anim, tick, flip, o) {
    o = o || {}; var img = spr(h, anim, tick, flip, o.mode);
    if (!o.rot && !o.sx) { c.drawImage(img, R(x) - 100, R(y) - 130); return; }
    c.save(); c.translate(R(x), R(y) - 28); if (o.rot) c.rotate(o.rot); if (o.sx) c.scale(o.sx, o.sy || o.sx); c.drawImage(img, -100, -102); c.restore();
  }
  function foeH(id) { return FOES[id] || (FOES[id] = P.enemy(id)); }

  /* pixel digits 3 x 5 */
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000' };
  function digits(c, str, x, y, s, col, shade, center) {
    var w = str.length * 4 * s - s; if (center) x -= Math.floor(w / 2); x = R(x); y = R(y);
    for (var pass = 0; pass < 2; pass++) for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
      var X0 = x + i * 4 * s + q * s, Y0 = y + r * s;
      if (pass === 0) { var ow = s >= 3 ? 2 : 1; c.fillStyle = COL.ink; c.fillRect(X0 - ow, Y0 - ow, s + 2 * ow, s + 2 * ow); } else { c.fillStyle = r >= 3 && shade ? shade : col; c.fillRect(X0, Y0, s, s); } } }
    return w;
  }

  /* ============================================================ sound: the fishing page's files, quiet; only live (never when seeking) */
  var SROOT = '../../../../../sea/out/sfx/', SND = {}, sndOk = false;
  function snd(n, vol, rate) { if (!sndOk || ST.paused) return; try { var a = SND[n]; if (!a) a = SND[n] = new Audio(SROOT + n + '.webm'); var b = a.cloneNode(); b.volume = clamp((vol || 1) * KN.vol, 0, KN.vol); b.playbackRate = rate || 1; b.play().catch(function () {}); } catch (e) {} }

  /* ============================================================ state (the clock only; the picture is a function of t) */
  var ST = { t: 0, paused: false, last: 0, frames: 0, errors: [], cycle: 0, sndT: 0 };

  /* ============================================================ the script, derived from KN */
  var SCRIPT = null;
  function buildScript() {
    var s = [], t = KN.fight, n = 0;
    while (n < KN.hits) { if (t > KN.atk[0] + 200 && t < KN.atk[3] + 100) { t += KN.hitEvery; continue; } s.push(t); t += KN.hitEvery; n++; }
    var dmg = s.map(function (x, i) { return i === s.length - 1 ? 0 : KN.hitDmg[i % 5] + (i % 3) * 37; });
    var sum = dmg.reduce(function (a, b) { return a + b; }, 0); dmg[dmg.length - 1] = KN.kingHp - sum;   // the last one finishes him exactly
    var death = s[s.length - 1];
    SCRIPT = { hits: s, dmg: dmg, death: death, light: death + KN.lightBack, zoomIn: [death + KN.zoomBack[0], death + KN.zoomBack[1]], end: death + KN.cycleTail };
  }
  /* darkness level 0..1 (the water and sky) */
  function darkness(t) { var up = clamp((t - KN.dark[0]) / (KN.dark[1] - KN.dark[0]), 0, 1), down = clamp((t - SCRIPT.light) / 1200, 0, 1); return Math.min(up, 1 - down); }
  function darkStep(t) { return Math.round(darkness(t) * KN.levels); }   // the palette moves in whole steps (pixel-art fades)
  function zoomU(t) { var o = eio((t - KN.zoom[0]) / (KN.zoom[1] - KN.zoom[0])), i = eio((t - SCRIPT.zoomIn[0]) / (SCRIPT.zoomIn[1] - SCRIPT.zoomIn[0])); return Math.min(o, 1 - i); }
  function camera(t) {
    var u = zoomU(t), ch = Math.exp(lerp(Math.log(H), Math.log(VH), u)), cw = ch * W / H, w = (ch - H) / (VH - H);
    var cl = lerp(-0.3 * W, KN.wideLeft, w), ct = lerp(-112, KN.wideTop, w);
    return { l: cl, t: ct, w: cw, h: ch, u: u };
  }

  /* ============================================================ palettes: dusk deck -> each king's dark sea */
  var PAL0 = { sky: ['#0E1430', '#121838', '#161D44', '#1B2350', '#212A5E', '#26306A', '#2C3874', '#32407E'], sea: ['#2A6496', '#1F5486', '#18457A', '#143C6C', '#10335C'], glint: '#3A86B8', isl: '#0E1430', cloud: '#3A4A8A' };
  var PALK = {
    leviathan: { sky: ['#03040A', '#05070F', '#070A16', '#0A0E1C', '#0D1324', '#10182C', '#141E34', '#18243C'], sea: ['#163848', '#0F2C3A', '#0B2230', '#081A26', '#06121C'], glint: '#3E7A8A', isl: '#05070F', cloud: '#141A2C', moon: 1 },
    angler: { sky: ['#010103', '#020205', '#030308', '#04050B', '#05070E', '#060912', '#070B16', '#080D1A'], sea: ['#0A1C24', '#07151C', '#051016', '#040C10', '#02070A'], glint: '#1E5A64', isl: '#020306', cloud: '#06080E', moon: 0 },
    turtle: { sky: ['#050407', '#08070C', '#0C0A12', '#110E18', '#16121E', '#1C1724', '#231C2A', '#2A2230'], sea: ['#1E3434', '#16292A', '#112022', '#0C181A', '#081012'], glint: '#4A6A62', isl: '#08070C', cloud: '#1C1822', moon: 1 } };
  var SKYY = [-400, -280, -210, -150, -112, -88, -70, -54, -40];   // band edges, dense near the horizon so the deck view keeps the deck toy's dusk bands
  var SEAY = [-40, -26, -6, 24, 64, 140];
  var TILE = {};
  function palAt(kid, lv) { var a = PAL0, b = PALK[kid], u = lv / KN.levels, o = {}; ['sky', 'sea'].forEach(function (k) { o[k] = a[k].map(function (c, i) { return mixHex(c, b[k][i], u); }); }); o.glint = mixHex(a.glint, b.glint, u); o.isl = mixHex(a.isl, b.isl, u); o.cloud = mixHex(a.cloud, b.cloud, u); o.moon = b.moon && lv >= 2; o.lv = lv; return o; }
  function tiles(kid, lv) {
    var key = kid + lv; if (TILE[key]) return TILE[key];
    var p = palAt(kid, lv), sky = mk(64, 360), s = sky.getContext('2d'), i, x, y;
    for (i = 0; i < 8; i++) { s.fillStyle = p.sky[i]; s.fillRect(0, SKYY[i] + 400, 64, SKYY[i + 1] - SKYY[i]); }
    var sea = mk(64, 180), g = sea.getContext('2d');
    for (i = 0; i < 5; i++) { g.fillStyle = p.sea[i]; g.fillRect(0, SEAY[i] + 40, 64, SEAY[i + 1] - SEAY[i]); if (i) for (x = 0; x < 64; x++) if ((x & 1) === (i & 1)) g.fillRect(x, SEAY[i] + 40 - 1, 1, 1); }
    var isl = mk(512, 40), ig = isl.getContext('2d'), rr = rng(9); ig.fillStyle = p.isl;
    for (var k = 0; k < 5; k++) { var cx = rr() * 512, w = 20 + rr() * 60, h = 4 + rr() * 16, pk = rr() * 0.6 + 0.2; for (var dx = -w; dx <= w; dx++) { var u = dx / w, hh = R(h * (u < pk - 1 ? 0 : 1) * Math.max(0, 1 - Math.pow(Math.abs(u), 1.6))); for (var rep = -512; rep <= 512; rep += 512) ig.fillRect(R(cx + dx + rep), 40 - hh, 1, hh); } }
    var cl = mk(512, 70), cg = cl.getContext('2d'), rc = rng(44);
    for (i = 0; i < 7; i++) { var ccx = rc() * 512, ccy = 16 + rc() * 40, cw = 40 + rc() * 70, chh = 3 + R(rc() * 3); for (k = 0; k < 3; k++) { var bw2 = R(cw * (1 - k * 0.28)), bx2 = R(ccx + k * cw * 0.12 + (rc() - 0.5) * 10); for (rep = -512; rep <= 512; rep += 512) { cg.fillStyle = k === 2 ? mixHex(p.cloud, '#ffffff', 0.07) : p.cloud; cg.fillRect(bx2 + rep, R(ccy) - k * chh, bw2, chh + (k === 0 ? 1 : 0)); } } }   // long solid strata
    return (TILE[key] = { sky: sky, sea: sea, isl: isl, cloud: cl, p: p });
  }
  var MOON = null;
  function moon() { if (MOON) return MOON; MOON = mk(40, 40); var g = MOON.getContext('2d'); g.fillStyle = '#E8ECD8'; disc(g, 20, 20, 15, 1); g.fillStyle = '#C8CCB8'; disc(g, 15, 16, 4, 1); disc(g, 24, 25, 3, 1); disc(g, 26, 13, 2, 1); g.fillStyle = '#FFFFF4'; disc(g, 17, 15, 1, 1); return MOON; }
  /* the sea, as a pure function of (x, y, t), so any part of it can be painted again over a body that is under the water */
  function drawSea(c, tl, x0, x1, y0, t) {
    var tw = tl.sea, X0 = Math.floor((x0) / 64) * 64;
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, 400); c.clip();
    for (var x = X0; x < x1; x += 64) c.drawImage(tw, x, -40);
    c.fillStyle = tl.p.sea[4]; c.fillRect(x0, 140, x1 - x0, 300);
    var wr = rng(9); c.fillStyle = tl.p.glint;
    for (var i = 0; i < 90; i++) { var y = -38 + Math.floor(wr() * 170), sp = 0.4 + (y + 40) / 60, span = 1400, x = ((wr() * span - t * 0.012 * sp) % span + span) % span - 400; if (y < y0 || x > x1 + 20 || x < x0 - 40) continue; c.fillRect(R(x), y, 3 + (i % 4) * 2 + R((y + 40) / 30), 1); }
    c.restore();
  }
  function drawBack(c, cam, t, kid) {
    var tl = tiles(kid, darkStep(t)), x0 = Math.floor(cam.l) - 2, x1 = Math.ceil(cam.l + cam.w) + 2, y0 = Math.floor(cam.t) - 2, x;
    for (x = Math.floor(x0 / 64) * 64; x < x1; x += 64) c.drawImage(tl.sky, x, -400);
    if (y0 < -400) { c.fillStyle = tl.p.sky[0]; c.fillRect(x0, y0, x1 - x0, -400 - y0); }
    var lv = darkStep(t);
    if (lv < 2) { c.fillStyle = mixHex('#FFE9B0', '#3A3020', lv / 2); var sx = 0.32 * W - 0.3 * W + 100; disc(c, sx, -68, 9, 1); c.fillStyle = tl.p.sky[7]; for (var i = 0; i < 4; i++) c.fillRect(R(sx) - 14, -70 + i * 3, 30, 1); }
    if (tl.p.moon) { var mx = 40, my = -262; c.drawImage(moon(), mx - 20, my - 20); c.fillStyle = mixHex(tl.p.sky[2], '#E8ECD8', 0.12); ring(c, mx, my, 24, 1, 1, 0.5); }
    var cx = -((t * 0.006) % 512); for (x = Math.floor((x0 - cx) / 512) * 512 + cx; x < x1; x += 512) { c.drawImage(tl.cloud, R(x), -330); c.drawImage(tl.cloud, R(x) + 200, -150); }
    for (x = Math.floor(x0 / 512) * 512; x < x1; x += 512) c.drawImage(tl.isl, x, -80);
    drawSea(c, tl, x0, x1, -40, t);
    if (tl.p.moon) { c.fillStyle = mixHex(tl.p.glint, '#E8ECD8', 0.5); var mr = rng(3); for (var k = 0; k < 26; k++) { var gy = -38 + R(mr() * 120), gw = 2 + R(mr() * 8), gx = 40 + R((mr() - 0.5) * (10 + (gy + 40) * 0.5)) + R(Math.sin(t / 300 + k) * 2); if ((Math.floor(t / 160) + k) % 3) c.fillRect(gx, gy, gw, 1); } }
    return tl;
  }

  /* ============================================================ THE SHIP (a cutaway: the deck you fight on is the stage of a whole ship) */
  var SHIP = null, SB = [-200, -260, 350, 90];   // ship sprite bounds in world px
  function buildShip() {
    var c = mk(SB[2] - SB[0], SB[3] - SB[1]), g = c.getContext('2d'), ox = -SB[0], oy = -SB[1], x, y, i;
    function F(col, x0, y0, w, h) { g.fillStyle = col; g.fillRect(R(x0 + ox), R(y0 + oy), w, h); }
    function L(col, x0, y0, x1, y1, w, lv) { g.fillStyle = col; pline(g, x0 + ox, y0 + oy, x1 + ox, y1 + oy, w || 1, lv); }
    var DK = '#2A1A10', TAR = '#1A1210', STR = '#A8782C', STRL = '#D8A848';
    // hull outline: gunwale top from stern (-170) to bow (272); bottom keel line
    function gun(x) { return x < -150 ? -60 : x < 220 ? 25 - Math.max(0, (-90 - x)) * 0.0 : 25 - Math.pow((x - 220) / 52, 2) * 40; }
    function keel(x) { var u = (x - 50) / 225; return 64 - Math.max(0, Math.abs(u) - 0.55) * 70 - (x > 0 ? Math.max(0, u - 0.75) * 120 : 0); }
    // masts first (behind the deck rail)
    [[-34, -222, 7], [150, -192, 6], [-124, -168, 5]].forEach(function (m, k) {
      F(COL.ink, m[0] - 1, m[1], m[2] + 2, -m[1] + 4); F(COL.woodD, m[0], m[1], m[2], -m[1] + 4); F(COL.wood, m[0] + 2, m[1], 2, -m[1] + 4); F(COL.woodL, m[0] + 2, m[1], 1, -m[1] + 4);
      for (y = m[1] + 6; y < 0; y += 9) F(COL.ink, m[0], y, m[2], 1);
      // yards with furled sails
      [0.22, 0.52, 0.78].forEach(function (f, j) { if (k === 2 && j === 0) return; var yy = R(m[1] + (-m[1]) * f), half = R((k === 0 ? 62 : k === 1 ? 54 : 40) * (1 - f * 0.35));
        F(COL.ink, m[0] - half, yy - 1, half * 2 + m[2], 4); F(COL.woodD, m[0] - half + 1, yy, half * 2 + m[2] - 2, 2);
        for (x = m[0] - half + 3; x < m[0] + half + m[2] - 3; x++) { var e2 = Math.min(x - (m[0] - half + 3), m[0] + half + m[2] - 4 - x), hb = e2 < 2 ? 3 : 5, sag = R(Math.sin((x - m[0] + half) / 9 * Math.PI) * 0.8 + 0.8); F(COL.ink, x, yy + 2, 1, hb + 2 + sag); F('#B8A880', x, yy + 3, 1, hb + sag); F('#D8CCA8', x, yy + 3, 1, 1); F('#7A6C52', x, yy + 2 + hb + sag, 1, 1); }
        for (x = m[0] - half + 8; x < m[0] + half; x += 10) F('#4A3A28', x, yy + 3, 1, 5); });
      F(COL.ink, m[0] - 9, m[1] + 40, 18 + m[2], 3); F(COL.woodD, m[0] - 8, m[1] + 36, 16 + m[2], 5);   // top
      // shrouds down to the rails
      L('#2A2018', m[0] + 3, m[1] + 40, m[0] - 40, -16, 1, 0.75); L('#2A2018', m[0] + 3, m[1] + 40, m[0] + 46, -16, 1, 0.75);
      for (i = 1; i < 8; i++) { var u = i / 8; L('#2A2018', lerp(m[0] + 3, m[0] - 40, u), lerp(m[1] + 40, -16, u), lerp(m[0] + 3, m[0] + 46, u), lerp(m[1] + 40, -16, u), 1, 0.5); }
    });
    // stays between the mast tops and the bowsprit
    L('#2A2018', -30, -220, 150, -190, 1, 0.75); L('#2A2018', 153, -190, 330, -40, 1, 0.75); L('#2A2018', -120, -166, -32, -222, 1, 0.75); L('#2A2018', -122, -166, -190, -60, 1, 0.75);
    // the flag (black, a pale skull) on the main mast
    F(COL.ink, -30, -246, 2, 26); for (y = 0; y < 16; y++) { var wv = R(Math.sin(y * 0.5) * 1.5); F('#0A0608', -28, -246 + y, 26 + wv - (y > 12 ? (y - 12) * 2 : 0), 1); }
    F('#D8D0C0', -19, -242, 6, 5); F('#0A0608', -18, -240, 1, 1); F('#0A0608', -15, -240, 1, 1); F('#D8D0C0', -21, -236, 2, 1); F('#D8D0C0', -13, -236, 2, 1); F('#D8D0C0', -17, -235, 2, 2);
    // bowsprit
    L(COL.ink, 250, -6, 334, -40, 5); L(COL.woodD, 250, -7, 334, -41, 3); L(COL.woodL, 250, -8, 334, -42, 1);
    // far bulwark (behind the deck), the deck planks, the near rail (as in the deck toy)
    for (x = -160; x < 262; x++) {
      var top = x > 220 ? -16 - Math.pow((x - 220) / 46, 2) * 26 : -16;
      F(COL.woodD, x, top, 1, 12 - (top + 16)); if (x % 20 < 3) F(COL.wood, x, top + 2, 1, 9 - (top + 16)); F(COL.woodL, x, top, 1, 2);
      F('#5A3A22', x, -4, 1, 6); F(COL.wood, x, 2, 1, 23); F('#7A4E2C', x, 2, 1, 2);
    }
    for (i = 0; i < 4; i++) F(COL.woodD, -160, 8 + i * 5, 420, 1);
    for (i = 0; i < 60; i++) F(COL.woodD, -160 + (i * 53) % 420, 8 + (i % 4) * 5, 1, 5);
    F('#9A6A3C', -160, 3, 420, 1); for (i = 0; i < 30; i++) F('#9A6A3C', -160 + (i * 71 + 13) % 420, 5 + (i % 4) * 5, 6, 1);
    // hull side (below the near rail), curving up to the bow and the stern
    for (x = -172; x <= 276; x++) {
      var gt = x < -150 ? 25 : x <= 220 ? 25 : 25 - Math.pow((x - 220) / 52, 2) * 40, kb = keel(x); if (x < -160) kb = Math.min(kb, 62);
      if (x > 272) continue; if (kb <= gt) continue;
      for (y = R(gt); y < R(kb); y++) { var rowc = ((y - 25) >> 2) & 1 ? COL.woodD : '#3E2614'; if (y >= 34 && y <= 36) rowc = y === 34 ? STRL : STR; if (y > 52) rowc = y % 4 === 0 ? '#120C0A' : TAR; F(rowc, x, y, 1, 1); }
      F(COL.ink, x, R(gt) - 1, 1, 1); F(COL.ink, x, R(kb), 1, 2);
    }
    for (x = -140; x < 230; x += 38) { F(COL.ink, x, 40, 9, 8); F('#0A0604', x + 1, 41, 7, 6); F(STR, x - 1, 39, 11, 1); }   // gunports
    // near rail with posts
    for (x = -160; x < 262; x++) { var nt = x > 220 ? 25 - Math.pow((x - 220) / 52, 2) * 40 : 25; F(COL.ink, x, nt - 1, 1, 8); F(COL.woodD, x, nt, 1, 7); F(COL.wood, x, nt, 1, 2); }
    for (x = -150; x < 222; x += 36) { F(COL.ink, x, 19, 6, 14); F(COL.wood, x + 1, 20, 4, 12); F(COL.woodL, x + 1, 20, 1, 12); }
    // stern castle: a raised cabin with warm windows, a rail on top, a lantern
    for (y = -64; y < 26; y++) { var xl = R(-176 - Math.max(0, (-20 - y)) * 0.3); F(COL.ink, xl - 1, y, -106 - xl + 2, 1); F(y % 4 === 0 ? COL.woodD : '#3E2614', xl, y, -106 - xl, 1); F('#2A1A0E', xl, y, 3, 1); F('#5A3A22', -110, y, 3, 1); }
    F(STR, -190, -42, 84, 2); F(STRL, -190, -42, 84, 1); F(STR, -186, -10, 80, 1);
    F(COL.ink, -196, -68, 92, 5); F(COL.wood, -195, -67, 90, 3); F(COL.woodL, -195, -67, 90, 1);
    for (x = -192; x < -106; x += 8) { F(COL.ink, x, -78, 3, 11); F(COL.woodL, x + 1, -77, 1, 9); } F(COL.ink, -194, -81, 90, 4); F(COL.wood, -193, -80, 88, 2);
    [[-166, -30], [-146, -30], [-126, -30]].forEach(function (w2) { F(STR, w2[0] - 2, w2[1] - 3, 14, 17); F(COL.ink, w2[0] - 1, w2[1] - 2, 12, 15); F('#FFB03C', w2[0], w2[1], 10, 12); F('#C86A18', w2[0], w2[1] - 1, 10, 1); F('#FFE08A', w2[0] + 2, w2[1] + 2, 3, 4); F(COL.ink, w2[0] + 4, w2[1], 1, 12); F(COL.ink, w2[0], w2[1] + 6, 10, 1); });
    for (x = -170; x < -110; x += 5) F('#2A1A0E', x, -2, 2, 8);   // the gallery rail below the windows
    F(COL.ink, -182, -96, 7, 12); F('#FFB03C', -181, -95, 5, 9); F('#FFF4C0', -180, -92, 2, 3);   // stern lantern
    // figurehead at the bow
    F(COL.ink, 262, -14, 12, 12); F(STR, 263, -13, 10, 10); F(STRL, 264, -12, 4, 4);
    SHIP = { cv: c, ox: ox, oy: oy };
  }
  /* rocking: a sum of decaying swings started by events, plus the swell */
  function rockEvents(t) { var e = [[KN.shadow[0] + 1600, 0.02, 500, 1300], [KN.rise[0] + 300, 0.05, 900, 1500], [KN.roar[0] + 100, 0.035, 700, 1100], [KN.atk[1] + 80, 0.075, 800, 1100], [SCRIPT.death + 700, 0.06, 1000, 1500]]; var a = 0, by = 0; e.forEach(function (x) { a += decay(t, x[0], x[1], x[2], x[3]); by += Math.abs(decay(t, x[0], x[1] * 120, x[2], x[3] / 2)); }); return { a: a, by: by }; }
  function shipPose(t) { var z = zoomU(t), wide = clamp((z - 0.9) / 0.1, 0, 1), sw = wide * (Math.sin(t / 1400) * 0.012), r = rockEvents(t); r.a *= wide; return { a: sw + r.a, dy: R(Math.sin(t / 900) * (0.5 + z * 1.5) + r.by * 0.12), px: 50, py: 50 }; }

  /* ============================================================ the deck fight (pure function of t) */
  var FX = 58, RAILX = 130, LEAP = 170;
  function deckFoes(t) {   // boarder k arrives at k * killEvery; hit at +90, killed at +380
    var o = [], kE = KN.killEvery, kMax = Math.floor((KN.deckEnd - 300) / kE), kNow = Math.floor((t + 100) / kE);
    for (var k = Math.max(0, kNow - 2); k <= Math.min(kMax + 2, kNow + 2); k++) {
      var arr = k * kE - 100, id = ['recruit', 'cadet', 'fencer'][(k * 7 + Math.floor(k / 3)) % 3], f = { k: k, id: id, arr: arr, kill: arr + 380, hit1: arr + 90, flee: k > kMax };
      if (f.flee) { f.fleeAt = 9100 + (k - kMax - 1) * 420; f.arr = 1e9; f.kill = 1e9; }
      o.push(f);
    }
    return o;
  }
  function foePos(f, t) {
    var a = t - (f.arr - LEAP), slot = f.k - Math.floor((t + 100) / KN.killEvery);
    if (f.flee) { var q = (t - f.fleeAt) / 900, x0 = RAILX + (f.k % 2) * 36; if (q < 0) return { x: x0, y: -16, anim: 'crouch', tick: 0, on: 1 }; var fy = -16 - Math.sin(Math.PI * Math.min(1, q * 1.6)) * 40 + Math.max(0, q - 0.62) * 230; return { x: x0 + q * 130, y: Math.min(fy, 66), anim: q < 0.4 ? 'jump' : 'fall', tick: 0, on: 0, gone: fy > 66, splashAt: f.fleeAt + 900 * (0.62 + 82 / 230), sx0: x0 + 130 * (0.62 + 82 / 230) }; }
    if (a < 0) { var qx = RAILX + clamp(slot - 1, 0, 1) * 36; return { x: qx, y: -16, anim: 'crouch', tick: 0, on: 1 }; }
    if (a < LEAP) { var u = a / LEAP; return { x: lerp(RAILX, FX, u), y: lerp(-16, 0, u) - Math.sin(Math.PI * u) * 24, anim: u < 0.55 ? 'jump' : 'fall', tick: 0, on: 1 }; }
    if (t < f.kill) { var hp = t - f.hit1; return { x: FX + (hp > 0 ? 5 * eo(hp / 90) : 0), y: 0, anim: hp >= 0 && hp < 200 ? 'hit' : 'idle', tick: hp >= 0 && hp < 200 ? (hp < 100 ? 1 : 2) : Math.floor(t / 100) % 8, on: 1 }; }
    var s = (t - f.kill) / 1000, vx = 230 + (f.k % 3) * 50, vy = -300 - (f.k % 4) * 40;
    return { x: FX + 5 + vx * s, y: vy * s + 0.5 * 1400 * s * s, rot: (9 + f.k % 3) * s, anim: 'hit', tick: 2, on: 0, white: t - f.kill < 34, gone: s > 1.4 };
  }
  function heroPose(t) {
    var deckEnd = KN.deckEnd, kE = KN.killEvery;
    if (t < deckEnd - 100) {
      var k = Math.floor((t + 100) / kE), arr = k * kE - 100, b1 = arr + 90 - 54, b2 = arr + 380 - 54, b = t >= b2 ? b2 : t >= b1 ? b1 : null;
      if (b !== null && t - b < 290) return swingPose(t - b, t >= b2);
      return { anim: 'idle', tick: Math.floor(t / 100) % 8, x: 0 };
    }
    var st = lastStrike(t); if (st && t - st.b < 300) return swingPose(t - st.b, st.big);
    if (t > KN.atk[1] && t < KN.atk[1] + 260) return { anim: 'hit', tick: 1, x: -4 };
    if (t > SCRIPT.death + 900 && t < SCRIPT.death + 2400) return { anim: 'victory', tick: Math.min(10, Math.floor((t - SCRIPT.death - 900) / 80)), x: 0 };
    return { anim: 'idle', tick: Math.floor(t / 100) % 8, x: 0 };
  }
  function swingPose(a, big) {
    if (a < 32) return { anim: 'attack', tick: 2, x: -3, sx: 1.08, sy: 0.92 };
    if (a < 54) return { anim: 'attack', tick: 4, x: big ? 8 : 5, sx: 1.2, sy: 0.88, smear: 1 };
    if (a < 144) return { anim: 'attack', tick: 5, x: big ? 11 : 7 };
    if (a < 224) return { anim: 'attack', tick: 7, x: 4 };
    return { anim: 'attack', tick: 9, x: 1 };
  }

  /* ============================================================ the king's fight, as a pure function of t */
  var CRESC = 260;   // ms a slash wave takes from the hero to the king
  function lastStrike(t) { var h = SCRIPT.hits, o = null; for (var i = 0; i < h.length; i++) { var b = h[i] - CRESC - 54; if (b <= t) o = { i: i, b: b, contact: h[i], big: i === h.length - 1 || i % 5 === 4 }; } return o; }
  function hpLeft(t) { var d = 0; for (var i = 0; i < SCRIPT.hits.length; i++) if (SCRIPT.hits[i] <= t) d += SCRIPT.dmg[i]; return Math.max(0, KN.kingHp - d); }
  function kingAnchor() { var kp = KINGPOS[KID]; return { x: R(KN.wideLeft + VW * kp.fx), y: 22 }; }
  function kingState(t) {
    var st = { t: t, b: Math.sin(t / 1100), b2: Math.sin(t / 1700 + 1), rise: 0, atk: null, hitAge: 1e9, hitBig: false, dead: -1, deadAge: -1, roar: 0, flash: false };
    var r = (t - KN.rise[0]) / (KN.rise[1] - KN.rise[0]); st.rise = r < 0 ? 520 : R((1 - eo(r)) * 520) + R(Math.max(0, Math.sin(r * Math.PI * 2.2)) * (1 - r) * 0);
    st.rise += KINGPOS[KID].sink;
    if (t >= KN.roar[0] && t < KN.roar[1]) st.roar = Math.sin(Math.PI * (t - KN.roar[0]) / (KN.roar[1] - KN.roar[0]));
    var A = KN.atk; if (t >= A[0] && t < A[3]) st.atk = t < A[1] ? { k: 'wind', u: (t - A[0]) / (A[1] - A[0]) } : t < A[2] ? { k: 'strike', u: (t - A[1]) / (A[2] - A[1]) } : { k: 'rec', u: (t - A[2]) / (A[3] - A[2]) };
    for (var i = 0; i < SCRIPT.hits.length; i++) if (SCRIPT.hits[i] <= t) { st.hitAge = t - SCRIPT.hits[i]; st.hitBig = i % 5 === 4 || i === SCRIPT.hits.length - 1; }
    st.flash = st.hitAge < 50 && (st.hitAge < 17 || st.hitAge >= 34);
    if (t >= SCRIPT.death) { st.deadAge = t - SCRIPT.death; st.dead = clamp(st.deadAge / KN.deathLen, 0, 1); st.rise += R(ei((st.deadAge - 700) / (KN.deathLen - 700)) * 560); st.flash = st.deadAge < 300 && (Math.floor(st.deadAge / 50) & 1) === 0; }
    return st;
  }

  /* each king: a list of draws { p, x, y (monster-local), back: drawn behind the ship, wl: its waterline (local y), white } */
  function rig(K, st, look, A) {
    var P = K.parts, o = [], b = st.b, dead = st.deadAge >= 0, da = st.deadAge, ra = st.rise, recoil = st.hitAge < 220 ? (1 - st.hitAge / 220) * (st.hitBig ? 10 : 5) : 0;
    function add(p, x, y, back, wl, white, tag) { o.push({ p: p, x: R(x), y: R(y + ra), back: back, wl: wl, white: white, tag: tag }); }
    var fl = st.flash;
    if (K.id === 'leviathan') {
      var coils = [[P.coilFar, -210 - A.x, -40, 0.1, 1], [P.coilFar, 330, -34, 1.4, 1], [P.coilMid, 120 - A.x, -6, 0.7, 1], [P.coilNear, 190, 66, 2.1, 0]];
      coils.forEach(function (c, i) { var stag = clamp((st.t - KN.rise[0] - i * 150) / 2400, 0, 1), cy = c[2] + R((1 - eo(stag)) * 260 - ra) + R(Math.sin(st.t / 1100 + c[3]) * 3) + (dead ? R(ei((da - 200 - i * 120) / 2600) * 300) : 0); o.push({ p: c[0], x: R(c[1] + Math.sin(st.t / 1500 + c[3]) * 5), y: cy + ra, back: !!c[4], wl: c[2] + 28, white: false, tag: 'coil' }); });
      var hx = K.HP[0] - b * 2 + recoil, hy = K.HP[1] + b * 5 - recoil * 0.5, jaw = 1, eye = 0;
      if (st.roar > 0) { hx += st.roar * 12; hy -= st.roar * 16; jaw = st.roar > 0.25 ? 2 : 1; }
      if (st.atk) { var u = st.atk.u; if (st.atk.k === 'wind') { hx += eo(u) * 30; hy -= eo(u) * 28; jaw = u < 0.35 ? 2 : 3; } else if (st.atk.k === 'strike') { var q = eo(Math.min(1, u * 5)); hx += lerp(30, -26, q); hy += lerp(-28, 18, q); jaw = 3; } else { hx += lerp(-26, 0, eo(u)); hy += lerp(18, 0, eo(u)); jaw = u < 0.4 ? 2 : 1; } }
      if (st.hitAge < 240) { eye = st.hitBig ? 1 : 0; if (st.hitBig) jaw = Math.max(jaw, 2); }
      if (dead) { var dj = clamp(da / 500, 0, 1); hx += dj * 14 + (da > 500 ? R(ei((da - 500) / 1500) * -30) : 0); hy -= dj * 26 - (da > 500 ? ei((da - 500) / 1500) * 60 : 0); jaw = da < 1600 ? 2 : 1; eye = da > 650 ? 2 : 1; }
      var neckY = R(b * 2);
      add(P.neck, 0, neckY, true, 30, fl, 'neck');
      add(P.jaw[jaw], hx, hy, true, null, fl, 'jaw');
      add(P.head, hx, hy, true, null, fl, 'head');
      add(P.eye[eye], hx + K.eyeAt[0], hy + K.eyeAt[1], true, null, false, 'eye');
      if (eye !== 2) add(P.pupil, hx + K.eyeAt[0] - 1 + R(look[0] * 2), hy + K.eyeAt[1] + R(look[1] * 1), true, null, false, 'pupil');
      K.mouth = [hx - 96, hy + 30]; K.target = [hx - 50, hy - 10]; K.eyeW = [hx + K.eyeAt[0], hy + K.eyeAt[1]];
    }
    if (K.id === 'angler') {
      var bx = recoil * 0.8, by = R(b * 3) - recoil * 0.3, lean = 0;
      if (st.roar > 0) by -= st.roar * 10;
      if (dead) { bx += clamp(da / 500, 0, 1) * 10; }
      var tents = [[P.tentA, -120 - A.x, -14, 0.2, 1], [P.tentC, 260, -10, 1.6, 1], [P.tentB, -196 - A.x, 84, 0.9, 0]];
      tents.forEach(function (c, i) { var stag = clamp((st.t - KN.rise[0] - 200 - i * 220) / 2200, 0, 1), fr = (Math.floor(st.t / 1300 + i) & 1), ty = c[2] + R((1 - eo(stag)) * 300 - ra) + R(Math.sin(st.t / 900 + c[3]) * 4), tx = c[1] + R(Math.sin(st.t / 1200 + c[3]) * 6);
        if (i === 2 && st.atk) { var u = st.atk.u; if (st.atk.k === 'wind') { ty -= R(eo(u) * 110); tx += R(eo(u) * 60); } else if (st.atk.k === 'strike') { var q = ei(Math.min(1, u * 4)); ty += R(lerp(-110, 170, q)); tx += R(lerp(60, 90, q)); } else { ty += R(lerp(170, 0, eo(u))); tx += R(lerp(90, 0, eo(u))); } }
        if (dead) ty += R(ei((da - 300 - i * 150) / 2400) * 320);
        o.push({ p: c[0][fr], x: tx, y: ty + ra, back: !!c[4], wl: c[2] + 30, white: false, tag: 'tent' }); });
      var sway = Math.sin(st.t / 900), rf = sway < -0.35 ? 0 : sway > 0.35 ? 2 : 1, lure = 0;
      if (st.atk && st.atk.k !== 'rec') lure = 1; if (st.atk && st.atk.k === 'wind' && (Math.floor(st.t / 90) & 1)) lure = 0;
      add(P.rod[rf], bx, by, true, null, fl, 'rod');
      add(P.body, bx, by, true, 20, fl, 'body');
      var eye = st.hitAge < 260 && st.hitBig ? 1 : 0; if (dead) eye = da > 650 ? 2 : 1;
      add(P.eye[eye], bx + K.EYE[0], by + K.EYE[1], true, null, false, 'eye');
      if (eye === 0) add(P.pupil, bx + K.EYE[0] - 3 + R(look[0] * 10), by + K.EYE[1] + R(look[1] * 6), true, null, false, 'pupil');
      var tip = P.rodTip[rf], lx = bx + tip[0], ly = by + tip[1] + 12 + R(Math.sin(st.t / 400) * 2);
      if (!(dead && da > 900 && (da > 1300 || (Math.floor(da / 70) & 1)))) add(P.lure[lure], lx, ly, true, null, false, 'lure');
      K.lureAt = [lx, ly + ra]; K.lureOn = !(dead && da > 1300); K.lureBig = lure;
      K.mouth = [bx - 150, by - 90]; K.target = [bx + K.EYE[0] + 10, by + K.EYE[1] + 10]; K.eyeW = [bx + K.EYE[0], by + K.EYE[1]];
    }
    if (K.id === 'turtle') {
      var sx2 = recoil * 0.4, sy2 = R(b * 2), hx2 = K.HP[0] - R(b * 2) + recoil, hy2 = K.HP[1] + R(b * 5) - recoil * 0.4, jaw2 = (st.t % 3400) < 1700 ? 1 : 0, eye2 = 0;
      if (st.roar > 0) { hy2 -= st.roar * 20; hx2 += st.roar * 8; jaw2 = st.roar > 0.25 ? 2 : 1; }
      if (st.atk) { var u2 = st.atk.u; if (st.atk.k === 'wind') { jaw2 = u2 > 0.3 ? 3 : 2; hy2 -= eo(u2) * 10; } else if (st.atk.k === 'strike') { jaw2 = 3; hx2 -= 6; } }
      if (st.hitAge < 240 && st.hitBig) { eye2 = 1; jaw2 = Math.max(jaw2, 2); }
      if (dead) { var dj2 = clamp(da / 500, 0, 1); hy2 -= dj2 * 20 - (da > 600 ? ei((da - 600) / 1400) * 80 : 0); hx2 += dj2 * 10; jaw2 = da < 1500 ? 2 : 1; eye2 = da > 650 ? 2 : 1; }
      var fy = R(Math.sin(st.t / 1300) * 6), fstag = clamp((st.t - KN.rise[0] - 500) / 2000, 0, 1);
      add(P.body, sx2, sy2, true, 32, fl, 'body');
      add(P.neck, sx2 * 0.5, sy2, false, 38, fl, 'neck');   // the neck and head loom IN FRONT of the ship's rigging
      add(P.jaw[jaw2], hx2, hy2, false, null, fl, 'jaw');
      add(P.head, hx2, hy2, false, null, fl, 'head');
      add(P.eye[eye2], hx2 + K.eyeAt[0], hy2 + K.eyeAt[1], false, null, false, 'eye');
      if (eye2 === 0) add(P.pupil, hx2 + K.eyeAt[0] + R(look[0] * 2), hy2 + K.eyeAt[1] + R(look[1]), false, null, false, 'pupil');
      o.push({ p: P.flipper, x: 330, y: 80 + fy + R((1 - eo(fstag)) * 200 - ra) + ra + (dead ? R(ei((da - 300) / 2000) * 260) : 0), back: false, wl: 104, white: false, tag: 'flip' });
      K.mouth = [hx2 - 80, hy2 + 20]; K.target = [hx2 - 20, hy2 - 10]; K.eyeW = [hx2 + K.eyeAt[0], hy2 + K.eyeAt[1]];
      K.cannonW = K.cannons.map(function (c) { return [c[0] - 26 + sx2, c[1] + sy2 + ra]; });
    }
    K.mouth[1] += ra; K.target[1] += ra; K.eyeW[1] += ra;
    return o;
  }
  /* streams of water pouring off the body while it rises (and when it sinks): attach points per king, local */
  var STREAMS = { leviathan: [[-60, -200], [-20, -160], [60, -120], [-120, -250], [40, -260], [-150, 40], [-640, -60], [250, -60]], angler: [[-160, -260], [-40, -300], [80, -280], [180, -220], [-200, -120], [230, -120], [20, -200]], turtle: [[-200, -40], [-120, -120], [20, -180], [160, -150], [280, -70], [-60, -232], [150, -232]] };
  var STRM = null;
  function streamTile() {   // a falling sheet 16 px wide: columns of different brightness, gaps, ragged edges; 4 frames, tiles vertically
    if (STRM) return STRM; STRM = []; var colsN = 16, base = []; var r0 = rng(5); for (var x = 0; x < colsN; x++) base.push(r0());
    for (var f = 0; f < 4; f++) { var c = mk(colsN, 48), g = c.getContext('2d'), r = rng(f * 7 + 3);
      for (var x2 = 0; x2 < colsN; x2++) { var e = Math.min(x2, colsN - 1 - x2), b = base[x2]; for (var y = 0; y < 48; y++) { var v = r(); if (e < 2 && v < 0.5 - e * 0.2) continue; if (v < 0.12) continue; var lum = b * 0.6 + v * 0.4 + (e > 3 ? 0.15 : 0); if (lum < 0.55 && ((x2 + y) & 1)) continue; g.fillStyle = lum > 0.8 ? '#FFFFFF' : lum > 0.6 ? '#C8E8F4' : lum > 0.42 ? '#7AB0C8' : '#3E6A88'; g.fillRect(x2, (y + f * 12) % 48, 1, 1 + (v > 0.9 ? 1 : 0)); } }
      STRM.push(c); }
    return STRM;
  }
  /* a light pool (the lure's light): rings of translucent cyan, made once */
  var POOL = null;
  function pool() { if (POOL) return POOL; var r = 170, c = mk(r * 2, r * 2), g = c.getContext('2d'); for (var k = 0; k < 9; k++) { var q = 1 - k / 9; g.fillStyle = 'rgba(110,250,232,' + (0.018 + k * 0.004).toFixed(3) + ')'; disc(g, r, r, R(r * q * q * 0.6 + r * q * 0.4), 1); } return (POOL = c); }

  /* ============================================================ effects in the world (all from the script) */
  function crescent(c, x0, y0, x1, y1, u, big, col) {
    var r = big ? 46 : 26, th = big ? 9 : 5;
    for (var k = 2; k >= 0; k--) { var q = Math.max(0, u - k * 0.07), cx = lerp(x0, x1, eo(q)), cy = lerp(y0, y1, eo(q)) - Math.sin(Math.PI * q) * 30;
      for (var a = -1.25; a <= 1.25; a += 0.6 / r) { var w = Math.max(1, R(th * Math.cos(a / 1.25 * Math.PI / 2))); for (var d = 0; d < w; d++) { c.fillStyle = k ? (k === 1 ? col : COL.cyanD) : d === 0 ? COL.pale : d < 2 ? '#FFFFFF' : col; var px = cx + Math.cos(a) * (r - d), py = cy + Math.sin(a) * (r - d) * 1.25; if (k && !dith(k === 1 ? 0.5 : 0.25, R(px), R(py))) continue; c.fillRect(R(px), R(py), 1, 1); } } }
  }
  function star(c, x, y, L, col, a) {
    var sc = a < 34 ? 1.25 : a < 80 ? 1 : Math.max(0, 1 - (a - 80) / 160), Lg = L * sc, ws = Math.max(1, R(L / 5 * sc));
    [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].forEach(function (d, i) { var LL = i < 4 ? Lg : Lg * 0.5; for (var s = 0; s <= LL; s++) { var hw = Math.floor((i < 4 ? ws : Math.max(1, ws - 1)) * (1 - s / LL)); c.fillStyle = s < LL * 0.35 && a < 60 ? COL.pale : col; c.fillRect(R(x + d[0] * s) - hw, R(y + d[1] * s) - hw, 2 * hw + 1, 2 * hw + 1); } });
  }
  function parts(c, x, y, a, n, seed, spd, ang, grav, life, cols, size) { if (a < 0 || a > life) return; var rr = rng(seed), lv = a > life * 0.7 ? 0.5 : 1; for (var i = 0; i < n; i++) { var an = lerp(ang[0], ang[1], rr()), sp = lerp(spd[0], spd[1], rr()), s = a / 1000; c.fillStyle = cols[i % cols.length]; dpx(c, x + Math.cos(an) * sp * s, y + Math.sin(an) * sp * s + 0.5 * grav * s * s, lv, size + (rr() < 0.3 ? 1 : 0)); } }
  function splashPillar(c, x, y, a, w, h) {   // a column of water thrown up: a rounded head of spray, a body that thins, falling back
    if (a < 0 || a > 1200) return; var u = a / 1200, hh = h * Math.sin(Math.PI * Math.min(1, u * 1.1)), rr = rng(R(x) * 7 + 3), lv = u > 0.75 ? 0.5 : 1;
    for (var i = 0; i < w; i++) { var e = Math.abs(i - w / 2) / (w / 2), colh = hh * Math.sqrt(Math.max(0, 1 - e * e)) * (0.8 + rr() * 0.25); for (var yy = 0; yy < colh; yy++) { var top = colh - yy < 5; c.fillStyle = top || e < 0.3 ? '#FFFFFF' : e < 0.65 ? COL.foam : COL.foamD; c.fillRect(R(x - w / 2 + i), R(y - yy), 1, 1); } }
    c.fillStyle = '#FFFFFF'; disc(c, x, y - hh, w * 0.42, 1); c.fillStyle = COL.foam; disc(c, x - w * 0.3, y - hh + 4, w * 0.3, 1); disc(c, x + w * 0.3, y - hh + 3, w * 0.3, 1);
    parts(c, x, y - hh, a, 12, R(x), [40, 180], [-2.9, -0.2], 420, 1100, ['#FFFFFF', COL.foam], 2);
  }
  function foamLine(c, x0, x1, y, t, big) {   // solid runs of foam, never loose pixels
    for (var x = R(x0); x < x1; x += 2) { var v = Math.sin(x * 0.05 + t / 300) + Math.sin(x * 0.017 - t / 520); if (v < (big ? -0.8 : -0.2)) continue; var hh = v > 1 ? 3 : 2; c.fillStyle = '#8FBCD2'; c.fillRect(x, y, 2, hh); c.fillStyle = v > 0.5 ? '#FFFFFF' : '#D6EEF8'; c.fillRect(x, y - 1, 2, 1); }
  }
  function torrent(c, x0, y0, x1, y1, t, pw, reach) {   // a widening cone of boiling water: streaks along the beam, white core, dark edge
    var L = Math.hypot(x1 - x0, y1 - y0) * reach, dx = (x1 - x0) / Math.hypot(x1 - x0, y1 - y0), dy = (y1 - y0) / Math.hypot(x1 - x0, y1 - y0), nx = -dy, ny = dx, rr = rng(Math.floor(t / 33) * 13 + 1), cols = ['#14365A', '#2A6FB0', COL.cyan, COL.cyanL, '#FFFFFF'];
    for (var s = 0; s < L; s += 2) { var w = lerp(7, 26, s / L) * pw + 2; for (var k = 0; k < 5; k++) { var off = (rr() * 2 - 1), ci = Math.min(4, Math.floor((1 - Math.abs(off)) * 5.2)), ln = 4 + rr() * 10, px = x0 + dx * s + nx * off * w, py = y0 + dy * s + ny * off * w; c.fillStyle = cols[ci]; pline(c, px, py, px + dx * ln, py + dy * ln, ci >= 3 ? 2 : 1); } }
    var ex = x0 + dx * L, ey = y0 + dy * L; c.fillStyle = '#FFFFFF'; disc(c, ex, ey, 10 * pw + 4, 1); c.fillStyle = COL.cyanL; ring(c, ex, ey, 14 * pw + 6, 2, 1, 0.5);
  }
  function reticle(c, x, y, r, t) { var on = (Math.floor(t / 110) & 1) === 0; c.fillStyle = on ? COL.red : COL.redD; ring(c, x, y, r, 2, 0.45, 1); ring(c, x, y, r * 0.55, 1, 0.45, 1); for (var k = 0; k < 4; k++) { var a = k * Math.PI / 2 + t / 500; pline(c, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7 * 0.45, x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25 * 0.45, 2); } }

  /* ============================================================ render one frame at cycle time t */
  var LAST = {};
  function render(t) {
    var cam = camera(t), K = KING, A = kingAnchor(), cl = Math.floor(cam.l), ct = Math.floor(cam.t), wide = cam.u > 0.02;
    var cw = Math.ceil(cam.w) + 2, ch = Math.ceil(cam.h) + 2;
    WX.setTransform(1, 0, 0, 1, -cl, -ct); WX.imageSmoothingEnabled = false;
    var tl = drawBack(WX, cam, t, KID);
    var showKing = K && t >= KN.shadow[0] && t < SCRIPT.end, st = showKing ? kingState(t) : null, draws = [];
    var heroW = [0, -30];
    if (showKing && t >= KN.rise[0] - 50) { var look = [heroW[0] - (A.x - 60), heroW[1] - (A.y - 260)], ll = Math.hypot(look[0], look[1]) || 1; draws = rig(K, st, [look[0] / ll, look[1] / ll], A); }
    var dk = darkness(t);
    // the angler's lure lights everything: its pool behind the king
    function drawPart(d) {
      var p = d.p, x = A.x + d.x + p.x0, y = A.y + d.y + p.y0;
      if (y > 150 + 0) return;
      WX.drawImage(p.cv, x, y);
      if (d.white) WX.drawImage(p.wh, x - 2, y - 2);
      if (d.wl !== null && d.wl !== undefined) { var wy = A.y + d.wl; if (y + p.cv.height > wy) { drawSea(WX, tl, x - 2, x + p.cv.width + 2, wy, t); var fx0 = Math.max(x, A.x + d.x - 300), fx1 = Math.min(x + p.cv.width, A.x + d.x + 300); foamLine(WX, fx0, fx1, wy, t, st && (st.dead > 0.1 || (t > KN.rise[0] && t < KN.rise[1] + 600))); } }
    }
    // shadow under the hull
    if (showKing && t < KN.rise[0] + 400) drawShadow(WX, t, A);
    if (showKing && KING.id === 'leviathan' && draws.length) bodyUnderWater(WX, t, A, draws);
    draws.forEach(function (d) { if (d.back) drawPart(d); });
    if (showKing && KING.id === 'leviathan' && draws.length) coilRings(WX, t, A, draws);
    if (showKing && K.id === 'angler' && K.lureOn && t >= KN.rise[0]) { var pl = pool(), lu = K.lureAt; WX.drawImage(pl, R(A.x + lu[0] - pl.width / 2), R(A.y + lu[1] - pl.height / 2)); if (K.lureBig) WX.drawImage(pl, R(A.x + lu[0] - pl.width / 2), R(A.y + lu[1] - pl.height / 2)); }
    // streams of water off the king
    if (showKing && draws.length) drawWater(WX, t, A, st, draws.filter(function (d) { return d.back; }));
    // THE SHIP with everyone on it (a layer that rocks)
    var sp = shipPose(t); SX.setTransform(1, 0, 0, 1, 0, 0); SX.clearRect(0, 0, SL.width, SL.height); SX.drawImage(SHIP.cv, 0, 0);
    SX.setTransform(1, 0, 0, 1, SHIP.ox, SHIP.oy);
    var flying = [];
    if (t < KN.deckEnd + 4000) deckFoes(t).forEach(function (f) { var p = foePos(f, t); if (p.gone) return; if (p.on) { if (p.y > -4) { SX.fillStyle = 'rgba(10,6,4,0.35)'; SX.beginPath(); SX.ellipse(R(p.x), 1, 14, 3, 0, 0, Math.PI * 2); SX.fill(); } fig(SX, foeH(f.id), p.x, p.y, p.anim, p.tick, true); } else flying.push([f, p]); });
    if (dk > 0) { SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'source-atop'; SX.fillStyle = 'rgba(3,5,14,' + (darkStep(t) / KN.levels * (KID === 'angler' ? 0.62 : 0.5)).toFixed(2) + ')'; SX.fillRect(0, 0, SL.width, SL.height); SX.globalCompositeOperation = 'source-over'; }
    // lights on the ship stay lit
    SX.setTransform(1, 0, 0, 1, SHIP.ox, SHIP.oy); if (dk > 0) { SX.fillStyle = '#FFB03C'; [[-166, -30], [-146, -30], [-126, -30]].forEach(function (w2) { SX.fillRect(w2[0], w2[1], 10, 12); }); SX.fillStyle = '#FFF4C0'; SX.fillRect(-180, -92, 2, 3); }
    SX.setTransform(1, 0, 0, 1, SHIP.ox, SHIP.oy);
    if (dk > 0) { var pa = darkStep(t) / KN.levels; SX.fillStyle = 'rgba(255,170,70,' + (0.10 * pa).toFixed(3) + ')'; SX.beginPath(); SX.ellipse(2, -24, 70, 46, 0, 0, Math.PI * 2); SX.fill(); SX.fillStyle = 'rgba(255,190,90,' + (0.10 * pa).toFixed(3) + ')'; SX.beginPath(); SX.ellipse(2, -16, 40, 26, 0, 0, Math.PI * 2); SX.fill();
      SX.fillStyle = COL.ink; SX.fillRect(-31, -58, 7, 10); SX.fillStyle = '#FFB03C'; SX.fillRect(-30, -57, 5, 8); SX.fillStyle = '#FFF4C0'; SX.fillRect(-28, -55, 1, 4); }   // the mast lantern: a pool of warm light where the hero stands
    var hp = heroPose(t); SX.fillStyle = 'rgba(10,6,4,0.35)'; SX.beginPath(); SX.ellipse(R(hp.x), 1, 15, 3, 0, 0, Math.PI * 2); SX.fill();
    fig(SX, hero, hp.x, 0, hp.anim, hp.tick, false, hp.sx ? { sx: hp.sx, sy: hp.sy } : null);   // drawn after the night overlay: the hero stays bright
    if (hp.smear) { SX.fillStyle = COL.cyanL; for (var i = 0; i < 5; i++) SX.fillRect(R(hp.x - 16 - (i % 2) * 4 - (10 + (i * 7) % 11)), -8 - i * 10 - (i & 1) * 3, 10 + (i * 7) % 11, 1); }
    WX.save(); WX.translate(sp.px, sp.py + sp.dy); WX.rotate(sp.a); WX.drawImage(SL, -sp.px - SHIP.ox, -sp.py - SHIP.oy); WX.restore();
    // the near water in front of the hull
    drawSea(WX, tl, cl - 2, cl + cw + 2, 60 + R(sp.a * 40), t);
    foamLine(WX, -175, 280, 60 + R(sp.a * 40), t, rockEvents(t).by > 2);
    flying.forEach(function (q) { var p = q[1]; fig(WX, foeH(q[0].id), p.x, p.y + sp.dy, p.anim, p.tick, true, p.rot ? { rot: p.rot } : null); if (p.white) fig(WX, foeH(q[0].id), p.x, p.y + sp.dy, p.anim, p.tick, true, { rot: p.rot, mode: '#FFFFFF' }); });
    // parts of the king in front of the ship
    draws.forEach(function (d) { if (!d.back) drawPart(d); });
    if (showKing && draws.length) { var fd = draws.filter(function (d) { return !d.back; }); if (fd.length) drawWetOnly(WX, t, A, st, fd); }
    if (showKing && t < KN.rise[0] + 400) drawShadow(WX, t, A, true);
    // the fight: slash waves, impacts, his attack
    if (showKing && draws.length) drawFight(WX, t, A, st, sp);
    drawDeckFx(WX, t, sp);
    // light comes back after the death: the dark lifts last
    // blit the world: camera crop -> screen
    D.setTransform(1, 0, 0, 1, 0, 0); D.fillStyle = '#05070F'; D.fillRect(0, 0, disp.width, disp.height);
    var sh = shake(t, st), sc = (H * KD) / cam.h;
    D.imageSmoothingEnabled = sc < 0.999;
    D.drawImage(WB, cam.l - cl, cam.t - ct, cam.w, cam.h, OFFX + sh[0] * KD, sh[1] * KD, W * KD, H * KD);
    D.imageSmoothingEnabled = false;
    // HUD (art grid, on top)
    drawHud(t, cam, st, A);
    LAST = { cam: cam, A: A, st: st };
  }
  function shake(t, st) {
    var a = 0; [[KN.dark[0], 1, 900], [KN.rise[0] + 200, 3, 1400], [KN.roar[0], 4, 1000], [KN.atk[1] + 60, 6, 500], [SCRIPT.death, 5, 600], [SCRIPT.death + 700, 3, 1600]].forEach(function (e) { var q = t - e[0]; if (q >= 0 && q < e[2]) a = Math.max(a, e[1] * (1 - q / e[2])); });
    if (st && st.hitAge < 120 && st.hitBig) a = Math.max(a, 2);
    if (ST.reduce) a = Math.min(a, 1);
    var i = Math.floor(t / 33); return [R(a * ((i & 1) ? 1 : -1)), R(a * 0.6 * (((i >> 1) & 1) ? 1 : -1))];
  }
  function drawShadow(c, t, A, front) {
    var u = (t - KN.shadow[0]) / (KN.shadow[1] - KN.shadow[0]); if (u < 0 || u > 1.2) return;
    var x = lerp(A.x + 260, 40, eio(Math.min(1, u * 1.4))) + (u > 0.72 ? (u - 0.72) * 900 : 0), y = 86, len = KING.id === 'leviathan' ? 460 : KING.id === 'angler' ? 300 : 380, th = KING.id === 'angler' ? 44 : 34;
    c.fillStyle = 'rgba(0,2,6,' + (u < 0.15 ? 0.4 : u > 0.95 ? 0.4 : 0.66) + ')';
    for (var i = -len / 2; i < len / 2; i++) { var q = i / (len / 2), hh = R(th * Math.sqrt(Math.max(0, 1 - q * q)) * (KING.id === 'leviathan' ? 0.6 + 0.4 * Math.sin(q * 6 + t / 300) : 1)); var ya = R(y - hh), yb = R(y + hh); if (front) ya = Math.max(ya, 64); else yb = Math.min(yb, 64); if (yb > ya) c.fillRect(R(x + i), ya, 1, yb - ya); }
    var rr = rng(Math.floor(t / 400)); c.fillStyle = COL.foam; for (var k = 0; k < 10; k++) { var bx = x + (rr() - 0.5) * len * 0.8, by = 64 + rr() * 50 - ((t / 6) % 30); if (by > 62 && front) { c.fillRect(R(bx), R(by), 1, 1); } }
  }
  /* WATER, baked once per part: sheets that start on the body's top contour, run down its surface and thin into drops; 3 frames + 3 thin frames */
  /* WATER, baked once per part: a few SOLID sheets that start on the body's top contour, follow it down, narrow to a thread and end in a drop.
     3 frames (the sheets grow and let go) + 3 thin frames (fewer sheets). No single loose pixels. */
  function wetOf(p) {
    if (p.wet) return p.wet; var w = p.cv.width, h = p.cv.height, a = p.cv.getContext('2d').getImageData(0, 0, w, h).data, out = { full: [], thin: [] };
    function A(x, y) { return x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0; }
    var tops = []; for (var x = 0; x < w; x++) { var y0 = -1; for (var y = 0; y < h; y++) if (A(x, y)) { y0 = y; break; } tops.push(y0); }
    var sheets = [], rr = rng(w * 7 + h); for (x = 8; x < w - 8; x += 26 + R(rr() * 30)) { if (tops[x] < 0) continue; sheets.push({ x: x, w: 3 + R(rr() * 4), L: 34 + rr() * 90, ph: rr() }); }
    ['full', 'thin'].forEach(function (mode) { for (var f = 0; f < 3; f++) {
      var c = mk(w, h), g = c.getContext('2d');
      sheets.forEach(function (sh, k) { if (mode === 'thin' && k % 2) return; var L = sh.L * (0.75 + ((f + sh.ph * 3) % 3) * 0.14), cx = sh.x, y0 = tops[cx], endY = y0;
        for (var y = y0; y < y0 + L; y++) { var q = (y - y0) / L, ww = Math.max(1, R(sh.w * (1 - q * 0.85))); while (!A(cx, y) && Math.abs(cx - sh.x) < 10) cx += (A(cx - 1, y) ? -1 : 1); if (!A(cx, y)) break; endY = y;
          g.fillStyle = '#5A8EAA'; g.fillRect(cx - (ww >> 1) - 1, y, ww + 2, 1); g.fillStyle = '#9CCCE0'; g.fillRect(cx - (ww >> 1), y, ww, 1); if (ww > 2) { g.fillStyle = '#E8F8FF'; g.fillRect(cx - (ww >> 1), y, 1, 1); } }
        var dy = endY + 3 + ((f * 5 + k) % 9); g.fillStyle = '#5A8EAA'; g.fillRect(cx - 1, dy - 1, 3, 4); g.fillStyle = '#C8E8F4'; g.fillRect(cx, dy, 1, 2); });
      out[mode].push(c); } });
    return (p.wet = out);
  }
  var SPRAY = null;
  function spray() {   // foam where a body meets the sea: solid rounded mounds over a pale band, 3 frames, 420 x 40, baked once
    if (SPRAY) return SPRAY; SPRAY = [];
    for (var f = 0; f < 3; f++) { var c = mk(420, 40), g = c.getContext('2d'), r = rng(f * 17 + 5);
      for (var i = 0; i < 44; i++) { var x = 14 + i * 9 + r() * 5, e = Math.abs(x - 210) / 210, rad = R((1 - e * e) * 4 + 2 + r() * 2 + Math.max(0, Math.sin(i * 0.7 + f)) * 3), y = 37 - rad * 0.5;
        g.fillStyle = '#7AAAC4'; disc(g, x, y + 2, rad, 1); g.fillStyle = '#DCF2FA'; disc(g, x, y, rad - 1, 1); g.fillStyle = '#FFFFFF'; disc(g, x - 1, y - 1, Math.max(1, rad - 4), 1); }
      g.fillStyle = '#A8D4E6'; g.fillRect(10, 36, 400, 3); g.fillStyle = '#FFFFFF'; g.fillRect(14, 35, 392, 1);
      SPRAY.push(c); }
    return SPRAY;
  }
  var SPRAYAT = { leviathan: [[-60, 1], [-470, 0.6], [400, 0.7]], angler: [[0, 1.2], [-330, 0.6]], turtle: [[40, 1.3]] };
  function drawWater(c, t, A, st, draws) {
    var rising = t > KN.rise[0] + 200 && t < KN.rise[1] + 1600, dying = st.deadAge > 500 && st.deadAge < 3200;
    if (rising || dying) { var thin = rising ? t > KN.rise[1] + 700 : st.deadAge > 2300, fr = Math.floor(t / 90) % 3;
      draws.forEach(function (d) { if (d.tag === 'eye' || d.tag === 'pupil' || d.tag === 'lure' || d.tag === 'rod') return; var wt = wetOf(d.p); c.drawImage(wt[thin ? 'thin' : 'full'][fr], A.x + d.x + d.p.x0, A.y + d.y + d.p.y0); }); }
    var big = rising || dying || (st.atk && st.atk.k !== 'wind'), sp = spray(), f2 = Math.floor(t / 110) % 3;
    if (big || t > KN.rise[0]) SPRAYAT[KING.id].forEach(function (q, i) { var k = big ? q[1] : q[1] * 0.6, w = R(420 * k), h = R(40 * (big ? 1 : 0.6)); if (w < 20) return; c.drawImage(sp[(f2 + i) % 3], R(A.x + q[0] - w / 2), R(A.y + 34 - h), w, h); });
  }
  /* the serpent is ONE body: a dark shape under the surface joins the coils, and each coil enters the sea through a ring of foam */
  function coilEnds(A, draws) { var e = []; draws.forEach(function (d) { if (d.tag === 'coil' && d.back && d.p.span) { var y = A.y + d.wl; e.push([A.x + d.x - d.p.span * 0.95, y, d.p.thick], [A.x + d.x + d.p.span * 0.95, y, d.p.thick]); } if (d.tag === 'neck') e.push([A.x + d.x + 50, A.y + 30, 50]); }); return e.sort(function (a, b) { return a[0] - b[0]; }); }
  function bodyUnderWater(c, t, A, draws) {
    var e = coilEnds(A, draws); c.fillStyle = 'rgba(0,6,10,0.42)';
    for (var i = 1; i < e.length; i += 2) { var p = e[i], q = e[i + 1]; if (!q) break; var th = Math.min(p[2], q[2]) * 0.7; for (var x = R(p[0]); x < q[0]; x += 2) { var u = (x - p[0]) / (q[0] - p[0]), y = lerp(p[1], q[1], u) + 6 + Math.sin(Math.PI * u) * 16; c.fillRect(x, R(y), 2, R(th)); } }
  }
  function coilRings(c, t, A, draws) { coilEnds(A, draws).forEach(function (p, i) { var rx = R(p[2] * 1.3 + Math.sin(t / 300 + i) * 2); c.fillStyle = '#7AAAC4'; c.fillRect(R(p[0] - rx), R(p[1]), rx * 2, 2); c.fillStyle = '#FFFFFF'; c.fillRect(R(p[0] - rx + 2), R(p[1]) - 1, rx * 2 - 4, 1); c.fillStyle = '#D6EEF8'; c.fillRect(R(p[0] - rx - 3), R(p[1]) + 1, 4, 1); c.fillRect(R(p[0] + rx - 1), R(p[1]) + 1, 4, 1); }); }
  function drawWetOnly(c, t, A, st, draws) { var rising = t > KN.rise[0] + 200 && t < KN.rise[1] + 1600, dying = st.deadAge > 500 && st.deadAge < 3200; if (!(rising || dying)) return; var thin = rising ? t > KN.rise[1] + 700 : st.deadAge > 2300, fr = Math.floor(t / 90) % 3; draws.forEach(function (d) { if (d.tag === 'eye' || d.tag === 'pupil') return; var wt = wetOf(d.p); c.drawImage(wt[thin ? 'thin' : 'full'][fr], A.x + d.x + d.p.x0, A.y + d.y + d.p.y0); }); }
  function drawStreams(c, t, A, st) {
    var tiles2 = streamTile(), list = STREAMS[KING.id], fade = st.deadAge > 0 ? 1 - st.deadAge / 3400 : 1 - clamp((t - KN.rise[1] + 200) / 1400, 0, 1);
    list.forEach(function (a, i) { if (fade < (i % 3) / 3) return; var x = R(A.x + a[0]), y0 = R(A.y + a[1] + st.rise), y1 = A.y + 30; if (y0 >= y1) return; var fr = tiles2[(Math.floor(t / 70) + i) & 3], wdt = i % 2 ? 16 : 10;
      var sheet = Math.min(y1 - y0, 46 + (i % 3) * 18);
      c.save(); c.beginPath(); c.rect(x - 8, y0, wdt, sheet); c.clip(); for (var y = y0 - ((t / 1.4 + i * 9) % 48); y < y0 + sheet; y += 48) c.drawImage(fr, x - 8, R(y)); c.restore();
      var dr = rng(i * 31 + Math.floor(t / 90)); c.fillStyle = COL.foam; for (var q = 0; q < 14; q++) { var yy = y0 + sheet + ((dr() * 160 + t * 0.35) % Math.max(1, y1 - y0 - sheet)); if (yy < y1) c.fillRect(R(x - 6 + dr() * wdt), R(yy), 1, 2 + R(dr() * 3)); }
      parts(c, x, y1, (t + i * 130) % 600, 5, i * 11 + Math.floor((t + i * 130) / 600), [20, 70], [-2.6, -0.5], 300, 600, ['#FFFFFF', COL.foam], 1); });
    if (t > KN.rise[0] && t < KN.rise[1] + 600) [[-120, 0], [110, 300]].forEach(function (s) { splashPillar(c, A.x + s[0], A.y + 30, t - KN.rise[0] - s[1], 56, 80); });
    if (st.deadAge > 600) [[-120, 700], [80, 1000]].forEach(function (s) { splashPillar(c, A.x + s[0], A.y + 30, st.deadAge - s[1], 60, 110); });
  }
  function drawDeckFx(c, t, sp) {
    if (t > KN.deckEnd + 600) { if (t < KN.deckEnd + 4600) deckFoes(t).forEach(function (f) { if (!f.flee) return; var a = t - (f.fleeAt + 900 * (0.62 + 82 / 230)); if (a > -20 && a < 1200) splashPillar(c, RAILX + (f.k % 2) * 36 + 130 * (0.62 + 82 / 230), 64, a, 22, 46); }); return; }
    deckFoes(t).forEach(function (f) {
      [[f.hit1, false], [f.kill, true]].forEach(function (h) { var a = t - h[0]; if (a < -60 || a > 600) return;
        var x = FX - 6, y = -30 + sp.dy;
        if (a > -40 && a < 90) { var A2 = clamp((a + 40) / 30, 0.35, 1), r = h[1] ? 34 : 26, th = h[1] ? 8 : 5, N = R(2.8 * r * 1.6); for (var i = 0; i <= N; i++) { var q = i / N; if (q > A2) break; var ang = lerp(-1.9, 0.9, q), w = Math.max(1, R(th * Math.sin(Math.PI * Math.min(1, q / A2)) * (a < 20 ? 1 : 1 - (a - 20) / 70))); for (var d = 0; d < w; d++) { c.fillStyle = d === 0 ? COL.cyanL : d >= w - 1 && w > 2 ? COL.cyanD : COL.cyan; c.fillRect(R(13 + Math.cos(ang) * (r - d)), R(y + Math.sin(ang) * (r - d)), 1, 1); } } }
        if (a >= 0 && a < 240) star(c, x, y, h[1] ? 12 : 7, COL.gold, a);
        if (h[1]) { parts(c, x, y, a, 11, f.k * 3, [90, 220], [-1.2, 0.9], 500, 300, [COL.gold, '#FF8A2C', COL.pale], 1); }
      });
    });
  }
  function drawFight(c, t, A, st, sp) {
    var K = KING, hx = 8, hy = -34 + sp.dy;
    // slash waves
    SCRIPT.hits.forEach(function (ht, i) { var b = ht - CRESC, u = (t - b) / CRESC, big = i % 5 === 4, fin = i === SCRIPT.hits.length - 1, tg = [A.x + K.target[0] + (i % 3) * 8 - 8, A.y + K.target[1] + ((i * 7) % 5) * 6 - 12];
      if (u >= 0 && u < 1) crescent(c, hx, hy, tg[0], tg[1], u, big || fin, fin ? COL.gold : COL.cyan);
      var a = t - ht; if (a >= 0 && a < 260) { star(c, tg[0], tg[1], fin ? 40 : big ? 24 : 14, fin ? COL.gold : COL.cyanL, a); parts(c, tg[0], tg[1], a, big ? 18 : 9, i * 5 + 1, [80, 260], [-3.1, 0.6], 300, 320, [COL.cyanL, COL.pale, K.col], 1); }
      if (fin && a >= 0 && a < 420) { c.fillStyle = COL.gold; ring(c, tg[0], tg[1], 10 + a * 0.45, 3, 1, a > 260 ? 0.5 : 1); c.fillStyle = COL.pale; ring(c, tg[0], tg[1], 6 + a * 0.3, 2, 1, a > 300 ? 0.5 : 1); }
    });
    // his telegraphed attack
    if (st.atk) {
      var at = st.atk, ship = [10, -30 + sp.dy];
      if (K.id === 'leviathan') {
        var m = [A.x + K.mouth[0], A.y + K.mouth[1]];
        if (at.k === 'wind') { reticle(c, ship[0], ship[1] + 20, 34 + R(Math.sin(t / 80) * 3), t); c.fillStyle = COL.red; for (var k2 = 0; k2 < 14; k2++) { var q2 = ((k2 / 14) + t / 700) % 1; if (q2 > at.u + 0.1) continue; dpx(c, lerp(m[0], ship[0], q2), lerp(m[1], ship[1] + 10, q2), 1, 3); } c.fillStyle = '#FFB03C'; disc(c, m[0] + 20, m[1] - 4, 4 + at.u * 10, at.u > 0.5 ? 1 : 0.5); c.fillStyle = '#FFF4C0'; disc(c, m[0] + 20, m[1] - 4, 2 + at.u * 4, 1); }
        if (at.k === 'strike') { torrent(c, m[0] + 6, m[1] - 2, ship[0] + 10, ship[1] + 14, t, 1 - at.u * 0.7, Math.min(1, at.u * 8)); }
      }
      if (K.id === 'angler') { if (at.k === 'wind') reticle(c, -140, 0 + sp.dy, 40 + R(Math.sin(t / 80) * 3), t); }
      if (K.id === 'turtle') {
        K.cannonW.forEach(function (cn, j) { var x = A.x + cn[0], y = A.y + cn[1];
          if (at.k === 'wind') { c.fillStyle = (Math.floor(t / 100) & 1) ? COL.red : '#FFB03C'; disc(c, x, y, 2 + at.u * 5, 1); reticle(c, [-120, 20, 180][j], 4 + sp.dy, 22, t + j * 60); }
          var fa = t - KN.atk[1] - j * 120; if (fa >= 0 && fa < 120) { c.fillStyle = '#FFF4C0'; disc(c, x - 4, y, 9 - fa / 20, 1); c.fillStyle = '#FFB03C'; disc(c, x - 10, y, 6, 1); }
          if (fa >= 0 && fa < 900) { c.fillStyle = '#4A4458'; disc(c, x - 8 - fa * 0.03, y - fa * 0.02, 4 + fa / 80, fa > 500 ? 0.5 : 0.75); }
          var fl = (fa - 40) / 380; if (fl >= 0 && fl < 1) { var tx = [-120, 20, 180][j], bx = lerp(x, tx, fl), by = lerp(y, 0, fl) - Math.sin(Math.PI * fl) * 90; c.fillStyle = COL.ink; disc(c, bx, by, 4, 1); c.fillStyle = '#3A3A44'; disc(c, bx - 1, by - 1, 2, 1); c.fillStyle = '#FFB03C'; dpx(c, bx + 4, by + 2, 0.5, 2); }
        });
      }
    }
    // impacts of the attack on the ship
    var ia = t - KN.atk[1];
    if (K.id === 'leviathan' && ia >= 0) { splashPillar(c, -20, 60, ia - 40, 40, 140); splashPillar(c, 60, 60, ia - 160, 30, 110); splashPillar(c, -90, 60, ia - 260, 26, 90); }
    if (K.id === 'angler' && ia >= 0) { splashPillar(c, -150, 66, ia - 60, 60, 170); splashPillar(c, -80, 66, ia - 200, 30, 110); splashPillar(c, -220, 66, ia - 260, 30, 100); }
    if (K.id === 'turtle' && ia >= 0) { splashPillar(c, -120, 62, ia - 420, 22, 90); splashPillar(c, 180, 62, ia - 660, 22, 90); var da = ia - 540; if (da >= 0 && da < 500) { star(c, 20, -4 + sp.dy, 22, '#FFB03C', da); parts(c, 20, -4 + sp.dy, da, 22, 77, [80, 240], [-3, 0], 700, 500, [COL.wood, COL.woodD, COL.woodL, '#FFB03C'], 2); } }
    // death: the big splash and a fountain of coins
    if (st.deadAge >= 0) { var dd = st.deadAge; parts(c, A.x - 20, A.y - 120, dd - 1100, 46, 9, [120, 320], [-2.6, -0.5], 420, 1500, [COL.gold, COL.goldL, '#FFFFFF', COL.goldD], 2); }
  }

  /* ============================================================ HUD: switch tabs, the king's bar, numbers, the name (art grid) */
  var THUMB = {};
  function thumb(id) {   // a crop of the face at world grain, for the tab
    if (THUMB[id]) return THUMB[id]; var K = KC[id]; if (!K) return null; var P = K.parts, o = mk(120, 120), g = o.getContext('2d');
    g.fillStyle = '#0A0E1C'; g.fillRect(0, 0, 120, 120);
    function dr(p, x, y) { g.drawImage(p.cv, R(x + p.x0), R(y + p.y0)); }
    var cx = 0, cy = 0;
    if (id === 'leviathan') { cx = K.HP[0] - 50; cy = K.HP[1] + 6; g.translate(60 - cx, 60 - cy); dr(P.jaw[2], K.HP[0], K.HP[1]); dr(P.head, K.HP[0], K.HP[1]); dr(P.eye[0], K.HP[0] + K.eyeAt[0], K.HP[1] + K.eyeAt[1]); dr(P.pupil, K.HP[0] + K.eyeAt[0] - 1, K.HP[1] + K.eyeAt[1]); }
    if (id === 'angler') { cx = K.EYE[0] - 20; cy = K.EYE[1] + 30; g.translate(60 - cx, 60 - cy); dr(P.body, 0, 0); dr(P.eye[0], K.EYE[0], K.EYE[1]); dr(P.pupil, K.EYE[0] - 3, K.EYE[1]); }
    if (id === 'turtle') { cx = K.HP[0] - 20; cy = K.HP[1] + 8; g.translate(60 - cx, 60 - cy); dr(P.jaw[2], K.HP[0], K.HP[1]); dr(P.head, K.HP[0], K.HP[1]); dr(P.eye[0], K.HP[0] + K.eyeAt[0], K.HP[1] + K.eyeAt[1]); dr(P.pupil, K.HP[0] + K.eyeAt[0] - 1, K.HP[1] + K.eyeAt[1]); }
    return (THUMB[id] = o);
  }
  var TABS = ['leviathan', 'angler', 'turtle'];
  function tabRect(i) { var s = KD > 4 ? 18 : 22; return { x: SAFE.x0 + i * (s + 3), y: SAFE.y0, w: s, h: s }; }
  function textOn(s, x, y, size, col) {
    var fs = R(size * KD); D.font = fs + "px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'middle';
    var X0 = OFFX + x * KD, Y0 = y * KD, o = Math.max(2, R(fs / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [-o, -o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, X0 + d[0], Y0 + d[1]); });
    D.fillStyle = col; D.fillText(s, X0, Y0);
  }
  function w2s(cam, x, y) { return [(x - cam.l) / cam.w * W, (y - cam.t) / cam.h * H]; }
  function coinsAt(t) { var k = Math.floor(Math.min(t, KN.deckEnd) / KN.killEvery); var c = 0; for (var i = 0; i < k; i++) c += 13 + (i * 7) % 9; if (t > SCRIPT.death + 1600) c += R(clamp((t - SCRIPT.death - 1600) / 900, 0, 1) * 2500); return c; }
  function drawHud(t, cam, st, A) {
    HX.clearRect(0, 0, W, H); var c = HX;
    // tabs: pictures of the three kings
    TABS.forEach(function (id, i) { var r = tabRect(i), sel = id === KID; c.fillStyle = COL.ink; c.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4); c.fillStyle = sel ? PALK_COL[id] : '#2A2E44'; c.fillRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2); c.fillStyle = '#0A0E1C'; c.fillRect(r.x, r.y, r.w, r.h); });
    // coins
    var str = String(coinsAt(t)), cx = SAFE.x1 - 6, cy = SAFE.y0 + 6;
    c.fillStyle = COL.ink; disc(c, cx, cy, 6, 1); c.fillStyle = COL.goldD; disc(c, cx, cy, 5, 1); c.fillStyle = COL.gold; disc(c, cx - 1, cy - 1, 4, 1); c.fillStyle = COL.goldL; c.fillRect(cx - 2, cy - 3, 2, 1);
    digits(c, str, cx - 10 - str.length * 8 + 2, cy - 5, 2, COL.gold, COL.goldD, false);
    // the king's bar (red = boss)
    if (st && t >= KN.fight - 300 && st.deadAge < 900) {
      var bw = R(W * 0.36), bx = R(W / 2 - bw / 2 + 8), by = SAFE.y0 + 2, left = hpLeft(t) / KN.kingHp, lag = hpLeft(t - 300) / KN.kingHp, inn = clamp((t - KN.fight + 300) / 250, 0, 1);
      by -= R((1 - eo(inn)) * 30);
      c.fillStyle = COL.ink; c.fillRect(bx - 2, by - 2, bw + 4, 12); c.fillStyle = '#2A0A12'; c.fillRect(bx, by, bw, 8);
      c.fillStyle = COL.pale; c.fillRect(bx, by, R(bw * lag), 8); c.fillStyle = COL.red; c.fillRect(bx, by, R(bw * left), 8); c.fillStyle = COL.redL; c.fillRect(bx, by, R(bw * left), 2); c.fillStyle = COL.redD; c.fillRect(bx, by + 6, R(bw * left), 2);
      if (st.hitAge < 60) { c.fillStyle = '#FFFFFF'; c.fillRect(bx + R(bw * left) - 1, by - 1, 3, 10); }
    }
    // damage numbers: big, at the screen position of the hit
    if (st) SCRIPT.hits.forEach(function (ht, i) { var fin0 = i === SCRIPT.hits.length - 1, a = t - ht; if (a < 0 || a > (fin0 ? 900 : 500)) return; var fin = i === SCRIPT.hits.length - 1, big = i % 5 === 4 || fin, s = fin ? 4 : big ? 3 : 2;
      var tg = w2s(cam, -70 + (i % 2) * 60, -104 - (i % 2) * 18 - (big ? 16 : 0)), x = clamp(tg[0] + a * 0.01, SAFE.x0 + 30, SAFE.x1 - 30), y = clamp(tg[1] - 12 * eo(a / 140), SAFE.y0 + 30, SAFE.y1 - 30);
      if (a > (fin ? 760 : 400) && (Math.floor(a / 40) & 1)) return; var v = String(fin ? SCRIPT.dmg[i] + 9999 * 0 : SCRIPT.dmg[i]);
      digits(c, v, x, y, s + (a < 50 ? 1 : 0), fin ? COL.goldL : big ? '#FFFFFF' : COL.pale, fin ? COL.gold : big ? COL.cyan : COL.dust, true); });
    // kill numbers in the deck fight
    if (t < KN.deckEnd + 800) deckFoes(t).forEach(function (f) { var a = t - f.kill; if (a < 0 || a > 480) return; var p = w2s(cam, FX + 4, -70); digits(c, String(25 + (f.k * 7) % 11), p[0] + a * 0.01, p[1] - 8 * eo(a / 120), 2, COL.pale, COL.dust, true); });
    D.imageSmoothingEnabled = false; D.drawImage(HB, 0, 0, W, H, OFFX, 0, W * KD, H * KD);
    // tab pictures at world grain (drawn straight on the screen)
    TABS.forEach(function (id, i) { var r = tabRect(i), th = thumb(id); if (!th) return; D.imageSmoothingEnabled = false; D.drawImage(th, 30, 30, 60, 60, OFFX + r.x * KD, r.y * KD, r.w * KD, r.h * KD); if (id !== KID) { D.fillStyle = 'rgba(5,7,15,0.45)'; D.fillRect(OFFX + r.x * KD, r.y * KD, r.w * KD, r.h * KD); } });
    // the name, once, when he roars
    if (st && t > KN.roar[0] + 150 && t < KN.roar[1] + 900) { var a2 = t - KN.roar[0] - 150; if (a2 < 1300 && !(a2 > 1050 && (Math.floor(a2 / 60) & 1))) textOn(KING.name, W * 0.5, H - 9 + (a2 < 160 ? R((1 - eo(a2 / 160)) * 16) : 0), a2 < 160 ? 19 : 16, PALK_COL[KID]); }
  }
  var PALK_COL = { leviathan: '#FF7A2C', angler: '#5AF0E8', turtle: '#FFA030' };

  /* ============================================================ loop, input, layout */
  function frame(now) {
    var dt = ST.last ? Math.min(50, now - ST.last) : 16; ST.last = now; ST.frames++;
    if (!ST.paused) { var t0 = ST.t; ST.t += dt; liveSounds(t0, ST.t); if (ST.t >= SCRIPT.end) { ST.t = 0; ST.cycle++; } }
    try { render(ST.t); } catch (e) { ST.errors.push(String(e && e.stack || e)); }
    requestAnimationFrame(frame);
  }
  function liveSounds(a, b) {
    function at(x) { return x > a && x <= b; }
    if (at(KN.dark[0])) snd('thunder', 0.6, 0.6); if (at(KN.shadow[0] + 800)) snd('heartbeat', 0.8, 0.8); if (at(KN.rise[0] + 200)) snd('splash', 1, 0.5); if (at(KN.roar[0])) snd('thunder', 1, 0.5);
    if (at(KN.atk[0])) snd('ring_lock', 0.7, 0.6); if (at(KN.atk[1])) snd('splash', 1, 0.7); if (SCRIPT.hits.some(at)) snd('hit', 0.5, 0.8); if (at(SCRIPT.death)) snd('glory', 0.8); if (at(SCRIPT.death + 1600)) snd('coins', 0.6);
    for (var k = 0; k < 14; k++) { if (at(k * KN.killEvery + 280) && k * KN.killEvery < KN.deckEnd) snd('hit', 0.4, 1.1); }
  }
  function onDown(e) {
    sndOk = true; var r = disp.getBoundingClientRect(), sx = disp.width / r.width, x = ((e.clientX - r.left) * sx - OFFX) / KD, y = (e.clientY - r.top) * sx / KD;
    for (var i = 0; i < TABS.length; i++) { var q = tabRect(i); if (x >= q.x - 3 && x <= q.x + q.w + 3 && y >= q.y - 3 && y <= q.y + q.h + 3) { setKing(TABS[i], 6000); ST.lastTap = 'tab:' + TABS[i]; return; } }
    ST.lastTap = 'none';
  }
  function setKing(id, t) { KID = id; if (!KC[id]) { KC[id] = KINGS.build(id); } KING = KC[id]; if (t !== undefined) ST.t = t; }
  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight; DPR = window.devicePixelRatio || 1;
    W = clamp(Math.round(H * vw / vh), 240, 340); VW = Math.round(VH * W / H);
    var phone = vw / vh > 1.9, ix = phone ? Math.ceil(0.066 * W) : 6, iy = phone ? Math.ceil(0.099 * H) : 7; SAFE = { x0: ix, y0: iy, x1: W - ix, y1: H - iy };
    disp.width = Math.round(vw * DPR); disp.height = Math.round(vh * DPR); disp.style.width = vw + 'px'; disp.style.height = vh + 'px'; KD = disp.height / H; OFFX = Math.round((disp.width - W * KD) / 2);
    WB.width = VW + 8; WB.height = VH + 8; WX.imageSmoothingEnabled = false; HB.width = W; HB.height = H; HX.imageSmoothingEnabled = false;
  }
  function boot() {
    P = window.PEOPLE; hero = P.avatar();
    disp = document.getElementById('toy'); D = disp.getContext('2d');
    WB = mk(1100, 460); WX = WB.getContext('2d'); HB = mk(W, H); HX = HB.getContext('2d');
    buildShip(); SL = mk(SHIP.cv.width, SHIP.cv.height); SX = SL.getContext('2d');
    buildScript(); layout(); window.addEventListener('resize', layout);
    var q = location.search, m = q.match(/k=(\w+)/), at = q.match(/at=(\d+)/);
    disp.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', function (e) { var i = '123'.indexOf(e.key); if (i >= 0) setKing(TABS[i], 6000); if (e.key === ' ') ST.paused = !ST.paused; });
    setKing(m ? m[1] : 'leviathan', at ? +at[1] : 0);
    // warm the figures, then go; the other two kings are baked in small steps after the first frame
    var jobs = []; ['idle', 'attack', 'hit', 'victory'].forEach(function (an) { for (var i = 0; i < P.len(hero, an); i++) jobs.push([hero, an, i]); });
    ['recruit', 'cadet', 'fencer'].forEach(function (id) { ['idle', 'hit', 'jump', 'fall', 'crouch'].forEach(function (an) { for (var i = 0; i < P.len(foeH(id), an); i++) jobs.push([foeH(id), an, i, true]); }); });
    jobs.forEach(function (j) { spr(j[0], j[1], j[2], !!j[3]); });
    TABS.forEach(function (id) { if (!KC[id]) KC[id] = KINGS.build(id); });
    TABS.forEach(function (id) { var P2 = KC[id].parts; Object.keys(P2).forEach(function (k) { [].concat(P2[k]).forEach(function (p) { if (p && p.cv) wetOf(p); }); }); }); spray();   // bake the water now, not mid-rise
    SK.ready = true; requestAnimationFrame(frame);
  }
  window.SK = {
    ready: false, knobs: KN,
    pause: function (on) { ST.paused = !!on; render(ST.t); return ST.paused; },
    seek: function (ms) { ST.t = clamp(ms, 0, SCRIPT.end - 1); render(ST.t); return ST.t; },
    advance: function (ms) { ST.t = (ST.t + ms) % SCRIPT.end; render(ST.t); return ST.t; },
    king: function (id, t) { setKing(id, t); render(ST.t); return KID; },
    reduceShake: function (on) { ST.reduce = !!on; },
    times: function () { return { deckEnd: KN.deckEnd, dark: KN.dark, zoom: KN.zoom, shadow: KN.shadow, rise: KN.rise, roar: KN.roar, fight: KN.fight, atk: KN.atk, hits: SCRIPT.hits.slice(), death: SCRIPT.death, zoomIn: SCRIPT.zoomIn, end: SCRIPT.end }; },
    state: function () { return { t: Math.round(ST.t), king: KID, frames: ST.frames, cycle: ST.cycle, zoom: +camera(ST.t).u.toFixed(3), viewW: Math.round(camera(ST.t).w), viewH: Math.round(camera(ST.t).h), hp: hpLeft(ST.t), lastTap: ST.lastTap, W: W, VW: VW }; },
    tabs: function () { var r = disp.getBoundingClientRect(), k = KD / (disp.width / r.width); return TABS.map(function (id, i) { var q = tabRect(i); return { id: id, x: r.left + (OFFX / (disp.width / r.width)) + (q.x + q.w / 2) * k, y: r.top + (q.y + q.h / 2) * k, size: q.w * k }; }); },
    errors: function () { return ST.errors.concat(P ? P.errors : []); }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
