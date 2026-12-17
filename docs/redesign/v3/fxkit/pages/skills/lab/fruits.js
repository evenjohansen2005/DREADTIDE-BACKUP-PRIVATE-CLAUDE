/* copied 2026-12-17 from pages/rolls/rolls.js bakeFruits (the DREADFRUITS, same art); only the wrapper is new. */
window.SKFRUITS = function () { var INK = '#0A1226', FRUIT = {};
  (function () { var X = window.PIX, L = function () { return X.L(32, 32); };
    /* GULLS: a round sea-blue fruit with a gull's face and two white wings */
    var a = L(); a.poly([[9, 17], [1, 8], [5, 8], [7, 11], [9, 10], [12, 14]], '#F4F8FF'); a.poly([[23, 17], [31, 8], [27, 8], [25, 11], [23, 10], [20, 14]], '#F4F8FF');
    a.atop(function () { a.poly([[1, 8], [5, 8], [4, 11]], '#9AA8C4'); a.poly([[31, 8], [27, 8], [28, 11]], '#9AA8C4'); a.rect(6, 12, 3, 1, '#C4D0E4'); a.rect(23, 12, 3, 1, '#C4D0E4'); });
    var b = L(); b.ell(16, 19, 9.5, 9.5, '#4AA0FF'); b.atop(function () { b.ell(19, 23, 9, 8, '#2A6ACC'); b.ell(15, 18, 8.5, 8, '#4AA0FF'); b.rect(10, 13, 4, 2, '#BFE0FF'); b.rect(9, 15, 2, 2, '#BFE0FF'); b.ell(16, 24, 5, 3, '#EAF4FF');
      b.rect(11, 18, 3, 3, INK); b.rect(18, 18, 3, 3, INK); b.px(11, 18, '#FFFFFF'); b.px(18, 18, '#FFFFFF'); b.poly([[14, 21], [18, 21], [16, 25]], '#FFB02A'); b.rect(15, 21, 2, 1, '#FFE08A'); });
    var c = L(); c.rect(15, 6, 2, 4, '#6A4A2A'); c.poly([[17, 7], [22, 4], [23, 7], [19, 9]], '#5CE06A'); c.atop(function () { c.rect(19, 7, 3, 1, '#2A9A44'); });
    FRUIT.gulls = fin([a, c, b]);
    /* SALT STATUES: a carved violet stone head crusted with white salt cubes */
    b = L(); b.poly([[9, 11], [23, 11], [27, 17], [24, 29], [8, 29], [5, 17]], '#B060FF'); b.atop(function () { b.poly([[18, 11], [23, 11], [27, 17], [24, 29], [19, 29], [21, 18]], '#7A3ACC'); b.poly([[9, 11], [13, 11], [9, 18], [5, 17]], '#E4C8FF');
      b.rect(10, 18, 4, 2, '#3A1A70'); b.rect(18, 18, 4, 2, '#3A1A70'); b.rect(15, 17, 2, 6, '#D8B0FF'); b.rect(14, 22, 4, 1, '#5A2A9E'); b.rect(12, 25, 8, 1, '#3A1A70'); b.rect(13, 26, 6, 1, '#5A2A9E'); });
    c = L(); c.rect(10, 5, 7, 7, '#FFFFFF'); c.rect(17, 7, 6, 5, '#FFFFFF'); c.rect(6, 9, 4, 4, '#FFFFFF'); c.rect(23, 20, 4, 4, '#FFFFFF'); c.rect(4, 23, 4, 4, '#FFFFFF');
    c.atop(function () { c.rect(15, 5, 2, 7, '#B8C4E0'); c.rect(21, 7, 2, 5, '#B8C4E0'); c.rect(9, 9, 1, 4, '#B8C4E0'); c.rect(10, 11, 7, 1, '#B8C4E0'); c.rect(26, 20, 1, 4, '#B8C4E0'); c.rect(7, 23, 1, 4, '#B8C4E0'); });
    FRUIT.salt = fin([b, c]);
    /* UNDERTOW: a gold fruit with a whirlpool pulling into a dark hole */
    b = L(); b.ell(16, 18, 11, 11, '#FFD23C'); b.atop(function () { b.ell(19, 21, 10, 10, '#C8901E'); b.ell(15, 17, 10, 10, '#FFD23C'); b.ring(16, 18, 8.5, 8.5, 2, '#A8741A'); b.rect(14, 8, 8, 4, '#FFD23C'); b.ring(16, 18, 5, 5, 1.6, '#A8741A'); b.rect(9, 19, 5, 4, '#FFD23C');
      b.ell(16, 18, 3, 3, '#0B1026'); b.px(15, 17, '#19D3C5').px(16, 17, '#19D3C5'); b.rect(8, 11, 4, 2, '#FFF6C8'); b.rect(7, 13, 2, 3, '#FFF6C8'); b.px(22, 10, '#FFFFFF').px(25, 16, '#FFFFFF').px(11, 26, '#FFFFFF'); });
    c = L(); c.rect(15, 4, 2, 4, '#6A4A2A'); c.poly([[16, 5], [9, 2], [7, 5], [12, 7]], '#4AA0FF'); c.atop(function () { c.rect(9, 4, 4, 1, '#BFE0FF'); });
    FRUIT.undertow = fin([c, b]);
    /* LANTERN: a red paper-lantern fruit on a hooked lure stem, lit from inside */
    b = L(); b.poly([[16, 7], [24, 11], [27, 19], [22, 28], [10, 28], [5, 19], [8, 11]], '#FF2E63'); b.atop(function () { b.poly([[21, 9], [24, 11], [27, 19], [22, 28], [19, 28], [23, 19]], '#B8163F'); b.ell(15, 18, 6, 8, '#FFD23C'); b.ell(15, 18, 4, 6, '#FFF6C8'); b.ell(15, 18, 2, 3, '#FFFFFF');
      b.rect(10, 10, 1, 18, '#8A1038'); b.rect(15, 8, 1, 20, '#8A1038'); b.rect(20, 10, 1, 18, '#8A1038'); b.rect(6, 18, 20, 1, '#8A1038'); b.rect(8, 12, 2, 3, '#FFC0D0'); });
    c = L(); c.rect(12, 5, 8, 3, '#8A1038'); c.rect(14, 28, 4, 2, '#8A1038'); c.rect(15, 30, 2, 2, '#FFD23C'); c.curve([16, 5], [17, 0], [24, 2], '#6A4A2A', 2); c.rect(24, 2, 2, 3, '#6A4A2A'); c.atop(function () { c.rect(12, 5, 8, 1, '#FF7A9A'); });
    FRUIT.lantern = fin([b, c]);
    /* MOONFALL: a dark moon with a bright foam crescent, falling (three teal streaks) */
    a = L(); a.line(22, 9, 29, 2, '#19D3C5', 2); a.line(26, 13, 31, 8, '#19D3C5', 2); a.line(17, 6, 22, 1, '#19D3C5', 2); a.px(30, 2, '#E8FFF9').px(23, 1, '#E8FFF9');
    b = L(); b.ell(15, 18, 11, 11, '#16306A'); b.atop(function () { b.ell(18, 15, 9, 9, '#0B1026'); b.ell(21, 12, 3, 3, '#16306A'); });
    c = L(); c.ell(15, 18, 11, 11, '#E8FFF9'); for (var i = 0; i < c.d.length; i++) { var x = i % 32, y = (i / 32) | 0, dx = (x + 0.5 - 19.5) / 9.5, dy = (y + 0.5 - 15) / 9.5; if (dx * dx + dy * dy <= 1) c.d[i] = 0; }
    c.atop(function () { c.rect(4, 16, 2, 6, '#19D3C5'); c.rect(6, 22, 2, 4, '#19D3C5'); c.rect(8, 26, 4, 2, '#19D3C5'); c.rect(12, 28, 5, 1, '#19D3C5'); c.px(7, 14, '#8AF0E4').px(9, 23, '#8AF0E4'); });
    var o = X.L(32, 32); a.outline(INK); a.onto(o); b.onto(o); c.onto(o); o.outline(INK); FRUIT.moonfall = o;
    function fin(list) { var o2 = X.L(32, 32); list.forEach(function (l) { l.onto(o2); }); o2.outline(INK); return o2; } }
  )(); return FRUIT; };
