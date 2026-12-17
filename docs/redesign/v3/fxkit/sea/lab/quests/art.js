/* The pixel art of the quest board, made in code (no image files). Used by variants.html; the same body is pasted into quests.js. */
window.QART = (function () {
  'use strict';
  var cache = {};
  function rng(seed) { var s = (seed | 0) || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function url(key, w, h, draw) { if (cache[key]) return cache[key]; var c = cv(w, h), x = c.getContext('2d'); draw(x, function (a, b, ww, hh, q) { x.fillStyle = q; x.fillRect(a, b, ww, hh); }); return (cache[key] = 'url(' + c.toDataURL() + ')'); }
  var PAL = { k: '#2A1A0C', w: '#FFFFFF', c: '#D8F4FF', b: '#9FE6FF', B: '#5FB4DC', y: '#FFD24A', Y: '#FFF2A8', o: '#E0902A', O: '#A85E14', r: '#B3402A', R: '#7A2415', g: '#B4BCCB', G: '#6C7488', n: '#8A5A2E', N: '#5A3618', t: '#3FB8A8', T: '#1F7F78', p: '#F3E2B3', d: '#0A1024' };
  var ICON = {
    fish: ['....kkkk....k.', '..kkooookk.kok', '.kooooooookook', 'kowkoooooooo k'.replace(' ', 'k'), 'koooooooyyook.'.replace('k.', 'kk'), '.kooyyyyyykook', '..kkyyyykk.kok', '....kkkk....k.'],
    bubble: ['...kkkk...', '.kkbbbbkk.', '.kbwwbbbk.', 'kbwwbbbbbk', 'kbwbbbbbbk', 'kbbbbbbbbk', 'kbbbbbbBbk', '.kbbbbBBk.', '.kkbbbbkk.', '...kkkk...'],
    goldb: ['...kkkk...', '.kkyyyykk.', '.kywwyyyk.', 'kywwyyyyyk', 'kywyyyyyyk', 'kyyyyyyyyk', 'kyyyyyyoyk', '.kyyyyook.', '.kkyyyykk.', '...kkkk...'],
    hook: ['....kk....', '...kggk...', '...kggk...', '....kk....', '...kgk....', '...kgk....', '...kgk..k.', '...kgk.kgk', '...kgk.kgk', '...kggkggk', '....kgggk.', '.....kkk..'],
    star: ['.....k.....', '....kyk....', '....kyk....', 'kkkkyyykkkk', 'kyyyYYyyyyk', '.kyyYyyyyk.', '..kyyyyyk..', '..kyyyyyk..', '.kyyykyyyk.', '.kyyk.kyyk.', '.kkk...kkk.'],
    dive: ['...kkkk...', '...kttk...', '...kttk...', '...kttk...', '...kttk...', 'kkkkttkkkk', 'kttttttttk', '.kttttttk.', '..kttttk..', '...kttk...', '....kk....'],
    weight: ['....kkkk....', '...kk..kk...', '...kk..kk...', '..kkkkkkkk..', '..kggggggk..', '.kgggwwgggk.', '.kggggggggk.', 'kggggggggggk', 'kgGGGGGGGGgk', 'kkkkkkkkkkkk'],
    boot: ['..kkkkk....', '..knnnk....', '..kNNNk....', '..knnnk....', '..knnnk....', '..knnnkkk..', '..knnnnnnk.', '.kknnnnnnnk', 'kNNNNNNNNNk', 'kkkkkkkkkkk'],
    book: ['.kkkkk.kkkkk.', 'kwwwwwkwwwwwk', 'kwkkkwkwkkkwk', 'kwwwwwkwwwwwk', 'kwkkkwkwkkkwk', 'kwwwwwkwwwwwk', 'kwwwwwkwwwwwk', 'knnnnnknnnnnk', '.kkkkkkkkkkk.'],
    chest: ['.kkkkkkkkkkk.', 'knnnnnnnnnnnk', 'knynnnnnnnynk', 'kkkkkkkkkkkkk', 'kNyNNkYkNNyNk', 'kNyNNkykNNyNk', 'kNyNNNkNNNyNk', 'kNyNNNNNNNyNk', 'kkkkkkkkkkkkk'],
    gem: ['...kkkkk...', '..kwwbbbk..', '.kwwbbbbBk.', 'kwbbbbbbBBk', 'kkkkkkkkkkk', 'kbbbbbbBBBk', '.kbbbbBBBk.', '..kbbbBBk..', '...kbBBk...', '....kBk....', '.....k.....'],
    pearl: ['..kkkk..', '.kwwcck.', 'kwwccccK'.replace('K', 'k'), 'kwcccccK'.replace('K', 'k'), 'kcccccBk', 'kccccBBk', '.kccBBk.', '..kkkk..'],
    pin: ['.kkk.', 'kywyk', 'kyyyk', 'kyoyk', '.kkk.', '..g..', '..g..'],
    seal: ['...kkkkkk...', '.kkrrrrrrkk.', '.krrRrrRrrk.', 'krrrRRRRrrrk', 'krrRrRRrRrrk', 'krrrRRRRrrrk', 'krrrrRRrrrrk', 'krrRrrrrRrrk', '.krrRRRRrrk.', '.kkrrrrrrkk.', '...kkkkkk...'],
    map: ['kkkkkkkkkkkk', 'kpppppppppp k'.replace(' ', '').slice(0, 12), 'kpkkppppprpk', 'kpppkppprprk', 'kpppppkpprpk', 'kppkppppkppk', 'kpppppppppkk', 'kkkkkkkkkkk.'],
    coin: ['..kkkk..', '.kyyyyk.', 'kyYyyyok', 'kyYyyyok', 'kyyyyyok', 'kyyyyook', '.kooook.', '..kkkk..'],
    swap: ['...kkkk....', '..kddddk.k.', '.kdk..kdkdk', '.kk...kdddk', '......kkkkk', 'kkkkk......', 'kdddk...kk.', 'kdkdk..kdk.', '.k.kddddk..', '....kkkk...']
  };
  // an icon as a canvas element, k screen pixels per art pixel
  function icon(name, k) {
    var rows = ICON[name] || ICON.star, h = rows.length, w = 0, c, x, i, j; rows.forEach(function (r) { w = Math.max(w, r.length); }); c = cv(w, h); x = c.getContext('2d');
    for (j = 0; j < h; j++) for (i = 0; i < rows[j].length; i++) { var q = PAL[rows[j][i]]; if (q) { x.fillStyle = q; x.fillRect(i, j, 1, 1); } }
    c.style.cssText = 'image-rendering:pixelated;display:block;flex:none;width:' + w * k + 'px;height:' + h * k + 'px'; c.className = 'qb-cv'; return c;
  }
  // the board: planks, grain, knots, nails, a heavy beam around. w, h in art pixels (shown 4 times larger)
  function wood(w, h) {
    return url('wood' + w + 'x' + h, w, h, function (x, r) {
      var R = rng(77), y, i, ph = 21, cols = ['#8A5A2E', '#7C4F29', '#93602F', '#84552B'];
      r(0, 0, w, h, '#1A0E06');
      for (y = 5, i = 0; y < h - 5; y += ph, i++) {
        var hh = Math.min(ph, h - 5 - y), base = cols[i % 4]; r(5, y, w - 10, hh, base); r(5, y, w - 10, 1, '#A8733E'); r(5, y + hh - 1, w - 10, 1, '#3A2413');
        var n = 9 + Math.floor(R() * 6), j; for (j = 0; j < n; j++) { var gx = 6 + Math.floor(R() * (w - 40)), gy = y + 2 + Math.floor(R() * (hh - 4)), gl = 6 + Math.floor(R() * 22); r(gx, gy, gl, 1, '#6B4322'); if (R() < .3) r(gx + 2, gy + 1, Math.max(2, gl - 6), 1, '#6B4322'); }
        if (R() < .7) { var kx = 20 + Math.floor(R() * (w - 50)), ky = y + 6 + Math.floor(R() * (hh - 12)); r(kx, ky, 5, 3, '#5A3618'); r(kx + 1, ky + 1, 3, 1, '#3A2413'); r(kx - 1, ky + 1, 1, 1, '#6B4322'); r(kx + 5, ky + 1, 1, 1, '#6B4322'); }
        var sx = 30 + Math.floor(R() * (w - 60)); r(sx, y, 1, hh, '#3A2413');                                    /* a plank end */
        r(sx - 3, y + 3, 1, 1, '#1A0E06'); r(sx + 3, y + hh - 5, 1, 1, '#1A0E06');
      }
      /* the beam */
      r(1, 1, w - 2, 4, '#5A3618'); r(1, h - 5, w - 2, 4, '#4A2C13'); r(1, 1, 4, h - 2, '#5A3618'); r(w - 5, 1, 4, h - 2, '#4A2C13');
      r(1, 1, w - 2, 1, '#A8733E'); r(1, 1, 1, h - 2, '#A8733E'); r(5, 5, w - 10, 1, '#1A0E06'); r(5, h - 6, w - 10, 1, '#1A0E06'); r(5, 5, 1, h - 10, '#1A0E06'); r(w - 6, 5, 1, h - 10, '#1A0E06');
      [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]].forEach(function (p) { r(p[0], p[1], 2, 2, '#C9CFDA'); r(p[0] + 1, p[1] + 1, 1, 1, '#6C7488'); });
    });
  }
  // a paper: w, h in art pixels. tone 'plain' | 'gold' | 'order' | 'card'. The canvas has 2 art pixels of shadow on the right and below.
  var TONE = { plain: ['#F3E2B3', '#DCC48C', '#C9AE74', '#FFF3D0'], gold: ['#FFE27A', '#F2B93A', '#D99A1C', '#FFF8CC'], order: ['#F6ECD2', '#DDCBA0', '#C4AE7C', '#FFFBEA'], card: ['#E4D2A4', '#CDB67E', '#B89E66', '#F3E2B3'] };
  function paper(w, h, tone, seed) {
    return url(['paper', w, h, tone, seed].join(), w + 2, h + 2, function (x, r) {
      var R = rng(seed * 31 + 7), T = TONE[tone] || TONE.plain, i, b = [], d = 1;
      for (i = 0; i < w; i++) { if (R() < .35) d += R() < .5 ? -1 : 1; d = Math.max(0, Math.min(2, d)); b[i] = h - 1 - d; }
      for (i = 0; i < w; i++) { r(i + 2, 2, 1, b[i] + 1, 'rgba(10,5,0,.45)'); }                                  /* the shadow */
      for (i = 0; i < w; i++) { r(i, 0, 1, b[i] + 1, '#2A1A0C'); if (i > 0 && i < w - 1) { r(i, 1, 1, b[i] - 1, T[0]); r(i, b[i] - 1, 1, 1, T[1]); } }
      r(1, 1, w - 2, 1, T[3]); r(w - 2, 2, 1, h - 6, T[1]);
      for (i = 0; i < Math.floor(w * h / 260); i++) r(2 + Math.floor(R() * (w - 5)), 3 + Math.floor(R() * (h - 9)), 1 + Math.floor(R() * 2), 1, T[1]);
      /* a folded corner, top right */
      r(w - 5, 0, 5, 1, 'rgba(0,0,0,0)'); x.clearRect(w - 4, 0, 6, 1); x.clearRect(w - 3, 1, 5, 1); x.clearRect(w - 2, 2, 4, 1); x.clearRect(w - 1, 3, 3, 1);
      r(w - 5, 0, 1, 1, '#2A1A0C'); r(w - 4, 1, 1, 1, '#2A1A0C'); r(w - 3, 2, 1, 1, '#2A1A0C'); r(w - 2, 3, 1, 1, '#2A1A0C'); r(w - 1, 4, 1, 1, '#2A1A0C');
      r(w - 5, 1, 1, 4, '#2A1A0C'); r(w - 5, 4, 4, 1, '#2A1A0C'); r(w - 4, 2, 1, 2, T[2]); r(w - 3, 3, 1, 1, T[2]);
      if (tone === 'gold') { for (i = 0; i < 10; i++) { var gx = 3 + Math.floor(R() * (w - 8)), gy = 4 + Math.floor(R() * (h - 10)); r(gx, gy, 1, 1, '#FFFFFF'); r(gx - 1, gy, 3, 1, 'rgba(255,255,255,.5)'); r(gx, gy - 1, 1, 3, 'rgba(255,255,255,.5)'); } r(1, 1, w - 2, 1, '#FFFFFF'); r(1, 2, 1, h - 6, '#FFF8CC'); }
      if (tone === 'order') { r(1, 2, w - 2, 1, '#2A1A0C'); r(1, 3, w - 2, 9, '#1B2A5A'); r(1, 3, w - 2, 1, '#34488C'); r(1, 12, w - 2, 1, '#2A1A0C'); x.clearRect(w - 4, 0, 6, 5); r(w - 5, 0, 1, 5, '#2A1A0C'); }
    });
  }
  // a button plate (nine-slice, 16 x 16)
  function frame(o) {
    return url(['fr', o.line, o.hi, o.face, o.lo].join(), 16, 16, function (x, r) {
      var n = 16, X, Y; for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var m = Math.min(X, n - 1 - X) + Math.min(Y, n - 1 - Y); if (m < 2) continue; var e = X === 0 || Y === 0 || X === n - 1 || Y === n - 1 || m === 2 && (X < 2 || X > n - 3); r(X, Y, 1, 1, e ? o.line : Y <= 2 ? o.hi : Y >= n - 4 ? o.lo : o.face); }
    });
  }
  return { icon: icon, wood: wood, paper: paper, frame: frame, rng: rng, PAL: PAL };
})();
