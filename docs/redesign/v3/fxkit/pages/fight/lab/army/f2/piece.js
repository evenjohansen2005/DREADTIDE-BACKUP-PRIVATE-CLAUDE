/* f2 THE BIG NIGHT (army flow mockup, Opus 5.5 flow builder f2, 2026-12-16). MOCKUP: every frame is a pure function of t.
   ONE film from the REAL fight page (captured 1:1 from slice2: the world canvas and the HUD, frame by frame, game/a + game/b)
   -> the boss falls, the HUD leaves piece by piece -> BOSS DEFEATED -> REWARD! -> the KRAKEN'S chest arrives (b15)
   -> seals (b11) -> EPIC down (b10) -> the sky omen (b14) -> LEGENDARY up (b02) + the comic page (a08) -> the strain
   -> MYTHICAL at sea at night: the eyes under the hull (b14 DEEP, b05's omen) -> the ECLIPSE (b03) -> THE WEAPON (w1 on b13)
   -> EQUIP NOW -> back in the game: the HUD returns, the WEAPON card shows the KRAKEN'S FANG, the captain holds it, SEA 3 starts.
   The pieces are copies in parts/ (parts/make-parts.py), each registered as PARTS.<id> and played on a time map (SEG).
   URL: ?out=stay = the honest other outcome (the chest stays LEGENDARY; identical to the MYTHICAL film until the resolve).
   ?v=1|2|3 = the filmed versions (3 = final, default). */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), STAY = Q.get('out') === 'stay', V = +(Q.get('v') || 3), PART = Q.get('part');
  window.F2_NOCOUNTER = true;
  var R = Math.round, W = 1280, H = 720;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eb(u) { u = clamp(u, 0, 1); var s = 1.7; return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }

  /* ================================================================ THE PLAN (flow ms) */
  var T = {
    kill: 2333, stop: 2533, exit0: 2400, defeat: 3350, defeatOut: 4700, reward: 4800, night: 5300, arr: 6000,
    seals: 15500, epic: 19400, omen: 22900, leg: 24700, comic: 32200, comicOut: 33900, strain: 33900, res: 35500,
    deep: 35500, rail: 37600, gem: 38800, eclipse: 40000, wpn: 46450, card: 56950, tap: 60950, ret: 61300, end: 66300
  };
  /* the time map: [flow a, flow b, part, local t0, local t1] (linear in between; a hard cut at every entry) */
  var SEG = [
    [T.arr, 7700, 'b15', 900, 2600], [7700, 10500, 'b15', 2600, 5400], [10500, 11300, 'b15', 5400, 6200], [11300, 13200, 'b15', 6200, 8100],
    [13200, 14300, 'b15', 8100, 9700], [14300, T.seals, 'b15', 9700, 10900],
    [T.seals, 17200, 'b11', 3200, 4900], [17200, T.epic, 'b11', 5700, 7900],
    [T.epic, T.omen, 'b10', 600, 4100],
    [T.omen, T.leg, 'b14', 1500, 3300],
    [T.leg, T.comic, 'b02', 800, 8300],
    [T.comicOut, T.res, 'b02', 8600, 9800]
  ];
  if (!STAY) SEG = SEG.concat([
    [T.deep, T.rail, 'b14', 7000, 9100], [T.rail, T.gem, 'b14', 9900, 10700], [T.gem, T.eclipse, 'b03', 1900, 2450], [T.eclipse, 43150, 'b03', 2450, 5600],
    [43150, 43410, 'b03', 5600, 5860], [43410, T.wpn, 'b03', 5860, 8900],
    [T.wpn, 51550, 'w1', 1200, 6300], [51550, T.card, 'w1', 6300, 11700], [T.card, T.ret, 'w1', 13300, 17650]
  ]);
  else SEG = SEG.concat([[T.res, T.res + 1300, 'b02', 9800, 9800], [T.res + 1300, T.res + 11800, 'w1', 1200, 11700], [T.res + 11800, T.res + 16150, 'w1', 13300, 17650]]);
  var DUR = STAY ? T.res + 16850 : T.end;
  function segAt(t) { for (var i = 0; i < SEG.length; i++) if (t >= SEG[i][0] && t < SEG[i][1]) return SEG[i]; return null; }
  function local(s, t) { return s[3] + (t - s[0]) * (s[4] - s[3]) / (s[1] - s[0]); }

  /* ================================================================ the real game: captured frames */
  var GA = { n: 120, w: [], h: [] }, GB = { n: 150, w: [], h: [] }, nLoad = 0, nDone = 0;
  function ld(arr, src) { nLoad++; var im = new Image(); im.onload = im.onerror = function () { nDone++; }; im.src = src; arr.push(im); }
  function p3(i) { return ('00' + i).slice(-3); }
  for (var i = 0; i < GA.n; i++) { ld(GA.w, 'game/a/w' + p3(i) + '.png'); if (i <= 70) ld(GA.h, 'game/a/h' + p3(i) + '.png'); }
  for (i = 0; i < GB.n; i++) { ld(GB.w, 'game/b/w' + p3(i) + '.png'); ld(GB.h, 'game/b/h' + p3(i) + '.png'); }
  var ART = {}; ['w1-mythical', 'busts_captain', 'busts_brakka', 'busts_wren'].forEach(function (n) { nLoad++; var im = new Image(); im.onload = im.onerror = function () { nDone++; }; im.src = n.indexOf('busts') === 0 ? '../../revealkit-art/busts/' + n + '.png' : 'art/' + n + '.png'; ART[n] = im; });
  var HKILL = 68;   /* the HUD frame the cinema cuts the pieces from: the killing blow */
  /* where the world frame is at flow time t: 1:1 to the blow, a 200 ms hit-stop, then half speed (the cinema's slow motion) */
  function fA(t) { if (t < T.kill) return Math.floor(t / 33.333); if (t < T.stop) return 70; return Math.min(96, 71 + Math.floor((t - T.stop) / 66.667)); }

  /* ================================================================ the HUD pieces (stage px, from slice2's real layout: HUD rects, NOTES-hud.md) */
  var P = {
    chip: [6, 0, 240, 94], pause: [248, 6, 100, 64], auto: [350, 6, 102, 64], plate: [454, 2, 372, 80], spd: [830, 6, 108, 64], gear: [942, 6, 120, 64],
    coins: [1066, 6, 208, 64], modes: [552, 82, 176, 34], stats: [1068, 82, 204, 32], crew: [4, 544, 288, 42], hp: [4, 584, 288, 58],
    c0: [302, 512, 238, 128], c1: [544, 514, 238, 128], c2: [786, 514, 238, 128], c3: [1028, 514, 240, 128], dock: [0, 644, 1280, 76]
  };
  /* EXIT: [piece, start (ms after exit0), dur, kind]. kind: up/down/left/right slide with an anticipation hop; 'card' = dealt away; 'plate' = split, pulled down into the fall */
  var EXIT = [['plate', 0, 900, 'plate'], ['c0', 120, 340, 'card'], ['c1', 190, 340, 'card'], ['c2', 260, 340, 'card'], ['c3', 330, 340, 'card'],
    ['crew', 160, 300, 'left'], ['hp', 220, 300, 'left'], ['dock', 420, 320, 'down'], ['chip', 300, 280, 'up'], ['pause', 360, 260, 'up'], ['auto', 400, 260, 'up'],
    ['modes', 450, 240, 'up'], ['spd', 480, 260, 'up'], ['gear', 520, 260, 'up'], ['stats', 540, 240, 'up'], ['coins', 600, 300, 'right']];
  /* RETURN (mirror, the home row first): [piece, start (ms after ret+400), dur, kind] */
  var RET = [['dock', 0, 300, 'down'], ['crew', 120, 300, 'left'], ['hp', 160, 300, 'left'], ['c1', 260, 320, 'card'], ['c2', 330, 320, 'card'], ['c3', 400, 320, 'card'],
    ['chip', 420, 280, 'up'], ['pause', 460, 260, 'up'], ['auto', 490, 260, 'up'], ['plate', 540, 380, 'drop'], ['modes', 640, 240, 'up'], ['spd', 600, 260, 'up'], ['gear', 630, 260, 'up'],
    ['stats', 680, 240, 'up'], ['coins', 700, 300, 'right'], ['c0', 0, 0, 'stay']];
  function off(kind, u, r) {   /* u 0..1 of the exit (0 = in place). returns [dx, dy] */
    var hop = u < 0.22 ? -Math.sin(u / 0.22 * Math.PI) * 5 : 0, k = ei(seg(u, 0.22, 1));
    if (kind === 'up') return [0, R(-hop * 0.6 - k * (r[1] + r[3] + 20))];
    if (kind === 'down') return [0, R(hop * 0.6 + k * (H - r[1] + 20))];
    if (kind === 'left') return [R(-k * (r[0] + r[2] + 20) + hop * 0.6), 0];
    if (kind === 'right') return [R(k * (W - r[0] + 20) - hop * 0.6), 0];
    if (kind === 'card') return [0, R(hop * 1.4 + k * (H - r[1] + 30))];
    return [0, 0];
  }
  function piece(ctx, img, r, dx, dy) { if (img && img.width) ctx.drawImage(img, r[0], r[1], r[2], r[3], r[0] + dx, r[1] + dy, r[2], r[3]); }
  function hudExit(ctx, t, img) {
    EXIT.forEach(function (e) {
      var r = P[e[0]], u = seg(t, T.exit0 + e[1], T.exit0 + e[1] + e[2]);
      if (u >= 1) return;
      if (e[3] === 'plate') { plateSplit(ctx, img, r, u, t); return; }
      var o = off(e[3], u, r); piece(ctx, img, r, o[0], o[1]);
    });
  }
  /* the boss plate is pulled INTO the event: it cracks down the middle on the blow, the halves tip and fall into the deck where the Warden dies */
  function plateSplit(ctx, img, r, u, t) {
    var mid = r[0] + R(r[2] * 0.52), crackK = seg(u, 0, 0.12), fall = ei(seg(u, 0.18, 1)), tip = eo(seg(u, 0.12, 0.6));
    [[r[0], mid - r[0], -1], [mid, r[0] + r[2] - mid, 1]].forEach(function (hlf) {
      var x0 = hlf[0], w = hlf[1], s = hlf[2], cx = s < 0 ? x0 + w : x0, cy = r[1] + r[3];
      ctx.save(); ctx.translate(cx + s * R(tip * 10 + fall * 40), cy + R(fall * 520 + tip * 4)); ctx.rotate(s * (tip * 0.07 + fall * 0.35));
      ctx.drawImage(img, x0, r[1], w, r[3], x0 - cx, -r[3], w, r[3]); ctx.restore();
    });
    if (crackK > 0 && crackK < 1 && u < 0.18) { ctx.fillStyle = '#FFE6A8'; for (var y = r[1] + 6; y < r[1] + r[3] - 4; y += 4) ctx.fillRect(mid - 2 + (((y / 4) | 0) % 2 ? 2 : -2), y, 4, 4); }
  }
  function letterbox(ctx, a) { var h = R(58 * clamp(a, 0, 1) / 2) * 2; if (h <= 0) return; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); }

  /* ================================================================ words, counter, stream (art px, k = 4 UI layer) */
  var UI = null, UG = null;
  function ui() { if (!UI) { UI = mk(320, 180); UG = UI.getContext('2d'); } UG.clearRect(0, 0, 320, 180); return UG; }
  function uiPresent(ctx, dx, dy) { ctx.imageSmoothingEnabled = false; ctx.drawImage(UI, dx || 0, dy || 0, 1280, 720); }
  var GOLD = { fill: [[0, '#FFF6C8'], [0.3, '#FFE07A'], [0.6, '#FFD23C'], [0.85, '#E89A1E']], o: 1, line: '#2A1404', rim: '#8A4A08', sh: 1 };
  var BONE = { fill: [[0, '#FFFFFF'], [0.35, '#F4ECD8'], [0.8, '#C8B898']], o: 1, line: '#140C1C', rim: '#5A4A6A', sh: 1 };
  /* THE COUNTER (b12's honest counter, re-drawn small for the flow): every CAUSE pops it; digits only ever show their TRUE value */
  var CAUSES = [{ t: 5250, m: 3, word: 'BOSS SLAIN', from: [236, 128] }, { t: 10850, m: 12, word: 'FULL MOON', from: [200, 40] }, { t: 14850, m: 20, word: "KRAKEN'S CHEST", from: [160, 150] }];
  (function () { var v = 1; CAUSES.forEach(function (c) { c.prev = v; v *= c.m; c.v = v; }); })();
  var CT0 = 4900, CT1 = T.wpn - 200;   /* the counter's life: in at REWARD!, out before the weapon */
  function fmtx(v) { return 'x' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function counter(g, t) {
    if (t < CT0 || t > CT1 + 300) return;
    var K = window.K, v = 1, pop = null; CAUSES.forEach(function (c) { if (t >= c.t) { v = c.v; pop = c; } });
    var inK = eb(seg(t, CT0, CT0 + 260)), outK = ei(seg(t, CT1, CT1 + 260)), x = 6, y = R(-30 + 36 * inK - 40 * outK);
    var d = pop ? t - pop.t : 1e9, sx = 1, sy = 1, ly = 0, sh = 0;
    if (d < 60) { sx = 1.15; sy = 0.8; } else if (d < 200) { ly = -R(Math.sin((d - 60) / 140 * Math.PI) * 6); sx = 0.92; sy = 1.12; } else if (d < 260) { sx = 1.1; sy = 0.9; }
    if (d < 320) sh = (Math.floor(d / 40) % 2 ? 1 : -1);
    /* strain: the counter pumps while it feeds the chest */
    STREAMS.forEach(function (s) { if (t >= s[0] && t < s[1]) { sy *= 1 + 0.06 * (Math.floor(t / 90) % 2); } });
    if (!STAY && t >= 43410) {   /* MYTHICAL: the counter catches fire (b12), green tongues with the tier's red at the tips, behind the digits */
      var fw = R(K.advance(fmtx(v), 16)) + 6; for (var fq = 0; fq < fw; fq++) { var hh = 3 + R(7 * hash(fq + 3, Math.floor(t / 70)) * (0.55 + 0.45 * Math.sin(fq * 0.7 + t / 110))) + (fq > 3 && fq < fw - 3 ? 3 : 0);
        for (var qq = 0; qq < hh; qq++) { g.fillStyle = qq >= hh - 1 ? '#FF2E63' : qq > hh * 0.55 ? '#B4F57A' : '#72E05E'; g.fillRect(x - 2 + fq, y + 12 - qq + ly, 1, 1); } } }
    K.text(g, 'LUCK', 8, K.ST.luck, x + 2 + sh, y + 4 + ly, 'l');
    var str = fmtx(v), base = pop && d < 900 ? pop.prev : null;
    if (pop && d < 900) {   /* the reels: each digit drops in in turn, the old number is replaced left to right (no fake digits) */
      var nd = str.length, lock = []; for (var i = 0; i < nd; i++) lock.push(120 + i * 70);
      var xx = x + sh; for (i = 0; i < nd; i++) { var ch = str[i]; if (d < lock[i]) { if (Math.floor(d / 50) % 2) { g.fillStyle = '#72E05E'; g.fillRect(R(xx + 1), R(y + 12 + ly), 4, 1); g.fillRect(R(xx + 1), R(y + 16 + ly), 4, 1); } }
        else { var dd = d - lock[i], yy = dd < 40 ? -3 : dd < 80 ? 1 : 0; K.text(g, ch, 16, K.ST.luckL2, xx, y + 15 + ly + yy, 'l', sx, sy); }
        xx += K.advance(ch, 16) * sx; }
      if (d < 420) K.burst(g, t, pop.t, x + 20, y + 14, 10, 7, { life: 420 });
    } else K.text(g, str, 16, d < 1600 ? K.ST.luckL3 : K.ST.luck, x + sh, y + 15 + ly, 'l', sx, sy);
    /* the cause tag: born where it happened, flies into the counter */
    CAUSES.forEach(function (c) { var a = t - (c.t - 650); if (a < 0 || a > 650) return; var u = eo(seg(a, 250, 650)), q = K.bez(c.from, [c.from[0] - 40, 168], [14, 150], [x + 24, y + 26], u);   /* v3: the tag flies low and up the left edge, never across the words */
      K.text(g, c.word + ' x' + c.m, 7, K.ST.luck, q[0], q[1] - (a < 120 ? 2 : 0), 'c'); });
  }
  /* the luck STREAM into the chest (the visible cause of each step): [from, to, lock point art px] */
  var STREAMS = [[15520, 16150, [160, 118]], [17250, 18300, [160, 118]], [21700, 22850, [160, 132]], [T.strain + 100, T.res - 40, [160, 150]]];
  function stream(g, t) {
    STREAMS.forEach(function (s, si) {
      if (t < s[0] || t > s[1] + 60) return;
      var p0 = [30, 18], p3 = s[2], p1 = [90, 6], p2 = [p3[0] - 30, p3[1] - 70], K = window.K;
      for (var i = 0; i < 18; i++) { var born = s[0] + i * ((s[1] - s[0]) / 18), u = (t - born) / 520; if (u < 0 || u > 1) continue;
        var q = K.bez(p0, p1, p2, p3, eo(u)), wob = Math.sin((t + i * 90) / 70) * 2 * (1 - u);
        K.drawClover(g, q[0] + wob, q[1], u > 0.85 ? 6 : 7 + (i % 3), 'luck', 1, 0);
        if (i % 2) { g.fillStyle = '#E2FFB0'; g.fillRect(R(q[0] - wob), R(q[1] + 3), 1, 1); } }
      if (t > s[0] + 520 && t < s[1] + 100) { var fl = Math.floor(t / 80) % 2; g.fillStyle = fl ? '#B4F57A' : '#72E05E'; g.fillRect(p3[0] - 1, p3[1] - 1, 3, 3); }
    });
  }
  function word(g, str, F, st, x, y, t0, t) {   /* a baked word slams in: 1.6 -> 1.3 -> 1.1 -> 1.0 in whole steps, then a 1 px settle */
    var d = t - t0; if (d < 0) return; var s = d < 50 ? 1.6 : d < 100 ? 1.3 : d < 150 ? 1.1 : 1;
    window.K.text(g, str, F, st, x, y + (d >= 150 && d < 200 ? 1 : 0), 'c', s, s);
  }

  /* ================================================================ the comic page (a08's three crew panels, re-laid for a 3 px shot) */
  var PAGE = null;
  var PANELS = [
    { who: 'captain', row: 1, col: 1, from: -1, pts: [[10, 34], [150, 24], [146, 222], [14, 230]], bx: 0, top: 70, tin: 0 },
    { who: 'brakka', row: 1, col: 1, from: 1, pts: [[272, 18], [418, 26], [414, 118], [276, 112]], bx: 2, top: 4, tin: 260 },
    { who: 'wren', row: 1, col: 2, from: 1, pts: [[280, 126], [420, 130], [422, 226], [270, 222]], bx: 0, top: 4, tin: 480 }
  ];
  function polyMask(w, h, pts) { var c = mk(w, h), g = c.getContext('2d'), d = g.createImageData(w, h), p = d.data;
    for (var j = 0; j < h; j++) { var y = j + 0.5, xs = []; for (var k = 0; k < pts.length; k++) { var A = pts[k], B = pts[(k + 1) % pts.length]; if ((A[1] <= y && B[1] > y) || (B[1] <= y && A[1] > y)) xs.push(A[0] + (y - A[1]) * (B[0] - A[0]) / (B[1] - A[1])); }
      xs.sort(function (u, v) { return u - v; }); for (var q = 0; q + 1 < xs.length; q += 2) for (var i = Math.ceil(xs[q] - 0.5); i < xs[q + 1] - 0.5; i++) if (i >= 0 && i < w) p[(j * w + i) * 4 + 3] = 255; }
    g.putImageData(d, 0, 0); return c; }
  function hexc(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function bakePage() {
    PAGE = { bg: [] };
    PANELS.forEach(function (Pn, idx) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; Pn.pts.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
      x0 -= 3; y0 -= 3; x1 += 3; y1 += 3; Pn.x = x0; Pn.y = y0; Pn.w = x1 - x0; Pn.h = y1 - y0;
      var loc = Pn.pts.map(function (q) { return [q[0] - x0, q[1] - y0]; }), cxp = Pn.w / 2, cyp = Pn.h / 2;
      var inner = loc.map(function (q) { return [q[0] + (q[0] < cxp ? 3 : -3), q[1] + (q[1] < cyp ? 3 : -3)]; });
      var mOut = polyMask(Pn.w, Pn.h, loc), mIn = polyMask(Pn.w, Pn.h, inner);
      var bc = mk(Pn.w, Pn.h), bg = bc.getContext('2d'); bg.drawImage(mOut, 0, 0); bg.globalCompositeOperation = 'source-in'; bg.fillStyle = '#1A0A06'; bg.fillRect(0, 0, Pn.w, Pn.h);
      bg.globalCompositeOperation = 'destination-out'; bg.drawImage(mIn, 0, 0); bg.globalCompositeOperation = 'source-over';
      var key = mk(Pn.w, Pn.h), kg = key.getContext('2d'); kg.drawImage(mIn, 0, 0); kg.globalCompositeOperation = 'source-in'; kg.fillStyle = '#FFF1C2'; kg.fillRect(0, 0, Pn.w, Pn.h);
      kg.globalCompositeOperation = 'destination-out'; kg.drawImage(mIn, 1, 1); kg.drawImage(mIn, -1, -1); bg.drawImage(key, 0, 0); Pn.border = bc; Pn.mask = mIn;
      Pn.fills = [];
      for (var vv = 0; vv < 3; vv++) { var fc = mk(Pn.w, Pn.h), fg = fc.getContext('2d'), d = fg.createImageData(Pn.w, Pn.h), p = d.data, fcx = Pn.w / 2, fcy = Pn.h * 0.45;
        var base = ['#FFE07A', '#FFD23C', '#F7B52C', '#E8921E'].map(hexc), dot = hexc('#C86A16'), ln = hexc('#FFF4C8');
        for (var j = 0; j < Pn.h; j++) for (var i = 0; i < Pn.w; i++) { var dx = i - fcx, dy = j - fcy, r = Math.sqrt(dx * dx + dy * dy) / Math.max(Pn.w, Pn.h), an = Math.atan2(dy, dx), col = base[Math.min(3, Math.floor(r * 5))];
          var ci = i % 4, cj = j % 4, rad = r * 3.2; if ((ci - 1.5) * (ci - 1.5) + (cj - 1.5) * (cj - 1.5) < rad * rad && r > 0.22) col = dot; if (Math.sin(an * 19 + idx + vv * 2.1) > 0.93 && r > 0.18 + 0.05 * vv) col = ln;
          var k = (j * Pn.w + i) * 4; p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255; }
        fg.putImageData(d, 0, 0); Pn.fills.push(fc); }
      Pn.cnv = mk(Pn.w, Pn.h);
    });
    /* the page background: a hard-pixel gold sunburst (a08's) in 3 rotations */
    for (var f = 0; f < 3; f++) { var c = mk(427, 240), g = c.getContext('2d'); g.fillStyle = '#E8921E'; g.fillRect(0, 0, 427, 240);
      for (var a = 0; a < 18; a++) { var a0 = (a / 18 + f / 54) * Math.PI * 2, a1 = a0 + Math.PI / 18; g.fillStyle = a % 2 ? '#FFD23C' : '#F7B52C'; g.beginPath(); g.moveTo(213, 120); g.lineTo(213 + Math.cos(a0) * 400, 120 + Math.sin(a0) * 400); g.lineTo(213 + Math.cos(a1) * 400, 120 + Math.sin(a1) * 400); g.closePath(); g.fill(); }
      var id = g.getImageData(0, 0, 427, 240), dd = id.data; for (var q = 0; q < dd.length; q += 4) { dd[q + 3] = 255; } g.putImageData(id, 0, 0); PAGE.bg.push(c); }
  }
  function drawPage(ctx, t) {   /* its own shot at 3 screen px per art px (427 x 240 art) */
    var a = t - T.comic, S = window.STAGE, g = S.shot(3);
    g.drawImage(PAGE.bg[Math.floor(a / 120) % 3], 0, 0);
    /* the chest in the middle of the page, crowned (r2d rung 5), with a halo */
    var ch = S.chest('r2d', 5); if (ch && ch.width) g.drawImage(ch, R(213 - ch.width / 2), R(196 - ch.height) + (Math.floor(a / 200) % 2));
    PANELS.forEach(function (Pn, i) {
      var tin = Pn.tin, tout = (T.comicOut - T.comic) - 360 + i * 60; if (a < tin) return;
      var kin = seg(a, tin, tin + 170), kout = seg(a, tout, tout + 200), o = R((1 - eb(kin)) * 200 * Pn.from + ei(kout) * 260 * Pn.from);
      var pop = a < tin + 170 ? 0 : a < tin + 240 ? -3 : a < tin + 300 ? -1 : (Math.floor((a - tin) / 200) % 2 ? -1 : 0);
      var pc = Pn.cnv.getContext('2d'); pc.clearRect(0, 0, Pn.w, Pn.h); pc.globalCompositeOperation = 'source-over'; pc.drawImage(Pn.fills[Math.floor(a / 100 + i) % 3], 0, 0);
      var sheet = ART['busts_' + Pn.who]; if (sheet && sheet.width) pc.drawImage(sheet, Pn.col * 96, Pn.row * 112, 96, 112, R(Pn.w / 2 - 48 + Pn.bx), R(Pn.top + pop), 96, 112);
      pc.globalCompositeOperation = 'destination-in'; pc.drawImage(Pn.mask, 0, 0); pc.globalCompositeOperation = 'source-over'; pc.drawImage(Pn.border, 0, 0);
      g.drawImage(Pn.cnv, Pn.x + o, Pn.y);
    });
    window.K.text(g, 'LEGENDARY', 30, GOLD, 213, 24 + (a < 150 ? -4 : 0), 'c');
    S.present(ctx, 3);
  }

  /* ================================================================ the strain at LEGENDARY (identical for both outcomes) and the resolve */
  function strainDy(t) {   /* v3: the strain shakes the whole shot by one art px (4 screen px), faster and faster (180 -> 110 -> 60 ms); identical for both outcomes */
    if (t < T.strain + 300 || t >= T.res) return 0; var u = seg(t, T.strain + 300, T.res), per = u < 0.4 ? 180 : u < 0.75 ? 110 : 60; return Math.floor(t / per) % 2 ? 4 : 0; }
  function strainFx(ctx, t) {
    if (t >= T.strain && t < T.res) {   /* the gold glow around the chest grows in 4 hard steps */
      var st = Math.floor(seg(t, T.strain, T.res) * 4), g = ui(), r0;
      var cyy = 142 + strainDy(t) / 4; r0 = 30 + st * 4; g.fillStyle = ['#8A4A08', '#E89A1E', '#FFD23C', '#FFF0B0'][st]; for (var aa = 0; aa < 64; aa++) { var an = aa / 64 * Math.PI * 2; if (an > 0.15 * Math.PI && an < 0.85 * Math.PI) continue; g.fillRect(R(160 + Math.cos(an) * r0 * 1.25) , R(cyy + Math.sin(an) * r0 * 0.9), 2, 2); } uiPresent(ctx); }   /* a broken ring of light (behind-the-chest feel: the lower arc is left open where the chest stands) */
    if (t < T.strain || t >= T.res) return;
    var u = seg(t, T.strain, T.res), lb = Math.floor(u * 6) / 6;   /* the letterbox creeps in 6 steps */
    letterbox(ctx, 0.25 + lb * 0.75);
  }
  function stayFx(ctx, t) {   /* ?out=stay: the honest other ending: a sigh out of the lock, the gold holds */
    var a = t - T.res; if (a < 0 || a > 1300) return; var g = ui();
    for (var i = 0; i < 14; i++) { var u = (a - i * 30) / 900; if (u < 0 || u > 1) continue; g.fillStyle = i % 2 ? '#B8B0C0' : '#8A8494'; g.globalAlpha = 1 - u; g.fillRect(R(160 + Math.sin(i * 2.3) * 10 * u), R(140 - u * 40 - i), 2, 2); }
    g.globalAlpha = 1; uiPresent(ctx); letterbox(ctx, 1 - seg(a, 300, 900));
  }

  /* ================================================================ THE RETURN: the tap, then the game comes back changed */
  var CARDPIC = null, OFF = null;
  function bakeCard() {   /* the WEAPON card's new face: the KRAKEN'S FANG at 2 px per art px on a MYTHICAL band (slice2's card picture recipe, wpn.js) */
    var c = mk(216, 56), g = c.getContext('2d'); g.fillStyle = '#05070F'; g.fillRect(0, 0, 216, 56); g.fillStyle = '#3A0A1E'; g.fillRect(0, 4, 216, 48);
    g.fillStyle = '#FF2E63'; g.fillRect(0, 4, 216, 2); g.fillRect(0, 50, 216, 2); g.fillStyle = 'rgba(5,7,15,0.5)'; for (var i = 0; i < 9; i++) g.fillRect((i * 41) % 220 - 10, 10 + (i * 11) % 36, 18 + (i * 7) % 20, 2);
    var im = ART['w1-mythical']; if (im && im.width) { g.save(); g.translate(108, 30); g.rotate(66 * Math.PI / 180); g.drawImage(im, -im.width, -im.height, im.width * 2, im.height * 2); g.restore(); }
    CARDPIC = c;
  }
  function newCard(ctx, dx, dy, t, flip) {   /* paint the new face over the card: picture + name (the real card's frame stays) */
    if (!CARDPIC) return; var x = 306 + dx + 10, y = 518 + dy + 22;
    ctx.save(); if (flip != null) { ctx.translate(421 + dx, 0); ctx.scale(flip, 1); ctx.translate(-(421 + dx), 0); }
    ctx.drawImage(CARDPIC, x, y);
    ctx.fillStyle = '#121A36'; ctx.fillRect(306 + dx + 10, 518 + dy + 80, 210, 24);
    window.STAGE.text(ctx, 'FANG', 314 + 107 + dx, 518 + dy + 92, 30, '#FFE4EC', '#1A0610');
    var a = t - (T.ret + 700); if (a > 0) { var p = Math.floor(a / 260) % 2; ctx.fillStyle = p ? '#FF2E63' : '#C81E4A'; ctx.fillRect(306 + dx + 168, 518 + dy + 4, 52, 20); window.STAGE.text(ctx, 'NEW', 306 + dx + 194, 518 + dy + 14, 20, '#FFFFFF', '#3A0A1E'); }
    ctx.restore();
  }
  function hudReturn(ctx, t, img) {
    var t0 = T.ret + 500;
    RET.forEach(function (e) {
      var r = P[e[0]], u = 1 - seg(t, t0 + e[1], t0 + e[1] + e[2]);
      if (e[3] === 'drop') { var k = eo(1 - u); var dy = R(-(r[1] + r[3] + 10) * (1 - k)); if (t < t0 + e[1]) return; piece(ctx, img, r, 0, dy + (k >= 1 ? 0 : 0)); return; }
      if (e[3] === 'stay') { piece(ctx, img, r, 0, 0); newCard(ctx, 0, 0, t); var la = t - t0; if (la >= 0 && la < 600) { var g = ui(); window.K.ring(g, t, t0, 105, 144, 10, 60, 600, '#FF2E63', 2, 0.6, 24); window.K.burst(g, t, t0, 105, 144, 16, 4, { cols: ['#FFD0DC', '#FF5A7A', '#FF2E63'], life: 520 }); uiPresent(ctx); } return; }
      if (e[3] === 'reveal') {   /* the WEAPON card comes in face down, lands, then FLIPS to the new weapon */
        var a = t - (t0 + e[1]); if (a < 0) return; var land = eo(seg(a, 0, 260)), dy2 = R((1 - land) * 220);
        var fl = seg(a, 450, 700); var sx = fl < 0.5 ? 1 - fl * 2 : (fl - 0.5) * 2; sx = Math.max(0.05, sx);
        ctx.save(); ctx.translate(421, 0); ctx.scale(sx, 1); ctx.translate(-421, 0);
        if (fl < 0.5) { ctx.fillStyle = '#121A36'; ctx.fillRect(r[0] + 4, r[1] + 6 + dy2, r[2] - 8, r[3] - 12); ctx.fillStyle = '#FF2E63'; ctx.fillRect(r[0] + 4, r[1] + 6 + dy2, r[2] - 8, 4); ctx.fillRect(r[0] + 4, r[1] + r[3] - 10 + dy2, r[2] - 8, 4);
          window.STAGE.text(ctx, '?', 421, r[1] + 64 + dy2, 60, '#FF2E63', '#05070F'); }
        else { piece(ctx, img, r, 0, dy2); newCard(ctx, 0, dy2, t); }
        ctx.restore();
        if (a > 700 && a < 1400) { var rr = (a - 700) / 700; ctx.strokeStyle = 'rgba(255,46,99,' + (1 - rr).toFixed(2) + ')'; ctx.lineWidth = 4; ctx.strokeRect(r[0] - rr * 30, r[1] - rr * 30, r[2] + rr * 60, r[3] + rr * 60); }
        return;
      }
      if (u <= 0) { piece(ctx, img, r, 0, 0); return; } if (u >= 1) return;
      var o = off(e[3], u, r); piece(ctx, img, r, o[0], o[1]);
    });
  }
  var HANDC = { k: '#140C1C', s: '#F2C8A0', d: '#D89A74', h: '#FFE6CC', c: '#2E78D2', w: '#E8F0F8' };
  var HAND = ['.kk.......', 'khsk......', 'kssk......', 'kssk......', 'kssk......', 'ksskkkk...', 'ksskssskk.', 'kssssssssk', 'kssssssssk', 'ksssssssdk', 'kssssssddk', '.ksssssddk', '.kssssddk.', '..kccccck.', '..kcwwwck.', '..kcccccK.'.toLowerCase()];
  function tapFx(ctx, t) {   /* the simulated tap on EQUIP NOW (876, 618): the hand comes in, presses (the button dips), a ring, the hand leaves */
    var a = t - T.tap; if (a < -650 || a > 800) return;
    var k = seg(a, -650, -80), press = a >= 0 && a < 180;
    if (press) { ctx.fillStyle = 'rgba(20,12,28,0.38)'; ctx.fillRect(712, 578, 328, 82); }
    var g = ui(); if (a > 0) { window.K.ring(g, t, T.tap, 219, 154, 6, 40, 520, '#FFF0B4', 2, 0.55, 20); window.K.burst(g, t, T.tap, 219, 154, 12, 9, { cols: ['#FFF6C8', '#FFE07A', '#FFD23C'], life: 420 }); }
    var fx = R(218 + (1 - eo(k)) * 70), fy = R(154 + (1 - eo(k)) * 40 + (press ? 2 : 0)); if (a > 380) { fx += R(ei(seg(a, 380, 800)) * 50); fy += R(ei(seg(a, 380, 800)) * 40); }
    HAND.forEach(function (row, j) { for (var i = 0; i < row.length; i++) { var c = HANDC[row[i]]; if (c) { g.fillStyle = c; g.fillRect(fx + i - 1, fy + j, 1, 1); } } }); uiPresent(ctx);
  }

  /* ================================================================ DRAW */
  var ready = false;
  function drawFlow(ctx, t, S) {
    ctx.imageSmoothingEnabled = false;
    /* ---- ACT 1: the real game ---- */
    if (t < T.arr) {
      var fa = fA(t), wa = GA.w[fa]; if (wa && wa.width) ctx.drawImage(wa, 0, 0);
      if (t >= T.stop) {   /* the cinema: the world sinks into slow motion and dims a step at a time */
        var dk = Math.floor(seg(t, T.stop, T.defeat) * 4) / 4; ctx.fillStyle = 'rgba(8,4,18,' + (0.18 * dk).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
      if (t >= T.night) {   /* "which chest?": night falls from the top in hard rows, the moon comes up over the dead Warden */
        var nk = eo(seg(t, T.night, T.arr - 150)), rows = Math.floor(nk * 45); ctx.fillStyle = '#060818'; ctx.fillRect(0, 0, W, rows * 16);
        ctx.fillStyle = 'rgba(6,8,24,0.55)'; ctx.fillRect(0, rows * 16, W, H - rows * 16);
        for (var s = 0; s < 60; s++) { var sy = hash(s, 2) * 420; if (sy < rows * 16 - 8) { ctx.fillStyle = s % 4 ? '#5A5A8A' : '#E8E0C8'; ctx.fillRect(R(hash(s, 1) * 1280 / 4) * 4, R(sy / 4) * 4, 4, 4); } }
        var mk2 = seg(t, T.night + 200, T.arr - 60); if (mk2 > 0) {   /* the moon rises where b15's moon will be (art 125, 40 at 4 px): the cut lands on the same moon */
          var gm = ui(), my = R(96 - eo(mk2) * 56); [[11, '#1A1A34'], [9, '#2A2A4A'], [8, '#F4ECCC']].forEach(function (d) { for (var yy = -d[0]; yy <= d[0]; yy++) { var ww = Math.floor(Math.sqrt(d[0] * d[0] - yy * yy + d[0] * 0.8)); gm.fillStyle = d[1]; gm.fillRect(125 - ww, my + yy, ww * 2 + 1, 1); } });
          gm.fillStyle = '#D8CCA8'; gm.fillRect(121, my - 3, 3, 2); gm.fillRect(127, my + 2, 4, 2); uiPresent(ctx); }
      }
      if (t < T.kill) { var ha = GA.h[Math.min(fa, GA.h.length - 1)]; if (ha && ha.width) ctx.drawImage(ha, 0, 0); }
      else {
        letterbox(ctx, eo(seg(t, T.exit0 + 100, T.exit0 + 700)));
        hudExit(ctx, t, GA.h[HKILL]);
      }
      /* BOSS DEFEATED, REWARD! */
      var g = ui(), any = false;
      if (t >= T.defeat && t < T.defeatOut) { any = true; var out = seg(t, T.defeatOut - 200, T.defeatOut); word(g, 'BOSS DEFEATED', 26, BONE, 160, R(70 - ei(out) * 100), T.defeat, t); window.K.text(g, 'THE HARBOUR WARDEN', 9, BONE, 160, R(92 - ei(out) * 100), 'c'); }
      if (t >= T.reward) { any = true; var rk = t - T.reward, ry = rk < 0 ? -40 : 62; word(g, 'REWARD!', 40, GOLD, 160, ry - R(ei(seg(t, T.arr - 450, T.arr - 100)) * 120), T.reward, t);
        if (rk > 120 && rk < 600) window.K.burst(g, t, T.reward + 120, 160, 62, 24, 5, { cols: ['#FFF6C8', '#FFE07A', '#FFD23C', '#E89A1E'], life: 480 }); }
      if (t >= CT0) { any = true; counter(g, t); }
      if (any) uiPresent(ctx);
      if (t >= T.stop) letterbox(ctx, 1);
      return;
    }
    /* ---- ACT 2-4: the cinema (the parts) ---- */
    if (t >= T.comic && t < T.comicOut) drawPage(ctx, t);
    else if (t < T.ret) {
      var sg = segAt(t); if (sg && window.PARTS[sg[2]]) { ctx.save(); ctx.translate(0, strainDy(t)); window.PARTS[sg[2]].draw(ctx, local(sg, t), S); ctx.restore(); ctx.imageSmoothingEnabled = false; }
      if (!STAY && t >= T.deep && t < T.rail) {   /* fix (b05/b14 verdict "dark on dark"): lift the deep's blacks to a moonlit violet so the back reads against the sea; the red eyes stay the brightest thing */
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = '#2C1A3A'; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(120,150,220,0.10)'; for (var lr = 0; lr < 5; lr++) { var lx = 140 + lr * 250 + R(Math.sin(t / 900 + lr) * 20); ctx.beginPath(); ctx.moveTo(lx, 60); ctx.lineTo(lx + 40, 60); ctx.lineTo(lx - 60, H); ctx.lineTo(lx - 140, H); ctx.closePath(); ctx.fill(); } ctx.restore(); }
      strainFx(ctx, t); if (STAY) stayFx(ctx, t);
    }
    if (t < T.ret && t < (STAY ? T.res + 1300 : T.wpn)) { var g2 = ui(); stream(g2, t); counter(g2, t); uiPresent(ctx); }
    if (!STAY && t >= T.tap - 650 && t < T.ret) tapFx(ctx, t);
    if (STAY && t >= DUR - 700) { ctx.fillStyle = 'rgba(0,0,0,' + seg(t, DUR - 700, DUR - 100).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
    /* ---- ACT 5: back in the game ---- */
    if (!STAY && t >= T.ret) {
      var fb = Math.min(GB.n - 1, Math.floor((t - T.ret) / 33.333)), wb = GB.w[fb], hb = GB.h[fb];
      if (wb && wb.width) ctx.drawImage(wb, 0, 0);
      var lk = 1 - eo(seg(t, T.ret + 100, T.ret + 600)); letterbox(ctx, lk);
      if (t < T.ret + 500) {   /* EQUIP NOW: the whole reveal shrinks INTO the WEAPON card's slot (the reward goes into your hand) */
        var u = eo(seg(t, T.ret, T.ret + 500)), rx = 306 * u, ry = 518 * u, rw = 1280 + (230 - 1280) * u, rh = 720 + (118 - 720) * u;
        if (!OFF) { OFF = mk(W, H); var og = OFF.getContext('2d'); og.imageSmoothingEnabled = false; window.PARTS.w1.draw(og, 17650, S); }
        ctx.fillStyle = '#05070F'; ctx.fillRect(R(rx) - 4, R(ry) - 4, R(rw) + 8, R(rh) + 8); ctx.drawImage(OFF, R(rx), R(ry), R(rw), R(rh));
        ctx.fillStyle = '#FF2E63'; ctx.fillRect(R(rx) - 4, R(ry) - 4, R(rw) + 8, 4); ctx.fillRect(R(rx) - 4, R(ry + rh), R(rw) + 8, 4);
      }
      else if (t < T.ret + 2600) hudReturn(ctx, t, hb);
      else { if (hb && hb.width) ctx.drawImage(hb, 0, 0); newCard(ctx, 0, 0, t); }
    }
  }
  window.PIECE = {
    dur: DUR,
    init: function (S) { for (var k in window.PARTS) { var p = window.PARTS[k]; if (p && p.init) try { p.init(S); } catch (e) { console.error(k, e); } } },
    draw: function (ctx, t, S) {
      if (!ready) { if (nDone < nLoad || !window.K) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; } bakePage(); bakeCard(); ready = true; }
      if (PART) { var p = window.PARTS[PART]; if (p) p.draw(ctx, t + (+(Q.get('t0') || 0)), S); return; }
      drawFlow(ctx, t, S);
    }
  };
  var r0 = window.PIECEAPI.ready; window.PIECEAPI.ready = function () { return r0() && nDone >= nLoad && ['b15', 'b11', 'b10', 'b14', 'b02', 'b03', 'w1'].every(function (k) { return !!window.PARTS[k]; }); };
  window.F2 = { T: T, SEG: SEG, DUR: DUR };
})();
