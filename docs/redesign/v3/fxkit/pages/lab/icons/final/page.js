/* page for the FINAL icon set (brief 044): frame switcher, live buttons, skill states, on-deck preview, sheet, tiny grid. */
(function () {
  'use strict';
  var K = window.ICONKIT, FR = window.FRAMES, mk = FR.mk;
  var DECK = { sky: '#1B2350', sea: '#18457A', deck: '#7A4A26', deckD: '#5C3418' };
  function blit(g, src, x, y, s) { g.imageSmoothingEnabled = false; g.drawImage(src, Math.round(x), Math.round(y), src.width * s, src.height * s); }
  function scaled(src, s) { var c = mk(src.width * s, src.height * s); blit(c.getContext('2d'), src, 0, 0, s); return c; }
  function wrap(g, text, maxW) { var words = text.split(' '), lines = [], cur = ''; words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function num(id) { return K.order.indexOf(id) + 1; }

  /* ---------------------------------------------------------- sheet.png: every icon in every frame, large, labelled below */
  var SKILLS = ['fist', 'sword', 'fruit', 'ult'], STATES = ['ready', 'cool', 'locked', 'tap'];
  function sheet(frames) {
    frames = frames || FR.list;
    var ids = K.order, cols = 9, cw = 150, S = 4, ch = 200, rows = Math.ceil(ids.length / cols), stH = 230, secH = 70 + rows * ch + stH, rarH = 260;
    var W = cols * cw + 20, H = frames.length * secH + rarH, c = mk(W, H), g = c.getContext('2d');
    g.fillStyle = '#232840'; g.fillRect(0, 0, W, H);
    frames.forEach(function (fr, fi) {
      var y0 = fi * secH; g.fillStyle = '#0C0A12'; g.fillRect(0, y0, W, 56);
      g.fillStyle = '#FFE27A'; g.font = 'bold 30px sans-serif'; g.textAlign = 'left'; g.fillText('FRAME ' + (fi + 1) + ': ' + FR.names[fr] + '   (24 px icon, shown x4)', 16, y0 + 40);
      ids.forEach(function (id, n) { var cx = 10 + (n % cols) * cw, cy = y0 + 70 + Math.floor(n / cols) * ch;
        var b = mk(36, 38), bg = b.getContext('2d'); FR.button(bg, 2, 2, fr, id, 24, 'idle'); blit(g, b, cx + (cw - 144) / 2, cy, S);
        g.fillStyle = '#FFE9B0'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center';
        wrap(g, num(id) + ' ' + K.defs[id].label, cw - 8).slice(0, 3).forEach(function (l, j) { g.fillText(l, cx + cw / 2, cy + 156 + j * 15); }); });
      var ys = y0 + 70 + rows * ch; g.textAlign = 'left'; g.fillStyle = '#FFFFFF'; g.font = 'bold 22px sans-serif'; g.fillText('SKILL STATES (x2): READY, COOLING, LOCKED, TAP NOW  (fist, sword, fruit, ultimate)', 16, ys + 18);
      var sc = mk(SKILLS.length * 4 * 40 + 40, 52), sg = sc.getContext('2d');
      SKILLS.forEach(function (id, k) { STATES.forEach(function (st, j) { FR.slot(sg, 6 + (k * 4 + j) * 40 + k * 10, 12, fr, id, 24, st, 0.6, 5, 1); }); });
      blit(g, sc, 10, ys + 40, 2);
      g.font = 'bold 15px sans-serif'; g.fillStyle = '#C9D6F0'; g.fillText('idle / pressed / disabled are on the live page and in on_deck.png', 16, ys + 222);
    });
    var yr = frames.length * secH; g.fillStyle = '#0C0A12'; g.fillRect(0, yr, W, 56); g.fillStyle = '#FFE27A'; g.font = 'bold 28px sans-serif'; g.textAlign = 'left';
    g.fillText('RARITY MARKS with the jewel rim light (no frame; x4)', 16, yr + 40);
    K.rarity.forEach(function (id, n) { var cx = 10 + n * 200; blit(g, FR.ic(id, 24), cx + 52, yr + 76, 4); g.fillStyle = '#FFE9B0'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(K.defs[id].label.replace('RARITY: ', ''), cx + 100, yr + 196); });
    return c;
  }

  /* ---------------------------------------------------------- tiny.png: numbered, NO names; icon at 24 / 32 / 44 art px = screen px, per frame */
  var SIZES = [24, 32, 44];
  function deckBg(g, x, y, w, h) { g.fillStyle = DECK.sky; g.fillRect(x, y, w, Math.round(h * 0.3)); g.fillStyle = DECK.sea; g.fillRect(x, y + Math.round(h * 0.3), w, Math.round(h * 0.2)); g.fillStyle = DECK.deck; g.fillRect(x, y + Math.round(h * 0.5), w, h - Math.round(h * 0.5)); g.fillStyle = DECK.deckD; g.fillRect(x, y + Math.round(h * 0.8), w, 2); }
  function tiny() {
    var ids = K.order, cols = 14, cw = 68, rh = [42, 54, 72], rowH = rh[0] + rh[1] + rh[2] + 22, rows = Math.ceil(ids.length / cols), blockH = rows * rowH + 40;
    var W = 20 + cols * cw, H = FR.list.length * blockH + 10, c = mk(W, H), g = c.getContext('2d'); g.fillStyle = '#101018'; g.fillRect(0, 0, W, H);
    FR.list.forEach(function (fr, fi) { var y0 = fi * blockH; g.fillStyle = '#FFFFFF'; g.font = 'bold 18px sans-serif'; g.textAlign = 'left';
      g.fillText('FRAME ' + (fi + 1) + '   (rows: 24, 32, 44 px icons; 1 art px = 1 screen px)', 10, y0 + 24);
      ids.forEach(function (id, n) { var col = n % cols, row = Math.floor(n / cols), x = 10 + col * cw, yy = y0 + 36 + row * rowH;
        g.fillStyle = '#9AA0C0'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(String(n + 1), x + cw / 2, yy + 13); yy += 18;
        SIZES.forEach(function (N, si) { deckBg(g, x + 1, yy, cw - 2, rh[si]); var Gm = FR.geo(N); FR.button(g, x + Math.round((cw - Gm.B) / 2), yy + Math.round((rh[si] - Gm.B - Gm.L) / 2), fr, id, N, 'idle'); yy += rh[si]; }); }); });
    return c;
  }

  /* ---------------------------------------------------------- on deck: the skill bar + a nav strip on the openings deck scene */
  var deckImg = null;
  function sceneWorld(wide) {
    /* phone: the scene as it is (422 x 195 art px, shown 2x = 844 x 390). wide: 400 x 225 (shown 4x = 1600 x 900):
       the middle 400 columns, and 30 more rows of deck planks (rows 140..169 repeated) so the 16:9 frame is filled */
    if (!wide) { var c = mk(422, 195); c.getContext('2d').drawImage(deckImg, 0, 0); return c; }
    var w = mk(400, 225), g = w.getContext('2d');
    g.drawImage(deckImg, 11, 0, 400, 170, 0, 0, 400, 170);
    g.drawImage(deckImg, 11, 140, 400, 30, 0, 170, 400, 30);
    g.drawImage(deckImg, 11, 170, 400, 25, 0, 200, 400, 25);
    return w;
  }
  function onDeck(fr, wide, blink) {
    var w = sceneWorld(wide), g = w.getContext('2d'), W = w.width, H = w.height, N = 24, Gm = FR.geo(N), B = Gm.B, gap = 3, yb = H - 6 - B - Gm.L;
    /* skill bar (right): one of each state */
    var x0 = W - 6 - (4 * B + 3 * gap);
    FR.slot(g, x0, yb, fr, 'fist', N, 'ready'); FR.slot(g, x0 + (B + gap), yb, fr, 'sword', N, 'cool', 0.55, 5);
    FR.slot(g, x0 + 2 * (B + gap), yb, fr, 'fruit', N, 'tap', 0, 0, blink == null ? 1 : blink); FR.slot(g, x0 + 3 * (B + gap), yb, fr, 'ult', N, 'locked');
    FR.button(g, x0 - B - gap, yb, fr, 'auto', N, 'idle');
    /* nav strip (left) */
    ['wheel', 'hero', 'crew', 'book', 'ship', 'shop'].forEach(function (id, k) { FR.button(g, 6 + k * (B + gap), yb, fr, id, N, k === 1 ? 'pressed' : 'idle'); });
    /* the Sea King horn, an action, right edge above the bar */
    FR.button(g, W - 6 - B, yb - B - Gm.L - 8, fr, 'horn', N, 'idle');
    /* top-left: sound + settings (18 px icons: 24 art px = 48 CSS px on a phone) */
    FR.button(g, 5, 5, fr, 'sound', 18, 'idle'); FR.button(g, 5 + FR.geo(18).B + 3, 5, fr, 'settings', 18, 'idle');
    /* top-right: counters (currencies are not buttons: no frame, jewel rim) */
    var cx = W - 6; [['gem', '12'], ['pearl', '36'], ['coin', '1250']].forEach(function (q) { var tw = q[1].length * 8; cx -= tw + 24;
      g.fillStyle = 'rgba(5,7,15,0.55)'; g.fillRect(cx + 8, 8, tw + 14, 14); g.drawImage(FR.ic(q[0], 16), cx, 6); FR.pxText(g, q[1], cx + 18, 11, '#FFFFFF', 2); cx -= 6; });
    return scaled(w, wide ? 4 : 2);
  }
  function onDeckSheet() {
    var shots = FR.list.map(function (fr) { return onDeck(fr, false); }).concat(FR.list.map(function (fr) { return onDeck(fr, true); }));
    var W = 1600, H = 3 * 390 + 3 * 900 + 6 * 34, c = mk(W, H), g = c.getContext('2d'); g.fillStyle = '#05070F'; g.fillRect(0, 0, W, H);
    var y = 0; shots.forEach(function (s, i) { g.fillStyle = '#FFE27A'; g.font = 'bold 22px sans-serif'; g.textAlign = 'left';
      g.fillText((i < 3 ? '844 x 390   ' : '1600 x 900   ') + 'FRAME ' + (i % 3 + 1) + ': ' + FR.names[FR.list[i % 3]], 8, y + 24); y += 34; g.drawImage(s, 0, y); y += s.height; });
    return c;
  }

  /* ---------------------------------------------------------- live page */
  var frame = 'tile', live = { cool: 0, auto: true, sound: true };
  function $(s) { return document.querySelector(s); }
  function build() {
    if (!$('#app')) return;
    var sw = $('#sw'); FR.list.forEach(function (f, i) { var b = document.createElement('button'); b.textContent = (i + 1) + '  ' + ['PLAQUE', 'NAVY TILE', 'KEYLINE'][i]; b.title = FR.names[f]; b.dataset.f = f; b.onclick = function () { frame = f; draw(); }; sw.appendChild(b); });
    var img = new Image(); img.onload = function () { deckImg = img; draw(); }; img.onerror = function () { draw(); }; img.src = 'deck_scene.png';
    requestAnimationFrame(loop);
  }
  function draw() {
    document.querySelectorAll('#sw button').forEach(function (b) { b.classList.toggle('on', b.dataset.f === frame); });
    var lb = $('#live'); lb.innerHTML = '';
    K.order.forEach(function (id) { if (K.defs[id].state) return; var cv = mk(36, 38), g = cv.getContext('2d'), st = 'idle';
      function paint() { g.clearRect(0, 0, 36, 38); var real = id; if (id === 'sound' && !live.sound) real = 'soundoff'; if (id === 'auto' && !live.auto) real = 'autooff'; FR.button(g, 2, 2, frame, real, 24, st); }
      cv.title = num(id) + ' ' + K.defs[id].label; paint();
      cv.onpointerdown = function () { if (st === 'disabled') return; st = 'pressed'; paint(); };
      cv.onpointerup = cv.onpointerleave = function () { if (st === 'pressed') { st = 'idle'; if (id === 'sound') live.sound = !live.sound; if (id === 'auto') live.auto = !live.auto; paint(); } };
      cv.ondblclick = function () { st = st === 'disabled' ? 'idle' : 'disabled'; paint(); };
      lb.appendChild(cv); });
    var s = $('#sheet'); s.innerHTML = ''; var sh = sheet([frame]); sh.style.width = Math.round(sh.width / 2) + 'px'; s.appendChild(sh);
    var t = $('#tiny'); t.innerHTML = ''; t.appendChild(tiny());
    var d = $('#deck'); d.innerHTML = ''; if (deckImg) { var od = onDeck(frame, false); od.id = 'deckc'; d.appendChild(od); } else d.textContent = 'deck_scene.png missing: run node make.js';
  }
  var slotsC;
  function loop(t) {
    if (!slotsC) { slotsC = mk(4 * 4 * 40 + 60, 56); slotsC.style.width = slotsC.width * 3 + 'px'; $('#slots').appendChild(slotsC); slotsC.onclick = function () { live.cool = performance.now(); }; }
    var g = slotsC.getContext('2d'); g.fillStyle = DECK.deck; g.fillRect(0, 0, slotsC.width, 56);
    var u = live.cool ? Math.max(0, 1 - (t - live.cool) / 8000) : 0, blink = Math.floor(t / 300) % 2;
    SKILLS.forEach(function (id, k) { var x = 8 + k * (4 * 40 + 12);
      FR.slot(g, x, 14, frame, id, 24, 'ready'); FR.slot(g, x + 40, 14, frame, id, 24, 'cool', u || 0.66, Math.ceil((u || 0.66) * 8)); FR.slot(g, x + 80, 14, frame, id, 24, 'locked'); FR.slot(g, x + 120, 14, frame, id, 24, 'tap', 0, 0, blink); });
    var dc = document.getElementById('deckc'); if (dc && deckImg && Math.floor(t / 300) !== live.lastBlink) { live.lastBlink = Math.floor(t / 300); var od = onDeck(frame, false, blink); dc.getContext('2d').drawImage(od, 0, 0); }
    requestAnimationFrame(loop);
  }
  window.ICONPAGE = { sheet: sheet, tiny: tiny, onDeck: onDeck, onDeckSheet: onDeckSheet, setFrame: function (f) { frame = f; draw(); }, hasDeck: function () { return !!deckImg; } };
  if (document.readyState !== 'loading') build(); else document.addEventListener('DOMContentLoaded', build);
})();
