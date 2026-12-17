/* THE BUBBLE WORKS: the pearl (bubble) upgrades of the Fishing page as a PLACE (owner, 2026-12-14: the bait store is "not as immersive like the rest
   of the game. Same with pearl upgrades."; the critics: "a price list ... a navy box of list rows").
   One file, no dependencies: window.PEARLSHOP = { open(host, api), close(), isOpen(), refresh(), test }. Every selector starts with .ps- .
   No image files: the whole scene is drawn here, on one 274 x 90 canvas shown at 4 screen pixels per art pixel.

   WHAT THE PLAYER SEES: a window into the sea, in the quest board's wood. A copper bubble machine stands on the sand and THE PICTURE IS THE STATE:
     pbMore  MORE BUBBLES  the brass pipes on the machine: one more pipe a level, and every pipe really blows bubbles
     pbSlow  SLOW BUBBLES  the jar of slow syrup with the snail on its lid: it fills a level at a time, and every bubble in the window rises slower
     pbGold  GOLDEN FOAM   the foam pot under the golden tap: the foam grows, and more of the bubbles in the window are gold
     pbFat   FAT PEARLS    the giant clam: its pearl grows a size a level
     pbNet   PEARL NET     the net on its pole: a wider hoop a level, with caught bubbles in the bag
   Under each part hangs a plank: its name, a pip per level, the price. The cheapest one you can pay for glows (a shaft of light and a teal plank).
   A tap on a part (or its plank) chooses it; the paper strip below says what it does in one plain sentence (30 px) and has the one BUY button.
   A finished part sparkles and its plank turns gold with a star.

   PEARLSHOP.open(host, api)   host: an empty absolutely-positioned div over the 1280 x 720 stage.
   api: { pearls() -> number,
          levels: an object with the level of every upgrade under its id ({ pbMore: 1, pbSlow: 0, ... }); read live, NEVER written here.
                  The page's own state object can be passed as it is (only the ids in list are read). A function () -> such an object also works.
          list: [[id, name, text, firstPrice, topLevel], ...]      sea.js's PUP array as it is
          price(id) -> number    optional; the default is Math.round(firstPrice * 1.8 ^ level), the rule sea.js uses today
          max(id) -> number      optional; the default is topLevel from list
          onBuy(id) -> bool      YOU take price(id) pearls and add 1 to the level; return false if it cannot be done (nothing is shown as bought then)
          onClose(), fmt(n) -> string, snd(name, vol, pitch) }
   Only the five ids above have a machine part; another id in list is ignored (it would need a part drawn for it: see PART below).
   The window re-reads pearls and levels all the time, so it stays right while Auto fishes behind it.

   TEST HOOKS: PEARLSHOP.test = { state(), pick(id), buy() -> bool, seek(ms or null), words(), minFont() }.
   seek(ms) freezes the animation clock at ms (the scene, the bubbles and the buy show are pure functions of that clock); seek(null) lets it run. */
(function () {
  'use strict';
  var api = null, host = null, root = null, board = null, scene = null, sx = null, fx = null, fxx = null, timers = [], raf = 0, poll = 0, sig = '', styled = false, cache = {};
  var sel = null, frozen = null, t0 = 0, shows = [], first = true;
  var W = 274, H = 90, FLOOR = 76, CW = W / 5;

  // ===================== KNOBS (placeholders: the economy is not designed) =====================
  var K = {
    grow: 1.8,                      /* the default price rule: firstPrice * grow ^ level */
    rise: .024, slow: .25,          /* the bubbles in the window: art pixels a millisecond, and how much a level of SLOW BUBBLES slows them (a picture, not the game's number) */
    every: 1100,                    /* one bubble from each pipe every so many ms */
    gold0: .06, gold: .11,          /* the share of gold bubbles in the window: gold0 + gold * level (a picture, not the game's number) */
    showMs: 700
  };
  // the parts, left to right in the window. say: the one plain sentence. yay: the word that floats up when it is bought.
  var PART = {
    pbFat: { slot: 0, say: 'EVERY BUBBLE GIVES 1 MORE PEARL.', yay: 'FATTER PEARL!', now: function (n, f) { return f ? 'A BUBBLE GIVES ' + (1 + n) + ' PEARLS.' : 'PEARLS FROM A BUBBLE: ' + (1 + n) + ' &gt; <b>' + (2 + n) + '</b>'; } },
    pbSlow: { slot: 1, say: 'BUBBLES STAY LONGER. EASIER TO POP.', yay: 'SLOWER!', now: function (n, f) { return f ? 'BUBBLES STAY ' + n * 20 + '% LONGER.' : 'BUBBLES STAY ' + n * 20 + '% &gt; <b>' + (n + 1) * 20 + '%</b> LONGER: EASIER TO POP'; } },
    pbMore: { slot: 2, say: '1 MORE BUBBLE ON EVERY CAST.', yay: '+1 PIPE!', now: function (n, f) { return f ? n + ' MORE BUBBLES ON EVERY CAST.' : 'MORE BUBBLES ON EVERY CAST: +' + n + ' &gt; <b>+' + (n + 1) + '</b>'; } },
    pbGold: { slot: 3, say: 'MORE GOLD BUBBLES. GOLD MEANS LUCK.', yay: 'MORE GOLD!', now: function (n, f) { return f ? n * 6 + '% MORE GOLD BUBBLES. GOLD = LUCK x2.' : 'GOLD BUBBLES (LUCK x2): +' + n * 6 + '% &gt; <b>+' + (n + 1) * 6 + '%</b>'; } },
    pbNet: { slot: 4, say: 'AUTO FISHING POPS SOME BUBBLES FOR YOU.', yay: 'BIGGER NET!', now: function (n, f) { return f ? 'AUTO POPS ' + n * 25 + '% OF THE BUBBLES FOR YOU.' : 'AUTO POPS ' + n * 25 + '% &gt; <b>' + (n + 1) * 25 + '%</b> OF THE BUBBLES FOR YOU'; } }
  };
  // ==============================================================================================

  function T() { return frozen !== null ? frozen : performance.now() - t0; }
  function fmt(n) { try { if (api && api.fmt) return api.fmt(n); } catch (e) { } return String(n); }
  function snd(n, v, p) { try { if (api && api.snd) api.snd(n, v === undefined ? 1 : v, p === undefined ? 1 : p); } catch (e) { } }
  function pearls() { return (api && api.pearls ? +api.pearls() : 0) || 0; }
  function items() { return ((api && api.list) || []).filter(function (u) { return u && PART[u[0]]; }).sort(function (a, b) { return PART[a[0]].slot - PART[b[0]].slot; }); }
  function item(id) { var r = null; items().forEach(function (u) { if (u[0] === id) r = u; }); return r; }
  function lv(id) { var L = api && api.levels; if (typeof L === 'function') L = L(); return Math.max(0, Math.floor((L && +L[id]) || 0)); }
  function max(id) { var u = item(id), m; try { if (api && api.max) m = api.max(id); } catch (e) { } return m === undefined || m === null ? (u ? +u[4] : 0) : +m; }
  function price(id) { var u = item(id), p; try { if (api && api.price) p = api.price(id); } catch (e) { } return p === undefined || p === null ? (u ? Math.round(u[3] * Math.pow(K.grow, lv(id))) : Infinity) : +p; }
  function done(id) { return lv(id) >= max(id); }
  function next() { var b = null, p = pearls(); items().forEach(function (u) { if (!done(u[0]) && price(u[0]) <= p && (!b || price(u[0]) < price(b))) b = u[0]; }); return b; }      /* the one that glows: the cheapest you can pay for */
  function cheapest() { var b = null; items().forEach(function (u) { if (!done(u[0]) && (!b || price(u[0]) < price(b))) b = u[0]; }); return b; }
  function L01(id) { var m = max(id); return m > 0 ? Math.min(1, lv(id) / m) : 0; }
  function hash(a, b) { var s = (a * 73856093) ^ (b * 19349663); s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; }

  // ===================== PICTURES =====================
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rng(seed) { var s = (seed | 0) || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function url(key, w, h, draw) { if (cache[key]) return cache[key]; var c = cv(w, h), x = c.getContext('2d'); draw(x, function (a, b, ww, hh, q) { x.fillStyle = q; x.fillRect(a, b, ww, hh); }); return (cache[key] = 'url(' + c.toDataURL() + ')'); }
  var INK = '#2A1A0C', OUT = '#081428';
  var PAL = { k: INK, w: '#FFFFFF', c: '#D8F4FF', B: '#5FB4DC', y: '#FFD24A', Y: '#FFF2A8', o: '#E0902A' };
  var ICON = { pearl: ['..kkkk..', '.kwwcck.', 'kwwcccck', 'kwccccck', 'kcccccBk', 'kccccBBk', '.kccBBk.', '..kkkk..'],
    star: ['.....k.....', '....kwk....', '....kwk....', 'kkkkwwwkkkk', 'kwwwwwwwwwk', '.kwwwwwwwk.', '..kwwwwwk..', '..kwwwwwk..', '.kwwwkwwwk.', '.kwwk.kwwk.', '.kkk...kkk.'] };
  function icon(name, k, css) { var rows = ICON[name], h = rows.length, w = rows[0].length, c = cv(w, h), x = c.getContext('2d'), i, j; for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var q = PAL[rows[j][i]]; if (q) { x.fillStyle = q; x.fillRect(i, j, 1, 1); } } c.className = 'ps-cv'; c.style.cssText = 'width:' + w * k + 'px;height:' + h * k + 'px;' + (css || ''); return c; }
  // the quest board's wood (the same recipe, so the pop-ups are one family)
  function wood(w, h) {
    return url('wood' + w + 'x' + h, w, h, function (x, r) {
      var Q = rng(77), y, i, ph = 21, cols = ['#8A5A2E', '#7C4F29', '#93602F', '#84552B'];
      r(0, 0, w, h, '#1A0E06');
      for (y = 5, i = 0; y < h - 5; y += ph, i++) {
        var hh = Math.min(ph, h - 5 - y), n, j; r(5, y, w - 10, hh, cols[i % 4]); r(5, y, w - 10, 1, '#A8733E'); r(5, y + hh - 1, w - 10, 1, '#3A2413');
        n = 9 + Math.floor(Q() * 6); for (j = 0; j < n; j++) { var gx = 6 + Math.floor(Q() * (w - 40)), gy = y + 2 + Math.floor(Q() * (hh - 4)), gl = 6 + Math.floor(Q() * 22); r(gx, gy, gl, 1, '#6B4322'); if (Q() < .3) r(gx + 2, gy + 1, Math.max(2, gl - 6), 1, '#6B4322'); }
        if (Q() < .7) { var kx = 20 + Math.floor(Q() * (w - 50)), ky = y + 6 + Math.floor(Q() * (hh - 12)); r(kx, ky, 5, 3, '#5A3618'); r(kx + 1, ky + 1, 3, 1, '#3A2413'); r(kx - 1, ky + 1, 1, 1, '#6B4322'); r(kx + 5, ky + 1, 1, 1, '#6B4322'); }
        var sx2 = 30 + Math.floor(Q() * (w - 60)); r(sx2, y, 1, hh, '#3A2413'); r(sx2 - 3, y + 3, 1, 1, '#1A0E06'); r(sx2 + 3, y + hh - 5, 1, 1, '#1A0E06');
      }
      r(1, 1, w - 2, 4, '#5A3618'); r(1, h - 5, w - 2, 4, '#4A2C13'); r(1, 1, 4, h - 2, '#5A3618'); r(w - 5, 1, 4, h - 2, '#4A2C13');
      r(1, 1, w - 2, 1, '#A8733E'); r(1, 1, 1, h - 2, '#A8733E'); r(5, 5, w - 10, 1, '#1A0E06'); r(5, h - 6, w - 10, 1, '#1A0E06'); r(5, 5, 1, h - 10, '#1A0E06'); r(w - 6, 5, 1, h - 10, '#1A0E06');
      [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]].forEach(function (p) { r(p[0], p[1], 2, 2, '#C9CFDA'); r(p[0] + 1, p[1] + 1, 1, 1, '#6C7488'); });
    });
  }
  var TONE = { plain: ['#F3E2B3', '#DCC48C', '#C9AE74', '#FFF3D0'], gold: ['#FFE27A', '#F2B93A', '#D99A1C', '#FFF8CC'], card: ['#E4D2A4', '#CDB67E', '#B89E66', '#F3E2B3'] };
  function paper(w, h, tone, seed) {
    return url(['paper', w, h, tone, seed].join(), w + 2, h + 2, function (x, r) {
      var Q = rng(seed * 31 + 7), C = TONE[tone] || TONE.plain, i, b = [], d = 1;
      for (i = 0; i < w; i++) { if (Q() < .35) d += Q() < .5 ? -1 : 1; d = Math.max(0, Math.min(2, d)); b[i] = h - 1 - d; }
      for (i = 0; i < w; i++) r(i + 2, 2, 1, b[i] + 1, 'rgba(10,5,0,.45)');
      for (i = 0; i < w; i++) { r(i, 0, 1, b[i] + 1, INK); if (i > 0 && i < w - 1) { r(i, 1, 1, b[i] - 1, C[0]); r(i, b[i] - 1, 1, 1, C[1]); } }
      r(1, 1, w - 2, 1, C[3]); r(w - 2, 2, 1, h - 6, C[1]);
      for (i = 0; i < Math.floor(w * h / 260); i++) r(2 + Math.floor(Q() * (w - 5)), 3 + Math.floor(Q() * (h - 9)), 1 + Math.floor(Q() * 2), 1, C[1]);
    });
  }
  function frame(o) { return url(['fr', o.line, o.hi, o.face, o.lo].join(), 16, 16, function (x, r) { var n = 16, X, Y; for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var m = Math.min(X, n - 1 - X) + Math.min(Y, n - 1 - Y); if (m < 2) continue; var e = X === 0 || Y === 0 || X === n - 1 || Y === n - 1 || (m === 2 && (X < 2 || X > n - 3)); r(X, Y, 1, 1, e ? o.line : Y <= 2 ? o.hi : Y >= n - 4 ? o.lo : o.face); } }); }
  var F_GO = { line: '#0B2E2A', hi: '#B8FFF2', face: '#2FB5AD', lo: '#1F7F78' }, F_X = { line: '#2A0A06', hi: '#F0907A', face: '#B3402A', lo: '#7A2415' }, F_NAVY = { line: '#05070F', hi: '#34488C', face: '#1B2A5A', lo: '#0A1024' }, F_OFF = { line: '#1A0E06', hi: '#8A7458', face: '#5E4C36', lo: '#3A2D1E' }, F_WOOD = { line: '#1A0E06', hi: '#A8733E', face: '#6B4322', lo: '#3A2413' }, F_GOLD = { line: '#4A2402', hi: '#FFF8CC', face: '#FFD24A', lo: '#D99A1C' };

  // ---------- THE SCENE. Everything below draws on the 274 x 90 canvas from the levels and the clock t (ms).
  var x_;
  function r(a, b, w, h, c) { x_.fillStyle = c; x_.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); }
  function disc(cx, cy, rad, c) { x_.fillStyle = c; for (var y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) for (var x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rad * rad + .4) x_.fillRect(x, y, 1, 1); }
  function ell(cx, cy, rx, ry, c, half) { x_.fillStyle = c; for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) { if (half === 1 && y > cy) continue; if (half === 2 && y < cy) continue; for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1.03) x_.fillRect(x, y, 1, 1); } } }
  function box(a, b, w, h, c, hi, lo) { r(a - 1, b - 1, w + 2, h + 2, OUT); r(a, b, w, h, c); if (hi) r(a, b, w, 1, hi); if (lo) r(a, b + h - 1, w, 1, lo); }
  function spark(x, y, c, big) { r(x, y, 1, 1, '#FFFFFF'); if (big) { r(x - 1, y, 1, 1, c); r(x + 1, y, 1, 1, c); r(x, y - 1, 1, 1, c); r(x, y + 1, 1, 1, c); if (big > 1) { r(x - 2, y, 1, 1, c); r(x + 2, y, 1, 1, c); r(x, y - 2, 1, 1, c); r(x, y + 2, 1, 1, c); } } }
  function bubble(x, y, gold, big) {
    x = Math.round(x); y = Math.round(y); var a = gold ? '#FFD24A' : '#9FE6FF', b = gold ? '#C8901A' : '#3F8FBE';
    if (big) { r(x - 1, y - 2, 3, 5, b); r(x - 2, y - 1, 5, 3, b); r(x - 1, y - 1, 3, 3, a); r(x - 1, y - 1, 1, 1, '#FFFFFF'); } else { r(x, y - 1, 1, 3, a); r(x - 1, y, 3, 1, a); r(x, y, 1, 1, gold ? '#FFF6C0' : '#E6FBFF'); }
  }
  // a finished part flies a small pennant: (x, y) is the foot of its mast
  function flag(x, y, t) { var f = Math.floor(t / 220) % 2; r(x - 1, y - 11, 3, 11, OUT); r(x, y - 10, 1, 10, '#C9A24A'); r(x + 1, y - 11, 8, 6, OUT); r(x + 1, y - 10, 6, 4, '#FFD24A'); r(x + 1, y - 10 + f, 6, 1, '#FFF6C0'); r(x + 5 + f, y - 9, 2, 2, '#FFD24A'); r(x + 7, y - 10 + (f ? 3 : 0), 2, 1, '#D8A01A'); disc(x, y - 12, 1, '#FFF6C0'); }
  var BAND = [[0, '#22719E', '#2C82AE'], [22, '#1C6290', '#2572A0'], [44, '#175382', '#1E6292'], [62, '#134674', '#195484']];
  function backdrop(t) {
    var i, y, Q = rng(9);
    BAND.forEach(function (b, k) { r(0, b[0], W, (BAND[k + 1] ? BAND[k + 1][0] : FLOOR) - b[0], b[1]); });
    [[38, 16], [150, 22], [228, 12]].forEach(function (s) { BAND.forEach(function (b, k) { var y1 = BAND[k + 1] ? BAND[k + 1][0] : FLOOR; for (y = b[0]; y < y1; y++) r(s[0] + Math.floor(y * .45), y, s[1], 1, b[2]); }); });      /* three shafts of light, a flat lighter tone a band */
    for (i = 0; i < 9; i++) { var rx = Math.floor(Q() * W), rw = 14 + Math.floor(Q() * 26), rh = 4 + Math.floor(Q() * 9); r(rx, FLOOR - rh, rw, rh, '#0F3A64'); r(rx + 3, FLOOR - rh - 2, rw - 8, 2, '#0F3A64'); }      /* far rocks */
    var fxp = W + 20 - (t / 70) % (W + 60), fy = 12 + Math.round(Math.sin(t / 900) * 2); r(fxp, fy, 6, 3, '#0F3A64'); r(fxp + 1, fy - 1, 4, 5, '#0F3A64'); r(fxp + 6, fy - 1, 2, 5, '#0F3A64'); r(fxp + 30, fy + 9, 5, 3, '#0F3A64'); r(fxp + 35, fy + 8, 2, 5, '#0F3A64');      /* two far fish pass */
    r(0, FLOOR, W, H - FLOOR, '#D9C08A'); r(0, FLOOR, W, 1, '#F3E2B3'); r(0, FLOOR + 5, W, H - FLOOR - 5, '#C9AE74');
    for (i = 0; i < 70; i++) r(Math.floor(Q() * W), FLOOR + 2 + Math.floor(Q() * 11), 1 + Math.floor(Q() * 2), 1, Q() < .5 ? '#B89E66' : '#F3E2B3');
    [4, 50, 106, 168, 216, 268].forEach(function (wx, k) { var hgt = 10 + (k * 7) % 9, j; for (j = 0; j < hgt; j++) { var ox = Math.round(Math.sin(t / 620 + j * .55 + k) * (j / hgt) * 2); r(wx + ox, FLOOR - j, 2, 1, j % 3 ? '#1F7F78' : '#3FB8A8'); if (j % 4 === 2) r(wx + ox + (j % 8 === 2 ? 2 : -1), FLOOR - j, 1, 1, '#3FB8A8'); } });
  }
  // the clam (FAT PEARLS): the pearl grows
  function clam(t, n, m) {
    var cx = 27, q3 = Math.min(3, Math.round(n / Math.max(1, m) * 3)), open = 5 + q3 * 3 + (Math.floor(t / 700) % 2), k, rad = [1.4, 3, 4.8, 6.8][q3], top = FLOOR - 8 - open;
    ell(cx, top + 1, 17, 12, OUT, 1); ell(cx, top + 1, 16, 11, '#D8A088', 1); ell(cx, top + 1, 13, 8, '#F4D6D0', 1); for (k = -3; k <= 3; k++) { r(cx + k * 4.4, top - 9 + Math.abs(k) * 1.6, 1, 4, '#A86A58'); }
    r(cx - 17, top + 1, 35, 1, OUT); r(cx - 15, top + 1, 31, open, '#3A1830'); r(cx - 14, top + 1, 29, 1, '#F4D6D0');
    ell(cx, FLOOR - 8, 17, 9, OUT, 2); ell(cx, FLOOR - 8, 16, 8, '#D8A088', 2); r(cx - 16, FLOOR - 8, 33, 1, OUT); r(cx - 14, FLOOR - 7, 29, 2, '#F4D6D0'); for (k = -3; k <= 3; k++) r(cx + k * 4.4, FLOOR - 5, 1, 4 - Math.abs(k) * .6, '#A86A58');
    disc(cx, FLOOR - 9 - rad * .6, rad + 1, OUT); disc(cx, FLOOR - 9 - rad * .6, rad, '#FFFFFF'); if (rad > 2) { disc(cx + rad * .3, FLOOR - 9 - rad * .6 + rad * .3, rad * .6, '#CFE6FF'); disc(cx - rad * .2, FLOOR - 9 - rad * .6 - rad * .2, rad * .5, '#FFFFFF'); }
    if (n > 0 && Math.floor(t / 400) % 3 === 0) spark(cx + rad, FLOOR - 10 - rad * 1.4, '#D8F4FF', n >= m ? 2 : 1); if (n >= m) flag(cx + 12, top - 9, t);
  }
  // the jar of slow syrup (SLOW BUBBLES): it fills, and the snail on the lid wakes up
  function jar(t, n, m) {
    var cx = 82, x0 = cx - 12, y0 = 40, h = 30, fill = Math.round(h * (m ? n / m : 0)), i, by;
    r(x0 + 2, FLOOR - 4, 3, 4, OUT); r(x0 + 20, FLOOR - 4, 3, 4, OUT); box(x0, FLOOR - 6, 25, 2, '#7A4420', '#B8703A');
    r(x0 - 1, y0 - 1, 27, h + 2, OUT); r(x0, y0, 25, h, '#2A7CA4'); r(x0 + 2, y0 + 1, 2, h - 2, '#5FB4DC'); r(x0 + 22, y0 + 1, 1, h - 2, '#1C6290');
    if (fill) { r(x0, y0 + h - fill, 25, fill, '#2FB5AD'); r(x0, y0 + h - fill, 25, 1, '#B8FFF2'); r(x0 + 2, y0 + h - fill + 1, 2, fill - 1, '#7CE0D4'); r(x0 + 21, y0 + h - fill + 1, 4, fill - 1, '#1F7F78');
      by = y0 + h - 2 - ((t / 90) % Math.max(4, fill - 2)); if (fill > 5) { bubble(cx + 3, by, false, false); } }
    for (i = 1; i <= m; i++) r(x0 + 25 - 4, y0 + h - Math.round(h * i / m), 4, 1, i <= n ? '#FFFFFF' : '#0F3A64');
    box(x0 - 2, y0 - 4, 29, 3, '#C9A24A', '#FFE9A0', '#8A6A1A');
    r(x0 + 25, FLOOR - 12, CW - 26, 1, OUT); r(x0 + 25, FLOOR - 11, CW - 26, 2, '#7A4420'); r(x0 + 25, FLOOR - 9, CW - 26, 1, OUT);      /* the hose to the machine */
    var awake = n > 0, e = awake ? Math.round(Math.sin(t / 500)) : 0, sxp = cx - 5 + (awake ? Math.round(Math.sin(t / 2600) * 3) : 0), sy = y0 - 5;      /* the snail */
    r(sxp - 2, sy - 1, 13, 2, OUT); r(sxp - 1, sy - 1, 11, 1, '#F3E2B3'); disc(sxp + 5, sy - 5, 5, OUT); disc(sxp + 5, sy - 5, 4, '#E0902A'); disc(sxp + 5, sy - 5, 2, '#A85E14'); r(sxp + 5, sy - 6, 1, 1, '#FFD9A0'); r(sxp + 2, sy - 8, 2, 1, '#FFD9A0');
    if (awake) { r(sxp - 2, sy - 5, 3, 4, OUT); r(sxp - 1, sy - 4, 1, 3, '#F3E2B3'); r(sxp - 3 + e, sy - 8, 1, 3, OUT); r(sxp + e, sy - 8, 1, 3, OUT); r(sxp - 3 + e, sy - 9, 1, 1, '#FFFFFF'); r(sxp + e, sy - 9, 1, 1, '#FFFFFF'); }
    else { r(x0 + 22, y0 - 12 - (Math.floor(t / 600) % 2), 3, 1, '#D8F4FF'); r(x0 + 23, y0 - 11 - (Math.floor(t / 600) % 2), 1, 1, '#D8F4FF'); r(x0 + 22, y0 - 10 - (Math.floor(t / 600) % 2), 3, 1, '#D8F4FF'); }      /* asleep: a small z */
    if (n >= m) { flag(x0 + 22, y0 - 4, t); if (Math.floor(t / 350) % 3 === 1) spark(x0 + 4, y0 + 6, '#B8FFF2', 2); }
  }
  // the machine (MORE BUBBLES): one more brass pipe a level
  var PIPEX = [120, 131, 142, 153], PIPEH = [12, 8, 15, 6], MY = 47;
  function pipesOn(n) { return Math.min(4, 1 + n); }
  function machine(t, n, m) {
    var cx = 137, x0 = 118, y0 = MY, w = 39, h = 25, i, pump = Math.round((Math.sin(t / 260) + 1) * 1.5), on = pipesOn(n);
    r(x0 + 3, FLOOR - 4, 4, 4, OUT); r(x0 + w - 7, FLOOR - 4, 4, 4, OUT);
    r(x0 - 1, y0 + 1, w + 2, h - 2, OUT); r(x0 + 1, y0 - 1, w - 2, h + 2, OUT); r(x0, y0 + 1, w, h - 2, '#B8703A'); r(x0 + 1, y0, w - 2, h, '#B8703A'); r(x0 + 1, y0, w - 2, 1, '#F0B078'); r(x0 + 1, y0 + 2, 2, h - 4, '#E09A5A'); r(x0 + w - 4, y0 + 2, 3, h - 4, '#7A4420'); r(x0 + 1, y0 + h - 2, w - 2, 2, '#7A4420');
    [y0 + 3, y0 + h - 5].forEach(function (by) { r(x0, by, w, 2, '#8A4E24'); for (i = 0; i < 7; i++) r(x0 + 3 + i * 5.5, by, 1, 1, '#FFD9A0'); });
    disc(cx, y0 + 12, 7, OUT); disc(cx, y0 + 12, 6, '#C9A24A'); disc(cx, y0 + 12, 4, '#0F3A64'); r(cx - 2, y0 + 9, 2, 1, '#5FB4DC'); r(cx - 3, y0 + 10, 1, 2, '#5FB4DC');
    for (i = 0; i < 3; i++) { var py = y0 + 15 - ((t / 110 + i * 3) % 6); r(cx - 2 + i * 2, py, 1, 1, '#9FE6FF'); }
    r(x0 - 9, y0 + 8 + pump, 8, 13 - pump, OUT); for (i = 0; i < 11 - pump; i += 2) r(x0 - 8, y0 + 9 + pump + i, 7, 1, i % 4 ? '#7A4420' : '#B8703A'); r(x0 - 10, y0 + 6 + pump, 10, 3, OUT); r(x0 - 9, y0 + 7 + pump, 8, 1, '#C9A24A');      /* the bellows pump */
    box(x0 - 3, y0 - 5, w + 6, 4, '#8A4E24', '#B8703A', '#5A3018');
    for (i = 0; i < 4; i++) { var px = PIPEX[i], ph = PIPEH[i], top = y0 - 5 - ph;
      if (i < on) { r(px - 1, top, 7, ph, OUT); r(px, top, 5, ph, '#C9A24A'); r(px, top, 1, ph, '#FFE9A0'); r(px + 4, top, 1, ph, '#8A6A1A'); r(px - 2, top - 2, 9, 3, OUT); r(px - 1, top - 1, 7, 1, '#FFE9A0'); r(px, y0 - 8, 5, 1, '#8A6A1A'); }
      else { r(px - 1, y0 - 8, 7, 3, OUT); r(px, y0 - 7, 5, 1, '#5A3018'); for (var gy = top; gy < y0 - 9; gy += 2) { r(px - 1, gy, 1, 1, '#0F3A64'); r(px + 5, gy, 1, 1, '#0F3A64'); } r(px, top - 1, 1, 1, '#0F3A64'); r(px + 2, top - 1, 1, 1, '#0F3A64'); r(px + 4, top - 1, 1, 1, '#0F3A64'); }      /* a capped socket and the ghost of the pipe to come */
    }
    if (n >= m) { flag(PIPEX[2] + 2, y0 - 5 - PIPEH[2] - 2, t); if (Math.floor(t / 300) % 3 === 0) spark(x0 + 6, y0 + 8, '#FFE9A0', 2); }
  }
  // the foam pot (GOLDEN FOAM): the foam grows under the golden tap
  var FOAM = [[0, 0, 3], [-5, 1, 3], [5, 1, 3], [-2, -4, 3], [3, -4, 3], [-7, -2, 2], [8, -2, 2], [0, -8, 3], [-5, -7, 2], [5, -8, 2], [1, -12, 2], [-3, -11, 2]];
  function pot(t, n, m) {
    var cx = 192, y0 = 56, i, cnt = Math.round(FOAM.length * (m ? n / m : 0)), drip;
    r(cx - CW / 2 - 8, FLOOR - 12, CW / 2 - 5, 1, OUT); r(cx - CW / 2 - 8, FLOOR - 11, CW / 2 - 5, 2, '#7A4420'); r(cx - CW / 2 - 8, FLOOR - 9, CW / 2 - 5, 1, OUT);      /* the hose to the machine */
    r(cx - 11, FLOOR - 4, 3, 4, OUT); r(cx + 9, FLOOR - 4, 3, 4, OUT);
    r(cx - 14, y0, 29, 17, OUT); r(cx - 12, y0 + 17, 25, 1, OUT); r(cx - 13, y0 + 1, 27, 15, '#8A4E24'); r(cx - 13, y0 + 1, 2, 15, '#B8703A'); r(cx + 11, y0 + 1, 3, 15, '#5A3018'); r(cx - 15, y0 - 2, 31, 4, OUT); r(cx - 14, y0 - 1, 29, 2, '#C9A24A'); r(cx - 14, y0 - 1, 29, 1, '#FFE9A0');
    r(cx - 8, y0 + 6, 17, 5, OUT); r(cx - 7, y0 + 7, 15, 3, '#FFD24A'); r(cx - 7, y0 + 7, 15, 1, '#FFF6C0');      /* a gold band on the pot */
    r(cx - 3, 0, 7, 22, OUT); r(cx - 2, 0, 5, 21, '#FFD24A'); r(cx - 2, 0, 1, 21, '#FFF6C0'); r(cx + 2, 0, 1, 21, '#C8901A'); r(cx - 6, 8, 13, 5, OUT); r(cx - 5, 9, 11, 3, '#FFD24A'); r(cx - 5, 9, 11, 1, '#FFF6C0'); r(cx - 8, 9, 3, 3, OUT); r(cx + 6, 9, 3, 3, OUT); r(cx - 4, 21, 9, 3, OUT); r(cx - 3, 22, 7, 1, '#C8901A');      /* the tap */
    if (n > 0) { drip = (t / 14) % 34; if (drip < y0 - 26) { r(cx, 25 + drip, 1, 2, '#FFD24A'); } }
    else { for (i = 0; i < 6; i++) r(cx - 6 + i * 2 + (i % 2), y0 - 6 - (i % 3) * 2, 1, 1, '#0F3A64'); }
    for (i = 0; i < cnt; i++) { var f = FOAM[i], fy = y0 - 3 + f[1] + (Math.floor(t / 420 + i) % 4 === 0 ? -1 : 0); disc(cx + f[0], fy, f[2] + 1, OUT); }
    for (i = 0; i < cnt; i++) { var f2 = FOAM[i], fy2 = y0 - 3 + f2[1] + (Math.floor(t / 420 + i) % 4 === 0 ? -1 : 0); disc(cx + f2[0], fy2, f2[2], '#FFD24A'); r(cx + f2[0] - 1, fy2 - 1, 1, 1, '#FFF6C0'); r(cx + f2[0] + 1, fy2 + 1, 1, 1, '#C8901A'); }
    if (n >= m) { flag(cx + 12, y0 - 2, t); if (Math.floor(t / 320) % 3 === 2) spark(cx + 9, y0 - 12, '#FFF6C0', 2); }
  }
  // the net (PEARL NET): a wider hoop a level, caught bubbles in the bag
  function net(t, n, m) {
    var cx = 247, sway = n > 0 ? Math.round(Math.sin(t / 800) * 1) : 0, hw = 4 + n * 3, hy = 30, depth = 5 + n * 5, i, j;
    r(cx - 1, 22, 4, FLOOR - 20, OUT); r(cx, 23, 2, FLOOR - 21, '#8A5A2E'); r(cx, 23, 1, FLOOR - 21, '#A8733E'); r(cx - 4, FLOOR - 2, 10, 2, '#C9AE74'); r(cx - 2, FLOOR - 3, 6, 1, '#D9C08A'); r(cx - 1, 20, 4, 3, OUT); r(cx, 21, 2, 1, '#C9A24A');
    if (n <= 0) { for (i = -8; i <= 8; i += 2) r(cx + 1 + i, hy + (Math.abs(i) > 6 ? 1 : 0), 1, 1, '#0F3A64'); for (i = 1; i < 9; i += 2) { r(cx + 1 - 8 + i * .8, hy + 1 + i, 1, 1, '#0F3A64'); r(cx + 1 + 8 - i * .8, hy + 1 + i, 1, 1, '#0F3A64'); } return; }
    var nx = cx + 1 + sway;
    for (j = 0; j < depth; j++) { var ww = Math.round(hw * (1 - j / (depth + 1) * .8)); for (i = -ww; i <= ww; i++) if ((i + j + 100) % 2 === 0 || Math.abs(i) === ww) r(nx + i, hy + 2 + j, 1, 1, Math.abs(i) === ww ? '#C9AE74' : '#F3E2B3'); }
    for (i = 0; i < n; i++) bubble(nx + (i - (n - 1) / 2) * 3, hy + depth - 1 - (i % 2) * 2 + Math.round(Math.sin(t / 300 + i * 2)), hash(i, 7) < .3, true);
    r(nx - hw - 1, hy - 1, hw * 2 + 3, 4, OUT); r(nx - hw, hy, hw * 2 + 1, 2, '#C9A24A'); r(nx - hw, hy, hw * 2 + 1, 1, '#FFE9A0'); r(nx - hw + 2, hy + 1, hw * 2 - 3, 1, '#134674');
    if (n >= m) { flag(cx, 20, t); if (Math.floor(t / 330) % 3 === 1) spark(nx + hw, hy - 3, '#FFE9A0', 2); }
  }
  // the bubbles of the window: every pipe blows one every K.every ms; SLOW slows them, GOLD colours them. Pure functions of t.
  function bubbles(t) {
    var on = pipesOn(lv('pbMore')), sp = K.rise / (1 + K.slow * lv('pbSlow')), gold = K.gold0 + K.gold * lv('pbGold'), p, j, life = 50 / sp;
    for (p = 0; p < on; p++) { var ph = p * 370, k0 = Math.floor((t + ph) / K.every), mx = PIPEX[p] + 2, my = MY - 5 - PIPEH[p] - 3;
      for (j = 0; j * K.every < life; j++) { var k = k0 - j, age = t + ph - k * K.every; if (k < 0 || age < 0) continue; var y = my - age * sp, x = mx + Math.sin(age / 340 + k) * 2.4 + age * .0016 * (hash(k, p) - .5) * 6; if (y < -3) continue; bubble(x, y, hash(k * 7 + 3, p + 11) < gold, hash(k, p + 5) < .5); } }
    if (lv('pbGold') > 0) { var ke = Math.floor(t / 1900), ag = t - ke * 1900, yy = 38 - ag * sp; if (yy > -3) bubble(192 + Math.sin(ag / 300) * 3 + 6, yy, true, false); }
  }
  var DRAWERS = { pbFat: clam, pbSlow: jar, pbMore: machine, pbGold: pot, pbNet: net };
  function drawScene() {
    if (!sx) return; x_ = sx; var t = T(), nx = next(), keep = [], pulse = Math.floor(t / 400) % 2, y, i;
    backdrop(t);
    items().forEach(function (u) { var s = PART[u[0]].slot; if (u[0] === nx) { r(s * CW + 2, 0, CW - 4, FLOOR, pulse ? 'rgba(184,255,242,.16)' : 'rgba(184,255,242,.09)'); r(s * CW + 8, 0, CW - 16, FLOOR, 'rgba(184,255,242,.08)'); } });
    bubbles(t);
    items().forEach(function (u) { DRAWERS[u[0]](t, lv(u[0]), max(u[0])); });
    if (sel && PART[sel]) { var s2 = PART[sel].slot, a = Math.round(s2 * CW) + 1, b = Math.round((s2 + 1) * CW) - 2, c = '#FFE9B8'; [[a, 2], [b, 2], [a, FLOOR - 3], [b, FLOOR - 3]].forEach(function (q, k) { r(k % 2 ? q[0] - 5 : q[0], q[1], 6, 1, c); r(q[0], k > 1 ? q[1] - 5 : q[1], 1, 6, c); }); }
    // the buy show: a flash on the part, a ring of bubbles, sparks (and a gold rain when it is finished)
    for (i = 0; i < shows.length; i++) { var s = shows[i], uu = (t - s.t) / s.ms; if (uu > 1) continue; keep.push(s); if (uu < 0 || !s.scene) continue; var cx = (s.slot + .5) * CW, cy = 46, k2;
      if (uu < .3) r(s.slot * CW, 0, CW, FLOOR, 'rgba(255,255,255,' + (uu < .1 ? .7 : uu < .2 ? .4 : .2) + ')');
      for (k2 = 0; k2 < 12; k2++) { var an = k2 * .5236, rr = 6 + uu * 26; bubble(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * .8 - uu * 8, s.max || k2 % 3 === 0, k2 % 2); }
      if (s.max) for (k2 = 0; k2 < 14; k2++) { var gx = s.slot * CW + 3 + hash(k2, 3) * (CW - 6), gy = -6 + ((uu * 1.3 + hash(k2, 9)) % 1) * FLOOR; spark(gx, gy, '#FFE27A', k2 % 2 + 1); }
    }
    shows = frozen !== null ? shows : keep;
    // pearls flying from the purse (stage art pixels, the same grid)
    if (fxx) { fxx.clearRect(0, 0, 320, 180); for (i = 0; i < shows.length; i++) { var f = shows[i], q = (t - f.t) / f.ms; if (!f.pearl || q < 0 || q > 1) continue; var X = Math.round(f.x0 + (f.x1 - f.x0) * q * q), Y = Math.round(f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * f.arc);
      fxx.fillStyle = INK; fxx.fillRect(X - 1, Y - 2, 3, 5); fxx.fillRect(X - 2, Y - 1, 5, 3); fxx.fillStyle = '#D8F4FF'; fxx.fillRect(X - 1, Y - 1, 3, 3); fxx.fillStyle = '#fff'; fxx.fillRect(X - 1, Y - 1, 1, 1); fxx.fillStyle = '#5FB4DC'; fxx.fillRect(X + 1, Y + 1, 1, 1); } }
  }

  // ---------- small helpers
  function el(cls, css, html) { var d = document.createElement('div'); d.className = cls || ''; if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  function btn(fr, css, html, sz) { var d = el('ps-btn ps-tap', css + ';border-image-source:' + frame(fr)), i = el('ps-c', 'position:absolute;inset:-12px;font-size:' + (sz || 30) + 'px;color:#fff;gap:8px;white-space:nowrap', html); d.appendChild(i); d.inn = i; return d; }
  function later(ms, fn) { var id = setTimeout(function () { fn(); }, ms); timers.push(id); return id; }
  function wig(d) { if (!d) return; d.classList.remove('ps-wig'); void d.offsetWidth; d.classList.add('ps-wig'); }
  function q$(s) { return root ? root.querySelector(s) : null; }
  function style() {
    if (styled) return; styled = true;
    var OL = '3px 0 #2A1A0C,-3px 0 #2A1A0C,0 3px #2A1A0C,0 -3px #2A1A0C,3px 3px #2A1A0C,-3px 3px #2A1A0C,3px -3px #2A1A0C,-3px -3px #2A1A0C,0 6px #2A1A0C,3px 6px #2A1A0C,-3px 6px #2A1A0C';
    var OL2 = '2px 0 #2A1A0C,-2px 0 #2A1A0C,0 2px #2A1A0C,0 -2px #2A1A0C,2px 2px #2A1A0C,-2px 2px #2A1A0C,2px -2px #2A1A0C,-2px -2px #2A1A0C,0 4px #2A1A0C';
    var s = document.createElement('style'); s.id = 'ps-style'; s.textContent = [
      ".ps-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:'Jersey 25',sans-serif;font-weight:400;color:#2A1A0C;font-size:26px;line-height:1;letter-spacing:1px;background:rgba(2,4,12,.78);pointer-events:auto;user-select:none;-webkit-user-select:none;text-align:left}",
      ".ps-root *{box-sizing:border-box}.ps-cv{image-rendering:pixelated;display:block;flex:none}.ps-a{position:absolute}.ps-px{image-rendering:pixelated}",
      ".ps-c{display:flex;align-items:center;justify-content:center}.ps-tap{cursor:pointer}.ps-ol{text-shadow:" + OL + "}.ps-ol2{text-shadow:" + OL2 + "}",
      ".ps-board{position:absolute;left:40px;top:8px;width:1200px;height:632px;image-rendering:pixelated}.ps-first{animation:ps-in .2s steps(5) 1 both}",
      ".ps-btn{position:absolute;border:12px solid transparent;border-image-slice:4 fill;border-image-width:12px;image-rendering:pixelated}.ps-btn.ps-tap:active{transform:translateY(4px)}",
      ".ps-win{position:absolute;left:48px;top:80px;width:1104px;height:324px;background:#1A0E06;padding:4px;overflow:hidden}.ps-scene{width:1096px;height:360px;margin-top:-44px;image-rendering:pixelated;display:block}",
      ".ps-hit{position:absolute;top:4px;height:316px}",
      ".ps-plate{position:absolute;top:412px;width:212px;height:84px}.ps-plate.ps-sel{top:408px;outline:4px solid #FFE9B8;outline-offset:0}",
      ".ps-pn{position:absolute;left:0;right:0;top:4px;text-align:center;font-size:26px;color:#FFE9B8;white-space:nowrap;letter-spacing:0}.ps-gold .ps-pn{color:#2A1A0C;text-shadow:none}",
      ".ps-row{position:absolute;left:8px;right:8px;top:40px;height:32px;display:flex;align-items:center;justify-content:space-between;font-size:28px;color:#D8F4FF;white-space:nowrap}.ps-gold .ps-row{color:#2A1A0C;text-shadow:none}",
      ".ps-pips{display:flex;gap:4px}.ps-pips i{display:block;width:16px;height:16px;background:#2A1A0C;border:4px solid #2A1A0C}.ps-pips i.ps-f{background:#E6FBFF;border-color:#1F7F78}.ps-gold .ps-pips i.ps-f{background:#FFFFFF;border-color:#B3402A}",
      ".ps-cost{display:flex;align-items:center;gap:6px;color:#7CF29A}.ps-gold .ps-cost{color:#2A1A0C}.ps-cost.ps-no{color:#FF9A8A}.ps-next{position:absolute;left:50%;top:-40px;width:104px;margin-left:-52px;height:44px;z-index:3;image-rendering:pixelated;background-size:100% 100%;font-size:28px;color:#2A1A0C;text-shadow:none;white-space:nowrap;padding-bottom:6px;pointer-events:none;animation:ps-bob .68s steps(2) infinite}.ps-say b{font-weight:400;color:#1F6F3A;font-size:34px}.ps-chip{font-size:24px;background:#C8861A;color:#FFFFFF;padding:2px 10px 4px;margin-left:16px;vertical-align:6px;letter-spacing:1px}",
      ".ps-strip{position:absolute;left:52px;top:508px;width:1104px;height:108px;image-rendering:pixelated;background-size:100% 100%}",
      ".ps-name{position:absolute;left:28px;top:10px;font-size:38px;white-space:nowrap}.ps-say{position:absolute;left:28px;top:54px;font-size:30px;color:#4A2C13;white-space:nowrap;letter-spacing:0}",
      ".ps-stamp{position:absolute;right:40px;top:18px;border:6px solid #B3402A;color:#B3402A;font-size:44px;padding:0 14px 4px;background:rgba(243,226,179,.55);white-space:nowrap}.ps-slam{animation:ps-stamp .16s steps(4) 1 both}",
      ".ps-wig{animation:ps-wig .36s steps(8) 1}.ps-pop{animation:ps-pop .26s steps(6) 1}.ps-pulse{animation:ps-pulse .8s steps(4) infinite}.ps-shake{animation:ps-shake .2s steps(4) 1}",
      ".ps-float{position:absolute;z-index:9;font-size:52px;color:#FFE27A;pointer-events:none;white-space:nowrap;animation:ps-float .9s steps(14) 1 both}",
      ".ps-frozen *{animation-play-state:paused!important;animation-delay:calc(var(--ps-t,0) * -1ms)!important}",
      ".ps-fx{position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none;z-index:8}",
      "@keyframes ps-in{0%{transform:translateY(-24px)}60%{transform:translateY(4px)}100%{transform:translateY(0)}}",
      "@keyframes ps-pulse{50%{filter:brightness(1.25)}}@keyframes ps-bob{50%{transform:translateY(-4px)}}@keyframes ps-shake{0%{transform:translate(0,8px)}50%{transform:translate(0,-4px)}100%{transform:translate(0,0)}}",
      "@keyframes ps-wig{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}",
      "@keyframes ps-pop{0%{transform:scale(1.8)}60%{transform:scale(.9)}100%{transform:scale(1)}}",
      "@keyframes ps-stamp{0%{transform:scale(4);opacity:.3}100%{transform:scale(1);opacity:1}}",
      "@keyframes ps-float{0%{transform:translate(-50%,0) scale(.6);opacity:1}25%{transform:translate(-50%,-24px) scale(1.15);opacity:1}80%{opacity:1}100%{transform:translate(-50%,-64px) scale(1);opacity:0}}"
    ].join('\n'); document.head.appendChild(s);
  }

  // ---------- the board (board pixels; the board is at 40, 20 on the 1280 x 720 stage). The window is at 52, 84 and is 1096 x 360.
  function signature() { return pearls() + '|' + items().map(function (u) { return lv(u[0]) + '/' + max(u[0]) + '/' + price(u[0]); }).join(); }
  function pe(n, k) { var s = document.createElement('span'); s.style.cssText = 'display:inline-flex;align-items:center;gap:6px;white-space:nowrap'; s.appendChild(icon('pearl', k || 3)); s.insertAdjacentHTML('beforeend', '<span>' + fmt(n) + '</span>'); return s; }
  function render() {
    if (!root) return; var old = board, nx = next(), goal = nx ? null : cheapest(), r2, win, its = items();
    if (!sel || !item(sel)) sel = nx || cheapest() || (its[0] || [])[0] || null; sig = signature();
    board = el('ps-board' + (first ? ' ps-first' : ''), 'background:' + wood(300, 170) + ' 0 0/100% 100%'); first = false; r2 = board;
    board.onclick = function (e) { e.stopPropagation(); };
    r2.appendChild(el('ps-a ps-px', 'left:360px;top:-8px;width:480px;height:72px;background:' + wood(120, 18) + ' 0 0/100% 100%', '<div class="ps-c ps-ol" style="height:100%;font-size:52px;color:#FFD24A">BUBBLE WORKS</div>'));
    var x = btn(F_X, 'right:28px;top:16px;width:56px;height:56px', 'X', 36); x.className += ' ps-x'; x.onclick = function () { snd('ui_tap'); shut(); }; r2.appendChild(x);
    var pu = el('ps-btn ps-purse', 'left:868px;top:18px;width:216px;height:52px;border-image-source:' + frame(F_NAVY)), pi = el('ps-c', 'position:absolute;inset:-12px;gap:10px;font-size:34px;color:#D8F4FF;white-space:nowrap'); pi.appendChild(icon('pearl', 4)); pi.insertAdjacentHTML('beforeend', '<span>' + fmt(pearls()) + '</span>'); pu.appendChild(pi); r2.appendChild(pu);
    win = el('ps-win'); if (!scene) { scene = cv(W, H); scene.className = 'ps-scene'; sx = scene.getContext('2d'); } win.appendChild(scene); r2.appendChild(win);
    its.forEach(function (u) {
      var id = u[0], s = PART[id].slot, n = lv(id), m = max(id), fin = n >= m, p = price(id), can = !fin && pearls() >= p, isSel = sel === id, glow = id === nx, i, pips = '';
      var hit = el('ps-hit ps-tap', 'left:' + (4 + Math.round(s * CW * 4)) + 'px;width:' + Math.round(CW * 4) + 'px'); hit.setAttribute('data-id', id); hit.onclick = function () { choose(id); }; win.appendChild(hit);
      var pl = btn(fin ? F_GOLD : glow ? F_GO : F_WOOD, 'left:' + (52 + Math.round(s * CW * 4) + 4) + 'px', '', 26); pl.className += ' ps-plate' + (isSel ? ' ps-sel' : '') + (fin ? ' ps-gold' : '') + (glow && !isSel ? ' ps-pulse' : ''); pl.setAttribute('data-id', id);
      pl.inn.style.cssText = 'position:absolute;inset:-12px'; pl.inn.className = '';
      pl.inn.appendChild(el('ps-pn' + (fin ? '' : ' ps-ol2'), '', String(u[1]).toUpperCase()));
      for (i = 0; i < m; i++) pips += '<i class="' + (i < n ? 'ps-f' : '') + '"></i>';
      var row = el('ps-row' + (fin ? '' : ' ps-ol2'), '', '<span class="ps-pips">' + pips + '</span>');
      if (fin) { var d = el('ps-cost'); d.appendChild(icon('star', 2)); d.insertAdjacentHTML('beforeend', '<span>MAX</span>'); row.appendChild(d); } else { var c = el('ps-cost' + (can ? '' : ' ps-no')); c.appendChild(pe(p, 3)); row.appendChild(c); }
      pl.inn.appendChild(row); if (id === nx || id === goal) pl.appendChild(el('ps-next ps-c', 'background-image:' + paper(26, 11, 'gold', 4), 'NEXT')); pl.onclick = function () { choose(id); }; r2.appendChild(pl);
    });
    // ---- the strip: the chosen part in one sentence, and the one button
    var st = el('ps-strip', 'background-image:' + paper(274, 25, sel && done(sel) ? 'gold' : 'card', 9)); r2.appendChild(st);
    if (sel) {
      var u2 = item(sel), fin2 = done(sel), p2 = price(sel), can2 = !fin2 && pearls() >= p2;
      st.appendChild(el('ps-name', '', String(u2[1]).toUpperCase() + (sel === nx ? '<span class="ps-chip">NEXT: CHEAPEST YOU CAN BUY</span>' : sel === goal ? '<span class="ps-chip">NEXT GOAL</span>' : '')));
      st.appendChild(el('ps-say', '', (PART[sel].now ? PART[sel].now(lv(sel), fin2) : PART[sel].say) || String(u2[2] || '').toUpperCase()));
      if (fin2) st.appendChild(el('ps-stamp', '', 'FINISHED!'));
      else { var bb = btn(can2 ? F_GO : F_OFF, 'right:36px;top:16px;width:300px;height:68px', '', 38); bb.className += ' ps-buy' + (can2 ? ' ps-pulse' : ''); bb.inn.className += can2 ? ' ps-ol2' : ''; bb.inn.style.color = can2 ? '#FFFFFF' : '#B8A88E'; if (can2) { bb.inn.innerHTML = '<span>BUY</span>'; bb.inn.appendChild(pe(p2, 4)); } else bb.inn.innerHTML = '<span style="font-size:30px;letter-spacing:0;color:#FFB8A8">NEED ' + fmt(p2 - pearls()) + ' MORE</span>'; bb.onclick = function () { buy(bb); }; st.appendChild(bb); }
    }
    if (old) root.removeChild(old); root.insertBefore(board, root.firstChild); drawScene();
  }
  function choose(id) { if (!item(id)) return; if (sel === id) { snd('ui_tap', .4, 1.3); return; } snd('ui_tap'); sel = id; render(); }
  function shut() { var a = api; PEARLSHOP.close(); try { if (a && a.onClose) a.onClose(); } catch (e) { if (window.console) console.error(e); } }
  // BUY: the level changes at once (so closing in the middle loses nothing); the show is garnish.
  function buy(btnEl) {
    var id = sel, ok = false, p, need; if (!id || !api || !item(id)) return false; if (done(id)) { snd('ding', .5, .7); return false; } p = price(id); need = p - pearls();
    if (need > 0) ok = false; else { try { ok = !!api.onBuy(id); } catch (e) { if (window.console) console.error(e); } }
    if (!ok) { snd('ding', .5, .7); wig(btnEl); wig(q$('.ps-purse')); if (need > 0 && btnEl && btnEl.inn) { btnEl.inn.innerHTML = '<span style="font-size:30px;letter-spacing:0;color:#FFE9B8">NEED ' + fmt(need) + ' MORE</span>'; later(900, function () { if (root) render(); }); } return false; }
    var fin = done(id), s = PART[id].slot, now = T(), i, pur = q$('.ps-purse'), R0 = root.getBoundingClientRect(), sc = R0.width / 1280 || 1, pr = pur ? pur.getBoundingClientRect() : null, px = pr ? (pr.left + pr.width / 2 - R0.left) / sc / 4 : 250, py = pr ? (pr.top + pr.height / 2 - R0.top) / sc / 4 : 16;
    for (i = 0; i < 6; i++) shows.push({ pearl: 1, t: now + i * 25, ms: 240, x0: px, y0: py, x1: (92 + (s + .5) * CW * 4) / 4 + (i % 3 - 1) * 3, y1: (48 + 46 * 4) / 4, arc: 5 });
    shows.push({ scene: 1, slot: s, max: fin, t: now + 200, ms: fin ? K.showMs * 1.6 : K.showMs });
    snd('coins', .6, 1); later(200, function () { snd('unlock', fin ? .9 : .6, fin ? 1 : 1.2); if (fin) snd('fanfare', .5, 1); var w = q$('.ps-win'); if (w) { w.classList.remove('ps-shake'); void w.offsetWidth; w.classList.add('ps-shake'); } });
    render();
    var pl = q$('.ps-plate[data-id="' + id + '"]'); if (pl) pl.classList.add('ps-pop'); var stp = q$('.ps-stamp'); if (stp) stp.classList.add('ps-slam');
    var f = el('ps-float ps-ol', 'left:' + (92 + (s + .5) * CW * 4) + 'px;top:' + (fin ? 94 : 134) + 'px', fin ? 'FINISHED!' : (PART[id].yay || 'LEVEL UP!')); root.appendChild(f); later(900, function () { if (f.parentNode) f.parentNode.removeChild(f); });
    return true;
  }
  var lastT = -1;
  function loop() { raf = 0; if (!root) return; var t = T(); if (frozen === null ? Math.abs(t - lastT) >= 50 : t !== lastT) { lastT = t; drawScene(); } raf = requestAnimationFrame(loop); }
  function words() { if (!root) return 0; var n = 0, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), t; while ((t = w.nextNode())) { var s = t.textContent.trim(); if (s) n += s.split(/\s+/).length; } return n; }
  function minFont() { if (!root) return 0; var m = 999; root.querySelectorAll('*').forEach(function (e) { for (var i = 0; i < e.childNodes.length; i++) if (e.childNodes[i].nodeType === 3 && e.childNodes[i].textContent.trim()) { m = Math.min(m, parseFloat(getComputedStyle(e).fontSize)); break; } }); return m; }

  window.PEARLSHOP = {
    K: K, parts: PART,
    open: function (h, a) {
      if (root) PEARLSHOP.close();
      host = h; api = a || {}; style(); sel = null; first = true; shows = []; t0 = performance.now(); lastT = -1;
      root = el('ps-root'); fx = cv(320, 180); fx.className = 'ps-fx'; fxx = fx.getContext('2d'); root.appendChild(fx); host.appendChild(root); root.onclick = function () { snd('ui_tap'); shut(); };      /* a tap beside the board closes it, like the quest board */
      render(); raf = requestAnimationFrame(loop);
      poll = setInterval(function () { if (root && signature() !== sig) render(); }, 450);
    },
    close: function () {
      timers.forEach(function (id) { clearTimeout(id); }); timers = []; if (poll) { clearInterval(poll); poll = 0; } if (raf) { cancelAnimationFrame(raf); raf = 0; } shows = [];
      if (root && root.parentNode) root.parentNode.removeChild(root); root = null; board = null; scene = null; sx = null; fx = null; fxx = null; host = null; api = null; sel = null; frozen = null;
    },
    isOpen: function () { return !!root; },
    refresh: function () { if (root) render(); },
    test: {
      state: function () { var o = { open: !!root, sel: sel, next: root ? next() : null, pearls: root ? pearls() : 0, levels: {}, prices: {}, max: {}, busy: shows.length > 0, t: T() }; if (root) items().forEach(function (u) { o.levels[u[0]] = lv(u[0]); o.prices[u[0]] = price(u[0]); o.max[u[0]] = max(u[0]); }); return o; },
      pick: function (id) { if (!root || !item(id)) return false; sel = id; render(); return true; },
      buy: function () { if (!root) return false; return buy(q$('.ps-buy')); },
      seek: function (ms) { if (ms === null || ms === undefined) { if (frozen !== null) { t0 = performance.now() - frozen; frozen = null; } } else frozen = +ms; if (root) { root.classList.toggle('ps-frozen', frozen !== null); root.style.setProperty('--ps-t', String(frozen || 0)); } lastT = -1; drawScene(); },
      words: words, minFont: minFont
    }
  };
})();
