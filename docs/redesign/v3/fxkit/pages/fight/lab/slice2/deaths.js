/* RARE DEATHS (brief 080, lane B). EXT.death = { pick(info) -> null | { ms, slow?, key, name, draw(ctx, tMs, info) } }.
   Eight deaths, drawn on the full 1280x720 canvas at fractional positions with easing. Each one takes three snapshots of the enemy
   through info.body (idle, hurt, and a white copy made here) on its first frame, then moves and cuts those snapshots.
   pick: crit 50 % (cut / shatter / pin), overkill 70 % (launch / punt), last 100 % (last), plain 3 % (bones / balloon);
   never for a boss, never two starts within 2500 ms (info.now in world ms if given, else performance.now()).
   Every death is 500-900 ms, keeps its pixels inside y 92-516 and uses at most 24 particles (checked by run-deaths.js). */
(function () {
  'use strict';
  var EXT = window.EXT = window.EXT || {};
  var SW = 400, SH = 360, PX = 200, PY = 330;        // snapshot canvas: the feet sit at (PX, PY)
  var Y_TOP = 92, Y_BOT = 516, RAIL = { x: 1120, y: 330 };
  var INK = '#140C1C';
  var GAP_MS = 2500, P = { crit: 0.5, overkill: 0.7, last: 1, plain: 0.03 };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function U(t, t0, len) { return clamp((t - t0) / len, 0, 1); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eback(u) { u = clamp(u, 0, 1); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }
  function bounceOut(u) { u = clamp(u, 0, 1); var n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375; return n * (u -= 2.625 / d) * u + 0.984375; }
  function rng(seed) { var s = (seed >>> 0) || 7; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(str) { var h = 2166136261; str = String(str); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* ---------- snapshots of the enemy's own sprite */
  function snap(info, pose) {
    var c = document.createElement('canvas'); c.width = SW; c.height = SH; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    info.body(g, PX, PY, { pose: pose, rot: 0, sx: 1, sy: 1, alpha: 1, tint: null, clip: null }); return c;
  }
  function silhouette(src, col) {
    var c = document.createElement('canvas'); c.width = SW; c.height = SH; var g = c.getContext('2d');
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, SW, SH); return c;
  }
  function measure(c, info) {
    var d = c.getContext('2d').getImageData(0, 0, SW, SH).data, t = 1e9, l = 1e9, r = -1, b = -1, x, y;
    for (y = 0; y < SH; y++) for (x = 0; x < SW; x++) if (d[(y * SW + x) * 4 + 3] > 40) { if (y < t) t = y; if (y > b) b = y; if (x < l) l = x; if (x > r) r = x; }
    if (r < 0) { var h = info.h || 120; return { l: PX - h * 0.3, r: PX + h * 0.3, t: PY - h, b: PY }; }
    return { l: l, r: r + 1, t: t, b: b + 1 };
  }
  function prep(st, info) {
    if (st.ready) return; st.ready = true;
    st.idle = snap(info, 'idle'); st.hurt = snap(info, 'hurt'); st.white = silhouette(st.hurt, '#F4F7FF');
    st.bb = measure(st.hurt, info); st.back = info.facing === 1 ? -1 : 1;   // "back" = away from the captain (he looks left: back is +x)
    st.X = info.x; st.F = info.feetY; st.rnd = rng(hash(info.id) ^ hash(st.key));
  }
  // snapshot point (a, b) -> stage point
  function S(st, a, b) { return [st.X + a - PX, st.F + b - PY]; }
  /* draw a snapshot: pivot (px, py) in snapshot coords lands on stage (x, y), then rot / scale around it; poly clips in snapshot coords */
  function put(ctx, img, o) {
    var a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0.004) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(o.x, o.y); if (o.rot) ctx.rotate(o.rot); ctx.scale(o.sx || 1, o.sy || 1); ctx.translate(-o.px, -o.py);
    if (o.poly) { ctx.beginPath(); o.poly.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.clip(); }
    ctx.drawImage(img, 0, 0); ctx.restore();
  }
  function rectPoly(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
  function sq(ctx, x, y, w, h, col, a) { if (a <= 0.004) return; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.globalAlpha = 1; }
  function disc(ctx, x, y, r, col, a) { if (a <= 0.004 || r <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; }
  function star4(ctx, x, y, r, col, a) {   // a four-point glint
    if (a <= 0.004 || r <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.22, y - r * 0.22); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.22, y + r * 0.22); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.22, y + r * 0.22); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.22, y - r * 0.22);
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
  /* sparks: born at t0, fly with gravity (analytic, no stepping) */
  function mkSparks(st, n, x, y, spread, up, cols) {
    var r = st.rnd, a = []; for (var i = 0; i < n; i++) { var ang = -Math.PI / 2 + (r() - 0.5) * spread; var sp = up * (0.55 + r() * 0.6);
      a.push({ x: x + (r() - 0.5) * 10, y: y + (r() - 0.5) * 10, vx: Math.cos(ang) * sp + st.back * 40, vy: Math.sin(ang) * sp, life: 240 + r() * 160, c: cols[i % cols.length] }); }
    return a;
  }
  function drawSparks(ctx, list, t, t0, g) {
    list.forEach(function (p) { var a = t - t0; if (a < 0 || a > p.life) return; var s = a / 1000, u = a / p.life;
      var x = p.x + p.vx * s, y = Math.min(Y_BOT - 4, p.y + p.vy * s + 0.5 * g * s * s); sq(ctx, x, y, 4 - 2 * u, 3 - u, p.c, 1 - u * u); });
  }

  /* =========================================================== 1. CLEAN CUT (crit): a blade line, the upper half slides off along it */
  function dCut(ctx, t, info, st) {
    var b = st.bb, bk = st.back, cx = (b.l + b.r) / 2, cy = b.t + (b.b - b.t) * 0.44, W = b.r - b.l;
    var dx = Math.cos(0.45) * bk, dy = Math.sin(0.45);                      // the cut runs down toward his back
    var P1 = [cx - dx * 300, cy - dy * 300], P2 = [cx + dx * 300, cy + dy * 300];
    var up = [P1, P2, [P2[0], P2[1] - 600], [P1[0], P1[1] - 600]], lo = [P1, P2, [P2[0], P2[1] + 600], [P1[0], P1[1] + 600]];
    var C = S(st, cx, cy), fade = 1 - U(t, 650, 150), img = t < 50 ? st.white : st.hurt;
    if (!st.sp) st.sp = mkSparks(st, 7, C[0], C[1], 2.4, 260, ['#FFF2C8', '#FFD27A', '#F4F7FF']);
    // lower half: stands, then buckles and tips back
    var lu = eio(U(t, 270, 360)); put(ctx, img, { px: cx, py: b.b, x: st.X + cx - PX, y: st.F + b.b - PY, sy: 1 - 0.36 * lu, sx: 1 + 0.06 * lu, rot: bk * 0.32 * lu, poly: lo, alpha: fade });
    // upper half: slides along the line (ease-in), then drops to the deck turning over
    var su = ei(U(t, 50, 300)), slide = 40 * su, fu = U(t, 350, 380), drop = Math.max(0, (st.F - 30) - (C[1] + dy * slide));
    var ux = C[0] + dx * slide + bk * 14 * eo(fu), uy = C[1] + dy * slide + drop * bounceOut(fu);
    put(ctx, img, { px: cx, py: cy, x: ux, y: uy, rot: bk * (0.2 * su + 1.25 * eio(fu)), poly: up, alpha: fade });
    // the blade line (the only bright thing, 110 ms)
    if (t < 120) { var la = 1 - U(t, 30, 90), gr = eo(U(t, 0, 50)), L = (W * 0.75 + 26) * gr;
      ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = la; ctx.strokeStyle = '#FFE9A8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(C[0] - dx * L, C[1] - dy * L); ctx.lineTo(C[0] + dx * L, C[1] + dy * L); ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    drawSparks(ctx, st.sp, t, 20, 1100);
  }

  /* =========================================================== 2. FROST SHATTER (crit): white for 120 ms, cracks, then 16 pieces fall */
  function dShatter(ctx, t, info, st) {
    var b = st.bb, bk = st.back, r = st.rnd, i, j;
    if (!st.pc) {   // a 4 x 4 grid with jittered inner corners: no gaps between pieces
      var C = 4, R = 4, x0 = b.l - 2, x1 = b.r + 2, y0 = b.t - 2, y1 = b.b + 1, cw = (x1 - x0) / C, ch = (y1 - y0) / R, v = [];
      for (j = 0; j <= R; j++) { v.push([]); for (i = 0; i <= C; i++) { var jx = (i > 0 && i < C) ? (r() - 0.5) * cw * 0.55 : 0, jy = (j > 0 && j < R) ? (r() - 0.5) * ch * 0.55 : 0; v[j].push([x0 + i * cw + jx, y0 + j * ch + jy]); } }
      st.pc = []; var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      for (j = 0; j < R; j++) for (i = 0; i < C; i++) { var q = [v[j][i], v[j][i + 1], v[j + 1][i + 1], v[j + 1][i]], px = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, py = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, s0 = S(st, px, py);
        st.pc.push({ q: q, px: px, py: py, x0: s0[0], y0: s0[1], vx: (px - mx) * 3.2 + bk * (40 + r() * 70), vy: -(90 + r() * 170) - (my - py) * 0.6, w: (r() - 0.5) * 9, floor: st.F - 5 - r() * 6 }); }
      st.cr = []; for (i = 0; i < 6; i++) st.cr.push([lerp(b.l, b.r, r()), lerp(b.t, b.b, r())]);
    }
    if (t < 120) {   // frozen: a white-blue silhouette, the cracks run across it
      put(ctx, st.white, { px: PX, py: PY, x: st.X, y: st.F });
      var cu = eo(U(t, 40, 80)), c0 = S(st, (b.l + b.r) / 2, b.t + (b.b - b.t) * 0.4);
      if (cu > 0) { ctx.save(); ctx.strokeStyle = '#7F9CC8'; ctx.lineWidth = 1.5; ctx.beginPath(); st.cr.forEach(function (p) { var s = S(st, p[0], p[1]); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(lerp(c0[0], s[0], cu), lerp(c0[1], s[1], cu)); }); ctx.stroke(); ctx.restore(); }
      return;
    }
    var s = (t - 120) / 1000, G = 1500, wa = 1 - eo(U(t, 120, 260)), fade = 1 - U(t, 640, 180);
    st.pc.forEach(function (p) {
      var y = p.y0 + p.vy * s + 0.5 * G * s * s, x = p.x0 + p.vx * s, rot = p.w * s;
      if (y > p.floor) {   // one bounce, then it lies on the deck
        var th = (-p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * G * (p.floor - p.y0)))) / G, vb = -0.3 * (p.vy + G * th), s2 = s - th;
        y = Math.min(p.floor, p.floor + vb * s2 + 0.5 * G * s2 * s2); x = p.x0 + p.vx * th + p.vx * 0.35 * s2; rot = p.w * th + p.w * 0.2 * s2;
      }
      put(ctx, st.hurt, { px: p.px, py: p.py, x: x, y: y, rot: rot, poly: p.q, alpha: fade });
      put(ctx, st.white, { px: p.px, py: p.py, x: x, y: y, rot: rot, poly: p.q, alpha: fade * wa });
    });
  }

  /* =========================================================== 3. PINNED (crit): a blade-flash runs him through, holds him on his toes, then he folds */
  function dPin(ctx, t, info, st) {
    var b = st.bb, bk = st.back, H = b.b - b.t, cx = (b.l + b.r) / 2, P = S(st, cx, b.t + H * 0.4);
    var vx = bk * 0.95, vy = 0.31, lift = t < 330 ? 6 * eo(U(t, 0, 90)) : 6 * (1 - ei(U(t, 330, 60))), trem = t < 330 ? Math.sin(t * 0.9) * 1.4 * (1 - t / 330) : 0;
    var cu = eio(U(t, 390, 260)), fade = 1 - U(t, 590, 170);
    if (!st.sp) st.sp = mkSparks(st, 6, P[0], P[1], 2.0, 220, ['#FFE9A8', '#F4F7FF']);
    put(ctx, t < 50 ? st.white : st.hurt, { px: cx, py: b.b, x: st.X + cx - PX + trem + bk * 6 * cu, y: st.F + b.b - PY - lift - 9 * cu, sy: 1 - 0.66 * cu, sx: 1 + 0.18 * cu, rot: bk * (0.07 * eo(U(t, 0, 90)) * (1 - cu) + 0.28 * cu), alpha: fade });
    // the blade: a long tapered sliver that stabs in from his front, stays, then fades
    var ba = t < 300 ? 1 : 1 - U(t, 300, 80); if (ba > 0) {
      var e = eo(U(t, 0, 70)), L1 = 70, L2 = 48 * e, hx = P[0] - vx * L1, hy = P[1] - vy * L1 - lift, tx = P[0] + vx * L2, ty = P[1] + vy * L2 - lift, nx = -vy * 3, ny = vx * 3 * bk * bk;
      ctx.save(); ctx.globalAlpha = ba * 0.95; ctx.fillStyle = '#FFF1C4'; ctx.beginPath(); ctx.moveTo(hx + nx, hy + ny); ctx.lineTo(tx, ty); ctx.lineTo(hx - nx, hy - ny); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke(); ctx.restore();
      star4(ctx, P[0], P[1] - lift, 18 * eback(U(t, 0, 140)) * (1 - U(t, 160, 120)), '#FFF4D0', 0.95 * ba);
    }
    drawSparks(ctx, st.sp, t, 30, 1000);
  }

  /* =========================================================== 4. OVER THE RAIL (overkill): launched in a spinning arc over the enemy ship's rail, a splash behind it */
  function dLaunch(ctx, t, info, st) {
    var b = st.bb, bk = st.back, cx = (b.l + b.r) / 2, cy = (b.t + b.b) / 2, H = b.b - b.t, c0 = S(st, cx, cy);
    var E = [RAIL.x + 52, RAIL.y + 150], Q = [lerp(c0[0], E[0], 0.55) + 30, Math.max(Y_TOP + H * 0.62 - 120, 40)];
    function at(tt) { var u = U(tt, 70, 580); u = 0.2 * eo(u) + 0.8 * u; var a = (1 - u) * (1 - u), m = 2 * u * (1 - u), z = u * u;
      return { x: a * c0[0] + m * Q[0] + z * E[0], y: a * c0[1] + m * Q[1] + z * E[1], rot: bk * 2.6 * Math.PI * u, k: 1 - 0.2 * clamp((tt - 70) / 580, 0, 1) }; }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.rect(RAIL.x - 25, RAIL.y, 1280 - RAIL.x + 25, 720 - RAIL.y); ctx.clip('evenodd');   // behind the rail he is hidden
    if (t < 70) { var sq0 = eo(t / 70); put(ctx, t < 50 ? st.white : st.hurt, { px: cx, py: b.b, x: st.X + cx - PX, y: st.F + b.b - PY, sx: 1 + 0.12 * sq0, sy: 1 - 0.12 * sq0 }); }
    else if (t < 660) {
      [70, 35].forEach(function (d, i) { if (t - d < 70) return; var g = at(t - d); put(ctx, st.hurt, { px: cx, py: cy, x: g.x, y: g.y, rot: g.rot, sx: g.k, sy: g.k, alpha: i ? 0.2 : 0.12 }); });
      var p = at(t); put(ctx, st.hurt, { px: cx, py: cy, x: p.x, y: p.y, rot: p.rot, sx: p.k, sy: p.k });
    }
    // the splash behind the rail
    if (t >= 600) { var su = U(t, 600, 300), r = st.rnd; if (!st.dr) { st.dr = []; for (var i = 0; i < 9; i++) st.dr.push({ vx: (r() - 0.5) * 150, vy: -(170 + r() * 170), x: E[0] + (r() - 0.5) * 20 }); }
      var s = (t - 600) / 1000; st.dr.forEach(function (d) { var y = RAIL.y + 4 + d.vy * s + 0.5 * 1300 * s * s; sq(ctx, d.x + d.vx * s, y, 4, 4, '#CFE3F2', 0.8 * (1 - su)); });
      ctx.globalAlpha = 0.6 * (1 - su); ctx.fillStyle = '#B8D4EA'; ctx.beginPath(); ctx.ellipse(E[0], RAIL.y + 2, 10 + 22 * eo(su), 4 + 14 * eo(U(t, 600, 120)) * (1 - su), 0, Math.PI, 0); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /* =========================================================== 5. PUNTED (overkill): straight up and out of the band; his hat floats down for 600 ms */
  function dPunt(ctx, t, info, st) {
    var b = st.bb, H = b.b - b.t, cx = (b.l + b.r) / 2, hatB = b.t + H * 0.2, r = st.rnd;
    var rise = st.F - Y_TOP + 40, ru = U(t, 60, 260), off = rise * (ru * ru * 0.35 + 0.65 * eo(ru));
    var sqz = t < 60 ? eo(t / 60) : 1 - eo(U(t, 60, 120)), str = 0.22 * eo(U(t, 60, 90)) * (1 - U(t, 200, 100));
    var DET = 140, bodyY = function (tt) { var u = U(tt, 60, 260); return st.F - rise * (u * u * 0.35 + 0.65 * eo(u)); };
    ctx.save(); ctx.beginPath(); ctx.rect(0, Y_TOP, 1280, Y_BOT - Y_TOP); ctx.clip();
    if (t < 340) put(ctx, t < 50 ? st.white : st.hurt, { px: cx, py: b.b, x: st.X + cx - PX, y: st.F + b.b - PY - off, sx: 1 + 0.16 * sqz - 0.14 * str, sy: 1 - 0.2 * sqz + str, rot: Math.sin(t / 40) * 0.05, poly: t >= DET ? rectPoly(b.l - 8, hatB, b.r + 8, b.b + 4) : null });
    // speed streaks under him
    if (t > 80 && t < 360) { var la = 1 - U(t, 220, 140); for (var i = 0; i < 3; i++) { var lx = st.X + (i - 1) * 16, ly1 = st.F + b.b - PY - off + 10, ly0 = Math.min(st.F, ly1 + 40 + i * 12); ctx.globalAlpha = 0.35 * la; ctx.fillStyle = '#E8E0D0'; ctx.fillRect(lx - 1, ly1, 2, Math.max(0, ly0 - ly1)); } ctx.globalAlpha = 1; }
    // dust where he stood
    if (!st.du) { st.du = []; for (i = 0; i < 5; i++) st.du.push({ vx: (i - 2) * 38 + (r() - 0.5) * 20, r: 5 + r() * 4 }); }
    st.du.forEach(function (d) { var u = U(t, 60, 300); if (u <= 0 || u >= 1) return; disc(ctx, st.X + d.vx * eo(u) * 0.9, st.F - 6 - 10 * eo(u), d.r * (0.6 + u), '#B89C7C', 0.5 * (1 - u)); });
    // the ping where he leaves the band
    if (t > 290 && t < 470) star4(ctx, st.X + cx - PX, Y_TOP + 14, 16 * eback(U(t, 290, 90)) * (1 - U(t, 380, 90)), '#FFE9B0', 0.9);
    // the hat (top 20 % of the body box): pops off, then floats down swaying and lands
    if (t >= DET) {
      var hp = [cx, (b.t + hatB) / 2], hY0 = bodyY(DET) + hp[1] - PY, hTop = Math.max(Y_TOP + 26, hY0 - 40), hL = st.F - (hatB - b.t) / 2 - 1;
      var fu = U(t, 300, 600), y = t < 300 ? lerp(hY0, hTop, eo(U(t, DET, 160))) : lerp(hTop, hL, 0.25 * fu + 0.75 * eio(fu));
      var sw = Math.sin(fu * Math.PI * 2.5) * (1 - fu * 0.7), land = U(t, 870, 30);
      put(ctx, st.hurt, { px: hp[0], py: hp[1], x: st.X + cx - PX + 22 * sw + 6 * fu * st.back, y: y, rot: 0.42 * Math.sin(fu * Math.PI * 2.5 + 0.7) * (1 - fu) + (t < 300 ? 0.6 * eo(U(t, DET, 160)) * st.back : 0), poly: rectPoly(b.l - 8, b.t - 6, b.r + 8, hatB), sy: 1 - 0.1 * Math.sin(land * Math.PI) });
    }
    ctx.restore();
  }

  /* =========================================================== 6. THE LAST ONE (last): slow world, he spins, drops to his knees, falls, a ring of dust */
  function dLast(ctx, t, info, st) {
    var b = st.bb, bk = st.back, cx = (b.l + b.r) / 2, H = b.b - b.t, r = st.rnd;
    var su = U(t, 0, 320), spin = Math.cos(eio(su) * Math.PI * 2), hop = 10 * Math.sin(su * Math.PI);
    var ku = eback(U(t, 320, 150)), fu = ei(U(t, 560, 160)), fade = 1 - U(t, 760, 140);
    var sx = (t < 320 ? (Math.abs(spin) < 0.06 ? 0.06 * (spin < 0 ? -1 : 1) : spin) : 1) * (1 + 0.04 * ku), sy = 1 - 0.24 * clamp(ku, 0, 1.2) * (1 - fu * 0.4);
    var rot = -bk * 0.14 * clamp(ku, 0, 1) * (1 - fu) + bk * 1.48 * fu + (t > 480 && t < 560 ? Math.sin((t - 480) / 80 * Math.PI) * 0.03 : 0);
    // the ring that marks the last one (soft, 160 ms)
    if (t < 180) { var ru = eo(t / 180); ctx.save(); ctx.globalAlpha = 0.5 * (1 - ru); ctx.strokeStyle = '#FFF0C8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(st.X, st.F - H * 0.5, 30 + 60 * ru, (H * 0.5 - 6) * (0.7 + 0.3 * ru), 0, 0, 6.2832); ctx.stroke(); ctx.restore(); }
    var lie = fu > 0 ? (bk > 0 ? b.r - cx : cx - b.l) * Math.sin(Math.abs(rot)) * 0.55 + 16 * fu : 0;   // the side he falls on would sink through the deck: lift him by it
    put(ctx, t < 50 ? st.white : st.hurt, { px: cx, py: b.b, x: st.X + cx - PX, y: st.F + b.b - PY - hop - lie, sx: sx, sy: sy, rot: rot, alpha: fade });
    // the dust ring where he lands
    if (t >= 700) { var du = U(t, 700, 200), lx = st.X + bk * H * 0.55 * 0.76;
      ctx.save(); ctx.globalAlpha = 0.5 * (1 - du); ctx.strokeStyle = '#C8B090'; ctx.lineWidth = 4 * (1 - du) + 1; ctx.beginPath(); ctx.ellipse(lx, st.F - 2, 18 + 74 * eo(du), 5 + 9 * eo(du), 0, 0, 6.2832); ctx.stroke(); ctx.restore();
      if (!st.du) { st.du = []; for (var i = 0; i < 12; i++) st.du.push({ a: i / 12 * 6.2832 + r() * 0.3, r: 4 + r() * 4 }); }
      st.du.forEach(function (d) { var rr = 18 + 84 * eo(du); disc(ctx, lx + Math.cos(d.a) * rr, st.F - 7 + Math.sin(d.a) * rr * 0.09 - 6 * du, d.r * (0.7 + 0.5 * du), '#B89C7C', 0.55 * (1 - du)); });
    }
  }

  /* =========================================================== 7. BONE PILE (plain, funny): he puffs up, POP, a pile of bones, his hat drops on the skull, the jaw clacks */
  function bone(ctx, x, y, len, rot, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); var h = len / 2;
    ctx.fillStyle = INK; ctx.fillRect(-h, -4, len, 8); [[-h, -3.5], [-h, 3.5], [h, -3.5], [h, 3.5]].forEach(function (k) { ctx.beginPath(); ctx.arc(k[0], k[1], 5, 0, 6.2832); ctx.fill(); });
    ctx.fillStyle = '#D8C8A4'; ctx.fillRect(-h, -2.5, len, 5); [[-h, -3.5], [-h, 3.5], [h, -3.5], [h, 3.5]].forEach(function (k) { ctx.beginPath(); ctx.arc(k[0], k[1], 3.5, 0, 6.2832); ctx.fill(); });
    ctx.fillStyle = '#B8A684'; ctx.fillRect(-h + 3, 1, len - 6, 1.5); ctx.restore();
  }
  function skull(ctx, x, y, jaw, rot, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -4, 14, 0, 6.2832); ctx.fill(); ctx.fillRect(-9, 2, 18, 9 + jaw);
    ctx.fillStyle = '#DCCDAA'; ctx.beginPath(); ctx.arc(0, -4, 12, 0, 6.2832); ctx.fill(); ctx.fillRect(-7, 2, 14, 3); ctx.fillRect(-7, 5 + jaw, 14, 4);
    ctx.fillStyle = INK; ctx.fillRect(-7, -5, 5, 6); ctx.fillRect(2, -5, 5, 6); ctx.fillRect(-1, 2, 2, 3); ctx.fillStyle = '#B8A684'; ctx.fillRect(-5, 5 + jaw, 1, 3); ctx.fillRect(-1, 5 + jaw, 1, 3); ctx.fillRect(3, 5 + jaw, 1, 3); ctx.restore();
  }
  function dBones(ctx, t, info, st) {
    var b = st.bb, bk = st.back, cx = (b.l + b.r) / 2, H = b.b - b.t, hatB = b.t + H * 0.2, r = st.rnd, X = st.X, F = st.F;
    var fade = 1 - U(t, 690, 160);
    if (t < 120) { var iu = eo(U(t, 0, 110)); put(ctx, t < 40 ? st.white : st.hurt, { px: cx, py: b.b, x: X + cx - PX, y: F + b.b - PY, sx: 1 + 0.2 * iu + Math.sin(t / 12) * 0.02, sy: 1 - 0.12 * iu }); }
    // the pop: a ring and 8 puffs
    var pu = U(t, 110, 420), C = [X, F - H * 0.45];
    if (t >= 110) {
      if (pu < 0.4) { var ru = pu / 0.4; ctx.save(); ctx.globalAlpha = 0.7 * (1 - ru); ctx.strokeStyle = '#F2EADC'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(C[0], C[1], 14 + 46 * eo(ru), 0, 6.2832); ctx.stroke(); ctx.restore(); }
      if (!st.pf) { st.pf = []; for (var i = 0; i < 8; i++) st.pf.push({ a: i / 8 * 6.2832 + r() * 0.4, d: 30 + r() * 26, r: 7 + r() * 6 }); }
      st.pf.forEach(function (p) { var e = eo(pu); disc(ctx, C[0] + Math.cos(p.a) * p.d * e, C[1] + Math.sin(p.a) * p.d * e * 0.8 - 10 * pu, p.r * (0.6 + 0.7 * e), '#CFC6B8', 0.62 * (1 - pu)); });
    }
    if (t >= 110) {   // the pile
      var gu = eback(U(t, 110, 160)), a = fade;
      ctx.save(); ctx.translate(X, F - 4); ctx.scale(gu, gu);
      bone(ctx, -14, -2, 34, 0.25, a); bone(ctx, 12, -2, 30, -0.35, a); bone(ctx, -2, -9, 28, 0.05 * bk, a); bone(ctx, 20, -10, 18, 1.1, a);
      ctx.restore();
      var ku = U(t, 120, 260), sy = F - 30 - 46 * (1 - bounceOut(ku)), jaw = t > 430 && t < 680 ? Math.max(0, Math.sin((t - 430) / 250 * Math.PI * 4)) * 3 : 0;
      skull(ctx, X - 2 * bk, sy, jaw, (1 - ku) * 0.5 * bk, a);
      // his hat (top 20 % of his body box) drops onto the skull
      var hu = U(t, 200, 300), hp = [cx, (b.t + hatB) / 2], hy = lerp(F - H * 0.9, sy - 18, bounceOut(hu));
      put(ctx, st.idle, { px: hp[0], py: hp[1], x: X + 1 * bk, y: hy, rot: -0.18 * bk * eo(hu), poly: rectPoly(b.l - 8, b.t - 6, b.r + 8, hatB), alpha: a });
    }
  }

  /* =========================================================== 8. BALLOON (plain, funny): he inflates round, then zips away deflating, loops, and is gone */
  function dBalloon(ctx, t, info, st) {
    var b = st.bb, bk = st.back, cx = (b.l + b.r) / 2, cy = (b.t + b.b) / 2, H = b.b - b.t, c0 = S(st, cx, cy), r = st.rnd;
    var iu = eback(U(t, 0, 200)), wob = t < 220 ? Math.sin(t / 22) * 0.03 * (1 - t / 220) : 0;
    var fu = U(t, 200, 640), fe = 0.35 * fu + 0.65 * eio(fu), k = (1 + 0.18 * iu) * (1 - 0.8 * fe), fade = 1 - U(t, 780, 100);
    function pos(u) { var e = 0.35 * u + 0.65 * eio(u); return [c0[0] + bk * Math.min(210, bk > 0 ? 1215 - c0[0] : c0[0] - 60) * e + Math.sin(u * 15) * 26 * (1 - u * 0.5), c0[1] - (c0[1] - (Y_TOP + 40)) * (0.6 * e + 0.4 * u) + Math.cos(u * 11) * 14 * (1 - u)]; }
    var p = pos(fu); p[1] -= (k - 1) * (b.b - cy) * (1 - fu) + 3 * (1 - fu); var rot = t < 200 ? wob : Math.sin(fu * 19) * 0.7 + bk * fu * 0.8;
    // puffs of air left behind
    if (!st.pf) { st.pf = []; for (var i = 0; i < 10; i++) st.pf.push({ t0: 230 + i * 50, r: 3 + r() * 3 }); }
    st.pf.forEach(function (q) { var a = t - q.t0; if (a < 0 || a > 260) return; var u0 = U(q.t0, 200, 640), pp = pos(u0), u = a / 260; disc(ctx, pp[0] - bk * 6, pp[1] + 10 * k + 8 * u, q.r * (0.7 + u), '#D8D2C8', 0.5 * (1 - u)); });
    put(ctx, t < 40 ? st.white : st.hurt, { px: cx, py: cy, x: p[0], y: p[1], sx: k * (1 + 0.12 * iu * (1 - fu)) + wob, sy: k * (1 - 0.04 * iu) - wob, rot: rot, alpha: fade });
  }

  var DEF = [
    { key: 'cut', name: 'CLEAN CUT', cause: 'crit', ms: 800, parts: 7, fn: dCut },
    { key: 'shatter', name: 'FROST SHATTER', cause: 'crit', ms: 820, parts: 16, fn: dShatter },
    { key: 'pin', name: 'PINNED', cause: 'crit', ms: 760, parts: 6, fn: dPin },
    { key: 'launch', name: 'OVER THE RAIL', cause: 'overkill', ms: 900, parts: 9, fn: dLaunch },
    { key: 'punt', name: 'PUNTED', cause: 'overkill', ms: 900, parts: 5, fn: dPunt },
    { key: 'last', name: 'THE LAST ONE', cause: 'last', ms: 900, parts: 12, fn: dLast, slow: { k: 0.3, ms: 350 } },
    { key: 'bones', name: 'BONE PILE', cause: 'plain', ms: 850, parts: 8, fn: dBones },
    { key: 'balloon', name: 'BALLOON', cause: 'plain', ms: 880, parts: 10, fn: dBalloon }
  ];
  function make(d, info) {
    var st = { key: d.key }, o = { key: d.key, name: d.name, ms: d.ms, parts: d.parts,
      draw: function (ctx, tMs, inf) { inf = inf || info; prep(st, inf); var t = clamp(tMs, 0, d.ms); ctx.save(); ctx.imageSmoothingEnabled = false; try { d.fn(ctx, t, inf, st); } finally { ctx.restore(); } } };
    if (d.slow) o.slow = { k: d.slow.k, ms: d.slow.ms };
    return o;
  }
  var lastStart = -1e9, lastKey = '';
  function now(info) { return typeof info.now === 'number' ? info.now : (window.performance ? performance.now() : Date.now()); }
  EXT.death = {
    list: DEF.map(function (d) { return { key: d.key, name: d.name, cause: d.cause, ms: d.ms, parts: d.parts }; }),
    pick: function (info) {
      if (!info || info.tier === 'boss' || typeof info.body !== 'function') return null;
      var pr = P[info.cause]; if (!pr) return null; var t = now(info);
      if (t - lastStart < GAP_MS) return null;
      if (Math.random() >= pr) return null;
      var c = DEF.filter(function (d) { return d.cause === info.cause; }); if (c.length > 1) c = c.filter(function (d) { return d.key !== lastKey; });
      var d = c[Math.floor(Math.random() * c.length)]; lastStart = t; lastKey = d.key; return make(d, info);
    },
    make: function (key, info) { var d = DEF.filter(function (q) { return q.key === key; })[0]; return d ? make(d, info) : null; },   // the demo forces one (no odds, no gap)
    reset: function () { lastStart = -1e9; lastKey = ''; }
  };
})();
