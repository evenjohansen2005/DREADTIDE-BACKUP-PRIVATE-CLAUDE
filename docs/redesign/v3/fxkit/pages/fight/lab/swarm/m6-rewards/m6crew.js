/* M6 REWARDS: crew + loot kit COPIED from ../m5-crew/m5kit.js, on top of m5base.js (the deck dress + the hero's showreel, copied from m3) and the dojo engine.
   - MATES: the eight crewmates of the builder (shared/builder/data.js R.CREW), drawn as the builder's OWN stage sprites HALVED (29 art px, the hero is 58):
     same art, every animation, and size alone says "helper, not the hero". They stand at the rail (feet y 120, the back of the deck), act, and go back.
   - the LOOT CHAIN pieces: a drop orb in the rarity colour (with a backlight disc, never a dark box), a rarity column that climbs and stops at the truth,
     a sack, a chest, a coin pile; coins always FLY to the counter (m5base coinsTo).
   - a NAME PLATE (navy, gold rim, the mate's name) that pops over a mate for the moment he acts: names are learnt by seeing them work.
   Every item: M5.reg(id, meta, build) -> clip 'm5/<id>'. */
(function () {
  'use strict';
  var E = DJ, B = window.M6B, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, FXT = E.FXT, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, px = E.px, K = E.K;
  var RY = 120;   // feet of a mate standing at the rail (the back of the deck)
  var MT = '#FFB03C';   // mates' attack streaks (no white tell on a mate)
  var CREW = {
    wren:   { name: 'WREN',   job: 'NAVIGATOR',    col: '#B07ACC' },
    brakka: { name: 'BRAKKA', job: 'SHIPWRIGHT',   col: '#C8502C' },
    sorrel: { name: 'SORREL', job: 'COOK',         col: '#FF7AB0' },
    quill:  { name: 'QUILL',  job: 'QUARTERMASTER', col: '#8AA050' },
    tide:   { name: 'TIDE',   job: 'SINGER',       col: '#FF8A7A' },
    oro:    { name: 'ORO',    job: 'GUNNER',       col: '#FF9A2E' },
    hale:   { name: 'HALE',   job: 'DOCTOR',       col: '#6ACB8A' },
    pim:    { name: 'PIM',    job: 'LOOKOUT',      col: '#5FC8FF' }
  };
  var RARC = { common: '#B8C4DC', rare: '#3E8BFF', epic: '#A64DFF', legendary: '#FF9A1F', mythical: '#FF2E63' };
  var RARL = { common: '#F0F4FF', rare: '#A8D0FF', epic: '#E0B8FF', legendary: '#FFE08A', mythical: '#FFB0C4' };
  var RARD = { common: '#5A6478', rare: '#1A3E8A', epic: '#4A1A8A', legendary: '#8A4A08', mythical: '#7A0A2A' };
  var RORD = ['common', 'rare', 'epic', 'legendary', 'mythical'];

  /* ------------------------------------------------------------ mates: halved stage sprites */
  /* the engine halves big figures without the trail option (white tells on every mate weapon), so the crew gets its own cache:
     the builder's stage sprite drawn with the mate streak colour (no white tell), then halved with the engine's rule (any dark pixel wins = the ink line survives) */
  var MH = {}, MS = {};
  function mh(id) { return MH[id] || (MH[id] = E.mateH(id)); }
  function halve(src) { var w = src.width / 2, h = src.height / 2, si = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, sw = src.width;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var cnt = 0, dark = -1, best = -1, bestN = 0, cols = [], o;
      for (var k = 0; k < 4; k++) { o = ((2 * y + (k >> 1)) * sw + 2 * x + (k & 1)) * 4; if (si[o + 3] > 100) { cnt++; cols.push(o); if (si[o] + si[o + 1] + si[o + 2] < 140) dark = o; } }
      if (cnt < 2) continue; if (dark >= 0) best = dark; else { for (var i = 0; i < cols.length; i++) { var n = 0; for (var j = 0; j < cols.length; j++) if (si[cols[i]] === si[cols[j]] && si[cols[i] + 1] === si[cols[j] + 1] && si[cols[i] + 2] === si[cols[j] + 2]) n++; if (n > bestN) { bestN = n; best = cols[i]; } } }
      var q = (y * w + x) * 4; d[q] = si[best]; d[q + 1] = si[best + 1]; d[q + 2] = si[best + 2]; d[q + 3] = 255; }
    g.putImageData(im, 0, 0); return c; }
  function mspr(id, anim, tick, flip, mode) { var key = id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (mode || ''); if (MS[key]) return MS[key];
    var c;
    if (!mode) { var big = document.createElement('canvas'); big.width = 400; big.height = 300; var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; window.PEOPLE.draw(bg, mh(id), 200, 260, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: MT }); c = halve(big); }
    else { c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'); g.drawImage(mspr(id, anim, tick, flip, ''), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = mode; g.fillRect(0, 0, 200, 150); }
    return (MS[key] = c); }
  function drawMate(X, id, p) { if (!p) return; var y = p.y === undefined ? RY : p.y, gr = p.ground || (p.y === undefined ? RY : Math.max(RY, p.y));
    if (p.shadow !== false && gr - y < 40) { X.fillStyle = 'rgba(20,12,28,0.45)'; var sw = R(7 - Math.min(5, (gr - y) / 8)); X.fillRect(R(p.x) - sw, R(gr) - 1, 2 * sw + 1, 2); }
    var img = mspr(id, p.anim || 'idle', p.tick || 0, !!p.flip, ''), x = R(p.x); y = R(y);
    function put(im, dx, dy) { if ((p.sx || 1) === 1 && (p.sy || 1) === 1 && !p.rot) X.drawImage(im, x - 100 + dx, y - 130 + dy); else { X.save(); X.translate(x + dx, y + dy - 14); if (p.rot) X.rotate(p.rot); X.scale(p.sx || 1, p.sy || 1); X.drawImage(im, -100, -116); X.restore(); } }
    if (p.outline) { var ol = mspr(id, p.anim || 'idle', p.tick || 0, !!p.flip, p.outline); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { put(ol, d[0], d[1]); }); }
    put(p.mode ? mspr(id, p.anim || 'idle', p.tick || 0, !!p.flip, p.mode) : img, 0, 0); }
  // where a mate's hand / head is (art px): the builder's frame info, halved
  function manc(id, p) { return B.anc(mh(id), { anim: p.anim || 'idle', tick: p.tick || 0, flip: !!p.flip, x: p.x, y: p.y === undefined ? RY : p.y, sx: 0.5, sy: 0.5 }); }
  function idleAt(x, g, flip) { return { anim: 'idle', tick: Math.floor(g / 110) % 8, x: x, flip: flip }; }
  /* the crew line at the rail: list of [id, x, flip]; fn(id, g, base) may override a mate's pose (return null to hide him) */
  function rail(T, list, fn, layer) {
    T.paint(function (X, g, t, L) { if (L !== (layer || 'back')) return; list.forEach(function (m) { var b = idleAt(m[1], g + m[1] * 7, m[2]), p = fn ? fn(m[0], g, b) : b; if (p) drawMate(X, m[0], p); }); });
  }
  /* a mate that leaves the rail and acts in front of the fighters: pose fn(g) -> pose or null */
  function front(T, id, fn) { T.paint(function (X, g, t, L) { if (L !== 'front') return; var p = fn(g); if (p) drawMate(X, id, p); }); }

  /* ------------------------------------------------------------ the name plate (display px; text >= 34 display px = 18 CSS px on a phone) */
  function plate(T, id, g0, dur, at, word) {
    T.paint(function (D, g, t, L) { if (L !== 'hud') return; var a = g - g0; if (a < 0 || a > dur) return; var p = at(g); if (!p) return;
      var m = CREW[id], txt = word || m.name, pop = a < 60 ? 0.6 + 0.4 * a / 60 : 1, fs = R(34 * pop);
      D.save(); D.font = fs + "px 'Jersey 25', monospace"; D.textBaseline = 'middle'; D.textAlign = 'center';
      var w = R(D.measureText(txt).width + 22), h = R(fs + 10), x = R(clamp(p[0] * K, w / 2 + 8, W * K - w / 2 - 8)), y = R(clamp(p[1] * K - h / 2 - 96, h / 2 + 70, H * K)) - (a > dur - 120 ? R((a - dur + 120) * 0.2) : 0);
      D.fillStyle = '#140C1C'; D.fillRect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10);
      D.fillStyle = '#FFC440'; D.fillRect(x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6);
      D.fillStyle = '#131C40'; D.fillRect(x - w / 2, y - h / 2, w, h);
      D.fillStyle = m.col; D.fillRect(x - w / 2, y - h / 2, 6, h);
      D.fillStyle = '#140C1C'; D.fillText(txt, x + 3, y + 3); D.fillStyle = '#FFF4D8'; D.fillText(txt, x + 2, y);
      D.fillStyle = '#FFC440'; D.fillRect(x - 5, y + h / 2 + 3, 10, 5); D.fillRect(x - 2, y + h / 2 + 8, 4, 4);
      D.restore(); });
  }
  /* a pixel "!" bubble over a point (anticipation: the mate notices before he acts) */
  function bang(X, x, y, a, col) { x = R(x); y = R(y - (a < 80 ? (1 - a / 80) * 4 : 0)); X.fillStyle = COL.ink; X.fillRect(x - 4, y - 12, 9, 13); X.fillRect(x - 1, y + 1, 3, 2); X.fillStyle = COL.pale; X.fillRect(x - 3, y - 11, 7, 11); X.fillStyle = col || COL.red; X.fillRect(x - 1, y - 10, 3, 6); X.fillRect(x - 1, y - 3, 3, 2); }

  /* ------------------------------------------------------------ loot pieces */
  function orb(X, x, y, rar, g, o) { o = o || {}; x = R(x); y = R(y); var r = o.r || 4, c = RARC[rar], l = RARL[rar], d = RARD[rar];
    if (o.glow !== false) { X.fillStyle = d; ring(X, x, y, r + 4 + (Math.floor(g / 90) & 1), 1, 1, 1); X.fillStyle = c; ring(X, x, y, r + 3 + (Math.floor(g / 90) & 1), 1, 1, 1); }
    X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = d; disc(X, x, y, r, 1); X.fillStyle = c; disc(X, x - 1, y - 1, r - 1, 1); X.fillStyle = l; X.fillRect(x - R(r / 2) - 1, y - R(r / 2) - 1, 2, 2);
    if (o.spark !== false && (Math.floor(g / 120) % 4) === 0) { X.fillStyle = COL.pale; X.fillRect(x + r - 1, y - r - 2, 1, 3); X.fillRect(x + r - 2, y - r - 1, 3, 1); } }
  function column(X, x, rar, a, life, w0) { var u = clamp(a / life, 0, 1), w = R((w0 || 6) * (a < 80 ? a / 80 : 1 - 0.7 * u)), top = R(lerp(GY, -4, eo(a / 160))); if (w <= 0) return; X.fillStyle = RARD[rar]; X.fillRect(R(x) - w - 1, top, 2 * w + 2, GY - top); X.fillStyle = RARC[rar]; X.fillRect(R(x) - w, top, 2 * w, GY - top); X.fillStyle = RARL[rar]; X.fillRect(R(x) - Math.max(1, R(w / 3)), top, Math.max(2, R(w / 1.5)), GY - top); }
  // a rarity CLIMB above (x, y): one step per `step` ms from common up to `to`; the label stops at the truth
  function climb(X, x, y, to, a, step) { var n = Math.min(RORD.indexOf(to), Math.floor(a / (step || 140))), rar = RORD[n]; orb(X, x, y, rar, a, { r: 5 }); return rar; }
  // a loot SACK (a round burlap bag with a tied neck and a gold coin patch); s = size, its bottom sits on y
  function ell(X, cx, cy, rx, ry, col) { for (var dy = -ry; dy <= ry; dy++) { var w = R(rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry + 0.5)))); X.fillStyle = col; X.fillRect(R(cx) - w, R(cy) + dy, 2 * w + 1, 1); } }
  function sack(X, x, y, s, col) { s = s || 1; var rx = R(6 * s), ry = R(5 * s), cy = R(y) - ry - 1; x = R(x);
    ell(X, x, cy, rx + 1, ry + 1, COL.ink); X.fillStyle = COL.ink; X.fillRect(x - 3, cy - ry - 5, 7, 6); X.fillRect(x - 5, cy - ry - 7, 11, 3);
    ell(X, x, cy, rx, ry, col || '#B08850'); ell(X, x - R(rx * 0.3), cy - R(ry * 0.3), R(rx * 0.55), R(ry * 0.5), '#D8B478'); X.fillStyle = '#7A5830'; X.fillRect(x - rx + 2, cy + ry - 1, 2 * rx - 3, 1);
    X.fillStyle = '#B08850'; X.fillRect(x - 2, cy - ry - 4, 5, 4); X.fillStyle = '#D8B478'; X.fillRect(x - 4, cy - ry - 6, 9, 2);
    X.fillStyle = COL.gold; X.fillRect(x - 3, cy - ry - 2, 7, 1); X.fillStyle = COL.goldD; X.fillRect(x + 3, cy - ry - 1, 1, 3);
    X.fillStyle = COL.ink; disc(X, x + 1, cy + 1, Math.max(2, R(2 * s)), 1); X.fillStyle = COL.gold; disc(X, x + 1, cy + 1, Math.max(1, R(2 * s) - 1), 1); X.fillStyle = COL.pale; X.fillRect(x, cy, 1, 1); }
  function chest(X, x, y, open, rar) { x = R(x); y = R(y); X.fillStyle = COL.ink; X.fillRect(x - 9, y - 11, 19, 12); X.fillStyle = '#7A4A22'; X.fillRect(x - 8, y - 10, 17, 10); X.fillStyle = '#A8682E'; X.fillRect(x - 8, y - 10, 17, 2);
    X.fillStyle = COL.goldD; X.fillRect(x - 8, y - 6, 17, 2); X.fillRect(x - 1, y - 7, 3, 4); X.fillStyle = COL.gold; X.fillRect(x, y - 6, 1, 2);
    if (open) { X.fillStyle = COL.ink; X.fillRect(x - 9, y - 19, 19, 9); X.fillStyle = '#8A5226'; X.fillRect(x - 8, y - 18, 17, 7); X.fillStyle = COL.goldD; X.fillRect(x - 8, y - 13, 17, 1); if (rar) { X.fillStyle = RARC[rar]; X.fillRect(x - 7, y - 11, 15, 2); X.fillStyle = RARL[rar]; X.fillRect(x - 5, y - 11, 11, 1); } }
    else { X.fillStyle = COL.ink; X.fillRect(x - 9, y - 15, 19, 5); X.fillStyle = '#8A5226'; X.fillRect(x - 8, y - 14, 17, 4); X.fillStyle = '#A8682E'; X.fillRect(x - 8, y - 14, 17, 1); } }
  function coin(X, x, y, g, i) { x = R(x); y = R(y); X.fillStyle = COL.ink; X.fillRect(x - 2, y - 2, 5, 5); X.fillStyle = COL.goldD; X.fillRect(x - 1, y - 1, 3, 3); X.fillStyle = (Math.floor(g / 60 + (i || 0)) & 1) ? COL.gold : COL.pale; X.fillRect(x - 1, y - 1, 2, 2); }
  // a thrown object's position: from (x0, y0) to (x1, y1) over dur with apex h
  function arcAt(g, g0, dur, x0, y0, x1, y1, h) { var q = clamp((g - g0) / dur, 0, 1); return [lerp(x0, x1, q), lerp(y0, y1, q) - Math.sin(Math.PI * q) * h, q]; }
  function deckShadow(X, x, w) { X.fillStyle = 'rgba(20,12,28,0.45)'; X.fillRect(R(x - w), GY - 1, R(2 * w), 2); }

  /* Pim's kite (sky blue, ivory cross, a tail of bows); (x, y) = the kite's centre */
  function kite(X, x, y, g, str) { if (str) { X.fillStyle = '#C8C0A8'; pline(X, str[0], str[1], x - 1, y + 9, 1); }
    B.inkPoly(X, [[x, y - 9], [x + 9, y + 1], [x, y + 13], [x - 9, y + 1]], '#5FC8FF'); B.polyFill(X, [[x, y - 8], [x + 8, y + 1], [x, y + 1]], '#A8E4FF'); X.fillStyle = '#F0ECE0'; X.fillRect(x - 8, y + 1, 17, 1); X.fillRect(x, y - 8, 1, 21);
    for (var i = 0; i < 4; i++) { var tx = x - 3 - i * 4 + R(Math.sin(g / 140 + i) * 2), ty = y + 15 + i * 4; X.fillStyle = COL.ink; X.fillRect(tx - 2, ty - 1, 5, 3); X.fillStyle = i & 1 ? '#FF9A2E' : '#F0ECE0'; X.fillRect(tx - 1, ty, 3, 1); }
    X.fillStyle = '#8A5A34'; X.fillRect(x - 5, y + 13, 11, 1); }
  window.M6K = { kite: kite, ell: ell, CREW: CREW, RARC: RARC, RARL: RARL, RARD: RARD, RORD: RORD, RY: RY, MT: MT, mh: mh, mspr: mspr, manc: manc, drawMate: drawMate, idleAt: idleAt, rail: rail, front: front, plate: plate, bang: bang,
    orb: orb, column: column, climb: climb, sack: sack, chest: chest, coin: coin, arcAt: arcAt, deckShadow: deckShadow,
    list: B.list, reg: function (id, meta, build) { B.reg(id, meta, build); } };
})();
