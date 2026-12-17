/* SPECTACLE LAB engine (fight concepts, family "the fight as a show you direct").
   One 320x180 canvas shown at x4 = the 4 px art grid. Everything is drawn in whole art pixels.
   Roblox answers are noted per effect as RBX: ...   Stand-in figures are paper dolls of hand-typed parts
   (shared/people.js did not exist when this was written). */
(function () {
  'use strict';
  var W = 320, H = 180;
  var FX = window.FX = { W: W, H: H, GY: 154 };
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');

  /* ---------- seeded random (so film strips repeat) */
  var seed = 7;
  FX.seed = function (s) { seed = s >>> 0; };
  var R = FX.R = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  FX.rr = function (a, b) { return a + R() * (b - a); };
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  FX.hash = hash;

  /* ---------- sprites from rows of letters */
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  FX.mk = mk;
  function sprite(rows, pal) {
    var w = 0; rows.forEach(function (r) { w = Math.max(w, r.length); });
    var c = mk(w, rows.length), x = c.getContext('2d');
    rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) { var p = pal[r[i]]; if (p) { x.fillStyle = p; x.fillRect(i, j, 1, 1); } } });
    return c;
  }
  FX.sprite = sprite;
  function rot(c, q) { /* quarter turns clockwise, pixel exact */
    q = ((q % 4) + 4) % 4; if (!q) return c;
    var o = mk(q % 2 ? c.height : c.width, q % 2 ? c.width : c.height), x = o.getContext('2d');
    x.translate(o.width / 2, o.height / 2); x.rotate(q * Math.PI / 2); x.drawImage(c, -c.width / 2, -c.height / 2); return o;
  }
  function rep(row, n) { var a = []; while (n--) a.push(row); return a; }

  /* ---------- the 5x7 pixel font (1 art pixel = 4 screen px, so the smallest text is 28 px tall)
     RBX: the game font "Jersey 25" as TextLabels; this bitmap font is only the lab's stand-in. */
  var GL = {
    A: '01110/10001/10001/11111/10001/10001/10001', B: '11110/10001/10001/11110/10001/10001/11110', C: '01110/10001/10000/10000/10000/10001/01110',
    D: '11110/10001/10001/10001/10001/10001/11110', E: '11111/10000/10000/11110/10000/10000/11111', F: '11111/10000/10000/11110/10000/10000/10000',
    G: '01110/10001/10000/10111/10001/10001/01111', H: '10001/10001/10001/11111/10001/10001/10001', I: '01110/00100/00100/00100/00100/00100/01110',
    J: '00111/00010/00010/00010/00010/10010/01100', K: '10001/10010/10100/11000/10100/10010/10001', L: '10000/10000/10000/10000/10000/10000/11111',
    M: '10001/11011/10101/10101/10001/10001/10001', N: '10001/11001/10101/10011/10001/10001/10001', O: '01110/10001/10001/10001/10001/10001/01110',
    P: '11110/10001/10001/11110/10000/10000/10000', Q: '01110/10001/10001/10001/10101/10010/01101', R: '11110/10001/10001/11110/10100/10010/10001',
    S: '01111/10000/10000/01110/00001/00001/11110', T: '11111/00100/00100/00100/00100/00100/00100', U: '10001/10001/10001/10001/10001/10001/01110',
    V: '10001/10001/10001/10001/10001/01010/00100', W: '10001/10001/10001/10101/10101/11011/10001', X: '10001/10001/01010/00100/01010/10001/10001',
    Y: '10001/10001/01010/00100/00100/00100/00100', Z: '11111/00001/00010/00100/01000/10000/11111',
    0: '01110/10001/10011/10101/11001/10001/01110', 1: '00100/01100/00100/00100/00100/00100/01110', 2: '01110/10001/00001/00110/01000/10000/11111',
    3: '11110/00001/00001/01110/00001/00001/11110', 4: '00010/00110/01010/10010/11111/00010/00010', 5: '11111/10000/11110/00001/00001/10001/01110',
    6: '00110/01000/10000/11110/10001/10001/01110', 7: '11111/00001/00010/00100/01000/01000/01000', 8: '01110/10001/10001/01110/10001/10001/01110',
    9: '01110/10001/10001/01111/00001/00010/01100', '!': '00100/00100/00100/00100/00100/00000/00100', '?': '01110/10001/00001/00110/00100/00000/00100',
    '.': '00000/00000/00000/00000/00000/00000/00100', ',': '00000/00000/00000/00000/00000/00100/01000', ':': '00000/00100/00000/00000/00100/00000/00000',
    '-': '00000/00000/00000/11111/00000/00000/00000', '+': '00000/00100/00100/11111/00100/00100/00000', x: '00000/00000/10001/01010/00100/01010/10001',
    '%': '11001/11010/00010/00100/01000/01011/10011', '/': '00001/00001/00010/00100/01000/10000/10000', "'": '00100/00100/00000/00000/00000/00000/00000',
    '<': '00010/00100/01000/10000/01000/00100/00010', '>': '01000/00100/00010/00001/00010/00100/01000'
  };
  var tcache = {};
  function textCanvas(str, s, col, out) {
    var key = str + '|' + s + '|' + col + '|' + out, c = tcache[key]; if (c) return c;
    var n = str.length, w = (n * 6 - 1) * s + 2, h = 7 * s + 2 + s; c = mk(w, h); var x = c.getContext('2d');
    function pass(colr, ox, oy) {
      x.fillStyle = colr;
      for (var i = 0; i < n; i++) {
        var ch = str[i], g = GL[ch] || GL[ch.toUpperCase()]; if (!g) continue; var rows = g.split('/');
        for (var j = 0; j < 7; j++) for (var k = 0; k < 5; k++) if (rows[j][k] === '1') x.fillRect(1 + ox + (i * 6 + k) * s, 1 + oy + j * s, s, s);
      }
    }
    if (out) { pass(out, 0, s); for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) if (a || b) pass(out, a, b); }
    pass(col, 0, 0); tcache[key] = c; return c;
  }
  FX.text = function (ctx, str, x, y, o) { /* o: s scale, c colour, o outline, a align l/c/r */
    o = o || {}; str = String(str); var s = o.s || 1, c = textCanvas(str, s, o.c || '#fff', o.o === undefined ? '#140c1c' : o.o);
    var w = c.width; x = Math.round(o.a === 'c' ? x - w / 2 : o.a === 'r' ? x - w : x); ctx.drawImage(c, x, Math.round(y)); return w;
  };
  FX.textW = function (str, s) { return (String(str).length * 6 - 1) * (s || 1) + 2; };
  FX.fmt = function (n) { n = Math.round(n); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---------- pixel lines */
  function thick(x, x0, y0, x1, y1, w, col) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); x.fillStyle = col;
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy, h = w >> 1, n = 0;
    for (; n < 2000; n++) { x.fillRect(x0 - h, y0 - h, w, w); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
  }
  FX.thick = thick;

  /* ---------- palettes and parts (all hand typed) */
  var K0 = '#1a1020';
  var P = {
    hero: { k: K0, s: '#f2b98a', d: '#c9855e', h: '#2b2233', y: '#ecd06a', Y: '#c2a046', r: '#c8402f', R: '#8e2a26', w: '#fff6e6', W: '#d9cdb8', g: '#f0e6c8', G: '#c9bd9a', n: '#2f4a8a', N: '#22356a', b: '#5a3420', m: '#7a2a2a', t: '#2fb8b0' },
    fire: { k: '#3a1008', s: '#ffd9a0', d: '#f09a50', h: '#ff7a1a', y: '#ffe27a', Y: '#ffb53a', r: '#ff8a2a', R: '#d9501a', w: '#fff3c0', W: '#ffd36a', g: '#ffe9a0', G: '#ffbf4a', n: '#8a2a1a', N: '#5e1a12', b: '#3a1008', m: '#7a2a2a', t: '#ffb53a' },
    grunt: { k: K0, s: '#e9b48c', d: '#b9805e', h: '#6a4a2e', w: '#f4f4f8', W: '#c4c8d8', b: '#3a5f9a', B: '#2a4676', n: '#3a5f9a', N: '#2a4676', m: '#5a2a2a', g: '#3a5f9a', G: '#2a4676', r: '#f4f4f8', R: '#c4c8d8' },
    brute: { k: K0, s: '#d9a27a', d: '#a8704e', h: '#4a3a34', p: '#3f6b5e', P: '#2c4d44', w: '#fff', m: '#4a2020', r: '#4c4460', R: '#383248', W: '#8d8799', g: '#8a6a3a', G: '#6a4e28', n: '#3a3446', N: '#2a2534', b: '#2a1c18' },
    ronin: { k: K0, s: '#e6b08a', d: '#a8704e', h: '#1c1826', y: '#b9a98a', Y: '#8d7f66', w: '#d8d2e4', W: '#a9a2b8', m: '#5a2a2a', r: '#3b3560', R: '#2a2546', g: '#8a2f3a', G: '#6a2230', n: '#2c2840', N: '#201c30', b: '#1c1420', t: '#8a2f3a' },
    boss: { k: K0, s: '#d6a07a', d: '#a06a4a', h: '#e8e0c8', i: '#8a93a6', I: '#4a5266', w: '#fff', o: '#ff9a2a', e: '#c9a23a', E: '#8a6a1e', c: '#f1ede4', C: '#bdb6aa', t: '#2a2f48', l: '#3a2a1e', g: '#c9a23a', n: '#2a2f48', N: '#1c2034', b: '#1e1620', a: '#a9b4c6', A: '#6c768c' }
  };
  var ROWS = {
    heroHead: [
      '.....kkkkkkkk.....', '....kyyyyyyyyk....', '...kyyyyyyyyyYk...', '...kyyyyyyyyyYk...', '...kttttttttttk...', '.kkkyyyyyyyyyYkkk.',
      'kyyyyyyyyyyyyyyYYk', '.kkkkkkkkkkkkkkkk.', '...khhhhsssssssk..', '...khhhssssssssk..', '...khhssskkskkssk.', '...khhssswksswksk.',
      '...khsssssssssssk.', '...khssssssmmmsdk.', '....kssssssssddk..', '.....kkkkkkkkkk...'],
    heroTorso: ['.kkkkkkkkkk.', 'krrwwwwwwrrk', 'krrwwwwwwrrk', 'krRwwwwwWrRk', 'krRwwwwWWrRk', 'krRwwwWWWrRk', 'krRwwWWWWrRk', 'kggggggggggk', 'kgGggggggGgk', '.knnnnnnnnk.'],
    legsStand: ['knnnnnnnnnnk.', 'knnnnkknnnnk.', 'knnnk..knnnk.', 'knnnk..knnnk.', 'knnNk..knnNk.', 'knnNk..knnNk.', 'knnNk..knnNk.', 'kbbbk..kbbbk.', 'kbbbk..kbbbk.', 'kbbbbk.kbbbbk', 'kkkkkk.kkkkkk'],
    legsStride: ['.....knnnnnnnnk.....', '....knnnnkknnnnk....', '...knnnnk..knnnnk...', '..knnnnk....knnnnk..', '.knnnNk......knnnNk.', '.knnNk........knnNk.', 'knnNk..........knnNk', 'kbbbk..........kbbbk',
      'kbbbk..........kbbbk', 'kbbbbk.........kbbbbk', 'kkkkkk.........kkkkkk'],
    legsLunge: ['............knnnnnnnk.....', '..........kknnnnnnnnnk....', '........kknnnnnkk.knnnk...', '......kknnnnnkk....knnnk..', '....kknnnnnkk......knnNk..', '..kknnnNnkk........knnNk..',
      'kkbbnNnkk..........knnNk..', 'kbbbkkk............kbbbk..', 'kbbbk..............kbbbbk.', 'kkkk...............kkkkkk.'],
    gruntHead: ['...kkkkkkkkk....', '..kwwwwwwwwwk...', '..kwwwwbbwwwk...', '..kwwwwbbwwwk...', '.kkbbbbbbbbbkkk.', '.kbbbbbbbbbbbbbk', '..kkkkkkkkkkkkk.', '..khssssssssk...', '..khsskkskksk...', '..khsswksswkk...',
      '..kssssssssdk...', '..ksssmmmmsdk...', '...kssssssdk....', '....kkkkkkk.....'],
    gruntTorso: ['.kkkkkkkkkk.', 'kwwbbbbbbwwk', 'kwwwbbbbwwwk', 'kwwwwbbwwwWk', 'kwwwwwwwwWWk', 'kwwwwwwwWWWk', 'kwwwwwwWWWWk', 'kbbbbbbbbbbk', 'kbBbbbbbbBbk', '.knnnnnnnnk.'],
    bruteHead: ['....kkkkkkkk....', '...kppppppppk...', '..kppPppppPppk..', '.kkpppppppppppk.', 'kpPkkkkkkkkkkkk.', 'kkkkhssssssssk..', '..khskkssskksk..', '..khsswksswksk..', '..khssssssssdk..', '..khhsssssshdk..',
      '..khhhmmmmhhdk..', '...khhhhhhhdk...', '....kkkkkkkk....'],
    roninHead: ['.........kk.........', '.......kkyykk.......', '.....kkyyyyyykk.....', '...kkyyyyyyyyyYkk...', '.kkyyyyyyyyyyyyyYkk.', 'kyyyyyyyyyyyyyyyyYYk', 'kkkkkkkkkkkkkkkkkkkk', '....khhddddddddk....',
      '....khhdkkddkkdk....', '....khsssssssssk....', '....khsssmmmssdk....', '.....kksssssskk.....', '.......kkkkkk.......'],
    bossHead: ['.....kkkkkkkkkk.....', '....khhhhhhhhhhk....', '...khhhhhhhhhhhhk...', '...khhhhhhhhhhhhk...', '...khhsssssssshhk...', '...khsssssssssssk...', '...kskkkksssskkkkk..', '...ksswokssskwoksk..',
      '...ksskkksssskkksk..', '...kssssssddsssssk..', '..kiiiiiiiiiiiiiiik.', '..kiIiiiIiiiIiiiIik.', '..kiiiiiiiiiiiiiiik.', '..kikkikkikkikkikik.', '..kiikiikiikiikiiik.', '..kiiiiiiiiiiiiiiik.', '...kkiiiiiiiiiiikk..', '.....kkkkkkkkkkk....'],
    bossTorso: ['....kkkkkkk............kkkkkkk....', '..kkeeeeeeekkkkkkkkkkkkeeeeeeekk..', '.keeeeeeeeekcttttttttckeeeeeeeeek.', 'keeEeeEeeEekcttttttttckeEeeEeeEeek', 'keEeEeEeEeekccttttttcckeEeEeEeEeek', 'kkkkkkkkkkkcccttttttccckkkkkkkkkkk']
      .concat(rep('.kccccccccccccttttttccccccccccccCk', 2), ['.kcccccccccccctttttcccccccccccCCk.', '.kccccccccccccctttccccccccccccCCk.'], rep('..kcccccccccccctttcccccccccccCCk..', 2), rep('..kccccccccccccctccccccccccccCCk..', 3),
        rep('..kcccccccccccccccccccccccccCCCk..', 3), ['..kllllllllllllllllllllllllllllk..', '..kllllllllllllggggllllllllllllk..', '..kllllllllllllggggllllllllllllk..', '..kcccccccccckkkkkkkkccccccccCCk..', '..kccccccccck........kcccccccCCk..',
          '..kcccccccck..........kccccccCCk..', '..kccccccck............kcccccCCk..', '..kcccccck..............kccccCCk..', '...kkkkkk................kkkkkk...']),
    bossLegs: rep('.knnnnnnnnk..knnnnnnnnk.', 3).concat(rep('.knnnnnnnNk..knnnnnnnNk.', 5), rep('..knnnnnNk....knnnnnNk..', 5), rep('.kbbbbbbbbk..kbbbbbbbbk.', 2), rep('kbbbbbbbbbbkkbbbbbbbbbbk', 2), ['kkkkkkkkkkkkkkkkkkkkkkkk']),
    axe: ['......kkkkkkkkkkkkkk......', '...kkkwwwwwwwwwwwwwwkkk...', '.kkwwwaaaaaaaaaaaaaawwwkk.', 'kwwaaaaaaaaaaaaaaaaaaaaAAk', 'kwaaaaaaaaaaaaaaaaaaaaaAAk', 'kwaaaaaaaaaaaaaaaaaaaaaAAk', 'kaaaakkkkaaaaaaaaaakkkkAAk', 'kaakk....kkaaaaaAkk....kAk',
      '.kk........kaaaAAk......kk', '...........kaaaAAk........', '...........kIIIIIk........', '...........kkkkkkk........'],
    heroEyes: ['yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy', 'tttttttttttttttttttttttttttttttttttttttttttttttttttttttttttt', 'tttttttttttttttttttttttttttttttttttttttttttttttttttttttttttt', 'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
      'hhhhhhhhdddddddddddddddddddddddddddddddddddddddddddhhhhhhhhh', 'hhhhhhssssssssssssssssssssssssssssssssssssssssssssssshhhhhhh', 'hhhhsskkkkkkkkkkkkkssssssssssssssssskkkkkkkkkkkkksssssshhhhh', 'hhhssssskkkkkkkkkkkkkssssssssssssskkkkkkkkkkkkksssssssshhhh.',
      'hhsssssssskwwwwkkkwwkssssssssssssskwwwkkkwwwwkssssssssssshhh', 'hsssssssskwwwwkkkkkwksssssssssssssskwwkkkkkwwwkssssssssssshh', 'hsssssssssskwwkkkkkwkssssssssssssssskwkkkkkwwksssssssssssssh', 'sssssssssssskkkkkkkksssssssdsssssssskkkkkkkkkssssssssssssss',
      'sssssssssssssssssssssssssddssssssssssssssssssssssssssssssss', 'ssssssssssssssssssssssssdddssssssssssssssssssssssssssssdddd'],
    bossEyes: ['hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh', 'hhhhhhhhhddddddddddddddddddddddddddddddddddddddddddhhhhhhhhh', 'hhhhhhsssssssssssssssssssssssssssssssssssssssssssssssshhhhhh', 'hhhsskkkkkkkkkkkkkkkkssssssssssssskkkkkkkkkkkkkkkkksssshhhhh',
      'hhsssssskkkkkkkkkkkkkkkssssssssskkkkkkkkkkkkkkksssssssssshhh', 'hssssssssskwwooookwwksssssssssssskwwooookwwkssssssssssssshh', 'hssssssssskwwooookwwkssssssssssssskwwooookwwksssssssssssssh', 'ssssssssssskkkkkkkkkssssssssdssssssskkkkkkkkkssssssssssssss',
      'ssssssssssssssssssssssssssddsssssssssssssssssssssssssssssss', 'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', 'iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii', 'iIiiiiiIiiiiiIiiiiiIiiiiiIiiiiiIiiiiiIiiiiiIiiiiiIiiiiiIiiii',
      'iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii', 'kiikiikiikiikiikiikiikiikiikiikiikiikiikiikiikiikiikiikiikii'],
    roninEyes: ['yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy', 'yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy', 'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY', 'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
      'hhhhhhdddddddddddddddddddddddddddddddddddddddddddddddhhhhhhh', 'hhhhddddddddddddddddddddddddddddddddddddddddddddddddddddhhhh', 'hhhddkkkkkkkkkkkkkkdddddddddddddddddkkkkkkkkkkkkkkddddddhhhh', 'hhdddddkkwwwwkkkwkddddddddddddddddddkwwwwkkkwkkdddddddddhhh.',
      'hsssssssskkkkkkkkksssssssssssssssssskkkkkkkkksssssssssssshh', 'ssssssssssssssssssssssssssdssssssssssssssssssssssssssssssss', 'sssssssssssssssssssssssssddssssssssssssssssssssssssssssssss', 'ssssssssssssssssssssssssssssssssssssssssssssssssssssssddddd'],
    cloud: ['......wwwwww..........', '...wwwwwwwwwwww.......', '.wwwwwwwwwwwwwwwwww...', 'wwwwwwwwwwwwwwwwwwwwww', '.WWWWWWWWWWWWWWWWWWWW.'],
    barrel: ['.kkkkkkkk.', 'kbbbbbbbBk', 'kiiiiiiiik', 'kbbbbbbbBk', 'kbbbbbbbBk', 'kbbbbbbbBk', 'kbbbbbbbBk', 'kiiiiiiiik', 'kbbbbbbbBk', '.kkkkkkkk.'],
    lantern: ['..kk..', '.kkkk.', 'kyyyyk', 'kywwyk', 'kywwyk', 'kyyyyk', '.kkkk.'],
    skull: ['.kkkkkkk.', 'kwwwwwwwk', 'kwkkwkkwk', 'kwkkwkkwk', 'kwwwkwwwk', '.kwwwwwk.', '.kwkwkwk.', '..kkkkk..'],
    coin: ['.kkk.', 'kyyyk', 'kyYyk', 'kyyyk', '.kkk.']
  };
  function st(rows, idx) { var o = []; rows.forEach(function (r, i) { o.push(r); if (idx.indexOf(i) >= 0) o.push(r); }); return o; } /* taller, less chibi: the figure must fill a quarter of the screen height */
  ROWS.legsStand = st(ROWS.legsStand, [2, 3, 4, 5, 6]); ROWS.legsStride = st(ROWS.legsStride, [1, 3, 5, 6]); ROWS.legsLunge = st(ROWS.legsLunge, [0, 4, 6, 7]);
  ['heroTorso', 'gruntTorso'].forEach(function (k) { ROWS[k] = st(ROWS[k], [2, 4, 5, 6]); });
  function parts(palName) {
    var p = P[palName];
    return { stand: { c: sprite(ROWS.legsStand, p), hip: 6 }, stride: { c: sprite(ROWS.legsStride, p), hip: 10 }, lunge: { c: sprite(ROWS.legsLunge, p), hip: 16 } };
  }
  var DOLL = FX.DOLL = {
    hero: { pal: P.hero, head: sprite(ROWS.heroHead, P.hero), torso: sprite(ROWS.heroTorso, P.hero), legs: parts('hero'), hx: -3, arm: '#fff6e6', wp: { len: 22, w: 2, col: '#dfe8f0', hi: '#ffffff', hilt: '#b98a3a' }, scarf: '#2fb8b0', scarf2: '#1f8a86' },
    fire: { pal: P.fire, head: sprite(ROWS.heroHead, P.fire), torso: sprite(ROWS.heroTorso, P.fire), legs: parts('fire'), hx: -3, arm: '#ffd36a', wp: { len: 26, w: 3, col: '#ff8a2a', hi: '#fff3c0', hilt: '#ffb53a' }, scarf: '#ff8a2a', scarf2: '#ffd36a', glow: 1 },
    grunt: { pal: P.grunt, head: sprite(ROWS.gruntHead, P.grunt), torso: sprite(ROWS.gruntTorso, P.grunt), legs: parts('grunt'), hx: -2, arm: '#f4f4f8', wp: { len: 15, w: 3, col: '#8a5a34', hi: '#b98050', hilt: '#5a3420' } },
    brute: { pal: P.brute, head: sprite(ROWS.bruteHead, P.brute), torso: sprite(ROWS.heroTorso, P.brute), legs: parts('brute'), hx: -2, arm: '#d9a27a', wp: { len: 23, w: 2, col: '#c9d2e0', hi: '#ffffff', hilt: '#8a6a3a' } },
    ronin: { pal: P.ronin, head: sprite(ROWS.roninHead, P.ronin), torso: sprite(ROWS.heroTorso, P.ronin), legs: parts('ronin'), hx: -4, arm: '#3b3560', wp: { len: 29, w: 1, col: '#e8eef8', hi: '#ffffff', hilt: '#8a2f3a' }, scarf: '#8a2f3a', scarf2: '#6a2230' },
    boss: { pal: P.boss, head: sprite(ROWS.bossHead, P.boss), torso: sprite(ROWS.bossTorso, P.boss), legs: sprite(ROWS.bossLegs, P.boss), axe: [0, 1, 2, 3].map(function (q) { return rot(sprite(ROWS.axe, P.boss), q); }), big: 1 }
  };
  FX.ART = { heroEyes: sprite(ROWS.heroEyes, P.hero), fireEyes: sprite(ROWS.heroEyes, P.fire), bossEyes: sprite(ROWS.bossEyes, P.boss), roninEyes: sprite(ROWS.roninEyes, P.ronin), cloud: sprite(ROWS.cloud, { w: '#fbe3c8', W: '#e9b0a0' }), cloudD: sprite(ROWS.cloud, { w: '#3a3350', W: '#2a2540' }),
    barrel: sprite(ROWS.barrel, { k: K0, b: '#8a5630', B: '#6a3f22', i: '#5a6072' }), lantern: sprite(ROWS.lantern, { k: K0, y: '#ffb53a', w: '#fff3c0' }), skull: sprite(ROWS.skull, { k: K0, w: '#f1ede4' }), coin: sprite(ROWS.coin, { k: K0, y: '#ffd95a', Y: '#b98a2a' }) };

  /* ---------- poses. af/ab = hand offset from the shoulder, sw = weapon angle in degrees (0 = forward, -90 = up) */
  var POSE = FX.POSE = {
    idle: { legs: 'stand', af: [6, 9], ab: [-2, 10], sw: -50 },
    ready: { legs: 'stride', bx: -1, af: [8, 4], ab: [-5, 8], sw: -35 },
    run1: { legs: 'stride', bx: 3, by: 1, af: [-8, 6], ab: [8, 5], sw: 165, hx: 2 },
    run2: { legs: 'lunge', bx: 4, by: 1, af: [-6, 8], ab: [6, 3], sw: 160, hx: 2 },
    windup: { legs: 'stride', bx: -3, af: [-9, -9], ab: [6, 6], sw: -125, hx: -1 },
    slash: { legs: 'lunge', bx: 5, by: 1, af: [11, 3], ab: [-8, 4], sw: 18, hx: 2 },
    after: { legs: 'lunge', bx: 5, by: 2, af: [10, 9], ab: [-9, 1], sw: 55, hx: 2, hy: 1 },
    hit: { legs: 'stand', bx: -4, af: [-6, -5], ab: [-9, 4], sw: -80, hx: -2, hy: 1 },
    guard: { legs: 'stride', bx: -1, by: 1, af: [9, -1], ab: [8, 4], sw: -88 },
    sup: { legs: 'stride', af: [2, -14], ab: [-6, 8], sw: -92 },
    point: { legs: 'stand', af: [12, -3], ab: [-4, 10], sw: -8 },
    /* boss: ax = axe-hand offset from his shoulder, ao = axe quarter turn (0 edge up, 1 forward, 2 down) */
    bIdle: { ax: [7, 17], ao: 1 }, bWind: { bx: -3, ax: [-6, -17], ao: 0, hy: -1 }, bSlam: { bx: 7, by: 3, ax: [19, 15], ao: 2, hx: 3, hy: 2 }, bHit: { bx: -5, ax: [-20, -8], ao: 3, hx: -3, hy: 1 }, bWalk: { bx: 1, by: 1, ax: [9, 15], ao: 1 }
  };

  function arm(x, x0, y0, x1, y1, col, k) { thick(x, x0, y0, x1, y1, 5, k); thick(x, x0, y0, x1, y1, 3, col); }
  function weapon(x, wp, hx, hy, ang, k) {
    var a = ang * Math.PI / 180, ex = hx + Math.cos(a) * wp.len, ey = hy + Math.sin(a) * wp.len;
    thick(x, hx, hy, ex, ey, wp.w + 2, k); thick(x, hx, hy, ex, ey, wp.w, wp.col);
    if (wp.w > 1) thick(x, hx + Math.cos(a) * 2, hy + Math.sin(a) * 2 - 1 + (Math.abs(Math.sin(a)) > .7 ? 1 : 0), ex, ey - (Math.abs(Math.sin(a)) > .7 ? 0 : 1), 1, wp.hi);
    x.fillStyle = k; x.fillRect(Math.round(hx) - 2, Math.round(hy) - 2, 5, 5); x.fillStyle = wp.hilt; x.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 3, 3);
  }
  function drawHuman(x, d, p, t, f) {
    var L = d.legs[p.legs || 'stand'], lh = L.c.height, bx = p.bx || 0, by = p.by || 0, k = d.pal.k;
    var top = -lh - d.torso.height + 2 + by, tx = bx - (d.torso.width >> 1), sfx = tx + d.torso.width - 3, sfy = top + 4, sbx = tx + 2, sby = top + 4;
    if (p.ab) { arm(x, sbx, sby, sbx + p.ab[0], sby + p.ab[1], d.pal.d, k); }
    if (d.scarf) { /* one trailing cloth: 4 joints that lag behind; RBX: 4 small ImageLabels on a rope of offsets */
      var nx = tx + 2, ny = top + 1, v = f.trail === undefined ? 1 : f.trail, px = nx, py = ny;
      for (var i = 1; i <= 4; i++) { var qx = nx - i * (2 + 1.5 * v), qy = ny + Math.round(Math.sin(t * 9 + i * 1.1) * (1 + i * .4)) + (1 - v) * i * 1.5; thick(x, px, py, qx, qy, 4, k); px = qx; py = qy; }
      px = nx; py = ny;
      for (i = 1; i <= 4; i++) { qx = nx - i * (2 + 1.5 * v); qy = ny + Math.round(Math.sin(t * 9 + i * 1.1) * (1 + i * .4)) + (1 - v) * i * 1.5; thick(x, px, py, qx, qy, 2, i > 2 ? d.scarf2 : d.scarf); px = qx; py = qy; }
    }
    x.drawImage(L.c, bx - L.hip - (p.legs === 'lunge' ? 0 : 0), -lh);
    x.drawImage(d.torso, tx, top);
    x.drawImage(d.head, tx + d.hx + (p.hx || 0), top - d.head.height + 2 + (p.hy || 0));
    var hx = sfx + p.af[0], hy = sfy + p.af[1];
    if (!f.noWeapon) weapon(x, d.wp, hx, hy, p.sw, k);
    arm(x, sfx, sfy, hx, hy, d.arm, k);
    x.fillStyle = k; x.fillRect(hx - 2, hy - 2, 4, 4); x.fillStyle = d.pal.s; x.fillRect(hx - 1, hy - 1, 2, 2);
  }
  function drawBoss(x, d, p, t, f) {
    var lh = d.legs.height, bx = p.bx || 0, by = p.by || 0, k = d.pal.k, top = -lh - d.torso.height + 6 + by, tx = bx - 17;
    var sx = tx + 28, sy = top + 7, hx = sx + p.ax[0], hy = sy + p.ax[1], A = d.axe[p.ao];
    thick(x, tx + 5, top + 7, tx + 1 - (p.bx || 0) / 2, top + 24, 8, k); thick(x, tx + 5, top + 7, tx + 1 - (p.bx || 0) / 2, top + 24, 6, d.pal.c); x.fillStyle = k; x.fillRect(tx - 3 - (p.bx || 0) / 2 | 0, top + 22, 8, 7); x.fillStyle = d.pal.s; x.fillRect((tx - 2 - (p.bx || 0) / 2) | 0, top + 23, 6, 5);
    x.drawImage(d.legs, -12, -lh);
    x.drawImage(d.torso, tx, top);
    x.drawImage(d.head, tx + 7 + (p.hx || 0), top - d.head.height + 4 + (p.hy || 0));
    /* the axe sits beyond the hand, along the arm's direction */
    var ox = p.ao === 1 ? hx + 1 : p.ao === 3 ? hx - A.width - 1 : hx - (A.width >> 1), oy = p.ao === 0 ? hy - A.height - 1 : p.ao === 2 ? hy + 1 : hy - (A.height >> 1);
    if (f.glow) { x.fillStyle = f.glow; x.fillRect(ox - 2, oy - 2, A.width + 4, A.height + 4); x.clearRect(ox - 2, oy - 2, 2, 2); x.clearRect(ox + A.width, oy - 2, 2, 2); x.clearRect(ox - 2, oy + A.height, 2, 2); x.clearRect(ox + A.width, oy + A.height, 2, 2); }
    if (!f.noWeapon) x.drawImage(A, ox, oy);
    thick(x, sx, sy, hx, hy, 9, k); thick(x, sx, sy, hx, hy, 7, d.pal.i); thick(x, sx, sy - 2, hx, hy - 2, 1, d.pal.a);
    x.fillStyle = k; x.fillRect(hx - 4, hy - 4, 9, 9); x.fillStyle = d.pal.I; x.fillRect(hx - 3, hy - 3, 7, 7);
  }
  var scratch = mk(200, 160), sx2 = scratch.getContext('2d'), OX = 100, OY = 140;
  /* f: {kind, pose, x, y, flip, white (colour string for a flat silhouette), alpha, trail, rot (quarter turns), glow, noWeapon} */
  FX.fig = function (ctx, f, t) {
    var d = DOLL[f.kind], p = typeof f.pose === 'string' ? POSE[f.pose] : f.pose;
    sx2.setTransform(1, 0, 0, 1, 0, 0); sx2.globalCompositeOperation = 'source-over'; sx2.clearRect(0, 0, 200, 160);
    sx2.translate(OX, OY); if (f.rot) { sx2.translate(0, -8); sx2.rotate(f.rot * Math.PI / 2); sx2.translate(-12, 8); }
    if (d.big) drawBoss(sx2, d, p, t || 0, f); else drawHuman(sx2, d, p, t || 0, f);
    if (f.white) { sx2.setTransform(1, 0, 0, 1, 0, 0); sx2.globalCompositeOperation = 'source-in'; sx2.fillStyle = f.white; sx2.fillRect(0, 0, 200, 160); sx2.globalCompositeOperation = 'source-over'; } /* RBX: a second, pre-baked white sheet of the same frames */
    ctx.save(); if (f.alpha !== undefined) ctx.globalAlpha = f.alpha;
    var x = Math.round(f.x), y = Math.round(f.y);
    if (f.flip) { ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(scratch, -OX, -OY); } else ctx.drawImage(scratch, x - OX, y - OY);
    ctx.restore();
  };
  FX.shadow = function (ctx, x, y, w) { ctx.fillStyle = 'rgba(10,6,20,.45)'; ctx.fillRect(Math.round(x - w / 2), y - 1, w, 3); ctx.fillRect(Math.round(x - w / 2) + 2, y - 2, w - 4, 5); };

  /* ---------- stages (each is a PLACE of one story arc). RBX: 3 to 5 ImageLabel layers that slide at different speeds, plus sprite-sheet flames */
  function bands(ctx, list, x0, w) { list.forEach(function (b) { ctx.fillStyle = b[2]; ctx.fillRect(x0 || 0, b[0], w || W, b[1] - b[0]); }); }
  var STAGE = FX.STAGE = {};
  STAGE.deck = function (ctx, G) {
    var t = G.st, cam = Math.round(G.cam.x), bob = Math.round(Math.sin(t * 1.3) * 1.5), m = G.mood || 0;
    bands(ctx, m > .5 ? [[0, 22, '#15122a'], [22, 44, '#221a3a'], [44, 64, '#3a2148'], [64, 82, '#6a2a4a'], [82, 96 + bob, '#b0482e']] : [[0, 22, '#2b3a6b'], [22, 44, '#4a4f8a'], [44, 64, '#8a5a8c'], [64, 80, '#d9777a'], [80, 90, '#f2a65a'], [90, 96 + bob, '#f7d27a']]);
    var sunx = 236 - Math.round(cam * .1), sy = 96 + bob; ctx.fillStyle = m > .5 ? '#ff7a3a' : '#fff3c0';
    [[10, 2], [16, 2], [20, 2], [24, 3], [26, 3], [28, 4]].forEach(function (r, i) { var yy = sy - 16 + [0, 2, 4, 6, 9, 12][i]; ctx.fillRect(sunx - r[0] / 2, yy, r[0], r[1]); });
    var cl = m > .5 ? FX.ART.cloudD : FX.ART.cloud;
    [[30, 30, 5], [150, 18, 3], [250, 44, 4], [360, 26, 6]].forEach(function (c) { var x = ((c[0] - t * c[2] - cam * .1) % 400 + 400) % 400 - 40; ctx.drawImage(cl, Math.round(x), c[1]); });
    if (m > .5) { for (var i = 0; i < 9; i++) ctx.drawImage(FX.ART.cloudD, Math.round(((i * 43 - t * 14) % 400 + 400) % 400 - 40), 2 + (i % 3) * 6 - Math.round((1 - m) * 40)); }
    ctx.fillStyle = m > .5 ? '#1a1430' : '#5a4a7a'; ctx.fillRect(40 - cam * .15 | 0, sy - 5, 34, 5); ctx.fillRect(48 - cam * .15 | 0, sy - 8, 14, 3); ctx.fillRect(270 - cam * .15 | 0, sy - 3, 22, 3);
    bands(ctx, m > .5 ? [[sy, sy + 8, '#3a2440'], [sy + 8, sy + 20, '#221a3a'], [sy + 20, 140, '#15122a']] : [[sy, sy + 6, '#3f7aa8'], [sy + 6, sy + 16, '#2a5a8a'], [sy + 16, 140, '#1d3f6b']]);
    ctx.fillStyle = m > .5 ? '#ff7a3a' : '#f7d27a';
    for (i = 0; i < 26; i++) { var gx = ((i * 37 + Math.floor(t * (6 + i % 5)) - cam * .3) % 340 + 340) % 340 - 10, gy = sy + 2 + (i * 7) % 30; if (hash(i, Math.floor(t * 3)) > .35) ctx.fillRect(Math.round(gx), gy, 3 + i % 4, 1); }
    var dx = -cam; /* the ship: rail, mast, deck */
    ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 120, W, 3); ctx.fillStyle = '#6a4226'; ctx.fillRect(0, 117, W, 3); ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, 117, W, 1);
    for (i = -2; i < 36; i++) { var px = i * 10 + ((dx % 10) + 10) % 10; ctx.fillStyle = '#3a2418'; ctx.fillRect(px, 123, 4, 9); ctx.fillStyle = '#6a4226'; ctx.fillRect(px + 1, 123, 2, 9); }
    var mx = 52 + dx; ctx.fillStyle = '#2a1a12'; ctx.fillRect(mx - 1, 0, 12, 134); ctx.fillStyle = '#6a4226'; ctx.fillRect(mx, 0, 10, 134); ctx.fillStyle = '#8a5a34'; ctx.fillRect(mx + 1, 0, 3, 134); ctx.fillStyle = '#2a1a12'; ctx.fillRect(mx - 2, 60, 14, 3); ctx.fillRect(mx - 2, 100, 14, 3);
    thick(ctx, mx, 20, mx - 60, 118, 1, '#2a1a12'); thick(ctx, mx + 9, 20, mx + 80, 118, 1, '#2a1a12'); thick(ctx, mx + 9, 8, mx + 150, 118, 1, '#2a1a12');
    ctx.fillStyle = '#2a1a12'; ctx.fillRect(mx - 46, 4, 104, 4); ctx.fillStyle = '#efe4cc'; ctx.fillRect(mx - 44, 8, 100, 12); ctx.fillStyle = '#cdbf9f'; for (i = 0; i < 10; i++) ctx.fillRect(mx - 44 + i * 10, 17 + (i % 2), 10, 3); ctx.fillStyle = '#2a1a12'; for (i = 0; i < 6; i++) ctx.fillRect(mx - 40 + i * 19, 8, 2, 12);
    var lx = 268 + dx, sw = Math.round(Math.sin(t * 2) * 2); thick(ctx, lx + 3, 60, lx + 3 + sw, 80, 1, '#2a1a12'); ctx.drawImage(FX.ART.lantern, lx + sw, 80);
    ctx.fillStyle = '#2a1a12'; ctx.fillRect(lx - 30, 56, 36, 4); ctx.fillRect(lx - 30, 56, 4, 78);
    bands(ctx, [[132, 134, '#c98a52'], [134, 150, '#a0683a'], [150, 166, '#94603a'], [166, 180, '#855430']]);
    ctx.fillStyle = '#6a3f22'; [140, 150, 162, 174].forEach(function (y, j) { ctx.fillRect(0, y, W, 1); for (var i = -1; i < 6; i++) ctx.fillRect(i * 70 + j * 23 + ((dx % 70) + 70) % 70, y - (j ? [10, 12, 12][j - 1] : 6), 1, j ? [10, 12, 12][j - 1] : 6); });
    ctx.drawImage(FX.ART.barrel, 14 + dx, 126); ctx.drawImage(FX.ART.barrel, 26 + dx, 129); ctx.drawImage(FX.ART.barrel, 300 + dx, 127);
    if (m > .5) { ctx.fillStyle = 'rgba(16,8,34,.35)'; ctx.fillRect(0, 117, W, 63); }
  };
  function flames(ctx, x0, w, base, hmax, t, sd) {
    for (var i = 0; i < w; i += 2) { var n = hash(i + sd, Math.floor(t * 9)) * .5 + hash((i >> 3) + sd, Math.floor(t * 4)) * .5, h = Math.round(hmax * (.35 + .65 * n) * (.6 + .4 * Math.sin((i + sd) * .21)));
      ctx.fillStyle = '#c8301a'; ctx.fillRect(x0 + i, base - h, 2, h); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x0 + i, base - Math.round(h * .62), 2, Math.round(h * .62)); ctx.fillStyle = '#ffdf6a'; ctx.fillRect(x0 + i, base - Math.round(h * .28), 2, Math.round(h * .28)); }
  }
  FX.flames = flames;
  STAGE.town = function (ctx, G) {
    var t = G.st, sc = G.scroll || 0, i, x;
    bands(ctx, [[0, 30, '#0e0b1e'], [30, 56, '#1c1030'], [56, 78, '#3a1530'], [78, 96, '#6e2226'], [96, 118, '#a8401e']]);
    ctx.fillStyle = '#e8e0f0'; ctx.fillRect(250, 14, 12, 12); ctx.fillRect(248, 16, 16, 8); ctx.fillStyle = '#0e0b1e'; ctx.fillRect(255, 14, 9, 8);
    for (i = 0; i < 7; i++) { x = ((i * 67 - sc * .05 - t * 3) % 420 + 420) % 420 - 50; ctx.drawImage(FX.ART.cloudD, Math.round(x), 20 + (i * 13) % 40); }
    for (i = 0; i < 9; i++) { x = Math.round(((i * 53 - sc * .15) % 477 + 477) % 477 - 60); var hh = 26 + (i * 17) % 22; ctx.fillStyle = '#1a0f24'; ctx.fillRect(x, 102 - hh, 40, hh); ctx.fillRect(x + 6, 102 - hh - 8, 28, 8); ctx.fillRect(x + 14, 102 - hh - 14, 12, 6);
      ctx.fillStyle = '#ffb53a'; if (i % 2) { ctx.fillRect(x + 8, 102 - hh + 8, 4, 6); ctx.fillRect(x + 26, 102 - hh + 10, 4, 6); } }
    flames(ctx, 0, W, 106, 22, t, Math.floor(sc * .15));
    for (i = 0; i < 6; i++) { x = Math.round(((i * 96 - sc * .5) % 576 + 576) % 576 - 96); var h2 = 44 + (i * 29) % 26; /* mid row of houses */
      ctx.fillStyle = '#120a1a'; ctx.fillRect(x, 118 - h2, 70, h2); ctx.fillRect(x - 4, 118 - h2 - 4, 78, 6); for (var s = 0; s < 6; s++) ctx.fillRect(x + 4 + s * 5, 118 - h2 - 8 - s * 3, 70 - 8 - s * 10, 4);
      ctx.fillStyle = '#2a1626'; ctx.fillRect(x + 2, 118 - h2 + 2, 2, h2 - 2); ctx.fillStyle = hash(i, Math.floor(t * 6)) > .3 ? '#ff8a2a' : '#ffdf6a'; ctx.fillRect(x + 12, 118 - h2 + 12, 10, 12); ctx.fillRect(x + 44, 118 - h2 + 12, 10, 12); ctx.fillStyle = '#120a1a'; ctx.fillRect(x + 16, 118 - h2 + 12, 2, 12); ctx.fillRect(x + 48, 118 - h2 + 12, 2, 12);
      if (i % 2 === 0) flames(ctx, x + 10, 44, 118 - h2 - 4, 22, t, i * 31); ctx.fillStyle = '#3a2030'; ctx.fillRect(x + 28, 118 - 16, 10, 16); }
    bands(ctx, [[118, 121, '#c07a54'], [121, 138, '#8e5648'], [138, 158, '#7a4840'], [158, 180, '#643a38']]);
    ctx.fillStyle = '#4e2c30'; for (i = 0; i < 44; i++) { x = Math.round(((i * 29 - sc) % 348 + 348) % 348 - 14); ctx.fillRect(x, 124 + (i * 11) % 54, 9, 1); ctx.fillRect(x + 9, 124 + (i * 11) % 54, 1, 4); }
    ctx.fillStyle = '#ff8a2a'; for (i = 0; i < 12; i++) { x = Math.round(((i * 61 - sc) % 360 + 360) % 360 - 20); if (hash(i, Math.floor(t * 5)) > .5) ctx.fillRect(x, 126 + (i * 23) % 50, 2, 1); }
  };
  STAGE.townFront = function (ctx, G) { /* near posts and rubble that rush past: sells the speed */
    var sc = G.scroll || 0; if (!(G.v > 60)) return; for (var i = 0; i < 2; i++) { var x = Math.round(((i * 330 - sc * 1.7) % 660 + 660) % 660 - 60); ctx.fillStyle = '#08050e'; ctx.fillRect(x, 40, 6, 140); ctx.fillRect(x - 10, 40, 26, 4); ctx.fillRect(x - 10, 172, 26, 8); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x + 8, 70 + i * 9, 1, 30); }
  };
  STAGE.beast = function (ctx, G) { /* the back of a sea beast in a storm */
    var t = G.st, i; bands(ctx, [[0, 30, '#0c1a24'], [30, 60, '#12303a'], [60, 86, '#1c4a50'], [86, 104, '#2a6a66']]);
    for (i = 0; i < 8; i++) ctx.drawImage(FX.ART.cloudD, Math.round(((i * 53 - t * 10) % 400 + 400) % 400 - 40), 4 + (i % 3) * 9);
    bands(ctx, [[104, 116, '#12303a'], [116, 180, '#0c1a24']]); ctx.fillStyle = '#8ad0c8'; for (i = 0; i < 20; i++) ctx.fillRect(((i * 37 + Math.floor(t * 8)) % 330) - 5, 106 + (i * 5) % 10, 5, 1);
    for (var x = 0; x < W; x += 2) { var top = 150 - Math.round(26 * Math.sin(Math.PI * (x + 20) / 360)) - (x > 230 ? Math.round((x - 230) * .12) : 0); ctx.fillStyle = '#16424a'; ctx.fillRect(x, top, 2, 180 - top); ctx.fillStyle = '#2a6a66'; ctx.fillRect(x, top, 2, 2); }
    for (i = 0; i < 60; i++) { var sx = (i * 23) % 320, yy = 150 - Math.round(26 * Math.sin(Math.PI * (sx + 20) / 360)) + 6 + (i * 13) % 30; ctx.fillStyle = '#0f3138'; ctx.fillRect(sx, yy, 6, 1); ctx.fillRect(sx - 1, yy - 1, 1, 1); ctx.fillRect(sx + 6, yy - 1, 1, 1); }
    [[30, 14], [70, 20], [250, 22], [292, 16]].forEach(function (s) { var by = 150 - Math.round(26 * Math.sin(Math.PI * (s[0] + 20) / 360)); for (var j = 0; j < s[1]; j++) { ctx.fillStyle = j % 5 === 0 ? '#2a6a66' : '#0f3138'; ctx.fillRect(s[0] - (s[1] - j) / 3 | 0, by - j, Math.max(1, (s[1] - j) * 2 / 3 | 0), 1); } });
    ctx.fillStyle = 'rgba(190,230,230,.5)'; for (i = 0; i < 40; i++) { var rx = (i * 41 + Math.floor(t * 160)) % 340 - 10, ry = (i * 29 + Math.floor(t * 220)) % 180; ctx.fillRect(rx, ry, 1, 4); }
  };

  /* ---------- the game object, clock, coroutines */
  var E = FX.ease = { out: function (p) { return 1 - Math.pow(1 - p, 3); }, in: function (p) { return p * p * p; }, io: function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }, back: function (p) { var c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); } };
  FX.wait = function* (s) { var a = 0; while (a < s) a += (yield) || 0; };
  FX.tw = function* (o, k, to, s, ease) { var from = o[k], a = 0; while (a < s) { a += (yield) || 0; var u = Math.min(1, a / s); o[k] = from + (to - from) * (ease ? ease(u) : u); } o[k] = to; };
  FX.par = function* () { var gs = [].slice.call(arguments), dt = 0; gs.forEach(function (g) { g.next(); }); while (gs.length) { dt = (yield) || 0; gs = gs.filter(function (g) { return !g.next(dt).done; }); } };

  FX.create = function (host, opt) {
    var cv = mk(W, H); cv.style.cssText = 'width:1280px;height:720px;image-rendering:pixelated;display:block;cursor:pointer;touch-action:none'; host.appendChild(cv);
    var ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    var G = { cv: cv, ctx: ctx, t: 0, rt: 0, st: 0, ts: 1, stop: 0, cam: { x: 0 }, shake: 0, flash: 0, flashCol: '#fff', dim: 0, bars: 0, figs: [], fx: [], co: [], btns: [], stage: opt.stage, mood: 0, scroll: 0, impact: null, layers: [], errors: [], frames: 0 };
    G.go = function (gen) { gen.next(); G.co.push(gen); return gen; };
    G.hitstop = function (s) { G.stop = Math.max(G.stop, s); };                               /* RBX: the one clock number stays still for n frames */
    G.addShake = function (a) { G.shake = Math.min(1, G.shake + a); };                        /* RBX: offset the root Frame by random whole pixels, trauma squared */
    G.p = function (o) { o.life = o.life || .5; o.age = 0; G.fx.push(o); return o; };
    G.burst = function (x, y, n, cols, sp, g, life, size) { for (var i = 0; i < n; i++) { var a = R() * 6.283, v = sp * (.3 + R() * .7); G.p({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, g: g === undefined ? 300 : g, col: cols[i % cols.length], life: (life || .5) * (.5 + R() * .7), size: size || (R() > .6 ? 2 : 1) }); } };
    G.num = function (x, y, str, col, s) { G.p({ kind: 'num', x: x, y: y, vy: -46, vx: FX.rr(-10, 10), g: 90, str: str, col: col || '#fff', s: s || 1, life: .9 }); };
    G.spark = function (x, y, s, col) { G.p({ kind: 'spark', x: x, y: y, s: s || 8, col: col || '#fff', life: .16 }); };
    G.arc = function (x, y, r, dir, col, life) { G.p({ kind: 'arc', x: x, y: y, r: r, dir: dir, col: col || '#fff', life: life || .14 }); };
    G.smear = function (x0, x1, y, col, life, h) { G.p({ kind: 'smear', x: x0, x1: x1, y: y, col: col || '#fff', life: life || .22, h: h || 3 }); };
    G.ghost = function (f, life) { var c = {}; for (var k in f) c[k] = f[k]; G.p({ kind: 'ghost', f: c, life: life || .25 }); };
    G.dust = function (x, y, n) { for (var i = 0; i < (n || 5); i++) G.p({ x: x + FX.rr(-6, 6), y: y - 1, vx: FX.rr(-40, 40), vy: FX.rr(-30, -5), g: 40, col: i % 2 ? '#e9dcc8' : '#bfae98', life: FX.rr(.25, .5), size: 2 }); };
    G.coins = function (x, y, n, tx, ty, done) { for (var i = 0; i < n; i++) G.p({ kind: 'coin', x: x, y: y, sx: x, sy: y, mx: x + FX.rr(-30, 30), my: y - FX.rr(20, 50), tx: tx, ty: ty, life: .55 + i * .05, done: i === n - 1 ? done : null }); }; /* RBX: kit `fly` */
    function stepFx(dt) {
      for (var i = G.fx.length - 1; i >= 0; i--) { var o = G.fx[i]; o.age += dt; if (o.age >= o.life) { G.fx.splice(i, 1); if (o.done) o.done(); continue; } if (o.vx !== undefined || o.vy !== undefined) { o.vy = (o.vy || 0) + (o.g || 0) * dt; o.x += (o.vx || 0) * dt; o.y += o.vy * dt; } }
    }
    function drawFx(o) {
      var u = o.age / o.life, x = Math.round(o.x), y = Math.round(o.y), i;
      if (o.kind === 'num') { FX.text(ctx, o.str, x, y, { s: o.s, c: o.col, a: 'c' }); }
      else if (o.kind === 'spark') { var r = Math.round(o.s * (.5 + u)); ctx.fillStyle = o.col; ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1); ctx.fillRect(x - r / 2 | 0, y - 1, r + 1, 3); ctx.fillRect(x - 1, y - r / 2 | 0, 3, r + 1); for (i = 1; i < r * .7; i++) { ctx.fillRect(x + i, y + i, 1, 1); ctx.fillRect(x - i, y + i, 1, 1); ctx.fillRect(x + i, y - i, 1, 1); ctx.fillRect(x - i, y - i, 1, 1); } }
      else if (o.kind === 'arc') { /* a crescent of pixels; RBX: a 4-frame slash sprite */
        ctx.fillStyle = o.col; var r1 = o.r, cx = x - o.dir * 6; for (var yy = -r1; yy <= r1; yy++) { var w1 = Math.sqrt(r1 * r1 - yy * yy), w2 = Math.sqrt(Math.max(0, (r1 * r1 * 1.0) - yy * yy)) - (3 + 5 * (1 - Math.abs(yy) / r1)) * (1 - u * .8); if (w1 - w2 >= .5) ctx.fillRect(Math.round(o.dir > 0 ? cx + w2 : cx - w1), y + yy, Math.max(1, Math.round(w1 - w2)), 1); } }
      else if (o.kind === 'smear') { var h = Math.max(1, Math.round(o.h * (1 - u))), a = Math.min(o.x, o.x1), b = Math.max(o.x, o.x1); ctx.fillStyle = o.col; ctx.fillRect(a, y - (h >> 1), b - a, h); if (h > 2) { ctx.fillStyle = '#fff'; ctx.fillRect(a, y, b - a, 1); } }
      else if (o.kind === 'ghost') { o.f.alpha = u < .34 ? .6 : u < .67 ? .4 : .2; FX.fig(ctx, o.f, 0); }
      else if (o.kind === 'coin') { var q = E.io(Math.min(1, u)), ax = o.sx + (o.mx - o.sx) * q, ay = o.sy + (o.my - o.sy) * q, bx = o.mx + (o.tx - o.mx) * q, by = o.my + (o.ty - o.my) * q; ctx.drawImage(FX.ART.coin, Math.round(ax + (bx - ax) * q) - 2, Math.round(ay + (by - ay) * q) - 2); }
      else { ctx.fillStyle = o.col; var sz = o.size || 1; ctx.fillRect(x, y, sz, sz); }
    }
    G.tick = function (dtR) {
      G.rt += dtR; var dt = 0; if (G.stop > 0) G.stop -= dtR; else dt = dtR * G.ts; G.t += dt; G.dt = dt; G.st += dt; /* the place runs on the game clock too: hit-stop and slow motion hold the sea and the flames */
      try { for (var i = G.co.length - 1; i >= 0; i--) if (G.co[i].next(dt).done) G.co.splice(i, 1); } catch (e) { G.errors.push(String(e && e.stack || e)); console.error(e); G.co.length = 0; }
      stepFx(dt); G.shake = Math.max(0, G.shake - dtR * 2.2); if (G.flash > 0) G.flash -= dtR; G.frames++; G.render();
    };
    G.render = function () {
      var sh = G.shake * G.shake, ox = sh ? Math.round((hash(G.frames, 1) - .5) * 12 * sh) : 0, oy = sh ? Math.round((hash(G.frames, 2) - .5) * 8 * sh) : 0, i;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      var im = G.impact;
      if (im && im.on) { /* THE IMPACT FRAME: two tones, the figures as flat shapes, spikes from the hit. RBX: a full-screen Frame + the white sheets + one 'spikes' ImageLabel, shown for 3 to 5 frames */
        var inv = im.inv; ctx.fillStyle = inv ? '#fff' : '#0a0612'; ctx.fillRect(0, 0, W, H); var fg = inv ? '#0a0612' : '#fff';
        for (i = 0; i < 22; i++) { var a = i / 22 * 6.283 + hash(i, im.seed) * .25, r0 = 26 + hash(i, im.seed + 1) * 30, c = Math.cos(a), s = Math.sin(a); for (var k = 0; k < 6; k++) thick(ctx, im.x + c * (r0 + k * 40), im.y + s * (r0 + k * 40), im.x + c * (r0 + k * 40 + 40), im.y + s * (r0 + k * 40 + 40), 1 + k, i % 3 === 0 && im.col ? im.col : fg); }
        G.figs.forEach(function (f) { if (f.vis === false) return; var w = f.white; f.white = fg; FX.fig(ctx, f, G.t); f.white = w; });
        if (im.zoom) { var tmp = FX._tmp || (FX._tmp = mk(W, H)); tmp.getContext('2d').drawImage(cv, 0, 0); ctx.drawImage(tmp, Math.round(im.x - W / 4), Math.round(im.y - H / 4), W / 2, H / 2, 0, 0, W, H); } /* RBX: scale the scene Frame x2 about the hit for these frames */
      } else {
        if (ox || oy) { ctx.translate(ox * 2, oy * 2); G.stage(ctx, G); ctx.setTransform(1, 0, 0, 1, 0, 0); } /* the picture under the shake has no bare edge. RBX: the scene art is 8 px larger than the screen on every side */
        ctx.translate(ox, oy);
        G.stage(ctx, G);
        if (G.dim > 0) { ctx.fillStyle = 'rgba(8,4,18,' + (Math.round(G.dim * 10) / 10 * .75) + ')'; ctx.fillRect(-8, -8, W + 16, H + 16); }
        G.layers.forEach(function (l) { if (l.back) l.fn(ctx, G); });
        G.fx.forEach(function (o) { if (o.kind === 'ghost' || o.kind === 'smear' && o.back) drawFx(o); });
        G.figs.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); }).forEach(function (f) { if (f.vis === false) return; if (!f.air) FX.shadow(ctx, f.x, FX.GY + (f.gy || 0), f.kind === 'boss' ? 40 : 18); FX.fig(ctx, f, G.t); });
        G.fx.forEach(function (o) { if (o.kind !== 'ghost' && !(o.kind === 'smear' && o.back)) drawFx(o); });
        G.layers.forEach(function (l) { if (!l.back && !l.top) l.fn(ctx, G); });
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (G.bars > 0) { var bh = Math.round(G.bars * 16); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      G.layers.forEach(function (l) { if (l.top) l.fn(ctx, G); });
      if (G.flash > 0) { ctx.fillStyle = G.flashCol; ctx.fillRect(0, 0, W, H); }
    };
    G.layer = function (fn, where) { var l = { fn: fn, back: where === 'back', top: where === 'top' }; G.layers.push(l); return l; };
    G.unlayer = function (l) { var i = G.layers.indexOf(l); if (i >= 0) G.layers.splice(i, 1); };
    G.doImpact = function* (x, y, o) { /* 5 frames: black, white, black with zoom */
      o = o || {}; G.impact = { on: true, x: x, y: y, seed: Math.floor(R() * 99), inv: false, zoom: !!o.zoom, col: o.col }; var a = 0, n = 0, dur = o.dur || .2;
      while (a < dur) { a += 1 / 60; n++; G.impact.inv = (n >> 2) % 2 === 1; G.impact.seed += (n % 3 === 0) ? 1 : 0; yield; } G.impact = null; G.flash = .05; G.flashCol = '#fff';
    };
    /* input: real clicks on the canvas, in art pixels */
    function at(ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; }
    cv.addEventListener('pointerdown', function (ev) { var p = at(ev), hit = null; G.btns.forEach(function (b) { if (!b.off && p[0] >= b.x && p[0] < b.x + b.w && p[1] >= b.y && p[1] < b.y + b.h) hit = b; }); G.taps = (G.taps || 0) + 1; try { if (hit) hit.on(p); else if (G.onTap) G.onTap(p); } catch (e) { G.errors.push(String(e && e.stack || e)); } });
    /* the loop; ?manual=1 lets a robot step frozen time for film strips */
    G.manual = /manual=1/.test(location.search); var last = 0;
    function raf(now) { if (!G.manual) { var d = Math.min(.05, (now - (last || now)) / 1000); last = now; var n = Math.max(1, Math.round(d * 60)); for (var i = 0; i < n; i++) G.tick(1 / 60); } requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    G.advance = function (ms) { var n = Math.round(ms / (1000 / 60)); for (var i = 0; i < n; i++) G.tick(1 / 60); };
    return G;
  };

  /* ---------- HUD pieces (chrome): a life bar with a face, the big button. RBX: Frames with UIStroke off, 9-slice ImageLabels */
  FX.bar = function (ctx, x, y, w, frac, ghost, col, face, right, name) {
    ctx.fillStyle = '#140c1c'; ctx.fillRect(x - 2, y - 2, w + 4, 12); ctx.fillStyle = '#3a2f46'; ctx.fillRect(x, y, w, 8);
    var gw = Math.round(w * Math.max(0, ghost)), fw = Math.round(w * Math.max(0, frac));
    ctx.fillStyle = '#fff6e6'; ctx.fillRect(right ? x + w - gw : x, y, gw, 8); ctx.fillStyle = col; ctx.fillRect(right ? x + w - fw : x, y, fw, 8); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(right ? x + w - fw : x, y + 1, fw, 2);
    if (face) { var fx0 = right ? x + w + 3 : x - face.width - 3; ctx.fillStyle = '#140c1c'; ctx.fillRect(fx0 - 1, y - 5, face.width + 2, face.height + 2); ctx.save(); if (right) { ctx.translate(fx0 + face.width, y - 4); ctx.scale(-1, 1); ctx.drawImage(face, 0, 0); } else ctx.drawImage(face, fx0, y - 4); ctx.restore(); }
    if (name) FX.text(ctx, name, right ? x + w : x, y + 12, { a: right ? 'r' : 'l' });
  };
  FX.button = function (ctx, b, label, o) { /* o: fill 0..1, col, lit, sub */
    o = o || {}; var x = b.x, y = b.y, w = b.w, h = b.h, press = b.press > 0 ? 1 : 0; y += press;
    ctx.fillStyle = '#140c1c'; ctx.fillRect(x, y + 2, w, h); ctx.fillRect(x + 2, y, w - 4, h + 2 - press); ctx.fillStyle = o.lit ? '#fff6e6' : '#5a4f6a'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4); ctx.fillStyle = '#2a2236'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    if (o.fill > 0) { ctx.fillStyle = o.col || '#2fb8b0'; ctx.fillRect(x + 4, y + 4, Math.round((w - 8) * Math.min(1, o.fill)), h - 8); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x + 4, y + 4, Math.round((w - 8) * Math.min(1, o.fill)), 2); }
    FX.text(ctx, label, x + w / 2, y + (h - (o.s || 1) * 7) / 2 - 1, { s: o.s || 1, a: 'c', c: o.tc || '#fff' });
  };
  FX.cutin = function (ctx, art, u, y, col, name, fromRight) { /* the eyes band: slides in, holds, slides out. RBX: one clipped Frame (ClipsDescendants) holding a big ImageLabel + 6 streak ImageLabels on a loop */
    var h = 44, off = Math.round((u < .2 ? 1 - E.out(u / .2) : u > .85 ? -E.in((u - .85) / .15) : 0) * W * (fromRight ? 1 : -1));
    ctx.fillStyle = '#05030a'; ctx.fillRect(off, y - 2, W, h + 4); ctx.fillStyle = col; ctx.fillRect(off, y, W, h);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (var i = 0; i < 14; i++) { var lx = ((i * 71 + Math.floor(u * 2600) * (fromRight ? -1 : 1)) % 400 + 400) % 400 - 40; ctx.fillRect(off + lx, y + 3 + (i * 17) % (h - 6), 30 + (i % 3) * 14, 1 + i % 2); }
    var ex = Math.round(off + (fromRight ? 70 : 20) + (u - .5) * 20 * (fromRight ? -1 : 1));
    ctx.save(); ctx.translate(ex, y + 1); ctx.scale(fromRight ? -3 : 3, 3); /* the face strip is a close-up drawn at 3x (12 px pixels) for 0.7 s: noted in NOTES */ ctx.drawImage(art, fromRight ? -art.width : 0, 0); ctx.restore();
    ctx.fillStyle = '#05030a'; ctx.fillRect(off, y + h, W, 2);
    if (name && u > .25 && u < .9) { if (fromRight) FX.text(ctx, name, W / 2, y + h + 8, { s: 3, a: 'c', c: '#fff6e6' }); else if (FX.textW(name, 2) > 112) FX.text(ctx, name, W / 2, y + h + 6, { s: 2, a: 'c', c: '#fff6e6' }); else FX.text(ctx, name, W - 12, y + h - 20, { s: 2, a: 'r', c: '#fff' }); }
  };
  FX.snd = function (name, vol) { if (FX.mute) return; try { var a = new Audio(BASE + '../../../../../sfx/final/' + name + '.webm'); a.volume = vol || .5; var p = a.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } };
})();
