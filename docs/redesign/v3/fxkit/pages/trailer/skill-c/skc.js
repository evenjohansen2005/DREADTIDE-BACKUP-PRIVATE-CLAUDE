/* DREADTIDE trailer, BUILDER K (brief 209): three NEW skills that are not in the game, filmed as real skill casts.
   index.html?skill=sea|echoes|double [&v=1] [&t=<ms> one frozen frame]. Always vertical 9:16: ART 360x640 shown at 3x = 1080x1920.
   WORLD (sky, sea, deck, captain, Commodore Brasswick) is drawn 1:1 on a 180x320 canvas and scaled x2 onto the ART canvas;
   effects, words and numbers are drawn on the ART canvas. Every frame is a pure function of t. window.SHOT = { ready, W, H, S, dur, frame(t), png(t) }.
   Helpers (clamp ... star, txt, word) are copied from skill-a/sk.js. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), SKILL = Q.get('skill') || Q.get('s') || 'sea';
  var AW = 360, AH = 640, WS = 2, WW = 180, WH = 320, S = 3;
  var GY = 270, HZ = 196, RAIL = GY - 24, CX = 24, BX = 134;
  var R = Math.round, P, HERO, BOSS;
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

  /* ------------------------------------------------------------ figures: sprite cache. Normal 200x150 feet (100,130); the boss 360x300 feet (180,280) */
  var SPR = {};
  function dimsOf(h) { return h === BOSS ? [360, 300, 180, 280] : [200, 150, 100, 130]; }
  function spr(h, anim, tick, flip, mode) {
    var key = (h === BOSS ? 'B' : h === HERO ? 'H' : h.id) + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (mode || ''); if (SPR[key]) return SPR[key];
    var D = dimsOf(h), c = mk(D[0], D[1]), g = c.getContext('2d'), i;
    if (!mode) { var fr = P.draw(g, h, D[2], D[3], { size: 'stage', anim: anim, tick: tick, flip: flip, trail: '#FFD23C' }); c.info = fr && fr.info ? fr.info : null; }
    else {
      var b = spr(h, anim, tick, flip, ''); g.drawImage(b, 0, 0); c.info = b.info; var im = g.getImageData(0, 0, D[0], D[1]), d = im.data, x, y, j;
      if (mode.indexOf('fill:') === 0) { var col = hex(mode.slice(5)); for (j = 0; j < d.length; j += 4) { if (d[j + 3] > 60) { d[j] = col[0]; d[j + 1] = col[1]; d[j + 2] = col[2]; d[j + 3] = 255; } else d[j + 3] = 0; } }
      else if (mode === 'ghost') {   // drowned copy: a 4-tone sea-green ramp, dithered holes, the legs fade into mist
        var RMP = [[8, 40, 52], [22, 104, 112], [74, 200, 192], [196, 255, 238]];
        for (y = 0; y < D[1]; y++) for (x = 0; x < D[0]; x++) { j = (y * D[0] + x) * 4; if (d[j + 3] <= 60) { d[j + 3] = 0; continue; }
          var l = (d[j] * 0.3 + d[j + 1] * 0.55 + d[j + 2] * 0.15) / 255, q = RMP[clamp(Math.floor(l * 4.2), 0, 3)], fade = clamp((y - (D[3] - 22)) / 22, 0, 1);
          if (bayer(x, y) < 0.12 + fade * 0.88) { d[j + 3] = 0; continue; } d[j] = q[0]; d[j + 1] = q[1]; d[j + 2] = q[2]; d[j + 3] = 255; } }
      else if (mode === 'dark') {   // backlit: a 4-tone navy ramp (used against the risen sea)
        var RM2 = [[4, 8, 18], [10, 22, 40], [16, 40, 62], [26, 66, 90]];
        for (j = 0; j < d.length; j += 4) { if (d[j + 3] <= 60) { d[j + 3] = 0; continue; } var l2 = (d[j] * 0.3 + d[j + 1] * 0.55 + d[j + 2] * 0.15) / 255, q2 = RM2[clamp(Math.floor(l2 * 4.4), 0, 3)]; d[j] = q2[0]; d[j + 1] = q2[1]; d[j + 2] = q2[2]; d[j + 3] = 255; } }
      g.putImageData(im, 0, 0);
    }
    SPR[key] = c; return c;
  }
  function fig(g, h, x, y, anim, tick, flip, mode) { var c = spr(h, anim, tick, flip, mode), D = dimsOf(h); g.drawImage(c, R(x) - D[2], R(y) - D[3]); return c; }
  function rimFig(g, h, x, y, anim, tick, flip, rim) { fig(g, h, x + 1, y, anim, tick, flip, 'fill:' + rim); fig(g, h, x, y - 1, anim, tick, flip, 'fill:' + rim); fig(g, h, x - 1, y, anim, tick, flip, 'fill:#0A1830'); fig(g, h, x, y, anim, tick, flip, 'dark'); }
  function headOf(h, anim, tick, flip, x, y) { var c = spr(h, anim, tick, flip, ''), hh = c.info && c.info.head ? c.info.head : [0, -48]; return [x + hh[0], y + hh[1]]; }

  /* ------------------------------------------------------------ the world: sky (cached), sea (live), rail + deck (cached) */
  var SKYC = {}, DECKC = {};
  function sky(kind) {
    if (SKYC[kind]) return SKYC[kind]; var c = mk(WW, WH), g = c.getContext('2d'), i, x, n;
    var B = kind === 'dusk' ? ['#141436', '#1C1C44', '#2A2250', '#3A2656', '#4E2A5C', '#622E5E', '#7E345E', '#9A3C5C', '#B84A52', '#D25C4C', '#EE8A4A']
      : kind === 'after' ? ['#060A1A', '#08102A', '#0A1834', '#0C2240', '#0E2C4A', '#123654', '#17435E', '#1C5268']
      : ['#04050C', '#060814', '#080B1C', '#0A0E24', '#0B1026', '#0E1430', '#111838', '#141E42'];
    n = B.length; for (i = 0; i < n; i++) { var y0 = R(i * HZ / n); g.fillStyle = B[i]; g.fillRect(0, y0, WW, HZ - y0 + 2); if (i) for (x = 0; x < WW; x += 2) { g.fillRect(x + ((i & 1) ? 1 : 0), y0 - 1, 1, 1); if ((x & 3) === 0) g.fillRect(x, y0 - 2, 1, 1); } }
    g.fillStyle = kind === 'dusk' ? '#FFE2B0' : '#C8D0E8'; for (i = 0; i < (kind === 'dusk' ? 18 : 40); i++) { var sx = R(hash(i, 1, 7) * WW), sy = R(hash(i, 2, 7) * (kind === 'dusk' ? 70 : HZ - 30)); g.fillRect(sx, sy, 1, 1); if (i % 7 === 0) { g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3); } }
    if (kind === 'dusk') {
      var cx = 92, cy = HZ, r = 22;
      [[r + 14, '#B84A52'], [r + 8, '#E0664A'], [r + 4, '#F48A4C']].forEach(function (q) { disc(g, cx, cy, q[0], q[1]); });
      disc(g, cx, cy, r, '#FFB45A'); disc(g, cx, cy - 1, r - 4, '#FFD27A'); disc(g, cx, cy - 2, r - 10, '#FFF0B8');
      g.fillStyle = '#E0664A'; for (i = 0; i < 4; i++) g.fillRect(cx - r, cy - 7 - i * 5, r * 2 + 1, 1);
      [[4, 92, 50], [110, 108, 60], [20, 130, 44], [124, 146, 50], [0, 166, 36]].forEach(function (q) { g.fillStyle = '#3A2656'; g.fillRect(q[0], q[1], q[2], 3); g.fillRect(q[0] + 6, q[1] - 2, q[2] - 14, 2); g.fillStyle = '#E87A54'; g.fillRect(q[0] + 2, q[1] + 3, q[2] - 6, 1); });
    } else {
      var mx = kind === 'after' ? 132 : 40, my = kind === 'after' ? 46 : 58, mr = 15;   // the moon: the story light of the night shots
      [[mr + 10, kind === 'after' ? '#123E5A' : '#10183A'], [mr + 5, kind === 'after' ? '#1A5A74' : '#1A2452']].forEach(function (q) { disc(g, mx, my, q[0], q[1]); });
      disc(g, mx, my, mr, '#D8DCEC'); disc(g, mx - 2, my - 2, mr - 3, '#F2F4FF'); g.fillStyle = '#B4BAD4'; g.fillRect(mx + 3, my + 2, 4, 3); g.fillRect(mx - 6, my + 5, 3, 2); g.fillRect(mx + 1, my - 7, 2, 2);
      g.fillStyle = kind === 'after' ? '#0E2C4A' : '#0C1230'; [[10, 92, 60], [96, 70, 70], [30, 136, 50], [120, 150, 56]].forEach(function (q) { g.fillRect(q[0], q[1], q[2], 3); g.fillRect(q[0] + 8, q[1] - 2, q[2] - 18, 2); });
      g.fillStyle = kind === 'after' ? '#2A6A84' : '#2A3460'; [[10, 92, 60], [96, 70, 70], [30, 136, 50], [120, 150, 56]].forEach(function (q) { g.fillRect(q[0] + 8, q[1] - 2, q[2] - 18, 1); });
    }
    SKYC[kind] = c; return c;
  }
  function sea(g, kind, top, t) {   // from top (horizon) down to the rail
    var C = kind === 'dusk' ? ['#4A2E5E', '#3A2A5A', '#2C2450', '#211C44', '#191638'] : kind === 'after' ? ['#1C5268', '#14405A', '#0E3048', '#0A2238', '#08182C'] : ['#0C1638', '#0A1430', '#081028', '#060C20', '#050A18'];
    top = R(top); var h = RAIL + 8 - top; if (h <= 0) return;
    for (var i = 0; i < 5; i++) { g.fillStyle = C[i]; var y0 = top + R(h * [0, 0.08, 0.2, 0.4, 0.65][i]); g.fillRect(0, y0, WW, RAIL + 8 - y0); }
    if (kind === 'dusk') { for (i = 0; i < 18; i++) { var yy = top + 1 + i * 2, ww = R(24 * (1 - i / 22)) + (i % 3) * 2; g.fillStyle = i < 5 ? '#FFD27A' : i < 11 ? '#F48A4C' : '#B84A52'; g.fillRect(92 - ww + (i % 2) * 3, yy, ww * 2 - (i % 3) * 3, 1); } }
    else if (kind === 'night') { for (i = 0; i < 14; i++) { var y2 = top + 2 + i * 3, w2 = R(10 * (1 - i / 18)) + (i % 2) * 3; g.fillStyle = i < 4 ? '#C8D0E8' : '#4A5480'; g.fillRect(40 - w2 + (i % 2) * 2, y2, w2 * 2, 1); } }
    g.fillStyle = kind === 'dusk' ? '#6A4A7A' : kind === 'after' ? '#3A8AA0' : '#1A2650';
    for (i = 0; i < 34; i++) { var gx = R((hash(i, 3, 3) * WW + t * 0.004 * (1 + i % 3)) % WW), gy = top + 3 + R(hash(i, 4, 3) * (h - 6)); g.fillRect(gx, gy, 4 + i % 4, 1); }
  }
  function deck(kind) {
    if (DECKC[kind]) return DECKC[kind]; var c = mk(WW, WH), g = c.getContext('2d'), x, i;
    var W = kind === 'dusk' ? { cap: '#9A6438', post: '#6B4428', band: '#4A2E1A', under: '#3A2214', deck: '#6B4428', deckL: '#8A5A34', deckD: '#4A2E1A' }
      : kind === 'after' ? { cap: '#4A6A74', post: '#3A4E58', band: '#2A3A44', under: '#1E2A34', deck: '#3A4E58', deckL: '#7AB0BC', deckD: '#26343E' }
      : { cap: '#5A4048', post: '#3E2C34', band: '#2C1E26', under: '#1E141A', deck: '#3E2C34', deckL: '#5E4650', deckD: '#261A20' };
    g.fillStyle = W.band; g.fillRect(0, RAIL + 10, WW, 6); g.fillStyle = W.post; for (x = 4; x < WW; x += 22) g.fillRect(x, RAIL + 2, 3, 14); g.fillStyle = W.cap; g.fillRect(0, RAIL, WW, 2); g.fillStyle = W.post; g.fillRect(0, RAIL + 2, WW, 1);
    g.fillStyle = W.under; g.fillRect(0, RAIL + 16, WW, 4);
    g.fillStyle = W.deck; g.fillRect(0, GY - 4, WW, WH); g.fillStyle = W.deckL; g.fillRect(0, GY - 4, WW, 1);
    g.fillStyle = W.deckD; for (i = 0; i < 9; i++) g.fillRect(0, GY + 2 + i * 6, WW, 1); for (i = 0; i < 60; i++) g.fillRect((i * 53) % WW, GY + 2 + (i % 9) * 6, 1, 6);
    if (kind === 'after') { g.fillStyle = '#5A9AAA'; for (i = 0; i < 14; i++) { var px = R(hash(i, 9, 9) * WW), py = GY + 4 + R(hash(i, 8, 9) * 40); g.fillRect(px, py, 6 + i % 5, 1); } }
    DECKC[kind] = c; return c;
  }
  function lantern(g, x, y, lit) { x = R(x); y = R(y); g.fillStyle = INK; g.fillRect(x - 2, y - 4, 5, 8); g.fillRect(x - 1, y - 5, 3, 1); g.fillRect(x, y - 7, 1, 2); g.fillStyle = lit ? '#FFB03C' : '#1A1420'; g.fillRect(x - 1, y - 3, 3, 6); if (lit) { g.fillStyle = '#FFF4C0'; g.fillRect(x, y - 1, 1, 3); } }
  function world(kind, t, seaTop) { wg.setTransform(1, 0, 0, 1, 0, 0); wg.drawImage(sky(kind), 0, 0); if (seaTop !== null) sea(wg, kind, seaTop === undefined ? HZ : seaTop, t); }
  function deckOn(kind, t, lit) { wg.drawImage(deck(kind), 0, 0); if (lit !== false) [6, 92, 172].forEach(function (x) { lantern(wg, x, RAIL - 6, true); }); }

  /* ------------------------------------------------------------ canvases, shake, compose */
  var view, vg, art, ag, wcv, wg;
  function shakeAt(t, list) { var ox = 0, oy = 0; list.forEach(function (s) { var a = t - s[0]; if (a < 0 || a >= s[2]) return; var f = 1 - a / s[2], k = Math.floor(a / 33); ox += s[1] * f * f * (k & 1 ? -1 : 1); oy += s[1] * 0.6 * f * f * ((k >> 1) & 1 ? 1 : -1); }); return [R(ox / 2) * 2, R(oy / 2) * 2]; }
  function compose(sh) { ag.setTransform(1, 0, 0, 1, 0, 0); ag.drawImage(wcv, 0, 0, AW, AH); if (sh[0] || sh[1]) ag.drawImage(wcv, sh[0], sh[1], AW, AH); }   // the unshifted copy under it hides the shake's edges
  function A(x, y, sh) { return [x * 2 + (sh ? sh[0] : 0), y * 2 + (sh ? sh[1] : 0)]; }   // world px -> art px

  /* ------------------------------------------------------------ the skill CARD (0.6 s) and the end plate */
  function card(g, t, C) {
    if (t > 680) return; var out = seg(t, 540, 680), y0 = 150 + R(eo(1 - seg(t, 0, 90)) * 30) - R(ei(out) * 420);
    g.fillStyle = 'rgba(4,6,16,' + (0.62 * (1 - out)).toFixed(2) + ')'; g.fillRect(0, 0, AW, AH);
    var two = C.name.length > 17, w = 276, h = two ? 326 : 300, dy = two ? 26 : 0, x0 = R(AW / 2 - w / 2), i;
    g.fillStyle = INK; g.fillRect(x0 - 4, y0 - 4, w + 8, h + 8);
    g.fillStyle = C.edge; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    g.fillStyle = C.body; g.fillRect(x0 + 4, y0 + 4, w - 8, h - 8);
    g.fillStyle = C.edge2; for (i = 0; i < 4; i++) { g.fillRect(x0 + 4 + i * 2, y0 + 4 + i * 2, 2, 2); g.fillRect(x0 + w - 6 - i * 2, y0 + 4 + i * 2, 2, 2); g.fillRect(x0 + 4 + i * 2, y0 + h - 6 - i * 2, 2, 2); g.fillRect(x0 + w - 6 - i * 2, y0 + h - 6 - i * 2, 2, 2); }
    // the kind tag strip
    g.fillStyle = C.edge; g.fillRect(x0 + 4, y0 + 4, w - 8, 26); word(g, C.kind, 22, AW / 2, y0 + 17, { col: C.tagInk, ol: 0 });
    // the picture window: the skill's own icon drawn by C.icon
    g.fillStyle = INK; g.fillRect(x0 + 16, y0 + 38, w - 32, 104); g.save(); g.beginPath(); g.rect(x0 + 18, y0 + 40, w - 36, 100); g.clip(); C.icon(g, x0 + 18, y0 + 40, w - 36, 100, t); g.restore();
    // name, rarity, effect
    var NO = { col: '#FFFFFF', shade: '#C8D0DC', hi: '#FFFFFF', ol: 2, drop: 2 };
    if (two) { var sp = C.name.lastIndexOf(' ', Math.ceil(C.name.length / 2) + 2); word(g, C.name.slice(0, sp), 34, AW / 2, y0 + 164, NO); word(g, C.name.slice(sp + 1), 34, AW / 2, y0 + 192, NO); }
    else word(g, C.name, 34, AW / 2, y0 + 166, NO);
    if (window.RARITY) RARITY.badge(g, C.tier, x0 + 22, y0 + 186 + dy, 1, { variant: 'B', size: 24 });
    word(g, C.rarity, 30, AW / 2 + 8, y0 + 199 + dy, { col: C.rcol, shade: C.rshade, hi: C.rhi, ink: C.rink || INK, ol: 2, drop: 2 });
    g.fillStyle = mix(C.body, '#FFFFFF', 0.12); g.fillRect(x0 + 18, y0 + 218 + dy, w - 36, 1);
    C.effect.forEach(function (s, k) { word(g, s, 22, AW / 2, y0 + 238 + dy + k * 22, { col: '#E8ECF4', shade: '#B8C0D0', ol: 1 }); });
    if (t > 520 && t < 560) { g.fillStyle = '#FFFFFF'; g.fillRect(x0 - 4, y0 - 4, w + 8, h + 8); }
  }
  function plate(g, t, t0, C) { var a = t - t0; if (a < 0) return; var w = R(AW * eo(a / 160)), y = 600; g.fillStyle = INK; g.fillRect(R(AW / 2 - w / 2), y - 20, w, 40); g.fillStyle = C.rcol; g.fillRect(R(AW / 2 - w / 2), y - 20, w, 2); g.fillRect(R(AW / 2 - w / 2), y + 18, w, 2);
    if (a > 80) { word(g, C.name, 28, AW / 2, y - 3, { col: '#FFFFFF', shade: '#C8D0DC', ol: 1 }); } }
  function num(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function slam(g, t, t0, str, size, x, y, o, ms) {   // big number scaled down from 2 to 1 with a white first frame
    var a = t - t0; if (a < 0) return; ms = ms || 120; var big = txt(str, size, o).width * 2 <= AW - 8, s = a < ms && big ? R(lerp(2, 1, eo(a / ms))) : 1, oo = Object.assign({}, o);
    if (a < 40) { oo.col = '#FFFFFF'; oo.shade = '#FFFFFF'; oo.hi = '#FFFFFF'; }
    var pulse = a > 300 ? (Math.floor((a - 300) / 140) % 4 === 0 ? 2 : 0) : 0; word(g, str, size, x, y - pulse, oo, s);
  }
  var NUMO = { col: GOLD, shade: ORANGE, hi: '#FFF6C8', ol: 3, drop: 4 };
  function slash(g, x0, y0, x1, y1, w, col, core) { line(g, x0, y0, x1, y1, w + 2, col); line(g, x0, y0, x1, y1, Math.max(1, w - 2), core || '#FFFFFF'); }
  function burst(g, x, y, r, a, col) { var n = 10; for (var i = 0; i < n; i++) { var an = i / n * Math.PI * 2 + hash(i, R(x), R(y)) * 0.4, L = r * (0.6 + 0.6 * hash(i, 3, R(x))); line(g, x + Math.cos(an) * r * 0.3 * a, y + Math.sin(an) * r * 0.3 * a, x + Math.cos(an) * L * (0.4 + a), y + Math.sin(an) * L * (0.4 + a), 2, col); } disc(g, x, y, r * 0.35 * (1 - a), '#FFFFFF'); }

  /* ================================================================== 1. THE SEA STANDS UP (CALAMITY ULTIMATE) */
  var SE = { dur: 5000, CAST: 680, RISE0: 1000, RISE1: 2500, FALL: 2500, HIT: 3060, NUM0: 3160, NUM: 3600, DRAIN: 3420, DRAIN1: 4200, PLATE: 4150 };
  var SEA_C = { kind: 'ULTIMATE', name: 'THE SEA STANDS UP', tier: 6, rarity: 'CALAMITY', rcol: TEAL, rshade: '#11A0A8', rhi: FOAM, rink: NAVY, body: '#0E1838', edge: TEAL, edge2: FOAM, tagInk: NAVY,
    effect: ['The ocean rises as a wall', 'and falls on every enemy.'],
    icon: function (g, x, y, w, h, t) { var i; for (i = 0; i < h; i++) { g.fillStyle = i < 4 ? FOAM : i < 10 ? '#8FF2E8' : i < 34 ? TEAL : i < 60 ? '#11A0A8' : i < 80 ? '#0C6A7A' : '#0A3C56'; g.fillRect(x, y + i, w, 1); }
      g.fillStyle = '#FFFFFF'; for (i = 0; i < w; i += 6) g.fillRect(x + i + ((t / 40) | 0) % 6, y + 2 + (i % 4), 3, 2);
      g.fillStyle = '#072034'; g.fillRect(x + 140, y + 44, 70, 18); g.fillRect(x + 150, y + 38, 44, 6); g.fillRect(x + 206, y + 36, 14, 34); disc(g, x + 160, y + 52, 3, GOLD); disc(g, x + 160, y + 52, 1, '#FFFFFF');
      g.fillStyle = INK; g.fillRect(x + 40, y + 88, 36, 6); g.fillRect(x + 56, y + 66, 2, 22); g.fillRect(x + 48, y + 70, 18, 10); g.fillStyle = '#D8C8A0'; g.fillRect(x + 50, y + 71, 14, 8); } };
  function wallRows(g, wt, xs, xe, lim) {   // the risen sea: rows from max(0, wt) down to lim, banded by the distance from the crest
    var H = Math.max(40, HZ - wt), C = ['#19D3C5', '#11A0A8', '#0C6A7A', '#0A3C56', '#08223A'], y;
    for (y = Math.max(0, R(wt)); y < lim; y++) { var d = y - wt;
      if (d < 3) { g.fillStyle = FOAM; g.fillRect(xs, y, xe - xs, 1); continue; }
      if (d < 8) { g.fillStyle = '#8FF2E8'; g.fillRect(xs, y, xe - xs, 1); g.fillStyle = FOAM; for (var x0 = xs + (y & 1); x0 < xe; x0 += 2) g.fillRect(x0, y, 1, 1); continue; }
      var f = clamp((d - 8) / H * 5, 0, 4.99), b = Math.floor(f), fr = f - b; g.fillStyle = C[b]; g.fillRect(xs, y, xe - xs, 1);
      if (fr > 0.72 && b < 4) { g.fillStyle = C[b + 1]; for (var x1 = xs + (y & 1); x1 < xe; x1 += 2) g.fillRect(x1, y, 1, 1); } }
  }
  function wallLife(g, wt, t, eye) {   // what is inside the risen sea: the sun through it, running water, a wreck, a giant fish whose eye opens
    var H = HZ - wt, i;
    if (wt < HZ - 40) { var gy = clamp(wt + H * 0.42, 20, HZ); disc(g, 92, gy, 34, '#14B4B4'); disc(g, 92, gy, 22, '#3FE6D8'); disc(g, 92, gy, 12, '#9FF6EC'); }
    g.fillStyle = '#5FE4D8'; for (i = 0; i < 26; i++) { var sx = R(hash(i, 1, 5) * WW), L = 6 + R(hash(i, 2, 5) * 12), sy = wt + 10 + ((hash(i, 3, 5) * H - t * 0.09 * (1 + hash(i, 4, 5))) % H + H) % H; if (sy + L < HZ + 40) g.fillRect(sx, R(sy), 1, L); }
    // the wreck of a galleon, lifted with the water
    var wy = R(wt + H * 0.8), wx = 100; g.fillStyle = '#06182A'; g.fillRect(wx, wy, 52, 9); g.fillRect(wx + 4, wy + 9, 44, 4); g.fillRect(wx + 46, wy - 6, 10, 8);
    g.fillRect(wx + 16, wy - 34, 2, 34); g.fillRect(wx + 32, wy - 28, 2, 28); g.fillRect(wx + 8, wy - 30, 18, 1); g.fillRect(wx + 26, wy - 24, 14, 1); for (i = 0; i < 9; i++) g.fillRect(wx + 10 + i, wy - 26 + (i % 3) * 3, 1, 8 - (i % 4));
    // the giant fish: a grouper longer than the boss is tall, dark, with ONE gold eye that opens and looks at the boss
    var fy = R(wt + H * 0.42), fx = 4, i2; g.fillStyle = '#072034';
    for (i2 = 0; i2 < 96; i2++) { var u2 = i2 / 96, top = R(Math.sin(Math.min(1, u2 * 1.15) * Math.PI * 0.5 + (u2 > 0.6 ? (u2 - 0.6) * 2.2 : 0)) * 22), bot = R(Math.sin(u2 * Math.PI) * 20 + (u2 > 0.7 ? (u2 - 0.7) * 30 : 0)); g.fillRect(fx + i2, fy - top, 1, top + bot); }
    for (i2 = 0; i2 < 16; i2++) g.fillRect(fx - i2, fy - 2 - R(i2 * 1.2), 1, R(i2 * 2.4) + 4);   // tail (left)
    for (i2 = 0; i2 < 24; i2++) g.fillRect(fx + 24 + i2, fy - 22 - R(Math.sin(i2 / 24 * Math.PI) * 9), 1, 4);   // dorsal fin
    g.fillStyle = '#0A2A40'; g.fillRect(fx + 30, fy + 4, 40, 1); g.fillRect(fx + 70, fy - 14, 1, 24);   // gill line
    g.fillStyle = '#04101C'; g.fillRect(fx + 84, fy + 4, 14, 6); g.fillStyle = '#C8D8D0'; for (i2 = 0; i2 < 6; i2++) g.fillRect(fx + 85 + i2 * 2, fy + 4, 1, 2);   // open mouth + teeth
    if (eye > 0) { var ex = fx + 80, ey = fy - 6, er = R(1 + 4 * eye); disc(g, ex, ey, er + 2, '#3A2A08'); disc(g, ex, ey, er, GOLD); g.fillStyle = INK; g.fillRect(ex + R(er * 0.4), ey - er + 1, 2, er * 2 - 1); g.fillStyle = '#FFFFFF'; g.fillRect(ex - 2, ey - 2, 1, 1); }
  }
  function seaSkill(t) {
    var sh = shakeAt(t, [[SE.RISE0, 2, 1500], [1700, 3, 900], [SE.FALL + 300, 4, 300], [SE.HIT, 12, 500], [SE.NUM, 8, 360], [SE.DRAIN, 3, 600]]);
    var rise = SE.RISE0 + 0, ru = seg(t, SE.RISE0, SE.RISE1), wt = t < SE.RISE0 ? HZ : lerp(HZ, -40, Math.pow(ru, 1.25));
    var recede = R(8 * eo(seg(t, SE.CAST, SE.RISE0)) * (t < SE.RISE0 + 200 ? 1 : 0));
    var back = t >= SE.RISE0 + 600 && t < SE.HIT;   // the risen sea is behind them: everyone becomes a backlit shape
    var hp = t < SE.CAST ? ['idle', Math.floor(t / 140) % 4] : t < SE.CAST + 300 ? ['palm', Math.floor((t - SE.CAST) / 100)] : t < 3900 ? ['palm', 2] : ['victory', Math.floor((t - 3900) / 130) % 4];
    var bp = ['idle', Math.floor(t / 160) % 4];
    if (t < SE.HIT) {
      world(t < SE.RISE0 + 400 ? 'dusk' : 'dusk', t, null);
      if (t >= SE.RISE0) { wg.fillStyle = 'rgba(6,10,30,' + (0.75 * seg(t, SE.RISE0, SE.RISE1)).toFixed(2) + ')'; wg.fillRect(0, 0, WW, HZ); }
      sea(wg, 'dusk', HZ + recede, t);
      if (t >= SE.RISE0) { wallRows(wg, wt, 0, WW, RAIL + 8); wallLife(wg, wt, t, seg(t, 2000, 2300)); 
        g2spray(wg, wt, t); }
      deckOn('dusk', t, true); if (back) { wg.fillStyle = 'rgba(4,14,30,0.55)'; wg.fillRect(0, RAIL - 12, WW, WH); }
      if (back) { rimFig(wg, BOSS, BX, GY, bp[0], bp[1], true, '#8FF2E8'); rimFig(wg, HERO, CX, GY, hp[0], hp[1], false, FOAM); }
      else { fig(wg, BOSS, BX, GY, bp[0], bp[1], true); fig(wg, HERO, CX, GY, hp[0], hp[1], false); }
      // the fall: a curtain whose lower edge comes down right to left; the captain's pocket stays open
      if (t >= SE.FALL) for (var x = 0; x < WW; x++) {
        var dl = (WW - x) * 1.3, u = ei(seg(t, SE.FALL + dl * 0.6, SE.FALL + 420 + dl * 0.6)), e = R(lerp(-40, GY + 14, u)), cap = x < 52 ? 118 + R(Math.sqrt(Math.max(0, 52 * 52 - (x - 24) * (x - 24))) * -0.9 + 46) : x < 64 ? 150 + (x - 52) * 10 : 999;
        e = Math.min(e, cap); if (e <= 0) continue;
        wg.fillStyle = '#0A3C56'; wg.fillRect(x, 0, 1, e); wg.fillStyle = '#0C6A7A'; wg.fillRect(x, Math.max(0, e - 40), 1, 26); wg.fillStyle = TEAL; wg.fillRect(x, Math.max(0, e - 14), 1, 8); wg.fillStyle = FOAM; wg.fillRect(x, Math.max(0, e - 6), 1, 6);
        if (hash(x, 1, 21) < 0.22) { wg.fillStyle = hash(x, 2, 21) < 0.5 ? '#11A0A8' : '#0C6A7A'; var sl = 10 + R(hash(x, 3, 21) * 30), sy0 = ((t * 0.5 + hash(x, 4, 21) * 300) % 300) - 40; if (sy0 < e - 20) wg.fillRect(x, R(sy0), 1, Math.min(sl, e - 20 - R(sy0))); }
        if (hash(x, (t / 50) | 0, 3) < 0.35) { wg.fillStyle = '#BFFBF2'; wg.fillRect(x, e + 2 + R(hash(x, 7, (t / 50) | 0) * 10), 1, 2); }
      }
    } else if (t < SE.DRAIN) {   // inside the crash: foam churn, the boss tumbling, the captain in his pocket of air
      var a = t - SE.HIT; wg.fillStyle = '#BFFBF2'; wg.fillRect(0, 0, WW, WH);
      for (var k = 0; k < 9; k++) { var cxk = 30 + (k * 53) % 150, cyk = 30 + (k * 97) % 260, rk = 16 + (k % 4) * 8, an = a / 180 * (k & 1 ? 1 : -1) + k; ring(wg, cxk, cyk, rk, 2, k % 3 ? '#FFFFFF' : '#5FE4D8'); wg.fillStyle = '#8FF2E8'; wg.fillRect(R(cxk + Math.cos(an) * rk), R(cyk + Math.sin(an) * rk), 4, 4); }
      var tb = spr(BOSS, 'stagger', 0, true, 'fill:#0A3C56'); wg.save(); wg.translate(BX + 6, GY - 90 - R(a * 0.06)); wg.rotate(Math.round(a / 110) * Math.PI / 2); wg.drawImage(tb, -180, -190); wg.restore();
      disc(wg, CX + 6, GY - 30, 32, '#5FE4D8'); disc(wg, CX + 6, GY - 30, 30, '#1A2A5A'); fig(wg, HERO, CX, GY, 'palm', 2, false); ring(wg, CX + 6, GY - 30, 31, 1, '#FFFFFF');
    } else {   // the sea drains away: the night after, the boss soaked, fish on deck
      world('after', t, HZ); deckOn('after', t, false);
      fig(wg, BOSS, BX, GY, 'stagger', 0, true);
      var bh = headOf(BOSS, 'stagger', 0, true, BX, GY); wg.fillStyle = '#2A6A4A'; for (var s = 0; s < 6; s++) wg.fillRect(R(bh[0] - 12 + s * 5), R(bh[1] - 26), 2, 10 + (s % 3) * 4);   // seaweed over the helmet
      fishFlop(wg, BX - 20, bh[1] - 30, t, 0); fishFlop(wg, 70, GY - 2, t, 1); fishFlop(wg, 160, GY + 20, t, 2);
      fig(wg, HERO, CX, GY, hp[0], hp[1], false);
      var L = R(lerp(0, GY + 60, eo(seg(t, SE.DRAIN, SE.DRAIN1))));
      if (L < WH) { wg.fillStyle = 'rgba(12,106,122,0.72)'; wg.fillRect(0, L, WW, WH - L); wg.fillStyle = '#5FE4D8'; for (var bb = 0; bb < 24; bb++) { var bx2 = R(hash(bb, 1, 31) * WW), by2 = WH - ((t * 0.1 + hash(bb, 2, 31) * WH) % WH); if (by2 > L + 4) wg.fillRect(bx2, R(by2), 2, 2); } wg.fillStyle = TEAL; wg.fillRect(0, L, WW, 4); wg.fillStyle = FOAM; for (var x2 = 0; x2 < WW; x2 += 3) wg.fillRect(x2, L - 1 + ((x2 + (t / 40 | 0)) % 3), 2, 2); }
      // drips from the rail and the boss
      wg.fillStyle = '#8FF2E8'; for (var dd = 0; dd < 14; dd++) { var dx = R(hash(dd, 1, 8) * WW), dy = RAIL + 4 + ((t * 0.12 + hash(dd, 2, 8) * 40) % 40); if (dy > L) wg.fillRect(dx, R(dy), 1, 2); }
    }
    compose(sh);
    // ---- art layer: flashes, number, plate
    if (t >= SE.HIT && t < SE.HIT + 70) { ag.fillStyle = '#FFFFFF'; ag.fillRect(0, 0, AW, AH); }
    else if (t >= SE.HIT + 70 && t < SE.HIT + 140) { ag.fillStyle = NAVY; ag.fillRect(0, 0, AW, AH); ag.drawImage(spr(BOSS, 'stagger', 0, true, 'fill:' + FOAM), 0, 0, 360, 300, (BX - 180) * 2, (GY - 280) * 2, 720, 600); ag.drawImage(spr(HERO, 'palm', 2, false, 'fill:' + FOAM), 0, 0, 200, 150, (CX - 100) * 2, (GY - 130) * 2, 400, 300); }
    if (t >= SE.NUM0 && t < SE.NUM) { var v = 20000000 * ei(seg(t, SE.NUM0, SE.NUM - 40)); word(ag, num(v), 52, AW / 2 + sh[0], 150 + sh[1], NUMO); }
    if (t >= SE.NUM) { slam(ag, t, SE.NUM, 'OVERKILL!', 34, AW / 2, 92, { col: FOAM, shade: '#8FF2E8', hi: '#FFFFFF', ink: NAVY, ol: 2, drop: 2 }); slam(ag, t, SE.NUM, '20,000,000', 56, AW / 2, 150, NUMO, 140); }
    if (t >= SE.NUM && t < SE.NUM + 260) { var ra = (t - SE.NUM) / 260; ring(ag, AW / 2, 150, 40 + ra * 150, 3, ra < 0.5 ? GOLD : ORANGE, 0.5); }
    plate(ag, t, SE.PLATE, SEA_C);
    card(ag, t, SEA_C);
  }
  function g2spray(g, wt, t) { if (wt <= 0) return; g.fillStyle = FOAM; for (var i = 0; i < 40; i++) { var x = R(hash(i, 1, 2) * WW), up = ((t * 0.08 + hash(i, 2, 2) * 30) % 30); g.fillRect(x, R(wt - up), 1 + (i % 2), 1); } }
  function fishFlop(g, x, y, t, k) { var f = ((t / 110 + k * 2) | 0) % 4, up = f === 1 ? 3 : f === 2 ? 5 : f === 3 ? 2 : 0; x = R(x); y = R(y - up);
    g.fillStyle = INK; g.fillRect(x - 6, y - 3, 13, 6); g.fillStyle = k === 1 ? '#FFD23C' : '#9AC8D8'; g.fillRect(x - 5, y - 2, 10, 4); g.fillStyle = k === 1 ? '#C98A1C' : '#5A8AA0'; g.fillRect(x - 5, y + 1, 10, 1);
    g.fillStyle = INK; var fl = f & 1; g.fillRect(x + 5, y - 3 - fl, 3, 2); g.fillRect(x + 5, y + 1 + fl, 3, 2); g.fillRect(x - 3, y - 1, 1, 1); }

  /* ================================================================== 2. ECHOES OF THE DROWNED (MYTHICAL STYLE) */
  var EC = { dur: 5300, RISE: 640, GO: 1480, LAG: 170, HIT0: 1720, LATE: 3260, NUM: 3480, EYES: 3560, SINK: 3950, PLATE: 4300 };
  var ECH_C = { kind: 'STYLE', name: 'ECHOES OF THE DROWNED', tier: 5, rarity: 'MYTHICAL', rcol: MYTH, rshade: '#B81E48', rhi: '#FFB0C4', body: '#1A0E1E', edge: MYTH, edge2: '#FFB0C4', tagInk: '#FFFFFF',
    effect: ['Six drowned captains copy', 'your next swing. One is late.'],
    icon: function (g, x, y, w, h, t) { g.fillStyle = '#060814'; g.fillRect(x, y, w, h); g.fillStyle = '#0C1638'; g.fillRect(x, y + 70, w, 30);
      for (var k = 0; k < 6; k++) { var c = spr(HERO, 'idle', 0, false, 'ghost'); g.drawImage(c, 76, 66, 48, 66, x + 14 + k * 38, y + 22 + (k % 2) * 8 + R(Math.sin(t / 200 + k) * 2), 48, 66); }
      g.drawImage(spr(HERO, 'idle', 0, false, ''), 76, 66, 48, 66, x + 104, y + 36, 48, 66); } };
  var GH = [{ x: 60, y: 238 }, { x: 22, y: 214 }, { x: 60, y: 188 }, { x: 22, y: 162 }, { x: 60, y: 136 }, { x: 24, y: 110 }];
  function heroX(t) {   // the captain's own swing (the ghosts replay it with a lag)
    if (t < EC.GO) return [CX, 0, 'idle', Math.floor(Math.max(0, t) / 140) % 4];
    if (t < EC.GO + 120) return [CX, 0, 'crouch', 1];
    if (t < EC.HIT0 - 40) { var u = eo(seg(t, EC.GO + 120, EC.HIT0 - 40)); return [lerp(CX, 84, u), 0, 'dash', 0]; }
    if (t < EC.HIT0 + 200) return [84, 0, 'flurry_a', t < EC.HIT0 ? 0 : 1];
    if (t < EC.HIT0 + 420) { var v = eo(seg(t, EC.HIT0 + 200, EC.HIT0 + 420)); return [lerp(84, CX, v), -R(Math.sin(v * Math.PI) * 14), 'jump', 0]; }
    return [CX, 0, 'idle', Math.floor(t / 140) % 4];
  }
  function ghostAt(k, t) {   // where ghost k is and what it does
    var g0 = GH[k], rise = eo(seg(t, EC.RISE + k * 110, EC.RISE + 320 + k * 110)), base = { x: g0.x, y: g0.y + R((1 - rise) * 60) + R(Math.sin(t / 260 + k * 1.3) * 2), anim: 'idle', tick: Math.floor(t / 150 + k) % 4, flip: false, on: rise > 0, rise: rise };
    if (t > EC.SINK + k * 130) { var s = ei(seg(t, EC.SINK + k * 130, EC.SINK + 380 + k * 130)); base.y += R(s * 120); base.on = s < 0.98; base.sink = s; }
    if (k === 5) {   // the late one: copies the wrong way, stops, turns round, then hits hardest
      var a0 = EC.HIT0 + 5 * EC.LAG + 40;
      if (t >= a0 - 280 && t < a0) { var u = eo(seg(t, a0 - 220, a0)); base.x = lerp(g0.x, 14, u); base.anim = t < a0 - 220 ? 'crouch' : 'dash'; base.tick = t < a0 - 220 ? 1 : 0; base.flip = true; }
      else if (t >= a0 && t < 3020) { base.x = 14; base.anim = 'idle'; base.tick = Math.floor(t / 150) % 4; base.flip = t < 2860; base.q = t; }
      else if (t >= 3020 && t < EC.LATE - 20) { var w = ei(seg(t, 3080, EC.LATE - 20)); base.x = lerp(14, 92, w); base.anim = t < 3080 ? 'crouch' : 'dash'; base.tick = t < 3080 ? 1 : 0; }
      else if (t >= EC.LATE - 20 && t < EC.LATE + 300) { base.x = 92; base.anim = 'flurry_c'; base.tick = t < EC.LATE ? 0 : 1; }
      else if (t >= EC.LATE + 300 && t < EC.SINK) { var b = eo(seg(t, EC.LATE + 300, EC.LATE + 560)); base.x = lerp(92, g0.x, b); }
      if (t > 4300) { base.anim = 'victory'; base.tick = Math.floor(t / 120) % 4; }
      return base;
    }
    var h = heroX(t - (k + 1) * EC.LAG); if (t - (k + 1) * EC.LAG >= EC.GO) { var span = (h[0] - CX) / (84 - CX); base.x = lerp(g0.x, 88, span); base.anim = h[2]; base.tick = h[3]; base.y += h[1]; }
    return base;
  }
  function echoes(t) {
    var hits = [EC.HIT0]; for (var k = 0; k < 5; k++) hits.push(EC.HIT0 + (k + 1) * EC.LAG);
    var shl = hits.map(function (h) { return [h, 3, 160]; }); shl.push([EC.LATE, 10, 420], [EC.NUM, 6, 300]); var sh = shakeAt(t, shl);
    world('night', t, HZ);
    // mist over the water where they rise
    wg.fillStyle = '#12304A'; for (var m = 0; m < 30; m++) { var mx = R((hash(m, 1, 4) * 120 + t * 0.01) % 120) - 10, my = HZ + 4 + R(hash(m, 2, 4) * 40); if (t > EC.RISE - 200) wg.fillRect(mx, my, 10 + m % 7, 1); }
    // rings on the water where each ghost came up
    for (var r = 0; r < 6; r++) { var ra = t - (EC.RISE + r * 110); if (ra > 0 && ra < 600) ring(wg, GH[r].x, HZ + 14 + (r % 3) * 6, 3 + ra * 0.03, 1, '#5FD4D0', 0.3); }
    deckOn('night', t, true);
    var lastHit = -1; hits.concat([EC.LATE]).forEach(function (h, i) { if (t >= h && t < h + 34) lastHit = i; });
    var bAnim = t >= EC.LATE ? 'stagger' : 'idle', bTick = Math.floor(t / 160) % 4;
    fig(wg, BOSS, BX + (lastHit >= 0 ? 2 : 0), GY, bAnim, bAnim === 'idle' ? bTick : 0, true); if (lastHit >= 0) { wg.globalAlpha = 0.55; fig(wg, BOSS, BX + 2, GY, bAnim, bAnim === 'idle' ? bTick : 0, true, 'fill:#FFFFFF'); wg.globalAlpha = 1; }
    var gl = []; for (k = 5; k >= 0; k--) { var G = ghostAt(k, t); if (!G.on) continue; gl.push([k, G]); if (G.sink) { wg.save(); wg.beginPath(); wg.rect(0, 0, WW, RAIL + 1); wg.clip(); } fig(wg, HERO, G.x, G.y, G.anim, G.tick, G.flip, 'ghost'); if (G.sink) wg.restore(); }
    var hx = heroX(t), hpose = t > 3700 ? ['victory', Math.floor(t / 130) % 4] : [hx[2], hx[3]];
    fig(wg, HERO, hx[0], GY + hx[1], hpose[0], hpose[1], false);
    compose(sh);
    // ghost eyes (art layer, so they can be 1 art px): pale, then all red at once
    gl.forEach(function (q) { var k = q[0], G = q[1], hd = headOf(HERO, G.anim, G.tick, G.flip, G.x, G.y), p = A(hd[0], hd[1], sh), red = t >= EC.EYES && t < EC.SINK + k * 130 + 200, d = G.flip ? -1 : 1;
      var ex = R(p[0] + d * 6), ey = R(p[1] + 0); if (G.sink > 0.4) return; if (red) { ag.fillStyle = '#5A0A20'; ag.fillRect(ex - 1, ey - 1, 5, 5); ag.fillRect(ex - d * 6 - 1, ey - 1, 5, 5); } ag.fillStyle = red ? MYTH : '#E8FFF9'; ag.fillRect(ex, ey, 3, 3); ag.fillRect(ex - d * 6, ey, 3, 3);
      if (red) { ag.fillStyle = '#FFB0C4'; ag.fillRect(ex + 1, ey + 1, 1, 1); ag.fillRect(ex - d * 6 + 1, ey + 1, 1, 1); }
      if (G.q && t > 2700 && t < 3020) word(ag, '?', 56, p[0] + 10, p[1] - 50 - ((t / 120) | 0) % 2 * 2, { col: '#FFFFFF', shade: '#C8D0DC', ol: 2 }); });
    if (t >= EC.EYES && t < EC.EYES + 70) { ag.fillStyle = 'rgba(255,46,99,0.25)'; ag.fillRect(0, 0, AW, AH); }
    // the hits: a slash at the contact height of each copy + its number
    var tot = 0;
    hits.forEach(function (h, i) { var a = t - h, gy = i === 0 ? GY - 30 : GH[i - 1].y - 30, p = A(i === 0 ? 106 : 106, gy, sh); if (a >= 0) tot += 11111;
      if (a >= 0 && a < 180) { slash(ag, p[0] - 40 + a * 0.1, p[1] - 30, p[0] + 30, p[1] + 26, 4, i === 0 ? GOLD : '#5FD4D0'); burst(ag, p[0], p[1], 30, a / 180, i === 0 ? GOLD : '#BFFBF2'); }
      if (a >= 0 && a < 700) word(ag, '11,111', 26, p[0] + 46, p[1] - 10 - R(eo(a / 700) * 30), { col: i === 0 ? GOLD : '#BFFBF2', shade: i === 0 ? ORANGE : '#5FD4D0', ol: 2 }); });
    var la = t - EC.LATE; if (la >= 0) tot += 33333;
    if (la >= 0 && la < 300) { var pL = A(110, GH[5].y - 20, sh); for (var z = 0; z < 3; z++) slash(ag, pL[0] - 90 + z * 8, pL[1] - 60 + z * 30, pL[0] + 70, pL[1] + 40 + z * 20, 6, '#5FD4D0'); burst(ag, pL[0], pL[1], 60, la / 300, '#FFFFFF'); }
    if (la >= 0 && la < 34) { ag.fillStyle = 'rgba(232,255,249,0.6)'; ag.fillRect(0, 0, AW, AH); }
    if (la >= 0 && la < 900) { var pq = A(118, GH[5].y + 30, sh); slam(ag, t, EC.LATE, 'LATE!', 40, pq[0], pq[1], { col: '#FFFFFF', shade: '#BFFBF2', ink: '#0A2A40', ol: 2, drop: 2 }); word(ag, '33,333', 32, pq[0] + 10, pq[1] + 40, { col: '#BFFBF2', shade: '#5FD4D0', ol: 2 }); }
    // the running total at the top, then the slam
    if (t >= EC.HIT0 && t < EC.NUM) word(ag, num(tot), 44, AW / 2 + 30, 56, NUMO);
    if (t >= EC.NUM) slam(ag, t, EC.NUM, '99,999', 64, AW / 2 + 30, 56, NUMO, 140);
    if (t >= EC.NUM && t < EC.NUM + 240) { var rr = (t - EC.NUM) / 240; ring(ag, AW / 2 + 30, 56, 40 + rr * 140, 3, GOLD, 0.5); }
    plate(ag, t, EC.PLATE, ECH_C);
    card(ag, t, ECH_C);
  }

  /* ================================================================== 3. DOUBLE OR DROWN (LEGENDARY WEAPON) */
  var DB = { dur: 5000, GO: 640, N: 18, BREATH: 2700, FIN: 3360, NUM: 3400, PLATE: 4200 };
  var DBL_C = { kind: 'WEAPON', name: 'DOUBLE OR DROWN', tier: 4, rarity: 'LEGENDARY', rcol: GOLD, rshade: ORANGE, rhi: '#FFF6C8', body: '#1E140C', edge: GOLD, edge2: '#FFF6C8', tagInk: INK,
    effect: ['Every hit doubles the next.', 'It does not stop.'],
    icon: function (g, x, y, w, h, t) { g.fillStyle = '#2A1A10'; g.fillRect(x, y, w, h); var s = ['1', '2', '4', '8', '16', '32', '64'];
      s.forEach(function (q, i) { word(g, q, 14 + i * 4, x + 16 + i * 32 + i * i, y + 70 - i * 6, { col: i < 5 ? '#FFE9A0' : GOLD, shade: ORANGE, ol: 1 }); });
      for (var i = 0; i < 7; i++) slash(g, x + 10 + i * 34, y + 10, x + 30 + i * 34, y + 30, 2, GOLD); } };
  var DT = (function () { var a = [], tt = DB.GO + 160, iv = 300; for (var i = 0; i < DB.N; i++) { a.push(R(tt)); tt += iv; iv = Math.max(46, iv * 0.8); } return a; })();
  function dHeroAt(t) {
    if (t < DB.GO) return { x: CX, y: 0, anim: 'idle', tick: Math.floor(t / 140) % 4 };
    if (t < DT[0]) return { x: R(lerp(CX, 78, eo(seg(t, DB.GO, DT[0] - 20)))), y: 0, anim: 'dash', tick: 0 };
    var i = 0; while (i + 1 < DB.N && t >= DT[i + 1]) i++;
    if (t < DB.BREATH) { var a = t - DT[i], air = i >= 6 ? [0, -26, -50, -16, -70, -8][i % 6] : 0, sw = ['flurry_a', 'flurry_b', 'flurry_c'][i % 3], side = false;
      return { x: side ? 178 : 76 + (i % 2) * 4, y: air, anim: air < -10 && i % 2 ? 'downslash' : sw, tick: a < 30 ? 0 : 1, flip: side }; }
    if (t < DB.FIN - 120) { var u = eo(seg(t, DB.BREATH, DB.BREATH + 260)); return { x: R(lerp(78, 46, u)), y: -R(Math.sin(u * Math.PI) * 16), anim: u < 1 ? 'jump' : 'crouch', tick: 1 }; }
    if (t < DB.FIN) return { x: R(lerp(46, 80, eo(seg(t, DB.FIN - 120, DB.FIN)))), y: 0, anim: 'dash', tick: 0 };
    if (t < DB.FIN + 500) return { x: 80, y: 0, anim: 'flurry_c', tick: 1 };
    return { x: R(lerp(80, CX + 10, eo(seg(t, DB.FIN + 500, DB.FIN + 800)))), y: 0, anim: t < DB.FIN + 800 ? 'idle' : 'victory', tick: Math.floor(t / 130) % 4 };
  }
  function dbl(t) {
    var shl = DT.map(function (h, i) { return [h, 1 + Math.min(6, i * 0.4), 120]; }); shl.push([DB.FIN, 14, 520]); var sh = shakeAt(t, shl);
    var stop = t >= DB.BREATH && t < DB.FIN;   // the held breath: no shake, the sky dims
    world('dusk', t, HZ); deckOn('dusk', t, true);
    if (stop) { wg.fillStyle = 'rgba(10,6,20,' + (0.5 * seg(t, DB.BREATH, DB.BREATH + 300)).toFixed(2) + ')'; wg.fillRect(0, 0, WW, WH); }
    var hitNow = -1; DT.forEach(function (h, i) { if (t >= h && t < h + 34) hitNow = i; });
    // the boss: flinches on every hit, then is blown off the ship
    var bx = BX, by = GY, ba = t >= DT[0] ? 'stagger' : 'idle';
    if (t >= DB.FIN) { var f = seg(t - DB.FIN, 0, 760); bx = BX + R(f * 10); by = GY - R(Math.sin(f * Math.PI) * 120) + R(f * 70); }
    if (t >= DB.FIN && t < DB.FIN + 760) { var tb = spr(BOSS, 'stagger', 0, true, ''); wg.save(); wg.beginPath(); wg.rect(0, 0, WW, RAIL + 2 + (t < DB.FIN + 400 ? 99 : 0)); wg.clip(); wg.translate(R(bx), R(by - 90)); wg.rotate(Math.floor((t - DB.FIN) / 110) * Math.PI / 2); wg.drawImage(tb, -180, -190); wg.restore(); }
    else if (t < DB.FIN) { fig(wg, BOSS, bx + (hitNow >= 0 ? 2 : 0), by, ba, ba === 'idle' ? Math.floor(t / 160) % 4 : 0, true); if (hitNow >= 0 && hitNow < 11) { wg.globalAlpha = 0.5; fig(wg, BOSS, bx + 2, by, ba, 0, true, 'fill:#FFFFFF'); wg.globalAlpha = 1; } }
    // the splash behind the rail when he lands in the sea
    var sp = t - (DB.FIN + 700); if (sp > 0 && sp < 1300) { var su = seg(sp, 0, 1300), hgt = R(Math.sin(Math.min(1, su * 2.2) * Math.PI * 0.5) * 150 * (1 - ei(su))), q;   // the splash where he went in
      for (q = 0; q < 50; q++) { var cx2 = 112 + q, hh2 = R(hgt * (0.45 + 0.55 * Math.sin((q / 50) * Math.PI)) * (0.8 + 0.2 * hash(q, 3, 3))); wg.fillStyle = q % 7 < 2 ? '#BFFBF2' : FOAM; wg.fillRect(cx2, RAIL - hh2, 1, hh2); wg.fillStyle = '#8FF2E8'; wg.fillRect(cx2, RAIL - R(hh2 * 0.3), 1, R(hh2 * 0.3)); }
      wg.fillStyle = '#FFFFFF'; for (q = 0; q < 26; q++) { var dvx = (hash(q, 1, 1) - 0.5) * 120, dvy = 80 + hash(q, 2, 1) * 120, tt = su * 1.3; wg.fillRect(R(137 + dvx * tt), R(RAIL - dvy * tt + 160 * tt * tt), 2, 2); }
      ring(wg, 137, RAIL + 4, 10 + su * 50, 1, FOAM, 0.25); }
    if (t > DB.FIN + 1500) { var bob = R(Math.sin(t / 180) * 2); wg.fillStyle = INK; wg.fillRect(128, RAIL - 9 + bob, 16, 8); wg.fillStyle = '#E8A83C'; wg.fillRect(129, RAIL - 8 + bob, 14, 6); wg.fillStyle = '#FFD23C'; wg.fillRect(132, RAIL - 12 + bob, 8, 4); wg.fillStyle = INK; wg.fillRect(135, RAIL - 14 + bob, 2, 2); }   // only his helmet floats
    var H = dHeroAt(t); fig(wg, HERO, H.x, GY + H.y, H.anim, H.tick, !!H.flip);
    compose(stop ? [0, 0] : sh);
    // the slashes: hit i adds min(2^i, 28) gold streaks across the boss, each lives 160 ms (the storm grows as it doubles)
    var bc = A(BX - 22, GY - 92, sh);
    DT.forEach(function (h, i) { var a = t - h; if (a < 0 || (a > 170 && t < DB.FIN) || t >= DB.FIN) return; var n = Math.min(Math.pow(2, i), 28);
      for (var s = 0; s < n; s++) { var an = hash(i, s, 11) * Math.PI, L = 60 + hash(i, s, 12) * 90, ox = (hash(i, s, 13) - 0.5) * 100, oy = (hash(i, s, 14) - 0.5) * 300;
        slash(ag, bc[0] + ox - Math.cos(an) * L / 2, bc[1] + oy - Math.sin(an) * L / 2, bc[0] + ox + Math.cos(an) * L / 2, bc[1] + oy + Math.sin(an) * L / 2, i > 12 ? 3 : 2, s % 5 === 0 ? ORANGE : GOLD); }
      if (a < 60) burst(ag, bc[0] + (hash(i, 1, 15) - 0.5) * 80, bc[1] + (hash(i, 2, 15) - 0.5) * 200, 24 + i * 2, a / 60, '#FFF6C8'); });
    if (t >= DT[0] && t < DB.BREATH) { var hp2 = A(H.x, GY + H.y, sh), hc = spr(HERO, H.anim, H.tick, !!H.flip, ''); ag.drawImage(spr(HERO, H.anim, H.tick, !!H.flip, 'fill:' + INK), 0, 0, 200, 150, hp2[0] - 200 - 2, hp2[1] - 260, 400, 300); ag.drawImage(spr(HERO, H.anim, H.tick, !!H.flip, 'fill:' + INK), 0, 0, 200, 150, hp2[0] - 200 + 2, hp2[1] - 260, 400, 300); ag.drawImage(hc, 0, 0, 200, 150, hp2[0] - 200, hp2[1] - 260, 400, 300); }
    // per-hit numbers: 1, 2, 4 ... each bigger than the last
    var tot = 0; DT.forEach(function (h, i) { var a = t - h; if (a < 0) return; tot += Math.pow(2, i); if (a > 520 || t >= DB.BREATH) return;
      var sz = R(18 + i * 1.8), side = (i % 2 ? 1 : -1), px = bc[0] + side * (70 + (i % 3) * 14), py = bc[1] - 40 + ((i * 37) % 160) - R(eo(a / 520) * 30);
      var tw2 = txt(num(Math.pow(2, i)), sz, {}).width / 2 + 4; word(ag, num(Math.pow(2, i)), sz, clamp(px, tw2, AW - tw2), py, { col: i < 8 ? '#FFFFFF' : GOLD, shade: i < 8 ? '#C8D0DC' : ORANGE, ol: 2 }); });
    // the HUD: total + combo, top of the frame
    if (t >= DT[0] && t < DB.NUM) { var ci = 0; while (ci + 1 < DB.N && t >= DT[ci + 1]) ci++;
      word(ag, num(tot), 50, AW / 2, 100, NUMO);
      word(ag, 'HIT ' + (ci + 1) + '  x' + num(Math.pow(2, ci)), 28, AW / 2, 150, { col: '#FFFFFF', shade: '#FFD27A', ol: 2 }); }
    if (stop) { var pz = ((t - DB.BREATH) / 160 | 0) % 2; word(ag, 'NEXT HIT x' + num(Math.pow(2, DB.N)), 32, AW / 2, 200 + pz, { col: GOLD, shade: ORANGE, hi: '#FFF6C8', ol: 2, drop: 2 }); }
    if (t >= DB.FIN && t < DB.FIN + 60) { ag.fillStyle = '#FFFFFF'; ag.fillRect(0, 0, AW, AH); }
    else if (t >= DB.FIN + 60 && t < DB.FIN + 120) { ag.fillStyle = INK; ag.fillRect(0, 0, AW, AH); ag.drawImage(spr(BOSS, 'stagger', 0, true, 'fill:' + GOLD), 0, 0, 360, 300, (BX - 180) * 2, (GY - 280) * 2, 720, 600); ag.drawImage(spr(HERO, 'flurry_c', 1, false, 'fill:' + GOLD), 0, 0, 200, 150, (80 - 100) * 2, (GY - 130) * 2, 400, 300); }
    if (t >= DB.FIN && t < DB.FIN + 300) { var fa = (t - DB.FIN) / 300; for (var z = 0; z < 7; z++) { var an2 = z / 7 * Math.PI * 2; line(ag, bc[0], bc[1], bc[0] + Math.cos(an2) * 400 * fa, bc[1] + Math.sin(an2) * 400 * fa, 6, z % 2 ? GOLD : '#FFFFFF'); } }
    if (t >= DB.NUM) { slam(ag, t, DB.NUM, '524,287', 64, AW / 2, 100, NUMO, 140); slam(ag, t, DB.NUM, 'x262,144 FINAL HIT', 26, AW / 2, 152, { col: '#FFFFFF', shade: '#FFD27A', ol: 2 }); }
    if (t >= DB.NUM && t < DB.NUM + 260) { var rr = (t - DB.NUM) / 260; ring(ag, AW / 2, 100, 40 + rr * 150, 3, GOLD, 0.5); }
    plate(ag, t, DB.PLATE, DBL_C);
    card(ag, t, DBL_C);
  }

  /* ------------------------------------------------------------ boot + the SHOT interface used by film.js */
  var SK = { sea: { dur: SE.dur, draw: seaSkill }, echoes: { dur: EC.dur, draw: echoes }, double: { dur: DB.dur, draw: dbl } }[SKILL];
  function frame(t) { t = clamp(t, 0, SK.dur - 1); SK.draw(t); vg.imageSmoothingEnabled = false; vg.drawImage(art, 0, 0, AW * S, AH * S); }
  var SHOT = window.SHOT = { W: AW, H: AH, S: S, dur: SK.dur, ready: false, frame: frame, png: function (t) { frame(t); return art.toDataURL('image/png'); } };
  function boot() {
    view = document.getElementById('view'); view.width = AW * S; view.height = AH * S; vg = view.getContext('2d');
    art = mk(AW, AH); ag = art.getContext('2d'); wcv = mk(WW, WH); wg = wcv.getContext('2d'); ag.imageSmoothingEnabled = false;
    P = window.PEOPLE; HERO = P.avatar(); BOSS = P.boss('brasswick', 2);
    var ff = new FontFace('J25', 'url(../../shared/jersey25.woff2)');
    ff.load().then(function (f) { document.fonts.add(f); return document.fonts.ready; }).then(function () {
      SHOT.ready = true; var tq = Q.get('t'); if (tq !== null) frame(+tq); else if (!Q.get('film')) { var t0 = performance.now(); (function loop() { frame((performance.now() - t0) % (SK.dur + 600)); requestAnimationFrame(loop); })(); }
    });
  }
  window.PEOPLE.ready(boot);
})();
