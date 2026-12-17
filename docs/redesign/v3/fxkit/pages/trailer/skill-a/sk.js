/* DREADTIDE trailer, JOB E1: two new skill shots, TIDAL GUILLOTINE and LIGHTS OUT (brief 203, section 7).
   index.html?s=guillotine|lightsout [&v=1 vertical 1080x1920] [&t=<ms> one frozen frame]. Window.SHOT = { ready, W, H, S, dur, frame(t), png(t) }.
   Pixel art: the WORLD (deck, captain, boarders) is drawn 1:1 on a small canvas (vertical 108x192, wide 256x144), scaled by WS (2 / 1) onto the
   ART canvas (216x384 / 256x144); the full-screen effects, words and numbers are drawn on the ART canvas; the art is shown at 5x (nearest).
   Every frame is a pure function of t (deterministic). The captain and the boarders come from shared/people.js (the avatar maker). */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), V = Q.get('v') === '1', SKILL = Q.get('s') || 'guillotine';
  var LOV = V && SKILL === 'lightsout';   // Lights Out vertical keeps a wider world (2x) so the lanterns and the three swings have room
  var AW = V ? 216 : 256, AH = V ? 384 : 144, WS = V ? (LOV ? 2 : 3) : 1, WW = AW / WS, WH = AH / WS, S = 5;
  var GY = V ? (LOV ? 136 : 106) : 128, CX = V ? (LOV ? 22 : 21) : 74, SEA = GY - 34;
  var FOES = LOV ? [{ id: 'bruiser', x: 66 }, { id: 'fencer', x: 92 }] : V ? [{ id: 'bruiser', x: 57 }, { id: 'fencer', x: 78 }] : [{ id: 'recruit', x: 140 }, { id: 'bruiser', x: 176 }, { id: 'fencer', x: 214 }];
  var R = Math.round, P, HERO, FH = [];
  var INK = '#140C1C', GOLD = '#FFD23C', ORANGE = '#FF8A2C', TEAL = '#19D3C5', FOAM = '#E8FFF9', NAVY = '#0B1026', MYTH = '#FF2E63';

  /* ------------------------------------------------------------ helpers */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function hash(x, y, s) { var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s || 0) | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return c; }
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function mix(a, b, u) { var A = hex(a), B = hex(b); u = clamp(u, 0, 1); return '#' + [0, 1, 2].map(function (i) { var v = R(A[i] + (B[i] - A[i]) * u).toString(16); return v.length < 2 ? '0' + v : v; }).join(''); }
  function disc(g, x, y, r, col) { if (col) g.fillStyle = col; x = R(x); y = R(y); var ri = Math.ceil(r); for (var dy = -ri; dy <= ri; dy++) { var q = r * r - dy * dy; if (q < 0) continue; var w = Math.floor(Math.sqrt(q) + 0.25); g.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  function ring(g, x, y, r, th, col, sq) { g.fillStyle = col; var n = Math.max(16, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; g.fillRect(R(x + Math.cos(a) * r), R(y + Math.sin(a) * r * (sq || 1)), th, th); } }
  function line(g, x0, y0, x1, y1, w, col) { g.fillStyle = col; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor(w / 2); for (var i = 0; i <= n; i++) g.fillRect(R(lerp(x0, x1, i / n)) - o, R(lerp(y0, y1, i / n)) - o, w, w); }
  function bayer(x, y) { var m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function star(g, x, y, L, col, core) { x = R(x); y = R(y); g.fillStyle = col; g.fillRect(x - L, y, 2 * L + 1, 1); g.fillRect(x, y - L, 1, 2 * L + 1); var d = R(L * 0.45); for (var i = 1; i <= d; i++) { g.fillRect(x - i, y - i, 1, 1); g.fillRect(x + i, y - i, 1, 1); g.fillRect(x - i, y + i, 1, 1); g.fillRect(x + i, y + i, 1, 1); } g.fillStyle = core || '#FFFFFF'; g.fillRect(x - 1, y - 1, 3, 3); }

  /* ------------------------------------------------------------ figures (sprite cache: 200 x 150, feet at 100, 130) */
  var SPR = {};
  function spr(h, anim, tick, flip, mode, trail) {
    var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (mode || '') + '|' + (trail || ''); if (SPR[key]) return SPR[key];
    var c = mk(200, 150), g = c.getContext('2d');
    if (!mode) { var fr = P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || '#FFD23C' }); c.info = fr && fr.info ? fr.info : null; }
    else if (mode === 'dark') { var b0 = spr(h, anim, tick, flip, '', trail); g.drawImage(b0, 0, 0); c.info = b0.info; var im0 = g.getImageData(0, 0, 200, 150), d0 = im0.data, RMP = [[3, 6, 12], [8, 22, 34], [14, 44, 60], [22, 74, 92]];
      for (var j = 0; j < d0.length; j += 4) { if (d0[j + 3] <= 60) { d0[j + 3] = 0; continue; } var l = (d0[j] * 0.3 + d0[j + 1] * 0.55 + d0[j + 2] * 0.15) / 255, q = RMP[clamp(Math.floor(l * 4.4), 0, 3)]; d0[j] = q[0]; d0[j + 1] = q[1]; d0[j + 2] = q[2]; d0[j + 3] = 255; } g.putImageData(im0, 0, 0); }
    else { var b = spr(h, anim, tick, flip, '', trail); g.drawImage(b, 0, 0); c.info = b.info; var m = mode.split(':'); g.globalCompositeOperation = 'source-in'; g.fillStyle = m[1]; g.fillRect(0, 0, 200, 150); g.globalCompositeOperation = 'source-over';
      var im = g.getImageData(0, 0, 200, 150), d = im.data; for (var i = 3; i < d.length; i += 4) d[i] = d[i] > 60 ? 255 : 0; g.putImageData(im, 0, 0); }
    SPR[key] = c; return c;
  }
  function fig(g, h, x, y, anim, tick, flip, mode, sx, sy) { var c = spr(h, anim, tick, flip, mode); x = R(x); y = R(y); if (!sx || (sx === 1 && sy === 1)) { g.drawImage(c, x - 100, y - 130); return c; } g.save(); g.translate(x, y); g.scale(sx, sy); g.drawImage(c, -100, -130); g.restore(); return c; }
  function silFig(g, h, x, y, anim, tick, flip, rim, sx, sy) { fig(g, h, x - 1, y, anim, tick, flip, 'fill:#168C98', sx, sy); fig(g, h, x, y + 1, anim, tick, flip, 'fill:#168C98', sx, sy); fig(g, h, x + 1, y, anim, tick, flip, 'fill:' + rim, sx, sy); fig(g, h, x, y - 1, anim, tick, flip, 'fill:' + rim, sx, sy); fig(g, h, x, y, anim, tick, flip, 'dark', sx, sy); }
  function outline(g, h, x, y, anim, tick, flip, col) { var c = spr(h, anim, tick, flip, 'fill:' + col); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { g.drawImage(c, R(x) - 100 + d[0], R(y) - 130 + d[1]); }); }

  /* ------------------------------------------------------------ text in Jersey 25, thresholded to whole pixels */
  var TX = {};
  function txt(str, size, o) {
    o = o || {}; var key = str + '|' + size + '|' + JSON.stringify(o); if (TX[key]) return TX[key];
    var pad = 6, c0 = mk(10, 10), g0 = c0.getContext('2d'); g0.font = size + 'px J25'; var w = Math.ceil(g0.measureText(str).width) + pad * 2, h = Math.ceil(size * 1.1) + pad * 2;
    var m = mk(w, h), mg = m.getContext('2d'); mg.font = size + 'px J25'; mg.textBaseline = 'alphabetic'; mg.fillStyle = '#fff'; mg.fillText(str, pad, pad + Math.round(size * 0.82));
    var md = mg.getImageData(0, 0, w, h).data, on = new Uint8Array(w * h), top = h, bot = 0, x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (md[(y * w + x) * 4 + 3] > 120) { on[y * w + x] = 1; if (y < top) top = y; if (y > bot) bot = y; }
    var ol = o.ol === undefined ? Math.max(1, Math.round(size / 22)) : o.ol, c = mk(w + ol * 2, h + ol * 2 + (o.drop || 0)), g = c.getContext('2d'), gh = bot - top + 1;
    function mask(col, dx, dy, r) { g.fillStyle = col; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (on[y * w + x]) g.fillRect(x + ol + dx - r, y + ol + dy - r, 1 + 2 * r, 1 + 2 * r); }
    if (o.drop) mask(o.dropCol || INK, 0, o.drop, ol);
    mask(o.ink || INK, 0, 0, ol);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (on[y * w + x]) { var u = (y - top) / gh; g.fillStyle = o.hi && u < 0.14 ? o.hi : o.shade && u > (o.split || 0.56) ? o.shade : (o.col || GOLD); g.fillRect(x + ol, y + ol, 1, 1); }
    c.top = top + ol; c.gh = gh; TX[key] = c; return c;
  }
  /* draw text centred at x, with its glyph middle at y, scaled by s (whole numbers keep pixels square) */
  function word(g, str, size, x, y, o, s) { var c = txt(str, size, o); s = s || 1; var w = c.width * s, hh = c.height * s; g.drawImage(c, R(x - w / 2), R(y - (c.top + c.gh / 2) * s), w, hh); return c; }

  /* ------------------------------------------------------------ the deck at dusk (static background), world px */
  var BG = {};
  function deckBG(kind) {
    if (BG[kind]) return BG[kind];
    var c = mk(WW + 16, WH + 16), g = c.getContext('2d'), o = 8, i, x, y, night = kind !== 'dusk', W2 = WW + 16, nwood = kind === 'night';
    var sky = night ? ['#04050C', '#060814', '#080B1C', '#0B1026', '#0E1430', '#121A3A'] : ['#141436', '#22204A', '#3A2656', '#622E5E', '#9A3C5C', '#D25C4C', '#EE8A4A'];
    var n = sky.length; for (i = 0; i < n; i++) { var y0 = R(i * (SEA + o) / n * (i < n - 2 ? 1 : 1)); g.fillStyle = sky[i]; g.fillRect(0, y0, W2, SEA + o - y0); }
    // banded steps of dither between sky bands
    for (i = 1; i < n; i++) { var yb = R(i * (SEA + o) / n); g.fillStyle = sky[i]; for (x = 0; x < W2; x++) { if ((x & 1) === 0) g.fillRect(x, yb - 1, 1, 1); if ((x & 3) === 0) g.fillRect(x + 1, yb - 2, 1, 1); } }
    if (!night) {
      // the big low sun sitting on the horizon (story light of the first shot)
      var sx = R(WW * 0.66) + o, sy = SEA + o, sr = V ? 17 : 22;
      [[sr + 12, '#B84A52'], [sr + 7, '#E0664A'], [sr + 3, '#F48A4C']].forEach(function (q) { g.save(); g.globalAlpha = 0.55; disc(g, sx, sy, q[0], q[1]); g.restore(); });
      disc(g, sx, sy, sr, '#FFB45A'); disc(g, sx, sy - 1, sr - 3, '#FFD27A'); disc(g, sx, sy - 2, sr - 8, '#FFF0B8');
      g.fillStyle = '#E0664A'; for (i = 0; i < 4; i++) g.fillRect(sx - sr, sy - 6 - i * 5, sr * 2 + 1, 1);   // sun cut by thin cloud lines
      // long flat clouds, lit from below
      var cl = V ? [[6, 40, 50], [50, 66, 44], [14, 92, 36], [60, 104, 40]] : [[10, 24, 70], [120, 38, 90], [40, 62, 60], [180, 70, 50]];
      cl.forEach(function (q) { g.fillStyle = '#3A2656'; g.fillRect(q[0] + o, q[1], q[2], 3); g.fillRect(q[0] + 6 + o, q[1] - 2, q[2] - 14, 2); g.fillStyle = '#E87A54'; g.fillRect(q[0] + 2 + o, q[1] + 3, q[2] - 6, 1); });
      g.fillStyle = '#FFE2B0'; for (i = 0; i < 14; i++) g.fillRect((i * 37 + 11) % W2, 4 + (i * 23) % 30, 1, 1);
    } else {
      g.fillStyle = '#C8D0E8'; for (i = 0; i < 26; i++) g.fillRect((i * 37 + 11) % W2, 4 + (i * 29) % (SEA - 10), 1, 1);
      g.fillStyle = '#0E1430'; for (i = 0; i < 5; i++) g.fillRect((i * 61) % W2, 20 + i * 14, 40 + i * 6, 2);
    }
    // sea
    var sea = night ? ['#060A18', '#081028', '#0A1430'] : ['#3A2A5A', '#2C2450', '#211C44'];
    g.fillStyle = sea[0]; g.fillRect(0, SEA + o, W2, 8); g.fillStyle = sea[1]; g.fillRect(0, SEA + o + 8, W2, 10); g.fillStyle = sea[2]; g.fillRect(0, SEA + o + 18, W2, 30);
    if (!night) { var sx2 = R(WW * 0.66) + o; for (i = 0; i < 16; i++) { var yy = SEA + o + 1 + i * 2, ww = R((V ? 22 : 20) * (1 - i / 22)) + (i % 3) * 2; g.fillStyle = i < 5 ? '#FFD27A' : i < 10 ? '#F48A4C' : '#B84A52'; g.fillRect(sx2 - ww + (i % 2) * 3, yy, ww * 2 - (i % 3) * 3, 1); } g.fillStyle = '#6A4A7A'; for (i = 0; i < 30; i++) g.fillRect((i * 41) % W2, SEA + o + 3 + (i * 7) % 26, 5 + i % 4, 1); }
    else { g.fillStyle = '#121C3C'; for (i = 0; i < 30; i++) g.fillRect((i * 41) % W2, SEA + o + 3 + (i * 7) % 26, 5 + i % 4, 1); }
    // mast + furled sail at the left edge
    var mx = (V ? 3 : 26) + o, wood = nwood ? ['#1E140C', '#2E1E12', '#3A2616'] : ['#3A2214', '#5A3620', '#7A4E2C'];
    g.fillStyle = wood[0]; g.fillRect(mx - 1, 0, 5, GY + o); g.fillStyle = wood[1]; g.fillRect(mx, 0, 3, GY + o); g.fillStyle = wood[2]; g.fillRect(mx, 0, 1, GY + o);
    if (!V) { g.fillStyle = wood[1]; g.fillRect(mx - 22, 30, 48, 3); g.fillStyle = nwood ? '#4A4458' : '#C8B48C'; for (x = -20; x < 24; x++) { var hh = 5 + ((x * 7) & 3); g.fillRect(mx + x, 33, 1, hh); } g.fillStyle = nwood ? '#2E2A3A' : '#9A845E'; for (x = -20; x < 24; x += 4) g.fillRect(mx + x, 34, 1, 5); }
    // rigging line from the mast to off-frame
    // rail + posts + deck
    var rail = nwood ? { cap: '#2E1E12', post: '#24160C', band: '#1A100A', under: '#140C08', deck: '#24160C', deckL: '#2E1E12', deckD: '#140C08' } : { cap: '#9A6438', post: '#6B4428', band: '#4A2E1A', under: '#3A2214', deck: '#6B4428', deckL: '#8A5A34', deckD: '#4A2E1A' };
    g.fillStyle = rail.band; g.fillRect(0, GY - 14 + o, W2, 6); g.fillStyle = rail.post; for (x = 2; x < W2; x += 18) g.fillRect(x, GY - 22 + o, 3, 14); g.fillStyle = rail.cap; g.fillRect(0, GY - 24 + o, W2, 2); g.fillStyle = rail.post; g.fillRect(0, GY - 22 + o, W2, 1);
    g.fillStyle = rail.under; g.fillRect(0, GY - 8 + o, W2, 4);
    g.fillStyle = rail.deck; g.fillRect(0, GY - 4 + o, W2, WH); g.fillStyle = rail.deckL; g.fillRect(0, GY - 4 + o, W2, 1);
    g.fillStyle = rail.deckD; for (i = 0; i < 10; i++) g.fillRect(0, GY + 2 + o + i * 6, W2, 1); for (i = 0; i < 80; i++) g.fillRect((i * 53) % W2, GY + 2 + o + (i % 10) * 6, 1, 6);
    BG[kind] = c; return c;
  }
  function lanternAt(g, x, y, lit, big) {   // a rail lantern, x,y = its glass centre (world px)
    var s = big === true ? 2 : big || 1; x = R(x); y = R(y);
    g.fillStyle = INK; g.fillRect(x - 2 * s, y - 4 * s, 5 * s, 8 * s); g.fillRect(x - 1 * s, y - 5 * s, 3 * s, 1 * s); g.fillRect(x, y - 7 * s, 1 * s, 2 * s);
    g.fillStyle = lit ? '#FFB03C' : '#1A1420'; g.fillRect(x - 1 * s, y - 3 * s, 3 * s, 6 * s); if (lit) { g.fillStyle = '#FFF4C0'; g.fillRect(x, y - 1 * s, 1 * s, 3 * s); }
    g.fillStyle = lit ? '#5A3A22' : '#2A1E18'; g.fillRect(x - 2 * s, y + 4 * s, 5 * s, 1 * s);
  }

  /* ------------------------------------------------------------ the seabed strip shown inside the guillotine's cut (art px) */
  var SB = null, GAP = V ? 56 : 40;
  function seabed() {
    if (SB) return SB; var w = AW + 40, h = GAP * 2 + 8, c = mk(w, h), g = c.getContext('2d'), x, y, i;
    var bands = ['#147A86', '#0F5A68', '#0C4452', '#0A3442', '#082834', '#061E28']; for (i = 0; i < 6; i++) { g.fillStyle = bands[i]; g.fillRect(0, R(i * h / 6 * 0.8), w, h); }
    // light shafts falling straight down from the cut
    for (i = 0; i < 12; i++) { var rx = R(hash(i, 1, 2) * w), rw = 2 + R(hash(i, 2, 2) * 5), rl = R(h * (0.4 + hash(i, 3, 2) * 0.4)); for (y = 0; y < rl; y++) if (y < rl * 0.6 || ((rx + y) & 1)) { g.fillStyle = y < 6 ? '#8FF2E8' : '#1E9AA4'; g.fillRect(rx, y, rw, 1); } }
    // sand floor with dunes
    var fl = []; for (x = 0; x < w; x++) { fl[x] = R(h * 0.72 + Math.sin(x * 0.07) * 3 + Math.sin(x * 0.19 + 1) * 1.5); g.fillStyle = '#3A3A2E'; g.fillRect(x, fl[x], 1, h - fl[x]); g.fillStyle = '#6A6448'; g.fillRect(x, fl[x], 1, 1); if (hash(x, 3, 9) < 0.2) { g.fillStyle = '#2A2A22'; g.fillRect(x, fl[x] + 3 + R(hash(x, 4, 9) * 6), 1, 1); } }
    // a sunken ship's ribs (left), an anchor, a skull, gold, kelp
    var sx = R(w * 0.2); g.fillStyle = '#1A1E1C'; for (i = 0; i < 6; i++) { var bx = sx + i * 7; for (y = 0; y < 22; y++) g.fillRect(bx + R(Math.sin(y / 22 * 2.6) * 4), fl[bx] - y, 2, 1); } g.fillRect(sx - 2, fl[sx] - 2, 46, 2);
    var ax = R(w * 0.78); g.fillStyle = '#20262A'; g.fillRect(ax, fl[ax] - 20, 2, 18); g.fillRect(ax - 4, fl[ax] - 18, 10, 2); for (i = -6; i <= 6; i++) g.fillRect(ax + i, fl[ax] - 3 - R(Math.sqrt(36 - i * i) * 0.5), 2, 2); g.fillStyle = '#3A4448'; g.fillRect(ax, fl[ax] - 20, 1, 16);
    var kx = R(w * 0.62); g.fillStyle = '#D8D0B8'; g.fillRect(kx, fl[kx] - 5, 5, 4); g.fillRect(kx + 1, fl[kx] - 1, 3, 1); g.fillStyle = '#140C1C'; g.fillRect(kx + 1, fl[kx] - 4, 1, 1); g.fillRect(kx + 3, fl[kx] - 4, 1, 1);
    for (i = 0; i < 26; i++) { var gx = R(w * 0.4 + hash(i, 1, 4) * w * 0.16); g.fillStyle = i % 3 ? '#C98A1C' : '#FFD23C'; g.fillRect(gx, fl[gx] - 1 - R(hash(i, 2, 4) * 3), 2, 1); }
    for (i = 0; i < 16; i++) { var kx2 = R(hash(i, 5, 6) * w), kh = 10 + R(hash(i, 6, 6) * 18); g.fillStyle = i % 2 ? '#1E4A3A' : '#2A6A4A'; for (y = 0; y < kh; y++) g.fillRect(kx2 + R(Math.sin(y * 0.4 + i) * 1.5), fl[kx2] - y, 1, 1); }
    SB = { c: c, fl: fl }; return SB;
  }

  /* ------------------------------------------------------------ shared stage: canvases */
  var view, vg, art, ag, world, wg, tmp, tg;
  function shakeAt(t, list) { var ox = 0, oy = 0; list.forEach(function (s) { var a = t - s[0]; if (a < 0 || a >= s[2]) return; var f = 1 - a / s[2], k = Math.floor(a / 33); ox += R(s[1] * f * f * (k & 1 ? -1 : 1)); oy += R(s[1] * 0.6 * f * f * ((k >> 1) & 1 ? 1 : -1)); }); return [ox, oy]; }

  /* the cut-in band (Tide Breaker's language): the captain's bust + the skill name, slides in from the left */
  function cutin(g, t, t0, t1, name1, name2, band, edge, col) {
    var a = t - t0, len = t1 - t0; if (a < 0 || a > len) return;
    var slide = a < 90 ? 1 - eo(a / 90) : a > len - 80 ? -eo((a - (len - 80)) / 80) : 0, bh = V ? 108 : 52, by = V ? 70 : 30, dx = R(slide * AW);
    g.fillStyle = 'rgba(4,4,12,0.55)'; g.fillRect(0, 0, AW, AH);
    g.fillStyle = edge; g.fillRect(dx, by - 3, AW, bh + 6); g.fillStyle = band; g.fillRect(dx, by, AW, bh);
    g.fillStyle = mix(band, '#FFFFFF', 0.18); for (var i = 0; i < 14; i++) { var ly = by + 4 + R(hash(i, 1, 3) * (bh - 8)), lx = R(((hash(i, 2, 3) * AW * 2) - a * 0.9) % (AW + 60)); g.fillRect(dx + (lx < -60 ? lx + AW + 60 : lx), ly, 18 + R(hash(i, 3, 3) * 40), 1); }
    var bk = V ? 3 : 2, bs = 28 * bk, bx = dx + (V ? 6 : 10), byy = by + bh - bs;
    g.fillStyle = INK; g.fillRect(bx - 2, byy - 2, bs + 4, bs + 2); g.fillStyle = mix(band, '#000000', 0.4); g.fillRect(bx, byy, bs, bs);
    P.draw(g, HERO, bx, byy, { size: 'bust', k: bk });
    if (V) { var c1 = txt(name1, 40, { col: col, shade: ORANGE, hi: '#FFF4B0', ol: 2, drop: 2 }), c2 = txt(name2, 40, { col: col, shade: ORANGE, hi: '#FFF4B0', ol: 2, drop: 2 }), sc2 = c2.width > AW - 100 ? 1 : 1; word(g, name1, 40, dx + 96 + (AW - 96) / 2, by + 34, { col: col, shade: ORANGE, hi: '#FFF4B0', ol: 2, drop: 2 }); word(g, name2, 24, dx + 92 + (AW - 92) / 2, by + 78, { col: col, shade: ORANGE, hi: '#FFF4B0', ol: 2, drop: 2 }); }
    else word(g, name1 + ' ' + name2, 24, dx + 66 + (AW - 66) / 2, by + bh / 2, { col: col, shade: ORANGE, hi: '#FFF4B0', ol: 2, drop: 2 });
  }
  /* a slam: big number/word scaled down from sc0 to 1 over ms, with a white first frame */
  function slam(g, t, t0, str, size, x, y, o, ms) {
    var a = t - t0; if (a < 0) return; ms = ms || 110; var s = a < ms ? R(lerp(str.length > 4 ? 2 : 3, 1, eo(a / ms))) : 1;
    var oo = Object.assign({}, o); if (a < 34) { oo.col = '#FFFFFF'; oo.shade = '#FFFFFF'; oo.hi = '#FFFFFF'; }
    var pulse = a > 400 ? (Math.floor((a - 400) / 120) % 4 === 0 ? 1 : 0) : 0;
    word(g, str, size, x, y - pulse, oo, s);
  }
  function plate(g, t, t0, str, size, y, col) { var a = t - t0; if (a < 0) return; var w = R(AW * eo(a / 140)); g.fillStyle = INK; g.fillRect(R(AW / 2 - w / 2), R(y - size * 0.45), w, R(size * 0.95)); g.fillStyle = col; g.fillRect(R(AW / 2 - w / 2), R(y - size * 0.45), w, 2); g.fillRect(R(AW / 2 - w / 2), R(y + size * 0.5) - 2, w, 2); if (a > 60) word(g, str, size, AW / 2, y, { col: '#FFFFFF', shade: '#C8D0DC', ol: 1 }); }

  /* ================================================================== TIDAL GUILLOTINE (4.2 s) */
  var GU = { dur: 3800, CUT: 860, SPLIT: 1220, WAVE: 1560, FLASH: 1720, NUM: 1840, SNAP: 2300, END: 4200 };
  // the cut line in art px: y = ly + (x - lx) * k (rising to the right)
  var LK = V ? -0.2 : -0.16, LX = AW / 2, LY = (GY - 34) * WS + (V ? 6 : 4);
  function lineY(x) { return LY + (x - LX) * LK; }
  var MONO = ['#04080F', '#08182A', '#0C2C40', '#11506A', '#168C98', '#19D3C5', '#8FF2E8', '#E8FFF9'].map(hex);
  function monoWorld(m, back) {   // ordered-dither the world toward a one-colour teal ramp
    if (m <= 0) return; var im = wg.getImageData(0, 0, WW, WH), d = im.data;
    for (var y = 0; y < WH; y++) for (var x = 0; x < WW; x++) { if (bayer(x, y) >= m) continue; var i = (y * WW + x) * 4, l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255, k = clamp(1 + Math.floor(Math.pow(l, 1.1) * 8), 1, 7), c = MONO[k]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
    wg.putImageData(im, 0, 0);
  }
  function heroPoseG(t) {
    if (t < 700) return ['crouch', 0, 1, 1];
    if (t < GU.CUT) { var u = seg(t, 700, GU.CUT); return ['crouch', 2, 1 + 0.08 * u, 1 - 0.1 * u]; }
    if (t < GU.SNAP) return ['dash', 0, 1, 1];
    if (t < GU.SNAP + 260) return ['flurry_a', 1, 1, 1];
    return ['victory', Math.floor((t - GU.SNAP - 260) / 120) % 4, 1, 1];
  }
  function guillotine(t) {
    var sh = shakeAt(t, [[GU.CUT, 2, 160], [GU.SPLIT, 6, 420], [GU.WAVE + 60, 5, 300], [GU.NUM, 7, 380], [GU.SNAP, 8, 420], [2700, 3, 200]]);
    // ---- world
    wg.setTransform(1, 0, 0, 1, 0, 0); wg.drawImage(deckBG('dusk'), -8, -8);
    // glints moving on the sea
    wg.fillStyle = '#FFD27A'; for (var i = 0; i < 8; i++) { var gx = R((hash(i, 1, 1) * WW + t * 0.006 * (1 + i % 3)) % WW), gy = SEA + 2 + R(hash(i, 2, 1) * 12); if (((t / 140 + i) | 0) % 3) wg.fillRect(gx, gy, 2, 1); }
    // lanterns on the rail (lit at dusk)
    railLanterns().forEach(function (L) { lanternAt(wg, L.x, L.y, true, L.big); });
    // boarders: walk in fast at the start, frozen at the cut, split after the snap
    var foeLayer = [];
    FOES.forEach(function (f, k) {
      var x = f.x + R(30 * (1 - eo(seg(t, 0, 420 + k * 80)))), anim = t < 420 + k * 80 ? 'walkin' : 'idle', tick = anim === 'walkin' ? Math.floor(t / 70) % 8 : Math.floor(Math.min(t, GU.CUT) / 120) % 8;
      if (t >= GU.CUT) { anim = 'stagger'; tick = 0; }
      foeLayer.push({ h: FH[k], x: x, anim: anim, tick: tick });
    });
    var m = eo(seg(t, 160, 760)) * (1 - seg(t, GU.SNAP + 60, GU.SNAP + 260)); monoWorld(m); var SIL = m > 0.5;
    if (t < GU.SNAP) foeLayer.forEach(function (f) { if (SIL) silFig(wg, f.h, f.x, GY, f.anim, f.tick, true, '#5FD4D0'); else fig(wg, f.h, f.x, GY, f.anim, f.tick, true); });
    // the captain
    var hp = heroPoseG(t), hx = CX + (t >= GU.CUT && t < GU.SNAP ? 4 : 0);
    if (t > 120 && t < GU.CUT) { var gl = (t - 120) % 400; if (gl < 140) { var c0 = spr(HERO, hp[0], hp[1], false), hd = c0.info && c0.info.hand ? c0.info.hand : [8, -30]; star(wg, hx + hd[0] + 2 + R(gl / 140 * 10), GY + hd[1] - 2, 3, GOLD, '#FFFFFF'); } }
    if (SIL) silFig(wg, HERO, hx, GY, hp[0], hp[1], false, FOAM, hp[2], hp[3]); else fig(wg, HERO, hx, GY, hp[0], hp[1], false, '', hp[2], hp[3]);
    // ---- after the snap: the boarders cut along the line, their tops slide off and fall
    if (t >= GU.SNAP) foeLayer.forEach(function (f, k) { splitFoe(wg, f.h, f.x, t - GU.SNAP, k, SIL); });
    // ---- compose world -> art (with the split)
    ag.setTransform(1, 0, 0, 1, 0, 0); ag.fillStyle = '#000'; ag.fillRect(0, 0, AW, AH);
    var sp = t < GU.SPLIT ? 0 : t < GU.SNAP ? eo(seg(t, GU.SPLIT, GU.SPLIT + 260)) : 1 - eo(seg(t, GU.SNAP, GU.SNAP + 70));
    // during the open cut the halves breathe a little
    var gap = R(GAP * sp + (sp > 0.95 ? Math.sin((t - GU.SPLIT) / 90) * 1.2 : 0)), slide = R(gap * 0.35);
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, AW, AH); tg.drawImage(world, 0, 0, WW, WH, 0, 0, AW, AH);
    if (gap <= 0) ag.drawImage(tmp, sh[0], sh[1]);
    else {
      var sb = seabed(), bedT = t - GU.SPLIT;
      // seabed columns, sheared along the line
      for (var x = 0; x < AW; x++) { var ly = R(lineY(x)); ag.drawImage(sb.c, x + 20, 0, 1, sb.c.height, x + sh[0], ly - GAP - 4 + sh[1], 1, sb.c.height); }
      bedLife(ag, t, bedT, sh);
      for (x = 0; x < AW; x++) {
        var sxT = clamp(x + slide, 0, AW - 1), lyT = R(lineY(sxT)), sxB = clamp(x - slide, 0, AW - 1), lyB = R(lineY(sxB));
        ag.drawImage(tmp, sxT, 0, 1, lyT, x + sh[0], -gap + sh[1], 1, lyT);
        ag.drawImage(tmp, sxB, lyB, 1, AH - lyB, x + sh[0], lyB + gap + sh[1], 1, AH - lyB);
        // white cut edges + water pouring off the top half
        ag.fillStyle = FOAM; ag.fillRect(x + sh[0], lyT - gap + sh[1] - 1, 1, 1); ag.fillStyle = '#8FF2E8'; ag.fillRect(x + sh[0], lyB + gap + sh[1], 1, 1);
        if (hash(x, 7, 2) < 0.18) { var fall = ((bedT * 0.12 + hash(x, 8, 2) * 40) % (gap * 2 + 10)); ag.fillStyle = hash(x, 9, 2) < 0.5 ? '#8FF2E8' : FOAM; ag.fillRect(x + sh[0], R(lyT - gap + fall) + sh[1], 1, 2 + R(hash(x, 10, 2) * 3)); }
      }
    }
    // ---- the cut-in (world frozen behind it)
    cutin(ag, t, 260, 760, 'TIDAL', 'GUILLOTINE!', '#0B3A5A', GOLD, GOLD);
    // ---- the cut line: ONE frame full white and thick, then a hair line that hums
    if (t >= GU.CUT && t < GU.SPLIT + 40) {
      var a = t - GU.CUT, w = a < 34 ? (V ? 5 : 3) : a < 100 ? 2 : 1, col = a < 34 ? '#FFFFFF' : ((a / 66 | 0) % 2 ? '#FFFFFF' : '#C8FFF8');
      ag.fillStyle = col; for (x = -4; x < AW + 4; x++) ag.fillRect(x + sh[0], R(lineY(x)) - (w >> 1) + sh[1], 1, w);
      if (a < 34) { ag.fillStyle = 'rgba(255,255,255,0.35)'; ag.fillRect(0, 0, AW, AH); }
      // the blade's arc around the captain on the cut frame
      if (a < 120) { var hx2 = (CX + 4) * WS, hy2 = (GY - 30) * WS; crescent(ag, hx2 - 10 * WS, hy2 + 4 * WS, 30 * WS, -1.3, 0.7, (a < 60 ? 6 : 3) * WS / 2, 1 - a / 120); }
      // glint travelling along the line
      if (a > 120) { var gxx = ((a - 120) * (V ? 0.9 : 1.1)) % (AW + 40) - 20; star(ag, gxx + sh[0], lineY(gxx) + sh[1], V ? 7 : 5, '#C8FFF8', '#FFFFFF'); }
    }
    // ---- the giant sea-blade slash (left to right along the gap) + the white hold
    seaBlade(ag, t, sh);
    if (t >= GU.FLASH && t < GU.FLASH + 100) { ag.fillStyle = (t - GU.FLASH) < 34 ? '#FFFFFF' : FOAM; ag.fillRect(0, 0, AW, AH); }
    else if (t >= GU.FLASH + 100 && t < GU.FLASH + 166) invertFrame(ag, t, sh);
    // ---- the number
    if (t >= GU.NUM) {
      var ny = V ? 84 : 30, nsz = V ? 62 : 40;
      if (t - GU.NUM < 300) { ag.fillStyle = GOLD; var rr = (t - GU.NUM) * (V ? 0.5 : 0.35); ring(ag, AW / 2, ny, rr, 2, GOLD); ring(ag, AW / 2, ny, rr * 0.7, 1, '#FFF4B0'); }
      slam(ag, t, GU.NUM, '77,777', nsz, AW / 2 + sh[0], ny + sh[1], { col: GOLD, shade: ORANGE, hi: '#FFF6C8', ol: V ? 3 : 2, drop: V ? 4 : 2 });
      if (t >= GU.NUM + 260) slam(ag, t, GU.NUM + 260, 'CRITICAL!', V ? 26 : 18, AW / 2 + sh[0], ny - (V ? 42 : 0) + (V ? 0 : 26) + sh[1], { col: '#FFFFFF', shade: '#8FF2E8', ol: 2, drop: 2 }, 90);
    }
    // ---- the snap: a white line flash where the halves meet
    if (t >= GU.SNAP + 60 && t < GU.SNAP + 160) { var a2 = t - GU.SNAP - 60; ag.fillStyle = a2 < 34 ? '#FFFFFF' : GOLD; for (x = 0; x < AW; x++) ag.fillRect(x + sh[0], R(lineY(x)) - (a2 < 34 ? 3 : 1) + sh[1], 1, a2 < 34 ? 6 : 2); }
    if (t >= GU.SNAP + 600) plate(ag, t, GU.SNAP + 600, 'TIDAL GUILLOTINE', V ? 24 : 16, V ? 352 : 136, TEAL);
  }
  function railLanterns() { return LOV ? [{ x: 14, y: GY - 28 }, { x: 50, y: GY - 28 }, { x: 86, y: GY - 28 }] : V ? [{ x: 12, y: GY - 28 }, { x: 38, y: GY - 28 }, { x: 64, y: GY - 28 }] : [{ x: 20, y: GY - 28 }, { x: 74, y: GY - 28 }, { x: 128, y: GY - 28 }, { x: 182, y: GY - 28 }, { x: 236, y: GY - 28 }]; }
  /* the seabed comes alive: the floor glints, bubbles rise, and something huge opens one eye */
  function bedLife(g, t, a, sh) {
    var i, ex = R(AW * 0.56), ey = R(lineY(ex)) + R(GAP * 0.1), open = eo(seg(a, 140, 300)) * (1 - seg(t, GU.SNAP - 60, GU.SNAP));
    for (i = 0; i < 22; i++) { var bx = R(hash(i, 1, 7) * AW), by = R(lineY(bx) + GAP * 0.8 - ((a * (0.05 + hash(i, 2, 7) * 0.06)) % (GAP * 1.6))); g.fillStyle = i % 3 ? '#4AA8B0' : '#C8FFF8'; g.fillRect(bx + sh[0], by + sh[1], 1, 1); }
    if (open > 0) {
      var rx = V ? 22 : 15, ry = Math.max(0.6, (V ? 9 : 6) * open), x, y;
      g.fillStyle = '#05121A'; for (y = -R(ry) - 3; y <= R(ry) + 3; y++) { var ww = R(rx * 1.25 * Math.sqrt(Math.max(0, 1 - y * y / ((ry + 3) * (ry + 3))))); g.fillRect(ex - ww + sh[0], ey + y + sh[1], ww * 2 + 1, 1); }
      for (y = -R(ry); y <= R(ry); y++) { var w2 = R(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry)))); g.fillStyle = Math.abs(y) > ry - 1.5 ? '#C98A1C' : '#FFD23C'; g.fillRect(ex - w2 + sh[0], ey + y + sh[1], w2 * 2 + 1, 1); }
      if (open > 0.5) { g.fillStyle = INK; var pw = V ? 3 : 2; g.fillRect(ex - pw + sh[0], ey - R(ry) + sh[1], pw * 2, R(ry) * 2 + 1); g.fillStyle = '#FFFFFF'; g.fillRect(ex - rx * 0.45 + sh[0] | 0, ey - R(ry * 0.5) + sh[1], 2, 2); }
    }
  }
  /* a crescent: points on a circle (cx, cy, r) from angle a0 to a1, thickness th tapered at both ends; banded white -> teal -> dark */
  function crescent(g, cx, cy, r, a0, a1, th, fade) {
    var n = Math.ceil(Math.abs(a1 - a0) * r * 1.6), cols = ['#FFFFFF', FOAM, '#8FF2E8', TEAL, '#168C98', '#0C2C40'];
    for (var i = 0; i <= n; i++) { var u = i / n, a = lerp(a0, a1, u), w = th * Math.sin(Math.PI * Math.pow(u, 0.7)); if (fade !== undefined && hash(i, 3, 5) > fade) continue;
      for (var d = 0; d < w; d++) { var k = Math.min(cols.length - 1, Math.floor(d / Math.max(1, w) * cols.length)); g.fillStyle = cols[k]; g.fillRect(R(cx + Math.cos(a) * (r - d)), R(cy + Math.sin(a) * (r - d)), 1, 1); } }
  }
  function seaBlade(g, t, sh) {
    var a = t - GU.WAVE; if (a < 0 || a > 260) return;
    var u = eo(a / 150), cx = AW * (V ? 0.5 : 0.5), r = V ? 300 : 260, cy = lineY(cx) + r * 0.92, th = (V ? 46 : 30);
    var a1 = -Math.PI / 2 - 0.95 + 1.9 * u, a0 = Math.max(-Math.PI / 2 - 0.95, a1 - 1.2);
    crescent(g, cx + sh[0], cy + sh[1], r, a0, a1, th, a < 150 ? 1 : 1 - (a - 150) / 110);
    // spray thrown off the leading edge
    for (var i = 0; i < 60; i++) { var aa = a1 - hash(i, 1, 8) * 0.5, rr = r + 2 + hash(i, 2, 8) * 26 * u, px = cx + Math.cos(aa) * rr, py = cy + Math.sin(aa) * rr - hash(i, 3, 8) * 10; g.fillStyle = i % 4 ? FOAM : TEAL; g.fillRect(R(px) + sh[0], R(py) + sh[1], i % 5 ? 1 : 2, 1); }
  }
  function invertFrame(g, t, sh) {
    g.fillStyle = '#FFF4D8'; g.fillRect(0, 0, AW, AH); tg.clearRect(0, 0, AW, AH);
    var c = spr(HERO, 'dash', 0, false, 'fill:' + INK); tg.drawImage(c, 0, 0, 200, 150, (CX + 4 - 100) * WS, (GY - 130) * WS, 200 * WS, 150 * WS);
    FOES.forEach(function (f, k) { var c2 = spr(FH[k], 'stagger', 0, true, 'fill:' + INK); tg.drawImage(c2, 0, 0, 200, 150, (f.x - 100) * WS, (GY - 130) * WS, 200 * WS, 150 * WS); });
    g.drawImage(tmp, sh[0], sh[1]); g.fillStyle = INK; for (var x = 0; x < AW; x++) g.fillRect(x + sh[0], R(lineY(x)) - 1 + sh[1], 1, 3);
  }
  /* a boarder cut along the guillotine line: the top half slides along the cut and tumbles off, the bottom half drops */
  function splitFoe(g, h, x, a, k, sil) {
    var c = spr(h, 'stagger', 0, true, sil ? 'dark' : ''), sx = R(x) - 100, sy = GY - 130;
    if (a > 420) { if (a < 600) { var u = (a - 420) / 180; for (var i = 0; i < 14; i++) { g.fillStyle = i % 3 ? '#C8D0DC' : '#FFFFFF'; g.fillRect(R(x + (hash(i, k, 3) - 0.5) * 30 * (0.4 + u)), R(GY - 20 - hash(i, k, 4) * 30 - u * 14 + u * u * 20), 1, 1); } } return; }
    var fl = a > 380 && ((a / 34) | 0) % 2 === 0;
    for (var col = 0; col < 200; col++) {
      var wx = sx + col, cy = R(lineY(wx * WS) / WS) - sy; if (cy < 0) cy = 0; if (cy > 150) cy = 150;
      var tdx = R(a * 0.16 + a * a * 0.0002), tdy = R(-a * 0.12 + a * a * 0.0007), bdy = R(a * a * 0.0005);
      if (cy > 0) g.drawImage(c, col, 0, 1, cy, wx + tdx, sy + tdy, 1, cy);
      g.drawImage(c, col, cy, 1, 150 - cy, wx, sy + cy + bdy, 1, 150 - cy);
    }
  }

  /* ================================================================== LIGHTS OUT (4.6 s) */
  var LO = { dur: 4300, DARK: 1480, SW: [1660, 2000, 2340], TEAR: 2900, FLASH: 3100, BACK: 3266, NUM: 3266, END: 4600 };
  function loLanterns() {   // order they go out: far to near, ending with the big one hanging in front
    var L = railLanterns().slice().reverse().map(function (q) { return { x: q.x, y: q.y, big: false }; });
    L.push({ x: V ? 4 : 28, y: V ? 64 : 52, big: false, mast: true });
    L.push({ x: V ? 54 : 236, y: V ? 34 : 50, big: V ? 3 : true, hang: true });
    var times = V ? [120, 330, 540, 760, 1260] : [120, 320, 500, 670, 830, 1020, 1260];
    L.forEach(function (q, i) { q.off = times[i]; }); return L;
  }
  var LM = null;
  function addLight(x0, y0, r, col, I) {
    var rc = hex(col), r2 = r * r; for (var y = Math.max(0, R(y0 - r)); y <= Math.min(WH - 1, R(y0 + r)); y++) for (var x = Math.max(0, R(x0 - r)); x <= Math.min(WW - 1, R(x0 + r)); x++) {
      var d2 = ((x - x0) * (x - x0) + (y - y0) * (y - y0)) / r2; if (d2 >= 1) continue; var b = d2 < 0.12 ? 1 : d2 < 0.36 ? 0.62 : d2 < 0.64 ? 0.36 : 0.16, i = (y * WW + x) * 3;
      LM[i] += rc[0] / 255 * b * I; LM[i + 1] += rc[1] / 255 * b * I; LM[i + 2] += rc[2] / 255 * b * I; }
  }
  function applyLight(amb) {
    var im = wg.getImageData(0, 0, WW, WH), d = im.data; for (var p = 0, i = 0; p < d.length; p += 4, i += 3) {
      var lr = Math.min(1.25, amb[0] + LM[i]), lg = Math.min(1.25, amb[1] + LM[i + 1]), lb = Math.min(1.25, amb[2] + LM[i + 2]);
      d[p] = Math.min(255, d[p] * lr); d[p + 1] = Math.min(255, d[p + 1] * lg); d[p + 2] = Math.min(255, d[p + 2] * lb); }
    wg.putImageData(im, 0, 0);
  }
  function swingAt(t) { for (var i = LO.SW.length - 1; i >= 0; i--) if (t >= LO.SW[i]) return i; return -1; }
  function heroPoseL(t) {
    var foeX = FOES.map(function (f) { return f.x; });
    if (t < LO.SW[0] - 120) return { anim: 'crouch', tick: 0, x: CX };
    if (t < LO.SW[0]) return { anim: 'crouch', tick: 2, x: CX };
    if (t >= LO.TEAR) return { anim: t < LO.BACK ? 'flurry_c' : 'victory', tick: t < LO.BACK ? 1 : Math.floor((t - LO.BACK) / 120) % 4, x: V ? foeX[0] - 4 : foeX[foeX.length - 1] - 8 };
    var i = swingAt(t), a = t - LO.SW[i], an = ['flurry_a', 'flurry_b', 'flurry_c'][i], TX = V ? [foeX[0] - 20, foeX[1] - 20, foeX[0] - 4] : [foeX[0] - 22, foeX[1] - 22, foeX[2] - 8], tx = TX[i], px = i === 0 ? CX : TX[i - 1];
    return { anim: an, tick: a < 60 ? 0 : 1, x: R(lerp(px, tx, eo(a / 70))), a: a, i: i };
  }
  /* the gold light-painted arcs left by each swing (art px for drawing, world px for light) */
  function arcOf(i) {   // centre, radius, angles in world px
    var AS = V ? 1 : 0.62, hx = V ? [FOES[0].x - 20, FOES[1].x - 20, FOES[0].x - 4][i] : [FOES[0].x - 22, FOES[1].x - 22, FOES[2].x - 8][i], cy = GY - 28;
    var arcs = [{ cx: hx + 4, cy: cy + 4, r: 44, a0: 2.4, a1: -0.9 }, { cx: hx + 2, cy: cy - 8, r: 34, a0: -2.3, a1: 1.2 }, (V ? { cx: WW / 2 - 6, cy: cy + 34, r: 78, a0: -2.9, a1: -0.25 } : { cx: hx - 50, cy: cy + 10, r: 84, a0: -0.8, a1: 0.35 })]; var A = arcs[i]; if (AS !== 1) { A.cx = hx + (A.cx - hx) * AS; A.cy = cy + (A.cy - cy) * AS; A.r *= AS; } return A;
  }
  function lightsout(t) {
    var sh = shakeAt(t, [[LO.SW[0] + 40, 3, 180], [LO.SW[1] + 40, 4, 200], [LO.SW[2] + 40, 6, 260], [LO.TEAR, 4, 260], [LO.FLASH, 9, 500], [LO.NUM + 120, 6, 300]]);
    var Ls = loLanterns(), relit = t >= LO.BACK, i, x;
    wg.setTransform(1, 0, 0, 1, 0, 0); wg.drawImage(deckBG(relit ? 'dusk' : 'lit'), -8, -8);
    // boarders
    var fx = FOES.map(function (f, k) { return f.x; }), foeS = [];
    FOES.forEach(function (f, k) {
      var hitT = LO.SW[Math.min(k, 2)], anim = 'idle', tick = Math.floor(t / 130) % 8, x = f.x, y = GY;
      if (t >= hitT + 50) { anim = 'stagger'; tick = 0; x += R(3 * eo((t - hitT - 50) / 90)); }
      if (relit) { var s = (t - LO.BACK) / 1000; anim = 'tumble'; tick = Math.floor((t - LO.BACK) / 60) % 4; x = f.x + 3 + 220 * s; y = GY - 300 * s + 900 * s * s * 0.5; if (y > GY + 200) return; }
      fig(wg, FH[k], x, y, anim, tick, true); foeS.push({ k: k, x: x, y: y, anim: anim, tick: tick });
    });
    for (i = 0; i < Ls.length; i++) { var L = Ls[i]; if (L.hang) continue; lanternAt(wg, L.x, L.y, relit || t < L.off, L.big); }
    var hp = heroPoseL(t);
    fig(wg, HERO, hp.x, GY, hp.anim, hp.tick, false);
    // hanging foreground lantern (rope from the top)
    var HL = Ls[Ls.length - 1]; wg.fillStyle = INK; wg.fillRect(HL.x, 0, 1, HL.y - (HL.big === 3 ? 20 : 13)); lanternAt(wg, HL.x, HL.y, relit || t < HL.off, true);
    // ---- light
    if (!relit) {
      LM = new Float32Array(WW * WH * 3);
      Ls.forEach(function (L) { if (t < L.off) addLight(L.x, L.y + 4, L.big === 3 ? 64 : L.big ? 46 : 34, '#FFB060', 1.45 + 0.06 * Math.sin(t / 90 + L.x)); else if (t < L.off + 66) addLight(L.x, L.y, (L.big ? 60 : 40), '#FFFFFF', 1.6); });
      var sc = spr(HERO, hp.anim, hp.tick, false), hd = sc.info && sc.info.hand ? sc.info.hand : [8, -30];
      addLight(hp.x + hd[0] + 4, GY + hd[1] - 4, 12, GOLD, 0.8);
      // the swings' trails are the only light
      for (i = 0; i < 3; i++) { var a = t - LO.SW[i]; if (a < 0 || t >= LO.TEAR + 200) continue; var A = arcOf(i), u = eo(a / 70), life = 1 - seg(a, 500, 1300), n = 16;
        for (var j = 0; j <= n; j++) { var an = lerp(A.a0, lerp(A.a0, A.a1, u), j / n); addLight(A.cx + Math.cos(an) * A.r, A.cy + Math.sin(an) * A.r, 13, GOLD, 0.42 * life * (a < 120 ? 1.5 : 1)); } }
      // the tear in the sky floods everything with cold white
      if (t >= LO.TEAR) { var ta = eo(seg(t, LO.TEAR, LO.FLASH)); addLight(WW / 2, V ? 50 : 30, WW * (0.5 + 0.9 * ta), '#DDEBFF', 0.3 + 0.9 * ta); }
      var amb = t < LO.DARK ? [0.08, 0.09, 0.2] : [0.035, 0.035, 0.07];
      applyLight(amb);
      // emissives: lantern flames, red eyes in the dark, the blade spark
      Ls.forEach(function (L) { if (t < L.off) { wg.fillStyle = '#FFF4C0'; wg.fillRect(L.x, L.y - (L.big ? 1 : 0), L.big ? 2 : 1, L.big ? 4 : 2); } else if (t < L.off + 400) { var a = t - L.off; if (a < 66) star(wg, L.x, L.y, L.big ? 6 : 4, '#FFFFFF', '#FFFFFF'); for (var s2 = 0; s2 < 4; s2++) { wg.fillStyle = '#3A3650'; wg.fillRect(R(L.x + Math.sin(a / 80 + s2) * 2), R(L.y - 6 - a * 0.03 - s2 * 3), 1, 1); } } });
      foeS.forEach(function (f) { var c = spr(FH[f.k], f.anim, f.tick, true), hh = c.info && c.info.head ? c.info.head : [-2, -48];  wg.fillStyle = MYTH; var ex = R(f.x + hh[0]) - 2, ey = R(f.y + hh[1]) + 1; wg.fillRect(ex - 1, ey, 2, 1); wg.fillRect(ex - 5, ey, 2, 1); wg.fillStyle = '#FF8AA8'; if (((t / 900) | 0) % 5 !== 1) { wg.fillRect(ex, ey, 1, 1); } });
      if (t < LO.TEAR) { var tw = (t % 500) < 160; star(wg, hp.x + hd[0] + 5, GY + hd[1] - 5, tw ? 3 : 2, GOLD, '#FFFFFF'); }
    }
    // ---- compose world -> art
    ag.setTransform(1, 0, 0, 1, 0, 0); ag.fillStyle = '#000'; ag.fillRect(0, 0, AW, AH);
    ag.drawImage(world, 0, 0, WW, WH, sh[0], sh[1], AW, AH);
    // ---- the gold blade trails (drawn at art scale, crisp)
    if (!relit) for (i = 0; i < 3; i++) { var a3 = t - LO.SW[i]; if (a3 < 0) continue; var A3 = arcOf(i), u3 = eo(a3 / 70), life3 = 1 - seg(a3, 500, 1300); if (life3 <= 0) continue; goldArc(ag, A3, u3, life3, a3, sh); }
    // hit sparks + small numbers
    if (!relit) for (i = 0; i < 3; i++) { var a4 = t - LO.SW[i] - 50; if (a4 < 0 || a4 > 700) continue; var f = FOES[i] || FOES[FOES.length - 1], hx = (f.x - 4) * WS, hy = (GY - 32) * WS; if (a4 < 100) { star(ag, hx + sh[0], hy + sh[1], R((V ? 14 : 9) * (1 - a4 / 100)) + 2, GOLD, '#FFFFFF'); ring(ag, hx + sh[0], hy + sh[1], 4 + a4 * (V ? 0.22 : 0.14), 1, GOLD); }
      var nums = ['4,812', '6,390', '9,077']; slam(ag, t, LO.SW[i] + 60, nums[i], V ? 24 : 16, AW * [0.32, 0.68, 0.5][i] + sh[0], (V ? [150, 128, 104][i] : [44, 34, 24][i]) - R(seg(a4, 0, 700) * 6) + sh[1], { col: '#FFF4B0', shade: GOLD, ol: 1, drop: 1 }, 70); }
    // ---- the sky tears
    if (t >= LO.TEAR && t < LO.FLASH) skyTear(ag, t - LO.TEAR, sh);
    if (t >= LO.FLASH && t < LO.FLASH + 100) { ag.fillStyle = '#FFFFFF'; ag.fillRect(0, 0, AW, AH); }
    else if (t >= LO.FLASH + 100 && t < LO.BACK) { ag.fillStyle = '#FFF4D8'; ag.fillRect(0, 0, AW, AH); tg.clearRect(0, 0, AW, AH);
      var c = spr(HERO, 'flurry_c', 1, false, 'fill:' + INK); tg.drawImage(c, 0, 0, 200, 150, (hp.x - 100) * WS, (GY - 130) * WS, 200 * WS, 150 * WS);
      FOES.forEach(function (f, k) { var c2 = spr(FH[k], 'stagger', 0, true, 'fill:' + INK); tg.drawImage(c2, 0, 0, 200, 150, (f.x + 3 - 100) * WS, (GY - 130) * WS, 200 * WS, 150 * WS); });
      ag.drawImage(tmp, sh[0], sh[1]); }
    // ---- lights back: everything relit at once, a gold wash, the number
    if (relit) {
      var ra = t - LO.BACK; if (ra < 200) { ag.save(); ag.globalAlpha = 0.5 * (1 - ra / 200); ag.fillStyle = GOLD; ag.fillRect(0, 0, AW, AH); ag.restore(); }
      Ls.forEach(function (L) { if (ra < 130) star(ag, L.x * WS + sh[0], L.y * WS + sh[1], R((L.big ? 8 : 5) * WS * (1 - ra / 130)) + 1, '#FFF4C0', '#FFFFFF'); });
      var ny = V ? 100 : 34, nsz = V ? 64 : 42;
      if (ra < 320) { ring(ag, AW / 2, ny, ra * (V ? 0.55 : 0.4), 2, GOLD); ring(ag, AW / 2, ny, ra * (V ? 0.4 : 0.28), 1, '#FFFFFF'); }
      slam(ag, t, LO.NUM, '88,888', nsz, AW / 2 + sh[0], ny + sh[1], { col: GOLD, shade: ORANGE, hi: '#FFF6C8', ol: V ? 3 : 2, drop: V ? 4 : 2 });
      if (ra > 300) plate(ag, t, LO.NUM + 300, 'LIGHTS OUT', V ? 26 : 16, V ? 352 : 136, GOLD);
    }
    // the title in the dark at the start (small, top)
    if (t < LO.DARK) { var ta2 = t; if (ta2 > 40) word(ag, 'LIGHTS OUT', V ? 22 : 14, AW / 2, V ? 24 : 12, { col: '#8A8FA8', shade: '#5A5E78', ol: 1 }); }
  }
  function goldArc(g, A, u, life, a, sh) {
    var rA = A.r * WS, n = Math.ceil(Math.abs(A.a1 - A.a0) * rA * 1.4), end = lerp(A.a0, A.a1, u), fresh = a < 140, th = (fresh ? 5 : 3) * WS * 0.5 + (fresh ? 2 : 0), cx = A.cx * WS + sh[0], cy = A.cy * WS + sh[1], i, d, v, an, w, x, y;
    var halo = (fresh ? 6 : 4) * WS * 0.5;
    for (i = 0; i <= n; i++) { v = i / n; an = lerp(A.a0, end, v); var tv = Math.sin(Math.PI * Math.pow(v, 0.6)); if (v < 1 - life * 1.3 + 0.0) continue;
      w = Math.max(1, R(th * tv)); var hw = R(halo * tv);
      for (d = -hw; d < w + hw; d++) { x = R(cx + Math.cos(an) * (rA - d)); y = R(cy + Math.sin(an) * (rA - d));
        if (d < 0 || d >= w) { if (((x + y) & 1) === 0) { g.fillStyle = d < -hw / 2 || d >= w + hw / 2 ? '#3A2808' : '#7A5410'; g.fillRect(x, y, 1, 1); } continue; }
        g.fillStyle = d === 0 ? '#FFFFFF' : d < w * 0.45 ? '#FFF4B0' : d < w - 1 ? GOLD : '#C98A1C'; g.fillRect(x, y, 1, 1); } }
    var A2 = A; A = { cx: A2.cx, cy: A2.cy, r: A2.r, a0: A2.a0, a1: A2.a1 };
    // embers falling off the trail
    for (i = 0; i < 18; i++) { var an2 = lerp(A.a0, end, hash(i, 4, R(A.r))), fall = a * 0.03 * (0.5 + hash(i, 5, 1)); if (a > 900 + hash(i, 6, 1) * 400) continue; g.fillStyle = i % 3 ? GOLD : '#FFF4B0'; g.fillRect(R((A.cx + Math.cos(an2) * A.r) * WS) + sh[0], R((A.cy + Math.sin(an2) * A.r) * WS + fall) + sh[1], 1, 1); }
  }
  function skyTear(g, a, sh) {   // a jagged white rip across the sky, opening wider
    var u = eo(a / 200), cy = V ? 100 : 28, x, pts = [], i;
    for (x = -4; x <= AW + 4; x += V ? 9 : 8) pts.push([x, cy + (hash(x, 1, 9) - 0.5) * (V ? 30 : 16)]);
    var shown = R(pts.length * Math.min(1, a / 70 + 0.2));
    for (i = 0; i < shown - 1; i++) { var p0 = pts[i], p1 = pts[i + 1], n = Math.ceil(Math.abs(p1[0] - p0[0])); for (var k = 0; k <= n; k++) { var xx = lerp(p0[0], p1[0], k / n), yy = lerp(p0[1], p1[1], k / n), half = (1 + u * (V ? 20 : 12)) * (0.6 + 0.4 * Math.sin((xx / AW) * Math.PI));
      g.fillStyle = GOLD; g.fillRect(R(xx) + sh[0], R(yy - half - 3) + sh[1], 1, R(half * 2 + 6)); g.fillStyle = '#8FB0FF'; g.fillRect(R(xx) + sh[0], R(yy - half - 2) + sh[1], 1, R(half * 2 + 4)); g.fillStyle = '#DDEBFF'; g.fillRect(R(xx) + sh[0], R(yy - half - 1) + sh[1], 1, R(half * 2 + 2)); g.fillStyle = '#FFFFFF'; g.fillRect(R(xx) + sh[0], R(yy - half) + sh[1], 1, R(half * 2)); } }
    // cracks reaching out from the tear
    g.fillStyle = '#FFFFFF'; for (i = 0; i < 9; i++) { var p = pts[1 + (i * 3) % (pts.length - 2)]; if (!p) continue; var len = (12 + hash(i, 2, 9) * 30) * u * WS * 0.6, dir = hash(i, 3, 9) < 0.5 ? -1 : 1; line(g, p[0] + sh[0], p[1] + sh[1], p[0] + (hash(i, 4, 9) - 0.5) * len + sh[0], p[1] + dir * len + sh[1], 1, '#FFFFFF'); }
  }

  /* ------------------------------------------------------------ boot + the SHOT interface used by film.js */
  var SK = { guillotine: { dur: GU.dur, draw: guillotine }, lightsout: { dur: LO.dur, draw: lightsout } }[SKILL];
  function frame(t) { t = clamp(t, 0, SK.dur - 1); SK.draw(t); vg.imageSmoothingEnabled = false; vg.drawImage(art, 0, 0, AW * S, AH * S); }
  var SHOT = window.SHOT = { W: AW, H: AH, S: S, dur: SK.dur, ready: false, frame: frame, png: function (t) { frame(t); return art.toDataURL('image/png'); } };
  function boot() {
    view = document.getElementById('view'); view.width = AW * S; view.height = AH * S; vg = view.getContext('2d');
    art = mk(AW, AH); ag = art.getContext('2d'); world = mk(WW, WH); wg = world.getContext('2d'); tmp = mk(AW, AH); tg = tmp.getContext('2d');
    P = window.PEOPLE; HERO = P.avatar(); FH = FOES.map(function (f) { return P.enemy(f.id); });
    var ff = new FontFace('J25', 'url(../../shared/jersey25.woff2)');
    ff.load().then(function (f) { document.fonts.add(f); return document.fonts.ready; }).then(function () {
      SHOT.ready = true; var tq = Q.get('t'); if (tq !== null) frame(+tq); else if (!Q.get('film')) { var t0 = performance.now(); (function loop() { frame((performance.now() - t0) % (SK.dur + 600)); requestAnimationFrame(loop); })(); }
    });
  }
  window.PEOPLE.ready(boot);
})();
