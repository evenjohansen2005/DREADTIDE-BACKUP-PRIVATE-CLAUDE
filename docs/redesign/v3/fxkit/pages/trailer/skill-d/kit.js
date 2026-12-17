/* DREADTIDE trailer, skill-d (brief 244), copied from skill-b's kit (GHOST FLEET VOLLEY) + an optional 2x camera.
   One art canvas, one pixel size per frame: 320 x 180 art px (16:9) or 180 x 320 (?v=1, 9:16), shown at 6x = 1920 x 1080 / 1080 x 1920.
   Every frame is a pure function of t (ms): ?t=<ms> freezes that frame; window.SKB.frame(t) / SKB.png(t) are used by film.js.
   Figures are the game's own (shared/people.js: the captain from the avatar maker; the boarders of swarm/m1-enemies, added to RIG.FOES by M1CAST.install()).
   Big words and numbers are Jersey 25 rendered at art resolution and cut to hard pixels (alpha threshold) with a dark #0A1226 outline. */
(function () {
  'use strict';
  var R = Math.round;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function back(u) { u = clamp(u, 0, 1); var c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hash(x, y, s) { var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s || 0) | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function rng(s) { var a = (s * 2654435761) >>> 0 || 1; return function () { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  function disc(g, x, y, r, col) { if (col) g.fillStyle = col; x = R(x); y = R(y); if (r < 0.5) { g.fillRect(x, y, 1, 1); return; } var ri = Math.ceil(r); for (var dy = -ri; dy <= ri; dy++) { var q = r * r - dy * dy; if (q < 0) continue; var w = Math.floor(Math.sqrt(q) + 0.25); g.fillRect(x - w, y + dy, w * 2 + 1, 1); } }
  function ell(g, x, y, rx, ry, col) { if (col) g.fillStyle = col; x = R(x); y = R(y); var ri = Math.ceil(ry); for (var dy = -ri; dy <= ri; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q < 0) continue; var w = Math.floor(rx * Math.sqrt(q) + 0.25); g.fillRect(x - w, y + dy, w * 2 + 1, 1); } }
  /* a ring of whole pixels, thickness th */
  function ring(g, x, y, r, th, col, sq) { g.fillStyle = col; sq = sq || 1; var n = Math.max(16, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; g.fillRect(R(x + Math.cos(a) * r - th / 2), R(y + Math.sin(a) * r * sq - th / 2), th, th); } }
  /* a thick line of whole pixels */
  function line(g, x0, y0, x1, y1, w, col) { if (col) g.fillStyle = col; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor(w / 2); for (var i = 0; i <= n; i++) g.fillRect(R(lerp(x0, x1, i / n)) - o, R(lerp(y0, y1, i / n)) - o, w, w); }
  /* banded glow: hard flat rings (pixel style), drawn with 'lighter' */
  function glow(g, x, y, r, col, a, n) { n = n || 4; g.save(); g.globalCompositeOperation = 'lighter'; for (var k = 0; k < n; k++) { g.globalAlpha = clamp(a / n, 0, 1); disc(g, x, y, r * (1 - k / n), col); } g.restore(); }
  function eglow(g, x, y, rx, ry, col, a, n) { n = n || 4; g.save(); g.globalCompositeOperation = 'lighter'; for (var k = 0; k < n; k++) { g.globalAlpha = clamp(a / n, 0, 1); ell(g, x, y, rx * (1 - k / n), ry * (1 - k / n), col); } g.restore(); }
  /* a polygon cut to hard pixels (no anti-aliased edges): scanline fill */
  function poly(g, pts, col) { if (col) g.fillStyle = col; var y0 = Infinity, y1 = -Infinity, i; for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) { var xa = R(xs[i]), xb = R(xs[i + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); } } }
  /* recolour every opaque pixel of a canvas */
  function sil(cv, col) { var c = mk(cv.width, cv.height), g = c.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }

  /* ------------------------------------------------------------ hard pixel text (Jersey 25) */
  var TXT = {};
  var INK = '#0A1226';
  function ptext(str, size, col, shade, o) {
    o = o || {}; var ow = o.ow === undefined ? 2 : o.ow, oc = o.oc || INK, key = [str, size, col, shade, ow, oc, o.drop].join('|'); if (TXT[key]) return TXT[key];
    var m = mk(10, 10), mg = m.getContext('2d'); mg.font = size + 'px "Jersey 25"'; var w = Math.ceil(mg.measureText(str).width) + ow * 2 + 6, h = Math.ceil(size * 1.15) + ow * 2 + 6;
    var c = mk(w, h), g = c.getContext('2d'); g.font = size + 'px "Jersey 25"'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; var base = ow + 3 + Math.round(size * 0.82); g.fillText(str, ow + 3, base);
    var id = g.getImageData(0, 0, w, h), d = id.data, on = new Uint8Array(w * h), x, y, top = h, bot = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= 120) { on[y * w + x] = 1; top = Math.min(top, y); bot = Math.max(bot, y); }
    var C1 = hex(col), C2 = hex(shade || col), CO = hex(oc), out = g.createImageData(w, h), q = out.data, split = top + Math.round((bot - top) * 0.58);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var i = y * w + x, p = i * 4;
      if (on[i]) { var cc = y > split ? C2 : C1; q[p] = cc[0]; q[p + 1] = cc[1]; q[p + 2] = cc[2]; q[p + 3] = 255; continue; }
      var near = false; for (var dy = -ow; dy <= ow + (o.drop ? 1 : 0) && !near; dy++) for (var dx = -ow; dx <= ow && !near; dx++) { var xx = x + dx, yy = y - dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && on[yy * w + xx]) near = true; }
      if (near) { q[p] = CO[0]; q[p + 1] = CO[1]; q[p + 2] = CO[2]; q[p + 3] = 255; } }
    g.clearRect(0, 0, w, h); g.putImageData(out, 0, 0); c.top = top; c.bot = bot; TXT[key] = c; return c;
  }
  /* draw text centred at (x, y) (y = the middle of the letters) */
  function text(g, str, x, y, size, col, shade, o) { var c = ptext(str, size, col, shade, o); g.drawImage(c, R(x - c.width / 2), R(y - (c.top + c.bot) / 2)); return c; }
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function mix(a, b, u) { var A = hex(a), B = hex(b); u = clamp(u, 0, 1); return '#' + [0, 1, 2].map(function (i) { var v = R(A[i] + (B[i] - A[i]) * u).toString(16); return v.length < 2 ? '0' + v : v; }).join(''); }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ------------------------------------------------------------ figures (PEOPLE), cached per pose */
  var FIG = {};
  function fig(h, anim, tick, flip) {
    var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0); if (FIG[key]) return FIG[key];
    var c = mk(200, 160); window.PEOPLE.draw(c.getContext('2d'), h, 100, 130, { anim: anim, tick: tick, flip: flip });
    FIG[key] = { cv: c, ox: 100, oy: 130, sils: {} }; return FIG[key];
  }
  /* draw a figure at feet (x, y). o: { anim, tick, flip, fill (silhouette colour), rim (colour), rimDir [dx, dy], alpha } */
  function drawFig(g, h, x, y, o) {
    var f = fig(h, o.anim || 'idle', o.tick || 0, !!o.flip), X = R(x - f.ox), Y = R(y - f.oy);
    if (o.alpha !== undefined) { g.save(); g.globalAlpha = o.alpha; }
    if (o.rim) { var rs = f.sils[o.rim] || (f.sils[o.rim] = sil(f.cv, o.rim)), dirs = o.rimDir || [[0, -1]]; dirs.forEach(function (d) { g.drawImage(rs, X + d[0], Y + d[1]); }); }
    if (o.fill) { var s = f.sils[o.fill] || (f.sils[o.fill] = sil(f.cv, o.fill)); g.drawImage(s, X, Y); }
    else g.drawImage(f.cv, X, Y);
    if (o.white) { var ws = f.sils['#ffffff'] || (f.sils['#ffffff'] = sil(f.cv, '#F4FFF8')); g.save(); g.globalAlpha = o.white; g.drawImage(ws, X, Y); g.restore(); }
    if (o.alpha !== undefined) g.restore();
  }

  /* ------------------------------------------------------------ the deck at dusk (any W x H; GY = the feet line). Palettes are pre-made, flat bands */
  var PALS = {
    dusk:  { sky: ['#15153A', '#1E1C48', '#2C2458', '#432C66', '#64356E', '#8C406C', '#B8506A'], glow: '#E8705E', glow2: '#F49A62', sea: '#232A58', seaL: '#4A4E86', seaR: '#D06A6A', isl: '#1A1838', rail: '#5A361E', railL: '#8A5A34', railD: '#3A2214', post: '#42281A', under: '#2A1A12', deck: '#6B4428', deckL: '#8A5A34', deckD: '#4A2E1A', star: '#D8D0F0', mast: '#3A2414', sail: '#D8C8A0', sailD: '#A89470', lamp: '#FFB03C' },
    ghost: { sky: ['#040B10', '#06121A', '#081A20', '#0B2226', '#0E2C2C', '#123A33', '#18493A'], glow: '#1F6A4E', glow2: '#2E8A62', sea: '#06141C', seaL: '#145040', seaR: '#3ABF86', isl: '#04090E', rail: '#1E2A22', railL: '#3A5A44', railD: '#101A16', post: '#16221C', under: '#0A120E', deck: '#24342A', deckL: '#3E5E48', deckD: '#16221A', star: '#9FFFD0', mast: '#0E1812', sail: '#4A6A5A', sailD: '#2E4A3E', lamp: '#7CFFB2' },
    dark:  { sky: ['#05040A', '#07060E', '#0A0814', '#0E0A1A', '#130C20', '#1A0E24', '#221026'], glow: '#2E1226', glow2: '#3E1630', sea: '#08080F', seaL: '#1C1426', seaR: '#5A1A2E', isl: '#040309', rail: '#1C1210', railL: '#30201A', railD: '#0E0908', post: '#140D0B', under: '#0A0706', deck: '#221610', deckL: '#33221A', deckD: '#150E0A', star: '#6A5A7A', mast: '#100A08', sail: '#3A3030', sailD: '#262020', lamp: '#FF6A3C' },
    red:   { sky: ['#1A0410', '#2A0614', '#3E0A1A', '#58101E', '#761822', '#962426', '#B8342C'], glow: '#E05040', glow2: '#FF8A6A', sea: '#2A0812', seaL: '#7A1E28', seaR: '#FF9A7A', isl: '#16030A', rail: '#4A1410', railL: '#A0402C', railD: '#2A0A08', post: '#38100C', under: '#1E0606', deck: '#5A1E16', deckL: '#A04A30', deckD: '#36100C', star: '#FFD0C0', mast: '#2A0A08', sail: '#E0A080', sailD: '#A05A48', lamp: '#FFE0C0' }
  };
  var BG = {};
  function deck(W, H, GY, name, M) {
    var key = [W, H, GY, name, M].join('|'); if (BG[key]) return BG[key];
    var p = PALS[name], WW = W + 2 * M, HH = H + 2 * M, c = mk(WW, HH), g = c.getContext('2d'), i, y;
    var seaTop = GY + M - 40, railY = GY + M - 18, deckY = GY + M - 8, skyH = seaTop;
    // sky: flat bands, thinner toward the horizon
    var fr = [0, 0.34, 0.55, 0.7, 0.81, 0.89, 0.95, 1];
    for (i = 0; i < 7; i++) { g.fillStyle = p.sky[i]; g.fillRect(0, R(skyH * fr[i]), WW, R(skyH * fr[i + 1]) - R(skyH * fr[i]) + 1); }
    // stepped edges between bands (a pixel stair, so bands read as pixel art, not stripes)
    for (i = 1; i < 7; i++) { var yb = R(skyH * fr[i]); g.fillStyle = p.sky[i]; for (var x = 0; x < WW; x += 1) if (hash(x >> 2, i, 5) < 0.35) g.fillRect(x, yb - 1, 1, 1); }
    // the low sun's glow on the horizon (a flat lens)
    ell(g, WW * 0.72, seaTop, WW * 0.34, 9, p.glow); ell(g, WW * 0.72, seaTop, WW * 0.16, 5, p.glow2);
    // stars
    g.fillStyle = p.star; var r = rng(11); for (i = 0; i < Math.round(WW * HH / 900); i++) { var sx = R(r() * WW), sy = R(r() * skyH * 0.6); g.fillRect(sx, sy, 1, 1); if (r() < 0.12) { g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3); } }
    // islands on the horizon
    g.fillStyle = p.isl; for (x = 0; x < WW; x++) { var hh = R(Math.max(0, Math.sin(x / 23) * 4 + Math.sin(x / 9 + 1) * 2 + (x > WW * 0.08 && x < WW * 0.36 ? 6 : 0) - 2)); if (hh > 0) g.fillRect(x, seaTop - hh, 1, hh); }
    // sea
    g.fillStyle = p.sea; g.fillRect(0, seaTop, WW, railY - seaTop + 4);
    g.fillStyle = p.seaL; for (i = 0; i < Math.round(WW / 6); i++) g.fillRect(R(hash(i, 1, 3) * WW), seaTop + 2 + R(hash(i, 2, 3) * (railY - seaTop - 4)), 3 + R(hash(i, 3, 3) * 8), 1);
    g.fillStyle = p.seaR; for (i = 0; i < 9; i++) { var ry = seaTop + 2 + i * 2; if (ry > railY) break; var rw = R(28 - i * 2.5); g.fillRect(R(WW * 0.72 - rw / 2 + (hash(i, 9, 2) - 0.5) * 8), ry, rw, 1); }
    // the rail: posts and two bars
    g.fillStyle = p.railD; g.fillRect(0, railY + 9, WW, 2);
    g.fillStyle = p.post; for (x = 4; x < WW; x += 18) g.fillRect(x, railY, 4, 11);
    g.fillStyle = p.rail; g.fillRect(0, railY, WW, 3); g.fillStyle = p.railL; g.fillRect(0, railY, WW, 1);
    g.fillStyle = p.rail; g.fillRect(0, railY + 6, WW, 2);
    g.fillStyle = p.under; g.fillRect(0, railY + 11, WW, deckY - railY - 11);
    // deck planks
    g.fillStyle = p.deck; g.fillRect(0, deckY, WW, HH - deckY); g.fillStyle = p.deckL; g.fillRect(0, deckY, WW, 1);
    g.fillStyle = p.deckD; var ph = 6; for (y = deckY + 5, i = 0; y < HH; y += ph, i++) { g.fillRect(0, y, WW, 1); for (x = (i * 17) % 41; x < WW; x += 41) g.fillRect(x, y + 1, 1, ph - 1); ph = Math.min(12, ph + 1); }
    c.seaTop = seaTop - M; c.railY = railY - M; c.deckY = deckY - M; BG[key] = c; return c;
  }
  /* a mast with a furled sail and a lantern (drawn over the deck, behind figures) */
  function mast(g, x, GY, H, p, lampOn) {
    g.fillStyle = p.mast; g.fillRect(x, -20, 4, GY + 2 + 20); g.fillStyle = mix(p.mast, '#000000', 0.4); g.fillRect(x + 3, -20, 1, GY + 22);
    g.fillStyle = p.mast; g.fillRect(x - 22, R(GY * 0.18), 48, 3);
    g.fillStyle = p.sailD; g.fillRect(x - 20, R(GY * 0.18) + 3, 44, 5); g.fillStyle = p.sail; g.fillRect(x - 20, R(GY * 0.18) + 3, 44, 2);
  }
  function lantern(g, x, y, col, on) { g.fillStyle = INK; g.fillRect(x - 3, y - 1, 7, 10); g.fillStyle = '#2A1A10'; g.fillRect(x - 2, y, 5, 8); g.fillStyle = on ? col : '#3A2A20'; g.fillRect(x - 1, y + 2, 3, 5); if (on) { g.fillStyle = '#FFF4D0'; g.fillRect(x, y + 3, 1, 2); } g.fillStyle = INK; g.fillRect(x, y - 3, 1, 2); }

  /* ------------------------------------------------------------ time: hit-stops (real ms during which game time does not move) */
  function warp(stops) { return function (t) { var g = t; stops.forEach(function (s) { if (t > s[0]) g -= Math.min(t - s[0], s[1]); }); return g; }; }
  /* a decaying shake: list of [at, px, ms] -> integer offset */
  function shake(list, t) { var x = 0, y = 0; list.forEach(function (s) { var a = t - s[0]; if (a < 0 || a > s[2]) return; var k = s[1] * Math.pow(1 - a / s[2], 1.6), f = Math.floor(a / 33); x += (hash(f, 1, s[0]) - 0.5) * 2 * k; y += (hash(f, 2, s[0]) - 0.5) * 2 * k; }); return [R(x), R(y)]; }

  /* ------------------------------------------------------------ the page harness */
  var SKB = window.SKB = { R: R, clamp: clamp, lerp: lerp, eo: eo, ei: ei, eio: eio, back: back, seg: seg, hash: hash, rng: rng, mk: mk, disc: disc, ell: ell, ring: ring, line: line, glow: glow, eglow: eglow, poly: poly, sil: sil,
    ptext: ptext, text: text, hex: hex, mix: mix, fmt: fmt, fig: fig, drawFig: drawFig, PALS: PALS, deck: deck, mast: mast, lantern: lantern, warp: warp, shake: shake, INK: INK };
  SKB.setup = function (o) {
    var q = new URLSearchParams(location.search), V = q.get('v') === '1', W = V ? 180 : 320, H = V ? 320 : 180, S = 6, tq = q.get('t'), film = q.get('film');
    SKB.V = V; SKB.W = W; SKB.H = H; SKB.S = S; SKB.dur = o.dur;
    var D = document.getElementById('view'); D.width = W * S; D.height = H * S; var dg = D.getContext('2d'); dg.imageSmoothingEnabled = false;
    var A = mk(W, H), ag = A.getContext('2d');
    var SC = mk(W, H), sg = SC.getContext('2d');
    function reset(x) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = false; }
    /* skill-d: an optional camera. o.cam(t) -> [z, cx, cy] (z = 1 or 2, whole numbers only: one pixel size per frame); the world is drawn by o.render
       into a scene canvas and cut into the art canvas; o.overlay(g, t) draws screen-space text (numbers, bands) at 1x on top. */
    function frame(t) {
      if (o.cam) { reset(sg); o.render(sg, t, W, H, V); var c = o.cam(t, W, H, V), z = c[0], vw = W / z, vh = H / z, sx = R(clamp(c[1] - vw / 2, 0, W - vw)), sy = R(clamp(c[2] - vh / 2, 0, H - vh));
        reset(ag); ag.fillStyle = '#000'; ag.fillRect(0, 0, W, H); ag.drawImage(SC, sx, sy, vw, vh, 0, 0, W, H); SKB.camv = [z, sx, sy]; }
      else { reset(ag); o.render(ag, t, W, H, V); }
      if (o.overlay) { reset(ag); o.overlay(ag, t, W, H, V); }
      dg.imageSmoothingEnabled = false; dg.drawImage(A, 0, 0, W * S, H * S); }
    SKB.frame = frame; SKB.art = A; SKB.png = function (t) { frame(t); return A.toDataURL('image/png'); };
    function go() {
      try { window.M1CAST && M1CAST.install(); o.boot && o.boot(W, H, V); } catch (e) { SKB.err = String(e && e.stack || e); console.error(e); }
      SKB.ready = true;
      if (tq !== null) frame(+tq); else if (!film) { var t0 = performance.now(); (function loop() { frame((performance.now() - t0) % (o.dur + 600)); requestAnimationFrame(loop); })(); }
    }
    window.PEOPLE.ready(function () { (document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve()).then(function () { setTimeout(go, 0); }); });
  };
})();
