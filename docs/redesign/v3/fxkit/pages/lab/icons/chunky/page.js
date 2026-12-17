/* page for the chunky icon kit: sheets, size tests, squint, look-alike check, live buttons and skill states. */
(function () {
  'use strict';
  var K = window.ICONKIT, cache = {};
  var DECK = { sky: '#1B2350', sea: '#18457A', deck: '#7A4A26', deckD: '#5C3418' }, NAV = { bar: '#0C0A12', plate: '#1C2458' };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  /* one icon as a canvas, N art px, cached */
  function ic(id, style, N, opt) {
    opt = opt || {}; var key = id + style + N + (opt.grey ? 'g' : '') + (opt.shadow ? 's' : ''); if (cache[key]) return cache[key];
    var r = K.render(id, style, N, opt), c = mk(N, N); c.getContext('2d').putImageData(new ImageData(r.px, N, N), 0, 0); return (cache[key] = c);
  }
  function blit(g, src, x, y, s) { g.imageSmoothingEnabled = false; g.drawImage(src, Math.round(x), Math.round(y), src.width * s, src.height * s); }

  /* ---------------------------------------------------------- tiny pixel font (3x5) for slot numbers and TAP */
  var F = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', 'T': '111010010010010', 'A': '010101111101101', 'P': '110101110100100' };
  function pxText(g, s, x, y, col, k) { k = k || 1; var cx = x; s.split('').forEach(function (ch) { var m = F[ch]; if (!m) { cx += 4 * k; return; }
    for (var o = 0; o < 2; o++) for (var i = 0; i < 15; i++) if (m[i] === '1') { var px = cx + (i % 3) * k, py = y + Math.floor(i / 3) * k;
      if (o === 0) { g.fillStyle = '#1A0E08'; g.fillRect(px - k, py - k, k * 3, k * 3); } else { g.fillStyle = col; g.fillRect(px, py, k, k); } }
    cx += 4 * k; }); }
  var HAND = ['..k....', '.kwk...', '.kwk...', '.kwkkk.', 'kkwkwkk', 'kwwwwwk', 'kwwwwwk', '.kwwwk.', '..kkk..'];
  function hand(g, x, y) { HAND.forEach(function (r, j) { for (var i = 0; i < r.length; i++) { var c = r[i]; if (c === '.') continue; g.fillStyle = c === 'k' ? '#1A0E08' : '#FFFFFF'; g.fillRect(x + i, y + j, 1, 1); } }); }

  /* ---------------------------------------------------------- a 32 x 32 art button: idle / pressed / disabled, and skill states */
  function plate(g, x, y, face, lip, rim, down) {
    var h = 30 - (down ? 2 : 0), oy = y + (down ? 2 : 0);
    g.fillStyle = '#1A0E08'; g.fillRect(x + 1, oy, 30, h + 2); g.fillRect(x, oy + 1, 32, h);
    g.fillStyle = lip; g.fillRect(x + 1, oy + 1, 30, h);
    g.fillStyle = face; g.fillRect(x + 1, oy + 1, 30, h - (down ? 1 : 3));
    g.fillStyle = rim; g.fillRect(x + 2, oy + 1, 28, 1);
    return oy;
  }
  function button(g, x, y, id, style, state) {
    var oy;
    if (state === 'pressed') { oy = plate(g, x, y, '#141A40', '#0C1030', '#2A3470', 1); blit(g, ic(id, style, 24), x + 4, oy + 3, 1); }
    else if (state === 'disabled') { oy = plate(g, x, y, '#3A3A48', '#26262F', '#4A4A58', 0); blit(g, ic(id, style, 24, { grey: 1 }), x + 4, oy + 2, 1); }
    else { oy = plate(g, x, y, '#2A347A', '#141A44', '#5A6AC0', 0); blit(g, ic(id, style, 24), x + 4, oy + 2, 1); }
  }
  /* skill slot: ready / cooling (u = time left 0..1, s = seconds) / locked / tap */
  function slot(g, x, y, id, style, state, u, s, blink) {
    var oy;
    if (state === 'tap') { oy = plate(g, x, y, blink ? '#FFD23A' : '#F0B020', '#B06A10', '#FFF4B0', 0);
      g.fillStyle = blink ? '#FFFFFF' : '#FFF0A0'; [[-2, -2], [33, -2], [-2, 33], [33, 33]].forEach(function (p) { g.fillRect(x + p[0], y + p[1], 1, 1); });
      g.fillStyle = '#FFF0A0'; g.fillRect(x - 1, y - 1, 34, 1); g.fillRect(x - 1, y + 32, 34, 1); g.fillRect(x - 1, y, 1, 32); g.fillRect(x + 32, y, 1, 32);
      blit(g, ic(id, style, 24), x + 4, oy + 1 - (blink ? 1 : 0), 1); hand(g, x + 23, y + 23); pxText(g, 'TAP', x + 10, y - 8, '#FFF0A0'); return; }
    if (state === 'locked') { oy = plate(g, x, y, '#24243A', '#14141F', '#34344A', 0); blit(g, ic(id, style, 24, { shadow: 1 }), x + 4, oy + 2, 1); blit(g, ic('locked', style, 14), x + 18, y + 17, 1); return; }
    if (state === 'cool') { oy = plate(g, x, y, '#20264E', '#10142E', '#323C70', 0);
      var c = mk(24, 24), cg = c.getContext('2d'); cg.drawImage(ic(id, style, 24, { grey: 1 }), 0, 0);
      /* the remaining time as a dark wedge, whole pixels, clockwise from 12 o'clock */
      var d = cg.getImageData(0, 0, 24, 24); for (var py = 0; py < 24; py++) for (var px = 0; px < 24; px++) { var a = (Math.atan2(px + 0.5 - 12, -(py + 0.5 - 12)) / (2 * Math.PI) + 1) % 1;
        if (a >= 1 - u) { var o = (py * 24 + px) * 4; if (d.data[o + 3]) { d.data[o] *= 0.45; d.data[o + 1] *= 0.45; d.data[o + 2] *= 0.5; } } }
      cg.putImageData(d, 0, 0); blit(g, c, x + 4, oy + 2, 1); pxText(g, String(s), x + 16 - (String(s).length * 2) + 6, y + 22, '#FFFFFF'); return; }
    oy = plate(g, x, y, '#2A347A', '#141A44', '#FFD23A', 0); g.fillStyle = '#FFD23A'; g.fillRect(x + 1, oy + 1, 30, 1); blit(g, ic(id, style, 24), x + 4, oy + 2, 1);
  }

  /* ---------------------------------------------------------- the sheet (labels below each icon, large) */
  function allIds() { return K.order.slice(); }
  function sheet(style) {
    var ids = allIds(), cols = 8, S = 4, cw = 150, ch = 150, hdr = 70, rows = Math.ceil(ids.length / cols);
    var altH = 60 + K.hard.length * 150, stH = 200, W = cols * cw + 20, H = hdr + rows * ch + altH + stH;
    var c = mk(W, H), g = c.getContext('2d');
    g.fillStyle = '#232840'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 30px sans-serif'; g.fillText(style === 'A' ? 'A  CHUNKY  (24 x 24 grid, shown x4)' : 'B  STICKER  (24 x 24 grid, shown x4)', 16, 44);
    g.textAlign = 'center';
    ids.forEach(function (id, n) { var cx = 10 + (n % cols) * cw, cy = hdr + Math.floor(n / cols) * ch; blit(g, ic(id, style, 24), cx + (cw - 96) / 2, cy, S);
      g.fillStyle = '#FFE9B0'; g.font = 'bold 15px sans-serif'; g.fillText((n + 1) + ' ' + K.defs[id].label, cx + cw / 2, cy + 120); });
    var y0 = hdr + rows * ch + 10; g.textAlign = 'left'; g.fillStyle = '#FFFFFF'; g.font = 'bold 26px sans-serif'; g.fillText('THE SIX HARDEST: main + 3 alternatives', 16, y0 + 30);
    g.textAlign = 'center';
    K.hard.forEach(function (h, r) { var yy = y0 + 50 + r * 150; [h].concat(K.alts[h].map(function (a) { return a.id; })).forEach(function (id, j) {
      var cx = 10 + j * 300; blit(g, ic(id, style, 24), cx + (300 - 96) / 2, yy, S); g.fillStyle = '#FFE9B0'; g.font = 'bold 17px sans-serif';
      g.fillText(j ? K.getDef(id).label : 'MAIN: ' + K.defs[h].label, cx + 150, yy + 118); }); });
    var y1 = y0 + altH; g.textAlign = 'left'; g.fillStyle = '#FFFFFF'; g.font = 'bold 26px sans-serif'; g.fillText('SKILL STATES on one icon (x3): READY, COOLING, LOCKED, TAP NOW', 16, y1 + 10);
    var sc = mk(4 * 50 + 10, 50), sg = sc.getContext('2d');
    ['ready', 'cool', 'locked', 'tap'].forEach(function (st, j) { slot(sg, 6 + j * 50, 12, 'fist', style, st, 0.62, 7, 0); });
    blit(g, sc, 16, y1 + 24, 3);
    var sc2 = mk(4 * 50 + 10, 50), sg2 = sc2.getContext('2d');
    ['ready', 'cool', 'locked', 'tap'].forEach(function (st, j) { slot(sg2, 6 + j * 50, 12, 'fruit', style, st, 0.3, 3, 1); });
    blit(g, sc2, 16 + 640, y1 + 24, 3);
    return c;
  }

  /* ---------------------------------------------------------- tiny.png: both sets, 24/32/44 px, numbered grid, no names */
  var SIZES = [24, 32, 44];
  function tinyBlock(g, style, x0, y0, bgFn) {
    var ids = allIds(), cols = 16, cw = 56, rh = 50;
    ids.forEach(function (id, n) { var col = n % cols, row = Math.floor(n / cols);
      SIZES.forEach(function (N, si) { var x = x0 + col * cw, y = y0 + (row * 3 + si) * rh + row * 18;
        bgFn(g, x, y, cw, rh, si); blit(g, ic(id, style, N), x + (cw - N) / 2, y + (rh - N) / 2 + 2, 1); }); });
    return Math.ceil(ids.length / cols) * (3 * rh + 18);
  }
  function deckBg(g, x, y, w, h) { g.fillStyle = DECK.sky; g.fillRect(x, y, w, h * 0.35); g.fillStyle = DECK.sea; g.fillRect(x, y + h * 0.35, w, h * 0.2); g.fillStyle = DECK.deck; g.fillRect(x, y + h * 0.55, w, h * 0.45); g.fillStyle = DECK.deckD; g.fillRect(x, y + h * 0.78, w, 2); }
  function navBg(g, x, y, w, h) { g.fillStyle = NAV.bar; g.fillRect(x, y, w, h); g.fillStyle = NAV.plate; g.fillRect(x + 3, y + 2, w - 6, h - 4); }
  function tiny() {
    var ids = allIds(), cols = 16, cw = 56, rh = 50, rowsN = Math.ceil(ids.length / cols), blockH = rowsN * (3 * rh + 18), numW = 40;
    var W = numW + cols * cw + 20, H = 4 * (blockH + 56) + 40, c = mk(W, H), g = c.getContext('2d');
    g.fillStyle = '#101018'; g.fillRect(0, 0, W, H);
    var y = 10, blocks = [['A', deckBg, 'SET 1 ON DECK'], ['A', navBg, 'SET 1 ON NAV BAR'], ['B', deckBg, 'SET 2 ON DECK'], ['B', navBg, 'SET 2 ON NAV BAR']];
    blocks.forEach(function (b) { g.fillStyle = '#FFFFFF'; g.font = 'bold 18px sans-serif'; g.textAlign = 'left'; g.fillText(b[2] + '   (rows: 24, 32, 44 px)', 8, y + 20);
      y += 30; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#9AA0C0';
      for (var i = 0; i < ids.length; i++) { var col = i % cols, row = Math.floor(i / cols); g.fillText(String(i + 1), numW + col * cw + cw / 2, y + 12 + row * (3 * rh + 18)); }
      tinyBlock(g, b[0], numW, y + 16, b[1]); y += blockH + 26; });
    return c;
  }

  /* ---------------------------------------------------------- squint: the sheet blurred and grey */
  function squint() {
    var ids = allIds(), cols = 16, cw = 60, W = cols * cw + 20, rows = Math.ceil(ids.length / cols), H = 2 * (rows * cw + 40) + 20;
    var src = mk(W, H), g = src.getContext('2d'); g.fillStyle = '#2A2F48'; g.fillRect(0, 0, W, H);
    ['A', 'B'].forEach(function (st, k) { var y0 = 10 + k * (rows * cw + 40); g.fillStyle = '#FFFFFF'; g.font = 'bold 16px sans-serif'; g.fillText(st === 'A' ? 'SET A' : 'SET B', 10, y0 + 14);
      ids.forEach(function (id, n) { blit(g, ic(id, st, 24), 10 + (n % cols) * cw + 6, y0 + 24 + Math.floor(n / cols) * cw, 2); g.fillStyle = '#9AA0C0'; g.font = '11px sans-serif'; g.fillText(String(n + 1), 10 + (n % cols) * cw + 2, y0 + 34 + Math.floor(n / cols) * cw); }); });
    var c = mk(W, H), cg = c.getContext('2d'); cg.filter = 'blur(3px) grayscale(1)'; cg.drawImage(src, 0, 0); cg.filter = 'none'; return c;
  }

  /* ---------------------------------------------------------- look-alike check: blurred grey 24-px renders, pairwise similarity */
  function vec(id, style) { var c = mk(24, 24), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 24, 24); g.filter = 'blur(1.5px) grayscale(1)'; g.drawImage(ic(id, style, 24), 0, 0); g.filter = 'none';
    var d = g.getImageData(0, 0, 24, 24).data, v = [], i, m = 0; for (i = 0; i < d.length; i += 4) v.push(d[i]); for (i = 0; i < v.length; i++) m += v[i]; m /= v.length; var n = 0; for (i = 0; i < v.length; i++) { v[i] -= m; n += v[i] * v[i]; } n = Math.sqrt(n) || 1; return v.map(function (a) { return a / n; }); }
  function lookalikes(style) { var ids = allIds().filter(function (id) { return !K.defs[id].state; }), V = ids.map(function (id) { return vec(id, style); }), out = [];
    for (var a = 0; a < ids.length; a++) for (var b = a + 1; b < ids.length; b++) { var s = 0; for (var i = 0; i < 576; i++) s += V[a][i] * V[b][i]; out.push([ids[a], ids[b], +s.toFixed(3)]); }
    return out.sort(function (p, q) { return q[2] - p[2]; }).slice(0, 8); }

  /* ---------------------------------------------------------- buttons sheet: every icon idle / pressed / disabled */
  function buttons(style) {
    var ids = allIds(), cols = 4, cw = 3 * 36 + 16, W = cols * cw + 10, rows = Math.ceil(ids.length / cols), H = rows * 40 + 10, c = mk(W, H), g = c.getContext('2d');
    g.fillStyle = DECK.deckD; g.fillRect(0, 0, W, H);
    ids.forEach(function (id, n) { var x = 6 + (n % cols) * cw, y = 6 + Math.floor(n / cols) * 40; ['idle', 'pressed', 'disabled'].forEach(function (st, j) { button(g, x + j * 36, y, id, style, st); }); });
    var o = mk(W * 2, H * 2); blit(o.getContext('2d'), c, 0, 0, 2); return o;
  }

  /* ---------------------------------------------------------- live page */
  var style = 'A';
  function $(s) { return document.querySelector(s); }
  function build() {
    if (!$('#app')) return;
    var sw = $('#sw'); ['A', 'B'].forEach(function (s) { var b = document.createElement('button'); b.textContent = s === 'A' ? 'A  CHUNKY' : 'B  STICKER'; b.dataset.s = s; b.onclick = function () { style = s; draw(); }; sw.appendChild(b); });
    draw(); requestAnimationFrame(loop);
  }
  var live = { cool: 0, tap: 0, auto: true, sound: true };
  function draw() {
    document.querySelectorAll('#sw button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === style); });
    var s = $('#sheet'); s.innerHTML = ''; var sh = sheet(style); sh.style.width = sh.width / 2 + 'px'; s.appendChild(sh);
    /* live buttons */
    var lb = $('#live'); lb.innerHTML = '';
    allIds().forEach(function (id) { var cv = mk(32, 34), g = cv.getContext('2d'), st = 'idle';
      if (id === 'soundoff' || id === 'autooff') return;
      function paint() { g.clearRect(0, 0, 32, 34); var real = id; if (id === 'sound' && !live.sound) real = 'soundoff'; if (id === 'auto' && !live.auto) real = 'autooff'; button(g, 0, 1, real, style, st); }
      cv.className = 'btn'; cv.title = K.defs[id].label; paint();
      cv.onpointerdown = function () { st = 'pressed'; paint(); }; cv.onpointerup = cv.onpointerleave = function () { if (st === 'pressed') { st = 'idle'; if (id === 'sound') live.sound = !live.sound; if (id === 'auto') live.auto = !live.auto; paint(); } };
      cv.ondblclick = function () { st = st === 'disabled' ? 'idle' : 'disabled'; paint(); };
      lb.appendChild(cv); });
    /* size tests */
    var t = $('#sizes'); t.innerHTML = ''; var tc = tiny(); tc.style.width = tc.width + 'px'; t.appendChild(tc);
    var q = $('#squint'); q.innerHTML = ''; q.appendChild(squint());
    var la = lookalikes(style); $('#look').textContent = la.map(function (p) { return K.defs[p[0]].label + '  ~  ' + K.defs[p[1]].label + '   ' + p[2]; }).join('\n');
  }
  var slotsC;
  function loop(t) {
    if (!slotsC) { slotsC = mk(4 * 46 * 4 + 20, 50); slotsC.style.width = slotsC.width * 3 + 'px'; $('#slots').appendChild(slotsC); slotsC.onclick = function () { live.cool = performance.now(); }; }
    var g = slotsC.getContext('2d'); g.fillStyle = DECK.deck; g.fillRect(0, 0, slotsC.width, 50);
    var u = live.cool ? Math.max(0, 1 - (t - live.cool) / 8000) : 0, blink = Math.floor(t / 300) % 2;
    ['fist', 'sword', 'fruit', 'ult'].forEach(function (id, k) { var x = 8 + k * 46 * 4;
      slot(g, x, 12, id, style, 'ready'); slot(g, x + 42, 12, id, style, 'cool', u || 0.66, Math.ceil((u || 0.66) * 8)); slot(g, x + 84, 12, id, style, 'locked'); slot(g, x + 126, 12, id, style, 'tap', 0, 0, blink); });
    requestAnimationFrame(loop);
  }
  window.ICONPAGE = { sheet: sheet, tiny: tiny, squint: squint, buttons: buttons, lookalikes: lookalikes, ic: ic, setStyle: function (s) { style = s; draw(); } };
  if (document.readyState !== 'loading') build(); else document.addEventListener('DOMContentLoaded', build);
})();
