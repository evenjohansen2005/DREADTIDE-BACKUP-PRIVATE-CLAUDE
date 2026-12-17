/* Builds the test pictures (sheet_A, sheet_B, tiny, squint, states, buttons, alts) from icons.js. Used by index.html and build.js. */
(function () {
  var I = window.ICONS, G = I.G;
  var BG = { sky: '#262C5E', deck: '#8A5A33', nav: '#14101C', sheet: '#2B2333' };
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
  function put(x, src, dx, dy, w, h) { x.imageSmoothingEnabled = false; x.drawImage(src, dx, dy, w || src.width, h || src.height); }
  function deckFill(x, X, Y, w, h) { x.fillStyle = BG.deck; x.fillRect(X, Y, w, h); x.fillStyle = '#6E4424'; for (var y = Y + 7; y < Y + h; y += 9) x.fillRect(X, y, w, 2); x.fillStyle = '#A06C40'; for (y = Y + 2; y < Y + h; y += 9) x.fillRect(X, y, w, 1); }
  function text(x, s, X, Y, px, col, align) { x.font = px + 'px Jersey, monospace'; x.textAlign = align || 'center'; x.textBaseline = 'top'; x.lineWidth = Math.max(3, px / 6); x.strokeStyle = '#000'; x.strokeText(s, X, Y); x.fillStyle = col || '#fff'; x.fillText(s, X, Y); }
  /* icon at a screen size: 44 = 2x, 24 = 1x (22 + 1 px margin), 32 = nearest-neighbour at 1.45x (uneven pixels) */
  function atSize(x, ic, X, Y, size) { var s = size === 44 ? 44 : size === 24 ? 22 : size === 66 ? 66 : size === 88 ? 88 : size; var o = Math.floor((size - s) / 2); put(x, ic, X + o, Y + o, s, s); }

  function sheet(dir) {
    var L = I.LIST, cols = 6, cw = 200, ch = 170, sc = 4, rows = Math.ceil(L.length / cols), head = 70, altH = 6 * 0 + 330, stH = 300;
    var W = cols * cw + 40, H = head + rows * ch + altH + stH + 40, c = cv(W, H), x = c.getContext('2d');
    x.fillStyle = BG.sheet; x.fillRect(0, 0, W, H);
    text(x, dir === 'A' ? 'A  THE BUTTON IS THE OBJECT' : 'B  CARVED AND BRASS', 20, 16, 40, '#FFD23A', 'left');
    L.forEach(function (it, i) { var X = 20 + (i % cols) * cw, Y = head + Math.floor(i / cols) * ch;
      x.fillStyle = i % 2 ? '#332A3C' : '#30283A'; x.fillRect(X + 4, Y, cw - 8, ch - 8);
      put(x, I.draw(dir, it[0]), X + (cw - G * sc) / 2, Y + 8, G * sc, G * sc);
      text(x, (i + 1) + '  ' + it[1], X + cw / 2, Y + 8 + G * sc + 10, 30, '#FFFFFF'); });
    var Y0 = head + rows * ch + 10;
    text(x, 'THREE TAKES ON THE SIX HARDEST (first = the one in the set)', 20, Y0, 30, '#FFD23A', 'left');
    I.HARD.forEach(function (id, k) { var X = 20 + k * cw;
      ['', '_b', '_c'].forEach(function (v, j) { var Y = Y0 + 44 + j * 92; put(x, I.draw(dir, id + v), X + 30, Y, G * 4 * .9, G * 4 * .9 ); });
      text(x, id, X + 30 + 40, Y0 + 44 + 3 * 92 - 6, 26, '#fff'); });
    var Y1 = Y0 + altH + 10;
    text(x, 'SKILL STATES: ready / cooling / locked / tap now   +  sound off, auto off', 20, Y1, 30, '#FFD23A', 'left');
    ['fist', 'sword', 'fruit', 'ultimate'].forEach(function (id, k) { ['ready', 'cooling', 'locked', 'tap'].forEach(function (st, j) {
      put(x, I.stateIcon(dir, id, st, .35), 20 + j * 68 + (k % 2) * 300, Y1 + 44 + Math.floor(k / 2) * 124 - 0, 26 * 2.4, 26 * 2.4); }); });
    put(x, I.draw(dir, 'sound', 'off'), 640, Y1 + 50, 88, 88); put(x, I.draw(dir, 'auto', 'off'), 760, Y1 + 50, 88, 88);
    text(x, 'sound off', 684, Y1 + 146, 24); text(x, 'auto off', 804, Y1 + 146, 24);
    return c;
  }

  /* tiny: both sets at 44 / 32 / 24 on sky, deck and nav, numbered, NO names */
  function tiny() {
    var L = I.LIST, n = L.length, cell = 50, W = 60 + n * cell, sizes = [44, 32, 24], bgs = ['sky', 'deck', 'nav'], band = 3 * 54 + 8, H = 2 * (30 + bgs.length * band) + 40;
    var c = cv(W, H), x = c.getContext('2d'); x.fillStyle = '#0C0A10'; x.fillRect(0, 0, W, H);
    ['A', 'B'].forEach(function (dir, d) { var Y0 = 10 + d * (30 + bgs.length * band + 10);
      text(x, 'SET ' + (d + 1), 8, Y0, 22, '#FFD23A', 'left'); for (var i = 0; i < n; i++) text(x, String(i + 1), 60 + i * cell + cell / 2, Y0, 22, '#AAA');
      bgs.forEach(function (b, k) { var Y = Y0 + 28 + k * band; if (b === 'deck') deckFill(x, 0, Y, W, band - 6); else { x.fillStyle = BG[b]; x.fillRect(0, Y, W, band - 6); }
        sizes.forEach(function (s, r) { var yy = Y + 4 + r * 54; text(x, String(s), 6, yy + 12, 18, '#fff', 'left');
          for (var i = 0; i < n; i++) atSize(x, I.draw(dir, L[i][0]), 60 + i * cell + (cell - s) / 2, yy + (48 - s) / 2, s); }); }); });
    return c;
  }
  /* squint: each set at 44 px on the deck, blurred and grey */
  function squint() {
    var L = I.LIST, cols = 10, cell = 64, W = 2 * (cols * cell + 20) + 20, H = 3 * cell + 80, c = cv(W, H), x = c.getContext('2d'), src = cv(W, H), s = src.getContext('2d');
    s.fillStyle = '#5A4060'; s.fillRect(0, 0, W, H);
    ['A', 'B'].forEach(function (dir, d) { var X0 = 20 + d * (cols * cell + 20);
      deckFill(s, X0, 40, cols * cell, 3 * cell);
      L.forEach(function (it, i) { atSize(s, I.draw(dir, it[0]), X0 + (i % cols) * cell + 10, 40 + Math.floor(i / cols) * cell + 10, 44); }); });
    x.filter = 'blur(2.5px) grayscale(1)'; x.drawImage(src, 0, 0); x.filter = 'none';
    ['A', 'B'].forEach(function (dir, d) { var X0 = 20 + d * (cols * cell + 20); text(x, 'SET ' + (d + 1) + ' (numbers = row by row, 1..30)', X0, 8, 22, '#fff', 'left'); });
    return c;
  }
  /* confusability: every pair in a set compared as blurred grey pictures at 22 px; lower = more alike */
  function feat(ic) { var c = cv(11, 11), x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.fillStyle = '#7A5A3A'; x.fillRect(0, 0, 11, 11); x.filter = 'grayscale(1) blur(.6px)'; x.drawImage(ic, 0, 0, 11, 11);
    var d = x.getImageData(0, 0, 11, 11).data, v = []; for (var i = 0; i < d.length; i += 4) v.push(d[i]); return v; }
  function confuse(dir) { var L = I.LIST, F = L.map(function (it) { return feat(I.draw(dir, it[0])); }), out = [];
    for (var a = 0; a < L.length; a++) for (var b = a + 1; b < L.length; b++) { var s = 0; for (var k = 0; k < F[a].length; k++) s += (F[a][k] - F[b][k]) * (F[a][k] - F[b][k]); out.push([Math.round(Math.sqrt(s / F[a].length)), L[a][0], L[b][0]]); }
    out.sort(function (p, q) { return p[0] - q[0]; }); return out; }
  /* buttons: idle / pressed / disabled for every icon, at 44 px */
  function pressedA(ic) { var c = cv(44, 44), x = c.getContext('2d'); x.drawImage(ic, -3, 8, 50, 36); return c; }
  function buttons() {
    var L = I.LIST, n = L.length, cell = 54, W = 120 + n * cell, H = 2 * (3 * 56 + 40) + 20, c = cv(W, H), x = c.getContext('2d');
    x.fillStyle = '#0C0A10'; x.fillRect(0, 0, W, H);
    ['A', 'B'].forEach(function (dir, d) { var Y0 = 10 + d * (3 * 56 + 40); text(x, 'SET ' + (d + 1), 8, Y0, 22, '#FFD23A', 'left');
      ['idle', 'pressed', 'disabled'].forEach(function (st, r) { var Y = Y0 + 28 + r * 56; deckFill(x, 0, Y, W, 52); text(x, st, 6, Y + 14, 20, '#fff', 'left');
        for (var i = 0; i < n; i++) { var X = 120 + i * cell, id = L[i][0], ic;
          if (dir === 'A') ic = st === 'idle' ? I.draw('A', id) : st === 'pressed' ? null : I.greyCopy(I.draw('A', id), .5);
          else ic = I.drawB(id, st);
          if (ic) put(x, ic, X, Y + 4, 44, 44); else put(x, pressedA(I.draw('A', id)), X, Y + 4, 44, 44); } }); });
    return c;
  }
  window.SHEETS = { sheet: sheet, tiny: tiny, squint: squint, confuse: confuse, buttons: buttons, pressedA: pressedA, deckFill: deckFill, BG: BG, atSize: atSize };
})();
