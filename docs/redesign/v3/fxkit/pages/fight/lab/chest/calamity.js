/* CALAMITY: three readable top-tier reveals (brief 092, 2026-12-15). Full colour, big shapes, the chest the brightest thing on screen.
   A 640 x 360 art canvas shown at 2x on a 1280 x 720 stage (the chest lab's deck layers, its chest, the captain from PEOPLE).
   Every frame is a pure function of (concept, ms). One colossal element per concept (the rule from brainstorm 58: ONE new thing over MYTHICAL):
     sea    THE SEA OPENS   two towering walls of water, a pillar lifts the chest into a gold shaft, the sky red-violet
     sky    THE SKY BREAKS  the dusk sky cracks like glass, a giant eye looks down through the hole, the shards fall as coins
     kraken THE KRAKEN'S GIFT a colossal kraken (sculpt kit bake) rises, a tentacle lays the chest on the deck, its eye floods the scene teal
   window.CALAMITY = { concepts, DUR, play(ctx, opts, done), frame(ctx, concept, ms), ready(fn), measure(concept, ms), chestAt(concept, ms), errors() }
   play: ctx = a 2D context of a 1280 x 720 canvas; opts = { concept: 'sea'|'sky'|'kraken' }; done() is called once after DUR ms. Returns { stop() }.
   Needs (loaded before this file): shared/state.js, shared/people.js, ../art/seaking/sculpt.js, ../art/seaking/kit.js.
   099: 'sky' is THE calamity: thick FILLED molten fissures (gold-orange core, deep red edge), the eye closes and the hole SEALS (nothing lingers),
        the coins fall around the chest (never on the captain), the chest GROWS to exactly 2x and is the brightest thing on screen.
   HOST CONTRACT (099, added; old calls unchanged) for 'sky' and 'sea': opts.host = { backdrop(ctx, ms), chest(ctx, x, y, scale, t, state), chestPos: { x, y, scale },
     captain(ctx, ms, pose) optional ('idle' | 'crouch'), mask optional (canvas; opaque = the host's foreground drawn back over the sky effects; default = the lab's
     deck-us + deck-deck layers) }. Host calls get a 1280 x 720 ctx with an identity transform. Hosted: the host's backdrop replaces the deck pictures, the
     moods are tints over it that start from 0 (no cut) and lift again by the end; the HOST's chest starts at chestPos, grows (sky) or rides the pillar (sea:
     the Deep-Sea arrival, teal light), and is back at chestPos at its own scale on the last frame; done({ chest: 'host', pos: chestPos }).
     'kraken' ignores the host. frame(ctx, concept, ms, host), measure(concept, ms, host), chestAt(concept, ms, host): host optional. */
(function () {
  'use strict';
  var AW = 640, AH = 360, R = Math.round, DUR = 5800, WORD0 = 3300, WORD1 = 4300;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }

  var CAPX = 150, FEET = 252, CX = 268, CBY = 254, HZ = 160;   // captain, chest on deck, horizon (art px)
  var base = (document.currentScript && document.currentScript.src || '').replace(/calamity\.js.*$/, '');
  /* 099: the work canvas is 1280 x 720 and X draws in art px under a 2x transform (same look; lets the host draw at full resolution).
     SOLID shapes that are not whole rects (shards, the void, the eye) are drawn on SOL, an art-res canvas, then blitted at exactly 2x: they stay on the 2-px grid. */
  var art = document.createElement('canvas'); art.width = AW * 2; art.height = AH * 2; var X = art.getContext('2d'), WX = X; X.imageSmoothingEnabled = false;
  var SKYC = document.createElement('canvas'); SKYC.width = AW; SKYC.height = AH; var SX = SKYC.getContext('2d'); SX.imageSmoothingEnabled = false;
  var SOL = document.createElement('canvas'); SOL.width = AW; SOL.height = AH; var SOLX = SOL.getContext('2d'); SOLX.imageSmoothingEnabled = false;
  var FG = document.createElement('canvas'); FG.width = AW * 2; FG.height = AH * 2; var FX = FG.getContext('2d'); FX.imageSmoothingEnabled = false;
  var HCC = document.createElement('canvas'); HCC.width = 1280; HCC.height = 720; var HCX = HCC.getContext('2d'); HCX.imageSmoothingEnabled = false;
  var H = null, HB = null, DEF = null;   // H = host (or null); HB = the host chest's opaque box at its own scale { w, h } in host px
  var IMG = {}, me = null, KR = null, ok = false, waiters = [], ERR = [];
  DEF = { CAPX: CAPX, FEET: FEET, CX: CX, CBY: CBY };
  function hostBox(h) { if (HB && HB.h === h && HB.sc === h.chestPos.scale) return HB;
    var c = document.createElement('canvas'); c.width = 1280; c.height = 720; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; var b = { w: 140, h: 110 };
    try { h.chest(g, 640, 600, h.chestPos.scale, 0, 'closed'); var d = g.getImageData(0, 0, 1280, 720).data, x0 = 1e9, x1 = -1, y0 = 1e9;
      for (var y = 0; y < 720; y++) for (var x = 0; x < 1280; x++) if (d[(y * 1280 + x) * 4 + 3] >= 250) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; }
      if (x1 > x0) b = { w: x1 - x0 + 1, h: 600 - y0 }; } catch (e) { ERR.push('host.chest: ' + e.message); }
    HB = { h: h, sc: h.chestPos.scale, w: b.w, hh: b.h }; return HB; }
  function setHost(h, cn) {
    H = h && h.backdrop && h.chestPos && cn !== 'kraken' ? h : null;
    if (!H) { CAPX = DEF.CAPX; FEET = DEF.FEET; CX = DEF.CX; CBY = DEF.CBY; return; }
    CX = H.chestPos.x / 2; CBY = H.chestPos.y / 2; CAPX = CX - 118; FEET = CBY - 2; if (H.chest) hostBox(H);
  }
  function hostCall(fn) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; try { fn(X); } catch (e) { if (ERR.length < 50) ERR.push('host: ' + e.message); } X.restore(); X.imageSmoothingEnabled = false; }
  var MASK = null;
  function maskCanvas() { if (H && H.mask) return H.mask; if (MASK) return MASK; MASK = document.createElement('canvas'); MASK.width = AW; MASK.height = AH; var g = MASK.getContext('2d'); g.drawImage(IMG.us, 0, 0); g.drawImage(IMG.deck, 0, 0); return MASK; }
  function snapFG() { FX.setTransform(1, 0, 0, 1, 0, 0); FX.globalCompositeOperation = 'source-over'; FX.clearRect(0, 0, FG.width, FG.height); FX.drawImage(maskCanvas(), 0, 0, FG.width, FG.height);
    FX.globalCompositeOperation = 'source-in'; FX.drawImage(art, 0, 0); FX.globalCompositeOperation = 'source-over'; }
  function pasteFG() { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(FG, 0, 0); X.restore(); }
  /* the backdrop: the host's world or the deck's sky picture */
  function back(t) { if (H) hostCall(function (g) { H.backdrop(g, t); }); else X.drawImage(IMG.sky, 0, 0); }
  function endFade(t) { return H ? 1 - eio(seg(t, 4900, 5750)) : 1; }   // hosted: the moods lift so the last frame is the host's own scene
  function startIn(t) { return H ? eo(seg(t, 0, 320)) : 1; }             // hosted: MYTHICAL fades in from the host's scene (no cut)
  /* draw on the art-res solid layer: fn runs with X pointed at SOL; then SOL is blitted at exactly 2x */
  function solid(fn) { SOLX.setTransform(1, 0, 0, 1, 0, 0); SOLX.clearRect(0, 0, AW, AH); SOLX.globalCompositeOperation = 'source-over'; SOLX.globalAlpha = 1; var keep = X; X = SOLX; try { fn(); } finally { X = keep; } X.drawImage(SOL, 0, 0); }
  /* the chest, grown by g (1 = its own size; 2 = exactly twice: whole multiples at rest), with its light. Standalone: the lab chest; hosted: the host's.
     Returns its box in art px { x, by, w, h }. */
  function growChest(x, by, col, t, gk, o) {
    o = o || {}; var la = o.light === undefined ? 1 : o.light;
    if (!H) { X.save(); X.translate(x, by); X.scale(gk, gk); X.translate(-x, -by); if (la > 0) litChest(x, by, col, t, o); else chest(x, by, o.sq); X.restore(); return { x: x, by: by, w: 70 * gk, h: 56 * gk }; }
    var b = H.chest ? hostBox(H) : { w: 140, hh: 110 }, w = b.w / 2 * gk, h = b.hh / 2 * gk, k = (o.k || 1) * (1 + 0.07 * Math.sin(t / 85)) * Math.max(1, w / 70);
    if (la > 0) { X.globalCompositeOperation = 'lighter'; for (var i = 0; i < 5; i++) ellRows(x, by - h * 0.45, (44 + i * 15) * k, (30 + i * 10) * k, rgba(col, 0.085 * la)); X.globalCompositeOperation = 'source-over';
      if (!o.noRays) { X.save(); X.globalAlpha = la; rays(x, by - h * 0.6, col, 1, R(60 * k)); X.restore(); } }
    if (H.chest) { HCX.setTransform(1, 0, 0, 1, 0, 0); HCX.clearRect(0, 0, 1280, 720); try { H.chest(HCX, 640, 600, H.chestPos.scale, t, o.state || 'closed'); } catch (e) { if (ERR.length < 50) ERR.push('host.chest: ' + e.message); }
      var sq = o.sq || 0, gx = gk * (1 + sq * 0.03), gy = gk * (1 - sq * 0.03);
      X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; X.drawImage(HCC, 0, 0, 1280, 720, R(x * 2 - 640 * gx), R(by * 2 - 600 * gy), R(1280 * gx), R(720 * gy)); X.restore(); }
    if (la > 0) { var sy = by - h * 0.55, st = R((7 + 3 * Math.sin(t / 70)) * Math.max(1, gk * 0.8)); X.globalAlpha = la; rect(x - st, sy - 1, 2 * st, 2, '#FFFFFF'); rect(x - 1, sy - st, 2, 2 * st, '#FFFFFF'); rect(x - 2, sy - 2, 4, 4, '#FFFFFF'); X.globalAlpha = 1; }
    return { x: x, by: by, w: w, h: h };
  }
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });

  /* ------------------------------------------------ drawing helpers */
  function rect(x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(h1, h2, u) { var a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), f = function (s) { return R(lerp((a >> s) & 255, (b >> s) & 255, clamp(u, 0, 1))); }; return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); }
  function ellRows(cx, cy, rx, ry, fill) { X.fillStyle = fill; for (var dy = -R(ry); dy <= R(ry); dy++) { var w = rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry))); if (w >= 0.5) X.fillRect(R(cx - w), R(cy + dy), R(2 * w), 1); } }
  function disc(cx, cy, r, fill) { ellRows(cx, cy, r, r, fill); }
  function pxLine(x0, y0, x1, y1, w, c) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); X.fillStyle = c; for (var i = 0; i <= n; i++) X.fillRect(R(lerp(x0, x1, i / n) - w / 2), R(lerp(y0, y1, i / n) - w / 2), w, w); }
  function overlay(op, col, a, x, y, w, h) { if (a <= 0) return; X.globalCompositeOperation = op; X.fillStyle = rgba(col, a); X.fillRect(x || 0, y || 0, w || AW, h || AH); X.globalCompositeOperation = 'source-over'; }
  /* a banded sky (whole-pixel bands like the deck's own sky), drawn over y 0..HZ */
  function skyBands(cols, a) { if (a <= 0) return; var h = HZ / cols.length; X.globalAlpha = a; for (var i = 0; i < cols.length; i++) rect(0, i * h, AW, h + 1, cols[i]); X.globalAlpha = 1; }

  /* ------------------------------------------------ the chest (the lab's 70 x 54 chest, closed, lit from inside) */
  var INK = '#140C1C', WD = '#4A2E1A', WM = '#6B4428', WL = '#86592C', WH = '#AC7A40', IR = '#4A5468', IL = '#9AA6B8', ID = '#262A36', BR = '#C98A1C', BL = '#FFE27A', BD = '#8A5A14';
  function chest(cx, by, sq) {
    sq = sq || 0; var w = 70 + sq * 2, bh = 34 - sq, x0 = R(cx - w / 2), bt = by - bh; cx = x0 + w / 2;
    rect(x0, bt, w, bh, INK); rect(x0 + 1, bt + 1, w - 2, bh - 2, WM);
    for (var y = bt + 1; y < by - 2; y += 8) { rect(x0 + 1, y, w - 2, 1, WL); if (y + 7 < by - 1) rect(x0 + 1, y + 7, w - 2, 1, WD); }
    rect(x0 + 1, by - 3, w - 2, 2, WD);
    [x0 + 8, x0 + w - 14].forEach(function (bx) { rect(bx, bt, 6, bh, INK); rect(bx + 1, bt + 1, 4, bh - 2, IR); rect(bx + 1, bt + 1, 1, bh - 2, IL); rect(bx + 4, bt + 1, 1, bh - 2, ID); for (var ry = bt + 4; ry < by - 3; ry += 7) rect(bx + 2, ry, 2, 2, IL); });
    rect(x0, by - 7, 6, 7, INK); rect(x0 + 1, by - 6, 4, 5, IR); rect(x0 + w - 6, by - 7, 6, 7, INK); rect(x0 + w - 5, by - 6, 4, 5, IR);
    var lx = R(cx - 7), ly = bt - 4; rect(lx, ly, 14, 17, INK); rect(lx + 1, ly + 1, 12, 15, BR); rect(lx + 1, ly + 1, 12, 1, BL); rect(lx + 1, ly + 1, 1, 15, BL); rect(lx + 1, ly + 14, 12, 2, BD);
    rect(cx - 2, ly + 4, 4, 4, '#FFFFFF'); rect(cx - 1, ly + 8, 2, 5, '#FFFFFF');
    var lt = bt - 20;
    for (var j = 0; j < 20; j++) { var ins = j === 0 ? 4 : j === 1 ? 2 : j === 2 ? 1 : 0; rect(x0 + ins, lt + j, w - 2 * ins, 1, INK); if (j > 0 && j < 19) rect(x0 + ins + 1, lt + j, w - 2 * ins - 2, 1, j < 4 ? WH : j % 6 === 0 ? WD : j % 6 === 1 ? WL : WM); }
    [x0 + 8, x0 + w - 14].forEach(function (bx) { rect(bx, lt + 1, 6, 19, INK); rect(bx + 1, lt + 2, 4, 17, IR); rect(bx + 1, lt + 2, 1, 17, IL); });
    /* the gap: 2 px of white light between lid and body */
    rect(x0 + 1, bt - 3, w - 2, 3, '#FFFFFF');
  }
  /* the chest with its light: a halo behind (its own light, on 'lighter'), a fan of rays, the chest, a flare along the gap and a star on the keyhole */
  function rays(cx, gy, col, L, len) {
    for (var s = 0; s < len * 0.45; s++) { var hw = 38 + s * 0.6; X.fillStyle = rgba(col, (0.10 + 0.16 * L) * (1 - s / (len * 0.45))); X.fillRect(R(cx - hw), R(gy - s), R(2 * hw), 1); }
    for (var i = 0; i < 5; i++) { var an = -0.75 + 1.5 * i / 4; X.fillStyle = rgba(col, 0.14 + 0.2 * L); for (var s2 = 0; s2 < len; s2++) { var y = gy - s2, x = cx + Math.sin(an) * (s2 * 1.1 + 20), w = 6 + s2 * 0.22; X.fillRect(R(x - w / 2), R(y), R(w), 1); } }
  }
  function litChest(x, by, col, t, o) {
    o = o || {}; var k = (o.k === undefined ? 1 : o.k) * (1 + 0.07 * Math.sin(t / 85)), gy = by - 37;
    X.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 5; i++) ellRows(x, by - 26, (44 + i * 15) * k, (30 + i * 10) * k, rgba(col, 0.085));
    X.globalCompositeOperation = 'source-over';
    if (!o.noRays) rays(x, gy, col, 1, R(60 * k));
    chest(x, by, o.sq);
    var fl = 52 + 26 * k; rect(x - fl, gy + 1, 2 * fl, 2, rgba('#FFFFFF', 0.75)); rect(x - fl * 0.6, gy, 1.2 * fl, 4, rgba('#FFFFFF', 0.5));
    var sy = by - 30, s = R(7 + 3 * Math.sin(t / 70));
    rect(x - s, sy - 1, 2 * s, 3, '#FFFFFF'); rect(x - 1, sy - s, 3, 2 * s, '#FFFFFF');
  }
  function pool(x, y, r, col, a) { X.fillStyle = rgba(col, a); for (var dy = -5; dy <= 5; dy++) { var w = Math.sqrt(Math.max(0, 1 - dy * dy / 30)) * r; X.fillRect(R(x - w), R(y + dy), R(2 * w), 1); } }

  /* ------------------------------------------------ the scene */
  function drawCaptain(t, still) {
    var an = 'idle', tk = Math.floor(t / 100) % Math.max(1, PEOPLE.len(me, 'idle'));
    if (!still && t > 650 && t < 4400) { an = 'crouch'; tk = 0; }
    if (H && H.captain) { hostCall(function (g) { H.captain(g, t, an); }); return; }
    PEOPLE.draw(X, me, CAPX, FEET, { size: 'stage', anim: an, tick: tk, noWeapon: true });
  }
  /* MYTHICAL as the start (what the ladder already showed): red sky, lit swells */
  function mythSky(t, a) {
    if (a <= 0) return; overlay('color', '#C01040', 0.7 * a, 0, 0, AW, 155);
    for (var sw = 0; sw < 7; sw++) { var sy = 162 + sw * 6, off = (t * 0.03 * (1 + sw * 0.3) + sw * 70) % 160; X.fillStyle = rgba('#FF6A8A', (0.25 + 0.1 * Math.sin(t / 200 + sw)) * a); for (var sx = -160 + off; sx < AW; sx += 160) X.fillRect(R(sx), sy, 70 - sw * 4, 1); }
  }
  /* the step from MYTHICAL to CALAMITY on the chest: a white flare at 300 ms */
  function stepFlare(x, y, t) { var a = t - 300; if (a < 0 || a > 260) return; var u = a / 260, fc = LASTCN === 'sky' ? '#FFFFFF' : '#E8FFF9'; rect(x - 120 * eo(u) - 40, y, 240 * eo(u) + 80, 3, rgba(fc, 1 - u)); disc(x, y, 30 * eo(u), rgba(fc, 0.35 * (1 - u))); }   // brief 101: foam, not white, outside 'sky'
  var LASTCN = null;
  function sparks(x, y, age, n, col, seed, sp) {
    if (age < 0 || age > 600) return; var s = age / 1000;
    for (var i = 0; i < n; i++) { var an = hash(i, seed) * 6.283, v = (60 + hash(i, seed + 1) * 140) * (sp || 1), px = x + Math.cos(an) * v * s, py = y + Math.sin(an) * v * s * 0.8 + 220 * s * s; rect(px, py, 3, 3, col); }
  }
  function dust(x, y, age, n) { if (age < 0 || age > 600) return; var u = age / 600;
    for (var i = 0; i < n; i++) { var sd = i % 2 ? 1 : -1, sp = 20 + hash(i, 5) * 50, px = x + sd * (30 + sp * eo(u)), py = y - 2 - hash(i, 6) * 8 - 10 * eo(u), s = R((3 + hash(i, 7) * 5) * (1 - u * 0.8)); if (s >= 1) rect(px - s / 2, py - s / 2, s, s, u < 0.5 ? '#D8B888' : '#A88A68'); } }

  /* ================================================ C1 THE SEA OPENS */
  var RVD = ['#0B1026', '#04101E', '#061828', '#082234', '#0A2C40', '#0E3A4C', '#124A58', '#186060'];   // hosted sea (deep-sea arrival): abyss-teal bands
  var SHP = { gold: ['#FFB040', '#FFC458', '#FFD88A', '#FFE6A0'], deep: ['#19D3C5', '#5CE8DA', '#19D3C5', '#E8FFF9'] }   /* brief 101: exactly the CALAMITY sea palette (navy #0B1026, teal #19D3C5, foam #E8FFF9) */, SHAFT_COL = '#FFC458';
  var RV = ['#14041C', '#260826', '#3C0A30', '#560E38', '#741640', '#962244', '#B83446', '#D85240'];
  var SEA_TOP = 150;   // brief 101: hosted, the pillar lifts a big (3x) host chest only so far that its top stays on screen (below the host's pill)
  var SEA = { chestY: function (t) { var T0 = SEA_TOP;
    if (t < 1700) return CBY; if (t < 2600) return lerp(CBY, T0, eo((t - 1700) / 900)); if (t < 4500) return T0 + 3 * Math.sin((t - 2600) / 160);
    if (t < 5100) return lerp(T0 + 3 * Math.sin(1900 / 160), CBY, eio((t - 4500) / 600)); return CBY; } };
  function wallTop(x, t, side, rise, settle) {
    var inner = side < 0 ? lerp(320, 196, rise) : lerp(320, 446, rise), d = side < 0 ? inner - x : x - inner;   // d: px from the inner face, into the wall
    if (d < 0) return null;
    var peak = lerp(HZ, 18, rise) + settle * 64, lean = d < 34 ? (34 - d) * (34 - d) / 34 * 0.9 : 0;   // the inner face curls over a little at the top
    return peak + 7 * Math.sin(x / 13 + t / 260 * side) + 4 * Math.sin(x / 5.3 - t / 140) + lean;
  }
  function waterWall(side, t, rise, settle) {
    if (rise <= 0) return; var x0 = side < 0 ? 0 : 320, x1 = side < 0 ? 320 : AW, bot = 206;
    for (var x = x0; x < x1; x++) {
      var top = wallTop(x, t, side, rise, settle); if (top === null || top >= bot) continue; top = R(top);
      var inner = side < 0 ? lerp(320, 196, rise) : lerp(320, 446, rise), d = Math.abs(x - inner), h = bot - top;
      /* bands, top to bottom: foam crest, bright water, mid, deep; darker toward the inner face (it is in its own shadow), lit gold right at it */
      var sh = d < 26 ? (26 - d) / 26 : 0;
      rect(x, top, 1, h, mix('#0C2C5A', '#060E26', sh));
      rect(x, top, 1, Math.min(h, 80), mix('#174C88', '#0A1E44', sh)); rect(x, top, 1, Math.min(h, 40), mix('#2276B0', '#123A6A', sh)); rect(x, top, 1, Math.min(h, 18), '#3CA4D0'); rect(x, top, 1, Math.min(h, 8), '#8EDCEA'); rect(x, top, 1, 3, '#C8F2F4');
      /* long falling sheets of water (the wall is moving) */
      var col = (x + R(t * 0.004)) % 9; if (col < 2 && h > 30) { var sy = top + 18 + ((t * 0.07 + hash(R(x / 9), 1) * 400) % Math.max(1, h - 18)); if (bot - sy > 1) rect(x, sy, 1, Math.min(40, bot - sy), col ? '#2A84BC' : '#3C98CC'); }
      /* the inner face catches the gold shaft */
      if (d < 9) rect(x, top + 4, 1, h - 4, rgba(SHAFT_COL, (0.85 - d * 0.09) * SHAFT_A));
    }
    /* spray off the crest */
    for (var i = 0; i < 26; i++) { var px = side < 0 ? 196 * hash(i, 11) * rise : AW - (AW - 446) * hash(i, 11) * rise, age = (t + hash(i, 12) * 900) % 900 / 900, tp = wallTop(R(px), t, side, rise, settle);
      if (tp === null) continue; rect(px + side * age * 6, tp - age * 22 - 2, 3, 3, rgba('#C8F2F4', 1 - age)); }
  }
  var SHAFT_A = 0;
  function goldShaft(x, top, bot, a, t, LC) {
    if (a <= 0) return; X.globalCompositeOperation = 'lighter'; var deep = LC && LC === SHP.deep, c0 = deep ? '#108890' : '#FF9A20', c1 = deep ? '#30C8C8' : '#FFC440', c2 = deep ? '#B0FFF4' : '#FFE8A0';
    for (var y = R(top); y < bot; y++) { var q = (y - top) / Math.max(1, bot - top), w = 48 + 26 * q;
      X.fillStyle = rgba(c0, 0.16 * a); X.fillRect(R(x - w), y, R(2 * w), 1);
      X.fillStyle = rgba(c1, 0.22 * a); X.fillRect(R(x - w * 0.55), y, R(w * 1.1), 1);
      X.fillStyle = rgba(c2, 0.3 * a); X.fillRect(R(x - w * 0.18), y, R(w * 0.36), 1); }
    for (var k = 0; k < 5; k++) { var sx = x - 30 + k * 15, yy = (t * 0.25 + k * 53) % (bot - top); rect(sx, top + yy, 2, 24, rgba(c2, 0.35 * a)); }
    X.globalCompositeOperation = 'source-over';
  }
  function pillar(x, top, bot, t, a) {
    if (a <= 0 || bot - top < 2) return; var w0 = 24;
    for (var y = R(top); y < bot; y++) { var q = (y - top) / Math.max(1, bot - top), w = (w0 + 10 * q + 3 * Math.sin(y / 6 + t / 70)) * a;
      rect(x - w - 2, y, 2 * w + 4, 1, '#0A2A4C'); rect(x - w, y, 2 * w, 1, '#2276B0'); rect(x - w * 0.6, y, w * 1.2, 1, '#3CA4D0'); rect(x - w * 0.15, y, w * 0.4, 1, '#8EDCEA');
      var ph = ((y * 1.0 + t * 0.32) % 22); if (ph < 4) rect(x - w + ((y * 3) % R(2 * w + 1)), y, 6, 1, '#C8F2F4'); }
    /* foam ring at the foot and a crown under the chest */
    for (var i = 0; i < 18; i++) { var an = i / 18 * 6.283 + t / 300, rr = 34 * a + 4 * Math.sin(t / 90 + i); disc(x + Math.cos(an) * rr, bot + Math.sin(an) * rr * 0.22, 4 + (i % 3), i % 2 ? '#C8F2F4' : '#8EDCEA'); }
    for (i = 0; i < 10; i++) { var a2 = i / 10 * 3.14 + 3.14, r2 = 30 * a; disc(x + Math.cos(a2) * r2 * 1.2, top + 4 + Math.sin(a2) * 5, 4, i % 2 ? '#C8F2F4' : '#8EDCEA'); }
  }
  function drawSea(t) {
    var rise = eio(seg(t, 600, 2100)), settle = eio(seg(t, 4400, 5600)), skyA = seg(t, 400, 1500) * (1 - 0.85 * eio(seg(t, 4400, 5700)));
    SHAFT_A = eo(seg(t, 1900, 2500)) * (1 - eo(seg(t, 4300, 5200))) + 0.25 * seg(t, 4300, 5200) * (t < 5200 ? 1 : 0);
    if (t >= 5200) SHAFT_A = 0;
    if (H) { rise *= 1 - eio(seg(t, 4400, 5600)); skyA *= endFade(t); }   // hosted: the walls fall back fully, so the end is the host's scene
    SEA_TOP = 150; if (H && H.chest) { var hb0 = hostBox(H); SEA_TOP = clamp(R(hb0.hh / 2 + 52), 150, CBY - 20); }
    var ef = endFade(t), si = startIn(t), deep = true, LC = SHP.deep;   // brief 101: the sea concept is ALWAYS the sea palette (navy + teal + foam): no gold shaft, no red-violet sky (rule 3; his 161)
    back(t); if (H) snapFG();
    mythSky(t, (1 - seg(t, 400, 1300)) * si);
    skyBands(deep ? RVD : RV, skyA);
    /* the sea between the walls: drained, a dark trench with the light at its floor */
    if (rise > 0) { var gx0 = lerp(320, 196, rise), gx1 = lerp(320, 446, rise); rect(gx0, HZ, gx1 - gx0, 46, deep ? '#02101A' : '#10061A'); for (var g = 0; g < 8; g++) rect(gx0, 205 - g * 3, gx1 - gx0, 3, rgba(LC[0], 0.1 * (8 - g) / 8 * (0.4 + SHAFT_A))); }
    SHAFT_COL = LC[1];
    waterWall(-1, t, rise, settle);
    if (!H) X.drawImage(IMG.ship, 0, 0);
    waterWall(1, t, rise, settle);
    if (H) pasteFG(); else { X.drawImage(IMG.us, 0, 0); X.drawImage(IMG.deck, 0, 0); }
    overlay('source-over', '#0B1026', (0.12 * si + 0.18 * seg(t, 400, 1500) * (1 - 0.6 * seg(t, 4400, 5700))) * ef);
    var cy = SEA.chestY(t);
    goldShaft(CX, 0, cy - 30, SHAFT_A * ef, t, LC);
    pool(CX, CBY, 70 + 30 * SHAFT_A, LC[2], (0.3 + 0.2 * SHAFT_A) * ef);
    drawCaptain(t);
    var pa = t >= 1700 && t < 5150 ? Math.min(eo(seg(t, 1700, 1850)), 1 - eo(seg(t, 4950, 5150))) : 0;
    pillar(CX, cy - 2, CBY + 2, t, pa);
    var box = growChest(CX, cy, LC[3], t, 1, { sq: t >= 5100 && t < 5220 ? R(Math.sin(Math.PI * (t - 5100) / 120) * 4) : 0, light: ef * si });
    stepFlare(CX, CBY - 36, t);
    if (t >= 1700 && t < 2300) sparks(CX, CBY - 4, t - 1700, 30, '#8EDCEA', 3, 1.4);
    dust(CX, CBY, t - 5100, 10);
    box.by = cy; return box;
  }

  /* ================================================ C2 THE SKY BREAKS */
  var HC = [404, 62], HOLE = [], SHARDS = [], CRACKS = [], RIM = [];
  (function buildHole() {
    var N = 11;
    for (var i = 0; i < N; i++) { var a = (i + 0.15 + hash(i, 1) * 0.5) / N * 6.283, rr = 0.8 + hash(i, 2) * 0.32; HOLE.push([HC[0] + Math.cos(a) * 150 * rr, HC[1] + Math.sin(a) * 84 * rr]); }
    var MID = HOLE.map(function (p, i) { var k = 0.42 + hash(i, 3) * 0.16; return [lerp(HC[0], p[0], k), lerp(HC[1], p[1], k)]; });
    for (i = 0; i < N; i++) { var j = (i + 1) % N;
      SHARDS.push({ pts: [HC, MID[i], MID[j]], t0: 1500 + i * 38, seed: i });
      SHARDS.push({ pts: [MID[i], HOLE[i], HOLE[j], MID[j]], t0: 1780 + ((i * 7) % N) * 44, seed: 40 + i }); }
    /* cracks: the spokes (centre to edge, then further out into the sky with a kink), the ring through the mid points */
    for (i = 0; i < N; i++) { var p = HOLE[i], d = [p[0] - HC[0], p[1] - HC[1]], L = 0.35 + hash(i, 4) * 0.45, k2 = [p[0] + d[0] * L * 0.5 + (hash(i, 5) - 0.5) * 30, p[1] + d[1] * L * 0.5 + (hash(i, 6) - 0.5) * 20];
      CRACKS.push({ pts: jag([HC, MID[i], p, k2, [p[0] + d[0] * L, p[1] + d[1] * L]], i + 1, 2.2), t0: 620 + i * 55, outer: jag([p, k2, [p[0] + d[0] * L, p[1] + d[1] * L]], i + 1, 2.2) }); }
    CRACKS.push({ ring: true, pts: jag(MID.concat([MID[0]]), 99, 1.6), t0: 1150 });
    RIM = jag(HOLE.concat([HOLE[0]]), 77, 1.4);
  })();
  function polyPath(pts) { X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) X.lineTo(pts[i][0], pts[i][1]); X.closePath(); }
  function cent(pts) { var x = 0, y = 0; pts.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / pts.length, y / pts.length]; }
  var FALL = 650;   // ms a shard falls before it turns into coins
  function shardAt(s, t) { var a = t - s.t0; if (a < 0) return null; var u = a / 1000, c = cent(s.pts); return { dx: (c[0] - HC[0]) * 0.35 * u + (hash(s.seed, 8) - 0.5) * 40 * u, dy: 20 * u + 420 * u * u, rot: (hash(s.seed, 9) - 0.5) * 5 * u, c: c, a: a }; }
  /* (099) a FISSURE: a thick FILLED molten crack, not a line. Walks the (jagged) path in 1 art px steps and stacks square stamps on the art grid:
     a soft red glow (lighter), then a deep red edge, an orange body, a gold core and a white-gold hot centre. Width tapers w0 -> w1; heat 0..1 cools it
     (the hot layers shrink first, so a cooling crack goes gold -> orange -> red -> gone). */
  var FIS = ['#6A0610', '#C8261A', '#FF7A1E', '#FFC23A', '#FFF0A0'];
  function jag(pts, seed, amp) {   // subdivide a polyline into ~6 px pieces with a sideways zig-zag (fixed per crack)
    var out = [pts[0]]; for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 7)), nx = -(b[1] - a[1]) / (L || 1), ny = (b[0] - a[0]) / (L || 1);
      for (var k = 1; k <= n; k++) { var u = k / n, o = k === n ? 0 : (hash(seed * 31 + i, k) - 0.5) * 2 * amp; out.push([lerp(a[0], b[0], u) + nx * o, lerp(a[1], b[1], u) + ny * o]); } }
    return out; }
  function fissure(pts, prog, w0, w1, heat, glow) {
    if (prog <= 0 || heat <= 0) return; var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var tot = L[L.length - 1] * prog, S = []; for (var d = 0, k = 1; d <= tot; d += 1) { while (k < L.length - 1 && L[k] < d) k++; var u = (d - L[k - 1]) / Math.max(1e-6, L[k] - L[k - 1]); S.push([lerp(pts[k - 1][0], pts[k][0], u), lerp(pts[k - 1][1], pts[k][1], u), lerp(w0, w1, d / Math.max(1, L[L.length - 1]))]); }
    if (glow !== false) { X.globalCompositeOperation = 'lighter'; for (i = 0; i < S.length; i += 3) { var gw = S[i][2] * 2.4 + 4; X.fillStyle = rgba('#FF4A14', 0.07 * heat); X.fillRect(R(S[i][0] - gw / 2), R(S[i][1] - gw / 2), R(gw), R(gw)); } X.globalCompositeOperation = 'source-over'; }
    var F = [[1, 0], [0.74, 1], [0.5, 2], [0.28, 3], [0.12, 4]];
    F.forEach(function (f, li) { var hk = li === 0 ? 1 : clamp(heat * 1.25 - li * 0.12, 0, 1); if (hk <= 0) return; X.fillStyle = FIS[f[1]];
      for (var j = 0; j < S.length; j++) { var w = Math.max(li === 0 ? 2 : 1, R(S[j][2] * f[0] * (li === 0 ? Math.max(0.3, heat) : hk))); if (li > 0 && S[j][2] * f[0] < 1.2) continue; X.fillRect(R(S[j][0] - w / 2), R(S[j][1] - w / 2), w, w); } });
  }
  /* the eye: an almond 240 x 120 (art px), amber sclera, gold iris, a black slit that narrows and turns to the chest */
  function bigEye(cx, cy, open, t) {
    if (open <= 0.02) { rect(cx - 120, cy - 3, 240, 6, '#3A0A1C'); rect(cx - 100, cy - 1, 200, 2, '#B0300E'); return; }   // closed: the heavy lids meet
    var W2 = 120, H2 = 60 * open, look = eo(seg(t, 2400, 2750)), gx = -22 * look, gy = 16 * look, slit = lerp(14, 6, eo(seg(t, 2400, 2900)));
    for (var x = -W2; x <= W2; x++) { var f = 1 - (x / W2) * (x / W2), hh = H2 * Math.pow(Math.max(0, f), 0.75); if (hh < 1) continue;
      rect(cx + x, cy - hh - 3, 1, 2 * hh + 6, '#1A0410');
      rect(cx + x, cy - hh, 1, 2 * hh, '#B0300E'); rect(cx + x, cy - hh * 0.78, 1, hh * 1.56, '#D8501A'); rect(cx + x, cy - hh * 0.5, 1, hh, '#F07828'); }
    /* iris and pupil, clipped to the almond */
    X.save(); X.beginPath(); for (x = -W2; x <= W2; x++) { var f2 = 1 - (x / W2) * (x / W2); X.lineTo(cx + x, cy - H2 * Math.pow(Math.max(0, f2), 0.75)); } for (x = W2; x >= -W2; x--) { var f3 = 1 - (x / W2) * (x / W2); X.lineTo(cx + x, cy + H2 * Math.pow(Math.max(0, f3), 0.75)); } X.closePath(); X.clip();
    var ix = cx + gx, iy = cy + gy; disc(ix, iy, 48, '#6A2800'); disc(ix, iy, 45, '#C06A08'); disc(ix, iy, 38, '#E8A018'); disc(ix, iy, 26, '#FFC63A');
    for (var k = 0; k < 24; k++) { var an = k / 24 * 6.283; pxLine(ix + Math.cos(an) * 20, iy + Math.sin(an) * 20, ix + Math.cos(an) * 40, iy + Math.sin(an) * 40, 2, k % 2 ? '#B86010' : '#FFD860'); }
    ellRows(ix, iy, slit, 42, '#060104'); ellRows(ix - 18, iy - 20, 7, 5, '#FFE8C8');
    X.restore();
    /* lids: heavy dark folds above and below */
    for (x = -W2 - 8; x <= W2 + 8; x++) { var f4 = 1 - (x / (W2 + 8)) * (x / (W2 + 8)), hl = (H2 + 6) * Math.pow(Math.max(0, f4), 0.75); rect(cx + x, cy - hl - 6, 1, 5, '#3A0A1C'); rect(cx + x, cy + hl + 1, 1, 4, '#3A0A1C'); }
  }
  function coin(x, y, ph) { var c = Math.abs(Math.cos(ph)), w = Math.max(1.5, 7 * c); ellRows(x, y, w + 1.5, 8.5, INK); ellRows(x, y, w, 7, '#D89418'); ellRows(x - w * 0.15, y - 1, w * 0.75, 5.5, '#FFC830'); if (c > 0.45) { rect(x - 1, y - 4, 2, 7, '#B07010'); } rect(x - w * 0.5, y - 5, Math.max(1, w * 0.4), 2, '#FFF0A0'); }
  /* (099) the hole seals at the end: it shrinks to its centre 4800-5450 (its molten rim with it), then the last seam glow dies by 5750. Nothing lingers. */
  function sealK(t) { return 1 - eio(seg(t, 4800, 5450)); }
  function scalePts(P, k) { return P.map(function (p) { return [lerp(HC[0], p[0], k), lerp(HC[1], p[1], k)]; }); }
  /* (099) the chest grows to exactly 2x as the eye's light lands on it (2450-2800), back to 1x as the eye closes (4500-5100) */
  function growOf(t) { return 1 + eo(seg(t, 2450, 2800)) * (1 - eio(seg(t, 4500, 5100))); }
  /* (099) coins land AROUND the chest (a ring on the deck), never on the captain */
  function coinLand(s, k) { var side = hash(s.seed, 50 + k) < 0.62 ? 1 : -1, dx = side * (44 + hash(s.seed, 60 + k) * 120), x = CX + dx;
    if (Math.abs(x - CAPX) < 44 || (side < 0 && x < CAPX + 44)) x = CX + 44 + hash(s.seed, 70 + k) * 120;
    return [x, CBY - 4 + hash(s.seed, 40 + k) * 14]; }
  function drawSky(t) {
    var ef = endFade(t), si = startIn(t), mA = (1 - seg(t, 400, 1200) * 0.6 - seg(t, 4400, 5600) * 0.4) * si * ef, eyeOpen = eo(seg(t, 2000, 2450)) * (1 - eio(seg(t, 4400, 4900))), lightA = eo(seg(t, 2450, 2800)) * (1 - eo(seg(t, 4300, 5000)));
    var sk = sealK(t), hole = scalePts(HOLE, sk), heat = 0.75 + 0.25 * Math.sin(t / 150);
    /* the sky (graded) into its own buffer: the shards are cut out of it */
    back(t); if (H) snapFG();
    mythSky(t, mA); overlay('source-over', '#0C0618', 0.3 * seg(t, 600, 1500) * (1 - 0.7 * seg(t, 4400, 5600)) * ef, 0, 0, AW, 200);
    SX.setTransform(1, 0, 0, 1, 0, 0); SX.clearRect(0, 0, AW, AH); SX.drawImage(art, 0, 0, AW * 2, AH * 2, 0, 0, AW, AH);
    if (!H) X.drawImage(IMG.ship, 0, 0);
    var open = t >= 1500 && sk > 0.02;
    if (open) {
      /* the void behind the sky, the eye in it, the falling shards: SOLID shapes, drawn at art resolution (on the 2-px grid) */
      solid(function () {
        X.save(); polyPath(hole); X.clip(); rect(0, 0, AW, 200, '#0E0210');
        for (var g = 0; g < 6; g++) ellRows(HC[0], HC[1] + 10, (150 - g * 18) * sk, (70 - g * 9) * sk, '#3A0618');
        for (var st = 0; st < 30; st++) rect(HC[0] - 150 + hash(st, 20) * 300, HC[1] - 80 + hash(st, 21) * 160, 2, 2, rgba('#FF9AB0', 0.5 + 0.5 * Math.sin(t / 200 + st)));
        bigEye(HC[0], HC[1] + 8, eyeOpen, t);
        X.restore();
        SHARDS.forEach(function (s) { var f = shardAt(s, t); if (f && f.a > FALL) return; if (!f && sk < 1) return;
          X.save(); if (f) { X.translate(f.c[0] + f.dx, f.c[1] + f.dy); X.rotate(f.rot); X.translate(-f.c[0], -f.c[1]); } polyPath(s.pts); X.save(); X.clip(); X.drawImage(SKYC, 0, 0); X.restore();
          if (f) { X.lineJoin = 'round'; X.lineWidth = 3; X.strokeStyle = FIS[0]; X.stroke(); X.lineWidth = 1.4; X.strokeStyle = FIS[2]; X.stroke(); } X.restore(); });   // molten edges, never pale
      });
      /* the hole's rim: one thick molten fissure all round (shrinks with the seal) */
      fissure(scalePts(RIM, sk), 1, 12 * (0.5 + 0.5 * sk), 12 * (0.5 + 0.5 * sk), heat);
    }
    /* the seam that is left when it closes: a molten slit that cools and is gone by 5750 */
    if (t >= 5300 && t < 5750) { var sh = 1 - seg(t, 5300, 5750); fissure([[HC[0] - 60 * sh, HC[1] + 4], [HC[0] - 20, HC[1] + 6], [HC[0] + 20, HC[1] + 3], [HC[0] + 60 * sh, HC[1] + 5]], 1, 8 * sh, 3 * sh, sh); }
    /* cracks: THICK filled fissures that grow before anything falls; after the break the outer ends cool and close (1900-2500) */
    CRACKS.forEach(function (c) { var pr = eo(seg(t, c.t0, c.t0 + (c.ring ? 400 : 330))); if (pr <= 0) return;
      if (t < 1500) fissure(c.pts, pr, c.ring ? 9 : 15, c.ring ? 9 : 5, 1);
      else if (!c.ring && t < 2500) { var fk = 1 - seg(t, 1900, 2500); fissure(c.outer, 1, 10 * (0.4 + 0.6 * fk), 4 * (0.4 + 0.6 * fk), fk); } });
    if (H) pasteFG(); else { X.drawImage(IMG.us, 0, 0); X.drawImage(IMG.deck, 0, 0); }
    overlay('source-over', '#0B1026', (0.12 * si + 0.2 * seg(t, 600, 1500) * (1 - 0.6 * seg(t, 4400, 5600))) * ef);
    /* the eye's light falls on the chest: one cone, amber */
    if (lightA > 0) { var ex = HC[0] - 22, ey = HC[1] + 24; X.globalCompositeOperation = 'lighter';
      for (var y = R(ey); y < CBY; y++) { var u = (y - ey) / (CBY - ey), cxl = lerp(ex, CX, u), w = lerp(10, 90, u); X.fillStyle = rgba('#FF9A30', 0.13 * lightA); X.fillRect(R(cxl - w), y, R(2 * w), 1); X.fillStyle = rgba('#FFC860', 0.12 * lightA); X.fillRect(R(cxl - w * 0.4), y, R(w * 0.8), 1); }
      X.globalCompositeOperation = 'source-over'; }
    pool(CX, CBY, 70 + 60 * lightA, '#FFC060', (0.25 + 0.25 * lightA) * ef);
    /* coins: each shard turns into 3 coins at FALL ms; they arc down to a ring AROUND the chest and bounce once */
    SHARDS.forEach(function (s) { var f = shardAt(s, t); if (!f || f.a < FALL) return; var ct = f.a - FALL, f0 = shardAt(s, s.t0 + FALL), bx = f0.c[0] + f0.dx, by = f0.c[1] + f0.dy;
      if (ct < 220) { sparks(bx, by, ct, 10, '#FFD860', s.seed, 0.8); disc(bx, by, 12 * (1 - ct / 220), rgba('#FFC830', 0.8 * (1 - ct / 220))); }
      for (var k = 0; k < 3; k++) { var L = coinLand(s, k), land = L[1], T1 = Math.sqrt(Math.max(1, land - by) / 300) * 1000, u = Math.min(1, ct / T1), sx = lerp(bx, L[0], u), y2;
        if (ct < T1) y2 = by + 300 * (ct / 1000) * (ct / 1000); else { var a2 = ct - T1; y2 = land - (a2 < 260 ? Math.sin(Math.PI * a2 / 260) * 10 : 0); }
        var ca = H ? 1 - seg(t, 5000, 5750) : 1; if (ca <= 0 || sx < 4 || sx > AW - 4) continue; X.globalAlpha = ca; coin(R(sx), R(Math.min(y2, land)), ct < T1 + 260 ? ct / 70 + k : 0.3 + k); X.globalAlpha = 1; } });
    drawCaptain(t);
    /* grown, it also drifts a little toward the eye (right, up) so it never covers the captain; back home by 5100 */
    var gk = growOf(t), gu = gk - 1, box = growChest(R(CX + 34 * gu), R(CBY - 6 * gu), '#FFD27A', t, gk, { k: (1 + 0.25 * lightA) * (1 - 0.35 * gu), light: ef * si });
    stepFlare(CX, CBY - 36, t);
    return box;
  }

  /* ================================================ C3 THE KRAKEN'S GIFT */
  function buildKraken() {
    var K = window.KIT, P = K.parts, q = K.q, fbm = window.SCULPT.fbm;
    var SK = 0, SCL = 1, IRI = 2, PUP = 3, GL = 4, LIP = 5;
    var M = [
      { ramp: ['#08030E', '#14061A', '#220A26', '#341034', '#4A1640', '#621E4A', '#7E2A52', '#9C3A58', '#BC5060'], ink: '#05020A', spec: 0.18, hi: '#FFD0C0',
        tex: function (c) { var Q = q(c); return (fbm(Q.x / 16, Q.y / 16 + Q.z / 16, 50) - 0.5) * 0.3 + (fbm(Q.x / 4.5, Q.y / 4.5 + Q.z / 7, 51) > 0.73 ? 0.18 : 0); } },
      { ramp: ['#022420', '#06463E', '#0C7468', '#1CAE98', '#5CE8CC', '#B8FFEE'], ink: '#011210', noInk: true, glow: true, noRim: true },
      { ramp: ['#1A1000', '#4A2C00', '#8A5400', '#C88A10', '#F0BC30', '#FFE890'], ink: '#0A0600', noInk: true, glow: true, noRim: true },
      { ramp: ['#030004'], ink: '#030004', noInk: true, glow: true, noRim: true, emis: function () { return 0; } },
      { ramp: ['#E8FFF6'], ink: '#E8FFF6', noInk: true, glow: true, noRim: true, emis: function () { return 0; } },
      { ramp: ['#08030E', '#14061A', '#220A26', '#341034', '#4A1640', '#621E4A'], ink: '#05020A', shadow: false }
    ];
    M[1].emis = P.eyeEmis.sclera(true); M[2].emis = P.eyeEmis.iris;
    var light = { pointLight: [-40, 150, 260, 330], amb: 0.13, wrap: 0.2, shadowLen: 30, inkThr: 5 };
    var rc = { bounds: [-180, -260, 180, 100], pitch: 0, mats: M, light: light, edgeRim: { col: '#5CF0D4', w: 2, dir: [-1, -1], face: 0.15 },
      root: { at: [0, 0, 0], draw: function (w, pose) {
        w.ell([0, -128, -50], [104, 120, 84], { m: SK });            // the mantle, a tall dome behind
        w.ell([0, -6, 0], [122, 74, 90], { m: SK });                 // the head
        w.ell([-50, -46, 58], [50, 17, 26], { m: SK }); w.ell([50, -46, 58], [50, 17, 26], { m: SK });   // brows
        w.ell([0, 34, 52], [70, 22, 34], { m: LIP });                // the dark fold under the eye
        P.eye(w.at([0, -4, 64], []), { r: 40, iris: 0.6, pupil: 'slit', pupilW: 0.2, lid: pose.lid, m: { sclera: SCL, iris: IRI, pupil: PUP, lid: SK, glint: GL } });
        for (var i = 0; i < 6; i++) { (function (i) { var x = -110 + i * 44, sd = x < 0 ? -1 : 1;
          w.tube(function (t) { return [x * (1 + 0.35 * t) + sd * Math.sin(t * 3) * 6, 46 + t * 70, 44 - Math.abs(x) * 0.15 - t * 10]; }, function (t) { return lerp(27, 21, t); }, { m: SK }); })(i); }
      } } };
    var out = {};
    [['closed', 1], ['half', 0.55], ['open', 0]].forEach(function (s) { out[s[0]] = K.bake(K.geo(rc, { lid: s[1] }, { yaw: 0 }), rc); });
    return out;
  }
  /* a tentacle in 2D (animated every frame): a chain of discs in 4 passes (ink, base, lit side, highlight) and a row of suckers on the underside */
  var TPAL = { ink: '#05020A', base: '#4A1640', mid: '#7E2A52', lit: '#B04A60', hi: '#E08A80', suck: '#E8B0A0', rim: '#5CF0D4' };
  function tentacle(pts, rad, rimA) {
    var n = pts.length, i, L = [-0.55, -0.83];
    for (i = 0; i < n; i++) disc(pts[i][0], pts[i][1], rad(i / (n - 1)) + 1.5, TPAL.ink);
    if (rimA > 0) for (i = 0; i < n; i++) { var r0 = rad(i / (n - 1)); disc(pts[i][0] - 1.5, pts[i][1] - 1.5, r0, rgba(TPAL.rim, rimA)); }
    for (i = 0; i < n; i++) { var r = rad(i / (n - 1)); disc(pts[i][0] + 1, pts[i][1] + 1, r, TPAL.base); }
    for (i = 0; i < n; i++) { var r2 = rad(i / (n - 1)); disc(pts[i][0] + L[0] * r2 * 0.25, pts[i][1] + L[1] * r2 * 0.25, r2 * 0.68, TPAL.mid); }
    for (i = 0; i < n; i++) { var r3 = rad(i / (n - 1)); disc(pts[i][0] + L[0] * r3 * 0.45, pts[i][1] + L[1] * r3 * 0.45, r3 * 0.3, TPAL.lit); }
    var acc = 0; for (i = 1; i < n; i++) { var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], l = Math.hypot(dx, dy) || 1, r4 = rad(i / (n - 1)); acc += l;
      if (acc > r4 * 1.3 && r4 > 3.5) { acc = 0; var nx = dy / l, ny = -dx / l; if (nx * L[0] + ny * L[1] > 0) { nx = -nx; ny = -ny; }   // the side away from the light
        var sx = pts[i][0] + nx * r4 * 0.62, sy = pts[i][1] + ny * r4 * 0.62, sr = Math.max(1.5, r4 * 0.27); disc(sx, sy, sr + 1, TPAL.ink); disc(sx, sy, sr, TPAL.suck); disc(sx - 0.5, sy - 0.5, sr * 0.45, '#7A2A40'); } }
  }
  function bez(a, b, c, u) { var v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]; }
  /* a rising arm: root on the waterline, curling tip */
  function armPts(root, tip, ctrl, curl, curlR, side, n) {
    var pts = [], i; for (i = 0; i <= n; i++) pts.push(bez(root, ctrl, tip, i / n));
    var d = [tip[0] - ctrl[0], tip[1] - ctrl[1]], dl = Math.hypot(d[0], d[1]) || 1, a0 = Math.atan2(d[1], d[0]), nx = -d[1] / dl * side, ny = d[0] / dl * side, cc = [tip[0] + nx * curlR, tip[1] + ny * curlR], s0 = Math.atan2(tip[1] - cc[1], tip[0] - cc[0]);
    for (i = 1; i <= 14; i++) { var u = i / 14, an = s0 + side * u * curl * 6.283, rr = curlR * (1 - u * 0.55); pts.push([cc[0] + Math.cos(an) * rr, cc[1] + Math.sin(an) * rr]); }
    return pts;
  }
  var KX = 452;
  function krakenY(t) { if (t < 500) return 470; if (t < 2100) return lerp(470, 116, eio((t - 500) / 1600)); if (t < 4400) return 116 + 3 * Math.sin((t - 2100) / 380); return lerp(116 + 3 * Math.sin(2300 / 380), 150, eio((t - 4400) / 1300)); }
  var KRK = { chest: function (t) {
    var ky = krakenY(t);
    if (t < 2300) return { x: 360, by: ky + 50, held: true, front: false };
    if (t < 3200) { var u = eio((t - 2300) / 900); return { x: lerp(360, CX, u), by: lerp(116 + 3 * Math.sin(200 / 380) + 50, CBY, u) - Math.sin(Math.PI * u) * 46, held: true, front: true }; }
    return { x: CX, by: CBY, held: t < 3450, front: true };
  } };
  function deliveryArm(t, c, rimA) {
    var rel = eio(seg(t, 3250, 3800)), back = eio(seg(t, 3600, 4600)); if (back >= 1) return;
    var root = [386, 168 + Math.max(0, krakenY(t) - 116)], hc = [c.x, c.by - 28 - rel * 40 - back * 60], hr = 40 + rel * 16, a0 = -0.9 - rel * 0.3, a1 = Math.PI + 0.55 - rel * 1.6;   // the hook: an arc over the lid, from upper right round to the left side
    var grip = [hc[0] + Math.cos(a0) * hr, hc[1] + Math.sin(a0) * hr], ctrl = [lerp(root[0], grip[0], 0.4) + 40, Math.min(root[1], grip[1]) - 120 + back * 60], pts = [], i;
    for (i = 0; i <= 30; i++) pts.push(bez(root, ctrl, grip, i / 30));
    for (i = 1; i <= 18; i++) { var u = i / 18, ang = lerp(a0, -a1, u); pts.push([hc[0] + Math.cos(ang) * hr * (1 - 0.12 * u), hc[1] + Math.sin(ang) * hr * (1 - 0.12 * u)]); }
    tentacle(pts, function (u) { return Math.max(3.5, u < 0.62 ? lerp(22, 12, u / 0.62) : lerp(12, 5, (u - 0.62) / 0.38)); }, rimA);
  }
  function backArms(t, ky, rimA, layer) {
    if (ky > 330) return; var dy = (ky - 116) * 1.2, sway = t / 520;
    var A = [
      { root: [300, 200], tip: [232 + 10 * Math.sin(sway), 40 + dy], ctrl: [250, 130 + dy], curl: 0.55, r: 20, side: 1, front: false },
      { root: [610, 200], tip: [628 + 8 * Math.sin(sway + 1), 20 + dy], ctrl: [650, 120 + dy], curl: 0.6, r: 22, side: -1, front: false },
      { root: [560, 200], tip: [590 + 12 * Math.sin(sway + 2), 150 + dy * 0.6], ctrl: [600, 210], curl: 0.5, r: 14, side: 1, front: true },
      { root: [530, 205], tip: [500 + 10 * Math.sin(sway + 3), 168 + dy * 0.4], ctrl: [520, 160 + dy * 0.4], curl: 0.45, r: 12, side: -1, front: true }
    ];
    A.forEach(function (a) { if (a.front !== layer) return; var pts = armPts(a.root, a.tip, a.ctrl, a.curl, a.r, a.side, 30), r0 = a.front ? 14 : 22; tentacle(pts, function (u) { return Math.max(3, lerp(r0, 5, u)); }, rimA); });
  }
  function drawKraken(t) {
    var ky = krakenY(t), lid = t < 2150 ? 'closed' : t < 2300 ? 'half' : 'open', flood = eo(seg(t, 2250, 2550)) * (1 - 0.6 * eio(seg(t, 4400, 5600))), red = 1 - eo(seg(t, 2250, 2550));
    if (t > 4600) lid = 'open';
    X.drawImage(IMG.sky, 0, 0);
    mythSky(t, red);
    overlay('source-over', '#0C0618', 0.25 * seg(t, 300, 1200) * (1 - 0.6 * seg(t, 4400, 5600)), 0, 0, AW, 200);
    overlay('color', '#18C8B0', 0.5 * flood, 0, 0, AW, 200); X.globalCompositeOperation = 'lighter'; for (var hb = 0; hb < 8; hb++) rect(0, 120 + hb * 10, AW, 10, rgba('#20B8A0', 0.05 * flood * hb)); X.globalCompositeOperation = 'source-over';
    X.drawImage(IMG.ship, 0, 0);
    /* the chest's light under the water before it surfaces */
    var c = KRK.chest(t);
    if (t < 1400) { var ga = seg(t, 100, 700); X.globalCompositeOperation = 'lighter'; for (var g = 0; g < 5; g++) ellRows(360, 186, 30 + g * 22, 6 + g * 3, rgba('#FFF0C0', 0.14 * ga)); X.globalCompositeOperation = 'source-over'; }
    X.save(); X.beginPath(); X.rect(0, 0, AW, 196); X.clip();
    backArms(t, ky, 0.9 * flood + 0.4, false);
    if (KR) { var im = KR[lid]; X.drawImage(im.cv, R(KX + im.x0), R(ky + im.y0)); }
    /* the eye's own light (the focal glow) */
    if (flood > 0) { X.globalCompositeOperation = 'lighter'; for (var e = 0; e < 5; e++) ellRows(KX, ky - 4, 46 + e * 20, 40 + e * 16, rgba('#30E0C0', 0.07 * flood)); X.globalCompositeOperation = 'source-over'; }
    backArms(t, ky, 0.9 * flood + 0.4, true);
    if (!c.front && c.by - 60 < 200) { deliveryArm(t, c, 0.9 * flood + 0.4); litChest(c.x, c.by, '#FFF4D8', t, { noRays: true, k: 0.8 }); }
    X.restore();
    /* foam where the body meets the sea */
    if (ky < 320) for (var f = 0; f < 40; f++) { var fx = 290 + f * 8 + 3 * Math.sin(t / 120 + f), fy = 192 + 2 * Math.sin(t / 90 + f * 2); disc(fx, fy, 3 + (f % 3), f % 2 ? '#C8F2F4' : '#8EDCEA'); }
    X.drawImage(IMG.us, 0, 0); X.drawImage(IMG.deck, 0, 0);
    X.globalCompositeOperation = 'lighter'; for (var dg = 0; dg < 6; dg++) rect(0, 200 + dg * 4, AW, 4, rgba('#30E0C0', 0.1 * flood * (6 - dg) / 6)); X.globalCompositeOperation = 'source-over';
    overlay('source-over', '#0C0618', 0.1 + 0.12 * seg(t, 300, 1200));
    pool(c.front ? CX : 360, CBY, 70, '#FFF0C0', c.front ? 0.35 : 0.12 * seg(t, 900, 2000));
    drawCaptain(t);
    if (c.front) { deliveryArm(t, c, 0.9 * flood + 0.4); litChest(c.x, c.by, '#B8FFF0', t, { sq: t >= 3200 && t < 3320 ? R(Math.sin(Math.PI * (t - 3200) / 120) * 4) : 0 }); }
    if (t >= 2250 && t < 2600) { var fa = 1 - (t - 2250) / 350; X.globalCompositeOperation = 'lighter'; ellRows(KX, ky - 4, 220 * (1 - fa) + 40, 140 * (1 - fa) + 30, rgba('#5CF0D4', 0.35 * fa)); X.globalCompositeOperation = 'source-over'; }
    dust(CX, CBY, t - 3200, 12);
    return c;
  }

  /* ------------------------------------------------ shake, the word, the blit */
  function shakeOf(cn, t) {
    var a = 0; function bump(t0, len, m) { if (t >= t0 && t < t0 + len) a = Math.max(a, m * (1 - (t - t0) / len)); }
    bump(WORD0, 260, 6);
    if (cn === 'sea') { if (t > 600 && t < 2100) a = Math.max(a, 1.5); bump(1700, 300, 5); bump(5100, 220, 3); }
    if (cn === 'sky') { CRACKS.forEach(function (c) { bump(c.t0, 120, 2); }); bump(2300, 350, 4); }
    if (cn === 'kraken') { if (t > 500 && t < 2100) a = Math.max(a, 2); bump(2250, 350, 5); bump(3200, 220, 4); }
    var b = Math.floor(t / 40); return [R((hash(b, 1) - 0.5) * 2 * a), R((hash(b, 2) - 0.5) * 2 * a)];
  }
  var WCOL = { sea: ['#E8FFF9', '#19D3C5'],   // brief 101: the CALAMITY word in foam over teal, navy outline (sea palette)
                sky: ['#FFF0E0', '#FF5A3A'], kraken: ['#F0FFF8', '#30E0C0'] };
  function word(V, cn, t) {
    if (t < WORD0 || t > WORD1) return; var a = t - WORD0, sc = a < 140 ? 1 + 0.6 * (1 - eo(a / 140)) : 1 + 0.03 * (a - 140) / 860, al = t > WORD1 - 160 ? (WORD1 - t) / 160 : 1;
    V.save(); V.globalAlpha = al; V.translate(640, 606); V.scale(sc, sc); V.font = '190px "Jersey 25"'; V.textAlign = 'center'; V.textBaseline = 'middle';
    try { V.letterSpacing = '8px'; } catch (e) { }
    V.lineJoin = 'round'; V.fillStyle = '#05030A'; V.fillText('CALAMITY', 8, 10);
    V.lineWidth = 16; V.strokeStyle = cn === 'sea' ? '#0B1026' : '#140C1C'; V.strokeText('CALAMITY', 0, 0);
    var gr = V.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, WCOL[cn][0]); gr.addColorStop(0.55, WCOL[cn][0]); gr.addColorStop(0.56, WCOL[cn][1]); gr.addColorStop(1, WCOL[cn][1]);
    V.fillStyle = gr; V.fillText('CALAMITY', 0, 0);
    V.restore();
  }
  var LAST = {};
  function render(cn, t, host) {
    if (host !== undefined) setHost(host, cn);
    X.setTransform(2, 0, 0, 2, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.imageSmoothingEnabled = false;
    LASTCN = cn; var c = cn === 'sea' ? drawSea(t) : cn === 'sky' ? drawSky(t) : drawKraken(t); LAST = { cn: cn, t: t, chest: c }; return c;
  }
  /* frame(ctx, concept, ms[, host]). 099: blitted 1:1 (the shake moves a copy; no overscan scaling, so every pixel stays on the 2-px grid) */
  function frame(V, cn, t, host) {
    t = clamp(t, 0, DUR); render(cn, t, host || null); var s = shakeOf(cn, t);
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.drawImage(art, 0, 0); if (s[0] || s[1]) V.drawImage(art, s[0] * 2, s[1] * 2);
    word(V, cn, t);
  }
  /* luminance check on the art canvas (art px, the word is not in it): the chest box (the chest and 10 px around it) vs everything outside its halo */
  function measure(cn, t, host) {
    var c = render(cn, t, host || null), d = X.getImageData(0, 0, AW * 2, AH * 2).data, inB = [], out = [], bmx = -1, bmAt = null, cw = (c.w || 70) / 2, chh = c.h || 56;
    var bx0 = c.x - cw - 10, bx1 = c.x + cw + 10, by0 = c.by - chh - 10, by1 = c.by + 4, hx0 = c.x - cw - 95, hx1 = c.x + cw + 95, hy0 = c.by - chh - 64, hy1 = c.by + 50, capMax = 0;
    for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) { var i = (y * 2 * AW * 2 + x * 2) * 4, l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      if (x >= bx0 && x <= bx1 && y >= by0 && y <= by1) inB.push(l); else if (x >= CAPX - 32 && x <= CAPX + 32 && y >= FEET - 72 && y <= FEET + 4) { if (l > capMax) capMax = l; } else if (!(x >= hx0 && x <= hx1 && y >= hy0 && y <= hy1)) { out.push(l); if (l > bmx) { bmx = l; bmAt = [x, y]; } } }
    function pct(a, p) { if (!a.length) return 0; a.sort(function (m, n) { return m - n; }); return a[Math.min(a.length - 1, Math.floor(a.length * p))]; }
    var cm = pct(inB.slice(), 1), c95 = pct(inB.slice(), 0.95), om = pct(out.slice(), 1), o99 = pct(out.slice(), 0.99), omean = out.reduce(function (s, v) { return s + v; }, 0) / Math.max(1, out.length);
    return { t: t, chestMax: R(cm), chestP95: R(c95), bgMax: R(om), bgP99: R(o99), bgMean: R(omean), diffMax: R(cm - om), diffP95vsP99: R(c95 - o99), bgMaxAt: bmAt, captainMax: R(capMax), chestW: R(c.w || 70), hosted: !!H, visible: c.by - 40 < 196 || c.front !== false };
  }

  function play(V, opts, done) {
    opts = opts || {}; var cn = opts.concept || 'sea', host = opts.host || null, t0 = null, stopped = false, fired = false;
    function step(now) { if (stopped) return; if (t0 === null) t0 = now; var t = now - t0; frame(V, cn, t, host);
      if (t >= DUR) { if (!fired) { fired = true; if (done) { if (H) done({ chest: 'host', pos: { x: H.chestPos.x, y: H.chestPos.y, scale: H.chestPos.scale } }); else done(); } } return; } requestAnimationFrame(step); }
    ready(function () { requestAnimationFrame(step); });
    return { stop: function () { stopped = true; } };
  }
  function ready(fn) { if (ok) fn(); else waiters.push(fn); }

  /* ------------------------------------------------ loading: the deck layers, the captain, the kraken bake */
  var BAKE_MS = 0;
  (function load() {
    var n = 0, need = 5; function one() { if (++n === need) { try { var t0 = performance.now(); KR = buildKraken(); BAKE_MS = Math.round(performance.now() - t0); } catch (e) { ERR.push('kraken bake: ' + (e && e.stack || e)); console.error(e); }
      (document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve()).then(function () { ok = true; waiters.splice(0).forEach(function (f) { f(); }); }); } }
    ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.onload = one; im.onerror = function () { ERR.push('missing deck-' + k + '.png'); one(); }; im.src = base + 'deck-' + k + '.png'; IMG[k] = im; });
    PEOPLE.ready(function () { me = PEOPLE.avatar(); one(); });
  })();

  window.CALAMITY = { concepts: ['sea', 'sky', 'kraken'], DUR: DUR, WORD: [WORD0, WORD1], play: play, frame: frame, ready: ready, measure: measure,
    chestAt: function (cn, t, host) { render(cn, t, host || null); return LAST.chest; }, errors: function () { return ERR.slice(); }, bakeMs: function () { return BAKE_MS; } };
})();
