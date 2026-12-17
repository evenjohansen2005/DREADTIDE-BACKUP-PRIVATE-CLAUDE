/* COPIED 2026-12-14 20:55 UTC from pages/lab/icons/final/ (brief 044): a snapshot for FIGHT v4. Use the navy TILE frame (COMMON 28). */
/* BUTTON FRAMES for the final icon set (brief 044). Three designs, every one drawn in whole art pixels at any icon size N:
     plaque : a wooden plaque with brass corners and a dark lip under it (from icons/object, "carved brass": the frame made judges say "tappable")
     tile   : a rounded navy tile with a gold rim, the colours of the game's nav bar plate (shell.js --sh-plate: line #05070F, trim #FFC440, face #131C40)
     key    : no frame: a thick white keyline round the icon's own silhouette and a hard pressed-shadow under it
   Button states: idle / pressed / disabled. Skill states: ready / cool / locked / tap.
   Geometry (art px): pad = round(N/6), box B = N + 2 pad, lip L = max(2, round(N/12)); the button takes B x (B + L).
   N 24 -> 32 x 34, N 32 -> 42 x 45, N 44 -> 58 x 62. */
(function (G) {
  'use strict';
  var K = G.ICONKIT, cache = {};
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function ic(id, N, opt) { opt = opt || {}; var key = id + '|' + N + '|' + (opt.grey ? 'g' : '') + (opt.shadow ? 's' : '');
    if (cache[key]) return cache[key]; var r = K.render(id, N, opt), c = mk(N, N); c.getContext('2d').putImageData(new ImageData(r.px, N, N), 0, 0); return (cache[key] = c); }
  function geo(N) { var pad = Math.round(N / 6), B = N + 2 * pad, L = Math.max(2, Math.round(N / 12)); return { N: N, pad: pad, B: B, L: L, t: Math.max(1, Math.round(N / 24)) }; }
  function R(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  /* a box with cut corners (cut = 1 or 2 px) */
  function box(g, c, x, y, w, h, cut) { R(g, c, x + cut, y, w - 2 * cut, h); R(g, c, x, y + cut, w, h - 2 * cut); if (cut > 1) { R(g, c, x + 1, y + 1, w - 2, h - 2); } }

  /* ---------------------------------------------------------------- palettes per frame and state */
  var PAL = {
    plaque: {
      idle: { face: '#5E3A1E', hl: '#82552E', dk: '#3E2410', grain: '#4C2E16', lip: '#2A160A', br: ['#FFF0A0', '#FFC83A', '#B86A14'] },
      pressed: { face: '#4A2C16', hl: '#5E3A1E', dk: '#341C0C', grain: '#3E2410', lip: '#2A160A', br: ['#F0D070', '#E0A830', '#A05A10'] },
      disabled: { face: '#6A6470', hl: '#7E7884', dk: '#4E4A56', grain: '#5C5664', lip: '#34303A', br: ['#C8C8D0', '#9A9AA6', '#6A6A76'] },
      cool: { face: '#3A2414', hl: '#4A301C', dk: '#28180C', grain: '#322010', lip: '#1E1008', br: ['#B0A070', '#8A7A50', '#5A4A30'] },
      gold: { face: '#FFC83A', hl: '#FFF0A0', dk: '#D8841A', grain: '#E8A830', lip: '#8A4A10', br: ['#FFFFFF', '#FFF6D0', '#E0B040'] }
    },
    tile: {
      idle: { line: '#05070F', trim: '#FFC440', trimL: '#FFF0A0', trimD: '#C98A1C', hi: '#24336A', face: '#131C40', lo: '#0A1024' },
      pressed: { line: '#05070F', trim: '#C98A1C', trimL: '#E0A030', trimD: '#8A5A10', hi: '#18224E', face: '#0C1230', lo: '#0A1024' },
      disabled: { line: '#05070F', trim: '#6A7088', trimL: '#8A90A8', trimD: '#4A5068', hi: '#2E323E', face: '#22262F', lo: '#14161C' },
      cool: { line: '#05070F', trim: '#8A6A2A', trimL: '#A88A40', trimD: '#5A4418', hi: '#1A2450', face: '#0E1430', lo: '#0A1024' },
      gold: { line: '#05070F', trim: '#FFF0A0', trimL: '#FFFFFF', trimD: '#E0A030', hi: '#FFE27A', face: '#FFC440', lo: '#B06A10' }
    },
    key: {
      idle: { kl: '#FFFFFF', sh: 'rgba(8,6,16,0.62)' }, pressed: { kl: '#E8ECF6', sh: 'rgba(8,6,16,0.62)' }, disabled: { kl: '#8A90A0', sh: null },
      cool: { kl: '#6A7090', sh: 'rgba(8,6,16,0.5)' }, gold: { kl: '#FFD23A', sh: 'rgba(8,6,16,0.62)' }
    }
  };

  /* ---------------------------------------------------------------- the three frame painters: return the face's top y */
  function plaque(g, x, y, Gm, st) {
    var P = PAL.plaque[st], B = Gm.B, L = Gm.L, down = st === 'pressed' ? L : 0, y0 = y + down, lip = down ? 0 : L, t = Gm.t;
    box(g, '#1A0E08', x, y0, B, B + lip, 1);
    if (lip) R(g, P.lip, x + 1, y0 + B - 1, B - 2, lip);
    R(g, P.face, x + 1, y0 + 1, B - 2, B - 2);
    R(g, P.hl, x + 1, y0 + 1, B - 2, t); R(g, P.hl, x + 1, y0 + 1, t, B - 2);
    R(g, P.dk, x + B - 1 - t, y0 + 1, t, B - 2); R(g, P.dk, x + 1, y0 + B - 1 - t, B - 2, t);
    /* grain: broken horizontal lines */
    var step = Math.max(5, Math.round(B / 5)), k = 0;
    for (var gy = y0 + 1 + step; gy < y0 + B - 3; gy += step, k++) { var gap = x + 4 + ((k * 7 + 3) % Math.max(3, B - 12)); R(g, P.grain, x + 2 + t, gy, gap - (x + 2 + t), t); R(g, P.grain, gap + 3, gy, x + B - 2 - t - (gap + 3), t); }
    /* brass corners: L brackets with a rivet */
    var c = Math.max(4, Math.round(B / 6)), w = Math.max(2, Math.round(B / 14));
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) {
      var cx = q[0] ? x + B - 1 - c : x + 1, cy = q[1] ? y0 + B - 1 - c : y0 + 1, hx = q[0] ? x + B - 1 - w : x + 1, hy = q[1] ? y0 + B - 1 - w : y0 + 1;
      R(g, P.br[1], cx, hy, c, w); R(g, P.br[1], hx, cy, w, c);
      R(g, P.br[0], q[0] ? cx : cx, hy, c, 1); R(g, P.br[0], hx, cy, 1, c);
      R(g, P.br[2], cx, hy + w - 1, c, 1); R(g, P.br[2], hx + w - 1, cy, 1, c);
      R(g, '#1A0E08', hx + (q[0] ? 0 : w - 1) + (q[0] ? -0 : 0), hy + (q[1] ? 0 : w - 1), 1, 1);
    });
    return y0;
  }
  function tile(g, x, y, Gm, st) {
    var P = PAL.tile[st], B = Gm.B, L = Gm.L, down = st === 'pressed' ? L : 0, y0 = y + down, lip = down ? 0 : L, tt = Math.max(1, Math.round(B / 16)), t = Gm.t;
    box(g, P.line, x, y0, B, B + lip, 2);
    if (lip) box(g, P.lo, x + 1, y0 + B - 2, B - 2, lip + 1, 1);
    box(g, P.trim, x + 1, y0 + 1, B - 2, B - 2, 1);
    R(g, P.trimL, x + 2, y0 + 1, B - 4, t); R(g, P.trimL, x + 1, y0 + 2, t, B - 5);
    R(g, P.trimD, x + 2, y0 + B - 1 - t, B - 4, t); R(g, P.trimD, x + B - 1 - t, y0 + 3, t, B - 5);
    var fx = x + 1 + tt, fy = y0 + 1 + tt, fw = B - 2 - 2 * tt, fh = B - 2 - 2 * tt;
    R(g, P.line, fx, fy, fw, fh); R(g, P.face, fx + 1, fy + 1, fw - 2, fh - 2); R(g, P.hi, fx + 1, fy + 1, fw - 2, Math.max(2, Math.round(fh / 6)));
    return y0;
  }
  /* key: the keyline is drawn from the icon itself, so it needs the icon canvas */
  function dilate(src, r) { var w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data, W = w + 2 * r, H = h + 2 * r, m = new Uint8Array(W * H);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 100) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) { if (dx * dx + dy * dy > r * r + r) continue; m[(y + r + dy) * W + x + r + dx] = 1; }
    return { m: m, W: W, H: H }; }
  function paintMask(g, M, x, y, col) { g.fillStyle = col; for (var yy = 0; yy < M.H; yy++) { var run = -1; for (var xx = 0; xx <= M.W; xx++) { var on = xx < M.W && M.m[yy * M.W + xx]; if (on && run < 0) run = xx; if (!on && run >= 0) { g.fillRect(x + run, y + yy, xx - run, 1); run = -1; } } } }
  var maskCache = {};
  function keyline(g, x, y, Gm, st, iconC, iy) {
    var P = PAL.key[st], kw = Math.max(2, Math.round(Gm.N / 12)), key = iconC.__k || (iconC.__k = Math.random().toString(36).slice(2)), mk2 = key + kw;
    var M = maskCache[mk2] || (maskCache[mk2] = dilate(iconC, kw));
    var ix = x + Gm.pad - kw, down = st === 'pressed' ? Gm.L - 1 : 0, yy = iy + down - kw;
    if (P.sh) paintMask(g, M, ix, yy + (st === 'pressed' ? 1 : Gm.L + 1), P.sh);
    paintMask(g, M, ix, yy, P.kl);
    return down;
  }

  /* ---------------------------------------------------------------- a button: frame + icon */
  function button(g, x, y, frame, id, N, st) {
    var Gm = geo(N), opt = st === 'disabled' ? { grey: 1 } : {}, I = ic(id, N, opt);
    if (frame === 'key') { var d = keyline(g, x, y, Gm, st, I, y + Gm.pad); g.drawImage(I, x + Gm.pad, y + Gm.pad + d); return Gm; }
    var y0 = (frame === 'plaque' ? plaque : tile)(g, x, y, Gm, st);
    g.drawImage(I, x + Gm.pad, y0 + Gm.pad - (st === 'pressed' ? 0 : 0));
    return Gm;
  }

  /* ---------------------------------------------------------------- 3x5 pixel font and the hand (for TAP and seconds) */
  var F = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', 'T': '111010010010010', 'A': '010101111101101', 'P': '110101110100100' };
  function pxText(g, s, x, y, col, k) { k = k || 1; var cx = x; s.split('').forEach(function (ch) { var m = F[ch]; if (!m) { cx += 4 * k; return; }
    for (var o = 0; o < 2; o++) for (var i = 0; i < 15; i++) if (m[i] === '1') { var px = cx + (i % 3) * k, py = y + Math.floor(i / 3) * k;
      if (o === 0) { g.fillStyle = '#1A0E08'; g.fillRect(px - k, py - k, k * 3, k * 3); } else { g.fillStyle = col; g.fillRect(px, py, k, k); } }
    cx += 4 * k; }); }
  var HAND = ['..k....', '.kwk...', '.kwk...', '.kwkkk.', 'kkwkwkk', 'kwwwwwk', 'kwwwwwk', '.kwwwk.', '..kkk..'];
  function hand(g, x, y, k) { k = k || 1; HAND.forEach(function (r, j) { for (var i = 0; i < r.length; i++) { var c = r[i]; if (c === '.') continue; g.fillStyle = c === 'k' ? '#1A0E08' : '#FFFFFF'; g.fillRect(x + i * k, y + j * k, k, k); } }); }

  /* ---------------------------------------------------------------- skill slot: ready / cool (u = time left 0..1, s = seconds) / locked / tap */
  function slot(g, x, y, frame, id, N, state, u, s, blink) {
    var Gm = geo(N), B = Gm.B, k = Math.max(1, Math.round(N / 24)), kt = Math.max(2, Math.round(N / 16)), I;
    if (state === 'ready') { button(g, x, y, frame, id, N, 'idle'); return Gm; }
    if (state === 'tap') {
      var Ig = ic(id, N), lift = blink ? 1 : 0;
      if (frame === 'key') { keyline(g, x, y, Gm, 'gold', Ig, y + Gm.pad - lift); g.drawImage(Ig, x + Gm.pad, y + Gm.pad - lift); }
      else { var y0 = (frame === 'plaque' ? plaque : tile)(g, x, y, Gm, 'gold'); g.drawImage(Ig, x + Gm.pad, y0 + Gm.pad - lift); }
      g.fillStyle = blink ? '#FFFFFF' : '#FFF0A0'; [[-2, -2], [B + 1, -2], [-2, B + 1], [B + 1, B + 1]].forEach(function (p) { g.fillRect(x + p[0] - (k - 1), y + p[1], k, k); });
      hand(g, x + B - 6 * k, y + B - 6 * k, k); pxText(g, 'TAP', x + Math.round(B / 2) - 6 * kt + 1, y - 6 * kt - 1, '#FFF0A0', kt);
      return Gm;
    }
    if (state === 'locked') {
      I = ic(id, N, { shadow: 1 });
      if (frame === 'key') { keyline(g, x, y, Gm, 'disabled', I, y + Gm.pad); g.drawImage(I, x + Gm.pad, y + Gm.pad); }
      else { var y1 = (frame === 'plaque' ? plaque : tile)(g, x, y, Gm, 'disabled'); g.drawImage(I, x + Gm.pad, y1 + Gm.pad); }
      var ln = Math.round(N * 0.58), Lc = ic('locked', ln); g.drawImage(Lc, x + B - ln + Math.round(ln / 6), y + B - ln + Math.round(ln / 6));
      return Gm;
    }
    /* cool: grey icon, the time left as a dark clockwise wedge, seconds in pixel digits */
    var c = mk(N, N), cg = c.getContext('2d'); cg.drawImage(ic(id, N, { grey: 1 }), 0, 0);
    var d = cg.getImageData(0, 0, N, N);
    for (var py = 0; py < N; py++) for (var px = 0; px < N; px++) { var a = (Math.atan2(px + 0.5 - N / 2, -(py + 0.5 - N / 2)) / (2 * Math.PI) + 1) % 1;
      if (a >= 1 - u) { var o = (py * N + px) * 4; if (d.data[o + 3]) { d.data[o] *= 0.42; d.data[o + 1] *= 0.42; d.data[o + 2] *= 0.5; } } }
    cg.putImageData(d, 0, 0); c.__k = 'cool' + id + N;
    if (frame === 'key') { keyline(g, x, y, Gm, 'cool', c, y + Gm.pad); g.drawImage(c, x + Gm.pad, y + Gm.pad); }
    else { var y2 = (frame === 'plaque' ? plaque : tile)(g, x, y, Gm, 'cool'); g.drawImage(c, x + Gm.pad, y2 + Gm.pad); }
    var str = String(s); pxText(g, str, x + B - 2 - str.length * 4 * kt, y + B - 5 * kt - 2, '#FFFFFF', kt);
    return Gm;
  }

  G.FRAMES = { button: button, slot: slot, geo: geo, ic: ic, mk: mk, pxText: pxText, hand: hand, list: ['plaque', 'tile', 'key'],
    names: { plaque: 'WOODEN PLAQUE + BRASS CORNERS', tile: 'NAVY TILE + GOLD RIM', key: 'NO FRAME: WHITE KEYLINE + PRESSED SHADOW' } };
})(typeof window !== 'undefined' ? window : globalThis);
