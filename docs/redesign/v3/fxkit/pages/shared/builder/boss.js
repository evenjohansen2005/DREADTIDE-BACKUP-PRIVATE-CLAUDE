/* THE BIG RIG: a boss drawn at pixel level (round three).
   The first Brasswick was the hero's rig blown up 3.5 times: smooth balloons beside a pixelled hero. This one is a puppet of DRAWN PIECES at the hero's
   own pixel size: hat, head (one per expression), coat front, epaulette, fist, bell, boot. Each piece is painted once, at load, into a letter stamp by the
   small paint program below (hard shapes, a fixed tone per shape, no gradient), with the eyes, teeth and buttons typed by hand. Only the four limb bones
   are made per pose (a flat shape with one shadow strip and one light strip). 1 boss pixel = 1 hero pixel.
   recipe: { rig: 'big', phase: 1 | 2 }.  pose: { px, py, lean, hx, hy, aF: [upper, fore], aB, w, face: 'sneer' | 'windup' | 'hurt' | 'rage', white, fx }
   angles: 0 = down, 90 = forward, 180 = up. w = where the weapon points (0 = up, clockwise). */
(function () {
  'use strict';
  var M = MAKER, R = RIG, D = Math.PI / 180;
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }
  // ---------- the paint program: a grid of letters
  function G(w, h) {
    var g = [], x, y, o = { w: w, h: h }; for (y = 0; y < h; y++) { g.push([]); for (x = 0; x < w; x++) g[y].push('.'); }
    function ok(x, y, clip) { return x >= 0 && y >= 0 && x < w && y < h && (!clip || clip.indexOf(g[y][x]) >= 0); }
    o.set = function (x, y, ch, clip) { x = Math.round(x); y = Math.round(y); if (ok(x, y, clip)) g[y][x] = ch; return o; };
    o.poly = function (q, ch, clip) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var inn = false, i, j = q.length - 1, px = x + .5, py = y + .5; for (i = 0; i < q.length; j = i++) if ((q[i][1] > py) !== (q[j][1] > py) && px < (q[j][0] - q[i][0]) * (py - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inn = !inn; if (inn && ok(x, y, clip)) g[y][x] = ch; } return o; };
    o.ell = function (cx, cy, rx, ry, ch, clip) { for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1 && ok(x, y, clip)) g[y][x] = ch; } return o; };
    o.rect = function (x0, y0, ww, hh, ch, clip) { for (var y = y0; y < y0 + hh; y++) for (var x = x0; x < x0 + ww; x++) if (ok(x, y, clip)) g[y][x] = ch; return o; };
    o.line = function (x0, y0, x1, y1, ch, clip, th) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1, i, a, b; th = th || 1; for (i = 0; i <= n; i++) for (a = 0; a < th; a++) for (b = 0; b < th; b++) o.set(Math.round(x0 + (x1 - x0) * i / n) + a, Math.round(y0 + (y1 - y0) * i / n) + b, ch, clip); return o; };
    o.path = function (pts, ch, clip, th) { for (var i = 1; i < pts.length; i++) o.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], ch, clip, th); return o; };
    o.blit = function (rows, x0, y0, clip) { rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) { var c = r.charAt(x); if (c === '.' || c === ' ') continue; if (ok(x0 + x, y0 + y, clip)) g[y0 + y][x0 + x] = c === '_' ? '.' : c; } }); return o; };
    // a hard band inside the edge: every `from` pixel that has the outside within n steps in direction (dx, dy) becomes `to`
    o.band = function (from, to, dx, dy, n) { var snap = g.map(function (r) { return r.slice(); }); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { if (from.indexOf(snap[y][x]) < 0) continue; for (var k = 1; k <= n; k++) { var X = x + dx * k, Y = y + dy * k; if (X < 0 || Y < 0 || X >= w || Y >= h || snap[Y][X] === '.') { g[y][x] = to; break; } } } return o; };
    o.rows = function () { return g.map(function (r) { return r.join(''); }); };
    o.stamp = function (name, ax, ay) { return M.stamp(name, o.rows(), { ax: ax, ay: ay }); };
    return o;
  }
  R.paintGrid = G;

  // ---------- hand-typed details
  var BUTTON = ['.yY.', 'yYUY', 'uyYy', '.uy.'];
  var MOUTH = {
    sneer: ['aaaaaaaaaaaaa.........', '............aaKKKKKKK.', '.............KBbBbBbK.', '..............KKKKKK..'],
    windup: ['.KKKKKKKKKKKKKKKKKKKK.', 'KBBbBBbBBbBBbBBbBBbBBK', 'KKKKKKKKKKKKKKKKKKKKKK', 'KbBbBBbBBbBBbBBbBBbBbK', '.KKKKKKKKKKKKKKKKKKKK.'],
    hurt: ['...KKKKKKK...', '..KrRRRRRrK..', '.KrRRRRRRRrK.', '.KrRRPPPRRrK.', '..KrRRRRRrK..', '...KKKKKKK...'],
    rage: ['.KKKKKKKKKKKKKKKKKKKK.', 'KBBbBBbBBbBBbBBbBBbBBK', 'KrBrrBrrBrrBrrBrrBrrBK', 'KrrRRRRRRRRRRRRRRRRrrK', 'KrRRRRRRPPPPPPRRRRRRrK', 'KrRRRRPPPPPPPPPPRRRRrK', 'KrBrrBrrBrrBrrBrrBrrBK', 'KBBbBBbBBbBBbBBbBBbBBK', '.KKKKKKKKKKKKKKKKKKKK.'],
    grit: ['.KKKKKKKKKKKKKKKKKKKK.', 'KBBbBBbBBbBBbBBbBBbBBK', 'KBBbBBbBBbBBbBBbBBbBBK', 'KKKKKKKKKKKKKKKKKKKKKK', 'KbBbBBbBBbBBbBBbBBbBbK', '.KKKKKKKKKKKKKKKKKKKK.'] };
  // one eye: a box with a heavy upper lid; the iris looks forward (to the right)
  function eye(h, x, y, w, hh, o) { o = o || {}; var X, Y;
    for (Y = 0; Y < hh; Y++) for (X = 0; X < w; X++) { var cut = (Y === hh - 1 && (X < 2 || X > w - 3)) || (Y === hh - 2 && hh > 3 && (X < 1 || X > w - 2)); if (cut) continue; h.set(x + X, y + Y, o.glow ? 'G' : X < 2 ? 'b' : 'B'); }
    if (o.glow) { for (X = 0; X < w; X++) { h.set(x + X, y, 'H'); if (X > 1 && X < w - 2) h.set(x + X, y + hh - 1, 'H'); } }
    else { var iw = o.iw || 4, ix = x + Math.round((w - iw) * (o.look === undefined ? .62 : o.look)); h.rect(ix, y, iw, hh, 'I'); h.rect(ix, y + hh - 1, iw, 1, 'i'); h.rect(ix + (iw > 3 ? 1 : 0), y + Math.max(0, Math.floor(hh / 2) - 1), iw > 3 ? 2 : iw > 2 ? 1 : iw, hh > 3 ? 2 : 1, 'K'); if (hh > 4) h.set(ix, y + 1, 'i'); }
    h.rect(x - 1, y - 2, w + 2, 2, 'K'); h.rect(x - 1, y, 1, hh - 1, 'K'); h.rect(x + w, y, 1, hh - 1, 'K'); for (X = 1; X < w - 1; X++) h.set(x + X, y + hh, 'a'); }
  var BROW = {   // [left brow, right brow] as four corners each
    sneer: [[[12, 14], [29, 18], [29, 21], [12, 18]], [[39, 15], [53, 10], [53, 14], [39, 19]]],
    windup: [[[12, 9], [28, 12], [28, 15], [12, 13]], [[40, 12], [53, 8], [53, 12], [40, 15]]],
    hurt: [[[12, 17], [28, 11], [29, 14], [12, 21]], [[39, 11], [53, 16], [53, 20], [39, 14]]],
    rage: [[[11, 9], [30, 18], [30, 22], [11, 14]], [[38, 18], [54, 7], [54, 12], [38, 22]]] };

  // ---------- THE HEAD, 56 x 52, one per expression. material A = hair (grey), B = skin
  function head(ex, ph2) {
    var h = G(56, 52), b = BROW[ex];
    h.poly([[9, 4], [45, 3], [52, 12], [53, 30], [50, 41], [42, 50], [20, 50], [10, 42], [5, 28], [5, 12]], 'c');
    h.ell(5.5, 27, 4.5, 6.5, 'c');                                                     // the ear
    h.band('c', 'b', -1, 0, 3).band('c', 'b', 0, 1, 2); h.ell(5.5, 27.5, 2, 3.5, 'b');
    h.poly([[46, 6], [51, 13], [52, 28], [49, 28], [48, 14], [44, 7]], 'd', 'c');        // the light side of the forehead
    h.rect(14, 16, 16, 11, 'b', 'c'); h.rect(39, 16, 13, 11, 'b', 'c');                  // eye sockets
    h.poly([[30, 26], [14, 30], [12, 34], [28, 32]], 'b', 'c');                         // the cheek fold
    // the nose: a wedge with a hard light plane and a dark underside
    h.poly([[33, 18], [38, 18], [43, 30], [42, 34], [32, 34], [31, 29]], 'c'); h.poly([[36, 18], [38, 18], [43, 30], [42, 33], [39, 31]], 'd'); h.line(33, 19, 31, 29, 'b'); h.rect(32, 33, 11, 2, 'b'); h.rect(39, 31, 3, 2, 'a'); h.rect(33, 31, 2, 2, 'a');
    // mutton chops: two grey masses that run into the moustache
    h.poly([[6, 15], [14, 14], [17, 30], [23, 40], [27, 51], [15, 51], [8, 44], [4, 30]], '2'); h.poly([[47, 20], [53, 17], [54, 31], [51, 43], [44, 51], [38, 51], [43, 41], [46, 31]], '2');
    h.band('2', '1', -1, 0, 2).band('2', '1', 0, 1, 2);
    h.path([[10, 17], [12, 30], [18, 46]], '3', '2', 2); h.path([[14, 18], [19, 36], [24, 48]], '1', '2'); h.path([[51, 21], [50, 34], [44, 48]], '3', '2', 2); h.path([[48, 24], [46, 38], [41, 49]], '1', '2');
    h.blit(['_.', '__', '_.'], 9, 49); h.blit(['._', '__'], 19, 50); h.blit(['_', '_'], 47, 50);                                     // a ragged lower edge
    // the moustache: two thick wings
    h.poly([[34, 34], [22, 35], [13, 41], [22, 43], [33, 39]], '3'); h.poly([[38, 34], [48, 35], [54, 40], [48, 42], [39, 39]], '3');
    h.path([[32, 37], [22, 39], [14, 41]], '2'); h.path([[40, 37], [48, 39], [53, 40]], '2'); h.path([[33, 39], [22, 43], [13, 41]], '1'); h.path([[39, 39], [48, 42], [54, 40]], '1'); h.rect(35, 34, 2, 4, '1');
    // brows
    h.poly(b[0], '2'); h.poly(b[1], '2'); h.line(b[0][3][0], b[0][3][1], b[0][2][0], b[0][2][1], 'K'); h.line(b[1][3][0], b[1][3][1], b[1][2][0], b[1][2][1], 'K'); h.line(b[0][0][0], b[0][0][1], b[0][1][0], b[0][1][1], '3'); h.line(b[1][0][0], b[1][0][1], b[1][1][0], b[1][1][1], '3');
    // eyes
    if (!ph2) {
      if (ex === 'sneer') { eye(h, 16, 22, 12, 3, { iw: 4 }); eye(h, 41, 21, 9, 4, { iw: 4 }); }
      else if (ex === 'windup') { eye(h, 15, 18, 13, 7, { iw: 4, look: .5 }); eye(h, 41, 17, 10, 7, { iw: 3, look: .5 }); }
      else if (ex === 'hurt') { h.path([[16, 20], [26, 24], [16, 27]], 'K', null, 2); eye(h, 41, 19, 10, 7, { iw: 2, look: .4 }); h.blit(['.g.', 'gWg', 'gWg', '.g.'], 31, 8); }
      else { eye(h, 17, 24, 11, 3, { glow: 1 }); eye(h, 41, 24, 9, 3, { glow: 1 }); h.path([[20, 6], [23, 9], [21, 11], [25, 13]], 'a'); h.path([[44, 5], [42, 8], [45, 10]], 'a'); }
      h.path([[14, 12], [22, 31]], 'b', 'c');                                             // an old scar through the back brow (skin only)
    }
    // the mouth
    var mk = ph2 && ex === 'sneer' ? 'grit' : ex, mo = MOUTH[mk], mx = mk === 'hurt' ? 30 : mk === 'sneer' ? 25 : 24, my = mk === 'rage' ? 41 : mk === 'hurt' ? 42 : 42;
    h.rect(23, 44, 22, 5, 'c', 'c12'); h.blit(mo, mx, my); if (mk !== 'rage') { h.rect(30, 49, 10, 1, 'b', 'c'); h.rect(34, 48, 2, 2, 'b', 'c'); }
    return h.stamp('bw_head_' + ex + (ph2 ? '2' : ''), 28, 27);
  }
  // ---------- THE HAT: a bicorne seen side-on, 96 x 36. A = cloth, gold = trim and the bell badge
  function hat() {
    var h = G(96, 37);
    h.poly([[2, 31], [9, 21], [24, 10], [42, 3], [57, 3], [73, 9], [88, 20], [94, 29], [89, 35], [71, 31], [48, 29], [26, 31], [8, 36]], '2');
    h.band('2', 'Y', 0, -1, 2); h.band('2', 'u', 0, -1, 1); h.band('2', '1', 0, 1, 3);
    h.poly([[44, 6], [60, 6], [78, 14], [86, 22], [70, 16], [52, 12]], '3', '2');           // the lit plane of the front flap
    h.path([[10, 27], [28, 23], [48, 21], [70, 22], [88, 27]], '1', '23');                  // the fold of the flap
    h.path([[12, 29], [8, 33]], '1', '2'); h.path([[86, 28], [90, 33]], '1', '2');
    h.blit(['..uuu..', '.uyYyu.', '.uyYYu.', 'uyyYYyu', 'uyYYYYu', 'uuuuuuu', '..uYu..'], 46, 12);       // the bell badge
    h.path([[42, 14], [38, 22], [42, 24]], 'u'); h.path([[56, 14], [60, 22], [56, 24]], 'u');
    return h.stamp('bw_hat', 48, 34);
  }
  // ---------- THE COAT FRONT, 92 x 80. A = coat cloth, C = the plastron (chest panel), B = skin (phase 2 only)
  function coat(ph2) {
    var c = G(92, 80), i;
    c.poly([[14, 4], [40, 0], [58, 0], [80, 5], [90, 16], [91, 36], [85, 53], [81, 60], [86, 79], [8, 79], [12, 60], [7, 52], [2, 34], [4, 14]], '2');
    c.band('2', '1', -1, 0, 6); c.band('2', '3', 1, 0, 3); c.band('2', '3', 0, -1, 2);
    c.poly([[8, 41], [30, 49], [50, 51], [84, 43], [83, 53], [50, 56], [10, 53]], '1', '23');   // the shadow under the chest
    c.path([[9, 26], [16, 36], [27, 43]], '0', '123'); c.path([[11, 20], [22, 30], [33, 36]], '1', '23'); c.path([[86, 24], [80, 34], [74, 40]], '1', '23'); c.path([[88, 30], [83, 40]], '0', '123');   // folds from the armpits
    // the plastron: a buttoned chest panel
    c.poly([[36, 2], [68, 2], [72, 28], [64, 52], [46, 52], [38, 28]], 'x'); c.poly([[36, 2], [41, 2], [43, 28], [50, 52], [46, 52], [38, 28]], 'q'); c.poly([[64, 4], [68, 4], [71, 27], [65, 46]], 'z', 'x');
    c.path([[36, 2], [38, 28], [46, 52], [64, 52], [72, 28], [68, 2]], 'K');
    for (i = 0; i < 4; i++) { c.blit(BUTTON, 43 + i, 8 + i * 11); c.blit(BUTTON, 62 - i, 8 + i * 11); c.path([[48 + i, 10 + i * 11], [60 - i, 10 + i * 11]], 'q', 'x'); }
    c.poly([[30, 0], [42, 0], [38, 11]], '3'); c.poly([[56, 0], [70, 0], [66, 11]], '3'); c.path([[30, 0], [38, 11], [42, 0]], 'K'); c.path([[56, 0], [66, 11], [70, 0]], 'K');   // the collar
    // the belt and its buckle
    c.rect(0, 54, 92, 7, 'L', '0123xqzK'); c.rect(0, 59, 92, 2, 'l', 'L'); c.rect(0, 53, 92, 1, 'K', '0123xqz'); c.rect(0, 61, 92, 1, 'K', '0123');
    c.blit(['uuuuuuuuuuuuu', 'uYYYYYYYYYYYu', 'uYyyyyyyyyyYu', 'uYyllllllluYu', 'uYyllllllluYu', 'uYyllllllluYu', 'uYyuuuuuuuuYu', 'uYYYYYYYYYYYu', 'uuuuuuuuuuuuu'], 48, 53); c.rect(54, 56, 2, 3, 'U');
    // the skirt of the coat
    c.path([[54, 62], [53, 79]], 'K', null, 2); [22, 36, 68, 78].forEach(function (x, j) { c.path([[x, 63], [x + (j < 2 ? -3 : 3), 79]], '1', '23'); }); c.band('23', '1', 0, 1, 2);
    c.path([[15, 50], [26, 52]], '0', '123'); c.path([[70, 51], [80, 49]], '0', '123');
    if (ph2) {       // THE CRACKED BELL: the plastron is torn off, the chest is bare and split by a glowing crack, chains hold the coat together
      c.poly([[50, 2], [68, 2], [72, 28], [64, 52], [56, 52], [50, 30]], 'c'); c.poly([[50, 2], [54, 2], [54, 30], [58, 52], [56, 52], [50, 30]], 'b'); c.path([[52, 26], [62, 30], [70, 26]], 'b', 'c'); c.path([[66, 4], [69, 26], [64, 46]], 'd', 'c');
      c.path([[50, 2], [48, 10], [52, 16], [49, 26], [53, 36], [50, 44], [56, 52]], 'K');
      c.path([[60, 6], [57, 14], [62, 20], [58, 28], [63, 36], [60, 46]], 'G', 'cbd', 2); c.path([[59, 6], [56, 14], [61, 20], [57, 28], [62, 36], [59, 46]], 'H', 'cbd'); c.path([[62, 20], [67, 22]], 'G', 'cbd'); c.path([[58, 28], [54, 31]], 'G', 'cbd');
      c.blit(['....', '....', '....', '....'], 0, 0); [1, 3].forEach(function (k) { c.rect(43 + k, 8 + k * 11, 4, 4, 'q'); });       // two buttons gone
      function chain(x0, y0, x1, y1) { var n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 4), k; for (k = 0; k <= n; k++) { var X = Math.round(x0 + (x1 - x0) * k / n), Y = Math.round(y0 + (y1 - y0) * k / n); c.blit(k % 2 ? ['KKKK', 'KSsK', 'KstK', 'KKKK'] : ['.KK.', 'KssK', 'KttK', '.KK.'], X - 2, Y - 2, '0123xqzcbdKLlGHYyuU'); } }
      chain(8, 12, 84, 50); chain(84, 10, 10, 48);
      [[8, 79], [20, 79], [34, 79], [62, 79], [76, 79]].forEach(function (p, j) { c.poly([[p[0], 80], [p[0] + 5, 80 - 7 - (j % 2) * 4], [p[0] + 10, 80]], '.'); }); c.band('123', '0', 0, 1, 1);
    }
    return c.stamp('bw_coat' + (ph2 ? '2' : ''), 46, 79);
  }
  function epaulette() { var e = G(30, 20), x; e.poly([[2, 10], [6, 3], [15, 0], [24, 3], [28, 10], [28, 12], [2, 12]], 'y'); e.band('y', 'Y', 0, -1, 2); e.band('y', 'u', -1, 0, 2); e.rect(18, 3, 4, 2, 'U'); e.rect(2, 11, 27, 1, 'u');
    for (x = 2; x < 28; x += 2) { e.rect(x, 12, 2, 7 - (x % 4 === 0 ? 1 : 0), x % 4 === 0 ? 'y' : 'u'); e.set(x, 12, 'Y'); } return e.stamp('bw_epaul', 15, 10); }
  // ---------- THE FIST, 26 x 24: four stacked fingers at the front, the thumb across. B = skin
  function fist() { var f = G(26, 24); f.poly([[5, 2], [16, 0], [24, 3], [25, 19], [20, 23], [7, 23], [1, 17], [1, 7]], 'c'); f.band('c', 'b', -1, 0, 2).band('c', 'b', 0, 1, 2); f.band('c', 'd', 0, -1, 2);
    [6, 11, 16].forEach(function (y) { f.path([[14, y], [24, y]], 'a'); }); [3, 8, 13, 18].forEach(function (y) { f.rect(22, y, 2, 2, 'd', 'c'); }); f.path([[14, 2], [14, 20]], 'b', 'c');
    f.poly([[6, 12], [17, 11], [20, 15], [9, 19]], 'd'); f.path([[6, 12], [9, 19], [20, 15]], 'a'); f.path([[17, 11], [20, 15]], 'a'); return f.stamp('bw_fist', 13, 12); }
  // ---------- THE TOLL BELL, a giant hand bell that points up from the grip. 46 x 64, gold letters; the grip is wood
  function bell() { var b = G(46, 64);
    b.rect(19, 44, 8, 20, 'N'); b.rect(19, 44, 2, 20, 'n'); b.rect(25, 46, 1, 16, 'M'); b.rect(18, 61, 10, 3, 'u'); b.rect(19, 61, 8, 1, 'Y'); b.rect(17, 42, 12, 3, 'y'); b.rect(17, 42, 12, 1, 'Y'); b.rect(17, 44, 12, 1, 'u');
    b.ell(23, 5, 5, 4.5, 's'); b.rect(21, 3, 3, 2, 'S'); b.ell(21.5, 7, 3, 2, 't', 's');                                                // the clapper peeks out of the mouth
    b.poly([[17, 42], [29, 42], [32, 34], [35, 22], [39, 13], [45, 9], [45, 6], [1, 6], [1, 9], [7, 13], [11, 22], [14, 34]], 'y');
    b.band('y', 'u', -1, 0, 5); b.poly([[30, 12], [34, 12], [30, 24], [27, 38], [25, 38], [27, 24]], 'Y', 'y'); b.poly([[32, 13], [33, 13], [30, 22], [29, 22]], 'U', 'Y');
    b.rect(1, 6, 44, 3, 'Y', 'yu'); b.rect(1, 9, 44, 1, 'u', 'yuY'); b.rect(30, 6, 6, 2, 'U'); b.rect(0, 27, 46, 1, 'u', 'yY'); b.rect(0, 29, 46, 2, 'Y', 'y'); b.rect(0, 31, 46, 1, 'u', 'yY');
    b.blit(['.uuu.', 'u...u', 'u.u.u', 'u...u', '.uuu.'], 18, 17, 'y');
    return b.stamp('bw_bell', 23, 56); }
  // phase 2: the bell is cracked and he wears it. 62 x 44, sits over the head down to the eyes; one eye burns through a broken hole
  function helmet(ex) { var b = G(62, 46);
    b.rect(26, 0, 10, 4, 'y'); b.rect(26, 0, 10, 1, 'Y'); b.rect(26, 3, 10, 1, 'u');
    b.poly([[22, 4], [40, 4], [46, 12], [50, 26], [56, 36], [60, 40], [60, 45], [2, 45], [2, 40], [6, 36], [12, 26], [16, 12]], 'y');
    b.band('y', 'u', -1, 0, 5); b.poly([[40, 10], [43, 12], [46, 26], [50, 36], [46, 36], [42, 26]], 'Y', 'y'); b.poly([[42, 14], [43, 14], [46, 26], [45, 26]], 'U', 'Y');
    b.rect(2, 41, 58, 4, 'Y', 'yu'); b.rect(2, 40, 58, 1, 'u', 'yuY'); b.rect(44, 42, 8, 2, 'U'); b.rect(0, 20, 62, 1, 'u', 'yY'); b.rect(0, 22, 62, 2, 'Y', 'y'); b.rect(0, 24, 62, 1, 'u', 'yY');
    // the crack, with fire behind it
    var cr = [[35, 4], [32, 11], [37, 17], [31, 25], [36, 31]]; b.path(cr.map(function (p) { return [p[0] + 1, p[1]]; }), 'H', null, 2); b.path(cr, 'G'); b.path(cr.map(function (p) { return [p[0] - 1, p[1]]; }), 'K'); b.path([[37, 17], [42, 19]], 'K'); b.path([[31, 25], [26, 27]], 'K');
    // the broken eye hole
    b.poly([[36, 31], [44, 26], [50, 28], [55, 33], [53, 39], [45, 41], [38, 38]], 'K');
    if (ex === 'hurt') { b.path([[42, 30], [50, 37]], 'H', null, 2); b.path([[50, 30], [42, 37]], 'H', null, 2); }
    else if (ex === 'sneer') { b.rect(41, 33, 10, 3, 'G'); b.rect(41, 32, 10, 1, 'H'); b.rect(42, 36, 8, 1, 'H'); }
    else { b.poly([[40, 34], [44, 30], [50, 30], [53, 34], [50, 38], [43, 38]], 'G'); b.path([[40, 34], [44, 30], [50, 30], [53, 34]], 'H'); if (ex === 'rage') { b.path([[50, 29], [53, 24], [51, 20], [54, 15]], 'H', null, 2); b.path([[51, 28], [54, 24], [52, 20]], 'G'); b.path([[45, 29], [44, 25]], 'H'); } }
    return b.stamp('bw_helm_' + ex, 31, 45); }
  // ---------- THE BOOT, 38 x 26, points right. A = leather
  function boot() { var b = G(38, 26);
    b.poly([[5, 0], [23, 0], [24, 13], [34, 16], [37, 20], [37, 26], [4, 26], [4, 12]], '2'); b.band('2', '1', -1, 0, 3); b.poly([[17, 6], [20, 6], [21, 14], [18, 14]], '3', '2'); b.poly([[24, 15], [33, 17], [34, 19], [24, 18]], '3', '2');
    b.rect(3, 0, 22, 5, '3'); b.rect(3, 0, 22, 1, '4'); b.rect(3, 5, 22, 1, '0'); b.rect(3, 0, 3, 5, '2');
    b.poly([[29, 16], [34, 16], [37, 20], [37, 23], [28, 23]], 'y'); b.rect(30, 16, 5, 1, 'Y'); b.rect(34, 18, 2, 2, 'U'); b.path([[28, 16], [28, 23]], 'u');
    b.rect(4, 23, 34, 3, '0'); b.rect(4, 23, 9, 3, '1'); b.rect(4, 11, 20, 2, 'u'); b.rect(12, 10, 4, 4, 'Y'); b.rect(13, 11, 2, 2, 'u');
    return b.stamp('bw_boot', 14, 25); }
  function ball() { var b = G(26, 26); b.ell(13, 13, 12.5, 12.5, 's'); b.band('s', 't', -1, 0, 4).band('s', 't', 0, 1, 4); b.ell(17, 8, 5, 4, 'S', 's'); b.rect(17, 6, 3, 2, 'T'); b.path([[4, 13], [22, 13]], 't', 's'); b.rect(11, 0, 4, 3, 't');
    [[0, 12], [23, 12], [12, 23]].forEach(function (p, i) { b.blit(i === 2 ? ['sss', 'KsK', '.K.'] : i ? ['sK.', 'ssK', 'sK.'] : ['.Ks', 'Kss', '.Ks'], p[0], p[1]); }); return b.stamp('bw_ball', 13, 2); }
  function queue() { var q = G(18, 14); q.poly([[17, 2], [10, 1], [3, 5], [0, 11], [4, 13], [9, 8], [17, 8]], '2'); q.band('2', '1', 0, 1, 2); q.path([[15, 3], [8, 4], [3, 9]], '3', '2'); q.rect(11, 1, 3, 8, 'x'); q.rect(11, 1, 1, 8, 'q'); return q.stamp('bw_queue', 17, 5); }

  var ST = null, EX = ['sneer', 'windup', 'hurt', 'rage'];
  function stamps() { if (ST) return ST; ST = { head: {}, head2: {}, helm: {}, hat: hat(), coat: coat(0), coat2: coat(1), epaul: epaulette(), fist: fist(), bell: bell(), boot: boot(), ball: ball(), queue: queue() };
    EX.forEach(function (e) { ST.head[e] = head(e, 0); ST.head2[e] = head(e, 1); ST.helm[e] = helmet(e); }); return ST; }
  var shc = {}; function sheared(s, k) { k = Math.round(k * 8) / 8; if (!k) return s; var key = s.name + k; return shc[key] || (shc[key] = M.turn(s, { shear: k })); }

  // ---------- the puppet
  R.big = function (rc, P) {
    P = P || {}; var S = stamps(), ph2 = rc.phase === 2, parts = [], own = 'body';
    var coatM = rc.coat || 'wine', skin = rc.skin || 'skin3', hairM = rc.hairM || 'hgrey', trim = 'mustard', legM = rc.legs || 'slate';
    function add(p) { p.own = own; parts.push(p); return p; }
    function poly(q, m, z, g, e) { return add(mix({ t: 'poly', q: q, m: m, z: z, g: g }, e)); }
    function ell(c, rx, ry, m, z, g, e) { return add(mix({ t: 'ell', x: c[0], y: c[1], rx: rx, ry: ry, m: m, z: z, g: g }, e)); }
    function st(sp, c, m, z, g, e) { return add(mix({ t: 'st', s: sp, x: Math.round(c[0]) - sp.ax, y: Math.round(c[1]) - sp.ay, m: m, z: z, g: g, ln: 2 }, e)); }
    function dir(a) { return [Math.sin(a * D), Math.cos(a * D)]; }
    // one limb bone: a flat shape, a shadow strip on the dark side, a light strip on the lit side (the light is top right)
    function limb(A, B, w0, w1, m, z, g, o) { o = o || {}; var dx = B[0] - A[0], dy = B[1] - A[1], l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l, s = nx * .6 - ny * .8 > 0 ? 1 : -1; nx *= s; ny *= s;
      function quad(f0, f1, t0, t1, tone, zz, mm) { return poly([[A[0] + dx * t0 + nx * w0 / 2 * f0, A[1] + dy * t0 + ny * w0 / 2 * f0], [A[0] + dx * t1 + nx * w1 / 2 * f0, A[1] + dy * t1 + ny * w1 / 2 * f0], [A[0] + dx * t1 + nx * w1 / 2 * f1, A[1] + dy * t1 + ny * w1 / 2 * f1], [A[0] + dx * t0 + nx * w0 / 2 * f1, A[1] + dy * t0 + ny * w0 / 2 * f1]], mm || m, zz, g, { tone: tone, wh: o.wh }); }
      ell(A, w0 / 2, w0 / 2, m, z, g, { tone: 2 }); ell(B, w1 / 2, w1 / 2, m, z, g, { tone: 2 }); ell([B[0] - nx * w1 * .12, B[1] - ny * w1 * .12], w1 / 2 * .8, w1 / 2 * .8, m, z + .005, g, { tone: 1, in: { t: 'ell', x: B[0], y: B[1], rx: w1 / 2, ry: w1 / 2 } });
      quad(-1, 1, 0, 1, 2, z + .01); quad(-1, -.34, 0, 1, 1, z + .02); quad(.42, .72, .08, .9, 3, z + .03);
      if (o.folds) { quad(-.2, 1, .8, .86, 1, z + .04); quad(.1, 1, .64, .68, 1, z + .04); }
      if (o.cuff) { quad(-1.12, 1.12, .76, 1, 2, z + .05, o.cuff); quad(-1.12, -.3, .76, 1, 1, z + .06, o.cuff); quad(.3, .8, .8, .96, 3, z + .07, o.cuff); }
      if (o.wraps) [.2, .42, .64, .86].forEach(function (t, i) { quad(-1.1, 1.1, t - .05, t + .05, 2 - (i % 2), z + .05, o.wraps); quad(.2, .8, t - .05, t, 3, z + .06, o.wraps); });
      return quad; }
    var gY = 0, H = [(P.px || 0) * 3, -54 + (P.py || 0) * 3], lean = (P.lean || 0), lv = dir(180 - lean), C = [H[0] - lv[0] * 66 * -1, H[1] + lv[1] * 66];   // the shoulder line
    C = [H[0] + Math.sin(lean * D) * 66, H[1] - Math.cos(lean * D) * 66];
    var SF = [C[0] + 31, C[1] + 9], SB = [C[0] - 35, C[1] + 10], hc = [C[0] + 7 + (P.hx || 0) + lean * .25, C[1] - 22 + (P.hy || 0)], ex = P.face && EX.indexOf(P.face) >= 0 ? P.face : 'sneer';
    function arm(Sh, a, front) { var d1 = dir(a[0]), d2 = dir(a[1]), E = [Sh[0] + d1[0] * 30, Sh[1] + d1[1] * 30], W = [E[0] + d2[0] * 27, E[1] + d2[1] * 27], Hd = [W[0] + d2[0] * 9, W[1] + d2[1] * 9], z = front ? 15 : 2, g = front ? 4 : 5, bare = ph2 && front;
      own = 'body'; limb(Sh, E, 27, 23, bare ? skin : coatM, z, g, { folds: !bare }); limb(E, W, 23, 20, bare || ph2 ? skin : coatM, z + .2, g, bare ? { wraps: 'iron' } : ph2 ? {} : { cuff: 'brass', folds: 1 });
      if (ph2 && !front) { var dq = dir(a[0] + 90); poly([[E[0] + dq[0] * 14, E[1] + dq[1] * 14], [E[0] + d2[0] * 9 + dq[0] * 6, E[1] + d2[1] * 9 + dq[1] * 6], [E[0] + dq[0] * 2, E[1] + dq[1] * 2], [E[0] + d2[0] * 11 - dq[0] * 5, E[1] + d2[1] * 11 - dq[1] * 5], [E[0] - dq[0] * 14, E[1] - dq[1] * 14]], coatM, z + .3, g, { tone: 1 }); }
      return { E: E, W: W, hand: Hd, d: d2 }; }
    function leg(hipX, footX, front) { var hp = [H[0] + hipX, H[1] + 2], an = [footX, -17], l1 = 25, l2 = 23, dx = an[0] - hp[0], dy = an[1] - hp[1], d = Math.min(l1 + l2 - .5, Math.sqrt(dx * dx + dy * dy)), a0 = Math.atan2(dy, dx), ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), aa = Math.acos(Math.max(-1, Math.min(1, ca))), K = [hp[0] + Math.cos(a0 - aa) * l1, hp[1] + Math.sin(a0 - aa) * l1], z = front ? 5 : 4, g = front ? 7 : 6;
      own = 'legs'; limb(hp, K, 36, 30, legM, z, g, {}); limb(K, an, 29, 25, legM, z + .2, g, { folds: 1 }); st(S.boot, [footX, gY], 'black', z + .5, g + 2, {}); }
    var AB = arm(SB, P.aB || [-20, 50], 0); leg(-15, -36 + (P.fB ? P.fB[0] * 3 : 0), 0); leg(17, 30 + (P.fF ? P.fF[0] * 3 : 0), 1);
    own = 'body'; st(S.fist, AB.hand, skin, 3, 12, { m2: skin, flip: 0 });
    own = 'coat'; st(sheared(ph2 ? S.coat2 : S.coat, Math.tan(lean * D)), [H[0], H[1] + 14], coatM, 10, 1, { m2: skin, m3: trim, mG: 'f_molten' });
    st(S.epaul, [SB[0] - 2, SB[1] - 11], 'brass', 9, 13, {}); if (!ph2) st(S.epaul, [SF[0] + 7, SF[1] - 9], 'brass', 11.5, 14, {});
    own = 'body'; if (!ph2) st(S.queue, [hc[0] - 21, hc[1] + 6], hairM, 11, 15, { m3: coatM });
    st((ph2 ? S.head2 : S.head)[ex], hc, hairM, 12, 2, { m2: skin, mI: 'hred', mG: 'f_molten' });
    own = 'hat'; if (ph2) st(S.helm[ex], [hc[0] - 1, hc[1] + 2], 'brass', 13, 3, { mG: 'f_molten' }); else st(S.hat, [hc[0] - 3, hc[1] - 14], coatM, 13, 3, {});
    var AF = arm(SF, P.aF || [30, 95], 1), wa = P.w === undefined ? 26.57 : P.w, tip = AF.hand, wps = [];
    own = 'weapon';
    if (P.noWpn || rc.noWpn) { /* the bell is put away (palm, or the draw option noWeapon) */ } else if (ph2) { var wd = dir(180 - wa), n = 7, k, end = [AF.hand[0] + wd[0] * 44, AF.hand[1] + wd[1] * 44 + (P.slack === undefined ? 10 : P.slack)];
      for (k = 1; k < n; k++) { var t = k / n, sag = Math.sin(t * 3.1416) * (P.slack === undefined ? 6 : P.slack * .6); wps.push(ell([AF.hand[0] + (end[0] - AF.hand[0]) * t, AF.hand[1] + (end[1] - AF.hand[1]) * t + sag], 3.4, 3.4, 'iron', 17 + k * .01, 20 + k, { tone: k % 2 ? 2 : 1, ln: 2 })); }
      wps.push(st(S.ball, end, 'iron', 17.5, 10, {})); tip = [end[0], end[1] + 11]; }
    else { var bs = M.point(S.bell, wa), bd = dir(180 - bs.ang); wps.push(st(bs, AF.hand, 'brass', 17, 10, {})); tip = [AF.hand[0] + bd[0] * 50, AF.hand[1] + bd[1] * 50]; }
    own = 'body'; var fp = st(S.fist, AF.hand, skin, 18, 11, { m2: skin });
    // effects
    own = 'fx';
    (P.fx || []).forEach(function (f) { var cx = (f.at === 'tip' ? tip[0] : f.at === 'hand' ? AF.hand[0] : H[0]) + (f.x || 0), cy = (f.at === 'tip' ? tip[1] : f.at === 'hand' ? AF.hand[1] : f.at === 'ground' ? 0 : C[1]) + (f.y || 0), i;
      if (f.k === 'burst') { for (i = 0; i < (f.n || 8); i++) { var ab = 6.2832 * i / (f.n || 8) + (f.rot || 0), wd2 = .16; poly([[cx + Math.cos(ab - wd2) * f.r0, cy + Math.sin(ab - wd2) * f.r0], [cx + Math.cos(ab) * f.r, cy + Math.sin(ab) * f.r], [cx + Math.cos(ab + wd2) * f.r0, cy + Math.sin(ab + wd2) * f.r0]], i % 2 ? (ph2 ? 'f_molten' : 'brass') : 'fxw', 30, 40, { fx: 1, tone: i % 2 ? 3 : 4, norim: 1, clipY: f.at === 'ground' ? 0 : undefined }); } if (f.core) ell([cx, cy], f.core, f.core, 'fxw', 30.2, 40, { fx: 1, tone: 4, norim: 1 }); }
      if (f.k === 'ring') { var ro = { t: 'ell', x: cx, y: cy, rx: f.r - 2.5, ry: (f.r - 2.5) * (f.flat || 1), m: 'fxw' }, rp = ell([cx, cy], f.r, f.r * (f.flat || 1), ph2 ? 'f_molten' : 'brass', 29, 40, { fx: 1, tone: 3, norim: 1 }); R.prepOut(ro); rp.out = ro; }
      if (f.k === 'dust') { for (i = 0; i < 5; i++) ell([cx - 20 + i * 10, -3 - (i % 2) * 3], 7 - (i % 2) * 2, 5, 'white', 3, 41, { fx: 1, tone: 3 - (i % 2), norim: 1, clipY: 0 }); } });
    if (P.white) { wps.forEach(function (p) { p.wh = 1; }); var sr = P.white2 ? 12 : 17, sa, k2; for (k2 = 0; k2 < 4; k2++) { sa = k2 * 1.5708 + (P.white2 ? .785 : 0); poly([[tip[0] + Math.cos(sa - .5) * 3, tip[1] + Math.sin(sa - .5) * 3], [tip[0] + Math.cos(sa) * sr, tip[1] + Math.sin(sa) * sr], [tip[0] + Math.cos(sa + .5) * 3, tip[1] + Math.sin(sa + .5) * 3]], 'tell', 31, 60, { fx: 1, tone: 4, norim: 1 }); } ell(tip, 3.5, 3.5, 'tell', 31.1, 60, { fx: 1, tone: 4, norim: 1 }); }
    return { parts: parts, hand: AF.hand, off: AB.hand, head: hc, chest: [C[0], C[1] + 30], top: hc[1] - 40, tip: tip };
  };
  var build0 = R.build; R.build = function (rc, pose, opt) { return rc.rig === 'big' ? R.big(rc, pose, opt) : build0(rc, pose, opt); };

  // ---------- the boss's own poses
  var B1 = { px: 0, py: 0, lean: 4, aF: [42, 112], w: 180, aB: [-24, 38], face: 'sneer' }, B2 = { px: 0, py: 1, lean: 10, aF: [30, 80], w: 153.43, aB: [-40, 60], face: 'sneer', slack: 8 };
  R.BIGANIM = {
    idle: function (S) { var f = [], i, br = [0, 0, .5, 1, 1, 1, .5, 0]; for (i = 0; i < 8; i++) f.push([mix(S, { py: S.py + br[i] * .7, hy: br[i] > .6 ? 1 : 0, aF: [S.aF[0] - br[i] * 2, S.aF[1] - br[i] * 3], aB: [S.aB[0] - br[i] * 3, S.aB[1] - br[i] * 3], ph: i / 8 }), 1]); return f; },
    attack: function (S, p2) { return p2 ? [[mix(S, { px: -2, py: 1.5, lean: -8, aF: [-150, 170], w: 296.57, slack: 2, aB: [50, 100], face: 'windup' }), 2],
        [mix(S, { px: 4, py: 2, lean: 18, aF: [80, 95], w: 116.57, slack: 0, aB: [-50, 20], face: 'rage', fx: [{ k: 'burst', at: 'tip', r0: 8, r: 30, n: 8, core: 9 }] }), 1],
        [mix(S, { px: 5, py: 3, lean: 22, aF: [55, 70], w: 153.43, slack: 0, aB: [-55, 10], face: 'rage', fx: [{ k: 'ring', at: 'tip', r: 26, flat: .4 }, { k: 'dust', at: 'tip' }] }), 2],
        [mix(S, { px: 3, py: 2, lean: 14, aF: [40, 70], aB: [-40, 40], face: 'sneer' }), 2]]
      : [[mix(S, { px: -2, py: 1.5, lean: -7, aF: [165, -160], w: 333.43, aB: [50, 100], face: 'windup' }), 2],
        [mix(S, { px: 4, py: 2, lean: 17, aF: [84, 92], w: 90, aB: [-50, 20], face: 'rage', fx: [{ k: 'burst', at: 'tip', r0: 8, r: 28, n: 8, core: 8 }] }), 1],
        [mix(S, { px: 5, py: 3, lean: 22, aF: [52, 64], w: 116.57, aB: [-55, 10], face: 'rage', fx: [{ k: 'ring', at: 'tip', r: 28, flat: .4 }, { k: 'dust', at: 'tip' }] }), 2],
        [mix(S, { px: 3, py: 2, lean: 12, aF: [40, 80], w: 153.43, aB: [-40, 40], face: 'sneer' }), 2]]; },
    walkin: function (S) { return [[mix(S, { fF: [-3, 0], fB: [3, 0], py: S.py + .8, lean: S.lean + 5, aF: [S.aF[0] - 6, S.aF[1] - 6], aB: [S.aB[0] + 8, S.aB[1] + 8], hy: 1 }), 2], [mix(S, { fF: [0, 0], fB: [0, 0], py: S.py - .8, lean: S.lean + 6 }), 2],
      [mix(S, { fF: [3, 0], fB: [-3, 0], py: S.py + .8, lean: S.lean + 7, aF: [S.aF[0] + 6, S.aF[1] + 6], aB: [S.aB[0] - 8, S.aB[1] - 8], hy: 1 }), 2], [mix(S, { fF: [0, 0], fB: [0, 0], py: S.py - .8, lean: S.lean + 6 }), 2]]; },
    /* COMBAT POSES (brief 006) where a 3.3x boss can do them: crouch, dash, palm (bell put away), three distinct swings, downslash (overhead slam). No jump, fall, land, hurt_air, tumble: those draw idle. */
    crouch: function (S) { return [[mix(S, { px: -3, py: 4, lean: -4, aF: [-60, -110], w: 250, slack: 4, aB: [60, 100], face: 'windup' }), 2], [mix(S, { px: -4, py: 5.5, lean: -6, aF: [-70, -120], w: 255, slack: 4, aB: [64, 96], face: 'windup' }), 3]]; },
    dash: function (S) { return [[mix(S, { px: 6, py: 4, lean: 24, aF: [-50, -80], w: 240, slack: 6, aB: [70, 80], fF: [5, 0], fB: [-5, 0], face: 'rage' }), 2]]; },
    palm: function (S) { return [[mix(S, { px: -1, py: 3, lean: -6, aF: [-40, -10], noWpn: 1, aB: [40, 80], face: 'windup' }), 3], [mix(S, { px: 4, py: 2, lean: 14, aF: [86, 92], noWpn: 1, aB: [-40, 20], face: 'rage', fx: [{ k: 'burst', at: 'hand', x: 14, r0: 8, r: 30, n: 8, core: 9 }] }), 2], [mix(S, { px: 4, py: 2, lean: 13, aF: [86, 92], noWpn: 1, aB: [-40, 20], face: 'rage', fx: [{ k: 'ring', at: 'hand', x: 16, r: 26 }] }), 3]]; },
    flurry_a: function (S) { return [[mix(S, { px: 2, py: 1, lean: 0, aF: [150, 172], w: 20, slack: 0, aB: [40, 90], face: 'rage', fx: [{ k: 'burst', at: 'tip', r0: 8, r: 26, n: 8, core: 7 }] }), 1], [mix(S, { px: 2, py: 0, lean: -2, aF: [158, 178], w: 10, slack: 0, aB: [40, 90], face: 'rage' }), 2]]; },
    flurry_b: function (S) { return [[mix(S, { px: 4, py: 3, lean: 22, aF: [95, 145], w: 155, slack: 0, aB: [-40, 20], face: 'rage', fx: [{ k: 'burst', at: 'tip', r0: 8, r: 26, n: 8, core: 7 }] }), 1], [mix(S, { px: 4, py: 4, lean: 24, aF: [90, 152], w: 165, slack: 0, aB: [-40, 20], face: 'rage' }), 2]]; },
    flurry_c: function (S) { return [[mix(S, { px: 7, py: 3, lean: 18, aF: [86, 92], w: 90, slack: 0, aB: [-60, -30], fF: [4, 0], fB: [-3, 0], face: 'rage', fx: [{ k: 'burst', at: 'tip', r0: 8, r: 26, n: 8, core: 7 }] }), 1], [mix(S, { px: 7, py: 3, lean: 19, aF: [84, 92], w: 90, slack: 0, aB: [-60, -30], fF: [4, 0], fB: [-3, 0], face: 'rage' }), 2]]; },
    downslash: function (S) { return [[mix(S, { px: -2, py: 0, lean: -10, aF: [168, -165], w: 330, slack: 2, aB: [60, 120], face: 'windup' }), 2], [mix(S, { px: 5, py: 4, lean: 24, aF: [100, 150], w: 165, slack: 0, aB: [-40, 20], face: 'rage', fx: [{ k: 'burst', at: 'tip', r0: 8, r: 30, n: 8, core: 9 }] }), 1], [mix(S, { px: 5, py: 5, lean: 26, aF: [95, 160], w: 175, slack: 0, aB: [-40, 20], face: 'rage', fx: [{ k: 'ring', at: 'tip', r: 30, flat: .4 }, { k: 'dust', at: 'tip' }] }), 2]]; },
    windup: function (S, p2) { return [[R.BIGANIM.attack(S, p2)[0][0], 4]]; },
    stagger: function (S) { return [[mix(S, { px: -3, py: 5, lean: 20, hy: 5, hx: 2, aF: [20, 8], aB: [-6, 12], w: 153.43, slack: 14, face: 'hurt' }), 4]]; },
    getup: function (S) { return [[mix(S, { py: 8, lean: 24, hy: 5, aF: [30, 20], w: 153.43, face: 'hurt' }), 3], [mix(S, { py: 4, lean: 12, hy: 2, face: 'rage' }), 3]]; },
    cast: function (S) { return [[mix(S, { py: 2, lean: -4, aF: [150, 178], w: 333.43, face: 'windup' }), 3], [mix(S, { py: 0, lean: 2, aF: [158, 184], w: 26.57, slack: 0, face: 'rage', fx: [{ k: 'ring', at: 'tip', r: 22 }] }), 2], [mix(S, { py: 0, lean: 2, aF: [158, 176], w: 333.43, slack: 0, face: 'rage', fx: [{ k: 'ring', at: 'tip', r: 36 }] }), 2], [mix(S, { py: 1, lean: 4, aF: [100, 140], face: 'sneer' }), 2]]; },
    hit: function (S) { return [[mix(S, { px: -3, lean: -14, hx: -3, aF: [S.aF[0] + 30, S.aF[1] + 30], aB: [-70, -20], face: 'hurt', flash: 1, fx: [{ k: 'burst', x: 20, y: 10, r0: 6, r: 22, n: 6 }] }), 1], [mix(S, { px: -4, lean: -10, hx: -2, aF: [S.aF[0] + 20, S.aF[1] + 20], aB: [-60, -10], face: 'hurt' }), 2], [mix(S, { px: -2, py: 1, lean: 0, face: 'rage' }), 2]]; },
    victory: function (S) { return [[mix(S, { py: 2, lean: 0, face: 'windup' }), 1], [mix(S, { py: -1, lean: -4, aF: [150, 178], w: 0, slack: 0, aB: [-150, -178], face: 'rage' }), 2], [mix(S, { py: 0, lean: -3, aF: [154, 172], w: 26.57, slack: 0, aB: [-154, -172], face: 'rage', fx: [{ k: 'ring', at: 'tip', r: 24 }] }), 2], [mix(S, { py: -1, lean: -4, aF: [150, 178], w: 333.43, slack: 0, aB: [-150, -178], face: 'windup' }), 3]]; },
    defeated: function (S) { return [[mix(S, { px: -3, lean: -14, hx: -3, aB: [-70, -20], face: 'hurt', flash: 1 }), 2], [mix(S, { px: -1, py: 5, lean: 12, aF: [20, 40], w: 116.57, aB: [-10, 20], face: 'hurt' }), 2], [mix(S, { px: 1, py: 9, lean: 26, hy: 4, aF: [30, 20], w: 153.43, aB: [0, 10], face: 'hurt' }), 2], [mix(S, { px: 2, py: 11, lean: 34, hy: 8, aF: [40, 10], w: 153.43, slack: 14, aB: [10, 0], face: 'hurt', fx: [{ k: 'dust', at: 'ground', x: 30 }] }), 6]]; } };
  var poses0 = R.poses; R.poses = function (rc, name) { if (rc.rig !== 'big') return poses0(rc, name); if (!R.BIGANIM[name]) name = 'idle'; var S = mix(rc.phase === 2 ? B2 : B1, rc.stance), list = R.BIGANIM[name](S, rc.phase === 2);
    if (name === 'attack') { var p0 = list[0][0]; list.splice(0, 1, [mix(p0, { white: 1 }), 2], [mix(p0, { white: 1, white2: 1, py: p0.py + .4 }), 2]); } return list; };

  // ---------- the two recipes (ids and names as before)
  R.BOSS = { id: 'brasswick', name: 'Commodore Brasswick', rig: 'big', phase: 1, big: 1, why: 'the master of the Brassgate toll bell: he fights with the bell itself' };
  R.BOSS2 = { id: 'brasswick2', name: 'Brasswick, THE CRACKED BELL', rig: 'big', phase: 2, big: 1, aura: 'cinder', why: 'phase 2: the bell cracked. He wears it as a helmet, one eye burns through the break, the clapper is his flail, the coat is held by chains' };
})();
