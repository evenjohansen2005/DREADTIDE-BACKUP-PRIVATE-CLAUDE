/* THE FORGE's drawings (brief 293). COPIED from the economy page v2 (scratchpad econ2/lib.js + art.js + forge.js, 3-px grid there) and redrawn 1.5x bigger in
   art px, so on the armory's 2-px grid they stand at the same screen size. Nothing is loaded from the scratchpad. Every picture is a buffer of art px
   (Spr: 1 cell = 1 art px) shown at exactly 2 screen px per art px. Flat colours, one dark outline (#0A1226), no smoothing. window.FART. */
(function () {
  'use strict';
  var OUT = '#0A1226', cache = {};
  function col(hex) { var c = cache[hex]; if (c !== undefined) return c; var n = parseInt(hex.slice(1), 16); c = (0xFF000000 | ((n & 255) << 16) | (n & 0xFF00) | (n >> 16)) >>> 0; cache[hex] = c; return c; }
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, t = f > 0 ? [255, 255, 255] : [10, 18, 38], a = Math.abs(f);
    r = Math.round(r + (t[0] - r) * a); g = Math.round(g + (t[1] - g) * a); b = Math.round(b + (t[2] - b) * a); return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }
  function Spr(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  Spr.prototype = {
    clear: function () { this.d.fill(0); return this; },
    px: function (x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = col(c); return this; },
    rect: function (x, y, w, h, c) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); var cc = col(c), x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
      for (var j = Math.max(0, y); j < y1; j++) for (var i = Math.max(0, x); i < x1; i++) this.d[j * this.w + i] = cc; return this; },
    ell: function (cx, cy, rx, ry, c) { var cc = col(c); for (var j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) { if (j < 0 || j >= this.h) continue; var dy = (j + 0.5 - cy) / ry; if (Math.abs(dy) > 1) continue; var dx = rx * Math.sqrt(1 - dy * dy);
        var a = Math.max(0, Math.round(cx - dx)), b = Math.min(this.w, Math.round(cx + dx)); for (var i = a; i < b; i++) this.d[j * this.w + i] = cc; } return this; },
    /* a flat ring (inner radius r0, outer r1) */
    ring: function (cx, cy, r0, r1, c) { var cc = col(c); for (var j = Math.floor(cy - r1); j <= Math.ceil(cy + r1); j++) { if (j < 0 || j >= this.h) continue; for (var i = Math.floor(cx - r1); i <= Math.ceil(cx + r1); i++) { if (i < 0 || i >= this.w) continue; var d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy); if (d >= r0 && d < r1) this.d[j * this.w + i] = cc; } } return this; },
    poly: function (p, c) { var cc = col(c), n = p.length, miny = 1e9, maxy = -1e9, i; for (i = 0; i < n; i++) { miny = Math.min(miny, p[i][1]); maxy = Math.max(maxy, p[i][1]); }
      for (var j = Math.max(0, Math.floor(miny)); j <= Math.min(this.h - 1, Math.ceil(maxy)); j++) { var y = j + 0.5, xs = [];
        for (i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
        xs.sort(function (u, v) { return u - v; });
        for (i = 0; i + 1 < xs.length; i += 2) { var x0 = Math.max(0, Math.round(xs[i])), x1 = Math.min(this.w, Math.round(xs[i + 1])); for (var x = x0; x < x1; x++) this.d[j * this.w + x] = cc; } } return this; },
    map: function (rows, ox, oy, pal) { ox = Math.round(ox); oy = Math.round(oy); for (var j = 0; j < rows.length; j++) { var r = rows[j]; for (var i = 0; i < r.length; i++) { var ch = r[i]; if (ch === '.' || ch === ' ') continue; var c = pal[ch]; if (c) this.px(ox + i, oy + j, c); } } return this; },
    outline: function (c) { var cc = col(c || OUT), w = this.w, h = this.h, s = this.d, add = [];
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var k = j * w + i; if (s[k]) continue; if ((i > 0 && s[k - 1]) || (i < w - 1 && s[k + 1]) || (j > 0 && s[k - w]) || (j < h - 1 && s[k + w])) add.push(k); }
      for (var q = 0; q < add.length; q++) s[add[q]] = cc; return this; },
    blit: function (src, dx, dy) { dx = Math.round(dx); dy = Math.round(dy); for (var j = 0; j < src.h; j++) { var y = j + dy; if (y < 0 || y >= this.h) continue; for (var i = 0; i < src.w; i++) { var v = src.d[j * src.w + i]; if (!v) continue; var x = i + dx; if (x < 0 || x >= this.w) continue; this.d[y * this.w + x] = v; } } return this; },
    /* every pixel of src in one colour (a silhouette), offset by dx, dy: the enchant's coloured rim */
    tint: function (src, dx, dy, c) { var cc = col(c); dx = Math.round(dx); dy = Math.round(dy); for (var j = 0; j < src.h; j++) { var y = j + dy; if (y < 0 || y >= this.h) continue; for (var i = 0; i < src.w; i++) { if (!src.d[j * src.w + i]) continue; var x = i + dx; if (x < 0 || x >= this.w) continue; this.d[y * this.w + x] = cc; } } return this; }
  };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eo(t) { return 1 - (1 - t) * (1 - t) * (1 - t); }
  function ei(t) { return t * t * t; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function rot(pts, ang, ox, oy) { var c = Math.cos(ang), s = Math.sin(ang); return pts.map(function (p) { return [ox + p[0] * c - p[1] * s, oy + p[0] * s + p[1] * c]; }); }
  /* a canvas or image -> Spr (its box only); alpha > 100 is solid, the rest empty */
  function fromCanvas(c, x0, y0, w, h) { var t = c; if (!c.getContext) { t = document.createElement('canvas'); t.width = c.width; t.height = c.height; t.getContext('2d').drawImage(c, 0, 0); }
    var im = t.getContext('2d').getImageData(x0, y0, w, h).data, s = new Spr(w, h), u = new Uint32Array(im.buffer.slice(0));
    for (var i = 0; i < w * h; i++) s.d[i] = im[i * 4 + 3] > 100 ? (u[i] | 0xFF000000) >>> 0 : 0; return s; }
  /* exact transforms of a sprite: scale by a whole number, turn by 90 degrees (blade up -> blade right), trim to its box */
  function scaleSpr(s, k) { if (k === 1) return s; var o = new Spr(s.w * k, s.h * k); for (var y = 0; y < o.h; y++) for (var x = 0; x < o.w; x++) o.d[y * o.w + x] = s.d[((y / k) | 0) * s.w + ((x / k) | 0)]; return o; }
  function turnRight(s) { var o = new Spr(s.h, s.w); for (var y = 0; y < s.h; y++) for (var x = 0; x < s.w; x++) o.d[x * o.w + (s.h - 1 - y)] = s.d[y * s.w + x]; return o; }
  function trim(s) { var a = s.w, b = s.h, c = -1, e = -1; for (var j = 0; j < s.h; j++) for (var i = 0; i < s.w; i++) if (s.d[j * s.w + i]) { if (i < a) a = i; if (i > c) c = i; if (j < b) b = j; if (j > e) e = j; }
    if (c < 0) return s; var o = new Spr(c - a + 1, e - b + 1); for (j = 0; j < o.h; j++) for (i = 0; i < o.w; i++) o.d[j * o.w + i] = s.d[(j + b) * s.w + i + a]; return o; }
  /* Spr -> a canvas (one putImageData per frame) */
  function toCanvas(s, cv) { if (cv.width !== s.w) cv.width = s.w; if (cv.height !== s.h) cv.height = s.h; var g = cv.getContext('2d'); g.imageSmoothingEnabled = false; var im = g.createImageData(s.w, s.h); new Uint8ClampedArray(im.data.buffer).set(new Uint8ClampedArray(s.d.buffer)); g.putImageData(im, 0, 0); return g; }
  function sprite(rows, pal) { var w = 0; rows.forEach(function (r) { w = Math.max(w, r.length); }); var s = new Spr(w + 2, rows.length + 2); s.map(rows, 1, 1, pal); s.outline(); return s; }

  /* ---- the forge room: night navy, the fire's warm light in three flat rings, planks ---- */
  function room(b, heat) { var W = b.w, H = b.h, cx = W * 0.42, hot = heat > 0;
    b.rect(0, 0, W, H, '#0C1630'); b.ell(cx, H * 0.66, W * 0.46, H * 0.66, hot ? '#1E1A3A' : '#101D3C'); b.ell(cx, H * 0.7, W * 0.34, H * 0.52, hot ? '#2E2042' : '#15254A'); b.ell(cx, H * 0.74, W * 0.22, H * 0.38, hot ? '#40284A' : '#1B3058');
    var fy = H - 22; b.rect(0, fy, W, 22, '#3A2410'); b.rect(0, fy, W, 2, '#6A4420'); for (var i = 0; i < 3; i++) b.rect(0, fy + 7 + i * 6, W, 2, '#2A1808'); for (i = 0; i < 14; i++) b.rect(8 + i * 27 + (i % 2) * 9, fy + 2, 2, 6, '#2A1808'); }
  /* ---- the anvil (econ2's, 1.5x): top face at y = top, centred on cx ---- */
  var ANV = [[-48, 0], [57, 0], [57, 8], [36, 12], [27, 26], [39, 32], [39, 39], [-33, 39], [-33, 32], [-21, 26], [-27, 12], [-60, 8], [-60, 3]];
  function anvil(b, cx, top) { var s = new Spr(b.w, b.h), P = function (p) { return p.map(function (q) { return [cx + q[0], top + q[1]]; }); };
    s.poly(P(ANV), '#4A5670'); s.poly(P([[-48, 0], [57, 0], [57, 3], [-48, 3]]), '#9AA6BC'); s.poly(P([[-60, 3], [-48, 0], [-48, 3], [-60, 6]]), '#9AA6BC');
    s.poly(P([[-21, 26], [27, 26], [39, 32], [39, 39], [-33, 39], [-33, 32]]), '#343E56'); s.rect(cx - 15, top + 14, 33, 3, '#5A6680'); s.rect(cx + 40, top + 4, 15, 2, '#6A7690');
    s.outline(); b.blit(s, 0, 0); }
  /* ---- the hammer (econ2's, 1.5x): pivot at the handle's end, ang in radians; sure = the gem-blue SURE HAMMER ---- */
  function hammer(b, px, py, ang, sure) { var s = new Spr(b.w, b.h), R = function (p) { return rot(p, ang, px, py); };
    s.poly(R([[0, -2], [40, -2], [40, 2], [0, 2]]), sure ? '#E8F4FF' : '#9A6430'); s.poly(R([[0, 0], [40, 0], [40, 2], [0, 2]]), sure ? '#9AC8E8' : '#6A4020');
    s.poly(R([[36, -12], [54, -12], [54, 12], [36, 12]]), sure ? '#5CD8FF' : '#7A8699'); s.poly(R([[36, -12], [54, -12], [54, -6], [36, -6]]), sure ? '#C8F2FF' : '#C8D0DC'); s.poly(R([[36, 7], [54, 7], [54, 12], [36, 12]]), sure ? '#1E7AC8' : '#4A5670');
    s.poly(R([[33, -3], [36, -3], [36, 3], [33, 3]]), sure ? '#FFD23C' : '#5A6680');
    s.outline(); b.blit(s, 0, 0); }
  /* ---- sparks: solid art px on the grid, 2 px early, 1 px late ---- */
  function sparks(b, x, y, t, n, cols, sp, seed) { if (t < 0 || t > 0.8) return; seed = seed || 0; for (var i = 0; i < n; i++) { var a = -Math.PI * (0.08 + rnd(i + 1 + seed) * 0.84), v = (30 + rnd(i + 40 + seed) * 70) * (sp || 1), life = 0.35 + rnd(i + 80 + seed) * 0.4; if (t > life) continue;
      var px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + 140 * t * t, sz = t < life * 0.5 ? 2 : 1; b.rect(px, py, sz, sz, cols[i % cols.length]); } }
  /* ---- steam: flat puffs that rise and shrink (the fail's cooling) ---- */
  function steam(b, x, y, t, n) { for (var i = 0; i < n; i++) { var st = t - i * 0.09; if (st < 0 || st > 1.2) continue; var r = 7 * (1 - st / 1.2) + 2, sx = x + (rnd(i + 2) - 0.5) * 70 + Math.sin(st * 4 + i) * 4, sy = y - st * 40; b.ell(sx, sy, r, r * 0.8, i % 2 ? '#C6DCEA' : '#8CA8C4'); if (r > 4) b.ell(sx - r * 0.3, sy - r * 0.3, r * 0.4, r * 0.35, '#E8F2FA'); } }
  /* ---- THE HAUNT's ghost (econ2's moray jaw, 1.5x), three heads: jaw (the Lantern Maw), horn (the Narwhal), helm (the Harbour Warden) ----
     a tail of wisps from (x0,y0) to the head at (x1,y1); open = how far the jaw is open (rad); grow = size; c = [main, light, dark] */
  function ghost(b, x0, y0, x1, y1, open, grow, t, c, head) { var s = new Spr(b.w, b.h), dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1, ang = Math.atan2(dy, dx), n = Math.max(2, Math.round(L / 4)), k = 1.5 * grow, i;
    for (i = 0; i < n; i++) { var u = i / n, w = Math.sin(u * 7 + t * 9) * 4 * u * (1 - u) * 2, r = (3 + 6 * u) * grow, xx = x0 + dx * u - Math.sin(ang) * w, yy = y0 + dy * u + Math.cos(ang) * w;
      if (head === 'helm' && i % 2) s.ring(xx, yy, r * 0.45, r, c[0]); else s.ell(xx, yy, r, r, i % 3 === 2 ? c[2] : c[0]); }
    var Wd = function (p) { return rot(p.map(function (q) { return [q[0] * k, q[1] * k]; }), ang, x1, y1); };
    if (head === 'horn') {
      s.poly(Wd([[-16, -5], [-6, -9], [8, -8], [14, -3], [12, 3], [-4, 7], [-16, 4]]), c[0]); s.poly(Wd([[-14, -4], [-4, -8], [8, -7], [10, -4], [-12, -1]]), c[1]); s.poly(Wd([[-14, 3], [6, 3], [-4, 7]]), c[2]);
      var hl = 14 + open * 22; s.poly(Wd([[11, -3], [11 + hl, -1], [11, 1]]), c[1]); for (i = 0; i < 4; i++) { var hx = 12 + i * hl / 4.5; s.poly(Wd([[hx, -2.8 + i * 0.4], [hx + 2, -2.6 + i * 0.4], [hx + 1, 0.8 - i * 0.2]]), c[2]); }
      s.poly(Wd([[-12, 4], [2, 5], [-8, 11]]), c[2]);
    } else {
      var up = rot([[-8, -8], [5, -9], [15, -4], [18, 0], [-8, 0]], -open, -8, 0), lo = rot([[-8, 0], [17, 0], [13, 4], [3, 6], [-8, 5]], open, -8, 0);
      s.poly(Wd(lo), c[2]); s.poly(Wd(up), c[0]); s.poly(Wd(rot([[-6, -8], [5, -9], [10, -6.5], [-6, -6]], -open, -8, 0)), c[1]);
      if (head === 'helm') { s.poly(Wd(rot([[-11, -12], [8, -12], [13, -8], [-11, -7]], -open, -8, 0)), c[2]); for (i = 0; i < 3; i++) { var rv = Wd(rot([[-7 + i * 6, -10]], -open, -8, 0))[0]; s.rect(rv[0], rv[1], 2, 2, c[1]); } }
      for (i = 0; i < 4; i++) { var tx = 3 + i * 4; s.poly(Wd(rot([[tx, 0], [tx + 2.6, 0], [tx + 1.3, 3]], -open, -8, 0)), '#F2FFF6'); s.poly(Wd(rot([[tx + 1, 0], [tx + 3.6, 0], [tx + 2.3, -3]], open, -8, 0)), '#F2FFF6'); }
    }
    var e = Wd(rot([[2, -5]], head === 'horn' ? 0 : -open, -8, 0))[0]; s.rect(e[0] - 1, e[1] - 1, 4, 4, '#FFFFFF'); s.rect(e[0], e[1], 2, 2, OUT); s.outline(shade(c[2], -0.5)); b.blit(s, 0, 0); }
  /* the bite's burst: 8 filled spikes (no thin lines) */
  function burst(b, x, y, t, c) { if (t < 0 || t > 0.45) return; for (var k = 0; k < 8; k++) { var aa = k * Math.PI / 4 + 0.3, r0 = 12 + t * 44, r1 = r0 + 12; b.poly([[x + Math.cos(aa - 0.14) * r0, y + Math.sin(aa - 0.14) * r0], [x + Math.cos(aa + 0.14) * r0, y + Math.sin(aa + 0.14) * r0], [x + Math.cos(aa) * r1, y + Math.sin(aa) * r1]], k % 2 ? c[1] : c[0]); } }
  /* rank I: the blade wears the boss's colour as a 1-art-px rim, and small flat flames lick up from its top edge */
  function glow(b, src, ox, oy, t, c, flames) { b.tint(src, ox - 1, oy, c[2]); b.tint(src, ox + 1, oy, c[2]); b.tint(src, ox, oy - 1, c[0]); b.tint(src, ox, oy + 1, c[2]);
    if (!flames) return; var W = src.w, H = src.h, step = W > H ? 5 : 3;
    for (var x = 0; x < W; x += step) for (var y = 0; y < H; y++) { if (!src.d[y * W + x]) continue; var h = 3 + Math.round(4 * Math.abs(Math.sin(t * 6 + x * 0.7))); b.rect(ox + x, oy + y - h - 1, 2, h, c[0]); b.rect(ox + x, oy + y - Math.max(2, h - 2) - 1, 2, Math.max(1, h - 4), c[1]); break; } }
  /* ---- small item icons (typed rows, from econ2 art.js), each with the outline ---- */
  var ROWS = {
    hammer: ['..dddddddd..', '.dsssssssdd.', '.dssssssssd.', '.dddddddddd.', '.....tt.....', '.....tt.....', '.....tt.....', '.....tt.....', '.....tt.....', '.....TT.....'],
    sure: ['..bbbbbbbb..', '.blllllllbb.', '.bllllllllb.', '.bbbbbbbbbb.', '.....ww.....', '.....ww.....', '.....ww.....', '.....ww.....', '.....ww.....', '.....gg.....'],
    bpearl: ['...xxxx...', '.xxxxxxxx.', '.xvvxxxxx.', 'xvwvxxxxxx', 'xxvxxxxxxx', 'xxxxxxxxxx', 'xxxxxxxPxx', '.xxxxxPPx.', '.xxxxxxxx.', '...xxxx...'],
    heart: ['..rr....rr..', '.rrrr..rrrr.', 'rrhrrrrrrrrr', 'rhhrrrrrrrrr', 'rrrrrrrrrrrr', 'rrrrrrrrrrRr', '.rrrrrrrrRr.', '..rrrrrrRr..', '...rrrrRr...', '....rrrr....', '.....rr.....'],
    iron: ['...ssssssss.', '..swwwwwwwsd', '.sssssssssdd', 'ssssssssssdd', 'dddddddddddd', 'dddddddddddd'],
    coin: ['..gggggg..', '.ggyggggg.', 'ggyggoogg.', 'gggoggoggg', 'ggggggoggg', 'gggooooogg', '.ggggggggo', '..ggggggo.', '...oooo...'],
    flame: ['....a....', '...aa....', '...aaa.a.', '..aagaaa.', '.aaggaaa.', '.aagyygaa', '.agyyygaa', '..agyyga.', '...aaaa..'] };
  var PAL = { d: '#7A8699', s: '#C8D0DC', t: '#9A6430', T: '#5A3818', b: '#1E7AC8', l: '#5CD8FF', w: '#E8F4FF', g: '#FFD23C', x: '#2A2240', v: '#6A5A98', P: '#14101E', r: '#FF2E63', R: '#A01838', h: '#FFC8D6', y: '#FFF3B0', o: '#B8741A', a: '#FF8A3C' };
  var IC = {};
  function icon(name) { return IC[name] || (IC[name] = sprite(ROWS[name], PAL)); }
  /* an icon as a <canvas> at 2x (for the HTML rows) */
  function iconCanvas(name) { var s = icon(name), c = document.createElement('canvas'); toCanvas(s, c); c.style.width = s.w * 2 + 'px'; c.style.height = s.h * 2 + 'px'; c.style.imageRendering = 'pixelated'; c.className = 'fi'; return c; }
  window.FART = { OUT: OUT, Spr: Spr, col: col, shade: shade, clamp: clamp, seg: seg, eo: eo, ei: ei, lerp: lerp, rnd: rnd, rot: rot, fromCanvas: fromCanvas, scaleSpr: scaleSpr, turnRight: turnRight, trim: trim, toCanvas: toCanvas, sprite: sprite,
    room: room, anvil: anvil, hammer: hammer, sparks: sparks, steam: steam, ghost: ghost, burst: burst, glow: glow, icon: icon, iconCanvas: iconCanvas };
})();
