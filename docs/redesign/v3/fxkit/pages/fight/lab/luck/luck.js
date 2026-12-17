/* LUCK xN counter, brief 127 (2026-12-16). Five motion variants of the genre's luck counter (Snipe For Animals,
   the egg games, the RNG games). window.LUCKC = { ready, create(canvasOrCtx, opts) -> counter }.
   counter.set(value, cause, tMs?)   a change: the CAUSE shows first, the total changes at its own impact time.
   counter.odds(nextName, oneIn, tMs?) the odds line under the chest ("NEXT: EPIC 1 in 7"); updates after the total.
   counter.draw(ctx, tMs)            pure function of time + the events given so far (seekable, deterministic).
   opts: { variant: 1..5, chestX, chestTop, oddsY }  (screen px, 1280 x 720). */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var FONT = 'LuckJersey';
  var ready = (function () {
    try {
      var f = new FontFace(FONT, 'url(' + new URL('../../../shared/jersey25.woff2', SRC).href + ')');
      return f.load().then(function (ff) { document.fonts.add(ff); });
    } catch (e) { return Promise.resolve(); }
  })();

  /* ---------------------------------------------------------------- small maths */
  var R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eOut(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function eIn(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eIO(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eBack(u, k) { u = clamp(u, 0, 1); k = k || 1.7; var c3 = k + 1; return 1 + c3 * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); }
  function hash(a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
  function fmt(v) {
    if (v !== Math.floor(v)) return String(v);
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function fmtK(v) {
    if (v < 1000) return String(v);
    if (v < 1e6) { var k = v / 1000; return (k < 100 ? (Math.round(k * 10) / 10) : Math.round(k)) + 'K'; }
    return (Math.round(v / 1e5) / 10) + 'M';
  }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }

  /* ---------------------------------------------------------------- the palette */
  var INK = '#07060E', NAVY = '#0A1226';
  var G = { hi: '#E2FFB0', a: '#B4F57A', b: '#72E05E', c: '#3FB24E', line: '#0B2414' };     // luck green (the genre's sign)
  var CREAM = '#FFF4DA', ICE = '#EAF7FF', ICE2 = '#9ED8FF';
  var RAR = { COMMON: '#C8D0DC', UNCOMMON: '#5CE06A', RARE: '#4AA0FF', EPIC: '#B060FF', LEGENDARY: '#FFD23C', MYTHICAL: '#FF2E63', CALAMITY: '#19D3C5' };
  var ST = {
    luck: { fill: [[0, G.hi], [0.2, G.a], [0.5, G.b], [0.82, G.c]], o: 4, line: G.line, sh: 2, line2: '#2E8C46' },
    luckS: { fill: [[0, G.hi], [0.3, G.a], [0.65, G.b]], o: 3, line: G.line, sh: 2, line2: '#2E8C46' },
    cream: { fill: [[0, '#FFFFFF'], [0.35, CREAM], [0.8, '#F2D9A8']], o: 4, line: '#2A1408', sh: 2, line2: '#9A6A34' },
    creamS: { fill: [[0, CREAM]], o: 3, line: NAVY, sh: 2 },
    ice: { fill: [[0, '#FFFFFF'], [0.4, ICE], [0.78, ICE2]], o: 4, line: NAVY, sh: 2, line2: '#3A6EA8' },
    iceS: { fill: [[0, ICE]], o: 3, line: NAVY, sh: 2 },
    white: { fill: [[0, '#FFFFFF'], [0.6, '#E8ECF4']], o: 3, line: NAVY, sh: 2 },
    flash: { fill: [[0, '#FFFFFF'], [0.5, '#F2FFE0']], o: 4, line: G.line, sh: 2, line2: '#5CE06A' }
  };
  /* the counter's calm palette at rest (steps, no blur): the same green, darker and less saturated */
  ST.luckRest = { fill: [[0, '#B8D8A0'], [0.2, '#8FC27C'], [0.5, '#6AA862'], [0.82, '#4E8A4E']], o: 4, line: G.line, sh: 2, line2: '#2A7A3E' };
  ST.luckRestS = { fill: [[0, '#B8D8A0'], [0.3, '#8FC27C'], [0.65, '#6AA862']], o: 3, line: G.line, sh: 2, line2: '#2A7A3E' };
  ST.creamRest = { fill: [[0, '#E4DCCC'], [0.35, '#CFC6B2'], [0.8, '#B8A888']], o: 4, line: '#2A1408', sh: 2, line2: '#7A5A34' };
  ST.whiteRest = { fill: [[0, '#D8DCE4'], [0.6, '#C0C6D0']], o: 3, line: NAVY, sh: 2 };
  function rest(E, t) {             // 0 = awake (a change is on), 1 = settled; steps in 3 levels
    var last = -1e9, next = 1e9;
    for (var i = 1; i < E.length; i++) { if (E[i].oddsOnly) continue; if (E[i].ti <= t) last = Math.max(last, E[i].ti); if (E[i].t > t - 1 && E[i].t < next && E[i].ti > t) next = Math.min(next, E[i].t); }
    if (next <= t) return 0;
    var k = (t - last - 1500) / 450; if (last < 0) k = (t - 400) / 450;
    return k <= 0 ? 0 : k < 0.5 ? 0.5 : 1;
  }
  function mixHex(a, b, k) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), o = '#'; [16, 8, 0].forEach(function (sh) { var v = R(((A >> sh) & 255) * (1 - k) + ((B >> sh) & 255) * k); o += (v < 16 ? '0' : '') + v.toString(16); }); return o; }
  var RESTOF = { luck: 'luckRest', luckS: 'luckRestS', cream: 'creamRest', white: 'whiteRest' };
  Object.keys(RESTOF).forEach(function (k) { var a = ST[k], b = ST[RESTOF[k]]; ST[k + 'Mid'] = { fill: a.fill.map(function (f, i) { return [f[0], mixHex(f[1], b.fill[Math.min(i, b.fill.length - 1)][1], 0.5)]; }), o: a.o, line: a.line, sh: a.sh, line2: a.line2 }; });
  function pick(st, r) { return !RESTOF[st] ? ST[st] : r >= 1 ? ST[RESTOF[st]] : r > 0 ? ST[st + 'Mid'] : ST[st]; }
  function rarSt(name) { var c = RAR[name] || CREAM; return { fill: [[0, c]], o: 3, line: name === 'CALAMITY' ? '#E8FFF9' : NAVY, sh: 2, line2: name === 'CALAMITY' ? NAVY : null }; }

  /* ---------------------------------------------------------------- crisp text: the font rasterised at the target size, alpha thresholded
     to hard pixels, a square dark outline and a hard 2-px drop shadow. Cached by (string, size, style). */
  var TC = new Map();
  function styleKey(s) { return JSON.stringify(s); }
  function tint(mask, col) {
    var c = document.createElement('canvas'); c.width = mask.width; c.height = mask.height;
    var x = c.getContext('2d'); x.drawImage(mask, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c;
  }
  function raster(str, F, st) {
    F = Math.max(6, R(F));
    var key = str + '|' + F + '|' + styleKey(st);
    var hit = TC.get(key); if (hit) return hit;
    var o = st.o, pad = o + 4 + (st.line2 ? 3 : 0), sh = st.sh;
    var m = document.createElement('canvas').getContext('2d'); m.font = F + 'px ' + FONT;
    var w = Math.ceil(m.measureText(str).width) + 2, asc = Math.ceil(F * 0.78), desc = Math.ceil(F * 0.22);
    var W = w + pad * 2 + sh, H = asc + desc + pad * 2 + sh;
    var mk = document.createElement('canvas'); mk.width = W; mk.height = H; var mx = mk.getContext('2d');
    mx.font = F + 'px ' + FONT; mx.fillStyle = '#fff'; mx.textBaseline = 'alphabetic'; mx.fillText(str, pad, pad + asc);
    var id = mx.getImageData(0, 0, W, H), d = id.data, top = H, bot = 0;
    for (var i = 0; i < d.length; i += 4) { var on = d[i + 3] >= 120; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = on ? 255 : 0; if (on) { var yy = (i / 4 / W) | 0; if (yy < top) top = yy; if (yy > bot) bot = yy; } }
    mx.putImageData(id, 0, 0);
    var capTop = pad + asc - R(F * 0.62), capBot = pad + asc;   // cap band (glyph tops of caps/digits to baseline)
    /* fill with hard bands */
    var fill = document.createElement('canvas'); fill.width = W; fill.height = H; var fx = fill.getContext('2d');
    var bands = st.fill, ch = capBot - capTop;
    for (var b = 0; b < bands.length; b++) {
      var y0 = b === 0 ? 0 : capTop + R(bands[b][0] * ch), y1 = b === bands.length - 1 ? H : capTop + R(bands[b + 1][0] * ch);
      fx.fillStyle = bands[b][1]; fx.fillRect(0, y0, W, y1 - y0);
    }
    fx.globalCompositeOperation = 'destination-in'; fx.drawImage(mk, 0, 0);
    /* outline: the mask dilated by a square of radius o (blocky, pixel style) */
    var ol = document.createElement('canvas'); ol.width = W; ol.height = H; var ox = ol.getContext('2d');
    var tl = tint(mk, st.line);
    for (var dy = -o; dy <= o; dy++) for (var dx = -o; dx <= o; dx++) { if (Math.abs(dx) === o && Math.abs(dy) === o && o > 2) continue; ox.drawImage(tl, dx, dy); }
    var out = document.createElement('canvas'); out.width = W; out.height = H; var cx = out.getContext('2d');
    var outer = ol;
    if (st.line2) {           /* a second, lighter rim outside the dark line, so the letters separate from a dark night sky */
      var rim = document.createElement('canvas'); rim.width = W; rim.height = H; var rx = rim.getContext('2d'), t2 = tint(ol, st.line2);
      for (var a = -2; a <= 2; a++) for (var bb = -2; bb <= 2; bb++) if (Math.abs(a) + Math.abs(bb) < 4) rx.drawImage(t2, a, bb);
      outer = rim;
    }
    if (sh) cx.drawImage(tint(outer, INK), sh, sh);
    if (outer !== ol) cx.drawImage(outer, 0, 0);
    cx.drawImage(ol, 0, 0); cx.drawImage(fill, 0, 0);
    var r = { c: out, fill: fill, ax: pad, base: pad + asc, w: w - 2, cap: capBot - capTop, capTop: capTop, W: W, H: H };
    if (TC.size > 4000) TC.clear();
    TC.set(key, r); return r;
  }
  function measure(str, F, st) { return raster(str, F, st).w; }
  /* draw text with its CAP band centred on y. align: 'l' | 'c' | 'r'. sx/sy: squash by whole rows/columns (nearest, no smoothing) */
  function text(ctx, str, F, st, x, y, align, sx, sy, glint) {
    var r = raster(str, F, st); sx = sx || 1; sy = sy || 1;
    var w = R(r.W * sx), h = R(r.H * sy);
    var ox = align === 'l' ? r.ax * sx : align === 'r' ? (r.ax + r.w) * sx : (r.ax + r.w / 2) * sx;
    var oy = (r.capTop + r.cap / 2) * sy;
    var X0 = R(x - ox), Y0 = R(y - oy);
    ctx.drawImage(r.c, X0, Y0, w, h);
    if (glint != null && glint > -0.2 && glint < 1.2) {
      var g = glintC(r, glint); ctx.drawImage(g, X0, Y0, w, h);
    }
    return { x0: X0 + R(r.ax * sx), x1: X0 + R((r.ax + r.w) * sx), y0: Y0 + R(r.capTop * sy), y1: Y0 + R((r.capTop + r.cap) * sy), w: R(r.w * sx) };
  }
  var GC = document.createElement('canvas');
  function glintC(r, u) {
    GC.width = r.W; GC.height = r.H; var g = GC.getContext('2d');
    g.drawImage(r.fill, 0, 0); g.globalCompositeOperation = 'source-in';
    var x = lerp(-r.H, r.W + r.H, u), bw = Math.max(6, R(r.cap * 0.28));
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (var yy = 0; yy < r.H; yy += 2) g.fillRect(R(x - yy * 0.5), yy, bw, 2);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    for (yy = 0; yy < r.H; yy += 2) g.fillRect(R(x - yy * 0.5 + bw + 4), yy, R(bw / 3), 2);
    return GC;
  }

  /* ---------------------------------------------------------------- pixel bits */
  var CLOVER = [
    '....###.....',
    '...#####....',
    '...#####.##.',
    '.##.###.####',
    '####.#.#####',
    '#####.######',
    '#####.#####.',
    '.###.#.###..',
    '...#####....',
    '...######...',
    '....####.#..',
    '..........#.'];
  var CLC = {};
  function cloverC(col, hi, line) {
    var k = col + hi + line; if (CLC[k]) return CLC[k];
    var c = document.createElement('canvas'); c.width = 14; c.height = 14; var x = c.getContext('2d');
    var on = function (i, j) { return j >= 0 && j < 12 && i >= 0 && i < 12 && CLOVER[j][i] === '#'; };
    for (var j = -1; j <= 12; j++) for (var i = -1; i <= 12; i++) {
      if (on(i, j)) continue;
      if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) { x.fillStyle = line; x.fillRect(i + 1, j + 1, 1, 1); }
    }
    for (j = 0; j < 12; j++) for (i = 0; i < 12; i++) if (on(i, j)) {
      var lit = !on(i - 1, j - 1) || (!on(i, j - 1)); x.fillStyle = lit ? hi : col;
      if (on(i, j + 1) && on(i + 1, j) && !lit) x.fillStyle = col;
      if (!on(i, j + 1) || !on(i + 1, j + 1)) x.fillStyle = lit ? hi : shade(col);
      x.fillRect(i + 1, j + 1, 1, 1);
    }
    return (CLC[k] = c);
  }
  function shade(c) { return c === G.b ? G.c : c === '#9CF06A' ? '#52B84E' : c; }
  function clover(ctx, cx, cy, k, sy, flash, rr) {
    var c = flash ? cloverC('#E8FFD0', '#FFFFFF', G.line) : rr >= 1 ? cloverC('#5E9C58', '#9CC488', G.line) : rr > 0 ? cloverC('#68BE5C', '#C0E8A0', G.line) : cloverC(G.b, G.hi, G.line);
    var w = 14 * k, h = R(14 * k * (sy || 1));
    ctx.drawImage(tint(c, INK), R(cx - w / 2) + 2, R(cy - h / 2) + 2, w, h);
    ctx.drawImage(c, R(cx - w / 2), R(cy - h / 2), w, h);
  }
  function px(ctx, x, y, s, col) { ctx.fillStyle = col; ctx.fillRect(R(x - s / 2), R(y - s / 2), s, s); }
  function plus(ctx, x, y, s, col) { x = R(x); y = R(y); ctx.fillStyle = col; ctx.fillRect(x - s, y - s * 3, s * 2, s * 6); ctx.fillRect(x - s * 3, y - s, s * 6, s * 2); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - s, y - s, s * 2, s * 2); }
  /* a burst of hard pixel sparks: deterministic from the seed, born at t0, gravity g */
  function burst(ctx, t, t0, x, y, n, seed, o) {
    o = o || {}; var age = t - t0, life = o.life || 520; if (age < 0 || age > life) return;
    var u = age / life, cols = o.cols || [G.hi, G.a, CREAM, '#FFFFFF'];
    for (var i = 0; i < n; i++) {
      var a = (o.a0 != null ? o.a0 : 0) + (o.spread != null ? o.spread : Math.PI * 2) * (i + hash(seed, i) * 0.8) / n;
      var sp = (o.sp || 0.55) * (0.55 + hash(seed, i + 50) * 0.9);
      var d = sp * age * (1 - 0.45 * u), gy = (o.g == null ? 0.0006 : o.g) * age * age;
      var s = (o.s || 4) * (u < 0.6 ? 1 : 0.5); if (hash(seed, i + 9) < 0.3) s = Math.max(2, s / 2);
      if (u > 0.7 && hash(seed, i + 77) < (u - 0.7) * 3) continue;
      var X = x + Math.cos(a) * d * (o.ax || 1), Y = y + Math.sin(a) * d + gy;
      if (hash(seed, i + 3) < 0.2 && u < 0.5) plus(ctx, X, Y, 2, cols[i % cols.length]); else px(ctx, X, Y, s, cols[i % cols.length]);
    }
  }
  /* a ring of hard pixels (shockwave) */
  /* impact streaks: short thick pixel dashes flying outward (a shockwave without a thin line) */
  function ring(ctx, t, t0, x, y, r0, r1, dur, col, th, ay) {
    var age = t - t0; if (age < 0 || age > dur) return;
    var u = eOut(age / dur), n = 14; th = th || 6; ay = ay || 1;
    ctx.fillStyle = col;
    for (var i = 0; i < n; i++) {
      var a = (i + 0.5 * hash(i, R(t0))) / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a) * ay;
      var ra = lerp(r0, r1, u) * (0.8 + 0.4 * hash(i + 5, R(t0))), len = (1 - u) * (r1 - r0) * 0.35 + th;
      for (var k = 0; k < len; k += th) {
        var w = R(th * (1 - u * 0.6)) || 2;
        ctx.fillRect(R(x + ca * (ra + k) - w / 2), R(y + sa * (ra + k) - w / 2), w, w);
      }
    }
  }
  /* a soft pixel plate (rounded by stepped corners) */
  function plate(ctx, x, y, w, h, fillCol, lineCol, rr) {
    x = R(x); y = R(y); w = R(w); h = R(h); rr = rr || 6;
    ctx.fillStyle = lineCol || NAVY;
    ctx.fillRect(x + rr, y - 2, w - 2 * rr, h + 4); ctx.fillRect(x - 2, y + rr, w + 4, h - 2 * rr);
    ctx.fillRect(x + rr / 2, y + rr / 2 - 2 - 2, w - rr, h - rr + 8); ctx.fillRect(x + rr / 2 - 4, y + rr / 2, w - rr + 8, h - rr);
    ctx.fillStyle = fillCol;
    ctx.fillRect(x + rr, y, w - 2 * rr, h); ctx.fillRect(x, y + rr, w, h - 2 * rr); ctx.fillRect(x + rr / 2, y + rr / 2, w - rr, h - rr);
  }

  /* ---------------------------------------------------------------- the generic beat: anticipation, impact + hit-stop, follow-through */
  function env(t, ti, o) {
    o = o || {}; var ant = o.ant || 100, hs = o.hs || 80, ft = o.ft || 330, P = o.P || 1.3, sq = o.sq == null ? 0.18 : o.sq;
    var d = t - ti;
    if (d < -ant || d > hs + ft) return { s: 1, sx: 1, sy: 1, dy: 0, ph: 'rest', u: d > 0 ? 1 : 0 };
    if (d < 0) { var u = (d + ant) / ant, e = u * u; return { s: 1, sx: 1 + 0.08 * e, sy: 1 - sq * e, dy: R(4 * e), ph: 'ant', u: u }; }
    if (d <= hs) return { s: P, sx: 1, sy: 1, dy: -2, ph: 'hit', u: 0 };
    var v = (d - hs) / ft;
    return { s: 1 + (P - 1) * Math.exp(-4.2 * v) * Math.cos(v * Math.PI * 2.6) * (1 - v * v * v), sx: 1, sy: 1, dy: 0, ph: 'ft', u: v };
  }

  /* ---------------------------------------------------------------- the counter */
  var LEAD = { 1: 560, 2: 600, 3: 660, 4: 300, 5: 520 };
  function create(target, opts) {
    opts = opts || {};
    var V = opts.variant || 1, CX = opts.chestX || 640, CT = opts.chestTop || 450, OY = opts.oddsY || 628;
    var E = [{ t: -1e9, ti: -1e9, v: opts.start || 1, prev: opts.start || 1, cause: null, odds: null }];
    var clock = 0;
    function last() { return E[E.length - 1]; }
    function impactOf(ev, prevV) {
      if (V === 2) { var n = nTicks(prevV, ev.v); return ev.t + 150 + tickSpan(n) + 80; }
      if (V === 5) { return ev.t + 480 + 80 * (digits(ev.v) - 1); }
      return ev.t + LEAD[V];
    }
    var api = {
      variant: V,
      set: function (value, cause, t) {
        if (t == null) t = clock;
        var p = last(), ev = { t: t, v: value, prev: p.v, cause: cause || null, odds: p.odds, oddsPrev: p.odds, idx: E.length };
        ev.ti = impactOf(ev, p.v); E.push(ev); return api;
      },
      odds: function (name, oneIn, t) {
        if (t == null) t = clock;
        var p = last(), o = { name: name, n: oneIn };
        if (p.t === t || E.length === 1) { p.odds = o; if (E.length === 1) p.oddsPrev = o; } else { E.push({ t: t, ti: t + 200, v: p.v, prev: p.v, cause: null, odds: o, oddsPrev: p.odds, idx: E.length, oddsOnly: true }); }
        return api;
      },
      reset: function () { E.length = 1; },
      events: E,
      draw: function (ctx, t) { clock = t; ctx.save(); ctx.imageSmoothingEnabled = false; DRAW[V](ctx, t, E, { CX: CX, CT: CT, OY: OY }); ctx.restore(); }
    };
    return api;
  }
  function at(E, t) {           // the latest event whose impact has happened, and the next pending one
    var cur = E[0], pend = null;
    for (var i = 1; i < E.length; i++) { if (E[i].ti <= t) cur = E[i]; else if (E[i].t <= t + 900 && !pend) pend = E[i]; }
    return { cur: cur, pend: pend };
  }
  function causeEv(E, t, win) { var c = null; for (var i = 1; i < E.length; i++) if (E[i].cause && E[i].t <= t && t < E[i].t + win) c = E[i]; return c; }
  function causeParts(cause) {             // "GOLD CHEST x4" -> { m: "x4", name: "GOLD CHEST" }
    var m = /(.*?)\s*(x[\d.,]+)\s*$/.exec(cause || '');
    return m ? { m: m[2], name: m[1] } : { m: cause || '', name: '' };
  }
  function mult(cause) { var p = causeParts(cause); return parseFloat(p.m.slice(1).replace(/,/g, '')) || 1; }
  function causeSt(cause) { return /CHEST/.test(cause || '') ? 'cream' : 'ice'; }

  /* ---------------------------------------------------------------- the odds line (variants 1, 2, 3, 5) */
  function oddsStr(o) { return typeof o.n === 'number' ? '1 in ' + fmt(o.n) : String(o.n); }
  function oddsLine(ctx, t, E, L, F) {
    F = F || 44;
    var a = at(E, t), cur = a.cur, o = cur.odds; if (!o) return;
    var ti = cur.ti + 140, d = t - ti, prev = cur.oddsPrev;
    var showPrev = d < 0 && prev && prev !== o, oo = showPrev ? prev : o;
    var sy = 1, s = 1, flash = 0;
    if (d >= -100 && d < 0 && prev && prev !== o) sy = 1 - eIn((d + 100) / 100) * 0.85;
    if (d >= 0 && d < 420) { s = 1 + 0.22 * Math.exp(-5 * d / 420) * Math.cos(d / 420 * Math.PI * 2.4); flash = d < 360 ? 1 : 0; }
    var Fs = F * s, y = L.OY;
    var parts = [['NEXT: ', ST.creamS], [oo.name + ' ', rarSt(oo.name)], [oddsStr(oo), flash ? ST.luckS : ST.creamS]];
    var tw = 0; parts.forEach(function (p) { tw += measure(p[0], Fs, p[1]); });
    var x = L.CX - tw / 2;
    parts.forEach(function (p) { var r = text(ctx, p[0], Fs, p[1], x, y, 'l', 1, sy); x += r.w + (p[0].slice(-1) === ' ' ? 0 : 0); });
    if (d >= 0 && d < 500) burst(ctx, t, ti, L.CX + tw / 2 - 30, y, 8, cur.idx * 7 + 3, { sp: 0.3, s: 4, life: 450, g: 0.0003 });
  }

  /* ---------------------------------------------------------------- V1 SNIPE: "LUCK x1" between clovers; the cause pops above and dives in;
     at x100+ the number drops onto its own line and grows (Snipe board 1). */
  function v1Layout(v) {
    if (v < 100) return { split: false, F: 72, lF: 72, ly: 96, ny: 96 };
    var F = v < 1000 ? 112 : v < 10000 ? 140 : v < 50000 ? 176 : v < 200000 ? 208 : 248;
    var lF = 52, ly = 60;
    var capN = F * 0.62;
    return { split: true, F: F, lF: lF, ly: ly, ny: R(ly + lF * 0.31 + 14 + capN / 2) };
  }
  function v1(ctx, t, E, L) {
    var a = at(E, t), cur = a.cur, prev = cur.prev;
    var e = { s: 1, sx: 1, sy: 1, dy: 0, ph: 'rest' };
    var nx = a.pend; if (nx && !nx.oddsOnly) { var ea = env(t, nx.ti, { ant: 110 }); if (ea.ph === 'ant') e = ea; }
    if (e.ph === 'rest' && cur.idx) { e = env(t, cur.ti, { ant: 110, hs: 80, ft: 330, P: 1.32 }); if (e.ph === 'ant') e = { s: 1, sx: 1, sy: 1, dy: 0, ph: 'rest' }; }
    /* layout morph old -> new over the follow-through */
    var A = v1Layout(prev), B = v1Layout(cur.v), u = 1;
    if (cur.idx && t >= cur.ti) u = clamp((t - cur.ti - (A.split === B.split ? 80 : 190)) / 320, 0, 1);
    var mu = u >= 1 ? 1 : eBack(u, 1.4), M = A.split === B.split ? 1 : mu;
    var My = A.split === B.split ? 1 : (u >= 1 ? 1 : eBack(clamp(u * 1.8, 0, 1), 1.2));
    var F = lerp(A.F, B.F, mu), lF = lerp(A.lF, B.lF, M), ly = lerp(A.ly, B.ly, My), ny = lerp(A.ny, B.ny, My);
    var split = B.split ? (M > 0.02) : false;
    var Fn = F * e.s, lFs = lF * (B.split ? 1 : e.s);
    var vStr = 'x' + fmt(cur.v);
    var flash = cur.idx && t >= cur.ti && t < cur.ti + 80 + 70;
    var rr = rest(E, t), stL = pick('luck', rr);
    var stN = flash ? ST.flash : stL;
    var big = cur.v >= 1000, gl = big ? ((t % 3200) / 1500) : null;
    var dy = e.dy, sy = e.sy, sx = e.sx;
    var numBox;
    if (!split) {
      var w1 = measure('LUCK ', lFs, ST.luck), w2 = measure(vStr, Fn, stN), x0 = 640 - (w1 + w2) / 2;
      var r1 = text(ctx, 'LUCK ', lFs, stL, x0, ly + dy, 'l', sx, sy);
      numBox = text(ctx, vStr, Fn, stN, r1.x1 + R(lFs * 0.22), ny + dy, 'l', sx, sy, gl);
      var cw = (w1 + w2) / 2 + 44;
      clover(ctx, 640 - cw - 4, ly + dy, 4, sy, flash, rr); clover(ctx, 640 + cw + 10, ly + dy, 4, sy, flash, rr);
    } else {
      /* the word stays small on top between clovers; the number its own line */
      var lx = lerp(640 - (measure('LUCK ', A.lF, ST.luck) + measure('x' + fmt(prev), A.F, ST.luck)) / 2 + measure('LUCK', A.lF, ST.luck) / 2, 640, My);
      text(ctx, 'LUCK', lFs, stL, lx, ly + (B.split ? 0 : dy), 'c');
      var lw = measure('LUCK', lFs, ST.luck) / 2 + 40;
      clover(ctx, lx - lw, ly, 3, 1, flash, rr); clover(ctx, lx + lw + 6, ly, 3, 1, flash, rr);
      var nxp = lerp(640 + (measure('LUCK ', A.lF, ST.luck) - measure('x' + fmt(prev), A.F, ST.luck)) / 2 + measure('x' + fmt(prev), A.F, ST.luck) / 2 + (A.split ? -A.F * 0 : 0), 640, My);
      if (A.split) nxp = 640;
      numBox = text(ctx, vStr, Fn, stN, nxp, ny + dy, 'c', sx, sy, gl);
      if (big && rr < 1) idleTwinkle(ctx, t, numBox, cur.v);
    }
    if (cur.idx) {
      ring(ctx, t, cur.ti + 80, (numBox.x0 + numBox.x1) / 2, (numBox.y0 + numBox.y1) / 2, 20, 60 + (numBox.x1 - numBox.x0) * 0.6, 320, G.hi, 6, 0.55);
      burst(ctx, t, cur.ti + 80, (numBox.x0 + numBox.x1) / 2, (numBox.y0 + numBox.y1) / 2, 22, cur.idx * 13, { sp: 0.75, s: 6, life: 560 });
    }
    /* the cause: a comet from the chest, pops ABOVE the counter big, hangs (read it), then dives into the number */
    var c = causeEv(E, t, 640);
    if (c) v1Cause(ctx, t, c, L, numBox, c.ti <= t ? null : null);
    oddsLine(ctx, t, E, L);
  }
  function idleTwinkle(ctx, t, b, v) {
    var n = v >= 100000 ? 5 : 3;
    for (var i = 0; i < n; i++) {
      var per = 900 + i * 170, ph = (t + i * 400) % per, k = Math.floor((t + i * 400) / per);
      if (ph > 260) continue;
      var x = lerp(b.x0, b.x1, hash(k, i + 1)), y = lerp(b.y0 - 6, b.y1 + 6, hash(k, i + 7));
      var s = ph < 90 || ph > 180 ? 1 : 2; plus(ctx, x, y, s, G.hi);
    }
  }
  function v1Cause(ctx, t, c, L, nb) {
    var d = t - c.t, p = causeParts(c.cause), st = ST[causeSt(c.cause)];
    var hx = 640, hy = 34, sx = L.CX, sy = L.CT - 10, side = nb.y0 > 90;
    if (side) { hx = 640; hy = nb.y1 + 64; }
    var tx = (nb.x0 + nb.x1) / 2, ty = (nb.y0 + nb.y1) / 2;
    if (d < 180) {          // comet up from the chest
      var u = eIO(d / 180);
      for (var k = 0; k < 7; k++) { var uu = clamp(u - k * 0.05, 0, 1); px(ctx, lerp(sx, hx, uu) + Math.sin(uu * 6) * 10, lerp(sy, hy, uu), k < 2 ? 10 : 8 - k, k < 1 ? '#FFFFFF' : st === ST.cream ? CREAM : ICE2); }
      return;
    }
    var F = 92, s = 1, x = hx, y = hy;
    var dp = d - 180;
    if (dp < 130) s = dp < 70 ? lerp(0.3, 1.35, eOut(dp / 70)) : lerp(1.35, 1, eOut((dp - 70) / 60));
    if (dp >= 300) { var v = eIn((dp - 300) / 80); if (dp >= 380) return; x = lerp(hx, tx, v); y = lerp(hy, ty, v); s = lerp(1, 0.55, v); }
    var wob = dp >= 130 && dp < 300 ? R(Math.sin(dp / 40) * 2) : 0;
    var r = text(ctx, p.m, F * s, st, x, y + wob, 'c');
    if (p.name && dp < 300) { if (side) text(ctx, p.name, 30, ST.creamS, x, r.y1 + 22, 'c'); else text(ctx, p.name, 30, ST.creamS, r.x1 + 16, y + wob, 'l'); }
    if (dp < 200) burst(ctx, t, c.t + 180, hx, hy, 12, c.idx * 31, { sp: 0.5, s: 4, life: 300, cols: [CREAM, '#FFFFFF', ICE2] });
  }

  /* ---------------------------------------------------------------- V2 HIS COUNT: counts up 9, 10, 11 ... faster and faster, then SLAMS */
  function nTicks(a, b) { return clamp(Math.floor(b - a) - 1, 0, 6); }
  function tickSpan(n) { return n === 0 ? 0 : [0, 110, 180, 235, 280, 310, 330][n]; }
  function tickTimes(ev) {
    var n = nTicks(ev.prev, ev.v), span = tickSpan(n), out = [], acc = 0, w = [];
    for (var i = 0; i < n; i++) w.push(1 / (1 + i * 0.55));
    var sw = w.reduce(function (s, q) { return s + q; }, 0);
    for (i = 0; i < n; i++) { out.push(ev.t + 150 + R(acc)); acc += w[i] / sw * span; }
    return out;
  }
  function v2(ctx, t, E, L) {
    var a = at(E, t), cur = a.cur, nx = a.pend && !a.pend.oddsOnly ? a.pend : null;
    var shown = cur.v, tick = -1, tickT = 0;
    if (nx && t >= nx.t + 150) { var tt = tickTimes(nx); for (var i = 0; i < tt.length; i++) if (t >= tt[i]) { tick = i; tickT = tt[i]; } if (tick >= 0) shown = nx.prev + tick + 1; }
    var e = { s: 1, sx: 1, sy: 1, dy: 0, ph: 'rest' };
    if (nx) { var ea = env(t, nx.ti, { ant: 80, sq: 0.25 }); if (ea.ph === 'ant') e = ea; }
    if (e.ph === 'rest' && cur.idx) { var eb = env(t, cur.ti, { hs: 90, ft: 300, P: 1.5 }); if (eb.ph !== 'ant') e = eb; }
    var F = shown < 100 ? 84 : shown < 10000 ? 92 : 104;
    var ts = 1, tdy = 0;
    if (tick >= 0 && e.ph === 'rest') { var td = t - tickT; ts = td < 34 ? 1.12 : td < 67 ? 1.05 : 1; tdy = td < 34 ? -4 : 0; }
    var Fs = F * e.s * ts, str = 'x' + fmt(shown);
    var hit = e.ph === 'hit', shake = hit ? [[4, -2], [-4, 2], [3, 3], [-3, -1]][Math.floor(t / 33) % 4] : [0, 0];
    if (e.ph === 'ft' && e.u < 0.25) shake = [[2, 0], [-2, 1]][Math.floor(t / 33) % 2];
    var rr = rest(E, t), cy = 74 + e.dy + tdy + shake[1], st = hit || (e.ph === 'ft' && e.u < 0.15) ? ST.flash : pick('cream', rr);
    /* the plate: soft, dark, grows with the number */
    var wN0 = measure(str, F, ST.cream), wN = measure(str, Fs, ST.cream), pw = 120 + wN + 40, px0 = 640 - (120 + wN0 + 40) / 2 - (wN - wN0) / 2;
    var plCol = hit ? 'rgba(60,140,70,0.75)' : 'rgba(6,10,24,0.55)';
    plate(ctx, px0 + shake[0], 22, pw, 104, plCol, 'rgba(6,10,24,0.0)', 10);
    clover(ctx, px0 + 44 + shake[0], 58, 4, 1, hit, rr);
    text(ctx, 'LUCK', 34, pick('luckS', rr), px0 + 44 + shake[0], 104, 'c');
    var nb = text(ctx, str, Fs, st, px0 + 92 + wN / 2 + shake[0], cy, 'c', e.sx, e.sy);
    if (tick >= 0 && t - tickT < 160) burst(ctx, t, tickT, nb.x1 + 6, nb.y0 + 4, 3, tick * 17 + nx.idx, { sp: 0.35, s: 4, life: 160, g: 0.0009, a0: -1.2, spread: 1.6 });
    if (cur.idx) {
      var bx = (nb.x0 + nb.x1) / 2, by = (nb.y0 + nb.y1) / 2;
      ring(ctx, t, cur.ti + 30, bx, by, 30, 220, 380, G.a, 8, 0.6);
      ring(ctx, t, cur.ti + 110, bx, by, 20, 140, 300, CREAM, 4, 0.6);
      burst(ctx, t, cur.ti, bx, by, 30, cur.idx * 5, { sp: 0.9, s: 6, life: 600 });
    }
    /* the cause tag: pops beside the counter, waits while it counts, then is swallowed by the slam */
    var c = nx && nx.cause && t >= nx.t ? nx : (cur.cause && t < cur.ti ? cur : null);
    if (c) {
      var p = causeParts(c.cause), d = t - c.t, s = d < 60 ? lerp(0.4, 1.3, eOut(d / 60)) : d < 120 ? lerp(1.3, 1, (d - 60) / 60) : 1;
      var tx = 640 + pw / 2 + 64, ty = 60, k = c.ti - t;
      if (k < 80) { var v = eIn(1 - k / 80); tx = lerp(tx, (nb.x0 + nb.x1) / 2, v); ty = lerp(ty, (nb.y0 + nb.y1) / 2, v); s *= lerp(1, 0.5, v); }
      var r = text(ctx, p.m, 70 * s, ST[causeSt(c.cause)], tx, ty, 'c');
      if (p.name && k > 80) text(ctx, p.name, 28, ST.creamS, tx, r.y1 + 20, 'c');
      if (d < 260) burst(ctx, t, c.t, tx, ty, 10, c.idx * 3, { sp: 0.4, s: 4, life: 260, cols: [CREAM, ICE2, '#FFFFFF'] });
    }
    oddsLine(ctx, t, E, L);
  }

  /* ---------------------------------------------------------------- V3 CHIPS (Roll For Units): each cause stays as a chip; they multiply into the total */
  function chipCol(m) { return m <= 2 ? RAR.UNCOMMON : m <= 4 ? RAR.RARE : m <= 8 ? RAR.EPIC : m <= 999 ? RAR.MYTHICAL : RAR.CALAMITY; }
  function lighten(hex, k) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; r = R(r + (255 - r) * k); g = R(g + (255 - g) * k); b = R(b + (255 - b) * k); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function darken(hex, k) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return 'rgb(' + R(r * (1 - k)) + ',' + R(g * (1 - k)) + ',' + R(b * (1 - k)) + ')'; }
  function chipLabel(cause) { var p = causeParts(cause); var nm = /GOLD/.test(p.name) ? 'GOLD' : /KRAKEN/.test(p.name) ? 'KRAKEN' : ''; return { m: p.m, nm: nm }; }
  function chipW(cause) { var l = chipLabel(cause); return 28 + measure(l.m, 46, ST.white) + (l.nm ? 10 + measure(l.nm, 28, ST.creamS) : 0); }
  function chip(ctx, x, y, cause, s, lift, lit, sq, rr) {
    var l = chipLabel(cause), col = chipCol(mult(cause)); if (rr >= 1) col = mixHex(col, '#2A3040', 0.45); else if (rr > 0) col = mixHex(col, '#2A3040', 0.22);
    var w = chipW(cause) * s, h = 54 * s * (sq || 1);
    var X = R(x - w / 2), Y = R(y - h / 2 - lift);
    ctx.fillStyle = INK; ctx.fillRect(X + 4, Y + 4, R(w), R(h));
    plate(ctx, X, Y, w, h, lit ? lighten(col, 0.55) : col, NAVY, 8);
    ctx.fillStyle = lighten(col, lit ? 0.8 : 0.35); ctx.fillRect(X + 8, Y + 4, R(w) - 16, 4);
    ctx.fillStyle = darken(col, 0.3); ctx.fillRect(X + 8, Y + R(h) - 8, R(w) - 16, 4);
    var r = text(ctx, l.m, 46 * s, pick('white', rr || 0), X + 14 * s, Y + h / 2, 'l', 1, sq || 1);
    if (l.nm) text(ctx, l.nm, 28 * s, ST.creamS, r.x1 + 10 * s, Y + h / 2 + 2, 'l', 1, sq || 1);
    return { x0: X, x1: X + R(w), y: Y + h / 2 };
  }
  function v3(ctx, t, E, L) {
    var a = at(E, t), cur = a.cur, nx = a.pend && !a.pend.oddsOnly ? a.pend : null;
    /* the chips on the row now: every cause since the last chest-set cause (KRAKEN'S CHEST sets, the others multiply) */
    var evs = E.filter(function (e) { return e.cause && e.t <= t; }), row = [], resetAt = null;
    evs.forEach(function (e) { if (/KRAKEN/.test(e.cause)) { resetAt = e; row = []; } row.push(e); });
    var old = []; if (resetAt) { var before = E.filter(function (e) { return e.cause && e.t < resetAt.t; }); old = before; }
    var GAP = 12, eqW = 50, totStr = 'x' + fmt(cur.v);
    var e = { s: 1, sx: 1, sy: 1, dy: 0, ph: 'rest' };
    if (nx) { var ea = env(t, nx.ti, { ant: 100 }); if (ea.ph === 'ant') e = ea; }
    if (e.ph === 'rest' && cur.idx) { var eb = env(t, cur.ti, { hs: 80, ft: 330, P: 1.35 }); if (eb.ph !== 'ant') e = eb; }
    var TF = cur.v < 1000 ? 88 : cur.v < 100000 ? 80 : 72;
    var tw = 60 + measure(totStr, TF, ST.luck);
    /* row width: chips that have landed or are flying take their slot (slot opens while the chip flies) */
    function slotW(ev) { var d = t - ev.t; return (chipW(ev.cause) + GAP) * clamp((d - 60) / 260, 0, 1); }
    var rw = 0; row.forEach(function (ev) { rw += slotW(ev); });
    var full = rw + (row.length ? eqW : 0) + tw, x = 640 - full / 2, Y = 82;
    /* the dropped chips of the previous chain fall away */
    if (resetAt && t - resetAt.t < 260) {
      var ox = 640 - 300, d0 = t - resetAt.t;
      old.forEach(function (ev, i) { var w = chipW(ev.cause); chip(ctx, ox + w / 2, Y + eIn(d0 / 260) * 120 + i * 0, ev.cause, 1 - 0.4 * d0 / 260, 0, false); ox += w + GAP; });
    }
    var slots = [];
    row.forEach(function (ev) { var w = chipW(ev.cause), sw = slotW(ev); slots.push({ ev: ev, cx: x + w / 2, w: w }); x += sw; });
    var eqX = x + 4; x += row.length ? eqW : 0;
    var totX = x;
    /* multiply sweep: after the newest chip lands, each chip lights in turn, then the total slams */
    var sweepEv = nx && t >= nx.t + 420 ? nx : (cur.idx && t < cur.ti + 200 ? cur : null);
    slots.forEach(function (sl, i) {
      var d = t - sl.ev.t, w = sl.w;
      if (d < 420) {                         // flying in from the chest
        var u = d < 120 ? 0 : eIO((d - 120) / 300), s = d < 60 ? lerp(0.3, 1.25, eOut(d / 60)) : d < 120 ? lerp(1.25, 1, (d - 60) / 60) : 1;
        var fx = lerp(L.CX, sl.cx, u), fy = lerp(L.CT - 40, Y, u) - Math.sin(u * Math.PI) * 120;
        if (u > 0) for (var k = 1; k < 5; k++) { var uu = clamp(u - k * 0.06, 0, 1); px(ctx, lerp(L.CX, sl.cx, uu), lerp(L.CT - 40, Y, uu) - Math.sin(uu * Math.PI) * 120, 8 - k, lighten(chipCol(mult(sl.ev.cause)), 0.4)); }
        chip(ctx, fx, fy, sl.ev.cause, s, 0, d < 60);
        if (d < 200) burst(ctx, t, sl.ev.t, L.CX, L.CT - 40, 12, sl.ev.idx * 11, { sp: 0.45, s: 4, life: 300, cols: [lighten(chipCol(mult(sl.ev.cause)), 0.5), '#FFFFFF'] });
        return;
      }
      var lift = 0, lit = false, sq = 1;
      if (d < 480) sq = d < 453 ? 0.8 : 0.92;     // lands: squash
      if (sweepEv) { var sd = t - (sweepEv.t + 440 + i * 50); if (sd >= 0 && sd < 90) { lit = sd < 50; lift = sd < 50 ? 6 : 2; } }
      chip(ctx, sl.cx, Y, sl.ev.cause, 1, lift, lit, sq, rest(E, t));
      if (d < 640 && d >= 420) burst(ctx, t, sl.ev.t + 420, sl.cx, Y + 20, 8, sl.ev.idx * 19, { sp: 0.3, s: 4, life: 220, a0: Math.PI, spread: Math.PI, g: 0.001 });
    });
    if (row.length) text(ctx, '=', 56, ST.creamS, eqX + eqW / 2 - 6, Y, 'c');
    /* sweep spark travelling to the total */
    if (sweepEv) { var n = slots.length, s0 = sweepEv.t + 440 + n * 50 - 30, sd2 = t - s0; if (sd2 >= -20 && sd2 < 60 && n) { var uu2 = clamp(sd2 / 60, 0, 1); plus(ctx, lerp(eqX, totX + 30, uu2), Y, 3, '#FFFFFF'); } }
    var Fs = TF * e.s, flash = e.ph === 'hit' || (e.ph === 'ft' && e.u < 0.15), rr = rest(E, t);
    text(ctx, 'LUCK', 30, pick('luckS', rr), totX + tw / 2 + 10, Y - 52, 'c');
    clover(ctx, totX + 22, Y + e.dy, 3, e.sy, flash, rr);
    var nb = text(ctx, totStr, Fs, flash ? ST.flash : pick('luck', rr), totX + 48, Y + e.dy, 'l', e.sx, e.sy);
    if (cur.idx) burst(ctx, t, cur.ti + 80, (nb.x0 + nb.x1) / 2, Y, 20, cur.idx * 23, { sp: 0.7, s: 6, life: 520 });
    if (cur.idx) ring(ctx, t, cur.ti + 80, (nb.x0 + nb.x1) / 2, Y, 20, 120, 320, G.hi, 6, 0.6);
    oddsLine(ctx, t, E, L);
  }

  /* ---------------------------------------------------------------- V4 ONE GREEN (RNG Heroes): a calm fixed chip; the odds line is the star */
  function oddsSteps(a, b) {      // the "N" rolls from a down to b through rounder numbers
    if (typeof a !== 'number' || typeof b !== 'number' || a === b) return [b];
    var out = [], n = 7; for (var i = 1; i <= n; i++) { var v = Math.exp(lerp(Math.log(a), Math.log(b), i / n)); v = v > 30 ? R(v / 5) * 5 : R(v); if (!out.length || out[out.length - 1] !== v) out.push(v); }
    out[out.length - 1] = b; return out;
  }
  function v4(ctx, t, E, L) {
    var a = at(E, t), cur = a.cur, nx = a.pend && !a.pend.oddsOnly ? a.pend : null;
    var e = { s: 1, sx: 1, sy: 1, dy: 0, ph: 'rest' };
    if (nx) { var ea = env(t, nx.ti, { ant: 100, sq: 0.0 }); if (ea.ph === 'ant') e = { s: 1 - 0.06 * ea.u * ea.u, ph: 'ant' }; }
    if (e.ph === 'rest' && cur.idx) { var eb = env(t, cur.ti, { hs: 70, ft: 300, P: 1.25 }); if (eb.ph !== 'ant') e = eb; }
    var flash = cur.idx && t >= cur.ti && t < cur.ti + 70 + 66, rr = rest(E, t);
    var plCol = rr >= 1 ? '#2A6A3C' : rr > 0 ? '#2B7B40' : '#2B8C44';
    var s = e.s, W0 = 236, H0 = 72, cx = 36 + W0 / 2, cy = 34 + H0 / 2, w = R(W0 * s / 2) * 2, h = R(H0 * s / 2) * 2;
    plate(ctx, cx - w / 2 + 4, cy - h / 2 + 4, w, h, INK, INK, 10);
    plate(ctx, cx - w / 2 - 3, cy - h / 2 - 3, w + 6, h + 6, '#5CC46C', '#5CC46C', 12);
    plate(ctx, cx - w / 2, cy - h / 2, w, h, flash ? '#C8FFB8' : plCol, G.line, 10);
    ctx.fillStyle = flash ? '#FFFFFF' : rr >= 1 ? '#3E8A50' : '#4DB45E'; ctx.fillRect(R(cx - w / 2 + 10), R(cy - h / 2 + 4), w - 20, 4);
    ctx.fillStyle = flash ? '#A8F0A0' : '#1F6A34'; ctx.fillRect(R(cx - w / 2 + 10), R(cy + h / 2 - 8), w - 20, 4);
    clover(ctx, cx - w / 2 + R(40 * s), cy, s > 1.12 ? 5 : 4, 1, flash, rr);
    text(ctx, 'x' + fmtK(cur.v), 64 * s, pick('white', rr), cx - w / 2 + R(76 * s), cy, 'l');
    if (cur.idx) { for (var i = 0; i < 4; i++) { var dd = t - cur.ti - 70; if (dd >= 0 && dd < 300) plus(ctx, cx + [-120, 120, -90, 110][i] * (1 + dd / 600), cy + [-40, -36, 44, 40][i] * (1 + dd / 600), dd < 150 ? 3 : 2, G.hi); } }
    /* the cause: small and calm, floats up off the chest */
    var c = causeEv(E, t, 700);
    if (c) { var d = t - c.t, p = causeParts(c.cause), al = d < 500; if (al) { var r = text(ctx, p.m, d < 80 ? lerp(30, 58, d / 80) : 58, ST[causeSt(c.cause)], L.CX, L.CT - 30 - R(eOut(d / 500) * 40), 'c'); if (p.name) text(ctx, p.name, 26, ST.creamS, L.CX, r.y1 + 18, 'c'); } }
    v4Odds(ctx, t, E, L);
  }
  function v4Odds(ctx, t, E, L) {
    var a = at(E, t), cur = a.cur, o = cur.odds; if (!o) return;
    var prev = cur.oddsPrev || o, t0 = cur.ti + 60;
    var steps = (prev === o || prev.name !== o.name) ? [o.n] : oddsSteps(prev.n, o.n);
    var n = steps.length, span = 60 * n + 20, k = -1, kT = t0;
    var gaps = []; for (var i = 0; i < n; i++) gaps.push(R(110 * Math.pow(0.78, i)));
    var acc = t0; for (i = 0; i < n; i++) { if (t >= acc) { k = i; kT = acc; } acc += gaps[i]; }
    var landT = acc - gaps[n - 1];
    var show = k < 0 ? prev : (k === n - 1 ? o : { name: prev.name, n: steps[k] });
    if (k === n - 1) show = o;
    var nameSwap = prev.name !== o.name, nameShow = (k === n - 1 || (!nameSwap && k >= 0)) ? o.name : prev.name;
    var y1 = L.OY - 22, y2 = L.OY + 40;
    /* line 1: NEXT: <name in its rarity colour> */
    var nsy = 1; if (nameSwap && k === n - 1) { var dn = t - kT; if (dn < 120) nsy = dn < 40 ? 0.3 : lerp(1.4, 1, (dn - 40) / 80); }
    var w1 = measure('NEXT: ', 44, ST.creamS), w2 = measure(nameShow, 44, rarSt(nameShow)), x = L.CX - (w1 + w2) / 2;
    text(ctx, 'NEXT: ', 44, ST.creamS, x, y1, 'l'); text(ctx, nameShow, 44, rarSt(nameShow), x + w1, y1, 'l', 1, nsy);
    /* line 2: the big "1 in N" that rolls */
    var str = typeof show.n === 'number' ? '1 in ' + fmt(show.n) : String(show.n);
    var sc = 1, dy = 0, landed = k === n - 1, dl = t - landT;
    if (k >= 0 && !landed) { var td = t - kT; dy = td < 33 ? -10 : td < 66 ? -3 : 0; }
    if (landed && prev !== o) { if (dl < 80) sc = 1.32; else if (dl < 400) sc = 1 + 0.32 * Math.exp(-4.5 * (dl - 80) / 320) * Math.cos((dl - 80) / 320 * Math.PI * 2.4); }
    var st = landed && prev !== o && dl < 520 ? (dl < 80 ? ST.flash : ST.luck) : ST.cream;
    var r = text(ctx, str, 96 * sc, st, L.CX, y2 + dy, 'c');
    if (k >= 0 && !landed) px(ctx, r.x1 + 14, y2 - 18 + (t % 66 < 33 ? 0 : 6), 6, G.a);
    if (landed && prev !== o) { burst(ctx, t, landT + 80, L.CX, y2, 26, cur.idx * 41, { sp: 0.75, s: 6, life: 600, ax: 1.6 }); ring(ctx, t, landT + 80, L.CX, y2, 30, 240, 360, G.a, 6, 0.35); }
  }

  /* ---------------------------------------------------------------- V5 REELS (mine): every digit is a reel; the cause pulls them,
     they spin and lock left to right, the last lock is the hit; luck tags (NICE / AMAZING / INSANE LUCK!) */
  function digits(v) { return String(Math.floor(v)).length; }
  function tagFor(v) { return v >= 10000 ? 'INSANE LUCK!' : v >= 100 ? 'AMAZING LUCK!' : v >= 20 ? 'NICE LUCK!' : null; }
  function v5(ctx, t, E, L) {
    var a = at(E, t), cur = a.cur, nx = a.pend && !a.pend.oddsOnly ? a.pend : null;
    var rr = rest(E, t), F = 84, st = pick('luck', rr), cellW = measure('0', F, st) + 2, comW = measure(',', F, st) - 2, xW = measure('x', F, st) - 4;
    var spinning = nx && t >= nx.t + 260, target = spinning ? nx.v : cur.v, from = spinning ? nx.prev : cur.v;
    var s = String(Math.floor(target)), chars = ('x' + fmt(target)).split('');
    var dw = xW; chars.slice(1).forEach(function (ch) { dw += ch === ',' ? comW : cellW; });
    /* plate widens to the new width while the reels spin */
    var wPrev = xW; ('x' + fmt(from)).split('').slice(1).forEach(function (ch) { wPrev += ch === ',' ? comW : cellW; });
    var wu = spinning ? eOut((t - nx.t - 260) / 140) : 1, digW = lerp(wPrev, dw, wu);
    var kick = 0;
    if (nx && t >= nx.t + 200 && t < nx.t + 300) kick = t < nx.t + 240 ? 6 : 3;     // the cause lands in the slot: plate kicks down
    var e = cur.idx ? env(t, cur.ti, { hs: 80, ft: 330, P: 1.0 }) : { ph: 'rest' };
    var hit = e.ph === 'hit', pop = hit ? -8 : e.ph === 'ft' ? R(-8 * Math.exp(-5 * e.u) * Math.cos(e.u * 7.5)) : 0;
    var PW = R(110 + digW + 34), PH = 112, px0 = R(640 - PW / 2), py0 = 22 + kick + pop;
    plate(ctx, px0 + 4, py0 + 4, PW, PH, INK, INK, 12);
    plate(ctx, px0 - 3, py0 - 3, PW + 6, PH + 6, '#2E8C46', '#2E8C46', 14);
    plate(ctx, px0, py0, PW, PH, hit ? '#1C5A30' : 'rgba(10,16,34,0.9)', hit ? G.hi : rr >= 1 ? '#2A6A3C' : '#2E9A4A', 12);
    ctx.fillStyle = hit ? G.hi : rr >= 1 ? '#3A7A44' : G.c; ctx.fillRect(px0 + 12, py0 + 6, PW - 24, 3);
    text(ctx, 'LUCK', 30, pick('luckS', rr), px0 + 54, py0 + 96, 'c');
    clover(ctx, px0 + 54, py0 + 46, 4, 1, hit, rr);
    /* the reel window */
    var wx = px0 + 104, wy = py0 + 10, wh = PH - 20, cy = py0 + PH / 2;
    ctx.save(); ctx.beginPath(); ctx.rect(wx - 6, wy, digW + 22, wh); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(wx - 6, wy, digW + 22, wh);
    var x = wx + R(xW / 2) - 2;
    text(ctx, 'x', F, st, x, cy, 'c'); x += xW;
    var di = 0, nd = s.length, pitch = wh + 4;
    for (var i = 1; i < chars.length; i++) {
      var ch = chars[i];
      if (ch === ',') { text(ctx, ',', F, st, x + comW / 2 - 2, cy, 'c'); x += comW; continue; }
      var col = x + cellW / 2, fin = +ch;
      if (spinning) {
        var lockT = nx.t + 480 + 80 * di, d = t - lockT;
        if (d < 0) {     // spinning: the strip scrolls down and slows into its digit
          var T = lockT - (nx.t + 260), dd = t - (nx.t + 260), pr = function (q) { return 0.026 * (q - 0.35 * q * q / T); };
          var Pend = Math.max(3, R(pr(T))) + di, p = pr(dd) * Pend / pr(T), kk = Math.floor(p), fr = p - kk;
          for (var j = -1; j <= 1; j++) { var k2 = kk + j, dg = (((fin + k2 - Pend) % 10) + 10) % 10; text(ctx, String(dg), F, st, col, cy + R((p - k2) * pitch), 'c'); }
        } else {         // locked: overshoot past and settle
          var ov = d < 100 ? R(Math.sin(clamp(d / 100, 0, 1) * Math.PI) * 14 * (1 - d / 100)) : 0;
          text(ctx, ch, F, d < 66 ? ST.flash : st, col, cy + ov, 'c');
          if (d < 34) text(ctx, String((fin + 1) % 10), F, st, col, cy + ov - pitch, 'c');
        }
      } else {
        text(ctx, ch, F, hit || (e.ph === 'ft' && e.u < 0.12) ? ST.flash : st, col, cy, 'c');
      }
      x += cellW; di++;
    }
    ctx.restore();
    if (spinning) for (di = 0; di < nd; di++) { var lt = nx.t + 480 + 80 * di; burst(ctx, t, lt, wx + xW + 10 + di * cellW + cellW / 2, py0 + PH - 6, 5, nx.idx * 9 + di, { sp: 0.35, s: 4, life: 240, a0: Math.PI * 0.15, spread: Math.PI * 0.7, g: 0.0012 }); }
    if (cur.idx) { burst(ctx, t, cur.ti + 80, 640, py0 + PH / 2, 26, cur.idx * 29, { sp: 0.8, s: 6, life: 560, ax: 1.8 }); }
    /* the cause: a chip from the chest into the plate's slot on the right */
    if (nx && nx.cause && t >= nx.t && t < nx.t + 300) {
      var dd = t - nx.t, p = causeParts(nx.cause), u = eIO(clamp(dd / 220, 0, 1));
      var sx0 = L.CX, sy0 = L.CT - 30, ex = px0 + PW + 4, ey = py0 + PH / 2;
      var fx = lerp(sx0, ex, u), fy = lerp(sy0, ey, u) - Math.sin(u * Math.PI) * 60, sc = dd < 50 ? lerp(0.4, 1.3, dd / 50) : lerp(1.3, 0.8, u);
      text(ctx, p.m, 64 * sc, ST[causeSt(nx.cause)], fx, fy, 'c');
      if (p.name && dd < 200) text(ctx, p.name, 26, ST.creamS, fx, fy + 44, 'c');
    } else {
      var ce = nx && nx.cause && t >= nx.t + 300 ? nx : (cur.cause && t >= cur.ti && t < cur.ti + 500 ? cur : null);
      if (ce) { var p2 = causeParts(ce.cause), fade = ce === cur ? (t - cur.ti) / 500 : 0; if (fade < 0.8) text(ctx, p2.m, 44, ST[causeSt(ce.cause)], px0 + PW + 34, py0 + 26 - R(eOut(fade) * 12), 'c'); }
    }
    /* the luck tag: tilted in pixel steps, pops after the hit, stays until the next pull */
    var tag = tagFor(cur.v);
    if (tag && cur.idx && !(nx && t > nx.t + 120)) {
      var dt = t - cur.ti - 150; if (dt >= 0) {
        var ts = dt < 70 ? lerp(0.4, 1.4, eOut(dt / 70)) : dt < 200 ? lerp(1.4, 1, eOut((dt - 70) / 130)) : 1;
        var bob = dt > 200 ? R(Math.sin(dt / 260) * 2) : 0;
        tilted(ctx, tag, 40 * ts, ST.cream, px0 + PW - 20, py0 + PH + 18 + bob, -0.12);
        if (dt < 300) burst(ctx, t, cur.ti + 150, px0 + PW - 20, py0 + PH + 18, 10, cur.idx * 3 + 1, { sp: 0.45, s: 4, life: 300, cols: [CREAM, '#FFFFFF', G.hi] });
      }
    }
    oddsLine(ctx, t, E, L);
  }
  /* pixel tilt: the text bitmap cut in 4-px columns, each lifted by a whole number of px */
  function tilted(ctx, str, F, st, cx, cy, slope) {
    var r = raster(str, F, st), x0 = R(cx - r.ax - r.w / 2), y0 = R(cy - r.capTop - r.cap / 2);
    for (var x = 0; x < r.W; x += 4) { var off = R((x - r.W / 2) * slope / 2) * 2; ctx.drawImage(r.c, x, 0, 4, r.H, x0 + x, y0 + off, 4, r.H); }
  }

  var DRAW = { 1: v1, 2: v2, 3: v3, 4: v4, 5: v5 };
  window.LUCKC = { ready: ready, create: create, fmt: fmt, _text: text, _measure: measure, ST: ST, RAR: RAR };
})();
