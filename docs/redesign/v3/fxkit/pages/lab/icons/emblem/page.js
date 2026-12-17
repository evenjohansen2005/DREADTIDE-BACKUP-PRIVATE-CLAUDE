/* The emblem icon lab page: switcher A / B, live buttons, skill states, and every test picture (built in the browser, saved by make.js).
   window.LAB: { set, sheet(S), tiny(), sizes(S), squint(), buttons(S), confusion(S) }; window.LAB_READY when drawn. */
(function () {
  'use strict';
  var I = window.ICONS, S = 'A', SKY = '#1B2350', SKY2 = '#26306A', WOOD = '#7A4A26', WOODL = '#9A6236', WOODD = '#4E2C14', BAR = '#0B0D18', PLATE = '#1C2450', GOLD = '#E8B830';
  var FONT = '"Jersey 25", monospace';
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function ctx(c) { var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; }
  function art(id, set, css, o) { return I.render(id, set, css / 2, o); } // one pixel scale: 2 css px per art px
  function blit(x, id, set, css, X, Y, o) { x.drawImage(art(id, set, css, o), X, Y, css, css); }
  function label(x, t, X, Y, size, col, align) { x.font = size + 'px ' + FONT; x.fillStyle = col || '#FFF0C8'; x.textAlign = align || 'center'; x.textBaseline = 'top'; x.fillText(t, X, Y); }
  var ALL = I.list.map(function (d) { return d.id; });

  /* ------------------------------------------------------------ sheet: the 28 big and labelled, then the alternates */
  function sheet(set) {
    var cw = 182, ch = 156, cols = 6, rows = Math.ceil(I.list.length / cols), W = cols * cw + 40, hard = I.list.filter(function (d) { return d.hard; });
    var H = 70 + rows * ch + 70 + hard.length * ch + 20, c = cv(W, H), x = ctx(c);
    x.fillStyle = SKY; x.fillRect(0, 0, W, H);
    label(x, set === 'A' ? 'A  EMBLEM: one cream silhouette on a family tile' : 'B  JEWEL: glossy faceted candy objects', 20, 18, 40, '#FFD040', 'left');
    I.list.forEach(function (d, k) { var cx = 20 + (k % cols) * cw, cy = 70 + Math.floor(k / cols) * ch;
      blit(x, d.id, set, 88, cx + (cw - 88) / 2, cy, {}); label(x, (k + 1) + '  ' + d.name, cx + cw / 2, cy + 96, 26); });
    var y0 = 70 + rows * ch + 10; label(x, 'THREE ALTERNATES FOR THE SIX HARDEST (main first)', 20, y0, 32, '#FFD040', 'left');
    hard.forEach(function (d, r) { var row = [d].concat(I.alts.filter(function (a) { return a.of === d.id; }));
      row.forEach(function (a, k) { var cx = 20 + k * cw * 1.25, cy = y0 + 50 + r * ch; blit(x, a.id, set, 88, cx + (cw - 88) / 2, cy);
        label(x, k ? a.name : d.name + ' (main)', cx + cw / 2, cy + 96, 26); }); });
    return c;
  }
  /* ------------------------------------------------------------ tiny: both sets at 24 / 32 / 44, numbered, NO names */
  function tiny() {
    var cw = 176, ch = 66, cols = 6, W = cols * cw + 40, H = 2 * (50 + 5 * ch) + 30, c = cv(W, H), x = ctx(c);
    x.fillStyle = '#10142C'; x.fillRect(0, 0, W, H);
    ['A', 'B'].forEach(function (set, si) { var y0 = si * (50 + 5 * ch + 10) + 10; label(x, 'SET ' + set, 20, y0, 34, '#FFD040', 'left');
      ALL.forEach(function (id, k) { var cx = 20 + (k % cols) * cw, cy = y0 + 44 + Math.floor(k / cols) * ch;
        x.fillStyle = SKY; x.fillRect(cx, cy, cw - 8, ch - 8); label(x, String(k + 1), cx + 6, cy + 4, 24, '#9AA4D0', 'left');
        blit(x, id, set, 24, cx + 34, cy + 16); blit(x, id, set, 32, cx + 66, cy + 12); blit(x, id, set, 44, cx + 106, cy + 6); }); });
    return c;
  }
  /* ------------------------------------------------------------ test 1: every icon at 44 / 32 / 24 on the sky, on the deck wood, on the dark nav bar */
  function sizes(set) {
    var W = ALL.length * 52 + 40, band = 3 * 54 + 50, H = 3 * band + 70, c = cv(W, H), x = ctx(c);
    x.fillStyle = '#05070F'; x.fillRect(0, 0, W, H); label(x, 'SET ' + set + ': 44 / 32 / 24 px on sky, deck, nav bar', 20, 14, 34, '#FFD040', 'left');
    [['night sky', SKY, SKY2], ['deck wood', WOOD, WOODL], ['dark nav bar', BAR, PLATE]].forEach(function (b, bi) {
      var y0 = 64 + bi * band; x.fillStyle = b[1]; x.fillRect(0, y0, W, band - 6);
      if (bi === 1) { x.fillStyle = WOODD; for (var yy = y0 + 22; yy < y0 + band; yy += 26) x.fillRect(0, yy, W, 2); }
      label(x, b[0], 20, y0 + 6, 24, bi === 1 ? '#FFE6C0' : '#9AA4D0', 'left');
      [44, 32, 24].forEach(function (s, si) { ALL.forEach(function (id, k) { var X = 20 + k * 52, Y = y0 + 36 + si * 54;
        if (bi === 2) { x.fillStyle = b[2]; x.fillRect(X - 3, Y - 3, s + 6, s + 6); x.fillStyle = GOLD; x.fillRect(X - 3, Y + s + 1, s + 6, 2); }
        blit(x, id, set, s, X + (44 - s) / 2 * 0, Y); }); });
    });
    return c;
  }
  /* ------------------------------------------------------------ test 2: squint = the unlabelled 88 px grid, blurred and grey */
  function grid88(set) { var c = cv(6 * 110 + 20, 5 * 110 + 20), x = ctx(c); x.fillStyle = SKY; x.fillRect(0, 0, c.width, c.height);
    ALL.forEach(function (id, k) { blit(x, id, set, 88, 20 + (k % 6) * 110, 20 + Math.floor(k / 6) * 110); }); return c; }
  function squint() {
    var a = grid88('A'), b = grid88('B'), W = a.width * 2 + 40, H = a.height + 60, c = cv(W, H), x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H); label(x, 'SQUINT: blur 5 px + greyscale (A left, B right)', 20, 10, 30, '#FFF', 'left');
    x.filter = 'blur(5px) grayscale(1)'; x.drawImage(a, 0, 50); x.drawImage(b, a.width + 40, 50); x.filter = 'none';
    return c;
  }
  /* ------------------------------------------------------------ buttons (art px, then x2): idle / pressed / disabled */
  function plate(x, X, Y, w, h, state) { // state 0 idle, 1 pressed, 2 disabled
    var lip = state === 1 ? 0 : 2, oy = state === 1 ? 2 : 0, face = state === 2 ? '#3A3E4C' : state === 1 ? '#151B3E' : PLATE, rim = state === 2 ? '#6A6E7A' : GOLD, low = state === 2 ? '#22242C' : '#0A0E24';
    x.fillStyle = '#05060C'; x.fillRect(X + 1, Y + oy, w - 2, h + lip); x.fillRect(X, Y + oy + 1, w, h + lip - 2);
    x.fillStyle = low; x.fillRect(X + 1, Y + oy + h - 1, w - 2, lip + 0);
    x.fillStyle = rim; x.fillRect(X + 1, Y + oy + 1, w - 2, h - 2);
    x.fillStyle = face; x.fillRect(X + 2, Y + oy + 2, w - 4, h - 4);
    x.fillStyle = state === 1 ? '#0E1230' : '#2A3468'; if (state !== 2) x.fillRect(X + 2, Y + oy + 2, w - 4, 1);
    return oy;
  }
  function button(x, id, set, X, Y, state, o) { var oy = plate(x, X, Y, 28, 28, state); x.drawImage(I.render(id, set, 22, { grey: state === 2, off: o && o.off }), X + 3, Y + 3 + oy); }
  function buttons(set) {
    var cols = 4, cw = 3 * 32 + 14, W = cols * cw + 10, H = Math.ceil(ALL.length / cols) * 40 + 24, c = cv(W, H), x = ctx(c);
    x.fillStyle = BAR; x.fillRect(0, 0, W, H);
    ALL.forEach(function (id, k) { var X = 6 + (k % cols) * cw, Y = 18 + Math.floor(k / cols) * 40; for (var s = 0; s < 3; s++) button(x, id, set, X + s * 32, Y, s); });
    var big = cv(W * 2, H * 2 + 40), y = ctx(big); y.fillStyle = BAR; y.fillRect(0, 0, big.width, big.height);
    label(y, 'SET ' + set + ' buttons: idle / pressed / disabled', 12, 6, 28, '#FFD040', 'left'); y.drawImage(c, 0, 40, W * 2, H * 2);
    return big;
  }
  /* ------------------------------------------------------------ skill states: ready / cooling / locked / TAP NOW */
  var HAND = ['..kk.....', '.kwwk....', '.kwwk....', '.kwwkkkk.', '.kwwwwwwk', 'kkwwwwwwk', 'kwwwwwwwk', 'kwwwwwwk.', '.kwwwwwk.', '..kkkkk..'];
  function hand(x, X, Y) { HAND.forEach(function (r, j) { for (var i = 0; i < r.length; i++) { var ch = r[i]; if (ch === '.') continue; x.fillStyle = ch === 'k' ? '#140A06' : '#FFFFFF'; x.fillRect(X + i, Y + j, 1, 1); } }); }
  function slot(x, id, set, X, Y, st, t) { // art px, 30 x 30 slot
    var ic = I.render(id, set, 22), g = I.render(id, set, 22, { grey: 1 });
    x.fillStyle = '#05060C'; x.fillRect(X, Y, 30, 30);
    x.fillStyle = st === 'locked' ? '#4A4E5A' : st === 'tap' ? (Math.floor(t / 250) % 2 ? '#FFF090' : GOLD) : st === 'ready' ? '#8FE8FF' : '#3A4266'; x.fillRect(X + 1, Y + 1, 28, 28);
    x.fillStyle = '#10142C'; x.fillRect(X + 2, Y + 2, 26, 26);
    var bob = st === 'tap' ? (Math.floor(t / 250) % 2 ? -1 : 0) : 0;
    if (st === 'cool') { x.drawImage(g, X + 4, Y + 4); var f = (t % 4000) / 4000, d = ic.getContext('2d').getImageData(0, 0, 22, 22), e = cv(22, 22), ex = e.getContext('2d'), o = ex.createImageData(22, 22);
      for (var j = 0; j < 22; j++) for (var i = 0; i < 22; i++) { var a = (Math.atan2(i - 10.5, -(j - 10.5)) / (2 * Math.PI) + 1) % 1; if (a <= f) for (var q = 0; q < 4; q++) o.data[(j * 22 + i) * 4 + q] = d.data[(j * 22 + i) * 4 + q]; }
      ex.putImageData(o, 0, 0); x.drawImage(e, X + 4, Y + 4);
      x.fillStyle = '#FFF0C8'; x.fillRect(X + 2, Y + 27, Math.round(26 * f), 1); }
    else if (st === 'locked') { x.drawImage(g, X + 4, Y + 4); x.drawImage(I.render('locked', set, 12), X + 17, Y + 17); }
    else x.drawImage(ic, X + 4, Y + 4 + bob);
    if (st === 'tap') hand(x, X + 19, Y + 20 + (Math.floor(t / 250) % 2 ? 0 : 1));
  }
  function skillStates(set, t, two) { var c = two ? cv(2 * 138 + 8, 2 * 36 + 8) : cv(4 * 4 * 34 + 20, 50), x = ctx(c); x.fillStyle = WOOD; x.fillRect(0, 0, c.width, c.height);
    ['ready', 'cool', 'locked', 'tap'].forEach(function (st, si) { ['fist', 'sword', 'fruit', 'ultimate'].forEach(function (id, k) {
      if (two) slot(x, id, set, 4 + (si % 2) * 140 + k * 33, 4 + Math.floor(si / 2) * 36, st, t); else slot(x, id, set, 6 + si * 138 + k * 33, 14, st, t); }); });
    return c; }

  /* ------------------------------------------------------------ test 3: confusable pairs (Pearson of blurred grey 16 px renders) */
  function vec(id, set) { var c = I.render(id, set, 16), d = c.getContext('2d').getImageData(0, 0, 16, 16).data, g = [], v = [], i, j;
    for (i = 0; i < 256; i++) g.push(set === 'A' ? (d[i * 4] === 255 && d[i * 4 + 1] === 242 ? 255 : 0) : d[i * 4 + 3] ? 60 + (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) : 0); /* A: the cream glyph only (every tile is the same square) */
    for (j = 0; j < 16; j++) for (i = 0; i < 16; i++) { var s = 0, n = 0; for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) { var X = i + a, Y = j + b; if (X >= 0 && Y >= 0 && X < 16 && Y < 16) { s += g[Y * 16 + X]; n++; } } v.push(s / n); }
    var m = v.reduce(function (p, q) { return p + q; }, 0) / v.length; return v.map(function (q) { return q - m; }); }
  function confusion(set) { var V = ALL.map(function (id) { return vec(id, set); }), out = [];
    for (var a = 0; a < V.length; a++) for (var b = a + 1; b < V.length; b++) { var s = 0, na = 0, nb = 0; for (var i = 0; i < V[a].length; i++) { s += V[a][i] * V[b][i]; na += V[a][i] * V[a][i]; nb += V[b][i] * V[b][i]; } out.push([ALL[a], ALL[b], +(s / Math.sqrt(na * nb)).toFixed(3)]); }
    return out.sort(function (p, q) { return q[2] - p[2]; }).slice(0, 8); }

  /* ------------------------------------------------------------ the live page */
  var root = document.getElementById('app'), live = [];
  function el(tag, cls, parent, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; (parent || root).appendChild(e); return e; }
  function copy(c) { var d = cv(c.width, c.height); ctx(d).drawImage(c, 0, 0); return d; }
  function scaled(c, k) { c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px'; c.className = (c.className + ' px').trim(); return c; }
  function draw() {
    root.innerHTML = ''; live = [];
    var head = el('div', 'head'); el('h1', '', head, 'BUTTON ICONS: emblem'); var sw = el('div', 'sw', head);
    [['A', 'A  EMBLEM'], ['B', 'B  JEWEL']].forEach(function (p) { var b = el('button', p[0] === S ? 'on' : '', sw, p[1]); b.onclick = function () { S = p[0]; draw(); }; });
    el('p', 'why', root, S === 'A' ? 'One cream silhouette cut into a tile; the tile colour says the family (teal skills, blue navigation, green actions, amber money, red marks). Built for 24 px, like signal flags.' : 'No tile: the object itself, split into coloured parts, each lit by rule (rim light top-left, shade bottom-right, two facets, an inner glow, a white glint). Made to look like loot you want to tap.');
    /* in the game: the deck with skills, a top bar with money, the nav bar */
    el('h2', '', root, 'In the game (phone size: 44 px buttons)');
    var sc = el('div', 'scene'), top = el('div', 'top', sc);
    [['coin', '1 240'], ['pearl', '36'], ['gem', '12'], ['bounty', '8 M'], ['luck', 'x2']].forEach(function (q) { var p = el('div', 'cnt', top); p.appendChild(scaled(copy(I.render(q[0], S, 16)), 2)); el('span', '', p, q[1]); });
    var mk = el('div', 'marks', sc); ['elite', 'boss', 'new', 'locked'].forEach(function (id) { mk.appendChild(scaled(copy(I.render(id, S, 16)), 2)); });
    var acts = el('div', 'acts', sc); ['roll', 'haul', 'horn', 'auto', 'claim'].forEach(function (id) { var b = liveButton(id, acts); live.push(b); });
    var sk = el('div', 'skills', sc), skc = scaled(skillStates(S, 0, 1), 2); sk.appendChild(skc); live.push({ tick: function (t) { var n = skillStates(S, t, 1); skc.getContext('2d').drawImage(n, 0, 0); } });
    el('div', 'cap', sc, 'skill slots: ready | cooling down / locked | TAP NOW');
    var nav = el('div', 'nav', root); ['wheel', 'hero', 'crew', 'book', 'shipup', 'board', 'shop', 'fishing', 'settings', 'sound', 'back', 'restart'].forEach(function (id) { liveButton(id, nav); });
    el('p', 'hint', root, 'Every button is live: press it. Sound and auto toggle. Right column below: disabled.');
    /* all 28 as live buttons + disabled */
    el('h2', '', root, 'Every icon as a button: idle (press it) and disabled');
    var all = el('div', 'all', root);
    I.list.forEach(function (d, k) { var w = el('div', 'cell', all); liveButton(d.id, w); var dis = cv(28, 30); button(ctx(dis), d.id, S, 0, 0, 2); w.appendChild(scaled(dis, 2)); el('div', 'nm', w, (k + 1) + ' ' + d.name); });
    el('h2', '', root, 'Alternates for the six hardest');
    var al = el('div', 'all', root); I.list.filter(function (d) { return d.hard; }).forEach(function (d) { [d].concat(I.alts.filter(function (a) { return a.of === d.id; })).forEach(function (a, k) {
      var w = el('div', 'cell', al); liveButton(a.id, w); el('div', 'nm', w, k ? a.name : d.name); }); });
    el('h2', '', root, 'Sheet (88 px, labelled)'); root.appendChild(scaled(sheet(S), 0.75));
    el('h2', '', root, 'Test 1: sizes on sky, deck and nav bar'); root.appendChild(scaled(sizes(S), 0.75));
    el('h2', '', root, 'Test 2: squint (both sets)'); root.appendChild(scaled(squint(), 0.75));
    el('h2', '', root, 'Test 3: the most alike pairs in set ' + S + ' (1.0 = identical, measured on blurred 32 px renders: A = the cream glyph only, B = grey with the shape)');
    var tb = el('table', '', root); confusion(S).forEach(function (r) { var tr = el('tr', '', tb); [r[0], r[1], r[2]].forEach(function (v) { el('td', '', tr, String(v)); }); var td = el('td', '', tr); td.appendChild(scaled(copy(I.render(r[0], S, 16)), 2)); td.appendChild(scaled(copy(I.render(r[1], S, 16)), 2)); });
    el('h2', '', root, 'Test 4: buttons idle / pressed / disabled'); root.appendChild(scaled(buttons(S), 0.75));
  }
  var toggles = { sound: false, auto: false };
  function liveButton(id, parent) {
    var c = cv(28, 30), x = ctx(c), st = 0;
    function paint() { x.clearRect(0, 0, 28, 30); button(x, id, S, 0, 0, st, { off: toggles[id] }); }
    paint(); scaled(c, 2); c.classList.add('btn'); c.setAttribute('data-id', id); parent.appendChild(c);
    c.addEventListener('pointerdown', function () { st = 1; paint(); });
    c.addEventListener('pointerup', function () { st = 0; if (id in toggles) toggles[id] = !toggles[id]; paint(); });
    c.addEventListener('pointerleave', function () { if (st) { st = 0; paint(); } });
    return { tick: function () {} };
  }
  function loop(t) { live.forEach(function (l) { l.tick(t); }); requestAnimationFrame(loop); }
  window.LAB = { get set() { return S; }, setSet: function (s) { S = s; draw(); }, sheet: sheet, tiny: tiny, sizes: sizes, squint: squint, buttons: buttons, confusion: confusion, skillStates: skillStates, grid88: grid88 };
  function go() { draw(); requestAnimationFrame(loop); window.LAB_READY = true; }
  if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('24px "Jersey 25"'), new Promise(function (ok) { setTimeout(ok, 2500); })]).then(go, go); else go();
})();
