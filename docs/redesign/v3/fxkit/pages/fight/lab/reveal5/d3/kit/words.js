/* REVEALKIT WORDS (d3): crisp pixel text (the font rasterised, alpha thresholded to hard pixels, a square dark outline, a hard drop shadow;
   cached), the seven rarity STAMPS, rollups and stickers. Text technique copied from fight/lab/luck/luck.js (read-only) and extended.
   RK.WORDS.ready                     a Promise (the font)
   RK.WORDS.text(ctx, s, F, st, x, y, align, sx, sy, glint)   draws s with its CAP band centred on y; returns the box {x0,x1,y0,y1,w}
   RK.WORDS.style(fillBands, line, o, line2)                  a style: fill = [[0, '#top'], [0.5, '#mid'], ...] hard bands over the cap height
   RK.WORDS.stamp(ctx, tier, age, x, y, o)                    the tier's own stamp animation at age ms (o.scale, o.alpha, o.out = ms into its exit)
   RK.WORDS.roll(target, age, dur)    -> { v, land }   a rollup that accelerates then lands (land = 0..1 bounce phase after the end)
   RK.WORDS.sticker(ctx, s, col, age, x, y, F)         a small tilted sticker ("NEW!", "DOUBLE!") that pops in
   RK.WORDS.CAP[tier]                 the cap height (screen px) of each tier's word: it grows up the ladder (5% -> 25% of the screen) */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var FONT = 'RKJersey';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var ready = (function () {
    try { var f = new FontFace(FONT, 'url(' + new URL('../../../../../shared/jersey25.woff2', SRC).href + ')'); return f.load().then(function (ff) { document.fonts.add(ff); }); }
    catch (e) { return Promise.resolve(); }
  })();
  var INK = '#07060E', NAVY = '#0A1226';
  function style(fill, line, o, line2, sh) { return { fill: fill, o: o === undefined ? 4 : o, line: line || INK, sh: sh === undefined ? 2 : sh, line2: line2 || null }; }
  var TC = new Map();
  function tint(mask, col) { var c = document.createElement('canvas'); c.width = mask.width; c.height = mask.height; var x = c.getContext('2d'); x.drawImage(mask, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
  function raster(str, F, st) {
    F = Math.max(6, R(F)); var key = str + '|' + F + '|' + JSON.stringify(st), hit = TC.get(key); if (hit) return hit;
    var o = st.o, pad = o + 4 + (st.line2 ? 3 : 0), sh = st.sh;
    var m = document.createElement('canvas').getContext('2d'); m.font = F + 'px ' + FONT;
    var w = Math.ceil(m.measureText(str).width) + 2, asc = Math.ceil(F * 0.78), desc = Math.ceil(F * 0.22);
    var W = w + pad * 2 + sh, H = asc + desc + pad * 2 + sh;
    var mk = document.createElement('canvas'); mk.width = W; mk.height = H; var mx = mk.getContext('2d', { willReadFrequently: true });
    mx.font = F + 'px ' + FONT; mx.fillStyle = '#fff'; mx.textBaseline = 'alphabetic'; mx.fillText(str, pad, pad + asc);
    var id = mx.getImageData(0, 0, W, H), d = id.data;
    for (var i = 0; i < d.length; i += 4) { var on = d[i + 3] >= 120; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = on ? 255 : 0; }
    mx.putImageData(id, 0, 0);
    var capTop = pad + asc - R(F * 0.62), capBot = pad + asc, ch = capBot - capTop;
    var fill = document.createElement('canvas'); fill.width = W; fill.height = H; var fx = fill.getContext('2d');
    for (var b = 0; b < st.fill.length; b++) { var y0 = b === 0 ? 0 : capTop + R(st.fill[b][0] * ch), y1 = b === st.fill.length - 1 ? H : capTop + R(st.fill[b + 1][0] * ch); fx.fillStyle = st.fill[b][1]; fx.fillRect(0, y0, W, y1 - y0); }
    fx.globalCompositeOperation = 'destination-in'; fx.drawImage(mk, 0, 0);
    var ol = document.createElement('canvas'); ol.width = W; ol.height = H; var ox = ol.getContext('2d'), tl = tint(mk, st.line);
    for (var dy = -o; dy <= o; dy++) for (var dx = -o; dx <= o; dx++) { if (Math.abs(dx) === o && Math.abs(dy) === o && o > 2) continue; ox.drawImage(tl, dx, dy); }
    var out = document.createElement('canvas'); out.width = W; out.height = H; var cx = out.getContext('2d'), outer = ol;
    if (st.line2) { var rim = document.createElement('canvas'); rim.width = W; rim.height = H; var rx = rim.getContext('2d'), t2 = tint(ol, st.line2); for (var a = -2; a <= 2; a++) for (var bb = -2; bb <= 2; bb++) if (Math.abs(a) + Math.abs(bb) < 4) rx.drawImage(t2, a, bb); outer = rim; }
    if (sh) cx.drawImage(tint(outer, INK), sh, sh);
    if (outer !== ol) cx.drawImage(outer, 0, 0);
    cx.drawImage(ol, 0, 0); cx.drawImage(fill, 0, 0);
    var r = { c: out, fill: fill, mask: mk, ax: pad, w: w - 2, cap: ch, capTop: capTop, W: W, H: H };
    if (TC.size > 3000) TC.clear(); TC.set(key, r); return r;
  }
  var GC = document.createElement('canvas');
  function glintC(r, u) {
    GC.width = r.W; GC.height = r.H; var g = GC.getContext('2d'); g.drawImage(r.fill, 0, 0); g.globalCompositeOperation = 'source-in';
    var x = U.lerp(-r.H, r.W + r.H, u), bw = Math.max(6, R(r.cap * 0.28)); g.fillStyle = 'rgba(255,255,255,0.85)';
    for (var yy = 0; yy < r.H; yy += 2) g.fillRect(R(x - yy * 0.5), yy, bw, 2);
    return GC;
  }
  function text(ctx, str, F, st, x, y, align, sx, sy, glint) {
    var r = raster(str, F, st); sx = sx || 1; sy = sy || 1;
    var w = R(r.W * sx), h = R(r.H * sy), ox = align === 'l' ? r.ax * sx : align === 'r' ? (r.ax + r.w) * sx : (r.ax + r.w / 2) * sx, oy = (r.capTop + r.cap / 2) * sy;
    var X0 = R(x - ox), Y0 = R(y - oy); ctx.imageSmoothingEnabled = false; ctx.drawImage(r.c, X0, Y0, w, h);
    if (glint != null && glint > -0.2 && glint < 1.2) ctx.drawImage(glintC(r, glint), X0, Y0, w, h);
    return { x0: X0 + R(r.ax * sx), x1: X0 + R((r.ax + r.w) * sx), y0: Y0 + R(r.capTop * sy), y1: Y0 + R((r.capTop + r.cap) * sy), w: R(r.w * sx), r: r, X0: X0, Y0: Y0, sx: sx, sy: sy };
  }
  function measure(str, F, st) { return raster(str, F, st).w; }

  /* ---- the seven stamps */
  var T = RK.TIERS;
  var CAP = [30, 40, 52, 64, 100, 120, 156];
  function Fof(tier) { return R(CAP[tier] / 0.62); }
  var STY = [
    style([[0, '#FFFFFF'], [0.5, '#C8D0DC'], [0.8, '#9AA4B4']], '#1A1E2A', 3),
    style([[0, '#E8FFD0'], [0.3, '#9CF08A'], [0.65, '#5CE06A'], [0.85, '#2E9A44']], '#0B2414', 4),
    style([[0, '#E8F4FF'], [0.3, '#8CC8FF'], [0.6, '#4AA0FF'], [0.85, '#2A64C8']], '#081430', 4),
    style([[0, '#F6E8FF'], [0.3, '#D0A0FF'], [0.6, '#B060FF'], [0.85, '#7A2CD0']], '#14062A', 5, '#B060FF'),
    style([[0, '#FFFBE0'], [0.25, '#FFE680'], [0.55, '#FFD23C'], [0.8, '#E09A10']], '#3A1C02', 6, '#FFF0A0'),
    style([[0, '#FFE0E8'], [0.25, '#FF8AA8'], [0.55, '#FF2E63'], [0.82, '#B0103E']], '#2A0410', 6, '#FF8AA8'),
    style([[0, '#E8FFF9'], [0.3, '#8AF2E8'], [0.6, '#19D3C5'], [0.85, '#0E8A8A']], '#0B1026', 7, '#E8FFF9')];
  function stamp(ctx, tier, age, x, y, o) {
    o = o || {}; if (age < 0) return null;
    var s = T[tier].n, F = R(Fof(tier) * (o.scale || 1)), st = STY[tier], sx = 1, sy = 1, dx = 0, dy = 0, glint = null, a = o.alpha === undefined ? 1 : o.alpha;
    if (o.out !== undefined) { var uo = o.out / 260; if (uo >= 1) return null; a *= 1 - U.step(uo, 3); dy -= R(U.ei(uo) * 24); }
    ctx.save(); ctx.globalAlpha = a;
    var box;
    if (tier === 0) { ctx.globalAlpha = a * U.step(age / 300, 4); box = text(ctx, s, F, st, x, y, 'c'); }
    else if (tier === 1) { var u = age / 260; sy = u < 0.35 ? U.lerp(0.4, 1.2, u / 0.35) : U.lerp(1.2, 1, U.eo((u - 0.35) / 0.65)); sx = 2 - sy * 0.9 - 0.1; sx = U.clamp(sx, 0.85, 1.3); box = text(ctx, s, F, st, x, y, 'c', sx, sy); }
    else if (tier === 2) {
      var ud = age / 300; dy = ud < 1 ? -R((1 - U.bounce(ud)) * 90) : 0;
      if (age > 120 && age < 700) { var ue = (age - 120) / 580, w = measure(s, F, st) * (1 + ue * 0.6) + 20, h = CAP[2] * (1 + ue * 1.6) + 16; ctx.strokeStyle = U.rgba('#4AA0FF', 1 - U.step(ue, 4)); ctx.lineWidth = 4; ctx.strokeRect(R(x - w / 2), R(y - h / 2), R(w), R(h)); }
      box = text(ctx, s, F, st, x, y + dy, 'c');
    }
    else if (tier === 3) {
      var j = age < 260 ? (1 - age / 260) * 10 : 0; dx = R((U.hash(Math.floor(age / 33), 1) - 0.5) * 2 * j / 2) * 2; dy = R((U.hash(Math.floor(age / 33), 2) - 0.5) * 2 * j / 2) * 2;
      box = text(ctx, s, F, st, x + dx, y + dy, 'c');
      if (age < 520) bolts(ctx, box, age, '#E0C0FF', '#B060FF', 5);
    }
    else if (tier === 4) {
      var ul = age / 240; dy = ul < 1 ? -R(U.ei(1 - ul) * 220) : (age < 420 ? R(Math.sin((age - 240) / 180 * Math.PI) * 8) : 0);
      sy = ul >= 1 && age < 320 ? 0.86 : 1; sx = ul >= 1 && age < 320 ? 1.08 : 1;
      glint = age > 360 && age < 900 ? (age - 360) / 540 : null;
      box = text(ctx, s, F, st, x, y + dy, 'c', sx, sy, glint);
    }
    else if (tier === 5) {
      var jm = age < 700 ? 12 * (1 - age / 700) + 2 : (age % 900 < 120 ? 4 : 0); dx = R((U.hash(Math.floor(age / 40), 5) - 0.5) * 2 * jm / 2) * 2; dy = R((U.hash(Math.floor(age / 40), 6) - 0.5) * 2 * jm / 2) * 2;
      box = text(ctx, s, F, st, x + dx, y + dy, 'c');
      if (age > 160) crack(ctx, box, Math.min(1, (age - 160) / 220), age);
    }
    else if (tier === 6) { box = waveWord(ctx, s, F, st, x, y, age); }
    ctx.restore();
    return box;
  }
  function bolts(ctx, box, age, c1, c2, n) {
    for (var i = 0; i < n; i++) {
      var seed = Math.floor(age / 66) * 13 + i; if (U.hash(seed, 9) < 0.35) continue;
      var x = U.lerp(box.x0, box.x1, U.hash(seed, 1)), y = U.hash(seed, 2) < 0.5 ? box.y0 - 6 : box.y1 + 6, pts = [[x, y]];
      for (var k = 0; k < 4; k++) { x += (U.hash(seed, 10 + k) - 0.5) * 28; y += (y < box.y0 ? -1 : 1) * (8 + U.hash(seed, 20 + k) * 10); pts.push([x, y]); }
      RK.P.path(ctx, pts, 6, c2); RK.P.path(ctx, pts, 2, c1);
    }
  }
  function crack(ctx, box, u, age) {
    var pts = [], n = 9, w = box.x1 - box.x0;
    for (var i = 0; i <= n; i++) { var x = box.x0 - 8 + (w + 16) * i / n; if (i / n > u) break; pts.push([x, U.lerp(box.y0, box.y1, 0.45 + (U.hash(i, 77) - 0.5) * 0.5)]); }
    RK.P.path(ctx, pts, 6, '#2A0410'); RK.P.path(ctx, pts, 2, '#FFC0CC');
    /* chips falling off the letters */
    for (var c = 0; c < 6; c++) { var a0 = 200 + c * 90, ag = age - a0; if (ag < 0 || ag > 900) continue; var cx = U.lerp(box.x0, box.x1, U.hash(c, 31)), cy = box.y1 - 4 + ag * ag / 4000 * 9; ctx.fillStyle = c % 2 ? '#FF2E63' : '#B0103E'; ctx.fillRect(R(cx / 4) * 4, R(cy / 4) * 4, 8, 8); }
  }
  /* CALAMITY: the word is BUILT by two waves crashing in from both sides; foam rides the leading edges; spray hangs */
  var WC = document.createElement('canvas'), MK = document.createElement('canvas');
  function waveWord(ctx, s, F, st, x, y, age) {
    var r = raster(s, F, st), X0 = R(x - (r.ax + r.w / 2)), Y0 = R(y - (r.capTop + r.cap / 2)), u = U.eo(age / 650), half = r.W / 2;
    /* the mask of the two water fronts (built first, then applied once: destination-in clears the whole canvas on every draw) */
    MK.width = r.W; MK.height = r.H; var mg = MK.getContext('2d'); mg.fillStyle = '#000';
    var reach = u * half;
    for (var yy = 0; yy < r.H; yy += 4) { var wob = Math.sin(yy / 14 + age / 90) * 10 * (1 - u); mg.fillRect(0, yy, Math.max(0, R(reach + wob)), 4); mg.fillRect(R(r.W - reach - wob), yy, Math.max(0, R(reach + wob + 2)), 4); }
    WC.width = r.W; WC.height = r.H; var g = WC.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(r.c, 0, 0);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(MK, 0, 0); g.globalCompositeOperation = 'source-over';
    ctx.drawImage(WC, X0, Y0);
    /* the foam crests at the two fronts */
    if (u < 1) for (var k = 0; k < 2; k++) {
      var fx = k ? X0 + r.W - reach : X0 + reach;
      for (var yy2 = 0; yy2 < r.H; yy2 += 8) { var w2 = 6 + 6 * U.hash(yy2, k + Math.floor(age / 50)); ctx.fillStyle = yy2 % 16 ? '#E8FFF9' : '#19D3C5'; ctx.fillRect(R((fx + (k ? -1 : 1) * Math.sin(yy2 / 9 + age / 60) * 8) / 4) * 4, Y0 + yy2, R(w2 / 4) * 4, 8); }
    }
    /* spray hanging over the word after it forms */
    for (var i = 0; i < 18; i++) { var a = age - 400 - i * 30; if (a < 0) continue; var px = X0 + U.hash(i, 5) * r.W, py = Y0 + r.capTop - 10 - (U.hash(i, 6) * 40) - Math.min(a, 600) * 0.04; ctx.fillStyle = i % 3 ? '#E8FFF9' : '#19D3C5'; if ((a % 700) < 600) ctx.fillRect(R(px / 4) * 4, R(py / 4) * 4, 4, 4); }
    return { x0: X0 + r.ax, x1: X0 + r.ax + r.w, y0: Y0 + r.capTop, y1: Y0 + r.capTop + r.cap, w: r.w };
  }
  function roll(target, age, dur) {
    if (age <= 0) return { v: 0, land: 0 };
    var u = age / dur; if (u >= 1) return { v: target, land: U.clamp((age - dur) / 300, 0, 1) };
    var e = 1 - Math.pow(1 - u, 2.4); return { v: Math.floor(target * e), land: 0 };
  }
  function sticker(ctx, s, col, age, x, y, F) {
    if (age < 0) return; F = F || 40; var u = U.clamp(age / 220, 0, 1), sc = age < 220 ? U.lerp(0.3, 1.25, U.eo(u)) : U.lerp(1.25, 1, U.eo((age - 220) / 160));
    var st = style([[0, '#FFFFFF'], [0.4, col]], '#140C1C', 4);
    ctx.save(); ctx.translate(R(x), R(y)); ctx.rotate(-0.12); text(ctx, s, R(F * sc / 2) * 2, st, 0, 0, 'c'); ctx.restore();
  }
  RK.WORDS = { ready: ready, text: text, measure: measure, style: style, stamp: stamp, roll: roll, sticker: sticker, CAP: CAP, STY: STY, FONT: FONT, bolts: bolts };
})();
