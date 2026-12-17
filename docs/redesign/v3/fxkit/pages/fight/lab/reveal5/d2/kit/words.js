/* REVEALKIT WORDS (D2): crisp pixel text, the seven tier STAMPS, the evolving word, number ROLLUPS and STICKERS.
   Text is rasterised GLYPH BY GLYPH at art resolution (size / k), thresholded to hard pixels, outlined, cached, and drawn at k screen px per art px,
   so any number (a rollup changes every frame) is composed from cached glyphs: no read-back per frame.
   RK.WORDS = { ready (Promise), text(g, str, F, st, x, y, o) -> box, width(str, F, st, k), stamp(g, tier, age, x, y, o), roll(from, to, u), sticker(g, str, x, y, age, col), ST } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R, clamp = U.clamp;
  var FONT = 'RK Jersey';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var ready = (function () { try { var f = new FontFace(FONT, 'url(' + new URL('../../../../../shared/jersey25.woff2', SRC).href + ')'); return f.load().then(function (ff) { document.fonts.add(ff); }); } catch (e) { return Promise.resolve(); } })();

  /* styles: fill bands (top -> bottom over the cap height), o = outline (art px), line, sh = hard drop shadow (art px), line2 = an outer rim */
  var ST = {
    cream: { fill: [[0, '#FFFFFF'], [0.4, '#F4ECD8'], [0.8, '#D8C49C']], o: 1, line: '#140C1C', sh: 1 },
    small: { fill: [[0, '#F4ECD8']], o: 1, line: '#140C1C', sh: 1 },
    luck: { fill: [[0, '#E2FFB0'], [0.2, '#B4F57A'], [0.5, '#72E05E'], [0.82, '#3FB24E']], o: 2, line: '#0B2414', sh: 1, line2: '#2E8C46' },
    gold: { fill: [[0, '#FFF6C8'], [0.3, '#FFD23C'], [0.7, '#F0A818'], [0.9, '#C07010']], o: 2, line: '#2A1404', sh: 1, line2: '#8A4A08' },
    teal: { fill: [[0, '#E8FFF9'], [0.35, '#7AF0E4'], [0.7, '#19D3C5']], o: 2, line: '#0B1026', sh: 1, line2: '#E8FFF9' },
    fire: { fill: [[0, '#FFF4B0'], [0.3, '#FFD23C'], [0.6, '#FF8A30'], [0.85, '#FF2E63']], o: 2, line: '#2A0410', sh: 1 },
    grey: { fill: [[0, '#B8B4C4']], o: 1, line: '#140C1C', sh: 1 }
  };
  function tierSt(i) {
    var T = RK.TIERS[i];
    if (i === 6) return ST.teal;
    if (i === 4) return ST.gold;
    return { fill: [[0, T.l], [0.35, T.c], [0.8, U.mix(T.c, T.d, 0.35)]], o: i >= 3 ? 2 : 1, line: i === 5 ? '#2A0410' : '#140C1C', sh: 1, line2: i >= 5 ? T.d : null };
  }
  ST.tier = tierSt;
  var MK = null, MX = null;
  function scratch(w, h) { if (!MK || MK.width < w || MK.height < h) { MK = document.createElement('canvas'); MK.width = Math.max(w, 256); MK.height = Math.max(h, 256); MX = MK.getContext('2d', { willReadFrequently: true }); } MX.setTransform(1, 0, 0, 1, 0, 0); MX.globalCompositeOperation = 'source-over'; MX.clearRect(0, 0, MK.width, MK.height); return MX; }
  function tint(src, col) { return U.bake(src.width, src.height, function (g) { g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, src.width, src.height); }); }
  var GC = new Map(), MC = new Map();
  function metrics(f) { var k = f; if (MC.has(k)) return MC.get(k); var m = scratch(8, 8); m.font = f + 'px "' + FONT + '"'; var o = { m: m }; MC.set(k, o); return o; }
  function adv(ch, f) { var m = scratch(8, 8); m.font = f + 'px "' + FONT + '"'; return m.measureText(ch).width; }
  /* one glyph at art size f (px), style st: { line (outline+shadow canvas), fill, W, H, ax (left pad), base, capTop, cap, adv } */
  function glyph(ch, f, st) {
    var key = ch + '|' + f + '|' + JSON.stringify(st); var hit = GC.get(key); if (hit) return hit;
    var o = st.o, pad = o + (st.line2 ? 1 : 0) + st.sh + 2, asc = Math.ceil(f * 0.8), desc = Math.ceil(f * 0.25);
    var a = adv(ch, f), W = Math.ceil(a) + pad * 2 + 2, H = asc + desc + pad * 2;
    var m = scratch(W, H); m.font = f + 'px "' + FONT + '"'; m.fillStyle = '#fff'; m.textBaseline = 'alphabetic'; m.fillText(ch, pad, pad + asc);
    var id = m.getImageData(0, 0, W, H), d = id.data; for (var i = 0; i < d.length; i += 4) { var on = d[i + 3] >= 110; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = on ? 255 : 0; }
    var mask = U.bake(W, H, function (g) { g.putImageData(id, 0, 0); });
    var capTop = pad + asc - R(f * 0.62), cap = R(f * 0.62);
    var fill = U.bake(W, H, function (g) { var b = st.fill; for (var j = 0; j < b.length; j++) { var y0 = j === 0 ? 0 : capTop + R(b[j][0] * cap), y1 = j === b.length - 1 ? H : capTop + R(b[j + 1][0] * cap); g.fillStyle = b[j][1]; g.fillRect(0, y0, W, y1 - y0); } g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); });
    var tl = tint(mask, st.line);
    var ol = U.bake(W, H, function (g) { for (var dy = -o; dy <= o; dy++) for (var dx = -o; dx <= o; dx++) g.drawImage(tl, dx, dy); });
    var outer = ol;
    if (st.line2) { var t2 = tint(ol, st.line2); outer = U.bake(W, H, function (g) { [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { g.drawImage(t2, v[0], v[1]); }); g.drawImage(ol, 0, 0); }); }
    var line = U.bake(W, H, function (g) { if (st.sh) g.drawImage(tint(outer, '#07060E'), st.sh, st.sh); g.drawImage(outer, 0, 0); });
    var r = { line: line, fill: fill, mask: mask, W: W, H: H, ax: pad, capTop: capTop, cap: cap, adv: a };
    if (GC.size > 6000) GC.clear(); GC.set(key, r); return r;
  }
  function layout(str, F, st, k) { var f = Math.max(5, R(F / k)), gs = [], x = 0; for (var i = 0; i < str.length; i++) { var gl = glyph(str[i], f, st); gs.push({ g: gl, x: x, ch: str[i] }); x += gl.adv; } return { gs: gs, w: x, f: f, cap: gs.length ? gs[0].g.cap : R(f * 0.62), capTop: gs.length ? gs[0].g.capTop : 0 }; }
  function width(str, F, st, k) { k = k || 2; return layout(str, F, st || ST.cream, k).w * k; }
  /* draw text; o = { k (screen px per art px, default 2), align 'l'|'c'|'r', sx, sy (squash), a (alpha), per(i, n) -> { dx, dy, a, hide, fillCol } , shine (0..1 sweep), white (0..1 outline-white flash) }
     y = the middle of the CAP band. Returns the box. */
  function text(g, str, F, st, x, y, o) {
    o = o || {}; st = st || ST.cream; var k = o.k || 2, L = layout(str, F, st, k), sx = o.sx || 1, sy = o.sy || 1, n = L.gs.length;
    var w = L.w * k * sx, x0 = o.align === 'l' ? x : o.align === 'r' ? x - w : x - w / 2, mid = (L.capTop + L.cap / 2) * k * sy;
    g.save(); g.imageSmoothingEnabled = false; if (o.a !== undefined) g.globalAlpha = clamp(o.a, 0, 1);
    var A0 = g.globalAlpha;
    for (var pass = 0; pass < 2; pass++) for (var i = 0; i < n; i++) {
      var q = L.gs[i], gl = q.g, p = o.per ? o.per(i, n) : null; if (p && p.hide) continue;
      var gx = R(x0 + (q.x - gl.ax) * k * sx + (p && p.dx || 0)), gy = R(y - mid - (gl.capTop - L.capTop) * k * sy + (p && p.dy || 0));
      var sw = R(gl.W * k * sx), sh = R(gl.H * k * sy);
      g.globalAlpha = A0 * (p && p.a !== undefined ? clamp(p.a, 0, 1) : 1);
      if (pass === 0) g.drawImage(gl.line, gx, gy, sw, sh);
      else { g.drawImage(p && p.fillCol ? U.sil(gl.fill, p.fillCol, 'gf' + q.ch + gl.W + gl.H + JSON.stringify(st)) : gl.fill, gx, gy, sw, sh);
        if (o.shine !== undefined && o.shine > -0.3 && o.shine < 1.3) { var sxp = U.lerp(-0.2, 1.2, o.shine) * w, lx = x0 + q.x * k * sx; var d = sxp - lx; if (d > -gl.W * k && d < gl.W * k * 2) { g.save(); g.beginPath(); g.rect(gx + R(d / 2) - 4 * k, gy, 3 * k, sh); g.rect(gx + R(d / 2) + k, gy, k, sh); g.clip(); g.globalAlpha = 0.85 * A0; g.drawImage(U.sil(gl.fill, '#FFFFFF', 'gw' + q.ch + gl.W + gl.H), gx, gy, sw, sh); g.restore(); } }
        if (o.white) { g.globalAlpha = A0 * clamp(o.white, 0, 1); g.drawImage(U.sil(gl.fill, '#FFFFFF', 'gw' + q.ch + gl.W + gl.H), gx, gy, sw, sh); }
      }
    }
    g.restore();
    return { x0: x0, x1: x0 + w, y0: y - L.cap * k * sy / 2, y1: y + L.cap * k * sy / 2, w: w, cap: L.cap * k * sy };
  }

  /* ---------------------------------------------------------------- THE SEVEN STAMPS (age = ms since the stamp beat; returns the box)
     sizes grow up the ladder: UNCOMMON ~6% of the screen height, LEGENDARY ~15%, CALAMITY ~25% (built elsewhere: TRANSITIONS/CALAMITY) */
  var SIZE = [40, 52, 64, 84, 112, 124, 176], KS = [2, 2, 2, 4, 4, 4, 4];
  function stamp(g, ti, age, x, y, o) {
    o = o || {}; if (age < 0) return null; var st = tierSt(ti), F = (o.F || SIZE[ti]), k = o.k || KS[ti], s = RK.TIERS[ti].n, out = o.out ? clamp(o.out, 0, 1) : 0, A = 1 - out;
    var hash = U.hash;
    if (ti === 0) return text(g, s, F, st, x, y - R(6 * (1 - U.eo(age / 300))), { k: k, a: U.step3(age / 300) * A });
    if (ti === 1) { var u = age / 260, sq = age < 80 ? 1.25 - age / 80 * 0.25 : age < 260 ? 1 + Math.sin((age - 80) / 180 * Math.PI) * 0.12 : 1; return text(g, s, F, st, x, y, { k: k, sx: age < 80 ? 0.6 + age / 80 * 0.4 : 1 / Math.sqrt(sq), sy: sq > 1.2 ? 0.75 : Math.sqrt(sq), a: A }); }
    if (ti === 2) { var du = U.eb(age / 260, 2.2), yy = y - R((1 - du) * 90), bx = text(g, s, F, st, x, yy, { k: k, a: A });
      if (age > 200 && age < 700) { var e = (age - 200) / 500; U.pring(g, x, y, 40 + e * 220, 4, U.rgba(RK.TIERS[2].c, (1 - e) * 0.8 * A), 2, 0.28); } return bx; }
    if (ti === 3) { /* EPIC cracks in: letters flicker on in a random order on 2s with purple bolts between them */
      var n = s.length, bxe = text(g, s, F, st, x, y, { k: k, a: A, per: function (i) { var on = 60 + hash(i, 7) * 260; return age < on ? { hide: true } : age < on + 66 ? { fillCol: '#FFFFFF' } : { dx: age < on + 133 ? (hash(i, R(age / 33)) - 0.5) * 8 : 0 }; } });
      if (age < 700) { for (var b = 0; b < 3; b++) { var bt = R(age / 66), x0 = bxe.x0 + hash(b, bt) * bxe.w, y0 = bxe.y0 - 10, pts = [[x0, y0]]; for (var j = 1; j < 5; j++) pts.push([x0 + (hash(b * 9 + j, bt) - 0.5) * 50, y0 + j * (bxe.cap + 20) / 4]); if (hash(b, bt + 3) < 0.6) U.ppath(g, pts, 4, U.rgba('#E8CCFF', A), 2); } }
      return bxe; }
    if (ti === 4) { /* LEGENDARY slams from above with an overshoot, then a white shine sweeps across */
      var su = age < 160 ? U.ei(age / 160) : 1, yl = age < 160 ? U.lerp(y - 260, y, su) : y + (age < 260 ? R(Math.sin((age - 160) / 100 * Math.PI) * 10) : 0);
      var sqz = age >= 160 && age < 230 ? 0.82 : 1;
      return text(g, s, F, st, x, yl, { k: k, sy: sqz, sx: 1 / Math.sqrt(sqz), a: A, shine: (age - 300) / 450 }); }
    if (ti === 5) { /* MYTHICAL shakes in, then a crack runs through it and chips fall */
      var sh = age < 600 ? (1 - age / 600) * 12 : 0, tq = R(age / 33);
      var bm = text(g, s, F, st, x + (hash(tq, 1) - 0.5) * 2 * sh, y + (hash(tq, 2) - 0.5) * 2 * sh, { k: k, a: A, sx: age < 90 ? 1.4 - age / 90 * 0.4 : 1, sy: age < 90 ? 1.4 - age / 90 * 0.4 : 1, per: function (i) { return age > 350 && i % 2 === 0 ? { dy: 2 } : null; } });
      if (age > 300) { var cu = clamp((age - 300) / 180, 0, 1), pts2 = [], nn = 9; for (var c = 0; c <= nn; c++) { if (c / nn > cu) break; pts2.push([bm.x0 - 10 + (bm.w + 20) * c / nn, (bm.y0 + bm.y1) / 2 + (hash(c, 5) - 0.5) * bm.cap * 0.7]); } g.save(); g.globalAlpha = A; U.ppath(g, pts2, 4, '#120A0C', 2); U.ppath(g, pts2.map(function (p) { return [p[0], p[1] - 4]; }), 2, '#FFC0CE', 2); g.restore();
        for (var ch = 0; ch < 7; ch++) { var ca = age - 380 - ch * 40; if (ca < 0 || ca > 900) continue; var cx = bm.x0 + hash(ch, 11) * bm.w, cy = bm.y1 + ca * 0.25 + ca * ca * 0.0006; U.rect(g, U.snap(cx + (hash(ch, 3) - 0.5) * ca * 0.1, 2), U.snap(cy, 2), 8, 6, U.rgba(ch % 2 ? '#FF2E63' : '#6A0A26', A * (1 - ca / 900))); } }
      return bm; }
    return text(g, s, F, st, x, y, { k: k, a: A });
  }
  /* a rollup value: accelerates then lands (u 0..1) */
  function roll(from, to, u) { u = clamp(u, 0, 1); var e = 1 - Math.pow(1 - u, 2.2); return u >= 1 ? to : Math.floor(from + (to - from) * e); }
  function fmt(v) { return String(Math.floor(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* a sticker (NEW!, DOUBLE!): pops in tilted, wobbles */
  function sticker(g, str, x, y, age, col, F) { if (age < 0) return; F = F || 40; var s = age < 120 ? U.eb(age / 120, 2.5) : 1, rot = (-8 + Math.sin(age / 140) * 2) * Math.PI / 180; g.save(); g.translate(R(x), R(y)); g.rotate(rot); g.scale(s, s);
    var st = { fill: [[0, '#FFFFFF'], [0.5, col]], o: 1, line: '#140C1C', sh: 1 }, w = width(str, F, st, 2);
    U.rect(g, -w / 2 - 14, -F * 0.42, w + 28, F * 0.84, '#140C1C'); U.rect(g, -w / 2 - 10, -F * 0.42 + 4, w + 20, F * 0.84 - 8, U.mix(col, '#140C1C', 0.55)); text(g, str, F, st, 0, 0, { k: 2 }); g.restore(); }
  RK.WORDS = { ready: ready, text: text, width: width, stamp: stamp, roll: roll, fmt: fmt, sticker: sticker, ST: ST, SIZE: SIZE, FONT: FONT };
})();
