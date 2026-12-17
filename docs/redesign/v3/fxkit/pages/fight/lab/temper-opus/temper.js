/* TEMPER-OPUS: five ways to land the weapon GRADE (F..S) after the rarity climb (round 266, owner: "cool variations ... perhaps the blade fills
   like common colour, to green, etc till it goes to whatever it lands on").
   Every frame is a pure function of (variant, rarity, grade, ms): no state is carried between frames, so seek() is exact and films repeat bit for bit.
   HONESTY: the grade is told as steps F->E, E->D ... A->S. Step k's build-up is the same whatever comes after it; only the frame of its RESOLVE
   (and everything later) depends on whether it went up. No near-miss is staged: a climb that stops does not strain toward the next letter.
   Numbers: MODEL4 (reveal4v2/model.js): POWER = DMG[rarity] x GMUL[grade]; the grade odds GODDS (S = 1 in 40).
   window.TEMPER = { VARIANTS, init(canvas) -> Promise, play({v, rarity, grade}), seek(ms), dur(), plan(), marks() } */
(function () {
  'use strict';
  var F = window.FX4, M = window.MODEL4, R = Math.round, clamp = F.clamp, lerp = F.lerp, hash = F.hash, PI = Math.PI;
  var W = 1280, H = 720, INK = '#140C1C', CREAM = '#F4ECD8', LIB = '../reveal4v2/';
  var GMAT = [['#3A2A1C', '#8A6A4A', '#B89468'], ['#3A2A1C', '#9A7A56', '#C8A478'], ['#1C1E2C', '#5C6478', '#8A92AA'], ['#1C1E2C', '#6C7890', '#A0ACC4'], ['#1A2A44', '#7C9CC4', '#B4D0F0'], ['#2A3450', '#C4D4EC', '#FFFFFF'], ['#6A3A08', '#FFF6D0', '#FFFFFF']];
  var HEAT = ['#5A1C14', '#8A2A14', '#C04A18', '#E8701E', '#FFA030', '#FFD870', '#FFFFFF'];      // forge heat by grade (not a rarity hue)
  var VARIANTS = ['RARITY TIDE', 'COLOUR LADDER', 'THE FORGE', 'THE GAUGE', 'THE SALUTE'];
  var IMG = {}, WPN = {}, V = null, P = null;

  function T(str, size, fill, o) { o = o || {}; return F.text(String(str), { size: size, fill: fill, ink: o.ink || INK, inkW: o.inkW, shadow: o.shadow === undefined ? Math.max(2, R(size / 14)) : o.shadow }); }
  function txt(g, str, size, fill, x, y, s, ax, ay, a, o) { F.drawText(g, T(str, size, fill, o), x, y, s, ax, ay, a); }
  function pop(age, dur, s0) { if (age < 0) return 0; var u = clamp(age / (dur || 180), 0, 1); return u < 0.6 ? lerp(s0 || 1.8, 0.92, F.eo(u / 0.6)) : lerp(0.92, 1, F.eo((u - 0.6) / 0.4)); }
  function kick(age, amt, dur) { if (age < 0 || age > (dur || 300)) return 1; return 1 + amt * F.punch(age / (dur || 300), 2, 4.5); }
  function mixc(a, b, u) { return [R(a[0] + (b[0] - a[0]) * u), R(a[1] + (b[1] - a[1]) * u), R(a[2] + (b[2] - a[2]) * u)]; }
  var HX = {}; function hx(h) { return HX[h] || (HX[h] = F.hex(h)); }

  /* ------------------------------------------------ loading */
  function load(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { console.error('missing ' + src); res(null); }; i.src = src; }); }
  function init(canvas) { V = canvas.getContext('2d'); V.imageSmoothingEnabled = false;
    var jobs = ['sky', 'ship', 'deck', 'us'].map(function (k) { return load(LIB + 'deck-' + k + '.png').then(function (i) { IMG[k] = i; }); });
    M.WEAPON.forEach(function (id) { jobs.push(Promise.all([load(LIB + 'weapons/' + id + '.png'), load(LIB + 'weapons/' + id + '-fill.png')]).then(function (a) { WPN[id] = prep(id, a[0], a[1]); })); });
    jobs.push(document.fonts.load('40px "Jersey 25"'));
    return Promise.all(jobs).then(function () { window.TEMPER.ready = true; }); }

  /* the weapon turned tip-RIGHT (the file has the tip up). ord = the fill mask's red channel (1..255 guard -> tip, 0 = grip). q = brightness rank 0..1 */
  function prep(id, im, fm) { var w0 = im.width, h0 = im.height, c = F.canvas(w0, h0), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); var d = g.getImageData(0, 0, w0, h0).data; g.clearRect(0, 0, w0, h0); g.drawImage(fm, 0, 0); var m = g.getImageData(0, 0, w0, h0).data;
    var Wr = h0, Hr = w0, n = Wr * Hr, px = new Uint8Array(n * 3), op = new Uint8Array(n), ord = new Uint8Array(n), lum = new Float32Array(n), x, y, j, x0 = Wr, x1 = 0, y0 = Hr, y1 = 0, sx = new Float32Array(256), sn = new Float32Array(256), list = [];
    for (y = 0; y < h0; y++) for (x = 0; x < w0; x++) { var i = y * w0 + x; if (d[i * 4 + 3] <= 40) continue; var xr = h0 - 1 - y, yr = x; j = yr * Wr + xr; op[j] = 1; px[j * 3] = d[i * 4]; px[j * 3 + 1] = d[i * 4 + 1]; px[j * 3 + 2] = d[i * 4 + 2];
      ord[j] = m[i * 4 + 3] > 40 ? m[i * 4] : 0; lum[j] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]; list.push(j); sx[ord[j]] += xr; sn[ord[j]]++; if (xr < x0) x0 = xr; if (xr > x1) x1 = xr; if (yr < y0) y0 = yr; if (yr > y1) y1 = yr; }
    var q = new Float32Array(n); list.sort(function (a, b) { return lum[a] - lum[b]; }); list.forEach(function (j2, k) { q[j2] = k / (list.length - 1); });
    var ox = new Float32Array(256), last = x0; for (var k = 1; k < 256; k++) { if (sn[k]) last = sx[k] / sn[k]; ox[k] = last; } ox[0] = sn[0] ? sx[0] / sn[0] : x0;
    var sc = F.canvas(Wr, Hr), sg = sc.getContext('2d'), mask = F.canvas(Wr, Hr), mg = mask.getContext('2d'), mi = mg.createImageData(Wr, Hr);
    for (j = 0; j < n; j++) if (op[j]) { mi.data[j * 4] = mi.data[j * 4 + 1] = mi.data[j * 4 + 2] = 255; mi.data[j * 4 + 3] = 255; } mg.putImageData(mi, 0, 0);
    var minO = 255, maxO = 0; for (j = 0; j < n; j++) if (op[j] && ord[j] > 0) { if (ord[j] < minO) minO = ord[j]; if (ord[j] > maxO) maxO = ord[j]; }
    return { id: id, W: Wr, H: Hr, n: n, px: px, op: op, ord: ord, q: q, ox: ox, minO: minO, maxO: maxO, cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2, len: x1 - x0 + 1, x0: x0, x1: x1, sc: sc, sg: sg, sid: sg.createImageData(Wr, Hr), mask: mask }; }
  /* u in 0..1 along the blade -> the order threshold (u = 0: nothing but the grip, 1: everything) */
  function thr(w, u) { return u <= 0 ? 0 : w.minO + (w.maxO - w.minO) * clamp(u, 0, 1); }
  /* paint: fn(j, rgb(orig), ord, q) -> [r,g,b] */
  function paint(w, fn) { var o = w.sid.data, px = w.px; for (var j = 0; j < w.n; j++) { var q4 = j * 4; if (!w.op[j]) { o[q4 + 3] = 0; continue; } var c = fn(j, [px[j * 3], px[j * 3 + 1], px[j * 3 + 2]], w.ord[j], w.q[j]); o[q4] = c[0]; o[q4 + 1] = c[1]; o[q4 + 2] = c[2]; o[q4 + 3] = 255; } w.sg.putImageData(w.sid, 0, 0); return w.sc; }
  function blit(g, w, cv, cx, cy, Z, glow) { g.imageSmoothingEnabled = false; var x = R(cx - w.cx * Z), y = R(cy - w.cy * Z);
    if (glow) glow.forEach(function (gl, i) { var o = (glow.length - i) * Z; [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, o], [-o, o], [o, -o]].forEach(function (v) { F.tinted(g, w.mask, gl.c, x + v[0], y + v[1], gl.a === undefined ? 1 : gl.a, w.W * Z, w.H * Z); }); });
    F.tinted(g, w.mask, INK, x - Z, y, 1, w.W * Z, w.H * Z); F.tinted(g, w.mask, INK, x + Z, y, 1, w.W * Z, w.H * Z); F.tinted(g, w.mask, INK, x, y - Z, 1, w.W * Z, w.H * Z); F.tinted(g, w.mask, INK, x, y + Z, 1, w.W * Z, w.H * Z);
    g.drawImage(cv, x, y, w.W * Z, w.H * Z); }
  /* screen x of the blade at fraction u (0 grip end .. 1 tip) */
  function bx(w, u, cx, Z) { return cx + (w.ox[R(thr(w, u))] + 0.5 - w.cx) * Z; }
  var DARK = [22, 20, 40];
  function dark(c, k) { k = k === undefined ? 0.74 : k; return mixc(c, DARK, k); }
  function ramp(r, qv) { var f = M.RAR[r].f, hi = M.RAR[r].hi; return hx(qv < 0.16 ? f[0] : qv < 0.4 ? f[1] : qv < 0.7 ? f[2] : qv < 0.92 ? f[3] : hi); }

  /* ------------------------------------------------ timed events (all drawn as functions of t) */
  function Ev() { this.b = []; this.r = []; this.s = []; this.f = []; this.seed = 1; }
  Ev.prototype.burst = function (t0, x, y, o) { this.b.push({ t0: t0, x: x, y: y, n: o.n || 20, sp: o.sp || 300, a0: o.a0 === undefined ? 0 : o.a0, a1: o.a1 === undefined ? 2 * PI : o.a1, g: o.g === undefined ? 600 : o.g, life: o.life || 600, cols: o.cols || ['#FFFFFF'], s: o.s || 6, seed: this.seed++ }); };
  Ev.prototype.ring = function (t0, x, y, r0, r1, dur, th, col) { this.r.push({ t0: t0, x: x, y: y, r0: r0, r1: r1, dur: dur, th: th, col: col }); };
  Ev.prototype.shake = function (t0, amp, dur) { this.s.push({ t0: t0, amp: amp, dur: dur, seed: this.seed++ }); };
  Ev.prototype.flash = function (t0, dur, col, a) { this.f.push({ t0: t0, dur: dur, col: col, a: a }); };
  Ev.prototype.shakeAt = function (t) { var x = 0, y = 0, fr = Math.floor(t / 33); this.s.forEach(function (s) { var age = t - s.t0; if (age < 0 || age > s.dur) return; var k = s.amp * Math.pow(1 - age / s.dur, 2); x += (hash(fr, s.seed) - 0.5) * 2 * k; y += (hash(fr + 99, s.seed) - 0.5) * 2 * k; }); return [R(x), R(y)]; };
  Ev.prototype.draw = function (g, t) {
    this.r.forEach(function (r) { var age = t - r.t0; if (age < 0 || age > r.dur) return; var u = F.eo(age / r.dur); F.ring(g, r.x, r.y, lerp(r.r0, r.r1, u), Math.max(2, R(r.th * (1 - u * 0.7))), r.col); });
    this.b.forEach(function (b) { var age = t - b.t0; if (age < 0 || age > b.life) return; for (var i = 0; i < b.n; i++) { var h1 = hash(b.seed, i * 3), h2 = hash(b.seed, i * 3 + 1), h3 = hash(b.seed, i * 3 + 2), li = b.life * (0.55 + 0.45 * h3); if (age > li) continue;
      var a = b.a0 + (b.a1 - b.a0) * h1, v = b.sp * (0.3 + 0.7 * h2), s = age / 1000, x = b.x + Math.cos(a) * v * s * (1 - 0.35 * s), y = b.y + Math.sin(a) * v * s * (1 - 0.35 * s) + 0.5 * b.g * s * s, sz = age > li * 0.6 ? Math.max(2, b.s >> 1) : b.s;
      sz = sz - (sz % 2); g.fillStyle = b.cols[i % b.cols.length]; g.fillRect(R(x) - (sz >> 1), R(y) - (sz >> 1), sz, sz); } }); };
  Ev.prototype.drawFlash = function (g, t) { this.f.forEach(function (f) { var age = t - f.t0; if (age < 0 || age > f.dur) return; g.fillStyle = F.rgba(f.col, f.a * (1 - age / f.dur)); g.fillRect(0, 0, W, H); }); };

  /* ------------------------------------------------ the grade steps (shared): step k = F+k -> F+k+1, its build-up d(k), its RESOLVE at tr */
  function schedule(t0, dk, adv) { var st = [], t = t0; for (var k = 0; k < 6; k++) { var d = dk(k), s = { k: k, t0: t, d: d, tr: t + d, up: P.g > k }; st.push(s); t = s.tr; if (!s.up) break; t += adv(k); } P.steps = st; P.TS = st[st.length - 1].tr; MARKS.resolve = st.map(function (s) { return s.tr; }); MARKS.land = P.TS; }
  function gAt(t) { var n = 0; P.steps.forEach(function (s) { if (s.up && s.tr <= t) n++; }); return n; }
  function lastUp(t) { var tl = -1e9; P.steps.forEach(function (s) { if (s.up && s.tr <= t) tl = s.tr; }); return tl; }
  function stepAt(t) { for (var i = 0; i < P.steps.length; i++) { var s = P.steps[i]; if (t >= s.t0 && t < s.tr) return s; } return null; }
  function powerOf(gr) { return R(M.DMG[P.r] * M.GMUL[gr]); }
  var MARKS = {};

  /* ------------------------------------------------ shared pictures */
  var SEALS = {};
  function seal(gr) { if (SEALS[gr]) return SEALS[gr]; var S = 46, c = F.canvas(S * 2 + 8, S * 2 + 8), x = c.getContext('2d'), m = GMAT[gr], cx = S + 4, cy = S + 4, i;
    for (i = 0; i < 16; i++) { var a = i * PI / 8; F.disc(x, cx + Math.cos(a) * (S - 6), cy + Math.sin(a) * (S - 6), 8, INK); }
    F.disc(x, cx, cy, S - 5, INK); for (i = 0; i < 16; i++) { var a2 = i * PI / 8; F.disc(x, cx + Math.cos(a2) * (S - 6), cy + Math.sin(a2) * (S - 6), 5, m[1]); }
    F.disc(x, cx, cy, S - 8, m[1]); F.disc(x, cx - 2, cy - 2, S - 12, m[2]); F.disc(x, cx, cy, S - 15, m[1]); F.ring(x, cx, cy, S - 15, 3, m[0]); F.disc(x, cx, cy, S - 20, gr >= 6 ? '#FFFBE8' : F.mix(m[1], m[0], 0.35));
    if (gr <= 1) { x.fillStyle = m[0]; for (i = 0; i < 9; i++) x.fillRect(cx - 22 + i * 5, cy - 20 + (i * 7) % 38, 9, 2); } if (gr === 2 || gr === 3) { x.fillStyle = m[2]; [[-22, -6], [20, 4], [-4, -24], [6, 22]].forEach(function (p) { x.fillRect(cx + p[0], cy + p[1], 4, 4); }); }
    var t = F.text(M.GRADES[gr], { size: 66, fill: gr >= 6 ? ['#FFFFFF', '#FFD23C'] : [CREAM, '#D8C8A8'], ink: gr >= 6 ? '#6A3A08' : INK, inkW: 5, shadow: 3 }); x.drawImage(t.c, R(cx - t.w / 2) + 1, R(cy - t.h / 2) + 2); return (SEALS[gr] = c); }
  function sealScale(gr) { return gr >= 6 ? 2.3 : 1.6 + gr * 0.08; }
  /* the seal falls and stamps at TS + 160; S gets 8 hard rays; A and S a word */
  function drawSeal(g, t, x, y, k, ty) { var age = t - P.TS, gr = P.g; if (age < 0) return; var sc = sealScale(gr) * (k || 1), u = clamp(age / 160, 0, 1), s = u < 1 ? lerp(sc * 2.6, sc, F.ei(u)) : sc * kick(age - 160, 0.12, 300), im = seal(gr);
    if (gr >= 6) { var mv = F.eio(clamp((age - 650) / 380, 0, 1)), big = 2.15; g.fillStyle = 'rgba(8,4,16,' + (0.5 * clamp(age / 120, 0, 1) * (1 - mv)) + ')'; g.fillRect(-20, -20, W + 40, H + 40); s = s * lerp(big, 1, mv); x = lerp(640, x, mv); y = lerp(340, y, mv); if (ty !== undefined) ty = lerp(340 + 300, ty, mv); }
    if (gr >= 5 && age > 160) { var ry = F.rays('srays' + gr, gr >= 6 ? 8 : 12, gr >= 6 ? 0.36 : 0.18, 40, 420, 420, 16, false), fi = Math.floor((age / 70) % 16), rs = (gr >= 6 ? 0.85 : 0.65) * clamp((age - 160) / 200, 0, 1) * (k || 1) * (s / sc);
      F.tinted(g, ry.frames[fi], gr >= 6 ? '#FFF6D0' : '#C4D4EC', x - 210 * rs, y - 210 * rs, gr >= 6 ? 0.7 : 0.4, 420 * rs, 420 * rs); }
    var w = R(im.width * s / 2) * 2; g.globalAlpha = u < 1 ? 0.4 + 0.6 * u : 1; g.drawImage(im, R(x - w / 2), R(y - w / 2), w, w); g.globalAlpha = 1;
    if (age > 160 && age < 900 && gr >= 4) { var ga = Math.floor(((age - 160) / 500) * 14) - 4; if (ga >= 0 && ga < 10) { g.save(); g.beginPath(); g.arc(x, y, w * 0.42, 0, 2 * PI); g.clip(); g.fillStyle = 'rgba(255,255,255,0.55)'; for (var i = -2; i < 3; i++) g.fillRect(R(x - w / 2 + ga * w / 8 + i * 4 + (i > 0 ? 6 : 0)), R(y - w / 2), 4, w); g.restore(); } }
    if (gr >= 5) { var wa = age - 420; var wy0 = ty !== undefined ? ty : y + w * 0.5 + 26; if (wa > 0) txt(g, gr >= 6 ? 'PERFECT!' : 'MASTERWORK', gr >= 6 ? 54 : 40, gr >= 6 ? ['#FFFFFF', '#FFD23C'] : [CREAM, '#C4D4EC'], x, wy0, pop(wa, 200, 1.6), 0.5, 0.5, 1, { ink: gr >= 6 ? '#6A3A08' : INK });
      var oa = age - 700; if (oa > 0) txt(g, 'GRADE ' + M.GRADES[gr] + '  1 in ' + R(1 / M.GODDS[gr]), 26, CREAM, x, wy0 + (gr >= 6 ? 38 : 32), 1, 0.5, 0.5, clamp(oa / 200, 0, 1)); } }
  /* the shared landing events: dust, sparks in the seal's material, shake; S: flash, rays, coins of white-gold */
  function landEv(E, x, y) { var t = P.TS, gr = P.g, m = GMAT[gr]; E.ring(t + 160, x, y, 30, 90 + gr * 14, 420, 6, m[2]); E.burst(t + 160, x, y, { n: 18 + gr * 8, sp: 260 + gr * 50, cols: [m[2], m[1], '#FFFFFF'], life: 620, s: 6 }); E.shake(t + 160, 4 + gr * 1.6, 340 + gr * 30);
    if (gr >= 6) { E.flash(t + 150, 140, '#FFFFFF', 0.28); E.ring(t + 160, 640, 340, 60, 700, 700, 12, '#FFFFFF'); E.ring(t + 260, 640, 340, 40, 520, 650, 8, '#FFD23C'); E.burst(t + 160, 640, 340, { n: 60, sp: 700, cols: ['#FFFFFF', '#FFD23C', '#FFF6B0'], life: 900, g: 400, s: 8 }); E.ring(t + 1030, x, y, 20, 200, 400, 6, '#FFF6D0'); for (var i = 0; i < 4; i++) E.burst(t + 1030 + i * 240, x, y, { n: 30, sp: 520, cols: ['#FFFFFF', '#FFD23C', '#FFF6B0'], life: 1100, g: 500, s: 8 }); E.shake(t + 160, 14, 700); }
    else if (gr >= 5) E.ring(t + 220, x, y, 30, 300, 600, 6, '#C4D4EC'); }
  /* POWER: label, number rolling up at each step (240 ms), and the land (TS + 260): big, "+N% vs F" */
  function drawPower(g, t, x, y, t0, k) { if (t < t0) return; k = k || 1; var a = clamp((t - t0) / 220, 0, 1), cur = gAt(t), tl = lastUp(t), v = powerOf(cur); if (t - tl < 240 && cur > 0) v = R(lerp(powerOf(cur - 1), powerOf(cur), F.eo((t - tl) / 240)));
    var la = t - (P.TS + 260), big = la >= 0, s = big ? kick(la, 0.35, 380) : kick(t - tl, 0.18, 260), gold = big && P.g >= 5, fill = gold ? ['#FFFFFF', '#FFD23C'] : [CREAM, '#D8C8A8'];
    txt(g, 'POWER', 30 * k, [CREAM, '#B8A888'], x, y - 52 * k, 1, 0.5, 0.5, a); txt(g, F.fmt(v), (big ? 104 : 84) * k, fill, x, y, s, 0.5, 0.5, a, { ink: gold ? '#6A3A08' : INK });
    if (big && P.g > 0 && la > 220) txt(g, '+' + R((M.GMUL[P.g] / M.GMUL[0] - 1) * 100) + '% vs F', 30 * k, ['#8CF29A', '#4CC86A'], x, y + 62 * k, pop(la - 220, 160, 1.4), 0.5, 0.5, 1); }
  /* the letter row F..S: lit up to the current grade; the newest punches */
  function drawLadder(g, t, xs, y, size, colOf) { var cur = gAt(t), tl = lastUp(t), land = t >= P.TS + 160;
    for (var i = 0; i < 7; i++) { var on = i <= cur, isc = i === cur, s = isc ? kick(t - (cur === 0 ? -1e9 : tl), 0.6, 380) : 1, fin = land && i === P.g, col = colOf ? colOf(i, on) : null;
      if (on) { var m = GMAT[i]; g.fillStyle = INK; g.fillRect(R(xs[i] - size * 0.42), R(y + size * 0.42), R(size * 0.84), 8); g.fillStyle = col || m[2]; g.fillRect(R(xs[i] - size * 0.42) + 2, R(y + size * 0.42) + 2, R(size * 0.84) - 4, 4); }
      txt(g, M.GRADES[i], size * (fin ? 1.25 : 1), on ? (fin && P.g >= 6 ? ['#FFFFFF', '#FFD23C'] : [CREAM, '#D8C8A8']) : ['#4A4060', '#3A3050'], xs[i], y, s, 0.5, 0.5, 1, { ink: on ? INK : '#0E0A16' }); } }
  function header(g) { var rc = M.RAR[P.r], tag = T(rc.n, 26, INK, { ink: rc.f[0], inkW: 0, shadow: 0 }); g.fillStyle = INK; g.fillRect(16, 14, tag.tw + 20, 34); g.fillStyle = rc.c; g.fillRect(18, 16, tag.tw + 16, 30); F.drawText(g, tag, 26, 31, 1, 0, 0.5);
    txt(g, M.WNAME[P.r], 30, [CREAM, '#D8C8A8'], tag.tw + 50, 31, 1, 0, 0.5); txt(g, 'THE GRADE', 26, ['#B8A8D8', '#9A8AB8'], W - 22, 31, 1, 1, 0.5); }
  /* the dusk deck behind, dimmed, with a stepped spotlight */
  function backdrop(g, t, cx, cy, dim, spotCol) { g.imageSmoothingEnabled = false; ['sky', 'ship', 'deck', 'us'].forEach(function (k) { if (IMG[k]) g.drawImage(IMG[k], 0, 0, W, H); });
    g.fillStyle = 'rgba(12,6,22,' + dim + ')'; g.fillRect(0, 0, W, H);
    var sc = spotCol || '#4A2458'; [[560, 0.10], [440, 0.12], [320, 0.14], [210, 0.16]].forEach(function (r) { g.globalAlpha = r[1]; F.ell(g, cx, cy, r[0], r[0] * 0.62, sc); }); g.globalAlpha = 1; }
  /* S only: a slow gold sunburst behind everything (after the stamp) */
  function jackpotBG(g, t, x, y) { if (P.g < 6) return; var age = t - P.TS - 160; if (age < 0) return; var ry = F.rays('jbg', 16, 0.5, 0, 640, 640, 24, true), a = clamp(age / 300, 0, 1), fi = Math.floor((age / 90) % 24);
    F.tinted(g, ry.frames[fi], '#FFC440', x - 640, y - 640, 0.22 * a, 1280, 1280); F.tinted(g, ry.frames[(fi + 12) % 24], '#FFF6D0', x - 400, y - 400, 0.12 * a, 800, 800); }
  function sparkle(g, t, x0, y0, x1, y1, n, cols, seed, per) { for (var i = 0; i < n; i++) { var c = Math.floor(t / (per || 90)) + i * 17, x = lerp(x0, x1, hash(c, seed)), y = lerp(y0, y1, hash(c, seed + 1)); F.spark(g, x, y, hash(c, seed + 2) < 0.4 ? 3 : 2, cols[i % cols.length], '#FFFFFF'); } }

  /* =========================================================================================================
     V1 RARITY TIDE (his idea): the dark blade is flooded grip -> tip once per rarity, COMMON grey, UNCOMMON green ... each wash faster,
     up to the rarity it landed on; that last wash shows the weapon's TRUE colours. Then the grade: a white-hot temper band runs the blade
     notch by notch over the F..S row; the seal stamps where it stops. ========================================================================= */
  var V1 = {
    plan: function (E) { var w = P.w, Z = P.Z = 8, cx = P.cx = 640, cy = P.cy = 270, r = P.r, t = 380, sp = P.sp; P.pass = [];
      for (var k = 0; k <= r; k++) { var d = k < r ? Math.max(180, 340 - 40 * k) : 620; P.pass.push({ k: k, t0: t, d: d }); var te = t + d, rc = M.RAR[k], tip = [bx(w, 1, cx, Z), cy];
        E.burst(te, tip[0], tip[1], { n: 10 + k * 3, sp: 200 + k * 30, cols: [rc.c, rc.hi, rc.f[2]], life: 450, s: 6 }); E.ring(te, tip[0], tip[1], 10, 60 + k * 8, 300, 4, rc.c); E.shake(te, 1 + k * 0.6, 180);
        if (k === r) { E.flash(te, 160, rc.c, 0.22); E.ring(te, cx, cy, 60, 520, 600, 8, rc.c); E.burst(te, cx, cy, { n: 40, sp: 420, cols: [rc.c, rc.hi, '#FFFFFF'], life: 700, g: 300 }); E.shake(te, 6, 360); }
        t = te + (k < r ? 40 : 0); }
      P.tW = t; P.tL = t + 420; P.cxB = 540; // the word settles, the letter row slides in, the blade moves left to make room for the seal
      var self = this; schedule(P.tL + 120, function (k) { return R((260 + 55 * k) * sp); }, function () { return 140; });
      P.steps.forEach(function (s) { var x = self.notch(s.k + (s.up ? 1 : 0)), y = cy; if (s.up) { var mm = GMAT[s.k + 1]; E.burst(s.tr, x, y, { n: 14 + s.k * 5, sp: 220 + s.k * 30, cols: ['#FFFFFF', '#FFF6D0', mm[2]], life: 480, s: 6 }); E.ring(s.tr, x, y, 8, 50 + s.k * 8, 300, 4, '#FFFFFF'); E.shake(s.tr, 2 + s.k * 0.7, 200); } });
      P.sealX = Math.min(1120, bx(w, 1, P.cxB, Z) + 170); P.sealY = cy - 10; landEv(E, P.sealX, P.sealY); P.dur = P.TS + [1500, 1500, 1500, 1500, 1600, 1900, 2600][P.g]; },
    notch: function (gi, cxx) { return bx(P.w, (gi + 1) / 7, cxx === undefined ? P.cxB : cxx, P.Z); },
    cxAt: function (t) { return R(lerp(P.cx, P.cxB, F.eio(clamp((t - P.tW - 150) / 420, 0, 1)))); },
    draw: function (g, t, E) { var w = P.w, Z = P.Z, cx = this.cxAt(t), cy = P.cy, r = P.r, i, k;
      var pk = -1, pu = 0; P.pass.forEach(function (p) { if (t >= p.t0) { pk = p.k; pu = clamp((t - p.t0) / p.d, 0, 1); } });
      var rcK = pk >= 0 ? M.RAR[pk] : M.RAR[0]; backdrop(g, t, cx, cy + 40, 0.62, pk >= 0 ? F.mix('#3A1E4A', rcK.f[2], pk === r && pu >= 1 ? 0.55 : 0.3) : '#3A1E4A'); jackpotBG(g, t, cx + 100, cy);
      var sh = E.shakeAt(t); g.save(); g.translate(sh[0], sh[1]);
      var rise = F.eo(clamp(t / 380, 0, 1)), yy = cy + R((1 - rise) * 60);
      // the temper band (grade act)
      var gc = gAt(t), tl = lastUp(t), gu = -1; if (t >= P.tL + 120) { var u0 = (gc) / 7, u1 = (gc + 1) / 7; gu = gc === 0 ? u1 : lerp(u0, u1, F.eo(clamp((t - tl) / 140, 0, 1))); }
      var landed = t >= P.TS + 160, st = stepAt(t), charge = st ? (t - st.t0) / st.d : 0;
      var th = thr(w, pu), tg = gu >= 0 ? thr(w, gu) : -1, prevTint = pk > 0 ? pk - 1 : -1;
      var cv = paint(w, function (j, c, o, q) { var base;
        if (pk < 0) base = dark(c); else { var tintNow = pk === r && pu >= 1 ? c : (pk === r ? c : ramp(pk, q)), front = th, inside = o === 0 ? pu > 0 : o <= front;
          if (inside) base = (pk === r) ? c : ramp(pk, q); else base = prevTint >= 0 ? ramp(prevTint, q) : dark(c);
          if (pu < 1 && o > front && o <= front + 14 && o > 0) base = o <= front + 6 ? [255, 255, 255] : hx(M.RAR[pk].hi); void tintNow; }
        if (tg >= 0 && o > 0) { var din = clamp((t - P.tL) / 300, 0, 1); if (o <= tg) base = mixc(base, [255, 246, 216], landed && P.g >= 6 ? 0.3 + 0.15 * Math.sin(t / 90) : 0.12); else if (!landed && o <= tg + 6) base = [255, 255, 255]; else if (!landed && o <= tg + 12) base = [255, 214, 120]; else if (!landed || P.g < 6) base = mixc(base, DARK, 0.58 * din * (landed ? clamp(1 - (t - P.TS - 160) / 500, 0, 1) : 1)); }
        return base; });
      var glow = null; if (pk === r && pu >= 1) glow = [{ c: M.RAR[r].f[2], a: 0.9 }, { c: M.RAR[r].c, a: 1 }]; if (landed && P.g >= 6) glow = [{ c: '#FFD23C', a: 0.9 }, { c: '#FFFFFF', a: 1 }];
      blit(g, w, cv, cx, yy, Z, glow);
      // charge: the band hums, white sparks climb from it (the same whether it goes up or not)
      if (st) { var fx = bx(w, gu, cx, Z), n = 2 + R(charge * (4 + st.k)); for (i = 0; i < n; i++) { var c2 = Math.floor(t / 50) + i * 31, a = hash(c2, 5) * PI, d2 = 10 + hash(c2, 6) * (30 + st.k * 8) * charge; F.spark(g, fx + Math.cos(a) * d2 * 0.6, yy - Math.sin(a) * d2 - 10, hash(c2, 7) < 0.5 ? 3 : 2, '#FFF6D0', '#FFFFFF'); }
        g.globalAlpha = 0.25 + 0.35 * charge * (0.5 + 0.5 * Math.sin(t / 45)); F.disc(g, fx, yy, 12 + 10 * charge + st.k * 2, '#FFF6D0'); g.globalAlpha = 1; }
      if (landed && P.g >= 6) sparkle(g, t, bx(w, 0, cx, Z), yy - 60, bx(w, 1, cx, Z), yy + 60, 8, ['#FFFFFF', '#FFD23C'], 31, 80);
      E.draw(g, t);
      // the rarity word: one per wash, punching; the last one big
      if (pk >= 0) { var rc = M.RAR[pk], last = pk === r && pu >= 1, wa = last ? t - (P.pass[r].t0 + P.pass[r].d) : t - P.pass[pk].t0, mv = clamp((t - P.tW - 200) / 260, 0, 1), wy = lerp(110, 84, F.eio(mv)), ws = lerp(last ? 1 : 0.8, 0.5, F.eio(mv));
        txt(g, rc.n + (last && mv < 1 ? '!' : ''), last ? 92 : 72, [rc.hi, rc.c], P.cx, wy, ws * (last ? pop(wa, 200, 1.9) : pop(wa, 120, 1.35)), 0.5, 0.5, 1, { ink: rc.f[0] });
        // the rarity pips: the washes so far
        for (k = 0; k <= r; k++) { var on = k <= pk, px2 = P.cx - r * 22 + k * 44; g.fillStyle = INK; g.fillRect(px2 - 14, lerp(150, 116, F.eio(mv)), 28, 14); g.fillStyle = on ? M.RAR[k].c : '#2A2238'; g.fillRect(px2 - 12, lerp(152, 118, F.eio(mv)), 24, 10); } }
      // the letter row slides in under the blade
      if (t >= P.tL) { var la = clamp((t - P.tL) / 260, 0, 1), xs = []; for (i = 0; i < 7; i++) xs.push(this.notch(i, cx)); g.globalAlpha = la; drawLadder(g, t, xs, yy + 150 + R((1 - F.eo(la)) * 30), 50); g.globalAlpha = 1;
         }
      drawPower(g, t, 640, 600, P.tL + 120);
      drawSeal(g, t, P.sealX, P.sealY);
      g.restore(); header(g); E.drawFlash(g, t); } };

  /* =========================================================================================================
     V2 COLOUR LADDER (his words read literally): each GRADE step repaints the blade in the next colour of the ladder, grey -> green -> blue
     -> purple -> gold -> red -> teal (F..S). The stop: the weapon's true colours return, ringed by its grade colour. S: a prism run of all seven.
     NOTE: this reuses the rarity hues for the grade, which DECISIONS 2026-12-16 14:55 forbids; built because his sentence may mean exactly this. */
  var V2 = {
    plan: function (E) { var w = P.w, Z = P.Z = 8, cx = P.cx = 640, cy = P.cy = 250, sp = P.sp; P.t0 = 420;
      schedule(P.t0 + 380, function (k) { return R((300 + 60 * k) * sp); }, function () { return 300; });
      P.steps.forEach(function (s) { if (!s.up) return; var rc = M.RAR[s.k + 1], tip = [bx(w, 1, cx, Z), cy]; E.burst(s.tr + 280, tip[0], tip[1], { n: 14 + s.k * 5, sp: 240 + s.k * 30, cols: [rc.c, rc.hi, '#FFFFFF'], life: 480 }); E.ring(s.tr + 280, tip[0], tip[1], 10, 70 + s.k * 10, 320, 4, rc.c); E.shake(s.tr, 2 + s.k * 0.8, 220); E.flash(s.tr, 90, rc.c, 0.12 + 0.03 * s.k); });
      P.sealX = 330; P.sealY = 450; landEv(E, P.sealX, P.sealY); if (P.g >= 6) for (var i = 0; i < 7; i++) E.burst(P.TS + 300 + i * 90, lerp(bx(w, 0, cx, Z), bx(w, 1, cx, Z), i / 6), cy, { n: 16, sp: 300, cols: [M.RAR[i].c, M.RAR[i].hi], life: 700 });
      P.dur = P.TS + [1500, 1500, 1500, 1500, 1600, 1900, 2600][P.g]; },
    draw: function (g, t, E) { var w = P.w, Z = P.Z, cx = P.cx, cy = P.cy, i;
      var gc = gAt(t), tl = lastUp(t), fu = gc === 0 ? 1 : clamp((t - tl) / 280, 0, 1), landed = t >= P.TS + 160, la = t - P.TS - 160, st = stepAt(t);
      backdrop(g, t, cx, cy + 40, 0.62, F.mix('#3A1E4A', M.RAR[gc].f[2], 0.35)); jackpotBG(g, t, cx, cy);
      var sh = E.shakeAt(t); g.save(); g.translate(sh[0], sh[1]);
      var rise = F.eo(clamp(t / 400, 0, 1)), yy = cy + R((1 - rise) * 60), intro = clamp((t - 200) / 380, 0, 1), th = thr(w, gc === 0 ? F.eio(intro) : F.eio(fu)), prism = landed && P.g >= 6;
      var cv = paint(w, function (j, c, o, q) { if (landed && !prism) { var back = clamp(la / 300, 0, 1); return mixc(ramp(gc, q), c, back); }
        if (prism) { var k = ((Math.floor((o / 255) * 7 - t / 70) % 7) + 7) % 7, u2 = clamp(la / 600, 0, 1); return mixc(ramp(k, q), c, u2 * 0.55); }
        var inside = o === 0 ? true : o <= th; if (inside) return ramp(gc, q); var prev = gc - 1; if (prev < 0) return dark(c); if (o <= th + 8) return [255, 255, 255]; return ramp(prev, q); });
      var gl = landed ? [{ c: M.RAR[P.g].f[2], a: 0.9 }, { c: M.RAR[P.g].c, a: 1 }] : (gc > 0 ? [{ c: M.RAR[gc].f[2], a: 0.5 }] : null); if (prism) gl = [{ c: M.RAR[Math.floor(t / 80) % 7].c, a: 1 }, { c: '#FFFFFF', a: 1 }];
      blit(g, w, cv, cx, yy, Z, gl);
      if (st) { var n = 1 + R(((t - st.t0) / st.d) * (3 + st.k)), gx = bx(w, 0, cx, Z); for (i = 0; i < n; i++) { var c2 = Math.floor(t / 60) + i * 13; F.spark(g, gx + hash(c2, 3) * 60 - 30, yy - 40 - hash(c2, 4) * 40, 2, '#FFFFFF', '#FFFFFF'); } }
      E.draw(g, t);
      // the letter row: each letter in its ladder colour
      var xs = []; for (i = 0; i < 7; i++) xs.push(640 - 3 * 92 + i * 92); g.globalAlpha = clamp((t - 300) / 300, 0, 1);
      for (i = 0; i < 7; i++) { var on = i <= gc, rc = M.RAR[i], fin = landed && i === P.g, s = i === gc && gc > 0 ? kick(t - tl, 0.6, 380) : 1; g.fillStyle = INK; g.fillRect(xs[i] - 38, 112, 76, 76); g.fillStyle = on ? rc.f[1] : '#1E1A2C'; g.fillRect(xs[i] - 34, 116, 68, 68); if (on) { g.fillStyle = rc.f[2]; g.fillRect(xs[i] - 34, 116, 68, 8); }
        txt(g, M.GRADES[i], fin ? 70 : 58, on ? [rc.hi, rc.c] : ['#3A3450', '#2E2840'], xs[i], 150, s * (fin ? kick(la, 0.4, 400) : 1), 0.5, 0.5, 1, { ink: on ? rc.f[0] : '#0E0A16' }); }
      g.globalAlpha = 1; if (prism) sparkle(g, t, 200, 200, 1080, 340, 10, M.RAR.map(function (r) { return r.c; }), 41, 70);
      drawSeal(g, t, P.sealX, P.sealY, 0.85); drawPower(g, t, 950, 470, P.t0 + 380);
      g.restore(); header(g); E.drawFlash(g, t); } };

  /* =========================================================================================================
     V3 THE FORGE: the blade lies on an anvil; a huge hammer swings in from off-screen. ONE BLOW PER STEP: the wind-up is the build-up, the blow
     is the resolve. A blow that raises the grade throws sparks and burns the next letter into the air; the blow that does not is the one that
     STAMPS the seal into the steel. The heat of the blade climbs with the grade (dull red .. white). S: the anvil cracks. */
  var HL = 520, HIT = 190 * PI / 180, HALF = 80, HTGT = [700, 318], PIV = [HTGT[0] - HL * Math.cos(HIT) - HALF * Math.sin(HIT), HTGT[1] - HL * Math.sin(HIT) + HALF * Math.cos(HIT)];
  var V3 = {
    plan: function (E) { var w = P.w, Z = P.Z = 8, cx = P.cx = 620, cy = P.cy = 318, sp = P.sp; P.t0 = 520;
      schedule(P.t0, function (k) { return R((460 + 60 * k) * sp); }, function () { return 260; });
      P.hit = [PIV[0] + HL * Math.cos(HIT) + HALF * Math.sin(HIT), PIV[1] + HL * Math.sin(HIT) - HALF * Math.cos(HIT)];
      P.steps.forEach(function (s) { var x = P.hit[0], y = P.hit[1] + 6; E.shake(s.tr, 5 + s.k * 1.2, 260); E.ring(s.tr, x, y, 10, 70 + s.k * 10, 260, 6, '#FFF6D0');
        if (s.up) { var hc = HEAT[s.k + 1]; E.burst(s.tr, x, y - 6, { n: 30 + s.k * 10, sp: 380 + s.k * 50, a0: PI, a1: 2 * PI, g: 900, cols: ['#FFFFFF', '#FFF6B0', hc, '#FFA030'], life: 700, s: 6 }); E.flash(s.tr, 70, '#FFE0A0', 0.10 + 0.03 * s.k); } });
      P.sealX = P.hit[0]; P.sealY = P.hit[1] - 20; landEv(E, P.sealX, P.sealY); P.seal2 = [1010, 250];
      if (P.g < 6) for (var q = 0; q < 5; q++) E.burst(P.TS + 300 + q * 120, lerp(bx(w, 0, cx, Z), bx(w, 1, cx, Z), q / 4), cy - 10, { n: 6, sp: 90, a0: -PI * 0.8, a1: -PI * 0.2, g: -60, cols: ['#E8E8F0', '#C8C8D8'], life: 900, s: 14 }); E.burst(P.TS, P.hit[0], P.hit[1], { n: 24, sp: 260, a0: PI, a1: 2 * PI, cols: ['#FFFFFF', '#C8C8D8'], life: 500 });
      if (P.g >= 6) { E.burst(P.TS, P.hit[0], P.hit[1], { n: 70, sp: 700, a0: PI, a1: 2 * PI, g: 900, cols: ['#FFFFFF', '#FFF6B0', '#FFD23C'], life: 1100, s: 8 }); }
      P.dur = P.TS + [1500, 1500, 1500, 1500, 1600, 1900, 2600][P.g]; },
    hammerAng: function (t) { var a = HIT + 0.9, sts = P.steps; if (t < P.t0) return HIT + 0.95;
      for (var i = 0; i < sts.length; i++) { var s = sts[i], up = HIT + 0.34 + 0.035 * s.k + (s.k === 5 ? 0.12 : 0); if (t < s.t0) break; var u = (t - s.t0) / s.d;
        if (t < s.tr) { var startA = i === 0 ? HIT + 0.95 : HIT + 0.22, wind = s.d - 90; if (t - s.t0 < wind) a = lerp(startA, up, F.eo((t - s.t0) / wind)) + Math.sin(t / 23) * 0.012 * u * (1 + s.k); else a = lerp(up, HIT, F.ei((t - s.t0 - wind) / 90)); }
        else { var after = t - s.tr; a = after < 90 ? HIT + 0.01 * Math.sin(after / 10) : lerp(HIT, HIT + 0.22, F.eo((after - 90) / 170)); if (i === sts.length - 1) a = after < 160 ? HIT : lerp(HIT, HIT + 0.95, F.eio((after - 160) / 600)); } void u; }
      return a; },
    hammer: function (g, a) { var cx = PIV[0] + HL * Math.cos(a), cy = PIV[1] + HL * Math.sin(a), ux = Math.cos(a), uy = Math.sin(a), tx = Math.sin(a), ty = -Math.cos(a);
      F.line(g, PIV[0], PIV[1], cx, cy, 34, INK); F.line(g, PIV[0], PIV[1], cx, cy, 24, '#7A4A22'); F.line(g, PIV[0] - 4 * tx, PIV[1] - 4 * ty, cx - 4 * tx, cy - 4 * ty, 6, '#A8703A');
      function quad(hl, hw, col) { F.poly(g, [[cx + tx * hl + ux * hw, cy + ty * hl + uy * hw], [cx + tx * hl - ux * hw, cy + ty * hl - uy * hw], [cx - tx * hl - ux * hw, cy - ty * hl - uy * hw], [cx - tx * hl + ux * hw, cy - ty * hl + uy * hw]], col); }
      quad(HALF + 6, 62, INK); quad(HALF, 56, '#3A3C50'); quad(HALF - 8, 44, '#5A5E78'); F.poly(g, [[cx + tx * (HALF - 2) + ux * 52, cy + ty * (HALF - 2) + uy * 52], [cx + tx * (HALF - 2) - ux * 52, cy + ty * (HALF - 2) - uy * 52], [cx + tx * (HALF - 14) - ux * 52, cy + ty * (HALF - 14) - uy * 52], [cx + tx * (HALF - 14) + ux * 52, cy + ty * (HALF - 14) + uy * 52]], '#9AA0BC'); },
    anvil: function (g, cx, top, crack) { F.poly(g, [[cx - 250, top - 6], [cx + 190, top - 6], [cx + 190, top + 50], [cx + 110, top + 70], [cx + 90, top + 150], [cx + 160, top + 190], [cx - 160, top + 190], [cx - 90, top + 150], [cx - 110, top + 70], [cx - 150, top + 50], [cx - 300, top + 6]], INK);
      F.poly(g, [[cx - 240, top], [cx + 184, top], [cx + 184, top + 44], [cx + 104, top + 64], [cx + 84, top + 146], [cx + 152, top + 184], [cx - 152, top + 184], [cx - 84, top + 146], [cx - 104, top + 64], [cx - 146, top + 44], [cx - 286, top + 6]], '#2E3044');
      g.fillStyle = '#4C5068'; g.fillRect(cx - 236, top, 420, 10); g.fillStyle = '#7A809C'; g.fillRect(cx - 200, top, 380, 4);
      if (crack > 0) { var pts = [[cx + 20, top], [cx + 34, top + 30], [cx + 18, top + 60], [cx + 40, top + 100], [cx + 26, top + 150], [cx + 44, top + 184]], n = R(crack * (pts.length - 1)); for (var i = 0; i < n; i++) { F.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 6, '#FFF6D0'); F.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, '#FFFFFF'); } } },
    draw: function (g, t, E) { var w = P.w, Z = P.Z, cx = P.cx, cy = P.cy, i, gc = gAt(t), tl = lastUp(t), landed = t >= P.TS, la = t - P.TS;
      backdrop(g, t, 640, 380, 0.7, F.mix('#4A2458', HEAT[gc], 0.25 + 0.06 * gc)); jackpotBG(g, t, P.sealX, P.sealY);
      var sh = E.shakeAt(t); g.save(); g.translate(sh[0], sh[1]);
      // the forge glow on the deck
      g.globalAlpha = 0.18 + 0.04 * gc; F.ell(g, cx, cy + 30, 330 + gc * 14, 120, HEAT[gc]); g.globalAlpha = 1;
      this.anvil(g, cx + 20, cy + 22, P.g >= 6 && landed ? clamp(la / 220, 0, 1) : 0);
      var heat = hx(HEAT[gc]), k = 0.22 + 0.06 * gc, glowA = t - tl < 300 ? 1 : 0.7;
      var qn = landed ? clamp((la - 300) / 600, 0, 1) : 0, cv = paint(w, function (j, c, o, q) { if (o === 0) return dark(c, 0.3 * (1 - qn)); var base = mixc(dark(c, 0.45), heat, k + 0.25 * q); if (landed && P.g >= 6) base = mixc(c, [255, 255, 255], 0.35 + 0.15 * Math.sin(t / 80 + o / 30)); else if (qn > 0) base = mixc(base, c, qn); return base; });
      var dropIn = F.eo(clamp(t / 420, 0, 1)); blit(g, w, cv, cx, cy - R((1 - dropIn) * 200), Z, landed && P.g >= 6 ? [{ c: '#FFD23C', a: 0.9 }, { c: '#FFFFFF', a: 1 }] : [{ c: qn > 0 ? M.RAR[P.r].c : HEAT[gc], a: qn > 0 ? 0.6 * qn : 0.55 * glowA }]);
      // the letter of each blow rises from the impact
      P.steps.forEach(function (s) { if (!s.up) return; var age = t - s.tr; if (age < 0 || age > 900) return; var u = age / 900; txt(g, M.GRADES[s.k + 1], 120, ['#FFFFFF', HEAT[s.k + 1]], P.hit[0], P.hit[1] - 110 - u * 60, pop(age, 160, 2.2), 0.5, 0.5, u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1, { ink: '#3A0A04' }); });
      this.hammer(g, this.hammerAng(t));
      E.draw(g, t);
      var xs = []; for (i = 0; i < 7; i++) xs.push(820 - 3 * 64 + i * 64); g.globalAlpha = clamp((t - 200) / 300, 0, 1); drawLadder(g, t, xs, 620, 50, function (i2) { return HEAT[i2]; }); g.globalAlpha = 1;
      var mv = F.eio(clamp((la - 650) / 450, 0, 1)); drawSeal(g, t, lerp(P.sealX, P.seal2[0], mv), lerp(P.sealY, P.seal2[1], mv), lerp(0.7, 1, mv)); drawPower(g, t, 300, 600, P.t0);
      if (landed && P.g >= 6) sparkle(g, t, 200, 250, 1000, 420, 10, ['#FFFFFF', '#FFD23C'], 51, 70);
      g.restore(); header(g); E.drawFlash(g, t); } };

  /* =========================================================================================================
     V4 THE GAUGE: a brass pressure gauge reads the weapon. Each step the needle shudders on its mark (build-up) and KICKS to the next one
     (resolve up), the pipe to the blade glows and the heat runs one notch along the blade. The stop: the needle rests and the seal is stamped
     on the glass. S: the needle slams into the red, the glass cracks and BURSTS, the needle spins off. */
  var GC = [380, 330], GR = 220, A0 = PI * 0.80, A1 = PI * 2.20;
  function gAng(i) { return lerp(A0, A1, i / 6); }
  var V4 = {
    plan: function (E) { var w = P.w, Z = P.Z = 7, cx = P.cx = 900, cy = P.cy = 300, sp = P.sp; P.t0 = 520;
      schedule(P.t0, function (k) { return R((420 + 60 * k) * sp); }, function () { return 200; }); P.tR = P.TS; if (P.g >= 6) { P.TS += 420; MARKS.land = P.TS; }
      P.steps.forEach(function (s) { if (!s.up) return; var a = gAng(s.k + 1), x = GC[0] + Math.cos(a) * (GR - 50), y = GC[1] + Math.sin(a) * (GR - 50); E.burst(s.tr, x, y, { n: 12 + s.k * 4, sp: 200 + s.k * 30, cols: ['#FFF6D0', '#FFD27A', '#FFFFFF'], life: 420, g: 300 }); E.shake(s.tr, 2 + s.k, 220);
        E.burst(s.tr, bx(w, (s.k + 2) / 7, cx, Z), cy, { n: 10 + s.k * 3, sp: 220, cols: ['#FFFFFF', '#FFF6D0', GMAT[s.k + 1][2]], life: 420 }); E.burst(s.tr, 640, 420, { n: 8, sp: 120, a0: -PI * 0.9, a1: -PI * 0.1, g: -80, cols: ['#E8E8F0', '#C8C8D8'], life: 700, s: 10 }); });
      if (P.g >= 6) { var t = P.TS - 120; E.shake(P.tR, 6, 420); E.burst(t + 120, GC[0], GC[1], { n: 90, sp: 760, cols: ['#E8F8FF', '#B8E0F0', '#FFFFFF', '#88B8D0'], life: 1000, g: 700, s: 8 }); E.burst(t + 120, GC[0], GC[1], { n: 30, sp: 220, g: -60, cols: ['#F0F0F8', '#D0D0E0'], life: 1400, s: 16 }); E.shake(t + 120, 16, 600); E.flash(t + 120, 120, '#FFFFFF', 0.3); E.ring(t + 120, GC[0], GC[1], 40, 600, 700, 10, '#FFFFFF'); }
      P.sealX = GC[0]; P.sealY = GC[1] + (P.g >= 6 ? 0 : 20); landEv(E, P.sealX, P.sealY); P.dur = P.TS + [1500, 1500, 1500, 1500, 1600, 1900, 2600][P.g]; },
    needle: function (t) { var gc = gAt(t), tl = lastUp(t), a = gAng(gc), st = stepAt(t);
      if (gc > 0 && t - tl < 400) a = lerp(gAng(gc - 1), gAng(gc), F.spring(clamp((t - tl) / 400, 0, 1), 3, 5));
      if (st) { var u = (t - st.t0) / st.d; a += Math.sin(t / 19) * (0.015 + 0.03 * u * (1 + st.k * 0.3)); }
      if (P.g >= 6 && t >= P.tR) { var la = t - P.tR; if (la < 300) a = gAng(6) + 0.04 * F.punch(la / 300, 2, 4); else if (la < 420) a = gAng(6) + 0.45 * F.ei((la - 300) / 120) + Math.sin(t / 9) * 0.03; else return null; }
      return a; },
    gauge: function (g, t) { var x = GC[0], y = GC[1], i, la = t - P.TS + 120, burst = P.g >= 6 && la >= 120, crack = P.g >= 6 && t >= P.tR + 200 ? clamp((t - P.tR - 200) / 220, 0, 1) : 0, gc = gAt(t);
      // the pipe to the blade
      var px1 = bx(P.w, 0, P.cx, P.Z) - 16, hot = t - lastUp(t) < 300; F.line(g, x + GR - 10, y + 40, px1, y + 40, 30, INK); F.line(g, x + GR - 10, y + 40, px1, y + 40, 22, '#8A5A1A'); F.line(g, x + GR - 10, y + 34, px1, y + 34, 6, hot ? '#FFF6B0' : '#E0A848');
      F.line(g, px1, y + 40, px1, P.cy + 12, 30, INK); F.line(g, px1, y + 40, px1, P.cy + 12, 22, '#8A5A1A');
      F.disc(g, x, y, GR + 14, INK); F.disc(g, x, y, GR + 8, '#7A4A10'); F.disc(g, x, y, GR + 2, '#C8902A'); F.disc(g, x - 3, y - 3, GR - 4, '#FFD27A'); F.disc(g, x, y, GR - 10, '#C8902A'); F.disc(g, x, y, GR - 18, INK);
      F.disc(g, x, y, GR - 22, burst ? '#2A2030' : '#E8DCC0');
      if (!burst) { // red zone A..S
        for (var a = gAng(5) - 0.08; a <= gAng(6) + 0.3; a += 0.01) { g.fillStyle = '#C81E1E'; g.fillRect(R(x + Math.cos(a) * (GR - 52)), R(y + Math.sin(a) * (GR - 52)), 10, 10); }
        for (i = 0; i <= 24; i++) { var aa = lerp(A0, A1 + 0.3 * 0, i / 24), big = i % 4 === 0, r0 = GR - (big ? 58 : 44); F.line(g, x + Math.cos(aa) * r0, y + Math.sin(aa) * r0, x + Math.cos(aa) * (GR - 30), y + Math.sin(aa) * (GR - 30), big ? 6 : 4, INK); }
        for (i = 0; i < 7; i++) { var ag = gAng(i), on = i <= gc, fin = t >= P.TS + 160 && i === P.g; txt(g, M.GRADES[i], fin ? 62 : 48, on ? (i >= 5 ? ['#FF5A3A', '#C81E1E'] : ['#3A2A1C', '#2A1C10']) : ['#B8AC90', '#A89C80'], x + Math.cos(ag) * (GR - 92), y + Math.sin(ag) * (GR - 92), (i === gc && gc > 0 ? kick(t - lastUp(t), 0.6, 360) : 1), 0.5, 0.5, 1, { ink: on ? '#E8DCC0' : '#E8DCC0', inkW: 2, shadow: 0 }); }
        txt(g, 'POWER', 30, ['#5A4A34', '#4A3A24'], x, y + 92, 1, 0.5, 0.5, 1, { ink: '#E8DCC0', inkW: 2, shadow: 0 });
        var na = this.needle(t); if (na !== null) { F.line(g, x - Math.cos(na) * 40, y - Math.sin(na) * 40, x + Math.cos(na) * (GR - 46), y + Math.sin(na) * (GR - 46), 10, INK); F.line(g, x - Math.cos(na) * 38, y - Math.sin(na) * 38, x + Math.cos(na) * (GR - 50), y + Math.sin(na) * (GR - 50), 6, '#B01818'); }
        F.disc(g, x, y, 22, INK); F.disc(g, x, y, 17, '#C8902A'); F.disc(g, x - 3, y - 3, 8, '#FFD27A');
        // glass glints and cracks
        g.fillStyle = 'rgba(255,255,255,0.35)'; for (i = 0; i < 3; i++) g.fillRect(R(x - 130 + i * 22), R(y - 150 + i * 10), 14, 70 - i * 18);
        if (crack > 0) { [[0.3, 1], [1.4, 0.8], [2.6, 1], [4.0, 0.9], [5.2, 0.85]].forEach(function (c, ci) { var pts = [[x + 30, y - 60]], a2 = c[0]; for (var k = 1; k < 5; k++) pts.push([pts[k - 1][0] + Math.cos(a2 + (hash(ci, k) - 0.5)) * 40 * c[1], pts[k - 1][1] + Math.sin(a2 + (hash(ci, k) - 0.5)) * 40 * c[1]]); var n = R(crack * 4); for (k = 0; k < n; k++) F.line(g, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 4, '#FFFFFF'); }); } }
      else { // burst: the empty bezel, steam pours out, the needle spins away
        var u = clamp((la - 120) / 1200, 0, 1); for (i = 0; i < 6; i++) { var sa = hash(i, 77) * 2 * PI, sd = 40 + u * 220 * hash(i, 78); g.globalAlpha = 0.5 * (1 - u); F.disc(g, x + Math.cos(sa) * sd, y + Math.sin(sa) * sd - u * 80, 40 + u * 70, '#F0EEF8'); } g.globalAlpha = 1;
        var nx = x + (la - 120) * 0.5, ny = y - (la - 120) * 0.9 + 0.0009 * Math.pow(la - 120, 2), nr = (la - 120) / 60; if (ny < H + 40) { F.line(g, nx - Math.cos(nr) * 90, ny - Math.sin(nr) * 90, nx + Math.cos(nr) * 90, ny + Math.sin(nr) * 90, 10, INK); F.line(g, nx - Math.cos(nr) * 88, ny - Math.sin(nr) * 88, nx + Math.cos(nr) * 88, ny + Math.sin(nr) * 88, 6, '#B01818'); } } },
    draw: function (g, t, E) { var w = P.w, Z = P.Z, cx = P.cx, cy = P.cy, gc = gAt(t), tl = lastUp(t), landed = t >= P.TS + 160;
      backdrop(g, t, 640, 360, 0.66, F.mix('#3A1E4A', M.RAR[P.r].f[2], 0.25)); jackpotBG(g, t, GC[0], GC[1]);
      var sh = E.shakeAt(t); g.save(); g.translate(sh[0], sh[1]);
      var intro = F.eo(clamp(t / 450, 0, 1)); g.save(); g.translate(R((1 - intro) * -500), 0); this.gauge(g, t); g.restore();
      var u = gc === 0 ? 1 / 7 : lerp(gc / 7, (gc + 1) / 7, F.eo(clamp((t - tl) / 200, 0, 1))), tg = thr(w, u);
      var cv = paint(w, function (j, c, o) { if (o === 0) return c; if (landed && P.g >= 6) return mixc(c, [255, 255, 255], 0.3 + 0.15 * Math.sin(t / 80 + o / 25)); if (o <= tg) return c; if (o <= tg + 6) return [255, 246, 216]; if (o <= tg + 12) return [255, 176, 96]; return dark(c); });
      blit(g, w, cv, cx + R((1 - intro) * 400), cy, Z, landed && P.g >= 6 ? [{ c: '#FFD23C', a: 0.9 }, { c: '#FFFFFF', a: 1 }] : null);
      E.draw(g, t);
      drawPower(g, t, 900, 540, P.t0); drawSeal(g, t, P.sealX, P.sealY, P.g >= 6 ? 1.05 : 0.85, GC[1] + GR + 34);
      if (landed && P.g >= 6) sparkle(g, t, 100, 150, 1180, 600, 10, ['#FFFFFF', '#FFD23C', '#B8E0F0'], 61, 70);
      g.restore(); header(g); E.drawFlash(g, t); } };

  /* =========================================================================================================
     V5 THE SALUTE: the crew fires a salute for the weapon. One cannon per step: its shell climbs (the build-up) and bursts in the dusk (the
     resolve): a firework in the shape of the next LETTER. The shell that does not raise the grade bursts as the SEAL. S: every gun fires at
     once and the sky fills. Wide shot of the deck: the weapon floats above the rail. */
  var GUNS = [[120, 600, 1], [280, 640, 1], [440, 600, 1], [840, 600, -1], [1000, 640, -1], [1160, 600, -1]], SKY = [640, 190], DOTS = {};
  function letterDots(ch) { if (DOTS[ch]) return DOTS[ch]; var c = F.canvas(200, 220), g = c.getContext('2d', { willReadFrequently: true }); g.font = '230px "Jersey 25", monospace'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(ch, 100, 190);
    var d = g.getImageData(0, 0, 200, 220).data, pts = []; for (var y = 0; y < 220; y += 9) for (var x = 0; x < 200; x += 9) if (d[(y * 200 + x) * 4 + 3] > 128) pts.push([x - 100, y - 115]); return (DOTS[ch] = pts); }
  var V5 = {
    plan: function (E) { var w = P.w, Z = P.Z = 5, cx = P.cx = 640, cy = P.cy = 420, sp = P.sp; P.t0 = 600;
      schedule(P.t0, function (k) { return R((480 + 45 * k) * sp); }, function () { return 230; });
      P.steps.forEach(function (s) { var gun = GUNS[s.k]; E.burst(s.t0 + 160, gun[0] + gun[2] * 84, gun[1] - 44, { n: 14, sp: 140, g: -40, a0: -PI, a1: 0, cols: ['#D8D0E0', '#B8B0C8', '#FFE0A0'], life: 700, s: 10 }); E.shake(s.t0 + 160, 3, 160);
        if (s.up) { E.burst(s.tr, SKY[0], SKY[1], { n: 26 + s.k * 6, sp: 380 + s.k * 40, g: 120, cols: ['#FFFFFF', '#FFF6D0', GMAT[s.k + 1][2]], life: 900, s: 6 }); E.shake(s.tr, 3 + s.k * 0.8, 240); E.flash(s.tr, 80, '#FFF6D0', 0.08 + 0.03 * s.k); E.burst(s.tr + 300, cx, cy, { n: 10, sp: 200, cols: ['#FFFFFF', GMAT[s.k + 1][2]], life: 400 }); } });
      P.sealX = SKY[0]; P.sealY = SKY[1]; landEv(E, P.sealX, P.sealY);
      if (P.g >= 6) { for (var i = 0; i < 6; i++) { var gn = GUNS[i]; E.burst(P.TS + 40, gn[0] + gn[2] * 40, gn[1] - 40, { n: 12, sp: 160, g: -40, a0: -PI, a1: 0, cols: ['#D8D0E0', '#FFE0A0'], life: 700, s: 10 }); }
        for (i = 0; i < 9; i++) { var fx = 140 + hash(i % 6, 9) * 1000, fy = 90 + hash(i % 6, 10) * 220; E.burst(P.TS + 420 + i * 110, fx, fy, { n: 34, sp: 360, g: 140, cols: i % 2 ? ['#FFD23C', '#FFF6B0', '#FFFFFF'] : ['#FFFFFF', '#C4D4EC', '#FFF6D0'], life: 1000, s: 6 }); } E.shake(P.TS + 40, 10, 500); }
      P.dur = P.TS + [1500, 1500, 1500, 1500, 1600, 1900, 2600][P.g]; },
    cannon: function (g, x0, y0, dir, recoil) { g.save(); g.translate(x0 - dir * recoil, y0); g.scale(1.45, 1.45); var x = 0, y = 0; F.poly(g, [[x - 34, y + 30], [x + 34, y + 30], [x + 28, y + 6], [x - 28, y + 6]], INK); F.poly(g, [[x - 30, y + 26], [x + 30, y + 26], [x + 24, y + 9], [x - 24, y + 9]], '#6A3A1A');
      var ex = x + dir * 58, ey = y - 30; F.line(g, x - dir * 20, y + 6, ex, ey, 30, INK); F.line(g, x - dir * 20, y + 6, ex, ey, 22, '#24242E'); F.line(g, x - dir * 18, y + 1, ex - dir * 2, ey - 5, 6, '#4A4A5A'); F.disc(g, ex, ey, 14, INK); F.disc(g, ex, ey, 9, '#24242E'); F.disc(g, x - 14, y + 28, 10, INK); F.disc(g, x + 14, y + 28, 10, INK); F.disc(g, x - 14, y + 28, 6, '#8A5A2A'); F.disc(g, x + 14, y + 28, 6, '#8A5A2A'); g.restore(); },
    draw: function (g, t, E) { var w = P.w, Z = P.Z, cx = P.cx, cy = P.cy, i, gc = gAt(t), tl = lastUp(t), landed = t >= P.TS + 160, la = t - P.TS;
      g.imageSmoothingEnabled = false; ['sky', 'ship', 'deck', 'us'].forEach(function (k) { if (IMG[k]) g.drawImage(IMG[k], 0, 0, W, H); }); g.fillStyle = 'rgba(14,6,26,' + (0.25 + 0.03 * gc) + ')'; g.fillRect(0, 0, W, H); jackpotBG(g, t, SKY[0], SKY[1]);
      var sh = E.shakeAt(t); g.save(); g.translate(sh[0], sh[1]);
      // the weapon over the deck, its heat one notch per letter
      var bob = R(Math.sin(t / 380) * 4), u = gc === 0 ? 1 / 7 : lerp(gc / 7, (gc + 1) / 7, F.eo(clamp((t - tl) / 300, 0, 1))), tg = thr(w, u), ap = F.eo(clamp(t / 500, 0, 1));
      g.globalAlpha = 0.3; F.ell(g, cx, 560, 160, 14, INK); g.globalAlpha = 1;
      var cv = paint(w, function (j, c, o) { if (o === 0) return c; if (landed && P.g >= 6) return mixc(c, [255, 255, 255], 0.3 + 0.15 * Math.sin(t / 80 + o / 25)); if (o <= tg) return c; if (o <= tg + 6) return [255, 246, 216]; return dark(c); });
      blit(g, w, cv, cx, cy + bob + R((1 - ap) * 80), Z, [{ c: M.RAR[P.r].c, a: 0.6 }]);
      // shells in flight (build-up): fuse at t0..t0+160, fire, climb to the sky point by tr
      var self = this; GUNS.forEach(function (gn, gi) { var s = P.steps[gi], rec = 0; if (s && t >= s.t0 + 160 && t < s.t0 + 400) rec = 10 * (1 - (t - s.t0 - 160) / 240); if (P.g >= 6 && la >= 40 && la < 280) rec = 10 * (1 - (la - 40) / 240); self.cannon(g, gn[0], gn[1], gn[2], R(rec));
        if (s && t >= s.t0 && t < s.t0 + 160 && Math.floor(t / 40) % 2) F.spark(g, gn[0] - gn[2] * 24, gn[1] - 2, 3, '#FFD23C', '#FFFFFF'); });
      if (P.g >= 6 && la >= 40 && la < 420) GUNS.forEach(function (gn3, gi3) { var e4 = F.eo((la - 40) / 380), x3 = lerp(gn3[0] + gn3[2] * 84, 140 + hash(gi3, 9) * 1000, e4), y3 = lerp(gn3[1] - 44, 90 + hash(gi3, 10) * 220, e4); for (var q3 = 1; q3 < 6; q3++) { g.fillStyle = q3 < 3 ? '#FFF6B0' : '#FFA030'; g.fillRect(R(lerp(gn3[0] + gn3[2] * 84, 140 + hash(gi3, 9) * 1000, Math.max(0, e4 - q3 * 0.04))) - 3, R(lerp(gn3[1] - 44, 90 + hash(gi3, 10) * 220, Math.max(0, e4 - q3 * 0.04))) - 3, 6, 6); } F.disc(g, x3, y3, 7, INK); });
      var st = stepAt(t); if (st && t >= st.t0 + 160) { var gn2 = GUNS[st.k], u2 = (t - st.t0 - 160) / (st.d - 160), x0 = gn2[0] + gn2[2] * 84, y0 = gn2[1] - 44, mx = lerp(x0, SKY[0], 0.5) + gn2[2] * -40, my = Math.min(y0, SKY[1]) - 140, e = F.eo(u2), a1 = lerp(x0, mx, e), b1 = lerp(y0, my, e), a2 = lerp(mx, SKY[0], e), b2 = lerp(my, SKY[1], e), sx = lerp(a1, a2, e), sy = lerp(b1, b2, e);
        for (i = 1; i < 8; i++) { var e2 = Math.max(0, e - i * 0.03), c1 = lerp(lerp(x0, mx, e2), lerp(mx, SKY[0], e2), e2), c2 = lerp(lerp(y0, my, e2), lerp(my, SKY[1], e2), e2); g.fillStyle = i < 3 ? '#FFF6B0' : '#FFA030'; g.fillRect(R(c1) - 3, R(c2) - 3, 6, 6); }
        F.disc(g, sx, sy, 8, INK); F.disc(g, sx, sy, 5, '#4A4A5A'); }
      // firework letters: each up-burst draws the new letter in dots that fly out from the burst point, glitter, and fade when the next shell bursts
      P.steps.forEach(function (s, si) { if (!s.up) return; var age = t - s.tr, nxt = P.steps[si + 1], endT = nxt ? nxt.tr : (P.g >= 6 ? P.TS + 160 : 1e9); if (age < 0 || t > endT + 250) return; var fade = t > endT ? 1 - (t - endT) / 250 : 1, pts = letterDots(M.GRADES[s.k + 1]), e3 = F.eo(clamp(age / 320, 0, 1)), sc = 1.15 + 0.05 * s.k;
        var cols = ['#FFF6D0', '#FFD23C', '#FFFFFF', GMAT[s.k + 1][2]]; g.globalAlpha = clamp(fade, 0, 1); pts.forEach(function (p, pi) { var x = R(SKY[0] + p[0] * sc * e3), y = R(SKY[1] + p[1] * sc * e3 + (age > 600 ? (age - 600) * 0.01 : 0)), tw = hash(pi, Math.floor(t / 70)) < 0.2; g.fillStyle = 'rgba(255,150,40,0.35)'; g.fillRect(x - 8, y - 8, 16, 16); g.fillStyle = tw ? '#FFFFFF' : cols[pi % 4]; g.fillRect(x - 5, y - 5, 10, 10); }); g.globalAlpha = 1; });
      E.draw(g, t);
      var xs = []; for (i = 0; i < 7; i++) xs.push(640 - 3 * 56 + i * 56); g.globalAlpha = clamp((t - 300) / 300, 0, 1); drawLadder(g, t, xs, 505, 40); g.globalAlpha = 1;
      drawSeal(g, t, P.sealX, P.sealY, 0.9); drawPower(g, t, 640, 640, P.t0, 0.85);
      g.restore(); header(g); E.drawFlash(g, t); } };

  var VS = [V1, V2, V3, V4, V5], EV = null;
  function play(o) { var v = clamp((o.v | 0) || 1, 1, 5), r = clamp(o.rarity === undefined ? 4 : o.rarity | 0, 0, 6), gr = clamp(o.grade === undefined ? 6 : o.grade | 0, 0, 6);
    MARKS = {}; P = { v: v, r: r, g: gr, w: WPN[M.WEAPON[r]], sp: 0.92 + 0.03 * r, power: R(M.DMG[r] * M.GMUL[gr]) }; EV = new Ev(); VS[v - 1].plan(EV); MARKS.end = P.dur; return P; }
  function seek(t) { if (!P) return; V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.fillStyle = '#000'; V.fillRect(0, 0, W, H); VS[P.v - 1].draw(V, t, EV); }
  window.TEMPER = { VARIANTS: VARIANTS, init: init, play: play, seek: seek, dur: function () { return P ? P.dur : 0; }, plan: function () { return P; }, marks: function () { return MARKS; }, ready: false };
})();
