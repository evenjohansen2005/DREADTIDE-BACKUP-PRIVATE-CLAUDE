/* BUTTON TOURNAMENT, family OBJECT (brief 025, seat toy-maker, 2026-12-14). One offer: AUTO FISH (the rod fishes by itself, also while away), R$ 149, one time.
   The offer is never a card: it is a THING in the fishing scene that already works, with the price on a small rainbow plate.
   Seven takes, seven sizes and places: 1 REEL bolted to the pier end (small), 2 CRATE beside you that fishes by itself (small-medium),
   3 ROD IN THE STONE on a rock in the sea (medium), 4 FISH MACHINE (a third of the screen), 5 AUTO SHIP (whole screen), 6 FLOAT (tiny, in the water),
   7 NIGHT JAR (medium, sells "while away").
   Every frame is a pure function of (t, S): strips/strip.js seeks exact moments with LAB.freeze(t) + LAB.set({...}).
   Art is drawn in buffer units b (1 b = 2 screen px; figures k=2 so 1 art px = 4 screen px); text in Jersey 25 in screen px, never under 22 px.
   Knobs: K. Placeholder economy: hand 12 fish/min, AUTO 40 fish/min (K.hand, K.auto). */
(function () {
  'use strict';
  var K = { price: 149, hand: 12, auto: 40, awayH: 8, start: 128, thank: 2.2, flight: 0.6 };
  var m = null, cv = null, ME = null, frozen = null, t0 = 0, OFF = { x: 0, y: 0 };
  var S = { take: 0, takeAt: 0, hoverAt: null, buyAt: null }, MS = { x: -99, y: -99 };
  var OUT = '#140C1C';
  var RB = ['#FF4A5A', '#FF9A2A', '#FFE14A', '#5BE36A', '#3AC8FF', '#5A6BFF', '#C25AFF'];
  var RBL = ['#FFB8C0', '#FFD6A8', '#FFF4B0', '#C4F7C8', '#B8ECFF', '#C8CEFF', '#ECC8FF'];
  var GOLD = ['#5A3A06', '#A8700E', '#E8B02A', '#FFD85A', '#FFF2B0'];
  var FC = [['#FF8A3A', '#FFD08A'], ['#3AB8FF', '#C4F0FF'], ['#FF5A9A', '#FFC8DC'], ['#7AE05A', '#DCFFC0'], ['#FFC83A', '#FFF0B0'], ['#B07AFF', '#E8D4FF']];
  var HX = 70, HY = 138, TIP = [109, 100], HB = [122, 150], CNT = [34, 20], BUCKET = [31, 128], WATER = 150;
  var Z = { s: 1, ax: 0, ay: 0 }, WL = 150, Z0 = { s: 1, ax: 0, ay: 0 };
  var PER = function () { return 60 / K.auto; };
  var PRICE = 'R$ ' + K.price + ' Robux';

  // ---------- kit
  function now() { return frozen != null ? frozen : (performance.now() - t0) / 1000; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = cl(u, 0, 1); return 1 - (1 - u) * (1 - u); }
  function hash(n) { var s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }
  function md(a, b) { return ((a % b) + b) % b; }
  function B() { var k = 2 * Z.s; m.setTransform(k, 0, 0, k, 2 * (Z.ax - Z.s * Z.ax + Math.round(OFF.x)), 2 * (Z.ay - Z.s * Z.ay + Math.round(OFF.y))); }
  // a take may draw its object zoomed (Z.s = 2: the object's pixels are the hero's 4 screen px) around an anchor; WL = the water line in the object's own units
  function setZ(z) { Z = z || Z0; WL = Z.ay + (WATER - Z.ay) / Z.s; B(); }
  function zmap(z, p) { z = z || Z0; return [z.ax + z.s * (p[0] - z.ax), z.ay + z.s * (p[1] - z.ay)]; }
  function inv(p) { return [Z.ax + (p[0] - Math.round(OFF.x) - Z.ax) / Z.s, Z.ay + (p[1] - Math.round(OFF.y) - Z.ay) / Z.s]; }
  function txtW(s, bx, by, sz, col, ol, al) { var z = Z; Z = Z0; txt(s, bx, by, sz, col, ol, al); Z = z; B(); }
  function r(x, y, w, h, c) { if (w <= 0 || h <= 0) return; m.fillStyle = c; m.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function ln(x0, y0, x1, y1, c, w) { w = w || 1; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0, o = Math.floor(w / 2); for (var i = 0; i <= n; i++) { var u = n ? i / n : 0; r(Math.round(x0 + (x1 - x0) * u) - o, Math.round(y0 + (y1 - y0) * u) - o, w, w, c); } }
  function disc(cx, cy, R, c) { for (var dy = -R; dy <= R; dy++) { var hw = Math.floor(Math.sqrt(R * R - dy * dy) + 0.3); r(cx - hw, cy + dy, 2 * hw + 1, 1, c); } }
  function ringP(cx, cy, R, c, w) { var n = Math.max(24, Math.round(R * 6)); for (var k = 0; k < n; k++) { var a = k / n * 6.2832; r(Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), w || 1, w || 1, c); } }
  function dith(x, y, w, h, c, ph) { m.fillStyle = c; for (var j = 0; j < h; j++) for (var i = (j + (ph || 0)) & 1; i < w; i += 2) m.fillRect(x + i, y + j, 1, 1); }
  function fnt(sz) { return sz + 'px "Jersey 25", monospace'; }
  function fitSz(s, sz, maxW) { m.font = fnt(sz); while (sz > 22 && m.measureText(s).width > maxW) { sz -= 1; m.font = fnt(sz); } return sz; }
  // text in SCREEN px, but positions given in buffer units (bx, by) so they follow OFF
  function txt(s, bx, by, sz, col, ol, al) {
    var wp = zmap(Z, [bx, by]); sz = Math.round(sz * Z.s); m.setTransform(1, 0, 0, 1, 0, 0); m.font = fnt(sz); m.textAlign = al || 'center'; m.textBaseline = 'middle';
    var x = Math.round((wp[0] + Math.round(OFF.x)) * 2), y = Math.round((wp[1] + Math.round(OFF.y)) * 2);
    if (ol) { var d = sz >= 40 ? 4 : sz >= 30 ? 3 : 2; m.fillStyle = ol; for (var dx = -d; dx <= d; dx += d) for (var dy = -d; dy <= 2 * d; dy += d) m.fillText(s, x + dx, y + dy); }
    m.fillStyle = col; m.fillText(s, x, y); B();
  }
  function spr(rows, map, x, y, flip) {
    x = Math.round(x); y = Math.round(y); var wd = rows[0].length;
    for (var j = 0; j < rows.length; j++) for (var i = 0; i < wd; i++) { var ch = rows[j][flip ? wd - 1 - i : i]; if (ch !== '.' && map[ch]) r(x + i, y + j, 1, 1, map[ch]); }
  }
  var FISH = ['..oooo...', '.obbbbo.o', 'obebbbboo', 'obllllbbo', '.ollllo.o', '..oooo...'];
  function fish(x, y, ci, flip) { var c = FC[md(ci, FC.length)]; spr(FISH, { o: OUT, b: c[0], l: c[1], e: '#FFFFFF' }, x - 4, y - 3, flip); }
  var COIN = ['.oooo.', 'oyyyyo', 'oywyyo', 'oyyydo', 'oyyddo', '.oooo.'];
  function coin(x, y) { spr(COIN, { o: OUT, y: GOLD[3], w: '#FFFFFF', d: GOLD[1] }, x - 3, y - 3); }
  function spark(x, y, s, c) { x = Math.round(x); y = Math.round(y); r(x - s, y, 2 * s + 1, 1, c); r(x, y - s, 1, 2 * s + 1, c); r(x, y, 1, 1, '#FFFFFF'); }
  function splash(x, y, u) { for (var i = 0; i < 6; i++) { var dx = (i - 2.5) * (3 + 9 * u), dy = -(4 * u * (1 - u)) * (8 + 8 * hash(i * 3.3)); r(x + dx, y + dy - 1, i % 2 ? 1 : 2, i % 2 ? 1 : 2, '#E8FCFF'); } }
  function arc(u, x0, y0, x1, y1, h) { return [lerp(x0, x1, u), lerp(y0, y1, u) - h * 4 * u * (1 - u)]; }

  // ---------- state helpers
  function hov(t) { return S.hoverAt == null ? 0 : cl((t - S.hoverAt) / 0.2, 0, 1); }
  function hT(t) { return S.hoverAt == null ? -1 : t - S.hoverAt; }
  function bT(t) { return S.buyAt == null ? -1 : t - S.buyAt; }
  function owned() { return S.buyAt != null; }
  function handCount(t) { return Math.max(0, Math.floor((t - 4.7) / 5) + 1); }
  // auto catches: events every PER s from offset off; a fish flies for K.flight s. Before buying they go to the object's own store (demo),
  // from 1 s after buying they fly to YOUR counter.
  function catches(t, off, from, to, h, seed) {
    var per = PER(), n = Math.floor((t - off) / per);
    for (var k = n - 1; k <= n; k++) {
      var te = k * per + off, u = (t - te) / K.flight; if (u < 0 || u > 1) continue;
      var own = S.buyAt != null && te >= S.buyAt + 1.0, cn = inv(CNT), d = own ? cn : to, p = arc(eo(u), from[0], from[1], d[0], d[1], own ? h + 40 : h);
      if (from[1] >= WL - 2 && u < 0.3) splash(from[0], WL, u / 0.3);
      fish(p[0], p[1], k + (seed || 0), d[0] > from[0]);
      if (own && u > 0.85) spark(cn[0], cn[1], 4, '#FFFFFF');
    }
  }
  function demoCount(t, off, cap) {
    var per = PER(), a = Math.ceil((S.takeAt - 60 - off) / per), b = Math.floor((t - K.flight - off) / per);
    if (S.buyAt != null) b = Math.min(b, Math.ceil((S.buyAt + 1 - off) / per) - 1);
    return cl(b - a + 1, 0, cap);
  }
  function ownCount(t, off) { if (S.buyAt == null) return 0; var per = PER(), a = Math.ceil((S.buyAt + 1 - off) / per), b = Math.floor((t - K.flight - off) / per); return Math.max(0, b - a + 1); }

  // ---------- the price plate: small, dark, rainbow edges and one slow rainbow shine; turns into a gold YOURS! plate on the buy
  function plate(px, py, pw, ph, t, label, lift) {
    var bt = bT(t), sc = 1, gold = false; py -= Math.round(lift || 0);
    if (bt >= 0) { if (bt < 0.12) sc = 1 - bt / 0.12; else { gold = true; sc = bt < 0.24 ? (bt - 0.12) / 0.12 : 1; } }
    var big = gold && bt > 0.24 && bt < 0.4 ? 2 : 0, h = Math.max(2, Math.round(ph * sc)) + 2 * big, y = py + Math.round((ph - h) / 2), x = px - big, w = pw + 2 * big;
    r(x - 1, y - 1, w + 2, h + 2, OUT);
    if (!gold) {
      r(x, y, w, h, '#1E1838'); r(x, y + 2, w, 1, '#2E2856');
      var seg = w / 7; for (var i = 0; i < 7; i++) { r(x + Math.round(i * seg), y, Math.ceil(seg), 2, RB[i]); r(x + Math.round(i * seg), y + h - 2, Math.ceil(seg), 2, RB[6 - i]); }
      var s = md(t * 0.45, 1.8) * (w + 40) - 20;                    // one slow shine every 4 s
      for (var yy = 2; yy < h - 2; yy++) for (var k = 0; k < 7; k++) { var xx = Math.round(s + k - yy * 0.6); if (xx >= 0 && xx < w) r(x + xx, y + yy, 1, 1, RBL[k]); }
      if (sc > 0.9) {
        if (label) { txt(label, x + w / 2, y + h * 0.3, 22, '#F4ECFF', OUT); txt(PRICE, x + w / 2, y + h * 0.7, fitSz(PRICE, 26, w * 2 - 10), '#FFFFFF', OUT); }
        else txt(PRICE, x + w / 2, y + h / 2, fitSz(PRICE, 28, w * 2 - 10), '#FFFFFF', OUT);
      }
    } else {
      r(x, y, w, h, GOLD[2]); r(x, y, w, 2, GOLD[4]); r(x, y + 2, w, 1, GOLD[3]); r(x, y + h - 2, w, 2, GOLD[1]);
      if (sc > 0.9) txt('YOURS!', x + w / 2, y + h / 2, 30, '#3A2204');
    }
  }
  // the short thank-you: gold rings, coins and sparks burst from the object, THANK YOU! lands big and settles, the hero cheers
  function thank(t, c) {
    var bt = bT(t); if (bt < 0 || bt > K.thank) return; var cx = c[0], cy = c[1];
    if (bt < 0.06) { disc(cx, cy, 10, '#FFFFFF'); }
    for (var q = 0; q < 3; q++) { var u = (bt - q * 0.12) / 0.6; if (u > 0 && u < 1) ringP(cx, cy, 8 + eo(u) * 70, q === 1 ? '#FFFFFF' : GOLD[3], u < 0.5 ? 2 : 1); }
    for (var i = 0; i < 22; i++) {
      var a = hash(i * 1.7) * 6.2832, sp = 50 + 90 * hash(i * 2.9), s = bt, x = cx + Math.cos(a) * sp * s, y = cy + Math.sin(a) * sp * s - 60 * s + 120 * s * s;
      if (s > 1.6) continue; if (i % 3 === 0) coin(x, y); else spark(x, y, s < 0.2 ? 3 : 2, i % 3 === 1 ? GOLD[3] : '#FFFFFF');
    }
    if (bt > 0.15) { var sz = bt < 0.22 ? 64 : bt < 0.3 ? 54 : 48; txt('THANK YOU!', cx, Math.max(30, cy - 58), sz, GOLD[3], OUT); }
  }

  // ---------- the scene mock: sunset sky, sea in cut-away, pier, the hero fishing by hand, catch counter, the dock bar
  var SK = ['#2A1F4E', '#3E2760', '#5E3168', '#8A3C6C', '#B84E68', '#DE6A5E', '#F28C56', '#F8B060'];
  function cloud(x, y, w) { r(x, y, w, 4, '#F6B8A0'); r(x + 4, y - 3, w - 10, 3, '#FFD0B0'); r(x + 2, y + 4, w - 4, 2, '#C87878'); }
  function scene(t) {
    for (var i = 0; i < SK.length; i++) r(0, i * 19, 640, 19, SK[i]);
    disc(470, 132, 20, '#FFC870'); disc(470, 132, 15, '#FFE8A8'); disc(470, 132, 10, '#FFF8E0');
    for (var k = 0; k < 4; k++) cloud(md(k * 190 + t * 3, 760) - 70, 18 + (k * 23) % 60, 40 + (k % 2) * 20);
    // far islands
    for (var x = 300; x < 420; x++) { var hh = Math.round(8 + 6 * Math.sin((x - 300) / 18) + 3 * Math.sin(x / 5)); r(x, WATER - hh, 1, hh, '#6A3A62'); }
    for (x = 560; x < 640; x++) { hh = Math.round(5 + 4 * Math.sin((x - 560) / 12)); r(x, WATER - hh, 1, hh, '#7A4268'); }
    // sea, cut-away
    var SEA = [['#56DCE8', 150, 153], ['#30BCD6', 153, 186], ['#229CC4', 186, 222], ['#1A80AC', 222, 258], ['#146494', 258, 290], ['#0F4E7C', 290, 306]];
    SEA.forEach(function (s) { r(0, s[1], 640, s[2] - s[1], s[0]); });
    for (k = 0; k < 40; k++) { var wx = md(k * 53 + t * (k % 2 ? 6 : -4), 660) - 10; r(wx, WATER + 1 + (k % 3), 6 + k % 5, 1, '#C8F6FF'); }
    for (k = 0; k < 12; k++) { var sx = 470 + Math.round(Math.sin(t * 2 + k) * 6) - 8 + (k % 3) * 5; r(sx, WATER + 3 + k * 2, 8 - (k % 3) * 2, 1, '#FFF0C0'); }
    // light shafts
    for (k = 0; k < 4; k++) { var lx = 120 + k * 140 + Math.round(Math.sin(t * 0.4 + k) * 10); for (var y = 154; y < 290; y += 2) r(lx + (y - 154) * 0.35, y, 6, 1, '#48C8E0'); }
    // background fish
    for (k = 0; k < 7; k++) { var fx = md(k * 97 + t * (10 + k * 3) * (k % 2 ? 1 : -1), 700) - 30, fy = 200 + (k * 29) % 80; r(fx, fy, 8, 3, '#1A6E96'); r(fx + (k % 2 ? -3 : 8), fy, 3, 3, '#1A6E96'); }
    // seabed + weed
    r(0, 298, 640, 24, '#C8A86A'); r(0, 298, 640, 2, '#E8CC8A'); for (k = 0; k < 64; k++) r(k * 10 + (k * 7) % 5, 304 + (k * 3) % 12, 2, 1, '#A88850');
    for (k = 0; k < 14; k++) { var bx = 16 + k * 46 + (k * 13) % 20, ht = 18 + (k * 11) % 26; for (y = 0; y < ht; y++) r(bx + Math.round(Math.sin(t * 1.5 + y * 0.25 + k) * (y / 10)), 298 - y, 2, 1, y % 6 < 3 ? '#2E9A5A' : '#48B86A'); }
  }
  function pier() {
    [8, 68, 128, 188, 240].forEach(function (px) { r(px, 146, 8, 4, '#4A2C16'); r(px, WATER, 8, 150, '#2E5A6A'); r(px + 1, WATER, 2, 150, '#3E7080'); r(px, 146, 1, 154, OUT); r(px + 7, 146, 1, 154, OUT); });
    r(0, 137, 250, 1, OUT); r(0, 138, 250, 3, '#B07A44'); r(0, 141, 250, 5, '#7A4A26'); r(0, 146, 250, 1, OUT); r(249, 137, 1, 10, OUT);
    for (var x = 0; x < 250; x += 14) r(x, 138, 1, 8, '#5A341A');
  }
  function bucket(n) {
    var x = BUCKET[0] - 9, y = BUCKET[1] - 2;
    for (var i = 0; i < Math.min(n, 4); i++) fish(x + 4 + i * 3, y - 1 - (i % 2) * 2, i * 2 + 1, i % 2);
    r(x - 1, y - 1, 20, 13, OUT); r(x, y, 18, 11, '#9A6232'); r(x, y + 3, 18, 1, '#5A341A'); r(x, y + 8, 18, 1, '#5A341A'); r(x, y, 18, 1, '#C8884A');
  }
  function heroAnim(t) { var tk = TAKES[S.take], bt = bT(t); if (bt >= 0 && bt < K.thank) return 'cheer'; if (tk.sleep && hov(t) > 0) return 'sleep'; return 'fish'; }
  function hero(t) {
    var an = heroAnim(t);
    PEOPLE.draw(m, ME, HX, HY, { size: 'small', anim: an, tick: Math.floor(t * 5), k: 2 });
    if (an !== 'fish') return;
    var p = md(t, 5), bob = Math.round(Math.sin(t * 3)), bite = p > 3.6 && p < 4.0, by = WATER - 1 + (bite ? 3 : bob);
    if (p < 4.0) {
      ln(TIP[0], TIP[1], HB[0], by - 3, '#F0F0F0');
      r(HB[0] - 1, by - 3, 3, 2, '#FF3A3A'); r(HB[0] - 1, by - 1, 3, 2, '#FFFFFF'); ln(HB[0], by + 1, HB[0], 182, '#A8E4F0'); r(HB[0] - 1, 182, 1, 2, '#E0E0E0'); r(HB[0], 184, 2, 1, '#E0E0E0');
      if (p > 2.0) { var u = cl((p - 2) / 1.6, 0, 1); fish(HB[0] + 4 + Math.round(36 * (1 - u)), 184 + Math.round(Math.sin(t * 6)), 0, false); }
      if (bite) { txt('!', HX + 2, HY - 66, 44, '#FFFFFF', OUT); splash(HB[0], WATER, (p - 3.6) / 0.4); }
    } else if (p < 4.7) {
      var v = (p - 4.0) / 0.7, q = arc(eo(v), HB[0], WATER, BUCKET[0], BUCKET[1] - 6, 46);
      ln(TIP[0], TIP[1], q[0], q[1], '#F0F0F0'); fish(q[0], q[1], 0, true); if (v < 0.3) splash(HB[0], WATER, v / 0.3);
    } else { var w = (p - 4.7) / 0.3, c = arc(w, TIP[0], TIP[1], HB[0], WATER - 2, 10); ln(TIP[0], TIP[1], c[0], c[1], '#F0F0F0'); r(c[0] - 1, c[1] - 1, 3, 3, '#FF3A3A'); }
  }
  function counter(t) {
    var tk = TAKES[S.take], n = K.start + handCount(t) + (tk.own ? tk.own(t) : ownCount(t, tk.off || 0));
    var bump = md(t - 4.7, 5) < 0.15 && t > 4.7 ? 1 : 0;
    r(7, 7, 110, 28, OUT); r(8, 8, 108, 26, '#151B38'); r(8, 8, 108, 2, '#2A3466');
    setZ({ s: 2, ax: 21, ay: 21 }); fish(21, 21, 0, false); setZ(null);
    txt(String(n), 34, 21 - bump, 36 + bump * 6, '#FFFFFF', OUT, 'left');
  }
  function dockBar() {
    r(0, 322, 640, 38, '#3A2414'); r(0, 322, 640, 2, '#7A5030'); r(0, 324, 640, 1, OUT);
    function slot(x, w, a, b, gold) {
      r(x - 1, 327, w + 2, 30, OUT); r(x, 328, w, 28, gold ? GOLD[2] : '#151B38'); r(x, 328, w, 2, gold ? GOLD[4] : '#2A3466'); r(x, 354, w, 2, gold ? GOLD[1] : '#0B0F22');
      if (b) { txt(a, x + w / 2, 337, 24, gold ? '#3A2204' : '#FFFFFF'); txt(b, x + w / 2, 349, 22, gold ? '#5A3A06' : '#9AA4D0'); } else txt(a, x + w / 2, 342, 40, '#3A2204');
    }
    slot(10, 70, 'BAG', 'FISH'); slot(88, 70, 'LOG', '9 / 49'); slot(220, 200, 'CAST', null, true); slot(444, 96, 'BAMBOO', 'ROD'); slot(548, 84, 'BAIT', 'NONE');
  }

  // ---------- the seven takes
  var TAKES = [];

  // 1 REEL: a brass self-turning reel bolted to the end of YOUR pier. Near: you doze off, it keeps reeling.
  TAKES.push({ name: 'REEL', size: 'small-medium, bolted to your pier', z: { s: 2, ax: 212, ay: 138 }, off: 0.2, sleep: true, center: [218, 112],
    hot: function () { return [[176, 92, 126, 96]]; },
    draw: function (t) {
      var hv = hov(t), per = PER(), n = Math.floor((t - 0.2) / per), p = md(t - 0.2, per), cx = 218, cy = 112, R = 13, gold = owned() && bT(t) > 0.2;
      var tip = [282, 84 + (p < 0.3 ? 5 : 0)];
      ln(cx, cy, tip[0], tip[1], OUT, 3); ln(cx, cy, tip[0], tip[1], '#C08A30', 1);
      ln(tip[0], tip[1], 290, WL, '#F0F8FF'); ln(290, WL, 290, 186, '#A8E4F0'); r(289, 186, 1, 2, '#E0E0E0'); r(290, 188, 2, 1, '#E0E0E0');
      r(211, 120, 14, 19, OUT); r(212, 121, 12, 17, '#7A5418'); r(213, 121, 3, 17, '#C08A30'); r(214, 132, 2, 2, '#FFE0A0'); r(220, 132, 2, 2, '#FFE0A0');
      disc(cx, cy, R + 1, OUT); disc(cx, cy, R, gold ? GOLD[2] : '#B07A22'); disc(cx, cy, R - 3, '#4A300C');
      var rot = t * 2.2 + 6 * (n + eo(cl(p / 0.5, 0, 1)));
      for (var i = 0; i < 5; i++) { var a = rot + i * 1.2566; ln(cx, cy, cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3), '#F0C860'); }
      disc(cx, cy, 3, '#FFE9A0'); r(cx - 1, cy - 1, 1, 1, '#FFFFFF');
      var ka = rot * 0.5; ln(cx, cy, cx + Math.cos(ka) * (R + 4), cy + Math.sin(ka) * (R + 4), OUT, 2); disc(Math.round(cx + Math.cos(ka) * (R + 5)), Math.round(cy + Math.sin(ka) * (R + 5)), 2, '#E84A3A');
      var gs = gold ? 0 : t * (2 + 4 * hv); for (var j = 0; j < 7; j++) { var b = gs + j * 0.16; if (!gold) r(Math.round(cx + Math.cos(b) * (R - 1)) - 1, Math.round(cy + Math.sin(b) * (R - 1)) - 1, 2, 2, RB[j]); }
      if (hv > 0 && !gold) for (j = 0; j < 6; j++) { var sa = t * 3 + j; spark(cx + Math.cos(sa) * (R + 8 + j % 3 * 3), cy + Math.sin(sa) * (R + 8), 1, RBL[j]); }
      // basket of its own catch
      var hn = demoCount(t, 0.2, 9);
      for (i = 0; i < hn; i++) fish(192 + (i % 3) * 7 + (Math.floor(i / 3) % 2) * 3, 125 - Math.floor(i / 3) * 4, i + 2, i % 2);
      r(185, 126, 24, 12, OUT); r(186, 127, 22, 11, '#C89A5A'); for (i = 0; i < 22; i += 3) r(186 + i, 127, 1, 11, '#8A6232'); r(186, 131, 22, 1, '#8A6232');
      catches(t, 0.2, [290, WL], [197, 120], 44, 2);
      ln(196, 146, 196, 152, '#6A6A6A'); ln(266, 146, 266, 152, '#6A6A6A');
      plate(180, 152, 96, 30, t, 'AUTO REEL', hv * 2);
      if (hv > 0 && !owned()) txt('40 / MIN', cx + 8, cy - 22, 22, '#FFFFFF', OUT);
    } });

  // 2 CRATE: a crate beside you with a stubby rod; it fishes by itself and the heap grows. Near: the heap erupts, YOU 12 vs CRATE 40 a minute.
  TAKES.push({ name: 'CRATE', size: 'medium, beside you', z: { s: 2, ax: 218, ay: 138 }, off: 0.35, center: [218, 108],
    hot: function () { return [[180, 66, 112, 120]]; },
    draw: function (t) {
      var hv = hov(t), ht = hT(t), per = PER(), p = md(t - 0.35, per), wob = p < 0.08 ? 1 : p < 0.16 ? -1 : 0, x0 = 196 + wob;
      var tip = [278, 74 + (p < 0.25 ? 4 : 0)];
      ln(236, 104, tip[0], tip[1], OUT, 3); ln(236, 104, tip[0], tip[1], '#A86E34');
      ln(tip[0], tip[1], 286, WL, '#F0F8FF'); ln(286, WL, 286, 190, '#A8E4F0'); r(285, 190, 1, 2, '#E0E0E0'); r(286, 192, 2, 1, '#E0E0E0');
      var hn = demoCount(t, 0.35, 14);
      for (var i = 0; i < hn; i++) { var row = Math.floor(i / 4); fish(x0 + 7 + (i % 4) * 10 + (row % 2) * 4, 100 - row * 4, i + 1, i % 2); }
      r(x0 - 1, 101, 46, 38, OUT); var PL = ['#A86E34', '#8A5A2A', '#A86E34'];
      for (i = 0; i < 3; i++) { r(x0, 102 + i * 12, 44, 11, PL[i]); r(x0, 102 + i * 12, 44, 1, '#C8884A'); r(x0, 113 + i * 12, 44, 1, '#5A3416'); }
      r(x0, 102, 4, 36, '#6A4220'); r(x0 + 40, 102, 4, 36, '#6A4220'); r(x0 + 1, 104, 2, 2, '#D8D8D8'); r(x0 + 41, 104, 2, 2, '#D8D8D8');
      txt('AUTO', x0 + 22, 121, 28, '#4A2810');
      if (hv > 0 && !owned()) {
        var u = md(ht, 1.2) / 1.2;
        for (i = 0; i < 7; i++) { var q = arc(u, x0 + 22, 100, x0 + 22 + (i - 3) * 14, 104, 40 + 10 * hash(i)); fish(q[0], q[1], i + 3, i % 2); }
        txtW('YOU 12 / MIN', HX + 4, HY - 74, 26, '#C8D0F0', OUT); txt('40 / MIN', 266, 96, 22, '#FFFFFF', OUT);
      }
      catches(t, 0.35, [286, WL], [x0 + 22, 96], 40, 1);
      ln(198, 146, 200, 152, '#E8D8B0'); ln(270, 146, 268, 152, '#E8D8B0');
      plate(184, 152, 92, 30, t, 'AUTO CRATE', hv * 2);
    } });

  // 3 ROD IN THE STONE: a glowing rod stuck in a rock out at sea, rainbow light leaking from the cracks, pulling fish by itself. Near: it rattles, wants out.
  var CRACKS = null;
  function mkCracks() { CRACKS = []; var seeds = [[384, 120], [396, 122], [372, 128]]; seeds.forEach(function (s, si) { var x = s[0], y = s[1]; for (var i = 0; i < 28; i++) { CRACKS.push([x, y, i + si * 9]); y += 1; x += hash(i * 3.1 + si * 7) < 0.4 ? -1 : hash(i * 5.3 + si) < 0.5 ? 1 : 0; if (y > 149) break; } }); }
  function rockW(y) { if (y < 150) return Math.round(6 + (y - 112) * 1.25 + 3 * Math.sin(y * 0.7)); return Math.round(54 + (y - 150) * 0.35 + 2 * Math.sin(y * 0.3)); }
  TAKES.push({ name: 'STONE ROD', size: 'medium, out at sea', off: 0.5, center: [400, 96],
    hot: function () { return [[330, 8, 136, 176]]; },
    draw: function (t) {
      var hv = hov(t), ht = hT(t), per = PER(), p = md(t - 0.5, per), gold = owned() && bT(t) > 0.2, cx = 390;
      // pillar of light above the stone
      var dens = 0.55 - 0.25 * hv;
      for (var c = 0; c < 22; c += 2) { if (hash(c * 1.3 + Math.floor(t * 6)) < dens) continue; var col = gold ? GOLD[4] : RBL[(c / 2) % 7]; for (var y = 14 + (c * 7) % 12; y < 112; y += 3) r(cx - 11 + c, y + (Math.floor(t * 20) % 3), 1, 1, col); }
      // the rock
      for (y = 112; y < 298; y++) { var w = rockW(y), under = y >= WL; r(cx - w - 1, y, 2 * w + 2, 1, OUT); r(cx - w, y, 2 * w, 1, under ? '#2A5A70' : '#6A6A82'); r(cx - w, y, 3, 1, under ? '#3A6A80' : '#9A9AB2'); r(cx + w - 4, y, 4, 1, under ? '#1E4A60' : '#4A4A60'); }
      r(cx - 6, 111, 12, 1, OUT);
      if (!CRACKS) mkCracks();
      CRACKS.forEach(function (q, i) { var cc = gold ? GOLD[3] : RB[md(q[2] - Math.floor(t * 10), 7)]; r(q[0], q[1], 1, 1, cc); if (hv > 0 && i % 2 === 0) r(q[0] + 1, q[1], 1, 1, gold ? GOLD[4] : RBL[md(q[2] - Math.floor(t * 10), 7)]); });
      // pile of its catch on the shoulder
      var hn = demoCount(t, 0.5, 6); for (var i = 0; i < hn; i++) fish(370 + (i % 3) * 6 - Math.floor(i / 3) * 2, 132 - Math.floor(i / 3) * 4 + (i % 3) * 2, i + 4, true);
      // the rod: a brass grip in the stone, a glowing shaft
      var jx = hv > 0 && !owned() ? (Math.floor(t * 20) % 2 ? 1 : -1) : 0, base = [cx + jx, 114], tip = [cx + 30 + jx, 56 + (p < 0.3 ? 6 : 0)];
      r(base[0] - 2, 106, 5, 10, OUT); r(base[0] - 1, 107, 3, 8, gold ? GOLD[2] : '#C08A30'); r(base[0] - 1, 109, 3, 1, '#5A3A10'); r(base[0] - 1, 112, 3, 1, '#5A3A10');
      ln(base[0], 106, tip[0], tip[1], OUT, 4); ln(base[0], 106, tip[0], tip[1], gold ? GOLD[3] : '#E8C878', 2); ln(base[0], 106, tip[0], tip[1], gold ? GOLD[4] : '#FFF8E0', 1);
      for (i = 0; i < 4; i++) { var u = md(t * 0.8 + i / 4, 1); spark(lerp(base[0], tip[0], u), lerp(106, tip[1], u) - 3, 1, gold ? GOLD[4] : RBL[i * 2]); }
      ln(tip[0], tip[1], 446, WL, '#F0F8FF'); ln(446, WL, 446, 196, '#A8E4F0'); r(445, 196, 1, 2, '#E0E0E0'); r(446, 198, 2, 1, '#E0E0E0');
      if (hv > 0 && !owned()) { for (i = 0; i < 4; i++) { var a = ht * 2.2 + i * 1.57; fish(cx + Math.cos(a) * 66, 230 + Math.sin(a) * 26, i, Math.sin(a) > 0); } txt('!', HX + 2, HY - 66, 44, '#FFFFFF', OUT); }
      catches(t, 0.5, [446, WL], [372, 126], 70, 3);
      // stone tablet with the plate
      r(347, 139, 86, 42, OUT); r(348, 140, 84, 40, '#82829A'); r(348, 140, 84, 2, '#B0B0C8'); r(348, 178, 84, 2, '#56566E');
      txt('AUTO ROD', 390, 148, 24, '#2A2A3E');
      plate(353, 156, 74, 20, t, null, hv * 1);
    } });

  // 4 FISH MACHINE: a brass contraption on a raft takes a third of the screen: a wheel of cups scoops fish into a glass tank. Near: lights race, a Robux coin hovers over the slot.
  function gear(cx, cy, R, a, c) { disc(cx, cy, R - 2, c); for (var i = 0; i < 8; i++) { var b = a + i * 0.785; r(Math.round(cx + Math.cos(b) * R) - 1, Math.round(cy + Math.sin(b) * R) - 1, 3, 3, c); } disc(cx, cy, 2, OUT); }
  TAKES.push({ name: 'MACHINE', size: 'a third of the screen', off: 0.6, center: [496, 90],
    hot: function () { return [[420, 8, 220, 152]]; },
    draw: function (t) {
      var hv = hov(t), ht = hT(t), bt = bT(t), gold = owned() && bt > 0.3, sh = bt > 0.25 && bt < 0.7 ? (Math.floor(bt * 40) % 2 ? 2 : -2) * (1 - (bt - 0.25) / 0.45) : 0;
      OFF.x = Math.round(sh); B();
      var spd = 1 + hv;
      // raft and floats
      r(428, 152, 22, 14, OUT); r(429, 153, 20, 12, '#B84A3A'); r(600, 152, 22, 14, OUT); r(601, 153, 20, 12, '#B84A3A'); r(429, 157, 20, 2, '#F4E8D8'); r(601, 157, 20, 2, '#F4E8D8');
      r(423, 143, 216, 10, OUT); r(424, 144, 214, 8, '#8A5A2A'); r(424, 144, 214, 2, '#B07A44'); for (var x = 424; x < 638; x += 12) r(x, 144, 1, 8, '#5A341A');
      // smokestack + puffs
      for (var i = 0; i < 4; i++) { var u = md(t * 0.5 * spd + i / 4, 1), py = 18 - u * 26, pr = Math.round(2 + u * (5 + hv * 3)); if (py > -6) dith(Math.round(546 + u * 10 - pr), Math.round(py - pr), pr * 2, pr * 2, u < 0.5 ? '#E8E0F0' : '#B8B0C8', i); }
      r(539, 18, 14, 20, OUT); r(540, 19, 12, 19, '#3A3448'); r(538, 18, 16, 3, '#5A5468');
      // body
      r(431, 61, 132, 84, OUT); r(432, 62, 130, 82, '#A8741E'); r(432, 62, 130, 3, '#D49A30'); r(432, 140, 130, 4, '#6A4410');
      for (x = 436; x < 560; x += 10) { r(x, 65, 2, 2, '#FFE0A0'); r(x, 137, 2, 2, '#FFE0A0'); }
      gear(446, 78, 8, t * 2 * spd, '#7A5418'); gear(456, 128, 6, -t * 2.6 * spd, '#7A5418');
      // marquee with chasing bulbs
      r(437, 33, 120, 29, OUT); r(438, 34, 118, 27, gold ? GOLD[2] : '#2A1A3A');
      var bi = 0; for (x = 440; x < 554; x += 6, bi++) { var on = md(bi + Math.floor(t * 6 * spd), 3) === 0; r(x, 35, 3, 3, on ? '#FFF6C8' : '#6A5A3A'); r(x, 56, 3, 3, md(bi - Math.floor(t * 6 * spd), 3) === 0 ? '#FFF6C8' : '#6A5A3A'); }
      txt(gold ? 'YOURS!' : 'AUTO', 497, 47, 34, gold ? '#3A2204' : '#FFFFFF', gold ? null : OUT);
      // tank
      var tx = 472, ty = 98; disc(tx, ty, 24, OUT); disc(tx, ty, 22, '#C08A30'); disc(tx, ty, 19, '#164A68');
      var hn = 3 + demoCount(t, 0.6, 9); for (i = 0; i < hn; i++) { var fa = t * (0.8 + (i % 3) * 0.3) + i * 1.9; fish(tx + Math.round(Math.cos(fa) * (8 + i % 3 * 3)), ty + 4 + Math.round(Math.sin(fa * 1.3) * 7) - (i % 4), i, Math.sin(fa) > 0); }
      for (i = 0; i < 5; i++) { var bu = md(t * 0.7 + i * 0.21, 1); r(tx - 10 + i * 5, Math.round(ty + 14 - bu * 30), 1, 1, '#BFEFFF'); }
      ringP(tx, ty, 19, '#2A6A8A'); r(tx - 13, ty - 12, 2, 6, '#BFEFFF'); r(tx - 11, ty - 15, 4, 2, '#BFEFFF');
      // dial
      disc(530, 78, 11, OUT); disc(530, 78, 10, '#F4ECD8'); for (i = 0; i < 7; i++) { var da = 3.4 + i * 0.47; r(Math.round(530 + Math.cos(da) * 8), Math.round(78 + Math.sin(da) * 8), 1, 1, '#5A4A3A'); }
      var na = 5.2 + 0.12 * Math.sin(t * 9) * (1 + hv); ln(530, 78, 530 + Math.cos(na) * 8, 78 + Math.sin(na) * 8, '#D83A3A'); r(529, 77, 2, 2, OUT);
      txt('40 / MIN', 600, 30, 30, '#FFFFFF', OUT); disc(530, 98, 3, '#6A4410');
      // coin slot (rainbow glow) and hovering coin
      r(515, 107, 30, 8, OUT); r(516, 108, 28, 6, '#1A1028'); for (i = 0; i < 24; i++) r(518 + i, 110, 1, 2, gold ? GOLD[3] : RB[md(i + Math.floor(t * 10), 7)]);
      if (!owned() && hv > 0) { var cy = 90 + Math.round(Math.sin(ht * 5) * 2); disc(530, cy, 7, OUT); disc(530, cy, 6, '#2A2244'); ringP(530, cy, 5, RB[md(Math.floor(t * 8), 7)]); txt('R$', 530, cy, 22, '#FFFFFF'); r(529, cy + 9, 3, 3, '#FFFFFF'); }
      if (bt >= 0 && bt < 0.3) { var cyy = lerp(78, 110, bt / 0.25); disc(530, Math.round(cyy), 6, '#FFFFFF'); }
      // funnel, pipe into the body
      r(561, 82, 26, 4, OUT); r(562, 83, 24, 2, '#C08A30'); for (i = 0; i < 8; i++) r(564 + i, 86 + i, 20 - 2 * i, 1, i === 7 ? OUT : '#8A5A1A');
      // wheel of cups
      var wx = 606, wy = 126, WR = 32, rot = t * 1.4 * spd;
      ringP(wx, wy, WR, OUT, 2); ringP(wx, wy, WR - 1, '#8A5A2A');
      for (i = 0; i < 6; i++) { var a = rot + i * 1.047, ex = Math.round(wx + Math.cos(a) * WR), ey = Math.round(wy + Math.sin(a) * WR); ln(wx, wy, ex, ey, '#6A4220', 2); r(ex - 3, ey - 2, 7, 5, OUT); r(ex - 2, ey - 1, 5, 3, '#C08A30'); if (ey < WL && Math.cos(a) > 0) fish(ex, ey - 4, i, false); }
      disc(wx, wy, 4, OUT); disc(wx, wy, 3, '#C08A30');
      catches(t, 0.6, [604, 94], [572, 82], 18, 4);
      plate(438, 121, 74, 20, t, null, 0);
      OFF.x = 0; B();
    } });

  // 5 AUTO SHIP: a whole-screen moment: a ship with a rainbow sail sails in, its net hauls fish by itself. The price is painted on the sail.
  function shipX(t) { return Math.round((1 - eo(cl((t - S.takeAt) / 1.6, 0, 1))) * 360); }
  var SAIL = ['#C8505A', '#D88A4A', '#D8C25A', '#6AB86A', '#4A9AC8', '#5A64C0', '#9A5AC0'];
  TAKES.push({ name: 'SHIP', size: 'whole screen moment', center: [440, 60], haul: 7.5, catchN: 5,
    own: function (t) { if (S.buyAt == null) return 0; var a = Math.ceil((S.buyAt + 1 - 1.4) / 7.5), b = Math.floor((t - 1.4 - 0.6) / 7.5); return Math.max(0, b - a + 1) * 5; },
    hot: function (t) { var o = shipX(t); return [[250 + o, 4, 370, 186]]; },
    draw: function (t) {
      var hv = hov(t), bt = bT(t), gold = owned() && bt > 0.2; OFF.x = shipX(t); B();
      var hp = md(t - 1.4, 7.5), k = Math.floor((t - 1.4) / 7.5);
      // gulls
      for (var i = 0; i < 3; i++) { var gx = 300 + md(i * 90 + t * 14, 300), gy = 20 + i * 9 + Math.round(Math.sin(t * 2 + i) * 3), fl = Math.floor(t * 6 + i) % 2; r(gx, gy, 2, 1, '#F4F4F4'); r(gx + 2, gy + fl, 1, 1, '#F4F4F4'); r(gx - 2, gy - fl, 2, 1, '#F4F4F4'); }
      // net, rope
      var rest = [226, 222], net, nf;
      if (hp < 1.4) { net = arc(eo(hp / 1.4), rest[0], rest[1], 306, 100, 30); nf = 5; } else if (hp < 1.8) { net = [306, 100]; nf = 5 - Math.floor((hp - 1.4) / 0.08); } else if (hp < 3.0) { net = arc((hp - 1.8) / 1.2, 306, 100, rest[0], rest[1], -10); nf = 0; } else { net = rest; nf = Math.min(5, Math.floor((hp - 3) / 0.8)); }
      ln(264, 126, net[0], net[1] - 10, '#D8C8A0');
      var nx = Math.round(net[0]), ny = Math.round(net[1]);
      for (i = 0; i < nf; i++) fish(nx - 10 + (i % 3) * 9, ny - 2 + Math.floor(i / 3) * 6 + Math.round(Math.sin(t * 8 + i)), i, i % 2);
      for (var yy = -10; yy <= 10; yy += 3) { var hw = Math.round(Math.sqrt(Math.max(0, 196 - yy * yy))); for (var xx = -hw; xx <= hw; xx += 3) r(nx + xx, ny + yy, 1, 1, '#E8E0C0'); }
      if (hp < 0.5) splash(rest[0], WL, hp / 0.5);
      // dump onto the deck heap (or to your counter once bought)
      if (hp >= 1.4 && hp < 2.4) for (i = 0; i < 5; i++) { var u = cl((hp - 1.4 - i * 0.08) / 0.6, 0, 1); if (u <= 0 || u >= 1) continue; var own = S.buyAt != null && (k * 7.5 + 1.4) >= S.buyAt + 1, d = own ? [CNT[0] - OFF.x, CNT[1]] : [330 + i * 8, 108], q = arc(eo(u), 306, 100, d[0], d[1], own ? 60 : 24); fish(q[0], q[1], i + k, own); }
      // hull
      for (var y = 112; y < 180; y++) {
        var xl = 258 + (y > WL ? (y - WL) * 1.3 : 0), xr = y < 124 ? 612 - (y - 112) * 0.6 : y < WL ? 605 - (y - 124) * 0.3 : 597 - (y - WL) * 2.4;
        var under = y >= WL, col = y < 117 ? '#C07A34' : under ? '#2E4A5E' : (y % 7 === 0 ? '#5A2E16' : '#7A4422');
        r(xl - 1, y, xr - xl + 2, 1, OUT); r(xl, y, xr - xl, 1, col);
      }
      r(258, 111, 354, 1, OUT);
      for (var x = 300; x < 580; x += 46) { disc(x, 133, 4, OUT); disc(x, 133, 3, gold ? GOLD[3] : '#FFE08A'); }
      // deck heap
      var hn = Math.min(18, (function () { var a = Math.ceil((S.takeAt - 60 - 1.4) / 7.5), b = Math.floor((t - 2.0 - 1.4) / 7.5); if (S.buyAt != null) b = Math.min(b, Math.ceil((S.buyAt + 1 - 1.4) / 7.5) - 1); return Math.max(0, b - a + 1) * 5; })());
      for (i = 0; i < hn; i++) fish(322 + (i % 6) * 8 + (Math.floor(i / 6) % 2) * 4, 108 - Math.floor(i / 6) * 4, i + 2, i % 2);
      // masts, fore sail
      ln(440, 8, 440, 112, OUT, 4); ln(440, 8, 440, 112, '#6A3A1E', 2); ln(330, 30, 330, 112, OUT, 4); ln(330, 30, 330, 112, '#6A3A1E', 2);
      for (y = 36; y < 104; y++) { var fw = Math.round((y - 36) * 0.55); r(330 - fw - 1, y, fw + 1, 1, OUT); r(330 - fw, y, fw, 1, '#F4E8C8'); }
      // main sail: seven bands, billowing; on hover it fills with wind
      var bill = 4 + 6 * hv;
      for (y = 14; y < 100; y++) {
        var band = Math.min(6, Math.floor((y - 14) / (86 / 7))), off = Math.round(Math.sin((y - 14) / 86 * Math.PI) * bill * (0.85 + 0.15 * Math.sin(t * 2.4)));
        var edge = (y - 14) % Math.round(86 / 7) === 0, c2 = gold ? (band % 2 ? GOLD[2] : GOLD[3]) : (edge ? RBL[band] : SAIL[band]);
        r(372 + off - 1, y, 136 + 2, 1, OUT); r(372 + off, y, 136, 1, c2);
      }
      ln(368, 13, 512, 13, OUT, 3); ln(368, 100, 512, 100, OUT, 2);
      var so = Math.round(Math.sin(0.5 * Math.PI) * bill * (0.85 + 0.15 * Math.sin(t * 2.4)));
      if (!gold) { r(391 + so, 27, 98, 64, OUT); r(392 + so, 28, 96, 62, '#1E1838'); r(392 + so, 28, 96, 2, '#2E2856');
        txt('AUTO', 440 + so, 41, 44, '#FFFFFF', OUT); txt('R$ ' + K.price, 440 + so, 62, 40, '#FFFFFF', OUT); txt('Robux', 440 + so, 80, 26, '#D8C8FF', OUT); }
      else txt('YOURS!', 440 + so, 57, 56, '#3A2204');
      // pennant
      for (i = 0; i < 7; i++) { var pw = 22 - i * 3 + Math.round(Math.sin(t * (6 + 6 * hv) + i) * 2); r(442, 2 + i, pw, 1, gold ? GOLD[3] : RB[i]); }
      if (hv > 0 && !owned()) txt('40 / MIN', 560, 92, 30, '#FFFFFF', OUT);
      OFF.x = 0; B();
    } });

  // 6 FLOAT: a tiny brass float with a rainbow lamp, out on the water next to your line; it bites by itself. Near: it hops and points to YOUR line.
  TAKES.push({ name: 'FLOAT', size: 'tiny, on the water', off: 0.5, center: [290, 120],
    hot: function () { return [[238, 90, 100, 70]]; },
    draw: function (t) {
      var hv = hov(t), ht = hT(t), gold = owned() && bT(t) > 0.2, hop = hv > 0 && !owned() ? Math.round(Math.sin(md(ht, 0.8) / 0.8 * Math.PI) * 10) : 0;
      var fy = WL - 2 + Math.round(Math.sin(t * 2.6) * 1.5) - hop, fx = 290;
      // raft basket behind
      var hn = demoCount(t, 0.5, 6); for (var i = 0; i < hn; i++) fish(312 + (i % 3) * 6, 145 - Math.floor(i / 3) * 3, i, i % 2);
      r(303, 146, 28, 5, OUT); r(304, 147, 26, 3, '#A8783A'); ln(296, fy + 2, 304, 148, '#E8D8B0');
      // chain and hook under
      if (hop < 4) { for (var y = WL + 2; y < 176; y += 3) r(fx, y, 1, 2, '#D8D0B0'); r(fx - 1, 176, 1, 2, '#E0E0E0'); r(fx, 178, 2, 1, '#E0E0E0'); fish(fx + 6 + Math.round(Math.sin(t * 4) * 2), 178, 2, false); }
      // the float
      disc(fx, fy, 6, OUT); disc(fx, fy, 5, gold ? GOLD[2] : '#C8902A'); r(fx - 5, fy, 11, 2, '#F4ECD8'); r(fx - 3, fy - 4, 2, 2, '#FFE8B0');
      ln(fx, fy - 6, fx, fy - 12, OUT, 2); var lc = gold ? GOLD[4] : RB[md(Math.floor(t * 8), 7)]; disc(fx, fy - 14, 2, lc);
      if (!gold) for (i = 0; i < 6; i++) { var a = t * 2 + i * 1.05; r(Math.round(fx + Math.cos(a) * 5), Math.round(fy - 14 + Math.sin(a) * 5), 1, 1, RBL[i]); }
      if (hop > 0) { var rr = md(ht, 0.8) / 0.8; ringP(fx, WL, Math.round(6 + rr * 14), '#E8FCFF'); }
      if (hv > 0 && !owned()) { for (i = 0; i < 9; i++) { var u = md(i / 9 + t * 0.6, 1), q = arc(u, fx, fy - 6, HB[0], WL - 6, 30); r(q[0], q[1], 2, 2, RBL[i % 7]); } txt('40 / MIN', 372, 112, 30, '#FFFFFF', OUT); }
      catches(t, 0.5, [fx, WL], [316, 142], 24, 5);
      ln(fx, fy - 16, fx, 125 - hop, '#6A4220', 1);
      plate(246, 96 - hop, 88, 28, t, 'AUTO FLOAT', 0);
    } });

  // 7 NIGHT JAR: a big glass jar on your pier holds a night: the moon crosses, the jar fills with fish while nobody is there. Near: the lid lifts, "BY MORNING +19,200".
  TAKES.push({ name: 'NIGHT JAR', size: 'medium, on your pier', z: { s: 1.5, ax: 181, ay: 138 }, center: [180, 92], cyc: 8,
    own: function (t) { return ownCount(t, 0); },
    hot: function () { return [[128, 56, 104, 130]]; },
    draw: function (t) {
      var hv = hov(t), ht = hT(t), gold = owned() && bT(t) > 0.2, c = md(t, 8) / 8, dawn = c > 0.9, x0 = 142, x1 = 220, y0 = 80, y1 = 137;
      // glass + night inside
      for (var yy = y0 - 1; yy <= y1; yy++) { var dy = yy - y0, ins = dy < 5 ? 12 : dy < 11 ? 12 - (dy - 5) * 2 : y1 - yy < 3 ? 3 - (y1 - yy) : 0, a0 = x0 + ins, a1 = x1 - ins;
        r(a0 - 1, yy, a1 - a0 + 2, 1, OUT); if (yy === y0 - 1 || yy === y1) continue; r(a0, yy, a1 - a0, 1, '#BFEFFF'); r(a0 + 1, yy, a1 - a0 - 2, 1, dawn ? '#E8885A' : dy < 14 ? '#1A2450' : '#121A3E'); }
      for (var i = 0; i < 14; i++) { if (hash(i * 3 + Math.floor(t * 2 + i)) < 0.3) continue; r(x0 + 6 + Math.floor(hash(i) * 66), y0 + 13 + Math.floor(hash(i * 7) * 18), 1, 1, '#FFF6D0'); }
      var mx = Math.round(x0 + 10 + c * 58), my = Math.round(y0 + 28 - Math.sin(c * Math.PI) * 16);
      if (!dawn) { disc(mx, my, 4, '#FFF4C8'); r(mx + 1, my - 2, 2, 2, '#E8DCA8'); } else disc(181, y1 - 4, 10, '#FFE08A');
      var n = Math.floor(cl(c / 0.9, 0, 1) * 14); if (dawn) n = 14;
      for (i = 0; i < n; i++) { var row = Math.floor(i / 7); fish(x0 + 7 + (i % 7) * 10 + (row % 2) * 4, y1 - 5 - row * 6, i, i % 2); }
      if (!dawn) { var du = md(c * 21, 1); fish(x0 + 39 + Math.round(Math.sin(t * 5) * 3), Math.round(lerp(y0 + 8, y1 - 5 - Math.floor(n / 7) * 6, du)), n, n % 2); }
      r(x0 + 3, y0 + 13, 2, y1 - y0 - 20, '#DFF8FF'); r(x0 + 6, y0 + 13, 1, 10, '#DFF8FF');
      // lid
      var lift = hv > 0 && !owned() ? Math.round(7 * eo(ht / 0.3)) : 0, l0 = x0 + 9, l1 = x1 - 9;
      r(l0 - 1, y0 - 11 - lift, l1 - l0 + 2, 12, OUT); r(l0, y0 - 10 - lift, l1 - l0, 10, gold ? GOLD[2] : '#B07A22'); r(l0, y0 - 10 - lift, l1 - l0, 2, gold ? GOLD[4] : '#E0AA48'); r(l0, y0 - 2 - lift, l1 - l0, 1, '#6A4410');
      txt('AUTO', (x0 + x1) / 2, y0 - 5.5 - lift, 22, gold ? '#3A2204' : '#FFF4D8', gold ? null : OUT);
      if (lift > 0) {
        for (i = 0; i < 9; i++) { var bx = x0 + 15 + i * 6; for (var y = y0 - 2; y > y0 - 2 - (10 + (i % 3) * 5); y -= 2) r(bx + Math.round((y0 - y) * (i - 4) * 0.06), y, 1, 1, RBL[i % 7]); }
        for (i = 0; i < 6; i++) { var u = md(ht * 0.9 + i / 6, 1), q = arc(u, 181, y0, 156 + i * 10, y0 - 4, 14); fish(q[0], q[1], i + 2, i % 2); }
        txtW('BY MORNING', 300, 52, 26, '#FFF4D8', OUT); txtW('+' + (K.auto * 60 * K.awayH).toLocaleString('en-US'), 300, 74, 44, '#FFFFFF', OUT);
      }
      plate(134, 152, 94, 30, t, 'ALSO WHILE AWAY', hv * 2);
      ln(146, 146, 146, 152, '#6A6A6A'); ln(216, 146, 216, 152, '#6A6A6A');
      if (owned()) catches(t, 0, [181, y0], CNT, 30, 6);
    } });

  // ---------- frame
  function frame() {
    var t = now(); OFF.x = 0; OFF.y = 0; setZ(null); m.imageSmoothingEnabled = false;
    var tk = TAKES[S.take];
    scene(t);
    if (S.take === 4) tk.draw(t);         // the ship sails behind the pier
    pier(); bucket(3 + handCount(t)); hero(t);
    if (S.take !== 4) { setZ(tk.z); tk.draw(t); setZ(null); }
    counter(t); dockBar();
    var c = zmap(tk.z, tk.center); OFF.x = S.take === 4 ? shipX(t) : 0; B(); thank(t, c); OFF.x = 0; B();
  }
  function loop() { frame(); requestAnimationFrame(loop); }
  function toBuf(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 640, (e.clientY - b.top) / b.height * 360]; }
  function hotW(t) { var tk = TAKES[S.take], z = tk.z || Z0; return tk.hot(t).map(function (h) { var a = zmap(z, h); return [a[0], a[1], h[2] * z.s, h[3] * z.s]; }); }
  function inHot(p) { var t = now(); return hotW(t).some(function (h) { return p[0] >= h[0] && p[0] < h[0] + h[2] && p[1] >= h[1] && p[1] < h[1] + h[3]; }); }
  function pick(i) { S.take = i; S.takeAt = now(); S.hoverAt = null; S.buyAt = null; tabs(); }
  var BAR = null;
  function tabs() { if (!BAR) return; [].forEach.call(BAR.querySelectorAll('button[data-take]'), function (b) { b.className = +b.dataset.take === S.take ? 'on' : ''; }); var inf = BAR.querySelector('#info'); if (inf) inf.textContent = TAKES[S.take].size; }
  window.LAB = {
    K: K, takes: function () { return TAKES.map(function (x) { return { name: x.name, size: x.size }; }); },
    start: function (canvas, bar) {
      cv = canvas; m = cv.getContext('2d'); ME = PEOPLE.avatar(); t0 = performance.now(); BAR = bar;
      if (bar) { TAKES.forEach(function (x, i) { var b = document.createElement('button'); b.textContent = (i + 1) + ' ' + x.name; b.dataset.take = i; b.onclick = function () { pick(i); }; bar.appendChild(b); });
        var rs = document.createElement('button'); rs.textContent = 'RESET'; rs.id = 'reset'; rs.onclick = function () { S.buyAt = null; S.hoverAt = null; S.takeAt = now() - 30; }; bar.appendChild(rs);
        var inf = document.createElement('span'); inf.id = 'info'; bar.appendChild(inf); }
      var q = +(new URLSearchParams(location.search).get('take') || 1) - 1; S.take = cl(q, 0, TAKES.length - 1); S.takeAt = -30; tabs();
      cv.addEventListener('mousemove', function (e) { var p = toBuf(e), h = inHot(p); if (h && S.hoverAt == null) S.hoverAt = now(); if (!h) S.hoverAt = null; cv.style.cursor = h ? 'pointer' : 'default'; });
      cv.addEventListener('mouseleave', function () { S.hoverAt = null; });
      cv.addEventListener('click', function (e) { if (inHot(toBuf(e)) && S.buyAt == null) S.buyAt = now(); });
      loop(); window.LAB_READY = true;
    },
    freeze: function (t) { frozen = t; if (m) frame(); },
    set: function (o) { for (var k in o) S[k] = o[k]; tabs(); if (m) frame(); },
    state: function () { return { take: S.take, takeAt: S.takeAt, hoverAt: S.hoverAt, buyAt: S.buyAt, t: now() }; },
    hot: function () { return hotW(now()).map(function (h) { return h.map(function (v) { return v * 2; }); }); },
    center: function () { var tk = TAKES[S.take]; return zmap(tk.z, tk.center).map(function (v) { return v * 2; }); }
  };
})();
