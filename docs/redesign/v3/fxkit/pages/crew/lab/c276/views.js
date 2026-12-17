/* c276 views.js: ?view=sheet | deck | roll | page | dbg  (lab mockups, desk 1280 x 720, MOCK data, no sound) */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), view = q.get('view') || 'sheet', C = window.C276, stage = document.getElementById('stage');
  function canvas(w, h, parent) { var c = document.createElement('canvas'); c.width = w; c.height = h; (parent || stage).appendChild(c); var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return g; }
  function img(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.src = src; }); }
  var ORDER = C.M.map(function (m) { return m.id; });
  function plate(g, im, sx, sy, sw, sh, dx, dy, k) { g.imageSmoothingEnabled = false; g.drawImage(im, sx, sy, sw, sh, dx, dy, sw * (k || 1), sh * (k || 1)); }
  function label(g, s, x, y, size, col, bg) { g.font = size + "px 'Jersey 25', monospace"; var w = Math.ceil(g.measureText(s).width) + 14; g.fillStyle = '#0A1226'; g.fillRect(Math.round(x - w / 2) - 2, y - size + 2, w + 4, size + 6); g.fillStyle = bg || '#141C3A'; g.fillRect(Math.round(x - w / 2), y - size + 4, w, size + 2); C.txt(g, s, x, y, size, col || '#FFFFFF', { align: 'center', ow: 0 }); }
  /* the tentacles that follow BISCUIT (the MYTHICAL world effect): flat dark shapes behind the rail, 2-px grid */
  function tentacles(g, x, seaY, k, list) { (list || [[-70, 150, 1], [60, 190, -1], [150, 110, 1]]).forEach(function (t, n) { var X0 = x + t[0], h = t[1], rows = [], y;
      for (y = 0; y < h; y += k) { var u = y / h, w = Math.max(2, Math.round(17 * (1 - u * .85))) * k, dx = Math.round((Math.sin(u * 4 + n) * 10 * u + u * u * 34) * t[2] / k) * k; rows.push([X0 + dx - w / 2, seaY - y, w]); }
      g.fillStyle = '#0A1226'; rows.forEach(function (r) { g.fillRect(r[0] - k, r[1] - k, r[2] + 2 * k, k * 2); });
      rows.forEach(function (r, i) { g.fillStyle = '#6A1244'; g.fillRect(r[0], r[1], r[2], k); g.fillStyle = '#3A0830'; g.fillRect(t[2] > 0 ? r[0] + r[2] * .6 : r[0], r[1], Math.ceil(r[2] * .4 / k) * k, k); if (i % 4 === 1 && r[2] > 3 * k) { g.fillStyle = '#FF2E63'; g.fillRect(t[2] > 0 ? r[0] : r[0] + r[2] - 2 * k, r[1], 2 * k, 2 * k); } });
      g.fillStyle = '#E8FFF9'; g.fillRect(X0 - 20, seaY, 40, k); g.fillRect(X0 - 26, seaY + k, 14, k); g.fillRect(X0 + 10, seaY + k, 16, k); }); }

  var V = {};
  V.dbg = function () { var g = canvas(1280, 720); g.fillStyle = '#6A5A7A'; g.fillRect(0, 0, 1280, 720); var id = q.get('id'); (id ? [id] : ORDER).forEach(function (m, i) { var k = id ? 8 : 4; C.drawMate(g, m, id ? 400 : 90 + i * 155, id ? 700 : 420, k, { plain: !!q.get('plain') }); }); };

  V.sheet = function (im) { var W = 1280, H = 1180, g = canvas(W, H); stage.style.height = H + 'px'; g.fillStyle = '#0B1026'; g.fillRect(0, 0, W, H);
    C.txt(g, 'DREADTIDE CREW: 8 MATES TO ROLL FOR', 24, 40, 36, '#FFD23C', { ow: 6 }); C.txt(g, 'LAB MOCKUP 276 · MOCK NUMBERS · NOT IN THE GAME YET', W - 24, 38, 22, '#8FA0BC', { align: 'right', ow: 0 });
    ORDER.forEach(function (id, i) { var x = 28 + (i % 4) * 308, y = 50 + Math.floor(i / 4) * 404; C.drawCard(g, id, x, y, { stars: 1 }); });
    /* the row on the real deck */ var dy = 866; plate(g, im, 0, 236, 1280, 314, 0, dy); var fy = dy + 264;
    g.save(); g.beginPath(); g.rect(0, dy, 1280, 314); g.clip(); tentacles(g, 1150, dy + 190, 2); g.restore();
    C.drawMate(g, 'sorrel', 44, fy, 2); C.drawMate(g, 'wren', 128, fy, 2); C.drawMate(g, 'captain', 224, fy + 2, 2);
    var xs = [340, 456, 572, 694, 822, 944, 1066, 1196]; ORDER.forEach(function (id, i) { C.drawMate(g, id, xs[i], fy, 2); label(g, C.BY[id].name, xs[i], fy + 40, 22, C.RAR[C.BY[id].rar]); });
    label(g, 'SORREL', 44, fy + 40, 22, '#C8D0DC'); label(g, 'WREN', 128, fy + 40, 22, '#C8D0DC'); label(g, 'CAPTAIN', 224, fy + 40, 22, '#FFFFFF'); };

  /* ---- shared bits for the two page mockups ---- */
  function shell(page, title, then) { var s = document.createElement('script'); s.src = '../../../shared/shell.js'; s.onload = function () { window.SHELL.mount({ page: page, title: title, stage: stage, fit: true, body: true }); then(window.SHELL.body); }; document.body.appendChild(s); }
  function panel(g, x, y, w, h, rim, fill) { g.fillStyle = '#0A1226'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = rim || '#E8B23E'; g.fillRect(x, y, w, h); g.fillStyle = '#0A1226'; g.fillRect(x + 3, y + 3, w - 6, h - 6); g.fillStyle = fill || '#141C3A'; g.fillRect(x + 5, y + 5, w - 10, h - 10); }
  function tile(g, x, y, w, h, head, val, col) { panel(g, x, y, w, h, '#3A4A8C', '#141C3A'); C.txt(g, head, x + w / 2, y + 27, 22, '#8FA0D8', { align: 'center', ow: 0 }); C.txt(g, val, x + w / 2, y + h - 12, 34, col || '#FFFFFF', { align: 'center', ow: 4, maxW: w - 16 }); }
  function button(g, x, y, w, h, s, kind) { var gold = kind === 'gold'; g.fillStyle = '#0A1226'; g.fillRect(x - 2, y - 2, w + 4, h + 6); g.fillStyle = gold ? '#C8801E' : '#1D2A5C'; g.fillRect(x, y + 4, w, h); g.fillStyle = gold ? '#FFC83C' : '#2F429A'; g.fillRect(x, y, w, h - 2); g.fillStyle = gold ? '#FFE98A' : '#5870D0'; g.fillRect(x, y, w, 4); C.txt(g, s, x + w / 2, y + h / 2 + 12, 34, gold ? '#3A2408' : '#FFFFFF', { align: 'center', ow: gold ? 0 : 4 }); }
  function gem(g, x, y, k) { var l = window.PIX.L(9, 9); l.poly([[2, 0], [7, 0], [9, 3], [4.5, 9], [0, 3]], '#FF5CA8'); l.atop(function () { l.poly([[2, 0], [4.5, 0], [3, 3], [0, 3]], '#FFC0DC'); l.poly([[4.5, 9], [9, 3], [6, 3]], '#B0286C'); }); var o = window.PIX.L(11, 11); l.onto(o, 1, 1); o.outline('#0A1226'); o.draw(g, x, y, k); }
  function rays(g, cx, cy, n, r, col, a, rot) { g.save(); g.globalAlpha = a; g.fillStyle = col; for (var i = 0; i < n; i++) { var a0 = (rot || 0) + i * 2 * Math.PI / n, a1 = a0 + Math.PI / n * .8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r); g.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r); g.fill(); } g.restore(); }
  function bubble(g, s, x, y, size) { g.font = size + "px 'Jersey 25', monospace"; var w = Math.ceil(g.measureText(s).width) + 28, h = size + 18; g.fillStyle = '#0A1226'; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillRect(x + 20, y + h + 3, 18, 6); g.fillRect(x + 20, y + h + 9, 10, 6); g.fillStyle = '#FFFFFF'; g.fillRect(x, y, w, h); g.fillRect(x + 23, y + h, 12, 6); g.fillRect(x + 23, y + h + 6, 4, 3); C.txt(g, s, x + 14, y + size + 4, size, '#0A1226', { ow: 0 }); }

  /* ---- CREW ROLL: a LEGENDARY lands (ROLLS page, CREW tab). One still of the landing moment. ---- */
  V.roll = function (im) { shell('rerolls', 'ROLLS', function (body) { var g = canvas(1280, 584, body), k = 4, fx = 420, fy = 492, m = C.BY.kuroshio;
    /* the deck, pushed in to 4 screen px per art px (whole scene) */ plate(g, im, 70, 254, 640, 292, 0, 0, 2);
    g.fillStyle = 'rgba(11,16,38,0.62)'; g.fillRect(0, 0, 1280, 584);
    rays(g, fx, 300, 14, 900, '#FFD23C', 0.22, 0.1); rays(g, fx, 300, 14, 520, '#FFE98A', 0.20, 0.1); 
    /* the rope he came in on */ g.fillStyle = '#0A1226'; for (var y = 0; y < 320; y += 4) g.fillRect(fx + 70 - Math.round(y * 0.16 / 4) * 4 - 4, y, 12, 4); g.fillStyle = '#C8A46A'; for (y = 0; y < 320; y += 4) g.fillRect(fx + 70 - Math.round(y * 0.16 / 4) * 4, y, 4, 4);
    C.drawMate(g, 'captain', 700, fy + 8, k, { anim: 'victory', tick: 3, flip: true });
    C.drawMate(g, 'kuroshio', fx, fy, k, { stars: 1 });
    /* landing dust + hard gold sparks */ g.fillStyle = '#E8D8C0'; [[-150, 0, 28], [-118, -12, 16], [126, 0, 28], [150, -12, 16], [-176, -4, 12], [178, -4, 12]].forEach(function (d) { g.fillRect(fx + d[0], fy + d[1], d[2], 8); });
    [[-210, -300, 3], [-160, -120, 2], [200, -330, 2], [230, -150, 3], [-250, -200, 2], [150, -40, 2], [-90, -360, 2], [300, -250, 2]].forEach(function (s) { var x = fx + s[0], y2 = fy + s[1], a = s[2] * 4; g.fillStyle = '#FFF6C8'; g.fillRect(x - a, y2, a * 2 + 4, 4); g.fillRect(x, y2 - a, 4, a * 2 + 4); g.fillStyle = '#FFD23C'; g.fillRect(x - a - 4, y2, 4, 4); g.fillRect(x + a + 4, y2, 4, 4); });
    bubble(g, m.shout, fx + 96, 250, 44);
    /* the words: rarity first, then the name */ C.txt(g, 'LEGENDARY MATE!', 30, 118, 60, '#FFD23C', { ow: 8 }); C.txt(g, m.name, 30, 196, 88, '#FFFFFF', { ow: 10 });
    /* tabs */ [['FRUIT', 0], ['CREW', 1]].forEach(function (t, i) { var x = 30 + i * 150; g.fillStyle = '#0A1226'; g.fillRect(x - 2, 10, 140, 46); g.fillStyle = t[1] ? '#FFC83C' : '#2F429A'; g.fillRect(x, 12, 136, 42); C.txt(g, t[0], x + 68, 44, 34, t[1] ? '#3A2408' : '#C8D0F0', { align: 'center', ow: 0 }); });
    /* right column: the card he is, what he does, what next */ var cx = 884; rays(g, cx + 144, 210, 12, 330, '#FFD23C', 0.16, 0.3); C.drawCard(g, 'kuroshio', cx, 8, { stars: 1 });
    C.txt(g, 'NEW', cx - 6, 60, 44, '#5CE06A', { ow: 8, align: 'right' }); C.txt(g, m.odds, cx - 6, 96, 34, '#FFD23C', { ow: 6, align: 'right' });
    var ty = 424; tile(g, cx - 56, ty, 124, 78, 'DAMAGE', m.dmg, '#FFD23C'); tile(g, cx + 76, ty, 124, 78, 'RECHARGE', m.rech); tile(g, cx + 208, ty, 172, 78, 'REACH', m.reach);
    button(g, cx - 56, 514, 232, 54, 'PUT ON DECK', 'gold'); button(g, cx + 190, 514, 190, 54, ''); C.txt(g, 'ROLL', cx + 204, 553, 34, '#FFFFFF', { ow: 4 }); gem(g, cx + 286, 524, 3); C.txt(g, '40', cx + 326, 553, 34, '#FFFFFF', { ow: 4 });
    /* pity */ panel(g, 30, 520, 360, 50, '#3A4A8C'); C.txt(g, 'MYTHICAL IN', 44, 554, 24, '#C8D0F0', { ow: 0 }); g.fillStyle = '#0A1226'; g.fillRect(170, 534, 150, 22); g.fillStyle = '#FF2E63'; g.fillRect(172, 536, 58, 18); C.txt(g, '122', 330, 554, 24, '#FFFFFF', { ow: 0 });
    C.txt(g, 'MOCK', 640, 574, 22, '#8FA0BC', { ow: 4, align: 'center' }); }); };

  /* ---- THE CREW PAGE: your mates on your deck, who is on deck with you, stars and bond ---- */
  V.page = function (im) { shell('crew', 'CREW', function (body) { var g = canvas(1280, 584, body), k = 2, fy = 356, OWN = { wren: 4, sorrel: 3, knox: 5, vesper: 2, nettle: 1, kuroshio: 3, biscuit: 1 }, FRONT = ['kuroshio', 'biscuit'], sel = C.BY.kuroshio, LW = 852;
    plate(g, im, 0, 150, 1280, 584, 0, 0);
    g.save(); g.beginPath(); g.rect(0, 0, LW, 584); g.clip(); tentacles(g, 150, 256, 2, [[-90, 170, 1], [70, 220, -1], [330, 130, 1]]); g.restore();
    /* redraw the rail over the tentacles so they stand in the sea */ g.drawImage(im, 0, 396, LW, 60, 0, 246, LW, 60);
    /* the two on deck with you (they take the hits first) + the captain */
    [['biscuit', 210], ['kuroshio', 360]].forEach(function (f) { var id = f[0], x = f[1]; g.save(); g.globalAlpha = 0.5; g.fillStyle = '#FFD23C'; g.fillRect(x - 56, fy + 10, 112, 6); g.restore(); C.drawMate(g, id, x, fy, k, { stars: OWN[id] });
      var top = id === 'biscuit' ? fy - 104 : fy - 186; C.stars(g, x - 60, top, 2, OWN[id]); label(g, C.BY[id].name, x, fy + 50, 24, C.RAR[C.BY[id].rar]); });
    C.drawMate(g, 'captain', 500, fy + 2, k); label(g, 'YOU', 500, fy + 50, 24, '#FFFFFF');
    C.drawMate(g, 'wren', 640, fy - 2, k, { plain: 1 }); C.drawMate(g, 'sorrel', 716, fy - 2, k, { plain: 1 }); C.drawMate(g, 'knox', 792, fy, k);
    panel(g, 16, 12, 300, 48, '#E8B23E'); C.txt(g, 'ON DECK  2 / 2', 166, 46, 30, '#FFD23C', { align: 'center', ow: 0 });
    /* roster: every mate there is; the ones you do not have are shadows */ var ids = ['wren', 'sorrel'].concat(ORDER), cw = 80, x0 = 16, y0 = 452, B = window.C276_BUST;
    panel(g, 8, y0 - 12, LW - 16, 138, '#3A4A8C', '#10183A');
    ids.forEach(function (id, i) { var x = x0 + 6 + i * 82, m = C.BY[id], col = m ? C.RAR[m.rar] : '#C8D0DC', own = OWN[id], front = FRONT.indexOf(id) >= 0; g.fillStyle = '#0A1226'; g.fillRect(x - 2, y0 - 2, cw - 4, 88); g.fillStyle = front ? '#FFD23C' : own ? col : '#2A3358'; g.fillRect(x, y0, cw - 8, 84); g.fillStyle = own ? '#1C2450' : '#0E1430'; g.fillRect(x + 4, y0 + 4, cw - 16, 76);
      var c = document.createElement('canvas'); c.width = 32; c.height = 38; var cg = c.getContext('2d');
      if (m) { var l = B.bust(id), src = l.canvas(), sy = id === 'biscuit' ? 8 : id === 'fathom' ? 12 : 18; cg.drawImage(src, 16, sy, 48, 57, 0, 0, 32, 38); cg.clearRect(0, 0, 32, 38); cg.imageSmoothingEnabled = false; cg.drawImage(src, 8, sy - 6, 64, 76, 0, 0, 32, 38); } else { var h = C.handle(id), b = document.createElement('canvas'); b.width = 28; b.height = 28; window.PEOPLE.draw(b.getContext('2d'), h, 0, 0, { size: 'bust' }); cg.drawImage(b, 2, 6); }
      if (!own) { cg.globalCompositeOperation = 'source-in'; cg.fillStyle = '#2A3358'; cg.fillRect(0, 0, 32, 38); }
      g.drawImage(c, 0, 0, 32, 38, x + 4, y0 + 4, 64, 76);
      if (own) { for (var s = 0; s < 5; s++) { g.fillStyle = '#0A1226'; g.fillRect(x + 1 + s * 14, y0 + 90, 12, 12); g.fillStyle = s < own ? '#FFD23C' : '#2A3358'; g.fillRect(x + 3 + s * 14, y0 + 92, 8, 8); } } else C.txt(g, '?', x + 36, y0 + 58, 44, '#8FA0D8', { align: 'center', ow: 6 });
      if (front) { g.fillStyle = '#0A1226'; g.fillRect(x - 2, y0 - 12, 76, 22); g.fillStyle = '#FFD23C'; g.fillRect(x, y0 - 10, 72, 18); C.txt(g, 'ON DECK', x + 36, y0 + 5, 22, '#3A2408', { align: 'center', ow: 0, maxW: 66 }); } });
    /* right: the mate you tapped */ g.fillStyle = '#0A1226'; g.fillRect(LW, 0, 1280 - LW, 584); g.fillStyle = '#10183A'; g.fillRect(LW + 4, 0, 1280 - LW - 4, 584); var cx = LW + 16;
    rays(g, cx + 144, 200, 12, 300, '#FFD23C', 0.10, 0.3); g.fillStyle = '#0A1226'; g.fillRect(LW, 0, 4, 584); C.drawCard(g, 'kuroshio', cx, 2, { stars: 3 });
    var rx = cx + 296, rw = 1280 - rx - 10; tile(g, rx, 16, rw, 84, 'BOND', '1,284', '#5CE06A'); C.txt(g, 'HITS TAKEN', rx + rw / 2, 126, 22, '#C8D0F0', { align: 'center', ow: 0 }); C.txt(g, 'FOR YOU', rx + rw / 2, 150, 22, '#C8D0F0', { align: 'center', ow: 0 });
    tile(g, rx, 170, rw, 84, 'DAMAGE', sel.dmg, '#FFD23C'); tile(g, rx, 262, rw, 84, 'RECHARGE', sel.rech); tile(g, rx, 354, rw, 84, 'HELPS', sel.syn, '#FF9FD0');
    var by = 452; panel(g, cx, by - 12, 1280 - cx - 10, 60, '#3A4A8C'); C.txt(g, sel.move, cx + 14, by + 28, 34, '#FFFFFF', { ow: 4 }); C.txt(g, sel.reach, 1280 - 24, by + 28, 26, '#FFD23C', { ow: 0, align: 'right' });
    /* next star */ C.txt(g, 'NEXT STAR', cx + 4, by + 84, 24, '#C8D0F0', { ow: 0 }); g.fillStyle = '#0A1226'; g.fillRect(cx + 116, by + 64, 150, 24); g.fillStyle = '#FFD23C'; g.fillRect(cx + 118, by + 66, 98, 20); C.txt(g, '2 / 3', cx + 191, by + 85, 24, '#FFFFFF', { ow: 4, align: 'center' });
    button(g, cx + 280, by + 60, 1280 - cx - 290, 50, 'REST', 'gold');
    C.txt(g, 'MOCK', LW - 12, 22, 22, '#C8D0F0', { ow: 4, align: 'right' }); }); };

  function go() { var need = /sheet|deck|roll|page/.test(view) ? img('deck-plate.png') : Promise.resolve(null); Promise.all([need, document.fonts.load("22px 'Jersey 25'")]).then(function (r) { window.PEOPLE.ready(function () { C.setup(); try { V[view](r[0]); } catch (e) { console.error(e.stack || e); } window.DONE = 1; }); }); }
  window.C276V = V; window.C276VIEW = { canvas: canvas, plate: plate, label: label, tentacles: tentacles, ORDER: ORDER, q: q }; if (!window.C276_LATE) go(); window.C276GO = go;
})();
