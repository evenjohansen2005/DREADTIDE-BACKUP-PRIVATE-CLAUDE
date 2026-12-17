/* LOOP STORYBOARDS (brief 116, Opus 5.5 helper, 2026-12-16). STILLS ONLY, nothing is built into the fight.
   Three concepts told as 5-6 stills each on REAL frames of the boss fight (slice2/index.html?boss=1, shot with Playwright into raw/):
   THE HAUL (lead), SHADOW AUTO, THE ON-RIDE PHOTO. Every overlay is drawn on a 640 x 360 ART canvas and blitted at exactly 2x
   (1 art px = 2x2 screen px, the game's grid), with a 1-art-px dark outline (#0A1226); close-ups push the WHOLE scene (frame + overlay)
   by a whole factor. Things under the water are painted only on the frame's own sea pixels (a colour mask), so actors stay in front.
   Words are drawn at screen resolution: only the LUCK plate (number + the honest "1 in N" for the top chest) and the captions.
   window.LB = { ready, sheet(name) -> canvas, still(name, i) -> canvas 1280x720, hits, lint() -> { capstan, shadow } dataURLs, errors() } */
(function () {
  'use strict';
  var AW = 640, AH = 360, SW = 1280, SH = 720, R = Math.round;
  var ERR = []; window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  var INK = '#0A1226';
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function hx(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(h, a) { var c = hx(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function rect(G, x, y, w, h, c) { G.fillStyle = c; G.fillRect(R(x), R(y), R(w), R(h)); }
  function ell(G, x, y, rx, ry, c) { G.fillStyle = c; var n = Math.ceil(ry); for (var dy = -n; dy <= n; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q <= 0) continue; var hw = rx * Math.sqrt(q); if (hw < 0.5) continue; G.fillRect(R(x - hw), R(y + dy), R(x + hw) - R(x - hw), 1); } }
  function fillPoly(G, pts, c) { G.fillStyle = c; var y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    for (var y = Math.floor(y0); y < Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j]; if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) G.fillRect(xa, y, xb - xa, 1); } } }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  /* a 1-art-px outline around every opaque pixel of a sprite canvas (the game's rule: dark, hue-shifted, never #000) */
  function outline(c, ink) { var g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, o = new Uint8ClampedArray(d), K = hx(ink || INK);
    function op(x, y) { return x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0; }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = (y * w + x) * 4; if (d[i + 3]) continue; if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) { o[i] = K[0]; o[i + 1] = K[1]; o[i + 2] = K[2]; o[i + 3] = 255; } }
    im.data.set(o); g.putImageData(im, 0, 0); return c; }

  /* ------------------------------------------------ the real frames */
  var NAMES = ['wide1', 'kneel1-100', 'b-kneel2-clip700', 'kneel1-1000', 'kneel1-1600', 'mid2', 'kneel2-1600', 'fall-500', 'fall-2500', 'b-kneel1-0', 'b-kneel1-clip700', 'b-kneel2-0', 'b-kneel2-clip300', 'b-kneel2-clip1200'];
  var IMG = {}, ART = {}, META = {}, SEA = {}, me = null;
  function load(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { ERR.push('missing ' + src); res(null); }; i.src = src; }); }
  function artOf(n) { if (ART[n]) return ART[n]; var c = cv(AW, AH), g = c.getContext('2d'); g.drawImage(IMG[n + '-c'], 0, 0, SW, SH, 0, 0, AW, AH); return (ART[n] = c); }   // nearest: exact for the 2-px grid
  /* the sea mask: colours that make up >1.5% of an empty patch of sea (x 440-540, y 318-392); a pixel of those colours is open water */
  function seaMask(n) { if (SEA[n]) return SEA[n]; var c = cv(SW, SH), g = c.getContext('2d'); g.drawImage(IMG[n], 0, 0); var d = g.getImageData(0, 0, SW, SH).data, cnt = {}, tot = 0, x, y;
    for (y = 318; y < 392; y++) for (x = 440; x < 540; x++) { var i = (y * SW + x) * 4, k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; cnt[k] = (cnt[k] || 0) + 1; tot++; }
    var cols = Object.keys(cnt).filter(function (k) { return cnt[k] > tot * 0.015; }).map(function (k) { k = +k; return [(k >> 16) & 255, (k >> 8) & 255, k & 255]; });
    var m = new Uint8Array(SW * SH); for (y = 290; y < 400; y++) for (x = 0; x < 600; x++) { var j = (y * SW + x) * 4; for (var q = 0; q < cols.length; q++) { var C = cols[q]; if (Math.abs(d[j] - C[0]) + Math.abs(d[j + 1] - C[1]) + Math.abs(d[j + 2] - C[2]) < 14) { m[y * SW + x] = 1; break; } } }
    return (SEA[n] = m); }
  /* blit an art layer at 2x; masked: only on the frame's sea pixels */
  function blit2(V, layer, mask) { if (!mask) { V.drawImage(layer, 0, 0, AW, AH, 0, 0, SW, SH); return; }
    var big = cv(SW, SH), bg = big.getContext('2d'); bg.drawImage(layer, 0, 0, AW, AH, 0, 0, SW, SH); var im = bg.getImageData(0, 0, SW, SH), d = im.data;
    for (var i = 0; i < SW * SH; i++) if (!mask[i]) d[i * 4 + 3] = 0; bg.putImageData(im, 0, 0); V.drawImage(big, 0, 0); }

  /* ------------------------------------------------ words (screen px) */
  function word(V, s, x, y, size, fill, o) { o = o || {}; V.save(); V.font = size + 'px "Jersey 25"'; V.textAlign = o.align || 'center'; V.textBaseline = 'alphabetic'; V.lineJoin = 'round';
    V.strokeStyle = o.ink || INK; V.lineWidth = o.lw || 8; V.strokeText(s, x, y + 3); V.strokeText(s, x, y); V.fillStyle = fill; V.fillText(s, x, y); V.restore(); }

  /* ================================================ THE HAUL: capstan, chain, block, plate, the glow under the water */
  var WOOD = { k: '#2A160C', d: '#4E2C16', m: '#76461F', l: '#A0662E', h: '#D29A5A' }, IRON = { d: '#2C2F38', m: '#5A606C', l: '#8E96A2', h: '#C4CAD2' };
  var CAP = { x: 30, base: 224 }, BLOCK = [245, 89], ENTRY = [247, 180], PLATE = { x: 2, y: 128, w: 126, h: 48 };
  var LUCK = [1, 2, 3, 5, 12, 20, 30], KRAKEN_BASE = 1000;   // notch n (1..7) -> LUCK x; the Kraken's chest is 1 in 1,000 at x1 (tools/chain-sim.py tier table, via the lead)
  function oneIn(m) { var n = R(KRAKEN_BASE / m); return n >= 1000 ? n.toLocaleString('en-US') : String(n); }
  function capstanSprite(notch) {   // its own canvas (for pixlint too): board + post + capstan, outlined
    var c = cv(140, 110), g = c.getContext('2d'), ox = 0, oy = 120;   // sprite y = art y - 120
    /* the board (the LUCK plate): two planks, nails */
    rect(g, PLATE.x, PLATE.y - oy, PLATE.w, PLATE.h, WOOD.d); rect(g, PLATE.x + 1, PLATE.y - oy + 1, PLATE.w - 2, 22, WOOD.m); rect(g, PLATE.x + 1, PLATE.y - oy + 25, PLATE.w - 2, 22, WOOD.m);
    rect(g, PLATE.x + 1, PLATE.y - oy + 1, PLATE.w - 2, 2, WOOD.l); rect(g, PLATE.x + 1, PLATE.y - oy + 25, PLATE.w - 2, 2, WOOD.l);
    [[4, 3], [PLATE.w - 6, 3], [4, PLATE.h - 5], [PLATE.w - 6, PLATE.h - 5]].forEach(function (p) { rect(g, PLATE.x + p[0], PLATE.y - oy + p[1], 2, 2, IRON.l); });
    /* the post from the capstan head up to the board */
    rect(g, 27, 176 - oy, 6, 16, WOOD.d); rect(g, 28, 176 - oy, 3, 16, WOOD.m);
    /* plinth with ratchet teeth (the pawl clicks one tooth per notch) */
    rect(g, 8, 216 - oy, 46, 8, WOOD.d); rect(g, 9, 216 - oy, 44, 2, WOOD.l); for (var t = 0; t < 7; t++) rect(g, 11 + t * 6, 220 - oy, 3, 3, t < notch ? IRON.h : IRON.d);
    /* the drum (waisted), iron bands, the chain wound on it */
    fillPoly(g, [[14, 196 - oy], [48, 196 - oy], [44, 206 - oy], [48, 216 - oy], [14, 216 - oy], [18, 206 - oy]], WOOD.m);
    rect(g, 18, 197 - oy, 4, 18, WOOD.l); rect(g, 40, 197 - oy, 5, 18, WOOD.d);
    rect(g, 14, 198 - oy, 34, 3, IRON.m); rect(g, 14, 211 - oy, 34, 3, IRON.m); rect(g, 14, 198 - oy, 34, 1, IRON.l); rect(g, 14, 211 - oy, 34, 1, IRON.l);
    for (var r = 0; r < 2; r++) for (var k = 0; k < 5; k++) { var lx = 19 + k * 5 + (r ? 2 : 0), ly = 202 + r * 4 - oy; rect(g, lx, ly, 4, 3, IRON.d); rect(g, lx + 1, ly, 2, 1, IRON.h); }
    /* the head and the bars: they turn one notch per hit (side view: long bars, or a bar end toward us) */
    rect(g, 10, 190 - oy, 42, 6, WOOD.d); rect(g, 11, 190 - oy, 40, 2, WOOD.l);
    if (notch % 2) { rect(g, 0, 191 - oy, 62, 3, WOOD.l); rect(g, 0, 191 - oy, 62, 1, WOOD.h); }
    else { rect(g, 4, 191 - oy, 54, 3, WOOD.m); rect(g, 27, 187 - oy, 6, 4, WOOD.l); rect(g, 28, 187 - oy, 3, 1, WOOD.h); }
    return outline(c); }
  /* the chain: links stamped along a path, 3 art px thick (no thin lines), alternating open ring / side-on bar */
  function chain(G, pts, taut, cut) { var L = [], i; for (i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
      for (var k = 0; k < n; k++) { var u = k / n, sag = taut ? 0 : Math.sin(Math.PI * u) * 5; L.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag]); } }
    var c = cv(AW, AH), g = c.getContext('2d');
    L.forEach(function (p, j) { if (cut && p[1] > cut) return; var x = R(p[0]) - 2, y = R(p[1]) - 1; if (j % 2) { rect(g, x, y, 5, 3, IRON.m); rect(g, x + 1, y + 1, 3, 1, IRON.d); rect(g, x, y, 3, 1, IRON.h); } else { rect(g, x + 1, y, 3, 3, IRON.l); rect(g, x + 1, y, 1, 1, IRON.h); } });
    G.drawImage(outline(c), 0, 0); }
  function block(G, x, y) { var c = cv(AW, AH), g = c.getContext('2d'); rect(g, x - 5, y - 7, 10, 12, WOOD.m); rect(g, x - 4, y - 6, 3, 10, WOOD.l); rect(g, x - 2, y - 3, 4, 4, IRON.l); rect(g, x - 1, y - 11, 3, 4, IRON.m); G.drawImage(outline(c), 0, 0); }
  /* the glow under the water: flat rings (soft light cut to 4 flat rings), a chest silhouette that sharpens as it rises (depth 0..4) */
  var GLOW = ['#4A3858', '#7A5C74', '#B08A86', '#E8C8A0', '#FFF0D2'];   // neutral warm light (no rarity colour: the type is still hidden)
  function underwater(G, depth, bulge) { var cx = ENTRY[0], cy = ENTRY[1] + 6 - depth, w = 24 + depth * 4, h = 12 + depth * 2, k;
    /* the halo: 3 flat rings, wider and brighter as it rises */
    for (k = 0; k < 2; k++) ell(G, cx, cy, w * (1.3 - k * 0.2) + 6, h * (1.0 - k * 0.2) + 2, GLOW[k + (depth >= 3 ? 1 : 0)]);
    /* the chest-shaped light: a box and a dome lid, nothing else (no material, no lock, no colour of a type) */
    var body = depth >= 1 ? GLOW[4] : GLOW[3], edge = depth >= 2 ? GLOW[4] : GLOW[3], top = cy - h / 2, lidH = R(h * 0.4);
    ell(G, cx, top + lidH, w / 2 + 1, lidH + 1, '#2E2240'); rect(G, cx - w / 2 - 1, top + lidH, w + 2, h - lidH + 1, '#2E2240');   // a dark rim makes the light read as a CHEST shape
    ell(G, cx, top + lidH, w / 2, lidH, body); rect(G, cx - w / 2, top + lidH, w, h - lidH, body);
    { rect(G, cx - w / 2, top + lidH, w, 1, GLOW[2]); rect(G, cx - w / 2 + 3, top + 2, 2, h - 2, GLOW[3]); rect(G, cx + w / 2 - 5, top + 2, 2, h - 2, GLOW[3]); }   // the lid seam and two bands show as it nears the surface
    if (depth >= 3) rect(G, cx - w / 2 - 1, top + lidH - 1, w + 2, 1, edge);
    if (bulge) { var by = ENTRY[1] - 8 - bulge * 2; ell(G, cx, by + 7, w * 0.8 + 6, 3 + bulge * 2, '#8E7484'); ell(G, cx, by + 6, w * 0.6, 2 + bulge, '#B8A0B0'); rect(G, cx - w * 0.6, by + 2, w * 1.2, 2, '#E8E0F0');
      for (var f = 0; f < 10; f++) rect(G, cx - w + hash(f, 3) * w * 2, by + hash(f, 4) * 3, 3, 2, '#E8E0F0'); }
    for (var q = 0; q < depth; q++) { var rr = w + 10 + q * 6; rect(G, cx - rr, ENTRY[1] - 6 + q * 2, 6, 2, '#8E7484'); rect(G, cx + rr - 6, ENTRY[1] - 6 + q * 2, 6, 2, '#8E7484'); } }
  function plateText(V, mult, pop, jump) { var cx = (PLATE.x + PLATE.w / 2) * 2, s = pop ? 1.15 : 1;
    word(V, 'LUCK x' + mult, cx, 306, R(44 * s), jump ? '#FFB43C' : '#F4ECD8', { lw: 9 });
    word(V, "KRAKEN'S 1 in " + oneIn(mult), cx, 342, 28, '#C8D0DC', { lw: 7 }); }
  /* one HAUL still on a real frame. o: { n: frame, notch, depth, bulge, taut, pop, jump, haul } */
  function haulStill(o) { var S = cv(SW, SH), V = S.getContext('2d'); V.drawImage(IMG[o.n], 0, 0);
    var mult = LUCK[o.notch - 1];
    if (!o.haul) { var w = cv(AW, AH), wg = w.getContext('2d'); underwater(wg, o.depth, o.bulge); chain(wg, [BLOCK, [ENTRY[0], ENTRY[1] + 6]], true); blit2(V, w, seaMask(o.n)); }
    var A = cv(AW, AH), X = A.getContext('2d');
    var drum = [44, 198]; chain(X, [drum, BLOCK], o.taut); block(X, BLOCK[0], BLOCK[1]);
    if (!o.haul) chain(X, [[BLOCK[0], BLOCK[1] + 5], [ENTRY[0], ENTRY[1] - 3]], true);
    X.drawImage(capstanSprite(o.notch), 0, 120);
    if (o.haul) haulChest(X, o);
    if (o.jump) jumpBurst(X);
    if (o.notchFx) notchFx(X);
    blit2(V, A);
    if (o.jump) impactTint(V);
    plateText(V, mult, o.pop, o.jump);
    return S; }
  function notchFx(X) { [[0, -6], [62, -6], [-2, 2], [64, 2]].forEach(function (p, i) { rect(X, p[0], 190 + p[1], 3, 3, i % 2 ? WOOD.h : IRON.h); }); rect(X, 52, 218, 4, 4, '#FFF0D2'); }   // the pawl clicks: chips off the bar ends, a spark at the tooth
  /* the JUMP: a ring of foam bursts off the chain at the water (filled blocks, 3 px), sparks up the chain */
  function jumpBurst(X) { var cx = ENTRY[0], cy = ENTRY[1] - 4; for (var i = 0; i < 28; i++) { var a = i / 28 * Math.PI * 2, r = 26 + (i % 3) * 3; rect(X, cx + Math.cos(a) * r - 1, cy + Math.sin(a) * r * 0.4 - 1, i % 2 ? 4 : 3, 3, i % 3 ? '#E8E0F0' : '#FFF0D2'); }
    for (var j = 0; j < 9; j++) { var y = BLOCK[1] + 12 + j * 9; rect(X, ENTRY[0] + (j % 2 ? 4 : -7), y, 3, 3, '#FFB43C'); } }
  function impactTint(V) {   // one COLOURED impact frame (never white): the scene goes deep orange, the plate and the chain stay lit
    V.save(); V.globalCompositeOperation = 'multiply'; V.fillStyle = 'rgba(255,120,40,0.55)'; V.fillRect(0, 0, SW, SH); V.restore();
    V.save(); V.fillStyle = 'rgba(255,138,58,0.16)'; [[0, 0, SW, 24], [0, SH - 24, SW, 24], [0, 0, 24, SH], [SW - 24, 0, 24, SH]].forEach(function (r) { V.fillRect(r[0], r[1], r[2], r[3]); }); V.restore(); }
  /* the chest: a CHESTBIG neutral chest (tarred wood, iron chain bands and chains, a plain padlock: no type, no rarity colour) */
  var NEUTRAL = { w: 12, h: 6, shape: 0, lidR: 3, lid: 1, mat: 1, lidMat: 1, bandN: 2, band: 3, bandMat: 3, corner: 1, lock: 0, lockS: 4, o1: 8, o2: 0, o3: 0, aura: 0, auraCol: 0, hue: 4, val: 2, handle: 2 }, CH = null;
  function chestArt() { if (CH) return CH; var b = CHESTBIG.bake(NEUTRAL); CH = { b: b, w: b.bbox.x1 - b.bbox.x0 + 1, h: b.bbox.y1 - b.bbox.y0 + 1 }; return CH; }
  function drawChest(X, cx, footY) { var c = chestArt(), b = c.b; X.drawImage(b.cv, b.bbox.x0, b.bbox.y0, c.w, c.h, R(cx - c.w / 2), R(footY - c.h), c.w, c.h); return c; }
  function haulChest(X, o) { var c = chestArt(), cx = ENTRY[0] - 34, foot = 158;   // swung in toward the rail, clear of the water
    chain(X, [[BLOCK[0], BLOCK[1] + 5], [cx, foot - c.h - 2]], true); [[GLOW[1], 1], [GLOW[2], 0.8], [GLOW[3], 0.62]].forEach(function (t) { ell(X, cx, foot - c.h / 2, c.w * 0.68 * t[1] + 6, c.h * 0.62 * t[1] + 4, t[0]); }); drawChest(X, cx, foot);
    for (var i = 0; i < 16; i++) rect(X, cx - c.w / 2 + 4 + hash(i, 7) * (c.w - 8), foot + 3 + hash(i, 8) * 24, 2, 3 + (i % 3), i % 3 ? '#8E96C8' : '#E8E0F0');   // water pouring off it
    for (var j = 0; j < 14; j++) rect(X, ENTRY[0] - 22 + hash(j, 9) * 44, ENTRY[1] - 6 - hash(j, 10) * 10, 3, 3, '#E8E0F0'); }   // the splash it left
  /* THE SLAM close-up: the chest on the deck, the chain fallen in a heap, light under the lid in the ROLLED tier colour (here EPIC), whole scene x4 */
  function slamStill(n) { var A = cv(AW, AH), X = A.getContext('2d'); X.drawImage(artOf(n), 0, 0); var cx = 272, foot = 252, c = chestArt();
    ell(X, cx, foot + 1, c.w * 0.62, 4, '#3A2418');
    var heap = cv(AW, AH), hg = heap.getContext('2d'); for (var i = 0; i < 26; i++) { var x = cx + c.w / 2 + 2 + (i % 7) * 4, y = foot - 2 - Math.floor(i / 7) * 3 + (i % 2); rect(hg, x, y, i % 2 ? 5 : 3, 3, i % 2 ? IRON.m : IRON.l); }
    for (var k = 0; k < 8; k++) rect(hg, cx - c.w / 2 - 4 - k * 5, foot - 2 + (k % 2), k % 2 ? 5 : 3, 3, k % 2 ? IRON.m : IRON.l); X.drawImage(outline(heap), 0, 0);
    drawChest(X, cx, foot);
    /* the TELL: the lid lifts a crack and light in the ROLLED tier's colour (EPIC #B060FF here) spills out of the seam: a band + 3-px shafts + a pool on the deck */
    var seam = foot - c.h + R(c.h * 0.36), L = cv(AW, AH), lg = L.getContext('2d');
    rect(lg, cx - c.w / 2 + 8, seam, c.w - 16, 3, '#D8B0FF'); rect(lg, cx - c.w / 2 + 6, seam + 3, c.w - 12, 1, '#B060FF');
    [[-30, 18, -10], [-16, 26, -5], [-4, 32, -1], [8, 30, 3], [20, 24, 6], [32, 16, 10]].forEach(function (r) { var x = cx + r[0], t = seam - r[1];   // a fan of filled shafts (>= 3 px), wider at the top
      fillPoly(lg, [[x - 1, seam], [x + 2, seam], [x + 2 + r[2] * 0.6 + 2, t], [x - 1 + r[2] * 0.6 - 2, t]], '#B060FF'); fillPoly(lg, [[x, seam], [x + 1, seam], [x + 1 + r[2] * 0.6, t + 4], [x + r[2] * 0.6, t + 4]], '#D8B0FF'); });
    ell(lg, cx, foot + 2, c.w * 0.55, 3, '#6A3AA0'); X.drawImage(L, 0, 0);
    var S = cv(SW, SH), V = S.getContext('2d'), x0 = cx - 160, y0 = foot - 130; V.drawImage(A, x0, y0, 320, 180, 0, 0, SW, SH);   // 4 screen px per art px
    return S; }
  /* ================================================ SHADOW AUTO */
  var TEAL = '#3FD0C4', TEALD = '#1A7E86';
  function shadowSprite(anim, tick, fade, part) {   // the captain's silhouette as a faint teal outline: dark rim, teal line, a near-empty inside
    var c = cv(200, 150), g = c.getContext('2d'); PEOPLE.draw(g, me, 100, 140, { size: 'stage', anim: anim, tick: tick || 0, noWeapon: true });
    var d = g.getImageData(0, 0, 200, 150), s = d.data, o = cv(200, 150), og = o.getContext('2d'), od = og.createImageData(200, 150), q = od.data, T = hx(TEAL), TD = hx(TEALD);
    function op(x, y) { return x >= 0 && y >= 0 && x < 200 && y < 150 && s[(y * 200 + x) * 4 + 3] > 80; }
    for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) { if (!op(x, y)) continue; var i = (y * 200 + x) * 4, edge = !op(x - 1, y) || !op(x + 1, y) || !op(x, y - 1) || !op(x, y + 1);
      if (fade && (x + y) % 2) continue;
      if (edge && part !== 'fill') { q[i] = T[0]; q[i + 1] = T[1]; q[i + 2] = T[2]; q[i + 3] = 255; } else if (!edge && !fade && part !== 'edge') { q[i] = TD[0]; q[i + 1] = TD[1]; q[i + 2] = TD[2]; q[i + 3] = 255; } }
    og.putImageData(od, 0, 0); return part === 'fill' ? o : outline(o); }
  var CARDX = [308, 550, 792, 1034], CARDY = 520, CARDW = 224, CARDH = 117;
  function tealMark(X, i, big) {   // a small teal corner mark on the card frame (learned): bottom-right corner, art px
    var x = (CARDX[i] + CARDW) / 2 - 1, y = (CARDY + CARDH) / 2 - 1, s = big ? 14 : 12, c = cv(AW, AH), g = c.getContext('2d');
    fillPoly(g, [[x, y - s], [x, y], [x - s, y]], TEAL); fillPoly(g, [[x - 1, y - s + 3], [x - 1, y - 1], [x - s + 3, y - 1]], '#9AF4EA'); rect(g, x - 3, y - 3, 2, 2, '#E8FFF9');
    if (big) [[x - s - 6, y - 4], [x - 4, y - s - 6], [x - s - 3, y - s - 3]].forEach(function (p) { rect(g, p[0], p[1], 3, 3, TEAL); });
    X.drawImage(outline(c), 0, 0); }
  function shadowStill(o) { var S = cv(SW, SH), V = S.getContext('2d'); V.drawImage(IMG[o.n], 0, 0); var A = cv(AW, AH), X = A.getContext('2d');
    (o.marks || []).forEach(function (i) { tealMark(X, i, o.bigMark); });
    blit2(V, A);
    if (o.shadow) { [['fill', 0.3], ['edge', 1]].forEach(function (pt) { var sp = shadowSprite(o.shadow.anim, o.shadow.tick, o.shadow.fade, pt[0]), L = cv(AW, AH), lg = L.getContext('2d'); lg.drawImage(sp, R(o.shadow.x - 100), R(o.shadow.feet - 140));
      V.save(); V.globalAlpha = o.shadow.alpha * pt[1]; blit2(V, L); V.restore(); }); }
    return S; }

  /* ================================================ THE ON-RIDE PHOTO */
  var DUO = ['#1A1430', '#5A3A48', '#B8805C', '#F2D8A8'];   // the photo's colours: a printed manga panel, ink to warm paper
  var ROPE = ['#7A4A18', '#C88A34', '#E8B45A'], PLANK = ['#4E2C16', '#76461F', '#A0662E'];
  function lum(r, g, b) { return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }
  function duo(l) { return DUO[l < 0.16 ? 0 : l < 0.34 ? 1 : l < 0.58 ? 2 : 3]; }
  /* a slanted panel: content = a canvas whose pixels are art px (1 panel px = 1 art px: on the grid at any size), inked in the duotone,
     clipped to a parallelogram (the content is not sheared), framed in gold rope (landed in a window) or plain wood (did not) */
  function cropContent(n, crop, k) { var src = artOf(n), W = Math.floor(crop[2] / k), H = Math.floor(crop[3] / k), c = cv(W, H); c.getContext('2d').drawImage(src, crop[0], crop[1], W * k, H * k, 0, 0, W, H); return c; }   // nearest: every k-th art px
  function panel(X, content, x0, y0, sl, frame, keep) { var W = content.width, H = content.height, src = content.getContext('2d').getImageData(0, 0, W, H).data, b = W < 60 ? 2 : 3;
    var c = cv(W + sl + 2 * b + 2, H + 2 * b + 2), g = c.getContext('2d');
    for (var y = 0; y < H + 2 * b; y++) { var off = R(sl * (1 - y / (H + 2 * b))); for (var x = 0; x < W + 2 * b; x++) { var px = off + x + 1, py = y + 1, col;
      if (x < b || y < b || x >= W + b || y >= H + b) { var t = (x + y) % 4; col = frame === 'gold' ? (t < 2 ? ROPE[1] : t === 2 ? ROPE[2] : ROPE[0]) : ((x + y * 3) % 11 === 0 ? PLANK[0] : (y < b || y >= H + b) ? PLANK[2] : PLANK[1]); }
      else { var sx = Math.max(0, Math.min(W - 1, x - b + off - R(sl / 2))), i = ((y - b) * W + sx) * 4; col = src[i + 3] ? (keep ? '#' + [src[i], src[i + 1], src[i + 2]].map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('') : duo(lum(src[i], src[i + 1], src[i + 2]))) : DUO[3]; }
      rect(g, px, py, 1, 1, col); } }
    X.drawImage(outline(c), R(x0), R(y0)); return { w: c.width, h: c.height }; }
  /* a REDRAWN panel for the sail (C15's own advice: a pose, not a screenshot): the captain mid-move, an ink burst, paper behind */
  function poseContent(anim, tick, W, H, flip) {   // the captain's own bust portrait (people.js 'bust', 28 x 27 art px) cut in close, an ink burst behind
    var sp = cv(60, 60), sg = sp.getContext('2d'); PEOPLE.draw(sg, me, 16, 10, { size: 'bust' });
    var d = sg.getImageData(0, 0, 60, 60).data, x0 = 60, y0 = 60, x1 = 0; for (var i = 0; i < d.length; i += 4) if (d[i + 3]) { var x = (i / 4) % 60, y = Math.floor(i / 240); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
    var c = cv(W, H), g = c.getContext('2d'); rect(g, 0, 0, W, H, DUO[3]);
    var bx = flip ? 4 : W - 5, by = 5; for (var r = 0; r < 12; r++) { var a = r / 12 * Math.PI * 2, L = r % 2 ? 10 : 16; fillPoly(g, [[bx, by], [bx + Math.cos(a - 0.13) * L, by + Math.sin(a - 0.13) * L], [bx + Math.cos(a + 0.13) * L, by + Math.sin(a + 0.13) * L]], DUO[2]); }
    if (anim === 'cast') for (var k = 0; k < 4; k++) rect(g, 0, 2 + k * 5, 5 + (k % 2) * 4, 2, DUO[2]);   // speed bars (filled, 2 art px)
    var hd = cv(W, H), hg = hd.getContext('2d'); if (flip) { hg.translate(W, 0); hg.scale(-1, 1); } hg.drawImage(sp, x0 + tick, y0 + 4, W, H, 0, 0, W, H); hg.setTransform(1, 0, 0, 1, 0, 0);
    var id = hg.getImageData(0, 0, W, H), q = id.data;   // inked one tone darker so the face stays off the paper
    for (var j = 0; j < q.length; j += 4) if (q[j + 3]) { var dc = hx(duo(lum(q[j], q[j + 1], q[j + 2]) - 0.22)); q[j] = dc[0]; q[j + 1] = dc[1]; q[j + 2] = dc[2]; } hg.putImageData(id, 0, 0); g.drawImage(hd, 0, 0); return c; }
  function cameraBeat(V) {   // the flash-safe camera beat: a COLOURED frame (amber rings in from the edge), never white, never full screen
    [[40, 'rgba(255,120,40,0.5)'], [24, 'rgba(255,150,60,0.6)'], [10, 'rgba(255,180,90,0.75)']].forEach(function (r) { V.fillStyle = r[1]; V.fillRect(0, 0, SW, r[0]); V.fillRect(0, SH - r[0], SW, r[0]); V.fillRect(0, 0, r[0], SH); V.fillRect(SW - r[0], 0, r[0], SH); }); }
  /* the sail (our own, top left; art: x 0-170 at y 46 narrowing to 0 at y 116) wears the strip */
  var STRIP = [['burst', 1, 'gold', 2, 48, 0], ['burst', 2, 'gold', 34, 48, 1], ['plain', 1, 'wood', 66, 48, 0], ['cast', 1, 'gold', 2, 75, 1]];   // 3 gold (window hits), 1 plain wood (AUTO's photo)
  function sailStrip(X, upto) { STRIP.slice(0, upto).forEach(function (p) { panel(X, poseContent(p[0], p[1], 26, 20, p[5]), p[3], p[4], 3, p[2]); }); }
  function cardRope(X, i) { var x = CARDX[i] / 2 - 3, y = CARDY / 2 - 3, w = CARDW / 2 + 6, h = CARDH / 2 + 6, c = cv(AW, AH), g = c.getContext('2d'), col;
    for (var t = 0; t < w; t++) for (var e = 0; e < 3; e++) { col = ROPE[(t + e) % 4 < 2 ? 1 : (t + e) % 4 === 2 ? 2 : 0]; rect(g, x + t, y + e, 1, 1, col); rect(g, x + t, y + h - 3 + e, 1, 1, col); }
    for (t = 0; t < h; t++) for (e = 0; e < 3; e++) { col = ROPE[(t + e) % 4 < 2 ? 1 : (t + e) % 4 === 2 ? 2 : 0]; rect(g, x + e, y + t, 1, 1, col); rect(g, x + w - 3 + e, y + t, 1, 1, col); }
    X.drawImage(outline(c), 0, 0); }
  /* the clip in the photo's colours: an ink-and-paper burst at the hit (filled 3-px shards, ink outline) */
  function duoBurst(X, cx, cy) { var c = cv(AW, AH), g = c.getContext('2d'); for (var r = 0; r < 14; r++) { var a = r / 14 * Math.PI * 2, L = r % 2 ? 22 : 34; fillPoly(g, [[cx + Math.cos(a) * 6, cy + Math.sin(a) * 6], [cx + Math.cos(a - 0.1) * L, cy + Math.sin(a - 0.1) * L], [cx + Math.cos(a + 0.1) * L, cy + Math.sin(a + 0.1) * L]], r % 2 ? DUO[2] : DUO[3]); }
    ell(g, cx, cy, 8, 8, DUO[3]); ell(g, cx, cy, 4, 4, DUO[2]); X.drawImage(outline(c, DUO[0]), 0, 0); }
  function recolourClip(V, box) {   // the card's clip fires in the photo's colours: the bright effect pixels in the hit box are re-inked in the duotone
    var im = V.getImageData(box[0], box[1], box[2], box[3]), d = im.data; for (var i = 0; i < d.length; i += 4) { var r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx > 170 && (mx - mn) / mx > 0.45) { var c = hx(duo(lum(r, g, b) + 0.25)); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } } V.putImageData(im, box[0], box[1]); }
  function photoStill(o) { var S = cv(SW, SH), V = S.getContext('2d');
    if (o.push) { var A0 = cv(AW, AH), X0 = A0.getContext('2d'); X0.drawImage(artOf(o.n), 0, 0); sailStrip(X0, 4); V.drawImage(A0, 0, 40, 160, 90, 0, 0, SW, SH); return S; }   // whole scene x4 = 8 screen px per art px
    V.drawImage(IMG[o.n], 0, 0); if (o.recolour) recolourClip(V, o.recolour);
    var A = cv(AW, AH), X = A.getContext('2d');
    if (o.big) { V.save(); V.fillStyle = 'rgba(10,8,20,0.45)'; V.fillRect(0, 92, SW, 418); V.restore(); panel(X, cropContent(o.n, [176, 140, 300, 104], 1), 150, 52, 14, 'gold'); }
    if (o.fly) { [[0.35, 252, 62, 70], [0.35, 262, 78, 54], [0.35, 250, 94, 64]].forEach(function (q) { var L = cv(AW, AH), lg = L.getContext('2d'); rect(lg, q[1], q[2], q[3], 3, DUO[3]); X.globalAlpha = q[0]; X.drawImage(L, 0, 0); X.globalAlpha = 1; });
      panel(X, cropContent('kneel1-1000', [176, 140, 300, 104], 2), 92, 52, 7, 'gold'); }
    if (o.strip) sailStrip(X, o.strip);
    if (o.rope !== undefined) cardRope(X, o.rope);
    if (o.burst) duoBurst(X, o.burst[0], o.burst[1]);
    blit2(V, A); if (o.big) cameraBeat(V);
    return S; }

  /* ================================================ the stills, in order */
  function ms(n) { return META[n] ? (R(META[n].t * 1000)).toLocaleString('en-US').replace(/,/g, ' ') + ' ms' : ''; }
  var BOARDS = {
    haul: { title: 'THE HAUL (lead): a boss fight pays into the chest you haul up', stills: [
      { n: 'wide1', f: function () { return haulStill({ n: 'wide1', notch: 1, depth: 0 }); }, cap: 'STAGE I wide: capstan behind the crew, chain over the rail, a neutral glow under the water, LUCK x1' },
      { n: 'kneel1-1000', f: function () { return haulStill({ n: 'kneel1-1000', notch: 2, depth: 1, taut: true, pop: true, notchFx: true }); }, cap: 'his BREAK kneel, a card lands: one notch, chain taut, glow up a step, x1 -> x2 pops 1.15x (hold 600 ms)' },
      { n: 'mid2', f: function () { return haulStill({ n: 'mid2', notch: 4, depth: 3, bulge: 1, taut: true }); }, cap: 'notches 3-4 (open-window hits after his blows): x3, then x5; the glow is near the surface, the water bulges' },
      { n: 'kneel2-1600', f: function () { return haulStill({ n: 'kneel2-1600', notch: 5, depth: 4, bulge: 2, taut: true, jump: true }); }, cap: 'THE JUMP: notch 5 lands in his kneel: not x6, x12; foam ring off the chain, one coloured (orange) impact frame' },
      { n: 'fall-500', f: function () { return haulStill({ n: 'fall-500', notch: 5, depth: 4, taut: true, haul: true }); }, cap: 'HE FALLS: the chain snaps taut, the chest is hauled clear (LUCK x12 still on the plate), swinging in over the rail' },
      { n: 'fall-2500', f: function () { return slamStill('fall-2500'); }, cap: 'THE SLAM (style A), whole scene x4: chain falls away, light under the lid = the rolled tier (EPIC here). The reveal continues as reveal v3' }] },
    shadow: { title: 'SHADOW AUTO: AUTO learns the timing you showed it once', stills: [
      { n: 'kneel1-100', f: function () { return shadowStill({ n: 'kneel1-100', shadow: { anim: 'windup', tick: 1, x: 160, feet: 248, alpha: 0.55 } }); }, cap: 'MANUAL: you tap KEEL into his kneel; a faint teal captain behind you does the same move half a beat later' },
      { n: 'kneel1-1600', f: function () { return shadowStill({ n: 'kneel1-1600', marks: [0], bigMark: true }); }, cap: 'the KEEL card frame gains a small teal corner mark (learned), held' },
      { n: 'b-kneel2-0', f: function () { return shadowStill({ n: 'b-kneel2-0', marks: [0], shadow: { anim: 'attack', tick: 2, x: 244, feet: 252, alpha: 0.6 } }); }, cap: 'NEXT FIGHT, AUTO on: at his kneel the shadow moves FIRST (half a beat early)...' },
      { n: 'b-kneel2-clip1200', f: function () { return shadowStill({ n: 'b-kneel2-clip1200', marks: [0], shadow: { anim: 'attack', tick: 3, x: 240, feet: 252, alpha: 0.35, fade: true } }); }, cap: '...then AUTO fires the same card into the window: the hit lands in the kneel, the shadow fades' },
      { n: 'b-kneel1-0', f: function () { return shadowStill({ n: 'b-kneel1-0', marks: [0, 2, 3], shadow: { anim: 'idle', tick: 0, x: 176, feet: 249, alpha: 0.4 } }); }, cap: 'wide, fights later: three cards carry the teal mark = your style, learned' }] },
    photo: { title: 'THE ON-RIDE PHOTO: your best hit is painted on the sail', stills: [
      { n: 'kneel1-1000', f: function () { return photoStill({ n: 'kneel1-1000', big: true }); }, cap: 'a card lands in his kneel: an amber camera frame (never white), the hit frozen as a slanted panel, gold rope = in a window' },
      { n: 'fall-500', f: function () { return photoStill({ n: 'fall-500', fly: true }); }, cap: 'HE FALLS: the panel flies to our sail to be painted on' },
      { n: 'b-kneel2-clip700', f: function () { return photoStill({ n: 'b-kneel2-clip700', rope: 0, strip: 1, recolour: [700, 160, 420, 330], burst: [430, 150] }); }, cap: 'NEXT FIGHT: KEEL wears the gold rope; its clip fires in the photo\'s ink-and-paper colours; panel 1 is on the sail' },
      { n: 'wide1', f: function () { return photoStill({ n: 'wide1', strip: 4 }); }, cap: 'after several bosses: the sail is a comic strip of 4 panels (3 gold = window hits, 1 plain wood = AUTO)' },
      { n: 'wide1', f: function () { return photoStill({ n: 'wide1', push: true }); }, cap: 'close-up of the sail strip (whole scene x4), held' }] }
  };
  var STILL = {};
  function still(name, i) { var k = name + i; if (!STILL[k]) { try { STILL[k] = BOARDS[name].stills[i].f(); } catch (e) { ERR.push(name + i + ': ' + e); STILL[k] = cv(SW, SH); } } return STILL[k]; }
  /* ------------------------------------------------ contact sheets: 2 columns of half-size stills + captions; THE HAUL adds the luck table */
  var HITS = {};
  function sheet(name) { var B = BOARDS[name], n = B.stills.length, cw = 640, ch = 360, gap = 16, capH = 54, top = 64, rows = Math.ceil(n / 2), tbl = name === 'haul' ? 170 : 0;
    var W = cw * 2 + gap * 3, H = top + rows * (ch + capH + gap) + tbl + gap, c = cv(W, H), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.fillStyle = '#0B0A14'; g.fillRect(0, 0, W, H);
    word(g, B.title, W / 2, 44, 36, '#F4ECD8', { lw: 7 }); HITS[name] = [];
    B.stills.forEach(function (s, i) { var x = gap + (i % 2) * (cw + gap), y = top + Math.floor(i / 2) * (ch + capH + gap); g.drawImage(still(name, i), x, y, cw, ch);
      g.strokeStyle = '#2A2640'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, cw + 2, ch + 2);
      var cap = (i + 1) + '.  ' + (name === 'haul' && i === 5 ? ms('fall-2500') : ms(s.n)) + '  ' + s.cap;
      g.font = '20px "Jersey 25"'; g.fillStyle = '#E8DCC0'; g.textAlign = 'left'; wrap(g, cap, x, y + ch + 22, cw, 21);
      HITS[name].push({ x: x, y: y, w: cw, h: ch, i: i, cap: cap }); });
    if (n % 2) { var x6 = gap * 2 + cw, y6 = top + (rows - 1) * (ch + capH + gap); g.font = '22px "Jersey 25"'; g.fillStyle = '#8A84A6'; g.textAlign = 'left';
      wrap(g, name === 'shadow' ? 'Real frames: run 1 (MANUAL, you tap KEEL into the kneel) and run 2 (AUTO on, "next fight"). The shadow is the captain\'s own silhouette as a teal outline; marks sit on the card frame. No words added.' :
        'Real frames from the same two runs. The big panel is the real hit frame, inked in the photo\'s duotone; the sail panels are REDRAWN (the captain\'s own bust portrait from people.js, inked the same way), 1 panel px = 1 art px.', x6 + 20, y6 + 40, cw - 40, 26); }
    if (tbl) { var ty = H - tbl - gap + 10; g.fillStyle = '#15122A'; g.fillRect(gap, ty, W - gap * 2, tbl - 10); g.font = '22px "Jersey 25"'; g.textAlign = 'center';
      var cols = ['notch'].concat(LUCK.map(function (m, i) { return String(i + 1); })), row2 = ['LUCK'].concat(LUCK.map(function (m) { return 'x' + m; })), row3 = ["KRAKEN'S 1 in"].concat(LUCK.map(function (m) { return oneIn(m); }));
      var cx0 = gap + 120, step = (W - gap * 2 - 160) / LUCK.length;
      [cols, row2, row3].forEach(function (r, ri) { r.forEach(function (v, ci) { g.fillStyle = ri === 1 && ci === 5 ? '#FFB43C' : ri === 0 ? '#8A84A6' : '#F4ECD8'; g.fillText(v, ci ? cx0 + step * (ci - 0.5) + 40 : gap + 90, ty + 30 + ri * 30); }); });
      g.textAlign = 'left'; g.fillStyle = '#C8C0A8'; g.fillText('ASSUMPTION: AUTO alone typically hauls about 3 notches (x3, 1 in 333); a timer reaches the x12 jump and beyond.', gap + 20, ty + 118); g.fillStyle = '#8A84A6'; g.fillText('Notch 1 = the boss appears. The Kraken\'s chest is 1 in 1,000 at x1; 1 in N = 1,000 / LUCK, rounded (never a percentage).', gap + 20, ty + 140); }
    return c; }
  function wrap(g, s, x, y, w, lh) { var words = s.split(' '), line = ''; words.forEach(function (wd) { var t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = t; }); if (line) g.fillText(line, x, y); }

  /* ------------------------------------------------ lint exports (pixlint): the capstan + chain + block + plate overlay, the shadow captain */
  function lint() { var a = cv(AW, AH), X = a.getContext('2d'); chain(X, [[44, 198], BLOCK], true); block(X, BLOCK[0], BLOCK[1]); chain(X, [[BLOCK[0], BLOCK[1] + 5], [ENTRY[0], ENTRY[1] - 3]], true); X.drawImage(capstanSprite(3), 0, 120);
    return { capstan: a.toDataURL(), shadow: shadowSprite('windup', 1).toDataURL(), chest: chestArt().b.cv.toDataURL() }; }

  var LB = window.LB = { ready: false, sheet: sheet, still: still, hits: HITS, lint: lint, errors: function () { return ERR.slice(); }, boards: BOARDS };
  var files = []; NAMES.forEach(function (n) { files.push(n, n + '-c'); });
  Promise.all(files.map(function (n) { return load('raw/' + n + '.png').then(function (i) { IMG[n] = i; }); }).concat([fetch('raw/frames.json').then(function (r) { return r.json(); }).then(function (j) { META = j; }), document.fonts.load('40px "Jersey 25"')]))
    .then(function () { PEOPLE.ready(function () { me = PEOPLE.avatar(); LB.ready = true; if (window.LBonready) window.LBonready(); }); })
    .catch(function (e) { ERR.push(String(e)); });
})();
