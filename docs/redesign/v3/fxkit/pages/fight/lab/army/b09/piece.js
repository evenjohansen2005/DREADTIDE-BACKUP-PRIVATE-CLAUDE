/* b09 THE CALAMITY ARRIVAL: "THE SEA FALLS UP" (army round 2, Opus 5.5 soldier b09, 2026-12-16).
   Lead-in (0-1.0 s, after a02): black, one teal pixel, it cracks the black, the black bursts.
   Then ONE continuous fall: the chest drops down the maelstrom's throat, through the water, and OUT OF THE BOTTOM OF THE SEA.
   Under the sea there is air: the ocean hangs overhead as a sky, our ship lies stranded on the seabed, the crew look up.
   The chest slams into the sand in front of a sunken ruin; the throat withdraws (the guest exits); CALAMITY falls out of the
   sea-sky letter by letter and lands on the ruin; the luck rises from the chest as bubbles and re-forms INSIDE the sea overhead
   (the counter, transformed); a whale's shadow crosses the sky-sea; water keeps falling up. Navy / teal / foam + neutrals only.
   Everything is drawn into one 320x180 art canvas (STAGE.shot(4)) and presented once at 4x. */
(function () {
  'use strict';
  var K = 4, AW = 320, AH = 180;
  var P = { ink: '#05070F', navy: '#0B1026', n2: '#101838', n3: '#16234A', n4: '#1B3560', t0: '#0E3F58', t1: '#0F5E6E', t2: '#0F8C8A', t3: '#19D3C5', t4: '#8FF5E8', foam: '#E8FFF9',
    g1: '#1A1E30', g2: '#282E46', g3: '#3E4662', g4: '#6E789C', g5: '#A4B0D0' };
  var T = { burst: 1000, fallEnd: 3400, word0: 3950, wordGap: 150, wordFall: 300, cnt0: 5500, mega: 7150, whale0: 7000, dur: 11000 };
  var CAMEND = -50, GROUND = 124, CHB_END = 126, CHB_START = -330, CX = 160;
  var A = {}, WHALE_IMG = new Image(); WHALE_IMG.src = '../../revealkit-art/creatures/shoal_whale.png';
  function H(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function seg(t, a, b) { return t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }

  /* ---------- bake helpers (getImageData only here, at init) ---------- */
  function finish(c, rim, outline) { // hard alpha, a 1px rim on every top edge (light from the sea above), a 1px dark outline
    var x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), a = d.data, op = new Uint8Array(w * h), i;
    for (i = 0; i < w * h; i++) { if (a[i * 4 + 3] >= 110) { a[i * 4 + 3] = 255; op[i] = 1; } else a[i * 4 + 3] = 0; }
    var R = rim && hex(rim), O = outline && hex(outline);
    for (var y = 0; y < h; y++) for (var xx = 0; xx < w; xx++) {
      i = y * w + xx;
      if (op[i] && R && (y === 0 || !op[i - w])) { a[i * 4] = R[0]; a[i * 4 + 1] = R[1]; a[i * 4 + 2] = R[2]; }
      if (!op[i] && O && ((xx > 0 && op[i - 1]) || (xx < w - 1 && op[i + 1]) || (y > 0 && op[i - w]) || (y < h - 1 && op[i + w]))) { a[i * 4] = O[0]; a[i * 4 + 1] = O[1]; a[i * 4 + 2] = O[2]; a[i * 4 + 3] = 255; }
    }
    x.putImageData(d, 0, 0); return c;
  }
  function silhouette(src, col) { var c = cv(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
  function bakeText(str, px, ramp, outline, depth) { // crisp pixel text, banded ramp, optional slab depth, outline; trimmed
    var m = cv(10, 10).getContext('2d'); m.font = px + "px 'Jersey 25'";
    var w = Math.ceil(m.measureText(str).width) + 8, h = Math.ceil(px * 1.2) + 8, c = cv(w, h), x = c.getContext('2d');
    x.font = px + "px 'Jersey 25'"; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.fillText(str, 4, Math.round(px * 0.9) + 4);
    var d = x.getImageData(0, 0, w, h), a = d.data, op = new Uint8Array(w * h), i, y, xx, y0 = h, y1 = 0, x0 = w, x1 = 0;
    for (i = 0; i < w * h; i++) if (a[i * 4 + 3] >= 110) { op[i] = 1; y = (i / w) | 0; xx = i % w; if (y < y0) y0 = y; if (y > y1) y1 = y; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; }
    var gh = y1 - y0 + 1, dep = depth || 0, pad = 1, ow = x1 - x0 + 1 + pad * 2, oh = gh + dep + pad * 2, o = cv(ow, oh), ox = o.getContext('2d'), od = ox.createImageData(ow, oh), q = od.data;
    var Rm = ramp.map(hex), D = hex(P.n4), Ol = hex(outline), oop = new Uint8Array(ow * oh);
    function put(px2, py2, col) { var k = (py2 * ow + px2) * 4; q[k] = col[0]; q[k + 1] = col[1]; q[k + 2] = col[2]; q[k + 3] = 255; oop[py2 * ow + px2] = 1; }
    for (y = y0; y <= y1; y++) for (xx = x0; xx <= x1; xx++) if (op[y * w + xx]) for (var s = dep; s >= 1; s--) put(xx - x0 + pad, y - y0 + pad + s, D);
    for (y = y0; y <= y1; y++) for (xx = x0; xx <= x1; xx++) if (op[y * w + xx]) { var r = (y - y0) / gh; put(xx - x0 + pad, y - y0 + pad, Rm[Math.min(Rm.length - 1, Math.floor(r * Rm.length))]); }
    for (y = 0; y < oh; y++) for (xx = 0; xx < ow; xx++) { i = y * ow + xx; if (oop[i]) continue;
      if ((xx > 0 && oop[i - 1]) || (xx < ow - 1 && oop[i + 1]) || (y > 0 && oop[i - ow]) || (y < oh - 1 && oop[i + ow])) { var k2 = i * 4; q[k2] = Ol[0]; q[k2 + 1] = Ol[1]; q[k2 + 2] = Ol[2]; q[k2 + 3] = 255; } }
    ox.putImageData(od, 0, 0); return o;
  }
  function remapChest(img) { // the chest's gold/orange trim -> pearl silver (CALAMITY is navy/teal/foam; never orange)
    var c = cv(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    var d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    var map = { 'ffd447': P.foam, 'f29a22': P.g5, 'b4461a': P.g4, 'fff4b8': P.foam };
    for (var i = 0; i < a.length; i += 4) { if (a[i + 3] < 110) { a[i + 3] = 0; continue; } a[i + 3] = 255;
      var k = ((1 << 24) + (a[i] << 16) + (a[i + 1] << 8) + a[i + 2]).toString(16).slice(1), m = map[k];
      if (m) { var r = hex(m); a[i] = r[0]; a[i + 1] = r[1]; a[i + 2] = r[2]; }
      else if (a[i] > a[i + 2] + 40 && a[i] > 120) { a[i] = 164; a[i + 1] = 176; a[i + 2] = 208; } }
    x.putImageData(d, 0, 0); return c;
  }

  /* ---------- the seabed world (world y: 0 = the sea's underside; ground at 132) ---------- */
  var GY0 = 40;
  function bakeRuin() { // a sunken stepped ruin: the throne the chest lands before; CALAMITY will stand on its top step
    var c = cv(AW, 100), x = c.getContext('2d'), o = GY0;
    var steps = [[84, 236, 44, 74], [70, 250, 74, 100], [56, 264, 100, 132]];
    steps.forEach(function (s, j) { x.fillStyle = j === 0 ? P.n3 : j === 1 ? P.n2 : P.navy; x.fillRect(s[0], s[2] - o, s[1] - s[0], s[3] - s[2]);
      x.fillStyle = P.ink; for (var yy = s[2] + 6; yy < s[3]; yy += 6) { x.fillRect(s[0], yy - o, s[1] - s[0], 1); for (var xx = s[0] + ((yy / 6) % 2 ? 4 : 10); xx < s[1]; xx += 13) x.fillRect(xx, yy - o - 5, 1, 5); } });
    x.fillStyle = P.ink; [[100, 48, 1, 10], [101, 57, 1, 7], [214, 76, 1, 12], [215, 87, 1, 6], [72, 104, 1, 9]].forEach(function (r) { x.fillRect(r[0], r[1] - o, r[2], r[3]); });
    x.clearRect(84, 44 - o, 6, 3); x.clearRect(228, 44 - o, 8, 2); x.clearRect(56, 100 - o, 5, 4); // worn corners
    return finish(c, P.t2, P.ink);
  }
  function bakeGround() {
    var c = cv(AW, 70), x = c.getContext('2d'), o = GROUND - 2;
    for (var xx = 0; xx < AW; xx++) { var gy = GROUND + Math.round(2 * Math.sin(xx * 0.045) + Math.sin(xx * 0.13)) * (Math.abs(xx - CX) < 52 ? 0 : 1);
      x.fillStyle = P.g3; x.fillRect(xx, gy - o, 1, 1); x.fillStyle = P.g2; x.fillRect(xx, gy - o + 1, 1, 70); }
    x.fillStyle = P.g1; for (var i = 0; i < 260; i++) x.fillRect(Math.floor(H(i + 5) * AW), 6 + Math.floor(H(i + 900) * 60), 1 + (i % 3 === 0), 1);
    x.fillStyle = P.g3; for (i = 0; i < 90; i++) x.fillRect(Math.floor(H(i + 77) * AW), 5 + Math.floor(H(i + 333) * 60), 1, 1);
    [[30, 8], [286, 10], [118, 18], [214, 14]].forEach(function (r) { x.fillStyle = P.g1; x.fillRect(r[0], r[1], 9, 4); x.fillStyle = P.g4; x.fillRect(r[0] + 1, r[1], 6, 1); });
    return c;
  }
  function bakeBones() { // the ribs of something enormous that came here before us
    var c = cv(80, 60), x = c.getContext('2d'); x.strokeStyle = P.g4; x.lineCap = 'butt';
    x.lineWidth = 4; x.beginPath(); x.moveTo(2, 58); x.quadraticCurveTo(30, 6, 80, 12); x.stroke();
    x.lineWidth = 3; for (var i = 0; i < 5; i++) { var bx = 14 + i * 13, by = 58 - Math.max(0, 40 - i * 4) + (i === 0 ? 20 : 0); var tx = 18 + i * 13; x.beginPath(); x.moveTo(tx, 30 - i * 3 + (i === 0 ? 14 : 0)); x.quadraticCurveTo(tx + 12, 40, bx + 10, 58); x.stroke(); }
    return finish(c, P.g5, P.ink);
  }
  var SHIP = { w: 126, h: 80, rot: 0.11, wx: -12, by: 136 };
  function shipLocal(lx, ly) { var cx = 63, cy = 42, c = Math.cos(SHIP.rot), s = Math.sin(SHIP.rot); return [cx + (lx - cx) * c - (ly - cy) * s, cy + (lx - cx) * s + (ly - cy) * c]; }
  function bakeShip() { // our ship, stranded on the seabed, keel in the sand, rags of sail
    var c = cv(SHIP.w, SHIP.h), x = c.getContext('2d'); x.translate(63, 42); x.rotate(SHIP.rot); x.translate(-63, -42);
    x.fillStyle = P.n2; x.beginPath(); x.moveTo(4, 46); x.lineTo(122, 44); x.lineTo(114, 60); x.lineTo(98, 68); x.lineTo(26, 68); x.lineTo(12, 60); x.closePath(); x.fill();
    x.fillStyle = P.n3; x.fillRect(100, 34, 22, 11); x.fillStyle = P.g1; x.fillRect(14, 52, 100, 1); x.fillRect(20, 59, 90, 1);
    x.fillStyle = P.ink; for (var i = 0; i < 6; i++) x.fillRect(24 + i * 14, 55, 3, 2);
    x.fillStyle = P.g2; x.fillRect(42, 6, 3, 40); x.fillRect(80, 2, 3, 44); x.fillRect(31, 8, 26, 2); x.fillRect(70, 4, 24, 2);
    x.fillStyle = P.n3; x.beginPath(); x.moveTo(45, 11); x.lineTo(64, 12); x.lineTo(62, 26); x.lineTo(57, 21); x.lineTo(52, 30); x.lineTo(45, 27); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(83, 7); x.lineTo(104, 9); x.lineTo(101, 20); x.lineTo(95, 16); x.lineTo(90, 26); x.lineTo(83, 24); x.closePath(); x.fill();
    x.strokeStyle = P.g2; x.lineWidth = 1; x.beginPath(); x.moveTo(43, 7); x.lineTo(6, 45); x.moveTo(81, 3); x.lineTo(120, 43); x.moveTo(44, 7); x.lineTo(81, 3); x.stroke();
    return finish(c, P.t3, P.ink);
  }
  var CREW = [{ lx: 28, ph: 0 }, { lx: 58, ph: 1.7 }, { lx: 72, ph: 3.1 }, { lx: 94, ph: 4.4 }];

  var LETTERS = [], WORDW = 0, DIGITS = [], DIGW = 0, DIGH = 0, DEBRIS = [], CRACKS = [], FISH = [], BUB = [], DROPS = [], DUST = [], SPARK = [];
  function init() {
    var src = STAGE.chest('r2d', 7);
    A.chest = remapChest(src); A.chestSil = silhouette(A.chest, P.foam);
    A.ruin = bakeRuin(); A.ground = bakeGround(); A.bones = bakeBones(); A.ship = bakeShip();
    A.ruinSil = silhouette(A.ruin, P.t0); A.shipSil = silhouette(A.ship, P.t0);
    var word = 'CALAMITY', x0;
    for (var i = 0; i < word.length; i++) { var L = bakeText(word[i], 40, [P.foam, P.t4, P.t3, P.t3, P.t2], P.ink, 3); LETTERS.push({ c: L, sil: silhouette(L, P.foam) }); WORDW += L.width - 1; }
    x0 = Math.round(CX - WORDW / 2); LETTERS.forEach(function (L) { L.x = x0; x0 += L.c.width - 1; });
    var num = 'x311,040';
    for (i = 0; i < num.length; i++) { var D = bakeText(num[i], 30, [P.foam, P.foam, P.t4, P.t3], P.navy, 0); DIGITS.push({ c: D }); DIGW += D.width - 1; }
    x0 = Math.round(CX - DIGW / 2); DIGITS.forEach(function (D, j) { D.x = x0; x0 += D.c.width - 1; D.at = T.cnt0 + (6 * j + 5) * 18 + 650; DIGH = Math.max(DIGH, D.c.height); });
    A.luck = bakeText('LUCK', 14, [P.t4, P.t3], P.navy, 0);
    // the cracks of the black (lead-in, after a02): 9 jagged rays from the chest's gem
    for (i = 0; i < 9; i++) { var a = i * Math.PI * 2 / 9 + (H(i + 40) - .5) * .5, pts = [[0, 0]], r = 0;
      while (r < 260) { r += 5 + H(i * 31 + r) * 6; var j2 = (H(i * 7 + r * 3) - .5) * 5; pts.push([Math.cos(a) * r - Math.sin(a) * j2, Math.sin(a) * r + Math.cos(a) * j2]); }
      CRACKS.push({ a: a, pts: pts }); }
    CRACKS.sort(function (p, q) { return p.a - q.a; });
    for (i = 0; i < 30; i++) { var sh = i % 3; FISH.push({ x: [50, 250, 120][sh] + (H(i + 300) - .5) * 60, y: [-420, -300, -170][sh] + (H(i + 400) - .5) * 40, d: sh === 1 ? -1 : 1, s: H(i + 600) > .6 ? 2 : 1 }); } // three shoals, frozen as they fled
    for (i = 0; i < 110; i++) BUB.push({ x: H(i + 700) * AW, o: H(i + 800) * 480, v: 0.012 + H(i + 900) * 0.03, s: H(i + 1000) > .8 ? 2 : 1 });
    for (i = 0; i < 34; i++) DROPS.push({ x: 4 + H(i + 1100) * 312, o: H(i + 1200) * 2600, per: 2000 + H(i + 1300) * 1400 });
    for (i = 0; i < 70; i++) DUST.push({ x: CX + (H(i + 1400) - .5) * 70, vx: (H(i + 1500) > .5 ? 1 : -1) * (0.03 + H(i + 1600) * 0.11), vy: -(0.015 + H(i + 1700) * 0.06), c: H(i + 1800) > .4 ? P.g4 : P.g5 });
    for (i = 0; i < 12; i++) DEBRIS.push({ x: 8 + H(i + 2600) * 300, y: -560 + H(i + 2700) * 330, v: 0.05 + H(i + 2800) * 0.08, k: i % 4 });
    for (i = 0; i < 7; i++) SPARK.push({ x: CX + (H(i + 1900) - .5) * 100, y: 92 + H(i + 2000) * 40, per: 700 + H(i + 2100) * 900, o: H(i + 2200) * 1000 });
  }
  function whale() { if (A.whale !== undefined) return A.whale; if (!WHALE_IMG.complete || !WHALE_IMG.width) return null;
    A.whale = []; for (var f = 0; f < 2; f++) { var c = cv(88, 44); c.getContext('2d').drawImage(WHALE_IMG, f * 88, 0, 88, 44, 0, 0, 88, 44); A.whale.push(silhouette(c, P.n2)); } return A.whale; }

  /* ---------- timing ---------- */
  var HANG = 24, T_EXIT = 2650, T_DROP = 3100; // the throat carries the chest out of the sea, holds it in its tip, then lets go
  function chestB(t) { if (t < T.burst) return CHB_START; if (t >= T.fallEnd) return CHB_END;
    if (t < T_EXIT) return CHB_START + (HANG - CHB_START) * eio((t - T.burst) / (T_EXIT - T.burst));
    if (t < T_DROP) return HANG + Math.round(1.5 * Math.sin((t - T_EXIT) * 0.03)) * (t > T_DROP - 200 ? 1 : 0); // it trembles before the release
    var u = (t - T_DROP) / (T.fallEnd - T_DROP); return HANG + (CHB_END - HANG) * u * u; }
  function camY(t) { if (t < T.burst) return CHB_START - 125; return Math.round((CHB_START - 125) + (CAMEND - CHB_START + 125) * eio(seg(t, T.burst, T_EXIT + 150))); }
  function letterLand(i) { return T.word0 + i * T.wordGap + T.wordFall; }
  var SHAKES = null;
  function shake(t) {
    if (!SHAKES) { SHAKES = [{ t: T.fallEnd + 66, a: 4, d: 650 }]; for (var i = 0; i < 8; i++) SHAKES.push({ t: letterLand(i), a: i === 7 ? 3 : 1, d: i === 7 ? 300 : 100 }); SHAKES.push({ t: T.mega, a: 1, d: 160 }); }
    var a = 0; SHAKES.forEach(function (s) { if (t >= s.t && t < s.t + s.d) a = Math.max(a, Math.round(s.a * Math.pow(1 - (t - s.t) / s.d, 2) + .4)); });
    return a ? a * ((Math.floor(t / 33) % 2) ? 1 : -1) : 0;
  }
  var RIPS = [{ t: 2350, a: 4 }, { t: T_DROP, a: 3 }, { t: 3466, a: 5 }, { t: T.mega, a: 3 }];
  function edge(x, t) { // the sea's underside, hanging crests (world y of the water's lowest point at column x)
    var e = 3 + 4 * Math.pow(1 - Math.abs(Math.sin(x * 0.045 + t * 0.0009)), 3) + 1.5 * Math.sin(x * 0.11 - t * 0.0021);
    for (var i = 0; i < RIPS.length; i++) { var r = RIPS[i], dt = t - r.t; if (dt < 0 || dt > 1800) continue; var dd = Math.abs(x - CX) - 0.13 * dt; e += r.a * Math.exp(-dd * dd / 140) * (1 - dt / 1800); }
    return e;
  }
  function tipY(t) { var b = t < T_DROP ? chestB(t) + 4 : HANG + 4 + 10 * eo(seg(t, T_DROP, T_DROP + 120)) - 10 * seg(t, T_DROP + 120, T_DROP + 300); return t < 3550 ? b : b - 100 * eio(seg(t, 3550, 4300)); }
  function throatW(t) { return 44 * (1 - eio(seg(t, 3700, 4300))); }

  /* ---------- drawing ---------- */
  function rect(x, c, a, b, w, h) { x.fillStyle = c; x.fillRect(a, b, w, h); }
  function drawLead(x, t) { // black; one teal pixel at the gem; it cracks the black (a02's grammar)
    rect(x, '#000', 0, 0, AW, AH); var gx = CX, gy = 92;
    if (t < 320) { if (Math.floor(t / 110) % 3 !== 2) rect(x, P.t3, gx, gy, 1, 1); return; }
    if (t < 560) { rect(x, P.t3, gx - 1, gy, 3, 1); rect(x, P.t3, gx, gy - 1, 1, 3); rect(x, P.foam, gx, gy, 1, 1); return; }
    var p = eo(seg(t, 560, 980)), Lm = 230 * p;
    CRACKS.forEach(function (c) { var acc = 0; for (var k = 1; k < c.pts.length; k++) { var a = c.pts[k - 1], b = c.pts[k], sl = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc > Lm) break;
      var f = Math.min(1, (Lm - acc) / sl), n = Math.ceil(sl * f); for (var s = 0; s <= n; s++) { var q = s / Math.max(1, sl); var px = Math.round(gx + a[0] + (b[0] - a[0]) * q), py = Math.round(gy + a[1] + (b[1] - a[1]) * q);
        rect(x, acc < 24 ? P.foam : acc < 90 ? P.t3 : P.t2, px, py, t > 900 ? 2 : 1, 1); } acc += sl; } });
    rect(x, P.t3, gx - 2, gy - 1, 5, 3); rect(x, P.t3, gx - 1, gy - 2, 3, 5); rect(x, P.foam, gx - 1, gy - 1, 3, 3);
  }
  function drawShards(x, t) { // the black flies apart outward, wedge by wedge, revealing the fall
    var p = seg(t, 1066, 1450); if (p >= 1) return; var d = 260 * p * p + 6 * p, gx = CX, gy = 92;
    for (var i = 0; i < CRACKS.length; i++) { var a0 = CRACKS[i].a, a1 = i + 1 < CRACKS.length ? CRACKS[i + 1].a : CRACKS[0].a + Math.PI * 2, m = (a0 + a1) / 2, R = 420;
      var ox = gx + Math.cos(m) * d, oy = gy + Math.sin(m) * d;
      x.fillStyle = '#000'; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.cos(a0) * R, oy + Math.sin(a0) * R); x.lineTo(ox + Math.cos(m) * R * 1.3, oy + Math.sin(m) * R * 1.3); x.lineTo(ox + Math.cos(a1) * R, oy + Math.sin(a1) * R); x.closePath(); x.fill();
      x.strokeStyle = P.t3; x.lineWidth = 1; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.cos(a0) * R, oy + Math.sin(a0) * R); x.stroke(); }
  }
  function drawWorld(x, t, cy) {
    var r, wy;
    // air under the sea: lit from above (teal-navy), darker near the seabed
    var airC = function (w) { return w < 24 ? P.n4 : w < 62 ? P.n3 : w < 100 ? P.n2 : P.navy; };
    for (r = 0; r < AH; r++) { wy = cy + r; if (wy < -10) continue; rect(x, airC(wy), 0, r, AW, 1); }
    [24, 62, 100].forEach(function (B) { var rr = B - cy; if (rr < 1 || rr + 1 >= AH) return; for (var c = 0; c < AW; c += 2) { rect(x, airC(B - 1), c, rr, 1, 1); rect(x, airC(B), c + 1, rr - 1, 1, 1); if (c % 4 === 0) rect(x, airC(B - 1), c, rr + 1, 1, 1); } });
    // light shafts from the sea-sky
    if (cy > -260) { x.save(); for (var i = 0; i < 5; i++) { var sx = 20 + i * 68 + 8 * Math.sin(t * 0.0006 + i * 1.9), sw = 10 + (i % 3) * 5, y0 = 0 - cy, y1 = GROUND - cy;
      x.globalAlpha = 0.07 + 0.04 * Math.sin(t * 0.0013 + i); x.fillStyle = P.t3; x.beginPath(); x.moveTo(sx, y0); x.lineTo(sx + sw, y0); x.lineTo(sx + sw + 34, y1); x.lineTo(sx + 34, y1); x.closePath(); x.fill(); } x.restore(); }
    // the seabed: ruin, ship, bones, ground
    x.drawImage(A.ruin, 0, GY0 - cy);
    x.drawImage(A.bones, 248, GROUND - 58 - cy);
    x.drawImage(A.ship, SHIP.wx, SHIP.by - SHIP.h - cy);
    drawCrew(x, t, cy);
    x.drawImage(A.ground, 0, GROUND - 2 - cy);
    // caustic light crawling on the sand
    for (var cx2 = 0; cx2 < AW; cx2 += 1) { if (Math.sin(cx2 * 0.31 + t * 0.004) + Math.sin(cx2 * 0.13 - t * 0.0027) > 1.45) rect(x, P.t1, cx2, GROUND + 3 + (cx2 % 7 === 0 ? 2 : 0) - cy, 1, 1); }
  }
  function drawCrew(x, t, cy) {
    var cheer = t > letterLand(7) + 60, jolt = t >= T.fallEnd + 66 && t < T.fallEnd + 200;
    CREW.forEach(function (c, i) {
      var p = shipLocal(c.lx, 45), fx = Math.round(SHIP.wx + p[0]), fy = Math.round(SHIP.by - SHIP.h + p[1] - cy) + (jolt ? 1 : 0);
      var up = cheer && (Math.floor((t - letterLand(7)) / 260 + c.ph) % 2 === 0 || i % 2 === 0), bob = cheer && up ? -1 : 0; fy += bob;
      // a 7x16 silhouette, rim-lit from the sea above; arms thrown up in a V when they cheer
      rect(x, P.ink, fx - 3, fy - 6, 3, 6); rect(x, P.ink, fx + 1, fy - 6, 3, 6); rect(x, P.ink, fx - 3, fy - 12, 7, 7); rect(x, P.ink, fx - 2, fy - 16, 5, 4); rect(x, P.ink, fx - 4, fy - 17, 9, 2);
      if (up) { rect(x, P.ink, fx - 5, fy - 15, 2, 4); rect(x, P.ink, fx - 6, fy - 19, 2, 4); rect(x, P.ink, fx + 4, fy - 15, 2, 4); rect(x, P.ink, fx + 5, fy - 19, 2, 4); rect(x, P.t3, fx - 6, fy - 20, 2, 1); rect(x, P.t3, fx + 5, fy - 20, 2, 1); }
      else { rect(x, P.ink, fx - 5, fy - 11, 2, 6); rect(x, P.ink, fx + 4, fy - 11, 2, 6); }
      rect(x, P.t3, fx - 4, fy - 18, 9, 1); rect(x, P.t2, fx - 3, fy - 12, 2, 1); rect(x, P.t2, fx + 2, fy - 12, 2, 1); rect(x, P.t4, fx - 1, fy - 15, 1, 1); rect(x, P.t4, fx + 1, fy - 15, 1, 1);
    });
  }
  function drawRays(x, t, cy) { // behind the landed chest: slow teal rays, turning
    var k = seg(t, T.fallEnd + 66, T.fallEnd + 700); if (!k) return; var gx = CX, gy = CHB_END - 34 - cy;
    x.save(); x.globalAlpha = 0.28 * k; x.fillStyle = P.t3;
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6 + t * 0.00018, L = (44 + 10 * Math.sin(t * 0.002 + i * 2)) * eo(k), w = 0.07;
      x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + Math.cos(a - w) * L, gy + Math.sin(a - w) * L); x.lineTo(gx + Math.cos(a + w) * L, gy + Math.sin(a + w) * L); x.closePath(); x.fill(); }
    x.restore();
  }
  function drawLetters(x, t, cy, sil) {
    for (var i = 0; i < LETTERS.length; i++) { var L = LETTERS[i], t0 = T.word0 + i * T.wordGap; if (t < t0) continue;
      var land = 44, start = -6, p = seg(t, t0, t0 + T.wordFall), wyB = start + (land - start) * p * p, after = t - (t0 + T.wordFall);
      if (after >= 0 && after < 34) wyB += 2; // the slam: one frame pressed into the stone
      var y = Math.round(wyB - L.c.height + 3 - cy);
      var shine = t > 5450 && t < 5900 && Math.abs(L.x + L.c.width / 2 - (40 + (t - 5450) * 0.6)) < 8;
      x.drawImage(sil || shine ? L.sil : L.c, L.x, y);
    }
  }
  function drawLetterDust(x, t, cy) {
    for (var i = 0; i < LETTERS.length; i++) { var dt = t - letterLand(i); if (dt < 0 || dt > 420) continue; var L = LETTERS[i], q = dt / 420;
      for (var k = 0; k < 6; k++) { var s = k < 3 ? -1 : 1, px = L.x + (s < 0 ? 1 : L.c.width - 2) + s * (2 + (k % 3) * 3) * eo(q) * 3, py = 44 - cy - 1 - (k % 3) * 2 * q;
        rect(x, q < .5 ? P.g5 : P.g4, Math.round(px), Math.round(py), q < .6 ? 2 : 1, 1); } }
  }
  function drawWater(x, t, cy) { // the sea, hanging overhead: per column, banded by depth, down to its rippling underside
    var bands = [[-1e9, -260, P.n2], [-260, -130, P.n3], [-130, -50, P.n4], [-50, -16, P.t0], [-16, 99, P.t1]];
    for (var col = 0; col < AW; col++) { var e = Math.round(edge(col, t)), ye = e - cy; if (ye <= 0) continue;
      for (var b = 0; b < bands.length; b++) { var y0 = Math.max(0, bands[b][0] - cy), y1 = Math.min(ye, bands[b][1] - cy, AH); if (y1 > y0) rect(x, bands[b][2], col, y0, 1, y1 - y0); }
      for (b = 1; b < bands.length; b++) { var by = bands[b][0] - cy; if (by < 1 || by + 1 >= ye || by >= AH) continue; // dithered seams, not stripes
        if (col % 2 === 0) rect(x, bands[b - 1][2], col, by, 1, 1); if (col % 4 === 1) rect(x, bands[b - 1][2], col, by + 1, 1, 1); if (col % 2 === 1) rect(x, bands[b][2], col, by - 1, 1, 1); }
    }
  }
  function drawWaterLife(x, t, cy) {
    // frozen fish (everything fled, these froze mid-water)
    FISH.forEach(function (f) { var y = Math.round(f.y - cy), fx = Math.round(f.x); if (y < -6 || y > AH + 6 || f.y > -8) return; var s = f.s;
      rect(x, P.ink, fx - 3 * s, y - s, 6 * s, 2 * s + 1); rect(x, P.ink, fx - 4 * s * f.d, y - 2 * s, s, 4 * s + 1); rect(x, P.t2, fx + 2 * s * f.d, y - s + 1, s, s); });
    // the wreckage of the ship that went down before us: planks, barrels, a hat, falling slower than the chest
    DEBRIS.forEach(function (d, i) { if (t > T_EXIT + 400) return; var wy = d.y + d.v * (t - T.burst), y = Math.round(wy - cy), dx = Math.round(d.x); if (y < -8 || y > AH || wy > -6) return; var f = Math.floor(t / 180 + i) % 2;
      if (d.k === 0) { rect(x, P.ink, dx - 1, y - 1, 9, 4); rect(x, P.g3, dx, y, 7, 2); rect(x, P.g4, dx, y, 7, 1); }
      else if (d.k === 1) { rect(x, P.ink, dx - 1, y - 1, 6, 8); rect(x, P.g2, dx, y, 4, 6); rect(x, P.g4, dx, y + 2 - f, 4, 1); }
      else if (d.k === 2) { rect(x, P.ink, dx - 1, y - 1, 4 + 4 * f, 4 + 4 * (1 - f)); rect(x, P.g3, dx, y, 2 + 4 * f, 2 + 4 * (1 - f)); }
      else { rect(x, P.ink, dx - 1, y, 9, 2); rect(x, P.ink, dx + 1, y - 3, 5, 3); rect(x, P.t1, dx + 1, y - 1, 5, 1); } });
    // bubbles rising through the water
    BUB.forEach(function (b, i) { var wy = -470 + ((b.o - t * b.v) % 470 + 470) % 470, y = Math.round(wy - cy), bx = Math.round(b.x + 2 * Math.sin(t * 0.003 + i)); if (y < 0 || y >= AH) return; if (wy > edge(bx, t) - 3) return;
      rect(x, P.t4, bx, y, b.s, b.s); if (b.s > 1) rect(x, P.foam, bx, y, 1, 1); });
    // speed: foam streaks rushing UP past the lens while we fall fastest
    var sp = Math.sin(Math.PI * seg(t, 1150, 2500)); if (sp > 0.15 && t < 2500) for (var k = 0; k < 14; k++) { var sx = Math.floor(H(k + 3000) * AW), L = Math.round(6 + 22 * sp), y = Math.round(AH - ((t * 0.5 + H(k + 3100) * 400) % (AH + 60)));
      if (Math.abs(sx - CX) < 50) continue; rect(x, k % 3 ? P.t2 : P.t4, sx, y, 1, L); }
    // a live shoal circles in the sea overhead after the landing
    if (t > 4400) for (var q = 0; q < 9; q++) { var fx2 = Math.round(340 - (t - 4400) * 0.06 - (q % 3) * 7 - H(q + 3200) * 10), fy2 = Math.round(-40 + (q / 3 | 0) * 5 + 2 * Math.sin(t * 0.004 + q) - cy); if (fx2 < -8 || fx2 > AW) continue;
      rect(x, P.navy, fx2, fy2, 4, 2); rect(x, P.navy, fx2 + 4, fy2 - 1, 1, 4); rect(x, P.t4, fx2, fy2, 1, 1); }
    // the whale's shadow crosses the sea-sky
    var W = whale(); if (W && t > T.whale0) { var wx = -100 + (t - T.whale0) * 0.105, fr = W[Math.floor(t / 420) % 2];
      x.save(); x.beginPath(); for (var c = 0; c < AW; c += 4) x.rect(c, 0, 4, Math.max(0, Math.round(edge(c + 2, t)) - cy - 2)); x.clip(); x.drawImage(fr, Math.round(wx), Math.round(-46 - cy)); x.restore(); }
  }
  function drawSurface(x, t, cy) { // the foam line of the sea's underside
    for (var col = 0; col < AW; col++) { var e = Math.round(edge(col, t)), ye = e - cy; if (ye < 1 || ye > AH) continue; rect(x, P.t3, col, ye - 2, 1, 1); rect(x, P.foam, col, ye - 1, 1, 1); }
  }
  function drawThroat(x, t, cy) { // the maelstrom's throat, seen from the side: it hangs out of the sea and delivers the chest
    var hw0 = throatW(t); if (hw0 < 1) return; var tip = tipY(t);
    for (var r = 0; r < AH; r++) { var wy = cy + r; if (wy > tip) break; var k = Math.min(1, (tip - wy) / 16), hw = Math.round(hw0 * Math.sqrt(k) * (1 + Math.max(0, -wy - 200) / 900)); if (hw < 1) continue;
      rect(x, P.t0, CX - hw, r, hw * 2, 1); rect(x, P.n3, CX - Math.round(hw * .45), r, Math.round(hw * .9), 1); rect(x, P.t4, CX - hw, r, 1, 1); rect(x, P.t4, CX + hw - 1, r, 1, 1);
      for (var s = 0; s < 4; s++) { var ph = wy * 0.085 - t * 0.011 + s * Math.PI / 2; if (Math.cos(ph) <= 0) continue; var sn = Math.sin(ph), px = Math.round(CX + sn * (hw - 2));
        rect(x, Math.abs(sn) < .35 ? P.foam : P.t3, px - 1, r, 3, 1); } }
  }
  function drawSplash(x, t, cy) { // drops falling DOWN out of the sea as the chest breaks through, plus drips as the throat withdraws
    var dt = t - T_DROP; if (dt > 0 && dt < 700) for (var i = 0; i < 40; i++) { var vx = (H(i + 2300) - .5) * 0.16, vy = 0.02 + H(i + 2400) * 0.06, px = CX + (H(i + 2500) - .5) * 80 + vx * dt, py = HANG + vy * dt + 0.00018 * dt * dt - cy;
      if (py < AH) rect(x, i % 3 ? P.t4 : P.foam, Math.round(px), Math.round(py), 1, 2); }
  }
  function drawDrops(x, t, cy) { // the sea falls UP: water left on the seabed rises back into the sky
    if (t < 2400) return;
    DROPS.forEach(function (d) { var p = ((t + d.o) % d.per) / d.per, wy = GROUND - (GROUND + 6) * Math.pow(p, 1.6), y = Math.round(wy - cy); if (wy < edge(d.x, t)) return;
      rect(x, P.t4, Math.round(d.x), y, 1, 2); rect(x, P.foam, Math.round(d.x), y, 1, 1); });
  }
  function drawDust(x, t, cy) {
    var dt = t - (T.fallEnd + 66); if (dt < 0 || dt > 1100) return; var q = dt / 1100;
    DUST.forEach(function (d) { var px = d.x + d.vx * dt, py = GROUND - 1 + d.vy * dt + 0.00009 * dt * dt; if (py > GROUND) py = GROUND; rect(x, d.c, Math.round(px), Math.round(py - cy), q < .5 ? 2 : 1, q < .5 ? 2 : 1); });
    if (dt < 520) { var run = 46 + dt * 0.34; rect(x, P.foam, Math.round(CX - run - 10), GROUND - cy, 10, 1); rect(x, P.foam, Math.round(CX + run), GROUND - cy, 10, 1); }
  }
  function drawChest(x, t, cy) { var b = chestB(t), y = Math.round(b - A.chest.height - cy); x.drawImage(A.chest, CX - 40, y);
    if (t > T.fallEnd) { rect(x, P.g2, CX - 42, CHB_END - 2 - cy, 84, 2); rect(x, P.g3, CX - 42, CHB_END - 2 - cy, 84, 1); } // half a pixel row sunk in the sand
    if (t > T.fallEnd + 700) SPARK.forEach(function (s) { var p = ((t + s.o) % s.per) / s.per; if (p > .3) return; var sz = p < .1 || p > .2 ? 1 : 2, sy2 = Math.round(s.y - cy + CAMEND + 25);
      rect(x, P.foam, s.x - sz, sy2, sz * 2 + 1, 1); rect(x, P.foam, s.x, sy2 - sz, 1, sz * 2 + 1); });
  }
  function drawCounter(x, t, cy) { // the luck returns transformed: it rises as bubbles and re-forms inside the sea-sky
    if (t < T.cnt0) return; var gx = CX, gy = CHB_END - 34 - cy, base = -12 - cy;
    for (var i = 0; i < 48; i++) { var j = Math.floor(i / 6), D = DIGITS[j], st = T.cnt0 + i * 18, p = seg(t, st, st + 650); if (p <= 0 || p >= 1) continue;
      var tx = D.x + D.c.width / 2 + (i % 3 - 1) * 2, ty = base - D.c.height / 2, px = gx + (tx - gx) * eo(p) + 3 * Math.sin(p * 10 + i), py = gy + (ty - gy) * p;
      rect(x, P.t4, Math.round(px), Math.round(py), 2, 2); rect(x, P.foam, Math.round(px), Math.round(py), 1, 1); }
    var mega = t >= T.mega ? t - T.mega : -1, megaDy = mega >= 0 && mega < 330 ? [-3, -5, -5, -4, -2, 0, 1, 1, 0, 0][Math.floor(mega / 33)] || 0 : 0;
    DIGITS.forEach(function (D, j) { if (t < D.at) return; var a = t - D.at, pop = a < 200 ? [-3, -4, -3, -1, 1, 0, 0][Math.floor(a / 33)] || 0 : 0;
      var bob = Math.round(Math.sin(t * 0.0028 + j * 0.8) * 1.2), y = base - D.c.height + pop + bob + megaDy;
      x.drawImage(D.c, D.x, y);
      if (a < 160) { var rr = 3 + Math.floor(a / 33) * 2, cx3 = D.x + (D.c.width >> 1), cy3 = y + (D.c.height >> 1); rect(x, P.foam, cx3 - rr, cy3, 2, 1); rect(x, P.foam, cx3 + rr - 1, cy3, 2, 1); rect(x, P.foam, cx3, cy3 - rr, 1, 2); rect(x, P.foam, cx3, cy3 + rr - 1, 1, 2); } });
    var la = DIGITS[7].at + 120; if (t > la) { var ly = base - DIGH - A.luck.height - 1 + (t - la < 100 ? -2 : 0) + megaDy; x.drawImage(A.luck, CX - (A.luck.width >> 1), ly); }
    if (mega >= 0 && mega < 400) { var rw = 20 + mega * 0.45; x.save(); x.globalAlpha = 1 - mega / 400; rect(x, P.foam, Math.round(CX - rw), base - 6, 3, 1); rect(x, P.foam, Math.round(CX + rw - 3), base - 6, 3, 1); x.restore(); }
  }

  function drawImpact(x, t, which) { // 2 frames, two-tone, no white: navy ground, teal shapes, foam chest
    rect(x, P.navy, 0, 0, AW, AH); var cy = camY(t);
    if (which === 1) { for (var r = 0; r < AH; r++) rect(x, P.t0, CX - 46, r, 92, 1); x.drawImage(A.chestSil, CX - 40, Math.round(chestB(t) - 71 - cy)); }
    else { x.drawImage(A.ruinSil, 0, GY0 - CAMEND); x.drawImage(A.shipSil, SHIP.wx, SHIP.by - SHIP.h - CAMEND); rect(x, P.t1, 0, GROUND - CAMEND, AW, AH);
      x.drawImage(A.chestSil, CX - 44, CHB_END - 62 - CAMEND, 88, 62); }
  }

  window.PIECE = {
    dur: T.dur, init: init,
    draw: function (ctx, t, S) {
      var x = S.shot(K);
      if (t < T.burst) { drawLead(x, t); S.present(ctx, K); return; }
      if (t < T.burst + 66) { drawImpact(x, t, 1); S.present(ctx, K); return; }
      if (t >= T.fallEnd && t < T.fallEnd + 66) { drawImpact(x, t, 2); S.present(ctx, K); return; }
      var cy = camY(t) + shake(t);
      drawWorld(x, t, cy);
      drawRays(x, t, cy);
      drawLetters(x, t, cy);
      drawLetterDust(x, t, cy);
      drawDust(x, t, cy);
      drawDrops(x, t, cy);
      drawWater(x, t, cy);
      drawWaterLife(x, t, cy);
      drawThroat(x, t, cy);
      drawSurface(x, t, cy);
      drawSplash(x, t, cy);
      drawChest(x, t, cy);
      var ll = letterLand(7) + 34; if (t >= ll && t < ll + 66) { x.fillStyle = 'rgba(11,16,38,0.55)'; x.fillRect(0, 0, AW, AH); drawLetters(x, t, cy); drawChest(x, t, cy); } // the word LANDS: a 2-frame dim behind it
      drawCounter(x, t, cy);
      drawShards(x, t);
      S.present(ctx, K);
    }
  };
})();
