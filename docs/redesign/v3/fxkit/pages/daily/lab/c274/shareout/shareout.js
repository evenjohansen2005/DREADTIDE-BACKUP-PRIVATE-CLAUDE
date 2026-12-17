/* DAILY concept 274-C: THE SHARE-OUT. The lesson of the shop he showed (docs/briefs/BUY-BUTTONS.md) turned on the daily: every day is a loud candy card in its prize's
   own two colours, today's is the big one with the real chest breaking out of its frame, twinkling specks, a shine sweep, orbiting sparkles, stickers slapped on the
   corners and ONE fat lime CLAIM! pill. On the tap the card shakes, the chest hops with light cracking under its lid, leaps out, and the whole hold floods with the
   card's colours for the shared pay-off. LAB ONLY. Art canvas 640 x 292 at 2x. */
(function () {
  'use strict';
  var K = window.K274, S = K.S, INK = K.INK, bg = null;
  var HERO = { x: 16, y: 44, w: 302, h: 158, px: 246, py: 170 }, COLS = [344, 439, 534], ROWS = [44, 126], CW = 90, CHH = 76, RIB = { x: 16, y: 212, w: 608, h: 76 };

  function bake() { bg = K.cv(640, 292); var g = bg.getContext('2d'), y, i;
    /* below deck: navy planks, seams, nail heads, a rope along the beam, two lanterns */
    for (y = 0; y < 292; y += 2) { g.fillStyle = (Math.floor(y / 26) % 2) ? '#18224C' : '#141C42'; g.fillRect(0, y, 640, 2); } g.fillStyle = '#0A1030'; for (y = 24; y < 292; y += 26) g.fillRect(0, y, 640, 2);
    for (i = 0; i < 16; i++) { var x = (i * 131 + 40) % 640, r = (i * 5) % 11; g.fillStyle = '#0A1030'; g.fillRect(x, r * 26, 2, 24); g.fillStyle = '#2A3870'; g.fillRect(x + 6, r * 26 + 10, 2, 2); g.fillRect(x - 6, r * 26 + 10, 2, 2); }
    g.fillStyle = '#1E2A5C'; for (i = 0; i < 70; i++) g.fillRect(Math.floor(K.hash(i, 1) * 320) * 2, Math.floor(K.hash(i, 2) * 146) * 2, 6 + Math.floor(K.hash(i, 3) * 10) * 2, 2);
    g.fillStyle = INK; g.fillRect(0, 0, 640, 8); for (i = 0; i < 640; i += 8) { g.fillStyle = (i / 8) % 2 ? '#E8B45A' : '#B8762E'; g.fillRect(i, 2, 8, 4); }
  }
  function lantern(g, x, t) { var f = Math.floor(t / 300) % 2; K.glow(g, x, 30, 80 + f * 4, 50 + f * 2, '255,196,90', 0.06, 5); g.fillStyle = INK; g.fillRect(x - 1, 6, 2, 10); g.fillRect(x - 7, 14, 14, 20); g.fillStyle = '#FFC440'; g.fillRect(x - 6, 15, 12, 3); g.fillRect(x - 6, 30, 12, 3); g.fillStyle = f ? '#FFF6B0' : '#FFE46A'; g.fillRect(x - 5, 18, 10, 12); g.fillStyle = '#FF9A2A'; g.fillRect(x - 2, 22 + f, 4, 8 - f); }

  var el = {};
  function heroDay() { return S.claimed ? S.day % 7 : S.day - 1; }
  function build() { K.clearUI(); var ui = K.ui, c = S.claimed, r = c ? K.tomorrow() : K.today(), week0 = S.total - (S.day - 1), hi = heroDay(); K.luckPos = { x: 320, y: -30 };
    K.txt(ui, c ? 'COME BACK TOMORROW!' : "TODAY'S SHARE!", { x: 40, y: 22, size: 52, col: '#FFFFFF', st: 8 });
    K.sticker(ui, c ? 'DAY ' + S.day + ' CLAIMED!' : (S.streak > 0 ? 'STREAK ' + S.streak + '!' : 'FIRST DAY!'), { x: c ? 560 : 372, y: c ? 10 : 16, size: c ? 24 : 28, rot: -4, bg: c ? '#5CE06A' : '#FF4A8A', col: c ? '#06280E' : '#FFFFFF' });
    /* the hero card's words */
    K.sticker(ui, c ? 'TOMORROW' : 'DAY ' + r.day, { x: 22, y: 76, size: 30, rot: -5, bg: '#FFE23C' });
    var l1 = r.chest ? K.CH[r.chest].s : 'LUCK', l2 = r.chest ? 'CHEST!' : 'x' + r.luck + '!';
    K.txt(ui, l1, { x: 52, y: 118, size: l1.length > 7 ? 58 : 70, st: 9, sh: 5 }); K.txt(ui, l2, { x: 52, y: 178, size: 70, st: 9, sh: 5 });
    K.getLine(ui, r, { x: 54, y: 252, size: 30, long: true });
    if (c) el.btn = K.button(ui, { x: 44, y: 298, w: 330, h: 88, label: K.back(), look: 'dull', size: 50 });
    else { el.btn = K.button(ui, { x: 44, y: 294, w: 276, h: 100, label: 'CLAIM!', look: 'lime', go: true, size: 64, onClick: K.claim }); K.sticker(ui, 'FREE!', { x: 262, y: 284, size: 26, rot: 9, bg: '#FF4A8A', col: '#FFFFFF' }); }
    el.btn.id = 'claim';
    if (r.floor) K.sticker(ui, r.floor[0] + ' OR BETTER', { x: 404, y: 352, size: 22, rot: -3, bg: '#B060FF', col: '#FFFFFF' }); else if (r.luck) K.sticker(ui, 'NEXT ' + K.LUCKN + ' CHESTS', { x: 414, y: 352, size: 22, rot: -3, bg: '#B060FF', col: '#FFFFFF' });
    /* the other six days: a sticker each */
    var slot = 0; for (var i = 0; i < 7; i++) { if (i === hi) continue; var d = K.reward(i, week0 + i), x = COLS[slot % 3] * 2, y = ROWS[slot < 3 ? 0 : 1] * 2, done = i < S.day - 1 || (c && i === S.day - 1), tom = !c && i === S.day % 7 && S.day < 7; slot++;
      K.sticker(ui, tom ? 'TOMORROW' : i === 6 ? 'WEEK PRIZE!' : 'DAY ' + (i + 1), { x: x - 6, y: y - 8, size: 22, rot: tom ? -5 : i === 6 ? -4 : -3, bg: done ? '#7C8AB8' : tom ? '#FFE23C' : i === 6 ? '#FF4A8A' : '#FFFFFF', col: i === 6 && !done ? '#FFFFFF' : '#1A1430' });
      if (d.luck) K.txt(ui, 'x' + d.luck, { x: x + CW, y: y + 112, size: 30, align: 'c', col: done ? '#AEB8E0' : '#FFFFFF' }); }
    /* the month ribbon */
    K.txt(ui, 'DAY ' + (S.total + 1) + ' OF 30', { x: 44, y: 440, size: 34, col: '#FFE08A' }); K.txt(ui, 'MISS A DAY: YOUR STREAK IS SAVED ONCE', { x: 46, y: 540, size: 22, col: '#BFC8F0', st: 4 });
    var tot = S.total + (c ? 1 : 0); if (tot < 15) K.sticker(ui, 'DAY 15', { x: 790, y: 424, size: 24, rot: -5, bg: '#3CE0C4', col: '#04282A' }); K.sticker(ui, 'DAY 30', { x: 1146, y: 416, size: 24, rot: 5, bg: '#F06AC0', col: '#2A0624' });
  }

  function draw(g, t, tc) { var c = S.claimed, r = S.phase === 'claim' ? S.r : (c ? K.tomorrow() : K.today()), tier = r.tier, week0 = S.total - (S.day - 1), hi = heroDay(), i;
    var tA = 620 + 150 * tier, jx = 0, jy = 0, hop = 0, gap = 0, sq = 0, lifted = false;
    if (tc >= 0) { if (tc < tA) { var a = tc / tA, amp = 1 + Math.round(a * (1 + tier * 0.7)); jx = (Math.floor(tc / 40) % 2 ? 1 : -1) * amp; jy = (Math.floor(tc / 55) % 2 ? 1 : -1) * (amp > 1 ? 1 : 0); var nh = 2 + (tier > 1 ? 1 : 0) + (tier > 3 ? 1 : 0), ph = (a * nh) % 1; hop = Math.round(Math.sin(ph * 3.1416) * (6 + a * (8 + tier * 3))); sq = ph < 0.12 ? 0.1 : 0; gap = 1 + Math.floor(a * (2 + tier * 0.5)); } else lifted = true; }
    g.drawImage(bg, 0, 0); lantern(g, 420, t); lantern(g, 610, t + 150);
    /* the month ribbon: 30 pips and the two far prizes breaking out of it */
    K.card(g, RIB.x, RIB.y, RIB.w, RIB.h, '#2A3A8A', '#141A4A'); K.specks(g, RIB.x, RIB.y, RIB.w, RIB.h, t, 5, 14);
    var tot = S.total + (c ? 1 : 0); for (i = 0; i < 30; i++) { var X = 30 + i * 11, done2 = i < tot, now2 = i === tot && !c; g.fillStyle = INK; g.fillRect(X, 248, 10, 16); g.fillStyle = done2 ? '#FFC440' : now2 ? (Math.floor(t / 400) % 2 ? '#C8FF5A' : '#4CCB18') : i === 14 ? '#1E8A80' : i === 29 ? '#A83A86' : '#0C1234'; g.fillRect(X + 2, 250, 6, 12); if (done2) { g.fillStyle = '#FFF0A8'; g.fillRect(X + 2, 250, 6, 2); } if (i === 14 || i === 29) { g.fillStyle = i === 14 ? '#3CE0C4' : '#F06AC0'; g.fillRect(X + 2, 242, 6, 4); } }
    if (tot < 15) K.prize(g, { chest: 'deepsea' }, 424, 284, {}); K.glow(g, 544, 250, 90, 44, '240,106,192', 0.08, 4); K.prize(g, { chest: 'kraken' }, 544, 285 + Math.round(Math.sin(t / 900)), {}); K.orbit(g, 544, 246, 72, 32, t * 0.6, 5, '#F06AC0');
    /* the six small cards */
    var slot = 0; for (i = 0; i < 7; i++) { if (i === hi) continue; var d = K.reward(i, week0 + i), x = COLS[slot % 3], y = ROWS[slot < 3 ? 0 : 1], done = i < S.day - 1 || (c && i === S.day - 1), tom = !c && i === S.day % 7 && S.day < 7; slot++;
      K.card(g, x, y, CW, CHH, d.grad[0], d.grad[1], { dull: done, rim: tom ? '#FFE23C' : i === 6 && !done ? '#FFE9A0' : null }); if (!done) K.specks(g, x, y, CW, CHH, t, 40 + i, 7); if (i === 6 && !done) K.shine(g, x, y, CW, CHH, t + 1700, 3600);
      var py = y + CHH - 6 + (d.luck ? -12 : 0); if (done) { K.prize(g, d, x + CW / 2, py, { open: true, dim: ['#26304E', 0.4] }); g.drawImage(K.TICK, x + CW - 22, y + CHH - 20, 15, 13); } else { K.prize(g, d, x + CW / 2, py + (tom || i === 6 ? Math.round(Math.sin(t / 600 + i)) : 0), {}); if (i === 6) K.orbit(g, x + CW / 2, py - 40, 44, 30, t * 0.8, 4, '#FFF6B0'); } }
    /* THE HERO CARD: the prize's own two colours, specks, the shine sweep, and the prize bigger than its frame */
    var H = HERO; K.card(g, H.x + jx, H.y + jy, H.w, H.h, r.grad[0], r.grad[1]); K.specks(g, H.x + jx, H.y + jy, H.w, H.h, t, 11, 34); if (tc < 0) K.shine(g, H.x, H.y, H.w, H.h, t, 3400);
    if (!lifted) { var py2 = H.py - hop + (tc < 0 ? Math.round(Math.sin(t / 520) * 2) : 0), ph2 = K.prizeH(r), pw = K.prizeW(r);
      g.fillStyle = 'rgba(20,10,30,.32)'; var sw = Math.round((pw * 2 - hop * 2) * 0.46 / 2) * 2; g.fillRect(H.px - sw + jx, H.py + 2 + jy, sw * 2, 6); g.fillRect(H.px - sw + 8 + jx, H.py + 8 + jy, sw * 2 - 16, 4);
      K.glow(g, H.px, py2 - ph2, pw * 1.25, ph2 * 1.2, '255,255,255', 0.09, 4);
      K.prize(g, r, H.px + jx, py2 + jy, { k: 2, gap: gap, gapCol: '#FFFFFF', sy: 1 - sq, sx: 1 + sq, dim: null });
      if (!c) K.orbit(g, H.px, py2 - ph2, pw * 1.22, ph2 * 0.95, t, 8, '#FFF6B0');
      if (tc >= 0) { /* light and specks burst out from under the lid as it hops */ for (i = 0; i < 10 + tier * 6; i++) { var born = K.hash(i, 61) * tA, age = tc - born; if (age < 0 || age > 600) continue; var vx = (K.hash(i, 62) - 0.5) * 0.3, vy = -0.1 - K.hash(i, 63) * 0.2; K.star(g, H.px + vx * age, py2 - ph2 * 1.2 + vy * age + 0.0003 * age * age, age < 300 ? 2 : 1, i % 2 ? '#FFFFFF' : '#FFF6B0'); } } }
    if (tc >= 0) K.finale(g, t, tc, { t0: tA, from: { x: H.px, y: H.py, k: 2 }, flood: true });
  }
  K.boot(function () { bake(); K.run(build, draw); });
})();
