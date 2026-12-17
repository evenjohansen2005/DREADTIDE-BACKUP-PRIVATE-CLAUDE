/* a10 THE LUCK COUNTER (army round 1). The counter's whole life in one film:
   enters -> pops on every cause (the leap, the shake, the reels) and levels up by magnitude -> docks and FEEDS the chest
   with the luck stream at every charge -> gold at LEGENDARY -> catches green fire at MYTHICAL -> is dragged out, strains,
   rolls BACKWARDS, cracks and SHATTERS (its shards are the last things falling into the black) -> the black ->
   the eye opens on the maelstrom -> the sea gives the shards back as a teal, foam-seamed counter -> it pours its digits
   into the maelstrom's eye, one by one. Everything is drawn at 640x360 art px and blitted at 2x (one pixel size). */
(function () {
  'use strict';
  var K = window.K, R = K.R, a = K.a, A = K.A, ST = K.ST, G = K.G, clamp = K.clamp, lerp = K.lerp, hash = K.hash;
  function seg(t, p, q) { return clamp((t - p) / (q - p), 0, 1); }
  function eOut(u) { return 1 - Math.pow(1 - u, 3); }
  function eIn(u) { return u * u * u; }
  function eIO(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eBack(u, s) { s = s || 1.7; return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); }
  function fmt(v) { return 'x' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function q(t, ms) { return Math.floor(t / ms) * ms; }   /* time quantised to a drawing rate ("on twos/threes") */

  /* ------------------------------------------------------------------ THE TIMELINE (ms) */
  var T = {
    land: 350, enter0: 650, enter1: 1000,
    storm0: 3000, storm1: 3500, clear0: 9000, clear1: 9700,
    arm0: 7300, arm1: 7800, tap: 7950, arm2: 8250, arm3: 8800,
    dock0: 10400, dock1: 10950,
    brk0: 21000, drag1: 22000, spin0: 21650, back0: 22100, back1: 22300, cr1: 22300, cr2: 22450, cr3: 22600, shat: 22750,
    black: 22884, shardsGone: 23300, pix: 24550, line: 24850, eye0: 25050, eye1: 25400,
    calWord: 25650, asm0: 26100, slam: 26950, pour: 28750, fade0: 30800, end: 31400
  };
  var STRIKES = [3800, 5050, 6050];
  /* causes: c = the tag is born, h = it hits the counter. Values multiply honestly. */
  var CAUSES = [
    { c: 1500, h: 2250, m: 20, tag: 'x20', label: "KRAKEN'S CHEST", st: 'cream', src: 'chest' },
    { c: 3860, h: 4500, m: 3, tag: 'x3', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },
    { c: 5110, h: 5700, m: 6, tag: 'x6', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },
    { c: 6110, h: 6700, m: 12, tag: 'x12', label: 'THUNDERSTRUCK', st: 'ice', src: 'chest' },
    { c: 7980, h: 8750, m: 72, tag: 'x72', label: 'KRAKEN-KISSED', st: 'cream', src: 'arm' }
  ];
  (function () { var v = 1; CAUSES.forEach(function (k) { k.prev = v; v *= k.m; k.v = v; }); })();
  /* the climb: charge start (the stream flows), snap (the tier lands), the hold ends at the next charge */
  var STEPS = [
    { c: 11000, s: 11600, rung: 2, name: 'UNCOMMON', col: '#5CE06A' },
    { c: 12500, s: 13000, rung: 3, name: 'RARE', col: '#4AA0FF' },
    { c: 13900, s: 14500, rung: 4, name: 'EPIC', col: '#B060FF' },
    { c: 15500, s: 16300, rung: 5, name: 'LEGENDARY', col: '#FFD23C' },
    { c: 17900, s: 19300, rung: 6, name: 'MYTHICAL', col: '#FF2E63' }
  ];
  var IGNITE = 19520, FINAL = 311040, FSTR = fmt(FINAL);
  var CH = { x: 320, y: 296 };   /* chest bottom-centre (art px) */

  function level(v) { return v < 10 ? 1 : v < 100 ? 2 : v < 1000 ? 3 : v < 10000 ? 4 : 5; }
  /* layouts (art px). m: 0 = one line "LUCK x6", 1 = LUCK on top, the number on its own line */
  var LAY = {
    1: { m: 0, F: 28, lF: 26, ly: 36, ny: 36, cl: 16, cx: 320 },
    2: { m: 0, F: 34, lF: 28, ly: 38, ny: 38, cl: 18, cx: 320 },
    3: { m: 1, F: 44, lF: 16, ly: 30, ny: 64, cl: 15, cx: 320 },
    4: { m: 1, F: 60, lF: 18, ly: 36, ny: 80, cl: 17, cx: 320 },
    5: { m: 1, F: 86, lF: 20, ly: 44, ny: 104, cl: 20, cx: 320 },
    dock: { m: 1, F: 30, lF: 11, ly: 13, ny: 35, cl: 10, cx: 78 },
    brk: { m: 1, F: 96, lF: 22, ly: 44, ny: 110, cl: 22, cx: 320 }
  };
  function mixLay(p, q2, u) { var o = {}; for (var k in p) o[k] = lerp(p[k], q2[k], u); return o; }

  /* ------------------------------------------------------------------ the counter, drawn from a pose */
  /* pose: { L (layout), val, old (value before the roll), r0 (roll start), dx, dy, sx, sy, st, lst, ck (clover kind), spin, droop, sway, glint, hopT, alpha } */
  function numItems(str, F, sx) { var it = [], x = 0; for (var i = 0; i < str.length; i++) { var w = K.advance(str[i], R(F)) * sx; it.push({ ch: str[i], x: x, w: w }); x += w; } return { it: it, w: x }; }
  function geom(L, str, sx) {
    var F = R(L.F), lF = R(L.lF), wL = K.advance('LUCK', lF) * sx, n = numItems(str, F, sx), gap = lF * 0.32 * sx;
    var tot = wL + gap + n.w, left = L.cx - tot / 2;
    var one = { lx: left + wL / 2, ly: L.ny, nx: left + wL + gap, ny: L.ny, c1: left - L.cl * 0.75, c2: left + tot + L.cl * 0.75, cy: L.ny };
    var two = { lx: L.cx, ly: L.ly, nx: L.cx - n.w / 2, ny: L.ny, c1: L.cx - wL / 2 - L.cl * 0.8, c2: L.cx + wL / 2 + L.cl * 0.8, cy: L.ly };
    var m = L.m, g = {}; for (var k in one) g[k] = lerp(one[k], two[k], m);
    g.F = F; g.lF = lF; g.n = n; return g;
  }
  function digitsOf(s) { var d = []; for (var i = 0; i < s.length; i++) if (s[i] >= '0' && s[i] <= '9') d.push(i); return d; }
  function drawCounter(c, t, P) {
    var sx = P.sx || 1, sy = P.sy || 1, L = P.L, str = fmt(P.r0 != null && t < P.r0 && P.old != null ? P.old : P.val), g = geom(L, str, sx);
    var base = g.ny + L.F * 0.31;  /* squash anchor: the number's baseline */
    function Y(y) { return base + (y - base) * sy + (P.dy || 0); }
    var dx = P.dx || 0;
    /* clovers */
    var cs = L.cl, sp = P.spin == null ? 1 : P.spin, sw = P.sway || 0;
    K.drawClover(c, g.c1 + dx, Y(g.cy) - sw, cs, P.ck || 'luck', sp, P.droop || 0);
    K.drawClover(c, g.c2 + dx, Y(g.cy) + sw, cs, P.ck || 'luck', -sp, P.droop || 0);
    /* the word LUCK */
    K.text(c, 'LUCK', g.lF, P.lst || ST.luck, g.lx + dx, Y(g.ly), 'c', sx, sy);
    /* the number, one glyph at a time (so digits can roll as reels and hop as a wave) */
    var rolling = P.r0 != null && t >= P.r0, oldStr = P.old != null ? fmt(P.old) : str;
    var og = rolling ? geom(L, oldStr, sx) : g, od = digitsOf(oldStr), nd = digitsOf(str), box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
    var stg = P.stagger || 55, lead = P.lead || 210;
    for (var i = 0; i < str.length; i++) {
      var it = g.n.it[i], ch = it.ch, st = P.st || ST.luck, x = g.nx + it.x, yy = Y(g.ny), hop = 0;
      var di = nd.indexOf(i), k = di, landT = 0;
      if (di >= 0 && P.r0 != null) {
        landT = P.r0 + lead + stg * di;
        var since = t - landT; if (since >= 0 && since < 150) hop = -R(Math.sin(since / 150 * Math.PI) * (P.hopA || 3));
        if (since >= 0 && since < 50) st = P.fst || ST.flash;
      }
      if (P.glint != null) { var gk = P.glint - i * 45; if (gk >= 0 && gk < 70) st = P.fst || ST.flash; }
      if (P.wave != null) { var wk = t - (P.wave + i * 60); if (wk >= 0 && wk < 200) hop -= R(Math.sin(wk / 200 * Math.PI) * (P.waveA || 6)); }
      if (P.hide && P.hide(i, t)) continue;
      /* slide old digits into their new place */
      if (rolling && di >= 0) {
        var odi = od.length - (nd.length - di); if (odi >= 0) { var ox = og.nx + og.n.it[od[odi]].x; x = lerp(ox, x, eOut(seg(t, P.r0, P.r0 + 130))); }
      }
      var r = K.raster(ch, g.F, st, sx, sy), X = R(x + dx - r.ax), Yc = R(yy - r.cy) + hop;
      if (rolling && di >= 0 && t < landT + 1) {
        var odj = od.length - (nd.length - di), from = odj >= 0 ? +oldStr[od[odj]] : 0, to = +ch, n = ((to - from + 10) % 10) + 10;
        if (P.back) n = -n + 0;   /* not used */
        var u = seg(t, P.r0, landT), p = n * (u < 1 ? eBack(u, 1.25) : 1), f = Math.floor(p), fr = p - f;
        if (u < 0.72) fr = 0;   /* the fast part of the spin shows whole or half digits only (cleaner frames) */
        var d1 = String(((from + f) % 10 + 10) % 10), d2 = String(((from + f + 1) % 10 + 10) % 10);
        var r1 = K.raster(d1, g.F, st, sx, sy), cell = r.cap + 2 * st.o + 5, off = R(fr * cell);
        c.save(); c.beginPath(); c.rect(X - 1, Yc + r.capTop - st.o - 2, r.W + 2, cell); c.clip();
        c.drawImage(r1.c, X, Yc + off); c.drawImage(K.raster(d2, g.F, st, sx, sy).c, X, Yc + off - cell);
        c.restore();
      } else if (P.spinAll != null) {
        /* free spin (the strain) and the backwards roll: every reel runs on its own */
        var pp = P.spinAll * (1 + 0.21 * i) + i * 3.3, ff = Math.floor(pp), fr2 = 0, base2 = +(ch >= '0' && ch <= '9' ? ch : -1);
        if (base2 < 0) { c.drawImage(r.c, X, Yc); }
        else {
          var e1 = String(((base2 + ff) % 10 + 10) % 10), e2 = String(((base2 + ff + 1) % 10 + 10) % 10), cell2 = r.cap + 2 * st.o + 5, off2 = R(fr2 * cell2);
          c.save(); c.beginPath(); c.rect(X - 1, Yc + r.capTop - st.o - 2, r.W + 2, cell2); c.clip();
          c.drawImage(K.raster(e1, g.F, st, sx, sy).c, X, Yc + off2); c.drawImage(K.raster(e2, g.F, st, sx, sy).c, X, Yc + off2 - cell2); c.restore();
        }
      } else c.drawImage(r.c, X, Yc);
      box.x0 = Math.min(box.x0, X + r.ax); box.x1 = Math.max(box.x1, X + r.ax + r.w); box.y0 = Math.min(box.y0, Yc + r.capTop); box.y1 = Math.max(box.y1, Yc + r.capTop + r.cap);
    }
    box.cx = (box.x0 + box.x1) / 2; box.cy = (box.y0 + box.y1) / 2; box.g = g; return box;
  }

  /* ------------------------------------------------------------------ green clover fire (Balatro's burning score, in luck green) */
  function fire(c, t, x0, x1, yBase, h, inten, seed, pal) {
    if (inten <= 0) return; var fr = Math.floor(t / 83);   /* flames are drawn at 12 fps, like hand-drawn fire */
    pal = pal || ['#0B2414', '#2A8A3C', '#72E05E', '#B4F57A', '#E2FFB0'];
    var span = x1 - x0, nt = Math.max(3, Math.ceil(span / 9)), tongues = [];
    for (var j = 0; j < nt; j++) { var jit = hash(j, fr) - 0.5; tongues.push([x0 + (j + 0.5) / nt * span + jit * 4, (span / nt) * (0.8 + hash(j + 3, fr) * 0.5), h * inten * (0.45 + 0.55 * hash(j + 7, fr) * (0.6 + 0.4 * Math.sin(j * 1.7 + fr * 0.9)))]); }
    var cols = [];
    for (var x = Math.floor(x0); x < x1; x++) { var hc = 2; tongues.forEach(function (tg) { var k = 1 - Math.abs(x - tg[0]) / tg[1]; if (k > 0) hc = Math.max(hc, tg[2] * Math.pow(k, 1.4)); }); cols.push(R(hc)); }
    for (var i = 0; i < cols.length; i++) { var hh = Math.max(cols[i], cols[i - 1] || 0, cols[i + 1] || 0) + 1; c.fillStyle = pal[0]; c.fillRect(R(x0) + i, yBase - hh, 1, hh); }
    for (i = 0; i < cols.length; i++) {
      var hc2 = cols[i], X = R(x0) + i, bands = [[0, pal[4]], [0.22, pal[3]], [0.5, pal[2]], [0.8, pal[1]]];
      for (var b2 = 0; b2 < 4; b2++) { var ya = R(yBase - hc2 + bands[b2][0] * hc2), yb = b2 < 3 ? R(yBase - hc2 + bands[b2 + 1][0] * hc2) : yBase; c.fillStyle = bands[b2][1]; c.fillRect(X, ya, 1, yb - ya); }
    }
    for (var e = 0; e < 12 * inten; e++) {
      var life = 700, ph = ((t + hash(e, seed) * life) % life) / life, cyc = Math.floor((t + hash(e, seed) * life) / life), ex = x0 + hash(e + 9, seed + cyc) * span;
      K.px(c, ex + Math.sin(ph * 6 + e) * 2, yBase - h * inten * 0.7 - ph * h * inten, ph < 0.5 ? 2 : 1, ph < 0.4 ? pal[4] : pal[3]);
    }
  }

  /* ------------------------------------------------------------------ the world (stand-ins: the counter is the subject) */
  function chestRung(t) { var r = 1; STEPS.forEach(function (s) { if (t >= s.s) r = s.rung; }); return r; }
  function chestImg(S, t) { return S.chest('r2d', chestRung(t)); }
  function gem(t) { var im = window.STAGE.chest('r2d', chestRung(t)); return [CH.x, CH.y - 24]; }
  function bolt(c, t, t0, seed, w) {
    var age = t - t0; if (age < 0 || age > 210) return; var pts = [], x = CH.x + (hash(seed, 1) - 0.5) * 40, y = -4;
    while (y < CH.y - 40) { pts.push([x, y]); y += 14 + hash(seed, y) * 14; x += (hash(seed, y + 3) - 0.5) * 34; x = lerp(x, CH.x, 0.18); }
    pts.push([CH.x, CH.y - 34]);
    var ww = age < 70 ? w : age < 140 ? Math.max(1, w - 1) : 1, cols = age < 140 ? ['#0A1226', '#9ED8FF', '#F4FBFF'] : ['#0A1226', '#3A6EA8', '#9ED8FF'];
    for (var pass = 0; pass < 3; pass++) for (var i = 1; i < pts.length; i++) {
      var o = pass === 0 ? ww + 2 : pass === 1 ? ww + 1 : Math.max(1, ww - 1);
      K.line(c, pts[i - 1][0] - (o >> 1), pts[i - 1][1], pts[i][0] - (o >> 1), pts[i][1], cols[pass], o);
    }
  }

  /* ------------------------------------------------------------------ pre-baked: the counter at its break pose (green, burning) and its teal return,
     split into hard-edged shards (Voronoi on the art grid) + the crack paths */
  var SH = null;
  function bake() {
    var snapG = K.mk(640, 360), sg = snapG.getContext('2d'), snapT = K.mk(640, 360), stc = snapT.getContext('2d');
    var bx = drawCounter(sg, 0, { L: LAY.brk, val: FINAL, st: ST.luckRed, lst: ST.luckRed, ck: 'wilt', droop: 1 });
    drawCounter(stc, 0, { L: LAY.brk, val: FINAL, st: ST.cal, lst: ST.cal, ck: 'teal' });
    /* cracks: from an impact point, three stages */
    var ip = [bx.x0 + (bx.x1 - bx.x0) * 0.56, bx.cy - 4]; SH0 = ip; var cracks = [[], [], []], sd = 7;
    function walk(x, y, ang, len, stage, depth) {
      var path = [[x, y]];
      for (var s = 0; s < len; s++) { ang += (hash(sd++, s) - 0.5) * 0.9; x += Math.cos(ang) * (6 + hash(sd++, 2) * 7); y += Math.sin(ang) * (5 + hash(sd++, 3) * 5); path.push([x, y]);
        if (depth < 1 && hash(sd++, 9) < 0.22 && stage < 2) walk(x, y, ang + (hash(sd++, 4) < .5 ? .9 : -.9), 3, stage + 1, depth + 1); }
      cracks[stage].push(path);
    }
    [0.2, 3.3].forEach(function (an) { walk(ip[0], ip[1], an, 7, 0, 0); });
    [1.2, 2.3, 4.6].forEach(function (an) { walk(ip[0], ip[1], an, 6, 1, 0); });
    [-0.5, 2.8, 5.4, 1.7].forEach(function (an) { walk(ip[0] + Math.cos(an) * 10, ip[1] + Math.sin(an) * 8, an, 5, 2, 1); });
    /* shards: Voronoi cells seeded across the counter's box (denser near the impact) */
    var seeds = [], X0 = 150, Y0 = 0, W = 340, H = 130;
    for (var i = 0; i < 26; i++) { var near = i < 10; seeds.push([near ? ip[0] + (hash(i, 41) - .5) * 90 : X0 + hash(i, 42) * W, near ? ip[1] + (hash(i, 43) - .5) * 50 : Y0 + hash(i, 44) * H]); }
    var dG = sg.getImageData(X0, Y0, W, H).data, dT = stc.getImageData(X0, Y0, W, H).data, cells = seeds.map(function () { return { x0: 1e9, y0: 1e9, x1: -1, y1: -1, px: [] }; });
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var k = (y * W + x) * 4; if (dG[k + 3] < 10 && dT[k + 3] < 10) continue;
      var best = 0, bd = 1e9; for (var s = 0; s < seeds.length; s++) { var ddx = X0 + x - seeds[s][0], ddy = (Y0 + y - seeds[s][1]) * 1.3, dd = ddx * ddx + ddy * ddy; if (dd < bd) { bd = dd; best = s; } }
      var cl = cells[best]; cl.px.push(x, y); if (x < cl.x0) cl.x0 = x; if (y < cl.y0) cl.y0 = y; if (x > cl.x1) cl.x1 = x; if (y > cl.y1) cl.y1 = y;
    }
    var shards = [];
    cells.forEach(function (cl, ci) {
      if (cl.x1 < 0) return; var w = cl.x1 - cl.x0 + 1, h = cl.y1 - cl.y0 + 1, cg = K.mk(w, h), ct = K.mk(w, h);
      var ig = cg.getContext('2d').createImageData(w, h), it = ct.getContext('2d').createImageData(w, h);
      for (var p = 0; p < cl.px.length; p += 2) { var sx2 = cl.px[p], sy2 = cl.px[p + 1], k2 = (sy2 * W + sx2) * 4, k3 = ((sy2 - cl.y0) * w + (sx2 - cl.x0)) * 4;
        for (var ch = 0; ch < 4; ch++) { ig.data[k3 + ch] = dG[k2 + ch]; it.data[k3 + ch] = dT[k2 + ch]; } }
      cg.getContext('2d').putImageData(ig, 0, 0); ct.getContext('2d').putImageData(it, 0, 0);
      var hx = X0 + cl.x0, hy = Y0 + cl.y0, cx = hx + w / 2, cy = hy + h / 2, ang = Math.atan2(cy - ip[1], cx - ip[0]);
      shards.push({ g: cg, t: ct, hx: hx, hy: hy, w: w, h: h, cx: cx, cy: cy, vx: Math.cos(ang) * (0.16 + hash(ci, 5) * 0.3) * (s0near(cx, cy) ? 1.4 : 1), vy: Math.sin(ang) * 0.18 - 0.1 - hash(ci, 6) * 0.14, sil: K.tint(cg, '#FFF4DA'), d: Math.hypot(cx - ip[0], cy - ip[1]), i: ci });
    });
    SH = { snapG: snapG, snapT: snapT, box: bx, cracks: cracks, ip: ip, shards: shards };
    /* foam seams: the cracks, kept only where the teal counter has pixels (it came back mended with sea-foam) */
    var se = K.mk(640, 360), sx3 = se.getContext('2d'); drawCracks(sx3, 3, ['#E8FFF9', '#19D3C5'], 1); sx3.globalCompositeOperation = 'destination-in'; sx3.drawImage(snapT, 0, 0); SH.seams = se;
  }
  function s0near(x, y) { return SH0 && Math.hypot(x - SH0[0], y - SH0[1]) < 40; }
  var SH0 = null;
  function drawCracks(c, upto, cols, w) {
    for (var s = 0; s < upto; s++) SH.cracks[s].forEach(function (p) { for (var i = 1; i < p.length; i++) { K.line(c, p[i - 1][0] - 1, p[i - 1][1], p[i][0] - 1, p[i][1], cols[1], 3); } });
    for (s = 0; s < upto; s++) SH.cracks[s].forEach(function (p) { for (var i = 1; i < p.length; i++) { K.line(c, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], cols[0], 1); } });
  }

  /* ------------------------------------------------------------------ the maelstrom (shared art) */
  function maelstrom(c, t, S) {
    var base = SI(S, 'm-base'); if (base && base.width) c.drawImage(base, 0, 0);
    var fps = [16, 10, 6, 4]; for (var r = 3; r >= 0; r--) { var im = SI(S, 'm-ring' + r); if (!im || !im.width) continue; var f = Math.floor(t * fps[r] * 1.4 / 1000) % 12; c.drawImage(im, f * 640, 0, 640, 360, 0, 0, 640, 360); }
  }
  var EYE = [320, 180];

  /* ------------------------------------------------------------------ the pose of the counter at time t */
  function causeAt(t) { var cur = null, nxt = null; for (var i = 0; i < CAUSES.length; i++) { if (CAUSES[i].h <= t) cur = CAUSES[i]; else if (!nxt) nxt = CAUSES[i]; } return { cur: cur, nxt: nxt }; }
  function popEnv(d, lv, nd) {
    /* one pop: impact squash, LEAP, hang + shake (the reels roll), fall, land, bounce. art px */
    var A = [0, 12, 16, 20, 24, 30][lv], air = 190 + 230 + 55 * (nd - 1), e = { dy: 0, sx: 1, sy: 1, dx: 0, flash: false };
    if (d < -90) return e;
    if (d < 0) { var u0 = (d + 90) / 90; e.sy = 1 - 0.06 * u0; e.sx = 1 + 0.03 * u0; return e; }                    /* inhale as the tag arrives */
    if (d < 60) { e.sy = 0.8; e.sx = 1.12; e.flash = true; return e; }                                                     /* SQUASH (impact) */
    if (d < 190) { var u = eOut((d - 60) / 130); e.dy = -A * u; e.sy = lerp(1.16, 1.04, u); e.sx = lerp(0.9, 0.98, u); return e; }   /* LEAP */
    if (d < air) { e.dy = -A; var k = Math.floor(d / 33); e.dx = (k % 2 ? 1 : -1) * (lv >= 4 ? 2 : 1); e.dy += (k % 3 === 0 ? -1 : 0); return e; }  /* HANG + SHAKE */
    if (d < air + 130) { var u2 = eIn((d - air) / 130); e.dy = -A * (1 - u2); e.sy = lerp(1, 1.08, u2); e.sx = lerp(1, 0.96, u2); return e; }  /* FALL */
    if (d < air + 200) { e.sy = 0.86; e.sx = 1.08; return e; }                                                             /* LAND */
    if (d < air + 380) { var u3 = (d - air - 200) / 180; e.dy = -R(Math.sin(u3 * Math.PI) * A * 0.18); return e; }       /* bounce */
    return e;
  }
  var lastLay = null;
  function pose(t) {
    var P = { val: 1, L: LAY[1], st: ST.luck, lst: ST.luck, ck: 'luck', alpha: 1 };
    if (t < T.enter0) return null;
    var cc = causeAt(t), cur = cc.cur, nxt = cc.nxt;
    P.val = cur ? cur.v : 1;
    var lv = level(P.val);
    /* layout: the level's, morphing at the apex of the pop that changed it */
    var L = LAY[lv];
    if (cur) { var pl = level(cur.prev), u = seg(t, cur.h + 150, cur.h + 460); if (pl !== lv) L = mixLay(LAY[pl], LAY[lv], u < 1 ? eBack(u, 1.3) : 1); }
    P.L = L;
    if (cur && t < cur.h + 1200) { P.old = cur.prev; P.r0 = cur.h + 190; P.stagger = 55; P.lead = 230; }
    /* style by level */
    var stl = lv <= 1 ? ST.luck : lv === 2 ? ST.luckL2 : ST.luckL3;
    P.st = stl; P.lst = lv >= 3 ? ST.luckL3 : stl;
    if (lv >= 3) P.fst = ST.flash; else P.fst = ST.flash1;
    /* entrance: drop from above, land, bounce */
    if (t < T.enter1 + 300) {
      if (t < T.enter1) P.dy = -70 * (1 - eIn(seg(t, T.enter0, T.enter1)));
      else if (t < T.enter1 + 70) { P.sy = 0.82; P.sx = 1.1; }
      else P.dy = -R(Math.sin(seg(t, T.enter1 + 70, T.enter1 + 300) * Math.PI) * 5);
    }
    /* the pop envelope (the next cause inhales, the current one pops) */
    var e = null;
    if (nxt && t > nxt.h - 90) e = popEnv(t - nxt.h, level(nxt.prev), fmt(nxt.v).replace(/\D/g, '').length);
    else if (cur && t < cur.h + 1400) e = popEnv(t - cur.h, level(cur.v), fmt(cur.v).replace(/\D/g, '').length);
    if (e) { P.dy = (P.dy || 0) + R(e.dy); P.dx = e.dx; P.sx = e.sx; P.sy = e.sy; if (e.flash) { P.st = P.fst; P.lst = P.fst; } }
    /* idle life by level: L2 clovers sway, L4 heartbeat, L5 glint waves + self-shakes */
    var idle = !e || (cur && t > cur.h + 1300);
    if (lv >= 2) P.sway = (Math.floor(t / 300) % 2) ? 1 : 0;
    if (lv >= 4) P.spin = Math.cos(t / 900 * Math.PI);
    if (lv === 4 && idle) { var hb = t % 900; if (hb < 90) { P.sx = 1.04; P.sy = 1.04; } }
    if (lv >= 5 && idle) { P.glint = (t - 8000) % 1500; if ((t % 1700) < 66) P.dx = (Math.floor(t / 33) % 2) ? 1 : -1; }
    /* dock: shrink into the top-left corner, keep living */
    if (t >= T.dock0) {
      var du = eIO(seg(t, T.dock0, T.dock1)); P.L = mixLay(LAY[5], LAY.dock, du); P.glint = null; P.spin = Math.cos(t / 1200 * Math.PI);
      if (t > T.dock1) {
        /* pump with the stream during a charge; cheer-hop at each tier */
        STEPS.forEach(function (s) {
          if (t >= s.c && t < s.s) { var ph = (t - s.c) % 220; if (ph < 50) { P.sy = 0.9; P.sx = 1.06; } }
          var d2 = t - s.s - 60; if (d2 >= 0 && d2 < 320) { P.dy = -R(Math.sin(d2 / 320 * Math.PI) * 7); if (d2 < 60) P.st = P.fst; }
        });
        var LEG = STEPS[3], MY = STEPS[4];
        if (t >= LEG.s + 40 && t < MY.c + 500) { P.st = ST.luckGold; P.lst = ST.luckGold; P.ck = 'gold'; P.crown = true; }
        if (t >= MY.c + 500) { P.ck = 'wilt'; P.droop = clamp((t - MY.c - 500) / 700, 0, 1) > 0.5 ? 1 : 0; }
        var di = t - IGNITE; if (di >= 0 && di < 320) { P.dy = (P.dy || 0) - R(Math.sin(di / 320 * Math.PI) * 9); if (di < 60) { P.sy = 0.85; P.sx = 1.08; } }
        if (t >= MY.s) { P.st = ST.luckRed; P.lst = ST.luckRed; P.ck = 'wilt'; P.droop = 1; P.shiver = true; }
      }
    }
    /* the break: the chest DRAGS the counter out of its corner, it swells, strains, spins, rolls back, cracks */
    if (t >= T.brk0) {
      var bu = eIO(seg(t, T.brk0, T.drag1)); P.L = mixLay(LAY.dock, LAY.brk, bu); P.st = ST.luckRed; P.lst = ST.luckRed; P.ck = 'wilt'; P.droop = 1; P.shiver = true;
      var strain = seg(t, T.brk0 + 500, T.shat); if (strain > 0) { var k3 = Math.floor(t / 33); P.sx = 1 + 0.03 * strain * ((k3 % 2) ? 1 : -1); P.sy = 1 - 0.03 * strain * ((k3 % 2) ? 1 : -1); }
      if (t >= T.spin0 && t < T.back0) { var su = (t - T.spin0) / 1000; P.spinAll = su * su * 30; }            /* reels spin up on their own */
      if (t >= T.back0 && t < T.back1) { P.spinAll = Math.pow((T.back0 - T.spin0) / 1000, 2) * 30 - (t - T.back0) / 1000 * 22; }   /* ...and run BACKWARDS */
    }
    [T.cr1, T.cr2, T.cr3].forEach(function (cr, i) { var dd = t - cr; if (dd >= 0 && dd < 67) { P.dx = (P.dx || 0) + (i % 2 ? 3 : -3); P.dy = (P.dy || 0) - 2; } });
    if (P.shiver) { var kk = Math.floor(t / 66); P.dx = (P.dx || 0) + (hash(kk, 3) < .5 ? -1 : 1); P.dy = (P.dy || 0) + (hash(kk, 4) < .3 ? -1 : 0); }
    return P;
  }

  /* ------------------------------------------------------------------ the cause tag: pops out of its source, hangs to be read, flies into the counter */
  function tagPath(k, t) {
    var src = k.src === 'arm' ? [CH.x - 20, CH.y - 62] : [CH.x, CH.y - 58];
    var P0 = pose(k.h - 100) || { L: LAY[1], val: 1 }, g = geom(P0.L, fmt(k.prev), 1), dst = [g.nx + g.n.w / 2, g.ny];
    return { src: src, dst: dst };
  }
  function drawTag(c, t, k, i) {
    if (t < k.c || t > k.h + 20) return; var pth = tagPath(k, t), d = t - k.c, fly = k.h - k.c - 380, st = ST[k.st];
    var x, y, F = 30, lab = 1;
    if (d < 160) { var sc = d < 50 ? 0.5 : d < 100 ? 1.35 : d < 130 ? 1.12 : 1; F = R(30 * sc); x = pth.src[0]; y = pth.src[1] - 4 * eOut(d / 160); lab = d > 60 ? 1 : 0; }
    else if (d < 380) { x = pth.src[0]; y = pth.src[1] - 4 - 6 * eOut((d - 160) / 220); }
    else {
      var u = eIn(clamp((d - 380) / fly, 0, 1)), p0 = [pth.src[0], pth.src[1] - 10], p3 = pth.dst, p1 = [p0[0] + (i % 2 ? 70 : -70), p0[1] - 40], p2 = [p3[0] + (i % 2 ? 60 : -60), p3[1] + 50];
      var p = K.bez(p0, p1, p2, p3, u); x = p[0]; y = p[1]; F = R(lerp(30, 16, u)); lab = 0;
      for (var j = 1; j <= 6; j++) { var uu = clamp(u - j * 0.035, 0, 1), pp = K.bez(p0, p1, p2, p3, uu); K.px(c, pp[0], pp[1], Math.max(1, 4 - (j >> 1)), j < 3 ? '#FFF4DA' : k.st === 'ice' ? '#9ED8FF' : G.a); }
    }
    K.text(c, k.tag, F, st, x, y, 'c');
    if (lab) K.text(c, k.label, 11, ST.word('#FFF4DA'), x, y + 22, 'c');
    if (d >= 50 && d < 400) K.burst(c, t, k.c + 50, pth.src[0], pth.src[1], 10, i * 13 + 1, { sp: 0.12, life: 380, cols: k.st === 'ice' ? ['#F4FBFF', '#9ED8FF', '#FFF4DA'] : ['#FFF4DA', '#F2D9A8', G.a] });
  }

  /* ------------------------------------------------------------------ the luck stream: clover sparks from the docked counter into the chest's lock */
  function stream(c, t, from, to, s0, s1, thick, hot) {
    if (t < s0 || t > s1 + 260) return;
    var p0 = from, p3 = to, p1 = [p0[0] + 60, p0[1] + 90], p2 = [p3[0] - 120, p3[1] - 70];
    var head = clamp((t - s0) / 380, 0, 1), tail = clamp((t - s1) / 260, 0, 1), n = R(60 + 110 * thick), lanes = 2 + R(thick * 2);
    for (var i = 0; i < n; i++) {
      var sp = 0.0022 + hash(i, 2) * 0.0012, u = ((t - s0) * sp + hash(i, 1)) % 1; if (u > head || u < tail) continue;
      var p = K.bez(p0, p1, p2, p3, u), ln = (i % lanes) - (lanes - 1) / 2, wob = Math.sin(u * 14 + i + t / 120) * (1 + thick * 2);
      var nx = -(p2[1] - p1[1]), ny = (p2[0] - p1[0]), nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      var X = p[0] + nx * (ln * 3 + wob), Y = p[1] + ny * (ln * 3 + wob), s = hash(i, 7) < 0.3 ? 3 : 2;
      var col = hot ? (hash(i, 8) < 0.5 ? '#FF6B8E' : G.a) : (hash(i, 8) < 0.3 ? G.hi : hash(i, 8) < 0.7 ? G.a : G.b);
      if (hash(i, 9) < 0.08) K.plus(c, X, Y, 2, col, '#FFFBEA'); else K.px(c, X, Y, s, col);
    }
    if (head < 1) { var hp = K.bez(p0, p1, p2, p3, head); K.plus(c, hp[0], hp[1], 4, G.hi, '#FFFBEA'); K.px(c, hp[0], hp[1], 4, G.a); }
    if (head >= 1 && tail <= 0) { var pul = Math.floor(t / 70) % 3; c.fillStyle = pul ? G.a : G.hi; c.fillRect(R(to[0]) - 3 - pul, R(to[1]) - 1, 7 + pul * 2, 3); c.fillRect(R(to[0]) - 1, R(to[1]) - 3 - pul, 3, 7 + pul * 2); }
    if (head >= 1 && tail <= 0) K.burst(c, t, q(t, 140), to[0], to[1], 6, q(t, 140) / 140, { sp: 0.08, life: 260, g: 0.0002 });
  }

  /* ------------------------------------------------------------------ DRAW */
  window.PIECE = {
    dur: T.end,
    init: function (S) {
      var LAB = '../../revealkit-art/world/', load = function (n, f) { var im = new Image(); im.src = LAB + f; S._x = S._x || {}; S._x[n] = im; };
      load('m-base', 'maelstrom_base.png'); for (var r = 0; r < 4; r++) load('m-ring' + r, 'maelstrom_ring' + r + '.png');
      var arm = new Image(); arm.src = '../../revealkit-art/creatures/kraken_arm.png'; S._x.arm = arm;
      S.img2 = function (n) { return S._x[n]; };
      bake();
    },
    draw: function (ctx, t, S) {
      if (!SH) bake();
      var c = a; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 640, 360); c.fillStyle = '#000'; c.fillRect(0, 0, 640, 360);
      var P = pose(t);
      if (t < T.black) world(c, t, S, P);
      else if (t < T.eye0) black(c, t);
      else calamity(c, t, S);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(A, 0, 0, 1280, 720);
    }
  };
  var SI = function (S, n) { return (S._x && S._x[n]) || S.img(n); };

  function world(c, t, S, P) {
    /* world shake (separate from the counter's own shake) */
    var wx = 0, wy = 0;
    STRIKES.forEach(function (s, i) { var d = t - s; if (d >= 0 && d < 200) { var k = Math.floor(d / 33); wy = (k % 2 ? 1 : -1) * (i + 1); } });
    STEPS.forEach(function (s, i) { var d = t - s.s; if (d >= 0 && d < 160 + i * 40) { var k = Math.floor(d / 33); wx = (k % 2 ? 1 : -1) * Math.max(0, i - 1); wy = (k % 3 ? 0 : -1) * Math.max(0, i - 1); } });
    if (t >= T.brk0) { var k4 = Math.floor(t / 33), sa = R(3 * seg(t, T.brk0, T.shat)); wx = (k4 % 2 ? 1 : -1) * sa; wy = (hash(k4, 2) < .5 ? -1 : 1) * (sa >> 1); }
    c.save(); c.translate(wx, wy);
    ['sky'].forEach(function (n) { var im = SI(S, 'deck-' + n); if (im && im.width) c.drawImage(im, 0, 0); });
    /* the kraken's arm rises behind the rail, taps, sinks */
    var arm = SI(S, 'arm');
    if (arm && arm.width && t > T.arm0 && t < T.arm3) {
      var up = t < T.arm1 ? eOut(seg(t, T.arm0, T.arm1)) : t < T.arm2 ? 1 : 1 - eIn(seg(t, T.arm2, T.arm3));
      var fr = up < 0.45 ? 0 : up < 0.8 ? 1 : 2, tap = t > T.tap - 120 && t < T.tap + 150 ? R(Math.sin(seg(t, T.tap - 120, T.tap + 150) * Math.PI) * 10) : 0;
      c.drawImage(arm, fr * 136, 0, 136, 320, 196 + tap, R(lerp(250, 40, up)) + tap, 136, 320);
    }
    ['ship', 'deck', 'us'].forEach(function (n) { var im = SI(S, 'deck-' + n); if (im && im.width) c.drawImage(im, 0, 0); });
    /* storm */
    var storm = seg(t, T.storm0, T.storm1) * (1 - seg(t, T.clear0, T.clear1));
    if (storm > 0) { c.fillStyle = K.hexA('#0A1030', 0.5 * storm); c.fillRect(0, 0, 640, 360);
      for (var i = 0; i < 26 * storm; i++) { var y = (hash(i, 1) * 200 + 10) | 0, x = ((hash(i, 2) * 900 + t * (0.25 + hash(i, 3) * 0.3)) % 760) - 60; c.fillStyle = K.hexA('#9ED8FF', 0.35); c.fillRect(R(x), y, 10 + R(hash(i, 4) * 16), 1); } }
    /* climb light: LEGENDARY gold from above; the gold drains; MYTHICAL's red world */
    var LEG = STEPS[3], MY = STEPS[4], gold = seg(t, LEG.s, LEG.s + 200) * (1 - seg(t, MY.c, MY.c + 600));
    if (gold > 0) { c.fillStyle = K.hexA('#FFD23C', 0.14 * gold); c.fillRect(0, 0, 640, 360);
      for (var r = 0; r < 5; r++) { var rx = 200 + r * 60 + R(Math.sin(t / 700 + r) * 6); c.fillStyle = K.hexA('#FFE89A', 0.06 * gold); for (var ry = 0; ry < 300; ry += 2) c.fillRect(rx + R(ry * 0.25), ry, 10 + r, 2); } }
    var drain = seg(t, MY.c, MY.c + 700) * (1 - seg(t, MY.s - 200, MY.s));
    if (drain > 0) { c.fillStyle = K.hexA('#2A3448', 0.45 * drain); c.fillRect(0, 0, 640, 360); }
    var red = seg(t, MY.s - 200, MY.s);
    if (red > 0) {
      c.fillStyle = K.hexA('#3A0414', 0.55 * red); c.fillRect(0, 0, 640, 360);
      /* the red moon */
      var mr = 18 + R(4 * seg(t, MY.s, MY.s + 1500)); c.fillStyle = K.hexA('#5A0A20', red); circ(c, 520, 46, mr + 3); c.fillStyle = K.hexA('#FF2E63', red); circ(c, 520, 46, mr); c.fillStyle = K.hexA('#FF8FAA', red); circ(c, 514, 41, R(mr * 0.35));
      for (var j = 0; j < 70 * red; j++) { var ry = ((hash(j, 5) * 360 + t * 0.5) % 380) - 20, rx2 = (hash(j, 6) * 700 - (ry * 0.3)) | 0; c.fillStyle = K.hexA('#FF8FAA', 0.35); c.fillRect(rx2, R(ry), 1, 6); }
    }
    /* the chest */
    var im = chestImg(S, t), hop = 0, landK = 0;
    if (t < T.land) { hop = -R(260 * (1 - eIn(seg(t, 0, T.land)))); }
    else if (t < T.land + 80) landK = 1;
    STEPS.forEach(function (s) { var d = t - s.s; if (d >= 0 && d < 260) hop = -R(Math.sin(d / 260 * Math.PI) * 8); if (t >= s.c && t < s.s) { var k5 = Math.floor(t / 50); hop += (k5 % 2 ? 1 : 0); } });
    if (t >= T.brk0) { var k6 = Math.floor(t / 33); hop += (k6 % 2 ? -1 : 1) * R(2 * seg(t, T.brk0, T.shat)); }
    if (im && im.width) { var w = im.width, h = im.height; if (landK) { c.drawImage(im, R(CH.x - w * 0.56), CH.y - R(h * 0.85), R(w * 1.12), R(h * 0.85)); } else c.drawImage(im, R(CH.x - w / 2), CH.y - h + hop); }
    /* lightning aura after the third strike; sucker marks after the kiss */
    if (t > STRIKES[2] + 200 && t < T.black) { var ka = Math.floor(t / 83); for (var z = 0; z < 4; z++) { if (hash(ka, z) < 0.5) continue; var zx = CH.x - 30 + hash(ka, z + 9) * 60, zy = CH.y - 44 + hash(ka, z + 19) * 40; K.line(c, zx, zy, zx + 5, zy - 4, '#9ED8FF'); K.line(c, zx + 5, zy - 4, zx + 2, zy - 9, '#F4FBFF'); } }
    if (t > T.tap && t < T.black) { [[-14, -18], [-8, -12], [-18, -8]].forEach(function (p, i) { K.px(c, CH.x + p[0], CH.y + p[1] + hop, 2, (Math.floor(t / 250) + i) % 3 ? '#F6C2D2' : '#FFF4DA'); }); }
    if (t >= T.land && t < T.land + 400) K.burst(c, t, T.land, CH.x, CH.y - 2, 14, 5, { sp: 0.1, a0: Math.PI, spread: Math.PI, cols: ['#C8A880', '#A08060', '#FFF4DA'], g: 0.0003, life: 400 });
    /* thunder */
    STRIKES.forEach(function (s, i) { bolt(c, t, s, 31 + i * 7, 2 + i); var d = t - s; if (d >= 0 && d < 150) { c.fillStyle = K.hexA('#9ED8FF', 0.13 * (1 - d / 150)); c.fillRect(0, 0, 640, 360); } K.burst(c, t, s, CH.x, CH.y - 36, 16 + i * 6, 90 + i, { sp: 0.16, cols: ['#F4FBFF', '#9ED8FF', '#3A6EA8'], life: 420 }); });
    /* tier snaps: ring + word under the chest */
    STEPS.forEach(function (s, i) {
      K.ring(c, t, s.s, CH.x, CH.y - 26, 20, 70 + i * 16, 380 + i * 40, s.col, 2, 0.8, 14 + i * 3);
      K.burst(c, t, s.s, CH.x, CH.y - 30, 14 + i * 5, 200 + i, { sp: 0.14 + i * 0.02, cols: [s.col, '#FFF4DA', s.col], life: 480 });
      var nx = STEPS[i + 1], end = nx ? nx.c + 200 : T.brk0 + 400;
      if (t >= s.s && t < end) { var d = t - s.s, sc = d < 40 ? 1.5 : d < 80 ? 1.2 : 1, out = t > end - 100 ? 1 - seg(t, end - 100, end) : 1; if (out > 0.3) K.text(c, s.name, R(28 * sc), ST.word(s.col, 1), CH.x, CH.y + 26, 'c'); }
    });
    /* the stream (each charge) and the break's taut rope */
    if (P && t > T.dock1) {
      var g = geom(P.L, fmt(P.val), 1), from = [g.nx + g.n.w * 0.5, g.ny + 14], to = gem(t), my = t >= STEPS[4].s;
      STEPS.forEach(function (s, i) { stream(c, t, from, to, s.c, s.s - 40, 0.55 + i * 0.12, i === 4 && t > s.c + 700); });
      if (t >= T.brk0 && t < T.shat) stream(c, t, [P.L.cx, P.L.ny + 30], to, T.brk0, T.shat - 30, 1.2 + seg(t, T.brk0, T.shat), true);
    }
    c.restore();
    /* the counter */
    for (var ci = 0; ci < CAUSES.length; ci++) drawTag(c, t, CAUSES[ci], ci);
    if (P && t < T.shat) {
      /* fire behind the digits from MYTHICAL */
      var g2 = geom(P.L, fmt(P.val), P.sx || 1), fi = t >= IGNITE ? (t < IGNITE + 160 ? 1.5 : 1) * (1 + 0.6 * seg(t, T.brk0, T.shat)) : 0;
      if (fi > 0) { var fx0 = g2.nx + (P.dx || 0) + 1, fx1 = g2.nx + g2.n.w + (P.dx || 0) - 1, fy = R(g2.ny - P.L.F * 0.12 + (P.dy || 0)); fire(c, t, fx0, fx1, fy, Math.min(P.L.F * 0.85, 44), fi, 3); }
      var box = drawCounter(c, t, P);
      if (fi > 0 && t < IGNITE + 300) K.burst(c, t, IGNITE, box.cx, box.y0, 26, 77, { sp: 0.2, cols: [G.hi, G.a, G.b], life: 420, g: -0.0001 });
      /* sparks: every pop bursts at its apex; levels add drips and crowns */
      CAUSES.forEach(function (k, i) { var lv = level(k.v); K.burst(c, t, k.h + 190, box.cx, box.cy, [0, 10, 14, 22, 30, 46][lv], 300 + i, { sp: 0.1 + lv * 0.04, life: 500 + lv * 80 }); if (lv >= 4) K.ring(c, t, k.h + 190, box.cx, box.cy, 30, 120 + lv * 30, 520, lv >= 5 ? '#E2FFB0' : '#B4F57A', 2, 0.55, 22); });
      if (t >= T.enter1 && t < T.enter1 + 300) K.burst(c, t, T.enter1, box.cx, box.y1 + 4, 10, 2, { sp: 0.08, a0: Math.PI, spread: Math.PI, life: 300 });
      var lvn = level(P.val);
      if (lvn >= 3 && t < T.dock0) for (var di2 = 0; di2 < 3 + lvn; di2++) { var life = 900, ph = ((t + hash(di2, 1) * life) % life) / life, ex = box.x0 + hash(di2, Math.floor((t + hash(di2, 1) * life) / life)) * (box.x1 - box.x0); K.px(c, ex, box.y1 + 3 + ph * 22, ph < .5 ? 2 : 1, ph < .4 ? G.hi : G.b); }
      if (P.crown) for (var cr = 0; cr < 5; cr++) { var an = t / 600 + cr * 1.2566; K.plus(c, box.cx + Math.cos(an) * (box.x1 - box.x0) * 0.6, box.y0 - 18 + Math.sin(an) * 4, (Math.floor(t / 120) + cr) % 3 ? 1 : 2, '#FFD23C', '#FFF6C8'); }
      /* cracks */
      if (t >= T.cr1) { var st = t >= T.cr3 ? 3 : t >= T.cr2 ? 2 : 1; drawCracks(c, st, ['#07060E', '#E2FFB0'], 1);
        [T.cr1, T.cr2, T.cr3].forEach(function (cr2, i) { K.burst(c, t, cr2, SH.ip[0], SH.ip[1], 8 + 4 * i, 500 + i, { sp: 0.12, life: 260, cols: ['#E2FFB0', '#07060E', '#B4F57A'] }); }); }
    }
    /* the SHATTER: the counter flies apart; 4 frames later the world is gone */
    if (t >= T.shat) { c.fillStyle = K.hexA('#12020A', t < T.shat + 67 ? 0.8 : 0.7); c.fillRect(0, 0, 640, 360); }
    if (t >= T.shat) shards(c, t, 1);
  }
  function circ(c, x, y, r) { for (var yy = -r; yy <= r; yy++) { var w = R(Math.sqrt(r * r - yy * yy)); c.fillRect(x - w, y + yy, w * 2, 1); } }
  function shards(c, t, phase) {
    var d = t - T.shat, dim = t < T.black ? 1 : 1 - seg(t, T.black, T.shardsGone);
    if (dim <= 0) return;
    SH.shards.forEach(function (s) {
      var x = s.hx + s.vx * d, y = s.hy + s.vy * d + 0.0009 * d * d;
      c.globalAlpha = dim > 0.66 ? 1 : dim > 0.33 ? 0.6 : 0.3; c.drawImage(d < 34 ? s.sil : s.g, R(x), R(y));
    });
    c.globalAlpha = 1;
    if (d < 120) K.burst(c, t, T.shat, SH.ip[0], SH.ip[1], 40, 919, { sp: 0.3, life: 500, cols: ['#E2FFB0', '#B4F57A', '#07060E', '#FF6B8E'] });
  }
  function black(c, t) {
    c.fillStyle = '#000'; c.fillRect(0, 0, 640, 360);
    if (t < T.shardsGone) shards(c, t, 2);
    if (t >= T.pix) {
      /* one teal pixel (a 4-arm star), then a line */
      var lw = t < T.line ? 0 : R(lerp(0, 220, eOut(seg(t, T.line, T.eye0))));
      c.fillStyle = '#19D3C5'; c.fillRect(320 - 1 - (lw >> 1), 179, 2 + lw, 2);
      if (t < T.line) { var arm = (Math.floor(t / 100) % 2) ? 6 : 4; c.fillStyle = '#0E8C8A'; c.fillRect(320 - 1 - arm, 179, 2 + arm * 2, 2); c.fillRect(319, 179 - arm, 2, 2 + arm * 2); c.fillStyle = '#E8FFF9'; c.fillRect(319, 179, 2, 2); }
      else { c.fillStyle = '#E8FFF9'; c.fillRect(320 - (lw >> 2), 179, lw >> 1, 1); }
    }
  }
  function calamity(c, t, S) {
    maelstrom(c, t, S);
    /* the eye opens (column-by-column lens, hard edges) */
    var o = eOut(seg(t, T.eye0, T.eye1));
    if (o < 1) { c.fillStyle = '#000'; for (var x = 0; x < 640; x++) { var dxn = (x - 320) / 330, hh = R(o * 200 * Math.sqrt(Math.max(0, 1 - dxn * dxn)) + o * o * 40); c.fillRect(x, 0, 1, Math.max(0, 180 - hh)); c.fillRect(x, 180 + hh, 1, 360); } }
    /* CALAMITY, built from the sea: letters rise and lock (a stand-in; another soldier owns the word) */
    if (t >= T.calWord) {
      var word = 'CALAMITY', F = 40, tw = K.advance(word, F), x0 = 320 - tw / 2, xx = x0;
      for (var i = 0; i < word.length; i++) { var d = t - T.calWord - i * 55, y = d < 0 ? 999 : 318 + R(40 * (1 - eBack(clamp(d / 260, 0, 1), 1.6))); if (d >= 0) K.text(c, word[i], F, ST.cal, xx, y, 'l'); if (d >= 0 && d < 300) K.burst(c, t, T.calWord + i * 55, xx + 8, 338, 6, 700 + i, { sp: 0.08, cols: ['#E8FFF9', '#19D3C5'], life: 300 }); xx += K.advance(word[i], F); }
    }
    /* THE RETURN: the sea gives the shards back; they spiral up out of the eye and lock into a teal counter */
    if (t >= T.asm0 && t < T.slam) {
      SH.shards.forEach(function (s, i) {
        var st = T.asm0 + (s.d / 200) * 420 + hash(i, 3) * 120, u = seg(t, st, st + 520); if (u <= 0) return;
        var e = eOut(u), ang = (1 - e) * 5 + i, rad = (1 - e) * 40, x = lerp(EYE[0], s.hx, e) + Math.cos(ang) * rad, y = lerp(EYE[1], s.hy, e) + Math.sin(ang) * rad * 0.5;
        c.drawImage(s.t, R(x), R(y)); if (u >= 1 && t < st + 600) K.px(c, s.cx, s.cy, 2, '#E8FFF9');
        if (u < 1) K.px(c, x + s.w / 2, y + s.h + 3, 1, '#19D3C5');
      });
    }
    if (t >= T.slam) {
      var d2 = t - T.slam, P = { L: LAY.brk, val: FINAL, st: ST.cal, lst: ST.cal, ck: 'teal', wave: T.slam + 80, waveA: 8, spin: Math.cos(t / 800 * Math.PI) };
      if (d2 < 60) { P.sy = 0.86; P.sx = 1.06; P.st = ST.flash; }
      /* the pour: each glyph leaves in turn and spirals into the eye */
      var g = geom(P.L, FSTR, 1), n = FSTR.length;
      P.hide = function (i, tt) { return tt >= T.pour + i * 115; };
      if (t >= T.pour + n * 115 + 120) { P.hideLuck = true; }
      if (!P.hideLuck) {
        var box = drawCounter(c, t, P);
        /* foam seams along the old cracks (it came back cracked); they breathe */
        if (t > T.slam + 820 && t < T.pour) { var sp2 = Math.floor((t - T.slam) / 120) % 5; c.globalAlpha = sp2 === 0 ? 1 : 0.75; c.drawImage(SH.seams, 0, 0); c.globalAlpha = 1; }
        if (d2 < 500) { K.ring(c, t, T.slam, box.cx, box.cy, 30, 260, 500, '#E8FFF9', 3, 0.5, 26); K.ring(c, t, T.slam + 60, box.cx, box.cy, 20, 200, 460, '#19D3C5', 2, 0.5, 20); K.burst(c, t, T.slam, box.cx, box.cy, 50, 81, { sp: 0.28, cols: ['#E8FFF9', '#19D3C5', '#8FF5E8'], life: 600 }); }
        /* foam drips from the seams into the sea */
        if (t < T.pour) for (var j = 0; j < 8; j++) { var life = 800, ph = ((t + hash(j, 1) * life) % life) / life; K.px(c, box.x0 + hash(j, Math.floor((t + hash(j, 1) * life) / life)) * (box.x1 - box.x0), box.y1 + 2 + ph * 60, ph < 0.5 ? 2 : 1, ph < 0.5 ? '#E8FFF9' : '#19D3C5'); }
      }
      for (var k = 0; k < n; k++) {
        var s0 = T.pour + k * 115, u2 = seg(t, s0, s0 + 700); if (u2 <= 0) continue;
        var it = g.n.it[k], hx = g.nx + it.x + it.w / 2, hy = g.ny;
        if (u2 < 1) {
          var hopu = seg(t, s0, s0 + 120), fu = Math.pow(seg(t, s0 + 120, s0 + 700), 2), ang = fu * 4.2 + k * 0.4, rad = (1 - fu) * 60;
          var x = lerp(hx, EYE[0], fu) + Math.cos(ang) * rad * fu, y = lerp(hy - 8 * Math.sin(hopu * Math.PI), EYE[1], fu) + Math.sin(ang) * rad * 0.4 * fu;
          var Fk = R(lerp(96, 12, fu)); K.text(c, it.ch, Fk, ST.cal, x, y, 'c');
          for (var tr = 1; tr < 5; tr++) K.px(c, x - Math.cos(ang) * tr * 3, y - tr * 3, 1, tr < 3 ? '#E8FFF9' : '#19D3C5');
        }
        K.ring(c, t, s0 + 700, EYE[0], EYE[1], 4, 36 + k * 10, 420, k % 2 ? '#E8FFF9' : '#19D3C5', 2, 0.6, 16); if (t >= s0 + 700 && t < s0 + 800) K.plus(c, EYE[0], EYE[1], 6 + k, '#E8FFF9', '#FFFFFF');
        K.burst(c, t, s0 + 700, EYE[0], EYE[1], 10, 900 + k, { sp: 0.1, cols: ['#E8FFF9', '#19D3C5'], life: 360, g: -0.0002 });
      }
      /* LUCK and its clovers go last, together */
      var lu = seg(t, T.pour + n * 115 + 120, T.pour + n * 115 + 760);
      if (lu > 0 && lu < 1) { var fu2 = eIn(lu), x2 = lerp(320, EYE[0], fu2), y2 = lerp(g.ly, EYE[1], fu2); K.text(c, 'LUCK', R(lerp(22, 8, fu2)), ST.cal, x2, y2, 'c'); K.drawClover(c, x2 - 40 * (1 - fu2), y2, R(lerp(22, 8, fu2)), 'teal', Math.cos(t / 100)); K.drawClover(c, x2 + 40 * (1 - fu2), y2, R(lerp(22, 8, fu2)), 'teal', -Math.cos(t / 100)); }
      var lend = T.pour + n * 115 + 760;
      K.ring(c, t, lend, EYE[0], EYE[1], 6, 140, 600, '#E8FFF9', 3, 0.6, 24); K.burst(c, t, lend, EYE[0], EYE[1], 36, 4242, { sp: 0.2, cols: ['#E8FFF9', '#19D3C5', '#B4F57A'], life: 700, g: -0.0001 });
    }
    if (t >= T.fade0) { var f = seg(t, T.fade0, T.end - 100); c.fillStyle = K.hexA('#000000', f < .25 ? 0 : f < .5 ? .33 : f < .75 ? .66 : 1); c.fillRect(0, 0, 640, 360); }
  }
})();
