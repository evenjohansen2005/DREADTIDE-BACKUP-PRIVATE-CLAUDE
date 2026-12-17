/* the four concept stills that are not playable slices (c=1 broadside, c=3 sea king, c=5 ink chart, c=6 powder reels). Stills only. */
(function () {
  'use strict';
  var W = window.W, P = window.PEOPLE, SC = window.SCENE, D = P.defs, PO = P.POSE, c = +(location.search.match(/c=(\d)/) || [0, 1])[1];
  function fig(g, d, p, x, y, flip, sc, o) { o = o || {}; o.flip = flip; o.sc = sc || 1; P.fig(g, D[d], PO[p], x, y, o); }
  function boom(g, x, y, r) { W.disc(g, x, y, r, '#fff'); for (var i = 0; i < 8; i++) { var a = i * .785 + .3; W.pline(g, x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), x + Math.cos(a) * (r * 2.6), y + Math.sin(a) * (r * 2.6), 2, '#fff'); } W.ring(g, x, y, r * 2, 1, '#fff'); }
  function smoke(g, x, y, n, dx) { for (var i = 0; i < n; i++) W.disc(g, x + i * dx + (i * 7) % 5, y - (i * 5) % 7, 3 + (i * 3) % 4, i % 2 ? '#e9e6da' : '#c9c6bd'); }
  function hull(g, x, w, flip, c1, c2, c3, holes) {   /* a ship cut open: top deck, gun deck, hold */
    W.rect(g, x, 92, w, 70, c1); W.rect(g, x, 92, w, 3, c3); W.rect(g, x + 3, 96, w - 6, 26, '#3a2a22'); W.rect(g, x + 3, 126, w - 6, 24, '#2b1f1a'); W.rect(g, x, 122, w, 4, c2); W.rect(g, x, 150, w, 12, c2);
    for (var i = 0; i < 6; i++) W.rect(g, x + 8 + i * (w - 16) / 5, 96, 2, 26, c2);
    var mx = x + w / 2; W.rect(g, mx - 2, 8, 5, 84, c2); W.rect(g, mx - 34, 18, 70, 3, c2); W.rect(g, mx - 32, 21, 66, 40, flip ? '#e9e6da' : '#efdcae'); W.rect(g, mx - 32, 58, 66, 3, flip ? '#c9c6bd' : '#d9c08a'); for (i = 0; i < 3; i++) W.rect(g, mx - 32, 30 + i * 10, 66, 1, flip ? '#c9c6bd' : '#d9c08a');
    if (flip) { W.rect(g, mx - 10, 30, 22, 4, '#2f5fa8'); W.rect(g, mx - 1, 26, 4, 26, '#2f5fa8'); } else { W.disc(g, mx, 38, 8, '#14101f'); W.rect(g, mx - 4, 36, 3, 3, '#efdcae'); W.rect(g, mx + 2, 36, 3, 3, '#efdcae'); W.rect(g, mx - 3, 43, 7, 2, '#efdcae'); }
    (holes || []).forEach(function (h) { W.disc(g, x + h[0], h[1], h[2], '#14101f'); W.rect(g, x + h[0] - h[2] - 2, h[1] - 1, 3, 2, c3); W.rect(g, x + h[0] + h[2], h[1] + 2, 3, 2, c3); });
  }
  function cannon(g, x, y, flip) { var s = flip ? -1 : 1; W.rect(g, x - 6, y - 4, 12, 4, '#3a2a22'); W.rect(g, x - 5 * s - (flip ? 14 : 0), y - 10, 20, 6, '#22202e'); W.rect(g, x - 5 * s - (flip ? 14 : 0), y - 10, 20, 2, '#5d6676'); W.disc(g, x - 3, y - 1, 2, '#6b4426'); W.disc(g, x + 4, y - 1, 2, '#6b4426'); }
  var R = {};
  R[1] = function (g) {      /* BROADSIDE AND BOARD */
    SC.sky(g, 3, ['#58b4e6', '#8fd0f0', '#c8ecf6', '#f4fbff']); SC.gulls(g, 2, 3, 0);
    hull(g, -14, 140, false, '#8a5a34', '#5a3b22', '#b88150', [[120, 136, 4]]); hull(g, 196, 140, true, '#4a5a78', '#2d3a55', '#7f9ce0', [[14, 108, 6], [30, 138, 5], [8, 134, 3]]);
    SC.sea(g, 3, 158, 22, '#2a78c0', '#4a98da', '#bfe6fa');
    fig(g, 'captain', 'cheer', 30, 92, false, 1); fig(g, 'swordsman', 'run1', 96, 92, false, 1); fig(g, 'cook', 'crouch', 40, 122, false, 1); fig(g, 'sniper', 'shoot', 84, 122, false, 1);
    cannon(g, 60, 122, false); cannon(g, 108, 122, false); cannon(g, 52, 150, false); cannon(g, 100, 150, false);
    fig(g, 'grunt', 'hurt', 232, 122, true, 1); fig(g, 'grunt', 'ready', 268, 92, true, 1); fig(g, 'brute', 'windup', 296, 92, true, 1); fig(g, 'grunt', 'crouch', 290, 122, true, 1); cannon(g, 214, 122, true); cannon(g, 250, 150, true);
    boom(g, 128, 114, 5); smoke(g, 130, 112, 6, 5); W.disc(g, 176, 108, 3, '#14101f'); W.rect(g, 150, 107, 22, 1, '#fff'); W.rect(g, 156, 109, 14, 1, '#fff');
    boom(g, 208, 110, 7); W.burst(208, 110, 30, { s0: 10, s1: 40, cols: ['#4a5a78', '#7f9ce0', '#2d3a55'], sz: 2 }); W.parts.forEach(function (p) { p.x += p.vx * .5; p.y += p.vy * .5; }); W.parts_draw(g); W.parts.length = 0;
    W.disc(g, 164, 134, 3, '#14101f'); W.rect(g, 170, 133, 18, 1, '#fff'); smoke(g, 190, 140, 3, 4);
    W.pline(g, 104, 78, 196, 92, 1, '#efdcae'); W.pline(g, 60, 60, 198, 90, 1, '#efdcae'); W.rect(g, 194, 90, 4, 3, '#aab4c4'); fig(g, 'swordsman', 'jump', 150, 96, false, 1);
    for (var i = 0; i < 10; i++) { W.rect(g, 8 + i * 11, 166, 9, 6, '#14101f'); W.rect(g, 9 + i * 11, 167, 7, 4, i < 8 ? '#ff9a2e' : '#3a2a22'); W.rect(g, 204 + i * 11, 166, 9, 6, '#14101f'); W.rect(g, 205 + i * 11, 167, 7, 4, i < 4 ? '#e0563a' : '#3a2a22'); }
    W.txt('BROADSIDE!', 160, 34, 72, '#fff', { edgeCol: '#a8341f' }); W.txt('1,240', 214, 84, 48, '#fff', {}); W.txt('BOARD IN 2', 160, 54, 32, '#ffc874', {});
  };
  R[3] = function (g) {      /* THE SEA KING IS THE STAGE */
    W.rect(g, 0, 0, 320, 180, '#1b2350'); W.rect(g, 0, 0, 320, 46, '#2a2348'); W.rect(g, 0, 46, 320, 20, '#4a3566'); for (var i = 0; i < 5; i++) SC.cloud(g, i * 70 - 10, 14 + (i % 2) * 14, 50, '#3a2d58');
    for (i = 0; i < 30; i++) W.rect(g, (i * 53) % 320, (i * 37) % 180, 1, 5, '#5a4a8a');
    SC.sea(g, 2, 150, 30, '#1b2350', '#2a3570', '#5a4a8a');
    /* the body: one great arc across the whole screen, the back is the floor */
    for (i = 0; i < 150; i++) { var x = -20 + i * 1.75, y = 150 - Math.sin(i / 150 * 3.1416) * 54 - (i > 110 ? (i - 110) * 1.6 : 0); W.disc(g, x, y + 22, 22, '#1f6b43'); }
    for (i = 0; i < 150; i++) { x = -20 + i * 1.75; y = 150 - Math.sin(i / 150 * 3.1416) * 54 - (i > 110 ? (i - 110) * 1.6 : 0); W.rect(g, x, y, 3, 5, '#2e8b57'); W.rect(g, x, y, 3, 1, '#5fae7c'); if (i % 6 === 0) { W.rect(g, x, y + 8, 4, 2, '#17523a'); W.rect(g, x + 3, y + 16, 4, 2, '#17523a'); W.rect(g, x - 2, y + 26, 4, 2, '#17523a'); } if (i % 14 === 3 && i < 110) { W.rect(g, x, y - 9, 3, 9, '#d8c36a'); W.rect(g, x + 3, y - 6, 3, 6, '#d8c36a'); W.rect(g, x, y - 9, 1, 9, '#fff3cf'); } }
    /* the head: top right, looking back at the crew */
    W.disc(g, 268, 44, 30, '#1f6b43'); W.disc(g, 262, 40, 27, '#2e8b57'); W.rect(g, 230, 56, 62, 14, '#17523a'); W.rect(g, 226, 52, 60, 6, '#2e8b57');
    for (i = 0; i < 9; i++) { W.rect(g, 230 + i * 6, 58, 3, 5 + (i % 2) * 2, '#fff3cf'); W.rect(g, 233 + i * 6, 66 - (i % 2) * 2, 3, 4 + (i % 2) * 2, '#e9e6da'); }
    W.disc(g, 250, 34, 8, '#14101f'); W.disc(g, 250, 34, 6, '#ffe27a'); W.rect(g, 248, 29, 3, 11, '#14101f'); W.rect(g, 246, 31, 2, 2, '#fff'); W.rect(g, 240, 24, 20, 3, '#17523a');
    W.pline(g, 276, 18, 288, -4, 5, '#d8c36a'); W.pline(g, 275, 18, 286, -2, 1, '#fff3cf'); W.pline(g, 292, 26, 310, 10, 4, '#d8c36a');
    W.rect(g, 232, 48, 3, 2, '#14101f');
    /* targets: each crew member takes a part */
    function tgt(x, y, r, n, full) { W.ring(g, x, y, r, 1, '#fff'); W.rect(g, x - r - 4, y, 4, 1, '#fff'); W.rect(g, x + r + 1, y, 4, 1, '#fff'); W.rect(g, x, y - r - 4, 1, 4, '#fff'); W.rect(g, x, y + r + 1, 1, 4, '#fff'); for (var k = 0; k < n; k++) { W.rect(g, x - n * 3 + k * 6, y + r + 7, 5, 4, '#14101f'); W.rect(g, x - n * 3 + k * 6 + 1, y + r + 8, 3, 2, k < full ? '#e0563a' : '#3a2a22'); } }
    tgt(250, 34, 12, 3, 2); tgt(282, 8, 9, 2, 2); tgt(150, 86, 10, 3, 1); tgt(56, 124, 10, 2, 0);
    fig(g, 'captain2', 'smash', 212, 62, false, 2); W.pline(g, 226, 22, 246, 32, 3, '#ff9a2e'); W.pline(g, 226, 22, 246, 32, 1, '#ffe27a'); boom(g, 248, 34, 5);
    fig(g, 'swordsman', 'strike', 128, 98, false, 2); W.pline(g, 138, 70, 166, 98, 2, '#fff'); W.pline(g, 166, 70, 138, 98, 2, '#fff');
    fig(g, 'cook', 'kickup', 44, 132, false, 2); fig(g, 'sniper', 'shoot', 88, 110, false, 2); W.pline(g, 112, 84, 270, 14, 1, '#fff');
    W.txt('THE EYE!', 250, 60, 40, '#fff', {}); W.txt('4,810', 196, 12, 56, '#ff9a2e', {}); W.txt('SEA KING  -  3 PARTS LEFT', 80, 26, 36, '#fff', {}); W.txt('FIN CUT!', 56, 148, 32, '#c9c6bd', {});
  };
  R[5] = function (g) {      /* INK CHART */
    W.rect(g, 0, 0, 320, 180, '#e2cc98'); W.rect(g, 4, 4, 312, 172, '#efdcae'); for (var i = 0; i < 40; i++) W.rect(g, (i * 67) % 310 + 4, (i * 41) % 170 + 4, 3 + i % 4, 1, '#e2cc98');
    for (i = 0; i < 8; i++) { W.rect(g, 4 + i * 40, 4, 1, 172, '#d9c08a'); W.rect(g, 4, 4 + i * 26, 312, 1, '#d9c08a'); }
    function isle(x, y, r, n) { W.disc(g, x, y, r + 2, '#6b4a2c'); W.disc(g, x, y, r, '#b8d49a'); W.disc(g, x - 2, y - 2, r - 4, '#cfe4b0'); for (var k = 0; k < n; k++) { W.rect(g, x - 5 + k * 5, y - 2 - (k % 2) * 4, 1, 5, '#6b4a2c'); W.rect(g, x - 7 + k * 5, y - 5 - (k % 2) * 4, 5, 3, '#3c6b4a'); } }
    isle(42, 136, 14, 2); isle(120, 46, 11, 1); isle(214, 120, 16, 3); isle(288, 40, 13, 2); W.rect(g, 282, 28, 12, 10, '#6b4a2c'); W.rect(g, 284, 22, 3, 6, '#6b4a2c'); W.rect(g, 289, 24, 3, 4, '#6b4a2c');
    var pts = [[42, 120], [70, 96], [104, 62], [150, 70], [186, 98], [214, 100], [250, 72], [280, 52]];
    for (i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1]; for (var k = 0; k < 6; k++) { var px = W.lerp(a[0], b[0], k / 6), py = W.lerp(a[1], b[1], k / 6); W.rect(g, px, py, 3, 2, i < 3 ? '#a8341f' : '#6b4a2c'); } }
    function tok(x, y, col, boss) { var r = boss ? 7 : 4; W.disc(g, x, y, r + 1, '#14101f'); W.disc(g, x, y, r, col); W.rect(g, x - 2, y - 1, 2, 2, '#14101f'); W.rect(g, x + 1, y - 1, 2, 2, '#14101f'); if (boss) { W.rect(g, x - 3, y + 3, 7, 1, '#14101f'); } }
    tok(186, 98, '#e9e6da'); tok(250, 72, '#e9e6da'); tok(280, 52, '#e0563a', true); W.rect(g, 68, 92, 2, 2, '#a8341f'); W.rect(g, 100, 58, 2, 2, '#a8341f'); W.pline(g, 66, 94, 72, 100, 1, '#a8341f'); W.pline(g, 72, 94, 66, 100, 1, '#a8341f');
    /* your ship token, seen from above */
    W.disc(g, 150, 70, 9, '#14101f'); W.rect(g, 143, 64, 14, 12, '#8a5a34'); W.rect(g, 157, 66, 4, 8, '#8a5a34'); W.rect(g, 146, 62, 8, 16, '#efdcae'); W.rect(g, 149, 68, 2, 3, '#14101f'); for (i = 0; i < 4; i++) W.rect(g, 130 - i * 7, 68 + (i % 2) * 3, 5, 1, '#fff');
    /* the fight bursts out of the paper as a comic panel */
    W.pline(g, 150, 78, 120, 96, 1, '#14101f'); W.rect(g, 58, 92, 150, 78, '#14101f'); W.rect(g, 61, 95, 144, 72, '#f6b05e'); for (i = 0; i < 12; i++) { var an = i * .52; W.pline(g, 133 + Math.cos(an) * 30, 131 + Math.sin(an) * 20, 133 + Math.cos(an) * 90, 131 + Math.sin(an) * 60, 2, '#fbd98a'); }
    g.save(); g.beginPath(); g.rect(61, 95, 144, 72); g.clip(); fig(g, 'captain', 'strike', 106, 164, false, 2); fig(g, 'grunt', 'hurt', 168, 160, true, 2, { q: 1 }); boom(g, 138, 132, 7); g.restore();
    W.rect(g, 196, 86, 36, 16, '#14101f'); W.rect(g, 198, 88, 32, 12, '#fff');
    /* compass and a doodled monster */
    W.ring(g, 286, 148, 14, 1, '#6b4a2c'); W.pline(g, 286, 132, 286, 164, 1, '#6b4a2c'); W.pline(g, 270, 148, 302, 148, 1, '#6b4a2c'); W.rect(g, 285, 136, 3, 8, '#a8341f');
    for (i = 0; i < 3; i++) { W.ring(g, 26 + i * 14, 40, 6, 1, '#6b4a2c'); W.rect(g, 20 + i * 14, 40, 14, 8, '#efdcae'); } W.rect(g, 62, 32, 6, 5, '#6b4a2c'); W.rect(g, 66, 33, 1, 1, '#efdcae');
    W.txt('KO!', 214, 94, 44, '#a8341f', { edge: 0 }); W.txt('LEG 4 OF 7', 60, 12, 36, '#3a2a22', { edge: 0 }); W.txt('BOSS', 280, 66, 28, '#a8341f', { edge: 0 }); W.txt('640', 150, 104, 48, '#fff', {});
  };
  R[6] = function (g) {      /* POWDER REELS */
    SC.sky(g, 5, ['#f08a4a', '#f6b05e', '#fbd98a', '#fff0c0']); SC.sea(g, 2, 96, 56, '#b0503e', '#d8744a', '#fbd98a'); SC.dock(g, 148);
    /* three powder kegs are the reels, wired into one fat cannon */
    function sym(x, y, k) { if (k === 0) { W.rect(g, x - 6, y + 2, 12, 7, '#ff9a2e'); W.rect(g, x - 4, y - 3, 8, 6, '#ff9a2e'); W.rect(g, x - 1, y - 8, 3, 6, '#ff9a2e'); W.rect(g, x - 3, y + 1, 6, 6, '#ffe27a'); W.rect(g, x - 1, y - 2, 2, 4, '#ffe27a'); } else if (k === 1) { W.pline(g, x - 6, y + 8, x + 6, y - 8, 3, '#aab4c4'); W.pline(g, x - 5, y + 6, x + 6, y - 9, 1, '#fff'); W.rect(g, x - 8, y + 4, 6, 3, '#f2c14e'); } else { W.rect(g, x - 6, y - 5, 12, 10, '#f0b890'); W.rect(g, x - 6, y - 5, 12, 2, '#c88a68'); for (var i = 0; i < 4; i++) W.rect(g, x - 6 + i * 3, y - 5, 1, 5, '#c88a68'); W.rect(g, x - 8, y + 1, 3, 5, '#f0b890'); } }
    [0, 0, 1].forEach(function (k, i) { var x = 54 + i * 40; W.rect(g, x - 18, 52, 36, 54, '#14101f'); W.rect(g, x - 16, 54, 32, 50, '#8a5a34'); W.rect(g, x - 16, 54, 32, 4, '#5d6676'); W.rect(g, x - 16, 100, 32, 4, '#5d6676'); W.rect(g, x - 13, 62, 26, 34, '#fff3cf'); W.rect(g, x - 13, 62, 26, 3, '#d9c08a'); W.rect(g, x - 13, 93, 26, 3, '#d9c08a'); sym(x, 79, k); W.rect(g, x - 1, 106, 3, 18, '#3a2a22'); });
    W.rect(g, 30, 122, 110, 5, '#3a2a22'); W.rect(g, 132, 108, 70, 22, '#14101f'); W.rect(g, 134, 110, 72, 18, '#22202e'); W.rect(g, 134, 110, 72, 4, '#5d6676'); W.rect(g, 200, 106, 8, 26, '#14101f'); W.rect(g, 202, 108, 4, 22, '#5d6676'); W.disc(g, 150, 138, 9, '#14101f'); W.disc(g, 150, 138, 7, '#6b4426'); W.rect(g, 149, 132, 2, 12, '#3a2a22'); W.rect(g, 144, 137, 12, 2, '#3a2a22');
    fig(g, 'captain2', 'strike', 22, 148, false, 2); W.rect(g, 36, 40, 3, 20, '#3a2a22'); W.disc(g, 37, 38, 5, '#e0563a'); W.rect(g, 35, 35, 2, 2, '#fff');
    boom(g, 214, 119, 8); for (var i = 0; i < 9; i++) { W.disc(g, 226 + i * 6, 119 + (i % 2), 6 - i * .4, i % 2 ? '#ff9a2e' : '#ffe27a'); } W.disc(g, 282, 120, 8, '#fff'); W.pline(g, 226, 112, 276, 112, 1, '#fff'); W.pline(g, 226, 127, 276, 127, 1, '#fff');
    fig(g, 'brute', 'hurt', 296, 148, true, 2, { white: null }); boom(g, 286, 118, 6);
    W.txt('FLAME  +  FLAME  +  BLADE', 94, 38, 36, '#fff', {}); W.txt('DOUBLE FLAME SHOT!', 204, 74, 48, '#fff', { edgeCol: '#a8341f' }); W.txt('2,880', 286, 92, 64, '#ff9a2e', {}); W.txt('PULL', 36, 22, 32, '#fff', {});
  };
  W.init(document.getElementById('stage'), { update: function () { }, render: function (g) { W.seed(5); (R[c] || R[1])(g); } });
})();
