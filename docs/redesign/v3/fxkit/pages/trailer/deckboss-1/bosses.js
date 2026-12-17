/* DECK BOSSES (brief 209 / owner 221, builder DB1, Opus 5.5, 2026-12-16): two HUMAN / CURSED PIRATE bosses at the game's real boss size (~115-140 art px),
   code-drawn on the game's 2-px grid (drawn here in ART px; the page scales the whole scene by a whole number), flat tones, the shared #0A1226 outline.
   Invented content, not in the game.
     KING SALTMARROW, THE DROWNED KING: a crown of five lanterns (ONE STORY LIGHT, amber, lights his shoulders), sea-glass eyes (ONE FOCAL GLOW), a trident taller than him.
     LADY CORDITE, THE POWDER DUCHESS: a tower wig with a little galleon on top, a gown that IS a gun deck (ports, cannons), a slow-match in a long holder (THE FOCAL GLOW, it lights her face).
   API: window.BOSSES = { king, duchess }; each: { id, name, hook, draw(ctx, x, feetY, pose) -> { anchors }, glows(pose) }.
   pose = { t (ms), white (0/1 whole-body flash), tell (0/1 weapon white), stage (0 = stage I .. 1 = transformed), act: {...} per boss }. Pure function of pose (frame-exact). */
(function () {
  'use strict';
  var INK = '#0A1226';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function R(v) { return Math.round(v); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  var BW = 300, BH = 260, OX = 150, OY = 222;   // every boss is painted on a 300 x 260 art-px buffer, feet at (150, 222)

  /* ------------------------------------------------------------ the pixel painter: integer spans only, so everything stays on the art grid */
  function Painter() { var c = document.createElement('canvas'); c.width = BW; c.height = BH; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; this.c = c; this.g = g; this.flipX = false; }
  Painter.prototype.clear = function () { this.g.clearRect(0, 0, BW, BH); };
  Painter.prototype.px = function (x, y, col) { this.g.fillStyle = col; this.g.fillRect(R(x) + OX, R(y) + OY, 1, 1); };
  Painter.prototype.rect = function (x, y, w, h, col) { this.g.fillStyle = col; this.g.fillRect(R(x) + OX, R(y) + OY, R(w), R(h)); };
  Painter.prototype.poly = function (pts, col) {
    var g = this.g, y0 = 1e9, y1 = -1e9, i; g.fillStyle = col;
    for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (var y = Math.floor(y0); y < Math.ceil(y1); y++) { var yc = y + 0.5, xs = [];
      for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if (yc >= Math.min(a[1], b[1]) && yc < Math.max(a[1], b[1])) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort(function (p, q) { return p - q; });
      for (i = 0; i + 1 < xs.length; i += 2) { var xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]); if (xb > xa) g.fillRect(xa + OX, y + OY, xb - xa, 1); } }
  };
  Painter.prototype.ell = function (cx, cy, rx, ry, col) { var g = this.g; g.fillStyle = col;
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) { var v = (y + 0.5 - cy) / ry; if (Math.abs(v) > 1) continue; var hw = rx * Math.sqrt(1 - v * v), xa = Math.round(cx - hw), xb = Math.round(cx + hw); if (xb > xa) g.fillRect(xa + OX, y + OY, xb - xa, 1); } };
  Painter.prototype.cap = function (x0, y0, x1, y1, r0, r1, col) {   // a tapered limb from (x0,y0) radius r0 to (x1,y1) radius r1, round ends
    var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    this.poly([[x0 + nx * r0, y0 + ny * r0], [x1 + nx * r1, y1 + ny * r1], [x1 - nx * r1, y1 - ny * r1], [x0 - nx * r0, y0 - ny * r0]], col);
    this.ell(x0, y0, r0, r0, col); this.ell(x1, y1, r1, r1, col); };
  Painter.prototype.line = function (x0, y0, x1, y1, col, th) { th = th || 1; var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1; this.g.fillStyle = col;
    for (var k = 0; k <= n; k++) { var u = k / n; this.g.fillRect(Math.round(x0 + (x1 - x0) * u - th / 2) + OX, Math.round(y0 + (y1 - y0) * u - th / 2) + OY, th, th); } };
  // a polygon given in a local frame rotated by angle a about (px,py)
  function rot(pts, px, py, a) { var c = Math.cos(a), s = Math.sin(a); return pts.map(function (p) { return [px + p[0] * c - p[1] * s, py + p[0] * s + p[1] * c]; }); }
  function rp(x, y, px, py, a) { var c = Math.cos(a), s = Math.sin(a); return [px + x * c - y * s, py + x * s + y * c]; }

  /* outline: every empty pixel that touches a filled one becomes INK (1 art px, the game's shared outline) */
  function outline(c, col) {
    var g = c.getContext('2d'), im = g.getImageData(0, 0, BW, BH), d = im.data, n = BW * BH, src = new Uint8Array(n), x, y, i;
    for (i = 0; i < n; i++) src[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    var r = parseInt(col.slice(1, 3), 16), gg = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16);
    for (y = 0; y < BH; y++) for (x = 0; x < BW; x++) { i = y * BW + x; if (src[i]) continue;
      if ((x > 0 && src[i - 1]) || (x < BW - 1 && src[i + 1]) || (y > 0 && src[i - BW]) || (y < BH - 1 && src[i + BW])) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; } }
    g.putImageData(im, 0, 0);
  }
  function tint(src, dst, col) { var g = dst.getContext('2d'); g.clearRect(0, 0, BW, BH); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, BW, BH); g.globalCompositeOperation = 'source-over'; }

  var MAIN = null, PART = null, TMP = null;
  function bufs() { if (!MAIN) { MAIN = new Painter(); PART = new Painter(); TMP = new Painter(); } }
  // paint one part on its own layer, outline it, then lay it on the main buffer (so every part has its own dark edge, like the game's figures)
  function part(fn, o) { o = o || {}; PART.clear(); fn(PART); if (!o.noInk) outline(PART.c, o.ink || INK);
    if (o.white) { tint(PART.c, TMP.c, '#FFFFFF'); MAIN.g.drawImage(TMP.c, 0, 0); } else MAIN.g.drawImage(PART.c, 0, 0); }

  /* ================================================================== KING SALTMARROW, THE DROWNED KING */
  var K = {
    robe: ['#0E1E2E', '#173246', '#22495C', '#2F6472'], inner: '#0A1420', rimW: '#C88A4A', rimW2: '#F0B86A',
    gold: ['#6A4416', '#B07A26', '#E0AC48', '#FFE08A'], fur: ['#5E6E7E', '#9AAAB8', '#CED8E0', '#F2F6F8'], spot: '#1A1A2A',
    skin: ['#3E5A56', '#5E7E76', '#86A498', '#B4CCBE'], beard: ['#24403A', '#3A6050', '#5E8868', '#8AB088'], weed: '#4E7A2E', weed2: '#7AA43C',
    bron: ['#22222E', '#3A3A48', '#5A5666'], verd: ['#1E5248', '#2E7A68', '#4EA88A', '#8ADAB8'], barn: ['#6E6A5E', '#B4AC94', '#E2DAC0'],
    lamp: ['#7A3A12', '#E08A2A', '#FFC860', '#FFF4C8'], ghost: ['#0E5A50', '#22B89C', '#6FFFD8', '#E8FFF9'], eye: '#AFFFF0', socket: '#081018',
    water: ['#0E3A50', '#1E6A80', '#3AA0B0', '#BFF4F0']
  };
  function kingDraw(P, pose) {
    var t = pose.t || 0, st = clamp(pose.stage || 0, 0, 1), A = pose.act || {}, W = pose.white;
    var fl = R(st * 10 + (A.lift || 0)), bob = (Math.sin(t / 520) > 0.3 ? 1 : 0) + (st > 0.5 ? R(Math.sin(t / 300) * 1.5) : 0), y0 = -fl - bob;   // he floats on his water column in stage II
    var lean = A.lean || 0;   // + leans forward (toward the crew, left)
    var sx = -R(lean * 6);
    var hem = function (x) { return Math.sin(x * 0.7 + t / 180) > 0.2 ? 2 : 0; };
    var L = lerp(1, 1.35, st) * (A.lampK || 1);
    var lampC = st > 0.5 ? K.ghost : K.lamp;
    // ---- the trident (behind the body when planted? no: in front, held in the front hand). Its pose: hand point + angle (0 = up)
    var tri = A.tri || { hx: -30, hy: -58, a: 0 };   // planted beside him, the butt on the deck
    var shoulder = [-8 + sx, -84 + y0];
    var hand = [tri.hx + sx, tri.hy + y0];
    // 1) the cape behind him: drowned velvet, torn into tatters, billowing away from the crew
    part(function (p) { var gy = Math.min(0, y0 + 10), bl = Math.sin(t / 420) * 3 + (st > 0.5 ? Math.sin(t / 120) * 3 + 8 : 0) + (A.cape || 0);
      var pts = [[-14 + sx, -90 + y0], [18 + sx, -92 + y0], [30 + bl * 0.4, -60 + y0], [44 + bl, -20 + y0 * 0.5], [52 + bl, gy]];
      for (var i = 0; i <= 8; i++) { var x = 52 + bl - i * 7; pts.push([x, gy - (i % 2 ? 7 + (i * 5) % 6 : 0)]); }
      pts.push([0, gy - 4]);
      p.poly(pts, K.robe[0]);
      p.poly([[8 + sx, -86 + y0], [18 + sx, -88 + y0], [30 + bl * 0.4, -58 + y0], [42 + bl, -16 + y0 * 0.5], [30 + bl * 0.6, -14 + y0 * 0.5]], K.robe[1]);
      p.rect(24 + R(bl * 0.5), -40 + y0, 3, 4, K.inner); p.rect(36 + R(bl * 0.8), -22 + R(y0 * 0.5), 2, 5, K.inner);   // holes
      p.poly([[-14 + sx, -90 + y0], [18 + sx, -92 + y0], [20 + sx, -88 + y0], [-14 + sx, -87 + y0]], K.gold[2]);
    }, { white: W });
    // 2) the water column under him (stage II): a churning spout from the deck up into his torn robe
    if (st > 0) part(function (p) { var h = R(36 * st) + fl, wv = t / 90;
      p.poly([[-26, 0], [24, 0], [16, -h], [-18, -h]], K.water[1]);
      for (var k = 0; k < 6; k++) { var yy = -R(((k * 9 + wv * 3) % 54)), ww = 18 - k; p.rect(-ww + R(Math.sin(k + wv) * 3), yy - 2, ww * 2, 3, K.water[2]); }
      p.poly([[-30, 0], [28, 0], [22, -6], [-24, -6]], K.water[2]);
      for (var j = 0; j < 7; j++) p.rect(-30 + j * 9 + R(Math.sin(j * 3 + wv) * 2), -4 - (j % 2) * 3, 4, 3, K.water[3]);
    }, { white: W });
    // 3) the robe
    part(function (p) {
      var top = -86 + y0, bot = st > 0 ? -R(lerp(0, 30, st)) - fl : 0;
      var hx0 = -30 + sx * 0.5, hx1 = 26;
      var pts = [[-19 + sx, top], [17 + sx, top], [hx1, bot]], n = 12;
      for (var i = 0; i <= n; i++) { var x = hx1 - (hx1 - hx0) * i / n; pts.push([x, bot - (i % 2 ? 3 + hem(x) + (st > 0 ? 4 : 0) : 0)]); }
      pts.push([hx0, bot]);
      p.poly(pts, K.robe[2]);
      // the back half in shadow
      p.poly([[4 + sx, top + 2], [14 + sx, top], [hx1, bot], [8, bot - 2]], K.robe[1]);
      // folds (vertical dark strips)
      for (var f = 0; f < 3; f++) { var fx = -20 + f * 9 + sx * 0.6; p.poly([[fx + 6, top + 26], [fx + 8, top + 26], [fx + 4 - f, bot - 4], [fx + 1 - f, bot - 4]], K.robe[1]); }
      // the front opening: a dark inner robe with gold edging
      p.poly([[-10 + sx, top + 10], [-4 + sx, top + 10], [-8 + sx * 0.5, bot - 2], [-17 + sx * 0.5, bot - 2]], K.inner);
      p.poly([[-11 + sx, top + 10], [-10 + sx, top + 10], [-17 + sx * 0.5, bot - 2], [-19 + sx * 0.5, bot - 2]], K.gold[2]);
      p.poly([[-4 + sx, top + 10], [-3 + sx, top + 10], [-6 + sx * 0.5, bot - 2], [-8 + sx * 0.5, bot - 2]], K.gold[1]);
      // the embroidered hem band
      if (st < 0.5) { p.poly([[hx0 + 1, bot - 9], [hx1 - 1, bot - 9], [hx1, bot - 5], [hx0, bot - 5]], K.gold[1]); for (var q = 0; q < 7; q++) p.rect(hx0 + 4 + q * 8, bot - 8, 2, 2, K.gold[3]); }
      // the story light: amber (ghost-teal in stage II) on everything that faces up
      p.poly([[-16 + sx, top], [14 + sx, top], [15 + sx, top + 3], [-17 + sx, top + 3]], st > 0.5 ? K.ghost[1] : K.rimW);
      // wet: dark streaks and drips
      for (var w = 0; w < 4; w++) { var wx = -22 + w * 12 + sx * 0.4, dl = 10 + ((w * 37) % 13); p.rect(wx, bot - dl - 10, 1, dl, K.robe[0]); }
    }, { white: W });
    // 4) the long hair at the back of the head
    var hx = sx - 2, hy = y0;
    part(function (p) { p.poly([[hx + 2, hy - 110], [hx + 12, hy - 104], [hx + 16, hy - 80], [hx + 12, hy - 78], [hx + 8, hy - 86], [hx + 4, hy - 92]], K.beard[1]);
      p.poly([[hx + 8, hy - 104], [hx + 12, hy - 102], [hx + 15, hy - 82], [hx + 12, hy - 82]], K.beard[0]); }, { white: W });
    // 5) the ermine mantle (wet, grey-blue, black spots) with barnacles on the back shoulder
    part(function (p) {
      p.ell(-1 + sx, -81 + y0, 25, 10, K.fur[1]); p.ell(-1 + sx, -84 + y0, 24, 6, K.fur[2]); p.rect(-22 + sx, -89 + y0, 40, 2, st > 0.5 ? K.ghost[2] : K.fur[3]);
      [[-14, -82], [-6, -79], [4, -83], [11, -79], [-1, -76], [-17, -77]].forEach(function (s) { p.rect(s[0] + sx, s[1] + y0, 2, 2, K.spot); });
      p.ell(14 + sx, -84 + y0, 4, 3, K.barn[1]); p.ell(18 + sx, -80 + y0, 3, 3, K.barn[1]); p.rect(13 + sx, -86 + y0, 2, 1, K.barn[2]); p.rect(17 + sx, -82 + y0, 2, 1, K.barn[2]); p.rect(14 + sx, -84 + y0, 1, 1, K.barn[0]); p.rect(18 + sx, -80 + y0, 1, 1, K.barn[0]);
    }, { white: W });
    // 6) the head: a long drowned face looking left, deep sockets, sea-glass eyes; the beard of weed falls over the chest
    var fx = sx + R(lean * 2), fy = y0 + R(lean * 2);
    part(function (p) {
      p.poly([[fx - 10, fy - 114], [fx + 6, fy - 114], [fx + 9, fy - 102], [fx + 6, fy - 92], [fx - 6, fy - 90], [fx - 12, fy - 96], [fx - 16, fy - 99], [fx - 12, fy - 103]], K.skin[2]);
      p.poly([[fx + 1, fy - 112], [fx + 6, fy - 114], [fx + 9, fy - 102], [fx + 6, fy - 92], [fx + 1, fy - 94]], K.skin[1]);   // the far side in shadow
      p.rect(fx - 10, fy - 113, 10, 2, K.skin[3]);   // lit brow (the crown's light)
      p.rect(fx - 11, fy - 107, 9, 2, K.skin[0]);    // the heavy brow
      p.rect(fx - 10, fy - 105, 6, 4, K.socket);      // the socket
      var eb = st > 0.5 ? 1 : 0; p.rect(fx - 9 - eb, fy - 104 - eb, 3 + eb, 2 + eb, K.eye);   // THE FOCAL GLOW: the sea-glass eye
      p.rect(fx - 15, fy - 100, 4, 2, K.skin[1]); p.rect(fx - 16, fy - 99, 2, 2, K.skin[2]);   // the hooked nose
      p.rect(fx - 6, fy - 102, 2, 6, K.skin[1]);   // the hollow cheek
    }, { white: W });
    part(function (p) {   // the beard: a wide grey-green mass of weed, swaying, ending in strands
      var sw = Math.sin(t / 340) * 2 + (st > 0.5 ? Math.sin(t / 90) * 2 : 0) - lean * 3;
      p.poly([[fx - 14, fy - 96], [fx + 6, fy - 94], [fx + 8, fy - 84], [fx + 2 + sw * 0.6, fy - 72], [fx - 4 + sw, fy - 66], [fx - 10 + sw, fy - 70], [fx - 16 + sw * 0.6, fy - 78], [fx - 17, fy - 88]], K.beard[2]);
      p.poly([[fx, fy - 94], [fx + 6, fy - 94], [fx + 8, fy - 84], [fx + 2 + sw * 0.6, fy - 72], [fx - 2 + sw * 0.8, fy - 70]], K.beard[1]);
      p.line(fx - 13, fy - 90, fx - 11 + sw, fy - 72, K.beard[3], 1); p.line(fx - 8, fy - 90, fx - 5 + sw, fy - 68, K.beard[3], 1);
      p.rect(fx - 5 + R(sw), fy - 66, 2, 4, K.weed2); p.rect(fx - 12 + R(sw * 0.6), fy - 71, 2, 4, K.weed); p.rect(fx + 1 + R(sw * 0.6), fy - 71, 2, 3, K.weed);
      p.rect(fx - 12, fy - 94, 8, 1, K.socket); p.rect(fx - 13, fy - 96, 6, 2, K.beard[3]);   // the mouth under a lit moustache
    }, { white: W });
    // 7) the crown of lanterns: the STORY LIGHT (five lanterns on gold spikes that fan out wider than his head)
    part(function (p) {
      var cx = fx - 2, cy = fy - 116;
      p.poly([[cx - 12, cy], [cx + 11, cy], [cx + 12, cy + 5], [cx - 13, cy + 5]], K.gold[1]); p.rect(cx - 12, cy, 23, 1, K.gold[3]); p.rect(cx - 12, cy + 4, 24, 1, K.gold[0]);
      p.rect(cx - 2, cy + 1, 3, 3, '#C83A5A'); p.px(cx - 2, cy + 1, '#FF9AB0'); p.rect(cx - 9, cy + 2, 2, 2, K.verd[2]); p.rect(cx + 7, cy + 2, 2, 2, K.verd[2]);
      var sp = [[-1.0, 15], [-0.5, 19], [0, 23], [0.5, 19], [1.0, 15]], bx0 = [-11, -6, -1, 5, 10];
      sp.forEach(function (s, i) { var a = s[0], h = s[1], x0 = cx + bx0[i], tipx = x0 + Math.sin(a) * h, tipy = cy - Math.cos(a) * h;
        p.line(x0, cy, tipx, tipy, K.gold[2], 2); p.line(x0 - 0.5, cy, tipx - 0.5, tipy, K.gold[3], 1);
        // the lantern hangs from the spike tip: a ring, iron cap, glass, iron base (it swings a little)
        var sw2 = Math.sin(t / 300 + i * 1.3) * 0.8, lx = R(tipx - 3 + sw2), ly = R(tipy + 1), big = i === 2 ? 1 : 0;
        p.rect(R(tipx) - 1, R(tipy) - 1, 2, 2, K.gold[3]);
        p.rect(lx, ly, 7, 2, K.bron[1]); p.rect(lx + 2, ly - 1, 3, 1, K.bron[1]);
        p.rect(lx, ly + 2, 7, 6 + big, lampC[2]); p.rect(lx + 2, ly + 3, 3, 4 + big, lampC[3]); p.rect(lx, ly + 2, 1, 6 + big, lampC[1]); p.rect(lx + 6, ly + 2, 1, 6 + big, lampC[1]);
        p.rect(lx + 3, ly + 2, 1, 6 + big, K.bron[1]);
        p.rect(lx, ly + 8 + big, 7, 2, K.bron[0]); p.rect(lx + 3, ly + 10 + big, 1, 1, K.bron[0]); });
    }, { white: W });
    // 8) the front arm (a wide drowned sleeve) and the hand on the trident
    part(function (p) {
      var sh = shoulder, h = hand, mx = (sh[0] + h[0]) / 2 - 3, my = (sh[1] + h[1]) / 2 + 4;
      p.poly([[sh[0] + 7, sh[1] - 2], [sh[0] - 7, sh[1] - 2], [mx - 7, my], [h[0] - 5, h[1] + 9], [h[0] + 9, h[1] + 11], [mx + 7, my + 2]], K.robe[1]); p.poly([[sh[0] - 7, sh[1] - 2], [sh[0] - 3, sh[1] - 2], [mx - 3, my], [h[0] - 1, h[1] + 9], [h[0] - 5, h[1] + 9], [mx - 7, my]], K.robe[3]);
      p.poly([[h[0] - 4, h[1] + 8], [h[0] + 8, h[1] + 10], [h[0] + 7, h[1] + 13], [h[0] - 6, h[1] + 11]], K.gold[2]);   // the gold cuff
      p.poly([[sh[0] + 6, sh[1] - 2], [sh[0] - 6, sh[1] - 2], [sh[0] - 6, sh[1] + 1], [sh[0] + 6, sh[1] + 1]], st > 0.5 ? K.ghost[1] : K.rimW);
    }, { white: W });
    // the trident: bronze shaft, verdigris tines, barnacles; WHITE during the tell (the game's rule: the weapon goes white before it strikes)
    var tw = W || pose.tell;
    part(function (p) {
      var a = tri.a, hx2 = hand[0], hy2 = hand[1], up = -92, dn = 60, sh0 = K.bron[1], sh1 = K.bron[2];
      p.poly(rot([[-1, up], [2, up], [2, dn], [-1, dn]], hx2, hy2, a), sh0); p.poly(rot([[-1, up], [0, up], [0, dn], [-1, dn]], hx2, hy2, a), sh1);
      // the head: a cross bar and three tines
      p.poly(rot([[-9, up - 2], [10, up - 2], [10, up + 2], [-9, up + 2]], hx2, hy2, a), K.verd[1]);
      p.poly(rot([[-1, up - 26], [2, up - 26], [3, up], [-2, up]], hx2, hy2, a), K.verd[2]);
      p.poly(rot([[-1, up - 30], [3, up - 30], [0.5, up - 34]].concat([]), hx2, hy2, a), K.verd[3]);
      p.poly(rot([[-9, up + 1], [-6, up + 1], [-7, up - 16], [-10, up - 20], [-11, up - 14]], hx2, hy2, a), K.verd[2]);
      p.poly(rot([[7, up + 1], [10, up + 1], [12, up - 14], [11, up - 20], [8, up - 16]], hx2, hy2, a), K.verd[1]);
      var b1 = rp(-1, up + 6, hx2, hy2, a), b2 = rp(2, up + 14, hx2, hy2, a);
      p.ell(b1[0], b1[1], 2, 2, K.barn[1]); p.ell(b2[0], b2[1], 2, 1.5, K.barn[1]); p.px(b1[0], b1[1] - 1, K.barn[2]);
      var wd = rp(9, up + 3, hx2, hy2, a); p.line(wd[0], wd[1], wd[0] + 1, wd[1] + 9, K.weed, 1); p.px(wd[0] + 1, wd[1] + 9, K.weed2);   // a strand of weed hanging from the bar
      // the hand over the shaft
      p.rect(hx2 - 3, hy2 - 2, 6, 5, K.skin[2]); p.rect(hx2 - 3, hy2 + 1, 6, 2, K.skin[1]); p.rect(hx2 - 4, hy2 - 1, 1, 3, K.skin[3]);
    }, { white: tw });
    return { hand: hand, tipUp: rp(0.5, -126, hand[0], hand[1], tri.a), butt: rp(0.5, 60, hand[0], hand[1], tri.a), crown: [fx - 2, fy - 130], eye: [fx - 8, fy - 103], top: -150 - fl };
  }
  function kingGlows(pose, an) {   // the light sources in boss-local art px: [x, y, radius, colour, strength]
    var st = pose.stage || 0, A = pose.act || {}, k = (A.lampK || 1) * (0.92 + 0.08 * Math.sin((pose.t || 0) / 90));
    var c = st > 0.5 ? '111,255,216' : '255,190,90';
    return [[an.crown[0], an.crown[1] + 4, 34 * k, c, 0.55], [an.eye[0], an.eye[1], 5 + 6 * st, '175,255,240', 0.55]];
  }

  /* ================================================================== LADY CORDITE, THE POWDER DUCHESS */
  var D = {
    hull: ['#2A1610', '#4A2A1A', '#6E4226', '#94603A'], gold: ['#6A4416', '#B07A26', '#E0AC48', '#FFE08A'], port: '#120A10', lid: ['#5A1018', '#8E2230', '#C23A44'],
    iron: ['#1E2230', '#3A4050', '#6A7080'], dress: ['#4E0E22', '#7E1A34', '#B02A44', '#E0566A'], lace: ['#8E8496', '#D8D0DC', '#FFF8F4'],
    skin: ['#9E8E9E', '#D8CCD4', '#F4ECEE', '#FFFFFF'], rouge: '#E86A86', lip: '#B0203A', mole: '#2A1422', crack: '#3A2A3A',
    wig: ['#6E6A88', '#A8A2C0', '#D8D4EA', '#F6F4FF'], ship: ['#3A2418', '#6E4226'], sail: '#F2EAD8', flag: '#B02A44',
    ember: ['#8A2A10', '#FF7A2A', '#FFC24A', '#FFF6C0'], fan: ['#140C1C', '#2A1A30', '#B07A26'], hole: '#05030A'
  };
  function duchessDraw(P, pose) {
    var t = pose.t || 0, st = clamp(pose.stage || 0, 0, 1), A = pose.act || {}, W = pose.white;
    var bob = Math.sin(t / 600) > 0.4 ? 1 : 0, y0 = -bob, rec = R(A.recoil || 0);   // recoil: the gown slides back (right) with each shot
    var ports = A.ports || [0, 0, 0, 0];   // 0 shut .. 1 open (the lid swings up, the muzzle comes out)
    var aim = A.aim || 0;                  // the muzzles tilt toward the crew (rad, + = up)
    var fire = A.fire || [0, 0, 0, 0];     // muzzle flash strength per port (drawn as fx by the page)
    var lower = st;                        // stage II: the hem bursts open, a second gun deck
    var hold = A.holder || 0;              // 0 = the holder by her face, 1 = raised to the fuse
    var fanO = A.fan == null ? 1 : A.fan;  // the fan: 0 shut .. 1 open
    var hx = rec;
    // 1) the train / the back of the hull
    part(function (p) { var fl = Math.sin(t / 380) * 2; p.poly([[8 + hx, -90 + y0], [18 + hx, -88 + y0], [30 + hx + fl, -60 + y0], [24 + hx, -54 + y0], [10 + hx, -60 + y0]], D.dress[0]); p.rect(14 + hx, -76 + y0, 2, 10, D.dress[1]); }, { white: W });
    // 2) THE GOWN IS A GUN DECK: panniers built as a ship's hull seen side-on (a gold rail on the hips, planks, a curved bow toward the crew, a lit stern gallery),
    //    a row of four gun ports with red lids; stage II blows the lower planks open: a second gun deck
    var hullW = R(lerp(0, 9, lower));
    var portsAt = [[-31, -30], [-13, -33], [5, -33], [23, -30]];
    part(function (p) {
      var w = 1 + hullW / 46, hull = [[-12, -60], [-24, -53], [-35, -42], [-43, -28], [-47, -12], [-48, -3], [44, -3], [43, -12], [40, -28], [32, -42], [21, -53], [12, -60]].map(function (q) { return [q[0] * (q[1] > -50 ? w : 1) + hx, q[1] + (q[1] < -40 ? y0 : 0)]; });
      p.poly(hull, D.hull[2]);
      var half = function (u) { return hull.filter(function (q, i) { return i >= 6; }); };
      p.poly([[8 + hx, -60 + y0], [12 + hx, -60 + y0], [21 * w + hx, -53 + y0], [32 * w + hx, -42 + y0], [40 * w + hx, -28], [43 * w + hx, -12], [44 * w + hx, -3], [24 * w + hx, -3], [22 * w + hx, -30], [14 + hx, -50 + y0]], D.hull[1]);   // the far side in shadow
      // planks: seams following the bell
      for (var k = 0; k < 7; k++) { var yy = -54 + k * 7 + (k > 2 ? 0 : y0); if (yy > -6) break; var u = clamp((yy + 60) / 57, 0, 1), hw = 12 + 36 * Math.sqrt(u) * w - 1;
        p.rect(hx - hw + 1, yy, hw * 2 - 3, 1, D.hull[1]); p.rect(hx - hw + 1, yy + 1, hw * 2 - 3, 1, D.hull[3]); }
      // the gold rail on the hips and the gold wale under the ports
      p.poly([[-25 + hx, -54 + y0], [22 + hx, -54 + y0], [26 + hx, -50 + y0], [-29 + hx, -50 + y0]], D.gold[2]); p.rect(-25 + hx, -54 + y0, 47, 1, D.gold[3]);
      p.rect(-44 * w + hx, -22, 85 * w, 3, D.gold[1]); p.rect(-44 * w + hx, -22, 85 * w, 1, D.gold[3]);
      // the hem: a ruffle of lace (it is still a gown) over a gold band
      p.rect(-48 * w + hx, -8, 92 * w, 5, D.gold[1]);
      for (var r = 0; r < 16; r++) { var rx2 = -48 * w + hx + r * (92 * w / 16); p.ell(rx2 + 3, -3, 3.4, 3, r % 2 ? D.lace[1] : D.lace[2]); }
      // ribbon bows on the hips
      [[-34, -44], [30, -44]].forEach(function (b2) { var bx2 = b2[0] * w + hx, by2 = b2[1] + y0 * 0.5; p.poly([[bx2, by2], [bx2 - 5, by2 - 3], [bx2 - 5, by2 + 3]], D.dress[3]); p.poly([[bx2, by2], [bx2 + 5, by2 - 3], [bx2 + 5, by2 + 3]], D.dress[2]); p.rect(bx2 - 1, by2 - 1, 3, 3, D.dress[1]); p.rect(bx2 - 1, by2 + 1, 2, 5, D.dress[2]); });
      // the gun ports
      portsAt.forEach(function (pp, i) { var px = pp[0] + hx, py = pp[1] + y0 + 4, o = ports[i];
        p.rect(px - 5, py - 5, 11, 10, D.gold[1]); p.rect(px - 4, py - 4, 9, 8, D.port);
        if (o > 0.05) { var gl = clamp(o * 2, 0, 1); p.rect(px - 3, py - 3, 7, 6, gl > 0.6 ? D.ember[1] : D.ember[0]); p.rect(px - 2, py - 2, 5, 4, gl > 0.6 ? D.ember[2] : D.ember[1]); }
        var lh = R(9 * (1 - o)); if (lh > 0) { p.rect(px - 5, py - 5, 11, lh, D.lid[1]); p.rect(px - 5, py - 5, 11, 1, D.lid[2]); p.rect(px - 1, py - 5 + lh - 2, 2, 1, D.gold[2]); }
        else { p.rect(px - 5, py - 12, 11, 6, D.lid[1]); p.rect(px - 5, py - 12, 11, 1, D.lid[2]); } });
      // stage II: the lower strakes burst open: splintered plank ends and a second gun deck of three
      if (lower > 0) { var L0 = -44 + hx, R0 = 40 + hx; p.poly([[L0 + 2, -19], [R0, -19], [R0 - 1, -9], [L0 + 1, -9]], D.hole);
        for (var s2 = 0; s2 < 7; s2++) { var sxx = L0 + 6 + s2 * 12; p.poly([[sxx, -19], [sxx + 5, -19], [sxx + 2, -14 + (s2 % 3)]], D.hull[3]); p.poly([[sxx + 2, -9], [sxx + 7, -9], [sxx + 4, -13 - (s2 % 2)]], D.hull[2]); }
        [-24, -4, 16].forEach(function (px2) { px2 += hx; p.rect(px2 - 4, -18, 9, 8, D.gold[1]); p.rect(px2 - 3, -17, 7, 6, D.port); p.rect(px2 - 2, -16, 5, 4, D.ember[1]); p.rect(px2 - 1, -15, 3, 2, D.ember[3]); }); }
    }, { white: W });
    // 3) the cannons: muzzles poking out of the open ports, tilted at the crew; WHITE during the tell
    part(function (p) { portsAt.forEach(function (pp, i) { var o = ports[i]; if (o < 0.3) return; var px = pp[0] + hx, py = pp[1] + y0 + 4, len = R(4 + 6 * clamp((o - 0.3) / 0.7, 0, 1)), a = Math.PI + aim;
        p.poly(rot([[0, -2], [len, -2], [len, 2], [0, 2]], px, py, a), D.iron[1]); p.poly(rot([[len - 2, -3], [len + 1, -3], [len + 1, 3], [len - 2, 3]], px, py, a), D.iron[2]);
        p.poly(rot([[0, -2], [len, -2], [len, -1], [0, -1]], px, py, a), D.iron[2]); }); }, { white: W || pose.tell });
    // 4) the bodice: crimson, a lace stomacher, a gold belt (the waist of the gun deck)
    var bx = hx, by = y0;
    part(function (p) {
      p.poly([[bx - 11, by - 92], [bx + 11, by - 92], [bx + 13, by - 60], [bx - 13, by - 60]], D.dress[2]);
      p.poly([[bx + 2, by - 92], [bx + 9, by - 92], [bx + 11, by - 60], [bx + 3, by - 60]], D.dress[1]);
      p.poly([[bx - 5, by - 90], [bx + 1, by - 90], [bx - 1, by - 62], [bx - 3, by - 62]], D.lace[1]);
      for (var k = 0; k < 4; k++) p.rect(bx - 4, by - 86 + k * 6, 4, 1, D.dress[0]);
      p.rect(bx - 13, by - 62, 26, 3, D.gold[2]); p.rect(bx - 13, by - 62, 26, 1, D.gold[3]);
      // puffed shoulders, lace at the neckline
      p.ell(bx - 9, by - 91, 7, 5, D.dress[3]); p.ell(bx + 10, by - 91, 6, 5, D.dress[2]); p.rect(bx - 13, by - 92, 6, 1, D.lace[2]);
      p.rect(bx - 9, by - 96, 18, 2, D.lace[2]);
    }, { white: W });
    // 5) the wig: a powdered tower, curls, and a little galleon riding on top (its lantern lit)
    var wx = bx, wy = by;
    part(function (p) {
      p.poly([[wx - 12, wy - 104], [wx + 14, wy - 104], [wx + 16, wy - 120], [wx + 12, wy - 140], [wx + 4, wy - 146], [wx - 6, wy - 144], [wx - 12, wy - 134], [wx - 14, wy - 118]], D.wig[2]);
      p.poly([[wx + 4, wy - 144], [wx + 12, wy - 140], [wx + 16, wy - 120], [wx + 14, wy - 104], [wx + 6, wy - 106]], D.wig[1]);
      for (var k = 0; k < 4; k++) { p.ell(wx - 11, wy - 110 - k * 8, 3, 3, D.wig[3]); p.rect(wx - 12, wy - 110 - k * 8, 2, 2, D.wig[1]); }
      for (var j = 0; j < 3; j++) { p.ell(wx + 13, wy - 112 - j * 9, 3, 3, D.wig[2]); p.rect(wx + 13, wy - 111 - j * 9, 2, 1, D.wig[0]); }
      p.ell(wx - 2, wy - 126, 5, 4, D.wig[3]); p.ell(wx + 5, wy - 134, 4, 3, D.wig[3]);
      p.rect(wx - 6, wy - 118, 8, 1, D.wig[1]); p.rect(wx - 4, wy - 136, 6, 1, D.wig[1]);
      // a red ribbon
      p.rect(wx - 12, wy - 122, 3, 4, D.dress[2]); p.rect(wx - 14, wy - 120, 2, 3, D.dress[3]);
      // the galleon on top: hull, two masts, sails, a pennant
      var sy = wy - 147, sw = Math.sin(t / 500) * 0.6;
      p.poly([[wx - 12, sy - 3], [wx + 14, sy - 3], [wx + 11, sy + 2], [wx - 9, sy + 2]], D.ship[1]); p.rect(wx - 10, sy - 3, 22, 1, D.gold[2]);
      p.rect(wx - 4, sy - 22, 1, 19, D.ship[0]); p.rect(wx + 5, sy - 18, 1, 15, D.ship[0]);
      p.rect(wx - 8, sy - 20, 9, 6, D.sail); p.rect(wx - 7, sy - 12, 7, 5, D.sail); p.rect(wx + 2, sy - 16, 7, 5, D.sail); p.rect(wx + 2, sy - 9, 7, 4, D.sail);
      p.rect(wx - 3 + R(sw), sy - 25, 5, 2, D.flag);
      p.rect(wx + 13, sy - 7, 2, 3, D.ember[2]);   // the stern lantern
      for (var g2 = 0; g2 < 3; g2++) p.rect(wx - 6 + g2 * 6, sy - 1, 2, 1, D.port);
    }, { white: W });
    // 6) the face: a porcelain mask-white face looking left, rouge, a beauty mark, a painted smile; stage II cracks it and a shard falls away
    var crk = A.crack || 0;
    part(function (p) {
      var fx = bx - 1, fy = by;
      p.poly([[fx - 9, fy - 114], [fx + 5, fy - 114], [fx + 6, fy - 100], [fx + 2, fy - 96], [fx - 6, fy - 96], [fx - 10, fy - 101], [fx - 12, fy - 104], [fx - 10, fy - 108]], D.skin[2]);
      p.poly([[fx, fy - 114], [fx + 5, fy - 114], [fx + 6, fy - 100], [fx + 2, fy - 96], [fx, fy - 98]], D.skin[1]);
      p.rect(fx - 8, fy - 113, 6, 1, D.skin[3]);
      // the eye: a heavy painted lid, a dark eye with a pinprick of ember
      p.rect(fx - 9, fy - 109, 6, 1, D.mole); p.rect(fx - 8, fy - 108, 4, 2, D.hole); p.px(fx - 7, fy - 108, crk > 0.5 ? D.ember[2] : D.ember[1]);
      p.rect(fx - 7, fy - 104, 3, 2, D.rouge);
      p.rect(fx - 9, fy - 99, 4, 1, D.lip); p.px(fx - 5, fy - 100, D.lip);   // a painted smile
      p.px(fx - 3, fy - 102, D.mole);   // the beauty mark
      if (crk > 0) { p.line(fx - 2, fy - 114, fx - 5, fy - 106, D.crack, 1); p.line(fx - 5, fy - 106, fx - 3, fy - 100, D.crack, 1); p.line(fx - 5, fy - 106, fx - 10, fy - 104, D.crack, 1);
        if (crk > 0.5) { p.poly([[fx - 12, fy - 111], [fx - 2, fy - 114], [fx - 4, fy - 106], [fx - 2, fy - 99], [fx - 8, fy - 97], [fx - 12, fy - 102]], D.hole); p.rect(fx - 9, fy - 108, 4, 3, D.ember[1]); p.rect(fx - 8, fy - 107, 2, 1, D.ember[3]); p.line(fx - 2, fy - 114, fx + 3, fy - 98, D.crack, 1); } }
    }, { white: W });
    // 7) the back arm with the black lace fan (open, fluttering), held at the back shoulder
    part(function (p) {
      var sx2 = bx + 8, sy2 = by - 90, hx2 = sx2 + 8, hy2 = sy2 + 14;
      p.cap(sx2, sy2, hx2, hy2, 3, 2, D.dress[1]); p.rect(hx2 - 2, hy2 - 1, 4, 3, D.skin[1]);
      if (fanO > 0.1) { var fa = -2.2 + Math.sin(t / 160) * 0.12, sp = 1.6 * fanO, n = 7;
        for (var k = 0; k < n; k++) { var a0 = fa - sp / 2 + sp * k / (n - 1); var e = rp(0, -16, hx2, hy2, a0 + Math.PI / 2); p.line(hx2, hy2, e[0], e[1], D.fan[2], 1); }
        var arc = []; for (var k2 = 0; k2 <= 10; k2++) { var a1 = fa - sp / 2 + sp * k2 / 10; arc.push(rp(0, -17, hx2, hy2, a1 + Math.PI / 2)); }
        var arc2 = []; for (var k3 = 10; k3 >= 0; k3--) { var a2 = fa - sp / 2 + sp * k3 / 10; arc2.push(rp(0, -8, hx2, hy2, a2 + Math.PI / 2)); }
        p.poly(arc.concat(arc2), D.fan[1]); for (var k4 = 0; k4 < n; k4++) { var a3 = fa - sp / 2 + sp * k4 / (n - 1), e2 = rp(0, -16, hx2, hy2, a3 + Math.PI / 2), e3 = rp(0, -9, hx2, hy2, a3 + Math.PI / 2); p.line(e3[0], e3[1], e2[0], e2[1], D.fan[2], 1); } }
    }, { white: W });
    // 8) the front arm: the long gold holder with the slow match, THE FOCAL GLOW (by her face, or raised high to light the fuse)
    var sh = [bx - 7, by - 90], hand = [lerp(bx - 18, bx - 16, hold), lerp(by - 84, by - 112, hold)], tip;
    part(function (p) {
      var el = [lerp(sh[0] - 6, sh[0] - 8, hold), lerp(sh[1] + 10, sh[1] - 2, hold)];
      p.cap(sh[0], sh[1], el[0], el[1], 3, 2, D.dress[2]); p.cap(el[0], el[1], hand[0], hand[1], 2, 2, D.lace[1]);
      p.ell(hand[0], hand[1], 2, 2, D.skin[2]);
      var a = lerp(-0.9, -0.5, hold); tip = rp(0, -24, hand[0], hand[1], a);
      p.line(hand[0], hand[1], tip[0], tip[1], D.gold[2], 1);
      p.rect(tip[0] - 1, tip[1] - 1, 3, 3, D.ember[1]); p.px(tip[0], tip[1], D.ember[3]);
    }, { white: W, });
    return { tip: tip, ports: portsAt.map(function (pp, i) { var px = pp[0] + hx, py = pp[1] + y0 + 4, len = R(4 + 5 * clamp((ports[i] - 0.3) / 0.7, 0, 1)), m = rp(len + 2, 0, px, py, Math.PI + 0.35 + aim); return m; }), ship: [wx + 14, wy - 152], face: [bx - 6, by - 106], top: -172 };
  }
  function duchessGlows(pose, an) {
    var A = pose.act || {}, k = (A.lampK || 1) * (0.9 + 0.1 * Math.sin((pose.t || 0) / 70)), gl = [[an.tip[0], an.tip[1], 26 * k, '255,170,70', 0.6]];
    (A.ports || []).forEach(function (o, i) { if (o > 0.5) gl.push([an.ports[i][0] + 2, an.ports[i][1], 10, '255,140,50', 0.35]); });
    if ((pose.stage || 0) > 0.5) gl.push([an.face[0], an.face[1], 8, '255,190,80', 0.7]);
    return gl;
  }

  /* ------------------------------------------------------------ the public face */
  function drawer(fn, glowFn) {
    return function (ctx, x, feetY, pose, flip) { bufs(); MAIN.clear(); var an = fn(MAIN, pose || {});
      ctx.drawImage(MAIN.c, R(x) - OX, R(feetY) - OY);
      var X = R(x), Y = R(feetY), ab = function (q) { return [q[0] + X, q[1] + Y]; };
      an.glows = glowFn(pose || {}, an).map(function (g) { return [g[0] + X, g[1] + Y, g[2], g[3], g[4]]; });
      Object.keys(an).forEach(function (k) { var v = an[k]; if (k === 'glows' || !Array.isArray(v)) return; if (typeof v[0] === 'number') an[k] = ab(v); else an[k] = v.map(ab); });
      an.x = X; an.y = Y; return an; };
  }
  window.BOSSES = {
    king: { id: 'king', name: 'KING SALTMARROW', title: 'THE DROWNED KING', hook: 'HE WEARS HIS DROWNED CREW AS A CROWN', sea: 'THE WRECK FOG', draw: drawer(kingDraw, kingGlows), pal: K },
    duchess: { id: 'duchess', name: 'LADY CORDITE', title: 'THE POWDER DUCHESS', hook: 'HER GOWN HAS TWELVE CANNONS', sea: 'THE EMBER REEF', draw: drawer(duchessDraw, duchessGlows), pal: D },
    INK: INK, buf: { w: BW, h: BH, ox: OX, oy: OY }
  };
})();
