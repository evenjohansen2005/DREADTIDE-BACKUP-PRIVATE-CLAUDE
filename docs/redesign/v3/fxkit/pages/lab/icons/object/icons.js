/* Brief 041, builder "object": two icon directions over one fixed list.
   A = THE BUTTON IS THE OBJECT (no frame; a little thing from the ship, idle wiggle + press squash).
   B = CARVED AND BRASS (embossed brass emblem riveted on a dark wooden plaque, lit from top-left).
   Every icon is a 22 x 22 pixel map built from shapes; light, shadow and the outline are added by rule,
   so the light (top-left) and the outline weight (1 px ink) are the same on every icon. */
(function () {
  var G = 22, INK = '#140A06';
  var M = {
    wood: ['#E0A060', '#A8683A', '#6E4020'], dwood: ['#94603A', '#643C20', '#40240E'],
    iron: ['#DCE2EE', '#8C98B4', '#566078'], steel: ['#FFFFFF', '#C4D4EC', '#7C94B8'],
    gold: ['#FFEC88', '#F2B230', '#B06A18'], red: ['#FF8070', '#DC3440', '#8E1A30'],
    orange: ['#FFC868', '#F4801C', '#B44C10'], green: ['#A4F484', '#3EB850', '#1C7438'],
    blue: ['#94D8FF', '#3A8CEC', '#1E4CA8'], cyan: ['#D4FAFF', '#50D0F4', '#1C80C0'],
    paper: ['#FFF8E4', '#EED2A0', '#BC945E'], skin: ['#FFDCB8', '#EEAA7C', '#B87048'],
    hair: ['#FFB050', '#EE6420', '#A83C10'], white: ['#FFFFFF', '#E4EAF4', '#A4AEC6'],
    violet: ['#ECB8FF', '#A456EC', '#5E24A8'], pink: ['#FFB4D6', '#EC6AA0', '#A8306A'],
    black: ['#7A7A94', '#40405A', '#22222E'], rope: ['#F6E0A8', '#D4AA62', '#94703A'],
    pearl: ['#FFFFFF', '#E6ECF8', '#A8B4D4'], teal: ['#98F4DC', '#28B8A0', '#14706A'], grey: ['#CACAD2', '#8C8C98', '#585864'],
    fx: ['#FFFFFF', '#FFF2A0', '#FFC838'], dark: ['#3A2A30', '#2A1C22', '#180E12'],
    blond: ['#FFF09A', '#F0C840', '#B08A20'], navy: ['#5C6CB8', '#34408A', '#1C2456'],
    /* B */
    brass: ['#FFE48A', '#DCA03A', '#8E5C1C'], enR: ['#FF6A5A', '#D02C3C', '#8A1428'],
    enC: ['#9CF0FF', '#2CB4E8', '#14609C'], enG: ['#8CF088', '#2EAA48', '#14642C'],
    enV: ['#DCA0FF', '#9844E0', '#541C98'], enO: ['#FFBA5A', '#F07418', '#A44410'],
    enW: ['#FFFFFF', '#E8EEF6', '#A8B4CC'], enK: ['#4A4050', '#241C28', '#120C14'],
    enB: ['#8CC8FF', '#2C74E0', '#1A3C94'], enP: ['#FFE0C0', '#F0B488', '#B87850']
  };
  var SPEC = '#FFFFFF';
  function T(mat, i) { return M[mat][i]; }

  /* ---------- the pixel map ---------- */
  function Pix(n) { this.n = n || G; this.c = new Array(this.n * this.n).fill(null); }
  var P = Pix.prototype;
  P.set = function (x, y, mat, tone) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.n || y >= this.n) return; this.c[y * this.n + x] = mat ? { m: mat, t: tone == null ? null : tone } : null; };
  P.get = function (x, y) { if (x < 0 || y < 0 || x >= this.n || y >= this.n) return null; return this.c[y * this.n + x]; };
  P.each = function (f, mat, tone) { for (var y = 0; y < this.n; y++) for (var x = 0; x < this.n; x++) if (f(x + .5, y + .5)) this.set(x, y, mat, tone); return this; };
  P.rect = function (x, y, w, h, mat, tone) { for (var j = y; j < y + h; j++) for (var i = x; i < x + w; i++) this.set(i, j, mat, tone); return this; };
  P.disc = function (cx, cy, r, mat, tone) { return this.each(function (x, y) { return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r; }, mat, tone); };
  P.ell = function (cx, cy, rx, ry, mat, tone) { return this.each(function (x, y) { var a = (x - cx) / rx, b = (y - cy) / ry; return a * a + b * b <= 1; }, mat, tone); };
  P.ring = function (cx, cy, r1, r0, mat, tone, a0, a1) { /* angles in degrees, 0 = up, clockwise */
    return this.each(function (x, y) { var d = (x - cx) * (x - cx) + (y - cy) * (y - cy); if (d > r1 * r1 || d < r0 * r0) return false; if (a0 == null) return true;
      var a = (Math.atan2(x - cx, cy - y) * 180 / Math.PI + 360) % 360; return a0 <= a1 ? (a >= a0 && a <= a1) : (a >= a0 || a <= a1); }, mat, tone); };
  P.poly = function (pts, mat, tone) { return this.each(function (x, y) { var ins = false; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins; } return ins; }, mat, tone); };
  P.line = function (x0, y0, x1, y1, mat, tone, w) { var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2) + 1, i; w = w || 1;
    for (i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (w === 1) this.set(x, y, mat, tone); else this.rect(Math.floor(x - (w - 1) / 2), Math.floor(y - (w - 1) / 2), w, w, mat, tone); } return this; };
  P.map = function (x0, y0, rows, key) { var s = this; rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) { var ch = r.charAt(i); if (ch === '.') continue; var k = key[ch]; if (k === null) s.set(x0 + i, y0 + j, null); else s.set(x0 + i, y0 + j, k[0], k[1]); } }); return this; };
  P.clear = function (x, y, w, h) { return this.rect(x, y, w, h, null); };
  P.hole = function (cx, cy, r) { return this.disc(cx, cy, r, null); };
  P.flipX = function () { var n = this.n, c = this.c.slice(); for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) this.c[y * n + x] = c[y * n + (n - 1 - x)]; return this; };

  /* light from the top-left: lit rim on edges facing up/left, shade on edges facing down/right */
  function shade(p, loBand) {
    var n = p.n, out = new Array(n * n).fill(null);
    function same(x, y, m) { var q = p.get(x, y); return q && q.m === m; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var q = p.get(x, y); if (!q) continue;
      var t = q.t;
      if (t == null) { var m = q.m;
        if (!same(x - 1, y, m) || !same(x, y - 1, m)) t = 0;
        else if (!same(x + 1, y, m) || !same(x, y + 1, m) || (loBand > 1 && (!same(x + 2, y, m) || !same(x, y + 2, m) || !same(x + 1, y + 1, m)))) t = 2;
        else t = 1; }
      out[y * n + x] = t === 'k' ? INK : t === 's' ? SPEC : (typeof t === 'string' && t.charAt(0) === '#') ? t : T(q.m, t); }
    return out;
  }
  function render(p, opt) { opt = opt || {};
    var n = p.n, col = shade(p, opt.loBand || 1), c = document.createElement('canvas'); c.width = c.height = n;
    var x = c.getContext('2d'), X, Y;
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var v = col[Y * n + X];
      if (v) { x.fillStyle = v; x.fillRect(X, Y, 1, 1); }
      else if (p.get(X - 1, Y) || p.get(X + 1, Y) || p.get(X, Y - 1) || p.get(X, Y + 1)) { x.fillStyle = opt.ink || INK; x.fillRect(X, Y, 1, 1); } }
    return c;
  }

  /* small reusable pieces */
  function spark(p, cx, cy, big) { p.set(cx, cy, 'fx', 0); p.set(cx - 1, cy, 'fx', 1); p.set(cx + 1, cy, 'fx', 1); p.set(cx, cy - 1, 'fx', 1); p.set(cx, cy + 1, 'fx', 1);
    if (big) { p.set(cx - 2, cy, 'fx', 2); p.set(cx + 2, cy, 'fx', 2); p.set(cx, cy - 2, 'fx', 2); p.set(cx, cy + 2, 'fx', 2); } }
  function skullFace(p, cx, cy, mat, eye) { /* 9 wide skull, top-left at cx-4, cy-4 */
    p.disc(cx + .5, cy, 4.6, mat); p.rect(cx - 2, cy + 3, 6, 3, mat);
    p.rect(cx - 2, cy, 2, 2, null); p.rect(cx + 2, cy, 2, 2, null);
    if (eye) { p.rect(cx - 2, cy, 2, 2, eye[0], eye[1]); p.rect(cx + 2, cy, 2, 2, eye[0], eye[1]); }
    p.set(cx + .5, cy + 2.5, mat, 'k'); p.set(cx - 1, cy + 5, mat, 'k'); p.set(cx + 1, cy + 5, mat, 'k'); p.set(cx + 3, cy + 5, mat, 'k'); }
  function anchor(p, cx, cy, mat, tone) { p.ring(cx + .5, cy - 3, 1.6, .5, mat, tone); p.rect(cx, cy - 1, 1, 6, mat, tone); p.rect(cx - 2, cy, 5, 1, mat, tone);
    p.ring(cx + .5, cy + 1, 4, 3, mat, tone, 100, 260); p.set(cx - 3, cy + 1, mat, tone); p.set(cx + 4, cy + 1, mat, tone); }

  /* ================================================================ DIRECTION A: THE OBJECT ================================================================ */
  var A = {};
  A.fist = function (p) {
    p.rect(5, 6, 12, 10, 'skin'); p.rect(4, 8, 1, 7, 'skin');
    [6.5, 9.5, 12.5, 15.5].forEach(function (x) { p.disc(x, 7.2, 1.9, 'skin'); });
    p.rect(8, 6, 1, 4, 'skin', 2); p.rect(11, 6, 1, 4, 'skin', 2); p.rect(14, 6, 1, 4, 'skin', 2);
    p.rect(5, 11, 9, 3, 'skin', 0); p.rect(5, 13, 10, 1, 'skin', 2); p.rect(13, 11, 2, 2, 'skin', 1); p.set(14, 12, 'skin', 2);
    p.set(6, 7, 'skin', 's'); p.set(9, 7, 'skin', 's'); p.set(12, 7, 'skin', 's');
    p.rect(5, 16, 11, 4, 'red'); p.rect(5, 17, 11, 1, 'red', 0); p.line(7, 16, 9, 19, 'red', 2); p.line(11, 16, 13, 19, 'red', 2);
    return { anim: 'punch' };
  };
  A.sword = function (p) {
    p.poly([[6, 13], [15, 3], [19, 1.5], [18.5, 5], [9, 16]], 'steel');
    p.line(8, 13, 17, 3, 'steel', 's'); p.line(9, 15, 18.5, 4.5, 'steel', 2);
    p.line(3, 12, 9, 18, 'gold', null, 2); p.ring(8.5, 16.5, 4.2, 2.8, 'gold', null, 150, 260);
    p.line(5, 16, 2.5, 18.5, 'wood', null, 2); p.disc(2.5, 19.5, 1.4, 'gold');
    return { anim: 'tilt' };
  };
  A.fruit = function (p) {
    p.disc(11, 12.5, 7.6, 'orange');
    p.ring(8.5, 11, 3, 2, 'orange', 2, 300, 200); p.set(8, 11, 'orange', 2);
    p.ring(14.5, 15.5, 2.6, 1.6, 'orange', 2, 300, 200); p.set(14, 15, 'orange', 2);
    p.ring(14, 8.5, 1.6, .7, 'orange', 2, 270, 180);
    p.rect(7, 7, 2, 1, 'orange', 's'); p.set(6, 8, 'orange', 's');
    p.line(11, 5, 10, 2, 'dwood', null, 1); p.set(11, 5, 'dwood'); p.ell(14, 3.5, 2.8, 1.5, 'green'); p.line(12, 4, 15, 3, 'green', 2);
    return { anim: 'bob' };
  };
  A.ultimate = function (p) { /* lit bomb */
    p.disc(10, 13, 7.5, 'black'); p.rect(8, 4, 5, 3, 'iron');
    p.rect(6, 9, 2, 2, 'black', 's'); p.set(5, 11, 'black', 0);
    p.line(12, 4, 14, 2, 'rope', null, 1); p.set(15, 2, 'rope');
    spark(p, 17, 3, true); p.set(19, 1, 'fx', 0); p.set(20, 5, 'fx', 1);
    return { anim: 'shake' };
  };
  A.ultimate_b = function (p) { /* cannon with blast */
    p.poly([[2, 13], [13, 7], [15, 11], [4, 17]], 'black'); p.rect(13, 6, 2, 6, 'black', 2);
    p.disc(7, 16, 3.5, 'wood'); p.disc(7, 16, 1, 'dwood', 2); p.rect(3, 18, 10, 2, 'dwood');
    p.poly([[15, 9], [21, 2], [19, 8], [21, 12], [17, 12]], 'fx'); p.rect(17, 8, 2, 2, 'fx', 0); spark(p, 19, 15);
    return { anim: 'shake' };
  };
  A.ultimate_c = function (p) { /* lightning in a bottle */
    p.rect(8, 1, 6, 3, 'wood'); p.rect(9, 4, 4, 3, 'cyan', 0);
    p.ell(11, 13.5, 7, 7, 'cyan'); p.ell(11, 13.5, 5.4, 5.4, 'navy', 1);
    p.poly([[12, 8], [8, 14], [11, 14], [9, 19], [15, 12], [12, 12], [14, 8]], 'fx'); p.set(5, 10, 'cyan', 's'); p.set(5, 11, 'cyan', 's');
    return { anim: 'shake' };
  };
  A.wheel = function (p) {
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, c = Math.sin(a), s = -Math.cos(a); p.line(11 + c * 2, 11 + s * 2, 11 + c * 8.6, 11 + s * 8.6, 'dwood', null, 2); }
    p.ring(11, 11, 7.4, 5, 'wood');
    for (i = 0; i < 8; i++) { var b = i * Math.PI / 4; p.disc(11 + Math.sin(b) * 9.2, 11 - Math.cos(b) * 9.2, 1.5, 'wood'); }
    p.disc(11, 11, 2.6, 'gold'); p.set(11, 11, 'gold', 2);
    return { anim: 'spin' };
  };
  A.hero = function (p) {
    p.ell(11, 13, 5.6, 5.4, 'skin'); p.rect(9, 18, 4, 2, 'skin', 2);
    p.poly([[4, 12], [3, 5], [6, 7], [7, 2], [10, 5], [12, 1], [14, 5], [17, 2], [17, 7], [20, 6], [18, 12], [16, 9], [6, 9]], 'hair');
    p.rect(8, 12, 1, 2, 'skin', 'k'); p.rect(13, 12, 1, 2, 'skin', 'k'); p.set(9, 12, 'skin', 'k'); p.set(14, 12, 'skin', 'k');
    p.rect(10, 16, 3, 1, 'skin', 2); p.set(7, 15, 'pink', 1); p.set(15, 15, 'pink', 1);
    p.rect(5, 19, 12, 3, 'teal'); p.rect(5, 19, 12, 1, 'teal', 0);
    return { anim: 'bob' };
  };
  function head(p, cx, cy, r, hairMat, hairKind) {
    p.disc(cx, cy, r, 'skin');
    if (hairKind === 'spike') p.poly([[cx - r - .5, cy], [cx - r, cy - r - 1], [cx - 1, cy - r], [cx, cy - r - 2.5], [cx + 1.5, cy - r], [cx + r + .5, cy - r - 1], [cx + r + .5, cy], [cx + r - 1, cy - 1.5], [cx - r + 1, cy - 1.5]], hairMat);
    else if (hairKind === 'cap') { p.ell(cx, cy - r + 1.5, r + 1, 2.6, hairMat); p.rect(Math.floor(cx - r - 1.5), Math.floor(cy - r + 2), Math.ceil(2 * r + 3), 1, hairMat, 2); }
    else if (hairKind === 'band') { p.ell(cx, cy - r + 1, r, 2.5, hairMat); p.rect(Math.floor(cx + r - 1), Math.floor(cy - r + 1), 2, 3, hairMat); }
    p.set(cx - r / 2.4, cy + .5, 'skin', 'k'); p.set(cx + r / 2.4, cy + .5, 'skin', 'k');
  }
  A.crew = function (p) { /* three faces */
    head(p, 5.5, 8.5, 3.8, 'blond', 'cap'); head(p, 16.5, 8.5, 3.8, 'red', 'band');
    p.rect(2, 13, 8, 3, 'blue'); p.rect(13, 13, 8, 3, 'green');
    head(p, 11, 13, 4.8, 'hair', 'spike'); p.rect(6, 18, 10, 3, 'teal'); p.rect(6, 18, 10, 1, 'teal', 0);
    return { anim: 'bob' };
  };
  A.crew_b = function (p) { /* two busts shoulder to shoulder */
    p.rect(1, 15, 10, 6, 'red'); p.rect(11, 15, 10, 6, 'blue'); p.rect(10, 15, 2, 6, 'blue', 2);
    head(p, 6, 9.5, 4.5, 'hair', 'spike'); head(p, 16, 9.5, 4.5, 'dark', 'cap');
    return { anim: 'bob' };
  };
  A.crew_c = function (p) { /* three little figures */
    function fig(x, hm, sm, t) { p.disc(x + 2, 5 + t, 2.4, 'skin'); p.ell(x + 2, 3.5 + t, 2.6, 1.4, hm); p.rect(x, 8 + t, 5, 6, sm); p.rect(x, 14 + t, 2, 5 - t, 'navy'); p.rect(x + 3, 14 + t, 2, 5 - t, 'navy'); }
    fig(1, 'blond', 'green', 2); fig(15, 'dark', 'blue', 2); fig(8, 'hair', 'red', 0);
    return { anim: 'bob' };
  };
  A.book = function (p) {
    p.rect(5, 3, 13, 15, 'paper'); p.rect(4, 2, 13, 16, 'red'); p.rect(4, 2, 2, 16, 'red', 2);
    p.rect(17, 4, 1, 14, 'paper', 1); p.rect(5, 18, 13, 1, 'paper', 2);
    p.rect(4, 2, 2, 2, 'gold'); p.rect(15, 2, 2, 2, 'gold'); p.rect(15, 16, 2, 2, 'gold'); p.rect(4, 16, 2, 2, 'gold');
    p.disc(11, 9.5, 3, 'gold'); p.disc(11, 9.5, 1.2, 'gold', 2); p.rect(8, 14, 6, 1, 'red', 0);
    p.rect(12, 18, 2, 3, 'teal'); p.set(12, 21, 'teal', 2);
    return { anim: 'rock' };
  };
  A.upgrades = function (p) {
    p.poly([[2, 14], [20, 14], [17, 19], [5, 19]], 'wood'); p.rect(3, 14, 17, 1, 'wood', 0); p.rect(5, 16, 13, 1, 'wood', 2);
    p.rect(10, 1, 2, 13, 'dwood');
    p.poly([[4, 3], [17, 3], [18, 12], [3, 12]], 'white');
    p.poly([[10.5, 4], [15, 8.5], [12.5, 8.5], [12.5, 11.5], [8.5, 11.5], [8.5, 8.5], [6, 8.5]], 'green');
    return { anim: 'rock' };
  };
  A.board = function (p) {
    p.rect(4, 12, 2, 9, 'dwood'); p.rect(16, 12, 2, 9, 'dwood');
    p.rect(2, 2, 18, 13, 'wood'); p.rect(3, 3, 16, 11, 'dwood', 1);
    p.rect(4, 4, 6, 8, 'paper'); p.rect(11, 5, 7, 7, 'paper');
    p.rect(5, 7, 4, 1, 'paper', 2); p.rect(5, 9, 3, 1, 'paper', 2); skullMini(p, 13, 7);
    p.set(7, 4, 'red', 0); p.set(14, 5, 'red', 0);
    return { anim: 'rock' };
  };
  function skullMini(p, x, y) { p.rect(x, y, 3, 2, 'black', 1); p.set(x, y + 2, 'black', 1); p.set(x + 2, y + 2, 'black', 1); p.set(x + 1, y, 'black', 1); }
  A.shop = function (p) {
    p.rect(3, 7, 2, 12, 'dwood'); p.rect(17, 7, 2, 12, 'dwood');
    for (var i = 0; i < 6; i++) p.rect(2 + i * 3, 2, 3, 5, i % 2 ? 'white' : 'red');
    for (i = 0; i < 6; i++) p.disc(3.5 + i * 3, 7, 1.5, i % 2 ? 'white' : 'red');
    p.rect(2, 13, 18, 7, 'wood'); p.rect(2, 13, 18, 1, 'wood', 0); p.rect(3, 16, 16, 1, 'wood', 2);
    p.disc(7.5, 11.5, 2.2, 'gold'); p.ell(13.5, 11, 1.6, 2.5, 'green'); p.rect(13, 8, 1, 1, 'green', 2);
    return { anim: 'rock' };
  };
  A.fishing = function (p) {
    p.line(2, 20, 15, 2, 'dwood', null, 2); p.disc(4, 17.5, 1.5, 'iron');
    p.line(16, 2, 17, 8, 'white', 0); p.set(17, 9, 'iron', 1);
    p.ell(16.5, 14, 3.4, 4.6, 'blue'); p.poly([[14, 21], [16.5, 17], [19, 21]], 'blue'); p.set(15, 12, 'white', 's'); p.set(15, 12, 'blue', 'k');
    p.rect(15, 14, 1, 1, 'blue', 0); p.rect(18, 13, 1, 3, 'blue', 2);
    return { anim: 'swing', pivot: [16, 2] };
  };
  A.settings = function (p) {
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; p.disc(11 + Math.sin(a) * 7.8, 11 - Math.cos(a) * 7.8, 2, 'iron'); }
    p.disc(11, 11, 7, 'iron'); p.hole(11, 11, 2.6); p.ring(11, 11, 4.6, 3.8, 'iron', 2, 90, 270);
    return { anim: 'spin' };
  };
  A.sound = function (p, off) {
    p.rect(10, 1, 2, 3, 'iron');
    p.disc(11, 8, 4.5, 'gold'); p.poly([[6.5, 8], [15.5, 8], [17.5, 15], [4.5, 15]], 'gold'); p.rect(3, 14, 16, 2, 'gold'); p.rect(3, 15, 16, 1, 'gold', 2);
    p.rect(7, 6, 1, 6, 'gold', 's'); p.disc(11, 17.5, 1.8, 'iron');
    if (!off) { p.ring(11, 10, 10.5, 9.5, 'fx', 1, 240, 300); p.ring(11, 10, 10.5, 9.5, 'fx', 1, 60, 120); }
    else { p.line(2, 2, 19, 19, 'red', null, 2); }
    return { anim: 'swing', pivot: [11, 1] };
  };
  A.back = function (p) {
    p.rect(14, 12, 3, 9, 'dwood');
    p.poly([[1, 9], [8, 2], [8, 5.5], [20, 5.5], [20, 13.5], [8, 13.5], [8, 17]], 'wood');
    p.rect(9, 9, 10, 1, 'wood', 2); p.set(18, 7, 'iron', 0); p.set(18, 11, 'iron', 0);
    return { anim: 'nudge' };
  };
  A.restart = function (p) {
    p.ring(11, 12, 8, 4.8, 'rope', null, 40, 340);
    for (var a = 50; a < 340; a += 40) { var r = a * Math.PI / 180; p.set(11 + Math.sin(r) * 6.4, 12 - Math.cos(r) * 6.4, 'rope', 2); }
    p.poly([[17, 1], [20, 9], [12, 8]], 'gold');
    return { anim: 'spin' };
  };
  A.roll = function (p) {
    p.ell(12.5, 11, 6.5, 9, 'wood'); p.clear(0, 0, 22, 2); p.clear(0, 20, 22, 2);
    p.rect(8, 2, 9, 1, 'wood', 0);
    [4, 10, 16].forEach(function (y) { p.rect(6, y, 13, 2, 'iron'); });
    p.rect(9, 6, 1, 3, 'wood', 0); p.rect(9, 12, 1, 3, 'wood', 0); p.rect(15, 6, 1, 3, 'wood', 2); p.rect(15, 12, 1, 3, 'wood', 2);
    p.rect(1, 7, 3, 1, 'fx', 1); p.rect(0, 11, 4, 1, 'fx', 1); p.rect(1, 15, 3, 1, 'fx', 1);
    return { anim: 'roll' };
  };
  A.haul = function (p) { /* open chest pouring light */
    p.poly([[3, 10], [5, 4], [17, 4], [19, 10]], 'dwood'); p.rect(4, 5, 15, 1, 'gold', 1);
    p.rect(2, 11, 18, 9, 'wood'); p.rect(2, 11, 18, 1, 'gold'); p.rect(2, 15, 18, 1, 'wood', 2); p.rect(10, 13, 3, 4, 'gold');
    p.disc(7, 10, 2.4, 'gold'); p.disc(11, 9, 2.6, 'gold'); p.disc(15, 10, 2.4, 'gold'); p.rect(4, 10, 15, 1, 'gold', 1);
    spark(p, 4, 2); spark(p, 18, 2); p.set(11, 2, 'fx', 0); p.set(11, 3, 'fx', 1);
    return { anim: 'rock' };
  };
  A.haul_b = function (p) { /* sack spilling coins */
    p.poly([[5, 6], [16, 6], [20, 15], [16, 20], [5, 20], [2, 15]], 'rope'); p.rect(7, 3, 7, 4, 'rope'); p.rect(6, 6, 9, 1, 'red');
    p.rect(7, 9, 1, 8, 'rope', 2); p.rect(13, 10, 1, 7, 'rope', 2);
    p.disc(16.5, 18.5, 2.4, 'gold'); p.disc(20, 19.5, 1.8, 'gold'); p.disc(19, 16, 1.6, 'gold'); spark(p, 18, 3);
    return { anim: 'rock' };
  };
  A.haul_c = function (p) { /* crate with lid popped off */
    p.rect(3, 10, 16, 10, 'wood'); p.line(3, 10, 18, 19, 'dwood', null, 2); p.rect(3, 10, 16, 1, 'dwood', 1); p.rect(3, 19, 16, 1, 'dwood', 1);
    p.poly([[2, 6], [15, 1], [16, 3], [3, 8]], 'wood'); p.rect(5, 8, 12, 2, 'fx', 1); p.rect(8, 5, 6, 3, 'fx', 0); spark(p, 18, 6, true);
    return { anim: 'rock' };
  };
  A.horn = function (p) {
    p.line(5, 1, 5, 4, 'iron', null, 1); p.ring(5, 5.5, 2, 1, 'iron', null, 90, 270);
    var pts = [[3, 7, 1.4], [4, 9, 1.7], [5, 11, 2], [7, 13, 2.4], [9.5, 14.5, 2.8], [12.5, 15, 3.2], [16, 14, 4.2]];
    pts.forEach(function (q) { p.disc(q[0], q[1], q[2], 'paper'); });
    p.ell(17.5, 13, 2.6, 4.5, 'paper', 0); p.ell(18, 13.5, 1.6, 3.2, 'dark', 1);
    p.line(4, 9, 6, 8, 'teal', null, 1); p.line(8, 12, 9, 16, 'teal', null, 1); p.line(12, 12, 12, 17, 'teal', null, 1); p.set(2, 6, 'gold', 0); p.set(3, 6, 'gold', 1);
    p.ring(18, 12, 4.8, 3.9, 'fx', 1, 0, 50); p.ring(18, 13, 6.4, 5.6, 'fx', 1, 10, 50);
    return { anim: 'swing', pivot: [5, 1] };
  };
  A.auto = function (p, off) { /* wind-up key */
    p.disc(6, 7, 4, 'gold'); p.disc(16, 7, 4, 'gold'); p.hole(6, 7, 1.6); p.hole(16, 7, 1.6);
    p.rect(9, 5, 4, 5, 'gold'); p.rect(10, 9, 2, 8, 'gold'); p.rect(10, 9, 1, 8, 'gold', 0);
    p.rect(6, 17, 10, 4, off ? 'grey' : 'green'); p.rect(6, 17, 10, 1, off ? 'grey' : 'green', 0);
    if (off) p.line(3, 20, 19, 3, 'red', null, 2); else { p.set(4, 14, 'fx', 0); p.set(18, 14, 'fx', 0); }
    return { anim: 'spin' };
  };
  A.auto_b = function (p, off) { /* loop arrows round a play mark */
    var m = off ? 'grey' : 'gold';
    p.ring(11, 11, 9, 6.6, m, null, 20, 160); p.ring(11, 11, 9, 6.6, m, null, 200, 340);
    p.poly([[18, 15], [21, 9], [14, 10]], m); p.poly([[4, 7], [1, 13], [8, 12]], m);
    p.poly([[8.5, 6.5], [15.5, 11], [8.5, 15.5]], off ? 'grey' : 'green');
    if (off) p.line(3, 19, 19, 3, 'red', null, 2);
    return { anim: 'spin' };
  };
  A.auto_c = function (p, off) { /* hourglass that turns itself */
    p.rect(4, 1, 14, 2, 'wood'); p.rect(4, 19, 14, 2, 'wood'); p.rect(5, 3, 1, 16, 'dwood'); p.rect(16, 3, 1, 16, 'dwood');
    p.poly([[7, 3], [15, 3], [11.5, 11], [10.5, 11]], 'cyan', 0); p.poly([[10.5, 11], [11.5, 11], [15, 19], [7, 19]], 'cyan', 0);
    p.poly([[8.5, 5], [13.5, 5], [11, 10]], 'gold'); p.poly([[11, 14], [14, 19], [8, 19]], 'gold'); p.rect(10.5, 11, 1, 3, 'gold', 1);
    p.ring(11, 11, 10.8, 9.8, off ? 'grey' : 'green', 1, 30, 150);
    if (off) p.line(3, 19, 19, 3, 'red', null, 2);
    return { anim: 'spin' };
  };
  A.claim = function (p) { /* a coin dropping into an open hand */
    p.disc(11, 6, 4.6, 'gold'); p.rect(10, 4, 2, 4, 'gold', 2); p.set(9, 3, 'gold', 's');
    p.ell(11, 16, 8, 3, 'skin'); p.rect(3, 13, 3, 3, 'skin'); p.rect(16, 12, 3, 4, 'skin');
    p.rect(6, 15, 10, 1, 'skin', 2); p.rect(5, 18, 12, 3, 'blue'); p.rect(5, 18, 12, 1, 'blue', 0);
    spark(p, 3, 4); spark(p, 19, 4);
    return { anim: 'bob' };
  };
  A.coin = function (p) {
    p.disc(11, 12, 8.6, 'gold', 2); p.disc(11, 11, 8.6, 'gold'); p.ring(11, 11, 6.6, 5.7, 'gold', 2);
    anchor(p, 10.5, 11, 'gold', 2); p.rect(6, 5, 2, 1, 'gold', 's'); p.set(5, 6, 'gold', 's');
    return { anim: 'flip' };
  };
  A.pearl = function (p) {
    p.poly([[2, 9], [20, 9], [17, 3], [11, 1], [5, 3]], 'pink'); for (var x = 5; x <= 17; x += 3) p.line(11, 2, x, 8.5, 'pink', 2);
    p.poly([[1, 13], [21, 13], [19, 18], [11, 21], [3, 18]], 'pink');
    for (x = 5; x <= 17; x += 3) p.line(11, 20.5, x, 14, 'pink', 2);
    p.disc(11, 11.5, 4.8, 'pearl'); p.rect(8, 9, 2, 2, 'pearl', 's');
    return { anim: 'bob' };
  };
  A.gem = function (p) {
    p.poly([[11, 1], [19, 8], [11, 21], [3, 8]], 'violet');
    p.poly([[11, 2], [15, 8], [7, 8]], 'violet', 0); p.rect(4, 8, 15, 1, 'violet', 2);
    p.line(7, 9, 11, 20, 'violet', 1); p.line(15, 9, 11, 20, 'violet', 2);
    p.set(9, 5, 'violet', 's'); p.set(10, 4, 'violet', 's'); spark(p, 18, 3);
    return { anim: 'bob' };
  };
  A.bounty = function (p) { /* wanted poster */
    p.rect(3, 1, 16, 20, 'paper'); p.clear(3, 1, 1, 1); p.clear(18, 20, 1, 1); p.clear(17, 20, 1, 1);
    p.rect(5, 3, 12, 1, 'paper', 2);
    skullFace(p, 10, 9, 'white'); p.rect(5, 16, 12, 3, 'gold'); p.rect(6, 17, 1, 1, 'gold', 2); p.rect(8, 17, 1, 1, 'gold', 2); p.rect(10, 17, 1, 1, 'gold', 2);
    p.set(11, 0, 'red', 0); p.set(11, 1, 'red', 1);
    return { anim: 'swing', pivot: [11, 0] };
  };
  A.bounty_b = function (p) { /* skull token */
    p.disc(11, 12, 9.6, 'red', 2); p.disc(11, 11, 9.6, 'red'); p.disc(11, 11, 7.4, 'black');
    skullFace(p, 10, 10, 'white');
    return { anim: 'flip' };
  };
  A.bounty_c = function (p) { /* black sack with a skull */
    p.poly([[5, 7], [17, 7], [20, 16], [16, 21], [6, 21], [2, 16]], 'black'); p.rect(8, 3, 6, 4, 'black'); p.rect(7, 6, 8, 1, 'gold');
    skullFace(p, 10, 13, 'white'); p.disc(19, 4, 2.4, 'gold'); p.rect(19, 3, 1, 3, 'gold', 2);
    return { anim: 'rock' };
  };
  A.luck = function (p) { /* clover */
    p.line(11, 13, 14, 21, 'green', 2, 2);
    [[7, 7], [15, 7], [7, 15], [15, 15]].forEach(function (c) { p.disc(c[0], c[1], 4.3, 'green'); });
    p.disc(11, 11, 2, 'green', 2); p.rect(5, 5, 2, 1, 'green', 's'); p.rect(13, 5, 2, 1, 'green', 's');
    p.line(7, 7, 10, 10, 'green', 2); p.line(15, 7, 12, 10, 'green', 2); p.line(7, 15, 10, 12, 'green', 2); p.line(15, 15, 12, 12, 'green', 2);
    return { anim: 'bob' };
  };
  A.luck_b = function (p) { /* horseshoe */
    p.ring(11, 9, 8.6, 4.4, 'gold', null, 270, 90); p.rect(2, 9, 5, 10, 'gold'); p.rect(15, 9, 5, 10, 'gold');
    p.rect(2, 19, 5, 2, 'gold', 2); p.rect(15, 19, 5, 2, 'gold', 2);
    [[4, 12], [4, 16], [17, 12], [17, 16], [6, 5], [16, 5]].forEach(function (c) { p.set(c[0], c[1], 'iron', 2); });
    spark(p, 11, 15, true);
    return { anim: 'swing', pivot: [11, 1] };
  };
  A.luck_c = function (p) { /* two dice */
    p.poly([[1, 9], [9, 6], [12, 14], [4, 17]], 'white'); p.disc(4.5, 10.5, .8, 'red', 1); p.disc(6.5, 11.5, .8, 'red', 1); p.disc(8.6, 13, .8, 'red', 1);
    p.rect(11, 3, 9, 9, 'white'); p.rect(11, 11, 9, 1, 'white', 2); p.rect(12, 4, 2, 2, 'red', 1); p.rect(17, 9, 2, 2, 'red', 1);
    p.rect(12, 9, 2, 1, 'red', 1); p.rect(17, 4, 2, 2, 'red', 1); p.rect(14, 15, 8, 2, null);
    spark(p, 18, 17);
    return { anim: 'roll' };
  };
  A.elite = function (p) { /* violet flame */
    p.poly([[11, 1], [14, 6], [17, 4], [18, 12], [19, 16], [15, 21], [7, 21], [3, 16], [4, 10], [6, 13], [7, 6], [9, 8]], 'violet');
    p.poly([[11, 9], [14, 14], [14, 18], [11, 20], [8, 18], [8, 14]], 'violet', 0); p.poly([[11, 13], [12.5, 17], [11, 19], [9.5, 17]], 'white', 0);
    return { anim: 'flicker' };
  };
  A.boss = function (p) { /* horned red skull */
    p.poly([[1, 2], [6, 8], [4, 10]], 'paper'); p.poly([[21, 2], [16, 8], [18, 10]], 'paper'); p.set(2, 2, 'paper', 2); p.set(19, 2, 'paper', 2);
    p.disc(11, 11, 7.6, 'red'); p.rect(6, 15, 10, 6, 'red');
    p.rect(6, 10, 4, 3, 'dark', 2); p.rect(12, 10, 4, 3, 'dark', 2); p.set(7, 11, 'fx', 0); p.set(14, 11, 'fx', 0);
    p.rect(10, 14, 2, 2, 'dark', 2); for (var x = 7; x <= 15; x += 2) p.rect(x, 18, 1, 3, 'dark', 2);
    return { anim: 'shake' };
  };
  A.new = function (p) {
    var pts = []; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, r = i % 2 ? 7.2 : 10.4; pts.push([11 + Math.sin(a) * r, 11 - Math.cos(a) * r]); }
    p.poly(pts, 'gold'); p.rect(10, 5, 3, 8, 'white'); p.rect(10, 15, 3, 3, 'white'); p.rect(10, 5, 1, 8, 'white', 0);
    return { anim: 'pulse' };
  };
  A.locked = function (p) {
    p.ring(11, 9, 6.4, 3.8, 'iron', null, 270, 90); p.rect(5, 9, 3, 3, 'iron'); p.rect(14, 9, 3, 3, 'iron');
    p.rect(3, 10, 16, 11, 'gold'); p.rect(3, 10, 16, 1, 'gold', 0); p.disc(11, 14.5, 1.8, 'dark', 2); p.rect(10, 15, 2, 3, 'dark', 2);
    return { anim: 'swing', pivot: [11, 3] };
  };

  /* ================================================================ DIRECTION B: CARVED AND BRASS ================================================================ */
  /* the plaque: dark wood, bevel lit from top-left, grain, four rivets */
  function plaque(state) {
    var c = document.createElement('canvas'); c.width = c.height = G; var x = c.getContext('2d');
    var W = state === 'gold' ? ['#5A3A22', '#4A2C18', '#30180C'] : ['#5C3826', '#45281A', '#2C160C'];
    function px(a, b, col) { x.fillStyle = col; x.fillRect(a, b, 1, 1); }
    for (var j = 0; j < G; j++) for (var i = 0; i < G; i++) {
      var corner = (i === 0 || i === G - 1) && (j === 0 || j === G - 1);
      var edge = i === 0 || j === 0 || i === G - 1 || j === G - 1 || (i === 1 && j === 1) || (i === G - 2 && j === 1) || (i === 1 && j === G - 2) || (i === G - 2 && j === G - 2);
      if (corner) continue;
      if (edge) { px(i, j, state === 'gold' ? '#FFD23A' : INK); continue; }
      var top = j === 1 || i === 1 || (j === 2 && i === 2), bot = j === G - 2 || i === G - 2 || (j === G - 3 && i === G - 3);
      if (state === 'pressed') { var t = top; top = bot; bot = t; }
      var col = top ? '#8A5A38' : bot ? W[2] : (((j * 7 + (i >> 2) * 3) % 9 === 0) ? W[2] : (j % 5 === 2 ? W[0] : W[1]));
      px(i, j, col); }
    [[3, 3], [17, 3], [3, 17], [17, 17]].forEach(function (r) { px(r[0], r[1], '#FFE48A'); px(r[0] + 1, r[1], '#C08A30'); px(r[0], r[1] + 1, '#C08A30'); px(r[0] + 1, r[1] + 1, '#6A4210'); });
    return c;
  }
  var B = {};
  /* emblems: flat, front-on, symmetrical where possible, inside about x 4..17. 'brass' gets the emboss; enamel colours are inlays. */
  B.fist = function (p) {
    p.rect(6, 6, 10, 9, 'brass'); [7, 9.5, 12, 14.5].forEach(function (x) { p.disc(x + .5, 7, 1.6, 'brass'); });
    p.rect(9, 6, 1, 4, 'brass', 2); p.rect(11, 6, 1, 4, 'brass', 2); p.rect(13, 6, 1, 4, 'brass', 2);
    p.rect(6, 11, 7, 2, 'brass', 0); p.rect(6, 13, 8, 1, 'brass', 2);
    p.rect(6, 15, 10, 3, 'enR'); p.rect(6, 15, 10, 1, 'enR', 0);
  };
  B.sword = function (p) {
    p.poly([[10, 3], [12, 3], [12, 13], [10, 13]], 'enW'); p.poly([[10, 3], [11, 1.5], [12, 3]], 'enW', 0); p.rect(11, 4, 1, 9, 'enW', 2);
    p.rect(6, 13, 10, 2, 'brass'); p.rect(10, 15, 2, 3, 'brass'); p.disc(11, 19, 1.4, 'brass');
    p.set(6, 12, 'brass'); p.set(15, 12, 'brass');
  };
  B.fruit = function (p) {
    p.disc(11, 12, 6.4, 'enO'); p.ring(11, 12, 7.4, 6.4, 'brass');
    p.ring(9, 11, 2.4, 1.4, 'brass', null, 300, 200); p.ring(13.5, 14.5, 2, 1, 'brass', null, 300, 200);
    p.rect(10, 3, 2, 3, 'brass'); p.ell(14.5, 4.5, 2.5, 1.4, 'enG');
  };
  B.ultimate = function (p) { /* lightning bolt in a ring */
    p.ring(11, 11, 7.6, 6.2, 'brass'); p.disc(11, 11, 6.2, 'enC', 2);
    p.poly([[13, 3], [6, 12], [10, 12], [8, 19], [16, 9], [12, 9], [15, 3]], 'brass');
  };
  B.ultimate_b = function (p) { /* bomb */
    p.disc(10, 12.5, 6, 'enK'); p.ring(10, 12.5, 7, 6, 'brass'); p.rect(8, 4, 5, 2, 'brass'); p.line(12, 4, 15, 2, 'brass', null, 1);
    p.disc(16.5, 2.5, 1.6, 'enR', 0); p.rect(7, 9, 2, 2, 'enK', 0);
  };
  B.ultimate_c = function (p) { /* burst star */
    var pts = []; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, r = i % 2 ? 4.2 : 8.4; pts.push([11 + Math.sin(a) * r, 11 - Math.cos(a) * r]); }
    p.poly(pts, 'brass'); p.disc(11, 11, 3.2, 'enC'); p.set(10, 10, 'enC', 0);
  };
  B.wheel = function (p) {
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; p.line(11 + Math.sin(a) * 2, 11 - Math.cos(a) * 2, 11 + Math.sin(a) * 7.6, 11 - Math.cos(a) * 7.6, 'brass', null, 1); p.disc(11 + Math.sin(a) * 7.8, 11 - Math.cos(a) * 7.8, 1.2, 'brass'); }
    p.ring(11, 11, 5.8, 4.2, 'brass'); p.disc(11, 11, 1.8, 'enR');
  };
  function cameo(p, cx, cy, s, hair) { /* profile head facing right, s = scale 1 */
    p.disc(cx, cy, 4 * s, 'brass'); p.rect(Math.round(cx - 1.5 * s), Math.round(cy + 3 * s), Math.round(3 * s), Math.round(3 * s), 'brass');
    p.set(cx + 4 * s, cy + .5 * s, 'brass'); p.set(cx + 2 * s, cy - .5, 'brass', 2);
    p.poly([[cx - 4.6 * s, cy + 1 * s], [cx - 4.4 * s, cy - 3.6 * s], [cx - 1 * s, cy - 5.4 * s], [cx + 3.6 * s, cy - 4.6 * s], [cx + 3 * s, cy - 2.6 * s], [cx, cy - 2.4 * s], [cx - 1.6 * s, cy + 1 * s]], hair);
  }
  B.hero = function (p) { cameo(p, 11, 10, 1.4, 'enO'); p.rect(5, 17, 12, 2, 'brass'); };
  B.crew = function (p) { cameo(p, 6, 9, .9, 'enK'); cameo(p, 16, 9, .9, 'enK'); cameo(p, 11, 12, 1.1, 'enO'); p.rect(4, 18, 14, 1, 'brass'); };
  B.crew_b = function (p) { cameo(p, 7.5, 10, 1.1, 'enO'); cameo(p, 15, 10, 1.1, 'enK'); p.rect(3, 17, 16, 2, 'brass'); };
  B.crew_c = function (p) {
    function fig(x, y, en) { p.disc(x, y, 1.9, 'brass'); p.rect(Math.floor(x - 2), y + 2, 4, 5, en); p.rect(Math.floor(x - 2), y + 7, 1, 3, 'brass'); p.rect(Math.floor(x + 1), y + 7, 1, 3, 'brass'); }
    fig(6, 6, 'enG'); fig(16, 6, 'enB'); fig(11, 5, 'enR');
  };
  B.book = function (p) {
    p.rect(5, 3, 12, 16, 'brass'); p.rect(7, 5, 8, 12, 'enR'); p.rect(5, 3, 2, 16, 'brass', 2);
    p.disc(11, 10, 2.2, 'brass'); p.rect(12, 19, 2, 2, 'enC');
  };
  B.upgrades = function (p) {
    p.poly([[3, 14], [19, 14], [16, 18], [6, 18]], 'brass'); p.rect(10, 3, 2, 11, 'brass');
    p.poly([[11, 2], [17, 8], [14, 8], [14, 12], [8, 12], [8, 8], [5, 8]], 'enG');
  };
  B.board = function (p) {
    p.rect(3, 4, 16, 11, 'brass'); p.rect(5, 15, 2, 4, 'brass'); p.rect(15, 15, 2, 4, 'brass');
    p.rect(5, 6, 5, 7, 'enW'); p.rect(12, 6, 5, 7, 'enW'); p.rect(6, 8, 3, 1, 'enW', 2); p.rect(6, 10, 3, 1, 'enW', 2);
    skullMiniB(p, 13, 8);
  };
  function skullMiniB(p, x, y) { p.rect(x, y, 3, 2, 'enK', 1); p.set(x, y + 2, 'enK', 1); p.set(x + 2, y + 2, 'enK', 1); }
  B.shop = function (p) {
    for (var i = 0; i < 5; i++) p.rect(3 + i * 3, 3, 3, 4, i % 2 ? 'enW' : 'enR');
    p.rect(3, 7, 16, 1, 'brass'); p.rect(4, 8, 2, 9, 'brass'); p.rect(16, 8, 2, 9, 'brass'); p.rect(3, 13, 16, 5, 'brass');
    p.disc(9, 11, 1.8, 'brass'); p.disc(13, 11, 1.8, 'brass');
  };
  B.fishing = function (p) {
    p.ring(11, 15, 3, 1.8, 'brass', null, 90, 270); p.rect(13, 3, 1, 13, 'brass'); p.rect(12, 2, 3, 1, 'brass');
    p.ell(9, 9, 5, 3, 'enB'); p.poly([[3, 6], [5, 9], [3, 12]], 'enB'); p.set(12, 8, 'enB', 'k');
  };
  B.settings = function (p) {
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; p.disc(11 + Math.sin(a) * 6.6, 11 - Math.cos(a) * 6.6, 1.7, 'brass'); }
    p.disc(11, 11, 6, 'brass'); p.hole(11, 11, 2.4); p.ring(11, 11, 3.6, 2.4, 'brass', 2);
  };
  B.sound = function (p, off) {
    p.disc(10, 8, 3.6, 'brass'); p.poly([[6.5, 8], [13.5, 8], [15, 15], [5, 15]], 'brass'); p.rect(4, 15, 12, 1, 'brass'); p.disc(10, 17, 1.3, 'brass'); p.rect(9, 3, 2, 2, 'brass');
    if (!off) { p.ring(10, 11, 8.6, 7.6, 'brass', null, 50, 110); p.ring(10, 11, 6.4, 5.6, 'brass', null, 55, 105); }
    else p.line(4, 4, 18, 18, 'enR', null, 2);
  };
  B.back = function (p) { p.poly([[3, 11], [10, 4], [10, 8], [18, 8], [18, 14], [10, 14], [10, 18]], 'brass'); };
  B.restart = function (p) { p.ring(11, 11, 7.4, 4.6, 'brass', null, 45, 330); p.poly([[16, 2], [19, 10], [11, 8]], 'brass'); };
  B.roll = function (p) {
    p.ell(11, 11, 6, 8, 'brass'); p.clear(0, 0, 22, 4); p.clear(0, 18, 22, 4);
    [5, 10, 15].forEach(function (y) { p.rect(5, y, 12, 1, 'enK'); }); p.rect(8, 4, 6, 1, 'brass', 0);
    p.rect(9, 7, 1, 2, 'brass', 0); p.rect(9, 12, 1, 2, 'brass', 0);
  };
  B.haul = function (p) {
    p.poly([[4, 9], [6, 4], [16, 4], [18, 9]], 'brass'); p.rect(4, 10, 14, 8, 'brass'); p.rect(4, 13, 14, 1, 'brass', 2); p.rect(10, 12, 2, 3, 'enK');
    p.rect(6, 8, 10, 2, 'enW', 1); p.rect(8, 5, 6, 3, 'enW', 0);
  };
  B.haul_b = function (p) {
    p.poly([[6, 7], [16, 7], [19, 14], [16, 19], [6, 19], [3, 14]], 'brass'); p.rect(8, 4, 6, 3, 'brass'); p.rect(7, 7, 8, 1, 'enR');
    p.disc(11, 13, 2.6, 'enW'); p.rect(11, 12, 1, 3, 'enW', 2);
  };
  B.haul_c = function (p) {
    p.rect(4, 9, 14, 9, 'brass'); p.line(4, 9, 17, 17, 'brass', 2); p.poly([[3, 6], [14, 2], [15, 4], [4, 8]], 'brass'); p.rect(7, 6, 8, 2, 'enW', 0);
  };
  B.horn = function (p) {
    var pts = [[5, 5, 1.2], [5.5, 8, 1.5], [7, 11, 2], [9.5, 13, 2.5], [13, 13.5, 3], [16, 12.5, 3.6]];
    pts.forEach(function (q) { p.disc(q[0], q[1], q[2], 'brass'); }); p.ell(17, 12.5, 1.4, 3, 'enK', 1);
    p.line(6, 9, 7, 8, 'enC', null, 1); p.line(10, 11, 10, 15, 'enC', null, 1); p.line(13, 11, 13, 16, 'enC', null, 1);
    p.rect(4, 2, 2, 2, 'brass');
  };
  B.auto = function (p, off) {
    p.ring(11, 11, 7.6, 5.6, 'brass', null, 20, 160); p.ring(11, 11, 7.6, 5.6, 'brass', null, 200, 340);
    p.poly([[16, 14], [19, 8.5], [13, 9]], 'brass'); p.poly([[6, 8], [3, 13.5], [9, 13]], 'brass');
    p.poly([[9, 7.5], [14.5, 11], [9, 14.5]], off ? 'enK' : 'enG');
    if (off) p.line(4, 18, 18, 4, 'enR', null, 2);
  };
  B.auto_b = function (p, off) {
    p.disc(7, 7, 3.4, 'brass'); p.disc(15, 7, 3.4, 'brass'); p.hole(7, 7, 1.3); p.hole(15, 7, 1.3);
    p.rect(9, 5, 4, 4, 'brass'); p.rect(10, 9, 2, 6, 'brass'); p.rect(6, 15, 10, 3, off ? 'enK' : 'enG');
    if (off) p.line(4, 18, 18, 4, 'enR', null, 2);
  };
  B.auto_c = function (p, off) {
    p.rect(5, 3, 12, 2, 'brass'); p.rect(5, 17, 12, 2, 'brass');
    p.poly([[7, 5], [15, 5], [11.5, 11], [10.5, 11]], 'brass'); p.poly([[10.5, 11], [11.5, 11], [15, 17], [7, 17]], 'brass');
    p.poly([[9, 6], [13, 6], [11, 9]], off ? 'enK' : 'enG'); p.poly([[11, 13], [13.5, 16], [8.5, 16]], off ? 'enK' : 'enG');
    if (off) p.line(4, 18, 18, 4, 'enR', null, 2);
  };
  B.claim = function (p) {
    p.disc(11, 11, 7.4, 'brass'); p.disc(11, 11, 5.8, 'enG', 2);
    p.poly([[6, 11], [8, 9], [10, 11.5], [15, 6], [17, 8], [10, 15]], 'brass');
  };
  B.coin = function (p) { p.disc(11, 11, 7.6, 'brass'); p.ring(11, 11, 5.8, 4.9, 'brass', 2); anchor(p, 10.5, 11, 'brass', 2); };
  B.pearl = function (p) {
    var pts = []; for (var i = 0; i <= 8; i++) { var a = (-90 + i * 22.5) * Math.PI / 180; pts.push([11 + Math.sin(a) * 8, 13 - Math.cos(a) * 8]); }
    p.poly([[3, 13]].concat(pts.map(function (q) { return [q[0], 26 - q[1]]; })), 'brass');
    p.disc(11, 9, 4.4, 'enW'); p.rect(9, 7, 2, 1, 'enW', 0); for (var x = 6; x <= 16; x += 3) p.line(11, 19, x, 15, 'brass', 2);
  };
  B.gem = function (p) {
    p.poly([[11, 2], [18, 8], [11, 20], [4, 8]], 'brass'); p.poly([[11, 4], [16, 8.5], [11, 17], [6, 8.5]], 'enV');
    p.poly([[11, 4.5], [14, 8.5], [8, 8.5]], 'enV', 0); p.line(11, 9, 11, 16, 'enV', 2);
  };
  B.bounty = function (p) {
    p.rect(4, 2, 14, 18, 'brass'); p.rect(6, 4, 10, 1, 'brass', 2); skullFace(p, 10, 9, 'enW'); p.rect(6, 16, 10, 2, 'enR');
  };
  B.bounty_b = function (p) { p.disc(11, 11, 8, 'brass'); p.disc(11, 11, 6.4, 'enR', 1); skullFace(p, 10, 10, 'brass'); };
  B.bounty_c = function (p) {
    p.line(4, 4, 18, 18, 'brass', null, 2); p.line(18, 4, 4, 18, 'brass', null, 2);
    skullFace(p, 10, 9, 'enW'); p.disc(5, 19, 1.6, 'brass'); p.disc(17, 19, 1.6, 'brass');
  };
  B.luck = function (p) {
    [[8, 8], [14, 8], [8, 14], [14, 14]].forEach(function (c) { p.disc(c[0], c[1], 3.6, 'enG'); });
    p.line(11, 11, 14, 20, 'brass', null, 2); p.disc(11, 11, 1.5, 'brass');
    [[8, 8], [14, 8], [8, 14], [14, 14]].forEach(function (c) { p.line(c[0], c[1], 11, 11, 'enG', 2); });
  };
  B.luck_b = function (p) {
    p.ring(11, 9, 7.4, 3.8, 'brass', null, 270, 90); p.rect(3, 9, 4, 9, 'brass'); p.rect(15, 9, 4, 9, 'brass');
    [[4, 11], [4, 15], [16, 11], [16, 15]].forEach(function (c) { p.set(c[0], c[1], 'enK', 1); }); p.disc(11, 15, 1.5, 'enG');
  };
  B.luck_c = function (p) {
    p.rect(3, 8, 9, 9, 'brass'); p.rect(11, 4, 8, 8, 'brass');
    p.rect(5, 10, 2, 2, 'enK'); p.rect(9, 14, 2, 2, 'enK'); p.rect(7, 12, 1, 1, 'enK'); p.rect(13, 6, 1, 1, 'enG'); p.rect(16, 9, 1, 1, 'enG');
  };
  B.elite = function (p) {
    p.poly([[11, 2], [14, 7], [16, 5], [17, 13], [15, 19], [7, 19], [5, 13], [6, 7], [8, 9]], 'brass');
    p.poly([[11, 8], [14, 13], [13.5, 17], [8.5, 17], [8, 13]], 'enV');
  };
  B.boss = function (p) {
    p.poly([[2, 3], [7, 8], [5, 10]], 'brass'); p.poly([[20, 3], [15, 8], [17, 10]], 'brass');
    p.disc(11, 11, 6.4, 'brass'); p.rect(7, 14, 8, 5, 'brass');
    p.rect(7, 10, 3, 3, 'enR'); p.rect(12, 10, 3, 3, 'enR'); p.rect(10, 14, 2, 1, 'brass', 2); for (var x = 8; x <= 14; x += 2) p.rect(x, 17, 1, 2, 'brass', 2);
  };
  B.new = function (p) {
    var pts = []; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, r = i % 2 ? 6 : 8.8; pts.push([11 + Math.sin(a) * r, 11 - Math.cos(a) * r]); }
    p.poly(pts, 'brass'); p.rect(10, 5, 2, 7, 'enR'); p.rect(10, 14, 2, 2, 'enR');
  };
  B.locked = function (p) {
    p.ring(11, 9, 5.4, 3.2, 'brass', null, 270, 90); p.rect(6, 9, 2, 2, 'brass'); p.rect(14, 9, 2, 2, 'brass');
    p.rect(4, 10, 14, 9, 'brass'); p.disc(11, 13.5, 1.6, 'enK'); p.rect(10, 14, 2, 3, 'enK');
  };

  /* ---------------------------------------------------------------- REDRAWS, round 1 (after looking at the first sheets at 8x) ---------------------------------------------------------------- */
  function fistShape(p, mat, wrap) {
    p.rect(4, 8, 13, 8, mat);
    [[5.5, 7.6], [8.5, 6.6], [11.5, 6.6], [14.5, 7.6]].forEach(function (f) { p.disc(f[0], f[1], 1.7, mat); p.rect(Math.floor(f[0]) - 1, Math.floor(f[1]), 3, 3, mat); });
    p.rect(7, 7, 1, 4, mat, 2); p.rect(10, 6, 1, 5, mat, 2); p.rect(13, 7, 1, 4, mat, 2);
    p.set(5, 7, mat, 's'); p.set(8, 6, mat, 's'); p.set(11, 6, mat, 's'); p.set(14, 7, mat, 's');
    p.ell(8.5, 12.5, 5, 1.8, mat, 0); p.rect(4, 14, 10, 1, mat, 2); p.set(13, 12, mat, 2); p.set(13, 13, mat, 2);
    p.rect(16, 9, 1, 7, mat, 2);
    p.rect(6, 16, 9, 4, wrap); p.rect(6, 16, 9, 1, wrap, 0); p.set(8, 18, wrap, 2); p.set(9, 17, wrap, 2); p.set(12, 18, wrap, 2); p.set(13, 17, wrap, 2);
  }
  A.fist = function (p) { fistShape(p, 'skin', 'red'); p.set(12, 12, 'pink', 0); p.rect(0, 9, 2, 1, 'fx', 1); p.rect(0, 12, 2, 1, 'fx', 1); return { anim: 'punch' }; };
  B.fist = function (p) { fistShape(p, 'brass', 'enR'); };
  A.claim = function (p) { /* a cupped hand, palm up, a coin dropping in */
    p.disc(11, 7, 4.4, 'gold'); p.rect(10, 5, 2, 4, 'gold', 2); p.set(9, 4, 'gold', 's'); p.rect(10, 0, 2, 1, 'fx', 1); p.rect(5, 2, 1, 2, 'fx', 1); p.rect(16, 2, 1, 2, 'fx', 1);
    p.rect(3, 11, 3, 6, 'skin'); p.disc(4.5, 11, 1.5, 'skin');
    p.rect(15, 10, 5, 7, 'skin'); p.disc(16, 10, 1.2, 'skin'); p.disc(18.5, 10, 1.2, 'skin'); p.rect(17, 10, 1, 6, 'skin', 2); p.rect(15, 13, 5, 1, 'skin', 2);
    p.poly([[3, 14], [20, 14], [18, 19], [5, 19]], 'skin'); p.rect(6, 14, 9, 1, 'skin', 2);
    p.rect(5, 19, 13, 3, 'blue'); p.rect(5, 19, 13, 1, 'blue', 0);
    return { anim: 'bob' };
  };
  function hornCurve(p, mat, band, inner) {
    var P0 = [3, 3], P1 = [3.5, 15], P2 = [15.5, 12.5], i, prev;
    for (i = 0; i <= 40; i++) { var t = i / 40, u = 1 - t, x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]; p.disc(x, y, 1.1 + t * t * 3.6, mat); }
    p.ell(17, 12.3, 2.2, 4.8, mat, 0); p.ell(17.6, 12.6, 1.3, 3.4, inner, 1);
    [.38, .6, .8].forEach(function (t) { var u = 1 - t, x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1], r = 1.1 + t * t * 3.6;
      var dx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), dy = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      p.line(x - nx * r, y - ny * r, x + nx * r, y + ny * r, band, null, 1); });
  }
  A.horn = function (p) { hornCurve(p, 'paper', 'teal', 'dark'); p.set(2, 2, 'gold', 0); p.set(3, 2, 'gold', 1);
    p.ring(17, 12.5, 6.2, 5.3, 'fx', 1, 20, 70); p.ring(17, 12.5, 6.2, 5.3, 'fx', 1, 110, 160); return { anim: 'swing', pivot: [3, 3] }; };
  B.horn = function (p) { hornCurve(p, 'brass', 'enC', 'enK'); };
  (function () { var k = A.auto; A.auto = A.auto_b; A.auto_b = k; })();
  A.luck_c = function (p) {
    p.poly([[2, 10], [4, 8], [12, 8], [10, 10]], 'white', 0); p.rect(2, 10, 8, 8, 'white', 1); p.poly([[10, 10], [12, 8], [12, 16], [10, 18]], 'white', 2);
    p.rect(3, 11, 2, 2, 'red', 1); p.rect(7, 15, 2, 2, 'red', 1);
    p.poly([[11, 4], [13, 2], [20, 2], [18, 4]], 'white', 0); p.rect(11, 4, 7, 7, 'white', 1); p.poly([[18, 4], [20, 2], [20, 9], [18, 11]], 'white', 2);
    p.rect(12, 5, 2, 2, 'red', 1); p.rect(15, 8, 2, 2, 'red', 1); p.rect(15, 5, 2, 2, 'red', 1); p.rect(12, 8, 2, 2, 'red', 1);
    spark(p, 17, 16, true);
    return { anim: 'roll' };
  };
  B.luck_c = function (p) {
    p.rect(3, 10, 8, 8, 'brass'); p.rect(13, 4, 7, 7, 'brass');
    p.rect(4, 11, 2, 2, 'enK'); p.rect(8, 15, 2, 2, 'enK'); p.rect(14, 5, 2, 2, 'enR'); p.rect(17, 8, 2, 2, 'enR');
  };
  function face(p, cx, cy, r, hair, kind) {
    p.disc(cx, cy, r, 'brass');
    if (kind === 'spike') p.poly([[cx - r - .6, cy + 1], [cx - r - 1.6, cy - r + .5], [cx - r / 2, cy - r + .2], [cx - r / 2 - 1, cy - r - 2.2], [cx + .5, cy - r - .4], [cx + r / 3, cy - r - 2.8], [cx + r / 2 + 1, cy - r], [cx + r + 1.8, cy - r - .6], [cx + r + .6, cy + .5], [cx + r - .6, cy - r / 4], [cx + 1, cy - r / 2.6], [cx - r + .6, cy - r / 4]], hair);
    else { p.ell(cx, cy - r * .55, r + .6, r * .6, hair); }
    var e = Math.max(1, Math.round(r / 3)); p.rect(Math.round(cx - r / 2.2 - .5), Math.round(cy + .2), 1, e, 'enK', 1); p.rect(Math.round(cx + r / 2.2 - .5), Math.round(cy + .2), 1, e, 'enK', 1);
  }
  B.hero = function (p) { face(p, 11, 12, 5.6, 'enO', 'spike'); p.rect(6, 18, 10, 2, 'enC'); };
  B.crew = function (p) { face(p, 5.5, 9, 3.4, 'enK', 'cap'); face(p, 16.5, 9, 3.4, 'enR', 'cap'); face(p, 11, 13, 4.4, 'enO', 'spike'); p.rect(6, 18, 10, 2, 'enC'); };
  B.crew_b = function (p) { face(p, 7, 11, 4.4, 'enO', 'spike'); face(p, 15.5, 11, 4.4, 'enK', 'cap'); p.rect(3, 16, 7, 3, 'enR'); p.rect(12, 16, 7, 3, 'enB'); };
  B.luck = function (p) {
    p.line(11, 12, 14, 19, 'brass', null, 2);
    [[7.5, 7.5], [14.5, 7.5], [7.5, 14.5], [14.5, 14.5]].forEach(function (c) { p.disc(c[0], c[1], 4, 'brass'); });
    [[7.5, 7.5], [14.5, 7.5], [7.5, 14.5], [14.5, 14.5]].forEach(function (c) { p.disc(c[0], c[1], 2.3, 'enG'); });
    p.disc(11, 11, 1.4, 'brass', 2);
  };
  B.wheel = function (p) {
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; p.line(11 + Math.sin(a) * 2, 11 - Math.cos(a) * 2, 11 + Math.sin(a) * 8, 11 - Math.cos(a) * 8, 'brass', null, 1); p.disc(11 + Math.sin(a) * 8.2, 11 - Math.cos(a) * 8.2, 1.3, 'brass'); }
    p.ring(11, 11, 6.4, 4.2, 'brass'); p.ring(11, 11, 5.6, 5, 'brass', 2, 90, 270); p.disc(11, 11, 2, 'enR');
  };
  B.pearl = function (p) {
    p.ring(11, 14, 9, 0, 'brass', null, 270, 90); p.rect(8, 14, 6, 4, 'brass');
    for (var a = -70; a <= 70; a += 28) { var r = a * Math.PI / 180; p.line(11, 14, 11 + Math.sin(r) * 8, 14 - Math.cos(r) * 8, 'brass', 2); }
    p.disc(11, 15, 3.6, 'enW'); p.rect(9, 13, 2, 1, 'enW', 0);
  };

  /* ---------------------------------------------------------------- REDRAWS, round 2: the five most confusable (from confuse.txt + squint.png) ---------------------------------------------------------------- */
  A.coin = function (p) { /* a coin standing at a tilt, edge showing: a tall oval, not a round blob like the gear */
    p.ell(12.5, 11, 6.2, 9, 'gold', 2); p.ell(11, 11, 6.2, 9, 'gold'); p.ell(11, 11, 4.2, 6.8, 'gold', 2); p.ell(11, 11, 3.4, 6, 'gold', 1);
    p.rect(10, 6, 2, 10, 'gold', 2); p.rect(8, 8, 6, 1, 'gold', 2); p.rect(8, 14, 1, 1, 'gold', 2); p.rect(13, 14, 1, 1, 'gold', 2); p.rect(9, 15, 4, 1, 'gold', 2);
    p.rect(7, 5, 1, 3, 'gold', 's'); spark(p, 19, 3);
    return { anim: 'flip' };
  };
  function star4(p, cx, cy, R, r, mat) { var pts = []; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r : R; pts.push([cx + Math.sin(a) * q, cy - Math.cos(a) * q]); } p.poly(pts, mat); }
  A.new = function (p) { /* a four-point sparkle with "!" */
    star4(p, 11, 11, 10.8, 4.6, 'gold'); p.rect(10, 5, 2, 7, 'red'); p.rect(10, 14, 2, 2, 'red'); spark(p, 19, 18);
    return { anim: 'pulse' };
  };
  B.new = function (p) { star4(p, 11, 11, 9.4, 4.2, 'brass'); p.rect(10, 6, 2, 6, 'enR'); p.rect(10, 13, 2, 2, 'enR'); };
  B.coin = function (p) { /* a coin with a dark inlaid ring and an anchor (the round shapes that were near it, claim and ultimate, are no longer round) */
    p.disc(11, 11, 8, 'brass'); p.ring(11, 11, 6, 4.8, 'enK', 1); anchor(p, 10.5, 11, 'brass', 2); p.set(6, 5, 'brass', 's'); p.set(5, 6, 'brass', 's');
  };
  B.claim = function (p) { /* a bold tick, green enamel inside brass */
    p.poly([[2, 11], [6, 7], [9, 10.5], [16, 3], [20, 7], [9, 18]], 'brass'); p.poly([[4.5, 11], [6, 9.5], [9, 13], [16, 5.6], [17.5, 7], [9, 15.5]], 'enG');
  };
  B.ultimate = function (p) { /* a big bolt, cyan enamel inside brass */
    p.poly([[13, 1], [4, 12], [10, 12], [7, 21], [18, 8], [12, 8], [16, 1]], 'brass'); p.poly([[13.5, 3], [7, 10.5], [12, 10.5], [10, 17], [15.5, 9.5], [10, 9.5], [14.5, 3]], 'enC');
  };

  /* ---------------------------------------------------------------- the fixed list ---------------------------------------------------------------- */
  var LIST = [
    ['fist', 'fighting style', 'skill'], ['sword', 'weapon', 'skill'], ['fruit', 'fruit', 'skill'], ['ultimate', 'ultimate', 'skill'],
    ['wheel', 'menu', 'nav'], ['hero', 'hero', 'nav'], ['crew', 'crew', 'nav'], ['book', 'collection', 'nav'], ['upgrades', 'ship upgrades', 'nav'],
    ['board', 'bounty board', 'nav'], ['shop', 'shop', 'nav'], ['fishing', 'fishing', 'nav'], ['settings', 'settings', 'nav'], ['sound', 'sound on/off', 'nav'],
    ['back', 'back', 'nav'], ['restart', 'restart', 'nav'],
    ['roll', 'roll', 'act'], ['haul', 'open haul', 'act'], ['horn', 'Sea King horn', 'act'], ['auto', 'auto on/off', 'act'], ['claim', 'claim', 'act'],
    ['coin', 'coin', 'cur'], ['pearl', 'pearl', 'cur'], ['gem', 'premium gem', 'cur'], ['bounty', 'bounty', 'cur'], ['luck', 'luck', 'cur'],
    ['elite', 'elite', 'mark'], ['boss', 'boss', 'mark'], ['new', 'new', 'mark'], ['locked', 'locked', 'mark']
  ];
  var HARD = ['ultimate', 'haul', 'luck', 'bounty', 'crew', 'auto'];
  var DIRS = { A: A, B: B };
  var cache = {};

  function draw(dir, id, variant) { /* variant: 'off' for sound/auto */
    var key = dir + id + (variant || ''); if (cache[key]) return cache[key];
    var p = new Pix(), info = DIRS[dir][id](p, variant === 'off') || {}, c;
    if (dir === 'A') { c = render(p, { loBand: 1 }); }
    else { c = composeB(p, 'idle'); }
    c.info = info; return (cache[key] = c);
  }
  function composeB(p, state) {
    var em = render(p, { loBand: 1 }), c = plaque(state), x = c.getContext('2d');
    if (state === 'pressed') { x.drawImage(em, 1, 1); return c; }
    /* drop shadow: emblem mask moved down-right in the darkest wood */
    var s = document.createElement('canvas'); s.width = s.height = G; var sx = s.getContext('2d'); sx.drawImage(em, 0, 0);
    sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#1C0C04'; sx.fillRect(0, 0, G, G);
    x.drawImage(s, 1, 1); x.drawImage(em, 0, 0);
    if (state === 'disabled') tarnish(c);
    return c;
  }
  function tarnish(c) { var x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    for (var i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; var l = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11; l = l * .55 + 30; a[i] = l * .9; a[i + 1] = l * 1.0; a[i + 2] = l * .95; }
    x.putImageData(d, 0, 0); }
  function greyCopy(src, k) { var c = document.createElement('canvas'); c.width = src.width; c.height = src.height; var x = c.getContext('2d'); x.drawImage(src, 0, 0);
    var d = x.getImageData(0, 0, c.width, c.height), a = d.data; for (var i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; var l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) * (k || .6) + 30; a[i] = l * .9; a[i + 1] = l * .95; a[i + 2] = l * 1.1; }
    x.putImageData(d, 0, 0); return c; }
  /* the B button states */
  function drawB(id, state, variant) { var p = new Pix(); B[id](p, variant === 'off'); return composeB(p, state); }

  /* ---------- skill states on one icon (26 x 26: 2 px room for the gold rim) ---------- */
  var HAND = ['..kk.....', '.kwwk....', '.kwwk....', '.kwwkkk..', '.kwwwwwkk', 'kkwwwwwwk', 'kwwwwwwwk', '.kwwwwwk.', '..kwwwk..', '..kkkkk..'];
  var LOCKB = ['..kkk..', '.kiiik.', '.ki.ik.', 'kkkkkkk', 'kgggggk', 'kggkggk', 'kgggggk', 'kkkkkkk'];
  function stamp(x, map, ox, oy, pal) { map.forEach(function (r, j) { for (var i = 0; i < r.length; i++) { var ch = r.charAt(i); if (ch === '.') continue; x.fillStyle = pal[ch]; x.fillRect(ox + i, oy + j, 1, 1); } }); }
  function stateIcon(dir, id, st, frac) {
    var S = 26, c = document.createElement('canvas'); c.width = c.height = S; var x = c.getContext('2d'), ic = draw(dir, id);
    if (st === 'ready') x.drawImage(ic, 2, 2);
    else if (st === 'locked') { x.drawImage(greyCopy(ic, .5), 2, 2); stamp(x, LOCKB, 18, 17, { k: INK, i: '#C4CCDC', g: '#F2B230' }); }
    else if (st === 'cooling') { /* dark copy, the ready part wipes in clockwise from the top */
      var g = greyCopy(ic, .38); x.drawImage(g, 2, 2);
      var d0 = x.getImageData(0, 0, S, S), tmp = document.createElement('canvas'); tmp.width = tmp.height = S; var tx = tmp.getContext('2d'); tx.drawImage(ic, 2, 2);
      var d1 = tx.getImageData(0, 0, S, S); for (var j = 0; j < S; j++) for (var i = 0; i < S; i++) { var a = (Math.atan2(i + .5 - 13, 13 - j - .5) / (2 * Math.PI) + 1) % 1; if (a < frac) { var o = (j * S + i) * 4; for (var k = 0; k < 4; k++) d0.data[o + k] = d1.data[o + k]; } }
      x.putImageData(d0, 0, 0);
      /* the sweep hand: a 1 px light line from the centre to the rim at the current angle */
      var an = frac * 2 * Math.PI; x.fillStyle = '#FFF2A0'; for (var r = 3; r < 12; r++) x.fillRect(Math.floor(13 + Math.sin(an) * r), Math.floor(13 - Math.cos(an) * r), 1, 1);
    }
    else if (st === 'tap') { /* gold rim round the silhouette + a pointing hand */
      var m = document.createElement('canvas'); m.width = m.height = S; var mx = m.getContext('2d'); mx.drawImage(ic, 2, 2);
      var md = mx.getImageData(0, 0, S, S).data, rim = x.createImageData(S, S);
      for (j = 0; j < S; j++) for (i = 0; i < S; i++) { if (md[(j * S + i) * 4 + 3]) continue; var hit = 0;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = i + dx, Y = j + dy; if (X >= 0 && Y >= 0 && X < S && Y < S && md[(Y * S + X) * 4 + 3]) hit = 1; }
        if (hit) { o = (j * S + i) * 4; rim.data[o] = 255; rim.data[o + 1] = 214; rim.data[o + 2] = 58; rim.data[o + 3] = 255; } }
      x.putImageData(rim, 0, 0); x.drawImage(ic, 2, 2); stamp(x, HAND, 16, 15, { k: INK, w: '#FFFFFF' });
    }
    return c;
  }

  function emblem(id, variant) { var p = new Pix(); B[id](p, variant === 'off'); return render(p, { loBand: 1 }); }
  window.ICONS = { emblem: emblem, G: G, LIST: LIST, HARD: HARD, draw: draw, drawB: drawB, stateIcon: stateIcon, greyCopy: greyCopy, plaque: plaque, M: M, INK: INK };
})();
