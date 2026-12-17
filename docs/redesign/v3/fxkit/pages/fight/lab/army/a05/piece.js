/* a05 MYTHICAL: BLOOD NIGHT (army round 1, Opus 5.5 soldier a05, 2026-12-16).
   One MYTHICAL step on the KRAKEN'S chest (r2d rung 5 -> 6), from LEGENDARY's golden afterglow to the blood night and back to rest.
   Everything is drawn at ART resolution (640x360) and blown up by a WHOLE factor, so every frame has one pixel size:
     world canvas (padded, so it can be tilted) -> rotated at art res (nearest) -> cropped and scaled x2 / x3 to the screen;
     UI canvas (counter, word, cut-ins) at art res -> x2.
   Beats (ms): 0 golden afterglow | 1300 strain (identical on every attempt) | 2100 cut wide: the gold DRAINS (a cloud shadow races over)
   | 2600 the wind turns, storm boils in | 3000 red shoal + the kraken's shadow | 4600 GEM insert: the lock wakes as an eye
   | 4950 match cut: the MOON in the same place | 5350 wide: red light pours down from the moon | 5600 the sea stands up
   | 6800 silence (rain hangs) | 7100 BLACK-FLASH hit, the ship tilts, lightning DOWN, arms rise, the eye opens, MYTHICAL cracks in
   | 8100 terror cut-ins lit from above | 8600 the counter catches fire | 10000 delayed shockwave | 10600 the sea lets go | 12600 hold. */
(function () {
  'use strict';
  var AW = 640, AH = 360, P = 48, WW = AW + 2 * P, WH = AH + 2 * P;
  var LAB = '../../';
  var HOR = 153, RAIL = 199, CHX = 320, CHB = 288;          // horizon, rail top, chest centre x, chest bottom on the deck
  var T = { STRAIN: 1300, TURN: 2100, WIND: 2250, SHOAL: 2700, GEM: 4150, MOON: 4500, WIDE: 4900, RISE: 5150, HUSH: 6300,
    HIT: 6600, WORD: 7200, CUT: 7600, FIRE: 8100, WAVE: 9500, LET: 10100, LAND: 11500, END: 13000 };
  var B = {}, IM = {}, ready = false;

  /* ------------------------------------------------------------------ helpers */
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; c.x = x; return c; }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k * k; }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hsh(a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
  function load(n, src) { var im = new Image(); im.src = src; IM[n] = im; return im; }
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x | 0, y | 0, w, h); }

  /* luminance -> ramp remap (pre-baked once) */
  function remap(src, ramp, lo, hi, mix) {
    var w = src.width, h = src.height, c = cv(w, h); c.x.drawImage(src, 0, 0);
    var d = c.x.getImageData(0, 0, w, h), a = d.data, R = ramp.map(rgb), n = R.length;
    for (var i = 0; i < a.length; i += 4) {
      if (!a[i + 3]) continue;
      var L = (0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2]) / 255, k = cl(Math.floor((L - lo) / (hi - lo) * n), 0, n - 1), q = R[k];
      a[i] = Math.round(q[0] * (1 - mix) + a[i] * mix); a[i + 1] = Math.round(q[1] * (1 - mix) + a[i + 1] * mix); a[i + 2] = Math.round(q[2] * (1 - mix) + a[i + 2] * mix); a[i + 3] = 255;
    }
    c.x.putImageData(d, 0, 0); return c;
  }
  /* pad a 640x360 layer to the world size by stretching its edge columns/rows (so a tilt never shows a hole) */
  function pad(src) {
    var c = cv(WW, WH), x = c.x; x.drawImage(src, P, P);
    x.drawImage(c, P, P, 1, AH, 0, P, P, AH); x.drawImage(c, P + AW - 1, P, 1, AH, P + AW, P, P, AH);
    x.drawImage(c, 0, P, WW, 1, 0, 0, WW, P); x.drawImage(c, 0, P + AH - 1, WW, 1, 0, P + AH, WW, P);
    return c;
  }
  /* a one-colour silhouette or a 1-px outline of an image's alpha */
  function sil(src, col, yMax) {
    var w = src.width, h = src.height, c = cv(w, h); c.x.drawImage(src, 0, 0);
    if (yMax != null) c.x.clearRect(0, yMax, w, h);
    c.x.globalCompositeOperation = 'source-in'; c.x.fillStyle = col; c.x.fillRect(0, 0, w, h); return c;
  }
  function outline(src, col, yMax) {
    var w = src.width, h = src.height, s = cv(w, h); s.x.drawImage(src, 0, 0); if (yMax != null) s.x.clearRect(0, yMax, w, h);
    var d = s.x.getImageData(0, 0, w, h).data, c = cv(w, h), o = c.x.createImageData(w, h), q = rgb(col);
    function A(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 255 : d[(y * w + x) * 4 + 3]; }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] && (!A(x - 1, y) || !A(x + 1, y) || !A(x, y - 1) || !A(x, y + 1))) { var i = (y * w + x) * 4; o.data[i] = q[0]; o.data[i + 1] = q[1]; o.data[i + 2] = q[2]; o.data[i + 3] = 255; }
    c.x.putImageData(o, 0, 0); return c;
  }
  /* a ring around an image's alpha at distance r (1 or 2), for the chest's red aura */
  function ring(src, r, col, seed, tongues) {
    var w = src.width + 16, h = src.height + 16, s = cv(w, h); s.x.drawImage(src, 8, 8);
    var d = s.x.getImageData(0, 0, w, h).data, c = cv(w, h), o = c.x.createImageData(w, h), q = rgb(col), R = rng(seed);
    function A(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3] > 0; }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      if (A(x, y)) continue; var hit = false;
      for (var j = -r; j <= r && !hit; j++) for (var i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r && A(x + i, y + j)) { hit = true; break; }
      if (hit) { var k = (y * w + x) * 4; o.data[k] = q[0]; o.data[k + 1] = q[1]; o.data[k + 2] = q[2]; o.data[k + 3] = 255; }
    }
    c.x.putImageData(o, 0, 0);
    if (tongues) { // wind-torn flame tongues blown LEFT off the top edges
      for (var n = 0; n < 9; n++) {
        var tx = 10 + Math.floor(R() * (w - 20)), ty = 0; for (ty = 0; ty < h; ty++) if (A(tx, ty)) break;
        var L = 3 + Math.floor(R() * 6); for (var m = 0; m < L; m++) px(c.x, tx - m, ty - 2 - Math.floor(m * 0.6) - (m % 2), 1 + (m < 2 ? 1 : 0), 1, m < L - 2 ? col : '#7A0E2A');
      }
    }
    return c;
  }
  /* text baked crisp at art res: vertical colour ramp + hard outline */
  function bakeText(str, size, ramp, ol, ol2) {
    var t = cv(10, 10); t.x.font = size + "px 'Jersey 25'"; var w = Math.ceil(t.x.measureText(str).width) + 12, h = Math.ceil(size * 1.3) + 8;
    var m = cv(w, h); m.x.font = size + "px 'Jersey 25'"; m.x.textBaseline = 'middle'; m.x.fillStyle = '#000'; m.x.fillText(str, 6, h / 2);
    var d = m.x.getImageData(0, 0, w, h).data, c = cv(w, h), o = c.x.createImageData(w, h);
    var top = h, bot = 0; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 110) { top = Math.min(top, y); bot = Math.max(bot, y); }
    function on(x, y) { return x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 110; }
    var R = ramp.map(rgb), O = rgb(ol), O2 = ol2 ? rgb(ol2) : null;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var i = (y * w + x) * 4, q = null;
      if (on(x, y)) q = R[cl(Math.floor((y - top) / Math.max(1, bot - top + 1) * R.length), 0, R.length - 1)];
      else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) || on(x - 1, y - 1) || on(x + 1, y + 1) || on(x + 1, y - 1) || on(x - 1, y + 1)) q = O;
      else if (O2 && (on(x, y - 2) || on(x - 1, y - 2) || on(x + 1, y - 2))) q = O2;   // a 1-px drop shadow under the outline
      if (q) { o.data[i] = q[0]; o.data[i + 1] = q[1]; o.data[i + 2] = q[2]; o.data[i + 3] = 255; }
    }
    c.x.putImageData(o, 0, 0); c.top = top; c.bot = bot; return c;
  }
  function disc(c, cx, cy, r, col) { for (var y = -r; y <= r; y++) { var hw = Math.floor(Math.sqrt(r * r - y * y + r * 0.6)); px(c, cx - hw, cy + y, hw * 2 + 1, 1, col); } }
  function line(c, x0, y0, x1, y1, col, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (var i = 0; i <= n; i++) { var k = n ? i / n : 0; px(c, Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k), w || 1, w || 1, col); } }

  /* ------------------------------------------------------------------ palettes */
  var GOLD = ['#1C0E10', '#3A1C16', '#6A3418', '#A0581C', '#D08A2A', '#F2B83C', '#FFDA6A', '#FFF0B0'];
  var DRAIN = ['#08090F', '#141823', '#222837', '#323a4c', '#465064', '#5c677c', '#7a8698', '#a0aab8'];
  var BLOOD = ['#07020A', '#140410', '#26081A', '#3C0C22', '#58122C', '#7A1C38', '#A02A46', '#C84058'];
  var WALL = ['#0E0208', '#1A040E', '#2A0716', '#3E0C20', '#58122A', '#7A1C36'];
  var FOAM = ['#B8344E', '#FF8A9A', '#FFE4E4'];
  var MYTH = '#FF2E63', INK = '#040006', PALE = '#FFD0D8';

  /* ------------------------------------------------------------------ bakes */
  function bake(S) {
    var L = { sky: S.img('deck-sky'), ship: S.img('deck-ship'), deck: S.img('deck-deck'), us: S.img('deck-us') };
    ['sky', 'ship', 'deck', 'us'].forEach(function (n) {
      var hiR = n === 'us' ? 1.05 : n === 'deck' ? 0.92 : 0.70;
      B[n + 'G'] = pad(remap(L[n], GOLD, 0.04, 0.70, n === 'deck' ? 0.35 : 0.2));
      B[n + 'D'] = pad(remap(L[n], DRAIN, 0.04, 0.70, 0.12));
      B[n + 'R'] = pad(remap(L[n], BLOOD, 0.03, hiR, 0.08));
    });
    // black-flash silhouettes: ship + foreground mast + the rail (deck rows above the floor) + the chest's NEW form
    B.silShip = pad(sil(L.ship, INK)); B.silUs = pad(sil(L.us, INK)); B.silRail = pad(sil(L.deck, INK, 229));
    B.olShip = pad(outline(L.ship, MYTH)); B.olUs = pad(outline(L.us, MYTH)); B.olRail = pad(outline(L.deck, MYTH, 229));
    var c5 = S.chest('r2d', 5), c6 = S.chest('r2d', 6); B.c5 = c5; B.c6 = c6;
    B.c5D = remap(c5, DRAIN, 0.02, 0.8, 0.45); B.c5R = remap(c5, BLOOD.concat(['#F07088']), 0.02, 0.75, 0.4);
    B.silC6 = sil(c6, INK); B.olC6 = outline(c6, MYTH);
    B.aura = [0, 1, 2].map(function (k) { var a = ring(c6, 2, '#7A0E2A', 11 + k, false), b = ring(c6, 1, MYTH, 21 + k, true); a.x.drawImage(b, 0, 0); return a; });
    B.auraGold = ring(c5, 1, '#FFD23C', 5, false);
    // storm sky (blood): stepped bands, darker at the top
    var sk = cv(WW, WH), x = sk.x, bands = ['#0A0208', '#12040C', '#1C0612', '#280A18', '#360E20', '#481428'];
    for (var i = 0; i < bands.length; i++) px(x, 0, 0 + i * 30, WW, WH, bands[i]);
    B.skyR = sk;
    B.skyRS = cv(WW, WH); B.skyRS.x.drawImage(sk, 0, 0); B.skyRS.x.drawImage(B.skyR, 0, 0); // (kept for symmetry)
    // clouds: two banks (left, right) x two lights (drained / blood)
    B.cloud = {}; [['D', ['#10131c', '#1a1f2c', '#2a3142', '#3e475a']], ['R', ['#0C0208', '#1C0610', '#34091C', '#5E142C']]].forEach(function (pp) {
      ['L', 'Rt'].forEach(function (side, si) {
        var w = 480, h = 150, c = cv(w, h), r = rng(si * 7 + 3), col = pp[1], bl = [];
        px(c.x, 0, 0, w, 30, col[0]);
        for (var i = 0; i < 70; i++) {
          var bx = Math.floor(r() * w), lead = si === 0 ? w - bx : bx, rr = Math.round(12 + r() * 22 - (lead < 120 ? (120 - lead) * 0.1 : 0));
          if (rr < 5) continue; bl.push([bx, Math.round(16 + r() * (lead < 120 ? 26 : 62)), rr]);
        }
        bl.sort(function (a, b) { return a[1] - b[1]; });
        bl.forEach(function (b) { disc(c.x, b[0], b[1], b[2], col[0]); disc(c.x, b[0] - 1, b[1] - 1, b[2] - 2, col[1]); disc(c.x, b[0] - 2, b[1] - 3, b[2] - 5, col[2]); if (b[2] > 13) disc(c.x, b[0] - 4, b[1] - 6, b[2] - 11, col[3]); });
        B.cloud[side + pp[0]] = c;
      });
    });
    // the moon (wide) and its halo; the red-lit version only (it is red from the moment we see it wide)
    var mo = cv(120, 120); x = mo.x;
    disc(x, 60, 60, 52, '#1C0612'); disc(x, 60, 60, 44, '#2E0A18'); disc(x, 60, 60, 36, '#4A1024');
    disc(x, 60, 60, 26, '#B01E40'); disc(x, 58, 58, 24, '#E0284E'); disc(x, 56, 55, 19, '#FF4A6C');
    disc(x, 66, 64, 5, '#C4223F'); disc(x, 51, 66, 3, '#C4223F'); disc(x, 62, 49, 4, '#E43456'); disc(x, 48, 53, 2, '#C4223F');
    px(x, 47, 44, 4, 1, '#FF9AAA'); px(x, 45, 45, 2, 2, '#FF9AAA');
    B.moon = mo;
    // inserts: the lock GEM waking as an eye (6 frames), the MOON in the same place (radius 40)
    B.gem = []; for (var f = 0; f < 6; f++) B.gem.push(gemFrame(f));
    B.moonX = moonInsert();
    // the sea wall: body + 2 crest frames
    B.wall = [0, 1].map(wallFrame);
    // lightning bolts: 3 strikes x 2 variants + 2 ambient
    B.bolt = {}; [[1, 118, 70], [2, 436, 470], [3, 566, 548], [4, 150, 120], [5, 500, 530]].forEach(function (b) { B.bolt[b[0]] = [boltFrame(b[1], b[2], b[0] * 31), boltFrame(b[1] + 3, b[2] - 2, b[0] * 31 + 7)]; });
    // UI text
    B.luck = bakeText('LUCK', 13, ['#E8FFB0', '#9CF06A', '#52B84E'], '#0A1A0C');
    B.num = bakeText('x12,500', 22, ['#E8FFB0', '#B8F27A', '#6BE35A', '#3A9A3E'], '#0A1A0C', '#000000');
    B.numScared = bakeText('x12,500', 22, ['#B8C8A0', '#8CA870', '#5C7A50', '#3A5A3E'], '#0A1A0C', '#000000');
    B.word = bakeText('MYTHICAL', 46, ['#FFC4D0', '#FF8AA4', '#FF2E63', '#FF2E63', '#D01848', '#9A0E34'], '#2A0410', '#000000');
    crackWord();
    // cut-in panels: captain, Brakka, Tide; terror lit red from above, wind cycle (row 3), tilted panel frames
    B.cut = [['captain', 'panel1', 164, 124], ['brakka', 'panel2', 134, 118], ['tide', 'panel3', 116, 112]].map(function (p) {
      var out = []; for (var f = 0; f < 3; f++) out.push(panel(IM['b_' + p[0]], IM[p[1]], p[2], p[3], f)); return out;
    });
    ready = true;
  }

  function gemFrame(f) {
    // a huge faceted red gem in its gold bezel on the chest's dark lid; f 0..5 = the slit pupil opening (0 = a jewel, 5 = an eye)
    var c = cv(AW, AH), x = c.x, cx = 320, cy = 180;
    px(x, 0, 0, AW, AH, '#0E0610');
    for (var y = 0; y < AH; y += 9) px(x, 0, y, AW, 1, '#1A0C1A');                    // lid planks, huge
    px(x, 0, 60, AW, 10, '#6A3418'); px(x, 0, 62, AW, 4, '#A0581C'); px(x, 0, 290, AW, 10, '#6A3418'); px(x, 0, 292, AW, 4, '#A0581C');
    disc(x, cx, cy, 70, '#2A1006'); disc(x, cx, cy, 66, '#7A4214'); disc(x, cx, cy, 62, '#C88424'); disc(x, cx - 2, cy - 2, 58, '#F2B83C'); disc(x, cx, cy, 54, '#8A4A16');
    for (var a = 0; a < 16; a++) { var an = a / 16 * Math.PI * 2; px(x, Math.round(cx + Math.cos(an) * 61) - 2, Math.round(cy + Math.sin(an) * 61) - 2, 4, 4, '#FFE08A'); }
    disc(x, cx, cy, 50, '#3A0614'); disc(x, cx, cy, 47, '#7A0E2A'); disc(x, cx, cy, 42, '#B0163C'); disc(x, cx - 3, cy - 3, 34, '#E0204C'); disc(x, cx - 6, cy - 7, 20, '#FF4A70');
    // facets (a jewel) fade out as the eye wakes
    if (f < 3) { line(x, cx - 40, cy, cx + 40, cy, '#9A1234'); line(x, cx, cy - 40, cx, cy + 40, '#9A1234'); line(x, cx - 28, cy - 28, cx + 28, cy + 28, '#C81A44'); line(x, cx + 28, cy - 28, cx - 28, cy + 28, '#C81A44'); }
    if (f >= 2) { // iris fibres
      for (var i = 0; i < 48; i++) { var b = i / 48 * Math.PI * 2, r0 = 14, r1 = 30 + (i % 3) * 4; line(x, Math.round(cx + Math.cos(b) * r0), Math.round(cy + Math.sin(b) * r0), Math.round(cx + Math.cos(b) * r1), Math.round(cy + Math.sin(b) * r1), i % 2 ? '#FF6A80' : '#CC1C3E'); }
    }
    var sw = [0, 1, 2, 4, 6, 7][f], sh = [0, 10, 24, 36, 40, 42][f];
    if (sh) { for (var yy = -sh; yy <= sh; yy++) { var hw = Math.round(sw * Math.sqrt(1 - (yy * yy) / (sh * sh + 1))); px(x, cx - hw, cy + yy, hw * 2 + 1, 1, INK); } px(x, cx - sw - 1, cy - sh, 1, sh * 2, '#FF9AAA'); }
    px(x, cx - 26, cy - 30, 8, 4, '#FFC4CC'); px(x, cx - 28, cy - 26, 4, 4, '#FFC4CC');   // the wet highlight
    return c;
  }
  function moonInsert() {
    var c = cv(AW, AH), x = c.x, cx = 320, cy = 180;
    px(x, 0, 0, AW, AH, '#12040C');
    disc(x, cx, cy, 96, '#1C0612'); disc(x, cx, cy, 80, '#2A0816'); disc(x, cx, cy, 64, '#3E0C20');
    disc(x, cx, cy, 52, '#901A38'); disc(x, cx - 2, cy - 2, 50, '#C4223F'); disc(x, cx - 4, cy - 5, 42, '#E0284E'); disc(x, cx - 7, cy - 9, 30, '#FF4A6C');
    disc(x, cx + 14, cy + 10, 9, '#B01E3A'); disc(x, cx - 18, cy + 16, 6, '#B01E3A'); disc(x, cx + 6, cy - 22, 7, '#D02A4A'); disc(x, cx - 26, cy - 8, 4, '#C4223F'); disc(x, cx + 28, cy - 6, 3, '#B01E3A');
    px(x, cx - 28, cy - 34, 8, 2, '#FF9AAA'); px(x, cx - 32, cy - 32, 4, 4, '#FF9AAA');
    return c;
  }
  function wallFrame(v) {
    var w = WW, h = 220, c = cv(w, h), x = c.x, r = rng(5 + v);
    for (var X = 0; X < w; X++) {
      var crest = 22 + Math.round(6 * Math.sin(X / 37) + 4 * Math.sin(X / 13 + 1.3) + 2 * Math.sin(X / 5.1 + v * 1.7));
      for (var Y = crest; Y < h; Y++) { var k = cl(Math.floor(Math.pow(1 - (Y - crest) / (h - crest), 2.2) * WALL.length * 0.999 + 0.55 * Math.sin(X / 19 + Y / 6 + v)), 0, WALL.length - 1); px(x, X, Y, 1, 1, WALL[k]); }
      px(x, X, crest, 1, 1, FOAM[1]); px(x, X, crest + 1, 1, 1, FOAM[0]);
    }
    // claw crests: every ~44 px a curl breaking LEFT (with the wind), foam fingers
    for (var cx = 20 + v * 5; cx < w + 30; cx += 62) {
      var base = 22 + Math.round(6 * Math.sin(cx / 37) + 4 * Math.sin(cx / 13 + 1.3));
      // the curl: a hooked crest rising behind and breaking LEFT, its lip of foam, its hollow dark under the lip
      for (var i = 0; i < 26; i++) { var yy = base - Math.round(Math.sin(i / 25 * Math.PI * 0.85) * 20), xx = cx - i; px(x, xx, yy + 3, 1, base - yy + 2, WALL[4 + (i < 16 ? 1 : 0)]); px(x, xx, yy, 1, 3, i > 18 ? FOAM[2] : FOAM[1]); }
      var tipx = cx - 25, tipy = base - Math.round(Math.sin(25 / 25 * Math.PI * 0.85) * 20);
      px(x, tipx - 4, tipy + 1, 4, 2, FOAM[2]); px(x, tipx - 6, tipy + 3, 3, 2, FOAM[1]); px(x, tipx - 3, tipy + 3, 3, 4, WALL[0]);
      for (var f = 0; f < 5; f++) { var fx = tipx - 7 - f * 2, fy = tipy + 5 + f * 3; px(x, fx, fy, 3, 1, FOAM[2 - (f > 2 ? 1 : 0)]); px(x, fx + 1, fy + 1, 1, 1, FOAM[0]); }
      px(x, tipx + 2, tipy + 4, 8, 3, WALL[0]); px(x, tipx + 4, tipy + 7, 10, 2, WALL[1]);
    }
    // streaks running DOWN the face
    for (var n = 0; n < 340; n++) { var sx = Math.floor(r() * w), sy = 28 + Math.floor(Math.pow(r(), 1.6) * (h - 40)), L = 4 + Math.floor(r() * 14); px(x, sx, sy, 1, L, r() < 0.35 ? FOAM[0] : WALL[3]); if (r() < 0.25) px(x, sx, sy, 1, 2, FOAM[1]); }
    return c;
  }
  function boltFrame(x0, x1, seed) {
    var c = cv(WW, WH), x = c.x, r = rng(seed), pts = [[x0 + P, 0 + P + 6], [x1 + P, HOR + P + 40]];
    for (var it = 0; it < 6; it++) { var np = []; for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1]; np.push(a); np.push([(a[0] + b[0]) / 2 + (r() - 0.5) * (b[1] - a[1]) * 0.45, (a[1] + b[1]) / 2]); } np.push(pts[pts.length - 1]); pts = np; }
    function draw(ps, core) {
      for (var i = 0; i < ps.length - 1; i++) line(x, ps[i][0] - 1, ps[i][1], ps[i + 1][0] - 1, ps[i + 1][1], '#7A0E2A', 3);
      for (i = 0; i < ps.length - 1; i++) line(x, ps[i][0], ps[i][1], ps[i + 1][0], ps[i + 1][1], MYTH, 1);
      if (core) for (i = 0; i < ps.length - 1; i++) line(x, ps[i][0], ps[i][1] + 1, ps[i + 1][0], ps[i + 1][1] + 1, PALE, 1);
    }
    for (var b = 0; b < 3; b++) { var k = 8 + Math.floor(r() * (pts.length - 24)), p0 = pts[k], br = [p0], dir = r() < 0.5 ? -1 : 1; for (var j = 1; j < 7; j++) br.push([p0[0] + dir * j * (4 + r() * 5), p0[1] + j * (5 + r() * 4)]); draw(br, false); }
    draw(pts, true);
    var e = pts[pts.length - 1]; for (var s = 0; s < 10; s++) px(x, e[0] - 8 + Math.floor(r() * 16), e[1] - Math.floor(r() * 10), 1, 2, PALE); // the strike's splash
    return c;
  }
  function crackWord() {
    var w = B.word, h = w.height, d = w.x.getImageData(0, 0, w.width, h);
    // the crack: a jagged line from top to bottom near the right third; split the word into two halves along it
    var path = [], X = Math.round(w.width * 0.58), r = rng(77);
    for (var y = 0; y < h; y++) { if (y % 3 === 0) X += Math.round((r() - 0.5) * 4); path.push(X); }
    var L = cv(w.width, h), R = cv(w.width, h), dl = L.x.createImageData(w.width, h), dr = R.x.createImageData(w.width, h);
    for (y = 0; y < h; y++) for (var x = 0; x < w.width; x++) {
      var i = (y * w.width + x) * 4; if (!d.data[i + 3] || x === path[y]) continue;
      var t = x < path[y] ? dl : dr; t.data[i] = d.data[i]; t.data[i + 1] = d.data[i + 1]; t.data[i + 2] = d.data[i + 2]; t.data[i + 3] = 255;
    }
    L.x.putImageData(dl, 0, 0); R.x.putImageData(dr, 0, 0); B.wordL = L; B.wordR = R; B.crack = path;
  }
  function panel(bust, pan, cw, ch, f) {
    var c = cv(cw, ch), x = c.x, m = cv(cw, ch);
    m.x.drawImage(pan, 5 * cw, 0, cw, ch, 0, 0, cw, ch); m.x.globalCompositeOperation = 'source-in'; m.x.fillStyle = '#2A0410'; m.x.fillRect(0, 0, cw, ch);
    var sp = cv(cw, ch); sp.x.drawImage(pan, 4 * cw, 0, cw, ch, 0, 0, cw, ch); sp.x.globalCompositeOperation = 'source-in'; sp.x.fillStyle = f % 2 ? '#7A1430' : '#9A1C3C'; sp.x.fillRect(0, 0, cw, ch);
    m.x.globalCompositeOperation = 'source-atop'; m.x.drawImage(sp, (f - 1), 0);
    m.x.drawImage(bust, f * 96, 3 * 112, 96, 112, Math.round((cw - 96) / 2) + 2, ch - 112 - 3, 96, 112);
    x.drawImage(m, 0, 0); x.drawImage(pan, 3 * cw, 0, cw, ch, 0, 0, cw, ch);
    return c;
  }

  /* ------------------------------------------------------------------ the world in one light */
  var WC, VC, UC, TMP;
  function shoal(x, t) {
    var k = seg(t, T.SHOAL, T.SHOAL + 1700); if (k <= 0 || k >= 1) return;
    // the kraken's shadow first, under the fish: slow, enormous, faint (clipped to the near sea strip)
    var sh = IM.kshadow, sk = seg(t, T.SHOAL - 200, T.SHOAL + 2100), sxp = Math.round(760 - sk * 980), fr = Math.floor(t / 166) % 4;
    x.save(); x.beginPath(); x.rect(0, HOR + P + 4, WW, RAIL - HOR - 4); x.clip();
    x.drawImage(sh, fr * 360, 0, 360, 96, sxp - 180 + P, HOR + P + 26 - 48, 360, 96); x.restore();
    for (var i = 0; i < 26; i++) {
      var row = i % 3, sp = 1 + row * 0.22 + hsh(i, 3) * 0.15, xx = Math.round(700 - (k * sp * 1.0) * 860 + hsh(i, 1) * 90), yy = HOR + 10 + row * 11 + Math.round(hsh(i, 2) * 6);
      if (xx < -20 || xx > 680) continue; var fr2 = (Math.floor(t / 90) + i) % 2, cell = row === 0 ? 2 + fr2 : fr2;
      x.save(); x.translate(xx + P + 12, yy + P); x.scale(-1, 1); x.drawImage(IM.fish, cell * 12, 2 * 12, 12, 12, 0, -6, 12, 12); x.restore();
    }
  }
  function rainDrops(x, t, rt, dens, ox, oy) {
    var n = Math.round(170 * dens), wind = 0.55;
    for (var i = 0; i < n; i++) {
      var sp = 0.22 + hsh(i, 9) * 0.12, y0 = hsh(i, 4) * 400, X0 = hsh(i, 5) * 760;
      var yy = (y0 + rt * sp) % 400 - 20, xx = ((X0 - rt * sp * wind) % 760 + 760) % 760 - 60;
      var col = i % 4 ? '#7A1C36' : '#C84058';
      px(x, xx + ox, yy + oy, 1, 1, col); px(x, xx + 1 + ox, yy - 2 + oy, 1, 1, col); px(x, xx + 2 + ox, yy - 4 + oy, 1, 1, '#3E0C20');
    }
  }
  function renderWorld(x, light, t) {
    var L = light;
    x.clearRect(0, 0, WW, WH);
    if (L === 'R') {
      x.drawImage(B.skyR, 0, 0);
      // the moon (wide), high right, with clouds parting around it
      x.drawImage(B.skyRseaband || (B.skyRseaband = seaBand()), 0, HOR + P);
    } else { x.drawImage(B['sky' + L], 0, 0); if (L === 'D') { var st = Math.floor(seg(t, T.WIND, T.WIND + 1200) * 3); if (st) { x.globalAlpha = [0, 0.18, 0.32, 0.45][st]; x.fillStyle = '#05060A'; x.fillRect(0, 0, WW, RAIL + P); x.globalAlpha = 1; } } }
    // clouds boil in from both sides (2600-3800), lit drained then red; drift and thin out in the settle
    var ck = eo(seg(t, T.WIND, T.WIND + 1200)) * (1 - 0.15 * eo(seg(t, T.LET + 400, T.LAND)));
    if (ck > 0 && L !== 'G') {
      var cL = B.cloud['L' + (L === 'R' ? 'R' : 'D')], cR = B.cloud['Rt' + (L === 'R' ? 'R' : 'D')], bob = Math.floor(t / 250) % 2;
      var drift = Math.floor(Math.max(0, t - T.WIND) * 0.008), part = L === 'R' ? eo(seg(t, T.WIDE - 100, T.WIDE + 700)) : 0;
      x.drawImage(cL, Math.round(-470 + ck * 520 - part * 110) + P - 40 + drift, P - 4 + bob);
      x.drawImage(cR, Math.round(640 - ck * 470 + part * 340) + P + 10 - drift, P - 8 - bob);
    }
    if (L === 'R') x.drawImage(B.moon, 452 - 60 + P, 66 - 60 + P);
    // the wall of water (blood only): rises 5600-6700, holds, falls back 11000-12000
    var wr = L === 'R' ? eo(seg(t, T.RISE, T.RISE + 1100)) * (1 - ei(seg(t, T.LET + 400, T.LAND))) : 0;
    if (wr > 0) {
      var top = Math.round(HOR + 4 - wr * 98), wf = B.wall[Math.floor(t / 160) % 2], scroll = Math.floor(t / 60) % 8;
      x.save(); x.beginPath(); x.rect(0, 0, WW, HOR + P + 8); x.clip();
      x.drawImage(wf, 0, 0, WW, 220 - scroll, 0, top + P + scroll, WW, 220 - scroll);
      for (var sI = 0; sI < 120; sI++) {
        var per = 700 + hsh(sI, 1) * 500, ph = ((t + hsh(sI, 2) * per) % per) / per, bx = hsh(sI, 3) * (WW + 120), sxx = Math.round(bx - ph * 120), syy = Math.round(top + P + 20 - ph * 22 + ph * ph * 30 - hsh(sI, 4) * 8);
        px(x, sxx, syy, ph < 0.5 ? 2 : 1, 1, ph < 0.35 ? FOAM[2] : ph < 0.7 ? FOAM[1] : FOAM[0]);
      }
      // the eye: surfaces at 7250, opens 7400-7900, stares (glint), closes in the settle
      var e = eyeFrame(t);
      if (e >= 0) { var ey = Math.round(top + 2 + (1 - eo(seg(t, T.HIT + 120, T.HIT + 420))) * 30 + 10 * ei(seg(t, T.LET + 200, T.LET + 1000))); x.drawImage(IM.keye, e * 224, 0, 224, 144, CHX - 112 + P, ey + P, 224, 144); }
      x.restore();
    }
    if (L === 'R' || t < T.RISE) shoal(x, t);
    // lightning DOWN into the sea: three at the hit, then one now and then
    if (L === 'R') boltDraw(x, t);
    // the kraken's arms frame the ship (rise after the hit, sink in the settle): behind our deck, in front of the far ship
    x.drawImage(B['ship' + L], 0, 0);
    if (L === 'R') arms(x, t);
    x.drawImage(B['deck' + L], 0, 0);
    // the shockwave on the deck (10000)
    if (L === 'R') shock(x, t);
    pool(x, L, t);
    chestDraw(x, L, t);
    if (L === 'R') embers(x, t);
    x.drawImage(B['us' + L], 0, 0);
    pennant(x, t, L);
    motes(x, t, L);
  }
  function seaBand() { // the near sea under the blood sky: dark swell with red moon glints
    var c = cv(WW, 70), x = c.x; px(x, 0, 0, WW, 70, '#1A040E'); for (var y = 0; y < 70; y += 6) px(x, 0, y, WW, 2, '#26081A');
    var r = rng(9); for (var i = 0; i < 90; i++) px(x, Math.floor(r() * WW), Math.floor(r() * 66), 2 + Math.floor(r() * 5), 1, r() < 0.3 ? '#A02A46' : '#58122C'); return c;
  }
  function eyeFrame(t) {
    if (t < T.HIT + 120 || t > T.LET + 1100) return -1;
    if (t < T.HIT + 300) return 0; if (t < T.HIT + 450) return 1; if (t < T.HIT + 600) return 2;
    if (t >= T.LET + 700) return 0; if (t >= T.LET + 400) return 1; if (t >= T.LET) return 5;
    return (t > T.HIT + 900 && Math.floor((t - T.HIT) / 1300) % 2 === 1 && (t - T.HIT) % 1300 < 330) ? 4 : 3;
  }
  function boltDraw(x, t) {
    var dt = t - T.HIT - 133, on = [1, 1, 0, 1, 1, 1, 0, 0, 1, 1];
    if (dt >= 0 && dt < 330) { var f = Math.floor(dt / 33); if (on[f]) [1, 2, 3].forEach(function (k) { x.drawImage(B.bolt[k][Math.floor(f / 2) % 2], 0, 0); }); }
    [[T.HIT + 1850, 4], [T.WAVE + 700, 5]].forEach(function (a) { var d = t - a[0]; if (d >= 0 && d < 200 && [1, 1, 0, 1, 1, 0][Math.floor(d / 33)]) x.drawImage(B.bolt[a[1]][Math.floor(d / 66) % 2], 0, 0); });
  }
  function arms(x, t) {
    var up = eo(seg(t, T.HIT + 150, T.HIT + 950)) * (1 - ei(seg(t, T.LET + 200, T.LET + 1000)));
    if (up <= 0) return;
    var fr = t < T.HIT + 500 ? 0 : t < T.HIT + 800 ? 1 : (Math.floor((t - T.HIT) / 900) % 2 ? 2 : 1);
    if (t > T.LET) fr = 0;
    var y = Math.round(360 - up * 330) + P + (Math.floor(t / 400) % 2), sway = Math.floor(t / 300) % 2;
    x.drawImage(IM.karm, fr * 136, 0, 136, 320, 4 + P - sway, y, 136, 320);
    x.save(); x.translate(640 + P - 4 + sway, 0); x.scale(-1, 1); x.drawImage(IM.karm, ((fr + 1) % 3) * 136, 0, 136, 320, 0, y + 12, 136, 320); x.restore();
  }
  function shock(x, t) {
    var k = seg(t, T.WAVE, T.WAVE + 650); if (k <= 0 || k >= 1) return;
    var r = Math.round(eo(k) * 420), ry = Math.round(r * 0.22), col = k < 0.5 ? MYTH : '#7A1C36', cx = CHX + P, cy = CHB + P - 2;
    for (var a = 0; a < 720; a++) { var an = a / 720 * Math.PI * 2, xx = Math.round(cx + Math.cos(an) * r), yy = Math.round(cy + Math.sin(an) * ry); if (yy > 229 + P) { px(x, xx, yy, 2, 1, col); if (k < 0.4) px(x, xx, yy + 1, 2, 1, '#3C0C22'); } }
  }
  function pool(x, L, t) {
    // LEGENDARY leftovers: coins from the coin rain lie on the deck (they go grey when the gold drains)
    for (var i = 0; i < 16; i++) {
      var cx = Math.round(150 + hsh(i, 11) * 340), cy = Math.round(246 + hsh(i, 12) * 70); if (Math.abs(cx - CHX) < 44 && cy < 300) cx += cx < CHX ? -44 : 44;
      var col = L === 'G' ? ['#F2B83C', '#A0581C', '#FFF0B0'] : L === 'D' ? ['#5c677c', '#323a4c', '#7a8698'] : ['#7A1C38', '#3C0C22', '#A02A46'];
      px(x, cx + P, cy + P, 4, 2, col[0]); px(x, cx + P, cy + 2 + P, 4, 1, col[1]); if (L === 'G' && (Math.floor(t / 300) + i) % 7 === 0) px(x, cx + 1 + P, cy + P, 1, 1, col[2]);
    }
    // MYTHICAL: the chest's red light pools on the deck under it, in hard steps, breathing
    if (t >= T.HIT) {
      var br = Math.floor(t / 250) % 2, rx = 78 + br * 4, ry = 15 + br;
      [[rx, ry, '#4A0E22'], [rx - 22, ry - 5, '#6E1630'], [rx - 44, ry - 9, '#9A2440']].forEach(function (e) {
        for (var yy = -e[1]; yy <= e[1]; yy++) { var hw = Math.round(e[0] * Math.sqrt(1 - (yy * yy) / (e[1] * e[1] + 0.5))); px(x, CHX - hw + P, CHB + yy + P, hw * 2, 1, e[2]); }
      });
    }
  }
  function embers(x, t) {
    if (t < T.HIT + 133) return;
    for (var i = 0; i < 18; i++) {
      var per = 1400 + hsh(i, 2) * 900, ph = ((t - T.HIT) + hsh(i, 3) * per) % per / per, ex = CHX - 34 + hsh(i, 4) * 68 - ph * 26 * (0.5 + hsh(i, 5)), ey = chestY(t) - 20 - ph * 110;
      px(x, Math.round(ex) + P, Math.round(ey) + P, 1, ph < 0.6 ? 2 : 1, ph < 0.4 ? PALE : ph < 0.75 ? MYTH : '#7A1C38');
    }
  }
  function chestY(t) {
    var y = CHB;
    if (t < T.TURN) { y -= 6 + (Math.floor(t / 400) % 2); if (t > T.STRAIN) y += 2 + (seg(t, T.STRAIN, T.TURN) > 0.5 ? 1 : 0); }
    else if (t < T.HIT) y -= 6 + Math.round(seg(t, T.RISE, T.HUSH) * 6);
    else if (t < T.LET) y -= 14 + (Math.floor(t / 250) % 2) * 2;
    else { var k = seg(t, T.LET + 600, T.LAND); y -= Math.round(14 * (1 - ei(k))); }
    return y;
  }
  function chestDraw(x, L, t) {
    var y = chestY(t) + P, dx = 0;
    if (t > T.STRAIN && t < T.TURN) dx = [0, 1, 0, -1][Math.floor(t / 50) % 4] * (seg(t, T.STRAIN, T.TURN) > 0.4 ? 1 : 0);
    if (t > T.RISE && t < T.HUSH) dx = [0, 1, -1, 1, 0, -1][Math.floor(t / 33) % 6] * (1 + Math.round(seg(t, T.RISE, T.HUSH)));
    if (t > T.HIT && t < T.WAVE + 300) dx = [0, 1, 0, -1][Math.floor(t / 66) % 4];
    if (t >= T.LAND && t < T.LAND + 100) y += 1;
    var mythic = t >= T.HIT, im = mythic ? B.c6 : L === 'R' ? B.c5R : L === 'D' ? B.c5D : B.c5;
    if (mythic) { var a = B.aura[Math.floor(t / 83) % 3]; x.drawImage(a, CHX - (a.width >> 1) + dx + P - 0, y - a.height + 8); }
    else if (L === 'G') x.drawImage(B.auraGold, CHX - (B.auraGold.width >> 1) + dx + P, y - B.auraGold.height + 8);
    x.drawImage(im, CHX - (im.width >> 1) + dx + P, y - im.height);
    // the lock (the chest's eye): from the drain on it glows red and pulses faster and faster until the hit
    if (!mythic && t >= T.TURN) {
      var per = t < T.RISE ? 500 : t < T.HUSH ? 260 : 9999, on = t >= T.HUSH ? 1 : (Math.floor((t - T.TURN) / per) % 2);
      var gx = CHX + P + dx, gy = y - 31;
      px(x, gx - 2, gy - 3, 4, 6, on ? MYTH : '#9A1234'); px(x, gx - 1, gy - 3, 1, 6, INK); if (on) { px(x, gx - 4, gy - 1, 1, 2, MYTH); px(x, gx + 3, gy - 1, 1, 2, MYTH); }
    }
    // landing dust
    var lk = seg(t, T.LAND, T.LAND + 400); if (lk > 0 && lk < 1) for (var i = 0; i < 8; i++) { var s = i < 4 ? -1 : 1, d = Math.round(eo(lk) * (20 + i % 4 * 9)); px(x, CHX + P + s * (34 + d), CHB + P - 2 - (i % 2) - Math.round(lk * 3), 2, 1, lk < 0.5 ? '#A02A46' : '#58122C'); }
  }
  function pennant(x, t, L) {
    // the pennant on the foreground mast: streams RIGHT in the golden calm, snaps LEFT when the wind turns (2600)
    var mx = 66 + P, my = 48 + P, col = L === 'G' ? '#F2B83C' : L === 'D' ? '#7a8698' : '#C84058', d = t < T.WIND ? 1 : -1, fl = Math.floor(t / (t < T.WIND ? 200 : 70)) % 2;
    if (t >= T.WIND && t < T.WIND + 66) { px(x, mx, my, 2, 9, col); return; }
    for (var i = 0; i < 16; i++) { var hh = Math.max(1, 5 - Math.floor(i / 4)), wv = ((i >> 2) + fl) % 2; px(x, mx + d * i - (d < 0 ? 1 : 0), my + wv + (5 - hh) / 2, 1, hh, col); }
  }
  function motes(x, t, L) {
    // gold motes rise in the afterglow; at the drain they grey out and FALL; during the rise, red drops lift UP off the sea (wrong physics)
    if (t < T.TURN + 900) {
      for (var i = 0; i < 26; i++) {
        var x0 = 150 + hsh(i, 1) * 340, y0 = 300 - hsh(i, 2) * 160, up = t < T.TURN ? (t * (0.012 + hsh(i, 3) * 0.01)) % 160 : 0;
        var yy = y0 - up, fall = t >= T.TURN ? ei(seg(t, T.TURN, T.TURN + 900)) * 200 : 0; yy += fall; if (yy > 330) continue;
        px(x, Math.round(x0) + P, Math.round(yy) + P, 1, 1, t < T.TURN ? (i % 3 ? '#FFD23C' : '#FFF0B0') : '#5c677c');
      }
    }
    if (t > T.RISE && t < T.HIT + 600) {
      var rt = Math.min(t, T.HUSH) - T.RISE; // hangs still in the hush
      for (i = 0; i < 70; i++) {
        var bx = 10 + hsh(i, 7) * 620, sp = 0.035 + hsh(i, 8) * 0.05, by = RAIL - 2 - ((rt * sp + hsh(i, 6) * 140) % 170);
        if (t > T.HIT) by -= (t - T.HIT) * 0.25;
        px(x, Math.round(bx) + P, Math.round(by) + P, 2, 2, i % 3 ? '#C84058' : FOAM[1]); px(x, Math.round(bx) + P, Math.round(by) + 2 + P, 2, 1, '#58122C');
      }
    }
  }

  /* ------------------------------------------------------------------ inserts */
  function insert(t) {
    if (t >= T.GEM && t < T.MOON) { var f = Math.min(5, Math.floor((t - T.GEM) / 55)); return B.gem[f]; }
    if (t >= T.MOON && t < T.WIDE) {
      var c = TMP; c.x.drawImage(B.moonX, 0, 0);
      // a thin black cloud bar slides across the moon (wind right -> left)
      var k = (t - T.MOON) / (T.WIDE - T.MOON), cx = Math.round(560 - k * 460);
      px(c.x, cx - 150, 196, 300, 7, '#12040C'); px(c.x, cx - 120, 192, 200, 4, '#12040C'); px(c.x, cx - 150, 203, 300, 1, '#5A1428');
      px(c.x, cx + 40, 140, 190, 5, '#12040C'); px(c.x, cx + 40, 145, 190, 1, '#5A1428');
      return c;
    }
    return null;
  }

  /* ------------------------------------------------------------------ UI: the luck counter, the word, the cut-ins */
  function counter(u, t) {
    var x0 = 14, y0 = 38, sc = t >= T.TURN + 300 && t < T.FIRE, jy = 0, jx = 0;
    if (t > T.RISE && t < T.HUSH) { jx = [0, 1, 0, -1][Math.floor(t / 40) % 4]; }
    if (t >= T.HIT && t < T.HIT + 200) jy = -[6, 5, 4, 2, 1, 0][Math.floor((t - T.HIT) / 33)] || 0;
    if (t >= T.WAVE && t < T.WAVE + 300) jy = -[3, 6, 8, 7, 5, 3, 2, 1, 1][Math.floor((t - T.WAVE) / 33)] || 0;
    // the counter catches FIRE (green clover fire) at 8600 and burns until the sea lets go, then embers
    var fk = t >= T.FIRE ? 1 : 0, ignite = seg(t, T.FIRE, T.FIRE + 200), fade = seg(t, T.LET + 800, T.LAND + 600);
    var num = sc ? B.numScared : B.num, nw = num.width, top = y0 + 8 + num.top + jy;
    if (fk) {
      // clover fire: fat tongues (5 px at the root) along the top of the number, leaning LEFT with the wind, a band of flame at the root
      var hmax = (t < T.FIRE + 160 ? 24 : 17) * (1 - fade * 0.65), fr = Math.floor(t / 83);
      for (var i = 0; i < nw - 4; i += 5) {
        var hh = Math.round(hmax * ignite * (0.45 + 0.55 * hsh(i, fr % 9))); if (hh < 4) continue;
        for (var k = 0; k < hh; k++) {
          var q = k / hh, wdt = Math.max(1, Math.round(5 * (1 - q * q))), lean = -Math.round(q * q * 4 * (0.5 + hsh(i, fr)));
          var c = q > 0.78 ? '#E8FFB0' : q > 0.5 ? '#C8FF6A' : q > 0.18 ? '#6BE35A' : '#2E7D32';
          px(u, x0 + i + jx + lean + ((5 - wdt) >> 1), top - k + 3, wdt, 1, c);
          if (wdt > 2 && q < 0.6) px(u, x0 + i + jx + lean + 2, top - k + 3, 1, 1, q < 0.3 ? '#C8FF6A' : '#E8FFB0');  // hot core
        }
        if (hsh(i, fr + 3) > 0.65) px(u, x0 + i + jx - 3 - (fr % 4), top - hh - 2 - (fr % 5) * 2, 2, 2, '#C8FF6A');
      }
    }
    var lift = 0, ly = y0 + 8 + jy + num.bot - 1;
    u.drawImage(B.luck, x0 + jx + 3, ly);
    // the clover (wilts when scared)
    var cx = x0 + B.luck.width + 4 + jx, cy = ly + B.luck.top + 2, wilt = sc ? 2 : 0;
    var cc = sc ? '#5C7A50' : '#6BE35A'; px(u, cx, cy + wilt, 3, 3, cc); px(u, cx + 4, cy + wilt, 3, 3, cc); px(u, cx + 2, cy - 2 + wilt * 2, 3, 3, cc); px(u, cx + 2, cy + 3, 1, 4 - (lift ? 0 : 0), '#2E7D32');
    u.drawImage(num, x0 + jx, y0 + 8 + jy);
  }
  function word(u, t) {
    if (t < T.WORD) return;
    var k = t - T.WORD, w = B.word, x = 320 - (w.width >> 1), y = 36 - w.top;
    var jit = [[0, -26], [6, -10], [-7, 4], [5, -3], [-4, 2], [3, -1], [-2, 1], [1, 0]], j = jit[Math.min(jit.length - 1, Math.floor(k / 33))];
    x += j[0]; y += j[1];
    if (k > 300) { x += [0, 1, 0, -1][Math.floor(t / 90) % 4]; }                     // it trembles (fear), it never settles
    var out = seg(t, T.LET + 900, T.LAND); if (out > 0) y -= Math.round(ei(out) * 90);
    if (k < 300) { u.drawImage(w, x, y); return; }
    // CRACK at 8000: the right half drops a pixel and leans; two chips break off and fall
    var ck = seg(t, T.WORD + 300, T.WORD + 400);
    u.drawImage(B.wordL, x, y); u.drawImage(B.wordR, x + (ck > 0 ? 1 : 0), y + (ck > 0 ? 2 : 0));
    var path = B.crack; for (var yy = w.top; yy <= w.bot; yy += 1) if (hsh(yy, 5) > 0.45) px(u, x + path[yy] + 1, y + yy + 1, 1, 1, PALE);
    for (var c = 0; c < 3; c++) {
      var ct = (t - T.WORD - 330 - c * 120) / 1000; if (ct < 0 || ct > 1.4) continue;
      var cx = x + path[w.top + 6 + c * 9] + 2 + Math.round(ct * (14 + c * 9)), cy = y + w.top + 6 + c * 9 + Math.round(ct * ct * 160 - ct * 18);
      px(u, cx, cy, 3, 3, '#2A0410'); px(u, cx, cy, 2, 2, c === 1 ? '#FF8AA4' : MYTH);
    }
  }
  function cutins(u, t) {
    if (t < T.CUT || t > T.WAVE) return;
    var spec = [[0, 16, 96, -1, 0], [1, 470, 52, 1, 0], [2, 448, 200, 0, 1]];  // idx, x, y, from dx, from dy
    spec.forEach(function (s, i) {
      var t0 = T.CUT + i * 260, t1 = T.WAVE - 400 + i * 90; if (t < t0) return;
      var kin = eo(seg(t, t0, t0 + 160)), kout = ei(seg(t, t1, t1 + 220)), im = B.cut[s[0]][Math.floor((t + i * 70) / 110) % 3];
      var x = Math.round(s[1] + s[3] * (1 - kin) * 260 + s[3] * kout * 320 + s[4] * 0), y = Math.round(s[2] + s[4] * (1 - kin) * 200 + s[4] * kout * 220 - (s[4] ? 0 : 0) + (s[3] === 0 ? 0 : 0));
      if (s[3] === 0 && s[4] === 0) y = s[2];
      var sh = t - t0 < 260 ? [[2, -1], [-2, 1], [1, 1], [-1, 0], [1, 0], [0, 0]][Math.floor((t - t0 - 160) / 33)] || [0, 0] : [Math.floor(t / 66) % 2, 0];
      if (t - t0 < 160) sh = [0, 0];
      u.drawImage(im, x + sh[0], y + sh[1]);
    });
  }

  /* ------------------------------------------------------------------ the frame */
  function light(t) { return t < T.TURN ? 'G' : t < T.WIDE ? 'D' : 'R'; }
  function tilt(t) {
    if (t < T.HIT + 133) return 0;
    if (t < T.WAVE + 33) return 6; if (t < T.LET + 800) return 3; if (t < T.LET + 1400) return 1; return 0;
  }
  window.PIECE = {
    dur: T.END,
    init: function (S) {
      WC = cv(WW, WH); VC = cv(AW, AH); UC = cv(AW, AH); TMP = cv(AW, AH); var W2 = cv(WW, WH); B.W2 = W2;
      load('keye', LAB + 'revealkit-art/creatures/kraken_eye.png'); load('karm', LAB + 'revealkit-art/creatures/kraken_arm.png');
      load('kshadow', LAB + 'revealkit-art/creatures/kraken_shadow.png'); load('fish', LAB + 'revealkit-art/creatures/shoal_fish.png');
      ['captain', 'brakka', 'tide'].forEach(function (n) { load('b_' + n, LAB + 'revealkit-art/busts/busts_' + n + '.png'); });
      ['panel1', 'panel2', 'panel3'].forEach(function (n) { load(n, LAB + 'revealkit-art/busts/' + n + '.png'); });
      var names = Object.keys(IM), left = names.length;
      names.forEach(function (n) { var im = IM[n]; function d() { if (--left === 0) bake(S); } if (im.complete && im.naturalWidth) d(); else { im.onload = d; im.onerror = d; } });
    },
    draw: function (c, t, S) {
      c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720);
      if (!ready) return;
      var v = VC.x, L = light(t), ins = insert(t);
      if (ins) { c.drawImage(ins, 0, 0, 1280, 720); S.letterbox(c, 0.16); return; }
      // BLACK-FLASH hit: 2 frames black on red, 2 frames red outlines on black (2 big flips, then nothing big for > 1 s)
      if (t >= T.HIT && t < T.HIT + 140) {
        var a = t < T.HIT + 70, w = WC.x; w.clearRect(0, 0, WW, WH);
        if (a) { w.fillStyle = '#C8183E'; w.fillRect(0, 0, WW, WH); w.drawImage(B.silShip, 0, 0); w.drawImage(B.silRail, 0, 0); w.drawImage(B.silC6, CHX - (B.c6.width >> 1) + P, chestY(t) + P - B.c6.height); w.drawImage(B.silUs, 0, 0); }
        else { w.fillStyle = INK; w.fillRect(0, 0, WW, WH); w.drawImage(B.olShip, 0, 0); w.drawImage(B.olRail, 0, 0); w.drawImage(B.olC6, CHX - (B.c6.width >> 1) + P, chestY(t) + P - B.c6.height); w.drawImage(B.olUs, 0, 0); }
        v.clearRect(0, 0, AW, AH); v.drawImage(WC, -P + (a ? 3 : -2), -P);
        c.drawImage(VC, 0, 0, 1280, 720); S.letterbox(c, 0.12); return;
      }
      // the world in its light, with the two wipes (the gold drains right->left; the red pours top->down)
      renderWorld(WC.x, L, t);
      var wk = seg(t, T.TURN, T.TURN + 520);
      if (L === 'D' && wk < 1) { // the cloud shadow races over: right of the edge is drained, left still gold
        renderWorld(B.W2.x, 'G', t); var edge = Math.round(WW + 40 - eo(wk) * (WW + 120));
        for (var y = 0; y < WH; y += 4) { var e = edge + Math.round(Math.sin(y / 11) * 10 + hsh(y >> 2, 1) * 6); if (e > 0) WC.x.drawImage(B.W2, 0, y, Math.min(e, WW), 4, 0, y, Math.min(e, WW), 4); }
      }
      var pk = seg(t, T.WIDE, T.WIDE + 420);
      if (L === 'R' && pk < 1) { // red moonlight pours DOWN from above
        renderWorld(B.W2.x, 'D', t); var ed = Math.round(-20 + eo(pk) * (WH + 40));
        for (var x = 0; x < WW; x += 4) { var e2 = ed + Math.round(Math.sin(x / 23) * 4 + hsh(x >> 2, 2) * 2); if (e2 < WH) WC.x.drawImage(B.W2, x, Math.max(0, e2), 4, WH - Math.max(0, e2), x, Math.max(0, e2), 4, WH - Math.max(0, e2)); }
      }
      // tilt (Dutch angle) at art resolution, nearest-neighbour; then rain in screen-aligned art space
      var ang = tilt(t) * Math.PI / 180, heave = t > T.HIT && t < T.LET + 1400 ? (Math.floor(t / 500) % 2) : 0;
      // shake: whole art px, sideways and rolling at the hit; a kick at the shockwave; a thud at the landing
      var sx = 0, sy = 0, d = t - T.HIT - 133;
      if (d >= 0 && d < 600) { var amp = Math.round(5 * Math.pow(0.5, d / 120)); sx = [1, -1, 1, -1][Math.floor(d / 33) % 4] * amp; sy = [0, 1, 0, -1][Math.floor(d / 33) % 4] * Math.round(amp / 2); }
      var d2 = t - T.WAVE; if (d2 >= 0 && d2 < 300) sx += [3, -2, 2, -1, 1, 0, 0, 0, 0][Math.floor(d2 / 33)] || 0;
      var d3 = t - T.LAND; if (d3 >= 0 && d3 < 200) sy += [2, -1, 1, 0, 0, 0][Math.floor(d3 / 33)] || 0;
      if (t > T.RISE && t < T.HUSH) sx += [0, 1, 0, -1][Math.floor(t / 66) % 4] * (seg(t, T.RISE, T.HUSH) > 0.5 ? 1 : 0);
      v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, AW, AH);
      v.translate(320, 200); v.rotate(ang); v.translate(-320 - P, -200 - P + heave); v.drawImage(WC, 0, 0); v.setTransform(1, 0, 0, 1, 0, 0);
      var dens = L === 'G' ? 0 : t < T.WIND ? 0 : seg(t, T.WIND, T.WIND + 900) * (1 - 0.6 * seg(t, T.LET + 600, T.LAND + 800));
      var rt = t < T.HUSH ? t : t < T.HIT ? T.HUSH : t - (T.HIT - T.HUSH);   // the rain HANGS during the hush
      if (dens > 0) rainDrops(v, t, rt, dens, 0, 0);
      // camera: the golden close (x3) until the drain; then wide (x2) for the world
      var close = t < T.TURN, F = close ? 3 : 2, cx = 320, cy = close ? 206 : 180, sw = 1280 / F, sh = 720 / F;
      c.drawImage(VC, Math.round(cx - sw / 2) - sx, Math.round(cy - sh / 2) - sy, sw, sh, 0, 0, 1280, 720);
      // UI at art res, x2
      var u = UC.x; u.clearRect(0, 0, AW, AH);
      counter(u, t); cutins(u, t); word(u, t);
      c.drawImage(UC, 0, 0, 1280, 720);
      var lb = t < T.TURN ? 0.08 : t < T.HIT ? 0.08 + 0.02 * seg(t, T.RISE, T.HUSH) : 0.12 - 0.04 * seg(t, T.LET + 800, T.LAND + 800);
      S.letterbox(c, lb);
    }
  };
})();
