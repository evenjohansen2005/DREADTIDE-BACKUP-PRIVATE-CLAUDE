/* DAILY concept 274-B: THE VOYAGE CHART. The week is a sea chart on the captain's table: seven islands on a dotted course, the real prizes standing on them like
   pieces on a board, our little ship parked where we are. One lime button: SET SAIL! The ship sails the dotted leg to today's island, the island answers with rings
   in the prize's colour, the chest hops off the chart, then the shared pay-off. The month's two far prizes sit in the far corner of the same chart: the DEEP-SEA CHEST
   (day 15) and the KRAKEN'S CHEST (day 30). LAB ONLY. Art canvas 640 x 292 at 2x. */
(function () {
  'use strict';
  var K = window.K274, S = K.S, INK = K.INK, bg = null, boat = null, flag = null, isl = {};
  var ISL = [[66, 200], [148, 150], [230, 200], [312, 150], [394, 200], [458, 150], [566, 198]], PORT = [22, 150], DEEP = [388, 96], KRAK = [546, 97];
  /* a leg of the course: from the lower rim of one island to the lower rim of the next, bowed a little, so the dots lie on open water in front of the prizes */
  function leg(i) { var a = i === 0 ? [PORT[0] + 10, PORT[1] + 12] : [ISL[i - 1][0], ISL[i - 1][1] + 16], b = [ISL[i][0], ISL[i][1] + 16]; return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 12], b]; }
  function bez(L, u) { var v = 1 - u; return [v * v * L[0][0] + 2 * v * u * L[1][0] + u * u * L[2][0], v * v * L[0][1] + 2 * v * u * L[1][1] + u * u * L[2][1]]; }
  function island(rx, ry, seed) { return K.sprite(rx * 2 + 6, ry * 2 + 8, function (x, y) { var dx = x - rx - 3, dy = y - ry - 3, a = Math.atan2(dy, dx), wob = 1 + 0.07 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 9 + seed * 2), d = Math.sqrt(dx * dx / (rx * rx) + dy * dy / (ry * ry)) / wob;
      if (d > 1) { var d2 = Math.sqrt(dx * dx / (rx * rx) + (dy - 3) * (dy - 3) / (ry * ry)) / wob; return d2 <= 1 ? '#B89858' : null; }
      var gdx = dx, gdy = dy + 2, gd = Math.sqrt(gdx * gdx / ((rx - 7) * (rx - 7)) + gdy * gdy / ((ry - 4) * (ry - 4))) / wob; if (gd <= 1) return gdy > (ry - 4) * 0.35 ? '#3E9A3A' : gd < 0.55 && gdy < 0 ? '#8CE05A' : '#62C046'; return dy > ry * 0.4 ? '#DCC07A' : '#F6E6A6'; }, '#3A2A1A'); }

  function bake() {
    bg = K.cv(640, 292); var g = bg.getContext('2d'), x, y, i;
    /* the captain's table: dark planks */
    for (y = 0; y < 292; y += 2) { g.fillStyle = (Math.floor(y / 24) % 2) ? '#3A2214' : '#34200F'; g.fillRect(0, y, 640, 2); } g.fillStyle = '#1E1108'; for (y = 22; y < 292; y += 24) g.fillRect(0, y, 640, 2); for (i = 0; i < 14; i++) g.fillRect(40 + i * 97 % 640, Math.floor(i * 5 % 12) * 24, 2, 22);
    g.fillStyle = '#4A2C18'; for (i = 0; i < 60; i++) g.fillRect(Math.floor(K.hash(i, 1) * 320) * 2, Math.floor(K.hash(i, 2) * 146) * 2, 6 + Math.floor(K.hash(i, 3) * 8) * 2, 2);
    /* the chart: parchment with a nibbled edge, an inked border, a coloured sea */
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(12, 10, 624, 242);
    g.fillStyle = INK; g.fillRect(6, 2, 628, 246); g.fillStyle = '#EBD7A4'; g.fillRect(8, 4, 624, 242);
    g.fillStyle = INK; for (i = 0; i < 40; i++) { var e = Math.floor(K.hash(i, 9) * 4), p = Math.floor(K.hash(i, 10) * 300) * 2; if (e === 0) g.fillRect(p, 2, 6, 4); else if (e === 1) g.fillRect(p, 244, 6, 4); else if (e === 2) g.fillRect(6, p % 240, 4, 6); else g.fillRect(630, p % 240, 4, 6); }
    g.fillStyle = '#D9C088'; g.fillRect(8, 242, 624, 4); g.fillRect(628, 4, 4, 242);
    g.fillStyle = '#8A5A2A'; g.fillRect(14, 10, 612, 230); g.fillStyle = '#EBD7A4'; g.fillRect(16, 12, 608, 226); g.fillStyle = '#8A5A2A'; g.fillRect(18, 14, 604, 222);
    /* the sea in three flat tones: far, open, and a darker deep toward the Kraken's corner */
    g.fillStyle = '#7FD0C4'; g.fillRect(20, 16, 600, 218);
    g.fillStyle = '#62BDB8'; for (y = 16; y < 234; y += 2) for (x = 20; x < 620; x += 2) { var dd = Math.sqrt((x - 620) * (x - 620) + (y - 16) * (y - 16) * 2.2); if (dd < 250 + 10 * Math.sin(x / 13) + 8 * Math.sin(y / 7)) g.fillRect(x, y, 2, 2); }
    g.fillStyle = '#3E93A4'; for (y = 16; y < 234; y += 2) for (x = 20; x < 620; x += 2) { dd = Math.sqrt((x - 620) * (x - 620) + (y - 16) * (y - 16) * 2.2); if (dd < 168 + 8 * Math.sin(x / 11) + 8 * Math.sin(y / 9)) g.fillRect(x, y, 2, 2); }
    g.fillStyle = '#2A6E8A'; for (y = 16; y < 234; y += 2) for (x = 20; x < 620; x += 2) { dd = Math.sqrt((x - 620) * (x - 620) + (y - 16) * (y - 16) * 2.2); if (dd < 96 + 6 * Math.sin(x / 9) + 6 * Math.sin(y / 5)) g.fillRect(x, y, 2, 2); }
    /* wave marks */
    for (i = 0; i < 90; i++) { x = 24 + Math.floor(K.hash(i, 21) * 292) * 2; y = 22 + Math.floor(K.hash(i, 22) * 104) * 2; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x, y, 6, 2); g.fillRect(x + 6, y - 2, 4, 2); }
    /* shallows round every island, then the islands */
    ISL.forEach(function (p, j) { var chest = j % 2 === 0, rx = chest ? (j === 6 ? 50 : 46) : 30, ry = chest ? 15 : 12; g.fillStyle = '#B6EEDC'; for (y = -ry - 8; y <= ry + 10; y += 2) { var hw = Math.round((rx + 9) * Math.sqrt(Math.max(0, 1 - y * y / ((ry + 9) * (ry + 9)))) / 2) * 2; g.fillRect(p[0] - hw, p[1] + y, hw * 2, 2); } });
    ISL.forEach(function (p, j) { var chest = j % 2 === 0, rx = chest ? (j === 6 ? 50 : 46) : 30, ry = chest ? 15 : 12, s = island(rx, ry, j * 1.7); g.drawImage(s, p[0] - rx - 3, p[1] - ry - 3); });
    /* the home port on the left edge: a jetty */
    g.fillStyle = INK; g.fillRect(18, 144, 22, 10); g.fillStyle = '#A8642E'; g.fillRect(20, 146, 18, 6); g.fillStyle = '#6A3A1A'; g.fillRect(24, 146, 2, 6); g.fillRect(32, 146, 2, 6);
    /* our ship as a piece on the chart */
    boat = K.sprite(46, 44, function (x, y) { if (y >= 31 && y <= 40) { var ins = (y - 31) * 1.3; if (x >= 3 + ins && x <= 43 - ins * 0.6) return y === 31 ? '#F4C46A' : y === 32 ? '#B8762E' : y > 37 ? '#5E2C12' : (y === 35 ? '#FFC440' : '#9A5226'); return null; }
      if (x >= 21 && x <= 23 && y >= 3 && y < 31) return '#6A3A1A'; if (y >= 7 && y <= 27 && x >= 25 && x <= 25 + (y - 7) * 0.85) return (y >= 14 && y <= 17) ? '#FF4A5A' : (x <= 26 ? '#D8CCB0' : '#FFFFFF'); if (y >= 10 && y <= 27 && x <= 19 && x >= 19 - (y - 10) * 0.75) return x >= 18 ? '#D8CCB0' : '#F4E6C8'; if (y >= 1 && y <= 5 && x >= 24 && x <= 31 - (y > 3 ? 2 : 0)) return '#FF4A5A'; return null; });
    flag = K.sprite(16, 26, function (x, y) { if (x >= 2 && x <= 3 && y >= 1) return '#6A3A1A'; if (x >= 4 && x <= 14 && y >= 1 && y <= 10) { var t = (x - 6 === y - 5 && x >= 6 && x <= 8) || (x + y === 16 && x >= 8 && x <= 12) || (x - 6 === y - 4 && x >= 6 && x <= 8) || (x + y === 15 && x >= 8 && x <= 12); return t ? '#FFFFFF' : y > 8 ? '#1E8A6A' : '#2EC090'; } return null; });
  }

  function dots(g, i, t, mode, upto) { var L = leg(i), n = 8; for (var k = 1; k < n; k++) { var u = k / n, p = bez(L, u), col = mode === 'done' || (upto !== undefined && u <= upto) ? ['#FFC440', '#8A4A08'] : mode === 'now' ? ((Math.floor(t / 180) + k) % 3 === 0 ? ['#FFFFFF', '#C8382E'] : ['#FF5A4A', '#7A1612']) : ['#C8382E', '#6A1A14'];
      var X = Math.round(p[0] / 2) * 2, Y = Math.round(p[1] / 2) * 2; g.fillStyle = col[1]; g.fillRect(X - 3, Y - 3, 8, 8); g.fillStyle = col[0]; g.fillRect(X - 2, Y - 2, 6, 6);  } }

  var el = {};
  function build() { K.clearUI(); var ui = K.ui, r = K.today(), n = K.tomorrow(), c = S.claimed, show = c ? n : r; K.luckPos = { x: 150, y: 20 };
    K.txt(ui, 'DAY ' + S.day, { x: 52, y: 40, size: 76, col: '#FFE08A', st: 8 });
    K.sticker(ui, c ? 'CLAIMED!' : (S.streak > 0 ? 'STREAK ' + S.streak + '!' : 'FIRST DAY!'), { x: 256, y: 52, size: 30, rot: -5, bg: c ? '#5CE06A' : '#FF4A8A', col: c ? '#06280E' : '#FFFFFF' });
    var nm = K.txt(ui, (c ? 'NEXT: ' : '') + show.name + (c ? '' : '!'), { x: 52, y: 116, size: 50, col: show.col, st: 7 });
    K.getLine(ui, show, { x: 60 + nm.offsetWidth, y: 126, size: 34, long: true });
    if (c) el.btn = K.button(ui, { x: 36, y: 498, w: 400, h: 80, label: 'BACK IN ' + K.back(), look: 'dull', size: 42 });
    else el.btn = K.button(ui, { x: 36, y: 492, w: 400, h: 88, label: 'SET SAIL!', look: 'lime', go: true, size: 56, icon: null, onClick: K.claim });
    el.btn.id = 'claim';
    var tot = S.total + (c ? 1 : 0); K.txt(ui, 'DAY ' + (S.total + 1) + ' OF 30', { x: 470, y: 500, size: 28, col: '#FFE08A' });
    ISL.forEach(function (p, i) { var now = i + 1 === S.day && !c, nxt = c ? i === S.day % 7 : false; if (now || nxt) K.sticker(ui, now ? 'TODAY' : 'TOMORROW', { x: p[0] * 2 - (now ? 44 : 62), y: p[1] * 2 + 40, size: 24, rot: -3, bg: now ? '#8CF03A' : '#FFE23C', col: '#16240A' }); else K.txt(ui, 'DAY ' + (i + 1), { x: p[0] * 2, y: p[1] * 2 + 42, size: 22, align: 'c', col: i + 1 < S.day || (c && i + 1 === S.day) ? '#D8DCC8' : '#FFFFFF', st: 4 }); });
    if (!c && S.day < 7) { var tp = ISL[S.day]; K.sticker(ui, 'TOMORROW', { x: tp[0] * 2 - 62, y: tp[1] * 2 + 40, size: 24, rot: 3, bg: '#FFE23C', col: '#2A1404' }); }
    K.sticker(ui, 'DAY 30', { x: 1150, y: 30, size: 24, rot: 5, bg: '#F06AC0', col: '#2A0624' }); if (tot < 15) K.sticker(ui, 'DAY 15', { x: 700, y: 30, size: 24, rot: -4, bg: '#3CE0C4', col: '#04282A' });
  }

  function draw(g, t, tc) {
    var r = S.phase === 'claim' ? S.r : K.today(), c = S.claimed, tier = r.tier, i, di = S.day - 1, tA = 380, sail = 950 + 210 * tier, tArr = tA + sail, tF = tArr + 520 + tier * 60, week0 = S.total - di;
    g.drawImage(bg, 0, 0);
    /* the month's far prizes in the deep corner */
    var tot = S.total + (c ? 1 : 0); if (tot < 15) K.prize(g, { chest: 'deepsea' }, DEEP[0], DEEP[1], { dim: ['#2A6E8A', 0.2] });
    K.glow(g, KRAK[0], KRAK[1] - 36, 92, 48, '240,106,192', Math.floor(t / 500) % 2 ? 0.1 : 0.07, 4); K.prize(g, { chest: 'kraken' }, KRAK[0], KRAK[1] + Math.round(Math.sin(t / 900)), {}); K.orbit(g, KRAK[0], KRAK[1] - 40, 74, 34, t * 0.6, 5, '#F06AC0');
    /* the course */
    var su = tc >= tA ? K.cl((tc - tA) / sail) : 0, se = K.ease(su);
    for (i = 0; i < 7; i++) { var mode = i < di || (c && i === di) ? 'done' : i === di ? 'now' : (c && i === di + 1) ? 'now' : 'later'; dots(g, i, t, mode, i === di && tc >= 0 ? se : undefined); }
    /* a dotted line on from the week prize to the deep corner */
    for (i = 1; i < 6; i++) { var px = 566 + (KRAK[0] + 40 - 566) * i / 6, py = 120 - 4 * i; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(px / 2) * 2, Math.round(py / 2) * 2, 4, 4); }
    /* the prizes stand on their islands, back row first */
    var order = [1, 3, 5, 0, 2, 4, 6], hop = 0, gap = 0, lifted = tc >= tF;
    if (tc >= tArr && tc < tF) { var hu = (tc - tArr) / (tF - tArr); hop = Math.round(Math.abs(Math.sin(hu * 3.1416 * (2 + (tier > 2 ? 1 : 0)))) * (8 + tier * 2)); gap = 1 + Math.floor(hu * 2); }
    order.forEach(function (j) { var p = ISL[j], d = K.reward(j, week0 + j), done = j < di || (c && j === di), now = j === di && !c, fy = p[1] - 2;
      if (now) { if (lifted) return; K.glow(g, p[0], fy - K.prizeH(d) / 2, K.prizeW(d) * 0.95, K.prizeH(d) * 0.9, '255,250,190', 0.12, 4); if (tc < 0) K.ring(g, p[0], p[1] + 4, (d.chest ? 50 : 34) + (Math.floor(t / 260) % 3) * 4, Math.floor(t / 260) % 3 === 0 ? '#FFFFFF' : '#C8FF5A', 2);
        K.prize(g, d, p[0], fy - hop + (tc < 0 ? Math.round(Math.sin(t / 500) * 1.4) - 1 : 0), { gap: gap, gapCol: d.col, glow: tc < 0 && Math.floor(t / 400) % 2 ? '#FFFFFF' : (tc >= tArr ? '#FFFFFF' : null) }); K.orbit(g, p[0], fy - K.prizeH(d) / 2, K.prizeW(d) * 0.7, K.prizeH(d) * 0.55, t, 6, d.col); }
      else if (done) { K.prize(g, d, p[0], fy, { open: true, dim: ['#4A5A6A', 0.45] }); g.drawImage(flag, p[0] + (d.chest ? 30 : 16), fy - 30); }
      else { K.prize(g, d, p[0], fy, j === 6 ? {} : { dim: ['#62BDB8', (c ? j === (di + 1) % 7 : j === di + 1) ? 0.08 : 0.3] }); if (j === 6) K.orbit(g, p[0], fy - 40, 50, 34, t * 0.7, 4, d.col); } });
    /* our ship: parked at the last island we claimed, sailing the leg during the film */
    var bp; if (tc >= 0) { bp = bez(leg(di), se); if (tc < tA) bp[1] -= Math.round(Math.abs(Math.sin(tc / tA * 6.283)) * 4); } else if (c) bp = bez(leg(di), 1); else bp = bez(leg(di), 0.06);
    if (tc >= tA && tc < tArr + 300) { g.fillStyle = '#FFFFFF'; for (i = 1; i < 7; i++) { var wu = se - i * 0.035; if (wu <= 0) continue; var wp = bez(leg(di), wu); g.fillRect(Math.round(wp[0] / 2) * 2 - (i % 2) * 4, Math.round(wp[1] / 2) * 2 + 6, i < 3 ? 4 : 2, 2); } }
    var bob = Math.floor(t / 420) % 2; g.fillStyle = '#FFFFFF'; g.fillRect(Math.round(bp[0]) - 26, Math.round(bp[1]) + 2, 12, 2); g.fillRect(Math.round(bp[0]) + 12, Math.round(bp[1]) + 2, 14, 2); g.fillRect(Math.round(bp[0]) - 18, Math.round(bp[1]) + 5, 34, 2); g.drawImage(boat, Math.round(bp[0]) - 23, Math.round(bp[1]) - 38 + bob);
    /* the island answers: rings in the prize's colour, more for a bigger prize */
    if (tc >= tArr && tc < tArr + 900) { for (i = 0; i <= 1 + tier; i++) { var rs = tc - tArr - i * 110; if (rs > 0 && rs < 520) K.ring(g, ISL[di][0], ISL[di][1] + 2, 20 + rs * 0.16, i % 2 ? '#FFFFFF' : r.col, 4); }
      var sh = Math.round((1 + tier * 0.8) * Math.exp(-(tc - tArr) / 180)); K.cvEl.style.transform = sh ? 'translate(' + ((Math.floor(tc / 40) % 2 ? 1 : -1) * sh * 2) + 'px,0)' : ''; }
    /* the month on the table's edge: 30 pips, the two far prizes marked in their colours */
    for (i = 0; i < 30; i++) { var X = 236 + i * 13, done2 = i < tot, now2 = i === tot && !c; g.fillStyle = INK; g.fillRect(X, 266, 12, 16); g.fillStyle = done2 ? '#FFC440' : now2 ? (Math.floor(t / 400) % 2 ? '#C8FF5A' : '#4CCB18') : i === 14 ? '#1E8A80' : i === 29 ? '#A83A86' : '#4A3424'; g.fillRect(X + 2, 268, 8, 12); if (done2) { g.fillStyle = '#FFF0A8'; g.fillRect(X + 2, 268, 8, 2); } if (i === 14 || i === 29) { g.fillStyle = i === 14 ? '#3CE0C4' : '#F06AC0'; g.fillRect(X + 2, 262, 8, 4); g.fillRect(X + 4, 258, 4, 4); } }
    if (tc >= 0) K.finale(g, t, tc, { t0: tF, from: { x: ISL[di][0], y: ISL[di][1] - 2, k: 1 } });
  }
  K.boot(function () { bake(); K.run(build, draw); });
})();
