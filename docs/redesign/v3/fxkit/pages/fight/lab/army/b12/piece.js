/* b12 THE COUNTER v2 (army round 2), built on a10's piece.js + kit.js (round 1), and a01's freeze.
   ONE pixel size: every frame is drawn into STAGE.shot(4) (320x180 art px) and presented once at 4x.
   The counter's life: enters -> pops on every cause through 5 DISTINCT levels (1 line / plate / two lines + drips /
   rays + breath / huge + clover rain + deck thump) -> docks (2x a10's size) and FEEDS the chest with the luck stream at
   every charge -> gold at LEGENDARY -> catches fire at MYTHICAL -> the last charge: STRAIN (shake, heat, the REAL number only)
   -> RESOLVE. ?out=cal (default): the world FREEZES (a01), the counter leaps to centre, cracks, SHATTERS, black, one teal
   pixel where its heart was, it returns teal. ?out=stay: the stream runs dry, the counter exhales, MYTHICAL stays.
   Every frame before RES is identical for both outcomes (the ratchet). ?reel=own (default) | set: see LEARNINGS.md. */
(function () {
  'use strict';
  var K = window.K, R = K.R, ST = K.ST, G = K.G, clamp = K.clamp, lerp = K.lerp, hash = K.hash;
  var QS = new URLSearchParams(location.search), OUT = QS.get('out') || 'cal', REEL = QS.get('reel') || 'slot', DOCKV = QS.get('dock') || 'big';
  function seg(t, p, q) { return clamp((t - p) / (q - p), 0, 1); }
  function eOut(u) { return 1 - Math.pow(1 - u, 3); }
  function eIn(u) { return u * u * u; }
  function eIO(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eBack(u, s) { s = s || 1.7; return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); }
  function fmt(v) { return 'x' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function q(t, ms) { return Math.floor(t / ms) * ms; }
  var AW = 320, AH = 180, OX = 160, OY = 120;   /* the deck art (640x360) seen 1:1 through a 320x180 window */

  /* ------------------------------------------------------------------ THE TIMELINE (ms) */
  var T = {
    land: 350, enter0: 650, enter1: 1000, storm0: 2700, storm1: 3100, clear0: 8600, clear1: 9200,
    arm0: 6800, arm1: 7300, tap: 7450, arm2: 7750, arm3: 8300,
    dock0: 10500, dock1: 11050,
    fin: 18900, RES: 20000,
    /* the CAL branch */
    drain: 20000, leap0: 20080, leap1: 20330, cr1: 20620, cr2: 20800, cr3: 20980, shat: 21150, black: 21284, shardsGone: 21700,
    pix: 22950, line: 23250, eye0: 23450, eye1: 23800, asm0: 23900, slam: 24450,
    fade0: 26300, end: 26900
  };
  var STRIKES = [3300, 4500, 5700];
  var CAUSES = [
    { c: 1500, h: 2250, m: 20, tag: 'x20', label: "KRAKEN'S CHEST", st: 'cream', src: 'chest' },
    { c: 3360, h: 3950, m: 3, tag: 'x3', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },
    { c: 4560, h: 5150, m: 6, tag: 'x6', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },
    { c: 5760, h: 6350, m: 12, tag: 'x12', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },
    { c: 7480, h: 8250, m: 72, tag: 'x72', label: 'KRAKEN-KISSED', st: 'cream', src: 'arm' }
  ];
  (function () { var v = 1; CAUSES.forEach(function (k) { k.prev = v; v *= k.m; k.v = v; }); })();
  var STEPS = [
    { c: 11200, s: 11700, rung: 2, name: 'UNCOMMON', col: '#5CE06A' },
    { c: 12200, s: 12800, rung: 3, name: 'RARE', col: '#4AA0FF' },
    { c: 13400, s: 14100, rung: 4, name: 'EPIC', col: '#B060FF' },
    { c: 14800, s: 15600, rung: 5, name: 'LEGENDARY', col: '#FFD23C' },
    { c: 16600, s: 17800, rung: 6, name: 'MYTHICAL', col: '#FF2E63' }
  ];
  var IGNITE = 18050, FINAL = 311040, FSTR = fmt(FINAL);
  var CH = { x: 160, y: 172 };
  var LEG = STEPS[3], MY = STEPS[4];

  function level(v) { return v < 10 ? 1 : v < 100 ? 2 : v < 1000 ? 3 : v < 10000 ? 4 : 5; }
  /* layouts (art px; 1 art px = 4 screen px). m: 0 = one line, 1 = LUCK on top + the number on its own line */
  var LAY = {
    1: { m: 0, F: 16, lF: 15, ly: 22, ny: 22, cl: 9, cx: 160 },
    2: { m: 0, F: 21, lF: 18, ly: 24, ny: 24, cl: 11, cx: 160 },
    3: { m: 1, F: 32, lF: 10, ly: 12, ny: 37, cl: 8, cx: 160 },
    4: { m: 1, F: 35, lF: 11, ly: 16, ny: 45, cl: 9, cx: 160 },
    5: { m: 1, F: 46, lF: 12, ly: 19, ny: 57, cl: 11, cx: 160 },
    dock: { m: 1, F: 29, lF: 9, ly: 9, ny: 32, cl: 7, cx: 60 },
    dockS: { m: 1, F: 15, lF: 6, ly: 6, ny: 18, cl: 5, cx: 34 },
    brk: { m: 1, F: 50, lF: 13, ly: 18, ny: 60, cl: 12, cx: 160 }
  };
  if (DOCKV === 'small') LAY.dock = LAY.dockS;
  function mixLay(p, q2, u) { var o = {}; for (var k in p) o[k] = lerp(p[k], q2[k], u); return o; }

  /* hotter styles for the strain: the REAL number, heated (white-hot core, pink rim flicker) */
  var HOT = [
    { fill: [[0, '#FFFBEA'], [0.22, G.hi], [0.52, G.a], [0.82, G.b]], o: 1, line: '#1A0610', rim: '#B0183E', sh: 1 },
    { fill: [[0, '#FFFBEA'], [0.3, '#FFF4DA'], [0.6, G.hi], [0.85, G.a]], o: 1, line: '#1A0610', rim: '#FF6B8E', sh: 1 }
  ];
  var RED1 = { fill: ST.luckRed.fill, o: 1, line: '#1A0610', rim: '#B0183E', sh: 1 };
  var GOLD1 = { fill: ST.luckGold.fill, o: 1, line: G.line, rim: '#FFD23C', sh: 1 };
  var CAL1 = { fill: ST.cal.fill, o: 1, line: '#0B1026', rim: '#E8FFF9', sh: 1 };

  /* ------------------------------------------------------------------ the counter, drawn from a pose */
  function numItems(str, F, sx) { var it = [], x = 0; for (var i = 0; i < str.length; i++) { var w = K.advance(str[i], R(F)) * sx; it.push({ ch: str[i], x: x, w: w }); x += w; } return { it: it, w: x }; }
  function geom(L, str, sx) {
    var F = R(L.F), lF = R(L.lF), wL = K.advance('LUCK', lF) * sx, n = numItems(str, F, sx), gap = lF * 0.32 * sx;
    var tot = wL + gap + n.w, left = L.cx - tot / 2;
    var one = { lx: left + wL / 2, ly: L.ny, nx: left + wL + gap, ny: L.ny, c1: left - L.cl * 0.8, c2: left + tot + L.cl * 0.8, cy: L.ny };
    var two = { lx: L.cx, ly: L.ly, nx: L.cx - n.w / 2, ny: L.ny, c1: L.cx - wL / 2 - L.cl * 0.85, c2: L.cx + wL / 2 + L.cl * 0.85, cy: L.ly };
    var m = L.m, g = {}; for (var k in one) g[k] = lerp(one[k], two[k], m);
    g.F = F; g.lF = lF; g.n = n; g.left = Math.min(left, L.cx - n.w / 2); g.right = Math.max(left + tot, L.cx + n.w / 2); return g;
  }
  function digitsOf(s) { var d = []; for (var i = 0; i < s.length; i++) if (s[i] >= '0' && s[i] <= '9') d.push(i); return d; }
  function uniq(s) { var o = []; for (var i = 0; i < s.length; i++) if (s[i] >= '0' && s[i] <= '9' && o.indexOf(s[i]) < 0) o.push(s[i]); return o; }

  function drawCounter(c, t, P) {
    var sx = P.sx || 1, sy = P.sy || 1, L = P.L, str = fmt(P.r0 != null && t < P.r0 && P.old != null ? P.old : P.val), g = geom(L, str, sx);
    var base = g.ny + L.F * 0.31;
    function Y(y) { return base + (y - base) * sy + (P.dy || 0); }
    var dx = P.dx || 0;
    /* LEVEL 2's own sign: a dark plate (a banner) behind the line */
    if (P.plate > 0) {
      var pw = R((g.c2 - g.c1 + L.cl * 1.6) * P.plate), ph = R(L.F * 0.62 + 8), px0 = R(L.cx - pw / 2 + dx), py0 = R(Y(g.ny) - ph / 2);
      c.fillStyle = K.INK; c.fillRect(px0 + 1, py0 + 1, pw, ph);
      c.fillStyle = '#3FB24E'; c.fillRect(px0, py0, pw, ph); c.fillStyle = '#0E2A18'; c.fillRect(px0 + 1, py0 + 1, pw - 2, ph - 2);
      c.fillStyle = '#164024'; c.fillRect(px0 + 1, py0 + 1, pw - 2, 2);
      for (var pp = 0; pp < 2; pp++) { c.fillStyle = K.INK; c.fillRect(pp ? px0 + pw - 1 : px0, pp ? py0 + ph - 1 : py0, 1, 1); }
    }
    var cs = L.cl, sp = P.spin == null ? 1 : P.spin, sw = P.sway || 0;
    K.drawClover(c, g.c1 + dx, Y(g.cy) - sw, cs, P.ck || 'luck', sp, P.droop || 0);
    K.drawClover(c, g.c2 + dx, Y(g.cy) + sw, cs, P.ck || 'luck', -sp, P.droop || 0);
    K.text(c, 'LUCK', g.lF, P.lst || ST.luck, g.lx + dx, Y(g.ly), 'c', sx, sy);
    var rolling = P.r0 != null && t >= P.r0, oldStr = P.old != null ? fmt(P.old) : str;
    var og = rolling ? geom(L, oldStr, sx) : g, od = digitsOf(oldStr), nd = digitsOf(str), box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }, set = uniq(str);
    var stg = P.stagger || 55, lead = P.lead || 210;
    for (var i = 0; i < str.length; i++) {
      var it = g.n.it[i], ch = it.ch, st = P.st || ST.luck, x = g.nx + it.x, yy = Y(g.ny), hop = 0;
      var di = nd.indexOf(i), landT = 0;
      if (di >= 0 && P.r0 != null) {
        landT = P.r0 + lead + stg * di;
        var since = t - landT; if (since >= 0 && since < 150) hop = -R(Math.sin(since / 150 * Math.PI) * (P.hopA || 2));
        if (since >= 0 && since < 50) st = P.fst || ST.flash1;
      }
      if (P.glint != null) { var gk = P.glint - i * 45; if (gk >= 0 && gk < 70) st = P.fst || ST.flash1; }
      if (P.wave != null) { var wk = t - (P.wave + i * 60); if (wk >= 0 && wk < 200) hop -= R(Math.sin(wk / 200 * Math.PI) * (P.waveA || 3)); }
      if (P.hot) st = P.hot;
      if (P.hide && P.hide(i, t)) continue;
      if (rolling && di >= 0) { var odi = od.length - (nd.length - di); if (odi >= 0) { var ox = og.nx + og.n.it[od[odi]].x; x = lerp(ox, x, eOut(seg(t, P.r0, P.r0 + 130))); } }
      var r = K.raster(ch, g.F, st, sx, sy), X = R(x + dx - r.ax), Yc = R(yy - r.cy) + hop;
      if (rolling && di >= 0 && t < landT + 1) {
        /* THE REEL. A strip: cell 0 = the old digit (the REAL old value), cells 1..n = digits of the number it lands on.
           reel=own: every cell is this reel's OWN final digit (it slides, it never shows a value that is not real).
           reel=set: cells shuffle through the target number's digits only (a10's shuffle, restricted). */
        var odj = od.length - (nd.length - di), from = odj >= 0 ? oldStr[od[odj]] : '', n = 5 + di * 2;
        if (REEL === 'slot') {
          /* reel=slot (kept): a dark slot window with a spin BLUR (streaks, unreadable as a digit) until the last 110 ms,
             then THIS reel's own true digit drops in from above and locks. No frame ever shows a value that is not real. */
          var cellS = r.cap + 2 * st.o + 3, wx = X + r.ax - 1, wy = Yc + r.capTop - st.o - 1, ww = R(r.w) + 2, drop = seg(t, landT - 110, landT);
          c.fillStyle = K.INK; c.fillRect(wx + 1, wy + 1, ww, cellS);
          c.fillStyle = G.line; c.fillRect(wx, wy, ww, cellS); c.fillStyle = '#0E2A18'; c.fillRect(wx + 1, wy + 1, ww - 2, cellS - 2);
          var sp = R((t - P.r0) * 0.45) % cellS;
          for (var sk = 0; sk < 3; sk++) { var sxk = wx + 2 + R((sk + 0.5) / 3 * (ww - 5)); for (var yk = 0; yk < cellS - 2; yk++) { var ph = (yk + sp + sk * 5) % 9; if (ph < 5) { c.fillStyle = ph < 2 ? G.a : G.c; c.fillRect(sxk, wy + 1 + yk, sk === 1 ? 2 : 1, 1); } } }
          if (drop > 0) { c.save(); c.beginPath(); c.rect(wx, wy, ww, cellS); c.clip(); c.drawImage(r.c, X, Yc - R((1 - eBack(drop, 1.6)) * cellS)); c.restore(); }
          box.x0 = Math.min(box.x0, X + r.ax); box.x1 = Math.max(box.x1, X + r.ax + r.w); box.y0 = Math.min(box.y0, Yc + r.capTop); box.y1 = Math.max(box.y1, Yc + r.capTop + r.cap);
          continue;
        }
        var u = seg(t, P.r0, landT), p = n * (u < 1 ? eBack(u, 1.25) : 1), f = Math.floor(p), fr = p - f;
        if (REEL === 'set' && u < 0.72) fr = 0;
        var cell = r.cap + 2 * st.o + 3, off = R(fr * cell);
        var gl = function (j) { if (j <= 0) return from; if (REEL === 'set' && j < n) return set[(j + di * 3) % set.length]; return ch; };
        c.save(); c.beginPath(); c.rect(X - 1, Yc + r.capTop - st.o - 1, r.W + 2, cell); c.clip();
        var a1 = gl(f), a2 = gl(f + 1);
        if (a1) c.drawImage(K.raster(a1, g.F, st, sx, sy).c, X, Yc + off);
        if (a2) c.drawImage(K.raster(a2, g.F, st, sx, sy).c, X, Yc + off - cell);
        c.restore();
      } else c.drawImage(r.c, X, Yc);
      box.x0 = Math.min(box.x0, X + r.ax); box.x1 = Math.max(box.x1, X + r.ax + r.w); box.y0 = Math.min(box.y0, Yc + r.capTop); box.y1 = Math.max(box.y1, Yc + r.capTop + r.cap);
    }
    box.cx = (box.x0 + box.x1) / 2; box.cy = (box.y0 + box.y1) / 2; box.g = g; return box;
  }

  /* ------------------------------------------------------------------ green clover fire (a10's, tongues every ~6 art px) */
  function fire(c, t, x0, x1, yBase, h, inten, seed, pal, tf) {
    if (inten <= 0) return; var fr = Math.floor((tf == null ? t : tf) / 83);
    pal = pal || ['#0B2414', '#2A8A3C', '#72E05E', '#B4F57A', '#E2FFB0'];
    var span = x1 - x0, nt = Math.max(3, Math.ceil(span / 6)), tongues = [];
    for (var j = 0; j < nt; j++) { var jit = hash(j, fr) - 0.5; tongues.push([x0 + (j + 0.5) / nt * span + jit * 3, (span / nt) * (0.8 + hash(j + 3, fr) * 0.5), h * inten * (0.45 + 0.55 * hash(j + 7, fr) * (0.6 + 0.4 * Math.sin(j * 1.7 + fr * 0.9)))]); }
    var cols = [];
    for (var x = Math.floor(x0); x < x1; x++) { var hc = 1; tongues.forEach(function (tg) { var k = 1 - Math.abs(x - tg[0]) / tg[1]; if (k > 0) hc = Math.max(hc, tg[2] * Math.pow(k, 1.4)); }); cols.push(R(hc)); }
    for (var i = 0; i < cols.length; i++) { var hh = Math.max(cols[i], cols[i - 1] || 0, cols[i + 1] || 0) + 1; c.fillStyle = pal[0]; c.fillRect(R(x0) + i, yBase - hh, 1, hh); }
    for (i = 0; i < cols.length; i++) {
      var hc2 = cols[i], X = R(x0) + i, bands = [[0, pal[4]], [0.22, pal[3]], [0.5, pal[2]], [0.8, pal[1]]];
      for (var b2 = 0; b2 < 4; b2++) { var ya = R(yBase - hc2 + bands[b2][0] * hc2), yb = b2 < 3 ? R(yBase - hc2 + bands[b2 + 1][0] * hc2) : yBase; c.fillStyle = bands[b2][1]; c.fillRect(X, ya, 1, yb - ya); }
    }
    var tt = tf == null ? t : tf;
    for (var e = 0; e < 8 * inten; e++) {
      var life = 700, ph = ((tt + hash(e, seed) * life) % life) / life, cyc = Math.floor((tt + hash(e, seed) * life) / life), ex = x0 + hash(e + 9, seed + cyc) * span;
      K.px(c, ex + Math.sin(ph * 6 + e) * 1.5, yBase - h * inten * 0.7 - ph * h * inten, 1, ph < 0.4 ? pal[4] : pal[3]);
    }
  }

  /* ------------------------------------------------------------------ images */
  var IM = {};
  function img(n) { return IM[n]; }
  function layer(c, im, dx, dy) { if (im && im.width) c.drawImage(im, -OX + (dx || 0), -OY + (dy || 0)); }
  function chestRung(t) { var r = 1; STEPS.forEach(function (s) { if (t >= s.s) r = s.rung; }); return r; }
  function lockPt(t) { var im = window.STAGE.chest('r2d', chestRung(t)), h = im && im.height ? im.height : 50; return [CH.x, CH.y - R(h * 0.48)]; }

  /* the freeze (a01): the MYTHICAL world baked once into a violet-grey ramp; rain and stream hang */
  var B = null;
  function bake() {
    var S = window.STAGE; B = {};
    var w = K.mk(AW, AH), x = w.getContext('2d');
    layer(x, img('blood_sky')); if (img('moon') && img('moon').width) x.drawImage(img('moon'), 236, -14); layer(x, img('blood_deck'));
    var id = x.getImageData(0, 0, AW, AH), d = id.data, ramp = ['#08080c', '#15131b', '#221f29', '#332f3b', '#46414f', '#5c5766', '#736d7d', '#8c8590'].map(function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; });
    for (var i = 0; i < d.length; i += 4) { var l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255, k = Math.min(7, Math.floor(Math.pow(l, 0.7) * 8)); d[i] = ramp[k][0]; d[i + 1] = ramp[k][1]; d[i + 2] = ramp[k][2]; d[i + 3] = 255; }
    x.putImageData(id, 0, 0); B.grey = w;
    /* the break pose (centre) and its teal return, shards + cracks */
    var snapG = K.mk(AW, AH), sg = snapG.getContext('2d'), snapT = K.mk(AW, AH), stc = snapT.getContext('2d');
    var bx = drawCounter(sg, 0, { L: LAY.brk, val: FINAL, st: HOT[0], lst: RED1, ck: 'wilt', droop: 1 });
    drawCounter(stc, 0, { L: LAY.brk, val: FINAL, st: CAL1, lst: CAL1, ck: 'teal' });
    var ip = [R(bx.x0 + (bx.x1 - bx.x0) * 0.56), R(bx.cy - 2)], cracks = [[], [], []], sd = 7;
    function walk(x0, y0, ang, len, stage, depth) {
      var path = [[x0, y0]];
      for (var s = 0; s < len; s++) { ang += (hash(sd++, s) - 0.5) * 0.9; x0 += Math.cos(ang) * (3 + hash(sd++, 2) * 4); y0 += Math.sin(ang) * (3 + hash(sd++, 3) * 3); path.push([x0, y0]);
        if (depth < 1 && hash(sd++, 9) < 0.22 && stage < 2) walk(x0, y0, ang + (hash(sd++, 4) < .5 ? .9 : -.9), 3, stage + 1, depth + 1); }
      cracks[stage].push(path);
    }
    [0.2, 3.3].forEach(function (an) { walk(ip[0], ip[1], an, 8, 0, 0); });
    [1.2, 2.3, 4.6].forEach(function (an) { walk(ip[0], ip[1], an, 6, 1, 0); });
    [-0.5, 2.8, 5.4, 1.7].forEach(function (an) { walk(ip[0] + Math.cos(an) * 6, ip[1] + Math.sin(an) * 4, an, 5, 2, 1); });
    var seeds = [], X0 = 40, Y0 = 0, W = 240, H = 90;
    for (var s2 = 0; s2 < 26; s2++) { var near = s2 < 10; seeds.push([near ? ip[0] + (hash(s2, 41) - .5) * 50 : X0 + hash(s2, 42) * W, near ? ip[1] + (hash(s2, 43) - .5) * 28 : Y0 + hash(s2, 44) * H]); }
    var dG = sg.getImageData(X0, Y0, W, H).data, dT = stc.getImageData(X0, Y0, W, H).data, cells = seeds.map(function () { return { x0: 1e9, y0: 1e9, x1: -1, y1: -1, px: [] }; });
    for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) {
      var kk = (yy * W + xx) * 4; if (dG[kk + 3] < 10 && dT[kk + 3] < 10) continue;
      var best = 0, bd = 1e9; for (var s3 = 0; s3 < seeds.length; s3++) { var ddx = X0 + xx - seeds[s3][0], ddy = (Y0 + yy - seeds[s3][1]) * 1.3, dd = ddx * ddx + ddy * ddy; if (dd < bd) { bd = dd; best = s3; } }
      var cl = cells[best]; cl.px.push(xx, yy); if (xx < cl.x0) cl.x0 = xx; if (yy < cl.y0) cl.y0 = yy; if (xx > cl.x1) cl.x1 = xx; if (yy > cl.y1) cl.y1 = yy;
    }
    var shards = [];
    cells.forEach(function (cl, ci) {
      if (cl.x1 < 0) return; var w2 = cl.x1 - cl.x0 + 1, h2 = cl.y1 - cl.y0 + 1, cg = K.mk(w2, h2), ct = K.mk(w2, h2);
      var ig = cg.getContext('2d').createImageData(w2, h2), it = ct.getContext('2d').createImageData(w2, h2);
      for (var p = 0; p < cl.px.length; p += 2) { var a = cl.px[p], b = cl.px[p + 1], k2 = (b * W + a) * 4, k3 = ((b - cl.y0) * w2 + (a - cl.x0)) * 4; for (var ch = 0; ch < 4; ch++) { ig.data[k3 + ch] = dG[k2 + ch]; it.data[k3 + ch] = dT[k2 + ch]; } }
      cg.getContext('2d').putImageData(ig, 0, 0); ct.getContext('2d').putImageData(it, 0, 0);
      var hx = X0 + cl.x0, hy = Y0 + cl.y0, cx = hx + w2 / 2, cy = hy + h2 / 2, ang = Math.atan2(cy - ip[1], cx - ip[0]), near2 = Math.hypot(cx - ip[0], cy - ip[1]) < 22;
      shards.push({ g: cg, t: ct, hx: hx, hy: hy, w: w2, h: h2, cx: cx, cy: cy, vx: Math.cos(ang) * (0.08 + hash(ci, 5) * 0.15) * (near2 ? 1.4 : 1), vy: Math.sin(ang) * 0.09 - 0.05 - hash(ci, 6) * 0.07, sil: K.tint(cg, '#FFF4DA'), d: Math.hypot(cx - ip[0], cy - ip[1]) });
    });
    B.box = bx; B.ip = ip; B.cracks = cracks; B.shards = shards; B.snapT = snapT;
    var se = K.mk(AW, AH), sx3 = se.getContext('2d'); drawCracks(sx3, 3, ['#E8FFF9', '#0E8C8A']); sx3.globalCompositeOperation = 'destination-in'; sx3.drawImage(snapT, 0, 0); B.seams = se;
  }
  function drawCracks(c, upto, cols, dx, dy, hot) {
    /* a crack = a 3 px dark seam with a 1 px core; the newest stage's core flashes bright (hot) */
    dx = dx || 0; dy = dy || 0;
    for (var s = 0; s < upto; s++) B.cracks[s].forEach(function (p) { for (var i = 1; i < p.length; i++) K.line(c, p[i - 1][0] - 1 + dx, p[i - 1][1] - 1 + dy, p[i][0] - 1 + dx, p[i][1] - 1 + dy, cols[1], 3); });
    for (s = 0; s < upto; s++) B.cracks[s].forEach(function (p) { for (var i = 1; i < p.length; i++) K.line(c, p[i - 1][0] + dx, p[i - 1][1] + dy, p[i][0] + dx, p[i][1] + dy, hot && s === upto - 1 ? '#FFFFFF' : cols[0], 1); });
  }

  /* ------------------------------------------------------------------ the pose */
  function causeAt(t) { var cur = null, nxt = null; for (var i = 0; i < CAUSES.length; i++) { if (CAUSES[i].h <= t) cur = CAUSES[i]; else if (!nxt) nxt = CAUSES[i]; } return { cur: cur, nxt: nxt }; }
  var LEAP = [0, 4, 5, 6, 8, 10];
  function stagOf(lv) { return lv >= 5 ? 90 : 60; }
  function popEnv(d, lv, nd, stg) {
    var A = LEAP[lv], air = 190 + 230 + (stg || 55) * (nd - 1), e = { dy: 0, sx: 1, sy: 1, dx: 0, flash: false };
    if (d < -90) return e;
    if (d < 0) { var u0 = (d + 90) / 90; e.sy = 1 - 0.06 * u0; e.sx = 1 + 0.03 * u0; return e; }
    if (d < 60) { e.sy = 0.8; e.sx = 1.12; e.flash = true; return e; }
    if (d < 190) { var u = eOut((d - 60) / 130); e.dy = -A * u; e.sy = lerp(1.16, 1.04, u); e.sx = lerp(0.9, 0.98, u); return e; }
    if (d < air) { e.dy = -A; var k = Math.floor(d / 33); e.dx = (k % 2 ? 1 : -1); e.dy += (k % 3 === 0 ? -1 : 0); return e; }
    if (d < air + 130) { var u2 = eIn((d - air) / 130); e.dy = -A * (1 - u2); e.sy = lerp(1, 1.08, u2); e.sx = lerp(1, 0.96, u2); return e; }
    if (d < air + 200) { e.sy = 0.86; e.sx = 1.08; e.land = true; return e; }
    if (d < air + 380) { var u3 = (d - air - 200) / 180; e.dy = -R(Math.sin(u3 * Math.PI) * A * 0.2); return e; }
    return e;
  }
  function landTime(k) { return k.h + 190 + 230 + 55 * (fmt(k.v).replace(/\D/g, '').length - 1) + 130; }

  function pose(t) {
    if (t < T.enter0) return null;
    var P = { val: 1, L: LAY[1], st: ST.luck, lst: ST.luck, ck: 'luck' };
    var cc = causeAt(t), cur = cc.cur, nxt = cc.nxt;
    P.val = cur ? cur.v : 1;
    var lv = level(P.val), L = LAY[lv];
    /* the level changes at the apex of the pop that earned it (old number until the reels move) */
    if (cur) { var pl = level(cur.prev), u = seg(t, cur.h + 150, cur.h + 460); if (pl !== lv) L = mixLay(LAY[pl], LAY[lv], u < 1 ? eBack(u, 1.3) : 1); P.lvU = pl !== lv ? u : 1; P.prevLv = pl; }
    P.L = L; P.lv = lv;
    if (cur && t < cur.h + 1400) { P.old = cur.prev; P.r0 = cur.h + 190; P.stagger = stagOf(lv); P.lead = 230; }
    var stl = lv <= 1 ? ST.flash1 && ST.luck : lv === 2 ? ST.luckL2 : ST.luckL3;
    P.st = lv >= 3 ? ST.luckL3 : lv === 2 ? ST.luckL2 : ST.luck; P.lst = P.st; P.fst = lv >= 3 ? ST.flash : ST.flash1;
    /* level 2's plate grows in with the level; it leaves at level 3 (the number gets its own line instead) */
    P.plate = lv === 2 ? (P.prevLv === 1 ? eBack(clamp(P.lvU, 0, 1), 1.5) : 1) : (lv === 3 && P.prevLv === 2 ? 1 - seg(P.lvU, 0, 0.4) : 0);
    if (t < T.enter1 + 300) {
      if (t < T.enter1) P.dy = -40 * (1 - eIn(seg(t, T.enter0, T.enter1)));
      else if (t < T.enter1 + 70) { P.sy = 0.82; P.sx = 1.1; }
      else P.dy = -R(Math.sin(seg(t, T.enter1 + 70, T.enter1 + 300) * Math.PI) * 3);
    }
    var e = null;
    if (nxt && t > nxt.h - 90) e = popEnv(t - nxt.h, level(nxt.prev), fmt(nxt.v).replace(/\D/g, '').length, stagOf(level(nxt.v)));
    else if (cur && t < cur.h + 1400) e = popEnv(t - cur.h, level(cur.v), fmt(cur.v).replace(/\D/g, '').length, stagOf(level(cur.v)));
    if (e) { P.dy = (P.dy || 0) + R(e.dy); P.dx = e.dx; P.sx = e.sx; P.sy = e.sy; if (e.flash) { P.st = P.fst; P.lst = P.fst; } P.env = e; }
    var idle = !e || (cur && t > cur.h + 1300);
    if (lv >= 2) P.sway = (Math.floor(t / 250) % 2) ? 1 : 0;                         /* L2: clovers bob */
    if (lv >= 4) P.spin = Math.cos(t / 900 * Math.PI);
    if (lv === 4 && idle) { var hb = t % 800; if (hb < 120) { P.sx = 1.08; P.sy = 1.08; P.breath = 1; } }   /* L4: it BREATHES (8%) */
    if (lv >= 5 && idle) { P.glint = (t - 8000) % 1400; var hb5 = (t - 9400) % 1000; if (hb5 >= 0 && hb5 < 90) { P.sy = 0.92; P.sx = 1.05; P.thump = 1; } }  /* L5: HEAVY: it thumps the deck */
    /* dock */
    if (t >= T.dock0) {
      var du = eIO(seg(t, T.dock0, T.dock1)); P.L = mixLay(LAY[5], LAY.dock, du); P.glint = null; P.spin = Math.cos(t / 1200 * Math.PI); P.thump = 0; P.sx = P.sy = 1;
      if (t > T.dock1) {
        STEPS.forEach(function (s) {
          if (t >= s.c && t < s.s) { var ph = (t - s.c) % 220; if (ph < 50) { P.sy = 0.9; P.sx = 1.06; } }
          var d2 = t - s.s - 60; if (d2 >= 0 && d2 < 320) { P.dy = -R(Math.sin(d2 / 320 * Math.PI) * 5); if (d2 < 60) P.st = P.fst; }
        });
        if (t >= LEG.s + 40 && t < MY.c + 500) { P.st = ST.luckGold; P.lst = ST.luckGold; P.ck = 'gold'; P.crown = true; }
        if (t >= MY.c + 500) { P.ck = 'wilt'; P.droop = seg(t, MY.c + 500, MY.c + 1200) > 0.5 ? 1 : 0; }
        if (t >= MY.s) { P.st = ST.luckRed; P.lst = ST.luckRed; P.ck = 'wilt'; P.droop = 1; P.shiver = 1; }
        /* the ignition: a FULL pop (squash, leap, flare 2x its width) */
        var di = t - IGNITE; if (di >= -80 && di < 520) { var ei = popEnv(di, 5, 6); P.dy = (P.dy || 0) + R(ei.dy * 0.8); P.sx = ei.sx; P.sy = ei.sy; if (ei.flash) { P.st = ST.flash; } }
      }
    }
    /* THE STRAIN (the final charge; identical for both outcomes): the REAL number, shaking harder, heating, fire rising */
    var strain = 0;
    if (t >= T.fin) {
      strain = seg(t, T.fin, T.RES);
      if (t < T.RES || OUT === 'cal') {
        var kq = Math.floor(t / 33), amp = 1 + Math.floor(strain * 2.2);
        P.dx = (kq % 2 ? 1 : -1) * amp; P.dy = (P.dy || 0) + (hash(kq, 4) < .4 ? -1 : 0) * amp;
        var hf = Math.floor(t / (strain > 0.6 ? 66 : 133)) % 2; P.hot = HOT[strain > 0.25 ? hf : 0]; P.lst = RED1;
        var sq = Math.floor(t / 100) % 2; P.sx = 1 + (strain > 0.5 ? 0.04 * sq : 0); P.sy = 1 - (strain > 0.5 ? 0.03 * sq : 0);
        P.shiver = 0;
      }
    }
    P.strain = strain;
    if (P.shiver) { var kk = Math.floor(t / 66); P.dx = (P.dx || 0) + (hash(kk, 3) < .5 ? -1 : 1) * (hash(kk, 5) < 0.5 ? 1 : 0); }
    /* RESOLVE */
    if (t >= T.RES && OUT === 'cal') {
      /* the world freezes; the counter LEAPS to centre (an arc), swells to break size, hangs, cracks */
      var lu = seg(t, T.leap0, T.leap1), eu = eOut(lu);
      P.L = mixLay(LAY.dock, LAY.brk, eu); P.dy = (P.dy || 0) - R(Math.sin(lu * Math.PI) * 18);
      if (t < T.leap0 + 50) { P.sy = 0.8; P.sx = 1.12; }
      if (t >= T.leap1 && t < T.leap1 + 70) { P.sy = 0.86; P.sx = 1.08; }
      [T.cr1, T.cr2, T.cr3].forEach(function (cr, i) { var dd = t - cr; if (dd >= 0 && dd < 67) { P.dx = (P.dx || 0) + (i % 2 ? 3 : -3); P.dy = (P.dy || 0) - 2; P.hot = HOT[1]; } });
      P.cal = 1;
    }
    if (t >= T.RES && OUT === 'stay') {
      /* the exhale: the strain lets go, the heat leaves, a small settle; MYTHICAL stays; the number never changed */
      var xu = seg(t, T.RES, T.RES + 500);
      if (t < T.RES + 70) { P.sy = 0.88; P.sx = 1.06; }
      else if (t < T.RES + 380) P.dy = (P.dy || 0) + R(Math.sin(seg(t, T.RES + 70, T.RES + 380) * Math.PI) * 2);
      P.st = xu < 0.5 ? HOT[0] : ST.luckRed; P.lst = ST.luckRed; P.exhale = xu;
    }
    return P;
  }

  /* ------------------------------------------------------------------ the cause tag */
  function tagPath(k) {
    var src = k.src === 'arm' ? [CH.x - 30, CH.y - 70] : [CH.x, CH.y - 64];
    var P0 = pose(k.h - 100) || { L: LAY[1] }, g = geom(P0.L, fmt(k.prev), 1); return { src: src, dst: [g.nx + g.n.w / 2, g.ny] };
  }
  function drawTag(c, t, k, i) {
    if (t < k.c || t > k.h + 20) return; var pth = tagPath(k), d = t - k.c, fly = k.h - k.c - 380, st = ST[k.st] || ST.cream;
    var x, y, F = 18, lab = 1;
    if (d < 160) { var sc = d < 50 ? 0.5 : d < 100 ? 1.35 : d < 130 ? 1.12 : 1; F = R(18 * sc); x = pth.src[0]; y = pth.src[1] - 2 * eOut(d / 160); lab = d > 60 ? 1 : 0; }
    else if (d < 380) { x = pth.src[0]; y = pth.src[1] - 2 - 3 * eOut((d - 160) / 220); }
    else {
      var u = eIn(clamp((d - 380) / fly, 0, 1)), p0 = [pth.src[0], pth.src[1] - 5], p3 = pth.dst, p1 = [p0[0] + (i % 2 ? 50 : -50), p0[1] - 20], p2 = [p3[0] + (i % 2 ? 40 : -40), p3[1] + 30];
      var p = K.bez(p0, p1, p2, p3, u); x = p[0]; y = p[1]; F = R(lerp(18, 10, u)); lab = 0;
      for (var j = 1; j <= 6; j++) { var uu = clamp(u - j * 0.035, 0, 1), pp = K.bez(p0, p1, p2, p3, uu); K.px(c, pp[0], pp[1], j < 3 ? 2 : 1, j < 3 ? '#FFF4DA' : k.st === 'ice' ? '#9ED8FF' : G.a); }
    }
    K.text(c, k.tag, F, st, x, y, 'c');
    if (lab) K.text(c, k.label, 9, ST.word('#FFF4DA'), x, y + 13, 'c');
    if (d >= 50 && d < 400) K.burst(c, t, k.c + 50, pth.src[0], pth.src[1], 10, i * 13 + 1, { sp: 0.07, life: 380, s: 1, cols: k.st === 'ice' ? ['#F4FBFF', '#9ED8FF', '#FFF4DA'] : ['#FFF4DA', '#F2D9A8', G.a] });
  }

  /* ------------------------------------------------------------------ the luck stream (the CAUSE of each upgrade) */
  function stream(c, t, from, to, s0, s1, thick, hot, grey) {
    if (t < s0 || t > s1 + 260) return;
    var p0 = from, p3 = to, p1 = [p0[0] + 40, p0[1] + 50], p2 = [p3[0] - 70, p3[1] - 30];
    var head = clamp((t - s0) / 380, 0, 1), tail = clamp((t - s1) / 260, 0, 1), n = R(50 + 90 * thick), lanes = 2 + R(thick * 2);
    var nx = -(p2[1] - p1[1]), ny = (p2[0] - p1[0]), nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    for (var i = 0; i < n; i++) {
      var sp = 0.0022 + hash(i, 2) * 0.0012, u = ((t - s0) * sp + hash(i, 1)) % 1; if (u > head || u < tail) continue;
      var p = K.bez(p0, p1, p2, p3, u), ln = (i % lanes) - (lanes - 1) / 2, wob = Math.sin(u * 14 + i + t / 120) * (0.5 + thick * 1.2);
      var X = p[0] + nx * (ln * 2 + wob), Y = p[1] + ny * (ln * 2 + wob), s = hash(i, 7) < 0.35 ? 2 : 1;
      var col = grey ? (hash(i, 8) < 0.5 ? '#8c8590' : '#5c5766') : hot ? (hash(i, 8) < 0.5 ? '#FF6B8E' : hash(i, 8) < 0.75 ? G.hi : G.a) : (hash(i, 8) < 0.3 ? G.hi : hash(i, 8) < 0.7 ? G.a : G.b);
      if (!grey && hash(i, 9) < 0.08) K.plus(c, X, Y, 1, col, '#FFFBEA'); else K.px(c, X, Y, s, col);
    }
    if (grey) return;
    if (head < 1) { var hp = K.bez(p0, p1, p2, p3, head); K.plus(c, hp[0], hp[1], 3, G.hi, '#FFFBEA'); K.px(c, hp[0], hp[1], 2, G.a); }
    if (head >= 1 && tail <= 0) { var pul = Math.floor(t / 70) % 3; c.fillStyle = pul ? G.a : G.hi; c.fillRect(R(to[0]) - 2 - pul, R(to[1]), 5 + pul * 2, 1); c.fillRect(R(to[0]), R(to[1]) - 2 - pul, 1, 5 + pul * 2); }
    if (head >= 1 && tail <= 0) K.burst(c, t, q(t, 140), to[0], to[1], 6, q(t, 140) / 140, { sp: 0.05, life: 260, g: 0.0001, s: 1 });
  }

  function bolt(c, t, t0, seed, w) {
    var age = t - t0; if (age < 0 || age > 210) return; var pts = [], x = CH.x + (hash(seed, 1) - 0.5) * 30, y = -4;
    while (y < CH.y - 50) { pts.push([x, y]); y += 9 + hash(seed, y) * 9; x += (hash(seed, y + 3) - 0.5) * 22; x = lerp(x, CH.x, 0.18); }
    pts.push([CH.x, CH.y - 44]);
    var ww = age < 70 ? w : 1, cols = age < 140 ? ['#0A1226', '#9ED8FF', '#F4FBFF'] : ['#0A1226', '#3A6EA8', '#9ED8FF'];
    for (var pass = 0; pass < 3; pass++) for (var i = 1; i < pts.length; i++) { var o = pass === 0 ? ww + 2 : pass === 1 ? ww + 1 : ww; K.line(c, pts[i - 1][0] - (o >> 1), pts[i - 1][1], pts[i][0] - (o >> 1), pts[i][1], cols[pass], o); }
  }
  function circ(c, x, y, r) { for (var yy = -r; yy <= r; yy++) { var w = R(Math.sqrt(r * r - yy * yy)); c.fillRect(x - w, y + yy, w * 2, 1); } }

  /* ------------------------------------------------------------------ DRAW */
  window.PIECE = {
    dur: T.end,
    init: function (S) {
      var W = '../../revealkit-art/world/', load = function (n, f) { var im = new Image(); im.src = f; IM[n] = im; };
      load('blood_sky', W + 'blood_sky.png'); load('blood_deck', W + 'blood_deck.png'); load('moon', W + 'blood_moon_48.png');
      load('golden_sky', W + 'golden_sky.png'); load('golden_deck', W + 'golden_deck.png');
      load('m-base', W + 'maelstrom_base.png'); for (var r = 0; r < 4; r++) load('m-ring' + r, W + 'maelstrom_ring' + r + '.png');
      load('arm', '../../revealkit-art/creatures/kraken_arm.png');
      ['sky', 'ship', 'deck', 'us'].forEach(function (n) { IM['deck-' + n] = S.img('deck-' + n); });
      window.PIECEAPI_READY = false;
      var all = Object.keys(IM).map(function (k) { return IM[k]; }).filter(function (im) { return !im.complete; });
      Promise.all(all.map(function (im) { return new Promise(function (res) { im.onload = im.onerror = res; }); })).then(function () { bake(); window.PIECEAPI_READY = true; });
    },
    draw: function (ctx, t, S) {
      var c = S.shot(4);
      c.fillStyle = '#000'; c.fillRect(0, 0, AW, AH);
      if (!B) { S.present(ctx, 4); return; }
      var P = pose(t);
      if (OUT === 'cal' && t >= T.black) { if (t < T.eye0) black(c, t); else calamity(c, t); }
      else world(c, t, S, P);
      if (t >= T.fade0) { var f = seg(t, T.fade0, T.end - 100); c.fillStyle = K.hexA('#000000', f < .2 ? 0 : f < .4 ? .2 : f < .6 ? .45 : f < .8 ? .7 : 1); c.fillRect(0, 0, AW, AH); }
      S.present(ctx, 4);
    }
  };
  /* hold the filmer until our own images are baked */
  var _ready = setInterval(function () { if (window.PIECEAPI && !window.PIECEAPI._b12) { var r0 = window.PIECEAPI.ready; window.PIECEAPI.ready = function () { return r0() && window.PIECEAPI_READY === true; }; window.PIECEAPI._b12 = 1; clearInterval(_ready); } }, 5);

  function world(c, t, S, P) {
    var frozen = OUT === 'cal' && t >= T.RES, tw = frozen ? T.RES : t;    /* tw: the world's clock (it stops at the freeze) */
    var drainU = frozen ? seg(t, T.drain, T.drain + 140) : 0;
    /* world shake */
    var wx = 0, wy = 0;
    if (!frozen) {
      STRIKES.forEach(function (s, i) { var d = t - s; if (d >= 0 && d < 200) { var k = Math.floor(d / 33); wy = (k % 2 ? 1 : -1) * (i > 1 ? 2 : 1); } });
      STEPS.forEach(function (s, i) { var d = t - s.s; if (d >= 0 && d < 160 + i * 40) { var k = Math.floor(d / 33); wx = (k % 2 ? 1 : -1) * (i >= 3 ? 2 : i >= 2 ? 1 : 0); wy = (k % 3 ? 0 : -1) * (i >= 3 ? 1 : 0); } });
      if (P && P.thump) wy = 1;
      if (P && P.env && P.env.land && P.lv >= 5) wy = 2;
      if (t >= T.fin && t < T.RES) { var k4 = Math.floor(t / 33), sa = R(2 * seg(t, T.fin, T.RES)); wx = (k4 % 2 ? 1 : -1) * sa; }
    }
    c.save(); c.translate(wx, wy);
    var myth = tw >= MY.s, gold = tw >= LEG.s && tw < MY.c;
    if (frozen && drainU >= 1) c.drawImage(B.grey, 0, 0);
    else if (myth) {
      layer(c, img('blood_sky')); var mr = img('moon'); if (mr && mr.width) c.drawImage(mr, 236, -14 + R(2 * Math.sin(t / 900)));
      layer(c, img('blood_deck'));
      if (frozen) { c.globalAlpha = 0.5; c.drawImage(B.grey, 0, 0); c.globalAlpha = 1; }
    } else {
      /* LEGENDARY's gold arrives as a hard wipe down from the top */
      var gw = gold ? R(AH * eOut(seg(tw, LEG.s, LEG.s + 200))) : 0;
      layer(c, img('deck-sky'));
      var arm = img('arm');
      if (arm && arm.width && t > T.arm0 && t < T.arm3) {
        var up = t < T.arm1 ? eOut(seg(t, T.arm0, T.arm1)) : t < T.arm2 ? 1 : 1 - eIn(seg(t, T.arm2, T.arm3));
        var fr = up < 0.45 ? 0 : up < 0.8 ? 1 : 2, tap = t > T.tap - 120 && t < T.tap + 150 ? R(Math.sin(seg(t, T.tap - 120, T.tap + 150) * Math.PI) * 6) : 0;
        c.drawImage(arm, fr * 136, 0, 136, 320, 14 + tap, R(lerp(190, -40, up)) + tap, 136, 320);
      }
      layer(c, img('deck-ship')); layer(c, img('deck-deck')); layer(c, img('deck-us'));
      if (gw > 0) { c.save(); c.beginPath(); c.rect(0, 0, AW, gw); c.clip(); layer(c, img('golden_sky')); layer(c, img('golden_deck'));
        for (var gr = 0; gr < 5; gr++) { var rx = 40 + gr * 55 + R(Math.sin(t / 700 + gr) * 3); c.fillStyle = K.hexA('#FFE89A', 0.10); for (var ry = 0; ry < 170; ry += 1) c.fillRect(rx + R(ry * 0.3), ry, 5 + gr, 1); }
        c.restore(); if (gw < AH) { c.fillStyle = '#FFF6C8'; c.fillRect(0, gw - 1, AW, 1); } }
      /* the gold drains before MYTHICAL */
      var dr = seg(tw, MY.c, MY.c + 700); if (dr > 0) { c.fillStyle = K.hexA('#1a1820', 0.55 * dr); c.fillRect(0, 0, AW, AH); }
      var storm = seg(t, T.storm0, T.storm1) * (1 - seg(t, T.clear0, T.clear1));
      if (storm > 0) { c.fillStyle = K.hexA('#0A1030', 0.45 * storm); c.fillRect(0, 0, AW, AH);
        for (var i = 0; i < 30 * storm; i++) { var y = (hash(i, 1) * 150 + 4) | 0, x = ((hash(i, 2) * 500 + t * (0.12 + hash(i, 3) * 0.15)) % 380) - 30; c.fillStyle = K.hexA('#9ED8FF', 0.4); c.fillRect(R(x), y, 5 + R(hash(i, 4) * 8), 1); } }
    }
    /* the MYTHICAL wipe: red comes in hard from below at the snap */
    if (!myth && tw >= MY.s - 120) { var rw = R(AH * eIn(seg(tw, MY.s - 120, MY.s))); c.save(); c.beginPath(); c.rect(0, AH - rw, AW, rw); c.clip(); layer(c, img('blood_sky')); layer(c, img('blood_deck')); c.restore(); }
    /* MYTHICAL rain (it hangs in the freeze, drained) */
    if (myth) for (var j = 0; j < 46; j++) { var ry2 = ((hash(j, 5) * 190 + tw * 0.25) % 200) - 10, rx2 = (hash(j, 6) * 360 - (ry2 * 0.3)) | 0; c.fillStyle = frozen && drainU >= 1 ? '#736d7d' : K.hexA('#FF8FAA', 0.45); c.fillRect(rx2, R(ry2), 1, 3); }
    /* the chest (always in colour; it is the subject) */
    var im = S.chest('r2d', chestRung(t)), hop = 0, landK = 0;
    if (t < T.land) hop = -R(200 * (1 - eIn(seg(t, 0, T.land))));
    else if (t < T.land + 80) landK = 1;
    STEPS.forEach(function (s) { var d = t - s.s; if (d >= 0 && d < 260) hop = -R(Math.sin(d / 260 * Math.PI) * 6); if (t >= s.c && t < s.s) hop += (Math.floor(t / 50) % 2 ? 1 : 0); });
    if (t >= T.fin && !frozen && (t < T.RES || OUT === 'cal')) hop += (Math.floor(t / 33) % 2 ? -1 : 1) * R(1 + 1.4 * seg(t, T.fin, T.RES));
    if (OUT === 'stay' && t >= T.RES && t < T.RES + 300) hop += R(Math.sin(seg(t, T.RES, T.RES + 300) * Math.PI) * 2);
    if (im && im.width) { var w = im.width, h = im.height; if (landK) c.drawImage(im, R(CH.x - w * 0.56), CH.y - R(h * 0.85), R(w * 1.12), R(h * 0.85)); else c.drawImage(im, R(CH.x - w / 2), CH.y - h + hop); }
    if (t > STRIKES[2] + 200 && t < T.RES) { var ka = Math.floor(t / 83); for (var z = 0; z < 4; z++) { if (hash(ka, z) < 0.5) continue; var zx = CH.x - 26 + hash(ka, z + 9) * 52, zy = CH.y - 50 + hash(ka, z + 19) * 40; K.line(c, zx, zy, zx + 3, zy - 3, '#9ED8FF'); K.line(c, zx + 3, zy - 3, zx + 1, zy - 6, '#F4FBFF'); } }
    if (t >= T.land && t < T.land + 400) K.burst(c, t, T.land, CH.x, CH.y - 1, 14, 5, { sp: 0.06, a0: Math.PI, spread: Math.PI, s: 1, cols: ['#C8A880', '#A08060', '#FFF4DA'], g: 0.0002, life: 400 });
    STRIKES.forEach(function (s, i) { bolt(c, t, s, 31 + i * 7, 1 + i); var d = t - s; if (d >= 0 && d < 150) { c.fillStyle = K.hexA('#9ED8FF', 0.12 * (1 - d / 150)); c.fillRect(0, 0, AW, AH); } K.burst(c, t, s, CH.x, CH.y - 40, 14 + i * 5, 90 + i, { sp: 0.09, s: 1, cols: ['#F4FBFF', '#9ED8FF', '#3A6EA8'], life: 420 }); });
    /* tier snaps: a ring + the word under the counter? no: the word sits ON the chest's plinth line, below it */
    STEPS.forEach(function (s, i) {
      K.ring(c, t, s.s, CH.x, CH.y - 30, 14, 50 + i * 12, 380 + i * 40, s.col, 1, 0.8, 14 + i * 3);
      K.burst(c, t, s.s, CH.x, CH.y - 34, 14 + i * 5, 200 + i, { sp: 0.08 + i * 0.012, s: 1, cols: [s.col, '#FFF4DA', s.col], life: 480 });
    });
    /* the stream: every charge, from the counter's belly into the lock */
    if (P && t > T.dock1) {
      var g = geom(P.L, FSTR, 1), from = [g.nx + g.n.w * 0.5, g.ny + R(P.L.F * 0.35)], to = lockPt(t);
      if (!frozen) {
        STEPS.forEach(function (s, i) { stream(c, t, from, to, s.c, s.s - 40, 0.45 + i * 0.15, i === 4 && t > s.c + 700); });
        var fEnd = OUT === 'stay' ? T.RES : T.RES + 400;   /* never earlier than RES: a tail that fades before the resolve would be a tell */
        stream(c, t, from, to, T.fin, fEnd, 1.3 + seg(t, T.fin, T.RES), true);
      } else stream(c, T.RES, [LAY.dock.cx, LAY.dock.ny + 10], lockPt(T.RES), T.fin, T.RES + 400, 2.3, true, drainU >= 1);
    }
    c.restore();
    /* the tier word (screen-fixed, below the chest's feet) */
    STEPS.forEach(function (s, i) { var nx = STEPS[i + 1], end = nx ? nx.c + 200 : T.fin; if (t >= s.s && t < end) { var d = t - s.s, sc = d < 40 ? 1.5 : d < 80 ? 1.2 : 1; if (t < end - 100 || Math.floor(t / 50) % 2) K.text(c, s.name, R(15 * sc), ST.word(s.col, 1), CH.x + 70, CH.y - 6, 'c'); } });
    if (OUT === 'stay' && t >= T.RES) { var d3 = t - T.RES - 600; if (d3 >= 0 && (d3 > 200 || Math.floor(d3 / 50) % 2)) K.text(c, 'MYTHICAL', 15, ST.word(MY.col, 1), CH.x + 70, CH.y - 6, 'c'); }
    /* the counter */
    for (var ci = 0; ci < CAUSES.length; ci++) drawTag(c, t, CAUSES[ci], ci);
    if (P && !(OUT === 'cal' && t >= T.shat)) counterLayer(c, t, P, frozen);
    if (OUT === 'cal' && t >= T.shat) { c.fillStyle = K.hexA('#12020A', t < T.shat + 67 ? 0.75 : 0.6); c.fillRect(0, 0, AW, AH); shards(c, t); }
  }

  function counterLayer(c, t, P, frozen) {
    var lv = P.lv, docked = t >= T.dock0, g0 = geom(P.L, fmt(P.val), 1), cxp = P.L.cx + (P.dx || 0), cyp = g0.ny + (P.dy || 0);
    /* LEVEL 4+ (before the dock): green rays behind the number, turning */
    if (!docked && lv >= 4) {
      var rayU = P.prevLv === 3 ? seg(P.lvU, 0, 1) : 1, nR = lv >= 5 ? 16 : 12, len = R((lv >= 5 ? 95 : 70) * eOut(rayU)), rot = t / 2600;
      for (var r = 0; r < nR; r++) { var an = rot + r / nR * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an) * 0.62;
        K.line(c, cxp + ca * 18, cyp + sa * 18, cxp + ca * len, cyp + sa * len, r % 2 ? '#2A8A3C' : '#3FB24E', r % 2 ? 2 : 3); }
    }
    /* the fire (from the ignition; it grows through the strain; it freezes with the world only if... no: the counter is the one thing alive) */
    var g2 = geom(P.L, fmt(P.val), P.sx || 1), fi = t >= IGNITE ? (t < IGNITE + 160 ? 1.6 : 1) * (1 + 0.8 * (P.strain || 0)) : 0;
    if (P.exhale != null) fi *= 1 - P.exhale * 0.85;
    if (fi > 0) { var fx0 = g2.nx + (P.dx || 0) + 1, fx1 = g2.nx + g2.n.w + (P.dx || 0) - 1, fy = R(g2.ny - P.L.F * 0.12 + (P.dy || 0));
      var pal = P.strain > 0.5 && t < T.RES + 2000 ? ['#1A0610', '#2A8A3C', '#72E05E', '#E2FFB0', '#FFFBEA'] : null;
      fire(c, t, fx0, fx1, fy, Math.min(P.L.F * 0.8, 26), fi, 3, pal); }
    var box = drawCounter(c, t, P);
    if (t >= IGNITE && t < IGNITE + 500) { K.burst(c, t, IGNITE + 60, box.cx, box.y0, 30, 77, { sp: 0.16, s: 1, cols: [G.hi, G.a, '#FFFBEA'], life: 460, g: -0.00005, ay: 0.6 }); K.ring(c, t, IGNITE + 60, box.cx, box.cy, 10, R((box.x1 - box.x0) * 1.0), 420, G.hi, 1, 0.5, 20); }
    /* steam on the exhale (stay) */
    if (P.exhale != null && P.exhale < 1) for (var sp = 0; sp < 10; sp++) { var su = P.exhale, sx = box.x0 + hash(sp, 61) * (box.x1 - box.x0), sy = box.y0 - 4 - su * (12 + hash(sp, 62) * 14); K.px(c, sx + Math.sin(su * 5 + sp) * 2, sy, su < 0.5 ? 2 : 1, su < 0.5 ? '#B8B0C0' : '#5c5766'); }
    /* pop sparks; level rings */
    CAUSES.forEach(function (k, i) { var l = level(k.v); K.burst(c, t, k.h + 190, box.cx, box.cy, [0, 8, 12, 18, 26, 40][l], 300 + i, { sp: 0.05 + l * 0.025, s: l >= 4 ? 2 : 1, life: 500 + l * 80 }); if (l >= 4) K.ring(c, t, k.h + 190, box.cx, box.cy, 16, 70 + l * 16, 520, l >= 5 ? '#E2FFB0' : '#B4F57A', 1, 0.55, 22); });
    if (t >= T.enter1 && t < T.enter1 + 300) K.burst(c, t, T.enter1, box.cx, box.y1 + 2, 10, 2, { sp: 0.05, a0: Math.PI, spread: Math.PI, s: 1, life: 300 });
    /* LEVEL 3: it overflows: luck drips from the number */
    if (!docked && lv === 3) for (var di2 = 0; di2 < 6; di2++) { var life = 900, ph = ((t + hash(di2, 1) * life) % life) / life, ex = box.x0 + hash(di2, Math.floor((t + hash(di2, 1) * life) / life)) * (box.x1 - box.x0); K.px(c, ex, box.y1 + 2 + ph * 16, ph < .5 ? 2 : 1, ph < .4 ? G.hi : G.b); }
    /* LEVEL 5: clover rain from the number onto the deck */
    if (!docked && lv >= 5 && P.lvU >= 0.3) for (var cr = 0; cr < 9; cr++) { var lf = 1300, ph2 = ((t + hash(cr, 11) * lf) % lf) / lf, cyc = Math.floor((t + hash(cr, 11) * lf) / lf), ex2 = box.x0 - 10 + hash(cr, cyc + 3) * (box.x1 - box.x0 + 20);
      K.drawClover(c, ex2 + Math.sin(ph2 * 6 + cr) * 4, box.y1 + 6 + ph2 * (CH.y - box.y1 - 6), 7, 'luck', Math.cos(t / 160 + cr)); }
    if (P.crown) for (var cw = 0; cw < 5; cw++) { var an2 = t / 600 + cw * 1.2566; K.plus(c, box.cx + Math.cos(an2) * (box.x1 - box.x0) * 0.6, box.y0 - 10 + Math.sin(an2) * 3, (Math.floor(t / 120) + cw) % 3 ? 1 : 2, '#FFD23C', '#FFF6C8'); }
    /* cracks (only after the resolve, in the CAL branch: a crack before it would be a promise) */
    if (P.cal && t >= T.cr1) { var stg = t >= T.cr3 ? 3 : t >= T.cr2 ? 2 : 1, ox = R(P.dx || 0), oy = R(P.dy || 0); var crT = [T.cr1, T.cr2, T.cr3][stg - 1]; drawCracks(c, stg, ['#FFF4DA', '#07060E'], ox, oy, t - crT < 67);
      [T.cr1, T.cr2, T.cr3].forEach(function (cr2, i) { K.burst(c, t, cr2, B.ip[0], B.ip[1], 8 + 4 * i, 500 + i, { sp: 0.07, s: 1, life: 260, cols: ['#FFFBEA', '#07060E', '#B4F57A'] }); }); }
    if (P.cal && t >= T.leap1 && t < T.leap1 + 400) K.ring(c, t, T.leap1, box.cx, box.cy, 20, 150, 400, '#FFFBEA', 1, 0.5, 24);
  }

  function shards(c, t) {
    var d = t - T.shat, dim = t < T.black ? 1 : 1 - seg(t, T.black, T.shardsGone); if (dim <= 0) return;
    B.shards.forEach(function (s) { var x = s.hx + s.vx * d, y = s.hy + s.vy * d + 0.00045 * d * d; c.globalAlpha = dim > 0.66 ? 1 : dim > 0.33 ? 0.6 : 0.3; c.drawImage(d < 34 ? s.sil : s.g, R(x), R(y)); });
    c.globalAlpha = 1;
    if (d < 120) K.burst(c, t, T.shat, B.ip[0], B.ip[1], 40, 919, { sp: 0.16, life: 500, cols: ['#E2FFB0', '#FFFBEA', '#07060E', '#FF6B8E'] });
  }
  function black(c, t) {
    c.fillStyle = '#000'; c.fillRect(0, 0, AW, AH);
    if (t < T.shardsGone) shards(c, t);
    /* one sign of life in the black: a faint ember where the counter's heart broke, beating (every 600 ms, 1 frame) */
    var ip = B.ip;
    if (t >= T.shardsGone && t < T.pix && ((t - T.shardsGone) % 600) < 34) { c.fillStyle = '#1a1820'; c.fillRect(ip[0], ip[1], 1, 1); }
    if (t >= T.pix) {
      var lw = t < T.line ? 0 : R(lerp(0, 140, eOut(seg(t, T.line, T.eye0))));
      c.fillStyle = '#19D3C5'; c.fillRect(ip[0] - (lw >> 1), ip[1], 1 + lw, 1);
      if (t < T.line) { var arm = (Math.floor(t / 100) % 2) ? 4 : 3; c.fillStyle = '#0E8C8A'; c.fillRect(ip[0] - arm, ip[1], 1 + arm * 2, 1); c.fillRect(ip[0], ip[1] - arm, 1, 1 + arm * 2); c.fillStyle = '#E8FFF9'; c.fillRect(ip[0], ip[1], 1, 1); }
      else { c.fillStyle = '#E8FFF9'; c.fillRect(ip[0] - (lw >> 2), ip[1], lw >> 1, 1); }
    }
  }
  function calamity(c, t) {
    var ip = B.ip, mx = ip[0] - 320, my = ip[1] - 180;   /* the maelstrom's eye sits exactly where the counter's heart broke */
    var base = img('m-base'); if (base && base.width) c.drawImage(base, mx, my);
    var fps = [16, 10, 6, 4]; for (var r = 3; r >= 0; r--) { var im = img('m-ring' + r); if (!im || !im.width) continue; var f = Math.floor(t * fps[r] * 1.4 / 1000) % 12; c.drawImage(im, f * 640, 0, 640, 360, mx, my, 640, 360); }
    var o = eOut(seg(t, T.eye0, T.eye1));
    if (o < 1) { c.fillStyle = '#000'; for (var x = 0; x < AW; x++) { var dxn = (x - ip[0]) / 170, hh = R(o * 130 * Math.sqrt(Math.max(0, 1 - dxn * dxn)) + o * o * 30); c.fillRect(x, 0, 1, Math.max(0, ip[1] - hh)); c.fillRect(x, ip[1] + hh, 1, AH); } }
    if (t >= T.asm0 && t < T.slam) B.shards.forEach(function (s, i) {
      var st = T.asm0 + (s.d / 120) * 380 + hash(i, 3) * 100, u = seg(t, st, st + 420); if (u <= 0) return;
      var e = eOut(u), ang = (1 - e) * 5 + i, rad = (1 - e) * 24, x = lerp(ip[0], s.hx, e) + Math.cos(ang) * rad, y = lerp(ip[1], s.hy, e) + Math.sin(ang) * rad * 0.5;
      c.drawImage(s.t, R(x), R(y)); if (u >= 1 && t < st + 500) K.px(c, s.cx, s.cy, 1, '#E8FFF9');
    });
    if (t >= T.slam) {
      var d2 = t - T.slam, P = { L: LAY.brk, val: FINAL, st: CAL1, lst: CAL1, ck: 'teal', wave: T.slam + 80, waveA: 4, spin: Math.cos(t / 800 * Math.PI) };
      if (d2 < 60) { P.sy = 0.86; P.sx = 1.06; P.st = ST.flash1; }
      var box = drawCounter(c, t, P);
      if (t > T.slam + 820) { var sp2 = Math.floor((t - T.slam) / 120) % 5; c.globalAlpha = sp2 === 0 ? 1 : 0.75; c.drawImage(B.seams, 0, 0); c.globalAlpha = 1; }
      if (d2 < 500) { K.ring(c, t, T.slam, box.cx, box.cy, 16, 170, 500, '#E8FFF9', 2, 0.5, 26); K.ring(c, t, T.slam + 60, box.cx, box.cy, 10, 130, 460, '#19D3C5', 1, 0.5, 20); K.burst(c, t, T.slam, box.cx, box.cy, 44, 81, { sp: 0.15, cols: ['#E8FFF9', '#19D3C5', '#8FF5E8'], life: 600 }); }
      for (var j = 0; j < 8; j++) { var life = 800, ph = ((t + hash(j, 1) * life) % life) / life; K.px(c, box.x0 + hash(j, Math.floor((t + hash(j, 1) * life) / life)) * (box.x1 - box.x0), box.y1 + 2 + ph * 40, 1, ph < 0.5 ? '#E8FFF9' : '#19D3C5'); }
    }
  }
})();
