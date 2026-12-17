// deckboss.js: two invented DECK BOSSES filmed on the game's real deck with the real crew (Fable, 2026-12-16; MOCKUP footage, not in the game).
// The deck, mast, sky and crew are bitmaps captured read-only from the live fight page (deck-capture.js). Bosses: bosses.js (px.js rasteriser).
// World = 640 x 640 art px (the fight page's 640x360 backdrop sits at y 150..510; sky extended above, planks below for 9:16).
// 16:9 = the fight page's own framing at 2 screen px per art px; 9:16 = 360 x 640 art px at 3 screen px per art px. Every frame is a pure function of t.
(function () {
  'use strict';
  var H = PX.H, OYW = 150, GY = OYW + 251, IM = {}, CREW, cv, g, A, ag, L, lg, V, S, VX, VY, BX, RAIL = OYW + 199, tmp = document.createElement('canvas'), tmp2 = document.createElement('canvas'), boss, clip, VERT, HOLDS = [], TNOW = 0;
  function fl(u0, ms) { var rt = u0; HOLDS.forEach(function (h) { if (h[0] < u0) rt += h[1]; }); var a = TNOW - rt; return a >= 0 && a < (ms || 70); }   // a full-screen flash lasts ms of REAL time (not stretched by a hit-stop)
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function k(t, a, b) { return cl((t - a) / (b - a)); } function lerp(a, b, x) { return a + (b - a) * x; }
  function eo(x) { return 1 - (1 - x) * (1 - x); } function eio(x) { return x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x); } function back(x) { var c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function warp(t, holds) { var u = t; for (var i = 0; i < holds.length; i++) { var h = holds[i]; if (t > h[0]) u -= Math.min(h[1], t - h[0]); } return u; }   // hit-stop: real time -> scene time
  function hlen(holds) { return holds.reduce(function (a, h) { return a + h[1]; }, 0); }
  function img(n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { IM[n] = i; ok(); }; i.onerror = no; i.src = 'assets/' + n + '.png'; }); }
  function disc(c, cx, cy, r, col, al, comp) { c.save(); c.globalAlpha = al == null ? 1 : al; c.globalCompositeOperation = comp || 'source-over'; c.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); for (var y = -Math.floor(r); y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y)); c.fillRect(cx - w, cy + y, w * 2, 1); } c.restore(); }
  function ring(c, cx, cy, r, th, col, al, ys) { if (r <= 0) return; c.save(); c.globalAlpha = al; c.fillStyle = col; ys = ys || 1; cx = Math.round(cx); cy = Math.round(cy); var ri = Math.max(0, r - th); for (var y = -Math.floor(r * ys); y <= r * ys; y++) { var yy = y / ys, wo = Math.floor(Math.sqrt(Math.max(0, r * r - yy * yy))), wi = Math.abs(yy) < ri ? Math.floor(Math.sqrt(ri * ri - yy * yy)) : 0; if (wi > 0) { c.fillRect(cx - wo, cy + y, wo - wi, 1); c.fillRect(cx + wi, cy + y, wo - wi, 1); } else c.fillRect(cx - wo, cy + y, wo * 2, 1); } c.restore(); }
  function clipDisc(c, cx, cy, r) { c.beginPath(); cx = Math.round(cx); cy = Math.round(cy); for (var y = -Math.floor(r); y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y)); c.rect(cx - w, cy + y, w * 2, 1); } c.clip(); }
  function sparks(c, seed, n, x, y, age, life, sp, col, grav, sz) { if (age < 0 || age > life) return; c.fillStyle = col; for (var i = 0; i < n; i++) { var a = rnd(seed + i) * 6.283, v = sp * (0.4 + rnd(seed + i + 50) * 0.8), l = life * (0.5 + rnd(seed + i + 90) * 0.5); if (age > l) continue; var tt = age / 1000, s2 = (sz || 2) + (rnd(seed + i + 7) > 0.6 ? 1 : 0); c.fillRect(Math.round(x + Math.cos(a) * v * tt), Math.round(y + Math.sin(a) * v * tt * 0.8 + (grav || 0) * tt * tt), s2, s2); } }
  function shakeOf(u, t0, amp, dur) { var a = u - t0; if (a < 0 || a > dur) return [0, 0]; var m = amp * (1 - a / dur); return [Math.round(Math.sin(a / 21) * m), Math.round(Math.cos(a / 17) * m * 0.7)]; }
  function addSh(s, v) { s.shake[0] += v[0]; s.shake[1] += v[1]; }

  /* ---------------------------------------------------------------- the world pieces */
  var CR = ['sorrel', 'wren', 'captain'], HPW = { sorrel: 28, wren: 28, captain: 35 }, MAXHP = { sorrel: 640, wren: 720, captain: 1100 };
  function crewX(n) { var c = CREW[n]; return c.x + c.w / 2; }
  function drawCrew(c, s, u) { CR.forEach(function (n, i) { var m = CREW[n], st = s.crew[n], f = Math.floor(u / 100) % 22; if (f > 11) f = 22 - f; var x = Math.round(m.x + st.dx), y = Math.round(m.y + OYW + st.dy);
      disc2(c, m.x + st.dx + m.w / 2, OYW + 254, 13, 3, 'rgba(20,12,28,0.35)');
      if (st.flash > 0) { tmp.width = m.w; tmp.height = m.h; var tg = tmp.getContext('2d'); tg.drawImage(IM[n], f * m.w, 0, m.w, m.h, 0, 0, m.w, m.h); tg.globalCompositeOperation = 'source-atop'; tg.globalAlpha = st.flash; tg.fillStyle = st.fcol || '#FFF4D8'; tg.fillRect(0, 0, m.w, m.h); c.drawImage(tmp, x, y); }
      else c.drawImage(IM[n], f * m.w, 0, m.w, m.h, x, y, m.w, m.h);
      if (st.mark) st.mark(c, x + m.w / 2, y); }); }
  function disc2(c, cx, cy, rx, ry, col) { c.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); for (var y = -ry; y <= ry; y++) { var w = Math.floor(rx * Math.sqrt(1 - y * y / (ry * ry + 0.01))); c.fillRect(cx - w, cy + y, w * 2, 1); } }
  function hpBars(c, s) { CR.forEach(function (n) { var m = CREW[n], st = s.crew[n], w = HPW[n], x = Math.round(m.x + m.w / 2 - w / 2 + st.dx * 0.6), y = OYW + m.y - 16 + (n === 'captain' ? 2 : 0); c.fillStyle = '#140C1C'; c.fillRect(x - 1, y - 1, w + 2, 7); var fw = Math.round(w * st.hp), lw = Math.round(w * (st.lag == null ? st.hp : st.lag));
      if (lw > fw) { c.fillStyle = '#FFF4D8'; c.fillRect(x, y, lw, 5); } c.fillStyle = st.hp < 0.3 ? '#F0503C' : '#4ADE6A'; c.fillRect(x, y, fw, 5); c.fillStyle = st.hp < 0.3 ? '#FF9080' : '#B8F07C'; c.fillRect(x, y, fw, 1); if (fw > 1) { c.fillStyle = '#FFF4D8'; c.fillRect(x + fw - 1, y, 1, 5); } }); }
  function bossBar(c, s) { var b = s.bar; if (!b) return; var x = Math.round(s.boss.x - 34), y = Math.round(s.boss.y + (b.top || -140)); c.fillStyle = '#140C1C'; c.fillRect(x - 2, y - 2, 72, 10);
    for (var i = 0; i < 3; i++) { var sx = x + i * 23, fr = cl(b.hp * 3 - (2 - i)), lg2 = cl((b.lag == null ? b.hp : b.lag) * 3 - (2 - i)); fr = i < 2 ? cl(b.hp * 3 - i) : cl(b.hp * 3 - 2); lg2 = cl((b.lag == null ? b.hp : b.lag) * 3 - i); c.fillStyle = '#3A0A14'; c.fillRect(sx, y, 22, 6); if (lg2 > fr) { c.fillStyle = '#FFF4D8'; c.fillRect(sx, y, Math.round(22 * lg2), 6); } c.fillStyle = '#E8402C'; c.fillRect(sx, y, Math.round(22 * fr), 6); c.fillStyle = '#FF8A70'; c.fillRect(sx, y, Math.round(22 * fr), 2); } }
  function drawBoss(c, s) { var b = s.boss; if (!b.show) return null; var r = BOSSES[boss](b.pose); if (b.tint) r.px.tint(H(b.tint[0]), b.tint[1]); r.px.toCanvas(tmp2); var x = Math.round(b.x) - r.ox, y = Math.round(b.y) - r.oy; if (!b.behind) disc2(c, b.x, GY + 2, boss === 'toll' ? 30 : 24, 4, 'rgba(20,12,28,0.38)'); c.drawImage(tmp2, x, y);
    b.glowW = { x: x + r.ox + r.glow.x, y: y + r.oy + r.glow.y }; b.r = r; b.px0 = x + r.ox; b.py0 = y + r.oy; return r; }
  function glow(c, s) { var b = s.boss, G = b.glowW; if (!G || !b.show || !(b.glowK > 0)) return; var col = b.glowCol, kk = b.glowK, R = b.glowR || 34; disc(c, G.x, G.y, R * kk, col, 0.10, 'lighter'); disc(c, G.x, G.y, R * 0.6 * kk, col, 0.14, 'lighter'); disc(c, G.x, G.y, R * 0.3 * kk, col, 0.22, 'lighter'); }

  function frame(s, u) {
    var c = lg; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#2A1E44'; c.fillRect(0, 0, 640, OYW + 2); for (var i = 0; i < 70; i++) { c.fillStyle = i % 5 ? '#8A7AB0' : '#E8E0FF'; c.fillRect(Math.floor(rnd(i) * 640), Math.floor(rnd(i + 200) * (OYW + 30)), 1, 1); }
    c.drawImage(IM.sky, 0, OYW);
    s.behind.forEach(function (f) { f(c); });
    if (s.boss.behind) { drawBoss(c, s); glow(c, s); s.behind2.forEach(function (f) { f(c); }); }
    c.drawImage(IM.mast, 0, OYW); c.drawImage(IM.deck, 0, OYW);
    c.drawImage(IM.deck, 0, 230, 640, 130, 0, OYW + 360, 640, 130); c.fillStyle = 'rgba(20,12,28,0.16)'; c.fillRect(0, OYW + 360, 640, 130);
    s.mid.forEach(function (f) { f(c); });
    drawCrew(c, s, u);
    if (!s.boss.behind) { drawBoss(c, s); glow(c, s); }
    s.front.forEach(function (f) { f(c); });
    hpBars(c, s); bossBar(c, s);
    // dusk dims around the boss's light (flat steps), then the light gives the scene back in three flat rings
    c = ag; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(L, 0, 0);
    s.pools = (s.xpools || []).slice(); if (s.poolAt && s.boss.glowW) s.pools.push({ x: s.boss.glowW.x, y: s.boss.glowW.y, r: s.poolAt.r, col: s.poolAt.col, a: s.poolAt.a });
    if (s.dim > 0) { c.fillStyle = 'rgba(14,8,40,' + s.dim + ')'; c.fillRect(0, 0, 640, 640); (s.pools || []).forEach(function (p) { [[1, 0.38], [0.66, 0.62], [0.36, 1]].forEach(function (q) { if (p.r * q[0] < 2) return; c.save(); clipDisc(c, p.x, p.y, p.r * q[0]); c.globalAlpha = q[1] * (p.a == null ? 1 : p.a); c.drawImage(L, 0, 0); c.restore(); }); if (p.col) { disc(c, p.x, p.y, p.r * 0.66, p.col, 0.07, 'lighter'); disc(c, p.x, p.y, p.r * 0.36, p.col, 0.09, 'lighter'); } }); }
    s.top.forEach(function (f) { f(c); });
    if (s.full) { c.fillStyle = s.full[0]; c.globalAlpha = s.full[1]; c.fillRect(0, 0, 640, 640); c.globalAlpha = 1; }
    // to the screen: whole-number scale, whole art-pixel shake
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(A, VX, VY, V[0], V[1], 0, 0, cv.width, cv.height);
    if (s.shake[0] || s.shake[1]) g.drawImage(A, VX, VY, V[0], V[1], s.shake[0] * S, s.shake[1] * S, cv.width, cv.height);
    s.texts.forEach(function (f) { f(g); });
  }
  function SX(x) { return (x - VX) * S; } function SY(y) { return (y - VY) * S; }
  function txt(c, str, x, y, size, fill, stroke, lw, align) { c.font = Math.round(size) + "px 'Jersey 25', monospace"; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw || Math.max(5, size / 6) + 3; c.strokeStyle = stroke || '#140C1C'; c.strokeText(str, x, y); c.fillStyle = fill; c.fillText(str, x, y); }
  function num(s, u, t0, wx, wy, str, ours, big) { var a = u - t0; if (a < 0 || a > 1500) return; s.texts.push(function (c) { var pop = a < 130 ? lerp(1.7, 1, eo(a / 130)) : 1, size = (big ? 38 : 26) * (VERT ? 1.9 : 1) * pop, y = SY(wy) - eo(k(a, 0, 1100)) * 14 * S; c.globalAlpha = 1 - k(a, 1200, 1500); txt(c, str, SX(wx), y, size, ours ? '#FF8A7A' : '#FFF4D8', '#140C1C'); c.globalAlpha = 1; }); }
  function card(s, u, t0, name, sub, col) { var a = u - t0; if (a < 0) return; s.texts.push(function (c) { var vert = VERT, cx = vert ? 540 : 372, cy = vert ? 400 : 118, size = vert ? 168 : 100, pop = a < 150 ? lerp(1.6, 1, eo(a / 150)) : 1; c.font = size + "px 'Jersey 25', monospace"; var w = c.measureText(name).width, mw = vert ? 980 : 640; if (w > mw) size = Math.floor(size * mw / w);
      c.save(); c.translate(cx, cy); c.scale(pop, pop); c.fillStyle = 'rgba(14,8,40,0.62)'; c.fillRect(-2000, -size * 0.92, 4000, size * 1.84); c.fillStyle = col; c.fillRect(-2000, -size * 0.92, 4000, S * 2); c.fillRect(-2000, size * 0.92 - S * 2, 4000, S * 2);
      txt(c, 'NEW BOSS', 0, -size * 0.62, size * 0.3, col, '#140C1C', size * 0.07); txt(c, name, 0, -size * 0.02, size, '#FFF4D8', '#140C1C', size * 0.13); if (a > 260) txt(c, sub, 0, size * 0.62, size * 0.27, '#FFD9A0', '#140C1C', size * 0.07); c.restore(); }); }
  function plate(s, name, stage, flash) { s.texts.push(function (c) { var vert = VERT, w = vert ? 560 : 360, h = vert ? 92 : 62, x = (cv.width - w) / 2, y = vert ? 250 : 10, lb = Math.round(h * 0.42); c.fillStyle = '#140C1C'; c.fillRect(x - 4, y - 4, w + 8, h + 8); c.fillStyle = '#F2A33A'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#241426'; c.fillRect(x, y, w, h);
      var sw = h * 1.55; c.fillStyle = flash > 0 ? '#FFF4D8' : '#E0661E'; c.fillRect(x + 6, y + 6, sw, lb); txt(c, 'STAGE ' + stage, x + 6 + sw / 2, y + 6 + lb / 2 + 1, lb * 0.9, flash > 0 ? '#E0661E' : '#FFF4D8', '#140C1C', 3); txt(c, name, x + (w + sw) / 2 + 6, y + 6 + lb / 2 + 1, lb * 1.0, '#FFF4D8', '#140C1C', 3);
      var bx = x + 6, by = y + h - lb + 2, bw = w - 12, bh = lb - 10, hp = s.bar ? s.bar.hp : 1, lg2 = s.bar && s.bar.lag != null ? s.bar.lag : hp; c.fillStyle = '#140C1C'; c.fillRect(bx, by, bw, bh); c.fillStyle = '#FFF4D8'; c.fillRect(bx + 2, by + 2, (bw - 4) * lg2, bh - 4); c.fillStyle = '#F2832A'; c.fillRect(bx + 2, by + 2, (bw - 4) * hp, bh - 4); c.fillStyle = '#FFC070'; c.fillRect(bx + 2, by + 2, (bw - 4) * hp, 3); }); }
  function base() { var s = { behind: [], behind2: [], mid: [], front: [], top: [], texts: [], shake: [0, 0], dim: 0, crew: {}, boss: { show: true, x: BX, y: GY, pose: {}, glowK: 1 } }; CR.forEach(function (n) { s.crew[n] = { dx: 0, dy: 0, flash: 0, hp: 1 }; }); return s; }
  function knock(s, u, t0, n, amp, dur) { var a = u - t0; if (a < 0 || a > dur) return; s.crew[n].dx -= amp * (1 - eo(a / dur)); if (a < 90) s.crew[n].flash = 0.9; }
  function hop(s, u, t0, n, amp) { var a = (u - t0) / 260; if (a > 0 && a < 1) s.crew[n].dy -= amp * Math.sin(Math.PI * a); }
  function bellRings(c, x, y, u, t0, n, v, col, col2, r0, life) { for (var i = 0; i < n; i++) { var a = u - t0 - i * 85; if (a < 0 || a > life) continue; var r = (r0 || 14) + v * a / 1000, al = a > life * 0.7 ? 0.35 : a > life * 0.4 ? 0.6 : 0.9; ring(c, x, y, r, i === 0 ? 5 : 3, i % 2 ? col2 : col, al); } }

  /* ================================================================ OLD TOLL */
  var REST = { x: -30, y: -52, a: -100 }, WIND = { x: -39, y: -61, a: -152 }, HIT = { x: -29, y: -57, a: -80 };
  function hamL(a, b, x) { return { x: lerp(a.x, b.x, x), y: lerp(a.y, b.y, x), a: lerp(a.a, b.a, x) }; }
  function chain(c, x0, y0, x1, y1, sag) { for (var i = 0; i <= 26; i++) { var q = i / 26, x = lerp(x0, x1, q), y = lerp(y0, y1, q) + Math.sin(q * Math.PI) * sag; c.fillStyle = i % 2 ? '#9AA4B4' : '#4E586C'; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); c.fillStyle = '#0A1226'; c.fillRect(Math.round(x) - 1, Math.round(y) + 2, 3, 1); } }
  function tollChain(s) { s.behind.push(function (c) { var b = s.boss; if (!b.show) return; var rx = b.x - 3 + (b.pose.lean || 0) * 0.8, ry = b.y - 130 + (b.pose.sq || 0); chain(c, rx + 4, ry, BX + 150, RAIL + 26, 14); }); }
  var TOLL = {
    name: 'OLD TOLL', sea: 'THE SUNKEN MILE', col: '#5CF0DC',
    enter: { len: 3900, holds: [[1850, 130], [2630, 110]], f: function (u, s) {
      var b = s.boss, rise = eio(k(u, 200, 1200)), j = eio(k(u, 1400, 1850)), landed = u >= 1850; b.glowCol = '#19D3C5'; b.glowR = 40;
      b.behind = j < 0.4; b.x = lerp(BX + 26, BX, j); b.y = lerp(lerp(GY + 58, GY - 36, rise), GY, j) - 64 * Math.sin(Math.PI * j);
      var p = b.pose = { t: u, ham: REST, glow: u < 500 ? 0.6 : 1 }; p.sq = u < 1400 ? 5 * k(u, 1230, 1400) : landed ? 8 * (1 - eo(k(u, 1850, 2200))) : 0; if (rise < 1) p.hx = Math.round(Math.sin(u / 45)); b.glowK = 1 + 0.25 * Math.sin(u / 120) + (rise >= 1 && u < 1400 ? 0.5 : 0);
      tollChain(s);
      // the sea boils behind the rail while he climbs; water pours off the bell
      s.behind.push(function (c) { if (u > 1700) return; c.fillStyle = '#E8FFF9'; for (var i = 0; i < 26; i++) { var ph = (u / 420 + rnd(i)) % 1, x = BX + 26 + (rnd(i + 30) - 0.5) * 90, y = RAIL + 16 - ph * 34 * (0.4 + rnd(i + 60)); c.fillStyle = i % 3 ? '#BFE8F0' : '#E8FFF9'; c.fillRect(Math.round(x), Math.round(y), 2, 2); } bellRings(c, BX + 26, RAIL + 8, u, 0, 2, 90, '#7CF5E4', '#E8FFF9', 10, 700); });
      s.behind2.push(function (c) { if (rise <= 0.05 || u > 1500) return; for (var i = 0; i < 18; i++) { var ph = (u / 300 + rnd(i + 5)) % 1, x = b.x - 3 + (rnd(i + 80) - 0.5) * 60, y = b.y - 70 + ph * 46; c.fillStyle = i % 2 ? '#BFE8F0' : '#E8FFF9'; c.fillRect(Math.round(x), Math.round(y), 2, 4); } });
      if (landed) { addSh(s, shakeOf(u, 1850, 8, 480)); CR.forEach(function (n, i) { hop(s, u, 1850 + (2 - i) * 45, n, 7); });
        s.front.push(function (c) { var a = u - 1850; sparks(c, 11, 22, BX - 22, GY - 2, a, 520, 110, '#E8D8B8', 160, 2); sparks(c, 71, 22, BX + 22, GY - 2, a, 520, 110, '#C8A878', 160, 2); sparks(c, 140, 16, BX, GY - 20, a, 600, 150, '#BFE8F0', 260, 2); if (a < 260) ring(c, BX, GY + 1, 20 + a * 0.36, 4, '#E8D8B8', 0.8, 0.22); }); }
      // he tolls once
      if (u >= 2150) { var w = eio(k(u, 2150, 2520)), sw = k(u, 2560, 2630); p.ham = sw > 0 ? hamL(WIND, HIT, sw * sw) : hamL(REST, WIND, w); p.lean = 5 * w * (1 - sw); if (u >= 2630) { var a2 = u - 2630; p.ham = hamL(HIT, REST, eio(k(a2, 160, 620))); p.lean = 0; p.flash = 0.85 * (1 - k(a2, 0, 280)); p.hx = a2 < 300 ? Math.round(Math.sin(a2 / 14) * 2) : 0; b.glowK = 1 + 1.2 * (1 - k(a2, 0, 500));
          addSh(s, shakeOf(u, 2630, 6, 380)); CR.forEach(function (n) { knock(s, u, 2630 + (BX - crewX(n)) / 0.55, n, 7, 420); s.crew[n].flash = 0; });
          s.top.push(function (c) { bellRings(c, b.px0 - 22, b.py0 - 94, u, 2630, 4, 520, '#7CF5E4', '#E8FFF9', 16, 900); }); } }
      if (u >= 2780) { s.bar = { hp: 1, top: -148 }; card(s, u, 2780, 'OLD TOLL', 'BOSS OF THE SUNKEN MILE', '#5CF0DC'); addSh(s, shakeOf(u, 2780, 4, 200)); }
    } },
    attack: { len: 2600, holds: [[910, 140]], f: function (u, s) {
      var b = s.boss, p = b.pose = { t: u, ham: REST, bob: Math.sin(u / 240) > 0.3 ? 1 : 0 }; b.glowCol = '#19D3C5'; b.glowR = 40; tollChain(s); s.bar = { hp: 0.86, top: -148 }; plate(s, 'OLD TOLL', 'I');
      var w = eio(k(u, 300, 800)), sw = k(u, 850, 910), v = (BX - crewX('sorrel')) / 0.62;
      p.ham = sw > 0 ? hamL(WIND, HIT, sw * sw) : hamL(REST, WIND, w); p.lean = 6 * w * (1 - sw); if (u > 560 && u < 850) p.hx = Math.round(Math.sin(u / 16) * 1.4); b.glowK = 1 + 0.9 * w;
      if (u < 850 && u > 300) s.top.push(function (c) { var r = 46 * (1 - w); if (r > 6) ring(c, b.glowW.x, b.glowW.y, r + 12, 3, '#7CF5E4', 0.7); });
      if (u >= 910) { var a = u - 910; p.ham = hamL(HIT, REST, eio(k(a, 260, 800))); p.lean = 0; p.flash = 0.9 * (1 - k(a, 0, 320)); p.hx = a < 420 ? Math.round(Math.sin(a / 13) * 2.4 * (1 - a / 420)) : 0; b.glowK = 1 + 1.6 * (1 - k(a, 0, 700)); addSh(s, shakeOf(u, 910, 9, 520)); if (fl(910)) s.full = ['#7CF5E4', 0.16];
        var bx0 = BX - 25, by0 = GY - 95;
        s.top.push(function (c) { bellRings(c, bx0, by0, u, 910, 5, v, '#7CF5E4', '#E8FFF9', 12, 1100); sparks(c, 300, 18, bx0, by0, a, 420, 170, '#E8FFF9', 0, 2); });
        var dm = { captain: '-412', wren: '-356', sorrel: '-331' }, hp = { captain: 0.62, wren: 0.5, sorrel: 0.48 };
        CR.forEach(function (n, i) { var th = 910 + (BX - 25 - crewX(n) - 12) / v * 1000, ah = u - th; if (ah < 0) return; knock(s, u, th, n, 15, 560); hop(s, u, th, n, 5); s.crew[n].hp = hp[n]; s.crew[n].lag = lerp(1, hp[n], eo(k(ah, 180, 620))); addSh(s, shakeOf(u, th, 4, 160)); num(s, u, th, crewX(n), OYW + CREW[n].y + 4, dm[n], true, n === 'captain');
          s.front.push(function (c) { sparks(c, 400 + i * 40, 12, crewX(n), OYW + CREW[n].y + 30, ah, 360, 120, i % 2 ? '#7CF5E4' : '#E8FFF9', 120, 2); }); }); }
    } },
    stage: { len: 2400, holds: [[1050, 120]], f: function (u, s) {
      var b = s.boss, p = b.pose = { t: u, ham: REST }; b.glowCol = '#19D3C5'; b.glowR = 40; tollChain(s);
      var hp = lerp(0.72, 0.667, k(u, 0, 60)); s.bar = { hp: hp, lag: lerp(0.72, 0.667, eo(k(u, 200, 600))), top: -148 }; var st2 = u >= 1500; plate(s, 'OLD TOLL', st2 ? 'II' : 'I', st2 && u < 1640 ? 1 : 0);
      num(s, u, 0, BX - 6, GY - 120, '1,204', false, true); if (u < 160) b.tint = ['#FFF4D8', 0.8 * (1 - u / 160)];
      var stg = eo(k(u, 0, 300)) * (1 - eio(k(u, 1100, 1450))); p.lean = -7 * stg; b.x = BX + 5 * stg; p.sq = 3 * stg;
      var steps = u < 350 ? 0 : u < 560 ? 0.34 : u < 770 ? 0.67 : 1; p.crack = steps; [350, 560, 770].forEach(function (t0, i) { addSh(s, shakeOf(u, t0, 3, 140)); if (u >= t0 && u < t0 + 110) p.hx = Math.round(Math.sin(u / 12) * 2); s.front.push(function (c) { sparks(c, 500 + i * 30, 7, BX - 8 + stg * 5, GY - 100, u - t0, 380, 90, '#FFD98A', 240, 2); }); });
      p.glow = u < 1050 ? (u > 350 && Math.floor(u / 75) % 2 ? 0.3 : 1) : 1; b.glowK = p.glow;
      if (u >= 1050) { var a = u - 1050; p.crackHot = a < 260; p.eye = lerp(0.12, 1, eo(k(a, 80, 380))); p.tent = back(k(a, 60, 620)); p.lookx = -2; p.looky = 1; p.flash = 0.7 * (1 - k(a, 0, 240)); p.flashCol = H('#7CF5E4'); b.glowK = 1.2 + 1.3 * (1 - k(a, 0, 600)); if (fl(1050)) s.full = ['#19D3C5', 0.16]; addSh(s, shakeOf(u, 1050, 8, 420));
        s.front.push(function (c) { sparks(c, 600, 26, b.glowW.x, b.glowW.y, a, 620, 210, '#E8FFF9', 320, 2); sparks(c, 660, 14, b.glowW.x, b.glowW.y, a, 620, 150, '#19D3C5', 320, 3); }); }
      if (st2) { var a2 = u - 1500, up = eo(k(a2, 0, 160)) * (1 - eio(k(a2, 420, 760))); p.ham = hamL(REST, { x: -34, y: -74, a: -112 }, up); p.sq = -3 * up; addSh(s, shakeOf(u, 1500, 7, 520)); CR.forEach(function (n) { knock(s, u, 1500 + (BX - crewX(n)) / 0.6, n, 9, 480); s.crew[n].flash = 0; });
        s.top.push(function (c) { bellRings(c, b.px0 - 6, b.py0 - 96, u, 1500, 4, 560, '#7CF5E4', '#E8FFF9', 20, 800); }); if (u >= 1900) { p.round = 1; p.lookx = 0; p.looky = 0; } }
    } }
  };

  /* ================================================================ MOTHER LANTERN */
  var LREST = { x: -56, y: -100 };
  function pool(s, r, col, a) { s.poolAt = { r: r, col: col, a: a }; }
  function mlFinish() {}
  function veilFly(c, x, y, a) { var q = a / 1000, px = x + 210 * q, py = y - 90 * q + 150 * q * q, fl = Math.sin(a / 60) * 4; c.fillStyle = '#0A1226'; poly(c, [[px - 13, py - 15 + fl], [px + 17, py - 9], [px + 25, py + 21 - fl], [px + 5, py + 37], [px - 9, py + 15]]); c.fillStyle = '#F6F8EE'; poly(c, [[px - 11, py - 12 + fl], [px + 15, py - 7], [px + 22, py + 19 - fl], [px + 5, py + 33], [px - 7, py + 14]]); c.fillStyle = '#C9DAD4'; poly(c, [[px + 9, py - 6], [px + 15, py - 7], [px + 22, py + 19 - fl], [px + 13, py + 24]]); }
  function poly(c, p) { var q = new PX(1, 1); var ys = p.map(function (a) { return a[1]; }), y0 = Math.floor(Math.min.apply(null, ys)), y1 = Math.ceil(Math.max.apply(null, ys)), n = p.length; for (var y = y0; y <= y1; y++) { var yc = y + 0.5, xs = []; for (var i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (a, b) { return a - b; }); for (var j = 0; j + 1 < xs.length; j += 2) c.fillRect(Math.round(xs[j]), y, Math.round(xs[j + 1]) - Math.round(xs[j]), 1); } }
  function burst(c, x, y, r, col) { c.fillStyle = col; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + 0.2, r2 = i % 2 ? r : r * 0.55; poly(c, [[x + Math.cos(a - 0.3) * r * 0.3, y + Math.sin(a - 0.3) * r * 0.3], [x + Math.cos(a) * r2, y + Math.sin(a) * r2], [x + Math.cos(a + 0.3) * r * 0.3, y + Math.sin(a + 0.3) * r * 0.3]]); } disc(c, x, y, r * 0.34, col); }
  var LANT = {
    name: 'MOTHER LANTERN', sea: 'THE LAMPLESS DEEP', col: '#FFB84A',
    enter: { len: 3900, holds: [[2750, 110]], f: function (u, s) {
      var b = s.boss, front = u >= 2290, rise = eio(k(u, 1350, 2200)), gl = eo(k(u, 2290, 2750)); b.glowCol = '#FFA62E'; b.glowK = 0; b.behind = !front;
      s.dim = u < 250 ? 0.1 : u < 600 ? 0.2 : u < 1000 ? 0.3 : 0.38;
      b.x = lerp(BX + 30, BX, gl); b.y = lerp(lerp(GY + 92, GY - 26, rise), GY, gl);
      var orb = { x: lerp(BX + 44, BX - 30, eio(k(u, 0, 1300))), y: RAIL - lerp(46, 70, eio(k(u, 0, 1300))) + Math.round(Math.sin(u / 250) * 4) }, ol = { x: orb.x - b.x, y: orb.y - b.y - 11 }, kk = eio(k(u, 1500, 2250)), fw = eo(k(u, 2290, 2700));
      var p = b.pose = { t: u, lure: { x: lerp(lerp(ol.x, LREST.x, kk), -70, fw), y: lerp(lerp(ol.y, LREST.y, kk), -82, fw) }, jaw: lerp(0.12, 1, eo(k(u, 2400, 2740))), lean: 0.95 * fw, arm: 0.55 * fw };
      var flr = u >= 2230 && u < 2330; pool(s, flr ? 120 : 74 + Math.round(Math.sin(u / 200) * 3), '#FFA62E'); if (fl(2230, 100)) s.full = ['#FFB84A', 0.14];
      if (u >= 2750) { var a = u - 2750; p.jaw = lerp(1, 0.45, eio(k(a, 350, 800))); p.lean = lerp(0.95, 0.5, eio(k(a, 350, 800))); p.arm = lerp(0.55, 0.2, eio(k(a, 350, 800))); addSh(s, shakeOf(u, 2750, 7, 480)); CR.forEach(function (n) { knock(s, u, 2750 + (BX - crewX(n)) / 0.7, n, 9, 500); s.crew[n].flash = 0; });
        s.top.push(function (c) { bellRings(c, b.px0 + b.r.head.x, b.py0 + b.r.head.y, u, 2750, 4, 480, '#FFE08A', '#FFA62E', 10, 800); }); }
      if (u >= 2950) { s.bar = { hp: 1, top: -150 }; card(s, u, 2950, 'MOTHER LANTERN', 'BOSS OF THE LAMPLESS DEEP', '#FFB84A'); addSh(s, shakeOf(u, 2950, 4, 200)); }
      // the sea is disturbed where she waits
      s.behind.push(function (c) { if (u > 2300) return; for (var i = 0; i < 14; i++) { var ph = (u / 600 + rnd(i)) % 1; c.fillStyle = '#BFA8D8'; c.fillRect(Math.round(BX + 30 + (rnd(i + 30) - 0.5) * 70), Math.round(RAIL + 14 - ph * 12), 2, 1); } });
      mlFinish(s);
    } },
    attack: { len: 2900, holds: [[1200, 170]], f: function (u, s) {
      var b = s.boss, p = b.pose = { t: u }; b.glowK = 0; s.dim = 0.34; s.bar = { hp: 0.9, top: -150 }; plate(s, 'MOTHER LANTERN', 'I');
      var cap = s.crew.captain, home = crewX('captain'), tx = BX - 60, walk = eio(k(u, 480, 1130)), cx = lerp(home, tx, walk), ext = eio(k(u, 220, 560));
      var lw = { x: cx + 24, y: GY - 74 + Math.round(Math.sin(u / 180) * 2) }, ll = { x: lw.x - BX, y: lw.y - GY - 11 }, rear = eio(k(u, 800, 1100));
      p.lure = { x: lerp(LREST.x, ll.x, ext), y: lerp(LREST.y, ll.y, ext) }; p.lean = lerp(0.25, -0.35, rear); p.rise = 9 * rear; p.jaw = lerp(0.15, 1, rear); p.arm = rear; p.arc = -10 * ext;
      if (u < 1130) { cap.dx = cx - home; if (walk > 0 && walk < 1) cap.dy = -Math.abs(Math.sin(u / 85)) * 2; if (u > 420) cap.mark = function (c, x, y) { for (var i = 0; i < 3; i++) { var a = u / 160 + i * 2.1; c.fillStyle = '#0A1226'; c.fillRect(Math.round(x + Math.cos(a) * 12) - 2, Math.round(y - 3 + Math.sin(a) * 3) - 2, 5, 5); c.fillStyle = i ? '#FFE08A' : '#FFA62E'; c.fillRect(Math.round(x + Math.cos(a) * 12) - 1, Math.round(y - 3 + Math.sin(a) * 3) - 1, 3, 3); } }; }
      pool(s, 70, '#FFA62E');
      if (u >= 1100) { var up = eo(k(u, 1100, 1190)); p.lure = { x: lerp(ll.x, -26, up), y: lerp(ll.y, -160, up) }; p.arc = 0; if (u < 1200) { cap.dx = tx - home; cap.mark = function (c, x, y) { c.fillStyle = '#0A1226'; c.fillRect(x - 3, y - 17, 6, 12); c.fillRect(x - 3, y - 4, 6, 5); c.fillStyle = '#FFF4D8'; c.fillRect(x - 2, y - 16, 4, 10); c.fillRect(x - 2, y - 3, 4, 3); }; } }
      if (u >= 1130) { var ln = k(u, 1130, 1200); p.lean = lerp(-0.35, 1.55, ln * ln); p.hy = 22 * ln * ln; p.hx = -10 * ln * ln; p.rise = 9 * (1 - ln); p.jaw = ln < 1 ? 1 : 0; p.arm = 1 - ln; }
      if (u >= 1200) { var a = u - 1200, bk = eio(k(a, 120, 620)); p.lean = lerp(1.55, 0.3, bk); p.hy = 22 * (1 - bk); p.hx = -10 * (1 - bk); p.rise = 0; p.arm = 0.3 * bk; p.jaw = a < 120 ? 0 : (a < 1100 ? 0.22 + 0.2 * Math.sin(a / 55) : 0.2); p.lure = { x: lerp(-26, LREST.x, eio(k(a, 300, 900))), y: lerp(-160, LREST.y, eio(k(a, 300, 900))) };
        var fk = eo(k(a, 0, 620)); cap.dx = lerp(tx - home, 0, fk); cap.dy = -40 * Math.sin(Math.PI * fk); cap.flash = a < 130 ? 1 : (a < 620 && Math.floor(a / 60) % 2 ? 0.6 : 0); cap.fcol = a < 130 ? '#FFF4D8' : '#FF8A7A'; cap.hp = 0.12; cap.lag = lerp(1, 0.12, eo(k(a, 250, 800)));
        addSh(s, shakeOf(u, 1200, 10, 560)); if (fl(1200)) s.full = ['#FFB84A', 0.16]; knock(s, u, 1230, 'wren', 6, 400); knock(s, u, 1260, 'sorrel', 6, 400); s.crew.wren.flash = 0; s.crew.sorrel.flash = 0;
        num(s, u, 1200, tx + 2, GY - 78, '-968', true, true);
        s.xpools = [{ x: tx, y: GY - 34, r: 60 * (1 - k(a, 0, 300)), a: 1 }];
        s.top.push(function (c) { if (a < 190) burst(c, tx, GY - 34, 20 + a * 0.16, a < 80 ? '#FFFBE0' : '#FFE08A'); sparks(c, 800, 22, tx, GY - 34, a, 520, 190, '#FFF6D6', 260, 2); sparks(c, 850, 12, tx, GY - 34, a, 520, 150, '#FF8A7A', 260, 3); if (a < 300) ring(c, tx, GY - 34, 18 + a * 0.4, 4, '#FFE08A', 0.8); }); }
      mlFinish(s);
    } },
    stage: { len: 2500, holds: [[1200, 130]], f: function (u, s) {
      var b = s.boss, p = b.pose = { t: u, lure: LREST }; b.glowK = 0; var hp = lerp(0.72, 0.667, k(u, 0, 60)); s.bar = { hp: hp, lag: lerp(0.72, 0.667, eo(k(u, 200, 600))), top: -150 }; var st2 = u >= 1200; plate(s, 'MOTHER LANTERN', st2 ? 'II' : 'I', st2 && u < 1340 ? 1 : 0);
      num(s, u, 0, BX - 10, GY - 126, '2,750', false, true); if (u < 160) b.tint = ['#FFF4D8', 0.8 * (1 - u / 160)];
      var rec = eo(k(u, 0, 280)); p.lean = lerp(0.3, -0.3, rec); p.jaw = lerp(0.2, 0.7, rec) * (1 - k(u, 600, 900) * 0.7); b.x = BX + 4 * rec; addSh(s, shakeOf(u, 0, 4, 200));
      var lit = u < 250 ? 1 : u < 600 ? (Math.floor(u / 70) % 2 ? 0.3 : 1) : 0; p.lit = lit; s.dim = u < 600 ? 0.34 : 0.62;
      if (lit > 0) pool(s, 70 * (lit < 1 ? 0.6 : 1), '#FFA62E');
      if (u >= 660 && !st2) { p.eyes = []; s.xpools = []; for (var i = 0; i < 9; i++) p.eyes.push(k(u, 680 + i * 52, 760 + i * 52)); p.lookx = -1; }
      if (st2) { var a = u - 1200, grow = back(k(a, 0, 380)); p.col = 'c'; p.lit = 1; p.veil = 0; p.rise = 15 * grow; p.spread = cl(grow); p.arm = lerp(1, 0.38, eio(k(a, 260, 620))) * cl(grow); p.jaw = lerp(1, 0.6, eio(k(a, 500, 900))); p.lean = lerp(-0.3, 0.45, eo(k(a, 0, 300))); p.lure = { x: lerp(LREST.x, -62, cl(grow)), y: lerp(LREST.y, -112, cl(grow)) };
        p.eyes = []; for (i = 0; i < 9; i++) p.eyes.push(a > 640 && a < 760 && (i % 3) === (Math.floor(a / 40) % 3) ? 0.3 : 1); if (a >= 800) { p.round = 1; }
        s.dim = 0.38; pool(s, a < 110 ? 130 : 78, '#FF3E5A'); if (fl(1200)) s.full = ['#FF3E5A', 0.16]; addSh(s, shakeOf(u, 1200, 9, 560)); CR.forEach(function (n) { knock(s, u, 1200 + (BX - crewX(n)) / 0.7, n, 10, 520); s.crew[n].flash = 0; });
        s.front.push(function (c) { if (a < 900) veilFly(c, BX + 8, GY - 118, a); });
        s.top.push(function (c) { bellRings(c, b.px0 + b.r.head.x, b.py0 + b.r.head.y, u, 1200, 4, 500, '#FF9AA6', '#FF3E5A', 12, 800); sparks(c, 900, 20, b.glowW.x, b.glowW.y, a, 560, 180, '#FFB0B8', 120, 2); }); }
      mlFinish(s);
      if (p.eyes && !st2) s.top.push(function (c) { /* the eyes glow by themselves in the dark */ var r = b.r; if (!r) return; r.eyes.forEach(function (e) { if (e.o < 0.5) return; var x = b.px0 + e.x, y = b.py0 + e.y; disc(c, x, y, 7, '#FF3E5A', 0.16, 'lighter'); c.fillStyle = '#2C0A22'; c.fillRect(Math.round(x) - 4, Math.round(y) - 2, 8, 5); c.fillStyle = '#FF3E5A'; c.fillRect(Math.round(x) - 3, Math.round(y) - 1, 6, 3); c.fillStyle = '#2C0A22'; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 1, 3); }); });
    } }
  };
  var DEFS = { toll: TOLL, lantern: LANT };

  /* ---------------------------------------------------------------- public */
  var DB = window.DB = { LEN: 0,
    setup: function (o) { cv = o.canvas; boss = o.boss || 'toll'; clip = o.clip || 'enter'; var vert = !!o.vertical; VERT = vert; S = vert ? 4 : 2; V = vert ? [270, 480] : [640, 360]; BX = vert ? 292 : 452; VX = vert ? 76 : 0; VY = vert ? 103 : OYW; cv.width = V[0] * S; cv.height = V[1] * S; g = cv.getContext('2d');
      A = document.createElement('canvas'); A.width = 640; A.height = 640; ag = A.getContext('2d'); L = document.createElement('canvas'); L.width = 640; L.height = 640; lg = L.getContext('2d'); ag.imageSmoothingEnabled = lg.imageSmoothingEnabled = false;
      var d = DEFS[boss][clip]; DB.LEN = d.len + hlen(d.holds); DB.def = DEFS[boss];
      return Promise.all(['sky', 'mast', 'deck', 'sorrel', 'wren', 'captain'].map(img).concat([fetch('assets/crew.json').then(function (r) { return r.json(); }).then(function (j) { CREW = j; }), document.fonts.load("40px 'Jersey 25'")])); },
    draw: function (t) { var d = DEFS[boss][clip]; t = Math.max(0, Math.min(DB.LEN, t)); HOLDS = d.holds; TNOW = t; var u = warp(t, d.holds), s = base(); d.f(u, s); frame(s, u); if (s.boss.behind === undefined) s.boss.behind = false; }
  };
})();
