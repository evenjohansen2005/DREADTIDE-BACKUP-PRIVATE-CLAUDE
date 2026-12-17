/* AUTO FISH, family "SHOW IT WORKING FOR ME" (brief 025). Six takes on one switch, each inside a small mock of the fishing scene.
   Every frame is a pure function of (take, T, hover, hoverAt, tryAt, buyAt, openAt, noAt), so strip.js can seek any moment. Read NOTES.md. */
(function () {
  'use strict';
  /* ---------- knobs (placeholder economy: every number lives here) ---------- */
  var KN = { YOU_PER_MIN: 12, AUTO_PER_MIN: 40, PRICE: 149, TRY_S: 20, NIGHT_H: 8, NEIGHBOUR_BASE: 2140, THANKS_MS: 2200 };
  var YOU_P = 60000 / KN.YOU_PER_MIN, AUTO_P = 60000 / KN.AUTO_PER_MIN, TRY_MS = KN.TRY_S * 1000, NIGHT_FISH = KN.AUTO_PER_MIN * 60 * KN.NIGHT_H;
  var PRICE = 'R$ ' + KN.PRICE, A = 4;

  var cv = document.getElementById('st'), g = cv.getContext('2d');
  var S = { take: 1, T: 0, paused: false, speed: 1, hover: null, hoverAt: 0, tryAt: -1e9, buyAt: -1e9, openAt: -1e9, noAt: -1e9, mx: -1, my: -1, left: {}, hits: [], errors: [], frames: 0, slow: 0 };
  var ME = null, DECK = null, NB = null, ready = false;

  /* ---------- tiny helpers ---------- */
  function cl(v, a, b) { return v < (a || 0) ? (a || 0) : v > (b == null ? 1 : b) ? (b == null ? 1 : b) : v; }
  function ease(u) { u = cl(u); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function hx(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, u) { var x = hx(a), y = hx(b), o = '#'; for (var i = 0; i < 3; i++) { var v = Math.round(lerp(x[i], y[i], cl(u))); o += (v < 16 ? '0' : '') + v.toString(16); } return o; }
  function fmt(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function P(x, y, w, h, c) { R(x * A, y * A, w * A, h * A, c); }                  // art pixels (1 art px = 4 screen px)
  function snap(v, s) { return Math.round(v / s) * s; }
  function hv(n) { return S.hover === n ? ease((S.T - S.hoverAt) / 220) : 0; }
  function hvl(n) { var l = S.left[n]; return Math.max(hv(n), l != null && S.T - l < 1600 && S.T >= l ? 1 : 0); }      // a hover that lingers 1.6 s, so the mouse can travel to a button that opened with it
  function hit(n, x, y, w, h) { S.hits.push({ n: n, x: x, y: y, w: w, h: h }); }
  var RB = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#4dff88', '#4dc8ff', '#9d6bff'];       // rainbow = Robux (COMMON 17)
  var FC = ['#ffb347', '#7fd3ff', '#ff7aa8', '#b5f075', '#ffd84d', '#c7a0ff'];
  function line(x0, y0, x1, y1, c, s) { s = s || 4; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s)); g.fillStyle = c; for (var i = 0; i <= n; i++) { var u = i / n; g.fillRect(snap(lerp(x0, x1, u), s), snap(lerp(y0, y1, u), s), s, s); } }
  function rline(x0, y0, x1, y1, t, s) { s = s || 4; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s)); for (var i = 0; i <= n; i++) { var u = i / n; g.fillStyle = RB[(i + Math.floor(t / 90)) % 6]; g.fillRect(snap(lerp(x0, x1, u), s), snap(lerp(y0, y1, u), s), s, s); } }

  /* ---------- text and plates ---------- */
  function tx(s, x, y, sz, col, al, oc) { g.font = sz + 'px J'; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = Math.max(5, sz / 4.5); g.strokeStyle = oc || '#120d22'; g.strokeText(s, x, y); g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
  function tw(s, sz) { g.font = sz + 'px J'; return g.measureText(s).width; }
  function shape(x, y, w, h, c, n) { n = n || 4; R(x + n, y, w - 2 * n, h, c); R(x, y + n, w, h - 2 * n, c); }
  function plate(x, y, w, h, kind, o) {
    o = o || {}; x = Math.round(x); y = Math.round(y);
    shape(x - 4, y - 4, w + 8, h + 8, '#0b0918', 8);
    if (kind === 'gold') { shape(x, y, w, h, '#fff1b8'); shape(x + 4, y + 4, w - 8, h - 8, '#fcc444'); R(x + 8, y + h - 14, w - 16, 6, '#e8962a'); R(x + 8, y + 8, w - 16, 4, '#ffe08a'); }
    else if (kind === 'robux') {
      var per = 2 * (w + h), seg = per / 12, i;                  // a static rainbow rim: Robux light on the edge, no travelling border
      for (i = 0; i < 12; i++) { g.fillStyle = RB[i % 6]; }
      shape(x, y, w, h, '#ffffff');
      for (var px = x; px < x + w; px += 8) { g.fillStyle = RB[Math.floor((px - x) / seg) % 6]; g.fillRect(px, y + (px < x + 4 || px > x + w - 8 ? 4 : 0), 8, 4); g.fillStyle = RB[Math.floor((per - (px - x) - h) / seg + 12) % 6]; g.fillRect(px, y + h - 4 - (px < x + 4 || px > x + w - 8 ? 4 : 0), 8, 4); }
      for (var py = y + 4; py < y + h - 4; py += 8) { g.fillStyle = RB[Math.floor((per - (py - y)) / seg) % 6]; g.fillRect(x, py, 4, Math.min(8, y + h - 4 - py)); g.fillStyle = RB[Math.floor((w + (py - y)) / seg) % 6]; g.fillRect(x + w - 4, py, 4, Math.min(8, y + h - 4 - py)); }
      shape(x + 4, y + 4, w - 8, h - 8, o.lit ? '#3a2470' : '#2a1a52'); R(x + 8, y + h - 12, w - 16, 4, '#1c1038');
      if (o.shine != null) { var sx = x - 60 + o.shine * (w + 120); g.save(); g.beginPath(); g.rect(x + 4, y + 4, w - 8, h - 8); g.clip(); for (var k = 0; k < h; k += 4) { R(snap(sx + k * 0.5, 4), y + k, 16, 4, 'rgba(255,255,255,0.28)'); R(snap(sx + 28 + k * 0.5, 4), y + k, 6, 4, 'rgba(255,255,255,0.18)'); } g.restore(); }
    }
    else if (kind === 'wood') { shape(x, y, w, h, '#3b2412'); shape(x + 4, y + 4, w - 8, h - 8, '#a06a3a'); for (var wy = y + 16; wy < y + h - 8; wy += 16) R(x + 8, wy, w - 16, 4, '#8a5a2e'); R(x + 8, y + 8, w - 16, 4, '#c08a50'); }
    else if (kind === 'ghost') { shape(x, y, w, h, '#cfe9ff'); shape(x + 4, y + 4, w - 8, h - 8, 'rgba(30,40,90,0.86)'); }
    else { shape(x, y, w, h, o.edge || '#f5c542'); shape(x + 4, y + 4, w - 8, h - 8, o.fill || '#1b2246'); R(x + 8, y + h - 12, w - 16, 4, '#10152f'); }
  }
  /* the Robux mark: a hexagon with a square in it, rows in rainbow (s = screen px per pixel) */
  var RBX = ['...##...', '.######.', '########', '###..###', '###..###', '########', '.######.', '...##...'];
  function robux(x, y, s) { s = s || 4; for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) if (RBX[r][c] === '#') { R(x + c * s - 2, y + r * s - 2, s + 4, s + 4, '#120d22'); } for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) if (RBX[r][c] === '#') R(x + c * s, y + r * s, s, s, RB[Math.floor(r * 6 / 8)]); }
  /* a price label: Robux mark, "R$ 149", the word ROBUX. Returns width */
  function price(x, y, sz, al, col) { var t1 = PRICE, t2 = ' ROBUX', w1 = tw(t1, sz), w2 = tw(t2, Math.max(24, Math.round(sz * 0.72))), ic = Math.round(sz * 0.7), W = ic + 10 + w1 + w2; var x0 = al === 'center' ? x - W / 2 : al === 'right' ? x - W : x;
    robux(Math.round(x0), Math.round(y - ic / 2), Math.max(2, Math.round(ic / 8))); tx(t1, x0 + ic + 10, y, sz, col || '#ffffff'); tx(t2, x0 + ic + 10 + w1, y + sz * 0.08, Math.max(24, Math.round(sz * 0.72)), '#e7dcff'); return W; }
  /* the buy button (rainbow = Robux). The press sinks it */
  function buyBtn(x, y, w, h, label, o) { o = o || {}; var pr = S.buyAt > -1e8 && S.T - S.buyAt < 140 ? 4 : 0, lift = Math.round(hv('buy') * 4) * (o.noLift ? 0 : 1);
    plate(x, y + pr - lift, w, h, 'robux', { shine: o.shine, lit: hv('buy') > 0.5 });
    var cy = y + pr - lift + h / 2 - 2;
    if (label) { tx(label, x + w / 2, cy - h * 0.2, o.lsz || 28, '#ffffff', 'center'); price(x + w / 2, cy + h * 0.2, o.psz || 34, 'center'); }
    else price(x + w / 2, cy, o.psz || 36, 'center');
    hit('buy', x, y, w, h); }
  function goldBtn(n, x, y, w, h, s1, s2) { var lift = Math.round(hv(n) * 4); plate(x, y - lift, w, h, 'gold'); if (s2) { tx(s1, x + w / 2, y - lift + h * 0.36, 30, '#3a1d00', 'center', '#fff1b8'); tx(s2, x + w / 2, y - lift + h * 0.70, 24, '#5a3300', 'center', '#ffe08a'); } else tx(s1, x + w / 2, y - lift + h / 2 - 2, 30, '#3a1d00', 'center', '#fff1b8'); hit(n, x, y, w, h); }

  /* ---------- pixel things ---------- */
  var FISH = ['...###...', '.######.#', '#o#######', '.######.#', '...###...'];
  function fish(x, y, col, s, flip, alpha) { s = s || 4; if (alpha != null) g.globalAlpha = alpha; for (var r = 0; r < 5; r++) for (var c = 0; c < 9; c++) { var ch = FISH[r][flip ? 8 - c : c]; if (ch === '.') continue; R(x + c * s, y + r * s, s, s, ch === 'o' ? '#1a1030' : r === 3 ? mix(col, '#000000', 0.25) : col); } g.globalAlpha = 1; }
  function fishOut(x, y, col, s, flip, alpha) { s = s || 4; g.globalAlpha = alpha == null ? 1 : alpha; for (var r = 0; r < 5; r++) for (var c = 0; c < 9; c++) if (FISH[r][flip ? 8 - c : c] !== '.') R(x + c * s - s / 2, y + r * s - s / 2, 2 * s, 2 * s, '#120d22'); g.globalAlpha = 1; fish(x, y, col, s, flip, alpha); }
  function crate(x, y, w, h) { R(x - 4, y - 4, w + 8, h + 8, '#2a170a'); R(x, y, w, h, '#a8703c'); for (var k = 8; k < h; k += 12) R(x, y + k, w, 4, '#7c4e26'); R(x, y, 4, h, '#7c4e26'); R(x + w - 4, y, 4, h, '#7c4e26'); }
  function arc(x0, y0, x1, y1, u, hgt) { return [lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(Math.PI * u) * hgt]; }
  function spark(x, y, c, s) { s = s || 4; R(x, y - s, s, 3 * s, c); R(x - s, y, 3 * s, s, c); }
  function ring(x, y, r, c, s) { s = s || 8; var n = Math.max(8, Math.floor(r / 3)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; R(snap(x + Math.cos(a) * r, s), snap(y + Math.sin(a) * r, s), s, s, c); } }
  function bobber(x, y, dip) { R(x - 4, y - 8 + dip, 8, 8, '#ffffff'); R(x - 4, y + dip, 8, 4, '#ff4d4d'); R(x - 8, y + 4 + dip, 16, 4, 'rgba(255,255,255,0.55)'); }

  /* ---------- the scene ---------- */
  var SKY = { day: ['#5a4a9a', '#8a5aa8', '#c8669a', '#f08a7a', '#f8b070', '#fcd890'], night: ['#070a1e', '#0c1230', '#121a42', '#1a2554', '#223064', '#2a3c74'] };
  var SEA = { day: ['#9af0ee', '#5fd6dc', '#38b4c8', '#2290ae', '#1a6e92', '#145a7c'], night: ['#3a5c8a', '#2a4a78', '#1e3c68', '#16305a', '#10264c', '#0a1c3e'] };
  var SURF = 104, DECKY = 95, PIER_END = 206;
  function nq(n) { return Math.round(cl(n) * 6) / 6; }                  // night level in whole steps: flat colours, no smooth gradient
  function sky(t, n) { n = nq(n); var bh = SURF / 6; for (var i = 0; i < 6; i++) { var c = mix(SKY.day[i], SKY.night[i], n); P(0, Math.floor(i * bh), 320, Math.ceil(bh) + 1, c); if (i < 5) { var c2 = mix(SKY.day[i + 1], SKY.night[i + 1], n); for (var x = 0; x < 320; x += 2) P(x + (i % 2), Math.floor((i + 1) * bh) - 1, 1, 1, c2); } }
    if (n > 0.3) { for (var s = 0; s < 46; s++) { var sx = (s * 97 + 13) % 320, sy = (s * 53 + 7) % 88; if ((Math.floor(t / 400) + s) % 7 === 0) continue; P(sx, sy, 1, 1, s % 5 === 0 ? '#ffe9a8' : '#dfe6ff'); } }
    // sun goes down as night comes; moon comes up
    var sy2 = 58 + n * 60; if (sy2 < SURF) { for (var r = -10; r <= 10; r++) { var hw = Math.round(Math.sqrt(100 - r * r)); P(236 - hw, Math.round(sy2 + r), hw * 2, 1, r < -4 ? '#fff6c8' : '#ffe08a'); } }
    if (n > 0.2) { var my = 70 - n * 50; for (r = -6; r <= 6; r++) { hw = Math.round(Math.sqrt(36 - r * r)); P(60 - hw, Math.round(my + r), hw * 2, 1, '#eef2ff'); } P(57, Math.round(my - 2), 2, 2, '#c8d0ee'); P(62, Math.round(my + 2), 2, 1, '#c8d0ee'); }
    for (var k = 0; k < 4; k++) { var cx = ((k * 97 + t * 0.003 * (1 + k * 0.3)) % 380) - 40, cy = 14 + k * 11, cc = mix(k % 2 ? '#ffd6c0' : '#ffc0b0', '#3a4a7a', n); P(cx, cy, 26, 4, cc); P(cx + 5, cy - 3, 14, 3, cc); P(cx + 18, cy - 2, 6, 2, cc); }
    var ic = mix('#6a4a7a', '#141c3c', n); for (var ix = 120; ix < 210; ix++) { var hh = Math.max(0, Math.round(10 * Math.sin((ix - 120) / 90 * Math.PI) + 3 * Math.sin(ix / 5))); if (hh > 0) P(ix, SURF - hh, 1, hh, ic); }
    for (ix = 250; ix < 300; ix++) { hh = Math.max(0, Math.round(6 * Math.sin((ix - 250) / 50 * Math.PI))); if (hh > 0) P(ix, SURF - hh, 1, hh, mix('#7a5a8a', '#1a2448', n)); }
  }
  function sea(t, n) { n = nq(n); var bh = (150 - SURF) / 6; for (var i = 0; i < 6; i++) P(0, SURF + Math.floor(i * bh), 320, Math.ceil(bh) + 1, mix(SEA.day[i], SEA.night[i], n));
    P(0, SURF, 320, 1, mix('#e8ffff', '#8aa8d8', n));
    for (var k = 0; k < 34; k++) { var x = ((k * 37 + t * 0.006 * (k % 3 + 1)) % 330) - 5, y = SURF + 2 + (k * 13) % 40; P(x, y, 3 + k % 3, 1, mix('#d8ffff', '#6a8ac0', n)); }
    for (k = 0; k < 5; k++) { var fx = ((k * 71 + t * 0.004 * (k % 2 ? 1 : -1)) % 360 + 360) % 360 - 20, fy = 122 + (k * 7) % 22; P(fx, fy, 9, 3, 'rgba(10,40,70,0.35)'); P(fx + 2, fy - 1, 5, 5, 'rgba(10,40,70,0.35)'); P(fx + (k % 2 ? -2 : 9), fy, 2, 3, 'rgba(10,40,70,0.35)'); }
  }
  function pier(x0, x1, n, y) { y = y || DECKY; var c1 = mix('#a06a3a', '#4a3a4a', n * 0.7), c2 = mix('#7c4e26', '#3a2a3a', n * 0.7), c3 = mix('#5a3618', '#2a1e2a', n * 0.7);
    for (var px = x0 + 4; px < x1; px += 34) { P(px, y + 4, 5, 150 - y - 4, c3); P(px + 1, y + 4, 1, 150 - y - 4, c2); P(px, SURF + 1, 5, 2, 'rgba(255,255,255,0.35)'); }
    P(x0, y - 1, x1 - x0, 1, '#2a170a'); P(x0, y, x1 - x0, 5, c1); for (var bx = x0; bx < x1; bx += 9) P(bx, y, 1, 5, c2); P(x0, y + 4, x1 - x0, 1, c3); P(x0, y + 5, x1 - x0, 1, '#2a170a'); }
  function dock(items) { R(0, 600, 1280, 120, '#5a3418'); for (var y = 600; y < 720; y += 24) { R(0, y, 1280, 4, '#3e220e'); } for (var x = 0; x < 1280; x += 96) R(x + ((x / 96) % 2) * 40, 604, 4, 116, '#3e220e'); R(0, 600, 1280, 4, '#2a1508');
    plate(20, 620, 150, 80, 'navy'); tx('BAG', 95, 648, 28, '#fff', 'center'); tx('12 FISH', 95, 678, 24, '#aeb8e8', 'center');
    plate(190, 620, 150, 80, 'navy'); tx('BAIT', 265, 648, 28, '#fff', 'center'); tx('WORM', 265, 678, 24, '#aeb8e8', 'center');
    plate(440, 612, 400, 96, 'gold'); tx('CAST', 640, 650, 52, '#fff7d8', 'center', '#5a2e00'); tx('THROW THE LINE', 640, 688, 24, '#5a3300', 'center', '#ffd46a');
    if (!items || !items.right) { plate(1090, 620, 170, 80, 'navy'); tx('ROD', 1175, 648, 28, '#fff', 'center'); tx('BAMBOO', 1175, 678, 24, '#aeb8e8', 'center'); } }
  function counter(n, lbl, o) { o = o || {}; var x = o.x || 20, y = o.y || 16, w = o.w || 300; plate(x, y, w, 68, o.kind || 'navy', o); fishOut(x + 20, y + 24, '#ffb347', 4); tx(lbl || 'FISH', x + 70, y + 34, 30, o.lc || '#aeb8e8'); tx(fmt(n), x + w - 20, y + 34, 42, o.col || '#ffffff', 'right'); if (o.badge) { plate(x + w + 14, y + 12, 140, 44, 'gold'); tx(o.badge, x + w + 84, y + 34, 28, '#3a1d00', 'center', '#fff1b8'); } }
  var CTR = [60, 50];

  /* the hero's own fishing: casts on his own (the mock plays itself) at YOU rate; auto windows (free try, owned) switch to AUTO rate. Pure function of t. */
  function heroWins() { var w = []; if (S.tryAt > -1e8) w.push([S.tryAt, S.tryAt + TRY_MS]); if (S.buyAt > -1e8) w.push([S.buyAt + 600, 1e15]); return w; }
  function inWin(t, w) { for (var i = 0; i < w.length; i++) if (t >= w[i][0] && t < w[i][1]) return true; return false; }
  function heroModel(t, wins) { var c = 0, ev = [], cur = null, guard = 0; while (guard++ < 5000) { var auto = inWin(c, wins), Pp = auto ? AUTO_P : YOU_P, e = c + Pp; if (c <= t && t < e) cur = { s: c, e: e, P: Pp, auto: auto }; if (c > t) break; ev.push({ at: e, auto: auto }); c = e; }
    var n = 0; ev.forEach(function (v) { if (v.at + 650 <= t) n++; }); return { n: n, ev: ev, cur: cur }; }
  /* draws a sitting fisher with his rod; returns the bobber point. u = phase of his cycle (0..1) */
  function rodAndLine(hx0, hy0, u, o) { o = o || {}; var bite = u > 0.78 && u < 0.98, cast = u < 0.12, tipx = hx0 + 88, tipy = hy0 - 96 + (bite ? 16 : 0) + (cast ? -12 + u * 100 : 0), bx = hx0 + 124, by = SURF * A + 8;
    line(hx0 + 16, hy0 - 32, tipx, tipy, o.rodc || '#6a3d1a', 4); line(hx0 + 16, hy0 - 32, (hx0 + 16 + tipx) / 2, (hy0 - 32 + tipy) / 2, '#3a2010', 4);
    if (o.rain) rline(tipx, tipy, bx, by - 4, S.T, 4); else line(tipx, tipy, bx, by - 4, o.linec || 'rgba(255,255,255,0.85)', 4);
    bobber(bx, by, bite ? (Math.floor(u * 40) % 2 ? 8 : 4) : 0); return [bx, by]; }
  function heroAt() { return [92 * A, 99 * A]; }
  function drawHero(t, m, o) { o = o || {}; var p = heroAt(), cur = m.cur, u = cur ? (t - cur.s) / cur.P : 0, pose = o.pose || 'sit';
    var b = rodAndLine(p[0], p[1], u, { rain: cur && cur.auto || o.rain });
    PEOPLE.draw(g, ME, p[0], p[1], { size: 'small', anim: pose, tick: Math.floor(t / 200), k: 4 });
    if (cur && cur.auto) { var hx2 = p[0] + 30, hy2 = p[1] - 120; plate(hx2 - 6, hy2 - 22, 96, 40, 'gold'); tx('AUTO', hx2 + 42, hy2 - 2, 26, '#3a1d00', 'center', '#fff1b8'); }
    m.ev.forEach(function (v, i) { var d = t - v.at; if (d >= 0 && d < 650) { var q = arc(b[0], b[1] - 20, CTR[0], CTR[1], ease(d / 650), 120); fishOut(q[0] - 18, q[1] - 10, FC[i % 6], 4, true); } if (d >= 0 && d < 300) { ring(b[0], b[1], 10 + d / 8, 'rgba(255,255,255,0.8)', 4); } });
    return b; }
  function base(t, o) { o = o || {}; var n = o.night || 0; sky(t, n); sea(t, n); pier(0, PIER_END, n); }

  /* the thank-you (the brief: short). x, y = where the press happened */
  function thanks(d, x, y, line2) { if (d < 0 || d > KN.THANKS_MS) return; var u = d / KN.THANKS_MS;
    if (d < 90) { R(0, 0, 1280, 720, 'rgba(255,255,255,0.55)'); }
    for (var k = 0; k < 3; k++) { var dd = d - k * 140; if (dd > 0 && dd < 900) ring(x, y, 20 + dd * 0.5, RB[(k * 2) % 6], 8); }
    for (k = 0; k < 18; k++) { var a = k * 2.1, sp = 0.35 + (k % 4) * 0.12, px = x + Math.cos(a) * d * sp, py = y + Math.sin(a) * d * sp * 0.7 + d * d * 0.00018; if (d < 1400) R(snap(px, 4), snap(py, 4), 8, 8, RB[k % 6]); }
    var sz = d < 120 ? 96 : d < 200 ? 80 : 72, al = u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1; g.globalAlpha = al;
    plate(640 - 300, 250, 600, 170, 'navy', { fill: '#1b2246' }); tx('THANK YOU!', 640, 310, sz, '#ffe08a', 'center'); tx(line2 || 'AUTO FISH IS YOURS', 640, 380, 34, '#ffffff', 'center'); g.globalAlpha = 1; }
  function owned() { return S.buyAt > -1e8 && S.T >= S.buyAt; }
  function trying(t) { return S.tryAt > -1e8 && t >= S.tryAt && t < S.tryAt + TRY_MS; }
  function tryPlate(t, x, y) { if (!trying(t)) return; var left = Math.ceil((S.tryAt + TRY_MS - t) / 1000); plate(x, y, 300, 56, 'gold'); tx('FREE TRY  ' + left + ' s', x + 150, y + 28, 30, '#3a1d00', 'center', '#fff1b8'); }

  /* ======================= THE TAKES ======================= */
  var TAKES = [];

  /* 1. THE DECKHAND: a crewman walks up, fishes FOR YOU free for 20 s (every fish really lands in your counter), then holds out his hand. Size: a figure in the world + a third-of-screen offer beside him. */
  TAKES.push({ id: 'deckhand', name: 'DECKHAND', size: 'figure + third of screen',
    strip: { base: 22600, hover: 'buy', hoverT: 26400 }, buyStrip: 26000,
    draw: function (t) {
      var walkEnd = 2600, waveEnd = 3800, fishEnd = waveEnd + TRY_MS, me = heroModel(t, heroWins()), dhX, pose = 'walk', fishing = false;
      if (t < walkEnd) dhX = lerp(-20, 152, t / walkEnd); else dhX = 152;
      var noThanks = S.noAt > -1e8 && t >= S.noAt && !owned();
      if (t >= walkEnd && t < waveEnd) pose = 'wave'; else if (t >= waveEnd && t < fishEnd) { pose = 'fish'; fishing = true; } else if (t >= fishEnd) pose = owned() ? 'fish' : noThanks ? 'sit' : (hv('buy') > 0.3 ? 'love' : 'idle');
      if (owned()) { fishing = true; pose = (t - S.buyAt < 1400) ? 'cheer' : 'fish'; }
      // his catches go to YOUR counter: during the free try, and forever once bought
      var dhStart = waveEnd, his = 0, evs = [];
      function addSpan(a, b) { for (var c = a + AUTO_P; c <= Math.min(t, b); c += AUTO_P) { evs.push(c); } }
      addSpan(waveEnd, fishEnd); if (owned()) addSpan(S.buyAt + 1400, 1e15);
      evs.forEach(function (c) { if (c + 650 <= t) his++; });
      base(t);
      // the pile beside him grows with every fish he caught for you
      var pileX = 180 * A, pileY = DECKY * A;
      crate(pileX, pileY - 40, 84, 40); var pile = Math.min(his, 30);
      for (var i = 0; i < pile; i++) { var row = Math.floor(i / 4), col = i % 4; fishOut(pileX + 4 + col * 20 - (row % 2) * 8, pileY - 64 - row * 20, FC[i % 6], 3, i % 2 === 0); }
      drawHero(t, me);
      var dx = dhX * A, dy = 99 * A, tick = Math.floor(t / 200);
      if (noThanks && !owned()) { dx = 170 * A; }
      PEOPLE.draw(g, DECK, dx, dy, { size: 'small', anim: pose, tick: tick, k: 4 });
      if (fishing || owned()) { var u = ((t - dhStart) % AUTO_P) / AUTO_P, tip = [dx + 74, dy - 76], bx = dx + 106, by = SURF * A + 8; line(tip[0], tip[1], bx, by - 4, 'rgba(255,255,255,0.85)', 4); bobber(bx, by, u > 0.75 ? 8 : 0);
        evs.forEach(function (c, k) { var d = t - c; if (d >= 0 && d < 650) { var q = arc(bx, by - 20, CTR[0], CTR[1], ease(d / 650), 160); fishOut(q[0] - 18, q[1] - 10, FC[(k + 2) % 6], 4, true); } if (d >= 0 && d < 900) tx('+1 YOURS', bx + 20, by - 60 - d / 12, 26, '#ffe08a', 'center'); }); }
      if (pose === 'wave') { plate(dx - 120, dy - 230, 340, 92, 'navy'); tx('AHOY! I CAN FISH', dx + 50, dy - 200, 30, '#fff', 'center'); tx('FOR YOU. WATCH!', dx + 50, dy - 166, 30, '#fff', 'center'); }
      // price is visible from the first second: a tag on his crate
      if (!owned() && t < fishEnd) { plate(pileX - 80, pileY - 196, 250, 96, 'navy'); tx('KEEP HIM AFTER', pileX + 45, pileY - 170, 26, '#aeb8e8', 'center'); price(pileX + 45, pileY - 132, 28, 'center'); }
      counter(me.n + his, 'FISH', { badge: owned() ? 'AUTO ON' : null });
      if (fishing && !owned()) { var left = Math.ceil((fishEnd - t) / 1000); plate(330, 18, 360, 64, 'gold'); tx('FREE: HE FISHES FOR YOU  ' + left + ' s', 510, 50, 28, '#3a1d00', 'center', '#fff1b8'); }
      // the ask: hand out, a Robux coin above the palm, the offer as big as a third of the screen
      if (t >= fishEnd && !owned()) {
        var hu = ease((t - fishEnd) / 400);
        if (!noThanks) { var cy = dy - 150 - Math.sin(t / 300) * 6; robux(dx + 30, Math.round(cy), 6); for (var s = 0; s < 3; s++) { var a = t / 500 + s * 2.1; spark(snap(dx + 54 + Math.cos(a) * 40, 4), snap(cy + 24 + Math.sin(a) * 30, 4), RB[s * 2]); } }
        if (noThanks) { plate(860, 120, 400, 150, 'navy'); tx('HE WAITS ON THE CRATE', 1060, 156, 28, '#aeb8e8', 'center'); buyBtn(900, 184, 320, 70, null, { psz: 32 }); }
        else {
          var px0 = Math.round(lerp(1300, 860, hu));
          plate(px0, 70, 400, 480, 'navy');
          R(px0 - 24, 300, 28, 8, '#f5c542'); R(px0 - 36, 308, 16, 8, '#f5c542');
          tx('KEEP ME FISHING?', px0 + 200, 110, 40, '#ffe08a', 'center');
          tx('IN 20 s I GOT YOU', px0 + 200, 160, 28, '#ffffff', 'center');
          fishOut(px0 + 110, 192, '#ffb347', 6); tx(fmt(his) + ' FISH', px0 + 180, 206, 44, '#ffffff');
          tx('I FISH WHILE YOU', px0 + 200, 256, 28, '#aeb8e8', 'center'); tx('ARE AWAY, ALL NIGHT', px0 + 200, 288, 28, '#aeb8e8', 'center');
          if (hv('buy') > 0.2) tx('BY MORNING: ' + fmt(NIGHT_FISH) + ' FISH', px0 + 200, 326, 28, '#ffe08a', 'center');
          buyBtn(px0 + 30, 350, 340, 100, 'HIRE ME FOR GOOD', { shine: ((t / 2600) % 1) });
          plate(px0 + 110, 478, 180, 52, 'navy'); tx('NOT NOW', px0 + 200, 503, 28, '#aeb8e8', 'center'); hit('no', px0 + 110, 478, 180, 52);
        }
      }
      if (owned()) thanks(t - S.buyAt, 1060, 400, 'HE FISHES FOR YOU NOW');
      dock();
    } });

  /* 2. THE GHOST TWIN: a see-through copy of YOU sits beside you and fishes three times as fast; his fish fill a second counter. Size: a figure in the world, price on a small plate. */
  function ghostSil(h, anim, tick, col, alpha) { var c = ghostSil.c || (ghostSil.c = document.createElement('canvas')); c.width = 200; c.height = 200; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; PEOPLE.draw(x, h, 100, 180, { size: 'small', anim: anim, tick: tick, k: 4 }); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 200, 200); return c; }
  function ghost(t, x, y, anim, solid) { var tick = Math.floor(t / 200), k;
    var sc = ghostSil(ME, anim, tick, RB[Math.floor(t / 140) % 6]); for (k = 0; k < 4; k++) { var d = [[-4, 0], [4, 0], [0, -4], [0, 4]][k]; g.drawImage(sc, x - 100 + d[0], y - 180 + d[1]); }
    var sc2 = ghostSil(ME, anim, tick, RB[(Math.floor(t / 140) + 3) % 6]); for (k = 0; k < 4; k++) { var d2 = [[-8, 0], [8, 0], [0, -8], [0, 8]][k]; g.globalAlpha = 0.35; g.drawImage(sc2, x - 100 + d2[0], y - 180 + d2[1]); } g.globalAlpha = 1;
    var tmp = ghost.c || (ghost.c = document.createElement('canvas')); tmp.width = 200; tmp.height = 200; var tg = tmp.getContext('2d'); tg.imageSmoothingEnabled = false; PEOPLE.draw(tg, ME, 100, 180, { size: 'small', anim: anim, tick: tick, k: 4 });
    tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(190,225,255,' + (0.6 - solid * 0.5) + ')'; tg.fillRect(0, 0, 200, 200);
    g.globalAlpha = 0.55 + solid * 0.45; g.drawImage(tmp, x - 100, y - 180); g.globalAlpha = 1; }
  TAKES.push({ id: 'ghost', name: 'GHOST TWIN', size: 'figure in the world',
    strip: { base: 18200, hover: 'ghost', hoverT: 21400, hoverLen: 1200 }, buyStrip: 22000,
    draw: function (t) {
      var me = heroModel(t, heroWins()), gx = 150 * A, gy = 99 * A, solid = Math.max(hv('ghost'), hv('buy'), hv('try') * 0.8, trying(t) ? 1 : 0), merge = owned() ? ease((t - S.buyAt) / 500) : 0;
      var gN = Math.floor(t / AUTO_P), gIn = ease(t / 700);
      base(t); drawHero(t, me);
      var tryN = 0;      // during the free try YOUR rod runs on AUTO (heroWins), so the try's fish are already in YOU
      if (merge < 1) {
        var x = lerp(gx, heroAt()[0], merge), u = (t % AUTO_P) / AUTO_P, look = hv('ghost') > 0.5 || hv('buy') > 0.5;
        g.globalAlpha = gIn * (1 - merge);
        var tip = [x + 88, gy - 96 + (u > 0.8 ? 16 : 0)], bx = x + 124, by = SURF * A + 8;
        line(x + 16, gy - 32, tip[0], tip[1], 'rgba(220,240,255,0.7)', 4); rline(tip[0], tip[1], bx, by - 4, t, 4); bobber(bx, by, u > 0.8 ? 8 : 0);
        g.globalAlpha = 1;
        if (gIn > 0.5) ghost(t, x, gy, look ? 'wave' : 'sit', solid);
        for (var k = Math.max(1, gN - 2); k <= gN; k++) { var d = t - k * AUTO_P; if (d >= 0 && d < 650) { var q = arc(bx, by - 20, 60, 136, ease(d / 650), 130); g.globalAlpha = 0.75; fishOut(q[0] - 18, q[1] - 10, FC[k % 6], 4, true, 0.75); g.globalAlpha = 1; } }
        if (!owned()) {
          var hx2 = gx - 120, big = Math.max(hvl('ghost'), hvl('buy'), hv('try')), by2 = gy - 206, top = by2 - 64 - Math.round(big * 110);
          if (big > 0.05) { plate(hx2, top + 60, 300, Math.round(big * 110) - 4, 'navy'); if (big > 0.6) { tx(Math.floor(KN.AUTO_PER_MIN / KN.YOU_PER_MIN) + 'x FASTER', hx2 + 150, top + 94, 32, '#ffe08a', 'center'); tx('ALSO WHILE YOU SLEEP', hx2 + 150, top + 128, 26, '#ffffff', 'center'); } }
          plate(hx2, top, 300, 52, 'ghost'); tx('YOU, WITH AUTO', hx2 + 150, top + 26, 30, '#e4f2ff', 'center');
          buyBtn(hx2 + 10, by2, 280, 64, null, { psz: 34, shine: null });
          R(hx2 + 146, by2 + 68, 8, 20, '#cfe9ff');
          if (big > 0.6 && !trying(t)) goldBtn('try', hx2 + 340, by2 + 4, 240, 56, 'TRY FREE 20 s');
          hit('ghost', gx - 60, gy - 130, 200, 130);
        }
      }
      counter(me.n + tryN, 'YOU', { badge: owned() ? 'AUTO ON' : null });
      if (!owned()) counter(gN, 'WITH AUTO', { y: 102, kind: 'ghost', col: '#cfe9ff', lc: '#cfe9ff' });
      if (!owned() && !trying(t) && gN - me.n > 2) tx('+' + (gN - me.n) + ' MORE', 330, 136, 30, '#cfe9ff');
      tryPlate(t, 490, 20);
      if (owned()) thanks(t - S.buyAt, heroAt()[0] + 40, 300, 'YOUR ROD FISHES BY ITSELF');
      dock();
    } });

  /* 3. THE RACE: a third of the screen shows one minute twice, side by side: YOU tapping vs AUTO while you sleep. Size: hero panel, a third of the screen. */
  TAKES.push({ id: 'race', name: 'SPLIT RACE', size: 'third of the screen',
    strip: { base: 4200, hover: 'buy', hoverT: 7600 }, buyStrip: 8000,
    draw: function (t) {
      var me = heroModel(t, heroWins()); base(t); drawHero(t, me);
      var tryN = 0; counter(me.n, 'FISH', { badge: owned() ? 'AUTO ON' : null }); tryPlate(t, 380, 20);
      var X = 820, Y = 14, W = 444, H = 574, LOOP = 12500, RUN = 10000, lt = t % LOOP, lu = cl(lt / RUN);
      plate(X, Y, W, H, 'navy');
      tx('ONE MINUTE OF FISHING', X + W / 2, Y + 34, 32, '#ffe08a', 'center'); tx('PLAYED 6x FAST', X + W / 2, Y + 64, 24, '#aeb8e8', 'center');
      function lane(y, lbl, n, max, rate, auto) { var lx = X + 20, lw = W - 40, lh = 156;
        g.save(); g.beginPath(); g.rect(lx, y, lw, lh); g.clip();
        var nt = auto && hv('buy') > 0.5 ? 1 : 0;
        R(lx, y, lw, lh, nt ? '#121a42' : '#f8b070'); R(lx, y, lw, 40, nt ? '#070a1e' : '#c8669a'); R(lx, y + 40, lw, 30, nt ? '#0c1230' : '#f08a7a');
        if (nt) { for (var s = 0; s < 14; s++) R(lx + (s * 61) % lw, y + (s * 23) % 60, 4, 4, '#dfe6ff'); R(lx + 40, y + 16, 24, 24, '#eef2ff'); }
        R(lx, y + 104, lw, lh - 104, nt ? '#1e3c68' : '#38b4c8'); R(lx, y + 104, lw, 4, '#e8ffff');
        R(lx, y + 96, 150, 10, '#a06a3a'); R(lx + 20, y + 106, 12, 64, '#5a3618'); R(lx + 110, y + 106, 12, 64, '#5a3618');
        var per = RUN / max, k = Math.min(max, Math.floor(lt / per)), u2 = (lt % per) / per;
        if (auto) { line(lx + 96, y + 96, lx + 150, y + 34, '#6a3d1a', 4); R(lx + 92, y + 80, 8, 20, '#3a2010'); rline(lx + 150, y + 34, lx + 176, y + 112, t, 4); PEOPLE.draw(g, ME, lx + 54, y + 98, { size: 'small', anim: 'sleep', tick: Math.floor(t / 200), k: 2 }); }
        else { line(lx + 76, y + 70, lx + 150, y + 34, '#6a3d1a', 4); line(lx + 150, y + 34, lx + 176, y + 112, 'rgba(255,255,255,0.9)', 4); PEOPLE.draw(g, ME, lx + 64, y + 98, { size: 'small', anim: 'fish', tick: Math.floor(t / 200), k: 2 }); }
        bobber(lx + 176, y + 114, u2 > 0.7 ? 6 : 0);
        if (lt < RUN && u2 < 0.6) { var q = arc(lx + 176, y + 100, lx + lw - 150, y + 120, ease(u2 / 0.6), 60); fish(q[0], q[1], FC[k % 6], 3, true); }
        // the bucket: fish pile up
        var bxx = lx + lw - 176, byy = y + 108; crate(bxx, byy, 150, 40); var shown = Math.min(k, max);
        for (var i = 0; i < Math.min(shown, 24); i++) fish(bxx + 6 + (i % 6) * 24, byy - 14 - Math.floor(i / 6) * 12, FC[i % 6], 2, i % 2 === 0);
        g.restore();
        R(lx, y, lw, 4, '#0b0918'); R(lx, y + lh - 4, lw, 4, '#0b0918');
        tx(lbl, lx + 14, y + 22, 30, auto ? '#ffffff' : '#ffffff');
        tx(String(shown), lx + lw - 16, y + 30, 56, auto ? '#ffe08a' : '#ffffff', 'right');
        if (auto && nt) tx('WHILE YOU SLEEP', lx + 14, y + 56, 26, '#cfe9ff');
        return shown; }
      var a = lane(Y + 82, 'YOU, TAPPING', 0, KN.YOU_PER_MIN, YOU_P, false), b = lane(Y + 250, 'AUTO', 0, KN.AUTO_PER_MIN, AUTO_P, true);
      if (lt >= RUN) { var pu = ease((lt - RUN) / 300); plate(X + 100, Y + 210, W - 200, 60, 'gold'); tx('AUTO: ' + (KN.AUTO_PER_MIN / KN.YOU_PER_MIN).toFixed(1).replace('.0', '') + 'x MORE', X + W / 2, Y + 238, Math.round(lerp(26, 34, pu)), '#3a1d00', 'center', '#fff1b8'); }
      if (!owned()) { buyBtn(X + 20, Y + 418, W - 40, 92, 'AUTO FISH, FOREVER', { shine: ((t / 3000) % 1) });
        if (!trying(t)) goldBtn('try', X + 90, Y + 518, W - 180, 48, 'TRY FREE 20 s'); }
      else tx('AUTO IS ON', X + W / 2, Y + 500, 44, '#ffe08a', 'center');
      if (owned()) thanks(t - S.buyAt, X + W / 2, Y + 500);
      dock();
    } });

  /* 4. THE NEIGHBOUR: on the next pier another player sleeps in his hammock while HIS rod fishes by itself; his pile and his number grow. A sign on his pier says what it is and what it costs. Size: a plate on an object in the world. */
  TAKES.push({ id: 'neighbour', name: 'NEIGHBOUR', size: 'plate on an object (in the world)',
    strip: { base: 4400, hover: 'sign', hoverT: 7600 }, buyStrip: 8000,
    draw: function (t) {
      var me = heroModel(t, heroWins()); base(t); pier(226, 320, 0, 92);
      var nN = KN.NEIGHBOUR_BASE + Math.floor(t / AUTO_P), sig = Math.max(hvl('sign'), hvl('buy'), hv('try')), DY = 92 * A, i, u;
      // his pile of crates: grows while he sleeps
      var crN = Math.min(15, 6 + Math.floor(t / 3000));
      for (i = 0; i < crN; i++) crate(948 + (i % 3) * 38 + (Math.floor(i / 3) % 2) * 6, DY - 34 - Math.floor(i / 3) * 34, 34, 30);
      for (i = 0; i < 6; i++) fishOut(952 + i * 18, DY - 34 - Math.ceil(crN / 3) * 34 - 4 - (i % 2) * 6, FC[i], 3, i % 2 === 1);
      // hammock between two posts, BRINEJACK asleep in it
      var hx0 = 1084, hx1 = 1236, hy = DY - 30; R(hx0 - 4, hy - 64, 8, 94, '#5a3618'); R(hx1 - 4, hy - 64, 8, 94, '#5a3618');
      var sw = Math.round(Math.sin(t / 700) * 3);
      for (i = 0; i <= 20; i++) { u = i / 20; R(snap(lerp(hx0, hx1, u), 4), snap(hy - 56 + Math.sin(Math.PI * u) * 34 + sw, 4), 8, 8, '#e8d8b0'); }
      PEOPLE.draw(g, NB, (hx0 + hx1) / 2, hy - 2 + sw, { size: 'small', anim: owned() && t - S.buyAt > 400 ? 'wave' : 'sleep', tick: Math.floor(t / 200), k: 4 });
      for (i = 0; i <= 20; i++) { u = i / 20; R(snap(lerp(hx0, hx1, u), 4), snap(hy - 36 + Math.sin(Math.PI * u) * 36 + sw, 4), 8, 8, '#c8b080'); }
      // his rod in a holder at the near end of his pier, leaning over the gap, fishing by itself; the reel is the one rainbow thing on screen
      var rx = 924, uu = (t % AUTO_P) / AUTO_P, bite = uu > 0.78, tip = [852, DY - 150 + (bite ? 18 : 0)], bobx = 852, boby = SURF * A + 8;
      R(rx - 6, DY - 60, 12, 60, '#5a3618'); line(rx + 6, DY - 40, tip[0], tip[1], '#6a3d1a', 6);
      for (i = 0; i < 9; i++) R(rx - 12 + (i % 3) * 8, DY - 64 + Math.floor(i / 3) * 8, 8, 8, RB[(i + Math.floor(t / 110)) % 6]);
      line(tip[0], tip[1], bobx, boby - 4, 'rgba(255,255,255,0.9)', 4); bobber(bobx, boby, bite ? 8 : 0);
      if (uu < 0.45) { var q = arc(bobx, boby - 20, 990, DY - 40 - Math.ceil(crN / 3) * 34, ease(uu / 0.45), 120); fishOut(q[0], q[1], FC[Math.floor(t / AUTO_P) % 6], 4, false); if (uu < 0.2) ring(bobx, boby, 12 + uu * 200, '#ffffff', 4); }
      // name and number over him
      plate(1000, 96, 264, 96, 'navy'); tx('BRINEJACK', 1132, 126, 30, '#ffffff', 'center'); tx('AWAY 3 h', 1132, 160, 26, '#aeb8e8', 'center');
      plate(1000, 200, 264, 56, 'navy'); fishOut(1020, 218, '#ffb347', 4); tx('+' + fmt(nN), 1244, 228, 34, '#ffe08a', 'right');
      // our hero looks over: a thought bubble now and then (and always while the sign is hovered)
      var think = (t % 9000) > 5200 || sig > 0.3; drawHero(t, me);
      if (think && !owned()) { var bx = 92 * A - 20, byy = 99 * A - 260; R(bx + 70, byy + 160, 12, 12, '#ffffff'); R(bx + 90, byy + 140, 16, 16, '#ffffff'); plate(bx, byy, 250, 120, 'navy', { edge: '#ffffff', fill: '#ffffff' });
        for (i = 0; i < 5; i++) crate(bx + 20 + (i % 3) * 40, byy + 70 - Math.floor(i / 3) * 34, 34, 28); PEOPLE.draw(g, ME, bx + 190, byy + 104, { size: 'small', anim: 'sleep', tick: Math.floor(t / 200), k: 2 }); tx('MINE TOO?', bx + 190, byy + 22, 26, '#3a1d00', 'center', '#ffffff'); }
      // the sign: a board hung under his pier on two ropes, the price nailed to it
      if (!owned()) {
        var sx = 940, sy = 420 - Math.round(sig * 4), sw2 = Math.round(Math.sin(t / 900) * 2);
        R(sx + 40, DY + 20, 4, sy - DY - 20, '#e8d8b0'); R(sx + 236, DY + 20, 4, sy - DY - 20, '#e8d8b0');
        plate(sx + sw2, sy, 280, 76, 'wood'); tx('AUTO ROD: FISHES ALONE', sx + 140 + sw2, sy + 36, 28, '#fff4d8', 'center', '#3b2412');
        hit('sign', sx, sy, 280, 76);
        buyBtn(sx + 20 + sw2, sy + 88, 240, 60, null, { psz: 30, noLift: true });
        if (sig > 0.4 && !trying(t)) { plate(sx - 330, sy - 10, 300, 104, 'navy'); tx('YOUR ROD CAN DO', sx - 180, sy + 24, 28, '#ffffff', 'center'); tx('THIS WHILE YOU SLEEP', sx - 180, sy + 58, 28, '#ffffff', 'center'); goldBtn('try', sx - 305, sy + 108, 250, 56, 'TRY FREE 20 s'); }
      }
      counter(me.n, 'FISH', { badge: owned() ? 'AUTO ON' : null }); tryPlate(t, 380, 20);
      if (owned()) { var dd = t - S.buyAt; if (dd > 400) { plate(1000, 268, 264, 52, 'navy'); tx('WELCOME, MATE!', 1132, 294, 28, '#ffe08a', 'center'); } thanks(dd, 640, 300, 'YOUR ROD FISHES ALONE NOW'); }
      dock();
    } });

  /* 5. TONIGHT: a small moon plate on the deck; pressing it plays ONE NIGHT with AUTO over the whole screen: the clock runs 8 h, you sleep, the rod fishes, crates stack to the sky, and the morning number lands. Size: whole-screen moment (player-caused). */
  var NIGHT_MS = 9000;
  TAKES.push({ id: 'tonight', name: 'TONIGHT', size: 'whole screen (opened from the deck)',
    strip: { open: 800, base: 800 + 2400, hover: 'buy', hoverT: 800 + 10600 }, stripPre: { base: 1000, hover: 'open', hoverT: 3400 }, buyStrip: 11800,
    draw: function (t) {
      var me = heroModel(t, heroWins()), op = S.openAt > -1e8 && t >= S.openAt && !(S.noAt > S.openAt && t >= S.noAt) && !(S.tryAt > S.openAt && t >= S.tryAt);
      if (owned() && t - S.buyAt > KN.THANKS_MS) op = false;
      if (!op) {
        var near = hv('open'); base(t, { night: near * 0.5 }); drawHero(t, me);
        counter(me.n, 'FISH', { badge: owned() ? 'AUTO ON' : null }); tryPlate(t, 380, 20);
        dock({ right: 1 });
        if (!owned()) { var bx = 1000, by = 612; plate(bx, by - Math.round(near * 4), 264, 96, 'navy', { fill: near > 0.5 ? '#121a42' : '#1b2246' });
          var my = by + 12 - Math.round(near * 4); for (var r = -12; r <= 12; r += 4) { var hw = Math.round(Math.sqrt(144 - r * r)); R(bx + 40 - hw, my + 20 + r, hw * 2, 4, '#eef2ff'); } R(bx + 40, my + 8, 16, 16, near > 0.5 ? '#121a42' : '#1b2246');
          if ((t % 2400) < 200) spark(bx + 74, my + 6, '#ffe9a8');
          tx('AUTO TONIGHT', bx + 160, my + 16, 28, '#ffffff', 'center'); price(bx + 160, my + 56, 26, 'center');
          hit('open', bx, by, 264, 96);
          if (near > 0.3) { plate(bx - 20, by - 80, 284, 56, 'navy'); tx('SEE YOUR NIGHT', bx + 122, by - 52, 30, '#ffe08a', 'center'); }
        }
        return;
      }
      var d = t - S.openAt, u = cl(d / NIGHT_MS), n = u < 0.15 ? u / 0.15 : u < 0.8 ? 1 : 1 - (u - 0.8) / 0.2;
      base(t, { night: n });
      // fast clock: the rod casts every 300 ms, a fish leaps every time; crates stack up from the deck to the sky
      var cnt = Math.round(NIGHT_FISH * u), crN = Math.min(48, Math.floor(48 * u));
      for (var i = 0; i < crN; i++) { var col = i % 6, row = Math.floor(i / 6); crate(122 * A + col * 44 + (row % 2) * 8, DECKY * A - 40 - row * 38, 40, 34); }
      var p = heroAt(), cu = (d % 300) / 300; line(p[0] + 24, p[1] - 30, p[0] + 88, p[1] - 96 + (cu > 0.7 ? 14 : 0), '#6a3d1a', 4); R(p[0] + 20, p[1] - 40, 8, 40, '#3a2010'); rline(p[0] + 88, p[1] - 96, p[0] + 124, SURF * A + 4, t, 4); bobber(p[0] + 124, SURF * A + 8, cu > 0.7 ? 8 : 0);
      PEOPLE.draw(g, ME, p[0] - 24, p[1], { size: 'small', anim: u < 0.08 || u > 0.96 ? 'sit' : 'sleep', tick: Math.floor(t / 200), k: 4 });
      for (i = 0; i < 3; i++) { var fu = ((d + i * 100) % 300) / 300, q = arc(p[0] + 124, SURF * A, 122 * A + 40 + (i * 70), DECKY * A - 60 - Math.floor(crN / 6) * 38, fu, 90); fishOut(q[0], q[1], FC[(Math.floor(d / 300) + i) % 6], 3, true); }
      // the movie frame: bars slide in
      var bar = Math.round(ease(d / 400) * 60); R(0, 0, 1280, bar, '#05040c'); R(0, 720 - bar - 120, 1280, bar + 120, '#05040c');
      var hr = (22 + Math.floor(u * KN.NIGHT_H)) % 24, mi = Math.floor((u * KN.NIGHT_H * 60) % 60 / 10) * 10;
      plate(500, 80, 280, 70, 'navy'); tx((hr < 10 ? '0' : '') + hr + ':' + (mi < 10 ? '0' : '') + mi, 640, 116, 52, '#ffffff', 'center');
      tx('ONE NIGHT WITH AUTO', 640, 30, 34, '#ffe08a', 'center');
      if (u < 1) { tx(fmt(cnt), 1000, 250, 80, '#ffffff', 'center'); tx('FISH WHILE YOU SLEEP', 1000, 310, 30, '#cfe9ff', 'center'); }
      else { var su = ease((d - NIGHT_MS) / 260), sz = Math.round(lerp(130, 92, su)); plate(760, 180, 480, 190, 'navy'); tx('BY MORNING', 1000, 222, 36, '#ffe08a', 'center'); tx(fmt(NIGHT_FISH), 1000, 290, sz, '#ffffff', 'center'); tx('FISH, ALL YOURS', 1000, 346, 30, '#cfe9ff', 'center'); }
      // price is on screen from the first frame of the moment
      if (!owned()) { buyBtn(330, 604, 400, 100, 'KEEP AUTO FISH', { shine: u >= 1 ? ((t / 2600) % 1) : null }); goldBtn('try', 760, 620, 260, 70, 'TRY FREE 20 s'); plate(1180, 16, 80, 64, 'navy'); tx('X', 1220, 46, 44, '#ffffff', 'center'); hit('no', 1180, 16, 80, 64); }
      if (owned()) thanks(t - S.buyAt, 530, 640, 'SLEEP WELL, CAPTAIN');
    } });

  /* 6. YOUR ROD, ALREADY: the plate sits where AUTO sits now (the deck). Every few seconds a rainbow thread runs from it to YOUR rod and the rod casts by itself once. Hover it and your own scene switches to AUTO as a live preview: you lean back asleep, the rod fishes, fish fly in. Size: small deck button, the whole scene answers. */
  TAKES.push({ id: 'yourrod', name: 'YOUR ROD', size: 'small deck button (the scene answers)',
    strip: { base: 6100, hover: 'buy', hoverT: 10400, hoverLen: 3200 }, buyStrip: 11000,
    draw: function (t) {
      var pv = hv('buy') > 0.5 && !owned(), wins = heroWins(), me = heroModel(t, wins);
      base(t);
      var p = heroAt(), pvN = 0;
      if (pv) { var d0 = t - S.hoverAt, cu = (d0 % AUTO_P) / AUTO_P; R(p[0] + 20, p[1] - 40, 8, 40, '#3a2010'); line(p[0] + 24, p[1] - 30, p[0] + 88, p[1] - 96 + (cu > 0.8 ? 16 : 0), '#6a3d1a', 4); rline(p[0] + 88, p[1] - 96, p[0] + 124, SURF * A + 4, t, 4); bobber(p[0] + 124, SURF * A + 8, cu > 0.8 ? 8 : 0);
        PEOPLE.draw(g, ME, p[0] - 24, p[1], { size: 'small', anim: 'sleep', tick: Math.floor(t / 200), k: 4 });
        pvN = Math.floor(d0 / AUTO_P); for (var k = Math.max(1, pvN - 1); k <= pvN; k++) { var dd = d0 - k * AUTO_P; if (dd >= 0 && dd < 650) { var q = arc(p[0] + 124, SURF * A - 10, CTR[0], CTR[1], ease(dd / 650), 140); fishOut(q[0] - 18, q[1] - 10, FC[k % 6], 4, true, 0.8); } }
        plate(380, 120, 520, 64, 'navy'); tx('THIS IS AUTO: YOU REST, IT FISHES', 640, 152, 28, '#ffffff', 'center');
      } else drawHero(t, me);
      // the idle pull: every 6 s a rainbow thread runs from the plate up to your rod, which casts by itself once and lands a ghost fish
      var ph = t % 6000;
      if (!owned() && !pv && t > 2000 && ph < 2200) { var bx = 1130, by = 612, tipx = p[0] + 88, tipy = p[1] - 96;
        if (ph < 800) { var uu = ease(ph / 800), n2 = 40; for (var i = 0; i < n2; i++) { var v = i / n2; if (v > uu) break; var pt = arc(bx, by, tipx, tipy, v, 240), sz = (uu - v) < 0.08 ? 16 : 8; R(snap(pt[0] - sz / 2, 4), snap(pt[1] - sz / 2, 4), sz, sz, RB[(i + Math.floor(t / 90)) % 6]); } }
        else { var fu = (ph - 800) / 1400, q2 = arc(p[0] + 124, SURF * A - 10, p[0] + 190, p[1] - 230, ease(fu), 60); if (ph < 1000) { line(tipx, tipy, tipx + 10, tipy - 30, '#ffffff', 4); } fishOut(q2[0], q2[1], '#cfe9ff', 6, false, 1 - fu * 0.5); tx('YOUR ROD, BY ITSELF!', q2[0] + 30, q2[1] - 34, 30, '#ffffff', 'center'); if (ph < 1200) { ring(p[0] + 124, SURF * A + 8, 10 + (ph - 800) / 4, '#ffffff', 4); ring(tipx, tipy, 8 + (ph - 800) / 6, RB[Math.floor(ph / 100) % 6], 8); } }
      }
      counter(me.n, 'FISH', { badge: owned() ? 'AUTO ON' : null });
      if (pv) { plate(340, 24, 240, 56, 'ghost'); tx('WITH AUTO +' + pvN, 460, 52, 28, '#cfe9ff', 'center'); }
      tryPlate(t, 380, 20);
      dock({ right: 1 });
      if (!owned()) { goldBtn('try', 860, 620, 180, 80, 'TRY', 'FREE 20 s'); var lift = Math.round(hv('buy') * 6);
        plate(1060, 612 - lift, 204, 96, 'robux', { shine: ((t / 3000) % 1), lit: pv }); tx('AUTO', 1162, 640 - lift, 34, '#ffffff', 'center'); price(1162, 680 - lift, 26, 'center'); hit('buy', 1060, 612, 204, 96); }
      else { plate(1060, 612, 204, 96, 'gold'); tx('AUTO ON', 1162, 660, 36, '#3a1d00', 'center', '#fff1b8'); thanks(t - S.buyAt, 1162, 600); }
    } });

  /* ======================= loop, input, switch ======================= */
  function frame(take) { S.hits = []; g.imageSmoothingEnabled = false; g.clearRect(0, 0, 1280, 720); try { TAKES[take - 1].draw(S.T); } catch (e) { S.errors.push(String(e && e.stack || e)); } }
  var last = null;
  function loop(now) { if (last == null) last = now; var dt = now - last; last = now; if (!S.paused) { S.T += Math.min(100, dt) * S.speed; S.frames++; if (dt > 25) S.slow++; } if (ready) frame(S.take); requestAnimationFrame(loop); }
  function fit() { var w = window.innerWidth, h = window.innerHeight - 44, sc = Math.min(w / 1280, h / 720); cv.style.width = Math.round(1280 * sc) + 'px'; cv.style.height = Math.round(720 * sc) + 'px'; cv.style.left = Math.round((w - 1280 * sc) / 2) + 'px'; cv.style.top = Math.round(44 + (h - 720 * sc) / 2) + 'px'; }
  function toStage(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height]; }
  function find(x, y) { for (var i = S.hits.length - 1; i >= 0; i--) { var h = S.hits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h.n; } return null; }
  cv.addEventListener('mousemove', function (e) { var p = toStage(e); S.mx = p[0]; S.my = p[1]; var n = find(p[0], p[1]); if (n !== S.hover) { if (S.hover) S.left[S.hover] = S.T; S.hover = n; S.hoverAt = S.T; } cv.style.cursor = n ? 'pointer' : 'default'; });
  cv.addEventListener('mouseleave', function () { if (S.hover) S.left[S.hover] = S.T; S.hover = null; });
  cv.addEventListener('click', function (e) { var p = toStage(e), n = find(p[0], p[1]); S.lastClick = n;
    if (n === 'buy' && !owned()) S.buyAt = S.T;
    else if (n === 'try' && !trying(S.T)) S.tryAt = S.T;
    else if (n === 'open') S.openAt = S.T;
    else if (n === 'no') S.noAt = S.T; });
  function setTake(n) { S.take = n; S.T = 0; S.tryAt = S.buyAt = S.openAt = S.noAt = -1e9; S.hover = null; S.left = {}; var bs = document.querySelectorAll('#bar button'); for (var i = 0; i < bs.length; i++) bs[i].className = (i + 1 === n) ? 'on' : ''; }
  var bar = document.getElementById('bar');
  TAKES.forEach(function (tk, i) { var b = document.createElement('button'); b.textContent = (i + 1) + ' ' + tk.name; b.onclick = function () { setTake(i + 1); }; bar.appendChild(b); });
  var rb = document.createElement('button'); rb.textContent = 'RESTART'; rb.onclick = function () { setTake(S.take); }; bar.appendChild(rb);
  var info = document.createElement('span'); info.className = 'r'; info.textContent = 'AUTO FISH  ·  family: SHOW IT WORKING  ·  keys 1-6'; bar.appendChild(info);
  window.addEventListener('keydown', function (e) { var n = +e.key; if (n >= 1 && n <= TAKES.length) setTake(n); });
  window.addEventListener('resize', fit); fit();

  /* robot hooks for check.js and strip.js */
  window.SHOW = { S: S, KN: KN, TAKES: TAKES, setTake: setTake, frame: frame,
    pause: function (v) { S.paused = v !== false; },
    seek: function (o) { S.T = o.T; S.hover = o.hover || null; S.hoverAt = o.hoverAt != null ? o.hoverAt : o.T - 600; S.tryAt = o.tryAt != null ? o.tryAt : -1e9; S.buyAt = o.buyAt != null ? o.buyAt : -1e9; S.openAt = o.openAt != null ? o.openAt : -1e9; S.noAt = o.noAt != null ? o.noAt : -1e9; S.left = {}; frame(S.take); },
    rect: function (n) { for (var i = S.hits.length - 1; i >= 0; i--) if (S.hits[i].n === n) return S.hits[i]; return null; },
    ready: function () { return ready; } };
  document.fonts.load('30px J').then(start, start);
  function start() { PEOPLE.ready(function (PP) { ME = PP.avatar(); DECK = PP.crewmate('brakka'); NB = PP.random(7); ready = true; setTake(1); }); }
  requestAnimationFrame(loop);
})();
