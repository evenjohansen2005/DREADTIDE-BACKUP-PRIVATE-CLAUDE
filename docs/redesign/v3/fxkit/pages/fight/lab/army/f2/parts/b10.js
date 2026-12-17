/* f2 copy of army/b10/piece.js (credit: its soldier). Patched by make-parts.py. */
window.PARTS = window.PARTS || {};
/* b10 EPIC: GRAVITY (army round 2, Opus 5.5). RARE -> EPIC: the last seal on the lock, the strain, the surge,
   gravity lets go (everything on the deck lifts and hangs), then gravity comes back HEAVY: the chest slams down,
   the deck cracks and ripples, the debris jumps, and the camera punches in for the first time (k4 -> k6 under a dark impact frame).
   URL: ?v=1 FLOAT (blueprint: it stays floating) | ?v=2 SLAM (default, the final) | ?v=3 WELL (no lift: it sinks and pulls)
        ?out=exhale (the honest other outcome: the seal snaps and the chest stays RARE). Pixel-identical to the surge until T.snap.
   Every shot is drawn in ART px into STAGE.shot(k) and presented once (one pixel size per frame). */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), V = +(Q.get('v') || 2), OUT = Q.get('out') === 'exhale' ? 'exhale' : 'surge';
  var R = Math.round;
  var T = { tap: 1000, snap: 1650, fly: 1767, hang: 2350, slam: 2450, down: 2516, word: 2640, land: 2790, after1: 3420, fadeA: 4500, fadeB: 4800 };
  var DUR = 5000;
  var CX = 320, BASE = 290;                       // chest bottom-centre in world art px (the deck is 640x360 art px)
  var CAM4 = { k: 4, x: 160, y: 142 }, CAM6 = { k: 6, x: 213, y: 190 };
  var P = { ink: '#0b0612', purple: '#B060FF', pHi: '#E2C4FF', pMid: '#8A3FE0', pDark: '#3A1466', pDeep: '#12061f', lilac: '#ecc8ff',
    cream: '#fff4d6', wood: '#c9925a', woodHi: '#e8b77a', woodDk: '#5a3218', crack: '#24120a', luck: ['#E2FFB0', '#B4F57A', '#72E05E', '#3FB24E'], luckLine: '#0B2414' };
  function h(n) { var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  function seg(t, a, b) { return t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a); }
  function eOut(k) { return 1 - Math.pow(1 - k, 3); }
  function eIn(k) { return k * k * k; }
  function mk(w, hh) { var c = document.createElement('canvas'); c.width = w; c.height = hh; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
  function px(c, x, y, w, hh, col) { c.fillStyle = col; c.fillRect(R(x), R(y), w || 1, hh || 1); }
  function line(c, x0, y0, x1, y1, col) { x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1); var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy; c.fillStyle = col;
    for (var i = 0; i < 400; i++) { c.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  /* dithered alpha: 0..1 -> which pixels of a 2x2 cell are on */
  function dith(x, y, a) { if (a >= 0.8) return true; if (a <= 0.05) return false; var m = [[0, 2], [3, 1]][y & 1][x & 1]; return m < a * 4; }
  function blob(c, cx, cy, rx, ry, col, a) { for (var y = -ry; y <= ry; y++) for (var x = -rx; x <= rx; x++) { var d = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (d <= 1 && dith(R(cx + x), R(cy + y), a * (d < 0.5 ? 1 : 0.6))) px(c, cx + x, cy + y, 1, 1, col); } }
  function ellRing(c, cx, cy, rx, ry, col, th) { var n = Math.max(24, R(rx * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; for (var k = 0; k < th; k++) px(c, cx + Math.cos(a) * (rx - k), cy + Math.sin(a) * (ry - k * 0.3), 1, 1, col); } }

  /* ---------------------------------------------------------------- baked art */
  var ART = {};
  function silhouette(im, col) { var c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, im.width, im.height); return c; }
  function outlineOf(im, col) { var c = mk(im.width + 2, im.height + 2), x = c.getContext('2d'); var s = silhouette(im, col); [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(function (o) { x.drawImage(s, o[0], o[1]); }); x.globalCompositeOperation = 'destination-out'; x.drawImage(im, 1, 1); return c; }
  /* the wax seal (blue: the tier already reached is RARE), 11x11, plus its two halves */
  function bakeSeal(m, l, d, o) {
    var c = mk(11, 11), x = c.getContext('2d');
    for (var j = 0; j < 11; j++) for (var i = 0; i < 11; i++) { var dx = i - 5, dy = j - 5, r = Math.sqrt(dx * dx + dy * dy); if (r > 5.4) continue;
      var col = r > 4.4 ? o : (dx + dy < -3 ? l : (dx + dy > 3 ? d : m)); if (r > 3.2 && r <= 4.4 && (i + j) % 3 === 0) col = d; px(x, i, j, 1, 1, col); }
    /* the stamped anchor */
    [[5, 3], [5, 4], [5, 5], [5, 6], [4, 4], [6, 4], [3, 6], [7, 6], [4, 7], [5, 7], [6, 7]].forEach(function (p) { px(x, p[0], p[1], 1, 1, o); });
    return c;
  }
  /* a tiny pixel hand (pointer) 7x9 */
  var HAND = ['..##...', '.#cc#..', '.#cc#..', '.#cc###', '##cccc#', '#ccccc#', '#ccccc#', '.#ccc#.', '..###..'];
  function bakeHand() { var c = mk(7, 9), x = c.getContext('2d'); HAND.forEach(function (row, j) { for (var i = 0; i < 7; i++) { var ch = row[i]; if (ch === '#') px(x, i, j, 1, 1, '#1a1020'); else if (ch === 'c') px(x, i, j, 1, 1, P.cream); } }); return c; }
  /* text rasterised at art resolution, alpha-thresholded (hard pixels), with a dark line and a light top band. cached */
  var TXT = {};
  function word(str, F, fill, hi, ln, sy) {
    sy = sy || 1; var key = [str, F, fill, hi, ln, sy].join('|'); if (TXT[key]) return TXT[key];
    var w = Math.ceil(F * 0.62 * str.length + F), hh = Math.ceil(F * 1.4 * sy + 6), m = mk(w, hh), x = m.getContext('2d');
    x.font = F + "px 'Jersey 25'"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.setTransform(1, 0, 0, sy, w / 2, hh / 2); x.fillStyle = '#fff'; x.fillText(str, 0, 0);
    var id = x.getImageData(0, 0, w, hh), dd = id.data, on = []; for (var i = 0; i < w * hh; i++) on[i] = dd[i * 4 + 3] >= 120;
    var top = hh, bot = 0; for (i = 0; i < w * hh; i++) if (on[i]) { var yy = (i / w) | 0; if (yy < top) top = yy; if (yy > bot) bot = yy; }
    var c = mk(w, hh), o = c.getContext('2d');
    function isOn(ix, iy) { return ix >= 0 && iy >= 0 && ix < w && iy < hh && on[iy * w + ix]; }
    for (var yy2 = 0; yy2 < hh; yy2++) for (var xx = 0; xx < w; xx++) {
      if (isOn(xx, yy2)) { var band = (yy2 - top) / Math.max(1, bot - top); px(o, xx, yy2, 1, 1, !isOn(xx, yy2 - 1) || band < 0.28 ? hi : fill); }
      else if (isOn(xx - 1, yy2) || isOn(xx + 1, yy2) || isOn(xx, yy2 - 1) || isOn(xx, yy2 + 1) || isOn(xx - 1, yy2 - 1) || isOn(xx + 1, yy2 + 1) || isOn(xx + 1, yy2 - 1) || isOn(xx - 1, yy2 + 1)) px(o, xx, yy2, 1, 1, ln);
    }
    TXT[key] = { c: c, top: top, bot: bot }; return TXT[key];
  }
  function drawWord(c, wd, cx, cy) { c.drawImage(wd.c, R(cx - wd.c.width / 2), R(cy - wd.c.height / 2)); }

  /* ---------------------------------------------------------------- the deck debris already there (from the first seals: bone, green, blue) */
  var OLD = [];
  (function () { var cols = [['#b8a58a', '#fff4d6'], ['#3FB24E', '#9cf06a'], ['#2f6fd0', '#8ec8ff'], ['#7d8596', '#c3cad6']];
    for (var i = 0; i < 26; i++) { var side = i % 2 ? 1 : -1, dist = 38 + h(i * 3.1) * 78, cc = cols[(i * 7) % 4];
      OLD.push({ x: CX + side * dist, y: BASE + 1 + h(i * 5.7) * 12, w: 1 + (h(i * 1.3) * 3 | 0), hh: 1 + (h(i * 2.9) * 2 | 0), c: cc[0], l: cc[1], link: i % 5 === 0, lift: 8 + h(i * 9.1) * 18, ph: h(i * 4.4) * 6.28 }); }
    /* props with weight: three cannonballs (left), a loose plank and two balls (right). They exist to show gravity */
    [[-60, 0, 14], [-52, 0, 17], [-56, -6, 22], [56, 1, 12], [63, 1, 16]].forEach(function (b, j) { OLD.push({ x: CX + b[0], y: BASE + 1 + b[1], kind: 'ball', lift: b[2], ph: j * 1.7, w: 7, hh: 7 }); });
    OLD.push({ x: CX + 48, y: BASE + 8, kind: 'plank', lift: 20, ph: 0.4, w: 14, hh: 3 }); })();

  /* ---------------------------------------------------------------- per-outcome particle simulation (only AFTER the snap; before it nothing differs) */
  function simBall(p, t0, t, g, ground, bounce) { /* simple ballistic with one floor and friction, fixed step */
    var x = p.x, y = p.y, vx = p.vx, vy = p.vy, dt = 1 / 240, n = Math.max(0, Math.floor((t - t0) / 1000 / dt)), rest = false, rot = 0;
    for (var i = 0; i < n && !rest; i++) { vy += g * dt; x += vx * dt; y += vy * dt; rot += p.spin * dt;
      if (y > ground) { y = ground; if (Math.abs(vy) < 40) { vy = 0; vx *= 0.6; if (Math.abs(vx) < 4) rest = true; } else { vy = -vy * bounce; vx *= 0.6; } } }
    return { x: x, y: y, rot: rot, rest: rest };
  }
  var SEAL_X = CX, SEAL_Y = BASE - 56 + 30;      // the seal on the lock (world art px)
  var CHIPS = [];
  for (var i = 0; i < 18; i++) { var a = -Math.PI / 2 + (h(i * 7.7) - 0.5) * 2.6, sp = 70 + h(i * 3.3) * 110; CHIPS.push({ x: SEAL_X, y: SEAL_Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, spin: 10, c: i % 3 ? '#2f6fd0' : '#8ec8ff', s: 1 + (i % 3 === 0 ? 1 : 0), g: BASE + 2 + h(i * 1.9) * 10 }); }
  var HALVES = [{ x: SEAL_X - 3, y: SEAL_Y, vx: -62, vy: -170, spin: 13, side: 0 }, { x: SEAL_X + 3, y: SEAL_Y, vx: 64, vy: -160, spin: -12, side: 1 }];
  var LINKS = []; for (i = 0; i < 8; i++) LINKS.push({ x: SEAL_X + (i % 2 ? 1 : -1), y: SEAL_Y + (i < 4 ? -6 - i * 4 : 6 + (i - 4) * 4), vx: (i % 2 ? 1 : -1) * (20 + h(i) * 50), vy: i < 4 ? -120 - h(i * 3) * 80 : -20, spin: 8, g: BASE + 3 + h(i * 6.1) * 8 });
  var SPLINT = []; for (i = 0; i < 10; i++) { var sd = i % 2 ? 1 : -1; SPLINT.push({ x: CX + sd * (30 + h(i * 2.2) * 8), y: BASE - 1, vx: sd * (40 + h(i * 8.8) * 90), vy: -110 - h(i * 1.7) * 120, spin: sd * (12 + h(i) * 10), g: BASE + 2 + h(i * 4.6) * 12, len: 3 + (h(i * 5.5) * 3 | 0) }); }
  var CRACKS = []; for (i = 0; i < 8; i++) { var s2 = i % 2 ? 1 : -1, len = 18 + h(i * 6.6) * 34; CRACKS.push({ s: s2, len: len, dy: (h(i * 2.4) - 0.3) * 10, kink: (h(i * 9.3) - 0.5) * 6 }); }

  /* ---------------------------------------------------------------- the camera: k=4 until the slam, k=6 from the slam's second impact frame */
  function cam(t) {
    var surge = OUT === 'surge', c = surge && t >= T.slam + 33 ? CAM6 : CAM4, sx = 0, sy = 0;
    if (surge && t >= T.down) { var f = Math.floor((t - T.down) / 33), SH = [3, -2, 2, -2, 1, -1, 1, 0, -1, 0, 1, 0]; if (f < SH.length) sy = SH[f]; if (f < 6) sx = f % 2 ? 1 : -1; }
    if (surge && t >= T.land && t < T.land + 100) sy += [1, -1, 1][Math.floor((t - T.land) / 33)] || 0;      // the word lands: it weighs something
    if (surge && t >= T.after1 && t < T.after1 + 133) sy += [1, -1, 1, 0][Math.floor((t - T.after1) / 33)] || 0; // an aftershock
    if (surge && V === 2 && t >= T.fly && t < T.slam) { if (Math.floor(t / 33) % 3 === 0) sx = (Math.floor(t / 99) % 2) ? 1 : 0; }   // the deck hums while gravity is off
    if (OUT === 'exhale' && t >= T.snap + 117 && t < T.snap + 217) sy = [1, 0, 1][Math.floor((t - T.snap - 117) / 33)] || 0;
    return { k: c.k, x: c.x - sx, y: c.y - sy };
  }

  /* ---------------------------------------------------------------- draw */
  window.PARTS.b10 = {
    dur: DUR,
    init: function (S) {
      var deck = mk(640, 360), dx = deck.getContext('2d'); ['sky', 'ship', 'deck', 'us'].forEach(function (n) { var im = S.img('deck-' + n); if (im && im.width) dx.drawImage(im, 0, 0); }); ART.deck = deck;
      ART.r3 = S.chest('r2d', 3); ART.r4 = S.chest('r2d', 4);
      ART.r3s = silhouette(ART.r3, P.lilac); ART.r4s = silhouette(ART.r4, P.lilac); ART.r3sd = silhouette(ART.r3, '#c8e4ff');
      ART.r4o = outlineOf(ART.r4, P.purple); ART.r3oMid = outlineOf(ART.r3, P.pMid); ART.r4oHi = outlineOf(ART.r4, P.pHi);
      ART.seal = bakeSeal('#2f6fd0', '#8ec8ff', '#1d3f8a', '#0d1a3a'); ART.sealHot = bakeSeal('#6aa8ff', '#e0f0ff', '#2f6fd0', '#0d1a3a'); ART.hand = bakeHand();
      ['EPIC'].forEach(function () { word('EPIC', 24, P.purple, P.pHi, '#1a0830'); word('EPIC', 24, P.purple, P.pHi, '#1a0830', 0.78); });
    },
    draw: function (ctx, t, S) {
      var surge = OUT === 'surge', C = cam(t), k = C.k, c = S.shot(k), W = Math.ceil(S.W / k), H = Math.ceil(S.H / k);
      function X(wx) { return wx - C.x; } function Y(wy) { return wy - C.y; }
      var impact = surge && t >= T.slam && t < T.down;            // 2 dark impact frames
      if (impact) { drawImpact(c, t, k, C, W, H); S.present(ctx, k); return; }

      /* the world */
      c.drawImage(ART.deck, -C.x, -C.y);
      var down = surge && t >= T.down && V !== 1;     // the chest is slammed into the deck (v2, v3)
      if (down) drawRipple(c, t, C);
      if (down) drawCrater(c, t, C);

      /* phase values */
      var hit = t >= T.snap && t < T.fly;                           // hit-stop holds the split seal
      var gOff = surge && t >= T.fly && t < T.slam;                 // gravity lets go
      var lift = 0;
      if (surge && V !== 3 && t >= T.fly && t < T.slam) lift = R(22 * eOut(seg(t, T.fly, T.hang)) + (t >= T.hang ? Math.sin((t - T.hang) / 40) * 0.6 : 0));
      if (surge && V === 1 && t >= T.down) lift = R(9 + Math.sin((t - T.down) / 260) * 1.5);
      var sink = surge && V === 3 && t >= T.fly && t < T.slam ? R(2 * seg(t, T.fly, T.hang)) : 0;
      var epic = surge && t >= T.down, im = epic ? ART.r4 : ART.r3;

      /* the shadow (grows small and purple while it floats; a hard dark contact when it is down) */
      var sw = epic ? 40 : 36, shA = 1 - Math.min(0.7, lift / 20);
      if (gOff && V === 2) { /* the shadow GROWS while it hangs: the promise of the drop */ var gs = seg(t, T.fly + 150, T.slam); blob(c, X(CX), Y(BASE + 1), R(16 + 30 * gs), 3 + R(gs * 2), P.pDark, 0.45 + 0.55 * gs); if (gs > 0.6) ellRing(c, X(CX), Y(BASE + 1), R(16 + 30 * gs) + 2, (R(16 + 30 * gs) + 2) * 0.12, P.pMid, 1); }
      else blob(c, X(CX), Y(BASE + 1), R(sw * (1 - lift / 50)), 3, gOff || (epic && V === 1) ? P.pDark : '#2a160c', shA * 0.9);
      if (epic && V !== 1) blob(c, X(CX), Y(BASE + 1), 44 + R(Math.sin(t / 300) * 2), 5, P.pMid, 0.28 + 0.1 * Math.sin(t / 300));

      if (down) drawSlamFloor(c, t, C);
      /* the old debris on the deck (lifts while gravity is off; slammed and kicked after) */
      OLD.forEach(function (d, i) { var p = oldPos(d, i, t); if (d.kind) { drawProp(c, d, X(p.x), Y(p.y), p.rot || 0); return; } px(c, X(p.x), Y(p.y), d.w, d.hh, d.c); px(c, X(p.x), Y(p.y), 1, 1, d.l); if (d.link) { px(c, X(p.x) - 1, Y(p.y) - 1, 3, 1, '#9aa3b5'); px(c, X(p.x) - 1, Y(p.y) + 1, 3, 1, '#5a6070'); } });

      /* the chest */
      var cy = BASE - im.height - lift + sink + (down && t < T.down + 66 ? 1 : 0), cx = CX - Math.floor(im.width / 2);
      if (!epic && t >= T.tap && t < T.snap) { var tr = seg(t, T.tap, T.snap); if (Math.floor(t / 33) % 2 && tr > 0.3) cx += (Math.floor(t / 66) % 2 ? 1 : -1); }   // the tremble (same for every outcome)
      if (OUT === 'exhale' && t >= T.snap + 117 && t < T.snap + 317) cy += 1;                                                                                      // the sigh: it settles 1 px
      if (epic && V === 1) cy = BASE - im.height - lift;
      c.drawImage(im, X(cx), Y(cy));
      if (epic) { var pulse = Math.floor((t - T.down) / 400) % 2; c.drawImage(pulse ? ART.r4oHi : ART.r4o, X(cx) - 1, Y(cy) - 1); }
      if (gOff && V !== 3) { /* the chest glows its edges purple while it hangs */ if (Math.floor(t / 66) % 2) c.drawImage(ART.r3oMid, X(cx) - 1, Y(cy) - 1); }

      /* the chain strap and the seal on the lock (only on the RARE chest) */
      if (!epic) drawStrapAndSeal(c, t, X(cx), Y(cy), im);

      /* arcs crackle while gravity is off (v1, v2) and along the EPIC chest's edge afterwards */
      if (gOff && V !== 3) arcs(c, t, X(CX), Y(cy + im.height / 2), 44, 30, 3);
      if (gOff && V === 2) riseMotes(c, t, W, H);
      if (epic && Math.floor((t - T.down) / 100) % 5 === 0) arcs(c, t, X(CX), Y(cy + im.height / 2), 38, 31, 1);
      if (surge && V === 3 && gOff) wellLines(c, t, X(CX), Y(BASE));

      /* particles after the snap */
      if (t >= T.snap) drawSnapBits(c, t, C);
      if (down || (surge && V === 1 && t >= T.down)) drawSlamBits(c, t, C);
      if (OUT === 'exhale' && t >= T.snap + 117) sigh(c, t, X(CX), Y(BASE - 56 + 30));

      /* the luck counter, docked top-left, and the stream into the seal during the strain (identical for every outcome) */
      if (!window.F2_NOCOUNTER) drawCounter(c, t, k);   /* f2: the flow draws ONE counter for the whole climb */
      if (t >= T.tap - 150 && t < T.snap) stream(c, t, k, X(SEAL_X), Y(SEAL_Y - lift));

      /* the hand */
      if (t >= T.tap - 450 && t < T.tap + 260) { var hx = X(SEAL_X + 3), hy = Y(SEAL_Y + 3) + (t >= T.tap && t < T.tap + 100 ? 2 : 0) + R(6 * (1 - eOut(seg(t, T.tap - 450, T.tap - 200)))); c.drawImage(ART.hand, hx, hy); }

      /* the word: EPIC falls from above (gravity) and lands with weight */
      if (surge && t >= T.word) { var wf = seg(t, T.word, T.land), wy = -14 + (21 - -14) * eIn(wf), squash = t >= T.land && t < T.land + 66; var wd = word('EPIC', 24, P.purple, P.pHi, '#1a0830', squash ? 0.78 : 1);
        if (t < T.land) { for (var g = 1; g <= 3; g++) { var gy = wy - g * 6 * wf; if (Math.floor(t / 33) % 2 === 0) for (var gx = -14; gx <= 14; gx += 4) px(c, W / 2 + gx, gy - 4, 1, 3, P.pDark); } }
        drawWord(c, wd, W / 2, R(wy + (squash ? 2 : 0)));
        if (t >= T.land && t < T.land + 260) { var dd = seg(t, T.land, T.land + 260); for (var q = 0; q < 10; q++) { var side2 = q % 2 ? 1 : -1; px(c, W / 2 + side2 * (16 + dd * 10 + q), 28 - dd * 4 * h(q), 1, 1, dith(q, 1, 1 - dd) ? P.pHi : P.pMid); } } }

      /* the letterbox: it creeps in during the last seal's strain (position-based: shown for every outcome), recedes after */
      var lb = 0.1 * seg(t, T.tap, T.snap);
      if (t >= T.snap) lb = surge ? (t < T.down + 300 ? 0.1 : 0.1 * (1 - seg(t, T.down + 300, T.down + 700))) : 0.1 * (1 - seg(t, T.snap + 300, T.snap + 800));
      var lbh = R(H / 2 * lb); if (lbh > 0) { c.fillStyle = '#000'; c.fillRect(0, 0, W, lbh); c.fillRect(0, H - lbh, W, lbh); }

      /* the loop's ends: in from black at 0, out at the end (stepped) */
      var fade = Math.max(1 - seg(t, 0, 260), seg(t, T.fadeA, T.fadeB)); if (fade > 0) { var st = Math.ceil(fade * 4) / 4; c.fillStyle = 'rgba(0,0,0,' + st + ')'; c.fillRect(0, 0, W, H); }
      S.present(ctx, k);

      /* ---- helpers that need the frame ---- */
      function oldPos(d, i, tt) {
        var x = d.x, y = d.y;
        if (!surge || tt < T.fly) return { x: x, y: y };
        var near = 1 - Math.min(1, Math.abs(d.x - CX) / 130);
        if (V === 3) { /* the WELL: pulled along the deck toward the chest */ var u = eIn(seg(tt, T.fly + (1 - near) * 120, T.slam)); x = d.x + (CX + Math.sign(d.x - CX) * 36 - d.x) * u * 0.55; if (tt >= T.down) return kick(d, i, tt, x, y, near); return { x: x, y: y }; }
        if (tt < T.slam) { var lu = eOut(seg(tt, T.fly + (1 - near) * 200, T.hang + 60)); y = d.y - d.lift * lu + (tt >= T.hang ? Math.sin(tt / 50 + d.ph) * 0.7 : 0); return { x: x + (Math.floor(tt / 66 + d.ph) % 2 ? 0 : 0), y: y }; }
        if (V === 1) { var fl = d.lift + Math.sin(tt / 300 + d.ph) * 2; var orb = (tt - T.down) / 1400 + d.ph; return { x: d.x + Math.sin(orb) * 3, y: d.y - fl }; }
        return kick(d, i, tt, x, y, near);
      }
      function kick(d, i, tt, x, y, near) { /* gravity returns heavy: it drops in 1 frame, then the shockwave throws it outward when the ring passes it */
        var tw = T.down + Math.abs(d.x - CX) * 1.8; if (tt < tw) return { x: x, y: d.y };
        var heavy = d.kind === 'ball' ? 0.55 : 1; var r = simBall({ x: x, y: d.y, vx: Math.sign(d.x - CX) * (18 + near * 50) * heavy * (d.kind === 'ball' ? 1.6 : 1), vy: -(30 + near * 110) * heavy, spin: d.kind ? 9 * Math.sign(d.x - CX) : 0 }, tw, tt, 620, d.y + 2 * near, 0.25); return r; }
    }
  };

  function drawImpact(c, t, k, C, W, H) {
    var f = t < T.slam + 33 ? 0 : 1; c.fillStyle = P.pDeep; c.fillRect(0, 0, W, H);
    /* falling streaks (gravity's speed lines point DOWN, never a sunburst) */
    for (var i = 0; i < 46; i++) { var x = R(h(i * 3.7 + f) * W), len = 8 + R(h(i * 1.1 + f * 7) * 30), y = R(h(i * 5.3 + f * 2) * H) - len; for (var j = 0; j < len; j++) if (j % 7 !== 6) { c.fillStyle = j > len - 3 ? P.pHi : (i % 3 ? P.pDark : P.pMid); c.fillRect(x, y + j, 1, 1); } }
    var im = f === 0 ? ART.r3s : ART.r4s, lift = f === 0 ? (V === 3 ? -2 : 14) : (V === 1 ? 9 : 0), cx = CX - Math.floor(im.width / 2), cy = BASE - im.height - lift;
    c.drawImage(im, cx - C.x, cy - C.y);
    if (f === 1 && V !== 1) { for (var s = -1; s <= 1; s += 2) for (var q = 0; q < 6; q++) { c.fillStyle = P.lilac; c.fillRect(R(CX - C.x + s * (38 + q * 7)), R(BASE - C.y - (q % 2)), 4, 1); } }
  }

  function drawStrapAndSeal(c, t, sx, sy, im) {
    var cxs = sx + 33, top = sy + 2, bot = sy + im.height - 3, sealY = sy + 30, snapped = t >= T.snap;
    if (!snapped) { for (var y = top; y < bot; y += 4) { if (Math.abs(y + 2 - sealY) < 7) continue; var j = (t >= T.tap && Math.floor(t / 33) % 2 && seg(t, T.tap, T.snap) > 0.2) ? 1 : 0;
      c.fillStyle = '#1e222c'; c.fillRect(cxs - 2 + j, y, 5, 4); c.fillStyle = '#b8c0cf'; c.fillRect(cxs - 1 + j, y, 3, 1); c.fillRect(cxs - 1 + j, y + 3, 1, 1); c.fillStyle = '#7d8596'; c.fillRect(cxs + 1 + j, y + 1, 1, 2); } }
    var s = ART.seal, nx = cxs - 5, ny = sealY - 5;
    if (!snapped) {
      var strain = seg(t, T.tap, T.snap), jolt = t >= T.tap && t < T.tap + 66 ? 1 : 0;
      /* the NEXT glow before the tap */
      if (t < T.tap && Math.floor(t / 200) % 2) { for (var a = 0; a < 24; a++) { var an = a / 24 * Math.PI * 2; px(c, cxs + Math.cos(an) * 8, sealY + Math.sin(an) * 8, 1, 1, P.cream); } }
      c.drawImage(strain > 0.55 && Math.floor(t / 50) % 2 ? ART.sealHot : s, nx + jolt, ny - jolt);
      /* cracks of light in 3 stages */
      var st = strain > 0.75 ? 3 : strain > 0.4 ? 2 : strain > 0.1 ? 1 : 0, CR = [[[5, 5], [4, 2], [3, 0]], [[5, 5], [7, 8], [8, 10]], [[5, 5], [8, 4], [10, 3]]];
      for (var q = 0; q < st; q++) { var pth = CR[q]; for (var z = 0; z < pth.length - 1; z++) line(c, nx + pth[z][0] + jolt, ny + pth[z][1] - jolt, nx + pth[z + 1][0] + jolt, ny + pth[z + 1][1] - jolt, P.cream); }
      /* motes sucked INTO the seal */
      if (strain > 0) for (var m = 0; m < 10; m++) { var ph = ((t / 420 + h(m * 4.1)) % 1), an2 = h(m * 7.3) * 6.28, rr = 16 * (1 - ph); px(c, cxs + Math.cos(an2) * rr, sealY + Math.sin(an2) * rr, 1, 1, ph > 0.7 ? P.cream : '#8ec8ff'); }
    } else if (t < T.fly) {
      /* the hit-stop: the seal SPLIT, held, a line of light in the crack */
      c.drawImage(s, 0, 0, 5, 11, nx - 1, ny, 5, 11); c.drawImage(s, 6, 0, 5, 11, nx + 7, ny, 5, 11); c.fillStyle = P.cream; c.fillRect(nx + 5, ny - 3, 1, 17);
    }
  }

  function drawSnapBits(c, t, C) {
    if (t < T.fly) return;
    var surge = OUT === 'surge', t0 = T.fly;
    function place(p, g) {
      /* exhale, or after the slam: plain gravity. While gravity is off (surge v1/v2): they drift up, slow down and HANG. */
      if (surge && V !== 3 && t < T.slam + 66) { var u = (t - t0) / 1000, dr = 2.2, ex = (1 - Math.exp(-dr * u)) / dr; return { x: p.x + p.vx * 0.5 * ex, y: p.y + p.vy * 0.45 * ex, rot: p.spin * u * 0.3 }; }
      if (surge && V !== 3) { var hang = place2(p); return simBall({ x: hang.x, y: hang.y, vx: p.vx * 0.15, vy: 260, spin: p.spin }, T.slam + 66, t, 900, g, 0.3); }
      return simBall(p, t0, t, surge && V === 3 ? 900 : 560, g, 0.32);
    }
    function place2(p) { var u = (T.slam + 66 - t0) / 1000, dr = 2.2, ex = (1 - Math.exp(-dr * u)) / dr; return { x: p.x + p.vx * 0.5 * ex, y: p.y + p.vy * 0.45 * ex }; }
    if (surge && V === 1 && t >= T.down) { /* FLOAT: the bits orbit the floating chest */
      CHIPS.concat(HALVES).forEach(function (p, i) { var a = (t - T.down) / 900 + i * 0.9, r = 40 + (i % 4) * 6; px(c, CX + Math.cos(a) * r - C.x, BASE - 38 + Math.sin(a) * r * 0.3 - C.y, 2, 2, i % 3 ? '#2f6fd0' : '#8ec8ff'); }); return; }
    CHIPS.forEach(function (p) { var q = place(p, p.g); px(c, q.x - C.x, q.y - C.y, p.s, p.s, p.c); });
    LINKS.forEach(function (p) { var q = place(p, p.g); var r = Math.floor(q.rot / 1.57) % 2; c.fillStyle = '#1e222c'; c.fillRect(R(q.x - C.x) - 1, R(q.y - C.y) - 1, r ? 4 : 3, r ? 3 : 4); c.fillStyle = '#b8c0cf'; c.fillRect(R(q.x - C.x), R(q.y - C.y), r ? 2 : 1, r ? 1 : 2); });
    HALVES.forEach(function (p) { var q = place(p, BASE + 4 + p.side * 3), r = ((Math.floor(Math.abs(q.rot) / 1.2) % 4) + 4) % 4, sx = R(q.x - C.x), sy = R(q.y - C.y);
      c.save(); c.translate(sx, sy); c.rotate(r * Math.PI / 2); c.drawImage(ART.seal, p.side ? 6 : 0, 0, 5, 11, -2, -5, 5, 11); c.restore(); });
  }

  function drawSlamBits(c, t, C) {
    var u = t - T.down;
    if (V !== 1) {
      /* the shockwave along the floor: a flat ring of purple dust */
      if (false) { var k1 = eOut(u / 380), rx = 20 + k1 * 170; ellRing(c, CX - C.x, BASE - C.y + 1, rx, rx * 0.16, u < 200 ? P.pHi : P.pMid, u < 140 ? 2 : 1); }
      /* dust puffs rolling out both sides */
      for (var i = 0; false && i < 12; i++) { var s = i % 2 ? 1 : -1, d0 = 30 + (i >> 1) * 6, tt = Math.max(0, u - (i >> 1) * 25); if (tt > 650) continue; var kk = eOut(tt / 650);
        blob(c, CX - C.x + s * (d0 + kk * (30 + h(i) * 40)), BASE - C.y - 2 - kk * (4 + h(i * 3) * 6), 3 + R(kk * 4), 2 + R(kk * 2), i % 3 ? '#a58ab8' : P.pHi, 0.9 * (1 - kk)); }
      /* splinters kicked from the crater */
      SPLINT.forEach(function (p) { var q = simBall(p, T.down, t, 700, p.g, 0.3), r = Math.floor(Math.abs(q.rot)) % 3, x = R(q.x - C.x), y = R(q.y - C.y);
        c.fillStyle = P.woodDk; if (r === 0) c.fillRect(x - 1, y - 1, p.len + 2, 3); else if (r === 1) c.fillRect(x - 1, y - 1, 3, p.len + 2); else for (var z = -1; z <= p.len; z++) c.fillRect(x + z, y + z - 1, 2, 3);
        c.fillStyle = P.woodHi; if (r === 0) c.fillRect(x, y, p.len, 1); else if (r === 1) c.fillRect(x, y, 1, p.len); else for (z = 0; z < p.len; z++) c.fillRect(x + z, y + z, 1, 1); });
    } else {
      /* FLOAT: a slow purple ring breathes under the hovering chest */
      var ph = ((t - T.down) % 1200) / 1200; ellRing(c, CX - C.x, BASE - C.y + 1, 20 + ph * 40, (20 + ph * 40) * 0.18, ph < 0.5 ? P.pMid : P.pDark, 1);
    }
  }

  function drawSlamFloor(c, t, C) {
    var u = t - T.down;
    /* the shockwave along the floor: a flat ring of purple dust (its back half hides behind the chest) */
    if (u < 380) { var k1 = eOut(u / 380), rx = 20 + k1 * 170; ellRing(c, CX - C.x, BASE - C.y + 1, rx, rx * 0.16, u < 200 ? P.pHi : P.pMid, u < 140 ? 2 : 1); }
    /* dust puffs rolling out both sides */
    for (var i = 0; i < 12; i++) { var s = i % 2 ? 1 : -1, d0 = 30 + (i >> 1) * 6, tt = Math.max(0, u - (i >> 1) * 25); if (tt > 650) continue; var kk = eOut(tt / 650);
      blob(c, CX - C.x + s * (d0 + kk * (30 + h(i) * 40)), BASE - C.y - 2 - kk * (4 + h(i * 3) * 6), 3 + R(kk * 4), 2 + R(kk * 2), i % 3 ? '#a58ab8' : P.pHi, 0.9 * (1 - kk)); }
  }
  function drawProp(c, d, x, y, rot) {
    x = R(x); y = R(y);
    if (d.kind === 'ball') { var B = ['..###..', '.#bbb#.', '#bhbbb#', '#bbbbd#', '#bbbdd#', '.#ddd#.', '..###..'], col = { '#': P.ink, b: '#3a3f4e', h: '#8a92a8', d: '#22252f' };
      for (var j = 0; j < 7; j++) for (var i = 0; i < 7; i++) { var ch = B[j][i]; if (ch !== '.') px(c, x - 3 + i, y - 6 + j, 1, 1, col[ch]); } return; }
    var r = ((Math.floor(Math.abs(rot) / 1.1) % 4) + 4) % 4;
    if (r % 2 === 0) { px(c, x - 7, y - 3, 14, 3, P.woodDk); px(c, x - 6, y - 3, 12, 1, P.woodHi); px(c, x - 6, y - 2, 12, 1, P.wood); px(c, x + 3, y - 2, 1, 1, P.ink); }
    else { for (var z = 0; z < 10; z++) { px(c, x - 5 + z, y - 2 - (r === 1 ? z / 2 : (9 - z) / 2), 2, 2, P.woodDk); px(c, x - 5 + z, y - 2 - (r === 1 ? z / 2 : (9 - z) / 2), 1, 1, P.woodHi); } }
  }
  function drawCrater(c, t, C) {
    var u = t - T.down, grow = Math.min(1, u / 66 + 0.5), x0 = CX - C.x, y0 = BASE - C.y;
    /* the chest's bottom has sunk 2 px into a dark dent */
    c.fillStyle = P.crack; c.fillRect(x0 - 37, y0 - 1, 74, 2); c.fillStyle = P.woodHi; c.fillRect(x0 - 39, y0 + 1, 3, 1); c.fillRect(x0 + 36, y0 + 1, 3, 1);
    CRACKS.forEach(function (k, i) { var L = k.len * grow, ex = x0 + k.s * (34 + L), ey = y0 + k.dy * grow * 0.6, mx = x0 + k.s * (34 + L * 0.5), my = y0 + k.kink * 0.3 + k.dy * 0.3;
      line(c, x0 + k.s * 33, y0 + (i % 3) - 1, mx, my, P.crack); line(c, mx, my, ex, ey, P.crack); line(c, x0 + k.s * 33, y0 + (i % 3), mx, my + 1, P.woodHi); });
    /* two planks pop up at the crater's lip */
    for (var s = -1; s <= 1; s += 2) { var lift2 = u < 200 ? 2 : 1; c.fillStyle = P.woodDk; c.fillRect(x0 + s * 44 - 6, y0 - lift2 - 1, 13, 3); c.fillStyle = P.wood; c.fillRect(x0 + s * 44 - 6, y0 - lift2 - 1, 13, 1); }
  }

  function drawRipple(c, t, C) {
    /* the floor shakes: plank cells hop 1 px as the shockwave passes under them */
    var u = t - T.down; if (u > 520) return; var r = 20 + eOut(Math.min(1, u / 380)) * 170, D = ART.deck;
    for (var cy = 222; cy < 360; cy += 8) for (var cx0 = 0; cx0 < 640; cx0 += 16) {
      var dx = (cx0 + 8 - CX), dy = (cy + 4 - BASE) / 0.16, d = Math.sqrt(dx * dx + dy * dy); if (Math.abs(d - r) > 14) continue;
      var sx = cx0 - C.x, sy = cy - C.y; if (sx < -16 || sy < -8 || sx > 260 || sy > 200) continue; c.drawImage(D, cx0, cy, 16, 8, sx, sy - (Math.abs(d - r) < 7 ? 2 : 1), 16, 8); }
  }

  function riseMotes(c, t, W, H) {
    /* gravity let go: the deck's dust rises everywhere, slowly, then faster. Same x columns as the impact frame's falling streaks (the match-cut) */
    for (var i = 0; i < 46; i++) { var x = R(h(i * 3.7) * W), t0 = T.fly + h(i * 8.1) * 300; if (t < t0) continue; var u = (t - t0) / 1000, y0 = H * (0.55 + h(i * 2.3) * 0.4), y = y0 - (8 * u + 30 * u * u);
      var len = 1 + R(Math.min(3, u * 5)); c.fillStyle = i % 3 ? P.pMid : P.pHi; c.fillRect(x, R(y), 1, len); }
  }
  function arcs(c, t, cx, cy, rx, ry, n) {
    for (var a = 0; a < n; a++) { var f = Math.floor(t / 66) + a * 13, ang = h(f * 1.3) * 6.28, x = cx + Math.cos(ang) * rx * 0.8, y = cy + Math.sin(ang) * ry * 0.8, L = 5 + h(f) * 7;
      var x1 = x, y1 = y; for (var s = 0; s < 4; s++) { var x2 = x1 + Math.cos(ang) * L / 4 + (h(f * 3 + s) - 0.5) * 4, y2 = y1 + Math.sin(ang) * L / 4 + (h(f * 5 + s) - 0.5) * 4; line(c, x1, y1, x2, y2, s % 2 ? P.purple : P.pHi); x1 = x2; y1 = y2; } }
  }
  function wellLines(c, t, cx, cy) { /* v3: the deck's dust is pulled in along the floor */
    for (var i = 0; i < 16; i++) { var s = i % 2 ? 1 : -1, ph = ((t - T.fly) / 500 + h(i * 2.7)) % 1, d = 110 * (1 - ph) + 34; px(c, cx + s * d, cy - 2 + (h(i * 4.1) * 10 | 0) - 4, 3, 1, ph > 0.6 ? P.pHi : P.pMid); }
  }
  function sigh(c, t, cx, cy) { /* exhale: a grey puff out of the lock seam, rising and thinning */
    var u = (t - T.snap - 117) / 900; if (u > 1) return; for (var i = 0; i < 6; i++) blob(c, cx + (i - 2.5) * 4 + Math.sin(u * 6 + i) * 2, cy - 2 - u * (10 + i * 2), 2 + R(u * 3), 2 + R(u * 2), '#c3cad6', 0.8 * (1 - u));
  }

  function drawCounter(c, t, k) {
    /* LUCK x48 docked top-left at a constant SCREEN size (font size picked per k); it cheer-hops when EPIC lands */
    var big = k === 4, l = word('LUCK', big ? 12 : 10, P.luck[1], P.luck[0], P.luckLine), n = word('x48', big ? 18 : 13, P.luck[1], P.luck[0], P.luckLine);
    var x = R(64 / k), y = R(44 / k), hop = 0;
    if (OUT === 'surge' && t >= T.down + 100 && t < T.down + 400) hop = R(Math.sin(seg(t, T.down + 100, T.down + 400) * Math.PI) * 18 / k);
    if (t >= T.tap - 150 && t < T.snap && Math.floor(t / 110) % 2) hop = R(4 / k);   // it pumps while the stream flows (same for every outcome)
    c.drawImage(l.c, x - 2, y - l.top - hop); c.drawImage(n.c, x - 2, y + (l.bot - l.top) + 2 - n.top - hop);
  }
  function stream(c, t, k, tx, ty) {
    /* clover sparks on one curve from the counter into the straining seal (a10's cause, simplified) */
    var sx = R(150 / k), sy = R(70 / k), u0 = seg(t, T.tap - 150, T.tap + 100);
    for (var i = 0; i < 26; i++) { var u = ((t / 600 + i / 26) % 1); if (u > u0) continue; var v = 1 - u, mx = (sx + tx) / 2, my = Math.min(sy, ty) - 18;
      var x = v * v * sx + 2 * v * u * mx + u * u * tx, y = v * v * sy + 2 * v * u * my + u * u * ty + Math.sin(u * 12 + i) * 1.2; px(c, x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, P.luck[i % 3]); }
  }
})();
