/* THE DAILY PAGE: "THE DAWN COVE" (pixel prototype, 1280 x 720 = 320 x 180 art pixels of 4 px).
   window.PAGE_DAILY = { open(host, api), close(), test: {...} }.   No dependencies but window.PLAYER (pages/shared/state.js); it works without it too.
   THE PLACE: a cove at dawn. Every day the tide brings ONE thing ashore (a bottle, a barrel, a clam, a crate, a sea chest, a cannon). Each opens its own way.
   THE JOURNEY: seven sea lanterns on rocks lead out to a far island. Every claimed day the courier turtle swims one rock further and lights the lantern.
   THE SHOW: the opened thing throws a light into the sky that CLIMBS the rarity colours (a chance of a better haul, sometimes a near miss), then the tide leaves
   three shells and you take one (the one decision: Beli, rolls or the unknown one).
   DAY 7: no container: a WHALE breaches and throws a royal chest on the beach. DAY 30 (claims ever): THE ISLAND WAKES: it was a giant turtle all along.
   A MISSED DAY: once, the turtle keeps your place (lanterns burn low, nothing lost). Twice: a new route and a welcome-back bottle; the road to 30 is never reset.
   api (all optional): go(page), now() ms, rnd() 0..1, onReward(r), onClose().
   ROBLOX: every picture here is a small sprite (ImageLabel, ResampleMode Pixelated); motion is whole-pixel Position changes on one clock; particles are pooled
   1 or 2 pixel Frames; the light beam is a Frame whose colour and width step; night is a second sky ImageLabel swapped in four steps; bars are two black Frames. */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;

  /* ===================== KNOBS (every number is a placeholder: the economy is not designed) ===================== */
  var KNOB = {
    hoursBetween: 23, graceHours: 48,                       /* the real rule: one claim per 23 h; more than 48 h = a missed day */
    beliBase: 50000, beliMult: [1, 2, 5, 8, 15, 25, 50],    /* the real BeliJobMult per day; beliBase stands in for "best job's pay" */
    rolls: [1, 2, 3, 4, 5, 6, 7],                           /* the real game: N rolls of every kind on day N */
    grades: [                                               /* INVENTED: the haul's rarity. m multiplies the Beli. adds = the named new thing of that step */
      { n: 'COMMON', c: '#C3CBD8', m: 1, p: .50, adds: 'the light' },
      { n: 'UNCOMMON', c: '#50D76E', m: 1.5, p: .26, adds: 'THE GULLS' },
      { n: 'RARE', c: '#3C96FF', m: 2, p: .14, adds: 'THE SURGE' },
      { n: 'EPIC', c: '#AF5AFF', m: 3, p: .07, adds: 'THE STAR SKY' },
      { n: 'LEGENDARY', c: '#FFB428', m: 5, p: .03, adds: 'THE GOLD RAIN' }],
    nearMiss: 0,                                            /* ROUND 2: OFF (no fake near misses). chance that the light strains toward the next colour and falls back */
    gems: [0, 0, 0, 2, 5],                                  /* gems by grade */
    day7Min: 2, backMin: 1, day30Grade: 4, day30: 30, day30Gems: 0,   /* ROUND 4: day 30's prize is the KRAKEN'S CHEST (was 30 gems and a legendary haul) */
    shellBeli: .5, shellRolls: 2,                           /* the two known shells: half of today's base Beli again, or 2 more rolls */
    mystery: [                                              /* the unknown shell */
      { p: .45, k: 'pearls', n: 5, t: '5 PEARLS' }, { p: .30, k: 'gems', n: 3, t: '3 GEMS' },
      { p: .17, k: 'rolls', n: 5, t: '5 ROLLS' }, { p: .08, k: 'beli', n: 10, t: 'x10 BELI', jack: true }],
    autoOpenMs: 0, autoPickMs: 12000,                     /* nothing waits for ever: the tide opens it, the first shell is taken */
    crabBeli: 7777,
    /* ROUND 4: every day of the week pays one THING WORTH WANTING on top of the real coins and rerolls: our real chests (the fight's chest types) on days 1, 3, 5, 7,
       a LUCK BOOST on days 2, 4, 6. The road to 30 (claims ever, never reset) pays a DEEP-SEA CHEST on day 15 and a KRAKEN'S CHEST on day 30. All INVENTED, all knobs. */
    prize: [{ chest: 'regular' }, { luck: 1.25 }, { chest: 'gold' }, { luck: 1.5 }, { chest: 'diamond' }, { luck: 2 }, { chest: 'ruby' }],
    thing: ['c:regular', 0, 'c:gold', 2, 'c:diamond', 5, 'c:ruby'],   /* what stands on each station: a real chest, or the cove's own thing (bottle, clam, cannon) that holds the luck */
    luckChests: 20, day15: 15, day15Chest: 'deepsea', day30Chest: 'kraken',
    play: [15, 45, 90, 180], playRolls: [1, 1, 2, 3]        /* the real playtime tiers in minutes */
  };
  var NAMES = ['BOTTLE', 'BARREL', 'CLAM', 'CRATE', 'CHEST', 'CANNON'];
  /* ROUND 4: the six chest types of the fight (fight/lab/reveal4v2/chest.js, drawn by CHEST4). n = name, s = short name, c = its colour (MODEL4.TYPES), f/p = frame and panel
     colours for the small plaque icon, k = screen px per chest px on its station, floor = the rarity it is CERTAIN to reach (MODEL4 step odds = 1, no stage bonus; honest) */
  var CH = {
    regular: { n: 'REGULAR CHEST', s: 'REGULAR', c: '#E8D0A8', f: '#8A92AA', p: '#8A4222', k: 2, floor: -1 },
    gold: { n: 'GOLD CHEST', s: 'GOLD', c: '#FFD23C', f: '#F2A81D', p: '#8E2E1E', k: 2, floor: -1 },
    diamond: { n: 'DIAMOND CHEST', s: 'DIAMOND', c: '#A8D8FF', f: '#E8F2FF', p: '#3A6EC0', k: 2, floor: 1 },
    ruby: { n: 'RUBY CHEST', s: 'RUBY', c: '#FF5A78', f: '#F2A81D', p: '#B81838', k: 3, floor: 2 },
    deepsea: { n: 'DEEP-SEA CHEST', s: 'DEEP-SEA', c: '#3CC8B0', f: '#CFA22E', p: '#0E5460', k: 3, floor: 3 },
    kraken: { n: "KRAKEN'S CHEST", s: "KRAKEN'S", c: '#DC58A6', f: '#F2A81D', p: '#4C2A82', k: 3, floor: 4 } };
  var FLOORN = ['UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY'], FLOORC = ['#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C'], LUCKC = '#FFE08A';
  function isCh(k) { return typeof k === 'string' && k.indexOf('c:') === 0; }
  function chId(k) { return k.slice(2); }
  var INK = '#1E1430', CREAM = '#FFF3D6', AQUA = '#7FF0E0';

  /* ===================== small tools ===================== */
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hsh(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(p) { return 1 - Math.pow(1 - p, 3); }
  function eio(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function lin(p) { return p; }
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, t) { var A = hex(a), B = hex(b); return 'rgb(' + Math.round(lerp(A[0], B[0], t)) + ',' + Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ')'; }
  function fmt(n) {
    if (n < 100000) return Math.round(n).toLocaleString('en-US');
    var u = ['K', 'M', 'B', 'T'], i = -1; while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
    return (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + u[i];
  }
  function pen(x) {
    var p = {
      x: x,
      r: function (a, b, w, h, c) { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); },
      e: function (cx, cy, rx, ry, c, half) {              /* a pixel ellipse; half = -1 upper half only, 1 lower half only */
        x.fillStyle = c;
        for (var y = -ry; y <= ry; y++) {
          if (half === -1 && y > 0) continue; if (half === 1 && y < 0) continue;
          var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + .3))));
          x.fillRect(cx - w, cy + y, 2 * w + 1, 1);
        }
      },
      l: function (x0, y0, x1, y1, c, t) {
        x.fillStyle = c; t = t || 1; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
        var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy, n = 0;
        while (n++ < 2000) { x.fillRect(x0, y0, t, t); if (x0 === x1 && y0 === y1) break; var e2 = 2 * err; if (e2 > -dy) { err -= dy; x0 += sx; } if (e2 < dx) { err += dx; y0 += sy; } }
      }
    };
    return p;
  }
  function outline(c, col) {
    var w = c.width, h = c.height, o = cv(w + 2, h + 2), x = o.getContext('2d'), d = c.getContext('2d').getImageData(0, 0, w, h).data, X, Y;
    x.fillStyle = col || INK;
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) if (d[(Y * w + X) * 4 + 3] > 0) { x.fillRect(X, Y + 1, 3, 1); x.fillRect(X + 1, Y, 1, 3); }
    x.drawImage(c, 1, 1); return o;
  }
  function spr(w, h, fn, line) { var c = cv(w, h); fn(pen(c.getContext('2d'))); return line === false ? c : outline(c, line); }
  function rows(a, pal, line) {                             /* a hand-typed sprite: rows of letters, '.' = empty */
    var c = cv(a[0].length, a.length), x = c.getContext('2d');
    a.forEach(function (r, Y) { for (var X = 0; X < r.length; X++) { var k = r[X]; if (k !== '.' && pal[k]) { x.fillStyle = pal[k]; x.fillRect(X, Y, 1, 1); } } });
    return line === false ? c : outline(c, line);
  }
  function flip(c) { var o = cv(c.width, c.height), x = o.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return o; }

  /* ===================== THE ART ===================== */
  var A = {};
  function buildArt() {
    if (A.done) return; A.done = true;
    var WD = '#8A5634', WL = '#B07A4A', WS = '#5E3822', IR = '#4A4660', IL = '#807C9E', PW = '#A6A4C4', PH = '#DCDAF0', GLOW = '#FFF6D0';

    /* --- the six things the tide brings. Each: frames 0 closed, 1 opening, 2 open. Drawn so the base line is the bottom row. --- */
    A.cont = [];
    /* 0 BOTTLE 20 x 38 */
    A.cont[0] = [0, 1, 2].map(function (f) {
      return spr(20, 38, function (p) {
        p.e(10, 25, 8, 11, '#5FA8A6'); p.r(7, 7, 6, 10, '#5FA8A6'); p.e(10, 25, 6, 9, '#8FD0C6'); p.r(8, 8, 4, 9, '#8FD0C6'); p.r(6, 6, 8, 2, '#C6F2E6');
        if (f < 2) { p.r(7, 16, 6, 15, '#F6E8C0'); p.r(7, 16, 1, 15, '#D6C294'); p.r(12, 16, 1, 15, '#FFFBE8'); p.r(7, 22, 6, 2, '#C4573E'); p.r(7, 16, 6, 1, '#D6C294'); }
        else { p.r(7, 0, 6, 14, '#F6E8C0'); p.r(7, 0, 1, 14, '#D6C294'); p.r(12, 0, 1, 14, '#FFFBE8'); p.r(7, 5, 6, 2, '#C4573E'); p.r(8, 26, 4, 6, '#4E948E'); }
        p.r(4, 19, 1, 9, '#EFFFFA'); p.r(5, 17, 1, 2, '#EFFFFA'); p.r(5, 29, 1, 2, '#EFFFFA'); p.r(15, 24, 1, 7, '#3E7E7E'); p.r(14, 31, 1, 2, '#3E7E7E');
        if (f === 0) { p.r(7, 1, 6, 5, '#B8824E'); p.r(7, 1, 6, 1, '#DCA86C'); p.r(12, 2, 1, 4, '#8A5A30'); }
        if (f === 1) { p.r(7, 5, 6, 1, GLOW); }
      });
    });
    /* 1 BARREL 30 x 34 */
    A.cont[1] = [0, 1, 2].map(function (f) {
      return spr(34, 36, function (p) {
        var y, w, o = 2;
        if (f < 2) {
          for (y = 3; y < 35; y++) { w = 11 + Math.round(3.4 * Math.sin(Math.PI * (y - 3) / 31)); p.r(17 - w, y, 2 * w, 1, WD); p.r(17 - w, y, 3, 1, WL); p.r(17 + w - 3, y, 3, 1, WS); }
          for (var i = -2; i <= 2; i++) { for (y = 4; y < 34; y++) { w = Math.round(i * (4.4 + 1.2 * Math.sin(Math.PI * (y - 3) / 31))); p.r(17 + w, y, 1, 1, f === 1 ? GLOW : WS); } }
          [7, 27].forEach(function (yy) { w = 11 + Math.round(3.4 * Math.sin(Math.PI * (yy - 3) / 31)); p.r(17 - w, yy, 2 * w, 3, IR); p.r(17 - w, yy, 2 * w, 1, IL); p.r(17 - w + 3, yy + 1, 1, 1, PH); p.r(17 + w - 5, yy + 1, 1, 1, PH); });
          p.e(17, 3 - (f ? o : 0), 10, 2, WL); p.e(17, 3 - (f ? o : 0), 7, 1, '#C8935C'); if (f) p.r(8, 4, 18, 1, GLOW);
          p.r(15, 16, 4, 4, WS); p.r(16, 17, 2, 2, '#2A1A1A');
        } else {
          for (y = 14; y < 35; y++) { w = 12 + Math.round(2 * Math.sin(Math.PI * (y - 3) / 31)); p.r(17 - w, y, 2 * w, 1, WD); p.r(17 - w, y, 3, 1, WL); p.r(17 + w - 3, y, 3, 1, WS); }
          p.e(17, 14, 13, 3, '#2A1A1A'); p.e(17, 15, 10, 2, GLOW);
          p.l(4, 14, 0, 4, WL, 2); p.l(8, 13, 6, 2, WD, 2); p.l(29, 14, 32, 4, WS, 2); p.l(25, 13, 27, 1, WD, 2);
          p.r(4, 27, 26, 3, IR); p.r(4, 27, 26, 1, IL); p.r(2, 32, 30, 2, IR); p.r(2, 32, 30, 1, IL);
          for (i = -2; i <= 2; i++) p.r(17 + i * 5, 17, 1, 17, WS);
        }
      });
    });
    /* 2 CLAM 42 x 30 */
    A.cont[2] = [0, 1, 2].map(function (f) {
      var open = [0, 5, 12][f];
      return spr(42, 30, function (p) {
        var S1 = '#F0DCE0', S2 = '#B894A6', S3 = '#FFFFFF', SD = '#8E6C84', IN = '#F4B8A8', i, a;
        function arc(cx, cy, rx, ry, col, up) { for (a = 0; a <= 60; a++) { var t = Math.PI * a / 60; p.r(Math.round(cx + Math.cos(t) * rx), Math.round(cy + (up ? -1 : 1) * Math.sin(t) * ry), 1, 1, col); } }
        p.e(21, 19, 19, 9, SD, 1); p.e(21, 19, 18, 7, S2, 1); arc(21, 19, 13, 4, SD, false); for (i = -3; i <= 3; i++) p.r(21 + i * 5, 25 - Math.abs(i), 1, 2, SD);
        if (open) { p.e(21, 19, 17, open > 6 ? 6 : 2, '#3A2230', -1); p.e(21, 19, 15, open > 6 ? 4 : 1, IN, -1); }
        if (f === 2) { p.e(21, 14, 5, 5, '#FFFFFF'); p.e(22, 15, 4, 4, '#DCE4F4'); p.e(20, 13, 3, 3, '#FFFFFF'); p.r(18, 11, 2, 2, '#FFFFFF'); p.r(24, 17, 2, 1, '#B4BEDA'); }
        var ty = 19 - open, ry = 14 - Math.round(open * .5);
        p.e(21, ty, 19, ry, S2, -1); p.e(21, ty - 1, 17, ry - 2, S1, -1);
        for (i = -4; i <= 4; i++) { var bx = 21 + i * 4.3; p.l(21 + i * 1.2, ty - ry + 2, bx, ty - 2, S2); p.e(Math.round(bx), ty, 2, 2, f === 1 ? GLOW : S1, 1); p.r(Math.round(bx) - 2, ty + 2, 5, 1, SD); p.r(Math.round(bx) + 2, ty, 1, 2, SD); }
        arc(21, ty, 12, Math.round(ry * .5), S2, true); p.e(21, ty - ry + 2, 4, 2, S2); p.r(19, ty - ry + 1, 4, 1, S1);
        p.r(9, ty - ry + 5, 4, 1, S3); p.r(7, ty - ry + 7, 2, 1, S3); p.r(14, ty - ry + 3, 3, 1, S3);
        p.r(17, 27, 8, 2, SD); p.r(18, 27, 6, 1, S2);
      });
    });
    /* 3 CRATE 36 x 30 */
    A.cont[3] = [0, 1, 2].map(function (f) {
      return spr(38, 34, function (p) {
        var i, top = 8;
        p.r(2, top, 34, 26, WL); for (i = 0; i < 4; i++) { p.r(2, top + 6 + i * 6, 34, 1, WS); p.r(2, top + 1 + i * 6, 34, 1, '#C8935C'); }
        p.r(2, top, 4, 26, WD); p.r(32, top, 4, 26, WD); p.r(2, top + 22, 34, 4, WD); p.r(2, top + 22, 34, 1, WL); p.r(5, top, 1, 26, WS); p.r(32, top, 1, 26, WS);
        p.l(7, top + 20, 29, top + 4, WD, 3); p.l(7, top + 20, 29, top + 4, WS, 1);
        [3, 33].forEach(function (xx) { p.r(xx, top + 2, 2, 2, IR); p.r(xx, top + 23, 2, 2, IR); });
        p.r(15, top + 9, 8, 8, '#F6E8C0'); p.r(17, top + 11, 4, 1, INK); p.r(18, top + 11, 2, 5, INK); p.r(16, top + 14, 6, 1, INK); p.r(16, top + 13, 1, 1, INK); p.r(21, top + 13, 1, 1, INK);
        if (f === 0) { p.r(1, top - 4, 36, 5, WD); p.r(1, top - 4, 36, 1, WL); p.r(1, top, 36, 1, WS); p.r(11, top - 4, 1, 5, WS); p.r(25, top - 4, 1, 5, WS); p.r(17, top - 6, 4, 34, '#E6D6A6'); p.r(17, top - 6, 1, 34, '#B8A478'); p.r(15, top - 7, 8, 3, '#E6D6A6'); p.r(16, top - 6, 2, 1, '#B8A478'); }
        if (f === 1) { p.r(1, top - 1, 36, 2, GLOW); p.l(1, top - 4, 36, top - 9, WD, 4); p.l(1, top - 4, 36, top - 9, WL, 1); }
        if (f === 2) { p.r(6, top, 26, 3, '#2A1A1A'); p.r(6, top + 1, 26, 2, GLOW); for (i = 0; i < 7; i++) p.l(7 + i * 4, top + 1, 5 + i * 4 + (i % 3), top - 4 - (i * 7 % 4), '#EED88C'); }
      });
    });
    /* 4 SEA CHEST 42 x 34 */
    function chest(f, big, crown) {
      var W = big ? 58 : 42, H = big ? 46 : 34, bh = big ? 22 : 16, lidH = big ? 16 : 12;
      return spr(W, H + (crown ? 8 : 0), function (p) {
        var oy = crown ? 8 : 0, by = oy + H - bh, y, w, i, cx = W / 2;
        function lid(top, ins) {
          for (y = 0; y < lidH; y++) { w = Math.round((W / 2 - 1) * Math.sqrt(1 - Math.pow((lidH - 1 - y) / (lidH + 3), 2) * .5)); p.r(cx - w, top + y, 2 * w, 1, ins ? '#4A2A22' : WD); if (!ins) { p.r(cx - w, top + y, 2, 1, WL); } }
          if (!ins) { p.r(4, top + 1, W - 8, 1, WL); for (i = 0; i < 3; i++) p.r(3, top + 4 + i * 4, W - 6, 1, WS); }
          [big ? 9 : 6, W - (big ? 13 : 10)].forEach(function (xx) { p.r(xx, top, 4, lidH, ins ? '#33304A' : IR); if (!ins) { p.r(xx, top, 1, lidH, IL); p.r(xx + 1, top + 2, 2, 1, PH); } });
          p.r(1, top + lidH - 2, W - 2, 2, ins ? '#33304A' : PW); if (!ins) p.r(1, top + lidH - 2, W - 2, 1, PH);
        }
        p.r(1, by, W - 2, bh, WD); for (i = 0; i < (big ? 4 : 3); i++) p.r(1, by + 4 + i * 5, W - 2, 1, WS); p.r(1, by, 2, bh, WL);
        [big ? 9 : 6, W - (big ? 13 : 10)].forEach(function (xx) { p.r(xx, by, 4, bh, IR); p.r(xx, by, 1, bh, IL); p.r(xx + 1, by + 3, 2, 1, PH); p.r(xx + 1, by + bh - 4, 2, 1, PH); });
        p.r(1, by + bh - 3, W - 2, 3, PW); p.r(1, by + bh - 3, W - 2, 1, PH); p.r(1, by + bh - 1, W - 2, 1, IR);
        if (big) { [16, 28, 40].forEach(function (xx) { p.r(xx, by + bh - 9, 3, 3, AQUA); p.r(xx, by + bh - 9, 1, 1, '#FFFFFF'); }); p.l(3, by + 2, 6, by + 13, '#4E9C84'); p.l(W - 5, by + 1, W - 8, by + 10, '#4E9C84'); p.l(20, by + 1, 21, by + 6, '#6CB8A0'); }
        if (f === 0) {
          lid(by - lidH + 1, false);
          p.r(cx - 4, by - 2, 8, 9, PW); p.r(cx - 4, by - 2, 8, 1, PH); p.r(cx - 4, by - 2, 1, 9, PH); p.r(cx - 1, by + 1, 2, 2, INK); p.r(cx - 1, by + 3, 1, 2, INK); p.r(cx - 3, by - 5, 6, 3, IR); p.r(cx - 2, by - 4, 4, 2, WD);
        } else if (f === 1) {
          lid(by - lidH - 3, false); p.r(2, by - 3, W - 4, 4, GLOW); p.r(2, by - 3, W - 4, 1, '#FFFFFF');
        } else {
          lid(by - lidH - (big ? 12 : 9), true); p.r(3, by - (big ? 12 : 9) - 1 + lidH, W - 6, (big ? 12 : 9), '#4A2A22'); p.r(2, by - 4, W - 4, 5, GLOW); p.r(4, by - 5, W - 8, 1, '#FFFFFF');
          p.e(cx - 8, by - 3, 6, 3, '#FFD25A'); p.e(cx + 7, by - 4, 7, 4, '#FFD25A'); p.e(cx, by - 5, 6, 4, '#FFE68A'); p.r(cx - 2, by - 8, 2, 1, '#FFFFFF'); p.r(cx + 8, by - 7, 2, 1, '#FFFFFF');
        }
        if (crown && f === 0) { var c0 = cx - 9, cyy = by - lidH - 6; p.r(c0, cyy + 4, 18, 4, '#FFF3D6'); p.r(c0, cyy + 7, 18, 1, '#C8B890'); [0, 4, 8, 12, 16].forEach(function (d, k) { p.r(c0 + d, cyy + (k % 2 ? 2 : 0), 2, 4, '#FFF3D6'); p.r(c0 + d, cyy + (k % 2 ? 2 : 0), 2, 1, AQUA); }); p.r(c0 + 8, cyy + 5, 2, 2, AQUA); }
      });
    }
    A.cont[4] = [0, 1, 2].map(function (f) { return chest(f, false); });
    /* 5 CANNON 48 x 32: washed up, half buried, pointing at the sky */
    A.cont[5] = [0, 1, 2].map(function (f) {
      return spr(48, 34, function (p) {
        var i, k = f === 1 ? 2 : 0;
        p.e(16, 27, 8, 6, WD); p.e(16, 27, 6, 4, WL); p.e(16, 27, 2, 2, IR); p.l(16, 21, 16, 33, WS); p.l(10, 27, 22, 27, WS); p.l(12, 23, 20, 31, WS); p.l(20, 23, 12, 31, WS);
        p.r(22, 24, 18, 6, WD); p.r(22, 24, 18, 1, WL); p.r(22, 29, 18, 1, WS); p.r(36, 20, 6, 10, WD); p.r(36, 20, 1, 10, WL);
        for (i = 0; i < 30; i++) { var t = i / 29, bx = 8 - k + i, by = 22 + k - Math.round(i * .62), th = Math.round(lerp(7, 5, t)); p.r(bx, by - th, 2, th * 2, '#3C3A52'); p.r(bx, by - th, 2, 2, '#6E6C8C'); p.r(bx, by + th - 2, 2, 2, '#26243A'); }
        [[8, 22], [20, 15], [34, 6]].forEach(function (q, j) { var th = j === 2 ? 7 : j ? 7 : 9; p.r(q[0] - k, q[1] + k - th, 3, th * 2, IR); p.r(q[0] - k, q[1] + k - th, 3, 1, PW); });
        p.e(6 - k, 24 + k, 3, 3, IR); p.r(5 - k, 22 + k, 1, 1, PW);
        p.e(38 - k, 4 + k, 2, 4, '#12101E');
        p.l(24, 12, 25, 20, '#4E9C84'); p.l(28, 10, 28, 16, '#6CB8A0'); p.r(13, 18, 2, 2, '#DCDAF0'); p.r(30, 13, 2, 1, '#DCDAF0');
        if (f === 0) { p.e(38, 4, 2, 3, '#B8824E'); p.r(37, 2, 2, 1, '#DCA86C'); }
        if (f === 1) { p.r(40, 0, 6, 6, '#FFFFFF'); p.r(42, -2 + 2, 2, 10, GLOW); p.r(38, 2, 10, 2, GLOW); }
      });
    });
    A.royal = [0, 1, 2].map(function (f) { return chest(f, true); });
    A.crowned = [0, 1, 2].map(function (f) { return chest(f, true, true); });
    A.contDark = A.cont.map(function (fr) { return sil(fr[0], '#2A2A52'); });

    /* --- icons 9 x 9 --- */
    A.coin = rows(['..ooo..', '.oyyyo.', 'oywyydo', 'oyyoydo', 'oyyoydo', '.oyddo.', '..ooo..'], { o: '#A8641E', y: '#FFD25A', w: '#FFF6C8', d: '#E0A030' }, false);
    A.dice = rows(['.wwwww.', 'wwwwwws', 'wkwwkws', 'wwwkwws', 'wkwwkws', 'wwwwwws', '.sssss.'], { w: '#F6F2FF', s: '#A8A2C8', k: INK }, false);
    A.gem = rows(['..aaa..', '.awwaa.', 'awaaaad', 'aaaaadd', '.aaadd.', '..add..', '...d...'], { a: AQUA, w: '#FFFFFF', d: '#3EB4A8' }, false);
    A.pearl = rows(['..www..', '.wwwww.', 'wwWwwws', 'wwwwwss', 'wwwwsss', '.wssss.', '..sss..'], { w: '#F4F0FF', W: '#FFFFFF', s: '#B8B0D8' }, false);
    A.crown = rows(['w.w.w.w', 'wawawaw', 'wwwwwww', 'wawwwaw', 'sssssss'], { w: '#FFF3D6', a: AQUA, s: '#C8B890' }, false);
    A.icon = { beli: outline(A.coin), rolls: outline(A.dice), gems: outline(A.gem), pearls: outline(A.pearl), crown: outline(A.crown) };
    /* ROUND 4: a small chest icon per chest type (frame colour + panel colour + the grey lock gem) and the LUCK horseshoe */
    Object.keys(CH).forEach(function (id) { var C = CH[id]; A.icon['c:' + id] = outline(rows(['.ffffff.', 'fppppppf', 'fppppppf', 'ffffffff', 'fppwwppf', 'fppwwppf', 'fppppppf', 'ffffffff'], { f: C.f, p: C.p, w: '#DCE4F0' }, false)); });
    A.shoe = (function () { var c = cv(18, 19), g = c.getContext('2d'); for (var Y = 0; Y < 19; Y++) for (var X = 0; X < 18; X++) { var dx = X + .5 - 9, dy = Y + .5 - 9.5, d = Y < 9.5 ? Math.abs(dx) : Math.hypot(dx, dy), on = d >= 4.2 && d <= 8.6;
        if (Y < 2 && on) on = Math.abs(dx) >= 4.2 && Math.abs(dx) <= 8.9; if (!on) continue; var col = (dx < -6 || (Y > 12 && dy > 5.5 && dx < 2)) ? '#FFF6B0' : dx > 5.4 || (Y > 14 && dx > -1) ? '#C8861A' : '#FFD23C';
        if ((Math.abs(dx) > 5.6 && Math.abs(dx) < 7.6) && (Y === 3 || Y === 6 || Y === 9)) col = '#6A3A0E'; g.fillStyle = col; g.fillRect(X, Y, 1, 1); } return outline(c); })();
    A.icon.luck = outline(rows(['ooo.ooo', 'oyo.oyo', 'oyo.oyo', 'oyo.oyo', 'oyyoyyo', '.oyyyo.', '..ooo..'], { o: '#C8861A', y: '#FFE060' }, false));

    /* --- the lantern flame: three frames, big and small. col = the body colour (sea-glass aqua, or the haul's rarity during the show) --- */
    A.flameC = {};
    A.flame = function (col, small, low) {
      var key = col + (small ? 's' : 'b') + (low ? 'l' : ''); if (A.flameC[key]) return A.flameC[key];
      var pal = { b: col, a: '#FFFFFF', c: mix(col, '#FFFFFF', .5) }, F;
      if (low) F = [['...', '.b.', 'bab'], ['.b.', '.b.', 'bab'], ['...', 'b..', 'bab']];
      else if (small === 2) { var body = ['..bcb..', '..bcb..', '.bccb..', '.bcacb.', 'bcaaacb', 'bcaaacb', '.bcacb.', '..bbb..']; F = [['...b...', '...b...'], ['....b..', '...b...'], ['..b....', '...bb..']].map(function (t) { return t.concat(body); }); }
      else if (small) F = [['.b.', '.b.', 'bcb', 'bab', '.b.'], ['..b', '.b.', 'bcb', 'bab', '.b.'], ['b..', '.bb', 'bcb', 'bab', '.b.']];
      else F = [['..b..', '..b..', '.bcb.', '.bcb.', 'bcacb', 'bcacb', '.bcb.'], ['...b.', '..b..', '.bcb.', 'bbcb.', 'bcacb', 'bcacb', '.bcb.'], ['.b...', '..bb.', '.bcb.', '.bcbb', 'bcacb', 'bcacb', '.bcb.']];
      return (A.flameC[key] = F.map(function (r) { return rows(r, pal, false); }));
    };

    /* --- the courier turtle 20 x 20 (flag on its back): swim 0, swim 1, asleep --- */
    A.turtle = [0, 1, 2].map(function (f) {
      return spr(22, 20, function (p) {
        var by = 14;
        p.r(9, 2, 1, 9, '#5E3822'); if (f < 2) { p.r(10, 2, 6 - f, 4, CREAM); p.r(10, 5, 5, 1, '#D6C294'); p.r(12, 3, 2, 2, INK); if (f) p.r(15, 3, 1, 2, CREAM); } else { p.r(10, 3, 2, 6, CREAM); p.r(11, 4, 1, 5, '#D6C294'); }
        p.e(9, by, 7, 4, '#2F6E6C', -1); p.e(9, by, 5, 3, '#4E9C84', -1); p.r(6, by - 3, 2, 1, '#8ED0B0'); p.r(10, by - 3, 2, 1, '#8ED0B0'); p.r(8, by - 1, 2, 1, '#8ED0B0'); p.r(3, by, 13, 1, '#DCCB9C');
        if (f < 2) { p.e(18, by - 1, 2, 2, '#9CBFA0'); p.r(19, by - 2, 1, 1, INK); p.r(f ? 12 : 13, by + 1, 4, 2, '#9CBFA0'); p.r(f ? 4 : 2, by + 1, 4, 2, '#9CBFA0'); p.r(1, by, 2, 1, '#9CBFA0'); }
        else { p.e(18, by + 1, 2, 1, '#9CBFA0'); p.r(18, by + 1, 2, 1, INK); p.r(12, by + 1, 4, 1, '#9CBFA0'); p.r(3, by + 1, 4, 1, '#9CBFA0'); }
      });
    });
    /* --- the crab 14 x 9, two frames --- */
    A.crab = [0, 1].map(function (f) {
      return rows(f ?
        ['cc........cc', 'c.c......c.c', '..c.w..w.c..', '...ckcckc...', '..cccccccc..', '.cdccccccdc.', '.l.l....l.l.', 'l..l....l..l'] :
        ['.cc......cc.', '.c.c....c.c.', '..c.w..w.c..', '...ckcckc...', '..cccccccc..', '.cdccccccdc.', '..l.l..l.l..', '..l.l..l.l..'],
        { c: '#E0764E', d: '#B4502E', k: INK, w: '#FFFFFF', l: '#B4502E' });
    });
    /* --- gulls: flying (2 frames) and standing --- */
    A.gull = [rows(['.w.......w.', '..ww...ww..', '...wwwww...', '....wwwy...', '.....g.....'], { w: '#FFFFFF', g: '#C0C4DC', y: '#E8A050' }), rows(['...........', '...........', 'gwwwwwwwwwg', '.g..wwwy.g.', '.....g.....'], { w: '#FFFFFF', g: '#C0C4DC', y: '#E8A050' })];
    A.gullS = rows(['..ww..', '.wkwy.', '.www..', 'gwwww.', 'ggwww.', '.gggwg', '..l...', '..l...'], { w: '#FFFFFF', g: '#C0C4DC', y: '#E8A050', k: INK, l: '#E8A050' });

    /* --- shells --- */
    function shell(c1, c2, c3, open) {
      return spr(16, 12, function (p) {
        var i;
        if (!open) { p.e(8, 9, 7, 8, c2, -1); p.e(8, 9, 6, 7, c1, -1); [[2, 6], [4, 3], [8, 2], [12, 3], [14, 6]].forEach(function (q) { p.l(8, 9, q[0], q[1], c2); }); p.r(4, 3, 1, 1, c3); p.r(6, 2, 2, 1, c3); p.r(5, 10, 6, 2, c2); p.r(1, 9, 14, 1, c2); }
        else { p.e(8, 10, 7, 2, c2); p.e(8, 10, 5, 1, '#F4B8A8'); p.e(8, 4, 7, 4, c2); p.e(8, 4, 6, 3, c1); for (i = -2; i <= 2; i++) p.r(8 + i * 3, 2, 1, 4, c2); p.r(5, 8, 6, 1, c2); }
      });
    }
    A.shell = [shell('#FFDDBC', '#D89C7C', '#FFFFFF', 0), shell('#FFDDBC', '#D89C7C', '#FFFFFF', 1)];
    A.shellQ = [shell('#6E6498', '#463E6E', '#A69CD0', 0), shell('#6E6498', '#463E6E', '#A69CD0', 1)];
    A.task = [shell('#B8A690', '#8A7862', '#D0C0A8', 0), A.shell[0], A.shell[1]];

    /* --- the hourglass 14 x 20: sand level 0..4 --- */
    A.glass = [0, 1, 2, 3, 4].map(function (lv) {
      return spr(14, 20, function (p) {
        p.r(0, 0, 14, 3, WD); p.r(0, 0, 14, 1, WL); p.r(0, 17, 14, 3, WD); p.r(0, 17, 14, 1, WL); p.r(1, 3, 1, 14, WS); p.r(12, 3, 1, 14, WS);
        for (var y = 0; y < 7; y++) { var w = 5 - Math.round(y * .6); p.r(7 - w, 3 + y, 2 * w, 1, '#CFEFEA'); p.r(7 - w, 16 - y, 2 * w, 1, '#CFEFEA'); if (y >= lv * 1.6) p.r(7 - w + 1, 3 + y, 2 * w - 2, 1, '#F0D8A8'); if (y < 1 + lv * 1.5) p.r(7 - w + 1, 16 - y, 2 * w - 2, 1, '#F0D8A8'); }
        p.r(6, 10, 2, 1, '#CFEFEA'); if (lv < 4) p.r(7, 10, 1, 6, '#F0D8A8'); p.r(3, 4, 1, 4, '#FFFFFF');
      });
    });
    /* --- the driftwood log 100 x 12 --- */
    A.log = spr(100, 12, function (p) {
      p.r(2, 2, 96, 9, '#A8968A'); p.r(2, 2, 96, 2, '#CDBDB0'); p.r(2, 9, 96, 2, '#7A6A66'); p.e(3, 6, 3, 5, '#CDBDB0'); p.e(3, 6, 1, 3, '#7A6A66'); p.e(96, 6, 3, 5, '#8E7C74');
      for (var i = 0; i < 9; i++) p.r(10 + i * 10 + (i * 7 % 5), 5 + (i % 3), 5 + (i * 3 % 4), 1, '#7A6A66'); p.e(40, 7, 2, 1, '#5E504E'); p.e(71, 6, 2, 1, '#5E504E'); p.l(86, 2, 92, -3, '#A8968A', 2);
    });

    /* --- sea rocks with a lantern bowl; 7 sizes --- */
    A.rock = [];
    for (var i = 0; i < 6; i++) (function (i) {
      var s = 1 - .6 * (i / 5.6), w = Math.round(8 + 14 * s), h = Math.round(7 + 19 * s), lean = (i % 2 ? 1 : -1) * Math.round(2 * s);
      A.rock[i] = spr(w, h, function (p) {
        var y, cxr = w / 2;
        for (y = 3; y < h; y++) { var k = (y - 3) / (h - 3), hw = lerp(w * .2, w * .5, Math.pow(k, .6)) + (hsh(y >> 1, i + 5) - .5) * 2.4 * s, c0 = cxr + lean * (1 - k) + (hsh(y >> 2, i + 9) - .5) * 2 * s, x0 = Math.round(c0 - hw), x1 = Math.round(c0 + hw);
          x0 = Math.max(0, x0); x1 = Math.min(w, x1); p.r(x0, y, x1 - x0, 1, '#3C3054'); p.r(x0, y, Math.max(1, Math.round((x1 - x0) * .3)), 1, '#2A2040'); if (x1 - x0 > 5) p.r(x1 - 3, y, 1, 1, '#5E4670'); p.r(x1 - 2, y, 1, 1, '#8A5A74'); p.r(x1 - 1, y, 1, 1, '#DC9080');
          if (hsh(y, i + 2) > .72 && x1 - x0 > 6) p.r(x0 + 2 + Math.round(hsh(y, i) * (x1 - x0 - 6)), y, 2 + Math.round(s * 2), 1, '#2A2040'); }
        var tx = Math.round(cxr + lean) - 2; p.r(tx, 1, 5, 2, '#A8A4C6'); p.r(tx, 1, 5, 1, '#DCDAF0'); p.r(tx + 1, 3, 3, 1, '#4A4660');
        if (s > .6) { p.r(1, h - 2, 4, 1, '#4E9C84'); p.r(w - 6, h - 3, 3, 1, '#4E9C84'); p.r(3, h - 4, 2, 1, '#6CB8A0'); }
      }, false);
      A.rock[i].lean = lean;
    })(i);

    /* --- the far island 64 x 34 with two palms (its base is the bottom row) --- */
    A.island = spr(64, 36, function (p) {
      var x, C = '#2C2748';
      for (x = 0; x < 64; x++) { var h = Math.round(4 + 15 * Math.pow(Math.sin(Math.PI * x / 63), .8) + 4 * Math.sin(x / 5) * Math.sin(Math.PI * x / 63)); p.r(x, 36 - h, 1, h, C); p.r(x, 36 - h, 1, 1, x < 30 ? '#B86A7A' : '#4A3E6A'); }
      for (x = 4; x < 60; x += 3) p.r(x, 34 - (x * 7 % 5), 2, 1, '#3E3660');
      function palm(bx, by, hgt, lean) { for (var i = 0; i < hgt; i++) p.r(bx + Math.round(lean * i * i / (hgt * hgt)), by - i, 2, 1, C); var tx = bx + lean, ty = by - hgt; [[-7, 3], [-5, -3], [0, -5], [6, -3], [8, 3]].forEach(function (d) { p.l(tx, ty, tx + d[0], ty + d[1], C, 2); p.r(tx + d[0], ty + d[1] + 1, 1, 2, C); }); p.r(tx - 6, ty + 2, 2, 1, '#B86A7A'); }
      palm(24, 20, 12, 3); palm(38, 19, 9, -2);
      p.r(8, 31, 5, 2, '#1E1430'); p.r(9, 30, 3, 1, '#1E1430');     /* the 7th lantern bowl on its shore */
    }, false);
    /* --- the "rock" beside the island: the giant turtle's head, 34 x 26. Eye 0 closed .. 3 wide. --- */
    A.head = [0, 1, 2, 3].map(function (eye) {
      return spr(40, 28, function (p) {
        var SK = '#5E9E8E', SD = '#3C7C74', SL = '#8ED0B0', RK = '#3C3054';
        p.e(24, 14, 15, 12, SD); p.e(11, 17, 10, 8, SD); p.e(23, 13, 14, 10, SK); p.e(11, 16, 9, 6, SK);
        p.r(1, 19, 4, 3, '#DCCB9C'); p.r(0, 20, 2, 3, '#A89870');                                      /* the beak */
        p.e(22, 5, 14, 5, RK); p.r(10, 4, 26, 3, RK); p.r(14, 1, 16, 3, RK); p.r(18, 0, 8, 1, RK); p.r(13, 3, 4, 1, '#DC9080'); p.r(18, 0, 5, 1, '#DC9080'); p.r(30, 3, 4, 1, '#5E4670'); p.r(24, 4, 3, 1, '#2A2040');
        p.r(28, -1 + 1, 1, 1, '#4E9C84'); p.r(33, 6, 2, 1, '#4E9C84');
        p.r(2, 21, 27, 1, '#2A5E60'); p.e(15, 23, 13, 4, '#DCCB9C', 1); p.r(3, 22, 24, 2, '#DCCB9C'); p.r(6, 26, 16, 1, '#A89870');
        p.r(4, 14, 1, 2, '#2A5E60');                                                                  /* nostril */
        p.r(12, 9, 8, 7, SD);
        if (eye === 0) { p.r(13, 13, 6, 1, '#16303A'); p.r(13, 12, 1, 1, '#16303A'); p.r(18, 12, 1, 1, '#16303A'); }
        else if (eye === 1) { p.r(13, 12, 6, 2, '#FFF6D0'); p.r(15, 12, 2, 2, INK); p.r(13, 11, 6, 1, '#16303A'); }
        else if (eye === 2) { p.r(13, 11, 6, 4, '#FFF6D0'); p.r(15, 11, 3, 4, INK); p.r(15, 11, 1, 1, '#FFFFFF'); p.r(13, 10, 6, 1, '#16303A'); }
        else { p.r(13, 10, 6, 6, '#FFF6D0'); p.r(14, 11, 4, 4, INK); p.r(14, 11, 2, 2, '#FFFFFF'); }
        p.r(24, 11, 4, 1, SL); p.r(27, 14, 5, 1, SL); p.r(22, 17, 4, 1, SD); p.r(30, 18, 3, 1, SD); p.r(7, 12, 3, 1, SL);
      });
    });
    /* --- the giant shell under the island 84 x 20 and a flipper --- */
    A.shellBig = spr(84, 20, function (p) {
      p.e(42, 0, 41, 18, '#2F6E6C', 1); p.e(42, 0, 38, 14, '#4E9C84', 1);
      for (var i = -4; i <= 4; i++) { p.l(42 + i * 8, 0, 42 + i * 9, 14 - Math.abs(i) * 2, '#2F6E6C'); } p.r(8, 6, 68, 1, '#2F6E6C'); p.r(14, 11, 56, 1, '#2F6E6C');
      for (i = 0; i < 12; i++) p.r(6 + i * 6 + (i * 5 % 3), 2 + (i * 7 % 9), 2, 1, '#8ED0B0'); p.r(0, 0, 84, 2, '#DCCB9C'); p.r(0, 1, 84, 1, '#A89870');
    });
    A.flipper = spr(30, 22, function (p) { p.e(12, 14, 11, 7, '#4E8E84'); p.e(20, 7, 8, 6, '#4E8E84'); p.e(13, 12, 8, 4, '#62A898'); p.r(22, 3, 3, 1, '#8ED0B0'); p.r(8, 10, 4, 1, '#8ED0B0'); p.r(14, 15, 5, 1, '#3C7C74'); });

    /* --- the whale: drawn pixel by pixel at any angle, so one design holds for the whole breach. 13 poses. --- */
    A.giantC = {}; A.giant = giant;
    A.whale = {};
    for (var a = -70; a <= 70; a += 10) A.whale[a] = whale(a * Math.PI / 180);
    A.deco = [rows(['...c...', '...c...', 'cccdccc', '.cdddc.', '..c.c..', '.c...c.'], { c: '#E08A66', d: '#F4B090' }), rows(['..c..', 'ccdcc', '.cdc.', '.c.c.'], { c: '#D88E7A', d: '#F4B8A8' }),
      rows(['g...g..', '.g.gg.g', '..ggg.g', '.gg.gg.'], { g: '#3E7C6C' }, false), rows(['.pp.', 'pppq', '.qq.'], { p: '#B8AEC6', q: '#8A7EA0' }, false), rows(['.pppp.', 'pppppq', '.qqqq.'], { p: '#A89AA8', q: '#7A6E86' }, false)];
    A.sun = spr(31, 31, function (p) { p.e(15, 15, 14, 14, '#FFF6D8'); p.e(15, 17, 13, 12, '#FFE8B8', 1); p.r(3, 21, 25, 1, '#FFD9A0'); p.r(6, 25, 19, 1, '#FFD9A0'); }, false);
    A.cloud = [spr(60, 8, function (p) { p.r(6, 4, 50, 3, '#E08A80'); p.r(14, 2, 26, 2, '#E08A80'); p.r(0, 6, 60, 1, '#B4688A'); p.r(16, 1, 20, 1, '#F8C09A'); p.r(8, 3, 6, 1, '#F8C09A'); }, false),
      spr(40, 6, function (p) { p.r(4, 2, 30, 3, '#B4688A'); p.r(10, 1, 14, 1, '#E08A80'); p.r(0, 4, 40, 1, '#8A5488'); }, false),
      spr(80, 7, function (p) { p.r(4, 3, 70, 3, '#F0A486'); p.r(20, 1, 34, 2, '#F0A486'); p.r(0, 5, 80, 1, '#C87888'); p.r(24, 0, 22, 1, '#FCD8A8'); }, false)];
  }
  /* ROUND 2 art: the tick of a claimed day, the YOU pennant, the pointing hand, dulled copies of the things (LATER and CLAIMED), white shapes for today's outline */
  function tint(c, col, a) { var o = cv(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); return o; }
  function extraArt() {
    if (A.tick) return;
    A.tick = spr(11, 11, function (p) { p.r(0, 0, 11, 11, '#2E8E84'); p.r(0, 0, 11, 1, '#58C0AC'); p.r(0, 10, 11, 1, '#1E5E5C'); [[2, 5], [3, 6], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3]].forEach(function (q) { p.r(q[0], q[1], 1, 2, '#FFFFFF'); }); });
    A.you = spr(17, 9, function (p) { p.r(0, 0, 17, 9, '#FFF3D6'); p.r(0, 8, 17, 1, '#D8C49A'); p.r(0, 3, 1, 3, 'rgba(0,0,0,0)');
      var F = { Y: ['101', '101', '010', '010', '010'], O: ['111', '101', '101', '101', '111'], U: ['101', '101', '101', '101', '111'] }; 'YOU'.split('').forEach(function (ch, n) { F[ch].forEach(function (r, yy) { for (var xx = 0; xx < 3; xx++) if (r[xx] === '1') p.r(3 + n * 4 + xx, 2 + yy, 1, 1, INK); }); }); });
    A.hand = rows([   /* a gloved hand that points up-left at the thing to tap (24 x 22) */
      'ww......................', 'wwww....................', '.wwwww..................', '.wwwwwww................', '..wwwwwww...............', '...wwwwwww..ww..........', '....wwwwwwwwwwww........', '.....wwwwwwwwwwww.ww....',
      '.....wwwwwwwwwwwwwwwww..', '..wwwwwwwwwwwwwwwwwwwww.', '.wwwwwwwwwwwwwwwwwwwwww.', '.wwwwswwwwwwwwwwwwwwwww.', '..wwwwswwwwwwwwwwwwwwww.', '....wwwswwwwwwwwwwwwwww.', '.....wwwwwwwwwwwwwwwww..', '......wwwwwwwwwwwwwwtt..',
      '.......wwwwwwwwwwwttttt.', '........wwwwwwwwwtttttt.', '.........swwwwwwtttttttt', '..........sstttttttttttt', '............tttttttttt..', '..............tttttt....'], { w: '#FFFFFF', s: '#B8B0D0', t: '#2E8E84' });
    A.handL = flip(A.hand);
    A.dimLater = [0, 1, 2, 3, 4, 5].map(function (k) { return tint(A.cont[k][0], '#A08878', .5); }); A.dimLater[6] = A.royal[0];
    A.dimDone = [0, 1, 2, 3, 4, 5].map(function (k) { return tint(A.cont[k][2], '#6A5A78', .55); }); A.dimDone[6] = tint(A.royal[2], '#6A5A78', .55);
    A.silW = { royal: sil(A.royal[0], '#FFFFFF'), crowned: sil(A.crowned[0], '#FFFFFF') }; for (var k = 0; k < 6; k++) A.silW[k] = sil(A.cont[k][0], '#FFFFFF');
    /* ROUND 4: a real chest is drawn by CHEST4 on its own 1280 x 720 canvas (el.ch) at k screen px per chest px; on the art canvas it is a blank stand-in of the same size, so
       every placement rule of the page (tags, hit boxes, the gulls, the rays) still reads one width and height */
    A.ph = {}; Object.keys(CH).forEach(function (id) { var w = 20, h = 16; try { var B = CHEST4.baked(id); w = Math.ceil(B.bbC.w * CH[id].k / 4); h = Math.ceil((CHEST4.GY - B.bbC.y0) * CH[id].k / 4); } catch (e) { } var ph = cv(w, h); A.ph['c:' + id] = [ph, ph, ph]; });
  }
  function sil(c, col) {                                    /* a flat silhouette of a sprite */
    var o = cv(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); return o;
  }
  /* THE GIANT'S FACE (day 30), drawn pixel by pixel like the whale: 124 x 80. eye 0 shut, 1 half, 2 open; mouth 0..2 */
  function giant(eye, mouth) {
    var key = eye + '_' + mouth; if (A.giantC[key]) return A.giantC[key];
    var Wd = 124, Hd = 84, c = cv(Wd, Hd), x = c.getContext('2d'), X, Y, SK = '#5E9E8E', SD = '#3C7C74', SL = '#8ED0B0', RK = '#3C3054', m = mouth * 5;
    for (Y = 0; Y < Hd; Y++) for (X = 0; X < Wd; X++) {
      var col = null, e1 = Math.pow((X - 72) / 48, 2) + Math.pow((Y - 40) / 31, 2), e2 = Math.pow((X - 32) / 30, 2) + Math.pow((Y - 48) / 21, 2), jy = 59 - Math.max(0, X - 56) * .22 - (X < 14 ? (14 - X) * .5 : 0);
      var lowY = Y - m, e1b = Math.pow((X - 72) / 48, 2) + Math.pow((lowY - 40) / 31, 2), e2b = Math.pow((X - 32) / 30, 2) + Math.pow((lowY - 48) / 21, 2);
      if ((e1 < 1 || e2 < 1) && Y < jy) {
        col = SK; if (e1 > .62 && e2 > .62 && Y > 44) col = SD; if (Y > jy - 2) col = '#2A5E60';
        if (X > 100 && (X + Math.round(Math.sin(Y / 5) * 2)) % 6 === 0) col = SD;
        if (((X * 3 + Y * 5) % 23 === 0 || (X * 7 - Y * 3) % 31 === 0) && Y > 26 && X > 30) col = SL;
        if (hsh(X >> 1, (Y >> 1) + 40) > .965 && Y > 22) col = col === SD ? '#2F6E6C' : SL;
        if (X < 13 && Y > 44) col = '#E8DCB0'; if (X < 5 && Y > 50) col = '#B8AC80';
        if (Math.pow((X - 15) / 1.6, 2) + Math.pow((Y - 41) / 2.4, 2) < 1) col = '#2A5E60';
        var cap = Y < 20 + Math.sin(X / 6) * 3 + Math.pow((X - 74) / 30, 2) * 6; if (cap && X > 34) { col = RK; if (hsh(X >> 2, Y >> 1) > .8) col = '#2A2040'; if (Y < 13 + Math.sin(X / 6) * 3 && X < 70 && hsh(X >> 1, 3) > .4) col = '#DC9080'; if (hsh(X, Y + 9) > .95) col = '#4E9C84'; }
        var ex = (X - 50) / 13, ey = (Y - 33) / 10, ed = ex * ex + ey * ey;
        if (ed < 1) { col = SD; var bd = Math.pow((X - 50) / 10, 2) + Math.pow((Y - 33) / 8, 2); var lid = 33 - 8 + (2 - eye) * 8;
          if (bd < 1) { if (Y < lid) col = SK; else if (Y < lid + 1) col = '#16303A'; else { col = '#FFF6D0'; if (Math.pow((X - 47) / 4.5, 2) + Math.pow((Y - 34) / 6, 2) < 1) col = '#1E1430'; if (Math.abs(X - 45.5) < 1.2 && Math.abs(Y - 31.5) < 1.2 && eye === 2) col = '#FFFFFF'; if (Y > 39 && col === '#FFF6D0') col = '#D8CCA0'; } }
          if (eye === 0 && bd < 1 && Math.abs(Y - 36) < .6) col = '#16303A'; }
      } else if ((e1b < 1.02 || e2b < 1.02) && lowY >= jy) { col = lowY > 66 ? '#A89870' : '#DCCB9C'; if (lowY < jy + 1.2) col = '#2A5E60'; if (X < 9) col = '#B8AC80'; if ((X + lowY) % 11 === 0 && lowY > 62 && X > 20) col = '#A89870'; }
      else if (m > 0 && Y >= jy && Y < jy + m + 1 && X > 6 && X < 78 && (e1 < 1 || e2 < 1 || e1b < 1 || e2b < 1)) { col = Y > jy + m * .45 ? '#F4A8A0' : '#3A2230'; if (X % 9 === 0 && Y < jy + 2) col = '#FFF6D0'; }
      if (col) { x.fillStyle = col; x.fillRect(X, Y, 1, 1); }
    }
    var p = pen(x); [[86, 9, 12, 3], [96, 11, 8, -2]].forEach(function (q) { for (var i = 0; i < q[2]; i++) p.r(q[0] + Math.round(q[3] * i * i / (q[2] * q[2])), q[1] - i, 2, 1, '#2C2748'); var tx = q[0] + q[3], ty = q[1] - q[2]; [[-7, 3], [-5, -3], [0, -5], [6, -3], [8, 3]].forEach(function (d) { p.l(tx, ty + 5, tx + d[0], ty + d[1] + 5, '#2C2748', 2); }); });
    return (A.giantC[key] = outline(c, '#161430'));
  }
  function whale(ang) {
    var N = 136, c = cv(N, N), x = c.getContext('2d'), ca = Math.cos(ang), sa = Math.sin(ang), X, Y, BK = '#34406E', B2 = '#4A5890', B3 = '#27305A', BL = '#EFE4D0', GR = '#B8A99C';
    function body(tt) { return tt < .6 ? 3 + 18 * Math.pow(tt / .6, 1.15) : tt < .8 ? 21 : 21 * Math.sqrt(Math.max(0, 1 - Math.pow((tt - .8) / .2, 2))); }
    function lobe(u, v, s) { var du = u + 57, dv = v - s * 9, a = du * .82 + dv * s * .57, b = -du * s * .57 + dv * .82; return Math.pow(a / 4.5, 2) + Math.pow(b / 11, 2); }
    for (Y = 0; Y < N; Y++) for (X = 0; X < N; X++) {
      var du = X - N / 2 + .5, dv = Y - N / 2 + .5, u = du * ca + dv * sa, v = -du * sa + dv * ca, col = null, tt = (u + 52) / 104;
      var l1 = lobe(u, v, 1), l2 = lobe(u, v, -1); if (l1 < 1 || l2 < 1) col = Math.min(l1, l2) < .4 ? B2 : BK;
      var fu = (u - 14) * .82 - (v - 22) * .57, fv = (u - 14) * .57 + (v - 22) * .82;                 /* the long side fin */
      var fin = Math.pow(fu / 17, 2) + Math.pow(fv / 5.5, 2) < 1;
      if (Math.pow((u + 8) / 7, 2) + Math.pow((v + body(.42) + 1) / 4, 2) < 1 && v < -body(.42) + 2) col = BK;  /* the small back fin */
      if (tt >= 0 && tt <= 1.005) {
        var b = body(tt);
        if (Math.abs(v) < b) {
          var r = v / b, jaw = .22 + .2 * Math.pow(Math.max(0, (tt - .55) / .45), 2);                   /* the mouth line curls up to a smile */
          col = r < -.86 ? '#E89A82' : r < -.55 ? B2 : r < jaw ? BK : BL;
          if (tt < .5 && r >= jaw) col = r > .6 ? B3 : BK;
          if (r >= jaw && tt >= .5) { if (Math.round(u + v * .3) % 5 === 0 && r < .93) col = GR; if (r > .9) col = GR; if (r < jaw + .07) col = '#1E1430'; }
          if (Math.pow(u - 27, 2) + Math.pow(v - b * (jaw - .2) + 2, 2) < 7.5) col = '#1E1430';
          if (Math.pow(u - 26.5, 2) + Math.pow(v - b * (jaw - .2) + 3, 2) < 1.6) col = '#FFFFFF';
          if (hsh(Math.round(u / 3), Math.round(v / 3) + 77) > .9 && tt > .72 && r < jaw - .25 && r > -.5) col = '#8E9AC8';
          if (tt > .8 && tt < .83 && r < -.9) col = B3;
        }
      }
      if (fin && !(col === BL || col === GR)) col = fv < -1.5 ? B2 : B3; else if (fin && fv > 0) col = B3;
      if (col) { x.fillStyle = col; x.fillRect(X, Y, 1, 1); }
    }
    return outline(c, '#161430');
  }

  /* ===================== THE SCENE ===================== */
  var W = 320, H = 180, HOR = 75, H1 = 3600000, DY = 10;   /* ROUND 2: the scene is drawn DY art px higher: the bottom 76 px and the top 60 px of the stage belong to the game shell */
  var host = null, root = null, cx = null, fxx = null, chx = null, api = {}, P = null, D = null, el = {}, gen = 0, raf = 0, T = 0, lastReal = 0, speed = 1, frozen = false,
    tweens = [], waits = [], parts = [], flies = [], S = null, isOpen = false, seedV = 0, tOff = 0, shown = { beli: 0, rolls: 0, gems: 0 }, FORCE = {}, mx = 0, tmx = 0, audio = null, styled = false, Q = [], qBusy = false, bubbleT = 0;
  var BE = []; (function () { for (var i = 0; i < 6; i++) { var t = i / 5.6; BE.push({ x: Math.round(46 + 176 * Math.pow(t, .9)), y: Math.round(120 - 40 * Math.pow(t, .75)) }); } BE.push({ x: 262, y: 70, isl: true }); })();
  var START = { x: 13, y: 120 }, CX = 147, CY = 144, PICKX = [124, 160, 196], PICKY = 103, ISX = 252;
  /* ROUND 2: THE SEVEN STATIONS. BND = the edges of the seven plaques, SX = where each day's thing stands, PLY = the top of the plaques (scene y) */
  var shellOn = false, BND = [0, 41, 82, 125, 169, 214, 262, 320], SX = [21, 62, 104, 147, 192, 238, 290], PLY = 146, PH = 24;   /* ROUND 3: plaques 96 px tall: DAY n, coins, REROLLS, each on its own line */
  var SPECK = []; (function () { for (var i = 0; i < 170; i++) SPECK.push({ x: Math.floor(hsh(i, 1) * 320), y: 128 + Math.floor(hsh(i, 2) * 52), c: hsh(i, 3) > .5 ? '#F2DCA8' : '#C9A478', w: hsh(i, 4) > .7 ? 2 : 1 }); })();
  var DECO = [{ k: 0, x: 200, y: 179 }, { k: 1, x: 244, y: 178 }, { k: 2, x: 28, y: 146 }, { k: 2, x: 172, y: 141 }, { k: 3, x: 88, y: 150 }, { k: 3, x: 206, y: 174 }, { k: 4, x: 270, y: 142 }, { k: 3, x: 300, y: 148 }, { k: 4, x: 110, y: 176 }, { k: 2, x: 232, y: 139 }];
  var STARS = []; (function () { for (var i = 0; i < 60; i++) STARS.push({ x: Math.floor(hsh(i, 11) * 320), y: Math.floor(hsh(i, 12) * 66), k: hsh(i, 13) }); })();

  function rnd() { if (FORCE.seed !== undefined) { seedV = (seedV * 1664525 + 1013904223) >>> 0; return seedV / 4294967296; } return api.rnd ? api.rnd() : Math.random(); }
  function vr() { return Math.random(); }                    /* looks only (sparks), never results */
  function now() { return (api.now ? api.now() : Date.now()) + tOff; }
  function snd(n, vol, rate) {
    S.snds.push(n); if (!audio || !audio.buf[n] || audio.muted) return;
    try { var s = audio.ac.createBufferSource(), g = audio.ac.createGain(); s.buffer = audio.buf[n]; s.playbackRate.value = rate || 1; g.gain.value = vol === undefined ? .6 : vol; s.connect(g); g.connect(audio.ac.destination); s.start(); } catch (e) { }
  }
  var SFX = { tap: 'sfx/final/ui_tap', tick: 'sfx/final/ding', open: 'sfx/final/unlock', coins: 'sfx/final/coins', splash: 'sfx/final/splash', slam: 'sfx/final/slam', fanfare: 'sfx/final/fanfare', horn: 'sfx/final/horn',
    drum: 'sfx/final/drum', glory: 'sfx/final/glory', low: 'sfx/final/reveal_low', plop: 'sfx/final/plop', ignite: 'sfx/final/ignite', stash: 'sfx/final/stash', boom: 'sfx/final/el_bomb', pop: 'fxkit/sea/sfx2/pop', gulls: 'fxkit/sea/sfx2/gulls', thunder: 'fxkit/sea/sfx2/thunder', sea: 'fxkit/sea/sfx2/amb_sea' };
  function wake() {
    if (audio || FORCE.mute) return; var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { audio = { ac: new AC(), buf: {} }; } catch (e) { audio = null; return; }
    Object.keys(SFX).forEach(function (k) {
      fetch(new URL('../../../' + SFX[k] + '.webm', SRC).href).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return audio.ac.decodeAudioData(b); }).then(function (b) {
        audio.buf[k] = b; if (k === 'sea' && isOpen) { var s = audio.ac.createBufferSource(), g = audio.ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = .25; s.connect(g); g.connect(audio.ac.destination); s.start(); audio.bed = s; }
      }).catch(function () { });
    });
  }

  /* ---------- the clock: one game time, so the whole page can be frozen, sped up or stepped by a robot ---------- */
  function Wt(ms) { return new Promise(function (ok) { waits.push({ at: T + ms, ok: ok }); }); }
  function TW(ms, fn, ease) { return new Promise(function (ok) { tweens.push({ t: 0, d: Math.max(1, ms), fn: fn, e: ease || eo, ok: ok }); }); }
  function step(dt) {
    T += dt; var i, w;
    for (i = tweens.length - 1; i >= 0; i--) { w = tweens[i]; w.t += dt; var p = Math.min(1, w.t / w.d); w.fn(w.e(p), p); if (p >= 1) { tweens.splice(tweens.indexOf(w), 1); w.ok(); } }
    for (i = waits.length - 1; i >= 0; i--) if (T >= waits[i].at) { w = waits[i]; waits.splice(i, 1); w.ok(); }
    update(dt);
  }
  function frame(t) {
    if (!isOpen) return; raf = requestAnimationFrame(frame);
    var dr = Math.min(50, t - (lastReal || t)); lastReal = t;
    if (S.stop > 0) { S.stop -= dr; draw(); return; }
    if (!frozen) step(dr * speed * (S.fast ? 4 : 1) * (S.slow > 0 ? .25 : 1)); if (S.slow > 0) S.slow -= dr;
    draw();
  }

  /* ---------- particles: 1 or 2 art pixels, whole-pixel positions. layer 1 = over the HUD and the bars (the frame is broken) ---------- */
  function part(o) { if (parts.length > 900) return; parts.push({ x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 600, age: -(o.delay || 0), c: o.c || '#FFFFFF', s: o.s || 1, L: o.L || 0, img: o.img, floor: o.floor, blink: o.blink }); }
  function burst(x, y, n, o) {
    o = o || {}; var cs = o.c instanceof Array ? o.c : [o.c || '#FFFFFF'];
    for (var i = 0; i < n; i++) { var a = (o.a === undefined ? -90 : o.a) + (vr() - .5) * (o.spread === undefined ? 360 : o.spread), v = lerp(o.v0 || 20, o.v1 || 70, vr()), r = a * Math.PI / 180;
      part({ x: x + (vr() - .5) * (o.rx || 0), y: y + (vr() - .5) * (o.ry || 0), vx: Math.cos(r) * v, vy: Math.sin(r) * v, g: o.g === undefined ? 120 : o.g, life: lerp(o.l0 || 300, o.l1 || 700, vr()), c: cs[i % cs.length], s: o.s || (vr() > .7 ? 2 : 1), L: o.L, delay: vr() * (o.stagger || 0), floor: o.floor, img: o.img, blink: o.blink }); }
  }
  /* rewards FLY to where they are counted (Roblox: pooled ImageLabels on a curve) */
  function anchor(key) {                                     /* where a reward is counted: the shell's counter if it tells us, else our stand-in strip */
    var e = el.ct[key] || (host && host.querySelector ? host.querySelector(key === 'rolls' ? '.sh-tab[data-p="rerolls"]' : '.sh-c[data-k="' + key + '"]') : null);
    if (e && e.getBoundingClientRect) { var r = e.getBoundingClientRect(), rr = root.getBoundingClientRect(), k = 320 / rr.width; if (r.width) return { x: (r.left - rr.left) * k + (el.ct[key] ? 2 : r.width * k / 4), y: (r.top - rr.top) * k + (el.ct[key] ? 2 : 6) }; }
    return { x: { beli: 190, rolls: 232, gems: 262, pearls: 292 }[key] || 250, y: 3 };
  }
  function fly(icon, fx, fy, key, n, each, done) {           /* fx, fy in scene pixels; the flight is drawn on the layer over everything (screen pixels) */
    if (shellOn && key !== 'rolls' && n) {                 /* the shell flies its own coins to its own counter and counts up (the amount is already paid: add false) */
      var okS = false, g0 = gen; try { if (P.changed) P.changed(key); SHELL.coins(Math.round(fx * 4), Math.round((fy - DY) * 4), n, key, { add: false, n: Math.min(14, n) }).then(function () { if (gen !== g0 || !isOpen) return;   /* the page was closed or reset while the shell's coins flew: that show is over */ if (each) for (var j = 0; j < n; j++) each(); if (done) done(); }); okS = true; } catch (er) { }
      if (okS) return; }
    var a = anchor(key), tx = a.x, ty = a.y, left = n; fy -= DY;
    for (var i = 0; i < n; i++) flies.push({ img: icon, x0: fx, y0: fy, x1: fx + (vr() - .5) * 50, y1: fy - 20 - vr() * 40, x2: tx, y2: ty, t: -i * 45 - vr() * 30, d: 520 + vr() * 180, hit: function () { if (each) each(); if (el.ct[key]) pulse(el.ct[key]); if (--left === 0 && done) done(); } });
    if (!n && done) done();
  }
  function pulse(e) { e.classList.remove('dl-kick'); void e.offsetWidth; e.classList.add('dl-kick'); }

  function tideY(x) { return 128 + Math.round(2 * Math.sin(x / 23 + T / 900) + Math.sin(x / 9 - T / 610) + 1.5 * Math.sin(T / 2100) + S.surge * 30 * (.8 + .2 * Math.sin(x / 40 + 1 + T / 700))); }
  function pox(y) { return Math.round(mx * cl(lerp(3, 0, (y - HOR) / 50), 0, 3)); }
  function turtleAt(k) { if (k <= 0) return { x: START.x, y: START.y }; var b = BE[k - 1]; return b.isl ? { x: 238, y: 84 } : { x: b.x + (A.rock[k - 1].width >> 1) + 1, y: Math.min(b.y + 5, 121) }; }

  var SKIES = [null,
    ['#1E3A5C', '#28507A', '#3A6E94', '#5A92A8', '#8AB8B4', '#C0D8B8', '#E8E8C0', '#FFF6D8'],
    ['#4A2A5C', '#6A3470', '#964284', '#C0528A', '#E0708A', '#F49A94', '#FAC4A8', '#FDE6C8'],
    ['#14143A', '#1E1C50', '#2E2668', '#46327C', '#643E88', '#8A4E8A', '#B86A86', '#E89A84']], FLAMES = ['#46D9C6', '#FFE9C0', '#9AD8FF', '#FF9E7A'], LOOK = { sky: 0, flame: 0 };
  var SKY = [[0, '#2B2A5C'], [10, '#3E3470'], [22, '#5E4084'], [34, '#8A4E8A'], [44, '#B85F82'], [53, '#E8866E'], [61, '#F6B77A'], [68, '#FBE0A0']];
  var NIGHT = ['#0C0C26', '#10102E', '#141438', '#1A1A44', '#20204E', '#262658', '#2E2E64', '#38386E'];
  var SEA = [[HOR, '#6A5E98'], [79, '#525C96'], [86, '#42609A'], [96, '#386C98'], [108, '#347C96'], [120, '#48989C']];
  var SEAL = ['#9A86B4', '#7E86B8', '#6A8CBC', '#5E98BE', '#5CA8BC', '#7CC4BC'];

  function draw() {
    var x = cx, p = S.pen, i, y, X, b, q = Math.round(cl(S.night, 0, 1) * 4) / 4, info = S.info; x.save(); x.translate(0, -DY);
    /* 1 the sky */
    for (i = 0; i < SKY.length; i++) { var sc = LOOK.sky ? SKIES[LOOK.sky][i] : SKY[i][1]; x.fillStyle = q ? mix(sc, NIGHT[i], q) : sc; x.fillRect(0, SKY[i][0], W, (i < SKY.length - 1 ? SKY[i + 1][0] : HOR) - SKY[i][0]); }
    if (q > 0) { for (i = 0; i < STARS.length; i++) { var st = STARS[i]; if (st.k > 1 - q * .9 - .1 && Math.sin(T / 300 + i) > -.6) { x.fillStyle = st.k > .8 ? '#FFFFFF' : '#B8B8E8'; x.fillRect(st.x, st.y, 1, 1); if (st.k > .93) { x.fillRect(st.x - 1, st.y, 3, 1); x.fillRect(st.x, st.y - 1, 1, 3); } } } }
    if (S.aurora > 0) { for (X = 0; X < W; X++) { var ay = 8 + Math.round(7 * Math.sin(X / 31 + T / 1700) + 3 * Math.sin(X / 11 - T / 1100)), ah = Math.round((16 + 12 * Math.sin(X / 19 + T / 800) + 6 * Math.sin(X / 5 + T / 500)) * S.aurora);
      for (y = 0; y < ah; y++) { var k = y / ah; if (k < .25 ? (X + y) % 2 === 0 || X % 3 === 0 : k < .6 ? (X + y) % 2 === 0 && X % 3 !== 1 : (X % 4 === 0 && y % 2 === 0)) { x.fillStyle = k < .2 ? '#C8FFF4' : k < .5 ? AQUA : '#3EB4A8'; x.fillRect(X, ay + y, 1, 1); } } } }
    if (S.star) { x.fillStyle = '#FFFFFF'; var sx = Math.round(S.star.x), sy = Math.round(S.star.y); x.fillRect(sx, sy, 2, 2); x.fillStyle = '#B8B8E8'; for (i = 1; i < 8; i++) x.fillRect(sx - i * 2, sy - i, 2, 1); }
    /* 2 the sun: a little higher every day of the week (the streak is in the sky too) */
    var sunX = 196 + Math.round(mx * 3), sunY = 76 - S.sunUp * 5;
    if (q < .75) {
      if (S.rays > 0) { x.fillStyle = '#FFE8B8'; for (i = 0; i < 12; i++) { var ra = (i * 30 + Math.floor(T / 120) * 5) * Math.PI / 180, len = 30 + 90 * S.rays; for (var d = 18; d < len; d += 2) { var w = d > 60 ? 3 : 2; x.fillRect(Math.round(sunX + Math.cos(ra) * d), Math.round(sunY + Math.sin(ra) * d), w, w); } } }
      x.drawImage(A.sun, sunX - 15, sunY - 15);
    }
    /* 3 clouds */
    [[0, 30, 40, 9000], [1, 180, 22, 14000], [2, 250, 52, 7000], [1, 90, 58, 11000]].forEach(function (c) { var w = A.cloud[c[0]].width, xx = ((c[1] + T / c[3] * 10) % (W + w + 40)) - w + Math.round(mx * 4); if (q < 1) x.drawImage(A.cloud[c[0]], xx, c[2]); });
    /* 4 the island group */
    var io = Math.round(mx * 2), rise = Math.round(S.rise * 22), jit = (S.rumble > 0 && Math.floor(T / 60) % 2) ? 1 : 0;
    if (rise > 0) { x.drawImage(A.shellBig, ISX - 10 + io + jit, HOR - rise + 2); if (S.rise > .5) x.drawImage(A.flipper, ISX + 62 + io, HOR - Math.round((S.rise - .5) * 30)); }
    if (rise > 0) { x.fillStyle = '#4E8E84'; x.fillRect(ISX - 12 + io, HOR - rise - 2, 16, 12); } x.drawImage(A.island, ISX + io + jit, HOR - 36 - rise);
    for (i = 0; i < S.flags; i++) { var fx_ = ISX + io + 30 + i * 6, fy_ = HOR - rise - 22 - (i % 2) * 2; x.fillStyle = INK; x.fillRect(fx_, fy_ - 8, 1, 8); x.fillStyle = CREAM; x.fillRect(fx_ + 1, fy_ - 8, 4 - (Math.floor(T / 300 + i) % 2), 3); }
    /* ROUND 2: the month goal is DRAWN: the big crowned chest waits on the island (gone while the island itself brings it) */
    if (S.chest30) { qChest(KNOB.day30Chest, 290 + io, HOR - 3 + (Math.floor(T / 900) % 2), { k: 2 }); if (Math.floor(T / 260) % 4 === 0) star(ISX + 14 + (Math.floor(T / 1040) % 4) * 13 + io, HOR - 44 + (Math.floor(T / 1040) % 3) * 9, '#FFFFFF'); }
    /* the 30 pips of the month under it */
    if (S.chest30 || S.pips) { for (i = 0; i < 30; i++) { var pd = i < S.pipN, pxx = 128 + i * 4, pyy = 62; x.fillStyle = INK; x.fillRect(pxx - 1, pyy - 1, 5, 6); x.fillStyle = pd ? CREAM : (i === S.pipN && info.ready && Math.floor(T / 400) % 2 ? '#FFFFFF' : i === 29 ? CH[KNOB.day30Chest].c : i === KNOB.day15 - 1 ? CH[KNOB.day15Chest].c : '#4A4A7A'); x.fillRect(pxx, pyy, 3, 4);
        if (i === 29 || i === KNOB.day15 - 1) { x.fillStyle = INK; x.fillRect(pxx - 1, pyy - 4, 5, 4); x.fillStyle = pd ? CREAM : CH[i === 29 ? KNOB.day30Chest : KNOB.day15Chest].c; x.fillRect(pxx, pyy - 3, 3, 3); } } }
    var hx = ISX - 38 + io - (rise > 0 ? 2 : 0), hy = HOR - 17 - Math.round(S.rise * 20) + (S.rise ? 0 : Math.round(Math.sin(T / 1700)));
    x.drawImage(A.head[S.blink > 0 ? 0 : S.eye], hx + jit, hy);
    /* 5 the sea */
    for (i = 0; i < SEA.length; i++) { x.fillStyle = q ? mix(SEA[i][1], '#141438', q * .8) : SEA[i][1]; x.fillRect(0, SEA[i][0], W, (i < SEA.length - 1 ? SEA[i + 1][0] : 164) - SEA[i][0]); }
    for (y = HOR + 1; y < 130; y += 2) {
      var bi = 0; for (i = 0; i < SEA.length; i++) if (y >= SEA[i][0]) bi = i;
      x.fillStyle = q ? mix(SEAL[bi], '#2E2E64', q * .8) : SEAL[bi];
      var n = S.calm > .5 ? 1 : 4, dep = (y - HOR) / 55;
      for (i = 0; i < n; i++) { var gx = ((hsh(y, i) * 400 + T * (.003 + dep * .012) * (i % 2 ? 1 : -.6)) % 360 + 360) % 360 - 20, gl = 2 + Math.round(dep * 7 + hsh(y, i + 9) * 4); if (Math.sin(T / 700 + y + i * 2) > -.3) x.fillRect(Math.round(gx), y, gl, 1); }
      if (q < .75 && hsh(y, Math.floor(T / 380)) > .25) { var sw = Math.round(3 + (y - HOR) * .32), wob = Math.round(2 * Math.sin(T / 500 + y)); x.fillStyle = y % 4 === 0 ? '#FFF0C8' : '#F8C890'; x.fillRect(sunX - sw + wob, y, sw * 2 - (y % 3), 1); }
    }
    if (S.beam) { x.fillStyle = beamCol(); for (y = HOR + 2; y < 128; y += 3) x.fillRect(S.beam.x - 5 + Math.round(3 * Math.sin(T / 200 + y)), y, 10 + (y % 2) * 4, 1); }
    /* 6 the whale's shadow (a dithered shape under the water) */
    if (S.shadow.on) {
      var shx = Math.round(S.shadow.x), shy = Math.round(S.shadow.y), sw2 = S.shadow.big ? 30 : 12, sh2 = S.shadow.big ? 5 : 2;
      x.fillStyle = '#2A3460'; for (y = -sh2; y <= sh2; y++) { var ww = Math.round(sw2 * Math.sqrt(1 - y * y / (sh2 * sh2 + .5))); for (X = -ww; X <= ww; X++) if ((X + y + shx) % 2 === 0 || Math.abs(y) < sh2 - 1) x.fillRect(shx + X, shy + y, 1, 1); }
      if (S.shadow.big) { x.fillRect(shx - sw2 - 6, shy - 2, 4, 2); x.fillRect(shx - sw2 - 6, shy + 1, 4, 2); }
      if (S.shadow.hump > 0) { var hh = Math.round(S.shadow.hump * 4); x.fillStyle = INK; x.fillRect(shx - 8, shy - hh - 1, 18, 1); x.fillStyle = '#3C4A7C'; x.fillRect(shx - 9, shy - hh, 20, hh + 1); x.fillStyle = '#5C6CA4'; x.fillRect(shx - 6, shy - hh, 12, 1); x.fillStyle = '#FFFFFF'; x.fillRect(shx - 12, shy, 3, 1); x.fillRect(shx + 11, shy, 3, 1); }
    }
    /* 7 ROUND 2: the rocks, the lanterns, the dotted route and the turtle are CUT (six metaphors, one label). Only the gulls fly here. */
    S.gulls.forEach(function (g) { if (g.st === 'sit') return; else x.drawImage(A.gull[Math.floor(T / 140 + g.ph) % 2], Math.round(g.x), Math.round(g.y)); });
    /* 8 the whale */
    if (S.whale) { var ws = S.whale.s, wx = 110 + 100 * ws, wy = 106 - 58 * Math.sin(Math.PI * ws), wa = Math.atan2(-58 * Math.PI * Math.cos(Math.PI * ws), 100) * 180 / Math.PI, wq = cl(Math.round(wa / 10) * 10, -70, 70);
      x.save(); x.beginPath(); x.rect(0, 0, W, 104); x.clip(); x.drawImage(A.whale[wq], Math.round(wx) - 69, Math.round(wy) - 69); x.restore(); }
    if (S.giant) { var gi = giant(S.giant.eye, S.giant.mouth), gy = 130 - Math.round(S.giant.up * 76) + (S.giant.up >= 1 ? Math.round(Math.sin(T / 600)) : 0); x.save(); x.beginPath(); x.rect(0, 0, W, 131); x.clip(); x.drawImage(gi, 168, gy); x.restore();
      x.fillStyle = '#FFFFFF'; for (i = 0; i < 20; i++) if ((i + Math.floor(T / 150)) % 3) x.fillRect(166 + i * 7, 129 + (i % 2), 4, 1); }
    /* 9 the beach and the tide */
    var surgeOn = S.surge > .02, SAND = ['#E4C490', '#B48C6C', '#D0AC7A', '#C09A6C'].map(function (c0) { return q ? mix(c0, '#1A1A44', q * .62) : c0; });
    for (X = 0; X < W; X++) { var ty = tideY(X); x.fillStyle = '#8CCCC0'; x.fillRect(X, ty - 2, 1, 2); x.fillStyle = '#FFFFFF'; x.fillRect(X, ty, 1, (X + Math.floor(T / 250)) % 7 === 0 ? 2 : 1); x.fillStyle = SAND[1]; x.fillRect(X, ty + 1, 1, 6); x.fillStyle = SAND[0]; x.fillRect(X, ty + 7, 1, H + DY - ty - 7);
      if (surgeOn && (X + Math.floor(T / 120)) % 9 < 4) { x.fillStyle = '#C8F0E8'; x.fillRect(X, ty - 5 - (X % 3), 1, 1); } }
    x.fillStyle = SAND[2]; x.fillRect(0, 172, W, 8); x.fillStyle = SAND[3]; x.fillRect(0, 177, W, 3);
    for (i = 0; i < SPECK.length; i++) { var sp = SPECK[i]; if (!q && sp.y > tideY(sp.x) + 8) { x.fillStyle = sp.c; x.fillRect(sp.x, sp.y, sp.w, 1); } }
    /* 10 things on the sand */
    DECO.forEach(function (d) { if (d.y < 146 && d.y > tideY(d.x) + 3) x.drawImage(A.deco[d.k], d.x, d.y - A.deco[d.k].height); });
    drawStations(x);
    S.gulls.forEach(function (g) { if (g.st === 'sit' && S.bars <= 0 && S.stn[g.on] !== 'done') x.drawImage(A.gullS, g.hx, g.hy + (Math.floor(T / 900 + g.hx) % 5 === 0 ? 1 : 0)); });
    var c = S.cont;
    if (c.vis) {
      var img = contImg(c.kind, c.frame), ccx = Math.round(c.x), ccy = Math.round(c.y), jx = 0, jy = 0, isC = isCh(c.kind), glow = false;
      if (c.rat > 0) { jx = [1, -1, 1, 0, -1][Math.floor(c.rat / 50) % 5]; jy = c.rat > 150 ? -1 : 0; }
      if (info.ready && !S.busy) {                           /* TODAY'S thing is the one bright, outlined, moving thing on the page */
        var gcy = ccy - (img.height >> 1), gr; x.fillStyle = Math.floor(T / 300) % 2 ? '#FFF6D0' : '#FFFFFF';
        for (gr = 0; gr < 9; gr++) { var ga = (180 + gr * 22.5 + (Math.floor(T / 400) % 2) * 6) * Math.PI / 180, g0 = (img.width >> 1) + 4, g1 = g0 + 8 + (gr % 2) * 5 + (Math.floor(T / 400 + gr) % 2) * 2; for (var gd = g0; gd < g1; gd += 2) x.fillRect(Math.round(ccx + Math.cos(ga) * gd) - 1, Math.round(ccy - 8 + Math.sin(ga) * gd * .85) - 1, 2, 2); }
        glow = true; var gs = A.silW[c.kind]; if (gs) [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (o8) { x.drawImage(gs, ccx - (img.width >> 1) + jx + o8[0], ccy - img.height + jy + o8[1]); });
      }
      if (c.shake > 0) { jx = (Math.floor(T / 40) % 2 ? 1 : -1) * (c.shake > .6 ? 2 : 1); jy = -Math.floor(T / 60) % 2; }
      if (c.y >= CY - 1) { x.fillStyle = '#B48C6C'; x.fillRect(ccx - (img.width >> 1) + 2, ccy - 1, img.width - 2, 2); x.fillStyle = '#9A7458'; x.fillRect(ccx - (img.width >> 1) + 5, ccy, img.width - 8, 2); }
      if (S.beam) { var bc = beamCol(), bw = 3 + S.beam.g * 2 + (S.beam.kick > 0 ? 2 : 0), top = ccy - img.height + 6; x.fillStyle = bc; x.fillRect(ccx - bw, 0, bw * 2, top); x.fillStyle = mix(bc, '#FFFFFF', .5); x.fillRect(ccx - bw + 2, 0, Math.max(2, bw * 2 - 4), top); x.fillStyle = '#FFFFFF'; x.fillRect(ccx - 1, 0, 2, top);
        x.fillStyle = bc; for (y = (Math.floor(T / 50) % 4); y < top; y += 4) { x.fillRect(ccx - bw - 1, y, 1, 2); x.fillRect(ccx + bw, y + 2, 1, 2); } }
      if (isC) { if (!c.hide) qChest(chId(c.kind), ccx + jx, ccy + jy + (c.sq > 0 ? 1 : 0), c.frame === 2 ? { taken: true } : { gap: c.frame === 1 ? 3 : c.gap || 0, gapCol: CH[chId(c.kind)].c, glow: glow ? (Math.floor(T / 300) % 2 ? '#FFF6D0' : '#FFFFFF') : '', sy: c.sq > 0 ? .9 : 1, sx: c.sq > 0 ? 1.08 : 1 }); }
      else x.drawImage(img, ccx - (img.width >> 1) + jx, ccy - img.height + jy + (c.sq > 0 ? 1 : 0));
      if (c.y < CY - 1 && !c.air) { x.fillStyle = '#FFFFFF'; x.fillRect(ccx - (img.width >> 1) - 2, ccy - 3, img.width + 4, 1); x.fillStyle = '#48989C'; x.fillRect(ccx - (img.width >> 1) - 1, ccy - 2, img.width + 2, 3); }
      drawMarker(x, ccx, ccy, img);
    }
    S.shells.forEach(function (s, k) { var im = (s.q ? A.shellQ : A.shell)[s.open ? 1 : 0], hop = !s.open && S.await ? Math.max(0, Math.round(2 * Math.sin(T / 160 + k * 2))) : 0; if (s.dim) x.globalAlpha = .55; x.drawImage(im, PICKX[k] - 9, PICKY - 13 - hop + Math.round(s.sink * 14)); x.globalAlpha = 1; if (s.open && s.icon && s.sink < .1) x.drawImage(A.icon[s.icon], PICKX[k] - 4, PICKY - 26 + Math.round(Math.sin(T / 200 + k))); });
    var cr = S.crab; if (S.bars <= 0) x.drawImage(A.crab[cr.move ? Math.floor(T / 110) % 2 : 0], Math.round(cr.x), CY - 9 - (cr.hop > 0 ? Math.round(Math.sin(cr.hop * Math.PI) * 8) : 0));
    /* 11 particles */
    drawParts(x, 0);
    x.restore();
    if (S.pop && S.pop.dim > 0) { x.fillStyle = '#0A0618'; x.globalAlpha = Math.round(S.pop.dim * 8) / 10; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    if (S.pop) drawPop();
    drawCh();
    /* the layer over the HUD: flash, movie bars, flying rewards, the water that breaks the frame */
    x = fxx; x.clearRect(0, 0, W, H);
    if (S.bars > 0) { var bh = Math.round(S.bars * 23), bh2 = Math.round(S.bars * 21); x.fillStyle = '#05040C'; x.fillRect(0, 0, W, bh); x.fillRect(0, H - bh2, W, bh2); }
    if (S.flash > 0) { x.fillStyle = S.flashC || '#FFFFFF'; x.globalAlpha = S.flash > .66 ? .85 : S.flash > .33 ? .35 : .12; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    for (i = 0; i < flies.length; i++) { var f = flies[i]; if (f.t < 0) continue; var e = f.t / f.d, u = 1 - e; x.drawImage(f.img, Math.round(u * u * f.x0 + 2 * u * e * f.x1 + e * e * f.x2), Math.round(u * u * f.y0 + 2 * u * e * f.y1 + e * e * f.y2)); }
    x.save(); x.translate(0, -DY); drawParts(x, 1); x.restore();
    var shk = S.shake > .3 ? ((vr() > .5 ? 1 : -1) * Math.ceil(S.shake / 2) * 4) + 'px,' + ((vr() > .5 ? 1 : -1) * Math.ceil(S.shake / 3) * 4) + 'px' : (S.rumble > 0 && Math.floor(T / 70) % 2 ? '0px,4px' : '');
    var tf = shk ? 'translate(' + shk + ')' : ''; if (el.cv.style.transform !== tf) { el.cv.style.transform = tf; el.ch.style.transform = tf; }
  }
  function beamCol() { var b = S.beam; return KNOB.grades[b.flick >= 0 && Math.floor(T / 70) % 2 ? b.flick : b.g].c; }
  function star(x0, y0, c) { cx.fillStyle = c; cx.fillRect(x0 - 1, y0, 3, 1); cx.fillRect(x0, y0 - 1, 1, 3); }
  function flame(i, fx0, topY) {
    var lit = i < S.lit, small = i >= 4 ? 1 : i < 2 ? 2 : 0;
    if (!lit) { if (i < S.smoke && Math.floor(T / 300 + i) % 3 === 0) { cx.fillStyle = '#8A7EA6'; cx.fillRect(fx0 + (Math.floor(T / 300) % 2), topY - 3 - (Math.floor(T / 300) % 4), 1, 2); } return; }
    var col = S.beam ? beamCol() : FLAMES[LOOK.flame], fr = A.flame(col, small, S.low && !S.beam)[Math.floor(T / 130 + i * 1.7) % 3];
    cx.drawImage(fr, fx0 - (fr.width >> 1), topY - fr.height + 1);
    if (i < 6 && !S.low) { cx.fillStyle = col; var wy = BE[i].y + 5; for (var k = 0; k < 3; k++) if ((k + Math.floor(T / 220) + i) % 3) cx.fillRect(fx0 - 3 + k + ((k + Math.floor(T / 440)) % 2), wy + k * 2, 6 - k * 2, 1); }
    if (!S.low && Math.floor(T / 260 + i * 3) % 5 === 0) { cx.fillStyle = '#C8FFF4'; cx.fillRect(fx0 + (i % 2 ? 2 : -3), topY - fr.height - 2 - (Math.floor(T / 130) % 3), 1, 1); }
    if (S.flare === i) { cx.fillStyle = '#FFFFFF'; cx.fillRect(fx0 - 5, topY - 4, 11, 1); cx.fillRect(fx0, topY - 10, 1, 12); cx.fillRect(fx0 - 3, topY - 7, 1, 1); cx.fillRect(fx0 + 3, topY - 7, 1, 1); cx.fillRect(fx0 - 3, topY - 1, 1, 1); cx.fillRect(fx0 + 3, topY - 1, 1, 1); }
  }
  function drawParts(x, L) {
    for (var i = 0; i < parts.length; i++) { var q = parts[i]; if (q.L !== L || q.age < 0) continue; if (q.blink && Math.floor(q.age / 80) % 2) continue;
      if (q.img) x.drawImage(q.img, Math.round(q.x), Math.round(q.y)); else { x.fillStyle = q.c; x.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); } }
  }
  /* ---------- ROUND 2: THE SEVEN STATIONS (the one path the eye follows) ---------- */
  function contImg(kind, f) { return isCh(kind) ? A.ph[kind][f] : kind === 'royal' ? A.royal[f] : kind === 'crowned' ? A.crowned[f] : A.cont[kind][f]; }
  function thingOf(d) { return KNOB.thing[d]; }
  /* ROUND 4: the chest layer. Requests are queued while the art canvas is drawn and painted after it, in order, on el.ch (screen pixels). a = art x, b = art y (bottom) */
  var CHQ = [];
  function qChest(id, a, b, o) { o = o || {}; o.id = id; o.X = Math.round(a * 4); o.Y = Math.round((b - DY) * 4); CHQ.push(o); }
  function qImg(img, a, b) { CHQ.push({ img: img, X: Math.round(a * 4), Y: Math.round((b - DY) * 4), k: 4 }); }   /* a sprite of the page drawn over the chests (the tick, the hand) */
  function drawCh() {
    var g = chx; g.clearRect(0, 0, 1280, 720); if (!window.CHEST4) { CHQ = []; return; }
    CHQ.forEach(function (q) {
      if (q.dimAll !== undefined) { g.globalAlpha = q.dimAll; g.fillStyle = '#0A0618'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; return; }
      if (q.img) { g.drawImage(q.img, q.X, q.Y, q.w || q.img.width * q.k, q.h || q.img.height * q.k); return; }
      if (q.rays !== undefined) { pixRays(g, q.X, q.Y, q.rays, q.col, q.r0 || 120); return; }
      var k = q.k || CH[q.id].k, o = { k: k, sx: q.sx || 1, sy: q.sy || 1, open: false, gap: q.gap || 0, gapCol: q.gapCol, rar: 0 };
      if (q.glow) [[-4, 0], [4, 0], [0, -4], [0, 4], [-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(function (d) { CHEST4.draw(g, q.id, q.X + d[0], q.Y + d[1], { k: k, sx: o.sx, sy: o.sy, sil: q.glow }); });
      if (q.taken) { g.filter = 'brightness(0.5) saturate(0.45)'; CHEST4.draw(g, q.id, q.X, q.Y, { k: k, open: true, heap: -1, rar: -1 }); g.filter = 'none'; return; }   /* taken: the chest stands open and empty, dulled */
      if (q.dim) g.filter = q.dim === 'done' ? 'brightness(0.55) saturate(0.5)' : 'brightness(0.82) saturate(0.8)';
      CHEST4.draw(g, q.id, q.X, q.Y, o); g.filter = 'none';
    });
    CHQ = [];
  }
  var RAYC = null;
  function pixRays(g, X, Y, a, col, r0) {          /* 14 wedges of light that turn slowly, computed per art pixel (clean 4 px steps, no smoothing): the light behind a prize that just landed */
    if (!RAYC) RAYC = cv(W, H); var rc = RAYC.getContext('2d'), im = rc.createImageData(W, H), d = im.data, A1 = hex(col), A2 = mix(col, '#FFFFFF', .6).match(/\d+/g).map(Number);
    var cx0 = X / 4, cy0 = Y / 4, R0 = r0 / 4, L = R0 + 90 * a, n = 14, rot = T / 4000, px, py;
    for (py = 0; py < H; py++) for (px = 0; px < W; px++) { var dx = px + .5 - cx0, dy = py + .5 - cy0, dd = Math.sqrt(dx * dx + dy * dy); if (dd < R0 || dd > L) continue;
      var f = ((Math.atan2(dy, dx) / (Math.PI * 2) + rot) * n % 1 + 1) % 1, half = .18 + .1 * (dd - R0) / 90; if (f > half && f < 1 - half) continue;
      var core = f < half * .45 || f > 1 - half * .45, k = (py * W + px) * 4, C = core ? A2 : A1; d[k] = C[0]; d[k + 1] = C[1]; d[k + 2] = C[2]; d[k + 3] = dd > L - 8 ? 90 : core ? 200 : 140; }
    rc.putImageData(im, 0, 0); g.drawImage(RAYC, 0, 0, 1280, 720);
  }

  function drawStations(x) {
    var d, st, img, k, info = S.info, bl = Math.floor(T / 400) % 2;
    /* the plaques: a wooden board per day. TODAY is bright with a pale frame, CLAIMED is dark, LATER is dull */
    for (d = 0; d < 7; d++) { st = S.stn[d]; var x0 = BND[d] + 1, w = BND[d + 1] - BND[d] - 2, C = st === 'today' ? ['#A8703C', '#D09A5C', '#7A4A28'] : st === 'done' ? ['#4A3644', '#5E4856', '#34242E'] : st === 'next' ? ['#7A5034', '#9A6A44', '#4A2C1E'] : ['#644636', '#7A5A46', '#46302A'];
      x.fillStyle = INK; x.fillRect(x0 - 1, PLY - 1, w + 2, PH + 3); x.fillStyle = C[0]; x.fillRect(x0, PLY, w, PH); x.fillStyle = C[1]; x.fillRect(x0, PLY, w, 1); x.fillStyle = C[2]; x.fillRect(x0, PLY + PH - 1, w, 1); x.fillRect(x0, PLY + 7, w, 1);
      if (st === 'today') { x.fillStyle = bl ? '#FFFFFF' : '#FFF6D0'; x.fillRect(x0 - 1, PLY - 2, w + 2, 2); x.fillRect(x0 - 1, PLY + PH, w + 2, 1); x.fillRect(x0 - 1, PLY - 2, 1, PH + 3); x.fillRect(x0 + w, PLY - 2, 1, PH + 3); } }
    /* the things on the stations: every day's own thing. CLAIMED = open, dull, with a tick. TOMORROW = whole and bright. LATER = dull. DAY 7 is never dull: it is the prize to want */
    for (d = 0; d < 7; d++) { st = S.stn[d]; if (d === S.cur) continue; k = thingOf(d);
      if (isCh(k)) { img = contImg(k, 0); x.fillStyle = '#B48C6C'; x.fillRect(SX[d] - (img.width >> 1) + 2, CY - 1, img.width - 2, 2);
        qChest(chId(k), SX[d], CY, st === 'done' ? { taken: true } : { dim: st === 'next' || d === 6 ? '' : 'later' }); if (st === 'done') qImg(A.tick, SX[d] - 6, CY - 22); }
      else {
      img = st === 'done' ? A.dimDone[k] : st === 'next' || d === 6 ? contImg(k, 0) : A.dimLater[k];
      x.fillStyle = '#B48C6C'; x.fillRect(SX[d] - (img.width >> 1) + 2, CY - 1, img.width - 2, 2);
      x.drawImage(img, SX[d] - (img.width >> 1), CY - img.height);
      if (st === 'done') x.drawImage(A.tick, SX[d] - 6, CY - 22); }
      if (d === 6 && st !== 'done' && Math.floor(T / 240) % 3 === 0) star(SX[d] - 22 + (Math.floor(T / 720) % 5) * 11, CY - 40 + (Math.floor(T / 720) % 3) * 12, '#FFFFFF'); }
  }
  function drawMarker(x, ccx, ccy, img) {                    /* the player's marker (a pennant that says YOU) stands on today's station; the tick when it is claimed; the hand on a first visit */
    var info = S.info, px = ccx - (img.width >> 1) + 1, top = ccy - img.height - 12, wv = Math.floor(T / 260) % 2;
    /* ROUND 3: the YOU pennant is removed (it pointed at nothing: there is no hero on this page) */
    if (!info.ready) { var fl = S.stamp > 0 && Math.floor(S.stamp / 60) % 2; if (!fl) qImg(A.tick, ccx - 6, ccy - 22); }
    if (S.hand && info.ready && !S.busy) { var hb = Math.floor(T / 260) % 3 === 0 ? 0 : 2, ch = isCh(S.cont.kind) ? 8 : 0; if (S.cur > 0) qImg(A.handL, ccx - 26 - hb - ch, ccy - (img.height >> 1) - 6 + hb); else qImg(A.hand, ccx + 2 + hb + ch, ccy - (img.height >> 1) - 6 + hb); }
  }

  /* ===================== THE RULES (the real game's, docs/game/08-income.md 8.4) ===================== */
  function mod(a, n) { return ((a % n) + n) % n; }
  function today() {
    var n = now(), gap = n - D.last, ready = !D.last || gap >= KNOB.hoursBetween * H1, state = 'ok', streak = D.streak;
    if (ready && D.last && gap > KNOB.graceHours * H1) { if (!D.waited) state = 'kept'; else { state = 'restart'; streak = 0; } }
    var off = state === 'restart' ? 0 : D.dayOff, day = ready ? mod(streak + off, 7) + 1 : mod(streak - 1 + off, 7) + 1, is30 = ready && (D.total + 1) % KNOB.day30 === 0;
    return { ready: ready, state: state, streak: streak, day: day, kind: is30 ? 'island' : day === 7 ? 'whale' : day - 1, left: ready ? 0 : KNOB.hoursBetween * H1 - gap };
  }
  function nextKind() { return (D.total + 1) % KNOB.day30 === 0 ? 'island' : mod(D.streak + D.dayOff, 7) === 6 ? 'whale' : mod(D.streak + D.dayOff, 7); }
  function playReady() { for (var i = 0; i < KNOB.play.length; i++) if (D.playMin >= KNOB.play[i] && !D.playGot[i]) return i; return -1; }
  function give(r) {
    /* ROUND 4: chests go to PLAYER.chests (by type, opened where the fight's chests are opened); a luck boost to PLAYER.luckBoost (boosts do not stack: the bigger one
       is kept and the count of chests it covers is refilled) */
    [r.prize, r.extra].forEach(function (p) { if (!p) return; if (p.chest) { P.chests = P.chests || {}; P.chests[p.chest] = (P.chests[p.chest] || 0) + 1; }
      if (p.luck) { var lb = P.luckBoost || { x: 1, chests: 0 }; P.luckBoost = { x: Math.max(lb.chests > 0 ? lb.x : 1, p.luck), chests: KNOB.luckChests }; } });
    if (r.beli) P.beli += r.beli; if (r.gems) P.gems += r.gems; if (r.pearls) P.pearls += r.pearls; if (r.rolls) Object.keys(P.rolls).forEach(function (k) { P.rolls[k] += r.rolls; });
    S.paid.push(r); try { if (api.onReward) api.onReward(r); if (P.changed && !(shellOn && r.from === 'streak')) P.changed('daily'); } catch (e) { }   /* with the shell the counter moves when the coins land, not at the tap */
  }
  function syncShown() { shown.beli = P.beli; shown.rolls = P.rolls.bloodline; shown.gems = P.gems; shown.pearls = P.pearls; paint(); }
  function paint() { ['beli', 'rolls', 'gems', 'pearls'].forEach(function (k) { if (!el.cn[k]) return; var t = fmt(Math.round(shown[k])); if (el.cn[k].textContent !== t) el.cn[k].textContent = t; }); }

  /* ===================== THE PAGE'S FEW WORDS (DOM over the canvas: Roblox TextLabels) ===================== */
  function css() {
    if (styled) return; styled = true; var s = document.createElement('style');
    s.textContent = ".dl-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;background:#1E1430;font-family:'Jersey 25','Courier New',monospace;color:#FFF3D6;user-select:none;-webkit-user-select:none;touch-action:manipulation;line-height:1;letter-spacing:1px;font-weight:400}" +
      ".dl-root canvas.dl-cv,.dl-root canvas.dl-fx{position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated}.dl-root canvas.dl-fx{pointer-events:none;z-index:9001}.dl-root canvas.dl-ch{position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none;z-index:1}" +
      ".dl-pop{position:absolute;left:0;width:1280px;top:84px;text-align:center;z-index:7;pointer-events:none;display:none;line-height:1}.dl-popping .dl-st{opacity:.3}.dl-popping .dl-hint{visibility:hidden}.dl-pop b{display:block;font-weight:400;font-size:76px}.dl-pop i{display:block;font-style:normal;font-size:36px;margin-top:10px}.dl-pop i.s{font-size:30px;color:#FFF3D6}" +
      ".dl-hud{position:absolute;z-index:4;transition:transform .2s steps(4)}.dl-movie .dl-up{transform:translateY(-260px)}.dl-movie .dl-fade{visibility:hidden}" +
      ".dl-plate{background:#6B4530;border:4px solid #1E1430;box-shadow:inset 0 4px 0 #9A6A44,inset 0 -4px 0 #4A2C1E,0 4px 0 #1E1430;box-sizing:border-box}" +
      ".dl-o{text-shadow:4px 0 #1E1430,-4px 0 #1E1430,0 4px #1E1430,0 -4px #1E1430,4px 4px #1E1430,-4px 4px #1E1430,4px -4px #1E1430,-4px -4px #1E1430,0 8px #1E1430,4px 8px #1E1430,-4px 8px #1E1430}" +
      ".dl-sign{left:16px;top:68px;width:300px;height:60px;font-size:44px;display:flex;align-items:center;justify-content:center;white-space:nowrap}" +
      ".dl-ct{top:6px;height:48px;z-index:5;display:flex;align-items:center;gap:8px;padding:0 12px 0 8px;font-size:32px;white-space:nowrap}.dl-ct canvas,.dl-lab canvas{width:36px;height:36px;image-rendering:pixelated;flex:none}" +
      ".dl-kick{animation:dlk .16s steps(3)}@keyframes dlk{0%{margin-top:-8px}100%{margin-top:0}}" +
      ".dl-ban{position:absolute;left:0;width:1280px;top:258px;text-align:center;font-size:36px;pointer-events:none;z-index:7;display:none;padding:0 120px;box-sizing:border-box;line-height:1.15}.dl-ban.big{font-size:68px;top:246px}" +
      ".dl-hint{position:absolute;z-index:4;left:528px;top:400px;font-size:34px;color:#FFFFFF;white-space:nowrap;pointer-events:none;animation:dlb 1s steps(2) infinite;transform:translateX(-50%)}@keyframes dlb{50%{margin-top:-4px}}" +
      ".dl-tag{position:absolute;z-index:2;font-size:26px;transform:translateX(-50%);white-space:nowrap;text-align:center;pointer-events:none;line-height:1.1}.dl-tag i{font-style:normal;display:block;font-size:24px;color:#C8FFF4}" +
      ".dl-hit{position:absolute;z-index:3;cursor:pointer}.dl-lab{position:absolute;z-index:4;top:272px;font-size:30px;transform:translateX(-50%);white-space:nowrap;display:none;align-items:center;gap:6px;pointer-events:none}" +
      ".dl-bub{position:absolute;z-index:5;left:772px;bottom:236px;width:492px;padding:14px 18px 16px;font-size:30px;display:none}.dl-bub b{font-weight:400;display:block;font-size:26px;color:#FFE0A8;margin-top:8px}" +
      ".dl-btn{margin-top:12px;display:inline-block;background:#2E6E6C;border:4px solid #1E1430;box-shadow:inset 0 4px 0 #58A890,inset 0 -4px 0 #1E4A4C;padding:0 30px;height:72px;line-height:64px;font-size:36px;cursor:pointer;box-sizing:border-box}" +
      ".dl-streak{left:20px;top:132px;font-size:36px;color:#FFE0A8;white-space:nowrap}.dl-rule{left:16px;top:172px;font-size:22px;line-height:26px;white-space:nowrap;padding:4px 12px 8px}.dl-rule.warn{color:#FFFFFF;background:#3A2440}.dl-rule div{display:flex;align-items:center;gap:6px;height:28px;color:#FFE0A8}" +
      ".dl-goal{left:auto;right:264px;top:70px;font-size:34px;transform:none;text-align:right}.dl-tag.dl-goal i{color:#FFE0A8;font-size:24px;line-height:28px}.dl-tag i.r{display:flex;align-items:center;justify-content:flex-end;gap:6px;color:#FFF3D6}.dl-tag canvas,.dl-cb canvas,.dl-st canvas,.dl-rule canvas{width:36px;height:36px;image-rendering:pixelated;flex:none}" +
      ".dl-cb{left:368px;top:268px;width:auto;padding:6px 16px 10px;text-align:center;font-size:34px;display:none;line-height:1.1;white-space:nowrap;transform:translateX(-50%);z-index:3}.dl-movie .dl-cb{visibility:hidden}.dl-cb span{color:#FFFFFF}.dl-cb .r{display:flex;justify-content:center;align-items:center;gap:6px;font-size:34px;margin-top:4px}.dl-cb .r i{font-style:normal;margin-right:8px;color:#FFE0A8}.dl-cb:after{content:'';position:absolute;left:50%;margin-left:-8px;bottom:-20px;width:16px;height:12px;background:#6B4530;border:4px solid #1E1430;border-top:0}" +
      ".dl-st{position:absolute;z-index:2;top:560px;height:96px;text-align:center;pointer-events:none;white-space:nowrap;overflow:hidden}.dl-st .h{height:30px;line-height:30px;font-size:24px}.dl-st .r{display:flex;justify-content:center;align-items:center;gap:4px;height:32px;font-size:24px}.dl-st .r canvas.dd{margin-left:10px}.dl-st .r.p span{font-size:26px}" +
      ".dl-st.later{color:#F4E6CC}.dl-st.done{color:#C4B4C4}.dl-st.done canvas{opacity:.8}.dl-st.done .r.p span{color:#C4B4C4 !important}.dl-st.today{color:#FFFFFF}.dl-st.today .h{font-size:26px}" +
      ".dl-ph{position:absolute;left:0;width:1280px;background:#17102A;z-index:5;box-sizing:border-box;color:#8A82A8;font-size:26px}.dl-ph.top{top:0;height:60px;border-bottom:4px solid #05040C;line-height:56px;padding-left:20px}.dl-ph.bot{bottom:0;height:76px;border-top:4px solid #05040C;display:flex;align-items:center;justify-content:center;gap:12px}.dl-ph.bot span{width:150px;height:52px;line-height:52px;text-align:center;background:#241A3C;border:4px solid #05040C;box-sizing:border-box}.dl-ph.bot span.on{background:#6B4530;color:#FFF3D6}";
    document.head.appendChild(s);
  }
  function mk(tag, cls, parent, k) { var e = document.createElement(tag); e.className = cls; if (k) e.dataset.k = k; (parent || root).appendChild(e); return e; }
  function icon(img, parent) { var c = cv(img.width, img.height); c.getContext('2d').drawImage(img, 0, 0); parent.appendChild(c); return c; }
  function dom() {
    root = mk('div', 'dl-root', host);
    el = { ct: {}, cn: {}, task: [], pick: [], lab: [], st: [], sth: [], stb: [], str: [] };
    el.cv = mk('canvas', 'dl-cv'); el.cv.width = W; el.cv.height = H; cx = el.cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    el.ch = mk('canvas', 'dl-ch'); el.ch.width = 1280; el.ch.height = 720; chx = el.ch.getContext('2d'); chx.imageSmoothingEnabled = false;
    el.fx = mk('canvas', 'dl-fx'); el.fx.width = W; el.fx.height = H; fxx = el.fx.getContext('2d'); fxx.imageSmoothingEnabled = false;
    /* what page this is, the streak and its rule: one labelled place each (top left, in the sky) */
    el.sign = mk('div', 'dl-hud dl-up dl-plate dl-sign'); el.sign.textContent = 'DAILY REWARD';
    el.streak = mk('div', 'dl-hud dl-up dl-o dl-streak'); el.rule = mk('div', 'dl-hud dl-up dl-plate dl-rule');
    /* the month goal: the label under the island with the big chest on it */
    el.tag30 = mk('div', 'dl-tag dl-o dl-fade dl-goal');
    /* after the claim: when to come back and what for */
    el.cb = mk('div', 'dl-hud dl-up dl-plate dl-cb');
    el.pop = mk('div', 'dl-pop dl-o');
    el.ban = mk('div', 'dl-ban dl-o'); el.hint = mk('div', 'dl-hint dl-o dl-fade');
    el.tom = mk('div', 'dl-tag dl-o dl-fade'); el.wk = mk('div', 'dl-tag dl-o dl-fade'); el.wk.textContent = 'WEEK PRIZE'; el.wk.style.left = SX[6] * 4 + 'px'; el.wk.style.top = (CY - DY - 48 - 9) * 4 + 'px';
    for (var i = 0; i < 7; i++) {                              /* the seven plaques: DAY n and what it pays */
      var s = el.st[i] = mk('div', 'dl-st'); s.style.left = (BND[i] + 1) * 4 + 'px'; s.style.width = (BND[i + 1] - BND[i] - 2) * 4 + 'px'; s.style.top = (PLY - DY) * 4 + 'px';
      el.sth[i] = mk('div', 'h', s); var r = mk('div', 'r', s); icon(A.icon.beli, r); el.stb[i] = mk('span', '', r); icon(A.icon.rolls, r).className = 'dd'; el.str[i] = mk('span', '', r);
      el.stb[i].textContent = fmtS(KNOB.beliBase * KNOB.beliMult[i]); el.str[i].textContent = '' + KNOB.rolls[i];   /* ROUND 4: coins and dice share a line; the rule plate names the dice */
      r = mk('div', 'r p', s); prizeLine(KNOB.prize[i], r, false);
    }
    el.main = mk('div', 'dl-hit', root, 'main');
    el.crab = mk('div', 'dl-hit', root, 'crab'); el.crab.style.zIndex = 2;
    for (i = 0; i < 3; i++) { el.pick[i] = mk('div', 'dl-hit', root, 'pick' + i); place(el.pick[i], [PICKX[i] - 16, PICKY - 36, 32, 44]); el.pick[i].style.display = 'none'; el.pick[i].style.zIndex = 5; el.lab[i] = mk('div', 'dl-lab dl-o'); el.lab[i].style.left = PICKX[i] * 4 + 'px'; }
    el.bub = mk('div', 'dl-bub dl-plate dl-fade');
    /* THE SHELL owns the top 60 px (counters) and the bottom 76 px (navigation). Until pages/shared/shell.js exists a plain stand-in of the same heights is drawn. */
    var mounted = false; try { if (window.SHELL && SHELL.mount && !FORCE.noshell) { SHELL.mount({ page: 'daily', stage: host, persist: api.persist !== false }); mounted = true; } } catch (e) { } shellOn = mounted;
    if (!mounted) {
      el.phT = mk('div', 'dl-ph top'); el.phT.textContent = 'SHELL STAND-IN';
      var xr = 1268; ['pearls', 'gems', 'rolls', 'beli'].forEach(function (k) { var w = k === 'beli' ? 176 : 128, e = mk('div', 'dl-hud dl-plate dl-ct'); xr -= w; e.style.left = xr + 'px'; e.style.width = w + 'px'; xr -= 12; icon(A.icon[k], e); el.cn[k] = mk('span', '', e); el.ct[k] = e; });
      el.phB = mk('div', 'dl-ph bot'); ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'DAILY', 'MORE'].forEach(function (n) { var t = mk('span', n === 'DAILY' ? 'on' : '', el.phB); t.textContent = n; });
    }
    root.addEventListener('pointerdown', onDown); root.addEventListener('pointermove', function (ev) { var r = root.getBoundingClientRect(); tmx = cl(((ev.clientX - r.left) / r.width - .5) * 2, -1, 1); });
  }
  /* ROUND 4: one prize said the same way everywhere: an icon + its name in its own colour (plaque, come-back plate, month goal) */
  function prizeName(p, long) { return p.chest ? (long ? CH[p.chest].n : CH[p.chest].s) : 'LUCK x' + p.luck; }
  function prizeLine(p, r, long) { icon(p.chest ? A.icon['c:' + p.chest] : A.icon.luck, r); var t = mk('span', '', r); t.textContent = prizeName(p, long); t.style.color = p.chest ? CH[p.chest].c : LUCKC; return t; }
  function place(e, r) { e.style.left = r[0] * 4 + 'px'; e.style.top = (r[1] - DY) * 4 + 'px'; e.style.width = r[2] * 4 + 'px'; e.style.height = r[3] * 4 + 'px'; }   /* r in scene pixels */
  function fmtS(n) { return n >= 1e6 ? +(n / 1e6).toFixed(2) + 'M' : n >= 1000 ? +(n / 1000).toFixed(1) + 'K' : '' + n; }
  function hm(ms) { var m = Math.max(0, Math.ceil(ms / 60000)); return Math.floor(m / 60) + 'H ' + (m % 60 < 10 ? '0' : '') + (m % 60) + 'M'; }
  function onDown(ev) {
    wake(); var r = root.getBoundingClientRect(), ax = (ev.clientX - r.left) / r.width * W, ay = (ev.clientY - r.top) / r.height * H, t = ev.target.closest ? ev.target.closest('[data-k]') : null, k = t ? t.dataset.k : '', was = S.busy;
    burst(ax, ay + DY, 6, { c: [CREAM, '#FFFFFF'], v0: 20, v1: 60, l0: 160, l1: 320, g: 0, L: 1 }); snd('tap', .35, .95 + vr() * .1); S.taps++;
    if (k !== 'go' && k.indexOf('task') !== 0 && k !== 'glass') closeBubble();
    if (k === 'main') claim('tap'); else if (k.indexOf('pick') === 0) pick(+k.slice(4), 'tap'); else if (k === 'crab') crab(); else if (k === 'go') go();
    if (was && !S.await && k.indexOf('pick') !== 0) S.fast = true;
  }
  function setHint(t) { el.hint.textContent = t; el.hint.style.display = t ? 'block' : 'none'; }
  function say(t, o) { o = o || {}; if (o.now) { Q.length = 0; qBusy = false; S.sticky = 0; S.sayId++; } Q.push({ t: t, o: o }); pump(); }
  function pump() {
    if (qBusy || !Q.length) return; qBusy = true; var m = Q.shift(), id = ++S.sayId, b = el.ban;
    b.textContent = m.t; b.className = 'dl-ban dl-o' + (m.o.big ? ' big' : ''); b.style.color = m.o.c || CREAM; b.style.top = m.o.y ? m.o.y + 'px' : ''; b.style.display = 'block';
    if (m.o.sticky) { S.sticky = id; return; }
    Wt(m.o.ms || 2600).then(function () { if (S.sayId !== id) return; b.style.display = 'none'; qBusy = false; pump(); });
  }
  function unstick() { if (S.sticky) { S.sticky = 0; S.sayId++; el.ban.style.display = 'none'; qBusy = false; pump(); } }
  function hud(on) { root.classList.toggle('dl-movie', !on); }
  function bubble(html, kGo) { el.bub.innerHTML = html + (kGo ? '<br><span class="dl-btn" data-k="go">' + kGo + '</span>' : ''); el.bub.style.display = 'block'; bubbleT = 5200; }
  function closeBubble() { if (el.bub) el.bub.style.display = 'none'; bubbleT = 0; S.goTo = null; }

  /* ---------- today's five challenges are five shells on a driftwood log; the playtime prize is an hourglass ---------- */
  function task(i) {
    var t = D.tasks[i]; if (!t) return;
    if (t.have >= t.need && !t.got) { t.got = true; give({ rolls: t.rolls, from: 'task' }); snd('pop', .6); snd('stash', .5); burst(LOGX + 13 + i * 18, LOGY - 8, 14, { c: [CREAM, '#FFFFFF', '#FFDDBC'], v0: 30, v1: 90 }); closeBubble();
      fly(A.icon.rolls, LOGX + 9 + i * 18, LOGY - 16, 'rolls', Math.min(5, t.rolls), null, function () { if (!S.busy) syncShown(); else { shown.rolls += t.rolls; paint(); } }); return; }
    S.goTo = t.go; bubble(t.label + '<b>' + (t.got ? 'DONE. THE SHELL IS EMPTY.' : t.have + ' OF ' + t.need + '  ·  PAYS ' + t.rolls + ' ROLLS OF EACH KIND') + '</b>', t.got ? '' : 'GO');
  }
  function glass() {
    var i = playReady();
    if (i >= 0) { D.playGot[i] = true; give({ rolls: KNOB.playRolls[i], from: 'playtime' }); snd('stash', .5); burst(GLX + 8, GLY - 12, 14, { c: [CREAM, '#F0D8A8'], v0: 30, v1: 90 }); closeBubble();
      fly(A.icon.rolls, GLX + 3, GLY - 20, 'rolls', KNOB.playRolls[i], null, function () { if (!S.busy) syncShown(); else { shown.rolls += KNOB.playRolls[i]; paint(); } }); return; }
    var nx = -1; KNOB.play.forEach(function (m, k) { if (nx < 0 && D.playMin < m) nx = k; });
    bubble('PLAYED ' + D.playMin + ' MIN TODAY<b>' + (nx < 0 ? 'ALL FOUR PRIZES TAKEN TODAY.' : 'NEXT PRIZE AT ' + KNOB.play[nx] + ' MIN  ·  ' + KNOB.playRolls[nx] + ' ROLLS') + '</b>', '');
  }
  function go() { var g = S.goTo; closeBubble(); if (g && api.go) { try { api.go(g); } catch (e) { } } else if (g) say('THIS LEADS TO ' + g.toUpperCase() + ' (NOT IN THIS PROTOTYPE)', { ms: 1800 }); }
  function crab() {
    var c = S.crab, dn = Math.floor(now() / 86400000); c.hop = 1; c.dir = -c.dir; c.move = true; c.t = 900; snd('plop', .5);
    if (D.crabDay !== dn) { D.crabDay = dn; give({ beli: KNOB.crabBeli, from: 'crab' }); say('THE CRAB HAD A COIN!  +' + fmt(KNOB.crabBeli), { ms: 1800 }); snd('coins', .4);
      fly(A.icon.beli, c.x + 2, 160, 'beli', 3, function () { shown.beli += KNOB.crabBeli / 3; paint(); }, function () { if (!S.busy) syncShown(); }); }
  }

  /* ===================== A FRESH SCENE FROM THE SAVED DAY ===================== */
  function newS() {
    return { pen: null, busy: false, fast: false, await: null, cont: { vis: false, kind: 0, frame: 0, x: CX, y: CY, rat: 0, shake: 0, sq: 0 }, tease: { vis: false, kind: 0, up: 1 }, lit: 0, route: 0, low: false, smoke: 0, flare: -1,
      turtle: { x: START.x, y: START.y, sleep: false, moving: false }, beam: null, night: 0, rays: 0, aurora: 0, star: null, surge: 0, sg1: 0, sg2: 0, calm: 0, bars: 0, shake: 0, rumble: 0, flash: 0, stop: 0, slow: 0, whale: null, giant: null,
      shadow: { on: false, x: 160, y: 104, big: true, hump: 0, t: 0, lock: false }, rise: 0, lean: 0, mouth: 0, eye: 0, blink: 0, shells: [], flags: 0, sunUp: 1, gulls: [{ st: 'sit', hx: 52, hy: 17 }, { st: 'sit', hx: 66, hy: 17 }], stn: ['later', 'later', 'later', 'later', 'later', 'later', 'later'], cur: 0, chest30: true, pipN: 0, hand: false, stamp: 0,
      crab: { x: 260, dir: 1, move: true, t: 2000, hop: 0 }, idle: 0, pickT: 0, ratT: 600, snds: [], paid: [], taps: 0, firstTap: 0, firstReward: 0, sayId: 0, sticky: 0, info: null, pending: null, res: null, sec: 0, evT: 0, goTo: null, loops: [] };
  }
  function refresh(hello) {
    var info = S.info = today(), re = info.ready && info.state === 'restart', cur = info.day - 1, c = S.cont, d, img, t30 = D.total % KNOB.day30;
    CX = SX[cur]; S.cur = cur;
    for (d = 0; d < 7; d++) S.stn[d] = info.ready ? (d < cur ? 'done' : d === cur ? 'today' : d === cur + 1 ? 'next' : 'later') : (d <= cur ? 'done' : d === cur + 1 ? 'next' : 'later');
    S.low = info.ready && info.state === 'kept'; S.smoke = 0; S.flare = -1;
    S.sunUp = info.day; S.shadow.on = false; S.shadow.lock = false; S.tease.vis = false; S.beam = null; S.shells = []; S.rise = 0; S.giant = null; S.night = 0; S.aurora = 0; S.bars = 0; S.whale = null;
    S.eye = info.kind === 'island' ? 3 : t30 >= 20 ? 2 : t30 >= 10 ? 1 : 0;
    c.frame = 0; c.rat = 0; c.shake = 0; c.air = false; c.x = CX; c.y = CY;
    S.chest30 = !(D.lastKind === 'island' && !info.ready); S.pipN = info.ready ? t30 : (t30 || KNOB.day30);
    if (info.ready) {
      if (info.kind === 'island') { c.vis = false; place(el.main, [ISX - 4, HOR - 54, 72, 62]); el.hint.style.left = (ISX + 30) * 4 + 'px'; el.hint.style.top = '236px'; setHint("DAY 30! TAP THE KRAKEN'S CHEST"); el.hint.style.left = '1040px'; }
      else { c.vis = true; c.hide = false; c.kind = info.kind === 'whale' ? thingOf(6) : thingOf(info.kind); img = contImg(c.kind, 0); place(el.main, [BND[cur], CY - img.height - 6, BND[cur + 1] - BND[cur], img.height + 6 + PH - 2]);   /* ends 12 px above the dock: its tabs' touch boxes reach 8 px up */
        el.hint.style.left = cl(CX * 4, 112, 1168) + 'px'; el.hint.style.top = (CY - DY - img.height - 22 - (cur === 0 ? 10 : 0)) * 4 + 'px'; setHint('TAP TO CLAIM'); if (info.kind === 'whale') { S.shadow.on = true; S.shadow.big = true; } }
      el.main.style.display = 'block'; el.cb.style.display = 'none';
    } else {
      var lk = D.lastKind === undefined ? info.day - 1 : D.lastKind; c.vis = true; c.frame = 2; c.hide = false; c.kind = lk === 'whale' ? thingOf(6) : lk === 'island' ? 'c:' + KNOB.day30Chest : thingOf(lk); el.main.style.display = 'none'; setHint('');
      comeBack(!hello);
    }
    S.hand = info.ready && !D.seenHand && c.vis;
    var free = []; for (d = 0; d < 6; d++) if (S.stn[d] === 'later') free.push(d);
    S.gulls.forEach(function (g, n) { if (g.st === 'sit') { var gd = free[n]; if (gd === undefined) { g.on = 0; g.hx = -40; return; } var gi = contImg(thingOf(gd), 0); g.hx = SX[gd] - 4 + n * 3; g.hy = CY - gi.height - 8; g.on = gd; } });
    /* the plaques */
    for (d = 0; d < 7; d++) { var st = S.stn[d]; el.st[d].className = 'dl-st ' + st; el.sth[d].textContent = st === 'today' ? 'TODAY: DAY ' + (d + 1) : st === 'done' ? 'DAY ' + (d + 1) + ' CLAIMED' : 'DAY ' + (d + 1); }
    /* tomorrow's tag stands over tomorrow's thing */
    var nd = S.stn.indexOf('next'); if (nd >= 0 && !(info.ready && info.kind === 'island')) { img = contImg(thingOf(nd), 0); el.tom.style.left = cl(SX[nd] * 4, 90, 1170) + 'px'; el.tom.style.top = (CY - DY - img.height - 9) * 4 + 'px'; el.tom.textContent = 'TOMORROW'; el.tomT = null; el.tom.style.display = info.ready ? 'block' : 'none'; } else { el.tom.style.display = 'none'; el.tomT = null; }
    el.wk.style.display = S.stn[6] === 'later' ? 'block' : 'none'; el.wk.style.top = (CY - DY - contImg(thingOf(6), 0).height - 9) * 4 + 'px';
    labels(); timer(); try { if (shellOn && SHELL.badge) SHELL.badge('daily', info.ready ? 1 : 0); } catch (e) { }
    syncShown(); S.idle = 0;
    if (hello) {
      if (info.ready && c.vis) { c.sq = 120; S.sg1 = .3; TW(900, function (e) { S.sg1 = .3 * (1 - e); }, eio); }
    }
  }
  /* the words that say what each thing means: the streak and what it gives, the rule for a missed day, the month goal with its prize */
  function labels() {
    var info = S.info, n = info.ready ? info.streak : D.streak, t30 = D.total % KNOB.day30, dn = info.ready ? t30 + 1 : (t30 || KNOB.day30);
    el.streak.textContent = 'STREAK: ' + n + (n === 1 ? ' DAY' : ' DAYS') + ' IN A ROW';
    var warn = info.ready && info.state !== 'ok';
    el.rule.className = 'dl-hud dl-up dl-plate dl-rule' + (warn ? ' warn' : '');
    el.rule.innerHTML = info.ready && info.state === 'kept' ? 'YOU MISSED A DAY: STREAK SAVED THIS ONCE.<br>MISS AGAIN: BACK TO DAY 1.' : info.ready && info.state === 'restart' ? 'YOU MISSED AGAIN: STREAK BACK TO DAY 1.<br>THE ROAD TO DAY 30 IS KEPT.' : 'EACH DAY IN A ROW PAYS MORE.<br>MISS ONE DAY: STREAK IS SAVED ONCE.';
    var dr = mk('div', '', el.rule); icon(A.icon.rolls, dr); dr.appendChild(document.createTextNode('DICE REROLL YOUR FRUIT OR WEAPON.'));   /* said once: what the dice are for */
    el.tag30.innerHTML = ''; el.tag30.appendChild(document.createTextNode('DAY ' + dn + ' OF ' + KNOB.day30));
    if (t30 < KNOB.day15 - (info.ready ? 1 : 0)) { var b2 = mk('i', 'r', el.tag30); b2.appendChild(document.createTextNode('DAY ' + KNOB.day15 + ': ')); prizeLine({ chest: KNOB.day15Chest }, b2, true); }
    var b = mk('i', 'r', el.tag30); b.appendChild(document.createTextNode('DAY 30: ')); prizeLine({ chest: KNOB.day30Chest }, b, true);
    var a = mk('i', '', el.tag30); a.textContent = FLOORN[CH[KNOB.day30Chest].floor - 1] + ' OR BETTER INSIDE'; a.style.color = FLOORC[CH[KNOB.day30Chest].floor - 1];
    el.tag30.style.display = S.chest30 ? 'block' : 'none';
  }
  function comeBack(pop) {
    var nk = nextKind(), d = mod(D.streak + D.dayOff, 7), e = el.cb; e.innerHTML = '';
    e.appendChild(document.createTextNode('COME BACK IN ')); el.cbT = mk('span', '', e); e.appendChild(document.createTextNode(' FOR'));
    var r = mk('div', 'r', e), i1 = mk('i', '', r), nd = S.stn.indexOf('next'), ni = nd >= 0 ? contImg(thingOf(nd), 0) : null;
    e.className = 'dl-hud dl-plate dl-cb'; e.style.left = (nd >= 0 && nk !== 'island' ? cl(SX[nd] * 4, 230, 1050) : 640) + 'px'; e.style.top = (nd >= 0 && nk !== 'island' ? (CY - DY - ni.height) * 4 - 122 : 272) + 'px';
    if (nk === 'island') { i1.textContent = 'DAY 30:'; prizeLine({ chest: KNOB.day30Chest }, r, true); }
    else { i1.textContent = d === 0 ? 'NEW WEEK, DAY 1:' : 'DAY ' + (d + 1) + ':'; prizeLine(KNOB.prize[d], r, true); if ((D.total + 1) % KNOB.day30 === KNOB.day15) { mk('span', '', r).textContent = ' +'; prizeLine({ chest: KNOB.day15Chest }, r, false); } }
    e.style.display = 'block'; if (pop) pulse(e);
  }
  function timer() { var t = hm(S.info.left); if (el.cbT && el.cbT.textContent !== t) el.cbT.textContent = t; if (el.tomT && el.tomT.textContent !== t) el.tomT.textContent = t; }

  /* ===================== EVERY FRAME ===================== */
  function update(dt) {
    var i, q, c = S.cont, info = S.info;
    mx += (tmx + Math.sin(T / 5200) * .35 - mx) * Math.min(1, dt / 260); S.surge = Math.max(S.sg1, S.sg2);
    for (i = parts.length - 1; i >= 0; i--) { q = parts[i]; q.age += dt; if (q.age < 0) continue; if (q.age >= q.life || (q.floor && q.y >= q.floor)) { parts.splice(i, 1); continue; } q.vy += q.g * dt / 1000; q.x += q.vx * dt / 1000; q.y += q.vy * dt / 1000; }
    for (i = flies.length - 1; i >= 0; i--) { q = flies[i]; q.t += dt; if (q.t >= q.d) { flies.splice(i, 1); q.hit(); } }
    if (S.flash > 0) S.flash -= dt / 170; if (S.shake > 0) S.shake *= Math.exp(-dt / 120); if (c.rat > 0) c.rat -= dt; if (c.sq > 0) c.sq -= dt; if (S.blink > 0) S.blink -= dt; if (S.stamp > 0) S.stamp -= dt;
    if (S.beam && S.beam.kick > 0) S.beam.kick -= dt;
    if (bubbleT > 0) { bubbleT -= dt; if (bubbleT <= 0) closeBubble(); }
    /* today's thing is alive: it rattles, light leaks out of it */
    if (info.ready && !S.busy && c.vis && c.y >= CY) {
      S.ratT -= dt; if (S.ratT <= 0) { S.ratT = 1500 + vr() * 700; c.rat = 300; burst(c.x, CY, 5, { c: ['#E4C490', '#C9A478'], a: -90, spread: 170, v0: 15, v1: 40, l0: 200, l1: 380 }); }
      if (vr() < dt / 150) part({ x: c.x - 12 + vr() * 24, y: CY - 14 - vr() * 16, vy: -14 - vr() * 14, life: 700 + vr() * 500, c: vr() > .5 ? '#FFF6D0' : '#FFFFFF', s: 1, blink: vr() > .6 });
    }
    /* the whale's shadow circles and blows */
    var sh = S.shadow; if (sh.on && !sh.lock) { var far = !sh.big; sh.x = (far ? 276 : 160) + (far ? 18 : 46) * Math.sin(T / 2600); sh.y = (far ? 112 : 100) + (far ? 3 : 5) * Math.sin(T / 1300 + 1); sh.t -= dt; if (sh.hump > 0) sh.hump -= dt / 700;
      if (sh.t <= 0) { sh.t = 3200 + vr() * 1200; if (sh.big) { sh.hump = 1; burst(sh.x + 2, sh.y - 5, 16, { c: ['#FFFFFF', '#C8F0F0'], a: -90, spread: 36, v0: 50, v1: 110, g: 150, l0: 400, l1: 800 }); } else burst(sh.x, sh.y - 2, 5, { c: ['#FFFFFF'], a: -90, spread: 30, v0: 30, v1: 60, g: 120, l0: 300, l1: 500 }); } }
    /* the island on day 30: it cannot keep still */
    if (info.ready && info.kind === 'island' && !S.busy) { S.evT -= dt; if (S.rumble > 0) S.rumble -= dt / 400; if (S.evT <= 0) { S.evT = 2400 + vr() * 900; S.rumble = 1; S.blink = 140; burst(ISX + 30, HOR - 2, 10, { c: ['#FFFFFF', '#3C3054'], a: -90, spread: 160, v0: 20, v1: 60, l0: 300, l1: 600, rx: 50 }); } }
    else if (!S.busy && S.eye > 0 && vr() < dt / 5000) S.blink = 140;
    /* the crab */
    var cr = S.crab; cr.t -= dt; if (cr.hop > 0) cr.hop -= dt / 380; if (cr.t <= 0) { cr.move = !cr.move; cr.t = cr.move ? 900 + vr() * 1600 : 500 + vr() * 1500; if (vr() > .6) cr.dir = -cr.dir; }
    var c0 = CX < 160 ? CX + 36 : 14, c1 = CX < 160 ? 244 : CX - 50;   /* the crab keeps to the side of the beach away from today's thing */
    if (cr.x < c0) { cr.x = Math.min(c0, cr.x + dt * .05); cr.dir = 1; } if (cr.x > c1) { cr.x = Math.max(c1, cr.x - dt * .05); cr.dir = -1; } if (cr.move) cr.x += cr.dir * dt * (cr.hop > 0 ? .03 : .012);
    var chx = Math.round(cr.x) * 4 - 12 + 'px'; if (el.crab.style.left !== chx) { el.crab.style.left = chx; el.crab.style.top = (CY - DY - 14) * 4 + 'px'; el.crab.style.width = '80px'; el.crab.style.height = '60px'; }
    /* gulls */
    for (i = S.gulls.length - 1; i >= 0; i--) { q = S.gulls[i]; if (q.st === 'fly') { q.x += q.vx * dt / 1000; q.y += q.vy * dt / 1000 + Math.sin(T / 300 + q.ph) * .05; if (q.x > W + 20 || q.x < -30 || q.y < -12) { if (q.home !== undefined) q.st = 'sit'; else S.gulls.splice(i, 1); } } }
    /* nothing waits for ever */
    if (info.ready && !S.busy && KNOB.autoOpenMs > 0) { S.idle += dt; if (S.idle >= KNOB.autoOpenMs) claim('auto'); }
    if (S.await) { S.pickT += dt; if (S.pickT >= KNOB.autoPickMs) pick(0, 'auto'); }
    S.sec -= dt; if (S.sec <= 0) { S.sec = 500; if (!S.busy) { var i2 = today(); if (i2.ready !== info.ready) refresh(true); else if (!i2.ready) { S.info.left = i2.left; timer(); } } }
  }

  /* ===================== THE CLAIM: decided and PAID at the tap (closing mid-show loses nothing), then shown ===================== */
  function claim(how) {
    var info = S.info; if (!isOpen || S.busy || !info.ready) return false;
    if (!S.firstTap) S.firstTap = T;
    var G = KNOB.grades, g = 0, r = rnd(), acc = 0, i; for (i = 0; i < G.length; i++) { acc += G[i].p; if (r < acc) { g = i; break; } }
    g = Math.max(g, info.kind === 'island' ? KNOB.day30Grade : info.kind === 'whale' ? KNOB.day7Min : info.state === 'restart' ? KNOB.backMin : 0); if (FORCE.grade !== undefined && FORCE.grade !== null) g = cl(FORCE.grade, 0, 4);
    var near = g < 4 && info.kind !== 'island' && (FORCE.near !== undefined && FORCE.near !== null ? !!FORCE.near : rnd() < KNOB.nearMiss), base = KNOB.beliBase * KNOB.beliMult[info.day - 1];
    var prize = info.kind === 'island' ? { chest: KNOB.day30Chest } : KNOB.prize[info.day - 1], extra = (D.total + 1) % KNOB.day30 === KNOB.day15 ? { chest: KNOB.day15Chest } : null;
    if (prize.chest) { g = 0; near = false; }   /* ROUND 4: a chest day has no haul climb: the chest is the prize (its own climb happens when it is opened) */
    var res = { day: info.day, kind: info.kind, state: info.state, grade: g, near: near, prize: prize, extra: extra, base: base, beli: Math.round(base * G[g].m), rolls: KNOB.rolls[info.day - 1], gems: KNOB.gems[g] + (info.kind === 'island' ? KNOB.day30Gems : 0), how: how, from: 'streak' };
    if (info.state === 'restart') { D.streak = 0; D.dayOff = 0; D.waited = false; } else D.waited = info.state === 'kept';
    D.streak++; D.total++; D.last = now(); D.lastKind = info.kind; if (info.kind === 'island' && D.titles.indexOf('ISLAND FRIEND') < 0) D.titles.push('ISLAND FRIEND');
    give(res); S.pending = { base: base }; S.res = res; S.busy = true; S.fast = false; S.claimT = T;
    run(res, info); return true;
  }
  function pick(i, how) {
    if (!S.await || !S.shells[i] || !S.pending) return false; var s = S.shells[i], r = s.q ? {} : i === 0 ? { beli: Math.round(S.pending.base * KNOB.shellBeli) } : { rolls: KNOB.shellRolls };
    if (s.q) r[s.m.k] = s.m.k === 'beli' ? Math.round(S.pending.base * s.m.n) : s.m.n; r.from = 'shell'; r.how = how; r.shell = i; give(r); S.pending = null; var ok = S.await; S.await = null; ok({ i: i, r: r }); return true;
  }
  async function run(res, info) {
    var c = S.cont; setHint(''); closeBubble(); el.main.style.display = 'none'; el.cb.style.display = 'none'; el.tom.style.display = 'none'; if (!D.seenHand) D.seenHand = true; S.hand = false; if (res.kind === 'island') { S.chest30 = false; el.tag30.style.display = 'none'; } if (info.state !== 'ok') say('', { now: true, ms: 1 });
    if (info.state === 'kept') await relight();
    if (info.state === 'restart') S.smoke = 0;
    if (res.kind === 'island') await showIsland(res); else if (res.kind === 'whale') await showWhale(res);
    if (res.prize.chest) await chestPop(res.prize.chest, res, false); else { await openIt(res); await gradeClimb(res); }
    if (S.bars > 0) { hud(true); await TW(260, function (e) { S.bars = 1 - e; }, lin); }
    await payout(res);
    if (res.prize.luck) await luckPop(res.prize.luck);
    if (res.extra) await chestPop(res.extra.chest, res, true);
    if (res.kind === 'island') await islandSleep();
    S.fast = false;
    await shellPick(res);
    await journey(res, info);
    S.fast = false; S.busy = false; S.loops.push(Math.round(T - S.claimT)); syncShown(); refresh(false); try { if (P.changed) P.changed('daily'); } catch (e) { }
  }
  async function relight() { burst(CX, CY - 30, 10, { c: [CREAM, '#FFFFFF'], v0: 20, v1: 60 }); snd('ignite', .4); S.low = false; await Wt(200); }
  var LOCK = null, CORK = null;
  async function openIt(res) {
    var c = S.cont, k = c.kind, img = contImg(k, 0), top = CY - img.height, i;
    if (!LOCK) { LOCK = rows(['.ii.', 'i..i', 'pppp', 'pkkp', 'pppp'], { i: '#4A4660', p: '#A6A4C4', k: INK }); CORK = rows(['llll', 'cccc', 'cccd', 'cccd'], { l: '#DCA86C', c: '#B8824E', d: '#8A5A30' }); }
    c.shake = .4; snd('drum', .3, 1.4); await TW(typeof k === 'number' ? 300 : 480, function (e) { c.shake = .4 + e * .6; if (vr() < .4) part({ x: c.x - 14 + vr() * 28, y: CY - vr() * 6, vy: -30, vx: (vr() - .5) * 40, g: 120, life: 300, c: '#E4C490' }); }, lin);
    c.shake = 0; c.frame = 1; snd('open', .6); burst(c.x, top + 8, 10, { c: ['#FFF6D0', '#FFFFFF'], a: -90, spread: 180, v0: 30, v1: 80 }); await Wt(110);
    c.frame = 2; S.flash = .3; S.flashC = '#FFF6D0'; S.shake = 2;
    if (k === 0) { snd('pop', .7); part({ x: c.x - 2, y: top, vx: 46, vy: -190, g: 330, life: 1500, img: CORK, floor: 172 }); burst(c.x, top + 2, 8, { c: ['#F6E8C0'], a: -90, spread: 50, v0: 40, v1: 100 }); }
    else if (k === 1) { snd('hit' in SFX ? 'hit' : 'slam', .5); burst(c.x, CY - 18, 14, { c: ['#8A5634', '#B07A4A', '#5E3822'], a: -90, spread: 250, v0: 50, v1: 130, g: 300, s: 2, l0: 400, l1: 800, floor: 174 }); burst(c.x, CY - 26, 6, { c: ['#807C9E'], a: -90, spread: 200, v0: 40, v1: 90, g: 300, floor: 174 }); }
    else if (k === 2) { snd('pop', .5, .7); burst(c.x, CY - 12, 16, { c: ['#FFFFFF', '#C8F0F0'], a: -90, spread: 70, v0: 10, v1: 40, g: -20, l0: 600, l1: 1200, rx: 28 }); }
    else if (k === 3) { snd('slam', .5, 1.2); part({ x: c.x - 18, y: top, vx: -30, vy: -150, g: 330, life: 1400, img: sil(spr(36, 5, function (p) { p.r(0, 0, 36, 5, '#8A5634'); }, false), '#8A5634'), floor: 170 }); burst(c.x, top + 8, 14, { c: ['#EED88C', '#B07A4A'], a: -90, spread: 150, v0: 40, v1: 120, g: 260, floor: 174 }); }
    else if (k === 5) { snd('boom', .8); S.shake = 6; S.flash = .9; burst(c.x + 16, top + 2, 26, { c: ['#DCDAF0', '#A6A4C4', '#807C9E'], a: -58, spread: 60, v0: 20, v1: 90, g: -10, s: 2, l0: 500, l1: 1100 }); for (i = 0; i < 10; i++) part({ x: c.x + 16 + i * 2.2, y: top - i * 5, vx: 60, vy: -260, g: 60, life: 500, c: '#FFFFFF', s: 2, delay: i * 12 }); }
    else { snd('slam', .5); part({ x: c.x - 2, y: CY - (k === 4 ? 18 : 24), vx: -18, vy: -90, g: 360, life: 1300, img: LOCK, floor: 172 }); burst(c.x, CY, 12, { c: ['#E4C490', '#C9A478'], a: -90, spread: 170, v0: 20, v1: 70, rx: 36, l0: 250, l1: 500 }); }
    await Wt(140);
  }
  async function gradeClimb(res) {
    var c = S.cont, G = KNOB.grades, g = res.grade, img = contImg(c.kind, 2), top = CY - img.height + 6, i;
    S.beam = { g: 0, flick: -1, kick: 0, x: Math.round(c.x) };
    for (i = 0; i <= g; i++) { S.beam.g = i; S.beam.kick = 130; snd('tick', .5, 1 + i * .16); burst(c.x, top, 6 + i * 3, { c: [G[i].c, '#FFFFFF'], a: -90, spread: 120, v0: 30, v1: 90 + i * 10, g: 60 }); if (i < g) await Wt(g >= 3 ? 180 : 220); }
    await Wt(130);
    if (res.near) { S.beam.flick = g + 1; for (i = 0; i < 4; i++) { snd('tick', .3, 1.7 + i * .1); S.beam.kick = 100; await Wt(110); } S.beam.flick = -1; snd('low', .4); burst(c.x, 24, 12, { c: ['#8A7EA6', '#B8B0D8'], a: 90, spread: 70, v0: 20, v1: 60, g: 120 }); await Wt(160); }
    say(G[g].n + ' HAUL' + (G[g].m > 1 ? '  x' + G[g].m : ''), { c: G[g].c, big: true, ms: 1500, now: true }); snd(g >= 3 ? 'glory' : g >= 1 ? 'fanfare' : 'stash', .6); S.shownGrade = T;
    if (g >= 1) gullsFly(g);
    if (g >= 2) { S.shake = Math.max(S.shake, 3); snd('splash', .4); TW(420, function (e) { S.sg1 = e * .55; }).then(function () { return TW(900, function (e) { S.sg1 = .55 * (1 - e); }, eio); }); }
    if (g >= 3) { if (S.night < 1) TW(360, function (e) { S.night = e; }, lin); S.star = { x: 40, y: 6 }; TW(900, function (e) { if (S.star) { S.star.x = 40 + e * 170; S.star.y = 6 + e * 44; } }, lin).then(function () { S.star = null; }); await Wt(g >= 4 ? 260 : 200); }
    if (g >= 4) { S.stop = 320; S.flash = 1; S.flashC = '#FFF6D0'; S.shake = 5; if (res.kind !== 'island') { S.night = 0; TW(500, function (e) { S.rays = e; }); }
      for (i = 0; i < 80; i++) part({ x: vr() * W, y: -8 - vr() * 60, vy: 70 + vr() * 70, vx: (vr() - .5) * 16, g: 120, life: 2600, img: A.coin, L: 1, delay: vr() * 900, floor: 176 }); }
    await Wt(g >= 4 ? 200 : 150);
  }
  function gullsFly(g) {
    snd('gulls', .4); S.gulls.forEach(function (q) { if (q.st === 'sit') { q.home = 1; q.st = 'fly'; q.x = q.hx; q.y = q.hy; q.vx = 70 + vr() * 30; q.vy = -50; q.ph = vr() * 6; } });
    for (var i = 0; i < 3 + g; i++) S.gulls.push({ st: 'fly', x: -20 - i * 16 - vr() * 20, y: 40 + vr() * 40, vx: 90 + vr() * 50, vy: -8 - vr() * 14, ph: vr() * 6 });
  }
  function payout(res) {
    var c = S.cont, img = contImg(c.kind, 2), fy = CY - img.height + 4, n = Math.min(28, 8 + res.grade * 5), nr = Math.min(7, res.rolls), ng = Math.min(8, res.gems), b0 = P.beli - res.beli, r0 = P.rolls.bloodline - res.rolls, g0 = P.gems - res.gems;
    snd('coins', .6); burst(c.x, fy, 12, { c: ['#FFD25A', '#FFF6C8'], a: -90, spread: 120, v0: 40, v1: 110 });
    return new Promise(function (ok) {
      var left = 3; function d() { if (--left === 0) { S.beam = null; if (res.kind !== 'island') TW(400, function (e) { S.night = Math.min(S.night, 1 - e); S.rays = Math.min(S.rays, 1 - e); }, lin); Wt(200).then(ok); } }
      fly(A.icon.beli, c.x - 4, fy, 'beli', n, function () { if (!S.firstReward) S.firstReward = T; shown.beli += res.beli / n; paint(); if (vr() < .4) snd('tick', .15, 1.6 + vr() * .4); }, d);
      fly(A.icon.rolls, c.x - 4, fy, 'rolls', nr, function () { shown.rolls += res.rolls / nr; paint(); }, d);
      fly(A.icon.gems, c.x - 4, fy, 'gems', ng, function () { shown.gems += res.gems / ng; paint(); }, d);
    });
  }
  async function shellPick(res) {
    var M = KNOB.mystery, m = M[0], r = rnd(), acc = 0, i; for (i = 0; i < M.length; i++) { acc += M[i].p; if (r < acc) { m = M[i]; break; } } if (FORCE.mystery !== undefined && FORCE.mystery !== null) m = M[cl(FORCE.mystery, 0, M.length - 1)];
    say('BONUS! THE TIDE LEFT 3 SHELLS. PICK ONE.', { sticky: true, now: true, y: 220 }); snd('splash', .4);
    await TW(620, function (e) { S.sg2 = e * .3; });
    S.shells = [{ icon: 'beli', t: '+' + fmt(Math.round(res.base * KNOB.shellBeli)), sink: 0 }, { icon: 'rolls', t: '+' + KNOB.shellRolls, sink: 0 }, { q: true, m: m, t: '???', sink: 0 }];
    await TW(800, function (e) { S.sg2 = .3 * (1 - e); }, eio);
    S.shells.forEach(function (s, k) { el.lab[k].innerHTML = ''; if (!s.q) icon(A.icon[s.icon], el.lab[k]); el.lab[k].appendChild(document.createTextNode(s.t)); el.lab[k].style.color = CREAM; el.lab[k].style.display = 'flex'; el.pick[k].style.display = 'block'; });
    S.pickT = 0; S.fast = false;
    var got = await new Promise(function (ok) { S.await = ok; });
    unstick(); el.pick.forEach(function (e) { e.style.display = 'none'; });
    var s = S.shells[got.i], key = s.q ? s.m.k : s.icon, tier = s.q ? [0, 1, 2, 4][M.indexOf(s.m)] : -1, amt = got.r[key];
    s.open = true; s.icon = key; snd('pop', .6); burst(PICKX[got.i], PICKY - 10, 12, { c: [CREAM, '#FFFFFF'], a: -90, spread: 140, v0: 30, v1: 90 });
    if (s.q) { el.lab[got.i].textContent = s.m.t; el.lab[got.i].style.color = KNOB.grades[tier].c; if (s.m.jack) { say('THE DARK SHELL HELD A FORTUNE!', { c: KNOB.grades[4].c, ms: 1800, now: true }); snd('glory', .6); S.shake = 3; } }
    fly(A.icon[key], PICKX[got.i] - 4, PICKY - 24, key, Math.min(8, key === 'beli' ? 8 : amt), function () { shown[key] += amt / Math.min(8, key === 'beli' ? 8 : amt); paint(); });
    await Wt(450);
    S.shells.forEach(function (o, k) { if (k !== got.i) { o.open = true; o.dim = true; if (o.q) { o.icon = o.m.k; el.lab[k].textContent = 'IT HELD ' + o.m.t; el.lab[k].style.color = '#B8B0D8'; } else el.lab[k].style.color = '#B8B0D8'; } });
    await Wt(1300);
    el.lab.forEach(function (e) { e.style.display = 'none'; });
    await TW(350, function (e) { S.shells.forEach(function (o) { o.sink = e; }); }, lin); S.shells = [];
  }
  /* ===================== ROUND 4: THE PRIZE POP (the claim's pay-off: the thing you came back for lands in front of you with weight) =====================
     A CHEST: it rattles on its station (light leaks from the lid in its own colour), jumps to the middle of the cove and grows to the cove's own pixel size (4 px),
     hangs, SLAMS down (squash, dust, shake, a flash in its colour), light turns behind it, its name lands, then it flies to the FIGHT tab (where chests are opened).
     The bigger the chest, the longer the hang and the harder the slam; the KRAKEN'S CHEST adds slow motion, the sky going dark and gold rain.
     A LUCK BOOST: the horseshoe comes out of the opened thing and slams the same way. Nothing here is a cue of a rarity: the colours are the chest's own. */
  function drawPop() {
    var p = S.pop; if (p.dim > .05) CHQ.push({ dimAll: Math.round(p.dim * 8) / 10 });
    if (p.rays > 0) CHQ.push({ rays: p.rays, X: p.X, Y: p.Y - p.h * p.k * .5, col: p.col, r0: 40 + p.h * p.k * .35 });
    if (p.id) CHQ.push({ id: p.id, X: Math.round(p.X), Y: Math.round(p.Y), k: p.k, sx: p.sx, sy: p.sy, gap: p.gap, gapCol: p.col });
    else { var im = p.img, w = Math.round(im.width * p.k * p.sx / 4) * 4, h = Math.round(im.height * p.k * p.sy / 4) * 4; CHQ.push({ img: im, X: Math.round((p.X - w / 2) / 4) * 4, Y: Math.round((p.Y - h) / 4) * 4, w: w, h: h }); }
  }
  function popOn(on) { root.classList.toggle('dl-popping', !!on); }
  function popText(name, col, sub, sub2) { el.pop.innerHTML = ''; var b = mk('b', '', el.pop); b.textContent = name; b.style.color = col; if (sub) { var i = mk('i', '', el.pop); i.textContent = sub[0]; i.style.color = sub[1]; } if (sub2) mk('i', 's', el.pop).textContent = sub2; el.pop.style.display = 'block'; pulse(el.pop); }
  function dockX(page) { try { var t = host.querySelector('[data-p="' + page + '"]'); if (t) { var r = t.getBoundingClientRect(), rr = root.getBoundingClientRect(); return [(r.left - rr.left + r.width / 2) * 1280 / rr.width, (r.top - rr.top + r.height / 2) * 720 / rr.height]; } } catch (e) { } return [320, 684]; }
  async function slamIn(p, big) {                          /* p.X, p.Y are where it sits; it rises to the middle, hangs, slams. big 0..2 */
    var x0 = p.X, y0 = p.Y, k0 = p.k, X1 = 640, Y1 = 520, k1 = p.kEnd, i;
    hud(false); popOn(true); snd('drum', .5 + big * .15);
    await TW(460 + big * 120, function (e) { p.X = lerp(x0, X1, e); p.Y = lerp(y0, Y1 - 150 - big * 20, e) - Math.sin(e * Math.PI) * 70; p.k = Math.max(1, Math.round(lerp(k0, k1 - 1, e))); p.dim = e * (.45 + big * .1); }, eio);
    p.k = k1; if (big >= 2) { S.slow = 700; S.stop = 200; snd('horn', .7); } p.sx = .92; p.sy = 1.1;
    await Wt(110 + big * 110);
    await TW(130, function (e) { p.Y = lerp(Y1 - 150 - big * 20, Y1, e * e); }, lin);
    p.sx = 1.28; p.sy = .74; S.shake = 6 + big * 2; S.flash = .55 + big * .2; S.flashC = p.col; snd('slam', .9); if (big >= 1) snd('boom', .5 + big * .2);
    burst(160, Y1 / 4 + DY, 26 + big * 14, { c: ['#E4C490', '#C9A478', '#FFFFFF'], a: -90, spread: 200, v0: 40, v1: 150 + big * 40, g: 240, rx: 34, l0: 400, l1: 900, L: 1 });
    burst(160, Y1 / 4 + DY - 30, 16 + big * 10, { c: [p.col, '#FFFFFF'], a: -90, spread: 360, v0: 60, v1: 160, g: 40, l0: 400, l1: 900, L: 1 });
    if (big >= 2) for (i = 0; i < 70; i++) part({ x: vr() * W, y: -8 - vr() * 60, vy: 70 + vr() * 70, vx: (vr() - .5) * 16, g: 120, life: 2600, img: A.coin, L: 1, delay: vr() * 900, floor: 176 });
    TW(700, function (e) { p.rays = e; }, eo);
    await TW(360, function (e) { var w = Math.cos(e * Math.PI * 2.5) * (1 - e); p.sx = 1 + .28 * w; p.sy = 1 - .26 * w; }, lin); p.sx = 1; p.sy = 1;
  }
  async function flyOut(p, page) {
    var x0 = p.X, y0 = p.Y, k0 = p.k, t = dockX(page); el.pop.style.display = 'none'; snd('stash', .6);
    TW(300, function (e) { p.rays = 1 - e; p.dim = (.45) * (1 - e); }, lin);
    await TW(560, function (e) { p.X = lerp(x0, t[0], e); p.Y = lerp(y0, t[1] + 20, e) - Math.sin(e * Math.PI) * 120; p.k = Math.max(1, Math.round(lerp(k0, 1, e))); }, eio);
    S.pop = null; burst(t[0] / 4, t[1] / 4 + DY - 6, 14, { c: [p.col, '#FFFFFF'], a: -90, spread: 160, v0: 30, v1: 90, L: 1 }); snd('pop', .5);
    try { if (shellOn && SHELL.badge) SHELL.badge(page, 1); } catch (e) { }
    hud(true); popOn(false);
  }
  async function chestPop(id, res, extra) {
    var C = CH[id], c = S.cont, big = id === 'kraken' ? 2 : C.k >= 3 ? 1 : 0, i, sub = C.floor >= 1 ? [FLOORN[C.floor - 1] + ' OR BETTER INSIDE', FLOORC[C.floor - 1]] : null;
    var p = S.pop = { id: id, X: extra ? 640 : c.x * 4, Y: extra ? -40 : (CY - DY) * 4, k: extra ? 2 : C.k, kEnd: 4, sx: 1, sy: 1, gap: 0, rays: 0, dim: 0, col: C.c, h: 62 };
    if (!extra) { c.hide = true;
      /* the wind-up: it rattles on its station, the lid lifts a crack and leaks its own colour */
      for (i = 0; i < 4 + big * 2; i++) { p.X = c.x * 4 + (i % 2 ? 4 : -4); p.gap = i % 2 ? 2 + big : 0; snd('tick', .3, 1 + i * .08); burst(c.x, CY - 26, 4, { c: [C.c, '#FFFFFF'], a: -90, spread: 120, v0: 20, v1: 60 }); await Wt(95); }
      p.X = c.x * 4; p.gap = 0; }
    else { popText('DAY ' + KNOB.day15 + ' OF ' + KNOB.day30 + '!', CREAM, ['HALFWAY ON THE ROAD TO DAY 30', CREAM]); await Wt(700); }
    await slamIn(p, big);
    c.frame = 2; c.hide = false;
    popText(C.n + '!', C.c, sub, 'ADDED TO YOUR CHESTS: OPEN IT ON THE FIGHT PAGE');
    await Wt(1500 + big * 700);
    await flyOut(p, 'fight');
  }
  async function luckPop(x) {
    var c = S.cont, img = contImg(c.kind, 2), p = S.pop = { img: A.shoe, X: c.x * 4, Y: (CY - DY - img.height) * 4, k: 4, kEnd: 12, sx: 1, sy: 1, rays: 0, dim: 0, col: LUCKC, h: 19 };
    snd('pop', .6); burst(c.x, CY - img.height, 14, { c: [LUCKC, '#FFFFFF'], a: -90, spread: 120, v0: 30, v1: 90 });
    await slamIn(p, x >= 2 ? 1 : 0);
    popText('LUCK x' + x + '!', LUCKC, ['FOR YOUR NEXT ' + KNOB.luckChests + ' CHESTS', '#FFFFFF'], 'BOOSTS DO NOT STACK: THE BIGGER ONE COUNTS');
    await Wt(1500);
    await flyOut(p, 'fight');
  }
  /* ROUND 2: after the claim the station turns CLAIMED (the tick is stamped on it), the streak counts up, and the page says when to come back and what for */
  async function journey(res, info) {
    var cur = info.day - 1; S.stn[cur] = 'done'; S.info = today(); S.stamp = 420; S.shake = Math.max(S.shake, 2); snd('slam', .5); snd('ignite', .4);
    burst(CX, CY - 16, 16, { c: ['#46D9C6', '#C8FFF4', '#FFFFFF'], a: -90, spread: 300, v0: 20, v1: 70, g: 20 });
    el.st[cur].className = 'dl-st done'; el.sth[cur].textContent = 'DAY ' + (cur + 1) + ' CLAIMED'; labels(); pulse(el.streak); S.pipN = (D.total % KNOB.day30) || KNOB.day30;
    await Wt(380);
    if (info.day === 7) { say('A WHOLE WEEK! A NEW WEEK STARTS TOMORROW.', { ms: 2200, now: true }); snd('fanfare', .6); burst(CX, CY - 40, 24, { c: [CREAM, '#C8FFF4', '#FFFFFF'], a: -90, spread: 200, v0: 30, v1: 90 }); await Wt(700); }
    await Wt(200);
  }
  /* ---------- DAY 7: THE WHALE (adds to the ladder: the breach, the movie bars, slow motion at the top, water over the frame) ---------- */
  async function showWhale(res) {
    var sh = S.shadow, c = S.cont, sx = sh.x, sy = sh.y, i;
    hud(false); TW(260, function (e) { S.bars = e; }, lin); snd('drum', .7); TW(500, function (e) { S.calm = e; }); sh.lock = true; sh.hump = 0;
    await TW(650, function (e) { sh.x = lerp(sx, 108, e); sh.y = lerp(sy, 106, e); }, eio);
    sh.on = false; burst(112, 103, 46, { c: ['#FFFFFF', '#C8F0F0', '#7CC4BC'], a: -80, spread: 70, v0: 60, v1: 220, g: 280, l0: 500, l1: 1100 }); S.shake = 4; snd('splash', .8); snd('horn', .6);
    S.whale = { s: 0 };
    function drip() { if (S.whale && vr() < .7) { var ws = S.whale.s; part({ x: 110 + 100 * ws - 30 + vr() * 60, y: 106 - 58 * Math.sin(Math.PI * ws) + vr() * 14, vy: 30, g: 200, life: 700, c: vr() > .5 ? '#FFFFFF' : '#C8F0F0', floor: 104 }); } }
    await TW(560, function (e) { S.whale.s = e * .43; drip(); }, eo);
    S.slow = 620; say('THE WHALE!', { big: true, ms: 1300, now: true, y: 352 });
    await TW(300, function (e) { S.whale.s = .43 + e * .14; drip(); }, lin);
    S.stop = 160;
    await TW(460, function (e) { S.whale.s = .57 + e * .43; drip(); }, function (p) { return p * p; });
    S.whale = null; S.flash = 1; S.flashC = '#FFFFFF'; S.shake = 9; snd('splash', 1); snd('boom', .5); S.calm = 0;
    burst(206, 103, 110, { c: ['#FFFFFF', '#C8F0F0', '#7CC4BC'], a: -90, spread: 130, v0: 60, v1: 300, g: 260, l0: 700, l1: 1700, L: 1 });
    for (i = 0; i < 26; i++) part({ x: vr() * W, y: -4, vy: 40 + vr() * 80, g: 60, life: 2200, c: '#C8F0F0', s: 1, L: 1, delay: 500 + vr() * 900 });
    for (i = 0; i < 26; i++) part({ x: 190 + vr() * 30, y: 100, vx: (vr() - .6) * 120, vy: -160 - vr() * 120, g: 300, life: 1800, img: A.coin, floor: 172, delay: vr() * 300 });
    TW(380, function (e) { S.sg1 = e * .7; }).then(function () { return TW(1000, function (e) { S.sg1 = .7 * (1 - e); }, eio); });
    /* ROUND 2: the royal chest already stands on station 7 (the prize was shown all week): the wave of the whale's fall bursts over it */
    c.kind = thingOf(6); c.frame = 0; c.vis = true; c.x = CX; c.y = CY; await Wt(420);
    S.shake = 5; snd('slam', .8); c.sq = 160; burst(CX, CY - 20, 30, { c: ['#FFFFFF', '#C8F0F0', '#7CC4BC'], a: -90, spread: 200, v0: 30, v1: 130, rx: 50, l0: 300, l1: 800 });
    await Wt(380);
  }
  /* ---------- DAY 30: THE ISLAND WAKES (adds: the sky turns to night with the sea lights, the island stands up, it brings the crowned chest itself) ---------- */
  async function showIsland(res) {
    var c = S.cont, sh = S.shadow, i;
    function casc(x0, w, y0, n) { for (var k = 0; k < n; k++) part({ x: x0 + vr() * w, y: y0 + vr() * 6, vy: 30 + vr() * 40, g: 160, life: 600, c: vr() > .4 ? '#FFFFFF' : '#C8F0F0', floor: y0 + 26 }); }
    hud(false); TW(260, function (e) { S.bars = e; }, lin); snd('drum', .8); S.rumble = 1; S.eye = 3; el.tag30.style.display = 'none';
    await TW(900, function (e) { S.night = e; }, lin);
    TW(900, function (e) { S.aurora = e; }, lin); snd('thunder', .6);
    await TW(1500, function (e) { S.rise = e * .7; casc(ISX - 14, 92, HOR - e * 10, 3); }, eio);
    S.rumble = 0; S.blink = 160; S.stop = 240; S.flash = 1; S.flashC = '#C8FFF4'; S.shake = 6; snd('horn', .8);
    say('THE ISLAND WAKES', { big: true, ms: 1900, now: true, y: 352 });
    await Wt(800);
    /* it dives, a shadow as wide as the bay comes in, and its face rises right in front of the beach */
    sh.on = true; sh.big = true; sh.lock = true; sh.hump = 0; sh.x = 268; sh.y = 92; snd('splash', .5);
    TW(1100, function (e) { sh.x = lerp(268, 226, e); sh.y = lerp(92, 116, e); }, eio);
    await TW(1000, function (e) { S.rise = lerp(.7, -1.8, e); casc(ISX - 10, 80, HOR - 2, 2); }, function (p) { return p * p; });
    sh.on = false; S.giant = { up: 0, eye: 0, mouth: 0 }; S.shake = 5; S.rumble = 1; snd('horn', .7, .7); snd('splash', .9);
    burst(228, 128, 60, { c: ['#FFFFFF', '#C8F0F0', '#7CC4BC'], a: -90, spread: 150, v0: 40, v1: 200, g: 260, l0: 500, l1: 1300, rx: 100, L: 1 });
    await TW(1500, function (e) { S.giant.up = e; casc(172, 116, 130 - e * 70, 5); }, eo);
    S.rumble = 0; await Wt(250); S.giant.eye = 1; await Wt(130); S.giant.eye = 2; snd('tick', .5, .6); await Wt(520);
    S.giant.eye = 1; await Wt(90); S.giant.eye = 2; await Wt(260);
    S.giant.mouth = 1; await Wt(90); S.giant.mouth = 2; snd('open', .7, .7); burst(196, 118, 16, { c: ['#FFF6D0', '#FFFFFF'], a: 180, spread: 80, v0: 30, v1: 90, g: 0 }); await Wt(240);
    c.kind = 'c:' + KNOB.day30Chest; c.frame = 0; c.vis = true; c.air = true; c.hide = false; snd('plop', .6);
    await TW(760, function (e) { c.x = lerp(188, CX, e); c.y = lerp(126, CY, e) - Math.sin(e * Math.PI) * 46; }, lin);
    c.air = false; c.x = CX; c.y = CY; S.shake = 5; snd('slam', .8); burst(CX, CY, 22, { c: ['#E4C490', '#C9A478', '#FFFFFF'], a: -90, spread: 180, v0: 30, v1: 100, rx: 50, l0: 300, l1: 700 });
    await Wt(160); S.giant.mouth = 1; await Wt(90); S.giant.mouth = 0; await Wt(300);
  }
  async function islandSleep() {
    S.giant.eye = 1; await Wt(120); S.giant.eye = 0; snd('splash', .5);
    await TW(1100, function (e) { S.giant.up = 1 - e; }, function (p) { return p * p; }); S.giant = null;
    await TW(1300, function (e) { S.rise = lerp(-1.8, 0, e); S.night = 1 - e; S.aurora = 1 - e; }, eio); S.rise = 0;
  }

  /* ===================== OPEN, CLOSE, AND THE ROBOT'S HOOKS ===================== */
  function open(h, a) {
    if (isOpen) close(); host = h; api = a || {}; buildArt(); extraArt(); css();
    P = window.PLAYER || (window.PLAYER = { beli: 0, gems: 0, pearls: 0 }); if (!P.rolls) P.rolls = { bloodline: 0, fruit: 0, style: 0, weapon: 0 };
    if (!P.daily) P.daily = { streak: 0, total: 0, last: 0, waited: false, dayOff: 0, crabDay: -1, playMin: 0, playGot: [false, false, false, false], titles: [], tasks: [] }; if (!P.daily.tasks) P.daily.tasks = [];
    D = P.daily; gen++; T = 0; lastReal = 0; tweens = []; waits = []; parts = []; flies = []; Q = []; qBusy = false; S = newS(); dom(); P = window.PLAYER; if (!P.rolls) P.rolls = { bloodline: 0, fruit: 0, style: 0, weapon: 0 }; if (!P.daily) P.daily = D; D = P.daily;   /* ROUND 3: the shell may just have loaded the shared player: read it now */ S.pen = pen(cx); isOpen = true; refresh(true); draw(); raf = requestAnimationFrame(frame);
  }
  function close() {
    if (!isOpen) return; gen++; if (S.pending) { give({ beli: Math.round(S.pending.base * KNOB.shellBeli), from: 'shell', how: 'closed' }); S.pending = null; }
    isOpen = false; cancelAnimationFrame(raf); tweens = []; waits = []; parts = []; flies = []; Q = []; qBusy = false; S.await = null; if (audio && audio.bed) { try { audio.bed.stop(); } catch (e) { } audio.bed = null; }
    if (root && root.parentNode) root.parentNode.removeChild(root); root = null; try { if (api.onClose) api.onClose(); } catch (e) { }
  }
  var test = {
    KNOB: KNOB, art: function () { buildArt(); extraArt(); return A; },
    state: function () { var i = S.info; return { open: isOpen, day: i.day, kind: i.kind, ready: i.ready, late: i.state, streak: D.streak, total: D.total, busy: S.busy, picking: !!S.await, lit: S.lit, beli: P.beli, rolls: P.rolls.bloodline, gems: P.gems, pearls: P.pearls,
      shown: { beli: Math.round(shown.beli), rolls: Math.round(shown.rolls), gems: Math.round(shown.gems), pearls: Math.round(shown.pearls) }, res: S.res, paid: S.paid.slice(), snds: S.snds.slice(), T: Math.round(T), firstMs: S.firstReward ? Math.round(S.firstReward - S.firstTap) : null, loops: S.loops.slice(), pending: !!S.pending, parts: parts.length, banner: el.ban.style.display !== 'none' ? el.ban.textContent : '', hint: el.hint.style.display !== 'none' ? el.hint.textContent : '', stations: S.stn.slice(), cur: S.cur, streakText: el.streak.textContent, rule: el.rule.textContent, goal: el.tag30.textContent, comeBack: el.cb.style.display !== 'none' ? el.cb.textContent : '', tomorrow: el.tom.style.display !== 'none' ? el.tom.textContent : '', hand: !!S.hand, shell: shellOn, flies: flies.map(function (f) { return [Math.round(f.x2 * 4), Math.round(f.y2 * 4)]; }) }; },
    /* jump to any day and any streak. o: { day 1..7 (today's), streak (claims before today; with claimed: including today), total (claims ever), claimed, missed 0|1|2 } */
    set: function (o) {
      o = o || {}; var n = now(), day = o.day, cl_ = !!o.claimed;
      D.streak = o.streak !== undefined ? o.streak : day !== undefined ? (cl_ ? day : day - 1) : D.streak; D.dayOff = day !== undefined ? mod((cl_ ? day : day - 1) - D.streak, 7) : 0; D.total = o.total !== undefined ? o.total : D.streak;
      D.waited = o.missed === 2; D.last = cl_ ? n : o.missed ? n - 50 * H1 : n - 24 * H1; if (o.never) D.last = 0; D.lastKind = cl_ ? (D.total % KNOB.day30 === 0 && D.total ? 'island' : mod(D.streak - 1 + D.dayOff, 7) === 6 ? 'whale' : mod(D.streak - 1 + D.dayOff, 7)) : undefined;
      if (o.tasksDone) D.tasks.forEach(function (t) { t.have = t.need; t.got = false; }); if (o.playMin !== undefined) { D.playMin = o.playMin; D.playGot = [false, false, false, false]; } if (o.crab) D.crabDay = -1; if (o.first !== undefined) D.seenHand = !o.first;
      gen++; tweens = []; waits = []; parts = []; flies = []; Q = []; qBusy = false; var keep = S; S = newS(); S.pen = keep.pen; el.ban.style.display = 'none'; hud(true); el.pick.forEach(function (e) { e.style.display = 'none'; }); el.lab.forEach(function (e) { e.style.display = 'none'; }); closeBubble(); refresh(true); return test.state();
    },
    force: function (o) { Object.keys(o || {}).forEach(function (k) { FORCE[k] = o[k]; }); if (o && o.seed !== undefined) seedV = o.seed >>> 0; return FORCE; },
    skipDays: function (n) { tOff += n * 24 * H1; if (!S.busy) refresh(true); return test.state(); },
    claim: function () { return claim('test'); }, pick: function (i) { return pick(i, 'test'); },
    look: function (o) { Object.keys(o).forEach(function (k) { LOOK[k] = o[k]; }); draw(); },
    pop: function () { return S.pop ? { id: S.pop.id, k: S.pop.k, dim: S.pop.dim, rays: S.pop.rays, X: S.pop.X, Y: S.pop.Y } : null; },
    freeze: function (on) { frozen = !!on; }, speed: function (n) { speed = n; },
    seek: async function (ms) { for (var t = 0; t < ms; t += 16) { step(Math.min(16, ms - t)); await null; await null; await null; } draw(); return Math.round(T); },
    rects: function () { var o = {}, rr = root.getBoundingClientRect(); root.querySelectorAll('[data-k]').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).display !== 'none') o[e.dataset.k] = [Math.round(r.left - rr.left + r.width / 2), Math.round(r.top - rr.top + r.height / 2)]; }); return o; }
  };
  window.PAGE_DAILY = { open: open, close: close, test: test, KNOB: KNOB };
})();
