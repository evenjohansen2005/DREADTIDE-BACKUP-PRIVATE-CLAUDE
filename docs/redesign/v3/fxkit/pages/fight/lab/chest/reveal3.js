/* REVEAL v3 (brief 111, Opus 5.5 helper, 2026-12-16). The animatic (brief 105) ANIMATED: two films, Gold -> LEGENDARY -> A (~8.7 s to the full
   result) and Regular -> COMMON -> D (~1.3 s to the result). Painters are COPIED from animatic.js (read only there).
   PIXEL SCALE RULE: every object is painted on a 640 x 360 ART canvas and the camera blits the WHOLE scene at 2x, 4x or 6x (whole steps).
   The gold chest is RE-BAKED taller (CHESTBIG.bake, genome h 4 -> 12: 108 x 83 art px) so the 4x close-up fills ~46% of the frame.
   Cut-away cards (clue, result) are their own art canvases at 4x on a plain dark field. Light (pillars, beams) may be smooth; objects may not.
   URL: ?film=gold|regular  ?speed=1.5 (multiplies every hold and gap: the whole timeline)  ?t=<ms> (freeze, real ms)
   Input: a tap skips to the result after 1,000 ms; during the lock close-up a tap STRIKES the lock (an early pulse; outcome pre-rolled).
   window.R3 = { ready, film, t(), seek(ms), beats(), lum(), errors() } */
(function () {
  'use strict';
  var AW = 640, AH = 360, SW = 1280, SH = 720, R = Math.round, PI = Math.PI, TAU = PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function frac(v) { return v - Math.floor(v); }
  function ease(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u); }
  function hash(a, b, c) { var h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  var RGB = {};
  function rgb(h) { if (RGB[h]) return RGB[h]; var n = parseInt(h.slice(1), 16); return (RGB[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]); }
  function rgba(h, a) { var c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  var ERR = []; window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  var Q = location.search, FILM = (function (f) { return f === 'regular' || f === 'kraken' ? f : 'gold'; })((/[?&]film=(\w+)/.exec(Q) || [])[1] || 'gold');
  var SPEED = clamp(+((/[?&]speed=([\d.]+)/.exec(Q) || [])[1] || 1), 0.25, 4), TFIX = (/[?&]t=(\d+)/.exec(Q) || [])[1];

  /* ------------------------------------------------ colours (LAD = the live game's ladder; copied) */
  var INK = '#05030A', GOLD = '#FFD23C', GOLDL = '#FFF2A8', CREAM = '#F4ECD8';
  var LAD = [{ n: 'COMMON', c: '#C8D0DC' }, { n: 'UNCOMMON', c: '#5CE06A' }, { n: 'RARE', c: '#4AA0FF' }, { n: 'EPIC', c: '#B060FF' }, { n: 'LEGENDARY', c: '#FFD23C' }];
  var TYPES = [{ n: 'REGULAR', c: '#C8D0DC' }, { n: 'GOLD', c: GOLD }, { n: 'ICEBOUND', c: '#8CC2F8' }, { n: 'RUBY', c: '#FF2E63' }, { n: 'DEEP-SEA', c: '#86F2E0' }, { n: "KRAKEN'S", c: '#19D3C5' }];
  var GW = ['#FFF2A8', '#FFD23C', '#E09A1C', '#A05A08'];
  /* GRADE MATERIALS (not rarity colours): F rope, E oak, D driftwood, C iron, B bronze, A silver (double ring) */
  var GRADE = ['F', 'E', 'D', 'C', 'B', 'A'];
  var GMAT = [{ k: '#3a2610', d: '#6a4a1e', m: '#a07a40', l: '#d4b070', h: '#f2dcaa' }, { k: '#2a160c', d: '#4e2c16', m: '#76461f', l: '#a0662e', h: '#d29a5a' },
    { k: '#463a2e', d: '#6e5e4a', m: '#988670', l: '#c2b294', h: '#ebe0c4' }, { k: '#16171d', d: '#2c2f38', m: '#474c57', l: '#6e7480', h: '#b4bac2' },
    { k: '#3a1e06', d: '#6a3a10', m: '#a8661c', l: '#d0904a', h: '#f0c890' }, { k: '#2e3446', d: '#55607a', m: '#8894ac', l: '#c2cce0', h: '#f4f8ff' }];

  /* ------------------------------------------------ canvases + pixel primitives (copied from animatic.js) */
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function rect(G, x, y, w, h, c) { G.fillStyle = c; G.fillRect(R(x), R(y), R(w), R(h)); }
  function ell(G, x, y, rx, ry, c) { G.fillStyle = c; var n = Math.ceil(ry); for (var dy = -n; dy <= n; dy++) { var q = 1 - (dy * dy) / (ry * ry); if (q <= 0) continue; var hw = rx * Math.sqrt(q); if (hw < 0.5) continue; G.fillRect(R(x - hw), R(y + dy), R(x + hw) - R(x - hw), 1); } }
  function disc(G, x, y, r, c) { ell(G, x, y, r, r, c); }
  function glow(G, x, y, rx, ry, c, a) { var p = G.globalCompositeOperation; G.globalCompositeOperation = 'lighter'; [[1, 0.12], [0.78, 0.16], [0.55, 0.24], [0.32, 0.4]].forEach(function (s) { ell(G, x, y, rx * s[0], ry * s[0], rgba(c, a * s[1])); }); G.globalCompositeOperation = p; }
  function ringA(G, x, y, r, th, c) { /* a whole-px ring on the art grid */ G.fillStyle = c; var n = Math.ceil(r); for (var dy = -n; dy <= n; dy++) { var q = 1 - dy * dy / (r * r); if (q <= 0) continue; var ho = r * Math.sqrt(q), ri = r - th, qi = 1 - dy * dy / (ri * ri), hi = qi > 0 ? ri * Math.sqrt(qi) : 0;
      if (hi < 0.5) { G.fillRect(R(x - ho), R(y + dy), R(x + ho) - R(x - ho), 1); } else { G.fillRect(R(x - ho), R(y + dy), R(x - hi) - R(x - ho), 1); G.fillRect(R(x + hi), R(y + dy), R(x + ho) - R(x + hi), 1); } } }
  function tinted(src, col) { var c = cv(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  function outlined(src, col, n) { var c = cv(src.width + 2 * n, src.height + 2 * n), g = c.getContext('2d'), t = tinted(src, col);
    for (var dy = -n; dy <= n; dy++) for (var dx = -n; dx <= n; dx++) if (Math.abs(dx) + Math.abs(dy) <= n) g.drawImage(t, n + dx, n + dy); g.drawImage(src, n, n); return c; }
  function put(G, src, x, y, k) { G.imageSmoothingEnabled = false; G.drawImage(src, R(x), R(y), src.width * k, src.height * k); }

  var A = cv(AW, AH), X = A.getContext('2d'), S = document.getElementById('stage'), V = S.getContext('2d');
  var IMG = {}, me = null, crew = [], HANDS = {};
  var CAPX = 150, FEET = 252, CHX = 330;

  /* ------------------------------------------------ words (screen px; a 4 px dark outline) */
  function word(s, x, y, size, fill, o) { o = o || {}; V.save(); V.font = size + 'px "Jersey 25"'; V.textAlign = o.align || 'center'; V.textBaseline = 'alphabetic'; V.lineJoin = 'round';
    if (o.alpha !== undefined) V.globalAlpha = o.alpha; if (o.sx) { V.translate(x, y); V.scale(o.sx, 1); x = 0; y = 0; }
    V.strokeStyle = o.ink || INK; V.lineWidth = o.lw || 8; V.strokeText(s, x, y + (o.drop === undefined ? 4 : o.drop)); V.strokeText(s, x, y);
    V.fillStyle = fill; V.fillText(s, x, y); V.restore(); }
  function sglow(x, y, r, col, a) { var g = V.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.45, rgba(col, a * 0.45)); g.addColorStop(1, rgba(col, 0)); V.save(); V.globalCompositeOperation = 'lighter'; V.fillStyle = g; V.fillRect(x - r, y - r, 2 * r, 2 * r); V.restore(); }
  function letterbox(h) { h = 2 * R(h / 2); if (h <= 0) return; V.fillStyle = '#000'; V.fillRect(0, 0, SW, h); V.fillRect(0, SH - h, SW, h); }
  /* a light pillar (smooth light: allowed) with a solid core >= 6 px */
  function pillar(x0, x1, ybase, ytop, col, a, core) { V.save(); V.globalCompositeOperation = 'lighter'; var spread = (x1 - x0) * 0.35, g = V.createLinearGradient(0, ybase, 0, ytop); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, a * 0.15));
    V.fillStyle = g; V.beginPath(); V.moveTo(x0, ybase); V.lineTo(x0 - spread, ytop); V.lineTo(x1 + spread, ytop); V.lineTo(x1, ybase); V.fill();
    if (core) { var cxm = (x0 + x1) / 2, cw = Math.max(6, R((x1 - x0) * 0.11) * 2), g2 = V.createLinearGradient(0, ybase, 0, ytop); g2.addColorStop(0, rgba(core, 0.95)); g2.addColorStop(1, rgba(core, 0.3)); V.fillStyle = g2; V.fillRect(R(cxm - cw / 2), ytop, cw, ybase - ytop); }
    V.restore(); }

  /* ------------------------------------------------ the world (copied from animatic.js) */
  function deckLayer(tint, a) { var k = 'd' + tint + a; if (IMG[k]) return IMG[k]; var c = cv(AW, AH), g = c.getContext('2d'); g.drawImage(IMG.us, 0, 0); g.drawImage(IMG.deck, 0, 0);
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(tint, a); g.fillRect(0, 0, AW, AH); } return (IMG[k] = c); }
  function dusk(tint, a) { X.drawImage(IMG.sky, 0, 0); if (tint) { X.fillStyle = rgba(tint, a); X.fillRect(0, 0, AW, 222); } }
  function deck(tint, a) { a = a ? R(a * 20) / 20 : 0; X.drawImage(deckLayer(tint || '', a), 0, 0); }
  function captain(G, x, feet, anim, tick) { PEOPLE.draw(G, me, x, feet, { size: 'stage', anim: anim || 'idle', tick: tick || 0, noWeapon: true }); }
  function idleTick(t) { return Math.floor(t / 110) % Math.max(1, PEOPLE.len(me, 'idle')); }
  function lastTick(anim) { return Math.max(0, PEOPLE.len(me, anim) - 1); }
  function hand(anim, tick) { var key = anim + tick; if (HANDS[key]) return HANDS[key]; var a = cv(200, 150), b = cv(200, 150);
    PEOPLE.draw(a.getContext('2d'), me, 100, 140, { size: 'stage', anim: anim, tick: tick }); PEOPLE.draw(b.getContext('2d'), me, 100, 140, { size: 'stage', anim: anim, tick: tick, noWeapon: true });
    var da = a.getContext('2d').getImageData(0, 0, 200, 150).data, db = b.getContext('2d').getImageData(0, 0, 200, 150).data, pts = [];
    for (var i = 0; i < da.length; i += 4) if (da[i + 3] > 100 && (db[i + 3] < 100 || da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2])) pts.push([(i / 4) % 200, Math.floor(i / 800)]);
    var res = { dx: 10, dy: -30 }; if (pts.length > 4) { var g = pts[0], bd = 1e9; pts.forEach(function (q) { var d = (q[0] - 100) * (q[0] - 100) + (q[1] - 110) * (q[1] - 110); if (d < bd) { bd = d; g = q; } }); res = { dx: g[0] - 100, dy: g[1] - 140 }; }
    return (HANDS[key] = res); }
  /* camera: whole-step blit of the art canvas (z=1 -> 2 px, z=2 -> 4 px, z=3 -> 6 px per art px); dy = a whole-art-px jolt */
  function cam(z, cx, cy, dy) { var k = 2 * z, w = Math.ceil(SW / k), h = Math.ceil(SH / k), sx = clamp(R(cx - w / 2), 0, AW - w), sy = clamp(R(cy - h / 2) + (dy || 0), 0, AH - h);
    V.imageSmoothingEnabled = false; V.drawImage(A, sx, sy, w, h, 0, 0, w * k, h * k); return { k: k, sx: sx, sy: sy, at: function (ax, ay) { return [(ax - sx) * k, (ay - sy) * k]; } }; }

  /* ------------------------------------------------ chests */
  var BIG = {}, V1 = {};
  function seedG(i) { return GENOME.parse(GENOME.seeds[i]); }
  function big(i) { if (BIG[i]) return BIG[i]; var g = seedG(i); if (i === 1) g.h = 12; /* the re-bake: taller gold chest (83 art px) */ return (BIG[i] = CHESTBIG.bake(g)); }
  function small(i) { return V1[i] || (V1[i] = CHESTGEN.bakeV1(seedG(i))); }
  /* the big chest at art scale 1 on X. o.lift (lid up n art px), o.leak (seam light colour), o.seam (seam light rows), o.wf (spin width 0..1), o.back, o.sq (squash rows), o.dx */
  function chestAt(G, i, cx, fy, o) { o = o || {}; var B = big(i), top = B.body.top, bb = B.bbox, wf = o.wf === undefined ? 1 : o.wf, sq = o.sq || 0, lift = R(o.lift || 0);
    var src = B.cv; if (o.back) src = B.back || (B.back = (function () { var c = cv(B.NW, B.NH), g = c.getContext('2d'); g.drawImage(B.cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,16,4,0.45)'; g.fillRect(0, 0, B.NW, B.NH); return c; })());
    G.imageSmoothingEnabled = false;
    if (wf < 1 || sq) { var W = Math.max(2, R(B.NW * wf)) + (sq ? 2 * R(sq) : 0), H = B.NH - R(sq); G.drawImage(src, R(cx - W / 2), R(fy - B.FY + R(sq)), W, H); return { top: fy - B.FY + top }; }
    var ox = R(cx - B.FX + (o.dx || 0)), oy = R(fy - B.FY), hw = B.FX - bb.x0;   /* the body is symmetric about FX; bbox.x1 also holds the coin pile */
    if (lift > 0) { G.fillStyle = INK; G.fillRect(ox + bb.x0 + 3, oy + top - lift, 2 * hw - 6, lift + 4); if (o.leak) { var lh = o.flood ? lift + 2 : Math.min(lift, 2 + (lift >> 2)); if (o.flood) { G.fillStyle = GW[1]; G.fillRect(ox + bb.x0 + 4, oy + top - lift, 2 * hw - 8, lift + 2); lh = 3; } G.fillStyle = o.leak; G.fillRect(ox + bb.x0 + 5, oy + top - lh + 2, 2 * hw - 10, lh); }   /* the light sits in the mouth, the gap above it stays dark */ }
    G.drawImage(src, 0, top, B.NW, B.NH - top, ox, oy + top, B.NW, B.NH - top);
    G.drawImage(src, 0, 0, B.NW, top, ox, oy - lift, B.NW, top);
    if (o.leak && !lift && o.seam) { G.fillStyle = o.leak; G.fillRect(ox + bb.x0 + 4, oy + top - 1, 2 * hw - 8, o.seam); }
    var lk = B.anchors.filter(function (q) { return q.name === 'lock'; })[0] || { x: B.FX, y: top + 8 };
    return { x0: ox + bb.x0, x1: ox + B.FX + hw, y0: oy + bb.y0 - lift, y1: oy + bb.y1, top: oy + top, lock: [ox + lk.x, oy + lk.y] }; }
  function shadowOn(G, cx, fy, w) { G.fillStyle = 'rgba(5,3,10,0.45)'; G.fillRect(R(cx - w / 2), R(fy - 1), R(w), 2); G.fillRect(R(cx - w / 2 + 3), R(fy + 1), R(w - 6), 1); }

  /* ------------------------------------------------ THE LADDER (copied; slides down; lit = slot 0..5, -1 = none lit) */
  function ladder(lit, o) { o = o || {}; var k = 2, gap = 26, y = 2 * R((o.y === undefined ? 18 : o.y) / 2), cells = [], tot = 0;
    for (var i = 0; i < 6; i++) { var B = small(i), bb = B.bbox, w = (bb.x1 - bb.x0 + 2) * k; cells.push({ B: B, w: w, h: (bb.y1 - bb.y0 + 2) * k }); tot += w + (i ? gap : 0); }
    var x = R((SW - tot) / 2 / 2) * 2, hmax = Math.max.apply(null, cells.map(function (c) { return c.h; })), base = y + hmax;
    V.fillStyle = 'rgba(5,3,10,0.62)'; V.fillRect(x - 24, y - 10, tot + 48, hmax + 22);
    cells.forEach(function (c, i) { var bb = c.B.bbox, cx = x + c.w / 2, crop = c.B.crop || (c.B.crop = (function () { var q = cv(bb.x1 - bb.x0 + 2, bb.y1 - bb.y0 + 2); q.getContext('2d').drawImage(c.B.cv, -(bb.x0 - 1), -(bb.y0 - 1)); return q; })());
      if (i === lit) { sglow(cx, base - c.h / 2, c.w * 0.9, TYPES[i].c, 0.75); put(V, outlined(crop, TYPES[i].c, 1), x - k, base - c.h - k, k); }
      else put(V, outlined(tinted(crop, '#0C0A14'), '#2A2640', 1), x - k, base - c.h - k, k);
      if (i === lit && !o.noRank) word((i + 1) + ' / 6', cx, base + 34, 30, CREAM, { lw: 6, drop: 3 });
      x += c.w + gap; }); }

  /* ------------------------------------------------ particles (whole art px; positions from time, so seek() is exact) */
  function coinsAt(G, x0, y0, t, seedN, n, o) { o = o || {}; var gr = o.g === undefined ? 0.0009 : o.g, floor = o.floor;
    for (var i = 0; i < n; i++) { var a = -PI / 2 + (hash(i, seedN, 1) - 0.5) * (o.spread || 2.2), sp = (o.v || 0.22) * (0.45 + 0.55 * hash(i, seedN, 2)), tt = Math.max(0, t - (o.stagger || 0) * hash(i, seedN, 4));
      var x = x0 + Math.cos(a) * sp * tt, y = y0 + Math.sin(a) * sp * tt + 0.5 * gr * tt * tt; if (floor !== undefined && y > floor - hash(i, seedN, 5) * 6) y = floor - R(hash(i, seedN, 5) * 6);
      var s = hash(i, seedN, 3) < 0.5 ? 1 : 2, spin = Math.floor(tt / 70 + i) % 3;
      rect(G, x - s - 1, y - s - 1, 2 * s + 2, 2 * s + 2, INK); rect(G, x - s, y - s, spin === 1 ? Math.max(1, s) : 2 * s, 2 * s, i % 3 ? GW[1] : GW[0]); if (spin !== 1) rect(G, x - s, y - s, 1, 1, '#FFFFFF'); } }
  function dustAt(G, x0, y0, t, seedN, n, col, life) { if (t < 0 || t > life) return; var u = t / life;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, d = (6 + 40 * hash(i, seedN, 1)) * ease(u), x = x0 + side * (8 + d), y = y0 - 2 - hash(i, seedN, 2) * 8 * ease(u) - 3 * u, s = R(lerp(4, 1, u) * (0.6 + 0.6 * hash(i, seedN, 3)));
      if (s >= 1) rect(G, x - s / 2, y - s / 2, s, s, col); } }

  /* ------------------------------------------------ weapons (B2.dressed = the tier dress) */
  function wpn(G, id, x, y, ang, tier) { var d = B2.dressed(M4ART[id], ang, tier, 0); G.imageSmoothingEnabled = false; G.drawImage(d.c, R(x - d.gx), R(y - d.gy)); return d; }
  function silhouette(id, ang, col, rim) { var r = M4.raster(M4ART[id], ang, 0, 0, false), c = outlined(tinted(r.c, col), rim, 1); var d = r.c.getContext('2d').getImageData(0, 0, r.c.width, r.c.height).data, y0 = 1e9, y1 = -1, x0 = 1e9, x1 = -1;
    for (var i = 0; i < d.length; i += 4) if (d[i + 3]) { var px = (i / 4) % r.c.width, py = Math.floor(i / 4 / r.c.width); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    return { c: c, x0: x0 + 1, x1: x1 + 1, y0: y0 + 1, y1: y1 + 1 }; }

  /* ------------------------------------------------ THE GRADE SEAL, painted at art px. wf = spin width 0..1 */
  function sealArt(G, x, y, r, gi, wf) { var M = GMAT[gi]; wf = wf === undefined ? 1 : wf;
    if (wf < 0.22) { rect(G, x - 2, y - r - 1, 4, 2 * r + 2, INK); rect(G, x - 1, y - r, 2, 2 * r, M.l); return; }
    ell(G, x, y, (r + 1) * wf, r + 1, INK); ell(G, x, y, r * wf, r, M.d); ell(G, x, y, (r - 1) * wf, r - 1, M.m); ell(G, x - wf, y - 1, (r - 2) * wf, r - 2, M.l); ell(G, x, y, (r - 2) * wf, r - 2, M.m);
    if (gi === 5) { ell(G, x, y, (r - 3) * wf, r - 3, M.k); ell(G, x, y, (r - 4) * wf, r - 4, M.h); ell(G, x, y, (r - 5) * wf, r - 5, M.m); }   /* A: the double ring */
    var inner = gi === 5 ? r - 6 : r - 4; ell(G, x, y, (inner + 1) * wf, inner + 1, M.k); ell(G, x, y, inner * wf, inner, '#1A1424');
    for (var i = 0; i < 12; i++) { var an = i / 12 * TAU, cx = Math.cos(an), px = x + cx * (r - 2) * wf, py = y + Math.sin(an) * (r - 2); if (Math.abs(cx) * wf < 0.15 && i % 3) continue; rect(G, px - 1, py - 1, 2, 2, i % 2 ? M.h : M.k); }
    if (wf > 0.6) rect(G, x - R((r - 3) * 0.55 * wf), y - R((r - 3) * 0.7), 2, 2, '#FFFFFF'); }
  function sealLetter(c, x, y, r, gi, wf) { var p = c.at(x, y), k = c.k; word(GRADE[gi], p[0], p[1] + r * k * 0.5, R(r * k * 1.25), CREAM, { lw: 8, sx: Math.max(0.05, wf) }); }

  /* ------------------------------------------------ the gold sea light + spout (copied) */
  function goldSea(G, x, y, s) { glow(G, x, y, 70 * s, 16 * s, GOLD, 0.9); ell(G, x, y, 10 * s, 3 * s, GW[0]); for (var i = 0; i < 2; i++) { var rr = (18 + i * 18) * s; ell(G, x, y, rr, (4 + i * 3.5) * s, rgba(i ? GW[2] : GW[0], 0.35)); } }
  function goldSpout(G, cx, ybot, ytop, w0, w1, ph) { if (ybot - ytop < 2) return; for (var y = R(ytop); y < ybot; y++) { var u = (y - ytop) / (ybot - ytop), w = lerp(w1, w0, u * u), c0 = cx + Math.sin(y / 12 + ph) * 2 * u;
      for (var x = R(c0 - w); x < R(c0 + w); x++) { var dx = x + 0.5 - c0, s = frac(dx / w * 0.5 + y / 11 + ph), col = Math.abs(dx) > w - 2 ? GW[3] : s < 0.15 ? GW[0] : s < 0.4 ? GW[1] : s < 0.8 ? GW[2] : GW[3]; G.fillStyle = col; G.fillRect(x, y, 1, 1); } } }

  /* ================================================ FILM GOLD -> LEGENDARY -> A (film ms; real ms = film ms x SPEED) */
  /* fix round (lead, 2026-12-16): the build is shorter (pulses 500/400/300/250, freeze 500, climb in-betweens 100, throw 400, grade spin 50/step); every landing hold kept */
  var TG = { slide: 0, lit: 150, swell: 500, throwEnd: 900, land: 900, ecu: 1700, pulses: [1700, 2200, 2600, 2900, 3150], freeze: 3150, crack: 3650, unc: 3750, rare: 3850, epic: 3950, legend: 4550, lword: 4650,
    clue: 5550, clueUp: 5630, grade: 6130, spin: 50, aStop: 6380, result: 7080, atk: 7680, pct: 8280, react: 9780, victory: 10280 };
  var CH = 1;   /* the gold chest */
  var taps = [];
  function pulsesBefore(t) { return TG.pulses.concat(taps).filter(function (p) { return p <= t; }).sort(function (a, b) { return a - b; }); }
  function chestFloor() { return FEET; }
  function goldFrame(t) {
    if (t < TG.throwEnd) return goldWide(t);
    if (t < TG.ecu) return goldClose(t);
    if (t < TG.crack) return goldLock(t < TG.freeze ? t : TG.freeze + 66);
    if (t < TG.legend) return goldClimb(t);
    if (t < TG.clue) return goldLegend(t);
    if (t < TG.grade) return goldClue(t);
    if (t < TG.result) return goldGrade(t);
    if (t < TG.react) return goldResult(t);
    if (t < TG.victory) return goldReact(t);
    return goldVictory(t); }

  /* 0-1,100: WIDE. the tell (gold light under the water) + the ladder; then the sea throws the chest up */
  function goldWide(t) { var T0 = TG.swell, tilt = t < T0 ? 0 : 2 * R(ease((t - T0) / 140) * 12) - (t > 780 ? 2 * R(ease((t - 780) / 120) * 12) : 0);
    X.save(); X.translate(0, tilt); dusk(t > T0 ? '#FFB040' : null, 0.12); if (tilt > 0) { X.fillStyle = '#2A1838'; X.fillRect(0, -tilt, AW, tilt); }
    var sw = t < T0 ? 0.5 + 0.5 * ease(t / T0) : 1; var pul = (t >= T0 && t < T0 + 100) ? 1.35 : 1; goldSea(X, 430, 186, sw * pul * (t > T0 ? 1.3 : 1));
    var ch = null;
    if (t >= T0) { var top = t < T0 + 90 ? lerp(196, 110, ease((t - T0) / 90)) : lerp(110, 196, ease((t - T0 - 180) / 250));
      goldSpout(X, 430, 196, top, 20, 10, t / 90);
      /* the chest: from the spout top (430,110) up to the apex then down onto the deck at CHX: a parabola, spinning once (80 ms frames) */
      var c0 = T0 + 30, cu = clamp((t - c0) / (TG.land - c0), 0, 1), cx = lerp(430, CHX, cu), fy = lerp(150, FEET, cu) - 150 * 4 * cu * (1 - cu) * 0.6;
      /* one turn, never thinner than 60% of its landed width: front, 80%, 60% (edge-on), 80% back, front */
      var ph = Math.floor((t - c0) / 72), WF = [1, 0.8, 0.6, 0.8, 1, 1, 1], wf = t < c0 ? 1 : WF[Math.min(WF.length - 1, ph)];
      ch = { cx: cx, fy: fy, wf: wf, back: ph === 2 || ph === 3 }; }
    deck(); captain(X, CAPX, FEET, 'idle', idleTick(t));
    if (ch) { chestAt(X, CH, ch.cx, ch.fy, { wf: ch.wf, back: ch.back }); coinsAt(X, 430, 112, t - T0 - 40, 3, 18, { v: 0.2, g: 0.0007 }); }
    X.restore(); cam(1, 320, 180);
    ladder(t >= TG.lit ? 1 : -1, { y: -90 + 108 * ease(t / 150), noRank: t < TG.lit }); }

  /* 1,100-1,900: CLOSE-UP (4x). lands: squash + hit-stop 120 ms + deck jolt 1 art px; GOLD CHEST + 2 / 6 WITH the landing */
  function goldClose(t) { var u = t - TG.land, hs = u < 120;
    dusk(); deck('#05030A', 0.25); glow(X, CHX, FEET - 40, 110, 70, GOLD, 0.55); shadowOn(X, CHX, FEET, 104);
    chestAt(X, CH, CHX, FEET, hs ? { sq: 4 } : {});
    var tt = hs ? 0 : u - 120; dustAt(X, CHX, FEET, tt, 5, 14, '#D8B890', 420);
    if (!hs) coinsAt(X, CHX + 30, FEET - 10, tt, 6, 10, { v: 0.12, g: 0.0012, floor: FEET + 2, spread: 3 });
    cam(2, CHX, FEET - 46, hs && u < 34 ? 1 : 0);
    word('GOLD CHEST', 640, 112, 76, GOLD); word('2 / 6', 640, 160, 40, CREAM, { lw: 7 }); }

  /* 1,900-3,400: EXTREME CLOSE-UP (6x) on the lock: THE SILENT SCORE (pulses at 600, 500, 400 ms; taps strike early); 3,400-4,000 frozen */
  function goldLock(t) { var ps = pulsesBefore(t), n = ps.length, last = n ? ps[n - 1] : -1e9, pu = t - last, dark = clamp((t - TG.ecu) / 1500, 0, 1);
    dusk('#05030A', 0.3 + 0.5 * dark); deck('#05030A', 0.35 + 0.45 * dark);
    var lift = pu < 66 ? 1 : 0, b = chestAt(X, CH, CHX, FEET - lift, { leak: GOLDL, seam: Math.min(3, n) });
    glow(X, CHX, b.top, 60 + 10 * n, 6 + 2 * n, GOLD, 0.25 + 0.1 * n);   /* the seam light grows each pulse */
    var gi = Math.max(0, 1 - pu / 300); glow(X, b.lock[0], b.lock[1], 18 + 14 * gi, 18 + 14 * gi, GOLD, 0.35 + 0.65 * gi);
    if (pu < 300) { var rr = 8 + 34 * ease(pu / 300); ringA(X, b.lock[0], b.lock[1], rr, 2, rgba(GOLDL, 0.9 * (1 - pu / 300) + 0.1)); }
    cam(3, b.lock[0], b.lock[1] - 4); }

  /* 4,000-4,960: MEDIUM (4x). the lid cracks; COMMON -> UNCOMMON -> RARE in-betweens (120 ms, colour only), EPIC lands with a whole-step push (6x), held 600 */
  function goldClimb(t) { var tier = t < TG.unc ? 0 : t < TG.rare ? 1 : t < TG.epic ? 2 : 3, col = LAD[tier].c, epic = tier === 3;
    dusk(col, 0.18 + 0.06 * tier); deck('#05030A', 0.45); glow(X, CHX, FEET - 60, 90, 60, col, 0.35 + 0.1 * tier);
    var b = chestAt(X, CH, CHX, FEET, { lift: 3 + tier, leak: col });
    if (tier >= 2) for (var i = 0; i < 6 + 4 * tier; i++) { var my = b.top - 6 - ((t / 6 + hash(i, 2, 7) * 120) % 120), mx = CHX - 40 + hash(i, 1, 7) * 80; rect(X, mx, my, 2, 2, i % 2 ? '#FFFFFF' : col); }
    var c = epic ? cam(3, CHX, FEET - 60) : cam(2, CHX, FEET - 88);
    var p0 = c.at(b.x0 + 14, b.y0 + 2), p1 = c.at(b.x1 - 14, b.y0 + 2);
    if (tier >= 1) pillar(p0[0], p1[0], p0[1], 0, col, 0.55 + 0.1 * tier, tier >= 2 ? '#FFFFFF' : null);
    if (epic) { word('EPIC', 640, 150, 84, col); } }

  /* 4,960-5,960: LEGENDARY, slow motion 25% + letterbox; the beam first, the word 100 ms after it (merged), held 900 ms with 1 in 400 */
  function goldLegend(t) { var u = t - TG.legend, sl = u * 0.25;
    dusk('#FFB040', 0.3); deck('#FFB040', 0.15); glow(X, CHX, FEET - 70, 150, 90, GOLD, 0.7);
    var b = chestAt(X, CH, CHX, FEET, { lift: 7 + R(16 * ease(sl / 220)), leak: GOLDL, flood: 1 });
    coinsAt(X, CHX, b.top - 6, 40 + sl, 9, 22, { v: 0.5, g: 0.0016, spread: 2.6 });
    var c = cam(2, CHX, 184), p0 = c.at(b.x0 + 8, b.y0 + 2), p1 = c.at(b.x1 - 8, b.y0 + 2), reach = u < 66 ? lerp(p0[1], 0, u / 66) : 0;
    pillar(p0[0], p1[0], p0[1], reach, GOLD, 0.75, '#FFF8D8');
    letterbox(80 * ease(u / 200));
    if (t >= TG.lword) { word('LEGENDARY', 640, 190, 88, GOLD); word('1 in 400', 640, 236, 34, CREAM, { lw: 7 }); } }

  /* 5,960-6,560: CLOSE-UP INSIDE THE LIGHT (4x card): the CLASS as a black silhouette (a long polearm) rises; no word */
  var CARD = cv(320, 180), CX = CARD.getContext('2d');
  function cardBlit() { V.imageSmoothingEnabled = false; V.drawImage(CARD, 0, 0, 1280, 720); }
  var CARD6 = cv(214, 120), C6 = CARD6.getContext('2d');
  function goldClue(t) { var u = t - TG.clue; C6.fillStyle = '#2A1A06'; C6.fillRect(0, 0, 214, 120);
    for (var i = 0; i < 6; i++) { var w = 70 - i * 10; C6.fillStyle = rgba(GOLD, 0.1 + i * 0.07); C6.fillRect(107 - w / 2, 0, w, 120); }
    glow(C6, 107, 74, 80, 46, GOLDL, 0.35);
    var s = SIL.lance, rise = u < 100 ? R((1 - ease(u / 100)) * 70) : 0, x = R(107 - (s.x0 + s.x1) / 2), y = R(60 - (s.y0 + s.y1) / 2) + rise;
    C6.drawImage(s.c, x, y); V.imageSmoothingEnabled = false; V.drawImage(CARD6, 0, 0, 214 * 6, 120 * 6); letterbox(80); }

  /* 6,560-7,710: THE GRADE CLOSE-UP (6x). the seal spins F E D C B (90 ms each), stops on A: hit-stop 150 ms, a 6 art px stamp, deck dust; held 700 */
  function goldGrade(t) { var u = t - TG.grade, i = Math.min(4, Math.floor(u / TG.spin)), stop = t >= TG.aStop, sp = stop ? 1 : Math.abs(Math.cos(PI * ((u % TG.spin) / TG.spin))), wf = stop ? 1 : Math.max(0.1, sp);
    var gi = stop ? 5 : i; dusk('#05030A', 0.55); deck('#05030A', 0.5); var sx = CHX + 60, sy = FEET - 28, r = 21, drop = stop ? (t - TG.aStop < 33 ? 3 : 6) : 0;
    glow(X, sx, sy, 50, 40, gi === 5 ? '#C2CCE0' : GMAT[gi].l, 0.45);
    if (stop) dustAt(X, sx, FEET - 1, t - TG.aStop - 150, 8, 16, '#C8B49A', 500);
    sealArt(X, sx, sy + drop, r, gi, wf);
    var c = cam(3, sx, FEET - 40, stop && t - TG.aStop < 50 ? 1 : 0); sealLetter(c, sx, sy + drop, r, gi, wf);
    if (stop) word('GRADE', 640, 96, 40, '#C2CCE0', { lw: 7 }); }

  /* THE RESULT CARD (4x, plain dark field). 0 ms: the weapon (silhouette for 2 frames, then filled) + its NAME as ONE beat; +600 ATK; +1,200 +38%; the A seal stays on from the grade shot; held 1,500 */
  function goldResult(t) { var u = t - TG.result; CX.fillStyle = '#140C06'; CX.fillRect(0, 0, 320, 180); glow(CX, 92, 92, 100, 80, GOLD, u >= 66 ? 0.4 : 0.12);
    if (u < 66) { var s = SIL.lanceR; CX.drawImage(s.c, R(92 - (s.x0 + s.x1) / 2), R(92 - (s.y0 + s.y1) / 2)); }
    else { var d = B2.dressed(M4ART.lighthouse, 45, 4, 0); CX.imageSmoothingEnabled = false; CX.drawImage(d.c, R(92 - d.bcx), R(92 - d.bcy)); }
    sealArt(CX, 240, 40, 18, 5, 1);
    cardBlit(); sealLetter({ k: 4, at: function (x, y) { return [x * 4, y * 4]; } }, 240, 40, 18, 5, 1);
    word('LIGHTHOUSE LANCE', 960, 340, 72, GOLD);
    if (t >= TG.atk) word('ATK 1,240', 960, 412, 50, CREAM, { lw: 8 });
    if (t >= TG.pct) { word('+38% vs yours', 960, 492, 60, '#5CE06A'); word('1 in 400', 960, 540, 30, '#B8B2D0', { lw: 6 }); } }

  /* THE REACTION (500 ms, a full CUT after the result has been read): the captain's face, eyes wide, a grin (the skill-card portrait style, copied from animatic.js) */
  function face(mood) { var key = 'face' + mood; if (IMG[key]) return IMG[key]; var c = cv(60, 58), g = c.getContext('2d'); g.drawImage(IMG.card, -10, -8);
    var skin = '#E8B48A', W = '#F4FFFC', inkc = '#0A1020', iris = '#3EB4A8';
    function eye(x0, w) { rect(g, x0 - 1, 30, w + 2, 12, skin); rect(g, x0, 30, w, 11, inkc); rect(g, x0 + 1, 31, w - 2, 9, W); rect(g, x0 + R(w / 2) - 1, 34, 3, 3, iris); rect(g, x0 + R(w / 2), 35, 1, 1, inkc); rect(g, x0 + 1, 31, 2, 2, '#FFFFFF'); }
    eye(20, 9); eye(41, 8); rect(g, 19, 27, 11, 2, inkc); rect(g, 40, 27, 10, 2, inkc); rect(g, 27, 45, 14, 4, inkc); rect(g, 28, 45, 12, 2, '#FFFFFF');
    return (IMG[key] = c); }
  function goldReact(t) { var u = t - TG.react, k = 10, f = face('grin'); CX.fillStyle = '#2A1A0A'; CX.fillRect(0, 0, 320, 180); glow(CX, 160, 90, 150, 90, GOLD, 0.45); cardBlit();
    var jolt = u < 66 ? 2 * k : 0; put(V, f, 640 - 30 * k, 360 - 29 * k - jolt, k); letterbox(40); }

  /* 10,210 ->: THE VICTORY HOLD (wide): he raises the lance, the crew cheer, coins settle; until a tap */
  function goldVictory(t) { var u = t - TG.victory; dusk('#FFB040', 0.18); deck();
    var vt = Math.min(lastTick('victory'), Math.floor(u / 90)), h = hand('victory', vt); captain(X, 300, FEET, 'victory', vt); wpn(X, 'lighthouse', 300 + h.dx, FEET + h.dy, 10, 4);
    var ct = Math.floor(u / 140) % Math.max(1, PEOPLE.len(crew[0], 'victory')); PEOPLE.draw(X, crew[0], 210, FEET, { size: 'stage', anim: 'victory', tick: ct }); PEOPLE.draw(X, crew[1], 400, FEET, { size: 'stage', anim: 'victory', tick: (ct + 2) % Math.max(1, PEOPLE.len(crew[1], 'victory')) });
    coinsAt(X, 320, 90, u, 12, 26, { v: 0.12, g: 0.0006, floor: FEET + 4, spread: 4 }); cam(1, 320, 180); ladder(1, { noRank: true }); }

  /* ================================================ FILM REGULAR -> COMMON -> D (one WIDE, no camera move) */
  var TR = { r1: 100, r2: 400, pop: 600, common: 720, item: 1220, result: 1420, end: 2920 };
  var RCX = 262, RUSTL = null;   /* the cutlass re-rasterised at art scale k 2 (~44 art px long), drawn 1:1 on the 2x scene */
  function regularFrame(t) { dusk(); deck(); captain(X, CAPX, FEET, 'idle', idleTick(t));
    var rat = (t >= TR.r1 && t < TR.r1 + 100) || (t >= TR.r2 && t < TR.r2 + 100), dx = rat ? (Math.floor(t / 33) % 2 ? 1 : -1) : 0, lift = t < TR.pop ? 0 : R(6 * ease((t - TR.pop) / 120));
    var b = chestAt(X, 0, RCX, FEET + 2, { lift: lift, leak: lift ? '#E8ECF2' : null, dx: dx });
    if (t >= TR.common) dustAt(X, RCX, b.top - 4, t - TR.common, 2, 12, '#A8B0C0', 500);
    if (t >= TR.item) { var u = t - TR.item, up = R(46 * ease(u / 160)), ang = u < 200 ? 45 + 360 * (u / 200) : 45; var d = B2.dressed(RUSTL || (RUSTL = Object.assign({}, M4ART.rustcut, { id: 'rustcutL', k: 2 })), R(ang / 5.625) * 5.625, 0, 0); X.imageSmoothingEnabled = false; X.drawImage(d.c, R(RCX - 4 - d.gx), R(b.top - 14 - up - d.gy)); }
    var sd = t >= TR.result ? (t - TR.result < 40 ? -4 : 0) : 0; if (t >= TR.result) { glow(X, 530, 204, 26, 26, '#988670', 0.35); sealArt(X, 530, 204 + sd, 14, 2, 1); }
    var c = cam(1, 320, 180);
    ladder(t >= TR.common ? 0 : -1, { y: -90 + 108 * ease(t / 150), noRank: t < TR.common });
    if (t >= TR.common && t < TR.item) word('COMMON', c.at(RCX, 0)[0], 300, 48, '#C8D0DC', { lw: 8 });
    if (t >= TR.result) { sealLetter(c, 530, 204 + sd, 14, 2, 1); word('RUSTED CUTLASS', 820, 420, 56, '#C8D0DC'); word('-8% vs yours', 820, 470, 36, '#8A94A8', { lw: 7 }); } }

  /* ================================================ FILM KRAKEN'S -> CALAMITY -> S (experiment B17). ?film=kraken (first time) and ?film=kraken&seen=1 (condensed repeat)
     Sea painters copied from animatic.js (night sky/sea, moon, the eye, the arm, the maelstrom). Gold and regular films are untouched. */
  var NAVY = '#0B1026', TEAL = '#19D3C5', FOAM = '#E8FFF9', CRIM = '#FF2E63';
  var SEA = { navy: NAVY, navy2: '#111A3C', navy3: '#1A2A55', navy4: '#22386A', tealD: '#0B4F5E', tealM: '#118E92', teal: TEAL, tealL: '#86F2E6', foam: FOAM };
  var SKYN = ['#020309', '#04060F', '#060918', '#080D20', '#0B1026', '#0E1430', '#121A3A'];
  function hzAt(hz, tilt, x) { return hz + (x - 320) * tilt; }
  function nightSky(hz, tilt, stars, tint) { for (var x = 0; x < AW; x++) { var h = hzAt(hz, tilt, x); for (var k = 0; k < SKYN.length; k++) { var y0 = R(h * k / SKYN.length), y1 = R(h * (k + 1) / SKYN.length); rect(X, x, y0, 1, y1 - y0 + 1, SKYN[k]); } }
    for (var i = 0; i < (stars === undefined ? 40 : stars); i++) { var sx = hash(i, 3, 9) * AW, sy = hash(i, 4, 9) * (hzAt(hz, tilt, sx) - 24); if (sy > 4) rect(X, sx, sy, 1, 1, i % 5 ? '#3A4670' : '#8A9AC8'); }
    if (tint) { X.fillStyle = tint; X.fillRect(0, 0, AW, AH); } }
  function nightSea(hz, tilt, glints, glintCol) { for (var x = 0; x < AW; x++) { var h = R(hzAt(hz, tilt, x)); rect(X, x, h, 1, AH - h, NAVY); rect(X, x, h, 1, 1, SEA.navy4); }
    for (var i = 0; i < (glints === undefined ? 40 : glints); i++) { var gx = hash(i, 7, 2) * AW, gy0 = hzAt(hz, tilt, gx), gy = gy0 + 3 + Math.pow(hash(i, 8, 2), 1.6) * (AH - gy0 - 3), w = 4 + R(hash(i, 9, 2) * 10 * (gy - gy0) / 40); rect(X, gx, gy, Math.min(w, 22), 1, glintCol ? (i % 3 ? glintCol : SEA.navy4) : (i % 4 ? SEA.navy3 : SEA.navy4)); } }
  function moonAt(x, y, r, col) { col = col || ['#3A5878', '#9CC0CC', '#D4ECEC', '#F4FFFC'];
    glow(X, x, y, r * 2.6, r * 2.6, col[2], 0.35); disc(X, x, y, r + 1, INK); disc(X, x, y, r, col[1]); disc(X, x - r * 0.12, y - r * 0.12, r * 0.86, col[2]); disc(X, x - r * 0.3, y - r * 0.3, r * 0.35, col[3]);
    [[0.3, 0.2, 0.18], [-0.25, 0.35, 0.12], [0.1, -0.4, 0.1], [0.45, -0.15, 0.08]].forEach(function (k) { disc(X, x + k[0] * r, y + k[1] * r, k[2] * r, col[1]); }); }
  var RED_MOON = ['#5A0A1E', '#C8204A', '#FF5A7A', '#FFC0CC'];
  function fillPoly(G, pts, c) { G.fillStyle = c; var y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    for (var y = Math.floor(y0); y < Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j]; if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) { var xa = R(xs[k]), xb = R(xs[k + 1]); if (xb > xa) G.fillRect(xa, y, xb - xa, 1); } } }
  function thick(G, pts, w, c, w2) { for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], u0 = i / (pts.length - 1), u1 = (i + 1) / (pts.length - 1), wa = lerp(w, w2 === undefined ? w : w2, u0) / 2, wb = lerp(w, w2 === undefined ? w : w2, u1) / 2;
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      fillPoly(G, [[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c); if (wa > 1) disc(G, a[0], a[1], wa, c); } }
  function paint(G, x0, y0, x1, y1, fn) { x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(G.canvas.width, Math.ceil(x1)); y1 = Math.min(G.canvas.height, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return;
    var im = G.getImageData(x0, y0, x1 - x0, y1 - y0), d = im.data, w = x1 - x0;
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) { var h = fn(x, y); if (!h) continue; var c = rgb(h), o = ((y - y0) * w + (x - x0)) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
    G.putImageData(im, x0, y0); }
  var DIM = { '#E8FFF9': '#19D3C5', '#86F2E6': '#118E92', '#19D3C5': '#118E92' };
  function maelstrom(G, cx, cy, rx, ry, open, rot, hz, tilt, dim) { var g = 0.42 * open, f0 = mael0(cx, cy, rx, ry, open, rot, hz, tilt, g);
    paint(G, cx - rx * 1.1, cy - ry * 1.1, cx + rx * 1.1, cy + ry * 1.1, dim ? function (x, y) { var h = f0(x, y), r2 = Math.hypot((x - cx) / rx, (y - cy) / ry); return h && r2 > 0.25 ? (DIM[h] || h) : h; } : f0); }
  function mael0(cx, cy, rx, ry, open, rot, hz, tilt, g) { return function (x, y) {
      if (hz !== undefined && y < hzAt(hz, tilt || 0, x) + 2) return null;
      var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r = Math.sqrt(nx * nx + ny * ny); if (r > 1.1) return null;
      var th = Math.atan2(ny, nx), s = frac(3 * th / TAU - 2.4 * Math.log(Math.max(r, 0.03)) + rot), arm = 0.16 + 0.12 * open;
      if (r > 1) return (s < arm * 0.8 && open > 0.4) ? SEA.navy4 : null;
      if (r < g * 0.16) return FOAM; if (r < g * 0.3) return SEA.tealL; if (r < g * 0.5) return s < 0.5 ? SEA.teal : SEA.tealL; if (r < g * 0.75) return s < arm * 1.6 ? SEA.teal : SEA.tealM;
      if (r < g) return s < arm * 1.4 ? SEA.tealM : SEA.tealD;
      var deep = r < 0.55 ? (open > 0.5 ? SEA.tealD : SEA.navy3) : r < 0.8 ? SEA.navy3 : SEA.navy2;
      if (s < arm) return open > 0.55 ? (r > 0.78 ? FOAM : r > 0.45 ? SEA.tealL : SEA.teal) : (open > 0.25 ? SEA.navy4 : SEA.navy3);
      if (s < arm + 0.07) return open > 0.55 ? SEA.teal : SEA.navy4;
      return deep; }; }
  function seaEye(G, cx, cy, rx, open) { var ry = rx * 0.42 * open; glow(G, cx, cy, rx * 2.2, rx * 1.1, TEAL, 0.55 * Math.max(0.2, open));
    ell(G, cx, cy, rx + 3, Math.max(1, ry + 3), '#04060F'); if (ry < 1.5) { rect(G, cx - rx, cy, 2 * rx, 2, TEAL); return; }
    ell(G, cx, cy, rx, ry, '#0B4F5E'); ell(G, cx, cy, rx * 0.62, Math.min(ry, rx * 0.62 * 0.9), TEAL); ell(G, cx, cy, rx * 0.4, Math.min(ry * 0.8, rx * 0.4), '#86F2E6'); ell(G, cx, cy, rx * 0.09, Math.min(ry * 0.92, rx * 0.4), '#04060F');
    rect(G, cx - rx * 0.3, cy - ry * 0.5, 3, 3, FOAM); }
  function tentacle(G, pts, w0, w1, glowSuck) { var FL = ['#1e0614', '#3e0e2a', '#6a1c44', '#9a3462'];
    thick(G, pts, w0 + 2, INK, w1 + 2); thick(G, pts, w0, FL[1], w1); thick(G, pts.map(function (p) { return [p[0] - 1, p[1] - w0 * 0.18]; }), w0 * 0.55, FL[2], w1 * 0.5);
    for (var i = 1; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / (pts.length - 1), w = lerp(w0, w1, u), nx = -dy / l, ny = dx / l;
      var sx = a[0] + nx * w * 0.32, sy = a[1] + ny * w * 0.32, r = Math.max(1.5, w * 0.16); disc(G, sx, sy, r + 1, FL[0]); disc(G, sx, sy, r, glowSuck ? TEAL : FL[3]); if (glowSuck && r > 2) disc(G, sx - 0.5, sy - 0.5, r * 0.45, FOAM); } }
  /* THE ARM (copied from kraken.js, briefs 096/099b, read only there): tapered tube of discs (ink, base, lit side, highlight) + glowing suckers on the inner side; armPts = bezier + curl */
  var TPAL = { ink: '#05020A', base: '#4A1640', mid: '#7E2A52', lit: '#B04A60', rim: '#5CF0D4' };
  function bez(a, c, b, u) { var v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; }
  function armPts(root, tip, ctrl, curl, curlR, side) { var pts = [], i; for (i = 0; i <= 30; i++) pts.push(bez(root, ctrl, tip, i / 30));
    var d = [tip[0] - ctrl[0], tip[1] - ctrl[1]], dl = Math.hypot(d[0], d[1]) || 1, nx = -d[1] / dl * side, ny = d[0] / dl * side, cc = [tip[0] + nx * curlR, tip[1] + ny * curlR], s0 = Math.atan2(tip[1] - cc[1], tip[0] - cc[0]);
    for (i = 1; i <= 14; i++) { var u = i / 14, an = s0 + side * u * curl * 6.283, rr = curlR * (1 - u * 0.55); pts.push([cc[0] + Math.cos(an) * rr, cc[1] + Math.sin(an) * rr]); } return pts; }
  function armRad(r0) { return function (u) { return Math.max(2.6, u < 0.55 ? lerp(r0, r0 * 0.62, u / 0.55) : lerp(r0 * 0.62, 3, (u - 0.55) / 0.45)); }; }
  function arm(G, pts, rad, glow) { var n = pts.length, i, L = [-0.55, -0.83]; function dsc(x, y, r, c) { disc(G, x, y, r, c); }
    for (i = 0; i < n; i++) dsc(pts[i][0], pts[i][1], rad(i / (n - 1)) + 1.5, TPAL.ink);
    for (i = 0; i < n; i++) { var r0 = rad(i / (n - 1)); dsc(pts[i][0] - 1.5, pts[i][1] - 1.5, r0, rgba(TPAL.rim, 0.5)); }
    for (i = 0; i < n; i++) { var r = rad(i / (n - 1)); dsc(pts[i][0] + 1, pts[i][1] + 1, r, TPAL.base); }
    for (i = 0; i < n; i++) { var r2 = rad(i / (n - 1)); dsc(pts[i][0] + L[0] * r2 * 0.25, pts[i][1] + L[1] * r2 * 0.25, r2 * 0.68, TPAL.mid); }
    for (i = 0; i < n; i++) { var r3 = rad(i / (n - 1)); dsc(pts[i][0] + L[0] * r3 * 0.45, pts[i][1] + L[1] * r3 * 0.45, r3 * 0.3, TPAL.lit); }
    var acc = 0; for (i = 1; i < n; i++) { var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], l = Math.hypot(dx, dy) || 1, r4 = rad(i / (n - 1)); acc += l;
      if (acc > r4 * 1.3 && r4 > 3.5) { acc = 0; var nx = dy / l, ny = -dx / l; if (nx * L[0] + ny * L[1] > 0) { nx = -nx; ny = -ny; }
        var sx = pts[i][0] + nx * r4 * 0.62, sy = pts[i][1] + ny * r4 * 0.62, sr = Math.max(1.5, r4 * 0.27); dsc(sx, sy, sr + 1, TPAL.ink); dsc(sx, sy, sr, glow ? '#18A896' : '#7A2A40'); if (glow) dsc(sx - 0.5, sy - 0.5, sr * 0.5, '#9CFFE8'); } } }
  /* the offering: the arm rises from the sea behind the rail and its tip curls over the chest's shoulder (cx, top = the chest's lid top) */
  function offerArm(G, cx, top, rise) { var root = [600, 202], tip = [cx + 34, top + 2], ctrl = [lerp(640, 580, rise), lerp(200, top - 60, rise)];
    arm(G, armPts(root, tip, ctrl, 0.55, 12, 1), armRad(15), true); }
  function sprayAt(G, x, y, t, n, seedN, cols) { for (var i = 0; i < n; i++) { var a = -PI / 2 + (hash(i, seedN, 1) - 0.5) * 2.8, sp = 0.12 + 0.1 * hash(i, seedN, 2), tt = Math.max(0, t), px = x + Math.cos(a) * sp * tt, py = y + Math.sin(a) * sp * tt + 0.0005 * tt * tt, s = hash(i, seedN, 3) < 0.4 ? 2 : 1;
      if (py < AH) rect(G, px, py, s, s, cols[i % cols.length]); } }
  function wordEdge(s, x, y, size, fill, edge, ink) { V.save(); V.font = size + 'px "Jersey 25"'; V.textAlign = 'center'; V.lineJoin = 'round'; V.strokeStyle = ink; V.lineWidth = 18; V.strokeText(s, x, y + 4); V.strokeText(s, x, y);
    V.strokeStyle = edge; V.lineWidth = 8; V.strokeText(s, x, y); V.fillStyle = fill; V.fillText(s, x, y); V.restore(); }

  /* ---- the timeline (film ms). Two versions; landing holds are the same in both */
  var SEEN = /[?&]seen=1/.test(Q), KC = 5, KFY = FEET - 6;
  var KT = SEEN ? { eye: 450, run: 750, ignite: 1050, arm: null, land: null, turn: 1450, ecu: 1650, I: [400, 300, 220], climb: 3070, myth: 3570, falter: null, cal: 4270, calWord: 4370, clue: 5570, clueUp: 5650, grade: 6150, sStop: 6390, result: 7290, atk: 7890, pct: 8490, react: 9990, victory: 10490 }
    : { eye: 1200, run: 1800, ignite: 2300, arm: 2200, land: 3000, turn: 3600, ecu: 3800, I: [500, 400, 300, 220], climb: 5720, myth: 6220, falter: 6920, cal: 7320, calWord: 7420, clue: 8620, clueUp: 8700, grade: 9200, sStop: 9440, result: 10340, atk: 10940, pct: 11540, react: 13040, victory: 13540 };
  KT.spin = 40; KT.still = 500;
  var kTaps = [];
  /* the silent score with the player's taps: a tap brings the NEXT pulse early; everything after the last pulse shifts earlier by the time saved (the outcome is pre-rolled) */
  function kPulses() { var p = [KT.ecu], prev = KT.ecu; KT.I.forEach(function (iv) { var nom = prev + iv, tp = kTaps.filter(function (q) { return q > prev + 60 && q < nom; })[0], nx = tp !== undefined ? tp : nom; p.push(nx); prev = nx; }); return p; }
  function kLastNominal() { return KT.ecu + KT.I.reduce(function (a, b) { return a + b; }, 0); }
  function krakenFrame(t) { var ps = kPulses(), last = ps[ps.length - 1], shift = kLastNominal() - last, tf = t >= last ? t + shift : t;
    if (tf < KT.ecu) return kWide(tf);
    if (t < last) return kLock(t, ps);
    if (tf < KT.climb) return kLock(last + 100, ps, true);
    if (tf < (KT.falter || KT.cal) && tf < KT.myth) return kClimb(tf);
    if (tf < KT.cal) return kMyth(tf);
    if (tf < KT.clue) return kCalamity(tf);
    if (tf < KT.grade) return kClue(tf);
    if (tf < KT.result) return kGrade(tf);
    if (tf < KT.react) return kResult(tf);
    if (tf < KT.victory) return kReact(tf);
    return kVictory(tf); }
  function kFilmT(t) { var ps = kPulses(), last = ps[ps.length - 1]; return t >= last ? t + kLastNominal() - last : t; }

  /* 0 -> ecu: ESTABLISHING (thin letterbox: the bars are the first tell), the EYE (first honest cue), the LADDER ignites 6/6, the ARM offers the chest (first time) or it stands on deck (repeat) */
  function kWide(t) { var close = KT.land !== null && t >= KT.land;
    if (close) return kClose(t);
    nightSky(HZK, 0, 60); moonAt(560, 84, 22); for (var k = 0; k < 12; k++) rect(X, 560 - 10 - k * 2, HZK + 4 + k * 5, 20 + k * 4, 2, k % 2 ? '#9CC0CC' : '#D4ECEC');
    var eo = t < KT.eye ? 0 : ease((t - KT.eye) / 300);
    if (t >= KT.eye) { seaEye(X, 400, HZK + 22, 64, Math.max(0.03, eo)); if (eo > 0.6) for (var i = 0; i < 9; i++) { if ((t - KT.eye - 300) / 60 < i) break; var u = i / 8, x = 210 + u * 380, y = HZK + 40 - Math.sin(u * PI) * 14; disc(X, x, y, 3, '#0B4F5E'); disc(X, x, y, 2, TEAL); } }
    deck(NAVY, 0.55); captain(X, CAPX - (t >= KT.eye + 200 ? 6 : 0), FEET, 'idle', idleTick(t));
    if (KT.arm === null) { chestAt(X, KC, CHX, KFY); brakka(CHX + 92, t >= KT.turn); }
    else if (t >= KT.arm) { var u2 = ease((t - KT.arm) / (KT.land - KT.arm - 100)), cy = lerp(60, KFY, u2), cx = lerp(420, CHX, u2);
      var dr = t - KT.arm; for (var j = 0; j < 6; j++) rect(X, 580 + j * 6, 170 + j * 8 + (dr / 8) % 20, 2, 8, SEA.tealL);
      chestAt(X, KC, cx, cy); offerArm(X, cx, cy - 94, ease((t - KT.arm) / 400)); }
    cam(1, 320, 180); letterbox(40);
    var lit = -1; if (t >= KT.run) lit = Math.min(5, Math.floor((t - KT.run) / ((KT.ignite - KT.run) / 5)));
    ladder(lit, { y: 52, noRank: lit < 5 }); }
  var HZK = 150;
  function brakka(x, look) { if (look) { var c = cv(120, 90), g = c.getContext('2d'); PEOPLE.draw(g, crew[0], 60, 86, { size: 'stage', anim: 'idle', tick: 0 }); X.save(); X.translate(x + 60, 0); X.scale(-1, 1); X.drawImage(c, 0, FEET - 86); X.restore(); }
    else PEOPLE.draw(X, crew[0], x, FEET, { size: 'stage', anim: 'idle', tick: 0 }); }
  /* the CLOSE-UP (4x): the arm sets the chest down GENTLY; KRAKEN'S CHEST 6/6 with the landing; the arm slides away; Brakka turns his head to the chest */
  function kClose(t) { var u = t - KT.land; nightSky(HZK, 0, 0); deck(NAVY, 0.5); glow(X, CHX, KFY - 46, 110, 70, TEAL, 0.4);
    var down = u < 150 ? R(4 * (1 - ease(u / 150))) : 0; shadowOn(X, CHX, FEET, 110);
    if (u > 150) { var w = R(20 + 60 * ease((u - 150) / 500)); rect(X, CHX - w, FEET + 2, 2 * w, 1, rgba(SEA.tealL, 0.5)); rect(X, CHX - w + 6, FEET + 4, 2 * w - 12, 1, rgba(SEA.tealL, 0.35)); }
    chestAt(X, KC, CHX, KFY - down);
    var out = ease(u / 500); if (out < 1) { var tp = [CHX + 46 + 140 * out, KFY - 84 - 90 * out]; arm(X, armPts([CHX + 300, KFY + 20], tp, [CHX + 200, KFY - 140], 0.42 * (1 - out), 14, -1), armRad(15), true); }
    brakka(CHX + 92, t >= KT.turn);
    cam(2, CHX, KFY - 50, u >= 150 && u < 184 ? 1 : 0);
    wordEdge("KRAKEN'S CHEST", 640, 108, 76, TEAL, FOAM, NAVY); word('6 / 6', 640, 156, 40, FOAM, { lw: 7 }); }
  /* THE BEAK LOCK (6x): pulses 500/400/300/220 (taps bring the next one early); frozen = the withheld still beat (a drop of seawater hangs) */
  function kLock(t, ps, still) { var n = ps.filter(function (p) { return p <= t; }).length, last = ps.filter(function (p) { return p <= t; }).pop(), pu = t - last, dark = clamp((t - KT.ecu) / 1400, 0, 1);
    nightSky(HZK, 0, 0); deck(NAVY, 0.55 + 0.3 * dark);
    var lift = pu < 66 ? 1 : 0, b = chestAt(X, KC, CHX, KFY - lift, { leak: FOAM, seam: Math.min(3, n), lockName: 'lock' });
    glow(X, CHX, b.top, 60 + 10 * n, 6 + 2 * n, TEAL, 0.25 + 0.1 * n);
    var gi = Math.max(0, 1 - pu / 260); glow(X, b.lock[0], b.lock[1], 16 + 14 * gi, 16 + 14 * gi, TEAL, 0.35 + 0.65 * gi);
    if (pu < 260) ringA(X, b.lock[0], b.lock[1], 8 + 34 * ease(pu / 260), 2, rgba(FOAM, 0.9 * (1 - pu / 260) + 0.1));
    var dy = still ? 6 : (t / 6) % 14; rect(X, b.lock[0] - 22, b.top + 2 + dy, 2, 3, SEA.tealL); rect(X, b.lock[0] - 22, b.top + 2 + dy, 2, 1, FOAM);   /* a drop of seawater (hangs in the still beat) */
    cam(3, b.lock[0], b.lock[1] - 2); }
  /* THE CLIMB (4x medium): COMMON..LEGENDARY felt in-betweens (100 ms each), each lifts the lid and adds a layer */
  function kClimb(t) { var tier = clamp(Math.floor((t - KT.climb) / 100), 0, 4), col = LAD[tier].c;
    nightSky(HZK, 0, 0, rgba(col, 0.06 + 0.03 * tier)); deck(NAVY, 0.5); glow(X, CHX, KFY - 70, 90, 60, col, 0.35 + 0.1 * tier);
    var b = chestAt(X, KC, CHX, KFY, { lift: 3 + 2 * tier, leak: col });
    var c = cam(2, CHX, KFY - 80), p0 = c.at(b.x0 + 18, b.y0 + 2), p1 = c.at(b.x1 - 18, b.y0 + 2);
    if (tier >= 1) pillar(p0[0], p1[0], p0[1], 0, col, 0.5 + 0.08 * tier, tier >= 2 ? '#FFFFFF' : null); letterbox(40); }
  /* MYTHICAL LANDS (wide: the moon turns crimson, the sea reflects it), held 700; then the honest FALTER (first time only): the beam sputters, the chest shakes, teal shows in the seam: it RISES next */
  function kMyth(t) { var fal = KT.falter !== null && t >= KT.falter, fu = fal ? t - KT.falter : 0;
    nightSky(HZK, 0, 40, 'rgba(122,10,40,0.30)'); nightSea(HZK, 0, 40, '#7A0A28'); moonAt(540, 112, 24, RED_MOON); for (var k = 0; k < 10; k++) rect(X, 530 - k * 2, HZK + 4 + k * 5, 20 + k * 4, 2, k % 2 ? '#7A0A28' : CRIM);
    deck('#2A0612', 0.45); captain(X, CAPX, FEET, 'idle', 0);
    var sh = fal ? (Math.floor(fu / 50) % 2 ? 1 : -1) : 0, b = chestAt(X, KC, CHX, KFY, { lift: 14, leak: fal && fu > 200 ? TEAL : '#FFC0CC', dx: sh });
    var c = cam(2, 420, 178), p0 = c.at(b.x0 + 24, b.y0 + 2), p1 = c.at(b.x1 - 24, b.y0 + 2), a = fal ? (Math.floor(fu / 80) % 2 ? 0.35 : 0.6) : 0.85;
    pillar(p0[0], p1[0], p0[1], 0, CRIM, a, '#FFC0CC'); letterbox(40);
    word('MYTHICAL', 800, 420, 80, CRIM, fal ? { alpha: 0.85 } : {}); }
  /* CALAMITY (wide, world event): the MAELSTROM opens around the ship (slow motion 25%), full letterbox, a two-tone impact frame (66 ms, never white), CALAMITY + 1 in 80,000 held 1,200 */
  function kCalamity(t) { var u = t - KT.cal, sl = u * 0.25, hz = 118, tilt = 0.03 * ease(u / 300), open = 0.35 + 0.65 * ease(sl / 200);
    nightSky(hz, tilt, 30); nightSea(hz, tilt, 20); maelstrom(X, 330, 214, 330, 70, open, 0.6 + sl / 300, hz, tilt, 1); glow(X, 330, 214, 120, 40, TEAL, 0.7);
    X.save(); X.translate(0, 40); deck(NAVY, 0.5); X.restore(); captain(X, CAPX, FEET + 40, 'idle', 0); var b = chestAt(X, KC, CHX, KFY + 40, { lift: 20, leak: FOAM, flood: 0 });
    sprayAt(X, CHX, b.y0, 40 + sl, 34, 11, [FOAM, SEA.tealL, TEAL]);
    if (u < 140) { /* THE BURST from the chest: 8 hard-edged teal rays + a foam ring, confined around the chest; the first 2 frames brighter */
      var bx = CHX, by = b.top + 20, br = 30 + 70 * ease(u / 140), hot = u < 66;
      for (var ri = 0; ri < 8; ri++) { var an = ri / 8 * TAU + 0.2, ca = Math.cos(an), sa = Math.sin(an), px = -sa, py = ca, r0 = 20, r1 = br * 1.2; /* a filled wedge: 8 art px wide at the chest, 4 at the tip (>= 8 screen px) */
        fillPoly(X, [[bx + ca * r0 + px * 4, by + sa * r0 * 0.75 + py * 4], [bx + ca * r1 + px * 2, by + sa * r1 * 0.75 + py * 2], [bx + ca * r1 - px * 2, by + sa * r1 * 0.75 - py * 2], [bx + ca * r0 - px * 4, by + sa * r0 * 0.75 - py * 4]], hot ? SEA.tealL : TEAL); }
      ringA(X, bx, by, br * 0.7, 3, hot ? FOAM : SEA.tealL); if (hot) glow(X, bx, by, 80, 60, FOAM, 0.5); }
    var c = cam(1, 320, 180), p0 = c.at(b.x0 + 18, b.y0 + 2), p1 = c.at(b.x1 - 18, b.y0 + 2); pillar(p0[0], p1[0], p0[1], 0, TEAL, 0.8, FOAM);
    letterbox(40 + 44 * ease(u / 200));
    if (t >= KT.calWord) { wordEdge('CALAMITY', 640, 230, 96, TEAL, FOAM, NAVY); word('1 in 80,000', 640, 282, 36, FOAM, { lw: 7 }); } }
  /* CLUE (6x card): the CLASS as a silhouette in the maelstrom's eye: a huge ANCHOR (>= 65% of the frame height) */
  function anchorSil() { var c = cv(64, 92), g = c.getContext('2d'), K = '#04060F';
    ringA(g, 32, 7, 6, 3, K); rect(g, 29, 12, 6, 70, K); rect(g, 12, 18, 40, 5, K); rect(g, 10, 17, 4, 7, K); rect(g, 50, 17, 4, 7, K);
    thick(g, [[6, 62], [12, 74], [22, 82], [32, 85], [42, 82], [52, 74], [58, 62]], 6, K);
    fillPoly(g, [[1, 66], [6, 54], [13, 66]], K); fillPoly(g, [[51, 66], [58, 54], [63, 66]], K); rect(g, 27, 82, 10, 5, K);
    return outlined(c, FOAM, 1); }
  var CARDK = cv(214, 120), CK = CARDK.getContext('2d');
  function kClue(t) { var u = t - KT.clue; CK.fillStyle = NAVY; CK.fillRect(0, 0, 214, 120); maelstrom(CK, 107, 78, 120, 40, 1, 1.1 + u / 900); glow(CK, 107, 78, 70, 30, TEAL, 0.5);
    var s = SIL.anchor || (SIL.anchor = anchorSil()), rise = u < 80 ? R((1 - ease(u / 80)) * -60) : 0; CK.drawImage(s, R(107 - s.width / 2), R(60 - s.height / 2) + rise);
    V.imageSmoothingEnabled = false; V.drawImage(CARDK, 0, 0, 214 * 6, 120 * 6); letterbox(80); }
  /* GRADE (6x close-up): F..A felt in-betweens (40 ms), stops on S: white-hot silver, double ring, 8 hard-edged rays, a larger cream letter; hit-stop 150; held 900 */
  var SMAT = { k: '#55607a', d: '#c2cce0', m: '#f4f8ff', l: '#ffffff', h: '#ffffff' };
  function sealS(G, x, y, r) { for (var i = 0; i < 8; i++) { var an = i / 8 * TAU + PI / 8, w = 0.16; fillPoly(G, [[x + Math.cos(an - w) * (r + 1), y + Math.sin(an - w) * (r + 1)], [x + Math.cos(an) * (r + 14), y + Math.sin(an) * (r + 14)], [x + Math.cos(an + w) * (r + 1), y + Math.sin(an + w) * (r + 1)]], i % 2 ? '#C2CCE0' : '#F4F8FF'); }
    ell(G, x, y, r + 1, r + 1, INK); ell(G, x, y, r, r, SMAT.d); ell(G, x, y, r - 1, r - 1, SMAT.m); ell(G, x, y, r - 3, r - 3, SMAT.k); ell(G, x, y, r - 4, r - 4, SMAT.l); ell(G, x, y, r - 5, r - 5, SMAT.d);
    ell(G, x, y, r - 6, r - 6, SMAT.k); ell(G, x, y, r - 7, r - 7, '#1A1424'); for (var j = 0; j < 12; j++) { var a2 = j / 12 * TAU; rect(G, x + Math.cos(a2) * (r - 2) - 1, y + Math.sin(a2) * (r - 2) - 1, 2, 2, j % 2 ? SMAT.l : SMAT.k); } }
  function kGrade(t) { var u = t - KT.grade, stop = t >= KT.sStop, i = Math.min(5, Math.floor(u / KT.spin)), sp = Math.abs(Math.cos(PI * ((u % KT.spin) / KT.spin))), wf = stop ? 1 : Math.max(0.1, sp);
    nightSky(HZK, 0, 0); deck(NAVY, 0.6); var sx = CHX + 60, sy = FEET - 30, r = 21, drop = stop ? (t - KT.sStop < 33 ? 3 : 6) : 0;
    glow(X, sx, sy, 56, 46, stop ? '#F4F8FF' : GMAT[i].l, stop ? 0.6 : 0.4);
    if (stop) { dustAt(X, sx, FEET - 1, t - KT.sStop - 150, 8, 16, SEA.tealL, 500); sealS(X, sx, sy + drop, r); } else sealArt(X, sx, sy, r, i, wf);
    var c = cam(3, sx, FEET - 40, stop && t - KT.sStop < 50 ? 1 : 0);
    if (stop) { var p = c.at(sx, sy + drop); word('S', p[0], p[1] + r * 6 * 0.62, R(r * 6 * 1.6), CREAM, { lw: 10 }); } else sealLetter(c, sx, sy, r, i, wf); }
  /* RESULT CARD (4x, dark field): THE WORLD ANCHOR in its CALAMITY dress + name (one beat); ATK +600; +212% +1,200; the S seal on screen; held 1,500 */
  function kResult(t) { var u = t - KT.result; CX.fillStyle = '#070A18'; CX.fillRect(0, 0, 320, 180); glow(CX, 100, 96, 110, 80, TEAL, 0.35);
    var d = B2.dressed(M4ART.worldanchor, 30, 6, 0); CX.imageSmoothingEnabled = false; CX.drawImage(d.c, R(100 - d.bcx), R(96 - d.bcy));
    sealS(CX, 240, 40, 16); cardBlit(); word('S', 960, 160 + 16 * 4 * 0.62, R(16 * 4 * 1.6), CREAM, { lw: 10 });
    wordEdge('THE WORLD ANCHOR', 960, 340, 70, TEAL, FOAM, NAVY);
    if (t >= KT.atk) word('ATK 9,860', 960, 412, 50, FOAM, { lw: 8 });
    if (t >= KT.pct) { word('+212% vs yours', 960, 492, 60, '#5CE06A'); word('1 in 80,000', 960, 540, 30, '#86F2E6', { lw: 6 }); } }
  /* REACTION (500 ms cut, after the result): two crew faces */
  var CARDR = cv(128, 72), CR = CARDR.getContext('2d');
  /* AMAZED: wide eyes (bigger whites, a small pupil), brows up, an open mouth; painted over the bust at its own art px */
  function amazed(G, ox, oy, eyes, mouth, mask) { eyes.forEach(function (e) { var x = ox + e[0], y = oy + e[1]; rect(G, x - 1, y - 2, 6, 6, INK); rect(G, x, y - 1, 4, 4, '#F4FFFC'); rect(G, x + 1, y, 2, 2, INK); rect(G, x, y - 1, 1, 1, '#FFFFFF'); rect(G, x - 1, y - 4, 6, 1, INK); });
    var mx = ox + mouth[0], my = oy + mouth[1]; rect(G, mx, my, 4, 4, INK); rect(G, mx + 1, my + 1, 2, 2, mask ? '#5A0A14' : '#8A2A2A'); }
  function kReact(t) { var u = t - KT.react; CR.fillStyle = '#0B2A3A'; CR.fillRect(0, 0, 128, 72); glow(CR, 64, 36, 70, 40, TEAL, 0.35);
    var y0 = 20 - (u < 66 ? 2 : 0), y1 = 20 - (u >= 100 && u < 166 ? 2 : 0);
    PEOPLE.draw(CR, crew[0], 18, y0, { size: 'bust', k: 1 }); amazed(CR, 18, y0, [[13, 16], [20, 16]], [17, 21], true); PEOPLE.draw(CR, crew[1], 82, y1, { size: 'bust', k: 1 }); amazed(CR, 82, y1, [[14, 17], [21, 17]], [16, 22]);
    V.imageSmoothingEnabled = false; V.drawImage(CARDR, 0, 0, 1280, 720); letterbox(40); }
  /* VICTORY HOLD (wide): the maelstrom closes into a calm teal ring, the moon returns, he shoulders the anchor, the crew cheer; until a tap */
  function kVictory(t) { var u = t - KT.victory; nightSky(HZK, 0, 60); moonAt(560, 84, 22); maelstrom(X, 330, HZK + 30, 330, 30, Math.max(0.2, 0.6 - u / 2000), 0.2 + u / 3000, HZK, 0); deck(NAVY, 0.4);
    var vt = Math.min(lastTick('victory'), Math.floor(u / 90)), h = hand('victory', vt); captain(X, 300, FEET, 'victory', vt); wpn(X, 'worldanchor', 300 + h.dx, FEET + h.dy, 330, 6);
    var ct = Math.floor(u / 140) % Math.max(1, PEOPLE.len(crew[0], 'victory')); PEOPLE.draw(X, crew[0], 200, FEET, { size: 'stage', anim: 'victory', tick: ct }); PEOPLE.draw(X, crew[1], 420, FEET, { size: 'stage', anim: 'victory', tick: (ct + 2) % Math.max(1, PEOPLE.len(crew[1], 'victory')) });
    sprayAt(X, 320, 60, u % 1600, 30, 21, [FOAM, SEA.tealL]); cam(1, 320, 180); letterbox(40); ladder(5, { y: 52, noRank: true }); }
  var KBEATS = (function () { var ps = [KT.ecu], q = KT.ecu; KT.I.forEach(function (iv) { q += iv; ps.push(q); }); var last = q, L = [];
    L.push(['establishing: night, flat sea, thin letterbox, ladder dark', 0, KT.eye, 0]); L.push(['TEAL EYE opens (first honest cue)', KT.eye, KT.ignite, 1]);
    L.push(['ladder runs up (felt)', KT.run, KT.ignite, 0]); L.push(["ladder IGNITES 6 / 6 KRAKEN'S", KT.ignite, KT.land !== null ? KT.land : KT.ecu, 1]);
    if (KT.land !== null) { L.push(['the arm rises and offers the chest', KT.arm, KT.land, 0]); L.push(["close-up 4x: lands gently + KRAKEN'S CHEST 6 / 6", KT.land, KT.ecu, 1, 'epic']); }
    L.push(['crew mate turns his head to the chest', KT.turn, KT.ecu, 0]);
    ps.forEach(function (p, i) { L.push(['beak lock: pulse ' + (i + 1) + (i === 0 ? ' (push to 6x)' : ''), p, ps[i + 1] || last + KT.still, 0]); });
    L.push(['withheld still beat (a drop hangs)', last, KT.climb, 0]);
    ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY'].forEach(function (n, i) { L.push(['climb: ' + n + ' (felt)', KT.climb + i * 100, KT.climb + i * 100 + 100, 0]); });
    L.push(['MYTHICAL lands: the moon turns crimson', KT.myth, KT.falter !== null ? KT.falter : KT.cal, 1, 'epic']);
    if (KT.falter !== null) L.push(['honest falter (it rises next)', KT.falter, KT.cal, 0]);
    L.push(['the maelstrom opens (moves first) + impact frame', KT.cal, KT.calWord, 0]); L.push(['CALAMITY + 1 in 80,000 (slow motion, full letterbox)', KT.calWord, KT.clue, 1, 'epic']);
    L.push(['clue: the ANCHOR silhouette risen', KT.clueUp, KT.grade, 1]); L.push(['grade spin F E D C B A (felt)', KT.grade, KT.sStop, 0]); L.push(['grade S stamps (hit-stop 150)', KT.sStop, KT.result, 1, 'epic']);
    L.push(['result: THE WORLD ANCHOR fills + NAME (one beat)', KT.result, KT.react, 1]); L.push(['result: ATK 9,860', KT.atk, KT.react, 1]); L.push(['result: +212% vs yours (last element)', KT.pct, KT.react, 1, 'final']);
    L.push(['reaction cut: two crew faces', KT.react, KT.victory, 0]); L.push(['victory hold (until tap)', KT.victory, KT.victory + 2000, 0]); return L; })();

  /* ================================================ beats (for the hold table): film ms; mustRead = a fact the eye must read */
  var BEATS = {
    gold: [['tell: gold light under the water', 0, TG.swell, 0], ['ladder: slot 2 / 6 (GOLD) lights', TG.lit, TG.land, 1], ['throw: spout + spin + coins', TG.swell, TG.land, 0],
      ['land: squash + hit-stop 120 + GOLD CHEST 2 / 6', TG.land, TG.ecu, 1, 'epic'], ['lock: pulse 1 (push to 6x)', 1700, 2200, 0], ['lock: pulse 2', 2200, 2600, 0], ['lock: pulse 3', 2600, 2900, 0], ['lock: pulse 4', 2900, 3150, 0], ['lock: pulse 5 -> FREEZE', TG.freeze, TG.crack, 0],
      ['climb: crack + COMMON', TG.crack, TG.unc, 0], ['climb: UNCOMMON', TG.unc, TG.rare, 0], ['climb: RARE', TG.rare, TG.epic, 0], ['EPIC lands (push 6x)', TG.epic, TG.legend, 1],
      ['LEGENDARY: beam + slow motion + letterbox', TG.legend, TG.lword, 0], ['LEGENDARY word + 1 in 400', TG.lword, TG.clue, 1, 'epic'], ['clue: polearm silhouette risen', TG.clueUp, TG.grade, 1],
      ['grade spin F E D C B', TG.grade, TG.aStop, 0], ['grade A stamps (hit-stop 150)', TG.aStop, TG.result, 1, 'epic'],
      /* result-card elements stay on screen: each beat ends with the card hold */
      ['result: weapon fills + NAME (one beat)', TG.result, TG.react, 1], ['result: ATK 1,240', TG.atk, TG.react, 1], ['result: +38% vs yours (last element)', TG.pct, TG.react, 1, 'final'],
      ['reaction cut: captain grins', TG.react, TG.victory, 0], ['victory hold (until tap)', TG.victory, TG.victory + 2000, 0]],
    regular: [['padlock rattle 1', TR.r1, TR.r1 + 100, 0], ['padlock rattle 2', TR.r2, TR.r2 + 100, 0], ['lid pops', TR.pop, TR.common, 0], ['COMMON + ladder 1 / 6', TR.common, TR.item, 1],
      ['RUSTED CUTLASS pops up, turns once', TR.item, TR.result, 0], ['result: name + D seal + -8%', TR.result, TR.end, 1]], kraken: KBEATS };
  var SPEC = { 'ladder: slot 2 / 6 (GOLD) lights': 450, 'land: squash + hit-stop 120 + GOLD CHEST 2 / 6': 800, 'EPIC lands (push 6x)': 600, 'LEGENDARY word + 1 in 400': 900, 'clue: polearm silhouette risen': 500,
    'grade A stamps (hit-stop 150)': 700, 'result: +38% vs yours (last element)': 1500, 'COMMON + ladder 1 / 6': 500, 'result: weapon fills + NAME (one beat)': 1500, 'result: ATK 1,240': 1500, 'result: name + D seal + -8%': 1500 };
  function beats() { return BEATS[FILM].map(function (b) { return { name: b[0], start: R(b[1] * SPEED), end: R(b[2] * SPEED), hold: R((b[2] - b[1]) * SPEED), spec: SPEC[b[0]] ? R(SPEC[b[0]] * SPEED) : null, mustRead: !!b[3], kind: b[4] || (b[3] ? 'landing' : 'felt') }; }); }
  var END = FILM === 'gold' ? TG.victory + 2000 : FILM === 'kraken' ? KT.victory + 2000 : TR.end, RESULT = FILM === 'gold' ? TG.result : FILM === 'kraken' ? KT.result : TR.result;

  /* ================================================ clock, input, loop */
  var t0 = performance.now(), frozen = TFIX !== undefined ? +TFIX : null, done = false, btn = document.getElementById('replay');
  function now() { return frozen !== null ? frozen : performance.now() - t0; }
  function seek(ms) { if (frozen !== null) frozen = ms; else t0 = performance.now() - ms; done = false; }
  function draw(real) { var t = real / SPEED; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.clearRect(0, 0, AW, AH); V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1; V.fillStyle = '#000'; V.fillRect(0, 0, SW, SH);
    try { if (FILM === 'kraken') krakenFrame(done ? END : t); else if (FILM === 'gold') goldFrame(done ? END : t); else regularFrame(done ? TR.result + 400 : Math.min(t, TR.end + 100000)); } catch (e) { ERR.push(e.message + ' @' + R(t)); }
    var end = FILM === 'gold' ? TG.victory : FILM === 'kraken' ? KT.victory : TR.end; btn.style.display = ((FILM === 'kraken' ? kFilmT(t) : t) >= end || done) ? 'block' : 'none'; }
  function onTap(e) { if (e.target === btn) return; var real = now(), t = real / SPEED; if (real < 1000) return;
    if (FILM === 'gold' && t >= TG.ecu && t < TG.freeze) { taps.push(t); return; }
    if (FILM === 'kraken') { var ps = kPulses(), lastP = ps[ps.length - 1]; if (t >= KT.ecu && t < lastP) { kTaps.push(t); return; }   /* strike the beak lock: the next pulse comes now (outcome unchanged) */
      var tf = kFilmT(t); if (tf < KT.result) return seek((KT.result - (kLastNominal() - lastP)) * SPEED); if (tf < KT.victory) return seek((KT.victory - (kLastNominal() - lastP)) * SPEED); done = true; return; }   /* strike the lock: an early pulse; the timeline (and the outcome) does not change */
    if (t < RESULT) return seek(RESULT * SPEED);
    if (FILM === 'gold' && t < TG.victory) return seek(TG.victory * SPEED);
    done = true; }
  S.addEventListener('pointerdown', onTap);
  btn.addEventListener('click', function () { taps = []; kTaps = []; seek(0); });
  function loop() { draw(now()); requestAnimationFrame(loop); }
  function lum() { var d = V.getImageData(0, 0, SW, SH).data, s = 0, n = 0; for (var i = 0; i < d.length; i += 64) { s += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]); n++; } return s / n / 255; }
  var SIL = {};
  /* the CLUE: a drawn LONG POLEARM (shaft 3 art px wide, a lamp head on top), 92 art px tall with its outline = 77% of the 6x frame, all inside the letterbox */
  function polearm() { var c = cv(26, 90), g = c.getContext('2d'), K = '#140C04';
    rect(g, 11, 22, 3, 64, K); rect(g, 10, 85, 5, 5, K); rect(g, 9, 54, 7, 3, K); rect(g, 9, 60, 7, 2, K);
    rect(g, 8, 19, 9, 3, K); rect(g, 6, 8, 13, 11, K); rect(g, 8, 6, 9, 2, K); rect(g, 4, 10, 2, 7, K); rect(g, 19, 10, 2, 7, K);
    rect(g, 10, 2, 5, 4, K); rect(g, 11, 0, 3, 2, K);
    var o = outlined(c, GOLD, 1); return { c: o, x0: 0, x1: o.width, y0: 0, y1: o.height }; }
  var R3 = window.R3 = { ready: false, film: FILM, speed: SPEED, t: now, seek: function (ms) { seek(ms); draw(now()); }, beats: beats, lum: lum, errors: function () { return ERR.slice(); },
    render: function (ms) { var f = frozen; frozen = ms; draw(ms); frozen = f; }, tap: function () { onTap({ target: S }); } };
  function boot() { var ks = { sky: 'deck-sky.png', us: 'deck-us.png', deck: 'deck-deck.png', card: '../slice2/hud-card-tide.png' }, n = 0, N = Object.keys(ks).length;
    Object.keys(ks).forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { if (++n === N) go(); }; im.src = ks[k]; IMG[k] = im; }); }
  function go() { PEOPLE.ready(function () { me = PEOPLE.avatar(); crew = [PEOPLE.crewmate('brakka'), PEOPLE.crewmate('tide')];
    function wait() { if (!window.B2 || !B2.ready) return setTimeout(wait, 50);
      document.fonts.load('40px "Jersey 25"').then(function () { big(0); big(1); for (var i = 0; i < 6; i++) small(i);
        SIL.lance = polearm(); SIL.lanceR = silhouette('lighthouse', 45, '#140C04', GOLD);
        t0 = performance.now(); R3.ready = true; loop(); }); }
    wait(); }); }
  boot();
})();
