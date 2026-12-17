/* c276 busts.js: the 8 card portraits, hand-written as hard pixel shapes (80 x 84 art px, shown at 3 screen px per art px).
   Each part is its own layer with the game's dark rim (#0A1226), then stacked: back props, body, head + face, front hair, front props. */
(function () {
  'use strict';
  var X = window.PIX, OUT = X.OUT, W = 80, H = 84;
  var SK = { tan: ['#E2A06C', '#B8703F', '#F4C08E'], fair: ['#FFD8B4', '#E3A27C', '#FFEBD2'], pale: ['#EFE2DE', '#BFA9BE', '#FFFFFF'], old: ['#D99A6C', '#A9683F', '#EDB98A'] };
  function part(fn, noOut) { var l = X.L(W, H); fn(l); if (!noOut) l.outline(OUT); return l; }
  function stack(list) { var o = X.L(W, H); list.forEach(function (l) { if (l) l.onto(o); }); return o; }
  /* the head: a round skull, cheeks and a small pointed chin (anime), ears, neck */
  function head(l, sk, o) { o = o || {}; var b = sk[0], s = sk[1];
    l.rect(35, 56, 10, 9, s); l.rect(35, 60, 10, 5, b);                                   // neck (shadow under the chin)
    l.ell(22.5, 45, 2.6, 4, b); l.ell(57.5, 45, 2.6, 4, b); l.px(22, 45, s).px(22, 46, s).px(57, 45, s).px(57, 46, s);
    l.ell(40, 36, 17, 15, b); l.poly([[23, 36], [23, 47], [27, 54], [34, 59], [40, 60.5], [46, 59], [53, 54], [57, 47], [57, 36]], b);
    l.atop(function () { l.poly([[50, 50], [57, 40], [57, 48], [53, 54], [46, 59], [40, 60.5], [44, 57]], s); if (o.brimShade) l.rect(20, 20, 40, o.brimShade - 20, s); l.px(41, 49, s).px(41, 50, s).px(40, 50, s); });
  }
  function eye(l, x, y, dir, o) { var st = o.style || 'big', lash = o.lash || '#1A1430', iD = o.iris[0], iL = o.iris[1], wh = o.white || '#FFFFFF', ex = dir < 0 ? x - 5 : x + 4;
    if (st === 'big') { l.rect(x - 4, y - 5, 8, 2, lash); l.px(ex, y - 4, lash).px(ex, y - 3, lash); l.rect(x - 4, y - 3, 8, 6, wh); l.rect(x - 3, y - 3, 6, 6, iL); l.rect(x - 3, y - 3, 6, 2, iD); l.rect(x - 1, y - 2, 2, 3, '#0A1226'); l.rect(x - 3, y - 3, 2, 2, '#FFFFFF'); l.px(x + 1, y + 1, '#FFFFFF'); l.rect(x - 3, y + 3, 6, 1, o.under || '#B8703F'); if (o.slit) { l.rect(x - 1, y - 2, 2, 3, iL); l.rect(x - 1, y - 3, 1, 6, '#0A1226'); } }
    else if (st === 'sharp') { l.rect(x - 4, y - 3, 8, 1, lash); l.rect(x - 4, y - 4, 4, 1, dir < 0 ? 0 : lash); if (dir < 0) l.rect(x - 4, y - 4, 5, 1, lash); else { l.rect(x - 4, y - 4, 4, 1, o.skin); l.rect(x - 1, y - 4, 5, 1, lash); } l.px(ex, y - 3, lash); l.rect(x - 4, y - 2, 8, 3, wh); l.rect(x - 2, y - 2, 4, 3, iL); l.rect(x - 2, y - 2, 4, 1, iD); l.rect(x - 1, y - 1, 2, 2, '#0A1226'); l.px(x - 2, y - 2, '#FFFFFF'); }
    else if (st === 'happy') { l.line(x - 4, y, x - 1, y - 3, lash, 1); l.line(x - 1, y - 3, x + 3, y, lash, 1); l.line(x - 4, y + 1, x - 1, y - 2, lash, 1); l.line(x - 1, y - 2, x + 3, y + 1, lash, 1); }
    else if (st === 'tired') { l.rect(x - 4, y - 3, 8, 2, lash); l.px(ex, y - 2, lash); l.rect(x - 4, y - 1, 8, 4, wh); l.rect(x - 2, y - 1, 5, 4, iL); l.rect(x - 2, y - 1, 5, 1, iD); l.rect(x - 1, y, 2, 2, '#0A1226'); l.px(x - 2, y, '#FFFFFF'); l.rect(x - 3, y + 4, 6, 1, o.bag || '#8E7FA6'); l.rect(x - 2, y + 5, 4, 1, o.bag || '#8E7FA6'); }
  }
  function brow(l, x, y, dir, slope, c, len) { len = len || 7; for (var i = 0; i < len; i++) { var xx = dir < 0 ? x + 3 - i : x - 3 + i; l.rect(xx, Math.round(y - slope * i / (len - 1)), 1, 2, c); } }   // i = 0 at the nose side; slope > 0 = rising outward (angry is negative)

  var B = {};
  /* ---------- KNOX: the hot-blooded brawler (RARE) ---------- */
  B.knox = function (v) { var sk = SK.tan, hb = '#D8343E', hs = '#8E1A34', hl = '#FF8A70', red = '#F4EEDD', redS = '#B8AE94';
    var body = part(function (l) { l.poly([[8, 84], [10, 72], [22, 65], [34, 63], [46, 63], [58, 65], [70, 72], [72, 84]], sk[0]); l.atop(function () { l.poly([[46, 63], [58, 65], [70, 72], [72, 84], [60, 84], [56, 70]], sk[1]); l.rect(35, 63, 10, 3, sk[1]); l.poly([[22, 65], [27, 65], [50, 84], [44, 84]], '#7A4A2A'); l.poly([[23, 65], [25, 65], [47, 84], [45, 84]], '#A8703C'); l.rect(34, 74, 3, 3, '#F2C84B'); });
      /* shark-tooth cord */ l.atop(function () { l.curve([30, 64], [40, 72], [50, 64], '#5A3A2A', 1); l.poly([[38, 68], [42, 68], [40, 73]], '#FFFFFF'); l.px(35, 67, '#FFFFFF').px(35, 68, '#FFFFFF').px(45, 67, '#FFFFFF').px(45, 68, '#FFFFFF'); }); });
    var hd = part(function (l) { head(l, sk); eye(l, 32, 45, -1, { iris: ['#0E7C86', '#3CE0D0'], under: sk[1] }); eye(l, 48, 45, 1, { iris: ['#0E7C86', '#3CE0D0'], under: sk[1] });
      brow(l, 32, 38, -1, 3, '#6E1428', 8); brow(l, 48, 38, 1, 3, '#6E1428', 8);
      l.rect(34, 52, 12, 5, '#5A1A24'); l.rect(35, 52, 10, 2, '#FFFFFF'); l.rect(37, 55, 6, 2, '#E8707A'); l.px(33, 51, '#5A1A24').px(46, 51, '#5A1A24'); l.px(33, 52, sk[0]);   // a huge open grin
      l.rect(37, 47, 7, 2, '#FFF4DC'); l.px(37, 47, '#D8C8A8').px(43, 48, '#D8C8A8');                                                                                 // the plaster on his nose
      l.rect(27, 49, 3, 1, '#E8707A'); l.rect(50, 49, 3, 1, '#E8707A'); });
    var hair = part(function (l) { l.poly([[20, 34], [12, 27], [19, 25], [12, 13], [23, 19], [20, 5], [30, 15], [31, 1], [38, 13], [43, 2], [46, 14], [54, 6], [54, 17], [63, 12], [59, 23], [67, 24], [60, 34]], hb); l.rect(20, 34, 4, 11, hb); l.rect(56, 34, 4, 9, hb);
      l.atop(function () { l.poly([[54, 6], [54, 17], [63, 12], [59, 23], [67, 24], [60, 34], [52, 34], [50, 16]], hs); l.rect(56, 34, 4, 9, hs); l.poly([[20, 34], [12, 27], [19, 25], [24, 34]], hs); l.poly([[30, 6], [32, 3], [35, 16], [31, 22]], hl); l.poly([[20, 9], [22, 9], [27, 21], [24, 24]], hl); l.poly([[42, 7], [44, 4], [44, 18], [41, 22]], hl); l.rect(20, 34, 4, 2, hs); }); });
    var band = part(function (l) { l.poly([[20, 30], [60, 30], [61, 36], [19, 36]], red); l.atop(function () { l.rect(19, 35, 43, 1, redS); l.rect(20, 32, 41, 2, '#3E8AE6'); });
      l.poly([[59, 31], [66, 28], [76, 20], [78, 25], [68, 33], [61, 36]], red); l.poly([[60, 34], [70, 36], [77, 44], [73, 46], [66, 40], [60, 37]], redS); l.rect(58, 30, 5, 6, redS); });
    var tuft = part(function (l) { l.poly([[25, 28], [28, 38], [31, 28]], hb); l.poly([[31, 28], [34, 35], [36, 28]], hb); l.poly([[47, 28], [50, 36], [52, 28]], hb); });
    var fist = part(function (l) { l.poly([[2, 84], [4, 70], [16, 68], [20, 84]], sk[0]); l.ell(11, 62, 10, 9, sk[0]); l.atop(function () { l.rect(2, 62, 20, 1, sk[1]); l.rect(6, 56, 1, 6, sk[1]); l.rect(11, 55, 1, 7, sk[1]); l.rect(16, 56, 1, 6, sk[1]); l.poly([[14, 68], [21, 62], [21, 72], [16, 72]], sk[1]);
        for (var i = 0; i < 3; i++) { var y = 71 + i * 5; l.poly([[1, y + 3], [22, y - 2], [22, y + 1], [1, y + 6]], '#3A4660'); for (var x = 2; x < 21; x += 5) { var yy = Math.round(y + 3 - (x - 1) * 5 / 21); l.rect(x, yy, 3, 3, '#C6D2E4'); l.px(x, yy, '#FFFFFF'); l.px(x + 1, yy + 1, '#3A4660'); } } l.rect(7, 59, 9, 3, '#FFF4DC'); l.px(7, 59, '#D8C8A8').px(15, 61, '#D8C8A8'); }); });
    return stack([body, hd, hair, band, tuft, fist]); };

  /* ---------- VESPER: the cold genius strategist (EPIC) ---------- */
  B.vesper = function () { var sk = SK.fair, hb = '#2F3E86', hs = '#18204E', hl = '#6F8CE8', navy = '#1F2A5C', navyS = '#121A3E', brass = '#E0A93A', brassS = '#946020';
    var back = part(function (l) { l.poly([[19, 34], [23, 18], [40, 12], [57, 18], [61, 34], [63, 60], [56, 66], [24, 66], [17, 60]], hb); l.atop(function () { l.poly([[50, 14], [57, 18], [61, 34], [63, 60], [56, 66], [50, 66]], hs); l.rect(17, 58, 46, 8, hs); }); });
    var body = part(function (l) { l.poly([[6, 84], [9, 73], [24, 66], [35, 64], [45, 64], [56, 66], [71, 73], [74, 84]], navy); l.atop(function () { l.poly([[56, 66], [71, 73], [74, 84], [58, 84]], navyS); l.poly([[35, 64], [45, 64], [42, 84], [38, 84]], '#F4EEDD'); l.poly([[40, 70], [44, 64], [45, 64], [42, 84], [40, 84]], '#C9C0A8');
        l.poly([[28, 62], [35, 64], [38, 78], [30, 70]], '#2C3A78'); l.poly([[52, 62], [45, 64], [42, 78], [50, 70]], '#2C3A78'); l.rect(31, 78, 2, 2, brass); l.rect(47, 78, 2, 2, brass); l.rect(9, 73, 14, 2, brass); l.rect(57, 73, 14, 2, brassS); for (var x = 9; x < 22; x += 3) l.rect(x, 75, 2, 3, brass); }); });
    var hd = part(function (l) { head(l, sk); eye(l, 32, 45, -1, { style: 'sharp', iris: ['#2A66C8', '#9FE0FF'], skin: sk[0] }); brow(l, 32, 39, -1, -1, hs, 7); brow(l, 48, 39, 1, -1, hs, 7);
      l.rect(38, 54, 5, 1, '#9A4A50'); l.px(43, 53, '#9A4A50'); });
    var fringe = part(function (l) { l.poly([[21, 38], [22, 24], [40, 15], [58, 24], [59, 38], [55, 38], [53, 31], [49, 38], [44, 38], [41, 32], [37, 38], [31, 38], [29, 32], [26, 38]], hb);
      l.poly([[20, 36], [26, 36], [25, 58], [21, 61]], hb); l.poly([[54, 36], [60, 36], [60, 61], [55, 58]], hb);
      l.atop(function () { l.poly([[24, 24], [40, 20], [56, 24], [56, 27], [40, 23], [24, 27]], hl); l.rect(54, 36, 6, 25, hs); l.rect(20, 54, 6, 7, hs); l.rect(22, 37, 37, 1, hs); }); });
    var glass = part(function (l) { l.rect(26, 40, 12, 9, brass); l.rect(42, 40, 12, 9, brass); l.rect(38, 42, 4, 1, brass); l.rect(54, 42, 6, 1, brassS); l.rect(21, 42, 5, 1, brass);
      l.rect(27, 41, 10, 7, 0); l.rect(43, 41, 10, 7, '#E8FAFF'); l.atop(function () { l.poly([[43, 48], [50, 41], [53, 41], [46, 48]], '#8FD4FF'); l.poly([[49, 48], [53, 44], [53, 48]], '#8FD4FF'); }); }, true);
    /* rect with colour 0 does nothing: cut the left lens by hand */
    for (var y = 41; y < 48; y++) for (var x = 27; x < 37; x++) glass.d[y * W + x] = 0;
    var gl2 = X.L(W, H); glass.onto(gl2); var rim = X.L(W, H); rim.rect(25, 39, 14, 11, OUT); rim.rect(41, 39, 14, 11, OUT); for (y = 40; y < 49; y++) for (x = 26; x < 38; x++) rim.d[y * W + x] = 0; for (y = 40; y < 49; y++) for (x = 42; x < 54; x++) rim.d[y * W + x] = 0;
    var divider = part(function (l) { l.poly([[66, 52], [69, 52], [63, 82], [61, 82]], brass); l.poly([[67, 52], [70, 52], [76, 82], [74, 82]], brassS); l.ell(68, 51, 3.2, 3.2, brass); l.px(67, 50, '#FFF2B0').px(68, 50, '#FFF2B0'); l.rect(67, 44, 2, 5, brassS); l.px(62, 83, '#DDE8F4').px(75, 83, '#DDE8F4'); });
    var hand = part(function (l) { l.ell(69, 66, 6, 5, '#F4EEDD'); l.atop(function () { l.rect(63, 68, 13, 3, '#C9C0A8'); l.rect(66, 62, 1, 4, '#C9C0A8'); l.rect(70, 62, 1, 4, '#C9C0A8'); }); l.poly([[63, 70], [76, 70], [78, 84], [62, 84]], navy); l.atop(function () { l.rect(62, 71, 17, 2, brass); }); });
    return stack([back, body, hd, fringe, rim, gl2, divider, hand]); };

  /* ---------- NETTLE: the cheerful healer with a scary side (EPIC) ---------- */
  B.nettle = function () { var sk = SK.fair, hb = '#63DCC4', hs = '#2A9E96', hl = '#D0FFF2', jb = '#FF8FC6', js = '#C8508F', jl = '#FFD6EC';
    var back = part(function (l) { l.ell(17, 30, 8, 8, hb); l.ell(63, 30, 8, 8, hb); l.atop(function () { l.ell(65, 32, 6, 6, hs); l.ell(19, 32, 6, 6, hs); l.ell(14, 27, 2, 2, hl); l.ell(60, 27, 2, 2, hl); });
      l.poly([[20, 36], [23, 22], [40, 16], [57, 22], [60, 36], [61, 56], [56, 60], [24, 60], [19, 56]], hb); l.atop(function () { l.rect(19, 52, 43, 9, hs); }); });
    var body = part(function (l) { l.poly([[10, 84], [13, 74], [26, 67], [35, 64], [45, 64], [54, 67], [67, 74], [70, 84]], '#FFFFFF'); l.atop(function () { l.poly([[54, 67], [67, 74], [70, 84], [58, 84]], '#C8D4EA'); l.poly([[26, 67], [35, 64], [40, 76], [45, 64], [54, 67], [46, 84], [34, 84]], '#7FC4FF'); l.poly([[40, 76], [45, 64], [54, 67], [46, 84], [40, 84]], '#4F90D8'); l.rect(35, 64, 10, 3, sk[1]);
        l.poly([[38, 78], [40, 75], [42, 78], [40, 82]], jb); l.px(39, 78, jl); }); });
    var hd = part(function (l) { head(l, sk); l.atop(function () { l.rect(23, 36, 34, 5, sk[1]); });
      eye(l, 32, 46, -1, { iris: ['#A8286C', '#FF6CB0'], slit: 1, under: sk[1] }); eye(l, 48, 46, 1, { iris: ['#A8286C', '#FF6CB0'], slit: 1, under: sk[1] });
      l.curve([34, 54], [40, 59], [46, 54], '#7A2A44', 1); l.px(33, 53, '#7A2A44').px(47, 53, '#7A2A44'); l.rect(38, 56, 4, 1, '#7A2A44'); l.px(37, 56, '#FFFFFF'); l.px(42, 56, '#FFFFFF');
      l.rect(25, 51, 5, 2, '#FF9FB4'); l.rect(50, 51, 5, 2, '#FF9FB4'); });
    var fringe = part(function (l) { l.poly([[21, 38], [22, 25], [40, 18], [58, 25], [59, 38], [56, 41], [53, 36], [50, 40], [46, 35], [42, 40], [38, 35], [34, 40], [30, 36], [27, 41], [24, 37]], hb);
      l.poly([[20, 37], [25, 37], [26, 50], [22, 54]], hb); l.poly([[55, 37], [60, 37], [58, 54], [54, 50]], hb);
      l.atop(function () { l.poly([[26, 27], [40, 23], [54, 27], [54, 29], [40, 26], [26, 29]], hl); l.rect(55, 38, 5, 16, hs); l.rect(24, 37, 34, 1, hs); }); });
    /* the jellyfish that lives on her head */
    var jelly = part(function (l) { l.ell(40, 18, 15, 10, jb); l.rect(25, 18, 30, 5, jb); l.atop(function () { l.rect(25, 21, 30, 2, js); l.ell(34, 13, 5, 3, jl); l.px(46, 12, jl).px(47, 13, jl); for (var x = 26; x < 55; x += 4) l.rect(x, 22, 2, 2, jl); l.rect(34, 17, 2, 3, '#3A1030'); l.rect(44, 17, 2, 3, '#3A1030'); l.px(34, 17, '#FFFFFF').px(44, 17, '#FFFFFF'); l.rect(38, 20, 4, 1, '#3A1030'); });
      [[26, 0, 46], [29, 1, 34], [51, 0, 34], [54, 1, 48]].forEach(function (t) { for (var y = 23; y < t[2]; y++) { var dx = Math.round(Math.sin((y + t[1] * 3) / 3.2) * 1.4) + (t[0] < 40 ? -Math.round((y - 23) / 5) : Math.round((y - 23) / 5)); l.rect(t[0] + dx, y, 2, 1, (y >> 1) & 1 ? jb : jl); } }); });
    var syr = part(function (l) { l.poly([[58, 80], [64, 84], [78, 58], [72, 54]], '#DFF6FF'); l.atop(function () { l.poly([[60, 78], [64, 81], [73, 64], [69, 61]], '#FF5CA8'); l.poly([[62, 78], [64, 80], [72, 65], [71, 64]], '#FFB0D8'); l.line(66, 72, 69, 74, '#7FA8C8', 1); l.line(69, 66, 72, 68, '#7FA8C8', 1); });
      l.line(75, 56, 79, 47, '#C6D2E4', 1); l.line(76, 56, 80, 47, '#FFFFFF', 1); l.poly([[70, 53], [80, 59], [79, 61], [69, 55]], '#8FA0BC'); l.rect(76, 40, 2, 3, '#FF5CA8'); l.px(76, 39, '#FF5CA8'); });
    var hand = part(function (l) { l.ell(62, 76, 6, 5, sk[0]); l.atop(function () { l.rect(57, 78, 11, 3, sk[1]); l.rect(60, 72, 1, 4, sk[1]); l.rect(64, 72, 1, 4, sk[1]); }); });
    return stack([back, body, hd, fringe, jelly, syr, hand]); };

  /* ---------- FATHOM: the masked stranger (EPIC) ---------- */
  B.fathom = function () { var br = '#DDA43C', bs = '#96601E', bl = '#FFE08A', bd = '#5E3A14', coat = '#5E7A46', coatS = '#3A4E30';
    var hose = part(function (l) { l.curve([58, 22], [76, 14], [79, 40], '#4A2E2E', 4); l.curve([58, 21], [76, 13], [79, 39], '#7A4E44', 1); });
    var body = part(function (l) { l.poly([[2, 84], [5, 74], [16, 68], [64, 68], [75, 74], [78, 84]], coat); l.atop(function () { l.poly([[60, 68], [64, 68], [75, 74], [78, 84], [62, 84]], coatS); l.rect(2, 80, 76, 1, coatS); }); });
    var plate = part(function (l) { l.poly([[15, 84], [17, 68], [27, 59], [53, 59], [63, 68], [65, 84]], br); l.atop(function () { l.poly([[53, 59], [63, 68], [65, 84], [54, 84], [50, 64]], bs); l.rect(27, 59, 26, 2, bd); l.rect(20, 66, 3, 3, bl); l.rect(57, 66, 3, 3, br); l.rect(24, 76, 3, 3, bl); l.rect(53, 76, 3, 3, br); l.rect(38, 72, 4, 4, bd); l.rect(39, 73, 2, 2, bl); l.poly([[19, 70], [22, 66], [26, 62], [28, 62], [22, 72]], bl); }); });
    var helm = part(function (l) { l.rect(36, 8, 8, 6, bs); l.rect(34, 6, 12, 3, br); l.ell(40, 36, 23, 23, br);
      l.atop(function () { l.poly([[48, 13], [63, 36], [58, 56], [40, 60], [56, 46], [56, 26]], bs); l.ell(27, 22, 6, 4, bl); l.px(22, 28, bl).px(21, 30, bl).px(21, 31, bl); l.rect(34, 6, 4, 1, bl); l.rect(17, 54, 46, 1, bd); });
      l.ell(17.5, 37, 3.5, 6, bd); l.ell(62.5, 37, 3.5, 6, bd); l.atop(function () { l.ell(17.5, 37, 1.8, 4, '#19D3C5'); l.ell(62.5, 37, 1.8, 4, '#0F6A70'); }); });
    var port = part(function (l) { l.ell(40, 38, 14, 14, bd); l.ell(40, 38, 12.5, 12.5, bs); l.ell(40, 38, 10, 10, '#06141C'); l.atop(function () { l.ell(40, 40, 9, 7, '#0B3038'); l.ell(40, 41, 7, 4, '#0F5A5E');
        l.poly([[31, 39], [36, 35], [44, 35], [49, 39], [44, 41], [36, 41]], '#19D3C5'); l.rect(36, 37, 8, 2, '#B8FFF2'); l.rect(39, 36, 2, 4, '#06141C'); l.px(33, 32, '#5FA8B0').px(34, 31, '#5FA8B0').px(35, 31, '#5FA8B0');
        for (var a = 0; a < 8; a++) { var bx = 40 + Math.cos(a * Math.PI / 4 + .39) * 11.4, by = 38 + Math.sin(a * Math.PI / 4 + .39) * 11.4; l.rect(Math.round(bx - 1), Math.round(by - 1), 2, 2, bl); } }); }, true);
    return stack([hose, body, plate, helm, port]); };

  /* ---------- KUROSHIO: the silent swordsman rival (LEGENDARY) ---------- */
  B.kuroshio = function () { var sk = SK.fair, hb = '#232B44', hs = '#121628', hl = '#4C5E8C', st = '#E6C67C', stS = '#AC8440', stL = '#FBEBB4', ind = '#2A3378', indS = '#171D4C';
    var oar = part(function (l) { l.poly([[56, 84], [60, 84], [66, 50], [63, 49]], '#8A5A30'); l.poly([[59, 50], [70, 52], [76, 5], [71, 0], [64, 3]], '#B98A52'); l.atop(function () { l.poly([[71, 0], [76, 5], [70, 52], [67, 52], [72, 7]], '#E4EEF8'); l.poly([[71, 0], [76, 5], [74, 20], [74, 6]], '#FFFFFF'); l.line(63, 46, 67, 6, '#7A522A', 1); l.rect(60, 49, 10, 2, '#3A2A1E'); l.px(73, 24, '#8A5A30').px(72, 25, '#8A5A30').px(72, 34, '#8A5A30'); }); });
    var back = part(function (l) { l.poly([[21, 34], [16, 60], [14, 80], [24, 84], [27, 52]], hb); l.poly([[59, 34], [62, 56], [64, 84], [54, 84], [53, 52]], hb); l.atop(function () { l.rect(54, 34, 12, 50, hs); l.line(18, 50, 17, 76, hl, 1); }); });
    var body = part(function (l) { l.poly([[6, 84], [10, 73], [24, 66], [35, 64], [45, 64], [56, 66], [70, 73], [74, 84]], ind); l.atop(function () { l.poly([[56, 66], [70, 73], [74, 84], [58, 84]], indS); l.poly([[35, 64], [45, 64], [41, 80], [37, 76]], sk[1]); l.poly([[31, 64], [35, 64], [43, 84], [38, 84]], '#EFE6D0'); l.poly([[49, 64], [45, 64], [38, 80], [40, 84], [43, 84]], '#C8BEA4'); l.rect(10, 78, 12, 1, indS); }); });
    var hd = part(function (l) { head(l, sk, { brimShade: 48 }); eye(l, 32, 45, -1, { style: 'sharp', iris: ['#3A78E8', '#BFE8FF'], skin: sk[1], white: '#DCE6F4' }); brow(l, 32, 40, -1, -2, hs, 8);
      l.rect(37, 54, 7, 1, '#7A3A40'); l.px(36, 54, sk[1]);
      l.poly([[42, 38], [58, 40], [58, 50], [43, 47]], '#EFE6D0'); l.atop(function () { l.poly([[42, 45], [58, 48], [58, 50], [43, 47]], '#B8AE94'); l.line(44, 41, 57, 43, '#C8BEA4', 1); }); l.rect(49, 50, 1, 5, '#C8747A'); l.px(50, 51, '#C8747A'); });
    var side = part(function (l) { l.poly([[21, 34], [26, 34], [24, 58], [21, 62]], hb); l.poly([[54, 34], [59, 34], [60, 62], [56, 56]], hb); l.atop(function () { l.rect(57, 34, 4, 30, hs); l.px(23, 40, hl).px(23, 41, hl).px(23, 42, hl); }); });
    var hat = part(function (l) { l.poly([[1, 35], [40, 6], [79, 35], [74, 39], [6, 39]], st); l.atop(function () { l.poly([[40, 6], [79, 35], [74, 39], [52, 39]], stS); l.rect(1, 37, 79, 2, '#6E5020'); for (var i = 0; i < 9; i++) { var x = 6 + i * 8.5; l.line(40, 7, x, 37, i > 5 ? '#8A6630' : stS, 1); } l.poly([[40, 6], [22, 22], [26, 22], [40, 10]], stL); l.rect(37, 6, 6, 3, '#6E5020'); for (var y = 14; y < 36; y += 7) { var hw = (y - 6) * 1.34; l.line(40 - hw, y, 40 + hw, y, '#8A6630', 1); } }); });
    return stack([oar, back, body, hd, side, hat]); };

  /* ---------- MARROW: the cursed one with something sealed inside (LEGENDARY) ---------- */
  B.marrow = function () { var sk = SK.pale, hb = '#262238', hs = '#13101F', hl = '#55507A', coat = '#2B2E3C', coatS = '#181A26', teal = '#19D3C5', tl = '#B8FFF2';
    var back = part(function (l) { l.poly([[18, 40], [20, 20], [30, 12], [50, 11], [60, 20], [63, 42], [60, 60], [20, 60]], hb); });
    var body = part(function (l) { l.poly([[6, 84], [9, 72], [22, 62], [30, 58], [34, 66], [46, 66], [50, 58], [58, 62], [71, 72], [74, 84]], coat); l.atop(function () { l.poly([[50, 58], [58, 62], [71, 72], [74, 84], [56, 84]], coatS); l.poly([[30, 58], [34, 66], [38, 84], [34, 84], [26, 64]], '#0F6A70'); l.poly([[50, 58], [46, 66], [42, 84], [46, 84], [54, 64]], '#0A474C'); l.poly([[34, 66], [46, 66], [42, 84], [38, 84]], '#EFE2DE'); l.rect(35, 64, 10, 4, sk[1]); l.rect(36, 72, 8, 1, '#BFA9BE'); l.rect(36, 76, 8, 1, '#BFA9BE'); l.rect(37, 80, 6, 1, '#BFA9BE'); }); });
    var hd = part(function (l) { head(l, sk); eye(l, 32, 45, -1, { style: 'tired', iris: ['#0F6A70', '#5FFFE6'], bag: '#9C86AE' }); brow(l, 32, 39, -1, 1, hs, 7);
      l.rect(38, 54, 5, 1, '#8A5A70'); l.px(37, 55, '#8A5A70');
      l.rect(44, 44, 8, 2, teal); l.rect(46, 44, 4, 2, tl); l.px(47, 47, teal).px(47, 48, teal).px(47, 50, teal).px(51, 46, teal); });
    var hair = part(function (l) { l.poly([[20, 40], [19, 26], [26, 14], [40, 9], [54, 13], [61, 24], [62, 40], [59, 54], [56, 46], [54, 54], [50, 44], [47, 50], [44, 41], [41, 43], [38, 36], [35, 41], [31, 35], [28, 40], [25, 35], [23, 44]], hb);
      l.poly([[26, 14], [22, 7], [31, 11], [34, 3], [40, 9], [47, 4], [49, 11], [58, 8], [55, 16]], hb); l.poly([[19, 30], [13, 28], [18, 24]], hb); l.poly([[61, 26], [67, 22], [63, 34]], hb);
      l.atop(function () { l.poly([[54, 13], [61, 24], [62, 40], [59, 54], [56, 46], [56, 24]], hs); l.poly([[27, 20], [40, 14], [50, 17], [50, 19], [40, 17], [27, 23]], hl); l.rect(46, 43, 6, 1, teal); l.px(48, 42, tl); }); });
    /* the sealed arm: rope wraps, lead seals, barnacles, and the eye that is opening on the back of the hand */
    var arm = part(function (l) { l.poly([[1, 84], [3, 62], [19, 60], [22, 84]], '#3A3448'); l.poly([[3, 62], [2, 48], [6, 40], [8, 50], [10, 38], [13, 50], [16, 39], [18, 51], [21, 46], [21, 62]], '#3A3448');
      l.atop(function () { l.poly([[14, 60], [21, 50], [22, 84], [16, 84]], '#221E30'); for (var y = 64; y < 84; y += 6) { l.poly([[1, y + 3], [22, y], [22, y + 2], [1, y + 5]], '#EFE6D0'); l.poly([[14, y + 1], [22, y], [22, y + 2], [14, y + 3]], '#B8AE94'); }
        l.rect(4, 70, 3, 3, '#8FA0BC'); l.px(4, 70, '#FFFFFF'); l.rect(12, 78, 3, 3, '#8FA0BC'); l.px(12, 78, '#FFFFFF'); l.rect(17, 66, 2, 2, '#C6D2E4'); l.rect(3, 80, 2, 2, '#C6D2E4');
        l.poly([[5, 55], [11, 51], [18, 55], [11, 59]], teal); l.poly([[8, 55], [11, 53], [15, 55], [11, 57]], tl); l.rect(11, 53, 1, 5, '#06141C'); l.px(4, 62, teal).px(9, 62, teal).px(15, 61, teal).px(20, 63, teal).px(7, 66, teal).px(18, 73, teal); }); });
    var wisp = part(function (l) { [[9, 34, 4], [15, 30, 3], [4, 28, 3], [12, 22, 2]].forEach(function (w) { l.rect(w[0], w[1], 2, w[2], teal); l.px(w[0], w[1], tl); }); }, true);
    return stack([back, body, hd, hair, arm, wisp]); };

  /* ---------- BARNABY: the old legend who still has it (LEGENDARY) ---------- */
  B.barnaby = function () { var sk = SK.old, wb = '#F4F4FA', ws = '#B4B8D0', navy = '#232E66', navyS = '#141B40', brass = '#E8B23E', brassS = '#986420', wine = '#8E2238', wineS = '#5A1228';
    var harp = part(function (l) { l.poly([[30, 84], [33, 84], [11, 14], [8, 15]], '#8A5A30'); l.poly([[9, 16], [2, 20], [5, 2], [14, 12], [12, 15]], '#DDE8F4'); l.atop(function () { l.poly([[5, 2], [14, 12], [12, 15], [8, 10]], '#8FA0BC'); l.rect(9, 16, 4, 2, brass); }); l.poly([[14, 22], [20, 18], [17, 26]], '#DDE8F4'); });
    var body = part(function (l) { l.poly([[4, 84], [7, 72], [22, 65], [58, 65], [73, 72], [76, 84]], wine); l.atop(function () { l.poly([[58, 65], [73, 72], [76, 84], [60, 84]], wineS); l.rect(6, 70, 16, 3, brass); l.rect(58, 70, 16, 3, brassS); for (var x = 6; x < 22; x += 3) { l.rect(x, 73, 2, 4, brass); l.rect(x + 52, 73, 2, 4, brassS); } l.rect(28, 78, 2, 2, brass); l.rect(50, 78, 2, 2, brass); }); });
    var hd = part(function (l) { head(l, sk); l.atop(function () { l.rect(23, 34, 34, 5, sk[1]); });
      l.rect(44, 43, 7, 3, '#FFFFFF'); l.rect(46, 43, 3, 3, '#2A66C8'); l.px(47, 44, '#0A1226'); l.px(46, 43, '#FFFFFF'); l.rect(44, 42, 7, 1, '#3A2418');   // one eye open, sharp
      l.curve([28, 45], [32, 47], [36, 45], '#5A3420', 1);                                                                                       // the other one asleep
      l.ell(40, 49, 4.5, 3.5, '#E8866A'); l.px(38, 48, '#FFC0A0').px(39, 47, '#FFC0A0');
      l.line(27, 36, 34, 42, '#B85A4A', 1); l.line(26, 37, 28, 39, '#B85A4A', 1);                                                                 // an old scar
      l.rect(25, 49, 4, 2, '#E8866A'); l.rect(51, 49, 4, 2, '#E8866A'); });
    var beard = part(function (l) { l.poly([[21, 46], [26, 52], [34, 52], [40, 54], [46, 52], [54, 52], [59, 46], [60, 62], [54, 74], [46, 80], [40, 84], [34, 80], [26, 74], [20, 62]], wb);
      l.atop(function () { l.poly([[46, 56], [59, 50], [60, 62], [54, 74], [46, 80], [40, 84], [44, 70]], ws); l.line(30, 62, 32, 74, ws, 1); l.line(37, 64, 38, 78, ws, 1); l.line(26, 58, 27, 66, ws, 1); l.rect(37, 57, 6, 2, '#5A1A24'); l.rect(38, 57, 4, 1, '#FFFFFF'); }); });
    var stache = part(function (l) { l.poly([[40, 51], [34, 50], [26, 54], [19, 52], [22, 58], [30, 59], [40, 56]], wb); l.poly([[40, 51], [46, 50], [54, 54], [61, 52], [58, 58], [50, 59], [40, 56]], wb); l.atop(function () { l.poly([[46, 54], [61, 52], [58, 58], [50, 59], [44, 56]], ws); }); });
    var brows = part(function (l) { l.poly([[24, 40], [28, 37], [38, 40], [37, 44], [27, 44]], wb); l.poly([[42, 40], [52, 36], [57, 38], [52, 41], [43, 42]], wb); l.atop(function () { l.rect(27, 43, 11, 1, ws); }); l.poly([[19, 34], [24, 34], [23, 46], [18, 42]], wb); l.poly([[56, 34], [61, 34], [62, 42], [57, 46]], wb); });
    var hat = part(function (l) { l.poly([[4, 34], [10, 20], [24, 10], [40, 5], [56, 10], [70, 20], [76, 34], [62, 31], [40, 29], [18, 31]], navy);
      l.atop(function () { l.poly([[56, 10], [70, 20], [76, 34], [62, 31], [58, 20]], navyS); l.poly([[4, 34], [18, 31], [40, 29], [62, 31], [76, 34], [76, 36], [62, 33], [40, 31], [18, 33], [4, 36]], brass); l.poly([[10, 20], [24, 10], [40, 5], [40, 7], [25, 12], [12, 21]], '#4A5AA8');
        /* an anchor badge */ l.rect(39, 12, 2, 11, brass); l.rect(36, 14, 8, 2, brass); l.curve([33, 19], [40, 27], [47, 19], brass, 1); l.px(33, 18, brass).px(47, 18, brass); l.ell(40, 11, 2, 2, brass); l.px(40, 11, navy); }); });
    var pipe = part(function (l) { l.poly([[46, 58], [48, 57], [62, 64], [61, 66]], '#5A3420'); l.rect(60, 60, 6, 7, '#8A5A30'); l.rect(60, 60, 6, 1, '#FFB03A'); l.px(62, 59, '#FFE98A'); });
    var smoke = part(function (l) { l.rect(63, 52, 3, 3, '#F4F4FA'); l.rect(66, 46, 4, 4, '#F4F4FA'); l.rect(64, 40, 2, 2, '#F4F4FA'); }, true);
    return stack([harp, body, hd, beard, stache, brows, hat, pipe, smoke]); };

  /* ---------- BISCUIT: the tiny mascot that is secretly terrifying (MYTHICAL) ---------- */
  B.biscuit = function () { var bb = '#FFD9A0', bs = '#E8A86A', bl = '#FFF2D0', pk = '#FF7FA8', wd = '#9A6236', wdS = '#6A3E20', wdL = '#C88A4E', ir = '#6E7C92';
    var bucket = part(function (l) { l.poly([[18, 84], [15, 58], [65, 58], [62, 84]], wd); l.atop(function () { for (var x = 22; x < 64; x += 8) l.rect(x, 58, 1, 26, wdS); l.poly([[52, 58], [65, 58], [62, 84], [54, 84]], wdS); l.rect(15, 64, 50, 3, ir); l.rect(15, 64, 30, 1, '#C6D2E4'); l.rect(16, 78, 48, 3, ir); l.rect(16, 78, 28, 1, '#C6D2E4'); l.rect(19, 59, 3, 5, wdL); l.rect(27, 59, 3, 5, wdL); });
      l.rect(13, 55, 54, 4, wdL); l.atop(function () { l.rect(13, 58, 54, 1, wdS); }); });
    var water = part(function (l) { l.rect(16, 54, 48, 2, '#5CC8F0'); l.px(20, 53, '#FFFFFF').px(21, 53, '#FFFFFF').px(58, 53, '#FFFFFF'); }, true);
    var body = part(function (l) { l.ell(40, 38, 21, 19, bb); l.rect(22, 44, 36, 12, bb); l.poly([[25, 24], [22, 12], [32, 20]], bb); l.poly([[55, 24], [58, 12], [48, 20]], bb);
      l.atop(function () { l.poly([[52, 22], [61, 34], [60, 50], [56, 56], [48, 56], [56, 44]], bs); l.ell(31, 24, 6, 3, bl); l.px(24, 16, pk).px(25, 17, pk).px(56, 16, pk).px(55, 17, pk); l.rect(22, 54, 36, 2, bs);
        /* the eyes: huge, wet, and one tiny red glint */ l.ell(31, 41, 6.5, 7.5, '#0A1226'); l.ell(50, 41, 6.5, 7.5, '#0A1226'); l.rect(27, 36, 4, 4, '#FFFFFF'); l.rect(46, 36, 4, 4, '#FFFFFF'); l.rect(33, 44, 2, 2, '#FFFFFF'); l.rect(52, 44, 2, 2, '#FFFFFF'); l.rect(29, 45, 2, 1, '#FF2E63'); l.rect(48, 45, 2, 1, '#FF2E63');
        l.rect(22, 47, 5, 3, pk); l.rect(55, 47, 5, 3, pk); l.curve([38, 48], [40.5, 51], [43, 48], '#7A3A2A', 1); l.px(40, 51, '#FF7FA8'); }); });
    var arms = part(function (l) { [[20, -1], [30, 1], [50, -1], [60, 1]].forEach(function (a, i) { var x = a[0]; l.poly([[x - 3, 52], [x + 3, 52], [x + 4 + a[1], 62], [x + 1 + a[1] * 2, 66], [x - 3 + a[1], 62]], bb); l.atop(function () { l.rect(x - 1 + a[1], 60, 2, 2, pk); l.rect(x - 1, 56, 2, 2, pk); }); });
      /* one arm holds a ship's biscuit */ l.poly([[62, 52], [66, 46], [72, 40], [75, 43], [70, 50], [66, 56]], bb); l.atop(function () { l.px(68, 48, pk).px(70, 45, pk); }); });
    var cookie = part(function (l) { l.ell(74, 37, 5, 5, '#D8A050'); l.atop(function () { l.px(72, 35, '#7A4A20').px(75, 37, '#7A4A20').px(73, 39, '#7A4A20').px(76, 34, '#7A4A20'); l.poly([[76, 32], [80, 32], [80, 37]], 0); }); });
    var hat = part(function (l) { l.poly([[26, 18], [30, 8], [40, 4], [50, 8], [54, 18], [46, 15], [40, 14], [34, 15]], '#1C2233'); l.atop(function () { l.poly([[26, 18], [34, 15], [40, 14], [46, 15], [54, 18], [54, 19], [46, 17], [40, 16], [34, 17], [26, 19]], '#E8B23E'); l.rect(38, 8, 4, 4, '#F4F4FA'); l.px(38, 8, '#1C2233').px(41, 8, '#1C2233').px(39, 10, '#1C2233').px(40, 10, '#1C2233'); }); });
    return stack([bucket, water, body, arms, cookie, hat]); };

  /* ---------- WREN: the steady gunner (STARTER; her look follows the fight's Wren: white tail, plum coat) ---------- */
  B.wren = function () { var sk = ['#8E5E3E', '#603C28', '#AE7A52'], hb = '#F0F0F8', hs = '#B0B4CC', plum = '#6A2A7A', plumS = '#40184E';
    var back = part(function (l) { l.poly([[52, 14], [62, 6], [72, 10], [74, 24], [68, 40], [62, 34], [64, 22], [56, 22]], hb); l.atop(function () { l.poly([[66, 10], [72, 10], [74, 24], [68, 40], [66, 30]], hs); }); l.rect(54, 14, 5, 5, '#E0A93A'); });
    var body = part(function (l) { l.poly([[6, 84], [9, 73], [24, 66], [35, 64], [45, 64], [56, 66], [71, 73], [74, 84]], plum); l.atop(function () { l.poly([[56, 66], [71, 73], [74, 84], [58, 84]], plumS); l.poly([[35, 64], [45, 64], [42, 84], [38, 84]], '#F4EEDD'); l.poly([[28, 63], [35, 64], [38, 80], [29, 70]], '#F4EEDD'); l.poly([[52, 63], [45, 64], [42, 80], [51, 70]], '#C9C0A8'); l.rect(35, 64, 10, 3, sk[1]); }); });
    var hd = part(function (l) { head(l, sk); eye(l, 32, 45, -1, { iris: ['#5A2A9E', '#C89CFF'], under: sk[1] }); eye(l, 48, 45, 1, { iris: ['#5A2A9E', '#C89CFF'], under: sk[1] }); brow(l, 32, 38, -1, 1, hs, 7); brow(l, 48, 38, 1, 1, hs, 7);
      l.curve([36, 54], [40, 57], [45, 53], '#3A1C14', 1); });
    var hair = part(function (l) { l.poly([[20, 40], [21, 24], [30, 15], [44, 13], [56, 18], [60, 30], [60, 40], [56, 36], [50, 28], [40, 30], [30, 36], [25, 44]], hb); l.atop(function () { l.poly([[50, 16], [56, 18], [60, 30], [60, 40], [56, 36], [52, 26]], hs); l.poly([[26, 24], [40, 18], [48, 19], [40, 21], [27, 27]], '#FFFFFF'); l.rect(21, 38, 4, 2, hs); }); });
    var gun = part(function (l) { l.poly([[60, 84], [66, 84], [70, 62], [65, 61]], '#8A5A30'); l.poly([[66, 62], [70, 63], [76, 30], [73, 29]], '#6E7C92'); l.atop(function () { l.line(74, 30, 68, 62, '#C6D2E4', 1); l.rect(64, 60, 8, 2, '#E0A93A'); }); l.rect(73, 20, 3, 3, '#F4F4FA'); l.rect(76, 13, 3, 3, '#F4F4FA'); });
    return stack([back, body, hd, hair, gun]); };

  /* ---------- SORREL: the galley cook (STARTER; pink curls, an apron, a ladle, as in the fight) ---------- */
  B.sorrel = function () { var sk = SK.fair, hb = '#FF8FB4', hs = '#D0588A', hl = '#FFC8DC', teal = '#1FA79C', tealS = '#0F6A70';
    var back = part(function (l) { [[22, 30, 9], [58, 30, 9], [20, 44, 7], [60, 44, 7], [30, 18, 9], [50, 18, 9], [40, 14, 9]].forEach(function (e) { l.ell(e[0], e[1], e[2], e[2], hb); }); l.atop(function () { l.ell(60, 36, 7, 10, hs); l.ell(52, 16, 5, 4, hs); }); });
    var body = part(function (l) { l.poly([[8, 84], [11, 73], [25, 66], [35, 64], [45, 64], [55, 66], [69, 73], [72, 84]], teal); l.atop(function () { l.poly([[55, 66], [69, 73], [72, 84], [58, 84]], tealS); l.poly([[30, 66], [50, 66], [52, 84], [28, 84]], '#F4EEDD'); l.poly([[44, 66], [50, 66], [52, 84], [46, 84]], '#C9C0A8'); l.rect(35, 64, 10, 3, sk[1]); l.rect(28, 64, 3, 8, '#F4EEDD'); l.rect(49, 64, 3, 8, '#C9C0A8'); }); });
    var hd = part(function (l) { head(l, sk); eye(l, 32, 45, -1, { style: 'happy', iris: ['#000', '#000'], lash: '#3A1C30' }); eye(l, 48, 45, 1, { style: 'happy', iris: ['#000', '#000'], lash: '#3A1C30' });
      l.rect(36, 52, 9, 5, '#7A2A44'); l.rect(37, 52, 7, 1, '#FFFFFF'); l.rect(38, 55, 5, 2, '#FF8FA8'); l.px(35, 51, '#7A2A44').px(45, 51, '#7A2A44'); l.rect(25, 49, 5, 2, '#FF9FB4'); l.rect(50, 49, 5, 2, '#FF9FB4'); });
    var hair = part(function (l) { [[26, 30, 7], [34, 26, 7], [43, 25, 7], [52, 28, 7], [22, 38, 4], [58, 38, 4]].forEach(function (e) { l.ell(e[0], e[1], e[2], e[2], hb); }); l.atop(function () { [[24, 27, 2], [33, 22, 2], [42, 21, 2]].forEach(function (e) { l.ell(e[0], e[1], e[2] + 1, e[2], hl); }); l.ell(54, 30, 4, 5, hs); }); });
    var ladle = part(function (l) { l.poly([[62, 84], [65, 84], [72, 44], [69, 44]], '#8A5A30'); l.ell(71, 38, 7, 6, '#6E7C92'); l.atop(function () { l.ell(71, 36, 5, 3, '#5CE06A'); l.px(68, 35, '#C8FFC8').px(69, 35, '#C8FFC8'); }); l.rect(76, 44, 2, 4, '#5CE06A'); });
    var hand = part(function (l) { l.ell(65, 72, 6, 5, sk[0]); l.atop(function () { l.rect(60, 74, 11, 3, sk[1]); }); });
    return stack([back, body, hd, hair, ladle, hand]); };

  /* ---------- card backdrops (no rim): flat bands, hard rays, one idea per mate ---------- */
  function rays(l, cx, cy, n, c, r) { for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n, a2 = a + Math.PI / n * .9; l.poly([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a2) * r, cy + Math.sin(a2) * r]], c); } }
  var BG = {};
  BG.wren = function (l) { l.rect(0, 0, W, H, '#2A3A5C'); l.rect(0, 48, W, 36, '#3A4E78'); rays(l, 40, 40, 8, '#34466C', 90); l.rect(6, 14, 16, 3, '#5A6E9C'); l.rect(56, 22, 18, 3, '#5A6E9C'); };
  BG.sorrel = function (l) { l.rect(0, 0, W, H, '#2A3A5C'); l.rect(0, 48, W, 36, '#3A4E78'); rays(l, 40, 40, 8, '#34466C', 90); [[12, 20], [66, 14], [70, 60]].forEach(function (p) { l.rect(p[0], p[1], 2, 2, '#5CE06A'); }); };
  BG.knox = function (l) { l.rect(0, 0, W, H, '#2C6FD0'); l.rect(0, 44, W, 40, '#3E8AE6'); l.rect(0, 66, W, 18, '#1D4F9E'); for (var i = 0; i < 6; i++) l.rect((i * 29) % 70, 68 + (i * 5) % 14, 10, 1, '#8FC4FF'); l.rect(8, 12, 20, 4, '#DCEBFF'); l.rect(12, 8, 10, 4, '#DCEBFF'); l.rect(52, 20, 22, 3, '#DCEBFF'); };
  BG.vesper = function (l) { l.rect(0, 0, W, H, '#2A1650'); rays(l, 40, 40, 10, '#3C2070', 90); for (var x = 6; x < W; x += 12) l.rect(x, 0, 1, H, '#4E2C8C'); for (var y = 6; y < H; y += 12) l.rect(0, y, W, 1, '#4E2C8C'); l.ring(14, 16, 8, 8, 1.2, '#B060FF'); l.line(14, 9, 14, 23, '#B060FF', 1); l.line(7, 16, 21, 16, '#B060FF', 1); l.px(66, 14, '#FF5C5C').px(68, 16, '#FF5C5C').px(67, 15, '#FF5C5C').px(68, 14, '#FF5C5C').px(66, 16, '#FF5C5C'); l.line(22, 22, 62, 15, '#8A5CD0', 1); };
  BG.nettle = function (l) { l.rect(0, 0, W, H, '#3A1A5C'); rays(l, 40, 44, 10, '#4C2278', 90); [[10, 60, 5], [70, 30, 6], [66, 8, 3], [8, 22, 4], [72, 70, 4]].forEach(function (b) { l.ell(b[0], b[1], b[2], b[2] * .7, '#B060FF'); l.rect(b[0] - b[2] + 1, b[1], 1, b[2] + 3, '#8A48D0'); l.rect(b[0] + b[2] - 2, b[1], 1, b[2] + 2, '#8A48D0'); l.rect(b[0], b[1], 1, b[2] + 4, '#8A48D0'); l.px(b[0] - 1, b[1] - 2, '#E8C8FF'); }); };
  BG.fathom = function (l) { l.rect(0, 0, W, H, '#1C1440'); l.rect(0, 30, W, 54, '#241A54'); rays(l, 40, 38, 8, '#34237A', 90); [[70, 10, 3], [74, 22, 2], [66, 30, 1.6], [8, 14, 2], [12, 40, 1.6], [6, 60, 2.4], [73, 52, 2]].forEach(function (b) { l.ring(b[0], b[1], b[2], b[2], 1, '#C89CFF'); }); };
  BG.kuroshio = function (l) { l.rect(0, 0, W, H, '#1A1638'); l.rect(0, 50, W, 34, '#241C4C'); l.ell(22, 22, 15, 15, '#FFD23C'); l.ell(22, 22, 13, 13, '#FFE98A'); l.ell(27, 18, 4, 3, '#FFD23C'); l.poly([[0, 62], [80, 40], [80, 43], [0, 66]], '#FFF6C8'); l.poly([[0, 66], [80, 43], [80, 44], [0, 68]], '#FFD23C'); for (var i = 0; i < 5; i++) l.rect((i * 31) % 72, 70 + (i * 7) % 12, 8, 1, '#4A3C8C'); };
  BG.marrow = function (l) { l.rect(0, 0, W, H, '#141230'); rays(l, 12, 56, 12, '#1E1B48', 110); rays(l, 12, 56, 12, '#2A2458', 60); l.ell(12, 56, 24, 24, '#0F4A50'); l.ell(12, 56, 17, 17, '#19D3C5'); for (var i = 0; i < 9; i++) l.rect(30 + (i * 17) % 46, 6 + (i * 23) % 70, 2, 2, '#FFD23C'); };
  BG.barnaby = function (l) { l.rect(0, 0, W, H, '#7A3A1C'); l.rect(0, 30, W, 54, '#B8601E'); rays(l, 40, 40, 12, '#E8962A', 90); l.ell(40, 40, 30, 30, '#FFD23C'); l.ell(40, 40, 26, 26, '#FFE98A'); [[66, 10], [10, 14]].forEach(function (g) { l.line(g[0] - 4, g[1] - 2, g[0], g[1], '#3A1C10', 1); l.line(g[0], g[1], g[0] + 4, g[1] - 2, '#3A1C10', 1); }); };
  BG.biscuit = function (l) { l.rect(0, 0, W, H, '#C81E50'); rays(l, 40, 34, 12, '#E8386E', 100); l.rect(0, 66, W, 18, '#8A1038');
    /* its real size: the thing under the ship */ var D = '#2A0624'; l.ell(40, 26, 36, 24, D); l.rect(4, 26, 72, 58, D); l.poly([[10, 12], [2, 0], [24, 4]], D); l.poly([[70, 12], [78, 0], [56, 4]], D);
    l.poly([[5, 12], [19, 17], [17, 23], [6, 20]], '#FF2E63'); l.poly([[75, 12], [61, 17], [63, 23], [74, 20]], '#FF2E63'); l.rect(10, 16, 4, 3, '#FFE0E8'); l.rect(66, 16, 4, 3, '#FFE0E8'); l.rect(11, 16, 1, 3, D); l.rect(68, 16, 1, 3, D);
    for (var i = 0; i < 7; i++) l.rect(6 + (i * 23) % 68, 30 + (i * 13) % 50, 2, 2, '#5A1040'); };

  window.C276_BUST = { W: W, H: H, bust: function (id) { return B[id](); }, bg: function (id) { var l = X.L(W, H); BG[id](l); return l; }, ids: Object.keys(B) };
})();
