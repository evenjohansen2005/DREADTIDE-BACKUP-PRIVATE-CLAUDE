  // ---------- hand-drawn pixel maps: rows of palette letters ('.' = nothing), read once into small pictures.
  //            half = the rows are the left half and the last letter is the middle column; quad = the rows are the top left quarter
  function S(rows, half, quad) {
    var h0 = rows.length, w0 = rows[0].length, w = half || quad ? w0 * 2 - 1 : w0, h = quad ? h0 * 2 - 1 : h0, s = { w: w, h: h, d: new Uint8Array(w * h) }, x, y, c;
    for (y = 0; y < h0; y++) { if (rows[y].length !== w0 && window.console) console.error('pixel map: row ' + y + ' is not ' + w0 + ' wide: ' + rows[y]);
      for (x = 0; x < w0; x++) { c = IDX[rows[y][x]] || 0; s.d[y * w + x] = c; if (half || quad) s.d[y * w + w - 1 - x] = c; if (quad) { s.d[(h - 1 - y) * w + x] = c; s.d[(h - 1 - y) * w + w - 1 - x] = c; } } }
    return s;
  }
  function flipH(s) { var o = { w: s.w, h: s.h, d: new Uint8Array(s.w * s.h) }, x, y; for (y = 0; y < s.h; y++) for (x = 0; x < s.w; x++) o.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; return o; }
  function flipV(s) { var o = { w: s.w, h: s.h, d: new Uint8Array(s.w * s.h) }, x, y; for (y = 0; y < s.h; y++) for (x = 0; x < s.w; x++) o.d[y * s.w + x] = s.d[(s.h - 1 - y) * s.w + x]; return o; }
  function swap(s, a, b2) { var o = { w: s.w, h: s.h, d: s.d.slice() }, i; for (i = 0; i < o.d.length; i++) if (o.d[i] === IDX[a]) o.d[i] = IDX[b2]; return o; }
  // put a picture on a layer; clip = the mouth (a top and a bottom for every column), so that the lips cut what is behind them
  function blit(b, s, x, y, c, sh) {
    var i, j, v, X, Y, k;
    for (j = 0; j < s.h; j++) { Y = y + j; if (Y < 0 || Y >= b.h) continue; var o = sh ? sh(j) : 0;
      for (i = 0; i < s.w; i++) { v = s.d[j * s.w + i]; if (!v) continue; X = x + i + o; if (X < 0 || X >= b.w) continue; if (c) { k = X - c.x0; if (k < 0 || k >= c.n || Y < c.top[k] || Y > c.bot[k]) continue; } b.d[Y * b.w + X] = v; } }
  }
  // a plate of teeth: tooth tiles laid from the middle outwards (each shares its outline column with the next), mirrored to the other side.
  // Every tooth stays a rigid tile: the code only slides it up or down the jaw line in whole pixels.
  function run(tiles, d0) { var d = d0 || 0, out = []; tiles.forEach(function (t) { out.push([t, d]); d += t[0].length - 1; }); return out; }
  function jawPlate(list, lower) { var segs = []; list.forEach(function (e) { var t = S(e[0]), d = e[1]; if (lower) t = flipV(t); segs.push({ s: t, dx: d }); if (d * 2 + t.w - 1 !== 0) segs.push({ s: flipH(t), dx: -(d + t.w - 1) }); }); return segs; }

  /* the teeth, tooth by tooth. Each tile: two rows of gum, the gum's edge round the root, then the tooth (T = the one-pixel shine, W = the tooth, t = its shade side,
     s = the deep shade of the back teeth, K = the outline). The lower tiles are drawn hanging like the upper ones and turned over when they are read.
     The cat's own set, drawn bold: two chisels, a sabre, shearing teeth that get smaller and darker to the back. */
  var UI2 = ['PPPPPPP', 'PpppppP', 'pWWWWWp', 'KTWWWtK', 'KTWWWtK', 'KTWWWtK', 'KWWWWtK', '.KWWtK.', '..KKK..'],
    UF2 = ['PPPPPPPPPPP', 'PPpppppppPP', 'PpWWWWWWWpP', 'KTTWWWWWWtK', 'KTTWWWWWWtK', 'KTTWWWWWttK', 'KTWWWWWWttK', 'KTWWWWWWttK', 'KTWWWWWWtK.', 'KTWWWWWttK.', '.KTWWWWttK.', '.KTWWWWtK..', '.KTWWWttK..', '.KTWWWttK..', '..KTWWtK...', '..KTWWtK...', '..KTWttK...', '...KWtK....', '...KWtK....', '...KtK.....', '....K......'],
    UP2 = ['PPPPPPPPP', 'PpppppppP', 'pWWWWWWWp', 'KTTWWWWtK', 'KTWWWWWtK', '.KTWWWtK.', '.KTWWWtK.', '..KTWtK..', '..KWWtK..', '...KtK...', '....K....'],
    UP = ['PPPPPPP', 'PpppppP', 'pWWWWWp', 'KTWWWtK', 'KTWWWtK', '.KTWtK.', '.KWWtK.', '..KtK..', '...K...'], UM5 = ['PPPPP', 'PpppP', 'ptttp', 'KWtsK', 'KWtsK', '.KsK.', '..K..'],
    LI = ['PPPPP', 'PpppP', 'pWWWp', 'KTWtK', 'KWWtK', '.KtK.', '..K..'],
    LF2 = ['PPPPPPPPP', 'PpppppppP', 'pWWWWWWWp', 'KTTWWWWtK', 'KTWWWWWtK', 'KTWWWWWtK', 'KTWWWWttK', '.KTWWWtK.', '.KTWWWtK.', '.KTWWttK.', '..KWWtK..', '..KWttK..', '...KtK...', '....K....'],
    LP2 = ['PPPPPPPPP', 'PpppppppP', 'pWWWWWWWp', 'KTWWWWWtK', '.KTWWWtK.', '.KTWWWtK.', '..KWWtK..', '..KWttK..', '...KtK...', '....K....'],
    LP = ['PPPPPPP', 'PpppppP', 'pWWWWWp', 'KTWWWtK', '.KTWtK.', '.KWWtK.', '..KtK..', '...K...'], PAD3 = ['PPP', 'PPP', 'ppp'],
    // the teeth of the CHOMP: a zipper
    UZ = ['PPPPPPPPPPP', 'PpppppppppP', 'pWWWWWWWWWp', 'KTTWWWWWWtK', '.KTWWWWWtK.', '.KTWWWWWtK.', '..KTWWWtK..', '..KTWWWtK..', '...KTWtK...', '...KTWtK...', '....KWK....', '....KtK....', '.....K.....'],
    UZs = ['PPPPPPP', 'PpppppP', 'ptttttp', 'KWtttsK', '.KWtsK.', '.KWtsK.', '..KsK..', '...K...'];
  // the tongue lying in the mouth (left half), the throat (top left quarter) and what hangs in it
  var TG_A = S(['............rrrr...', '.........rrrPPPPrr.', '.......rrPPPRRRRRRr', '.....rrPPRRRRRRRRRr', '....rPPRRRRRRRRRRRr', '...rPRRRRRRRRRRRRRr', '..rPRRRRRRRRRRRRRRr', '.rPRRRRRRRRRRRRRRRr', '.rRRRRRRRRRRRRRRRRr', 'rRRRRRRRRRRRRRRRRRR', 'rRRRRRRRRRRRRRRRRRR', 'rrRRRRRRRRRRRRRRRRR'], 1),
    TH_A = S(['................nnnnn', '............nnnnnnnnn', '.........nnnnnnnnnnnn', '.......nnnnnnnnnnnnnn', '......nnnnnnnnnnMMMMM', '.....nnnnnnnnMMMnnnnn', '....nnnnnnnMMnnnnnnnn', '...nnnnnnMMnnnnnnmmmm', '..nnnnnnMnnnnnmmmmmmm', '.nnnnnnMnnnnmmmmmmmmm', '.nnnnnMnnnnmmmmmmmmmm', '.nnnnnMnnnmmmmmmmmmmm', 'nnnnnMnnnnmmmmmmmmmmm', 'nnnnnMnnnmmmmmmmmmmmm', 'nnnnnMnnnmmmmmmmmmmmm'], 0, 1),
    UVULA = S(['.rRRRr.', '.rRRRr.', '..rRr..', '..rRr..', '.rRRRr.', 'rPRRRRr', 'rPRRRRr', 'rRRRRRr', '.rRRRr.', '..rrr..']);
  var JAW = { up: jawPlate(run([UI2, UI2, UF2, UP2, UP, UM5])), lo: jawPlate(run([LI, LI, LF2, LP2, LP2, LP, PAD3]), 1), tg: TG_A, th: TH_A, uv: UVULA },
    // the CHOMP: a zipper of locked teeth, the two sabres over the lower lip
    BITE = { up: jawPlate(run([UZ, UF2, UZ, UZ, UZs])), lo: jawPlate(run([UZ], -5).concat(run([UZ, UZ, UZ, UZs, PAD3], 5)), 1) };

  // the tongue hanging out over the lip: a cap, a row that repeats, a tip. And the tongue that licks: a curled tip on a stalk.
  var TO_CAP = S(['.......rrrrrrrrrrrrr.......', '.....rrPPPPPPPPPPPPRrr.....', '....rPPPRRRRRRRRRRRRRRr....', '...rPPRRRRRRRrRRRRRRRRRr...']),
    TO_ROW = S(['...rPPRRRRRRRrRRRRRRRRrr...']),
    TO_TIP = S(['...rPPRRRRRRRrRRRRRRRRrr...', '..rPPRRRRRRRRrRRRRRRRRRrr..', '.rPPRRRRRRRRRrRRRRRRRRRRrr.', 'rPPRRRRRRRRRRrRRRRRRRRRRRrr', 'rPRRRRRRRRRRRrRRRRRRRRRRRrr', 'rPRTTRRRRRRRRRRRRRRRRRRRRrr', 'rPRTRRRRRRRRRRRRRRRRRRRRRrr', '.rRRRRRRRRRRRRRRRRRRRRRRrr.', '.rrRRRRRRRRRRRRRRRRRRRRrrr.', '..rrrRRRRRRRRRRRRRRRRrrrr..', '....rrrrRRRRRRRRRRrrrrr....', '.......rrrrrrrrrrrrr.......']),
    TC = S([
      '........................rrrrrrr.......',
      '......................rrPPPPPPPr......',
      '....................rrPPPPPPPPPPr.....',
      '...................rPPPPRRRRRRRPPr....',
      '.................rrPPPTTRRRRRRRRPPr...',
      '................rPPPRTRRRRRRRRRRRPr...',
      '...............rPPPRRRRRRRRRRRRRRrr...',
      '..............rPPRRRRRRRRRRRRRRRRrr...',
      '.............rPPRRRRRRRRRRRRRRRRRrr...',
      '............rPPRRRRRRRRRRRRRRRRRRrr...',
      '...........rPPRRRRRRRRRRRRRRRRRRRrr...',
      '...........rPPRRRRRRRRRRRRRRRRRRRrr...',
      '..........rPPRRRRRRRRRRRRRRRRRRRrr....',
      '.........rPPRRRRRRRRRRRRRRRRRRRrr.....',
      '.........rPPRRRRRRRRRRRRRRRrrrrr......',
      '........rPPRRRRrRRRRRRRRRrrrrrr.......',
      '........rPPRRRrRRRRRRRRRRrr...........',
      '.......rPPRRRrRRRRRRRRRrr.............',
      '.......rPPRRRrRRRRRRRrr...............',
      '......rPPRRRrRRRRRRrr.................',
      '......rPRRRrRRRRRRrr..................',
      '.....rPRRRRrRRRRRrr...................',
      '.....rPRRRrRRRRRrr....................',
      '....rPRRRRrRRRRrr.....................',
      '....rPRRRRrRRRRrr.....................',
      '...rPRRRRrRRRRRrr.....................',
      '...rPRRRRrRRRRrr......................',
      '...rPRRRRrRRRRrr......................',
      '..rPRRRRrRRRRRrr......................',
      '..rPRRRRrRRRRRrr......................',
      '..rPRRRRrRRRRRrr......................',
      '..rPRRRRrRRRRrr.......................',
      '.rPRRRRRrRRRRrr.......................',
      '.rPRRRRRrRRRRrr.......................',
      '.rPRRRRRrRRRRrr.......................',
      '.rRRRRRrRRRRRrr.......................',
      '.rRRRRRrRRRRRrr.......................',
      '.rRRRRRrRRRRRrr.......................',
      'rRRRRRRrRRRRRrr.......................',
      'rRRRRRRrRRRRRrr.......................',
      'rRRRRRRrRRRRRrr.......................']), TC2 = flipH(TC), TC_ROW = S(['rRRRRRRrRRRRRrr']), TC_ROW2 = flipH(TC_ROW);
  // the monster's eye (the one on the left; the other is its mirror), its nose with the snarl above it, the corner of the mouth, the cheek's stretch marks, a fang tip that peeks over the shut lip
  var EYE = S(['KKKK...............', '.KKKKKK............', '..KYYKKKKK.........', '.KYYYYYYKKKKK......', 'KYYYYYYYYYYKKKKK...', 'KYYYYYYYYYYYYYKKKK.', 'KYYYYYYYYYYYYYYYYK.', 'KYYYYYYYYYYYYYYYYK.', 'KYYYYYYYYYYYYYYYK..', '.KYYYYYYYYYYYYYK...', '..KYYYYYYYYYYYK....', '...KKYYYYYYYKK.....', '.....KKKKKKK.......']), EYE2 = flipH(EYE), EYER = swap(EYE, 'Y', 'E'), EYER2 = flipH(EYER),
    SNOUT = S(['d..d....', '.d..d...', '..d..d..', '...PPPPP', '...PPPPP', '....PRRR', '.....RRR', '.......K'], 1),
    CORNER = S(['K....', 'KK...', '.KK..', '..KKK']), CORNER2 = flipH(CORNER),
    STRETCH = S(['D.....', 'D..D..', '.D.D..', '.D..D.', '..D.D.', '....D.']), STRETCH2 = flipH(STRETCH),
    PEEK = S(['KWWWK', 'KTWtK', '.KWK.', '..K..']), PEEK2 = S(['KWWWWWK', 'KTWWWtK', 'KTWWWtK', '.KTWtK.', '.KTWtK.', '..KWK..', '..KtK..', '...K...']);

  var ECV = {};
  function ecurve(hw, n) { var k = hw + '|' + n, a = [], d; if (ECV[k]) return ECV[k]; for (d = 0; d <= hw; d++) a.push(1 - Math.pow(1 - Math.pow(d / hw, n), 1 / n)); return (ECV[k] = a); }

  /* ---------- THE CAT. One function draws every frame of it from a pose:
     m      0 = the cute cat, 1 = the monster (the head swells; its lips stay shut until the jaw drops); above 1 = even bigger
     open   how far the monster's jaw has dropped (0 shut, 1 wide, a little over 1 = the overshoot)     ch     1 = the CHOMP (a wide grin of locked teeth, mad white eyes)
     tongue 0..1 the tongue rolled out over the lip, tw = its swing   lickm 0..1 the monster's tongue goes round its upper lip   rage   red eyes
     look [x, y] where the pupils point (-1..1)   pup 1 = huge round pupils   blink, happy (eyes shut in a smile)   wide (surprised)
     mo 0..1 the cute cat's small mouth open (hungry, the burp)   lick 0..1 the tongue going round the lips   drool 0..1   cheek 1 = cheeks full
     sq squash (+ flatter, - taller)   fat = belly, in art pixels   wag = tail   ear = an ear twitch   sad
     It returns two layers (back, front: the fish goes between them, behind the teeth) and where the throat is. */
  function drawCat(p) {
    var b = B(CW, CH), f = B(CW, CH), bx = BX, gy = GY, s = p.m || 0, s1 = Math.min(s, 1), op = p.open === undefined ? 1 : p.open, ch = p.ch || 0, sq = p.sq || 0, fat = p.fat || 0, wag = p.wag || 0, lk = p.look || [0, 0];
    // the tail, the body, the paws
    part(b, function (L) { curve(L, [[bx - 14, gy - 5], [bx - 27, gy - 5], [bx - 34, gy - 13], [bx - 33 + wag, gy - 25], [bx - 27 + wag * 1.6, gy - 32]], 'O', 6); curve(L, [[bx - 32 + wag, gy - 27], [bx - 27 + wag * 1.6, gy - 32]], 'D', 6); });
    part(b, function (L) { ell(L, bx, gy - 20, 19 + fat, 21 + fat * .3, 'O'); ell(L, bx - 9 - fat * .5, gy - 10, 12, 10, 'O'); ell(L, bx + 8 + fat * .4, gy - 17, 10 + fat * .8, 15 + fat * .2, 'W'); rect(L, bx - 17 - fat, gy - 30, 5, 2, 'D'); rect(L, bx - 19 - fat, gy - 24, 6, 2, 'D'); rect(L, bx - 19 - fat, gy - 18, 5, 2, 'D'); curve(L, [[bx - 1 - fat * .5, gy - 14], [bx + 1 - fat * .5, gy - 7], [bx - 3 - fat * .5, gy - 2]], 'D', 1); });
    part(b, function (L) { ell(L, bx + 4, gy - 3, 6, 4, 'W'); ell(L, bx + 17 + fat * .4, gy - 3, 6, 4, 'W'); });
    // the head: the chin of the cute cat and of the shut monster is at the same height; the jaw drops from there to the floor, and the skull is pushed up by what is over
    var big = s > .12, o = big && !ch ? Math.max(0, op) : 0, oc = Math.min(o, 1) * s1, over = Math.max(0, o - 1);
    var rx = 25 + 25 * s + sq * 3 + (p.cheek || 0) * 4 + 2 * oc + 18 * over + 8 * ch, ry0 = 20 + 11 * s - sq * 3, bot = gy - 32 + 30 * oc, top = gy - 32 - 2 * ry0 - 2 * oc - 34 * over;
    if (ch) { bot = gy - 3; top = bot - 2 * (32 + (s - 1) * 20 - sq * 3); }
    var ry = (bot - top) / 2, hx = bx + 8 + 4 * s1 + (p.hx || 0), hy = (big ? top + ry : gy - 32 - ry0) + (p.hy || 0); if (!big) ry = ry0; top = hy - ry; bot = hy + ry;
    var es = 1 + .3 * s1, sp = 6 * s1 + 8 * ch, ey0 = hy - (ry - 20) * .55 + 3 * ch, mcx = Math.round(hx + lerp(6, 2, s1));
    var open = big && !ch && s > .97 && o > .05, yL = Math.round(bot - lerp(9, 18, s1) + (ch ? 5 : 0)), gw = ch ? 46 : Math.round(lerp(3, 40, s1)), yT = yL, yB = yL, msk = null, mouth, mr;
    if (open) { yT = Math.round(lerp(yL, top + 31, oc)); yB = Math.round(lerp(yL, bot - 6, oc)); if (yB - yT < 3) yB = yT + 3; }
    part(b, function (L) {
      var tw = p.ear || 0, x, y, i;
      poly(L, [[hx - 21 * es - sp, ey0 - 8 * es], [hx - 17 * es - sp, ey0 - 31 * es], [hx - 3 * es - sp, ey0 - 17 * es]], 'O'); poly(L, [[hx + 5 * es + sp, ey0 - 18 * es], [hx + 18 * es + sp + tw, ey0 - 32 * es + tw], [hx + 23 * es + sp, ey0 - 9 * es]], 'O');
      poly(L, [[hx - 17 * es - sp, ey0 - 13 * es], [hx - 15 * es - sp, ey0 - 25 * es], [hx - 8 * es - sp, ey0 - 17 * es]], 'P'); poly(L, [[hx + 10 * es + sp, ey0 - 18 * es], [hx + 17 * es + sp + tw, ey0 - 26 * es + tw], [hx + 19 * es + sp, ey0 - 13 * es]], 'P');
      ell(L, hx, hy, rx, ry, 'O');
      if (s > .5) {                                                         /* the monster's head is shaded in bands: light on the crown, shadow under the jaw */
        var a = Math.round(10 * s1), c2 = Math.round(8 * s1), dx, d1, d2, io = IDX.O;
        for (y = Math.floor(top); y <= bot; y++) for (x = Math.floor(hx - rx); x <= hx + rx; x++) { if (x < 0 || y < 0 || x >= L.w || y >= L.h || L.d[y * L.w + x] !== io) continue; dx = (x + .5 - hx) / rx; d1 = (y + .5 - hy - a) / ry; d2 = (y + .5 - hy + c2) / ry;
          if (dx * dx + d1 * d1 > 1 && y < hy) L.d[y * L.w + x] = IDX.L; else if (dx * dx + d2 * d2 > 1 && y > hy) L.d[y * L.w + x] = IDX.D; }
      }
      var ss = 1 + .3 * s1, sy = hy - ry + 1; rect(L, hx - 2 * ss - 4 * s1, sy, 2, Math.round(6 * ss), 'D'); rect(L, hx + 3 * ss - 4 * s1, sy - 1, 2, Math.round(7 * ss), 'D'); rect(L, hx + 8 * ss - 4 * s1, sy, 2, Math.round(6 * ss), 'D');
      rect(L, hx - rx + 1, hy + 2 - 8 * s1, 5, 2, 'D'); rect(L, hx - rx + 2, hy + 7 - 8 * s1, 5, 2, 'D');
      // the eyes: where they sit slides up and apart as the mouth takes the face
      var exl = Math.round(lerp(hx - 5, mcx - 19, s1) - 5 * ch), exr = Math.round(lerp(hx + 15, mcx + 19, s1) + 5 * ch), ey = Math.round(top + 19 - 5 * oc + 2 * s1 - 4 * ch + (p.sad ? 1 : 0)), ex;
      if (!big) { exl = hx - 5; exr = hx + 15; ey = hy - 1 + (p.sad ? 1 : 0); }                       /* the cute cat is drawn exactly as it always was */
      for (i = 0; i < 2; i++) {
        ex = i ? exr : exl;
        if (ch) { ell(L, ex, ey, 9, 9, 'T'); ell(L, ex + (i ? -2 : 2) + lk[0], ey + 1, 2, 2, 'K'); line(L, ex + (i ? 11 : -11), ey - 11, ex + (i ? -9 : 9), ey - 6, 'K', 2); }
        else if (s > .35) { ell(L, ex + (i ? -1 : 1), ey + 1, 13, 10, 'D'); blit(L, p.rage ? (i ? EYER2 : EYER) : (i ? EYE2 : EYE), ex - 9, ey - 6); var px0 = ex + (i ? -3 : 1) + Math.round(lk[0] * 2), yy, iy = IDX[p.rage ? 'E' : 'Y'];
          for (yy = ey - 4; yy <= ey + 6; yy++) for (x = px0; x < px0 + 3; x++) if (L.d[yy * L.w + x] === iy) L.d[yy * L.w + x] = IDX.K; px(L, px0 - 2, ey - 1, 'T'); px(L, px0 - 2, ey, 'T'); px(L, px0 - 3, ey - 1, 'T'); }
        else if (p.happy) { curve(L, [[ex - 5, ey + 1], [ex - 2, ey - 3], [ex + 1, ey - 3], [ex + 4, ey + 1]], 'K', 2); }
        else if (p.blink) { rect(L, ex - 5, ey, 10, 2, 'K'); }
        else { var w = p.wide ? 1 : 0, pr = p.pup ? 4 : 2.5; ell(L, ex, ey, 5 + w, 6 + w, 'G'); ell(L, ex + 1 + lk[0] * 1.6, ey + lk[1] * 1.4, pr, p.pup ? 5 : 5, 'K'); rect(L, ex - 2 + lk[0], ey - 4 + lk[1], 2, 2, 'T'); if (p.pup) rect(L, ex + 2 + lk[0], ey + 1 + lk[1], 1, 1, 'T');
          if (p.sad) { poly(L, [[ex - 7, ey - 8], [ex + 7, ey - 8], [ex + (i ? 7 : -7), ey - 3]], 'O'); line(L, ex + (i ? -7 : 7), ey - 8, ex + (i ? 7 : -7), ey - 4, 'K', 1); } }
      }
      if (!big) {                                                           /* the cute face: muzzle, nose, the small mouth */
        ell(L, hx + 6, hy + 10, 10, 6, 'W'); rect(L, hx + 5, hy + 5, 4, 2, 'P'); rect(L, hx + 6, hy + 7, 2, 1, 'P');
        var mo = p.mo || 0;
        if (mo > .05) { ell(L, hx + 7, hy + 11.5, 2 + 2.5 * mo, 1 + 3.5 * mo, 'M'); if (mo > .5) rect(L, hx + 5, hy + 13, 4, 2, 'R'); }
        else if (p.sad) { px(L, hx + 6, hy + 9, 'K'); px(L, hx + 7, hy + 9, 'K'); px(L, hx + 5, hy + 10, 'K'); px(L, hx + 8, hy + 10, 'K'); px(L, hx + 4, hy + 11, 'K'); px(L, hx + 9, hy + 11, 'K'); }
        else { px(L, hx + 6, hy + 9, 'K'); px(L, hx + 7, hy + 9, 'K'); px(L, hx + 4, hy + 10, 'K'); px(L, hx + 5, hy + 11, 'K'); px(L, hx + 9, hy + 10, 'K'); px(L, hx + 8, hy + 11, 'K'); px(L, hx + 3, hy + 9, 'K'); px(L, hx + 10, hy + 9, 'K'); }
        if (p.lick != null) { var a2 = Math.PI * (1 - p.lick), tx = hx + 6.5 + Math.cos(a2) * 7, ty = hy + 11 - Math.sin(a2) * 2.5 + 1; ell(L, tx, ty, 3.2, 2.6, 'R'); px(L, tx, ty, 'r'); }
        if (p.drool) rect(L, hx + 10, hy + 14, 2, Math.round(2 + 5 * p.drool), 'B');
        mouth = [hx + 6.5, hy + 11]; mr = [3, 2];
      } else {
        // the nose rides on the upper lip
        if (s < .6) { if (s < .5) ell(L, mcx, yL, gw + 5, 5 + 2 * s1, 'W'); rect(L, mcx - 2, yL - 5 - 2 * s1, 4, 2, 'P'); rect(L, mcx - 1, yL - 3 - 2 * s1, 2, 1, 'P'); }
        else blit(L, SNOUT, mcx - 7, yT - 11 - (open ? 0 : ch ? 8 : 1));
        if (open) msk = maw(L, f, mcx, yT, yB, lerp(6, 0, oc), 40, JAW, p, gy);
        else if (ch) msk = maw(L, f, mcx, yL - 7, yL + 8, 8, 46, BITE, p, gy);
        else {                                                              /* the lips shut: a grin that widens with the head, two fang tips over the lip */
          var sm = lerp(1, 7, s1), yc;
          for (i = -gw; i <= gw; i++) { yc = Math.round(yL - sm * (i / gw) * (i / gw)); px(L, mcx + i, yc, 'K'); if (s > .4) { px(L, mcx + i, yc + 1, 'K'); px(L, mcx + i, yc + 2, 'D'); } }
          if (s > .45) { i = Math.round(gw * .42); yc = Math.round(yL - sm * .42 * .42) + 1; if (s > .8) { blit(L, PEEK2, mcx - i - 3, yc); blit(L, PEEK2, mcx + i - 3, yc); } else { blit(L, PEEK, mcx - i - 2, yc); blit(L, PEEK, mcx + i - 2, yc); } }
          if (s > .6) { yc = Math.round(yL - sm); blit(L, CORNER, mcx - gw - 3, yc - 3); blit(L, CORNER2, mcx + gw - 1, yc - 3); }
        }
        mouth = open ? [mcx, yT + Math.round((yB - yT) * .5)] : [mcx, yL]; mr = open ? [40, (yB - yT) / 2] : [gw, ch ? 8 : 2];
      }
    });
    // whiskers: white, no outline; they bristle when the head swells
    var wx = big ? gw + 4 : 12, wl = 12 + 8 * s1, wy = big ? (msk ? msk.top[0] : yL - Math.round(lerp(1, 7, s1))) : hy + 10, wc = big ? mcx : hx + 6;
    line(b, wc + wx, wy - 1, wc + wx + wl, wy - 4 - 5 * s1, 'T'); line(b, wc + wx, wy + 2, wc + wx + wl, wy + 4 + 3 * s1, 'T'); line(b, wc - wx - 2, wy - 1, wc - wx - wl - 2, wy - 3 - 5 * s1, 'T'); line(b, wc - wx - 2, wy + 2, wc - wx - wl - 2, wy + 5 + 3 * s1, 'T');
    return { b: b, f: f, mouth: mouth, mr: mr, head: [hx, hy, rx, ry] };
  }
  /* the open maw. The lips are one curve over and one under, meeting in the corners; everything in the mouth is a hand-drawn picture cut by those lips:
     back layer = the dark of the mouth, the throat, the tongue lying in it; front layer = the gums and the plates of teeth, the lower lip, the tongue that hangs out */
  function maw(L, f, cx, yT, yB, sm, hw, tk, p, gy) {
    var n = hw * 2 + 1, E = ecurve(hw, 3.4), E2 = ecurve(hw, 2.7), Hc = yB - yT, aT = Math.round(Hc * .34), aB = Hc - aT, c = { x0: cx - hw, n: n, top: new Int16Array(n), bot: new Int16Array(n) }, c2 = { x0: cx - hw, n: n, top: c.top, bot: new Int16Array(n) }, Lm = B(L.w, L.h), i, d, y, u, x, xc, tg = p.tongue || 0, deep = !!tk.th;
    for (i = 0; i < n; i++) { d = Math.abs(i - hw); u = d / hw; c.top[i] = Math.round(yT + aT * E[d] - sm * u * u); c.bot[i] = Math.round(yB - aB * E2[d] - sm * u * u); c2.bot[i] = c.bot[i] + 30; for (y = c.top[i]; y <= c.bot[i]; y++) px(Lm, c.x0 + i, y, 'M'); }
    outline(Lm); outline(Lm);                                               /* the black lips, two pixels thick */
    for (i = 0; i < n; i++) { x = c.x0 + i; px(L, x, c.top[i] - 3, 'L'); px(L, x, c.bot[i] + 3, 'L'); px(L, x, c.bot[i] + 4, 'D'); }
    for (i = 0; i < Lm.d.length; i++) if (Lm.d[i]) L.d[i] = Lm.d[i];
    blit(L, CORNER, c.x0 - 5, c.top[0] - 4); blit(L, CORNER2, c.x0 + n, c.top[0] - 4);
    if (Hc > 30) { blit(L, STRETCH, c.x0 - 8, c.top[0] + 4); blit(L, STRETCH2, c.x0 + n + 2, c.top[0] + 4); }
    if (deep) {                                                             /* the back of the mouth: the throat, what hangs in it, the tongue lying on the floor */
      var ty = yT + Math.round(Hc * .46);
      for (i = 6; i < n - 6; i++) { d = Math.min(hw, Math.round(Math.abs(i - hw) * hw / (hw - 6))); for (y = yT + 5 + Math.round(aT * E[d]); y <= yB - 5 - Math.round(aB * E2[d]); y++) px(L, c.x0 + i, y, 'n'); }
      blit(L, tk.th, cx - (tk.th.w >> 1), ty - (tk.th.h >> 1), c);
      if (tk.uv) blit(L, tk.uv, cx - (tk.uv.w >> 1), ty - (tk.th.h >> 1) - 1, c);
      for (y = yB - 9; y <= yB; y++) for (x = cx - (tk.tg.w >> 1) + 1; x < cx + (tk.tg.w >> 1); x++) { i = x - c.x0; if (y >= c.top[i] && y <= c.bot[i]) px(L, x, y, 'R'); }
      blit(L, tk.tg, cx - (tk.tg.w >> 1), yB - 8 - tk.tg.h, c);
    }
    // the gums, then the lower teeth, then the upper teeth over them (a sabre is not cut by the lower lip: it hangs over it when the jaw is nearly shut)
    for (i = 3; i < n - 3; i++) for (y = 0; y < (deep ? 2 : 1); y++) { if (c.top[i] + y <= c.bot[i]) px(f, c.x0 + i, c.top[i] + y, 'P'); if (c.bot[i] - y >= c.top[i]) px(f, c.x0 + i, c.bot[i] - y, 'P'); }
    function fits(g) { var a = clamp(hw + g.dx, 0, n - 1), z = clamp(hw + g.dx + g.s.w - 1, 0, n - 1); xc = hw + g.dx + (g.s.w >> 1); return xc >= 0 && xc < n && Math.min(c.bot[a] - c.top[a], c.bot[z] - c.top[z]) >= Math.min(g.s.h, 8, Hc * .6); }
    function lower() { tk.lo.forEach(function (g) { if (fits(g)) blit(f, g.s, cx + g.dx, c.bot[xc] - g.s.h + 1, c); }); }
    lower();
    tk.up.forEach(function (g) { if (fits(g)) blit(f, g.s, cx + g.dx, c.top[xc], g.s.h > 18 ? c2 : c); });
    var lm = p.lickm == null || !deep || Hc < 50 ? -1 : p.lickm;
    if (lm >= 0 && (lm < .42 || lm > .58)) {                                 /* the tongue licks the chops: up and round the upper lip, on the right, then on the left */
      var rt = lm < .5, lx = rt ? cx - 8 : cx + 8 - TC.w + 1, ly = yT - 9;
      part(f, function (T2) { blit(T2, rt ? TC : TC2, lx, ly); for (y = ly + TC.h; y < yB - 3; y++) blit(T2, rt ? TC_ROW : TC_ROW2, rt ? lx : lx + TC.w - 15, y); }); lower();
    } else if (lm >= 0) tg = .7;
    for (i = 0; i < n; i++) { if (f.d[(c.bot[i] + 1) * f.w + c.x0 + i]) continue; px(f, c.x0 + i, c.bot[i] + 1, 'K'); px(f, c.x0 + i, c.bot[i] + 2, 'K'); }
    if (deep && tg > .05 && Hc > 20) {                                      /* the tongue out over the lower teeth and the lip, down to the planks */
      var y0 = yB - 11, full = gy + 4 - y0 + 1, len = Math.max(TO_CAP.h + TO_TIP.h, Math.round(full * tg)), nb = len - TO_CAP.h - TO_TIP.h, tw = p.tw || 0, sh = function (k) { return function (j) { return Math.round(tw * 2.4 * Math.pow((k + j) / len, 2)); }; };
      part(f, function (T2) { blit(T2, TO_CAP, cx - 13, y0, null, sh(0)); for (y = 0; y < nb; y++) blit(T2, TO_ROW, cx - 13, y0 + TO_CAP.h + y, null, sh(TO_CAP.h + y)); blit(T2, TO_TIP, cx - 13, y0 + TO_CAP.h + nb, null, sh(TO_CAP.h + nb)); });
    }
    return c;
  }
