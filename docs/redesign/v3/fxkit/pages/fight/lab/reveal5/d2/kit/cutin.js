/* REVEALKIT CUTIN (D2): manga panels that slide in from the edges (diagonal borders, speed lines behind) holding a crew BUST with an expression,
   lit by the coming tier's light (REACTION FIRST: LEGENDARY gold from BELOW, MYTHICAL red from ABOVE).
   Busts: revealkit-art/busts (names <who>_<expr>[_<light>], e.g. captain_wow_goldlow, brakka_terror_redhigh; panel frames panel_1|2|3) swap in by name.
   Until then: the game's own 28x28 head (PEOPLE bust) at 4x with simple expression marks (placeholder, LOW QUALITY until the art lands).
   Beats (k = 'cut'): panel {who: 'captain'|'brakka'|'tide'|'wren', expr: 'grin'|'wow'|'joy'|'terror'|'det', light: null|'goldlow'|'redhigh', from: 'l'|'r'|'b'|'t', box: [x, y, w, h], tilt, shake, wood} over d
   RK.CUTIN = { draw(g, S, t, tq), boxes: layouts } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R, A = RK.ART;
  var BOX = { one: [[860, 110, 328, 248]], page3: [[56, 170, 232, 224], [992, 92, 232, 224], [992, 400, 232, 224]], wide: [[0, 470, 1280, 180]] };
  var HEAD = {};
  function head(who) { if (HEAD[who] !== undefined) return HEAD[who]; var P = window.PEOPLE, E = window.DJ; if (!P || !P.loaded) return null;
    var h = who === 'captain' ? (E && E.hero) || P.avatar() : P.crewmate(who); HEAD[who] = U.bake(28, 28, function (g) { P.draw(g, h, 0, 0, { size: 'bust', k: 1 }); }); return HEAD[who]; }
  function panelPath(g, x, y, w, h, sk) { g.beginPath(); g.moveTo(x + sk, y); g.lineTo(x + w, y); g.lineTo(x + w - sk, y + h); g.lineTo(x, y + h); g.closePath(); }
  function expr(g, kind, cx, cy, k, tq) {   // marks over the 4x head (placeholder for the artists' busts)
    if (kind === 'wow' || kind === 'joy') { [[-5, -1], [4, -1]].forEach(function (e) { U.rect(g, cx + e[0] * k, cy + e[1] * k, 2 * k, 2 * k, '#FFFFFF'); U.rect(g, cx + e[0] * k + k, cy + (e[1] - 1) * k, k, k, '#FFF4B0'); }); U.rect(g, cx - k, cy + 5 * k, 3 * k, 3 * k, '#3A0A10'); }
    if (kind === 'joy') { var ph = (tq / 400) % 1; [[-6, 1], [5, 1]].forEach(function (e) { U.rect(g, cx + e[0] * k, cy + (e[1] + ph * 6) * k, k, 2 * k, '#7AC8FF'); }); }
    if (kind === 'terror') { [[-5, -1], [4, -1]].forEach(function (e) { U.rect(g, cx + e[0] * k, cy + e[1] * k, 2 * k, 2 * k, '#FFFFFF'); U.rect(g, cx + e[0] * k + k / 2, cy + e[1] * k + k / 2, k, k, '#140C1C'); }); U.rect(g, cx - 2 * k, cy + 5 * k, 4 * k, k, '#3A0A10');
      for (var d = 0; d < 3; d++) { var ph2 = ((tq / 300) + d / 3) % 1; U.rect(g, cx + (8 + d * 2) * k, cy + (-8 + ph2 * 10) * k, k, 2 * k, '#9ED8FF'); } }
    if (kind === 'det') U.rect(g, cx - 6 * k, cy - 3 * k, 12 * k, k, '#3A2010');
  }
  function bust(g, who, ex, light, x, y, w, h, tq, wood) {
    var name = who + '_' + ex + (light ? '_' + light : ''), alt = who + '_' + ex, f = A.frame('busts', name, Math.floor(tq / 120)) || A.frame('busts', alt, Math.floor(tq / 120));
    if (f) { var sc = Math.max(1, Math.floor(Math.min((w - 20) / f.w, (h - 10) / f.h) / 1)); if (sc > 4) sc = 4; g.drawImage(f.img, f.sx, f.sy, f.w, f.h, R(x + w / 2 - f.w * sc / 2), R(y + h - f.h * sc), f.w * sc, f.h * sc); return; }
    var hd = head(who), k = Math.min(6, Math.floor((h - 10) / 28)); if (!hd) return; var bx = R(x + w / 2 - 14 * k), by = R(y + h - 28 * k + 2 * k);
    if (wood) { g.drawImage(U.sil(hd, RK.WBLACK, 'hd' + who), bx, by, 28 * k, 28 * k); [[-1, 0], [1, 0], [0, -1]].forEach(function (d) { g.drawImage(U.sil(hd, RK.BONE, 'hdb' + who), bx + d[0] * 2, by + d[1] * 2, 28 * k, 28 * k); }); g.drawImage(U.sil(hd, RK.WBLACK, 'hd' + who), bx, by, 28 * k, 28 * k); return; }
    g.drawImage(hd, bx, by, 28 * k, 28 * k);
    if (light) { g.save(); g.globalCompositeOperation = 'source-atop'; g.restore(); var lc = light === 'goldlow' ? '#FFD23C' : '#FF2E63'; g.save(); g.beginPath(); g.rect(bx, light === 'goldlow' ? by + 16 * k : by, 28 * k, 12 * k); g.clip(); g.globalAlpha = 0.45; g.drawImage(U.sil(hd, lc, 'hl' + who + lc), bx, by, 28 * k, 28 * k); g.restore(); }
    expr(g, ex, bx + 14 * k, by + 14 * k, k, tq);
  }
  var EXPR = { joy: 'tears', wow: 'wow', grin: 'grin', terror: 'terror', det: 'det', wind: 'wind' };
  /* the artists' panel: fill (tier colour) -> speed lines (lighter) -> the bust clipped by the mask -> the border */
  function artPanel(g, p, x, y, tq, n) {
    var kind = (p.tilt ? 'tilt' : 'calm'), pre = 'panel' + n + '_' + kind + '_', mk = A.frame('busts', pre + 'mask', 0), sp = A.frame('busts', pre + 'speed', 0), bd = A.frame('busts', pre + 'border', 0); if (!mk) return false;
    var W2 = mk.w * 2, H2 = mk.h * 2, tmp = U.canvas('cut' + n, W2, H2), tg = tmp.getContext('2d'); tg.imageSmoothingEnabled = false; tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, W2, H2);
    var fill = p.wood ? RK.BONE : p.light === 'goldlow' ? '#FFD23C' : p.light === 'redhigh' ? '#6A0A26' : p.bg || '#2A2640', line = p.wood ? RK.WBLACK : p.light === 'goldlow' ? '#FFF4B0' : p.light === 'redhigh' ? '#FF2E63' : '#5A5490';
    tg.fillStyle = fill; tg.fillRect(0, 0, W2, H2);
    if (sp) tg.drawImage(U.sil(sp.img, line, 'sp' + n + kind + line), sp.sx, sp.sy, sp.w, sp.h, 0, (Math.floor(tq / 66) % 2) * 2, W2, H2);
    var ex = EXPR[p.expr] || p.expr, nm = p.who + '_' + ex + (p.light ? '_' + p.light : ''), bf = A.frame('busts', nm, 0) || A.frame('busts', p.who + '_' + ex, 0);
    if (p.expr === 'terror' && p.light === 'redhigh' && A.has('busts', p.who + '_wind_redhigh_0') && Math.floor(tq / 1000) % 2) bf = A.frame('busts', p.who + '_wind_redhigh_' + (Math.floor(tq / 125) % 3), 0);
    if (bf) { var im = p.wood ? RK.woodOf(bf.img, 'bust' + p.who) : bf.img; tg.drawImage(im, bf.sx, bf.sy, bf.w, bf.h, R(W2 / 2 - bf.ax * 2), H2 - bf.h * 2 + 8, bf.w * 2, bf.h * 2); }
    tg.globalCompositeOperation = 'destination-in'; tg.drawImage(mk.img, mk.sx, mk.sy, mk.w, mk.h, 0, 0, W2, H2); tg.globalCompositeOperation = 'source-over';
    if (bd) tg.drawImage(bd.img, bd.sx, bd.sy, bd.w, bd.h, 0, 0, W2, H2);
    g.drawImage(tmp, R(x), R(y)); return true;
  }
  function draw(g, S, t, tq) {
    tq = tq === undefined ? t : tq;
    S.active('cut', t).forEach(function (b) {
      var a = t - b.t, p = b.p, bx = p.box, inU = U.eo(a / 200), outU = a > b.d - 200 ? U.ei((a - b.d + 200) / 200) : 0, x = bx[0], y = bx[1], w = bx[2], h = bx[3];
      var off = (1 - inU) + outU, dx = 0, dy = 0; if (p.from === 'l') dx = -off * (x + w + 40); if (p.from === 'r') dx = off * (1280 - x + 40); if (p.from === 'b') dy = off * (720 - y + 40); if (p.from === 't') dy = -off * (y + h + 40);
      if (p.shake) { var q = Math.floor(t / 40); dx += U.snap((U.hash(q, b.t) - 0.5) * 2 * p.shake, 2); dy += U.snap((U.hash(q, b.t + 1) - 0.5) * 2 * p.shake, 2); }
      if (artPanel(g, p, x + dx, y + dy, tq, p.n || (w > 300 ? 1 : 3))) return;
      g.save(); g.translate(R(x + dx + w / 2), R(y + dy + h / 2)); if (p.tilt) g.rotate(p.tilt * Math.PI / 180); g.translate(-w / 2, -h / 2);
      var sk = 40, bg = p.wood ? RK.BONE : p.light === 'goldlow' ? '#FFD23C' : p.light === 'redhigh' ? '#3A0610' : p.bg || '#1A1830';
      panelPath(g, -8, -8, w + 16, h + 16, sk); g.fillStyle = '#000000'; g.fill(); panelPath(g, 0, 0, w, h, sk); g.fillStyle = bg; g.fill(); g.save(); panelPath(g, 0, 0, w, h, sk); g.clip();
      var lc = p.wood ? RK.WBLACK : p.light === 'goldlow' ? '#FFF4B0' : p.light === 'redhigh' ? '#B3122E' : '#34305A'; RK.IMPACT.speed(g, w / 2, h * 0.6, U.rgba(lc, 0.7), Math.floor(tq / 66) + b.t, 30, 70);
      bust(g, p.who, p.expr, p.light, 0, 0, w, h, tq, p.wood); g.restore(); g.restore();
    });
  }
  RK.CUTIN = { draw: draw, BOX: BOX };
})();
