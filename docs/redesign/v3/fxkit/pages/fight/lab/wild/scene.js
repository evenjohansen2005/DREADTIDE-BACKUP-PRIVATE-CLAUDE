/* lab/wild/scene.js: backdrops shared by the slices and the stills. Flat bands only, 1 art pixel = 4 screen px. */
(function () {
  'use strict';
  var W = window.W, SC = window.SCENE = {};
  var GULL = [W.spr(["w...w", ".w.w.", "..w.."], { w: '#f4f1e6' }), W.spr([".....", "ww.ww", "..w.."], { w: '#f4f1e6' })];
  SC.cloud = function (g, x, y, w, col) { W.rect(g, x, y, w, 4, col); W.rect(g, x + 4, y - 3, w - 12, 3, col); W.rect(g, x + 9, y - 5, w * .4, 2, col); };
  SC.sky = function (g, t, pal, dark) {
    W.rect(g, 0, 0, 320, 40, pal[0]); W.rect(g, 0, 40, 320, 30, pal[1]); W.rect(g, 0, 70, 320, 26, pal[2]);
    for (var i = 0; i < 4; i++) { var x = ((i * 97 + t * (3 + i)) % 400) - 60; SC.cloud(g, x, 18 + i * 13, 44 + i * 9, pal[3]); }
  };
  SC.sea = function (g, t, y, h, c1, c2, c3) {
    W.rect(g, 0, y, 320, h, c1); W.rect(g, 0, y, 320, 2, c3);
    for (var i = 0; i < 46; i++) { var yy = y + 3 + (i * 7) % (h - 3), xx = ((i * 53 + Math.floor(t * (4 + i % 3) * 2)) % 340) - 10; W.rect(g, xx, yy, 5 + i % 4, 1, i % 3 ? c2 : c3); }
  };
  SC.gulls = function (g, t, n, flee) { for (var i = 0; i < n; i++) { var x = ((i * 131 + t * (14 + i * 3)) % 380) - 30 + (flee || 0) * (i % 2 ? 1 : -1), y = 22 + i * 11 + Math.round(Math.sin(t * 2 + i) * 3) - (flee || 0) * .6; g.drawImage(GULL[(Math.floor(t * 5 + i)) % 2], Math.round(x), Math.round(y)); } };
  SC.fort = function (g, x, y, c, c2) {   /* a navy base far away */
    W.rect(g, x, y, 90, 22, c); W.rect(g, x + 8, y - 14, 16, 14, c); W.rect(g, x + 34, y - 26, 22, 26, c); W.rect(g, x + 66, y - 12, 16, 12, c);
    for (var i = 0; i < 5; i++) W.rect(g, x + 34 + i * 5, y - 29, 3, 3, c); W.rect(g, x + 44, y - 42, 1, 13, c); W.rect(g, x + 45, y - 42 + (Math.floor(W.t * 4) % 2), 9, 5, c2);
    for (i = 0; i < 6; i++) W.rect(g, x + 6 + i * 14, y + 6, 4, 6, c2);
  };
  SC.dock = function (g, y) {
    W.rect(g, 0, y, 320, 180 - y, '#8a5a34'); W.rect(g, 0, y, 320, 2, '#b88150'); W.rect(g, 0, y + 2, 320, 1, '#6b4426');
    for (var i = 0; i < 9; i++) { W.rect(g, i * 40 - 6, y + 3, 1, 180, '#6b4426'); W.rect(g, i * 40 + 12, y + 12, 1, 1, '#5a3b22'); W.rect(g, i * 40 + 30, y + 22, 2, 1, '#5a3b22'); }
    W.rect(g, 0, y + 14, 320, 1, '#6b4426');
  };
  SC.harbour = function (g, t, o) {
    o = o || {}; var d = o.dark || 0;
    SC.sky(g, t, d ? ['#2a2348', '#4a3566', '#8a4a5e', '#3a2d58'] : ['#58b4e6', '#8fd0f0', '#c8ecf6', '#f4fbff']);
    SC.fort(g, 118, 80, d ? '#1f1a38' : '#6f9cc4', d ? '#2d2650' : '#8fb6d8');
    SC.gulls(g, t, 4, o.flee || 0);
    SC.sea(g, t, 96, 56, d ? '#1b2350' : '#2a78c0', d ? '#2a3570' : '#4a98da', d ? '#5a4a8a' : '#bfe6fa');
    SC.dock(g, 148);
  };
})();
