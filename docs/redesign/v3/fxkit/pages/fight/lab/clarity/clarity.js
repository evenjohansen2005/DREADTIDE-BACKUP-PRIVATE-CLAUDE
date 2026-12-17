/* CLARITY SHEET (brief 068). Our figures at their real fight size, in seven bands: A as now, B-G treatments.
   Every treatment is a function on a sprite's art pixels (an offscreen 200 x 150 canvas, feet at 100,130), so it works on any figure.
   Reads shared/people.js, shared/state.js and the m1 enemy cast read-only. The deck background is a copy of the slice's painter (slice.js drawBg). */
(function () {
  'use strict';
  var W = 1280, BAND = 200, FEET = 180, NB = 7, SW = 200, SH = 150, OUT = 0x1a1020;
  var NAMES = ['AS NOW', 'OUTLINE', 'FEWER COLOURS', 'BIG SHAPES', 'TEAM COLOURS', 'STAGE LIGHT', 'ALL IN'], LET = 'ABCDEFG';
  var LINE = [   // feet x, target height (px), side
    { key: 'wren', kind: 'crew', x: 215, want: 115, side: 'us' },
    { key: 'sorrel', kind: 'crew', x: 300, want: 115, side: 'us' },
    { key: 'hero', kind: 'captain', x: 400, want: 135, side: 'us' },
    { key: 'm1_brawler', kind: 'regular', x: 760, want: 130, side: 'them' },
    { key: 'm1_gunner', kind: 'regular', x: 850, want: 130, side: 'them' },
    { key: 'm1_chief', kind: 'elite', x: 940, want: 150, side: 'them' }
  ];
  var DAWN = { sky: '#3A2A5A', sky2: '#7A4A6A', sky3: '#D88A5A', sea: '#3A5A8A', seaL: '#FFC890', rail: '#4A2E1A', post: '#6B4428', railL: '#9A6A3C', under: '#5A3A22', deck: '#7A5030', deckL: '#8E6038', deckD: '#54341C', star: '#FFE8C0' };
  var cv = document.getElementById('sheet'), V = cv.getContext('2d'); V.imageSmoothingEnabled = false;
  var C = window.CLARITY = { ready: false, stats: {}, errors: [], freeze: null, BAND: BAND };

  /* ------------------------------------------------------------ colour helpers */
  function hex(s) { s = s.replace('#', ''); return [parseInt(s.substr(0, 2), 16), parseInt(s.substr(2, 2), 16), parseInt(s.substr(4, 2), 16)]; }
  function rgbI(r, g, b) { return (Math.max(0, Math.min(255, Math.round(r))) << 16) | (Math.max(0, Math.min(255, Math.round(g))) << 8) | Math.max(0, Math.min(255, Math.round(b))); }
  function hexI(s) { var a = hex(s); return rgbI(a[0], a[1], a[2]); }
  function R_(c) { return c >> 16 & 255; } function G_(c) { return c >> 8 & 255; } function B_(c) { return c & 255; }
  function hexS(c) { return '#' + (c | 0x1000000).toString(16).slice(1); }
  function lum(c) { return 0.299 * R_(c) + 0.587 * G_(c) + 0.114 * B_(c); }
  function dist(a, b) { var rm = (R_(a) + R_(b)) / 2, dr = R_(a) - R_(b), dg = G_(a) - G_(b), db = B_(a) - B_(b); return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db); }
  function sat(c) { var mx = Math.max(R_(c), G_(c), B_(c)), mn = Math.min(R_(c), G_(c), B_(c)); return mx ? (mx - mn) / mx * (mx / 255) : 0; }
  function blend(c, t, u) { return rgbI(R_(c) + (R_(t) - R_(c)) * u, G_(c) + (G_(t) - G_(c)) * u, B_(c) + (B_(t) - B_(c)) * u); }
  function mixS(a, b, u) { return hexS(blend(hexI(a), hexI(b), u)); }

  /* ------------------------------------------------------------ sprite <-> pixel arrays (-1 = empty, else 0xRRGGBB) */
  function grab(h, tick, flip) {
    var c = document.createElement('canvas'); c.width = SW; c.height = SH; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    PEOPLE.draw(g, h, 100, 130, { size: 'stage', anim: 'idle', tick: tick, flip: flip });
    var d = g.getImageData(0, 0, SW, SH).data, a = new Int32Array(SW * SH);
    for (var i = 0; i < SW * SH; i++) a[i] = d[i * 4 + 3] > 60 ? (d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]) : -1;
    return a;
  }
  function toCanvas(a) {
    var c = document.createElement('canvas'); c.width = SW; c.height = SH; var g = c.getContext('2d'), im = g.createImageData(SW, SH), d = im.data;
    for (var i = 0; i < a.length; i++) if (a[i] >= 0) { d[i * 4] = R_(a[i]); d[i * 4 + 1] = G_(a[i]); d[i * 4 + 2] = B_(a[i]); d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return c;
  }
  function mapF(frames, m) { return frames.map(function (a) { var b = new Int32Array(a.length); for (var i = 0; i < a.length; i++) b[i] = a[i] < 0 ? -1 : (m[a[i]] !== undefined ? m[a[i]] : a[i]); return b; }); }
  function hist(frames, skipOut) { var h = {}; frames.forEach(function (a) { for (var i = 0; i < a.length; i++) { var v = a[i]; if (v < 0 || (skipOut && v === OUT)) continue; h[v] = (h[v] || 0) + 1; } }); return h; }
  function bbox(a) { var y0 = SH, y1 = -1; for (var i = 0; i < a.length; i++) if (a[i] >= 0) { var y = (i / SW) | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { y0: y0, y1: y1, h: y1 - y0 + 1 }; }

  /* ------------------------------------------------------------ the treatment functions */
  // B: 1 art px outline (#1a1020) on every empty pixel that touches the silhouette (4 neighbours); inner pixels untouched
  function outline(a) {
    var b = Int32Array.from(a);
    for (var y = 0; y < SH; y++) for (var x = 0; x < SW; x++) { var i = y * SW + x; if (a[i] >= 0) continue;
      if ((x > 0 && a[i - 1] >= 0) || (x < SW - 1 && a[i + 1] >= 0) || (y > 0 && a[i - SW] >= 0) || (y < SH - 1 && a[i + SW] >= 0)) b[i] = OUT; }
    return b;
  }
  // C: merge the nearest colours (over all idle frames of the figure) until n remain; the survivor of a pair is the more used one, except that the darkest colour always survives
  function reduce(frames, n) {
    var h = hist(frames, false), cols = Object.keys(h).map(Number), cnt = {}, map = {}, darkest = cols.reduce(function (m, c) { return lum(c) < lum(m) ? c : m; }, cols[0]);
    cols.forEach(function (c) { cnt[c] = h[c]; map[c] = c; });
    var live = cols.slice();
    while (live.length > n) {
      var bi = 0, bj = 1, bd = 1e9;
      for (var i = 0; i < live.length; i++) for (var j = i + 1; j < live.length; j++) { var dd = dist(live[i], live[j]); if (dd < bd) { bd = dd; bi = i; bj = j; } }
      var a = live[bi], b = live[bj], keep = (a === darkest || (b !== darkest && cnt[a] >= cnt[b])) ? a : b, gone = keep === a ? b : a;
      cnt[keep] += cnt[gone]; live.splice(live.indexOf(gone), 1);
      cols.forEach(function (c) { if (map[c] === gone) map[c] = keep; });
    }
    return { map: map, before: cols.length, after: live.length, palette: live, counts: cnt };
  }
  // D part 1: isolated pixels and 1 px stripes take their neighbour's colour (never made empty; the outline is not touched). Two passes.
  function cleanup(a) {
    var cur = a, changed = 0;
    for (var pass = 0; pass < 2; pass++) {
      var b = Int32Array.from(cur);
      for (var y = 1; y < SH - 1; y++) for (var x = 1; x < SW - 1; x++) { var i = y * SW + x, c = cur[i]; if (c < 0 || c === OUT) continue;
        var L = cur[i - 1], Rr = cur[i + 1], U = cur[i - SW], D = cur[i + SW], nb = [L, Rr, U, D].filter(function (v) { return v >= 0 && v !== OUT; });
        if (!nb.length) continue;
        var to = -1;
        if (nb.indexOf(c) < 0) { var f = {}, best = -1, bn = 0; nb.forEach(function (v) { f[v] = (f[v] || 0) + 1; if (f[v] > bn) { bn = f[v]; best = v; } }); to = best; }   // isolated
        else if (L >= 0 && L !== OUT && L === Rr && L !== c) to = L;      // a 1 px vertical stripe
        else if (U >= 0 && U !== OUT && U === D && U !== c) to = U;       // a 1 px horizontal stripe
        if (to >= 0 && to !== c) { b[i] = to; changed++; } }
      cur = b;
    }
    return { a: cur, changed: changed };
  }
  // D part 2: big areas (>= 4 % of the figure's pixels) that touch: each is pushed away in brightness from its main big neighbour by 7.5 % of their difference (two together = +15 %)
  function adjacency(frames) {
    var adj = {}; frames.forEach(function (a) { for (var y = 0; y < SH - 1; y++) for (var x = 0; x < SW - 1; x++) { var i = y * SW + x, c = a[i]; if (c < 0 || c === OUT) continue;
      [a[i + 1], a[i + SW]].forEach(function (v) { if (v < 0 || v === OUT || v === c) return; var k1 = c + ':' + v, k2 = v + ':' + c; adj[k1] = (adj[k1] || 0) + 1; adj[k2] = (adj[k2] || 0) + 1; }); } });
    return adj;
  }
  function contrast(frames) {
    var h = hist(frames, true), tot = 0, k; for (k in h) tot += h[k];
    var big = Object.keys(h).map(Number).filter(function (c) { return h[c] >= 0.04 * tot; }), adj = adjacency(frames), map = {}, pairs = [];
    big.forEach(function (c) { var n = -1, na = 5; big.forEach(function (o) { var v = adj[c + ':' + o] || 0; if (o !== c && v > na) { na = v; n = o; } }); if (n < 0) return;
      var yc = lum(c), yn = lum(n), dY = 0.075 * Math.abs(yc - yn), u;
      if (yc >= yn) { u = (255 - yc) > 0 ? Math.min(1, dY / (255 - yc)) : 0; map[c] = blend(c, 0xffffff, u); } else { u = yc > 0 ? Math.min(1, dY / yc) : 0; map[c] = blend(c, 0, u); } });
    for (var i = 0; i < big.length; i++) for (var j = i + 1; j < big.length; j++) { var a = big[i], b = big[j]; if ((adj[a + ':' + b] || 0) <= 5) continue; var d0 = Math.abs(lum(a) - lum(b)), d1 = Math.abs(lum(map[a] !== undefined ? map[a] : a) - lum(map[b] !== undefined ? map[b] : b)); if (d0 > 0.5) pairs.push(d1 / d0); }
    return { map: map, big: big.length, pairs: pairs };
  }
  // E: ours warmed and brightened 10 %, accent -> teal #2fd6c3; theirs cooled and darkened 12 %, accent -> dull red (regular) or violet (elite). Accent = the most saturated colour that holds 1-12 % of the pixels (a trim, not the main cloth, skin or hair).
  function team(frames, side, elite) {
    var h = hist(frames, true), tot = 0, k; for (k in h) tot += h[k];
    var cols = Object.keys(h).map(Number), acc = -1, as = -1;
    cols.forEach(function (c) { if (h[c] >= 0.01 * tot && h[c] <= 0.12 * tot && sat(c) > as) { as = sat(c); acc = c; } });
    var map = {}, to = side === 'us' ? hexI('#2fd6c3') : elite ? hexI('#7a3fd0') : hexI('#8c3b36');
    cols.forEach(function (c) {
      if (c === acc) { map[c] = to; return; }
      map[c] = side === 'us' ? rgbI(R_(c) * 1.10 * 1.05, G_(c) * 1.10, B_(c) * 1.10 * 0.93) : rgbI(R_(c) * 0.88 * 0.93, G_(c) * 0.88, B_(c) * 0.88 * 1.07);
    });
    return { map: map, accent: acc < 0 ? null : hexS(acc), accentShare: acc < 0 ? 0 : Math.round(1000 * h[acc] / tot) / 10, to: hexS(to) };
  }
  // F: a 1 art px rim: ours on the right edge (warm), theirs on the left edge (cool); a figure pixel whose neighbour on that side is outline or empty
  function rim(a, side) {
    var b = Int32Array.from(a), t = side === 'us' ? hexI('#ffc878') : hexI('#8fc8ff'), dx = side === 'us' ? 1 : -1;
    for (var y = 0; y < SH; y++) for (var x = 1; x < SW - 1; x++) { var i = y * SW + x, c = a[i]; if (c < 0 || c === OUT) continue; var n = a[i + dx]; if (n < 0 || n === OUT) b[i] = blend(c, t, 0.55); }
    return b;
  }
  function speckle(a) { var n = 0; for (var y = 1; y < SH - 1; y++) for (var x = 1; x < SW - 1; x++) { var i = y * SW + x, c = a[i]; if (c < 0 || c === OUT) continue; if (a[i - 1] !== c && a[i + 1] !== c && a[i - SW] !== c && a[i + SW] !== c) n++; } return n; }
  function nCols(frames) { return Object.keys(hist(frames, false)).length; }

  /* ------------------------------------------------------------ the deck background (copy of slice.js drawBg + skyLife at time 0, palette slicedawn) */
  function drawBg(c, x0, x1, y0, y1) {
    var p = DAWN, i, x, w = x1 - x0, tile;
    c.fillStyle = p.sky; c.fillRect(x0, y0, w, y1 - y0);
    c.fillStyle = p.sky2; c.fillRect(x0, 36, w, 40); c.fillStyle = p.sky3; c.fillRect(x0, 64, w, 22);
    c.fillStyle = p.sea; c.fillRect(x0, 86, w, 20);
    var t0 = Math.floor((x0 + 12) / 280) - 1, t1 = Math.ceil((x1 + 12) / 280) + 1;
    for (tile = t0; tile <= t1; tile++) { var bx = tile * 280 - 12;
      c.fillStyle = p.seaL; for (i = 0; i < 30; i++) c.fillRect(bx + (i * 37) % 280, 90 + (i * 5) % 14, 6 + (i % 3) * 3, 1);
      c.fillStyle = p.star; for (i = 0; i < 18; i++) c.fillRect(bx + (i * 71 + 13) % 280, -6 + (i * 17) % 40, 1, 1); }
    var cl = mixS(p.sky2, p.sky3, 0.55);
    for (i = 0; i < 5; i++) { var cx = ((i * 97) % 460) - 80, cy = 40 + (i * 7) % 16, cw = 26 + (i * 11) % 22; c.fillStyle = cl; c.fillRect(cx, cy, cw, 3); c.fillRect(cx + 5, cy - 2, cw - 12, 2); c.fillRect(cx + 3, cy + 3, cw - 9, 1); }
    c.fillStyle = mixS(p.sky2, p.star, 0.75); for (var q = -6; q <= 6; q++) { var hw = Math.round(Math.sqrt(49 - q * q)); c.fillRect(127 - hw, 52 + q, hw * 2, 1); }
    c.fillStyle = mixS(p.sky2, p.star, 0.5); c.fillRect(124, 49, 3, 2); c.fillRect(129, 54, 2, 2); c.fillRect(123, 55, 2, 1);
    var sh = mixS(p.sea, p.rail, 0.7), sl = mixS(p.sky3, p.rail, 0.45);
    [[268, 1], [18, 0.7]].forEach(function (d) { var bx2 = d[0], k = d[1];
      c.fillStyle = sh; c.fillRect(bx2, 86 - Math.round(4 * k), Math.round(22 * k), Math.round(4 * k)); c.fillRect(bx2 + Math.round(10 * k), 86 - Math.round(20 * k), 1, Math.round(16 * k));
      c.fillStyle = sl; c.fillRect(bx2 + Math.round(3 * k), 86 - Math.round(18 * k), Math.round(6 * k), Math.round(12 * k)); c.fillRect(bx2 + Math.round(12 * k), 86 - Math.round(16 * k), Math.round(6 * k), Math.round(10 * k)); });
    c.fillStyle = p.rail; c.fillRect(x0, 100, w, 6);
    c.fillStyle = p.post; for (x = Math.floor((x0 + 12) / 22) * 22 - 12; x < x1; x += 22) c.fillRect(x, 92, 3, 10);
    c.fillStyle = p.railL; c.fillRect(x0, 92, w, 2);
    c.fillStyle = p.under; c.fillRect(x0, 106, w, 12);
    c.fillStyle = p.deck; c.fillRect(x0, 118, w, y1 - 118); c.fillStyle = p.deckL; c.fillRect(x0, 118, w, 2);
    c.fillStyle = p.deckD; for (i = 0; i < 8; i++) c.fillRect(x0, 124 + i * 7, w, 1);
    for (tile = t0; tile <= t1; tile++) for (i = 0; i < 50; i++) c.fillRect(tile * 280 - 12 + (i * 53) % 280, 124 + (i % 8) * 7, 1, 7);
  }
  // the slice camera at SIZE 1 (k 3): world (92,126) lands on screen (300,480). A band shows screen rows 480-FEET .. 480-FEET+BAND.
  function bandBg(stage) {
    var k = 3, fx = 92 - 300 / k, fy = 126 - 480 / k, wx0 = Math.floor(fx), wy0 = Math.floor(fy), lw = Math.ceil(W / k) + 2, lh = Math.ceil(720 / k) + 2;
    var wc = document.createElement('canvas'); wc.width = lw; wc.height = lh; var X = wc.getContext('2d'); X.setTransform(1, 0, 0, 1, -wx0, -wy0); drawBg(X, wx0, wx0 + lw, wy0, wy0 + lh);
    var b = document.createElement('canvas'); b.width = W; b.height = BAND; var g = b.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(wc, 0, 0, lw, lh, (wx0 - fx) * k, (wy0 - fy) * k - (480 - FEET), lw * k, lh * k);
    if (stage) {
      var im = g.getImageData(0, 0, W, BAND), d = im.data;   // desaturate 25 %, darken 10 %
      for (var i = 0; i < d.length; i += 4) { var y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; for (var q = 0; q < 3; q++) d[i + q] = (d[i + q] + (y - d[i + q]) * 0.25) * 0.9; }
      g.putImageData(im, 0, 0);
      LINE.forEach(function (f) { if (f.side !== 'us') return; var cap = f.kind === 'captain', rx = cap ? 78 : 52, ry = cap ? 16 : 11, al = cap ? 0.5 : 0.22;   // warm light on the deck under our side
        g.save(); g.translate(f.x, FEET + 2); g.scale(1, ry / rx); var gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(255,196,120,' + al + ')'); gr.addColorStop(0.6, 'rgba(255,170,90,' + (al * 0.45) + ')'); gr.addColorStop(1, 'rgba(255,150,80,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore(); });
    }
    LINE.forEach(function (f) { var w = 22 * 3; g.fillStyle = 'rgba(10,6,14,0.45)'; g.fillRect(f.x - w / 2, FEET + 3, w, 6); g.fillRect(f.x - w / 2 + 9, FEET + 9, w - 18, 3); });   // the slice's feet shadow at k 3
    return b;
  }

  /* ------------------------------------------------------------ bars (the slice's bar painter, k 3 sizes) */
  function bar(x, y, w, h, col, back, edge) {
    V.fillStyle = '#140C1C'; V.fillRect(x - 3, y - 3, w + 6, h + 6); V.fillStyle = back; V.fillRect(x, y, w, h);
    V.fillStyle = col; V.fillRect(x, y, w, h); V.fillStyle = edge; V.fillRect(x, y, w, Math.max(2, Math.round(h / 4)));
  }
  function bars(top, f) {
    var y = top + FEET - f.px - 20;
    if (f.kind === 'crew') { var cw = 28; V.fillStyle = '#140C1C'; V.fillRect(f.x - cw / 2 - 2, y - 2, cw + 4, 9); V.fillStyle = '#4ADE6A'; V.fillRect(f.x - cw / 2, y, cw, 5); return; }
    if (f.kind === 'captain') { bar(f.x - 33, y - 6, 66, 10, '#4ADE6A', '#123A24', '#B8F07C'); return; }
    var w = 56, h = f.kind === 'elite' ? 14 : 10, x = f.x - 3 - w / 2, yy = y - h;
    if (f.kind === 'elite') { V.fillStyle = '#FFD23C'; V.fillRect(x - 6, yy - 6, w + 12, h + 12); V.fillStyle = '#7A3FD0'; V.fillRect(x - 4, yy - 4, w + 8, h + 8); }
    bar(x, yy, w, h, '#E8402C', '#3A0A12', '#FF8A70');
  }

  /* ------------------------------------------------------------ build every band's frames */
  var BG = [], FR = [];   // FR[band][fig][tick] = canvas
  function build() {
    var st = C.stats; st.figures = {}; st.treat = {};
    LINE.forEach(function (f, fi) {
      var h = f.key === 'hero' ? PEOPLE.avatar() : f.kind === 'crew' ? PEOPLE.crewmate(f.key) : PEOPLE.enemy(f.key), flip = f.side === 'them', n = PEOPLE.len(h, 'idle') || 8;
      var raw = []; for (var t = 0; t < n; t++) raw.push(grab(h, t, flip));
      var bb = bbox(raw[0]); f.art = bb.h; f.s = Math.max(1, Math.round(f.want / bb.h)); f.px = bb.h * f.s;
      var red = reduce(raw, 7), C0 = mapF(raw, red.map);
      var cl = C0.map(cleanup), D0 = cl.map(function (r) { return r.a; }), con = contrast(D0), D1 = mapF(D0, con.map);
      var tmC = team(C0, f.side, f.kind === 'elite'), E1 = mapF(C0, tmC.map);
      var tmG = team(D1, f.side, f.kind === 'elite'), G1 = mapF(D1, tmG.map);
      var sets = {
        A: raw, B: raw.map(outline), C: C0.map(outline), D: D1.map(outline), E: E1.map(outline),
        F: raw.map(outline).map(function (a) { return rim(a, f.side); }), G: G1.map(outline).map(function (a) { return rim(a, f.side); })
      };
      st.figures[f.key] = { kind: f.kind, artH: bb.h, scale: f.s, screenH: f.px, frames: n, colsRaw: red.before, colsAfterMerge: red.after,
        D_pixelsChanged: cl.reduce(function (s, r) { return s + r.changed; }, 0), D_bigAreas: con.big, D_pairContrastGain: con.pairs.map(function (v) { return Math.round((v - 1) * 1000) / 10; }),
        E_accent: tmC.accent, E_accentSharePct: tmC.accentShare, E_to: tmC.to, G_accent: tmG.accent };
      LET.split('').forEach(function (L, bi) {
        (FR[bi] = FR[bi] || [])[fi] = sets[L].map(toCanvas);
        (st.treat[L] = st.treat[L] || {})[f.key] = { colours: nCols(sets[L]), speckle0: speckle(sets[L][0]) };
      });
    });
    for (var b = 0; b < NB; b++) BG.push(bandBg(b === 5 || b === 6));
  }

  /* ------------------------------------------------------------ draw */
  function draw(now) {
    var t = C.freeze !== null ? C.freeze : now;
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false;
    for (var b = 0; b < NB; b++) {
      var top = b * BAND; V.drawImage(BG[b], 0, top);
      LINE.forEach(function (f, fi) { var fr = FR[b][fi], tick = Math.floor(t / (f.kind === 'captain' ? 100 : 110) + fi * 3) % fr.length;
        V.drawImage(fr[tick], f.x - 100 * f.s, top + FEET - 130 * f.s, SW * f.s, SH * f.s); });
      LINE.forEach(function (f) { bars(top, f); });
      V.fillStyle = 'rgba(5,7,15,0.72)'; V.fillRect(0, top, 150, BAND);   // the label
      V.textBaseline = 'alphabetic'; V.textAlign = 'left'; V.lineJoin = 'round';
      V.font = "72px 'Jersey 25', monospace"; V.lineWidth = 8; V.strokeStyle = '#140C1C'; V.strokeText(LET[b], 18, top + 80); V.fillStyle = '#FFF4D8'; V.fillText(LET[b], 18, top + 80);
      V.font = "22px 'Jersey 25', monospace"; V.lineWidth = 5; V.strokeText(NAMES[b], 18, top + 112); V.fillStyle = '#FFD23C'; V.fillText(NAMES[b], 18, top + 112);
      V.fillStyle = '#05070F'; V.fillRect(0, top + BAND - 2, W, 2);
    }
  }
  function loop(now) { try { draw(now); } catch (e) { C.errors.push(String(e && e.stack || e)); } requestAnimationFrame(loop); }
  PEOPLE.ready(function () {
    try { if (window.M1CAST) M1CAST.install(); build(); } catch (e) { C.errors.push(String(e && e.stack || e)); console.error(e); return; }
    var go = function () { C.ready = true; requestAnimationFrame(loop); };
    if (document.fonts && document.fonts.load) document.fonts.load("72px 'Jersey 25'").then(go, go); else go();
  });
})();
