/* REVEALKIT util (D2). Small maths, seeded randomness, colours, pixel drawing helpers and a canvas POOL.
   window.RK = { U: {...} }  every module hangs itself on RK (RK.CAM, RK.IMPACT, ...). No per-frame allocation of canvases. */
(function () {
  'use strict';
  var RK = window.RK = window.RK || {};
  var R = Math.round, PI2 = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function u01(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eb(u, k) { u = clamp(u, 0, 1); k = k || 1.7; var c = k + 1; return 1 + c * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); }
  function sm(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  /* a bounce landing: 0 -> 1 with one small hop */
  function bounce(u) { u = clamp(u, 0, 1); if (u < 0.6) return eo(u / 0.6); var v = (u - 0.6) / 0.4; return 1 - Math.sin(v * Math.PI) * 0.08; }
  function hash(a, b) { var h = ((a | 0) * 374761393 + (b | 0) * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function hashf(a, b) { return hash(R(a * 1000), R(b * 1000)); }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hex2(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(h, a) { var c = hex2(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(h1, h2, u) { var a = hex2(h1), b = hex2(h2), o = '#'; for (var i = 0; i < 3; i++) { var v = R(lerp(a[i], b[i], clamp(u, 0, 1))); o += (v < 16 ? '0' : '') + v.toString(16); } return o; }
  /* stepped mix: 3 hard steps (the pixel way, no smooth fades) */
  function step3(u) { return u <= 0 ? 0 : u < 0.34 ? 0.33 : u < 0.67 ? 0.66 : 1; }
  function snap(v, g) { g = g || 2; return R(v / g) * g; }

  /* the CANVAS POOL: named, sized, reused every frame (never created per frame) */
  var POOL = {};
  function canvas(name, w, h) { var c = POOL[name]; if (!c || c.width !== w || c.height !== h) { c = POOL[name] = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; } return c; }
  /* a baked (one-off) canvas: for sprites made once at load */
  function bake(w, h, fn) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); var g = c.getContext('2d'); g.imageSmoothingEnabled = false; if (fn) fn(g, c); return c; }

  /* pixel drawing on a 2-screen-px grid (one art px = 2 screen px) */
  function rect(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(R(x), R(y), R(w), R(h)); }
  function prect(g, x, y, w, h, col, k) { k = k || 2; g.fillStyle = col; g.fillRect(snap(x, k), snap(y, k), Math.max(k, snap(w, k)), Math.max(k, snap(h, k))); }
  /* a filled pixel disc/ellipse made of k-px blocks */
  function pdisc(g, cx, cy, r, col, k, sy) { k = k || 2; sy = sy || 1; if (r <= 0) return; g.fillStyle = col; var rr = r / k, ry = rr * sy;
    for (var j = -Math.ceil(ry); j <= Math.ceil(ry); j++) { var w = Math.sqrt(Math.max(0, 1 - (j / ry) * (j / ry))) * rr; if (w <= 0) continue; var x0 = R(cx / k - w), x1 = R(cx / k + w); g.fillRect(x0 * k, R(cy / k + j) * k, Math.max(1, x1 - x0) * k, k); } }
  /* a pixel ring (stroke) of width w */
  function pring(g, cx, cy, r, w, col, k, sy) { k = k || 2; sy = sy || 1; g.fillStyle = col; var n = Math.max(24, R(r * 1.2)); for (var i = 0; i < n; i++) { var a = i / n * PI2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * sy; g.fillRect(snap(x - w / 2, k), snap(y - w / 2, k), Math.max(k, snap(w, k)), Math.max(k, snap(w, k))); } }
  /* a pixel line of block size w */
  function pline(g, x0, y0, x1, y1, w, col, k) { k = k || 2; g.fillStyle = col; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / Math.max(1, w * 0.6))); for (var i = 0; i <= n; i++) g.fillRect(snap(lerp(x0, x1, i / n) - w / 2, k), snap(lerp(y0, y1, i / n) - w / 2, k), Math.max(k, snap(w, k)), Math.max(k, snap(w, k))); }
  function ppath(g, pts, w, col, k) { for (var i = 1; i < pts.length; i++) pline(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, col, k); }
  /* a filled wedge (for sunbursts and rays): from (cx,cy), angle a, half-width h (radians), radius r0..r1 */
  function wedge(g, cx, cy, a, h, r0, r1, col) { g.fillStyle = col; g.beginPath(); g.moveTo(cx + Math.cos(a - h) * r0, cy + Math.sin(a - h) * r0); g.lineTo(cx + Math.cos(a - h) * r1, cy + Math.sin(a - h) * r1); g.lineTo(cx + Math.cos(a + h) * r1, cy + Math.sin(a + h) * r1); g.lineTo(cx + Math.cos(a + h) * r0, cy + Math.sin(a + h) * r0); g.closePath(); g.fill(); }
  /* a silhouette copy of a sprite in one colour (cached by key) */
  var SIL = {};
  function sil(img, col, key) { var k = (key || img.__id || (img.__id = 's' + Math.random())) + '|' + col; if (SIL[k]) return SIL[k]; var c = bake(img.width, img.height, function (g) { g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, img.width, img.height); }); return (SIL[k] = c); }
  /* an outline ring around a sprite (k px thick, at the sprite's own pixel scale s) */
  function outline(g, img, x, y, s, col, a, key, th) { var sl = sil(img, col, key); g.save(); g.globalAlpha = a; th = th || 1; var D = [[-1, 0], [1, 0], [0, -1], [0, 1]]; for (var r = 1; r <= th; r++) for (var i = 0; i < 4; i++) g.drawImage(sl, R(x + D[i][0] * s * r), R(y + D[i][1] * s * r), img.width * s, img.height * s); g.restore(); }

  /* the woodblock version of a sprite (sheet): 3 print colours by brightness, baked once per key (read-back only at bake, on a willReadFrequently canvas) */
  var WB = {};
  RK.woodOf = function (img, key) { if (WB[key]) return WB[key]; var c = document.createElement('canvas'); c.width = img.width; c.height = img.height; var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); var id = g.getImageData(0, 0, c.width, c.height), d = id.data;
    for (var i = 0; i < d.length; i += 4) { if (d[i + 3] < 100) { d[i + 3] = 0; continue; } var l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255, col = l < 0.3 ? [18, 10, 12] : l < 0.62 ? [179, 18, 46] : [237, 227, 204]; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
    g.putImageData(id, 0, 0); var out = document.createElement('canvas'); out.width = c.width; out.height = c.height; out.getContext('2d').drawImage(c, 0, 0); return (WB[key] = out); };
  RK.U = { R: R, PI2: PI2, clamp: clamp, lerp: lerp, u01: u01, eo: eo, ei: ei, eio: eio, eb: eb, sm: sm, bounce: bounce, hash: hash, hashf: hashf, rng: rng,
    hex2: hex2, rgba: rgba, mix: mix, step3: step3, snap: snap, canvas: canvas, bake: bake, rect: rect, prect: prect, pdisc: pdisc, pring: pring, pline: pline, ppath: ppath, wedge: wedge, sil: sil, outline: outline };
  /* the fixed rarity colours (ART-DIRECTION rule 3) */
  RK.TIERS = [
    { n: 'COMMON', c: '#C8D0DC', d: '#3A4660', l: '#FFFFFF' }, { n: 'UNCOMMON', c: '#5CE06A', d: '#1E6A34', l: '#C8FFB8' },
    { n: 'RARE', c: '#4AA0FF', d: '#1E3E7A', l: '#C8E4FF' }, { n: 'EPIC', c: '#B060FF', d: '#3A1670', l: '#E8CCFF' },
    { n: 'LEGENDARY', c: '#FFD23C', d: '#8A4A08', l: '#FFF4B0' }, { n: 'MYTHICAL', c: '#FF2E63', d: '#6A0A26', l: '#FFC0CE' },
    { n: 'CALAMITY', c: '#19D3C5', d: '#0B1026', l: '#E8FFF9' }];
  RK.NAVY = '#0B1026'; RK.TEAL = '#19D3C5'; RK.FOAM = '#E8FFF9'; RK.INK = '#140C1C'; RK.CREAM = '#F4ECD8'; RK.BONE = '#EDE3CC'; RK.BLOOD = '#B3122E'; RK.WBLACK = '#120A0C';
})();
