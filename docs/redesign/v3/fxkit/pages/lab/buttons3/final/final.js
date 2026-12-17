/* AUTO FISH, the five finalists (brief 027). One mock fishing scene: the player CASTs (button or Space), every catch lands in the counter,
   and the page measures the player's own pace (fish per minute over his last minute of hand fishing). Five ways to offer AUTO FISH on top.
   Every frame is a pure function of (take, size, T, casts, hover, tryAt, buyAt, noAt, openAt, closeAt), so strip.js can seek any moment.
   NEW in all five (OWNERSHIP): the free try (20 s, once) always lands one named RARE fish that stays in the bag tagged "caught by AUTO";
   buying turns the fisher's rod gold with a slow rainbow glint and puts a badge by the counter for good. Read NOTES.md. */
(function () {
  'use strict';
  /* ---------- knobs (placeholder economy: every number lives here) ---------- */
  var KN = { AUTO_PER_MIN: 24, PRICE: 149, WORD: 'Robux', TRY_S: 20, NIGHT_H: 8, NIGHT_MS: 9000, THANKS_MS: 2000, RARE_AT_S: 9, RARE_NAME: 'GLIMMER KOI', RARE_TIER: 'RARE',
             BITE_MIN: 1800, BITE_SPAN: 1600, REEL: 900, START_FISH: 0, DECK_TRY_AT: 3800 };
  var AUTO_P = 60000 / KN.AUTO_PER_MIN, TRY_MS = KN.TRY_S * 1000, RARE_AT = KN.RARE_AT_S * 1000, NIGHT_FISH = KN.AUTO_PER_MIN * 60 * KN.NIGHT_H;
  var PRICE = 'R$ ' + KN.PRICE, A = 4, RARE_SHOW = 2900;
  var RARE = { c0: '#e4f6ff', c1: '#7cc4ff', c2: '#2f74e0', c3: '#12306e', col: '#3f8cff' };        // the game's rarity ladder: rare = blue (shared/builder/rig.js RARCOL)

  var cv = document.getElementById('st'), g = cv.getContext('2d');
  var S = { take: 1, size: 'L', T: 0, paused: false, speed: 1, casts: [], hover: null, hoverAt: 0, tryAt: -1e9, buyAt: -1e9, noAt: -1e9, openAt: -1e9, closeAt: -1e9,
            buyPt: null, lastBuy: null, hits: [], errors: [], frames: 0, slow: 0, log: [], lastClick: null };
  var ME = null, DECK = null, ready = false;

  /* ---------- helpers ---------- */
  function cl(v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return v < a ? a : v > b ? b : v; }
  function ease(u) { u = cl(u); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function back(u) { u = cl(u); var c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function hx(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, u) { var x = hx(a), y = hx(b), o = '#'; for (var i = 0; i < 3; i++) { var v = Math.round(lerp(x[i], y[i], cl(u))); o += (v < 16 ? '0' : '') + v.toString(16); } return o; }
  function fmt(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function P(x, y, w, h, c) { R(x * A, y * A, w * A, h * A, c); }
  function snap(v, s) { return Math.round(v / s) * s; }
  function hv(n) { return S.hover === n ? ease((S.T - S.hoverAt) / 220) : 0; }
  function hit(n, x, y, w, h) { S.hits.push({ n: n, x: x, y: y, w: w, h: h }); }
  function note(s) { S.log.push(Math.round(S.T) + ' ' + s); if (S.log.length > 60) S.log.shift(); }
  var RB = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#4dff88', '#4dc8ff', '#9d6bff'];
  var FC = ['#ffb347', '#7fd3ff', '#ff7aa8', '#b5f075', '#ffd84d', '#c7a0ff'];
  var GOLD = '#ffc93a', GOLDL = '#fff3a6', GOLDD = '#b97a10', INK = '#120d22';
  function line(x0, y0, x1, y1, c, s) { s = s || 4; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s)); g.fillStyle = c; for (var i = 0; i <= n; i++) { var u = i / n; g.fillRect(snap(lerp(x0, x1, u), s), snap(lerp(y0, y1, u), s), s, s); } }
  function arc(x0, y0, x1, y1, u, hgt) { return [lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(Math.PI * u) * hgt]; }
  function spark(x, y, c, s) { s = s || 4; R(x, y - s, s, 3 * s, c); R(x - s, y, 3 * s, s, c); }
  function ring(x, y, r, c, s) { s = s || 8; var n = Math.max(8, Math.floor(r / 3)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; R(snap(x + Math.cos(a) * r, s), snap(y + Math.sin(a) * r, s), s, s, c); } }
  function disc(cx, cy, r, c, s) { s = s || 4; g.fillStyle = c; for (var y = -r; y < r; y += s) { var yy = y + s / 2, w = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy)) / s) * s; if (w > 0) g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, s); } }

  /* ---------- text and plates ---------- */
  function tx(s, x, y, sz, col, al, oc) { g.font = sz + 'px J'; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = Math.max(5, sz / 4.5); g.strokeStyle = oc || INK; g.strokeText(s, x, y); g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
  function tw(s, sz) { g.font = sz + 'px J'; return g.measureText(s).width; }
  function shape(x, y, w, h, c, n) { n = n || 4; R(x + n, y, w - 2 * n, h, c); R(x, y + n, w, h - 2 * n, c); }
  function shapePath(x, y, w, h, n) { n = n || 4; var p = new Path2D(); p.rect(x + n, y, w - 2 * n, h); p.rect(x, y + n, w, h - 2 * n); return p; }
  function plate(x, y, w, h, kind, o) {
    o = o || {}; x = Math.round(x); y = Math.round(y);
    shape(x - 4, y - 4, w + 8, h + 8, '#0b0918', 8);
    if (kind === 'gold') { shape(x, y, w, h, '#fff1b8'); shape(x + 4, y + 4, w - 8, h - 8, '#fcc444'); R(x + 8, y + h - 14, w - 16, 6, '#e8962a'); R(x + 8, y + 8, w - 16, 4, '#ffe08a'); }
    else if (kind === 'ghost') { shape(x, y, w, h, '#cfe9ff'); shape(x + 4, y + 4, w - 8, h - 8, 'rgba(30,40,90,0.9)'); }
    else if (kind === 'paper') { shape(x, y, w, h, '#5a3a18'); shape(x + 4, y + 4, w - 8, h - 8, '#f5e6c0'); R(x + 8, y + h - 10, w - 16, 4, '#dcc898'); }
    else if (kind === 'white') { shape(x, y, w, h, '#ffffff'); }
    else { shape(x, y, w, h, o.edge || '#f5c542'); shape(x + 4, y + 4, w - 8, h - 8, o.fill || '#1b2246'); R(x + 8, y + h - 12, w - 16, 4, o.fill ? mix(o.fill, '#000000', 0.3) : '#10152f'); }
  }
  /* the Robux mark: a hexagon with a square hole, rows in rainbow */
  var RBX = ['...##...', '.######.', '########', '###..###', '###..###', '########', '.######.', '...##...'];
  function robux(x, y, s) { s = s || 4; var r, c; for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) if (RBX[r][c] === '#') R(x + c * s - 2, y + r * s - 2, s + 4, s + 4, INK); for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) if (RBX[r][c] === '#') R(x + c * s, y + r * s, s, s, RB[Math.floor(r * 6 / 8)]); }

  /* ---------- the rainbow (the Robux colour): one pre-made diagonal band sheet, drawn offset inside a clip ---------- */
  var RT = null, RTD = null, BW = 8;
  function makeRainbow(dark) { var W = 640, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), d = x.createImageData(W, H), a = d.data, cols = RB.map(hx), Pn = cols.length * BW;
    for (var y = 0; y < H; y++) for (var i = 0; i < W; i++) { var v = (i + Math.floor(y * 0.7)) % Pn, b = Math.floor(v / BW), f = v % BW, col = cols[b]; if (f === 0 && ((i + y) & 1)) col = cols[(b + cols.length - 1) % cols.length];
      var k = dark ? 0.45 : (f === 3 || f === 4 ? 1 : 0.86), o = (y * W + i) * 4; a[o] = Math.min(255, col[0] * k + (f === 4 && !dark ? 30 : 0)); a[o + 1] = Math.min(255, col[1] * k + (f === 4 && !dark ? 30 : 0)); a[o + 2] = Math.min(255, col[2] * k + (f === 4 && !dark ? 30 : 0)); a[o + 3] = 255; }
    x.putImageData(d, 0, 0); return c; }
  function rainbowIn(path, x, y, w, h, t, dark, speed) { if (!RT) { RT = makeRainbow(false); RTD = makeRainbow(true); } g.save(); g.clip(path); var Pn = RB.length * BW, off = Math.floor((t * (speed || 0.006)) % Pn);
    g.drawImage(dark ? RTD : RT, Pn - off, 0, Math.ceil(w / 2) + 2, Math.min(158, Math.ceil(h / 2) + 2), Math.round(x), Math.round(y), (Math.ceil(w / 2) + 2) * 2, Math.min(158, Math.ceil(h / 2) + 2) * 2); g.restore(); }
  function sweep(path, x, y, w, h, ph, bw) { if (ph < 0 || ph > 1) return; bw = bw || 16; g.save(); g.clip(path); var sx = x - h + ph * (w + h * 2); for (var r = 0; r < h; r += 4) { var xx = snap(sx + (h - r) * 0.8, 4); R(xx, y + r, bw, 4, 'rgba(255,255,255,0.55)'); R(xx + bw, y + r, bw / 2, 4, 'rgba(255,246,200,0.35)'); } g.restore(); }

  /* ---------- THE PRICE BUTTON: three shapes (switch S / M / L) ---------- */
  var GEO = { S: { w: 280, h: 56, lip: 0 }, M: { w: 330, h: 80, lip: 8 }, L: { w: 616, h: 164, lip: 22 } };   // L (default, brief 028): 1.6x the old 384 x 100
  function geo(sc) { var G = GEO[S.size]; sc = sc || 1; return { w: snap(G.w * sc, 4), h: snap(G.h * sc, 4), lip: G.lip ? snap(G.lip * sc, 2) : 0 }; }
  /* a calm chip: the price on solid white, never on the rainbow */
  function chip(cx, cy, sz, w) { var t1 = PRICE, t2 = KN.WORD, s2 = Math.max(24, Math.round(sz * 0.74)), W = Math.round(tw(t1, sz) + 12 + tw(t2, s2)) + 36, h = Math.round(sz * 1.15) + 4; w = Math.max(w || 0, W); var x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
    shape(x - 4, y - 4, w + 8, h + 8, INK, 6); shape(x, y, w, h, '#ffffff', 4); R(x + 4, y + h - 6, w - 8, 4, '#d8dcef');
    var x0 = cx - (W - 36) / 2; tx(t1, x0, cy, sz, '#16733a', 'left', '#ffffff'); tx(t2, x0 + tw(t1, sz) + 12, cy + 1, s2, '#3a3558', 'left', '#ffffff'); return w; }
  function chipW(sz) { var s2 = Math.max(24, Math.round(sz * 0.74)); return Math.round(tw(PRICE, sz) + 12 + tw(KN.WORD, s2)) + 36; }
  /* label + calm chip side by side inside [x0, x1]: the label shrinks to fit, never under 24 px */
  function oneLine(label, x0, x1, cy, lsz, csz) { var cw = chipW(csz), room = x1 - x0 - cw - 18; while (lsz > 24 && tw(label, lsz) > room) lsz -= 2; tx(label, x0, cy, lsz, '#ffffff'); chip(x1 - cw / 2, cy, csz); }
  function priceLine(cx, cy, sz) { var s2 = Math.max(24, Math.round(sz * 0.74)), ic = Math.round(sz * 0.8), W = ic + 12 + tw(PRICE, sz) + 10 + tw(KN.WORD, s2), x0 = cx - W / 2;
    robux(Math.round(x0), Math.round(cy - ic / 2), Math.max(3, Math.round(ic / 8))); tx(PRICE, x0 + ic + 12, cy, sz, '#ffffff'); tx(KN.WORD, x0 + ic + 12 + tw(PRICE, sz) + 10, cy + 1, s2, '#e7dcff'); }
  /* cx, cy = centre of the whole footprint. o.label (one short line), o.scale, o.oneLine (label and price side by side), o.calm (no shine). Returns the face rect. */
  function priceBtn(cx, cy, o) {
    o = o || {}; var G = geo(o.scale), w = G.w, h = G.h, lip = G.lip, x = Math.round(cx - w / 2), y0 = Math.round(cy - (h + lip) / 2), t = S.T;
    var hov = hv('buy'), pdt = S.T - S.buyAt, pr = S.buyAt > -1e8 && pdt >= 0 && pdt < 160 ? Math.max(4, lip) : 0, lift = Math.round(hov * 4), y = y0 - lift + pr;
    hit('buy', x, y0 - 4, w, h + lip + 8); S.lastBuy = [cx, cy];
    var sc = o.scale || 1, face = shapePath(x, y, w, h, 8);
    if (S.size === 'S') {                                                         // S: a dark pill with a rainbow rim; the price is the whole button
      shape(x - 4, y - 4, w + 8, h + 8, '#0b0918', 10); rainbowIn(face, x, y, w, h, t, false, hov > 0.5 ? 0.02 : 0.006);
      shape(x + 6, y + 6, w - 12, h - 12, hov > 0.5 ? '#36206a' : '#241544', 6); R(x + 12, y + h - 12, w - 24, 4, '#170c30');
      if (o.oneLine && o.label) { var ps = Math.round(28 * sc), pw = Math.round(ps * 0.8) + 12 + tw(PRICE, ps) + 10 + tw(KN.WORD, Math.max(24, Math.round(ps * 0.74))), ls = Math.round(30 * sc); while (ls > 24 && tw(o.label, ls) > w - 52 - pw) ls -= 2; tx(o.label, x + 18, y + h / 2 - 2, ls, '#ffffff'); priceLine(x + w - 16 - pw / 2, y + h / 2 - 2, ps); }
      else priceLine(cx, y + h / 2 - 2, Math.round(32 * sc));
      if (!o.calm) sweep(shapePath(x + 6, y + 6, w - 12, h - 12, 6), x + 6, y + 6, w - 12, h - 12, ((t % 3400) / 3400) * 1.6 - 0.3);
    } else if (S.size === 'M') {                                                  // M: a rainbow slab, the label on top, the price on a calm white chip
      shape(x - 4, y - 4, w + 8, h + lip + 8, '#0b0918', 10);
      rainbowIn(shapePath(x, y, w, h + lip, 8), x, y, w, h + lip, t, true, 0.006); rainbowIn(face, x, y, w, h, t, false, hov > 0.5 ? 0.02 : 0.006);
      R(x + 8, y + h - 4, w - 16, 4, INK);
      if (!o.calm) sweep(face, x, y, w, h, ((t % 3400) / 3400) * 1.6 - 0.3);
      if (o.oneLine && o.label) oneLine(o.label, x + 20, x + w - 16, y + h / 2 - 2, Math.round(34 * sc), Math.round(26 * sc));
      else { tx(o.label || 'AUTO FISH', cx, y + 22 * sc, Math.round(28 * sc), '#ffffff', 'center'); chip(cx, y + h - 26 * sc, Math.round(26 * sc), w - 40); }
    } else {                                                                      // L: a big chunky slab with a lip and a big Robux coin; the price is the biggest text;
      // a slow shimmer sweep (5.2 s) and a gentle breathing pulse (2.8 s, +-2.5 %); hover: stars orbit
      var br = 1 + 0.025 * Math.sin(t * Math.PI * 2 / 2800); g.save(); g.translate(cx, cy); g.scale(br, br); g.translate(-cx, -cy);
      R(x + 8, y0 + h + lip + 2, w, 8, 'rgba(10,5,24,0.5)');
      shape(x - 4, y - 4, w + 8, h + lip + 8 - pr, '#0b0918', 12);
      rainbowIn(shapePath(x, y, w, h + lip - pr, 10), x, y, w, h + lip, t, true, 0.006); rainbowIn(face, x, y, w, h, t, false, hov > 0.5 ? 0.024 : 0.007);
      R(x + 10, y + h - 4, w - 20, 4, INK); R(x + 12, y + 6, w - 24, 4, 'rgba(255,255,255,0.4)');
      if (!o.calm) sweep(face, x, y, w, h, ((t % 5200) / 5200) * 1.5 - 0.25, 40);
      var cs = Math.round(12 * sc), cx0 = x + 24 * sc, cy0 = y + h / 2 - 4 * cs;
      disc(cx0 + 4 * cs, y + h / 2, Math.round(5.6 * cs), INK, 4); robux(Math.round(cx0), Math.round(cy0), cs);
      var rx = cx0 + 8 * cs + 20 * sc, rw = x + w - 20 * sc - rx;
      if (o.oneLine && o.label) oneLine(o.label, rx, x + w - 20 * sc, y + h / 2 - 2, Math.round(44 * sc), Math.round(56 * sc));
      else { tx(o.label || 'AUTO FISH', rx + rw / 2, y + 36 * sc, Math.round(40 * sc), '#ffffff', 'center'); chip(rx + rw / 2, y + h - 52 * sc, Math.round(60 * sc), rw - 8); }
      if (hov > 0.4) for (var i = 0; i < 14; i++) { var a = t / 900 + i * Math.PI / 7; spark(snap(cx + Math.cos(a) * (w / 2 + 18), 4), snap(y + h / 2 + Math.sin(a) * (h / 2 + 22), 4), RB[i % 6], 4); }
      g.restore();
    }
    return { x: x, y: y, w: w, h: h + lip };
  }
  function tryBtn(x, y, w, h, o) { o = o || {}; if (S.tryAt > -1e8) return; var lift = Math.round(hv('try') * 4); plate(x, y - lift, w, h, 'gold');
    if (h >= 120) { tx('TRY', x + w / 2, y - lift + h * 0.27, 52, '#3a1d00', 'center', '#fff1b8'); tx('FREE', x + w / 2, y - lift + h * 0.53, 52, '#3a1d00', 'center', '#fff1b8'); tx(KN.TRY_S + ' s, ONCE', x + w / 2, y - lift + h * 0.8, 30, '#5a3300', 'center', '#ffe08a'); }
    else if (h >= 64) { tx('TRY FREE', x + w / 2, y - lift + h * 0.36, 32, '#3a1d00', 'center', '#fff1b8'); tx(KN.TRY_S + ' s, ONCE', x + w / 2, y - lift + h * 0.72, 24, '#5a3300', 'center', '#ffe08a'); }
    else tx('TRY FREE ' + KN.TRY_S + ' s', x + w / 2, y - lift + h / 2 - 2, 30, '#3a1d00', 'center', '#fff1b8');
    hit('try', x, y, w, h); }
  /* THE OFFER ROW (brief 028): the price button and, beside it at the same height, TRY FREE (or NOT NOW), on the sea right of the hero's bobber,
     bottom at 590 (above the dock). o.scale, o.oneLine, o.no (NOT NOW in TRY's place), o.noTry. Returns the price button's footprint. */
  var TRYW = 232, ROWB = 590;
  function offerRow(label, o) { o = o || {}; var G = geo(o.scale), fh = G.h + G.lip, x1 = 1264 - TRYW - 16, cx = x1 - G.w / 2, cy = ROWB - fh / 2, top = Math.round(cy - fh / 2);
    var r = priceBtn(cx, cy, { label: label, oneLine: o.oneLine, scale: o.scale });
    if (o.no) { var nl = Math.round(hv('no') * 4); plate(1264 - TRYW, top - nl, TRYW, fh, 'navy'); tx('NOT', 1264 - TRYW / 2, top - nl + fh * 0.36, fh >= 120 ? 44 : 28, '#aeb8e8', 'center'); tx('NOW', 1264 - TRYW / 2, top - nl + fh * 0.66, fh >= 120 ? 44 : 28, '#aeb8e8', 'center'); hit('no', 1264 - TRYW, top, TRYW, fh); }
    else if (!o.noTry) tryBtn(1264 - TRYW, top, TRYW, fh);
    return { cx: cx, cy: cy, w: G.w, h: fh, top: top, x: cx - G.w / 2 }; }

  /* ---------- pixel things ---------- */
  var FISH = ['...###...', '.######.#', '#o#######', '.######.#', '...###...'];
  function fish(x, y, col, s, flip, alpha) { s = s || 4; if (alpha != null) g.globalAlpha = alpha; for (var r = 0; r < 5; r++) for (var c = 0; c < 9; c++) { var ch = FISH[r][flip ? 8 - c : c]; if (ch === '.') continue; R(x + c * s, y + r * s, s, s, ch === 'o' ? '#1a1030' : r === 3 ? mix(col, '#000000', 0.25) : col); } g.globalAlpha = 1; }
  function fishOut(x, y, col, s, flip, alpha) { s = s || 4; g.globalAlpha = alpha == null ? 1 : alpha; for (var r = 0; r < 5; r++) for (var c = 0; c < 9; c++) if (FISH[r][flip ? 8 - c : c] !== '.') R(x + c * s - s / 2, y + r * s - s / 2, 2 * s, 2 * s, INK); g.globalAlpha = 1; fish(x, y, col, s, flip, alpha); }
  /* the RARE fish: its own pattern, rarity blue, white scales, sparkles */
  var KOI = ['....####.....', '..#######..##', '.##o#######.#', '###########..', '.##########.#', '..#######..##', '....###......'];
  function koi(x, y, s, flip, t) { var r, c, W = 13; for (r = 0; r < 7; r++) for (c = 0; c < W; c++) if (KOI[r][flip ? W - 1 - c : c] !== '.') R(x + c * s - s / 2, y + r * s - s / 2, 2 * s, 2 * s, INK);
    for (r = 0; r < 7; r++) for (c = 0; c < W; c++) { var ch = KOI[r][flip ? W - 1 - c : c]; if (ch === '.') continue; var cc = flip ? W - 1 - c : c; var col = ch === 'o' ? '#0a1030' : cc >= 10 ? RARE.c2 : r <= 1 ? RARE.c0 : r >= 5 ? RARE.c2 : ((r + cc) % 4 === 0 ? '#ffffff' : RARE.c1); R(x + c * s, y + r * s, s, s, col); }
    if (t != null) for (var k = 0; k < 4; k++) { var ph = (t / 260 + k * 1.7) % 4; if (ph < 1.4) spark(snap(x + ((k * 5 + 2) % W) * s, 4), snap(y + ((k * 3) % 7) * s - 6, 4), k % 2 ? '#ffffff' : RARE.c0, Math.max(2, Math.round(s / 3))); } }
  function tag(x, y, s) { s = s || 1; var w = Math.round(76 * s), h = Math.round(40 * s); shape(x - 4, y - 4, w + 8, h + 8, '#2a1a08', 6); shape(x, y, w, h, '#f5e6c0', 4); R(x + 8, y + h / 2 - 4, 8, 8, '#2a1a08'); tx('AUTO', x + w / 2 + 6, y + h / 2 - 1, 24, '#6a3a00', 'center', '#f5e6c0'); }
  function crate(x, y, w, h) { R(x - 4, y - 4, w + 8, h + 8, '#2a170a'); R(x, y, w, h, '#a8703c'); for (var k = 8; k < h; k += 12) R(x, y + k, w, 4, '#7c4e26'); R(x, y, 4, h, '#7c4e26'); R(x + w - 4, y, 4, h, '#7c4e26'); }
  function bobber(x, y, dip, col) { R(x - 4, y - 8 + dip, 8, 8, '#ffffff'); R(x - 4, y + dip, 8, 4, col || '#ff4d4d'); R(x - 8, y + 4 + dip, 16, 4, 'rgba(255,255,255,0.55)'); }
  /* the golden auto reel (the prize): gold ring, turning spokes, a rainbow gem (it is a Robux thing) */
  function reel(cx, cy, r, ang, t) { disc(cx, cy, r + 4, INK); disc(cx, cy, r, GOLD); disc(cx - 4, cy - 4, r - 8, '#ffe08a'); disc(cx, cy, r - 8, '#e8a520');
    for (var k = 0; k < 4; k++) { var a = ang + k * Math.PI / 2; line(cx, cy, cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8), '#fff0a0', 4); }
    var gs = Math.max(4, snap(r * 0.3, 4)); R(cx - gs - 4, cy - gs - 4, gs * 2 + 8, gs * 2 + 8, INK); R(cx - gs, cy - gs, gs * 2, gs * 2, RB[Math.floor(t / 160) % 6]); R(cx - gs, cy - gs, 4, 4, '#ffffff');
    var kx = cx + Math.cos(ang * 0.5) * r, ky = cy + Math.sin(ang * 0.5) * r; disc(kx, ky, 8, INK); disc(kx, ky, 4, GOLDL); }

  /* ---------- the scene ---------- */
  var SKY = { day: ['#5a4a9a', '#8a5aa8', '#c8669a', '#f08a7a', '#f8b070', '#fcd890'], night: ['#070a1e', '#0c1230', '#121a42', '#1a2554', '#223064', '#2a3c74'] };
  var SEA = { day: ['#9af0ee', '#5fd6dc', '#38b4c8', '#2290ae', '#1a6e92', '#145a7c'], night: ['#3a5c8a', '#2a4a78', '#1e3c68', '#16305a', '#10264c', '#0a1c3e'] };
  var SURF = 92, DECKY = 83, PIER_END = 206, WY = SURF * A;   // horizon raised (brief 028) so every bobber floats above the big offer row
  function nq(n) { return Math.round(cl(n) * 6) / 6; }
  function sky(t, n) { n = nq(n); var bh = SURF / 6; for (var i = 0; i < 6; i++) { var c = mix(SKY.day[i], SKY.night[i], n); P(0, Math.floor(i * bh), 320, Math.ceil(bh) + 1, c); if (i < 5) { var c2 = mix(SKY.day[i + 1], SKY.night[i + 1], n); for (var x = 0; x < 320; x += 2) P(x + (i % 2), Math.floor((i + 1) * bh) - 1, 1, 1, c2); } }
    if (n > 0.3) for (var s = 0; s < 46; s++) { var sx = (s * 97 + 13) % 320, sy = (s * 53 + 7) % 88; if ((Math.floor(t / 400) + s) % 7 === 0) continue; P(sx, sy, 1, 1, s % 5 === 0 ? '#ffe9a8' : '#dfe6ff'); }
    var sy2 = 58 + n * 60; if (sy2 < SURF) for (var r = -10; r <= 10; r++) { var hw = Math.round(Math.sqrt(100 - r * r)); P(236 - hw, Math.round(sy2 + r), hw * 2, 1, r < -4 ? '#fff6c8' : '#ffe08a'); }
    if (n > 0.2) { var my = 70 - n * 50; for (r = -6; r <= 6; r++) { hw = Math.round(Math.sqrt(36 - r * r)); P(60 - hw, Math.round(my + r), hw * 2, 1, '#eef2ff'); } }
    for (var k = 0; k < 4; k++) { var cx = ((k * 97 + t * 0.003 * (1 + k * 0.3)) % 380) - 40, cy = 14 + k * 11, cc = mix(k % 2 ? '#ffd6c0' : '#ffc0b0', '#3a4a7a', n); P(cx, cy, 26, 4, cc); P(cx + 5, cy - 3, 14, 3, cc); }
    var ic = mix('#6a4a7a', '#141c3c', n); for (var ix = 120; ix < 210; ix++) { var hh = Math.max(0, Math.round(10 * Math.sin((ix - 120) / 90 * Math.PI) + 3 * Math.sin(ix / 5))); if (hh > 0) P(ix, SURF - hh, 1, hh, ic); } }
  function sea(t, n) { n = nq(n); var bh = (150 - SURF) / 6; for (var i = 0; i < 6; i++) P(0, SURF + Math.floor(i * bh), 320, Math.ceil(bh) + 1, mix(SEA.day[i], SEA.night[i], n));
    P(0, SURF, 320, 1, mix('#e8ffff', '#8aa8d8', n));
    for (var k = 0; k < 34; k++) { var x = ((k * 37 + t * 0.006 * (k % 3 + 1)) % 330) - 5, y = SURF + 2 + (k * 13) % 40; P(x, y, 3 + k % 3, 1, mix('#d8ffff', '#6a8ac0', n)); } }
  function pier(x0, x1, n) { n = n || 0; var y = DECKY, c1 = mix('#a06a3a', '#4a3a4a', n * 0.7), c2 = mix('#7c4e26', '#3a2a3a', n * 0.7), c3 = mix('#5a3618', '#2a1e2a', n * 0.7);
    for (var px = x0 + 4; px < x1; px += 34) { P(px, y + 4, 5, 150 - y - 4, c3); P(px + 1, y + 4, 1, 150 - y - 4, c2); P(px, SURF + 1, 5, 2, 'rgba(255,255,255,0.35)'); }
    P(x0, y - 1, x1 - x0, 1, '#2a170a'); P(x0, y, x1 - x0, 5, c1); for (var bx = x0; bx < x1; bx += 9) P(bx, y, 1, 5, c2); P(x0, y + 4, x1 - x0, 1, c3); P(x0, y + 5, x1 - x0, 1, '#2a170a'); }
  function base(t, o) { o = o || {}; sky(t, o.night || 0); sea(t, o.night || 0); pier(0, o.pierEnd || PIER_END, o.night || 0); }

  /* ---------- the model: the player's own casts, the auto windows, the free try's rare fish ---------- */
  var HX = 240, HY = 348, HB = [HX + 124, WY + 8], CTR = [60, 50], DECK_X = 660, DK = 8;   // DK: the deckhand's art scale (2x the hero)
  function biteWait(i) { return KN.BITE_MIN + (((i * 7919 + 13) % 997) / 997) * KN.BITE_SPAN; }
  function inW(t, w) { for (var i = 0; i < w.length; i++) if (t >= w[i][0] && t < w[i][1]) return true; return false; }
  function owned(t) { return S.buyAt > -1e8 && (t == null ? S.T : t) >= S.buyAt; }
  function trying(t) { return S.tryAt > -1e8 && t >= S.tryAt && t < S.tryAt + TRY_MS; }
  function tid() { return TAKES[S.take - 1].id; }
  function isDeck() { return tid() === 'deckhand'; }
  function deckGone() { return isDeck() && S.noAt > -1e8 && (S.buyAt < -1e8 || S.buyAt > S.noAt); }
  function hireStart() { return S.buyAt + (S.noAt > -1e8 && S.buyAt > S.noAt ? 2400 : 1000); }
  function heroWins() { var w = []; if (isDeck()) return w; if (S.tryAt > -1e8) w.push([S.tryAt, S.tryAt + TRY_MS]); if (S.buyAt > -1e8) w.push([S.buyAt + 600, 1e15]); return w; }
  function deckWins() { var w = []; if (!isDeck()) return w; if (S.tryAt > -1e8) w.push([S.tryAt, S.noAt > S.tryAt && S.noAt < S.tryAt + TRY_MS ? S.noAt : S.tryAt + TRY_MS]); if (S.buyAt > -1e8) w.push([hireStart(), 1e15]); return w; }
  function model(T) {
    var hw = heroWins(), dw = deckWins(), out = [], free = -1, line = null, ci = 0, first = null, k, a;
    for (k = 0; k < S.casts.length; k++) { var c = S.casts[k]; if (c > T) break; if (c < free || inW(c, hw)) continue; var b = c + biteWait(ci++); if (first == null) first = c; out.push({ at: b + KN.REEL, src: 'you', bite: b, c: c, i: ci }); free = b + 300; if (T < b + 300) line = { c: c, bite: b }; }
    hw.forEach(function (w) { for (a = w[0] + AUTO_P; a <= Math.min(T, w[1]); a += AUTO_P) out.push({ at: a + 650, src: 'auto', bite: a, i: Math.round(a / AUTO_P) }); });
    dw.forEach(function (w) { for (a = w[0] + AUTO_P; a <= Math.min(T, w[1]); a += AUTO_P) out.push({ at: a + 650, src: 'deck', bite: a, i: Math.round(a / AUTO_P) }); });
    var R0 = S.tryAt + RARE_AT, rare = S.tryAt > -1e8 && T >= R0 ? { at: R0 + RARE_SHOW, src: 'rare', bite: R0 } : null; if (rare) out.push(rare);
    var n = KN.START_FISH, you = 0, deck = 0; out.forEach(function (e) { if (e.at <= T) { n++; if (e.src === 'deck') deck++; } });
    // the player's own pace: hand catches in his last minute of hand fishing (time on AUTO does not count)
    var rate = null; if (first != null) { var from = Math.max(first, T - 60000), span = T - from; hw.forEach(function (w) { span -= Math.max(0, Math.min(T, w[1]) - Math.max(from, w[0])); }); out.forEach(function (e) { if (e.src === 'you' && e.at <= T && e.at > from) you++; }); rate = you * 60000 / Math.max(20000, Math.min(60000, span)); }
    return { out: out, n: n, deck: deck, line: line, rate: rate, auto: inW(T, hw), deckOn: inW(T, dw), bagged: rare && T >= rare.at, rare: rare };
  }
  /* a robot hand for strips: casts the moment the line is free, after a reaction time */
  function demoCasts(until, react, startAt) { var cs = [], t = startAt || 400, i = 0; while (t < until) { cs.push(t); t = t + biteWait(i++) + 300 + (react || 700); } return cs; }

  /* ---------- the hero and his rod ---------- */
  function rod(x0, y0, x1, y1, gold, t, k) { k = k || 1; var s = 4;
    if (!gold) { line(x0, y0, x1, y1, '#6a3d1a', s); line(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, '#3a2010', s); return; }
    line(x0 - 4, y0, x1 - 4, y1, '#5a3406', 12); line(x0, y0, x1, y1, GOLD, 8); line(x0, y0 - 4, (x0 + x1) / 2, (y0 + y1) / 2 - 4, GOLDL, 4); line((x0 + x1) / 2, (y0 + y1) / 2, x1, y1, GOLDD, 4); R(snap(x0, 4) - 8, snap(y0, 4) - 4, 16, 12, '#5a3406'); R(snap(x0, 4) - 4, snap(y0, 4) - 4, 8, 8, GOLD);
    var ph = (t % 3600) / 3600; if (ph < 0.55) { var u = ph / 0.55; for (var j = -2; j <= 2; j++) { var uu = cl(u + j * 0.035); R(snap(lerp(x0, x1, uu), 4) - 2, snap(lerp(y0, y1, uu), 4) - 2, 8, 8, j === 0 ? '#ffffff' : RB[(j + 2 + Math.floor(t / 200)) % 6]); } }
    if ((t % 3600) > 1900 && (t % 3600) < 2300) spark(snap(x1, 4), snap(y1 - 8, 4), '#ffffff', 4); }
  function heroRodGold() { return !isDeck() && owned(); }
  function castState(t, m) {   // where the hero's line is: 'none', 'out' (with dip), or auto
    if (m.auto) { var w = heroWins().filter(function (w) { return t >= w[0] && t < w[1]; })[0], u = ((t - w[0]) % AUTO_P) / AUTO_P; return { out: true, dip: u > 0.78 ? (Math.floor(u * 40) % 2 ? 8 : 4) : 0, cast: u < 0.1 ? u / 0.1 : 1 }; }
    if (m.line) { var c = m.line.c, b = m.line.bite; if (t < c + 260) return { out: true, cast: (t - c) / 260, dip: 0 }; if (t >= b - 450 && t < b) return { out: true, dip: Math.floor(t / 90) % 2 ? 8 : 4, cast: 1 }; if (t >= b) return { out: false, reel: true }; return { out: true, dip: 0, cast: 1 }; }
    return { out: false }; }
  function drawHero(t, m, o) { o = o || {}; var cs = castState(t, m), gold = heroRodGold(), pose = o.pose || (m.auto ? (owned() ? 'sit' : 'sit') : 'sit');
    var tip = [HX + 88, HY - 96 + (cs.dip ? 12 : 0) - (cs.out ? 0 : 16)];
    rod(HX + 16, HY - 32, tip[0], tip[1], gold, t);
    if (cs.out) { var u = cl(cs.cast), bx = lerp(tip[0], HB[0], u), by = lerp(tip[1], HB[1], u) - Math.sin(Math.PI * u) * 60; line(tip[0], tip[1], bx, by - 4, 'rgba(255,255,255,0.85)', 4); bobber(bx, by, cs.dip || 0); }
    else line(tip[0], tip[1], tip[0] + 4, tip[1] + 32, 'rgba(255,255,255,0.8)', 4);
    PEOPLE.draw(g, ME, HX, HY, { size: 'small', anim: pose, tick: Math.floor(t / 200), k: 4 });
    if (m.auto) { plate(HX - 44, HY - 156, 96, 40, 'gold'); tx('AUTO', HX + 4, HY - 137, 26, '#3a1d00', 'center', '#fff1b8'); }
    if (!cs.out && !m.auto && S.casts.length === 0 && Math.floor(t / 600) % 2 === 0 && !o.quiet) { tx('CAST!', HX + 10, HY - 150, 36, '#ffe08a', 'center'); }
  }
  /* fish flying into the counter (each catch once), and splashes */
  function flights(t, m, from) { m.out.forEach(function (e) { if (e.src === 'rare') return; var b = e.src === 'deck' ? deckBob() : e.src === 'ghost' ? null : HB; if (from && e.src !== from) return;
    var st = e.src === 'you' ? e.bite + 300 : e.bite, d = t - st, dur = e.at - st; if (d >= 0 && d < dur) { var q = arc(b[0], b[1] - 20, CTR[0], CTR[1], ease(d / dur), 140); fishOut(q[0] - 18, q[1] - 10, FC[e.i % 6], 4, true); }
    var sd = t - e.bite; if (sd >= 0 && sd < 320) ring(b[0], b[1], 10 + sd / 8, 'rgba(255,255,255,0.8)', 4);
    if (e.src !== 'you' && d >= 0 && d < 900) tx('+1', b[0] + 26, b[1] - 50 - d / 14, 26, e.src === 'deck' || trying(t) ? '#ffe08a' : '#ffffff', 'center'); }); }
  function deckBob() { return [DECK_X + 212, WY + 8]; }

  /* ---------- the HUD: counter, the player's own pace, the badge, the free-try plate, the bag ---------- */
  function counter(m, o) { o = o || {}; var x = 20, y = 16, w = 300; plate(x, y, w, 68, 'navy'); fishOut(x + 20, y + 24, '#ffb347', 4); tx(o.lbl || 'FISH', x + 70, y + 34, 30, '#aeb8e8'); tx(fmt(m.n), x + w - 20, y + 34, 42, '#ffffff', 'right');
    if (!o.noPace) { plate(x, y + 82, w, 44, 'navy', { edge: '#3d4a85' }); tx('YOUR PACE', x + 16, y + 104, 24, '#aeb8e8'); tx(m.rate == null ? 'CAST FIRST' : Math.round(m.rate) + ' / MIN', x + w - 16, y + 104, m.rate == null ? 24 : 28, m.rate == null ? '#8f9bd0' : '#ffffff', 'right'); }
    if (owned() && S.T - S.buyAt > 500) { var d = S.T - S.buyAt - 500, dy = Math.round((1 - back(d / 450)) * -60); plate(x + w + 16, y + dy, 72, 68, 'navy', { edge: GOLD, fill: '#2a1d4a' }); reel(x + w + 52, y + 34 + dy, 20, S.T / 300, S.T); } }
  function tryPlate(t, x) { if (!trying(t)) return; var left = Math.ceil((S.tryAt + TRY_MS - t) / 1000); x = x == null ? 470 : x; plate(x, 18, 340, 56, 'gold'); tx('FREE TRY  ' + left + ' s', x + 170, 46, 30, '#3a1d00', 'center', '#fff1b8');
    var u = (t - S.tryAt) / TRY_MS; R(x + 12, 64, Math.round((340 - 24) * (1 - u)), 4, '#e8962a'); }
  function dock(m) { R(0, 600, 1280, 120, '#5a3418'); for (var y = 600; y < 720; y += 24) R(0, y, 1280, 4, '#3e220e'); for (var x = 0; x < 1280; x += 96) R(x + ((x / 96) % 2) * 40, 604, 4, 116, '#3e220e'); R(0, 600, 1280, 4, '#2a1508');
    var bh = hv('bag'); plate(20, 616 - Math.round(bh * 4), 220, 88, 'navy'); tx('BAG', 70, 640, 28, '#fff', 'center');
    if (m.bagged) { koi(36, 662, 3, false, S.T); tag(126, 640, 0.9); } else tx(fmt(m.n) + ' FISH', 70, 678, 24, '#aeb8e8', 'center');
    hit('bag', 20, 616, 220, 88);
    var auto = m.auto || m.deckOn, ch = hv('cast'), lift = Math.round(ch * 4), pulse = !auto && !m.line && S.casts.length === 0 && Math.floor(S.T / 600) % 2 === 0 ? 4 : 0;
    plate(440, 612 - lift - pulse, 400, 96, 'gold'); tx('CAST', 640, 650 - lift - pulse, 52, '#fff7d8', 'center', '#5a2e00'); tx(m.auto ? 'AUTO IS CASTING' : 'SPACE  OR  CLICK', 640, 688 - lift - pulse, 24, '#5a3300', 'center', '#ffd46a'); hit('cast', 440, 612, 400, 96);
    var gold = owned() && !isDeck(); plate(1060, 616, 200, 88, 'navy', gold ? { edge: GOLD, fill: '#2a1d4a' } : null); tx('ROD', 1160, 640, 28, '#fff', 'center'); tx(gold ? 'GOLDEN' : isDeck() && owned() ? 'BAMBOO' : 'BAMBOO', 1160, 678, 26, gold ? GOLD : '#aeb8e8', 'center');
    if (gold && (S.T % 3600) < 1400) { var gx = 1072 + ((S.T % 3600) / 1400) * 170; R(snap(gx, 4), 660, 8, 32, 'rgba(255,255,255,0.5)'); }
    if (bh > 0.5 && m.bagged) { plate(20, 400, 380, 196, 'navy', { edge: RARE.col }); koi(44, 440, 7, false, S.T); tag(150, 492, 1); tx(KN.RARE_NAME, 210, 438, 34, '#ffffff', 'center'); tx('CAUGHT BY AUTO', 210, 556, 28, '#ffe08a', 'center'); plate(270, 470, 110, 40, 'navy', { edge: RARE.c1, fill: RARE.c2 }); tx(KN.RARE_TIER, 325, 490, 26, '#ffffff', 'center'); } }
  /* the rare fish: the rarity colour first (a short blue column), then the fish, its name, then into the bag */
  function rareShow(t, m, bob) { if (!m.rare) return; var d = t - m.rare.bite; if (d < 0 || d >= RARE_SHOW) return; var bx = bob[0], by = bob[1];
    if (d < 700) { var cw = Math.round(lerp(8, 40, ease(d / 300)) / 4) * 4, al = d < 500 ? 1 : 1 - (d - 500) / 200; g.globalAlpha = al; R(bx - cw / 2, 0, cw, by, RARE.col); R(bx - cw / 4, 0, cw / 2, by, RARE.c0); g.globalAlpha = 1; ring(bx, by, 12 + d / 5, RARE.c1, 8); }
    var px, py, s;
    if (d >= 300 && d < 900) { var u = ease((d - 300) / 600); px = lerp(bx - 30, 560, u); py = lerp(by, 190, u) - Math.sin(Math.PI * u) * 40; s = Math.round(lerp(4, 9, u)); }
    else if (d >= 900 && d < 2200) { px = 560; py = 190 + Math.round(Math.sin((d - 900) / 200) * 4); s = 9; }
    else if (d >= 2200) { var v = ease((d - 2200) / 700); px = lerp(560, 50, v); py = lerp(190, 650, v) - Math.sin(Math.PI * v) * 120; s = Math.max(3, Math.round(lerp(9, 3, v))); }
    if (px == null) return;
    if (d >= 900 && d < 2200) { for (var k = 0; k < 8; k++) { var a = (d / 900) + k * Math.PI / 4; R(snap(px + 58 + Math.cos(a) * 110, 4), snap(py + 30 + Math.sin(a) * 70, 4), 8, 8, k % 2 ? RARE.c0 : RARE.c1); } }
    koi(px, py, s, false, t); if (s >= 6) tag(px + s * 13 + 4, py + s * 4, 0.9);
    if (d >= 900 && d < 2200) { var pu = back((d - 900) / 300); plate(420, 96 - Math.round((1 - pu) * 20), 440, 72, 'navy', { edge: RARE.col }); tx(KN.RARE_NAME, 560, 132, 40, '#ffffff', 'center'); plate(712, 112, 124, 40, 'navy', { edge: RARE.c1, fill: RARE.c2 }); tx(KN.RARE_TIER, 774, 132, 28, '#ffffff', 'center'); } }
  /* the thank-you: short, then the rod turns gold and the badge drops by the counter */
  function thanks(t, line2, rodTip) { var d = t - S.buyAt; if (d < 0 || d > KN.THANKS_MS) return; var p = S.buyPt || S.lastBuy || [640, 300];
    if (d < 90) R(0, 0, 1280, 600, 'rgba(255,255,255,0.5)');
    for (var k = 0; k < 3; k++) { var dd = d - k * 140; if (dd > 0 && dd < 900) ring(p[0], p[1], 20 + dd * 0.5, RB[(k * 2) % 6], 8); }
    if (rodTip && d > 300 && d < 1500) { for (k = 0; k < 2; k++) ring(rodTip[0], rodTip[1], 12 + (d - 300 - k * 200) * 0.12, k ? GOLDL : GOLD, 4); }
    var al = d > KN.THANKS_MS - 300 ? (KN.THANKS_MS - d) / 300 : 1, sz = d < 120 ? 84 : 68; g.globalAlpha = cl(al); plate(390, 170, 500, 140, 'navy', { fill: '#1b2246' }); tx('THANK YOU!', 640, 216, sz, '#ffe08a', 'center'); tx(line2, 640, 276, 30, '#ffffff', 'center'); g.globalAlpha = 1; }

  /* ======================= THE FIVE ======================= */
  var TAKES = [];

  /* 1. DECKHAND: a crewman walks up and fishes for you free for 20 s (his fish land in YOUR counter, and his try lands the rare fish);
        then he turns to you with a speech bubble beside a big price button. No pop-up: you keep fishing. NOT NOW: he waves, walks off, his crate stops. */
  TAKES.push({ id: 'deckhand', name: 'DECKHAND', what: 'a free helper on your pier, then he asks',
    strip: { base: 6000, hover: 'buy', hoverT: 25200 }, tryStrip: { base: KN.DECK_TRY_AT }, ownStrip: 25000,
    draw: function (t) {
      var m = model(t), own = owned(t), gone = deckGone() && t >= S.noAt, tryE = S.tryAt + TRY_MS, ask = t >= tryE && !own && !gone, dx = DECK_X, pose = 'idle', dh = m.deckOn;
      if (t < 2600) { dx = lerp(-120, DECK_X, t / 2600); pose = 'walk'; } else if (t < S.tryAt) pose = 'wave'; else if (t < tryE) pose = 'fish';
      if (ask) pose = hv('buy') > 0.3 ? 'love' : 'idle';
      if (gone) { var gd = t - S.noAt; if (gd < 1200) pose = 'wave'; else { pose = 'walk'; dx = DECK_X + (gd - 1200) * 0.4; } }
      if (own) { var od = t - S.buyAt; if (S.noAt > -1e8 && S.buyAt > S.noAt) { var away = DECK_X + Math.max(0, S.buyAt - S.noAt - 1200) * 0.4; dx = od < 1400 ? lerp(Math.min(away, 1400), DECK_X, ease(od / 1400)) : DECK_X; pose = od < 1400 ? 'walk' : od < 2400 ? 'cheer' : 'fish'; } else pose = od < 1000 ? 'cheer' : 'fish'; }
      if (dh) pose = 'fish';
      base(t);
      // his crate and its growing pile, 2x (brief 028): left of him, right of your bobber
      var pileX = 400, pileY = DECKY * A; crate(pileX, pileY - 80, 168, 80);
      for (var i = 0; i < Math.min(m.deck, 24); i++) { var row = Math.floor(i / 4), col = i % 4; fishOut(pileX + 8 + col * 40 - (row % 2) * 16, pileY - 116 - row * 36, FC[i % 6], 6, i % 2 === 0); }
      drawHero(t, m, { quiet: true });
      if (dh) { var u = (((t - (own ? hireStart() : S.tryAt)) % AUTO_P) + AUTO_P) % AUTO_P / AUTO_P, b = deckBob(), tip = [dx + 148, HY - 160 + (u > 0.78 ? 16 : 0)];
        rod(dx + 24, HY - 60, tip[0], tip[1], own, t); line(tip[0], tip[1], b[0], b[1] - 4, 'rgba(255,255,255,0.85)', 4); bobber(b[0], b[1], u > 0.78 ? 8 : 0); }
      PEOPLE.draw(g, DECK, dx, HY, { size: 'small', anim: pose, tick: Math.floor(t / 200), k: DK });
      if (own && t - S.buyAt > 1400) { plate(dx - 56, HY - 290, 128, 48, 'navy', { edge: GOLD, fill: '#2a1d4a' }); tx('CREW', dx + 8, HY - 266, 34, GOLD, 'center'); }
      flights(t, m);
      // his greeting, then (after his free 20 s) he turns to you
      if (t >= 2600 && t < S.tryAt + 1600 && !own) { bubble(744, 20, 516, 104, dx); tx('AHOY! I FISH FOR YOU.', 1002, 54, 32, '#1a1030', 'center', '#ffffff'); tx('FREE, ' + KN.TRY_S + ' s. WATCH!', 1002, 92, 32, '#1a1030', 'center', '#ffffff'); }
      if (ask) { var au = back((t - tryE) / 300); bubble(744, 16, 516, 150, dx, au); tx('I GOT YOU ' + m.deck + ' FISH', 1002, 50, 34, '#1a1030', 'center', '#ffffff'); tx('AND A ' + KN.RARE_NAME + '!', 1002, 90, 32, '#2f74e0', 'center', '#ffffff'); tx('KEEP ME FISHING?', 1002, 132, 34, '#1a1030', 'center', '#ffffff'); }
      counter(m);
      if (dh && !own) { plate(350, 18, 340, 56, 'gold'); tx('FREE: HE FISHES  ' + Math.ceil((tryE - t) / 1000) + ' s', 520, 46, 28, '#3a1d00', 'center', '#fff1b8'); }
      // the price is there from the first second, beside him; at the ask it is the thing he points at
      if (!own) offerRow(ask ? 'HIRE ME' : gone ? 'CALL HIM BACK' : 'KEEP HIM', { no: ask, noTry: !ask });
      dock(m);
      rareShow(t, m, deckBob());
      if (own) thanks(t, 'HE FISHES FOR YOU NOW', [dx + 148, HY - 160]);
    } });
  function bubble(x, y, w, h, toX, sc) { sc = sc == null ? 1 : sc; if (sc < 1) { g.save(); g.translate(toX, y + h); g.scale(cl(sc, 0.1, 1.2), cl(sc, 0.1, 1.2)); g.translate(-toX, -(y + h)); }
    shape(x - 4, y - 4, w + 8, h + 8, INK, 10); shape(x, y, w, h, '#ffffff', 8); var tx0 = cl(toX, x + 30, x + w - 30); for (var i = 0; i < 5; i++) R(tx0 - 16 + i * 4, y + h + i * 8, 32 - i * 8, 8, '#ffffff'); R(tx0 - 20, y + h, 4, 40, INK);
    if (sc < 1) g.restore(); }

  /* 2. GHOST TWIN: "you, with AUTO" sits big beside you (a quarter of the scene) with the golden rod you would own, fishing at the AUTO pace since
        you opened the page; his own counter pulls away from yours. Price + TRY FREE in idle. Buy: he slides into you and your rod turns gold. */
  var GC = null, GC2 = null;
  function ghostFig(t, x, y, anim, solid, flip) { var tick = Math.floor(t / 200);
    if (!GC) { GC = document.createElement('canvas'); GC.width = 480; GC.height = 480; GC2 = document.createElement('canvas'); GC2.width = 480; GC2.height = 480; }
    var a = GC.getContext('2d'); a.imageSmoothingEnabled = false; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, 480, 480); PEOPLE.draw(a, ME, 240, 440, { size: 'small', anim: anim, tick: tick, k: 10, flip: flip });
    var b = GC2.getContext('2d'); b.imageSmoothingEnabled = false; b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, 480, 480); b.drawImage(GC, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = RB[Math.floor(t / 160) % 6]; b.fillRect(0, 0, 480, 480);
    [[-8, 0], [8, 0], [0, -8], [0, 8]].forEach(function (d) { g.drawImage(GC2, x - 240 + d[0], y - 440 + d[1]); });
    a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(150,200,255,' + (0.7 - solid * 0.55) + ')'; a.fillRect(0, 0, 480, 480);
    g.drawImage(GC, x - 240, y - 440); }
  TAKES.push({ id: 'ghost', name: 'GHOST TWIN', what: 'you with AUTO, big, beside you',
    strip: { base: 30000, hover: 'buy', hoverT: 33000 }, tryStrip: { base: 32000 }, ownStrip: 34000,
    draw: function (t) {
      var m = model(t), own = owned(t), merge = own ? ease((t - S.buyAt) / 700) : 0, gx = 1010, gy = HY + 4, gN = KN.START_FISH + Math.floor(t / AUTO_P), solid = Math.max(hv('buy'), hv('try'));
      base(t, { pierEnd: 320 });
      drawHero(t, m, { quiet: true });
      if (merge < 1) {
        var x = lerp(gx, HX, merge), u = (t % AUTO_P) / AUTO_P, tip = [x - 230, gy - 250 + (u > 0.8 ? 16 : 0)], bx = x - 320, by = WY + 8, sc2 = 1 - merge * 0.6;
        g.globalAlpha = 0.85 * (1 - merge); rod(x - 40, gy - 90, tip[0], tip[1], true, t); line(tip[0], tip[1], bx, by - 4, 'rgba(220,240,255,0.8)', 4); bobber(bx, by, u > 0.8 ? 8 : 0, '#7cc4ff'); g.globalAlpha = 1;
        if (sc2 > 0.45) ghostFig(t, x, gy, solid > 0.5 ? 'wave' : 'fish', solid, true);
        for (var k = Math.max(1, Math.floor(t / AUTO_P) - 1); k <= Math.floor(t / AUTO_P); k++) { var d = t - k * AUTO_P; if (d >= 0 && d < 650 && !own) { var q = arc(bx, by - 20, 534, 50, ease(d / 650), 160); fishOut(q[0] - 18, q[1] - 10, FC[k % 6], 4, true, 0.8); } }
      }
      flights(t, m);
      counter(m, { lbl: 'YOU' });
      // his counters sit beside yours (top, left of him), so YOU and YOU WITH AUTO read as one pair
      if (!own) { var GX = 344; plate(GX, 16, 380, 68, 'ghost'); fishOut(GX + 20, 40, '#cfe9ff', 4); tx('YOU WITH AUTO', GX + 70, 50, 30, '#cfe9ff'); tx(fmt(gN), GX + 360, 50, 42, '#ffffff', 'right');
        var gap = gN - m.n; if (gap > 0) { plate(GX, 96, 380, 44, 'ghost'); tx('+' + fmt(gap) + ' MORE THAN YOU', GX + 190, 118, 28, '#cfe9ff', 'center'); }
        if (solid > 0.5) { plate(GX, 152, 380, 44, 'ghost'); tx(m.rate != null ? 'AUTO ' + KN.AUTO_PER_MIN + ' / MIN, YOU ' + Math.round(m.rate) : 'ALSO WHILE YOU SLEEP', GX + 190, 174, 26, '#ffffff', 'center'); }
        offerRow('BE HIM'); }
      tryPlate(t, 900);
      dock(m);
      rareShow(t, m, HB);
      if (own) thanks(t, 'YOUR ROD IS GOLD NOW', [HX + 88, HY - 96]);
    } });

  /* 3. SPLIT RACE: a small panel on the sea (never the sky): one minute played 6x fast, YOUR real measured pace vs AUTO. TRY FREE runs on your own pier. */
  TAKES.push({ id: 'race', name: 'SPLIT RACE', what: 'your real pace vs AUTO, on the sea',
    strip: { base: 30000, hover: 'buy', hoverT: 33000 }, tryStrip: { base: 32000 }, ownStrip: 34000,
    draw: function (t) {
      var m = model(t), own = owned(t); base(t); drawHero(t, m); flights(t, m); counter(m);
      var X = 704, Y = 184, W = 560, H = 172;   // brief 028: the sea holds the big offer row, so the race sits just above the horizon, right of you
      if (!own) {
        plate(X, Y, W, H, 'navy', { fill: 'rgba(20,26,60,0.92)' });
        tx('ONE MINUTE, 6x FAST', X + W / 2, Y + 20, 24, '#ffe08a', 'center');
        var LOOP = 12500, RUN = 10000, lt = t % LOOP, lu = cl(lt / RUN), night = hv('buy') > 0.5;
        var you = m.rate == null ? null : Math.round(m.rate), mx = Math.max(KN.AUTO_PER_MIN, you || 0);
        function lane(y, lbl, n, auto) { var lx = X + 14, lw = W - 28, lh = 60;
          R(lx, y, lw, lh, auto && night ? '#121a42' : '#1e2a5a'); R(lx, y + lh - 4, lw, 4, '#0b0918');
          tx(lbl, lx + 10, y + 18, 26, auto ? '#ffe08a' : '#ffffff');
          if (n == null) { tx('CAST A FEW TIMES', lx + lw / 2 + 30, y + 42, 24, '#8f9bd0', 'center'); return; }
          var shown = Math.min(n, Math.floor(lu * n + 0.0001)), bw = lw - 90, seg = bw / mx;
          for (var i = 0; i < shown; i++) { var fx = lx + 10 + i * seg; R(fx, y + 34, Math.max(4, seg - 2), 16, FC[i % 6]); }
          if (lt < RUN && shown < n) { var ph = (lu * n) % 1; fishOut(snap(lx + 10 + shown * seg - 10, 4), y + 30 - Math.round(Math.sin(ph * Math.PI) * 10), FC[shown % 6], 2, true); }
          tx(String(shown), lx + lw - 10, y + 30, 40, auto ? '#ffe08a' : '#ffffff', 'right');
          if (auto && night) tx('WHILE YOU SLEEP', lx + 130, y + 18, 24, '#cfe9ff'); }
        lane(Y + 36, 'YOU', you, false); lane(Y + 102, 'AUTO', KN.AUTO_PER_MIN, true);
        if (lt >= RUN && you) { var gu = ease((lt - RUN) / 300); var xm = (KN.AUTO_PER_MIN / Math.max(1, you)); tx(xm >= 1.05 ? 'AUTO: ' + xm.toFixed(1) + 'x YOU' : 'AUTO: YOUR PACE, ALL NIGHT', X + W / 2, Y + 20, Math.round(lerp(24, 28, gu)), '#ffffff', 'center'); }
        offerRow('AUTO FISH');
      }
      tryPlate(t);
      dock(m);
      rareShow(t, m, HB);
      if (own) thanks(t, 'YOUR ROD IS GOLD NOW', [HX + 88, HY - 96]);
    } });

  /* 4. TONIGHT: a big moon button in the sky with the price and TRY FREE under it. Pressing the moon plays ONE NIGHT from YOUR count and YOUR pace:
        the clock runs 8 h in 9 s, you sleep, the golden rod fishes, the number lands at sunrise. Big price, TRY FREE, a clear X; all above the dock. */
  function nightOpen(t) { return S.openAt > -1e8 && t >= S.openAt && !(S.closeAt > S.openAt && t >= S.closeAt) && !(S.buyAt > S.openAt && t >= S.buyAt + KN.THANKS_MS); }
  TAKES.push({ id: 'tonight', name: 'TONIGHT', what: 'a moon button opens your night',
    strip: { base: 30000, hover: 'moon', hoverT: 33000 }, nightStrip: { open: 31000 }, tryStrip: { base: 32000 }, ownStrip: 41000,
    draw: function (t) {
      var m = model(t), own = owned(t), op = nightOpen(t);
      if (!op) {
        var near = hv('moon'); base(t, { night: near * 0.5 }); drawHero(t, m); flights(t, m); counter(m); tryPlate(t);
        if (!own) { var mx = 1028, my = 96, lift = Math.round(near * 4);
          plate(mx, my - lift, 236, 132, 'navy', { edge: '#cfd8ff', fill: near > 0.5 ? '#121a42' : '#1b2246' });
          for (var s = 0; s < 8; s++) R(mx + 16 + (s * 53) % 200, my + 12 + (s * 37) % 100 - lift, 4, 4, (Math.floor(t / 400) + s) % 5 ? '#dfe6ff' : '#1b2246');
          disc(mx + 64, my + 66 - lift, 40, '#eef2ff'); disc(mx + 80, my + 54 - lift, 34, near > 0.5 ? '#121a42' : '#1b2246');
          tx('TONIGHT', mx + 160, my + 50 - lift, 36, '#ffffff', 'center'); tx(KN.NIGHT_H + ' h AUTO', mx + 160, my + 90 - lift, 26, '#cfd8ff', 'center');
          if ((t % 2400) < 220) spark(mx + 116, my + 28 - lift, '#ffe9a8');
          hit('moon', mx, my, 236, 132);
          if (near > 0.3) { plate(mx - 4, my + 140, 244, 44, 'navy'); tx('SEE YOUR NIGHT', mx + 118, my + 162, 28, '#ffe08a', 'center'); }
          offerRow('AUTO FISH'); }
        dock(m); rareShow(t, m, HB);
        if (own) thanks(t, 'YOUR ROD IS GOLD NOW', [HX + 88, HY - 96]);
        return;
      }
      var d = t - S.openAt, u = cl(d / KN.NIGHT_MS), n = u < 0.12 ? u / 0.12 : u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15, m0 = model(S.openAt), start = m0.n, rate = m0.rate;
      base(t, { night: n });
      var cnt = start + Math.round(NIGHT_FISH * u), crN = Math.min(42, Math.floor(42 * u));
      for (var i = 0; i < crN; i++) { var col = i % 6, row = Math.floor(i / 6); crate(492 + col * 44 + (row % 2) * 8, DECKY * A - 40 - row * 38, 40, 34); }
      var cu = (d % 300) / 300; rod(HX + 16, HY - 32, HX + 88, HY - 96 + (cu > 0.7 ? 12 : 0), true, t); line(HX + 88, HY - 96, HB[0], HB[1] - 4, 'rgba(255,255,255,0.85)', 4); bobber(HB[0], HB[1], cu > 0.7 ? 8 : 0);
      PEOPLE.draw(g, ME, HX - 8, HY, { size: 'small', anim: u < 0.06 || u > 0.96 ? 'sit' : 'sleep', tick: Math.floor(t / 200), k: 4 });
      for (i = 0; i < 3; i++) { var fu = ((d + i * 100) % 300) / 300, q = arc(HB[0], WY, 520 + i * 70, DECKY * A - 60 - Math.floor(crN / 6) * 38, fu, 90); if (u < 1) fishOut(q[0], q[1], FC[(Math.floor(d / 300) + i) % 6], 3, true); }
      R(0, 0, 1280, 64, '#05040c'); R(0, 392, 1280, 208, 'rgba(5,4,12,0.88)'); R(0, 392, 1280, 4, '#2a2050');
      tx('ONE NIGHT WITH AUTO', 640, 32, 34, '#ffe08a', 'center');
      var hr = (22 + Math.floor(u * KN.NIGHT_H)) % 24, mi = Math.floor((u * KN.NIGHT_H * 60) % 60 / 10) * 10; plate(40, 84, 220, 64, 'navy'); tx((hr < 10 ? '0' : '') + hr + ':' + (mi < 10 ? '0' : '') + mi, 150, 116, 48, '#ffffff', 'center');
      var nx = 1010;
      if (u < 1) { tx(fmt(cnt), nx, 160, 80, '#ffffff', 'center'); tx('FISH, FROM YOUR ' + fmt(start), nx, 220, 28, '#cfe9ff', 'center'); }
      else { var su = ease((d - KN.NIGHT_MS) / 260); plate(nx - 250, 80, 500, 180, 'navy'); tx('BY MORNING', nx, 112, 34, '#ffe08a', 'center'); tx(fmt(start + NIGHT_FISH), nx, 172, Math.round(lerp(120, 88, su)), '#ffffff', 'center'); tx('FISH, ALL YOURS', nx, 232, 28, '#cfe9ff', 'center'); }
      if (rate && rate > 0) { var hrs = NIGHT_FISH / rate / 60; tx('= ' + (hrs >= 10 ? Math.round(hrs) : hrs.toFixed(1)) + ' HOURS OF YOUR CASTING', nx, 300, 30, '#ffe08a', 'center'); }
      tx('ASLEEP WITHOUT AUTO: ' + fmt(start), nx, 344, 24, '#8f9bd0', 'center');
      plate(1196, 8, 64, 48, 'navy', { edge: '#ffffff' }); tx('X', 1228, 31, 40, '#ffffff', 'center'); hit('x', 1192, 4, 72, 56);
      if (!own) offerRow('KEEP AUTO FISH');
      if (own) thanks(t, 'SLEEP WELL, CAPTAIN', [HX + 88, HY - 96]);
      dock(m);
    } });

  /* 5. MEGA BUTTON (always on): the golden reel bursts out of its top and its rod fishes in the sea above it; a small ticking counter shows its own catch;
        one line on the button: AUTO FISH  R$ 149 Robux, the price on a calm white chip. TRY FREE beside it. */
  TAKES.push({ id: 'mega', name: 'MEGA BUTTON', what: 'the always-on button, prize on top',
    strip: { base: 30000, hover: 'buy', hoverT: 33000 }, tryStrip: { base: 32000 }, ownStrip: 34000,
    draw: function (t) {
      var m = model(t), own = owned(t), hb = hv('buy'); base(t); drawHero(t, m); flights(t, m);
      if (!own) {
        // brief 028: the mega button is half the scene wide (640 px) at every price shape, in the offer row with TRY FREE beside it
        var MS = 640 / GEO[S.size].w, G = geo(MS), cx = 1264 - TRYW - 16 - G.w / 2, cy = ROWB - (G.h + G.lip) / 2, top = cy - (G.h + G.lip) / 2, rx = cx - G.w / 4, ry = top - 18 - Math.round(Math.abs(Math.sin(t / 300)) * 4);
        var tipx = cx + G.w / 4 + 40, tipy = top - 200, u = (t % AUTO_P) / AUTO_P, bx = tipx + 60, by = WY + 8;
        if (hb > 0.3) for (var i = 0; i < 12; i++) { var a = t / 1400 + i * Math.PI / 6; for (var k = 60; k < 200; k += 12) { var px = rx + Math.cos(a) * k, py = ry + Math.sin(a) * k * 0.7; if (py < top - 8) R(snap(px, 4), snap(py, 4), 4, 4, i % 2 ? '#fff2b0' : '#ffd86e'); } }
        rod(rx, ry, tipx, tipy + (u > 0.8 ? 12 : 0), true, t); line(tipx, tipy, bx, by - 4, 'rgba(255,243,166,0.9)', 4); bobber(bx, by, u > 0.8 ? 8 : 0, GOLD);
        var fd = t % AUTO_P; if (fd < 700) { var q = arc(bx, by - 10, tipx - 10, tipy - 70, ease(fd / 700), 60); fishOut(q[0], q[1], FC[Math.floor(t / AUTO_P) % 6], 4, true); }
        if (hb > 0.4) for (i = 0; i < 6; i++) { var ph = ((t / 900) + i / 6) % 1; fishOut(snap(rx - 120 + i * 48 + Math.sin(ph * 6) * 10, 4), snap(ry - Math.sin(ph * Math.PI) * 140, 4), FC[i], 3, i % 2 === 0); }
        var ownN = Math.floor(t / AUTO_P); plate(tipx - 60, tipy - 132, 164, 52, 'navy'); fishOut(tipx - 44, tipy - 116, '#ffb347', 4); tx(fmt(ownN), tipx + 92, tipy - 106, 34, '#ffffff', 'right');
        offerRow('AUTO FISH', { oneLine: true, scale: MS }); R(rx - 44, top - 6, 88, 10, INK);
        reel(rx, ry - 8, 52, t / (hb > 0.5 ? 60 : 160), t);
      }
      counter(m); tryPlate(t);
      dock(m); rareShow(t, m, HB);
      if (own) thanks(t, 'YOUR ROD IS GOLD NOW', [HX + 88, HY - 96]);
    } });

  /* brief 028: the order the takes are shown in (it opens on 1, GHOST TWIN) */
  var ORDER = ['ghost', 'tonight', 'deckhand', 'race', 'mega'];
  TAKES.sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); });

  /* ======================= loop, input, switch ======================= */
  function frame(take) { S.hits = []; g.imageSmoothingEnabled = false; g.clearRect(0, 0, 1280, 720); try { TAKES[take - 1].draw(S.T); } catch (e) { S.errors.push(String(e && e.stack || e)); } }
  var last = null;
  function loop(now) { if (last == null) last = now; var dt = now - last; last = now; if (!S.paused) { S.T += Math.min(100, dt) * S.speed; S.frames++; if (dt > 25) S.slow++; } if (ready) frame(S.take); requestAnimationFrame(loop); }
  function fit() { if (document.getElementById('wrap')) return; var w = window.innerWidth, h = window.innerHeight - 44, sc = Math.min(w / 1280, h / 720); cv.style.width = Math.round(1280 * sc) + 'px'; cv.style.height = Math.round(720 * sc) + 'px'; cv.style.left = Math.round((w - 1280 * sc) / 2) + 'px'; cv.style.top = Math.round(44 + (h - 720 * sc) / 2) + 'px'; }
  function toStage(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height]; }
  function find(x, y) { for (var i = S.hits.length - 1; i >= 0; i--) { var h = S.hits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h.n; } return null; }
  function cast() { var m = model(S.T); if (m.auto || m.line) { note('cast:ignored'); return; } S.casts.push(S.T); note('cast:ok'); }
  function act(n) { S.lastClick = n; note('click:' + n);
    if (n === 'cast') cast();
    else if (n === 'buy' && !owned()) { S.buyPt = S.lastBuy; S.buyAt = S.T; }
    else if (n === 'try' && S.tryAt < -1e8) { S.tryAt = S.T; if (tid() === 'tonight') S.closeAt = S.T; }
    else if (n === 'no') S.noAt = S.T;
    else if (n === 'moon') { S.openAt = S.T; S.closeAt = -1e9; }
    else if (n === 'x') S.closeAt = S.T; }
  cv.addEventListener('mousemove', function (e) { var p = toStage(e), n = find(p[0], p[1]); if (n !== S.hover) { S.hover = n; S.hoverAt = S.T; } cv.style.cursor = n ? 'pointer' : 'default'; });
  cv.addEventListener('mouseleave', function () { S.hover = null; });
  cv.addEventListener('click', function (e) { var p = toStage(e); act(find(p[0], p[1])); });
  function setTake(n) { S.take = n; S.T = 0; S.casts = []; S.buyAt = S.noAt = S.openAt = S.closeAt = -1e9; S.tryAt = TAKES[n - 1].id === 'deckhand' ? KN.DECK_TRY_AT : -1e9; S.hover = null; S.buyPt = S.lastBuy = null; syncBar(); }
  function setSize(z) { S.size = z; syncBar(); }
  /* the switches (brief 028): #bar = the five takes as big touch buttons (number + name), #ctl = price shape S / M / L and RESTART. Keys still work. */
  var bar = document.getElementById('bar'), ctl = document.getElementById('ctl') || bar;
  function syncBar() { var bs = document.querySelectorAll('#bar button, #ctl button'); for (var i = 0; i < bs.length; i++) { var d = bs[i].dataset; bs[i].className = ((d.take && +d.take === S.take) || (d.size && d.size === S.size) ? 'on' : '') + (d.wide ? ' wide' : ''); } }
  TAKES.forEach(function (tk, i) { var b = document.createElement('button'), nb = document.createElement('b'), nm = document.createElement('span'); nb.textContent = i + 1; nm.textContent = tk.name; b.appendChild(nb); b.appendChild(nm);
    b.dataset.take = i + 1; b.dataset.id = tk.id; b.title = tk.what; b.onclick = function () { setTake(i + 1); }; bar.appendChild(b); });
  var lb = document.createElement('span'); lb.textContent = 'PRICE BUTTON'; ctl.appendChild(lb);
  ['S', 'M', 'L'].forEach(function (z) { var b = document.createElement('button'); b.textContent = z; b.dataset.size = z; b.onclick = function () { setSize(z); }; ctl.appendChild(b); });
  var rb = document.createElement('button'); rb.textContent = 'RESTART'; rb.dataset.wide = 1; rb.id = 'restart'; rb.onclick = function () { setTake(S.take); }; ctl.appendChild(rb);
  window.addEventListener('keydown', function (e) { var n = +e.key; if (n >= 1 && n <= TAKES.length) setTake(n); else if (/^[sml]$/i.test(e.key)) setSize(e.key.toUpperCase()); else if (e.code === 'Space') { e.preventDefault(); cast(); } });
  window.addEventListener('resize', fit); fit();

  /* robot hooks for check.js and strip.js */
  window.FIN = { S: S, KN: KN, TAKES: TAKES, setTake: setTake, setSize: setSize, frame: frame, model: model, demoCasts: demoCasts,
    pause: function (v) { S.paused = v !== false; },
    seek: function (o) { S.T = o.T; S.casts = o.casts || []; S.hover = o.hover || null; S.hoverAt = o.hoverAt != null ? o.hoverAt : o.T - 600; S.tryAt = o.tryAt != null ? o.tryAt : (isDeck() ? KN.DECK_TRY_AT : -1e9);
      S.noAt = o.noAt != null ? o.noAt : -1e9; S.openAt = o.openAt != null ? o.openAt : -1e9; S.closeAt = o.closeAt != null ? o.closeAt : -1e9; S.buyAt = -1e9; S.buyPt = null;
      if (o.buyAt != null) { var T0 = S.T, h0 = S.hover; S.T = o.buyAt - 1; S.hover = null; frame(S.take); S.buyPt = S.lastBuy; S.T = T0; S.hover = h0; S.buyAt = o.buyAt; } frame(S.take); },
    rect: function (n) { for (var i = S.hits.length - 1; i >= 0; i--) if (S.hits[i].n === n) return S.hits[i]; return null; },
    ready: function () { return ready; } };
  document.fonts.load('30px J').then(start, start);
  function start() { PEOPLE.ready(function (PP) { ME = PP.avatar(); DECK = PP.crewmate('brakka'); ready = true; setTake(1); }); }
  requestAnimationFrame(loop);
})();
