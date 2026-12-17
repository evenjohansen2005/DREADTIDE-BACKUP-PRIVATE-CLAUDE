/* world.js (brief 080, lane C): a living world around the fight. Registers EXT.world and EXT.arrive.
   Stage px on the full 1280x720 canvas, fractional positions, eased. Geometry read from slice.js drawBackdrop:
   enemy ship hull x 552-1280, y 326-426 (rocks ±2 px, sin(t/1500)), masts x 756 / 1076 to y 104, half-set sail centres (764,210) / (1084,186),
   sea horizon y 310, our rail from y 398, deck from y 440, fighters' feet y 500. Time = the tMs slice.js passes (world time). */
(function () {
  var EXT = window.EXT = window.EXT || {};
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function seg(u, a, b) { return clamp((u - a) / (b - a), 0, 1); }
  function hex(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a).toFixed(3) + ')'; }
  function lerpC(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
  var seed = 20261215; function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }   // own RNG: repeatable runs

  /* ---------------------------------------------------------------- palettes (one per sea, cycling): a multiply tint over slice.js's sky */
  var BASE = { sky: hex('#2A1E44'), sky2: hex('#5E3062'), sky4: hex('#B0606C'), hor: hex('#C87A6A'), sea: hex('#4A3058'), seaL: hex('#9A5A68'), cloud: hex('#7A4468'), far: hex('#5A3654'),
    hull: hex('#3A2220'), hullD: hex('#2A1818'), hullL: hex('#5A3424'), mast: hex('#2E1C18'), sail: hex('#BFA88A'), sailD: hex('#9A8468'), rig: hex('#2A1A1A'),
    rail: hex('#6A4228'), railD: hex('#3E2616'), post: hex('#54341E'), deck: hex('#8E5E38'), deckL: hex('#A06C42'), deckD: hex('#70462A'), seam: hex('#5E3A22') };
  var PAL = [
    { name: 'dusk violet', col: null, ca: 0, tint: hex('#FFFFFF'), a: 0, hull: hex('#FFFFFF'), ha: 0, emb: hex('#D8C8B0'), embA: 0.42, mark: 'bones' },
    { name: 'storm green-grey', col: hex('#5E8478'), ca: 0.55, tint: hex('#B4C4BC'), a: 0.4, hull: hex('#4E8A6A'), ha: 0.6, emb: hex('#C8D8C8'), embA: 0.40, mark: 'anchor' },
    { name: 'ember red', col: hex('#C8502A'), ca: 0.5, tint: hex('#FFB090'), a: 0.3, hull: hex('#4A4A9A'), ha: 0.6, emb: hex('#FFB070'), embA: 0.45, mark: 'flame' }];
  /* the sea's look: hue and saturation from the palette ('color' blend), then a multiply that darkens; both at most 0.6 */
  function applyTint(ctx, p, k, y1) { if (!p.col || k <= 0) return; ctx.save();
    ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = A(p.ca * k); ctx.fillStyle = rgba(p.col); ctx.fillRect(0, 0, 1280, y1);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = A(p.a * k); ctx.fillStyle = rgba(p.tint); ctx.fillRect(0, 0, 1280, y1); ctx.restore(); }
  function palOf(sea) { return PAL[((sea || 1) - 1) % 3]; }
  function tinted(c) { return c; }   // colours stay slice.js's; the sea's look is laid over them by applyTint

  /* ---------------------------------------------------------------- state */
  var W = { t: 0, lastStart: -99999, starts: [], gullNext: 6000, gull: null, cheer: null, slump: null, wantCheer: -1, wantSlump: -1,
    lit: 0, litT: [0, 0, 0, 0], night: 0, wave: 0, sea: 1, waveT: {}, marks: [], kills: 0, pendScorch: [], stats: { starts: [], maxAlpha: 0, marksMax: 0, events: {} } };
  var GAP = 4000;   // restraint: at most one background animation starts per 4 s
  function gate(kind, t) { if (t - W.lastStart < GAP) return false; W.lastStart = t; W.stats.starts.push({ kind: kind, t: Math.round(t) }); return true; }
  function A(a) { if (a > W.stats.maxAlpha) W.stats.maxAlpha = a; return a; }   // every background alpha passes here (kept at most 0.6)

  /* ---------------------------------------------------------------- the moored ship's lanterns, crowd, emblem */
  var LANT = [{ x: 704, y: 198 }, { x: 832, y: 198 }, { x: 1032, y: 202 }, { x: 1146, y: 202 }];
  var CROWD = [{ x: 612, h: 27, ph: 0.3 }, { x: 676, h: 24, ph: 1.9 }, { x: 904, h: 28, ph: 2.7 }, { x: 968, h: 23, ph: 4.1 }, { x: 1214, h: 26, ph: 5.2 }];
  function shipBob(t) { return Math.sin(t / 1500) * 2; }
  function waveInSea(s) { return s.phase === 'boss' ? 4 : clamp(((s.wave || 1) - 1) % 5, 0, 4); }

  function drawLantern(ctx, t, L, k, bob, on) {
    var sw = Math.sin(t / 1250 + k * 1.3) * 0.13 + Math.sin(t / 530 + k) * 0.03, len = 18, px = L.x, py = L.y + bob;
    var lx = px + Math.sin(sw) * len, ly = py + Math.cos(sw) * len;
    ctx.strokeStyle = rgba(BASE.rig, A(0.6)); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lx, ly); ctx.stroke();
    if (on > 0) {
      var f = 0.85 + 0.15 * Math.sin(t / 90 + k * 1.7) * Math.sin(t / 37 + k), g = ctx.createRadialGradient(lx, ly + 6, 1, lx, ly + 6, 26);
      g.addColorStop(0, 'rgba(255,170,90,' + A(0.42 * on * f).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,150,80,0)');
      ctx.fillStyle = g; ctx.fillRect(lx - 28, ly - 22, 56, 56);
    }
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(-sw);
    ctx.fillStyle = rgba([34, 22, 16], A(0.6)); ctx.fillRect(-4.5, 0, 9, 13); ctx.fillRect(-3, -2, 6, 2);
    ctx.fillStyle = on > 0 ? rgba(lerpC([80, 52, 36], [224, 160, 92], on), A(0.6)) : rgba([70, 46, 34], A(0.6)); ctx.fillRect(-3, 2, 6, 9);
    ctx.restore();
  }
  function drawCrowd(ctx, t, bob, col) {
    var ch = W.cheer ? (t - W.cheer) / 400 : 9, sl = W.slump ? (t - W.slump) / 900 : 9;
    var up = ch >= 0 && ch < 1 ? Math.sin(ch * Math.PI) : 0, dn = sl >= 0 && sl < 1 ? Math.sin(Math.min(1, sl * 1.6) * Math.PI / 2) * (1 - seg(sl, 0.7, 1)) : 0;
    ctx.fillStyle = rgba(col, A(0.55)); ctx.strokeStyle = rgba(col, A(0.55)); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    CROWD.forEach(function (c, i) {
      var idle = Math.sin(t / 900 + c.ph) * 0.6, lag = clamp(up * 1.15 - i * 0.04, 0, 1), hop = lag * 2.5, sink = dn * 2;
      var fx = c.x, fy = 328 + bob - hop + sink, h = c.h, sh = fy - h * 0.62;   // feet, shoulder
      ctx.beginPath(); ctx.moveTo(fx - h * 0.16, fy); ctx.lineTo(fx - h * 0.2, sh + 2); ctx.lineTo(fx + h * 0.2, sh + 2); ctx.lineTo(fx + h * 0.16, fy); ctx.closePath(); ctx.fill();
      var hx = fx + dn * 1.5, hy = sh - h * 0.13 + dn * 2.5; ctx.beginPath(); ctx.arc(hx, hy, h * 0.13, 0, TAU); ctx.fill();
      [-1, 1].forEach(function (sd) {   // arms: hanging (idle), thrown up (cheer), limp (slump)
        var a0 = Math.PI / 2 + sd * (0.25 + idle * 0.05), a1 = -Math.PI / 2 + sd * 0.35, a = a0 + (a1 - a0) * lag;
        var bx = fx + sd * h * 0.19, by = sh + 3, L = h * 0.42; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * L * (1 - dn * 0.1), by + Math.sin(a) * L); ctx.stroke(); });
    });
  }
  function drawEmblem(ctx, p, x, y, alpha, kind) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = rgba(p.emb, A(alpha)); ctx.strokeStyle = rgba(p.emb, A(alpha)); ctx.lineCap = 'round';
    if (kind === 'bones') { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-11, -9); ctx.lineTo(11, 11); ctx.moveTo(11, -9); ctx.lineTo(-11, 11); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -3, 7, 0, TAU); ctx.fill(); }
    else if (kind === 'anchor') { ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 11); ctx.moveTo(-6, -7); ctx.lineTo(6, -7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 2, 10, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -14, 3, 0, TAU); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(0, -14); ctx.bezierCurveTo(9, -4, 11, 4, 6, 11); ctx.quadraticCurveTo(0, 15, -6, 11); ctx.bezierCurveTo(-11, 4, -6, -3, -2, -6); ctx.quadraticCurveTo(-1, -1, 1, 0); ctx.quadraticCurveTo(3, -7, 0, -14); ctx.fill(); }
    ctx.restore();
  }
  function drawGulls(ctx, t) {
    var g = W.gull; if (!g) return; var u = (t - g.t) / g.ms; if (u >= 1) { W.gull = null; return; }
    ctx.strokeStyle = rgba([40, 30, 48], A(0.5)); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    g.birds.forEach(function (b, i) {
      var x = g.dir > 0 ? -60 + (1400 * u) + b.dx : 1340 - (1400 * u) - b.dx, y = g.y + b.dy + Math.sin(t / 700 + i * 2) * 5, f = Math.sin(t / 150 + b.ph), w = 8 + b.s;
      ctx.beginPath(); ctx.moveTo(x - w, y - f * 4); ctx.quadraticCurveTo(x - w * 0.45, y - 3 - f * 2, x, y); ctx.quadraticCurveTo(x + w * 0.45, y - 3 - f * 2, x + w, y - f * 4); ctx.stroke(); });
  }
  function startGull(t) { var n = 2 + (rnd() < 0.5 ? 1 : 0); W.gull = { t: t, ms: 11000, dir: rnd() < 0.5 ? 1 : -1, y: 128 + rnd() * 90, birds: [] };   // a flock of 2-3
    for (var i = 0; i < n; i++) W.gull.birds.push({ dx: i * 34 + rnd() * 10, dy: (i % 2 ? -1 : 1) * (6 + i * 5), ph: rnd() * 6, s: rnd() * 3 }); W.gullNext = t + 20000 + rnd() * 6000; }
  function drawSwell(ctx, t, p) {   // slow sea swell lines between the horizon and our rail, left of the moored ship (not across our mast)
    var c = tinted(BASE.seaL, p); ctx.strokeStyle = rgba(c, A(0.28)); ctx.lineWidth = 1.5;
    [[344, 0], [370, 1.7], [388, 3.1]].forEach(function (l, k) {
      ctx.beginPath(); var first = true;
      for (var x = 0; x <= 552; x += 6) { if (x > 100 && x < 140) { first = true; continue; }
        var y = l[0] + Math.sin(x / (70 + k * 24) + t / (2600 + k * 700) + l[1]) * (1.6 + k * 0.5);
        if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); }
      ctx.stroke(); });
  }

  /* ---------------------------------------------------------------- back: tint, night, swell, ship identity, lanterns, crowd, gulls */
  function back(ctx, t, s) {
    W.t = t; if (!s) return; if (s.phase === 'sail') return;
    if (s.sea !== W.sea) { W.sea = s.sea; W.lit = 0; }
    if (s.wave !== W.wave) { W.wave = s.wave; W.waveT[s.wave] = t; }
    var p = palOf(s.sea), bob = shipBob(t), wis = waveInSea(s);
    ctx.save();
    drawSwell(ctx, t, p);
    if (p.ha > 0) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = A(p.ha); ctx.fillStyle = rgba(p.hull); ctx.fillRect(552, 324 + bob, 728, 74); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }   // the new ship's hull colour
    applyTint(ctx, p, 1, 398);
    var nt = 0.35 * wis / 4; W.night += (nt - W.night) * clamp((t - (W.nT || t)) / 1400, 0, 1); W.nT = t;   // dusk to night by wave, eased over about 1.5 s
    if (W.night > 0.003) { ctx.fillStyle = 'rgba(8,10,30,' + A(W.night).toFixed(3) + ')'; ctx.fillRect(0, 0, 1280, 398); }
    drawEmblem(ctx, p, 1084, 188 + bob, p.embA * (1 - W.night * 0.5), p.mark);
    /* background animations, one start per 4 s at most: a lantern comes on, the crowd cheers or slumps, a flock of gulls crosses */
    if (!W.gull && t >= W.gullNext && gate('gull', t)) startGull(t);
    else if (W.lit < wis && gate('lantern', t)) { W.litT[W.lit] = t; W.lit++; }
    else if (W.wantCheer >= 0 && t - W.wantCheer < 1500 && gate('cheer', t)) { W.cheer = t; W.wantCheer = -1; }
    else if (W.wantSlump >= 0 && t - W.wantSlump < 1500 && gate('slump', t)) { W.slump = t; W.wantSlump = -1; }
    for (var k = 0; k < 4; k++) { var on = k < W.lit ? (function (u) { return u >= 1 ? 1 : clamp(u * 1.4, 0, 1) * (0.6 + 0.4 * Math.abs(Math.sin(u * 19))); })((t - W.litT[k]) / 600) : 0; drawLantern(ctx, t, LANT[k], k, bob, on); }
    drawCrowd(ctx, t, bob, lerpC(tinted(BASE.hullD, p), [10, 8, 18], 0.3));
    drawGulls(ctx, t);
    ctx.restore();
  }

  /* ---------------------------------------------------------------- deck marks that stay: scorch, a dropped hat or blade */
  function addMark(m) { m.t = W.t; m.wave = W.wave; W.marks.push(m); if (W.marks.length > 8) W.marks.shift(); W.stats.marksMax = Math.max(W.stats.marksMax, W.marks.length); }
  function markAlpha(m, t) { var nx = W.waveT[m.wave + 1]; if (nx === undefined) return 1; return 1 - clamp((t - nx) / 6000, 0, 1); }   // fades over the next wave
  function deck(ctx, t, s) {
    W.t = t; if (!s) return;
    if (W.pendScorch.length) { W.pendScorch.forEach(function (x) { if (x === null) { var o = (s.ours || []).filter(function (q) { return q.alive; })[0]; x = o ? o.x : 300; } addMark({ k: 'scorch', x: x, y: 503, r: 26 + rnd() * 8 }); }); W.pendScorch = []; }
    W.marks = W.marks.filter(function (m) { return markAlpha(m, t) > 0; });
    ctx.save();
    W.marks.forEach(function (m) {
      var a = markAlpha(m, t) * eo((t - m.t) / 250);
      if (m.k === 'scorch') { var g = ctx.createRadialGradient(m.x, m.y, 2, m.x, m.y, m.r); g.addColorStop(0, 'rgba(14,8,8,' + A(0.5 * a).toFixed(3) + ')'); g.addColorStop(0.7, 'rgba(14,8,8,' + A(0.36 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(14,8,8,0)');
        ctx.save(); ctx.translate(m.x, m.y); ctx.scale(1, 0.26); ctx.translate(-m.x, -m.y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.fill(); ctx.restore(); return; }
      var dt = clamp((t - m.t) / 380, 0, 1), y = m.y - (1 - eo(dt)) * 26 * Math.sin(dt * Math.PI) - (1 - dt) * 0, rot = m.rot * eo(dt);   // drops, tips over, lies still
      ctx.save(); ctx.translate(m.x + m.dx * eo(dt), y); ctx.rotate(rot); ctx.scale(1.4, 1.4); ctx.globalAlpha = A(0.6 * a);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-12, 2, 24, 2);
      if (m.k === 'hat') { ctx.fillStyle = '#2E1E1A'; ctx.beginPath(); ctx.moveTo(-13, 1); ctx.quadraticCurveTo(0, -4, 13, 1); ctx.quadraticCurveTo(0, 3, -13, 1); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-7, -1); ctx.quadraticCurveTo(-6, -9, 0, -9); ctx.quadraticCurveTo(6, -9, 7, -1); ctx.fill(); ctx.fillStyle = '#5A3A2A'; ctx.fillRect(-7, -3, 14, 1.4); }
      else { ctx.strokeStyle = '#8C8478'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(0, -3, 12, -1); ctx.stroke();
        ctx.fillStyle = '#4A3020'; ctx.fillRect(-19, -1.5, 6, 3); ctx.fillStyle = '#7A6A48'; ctx.fillRect(-14, -4, 2, 8); }
      ctx.restore(); });
    ctx.restore();
  }
  function front(ctx, t, s) { W.t = t; }   // nothing over the fighters: the brief keeps the fight band clear

  function event(name, d) {
    d = d || {}; W.stats.events[name] = (W.stats.events[name] || 0) + 1;
    if (name === 'hurt') W.wantCheer = W.t;
    else if (name === 'kill') { W.wantSlump = W.t; W.kills++;
      if (W.kills % 3 === 1 && d.x !== undefined) addMark({ k: W.kills % 2 ? 'hat' : 'blade', x: d.x, y: 506 + (W.kills % 4) * 2, dx: 10 + (W.kills % 3) * 6, rot: (W.kills % 2 ? 0.18 : -0.12) }); }
    else if (name === 'blast' || name === 'slam') W.pendScorch.push(d.x !== undefined ? d.x : null);
    else if (name === 'boss_contact' && /slam/i.test(String(d.move || ''))) W.pendScorch.push(d.x !== undefined ? d.x : null);
  }

  /* ---------------------------------------------------------------- sail: 3000 ms between seas, full frame */
  function drawShip(ctx, dx, bob, p, mark) {
    var hull = lerpC(tinted(BASE.hull, p), p.hull, 0), hm = function (c) { return p.ha > 0 ? [c[0] * (1 - p.ha + p.ha * p.hull[0] / 255), c[1] * (1 - p.ha + p.ha * p.hull[1] / 255), c[2] * (1 - p.ha + p.ha * p.hull[2] / 255)] : c; };
    var x0 = 552 + dx, y0 = 326 + bob, mc = rgba(tinted(BASE.mast, p)), sc = tinted(BASE.sail, p), sd = tinted(BASE.sailD, p);
    ctx.strokeStyle = rgba(tinted(BASE.rig, p), 0.9); ctx.lineWidth = 1.5;
    [756, 1076].forEach(function (mx) { for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(mx + dx, 112 + bob); ctx.lineTo(mx + dx - 130 + i * 50, y0); ctx.moveTo(mx + dx, 112 + bob); ctx.lineTo(mx + dx + 90 + i * 40, y0); ctx.stroke(); } });
    ctx.fillStyle = mc; ctx.fillRect(756 + dx, 104 + bob, 10, 230); ctx.fillRect(1076 + dx, 112 + bob, 10, 222);
    [[760, 136, 92], [760, 196, 80], [1080, 144, 80], [1080, 200, 68]].forEach(function (y) { ctx.fillRect(y[0] - y[2] + dx, y[1] + bob, y[2] * 2 + 8, 4); });
    [[760, 196, 80, 224], [1080, 144, 80, 228]].forEach(function (y) { ctx.fillStyle = rgba(sc); ctx.beginPath(); ctx.moveTo(y[0] - y[2] + 4 + dx, y[1] + 4 + bob); ctx.lineTo(y[0] + y[2] + 4 + dx, y[1] + 4 + bob);
      var w2 = y[2] - (y[3] - y[1]) * 0.12; ctx.lineTo(y[0] + w2 + 4 + dx, y[3] + bob); ctx.lineTo(y[0] - w2 + 4 + dx, y[3] + bob); ctx.closePath(); ctx.fill(); ctx.fillStyle = rgba(sd); ctx.fillRect(y[0] - w2 + 4 + dx, y[3] - 5 + bob, w2 * 2, 5); });
    ctx.fillStyle = rgba(sd); ctx.fillRect(668 + dx, 140 + bob, 184, 8); ctx.fillRect(1012 + dx, 204 + bob, 136, 8);   // furled sails
    drawEmblem(ctx, p, 1084 + dx, 188 + bob, p.embA, mark);
    ctx.fillStyle = rgba(hm(tinted(BASE.hullD, p))); ctx.fillRect(x0 + 8, y0, 760, 6);
    ctx.fillStyle = rgba(hm(tinted(BASE.hull, p))); ctx.fillRect(x0, y0 + 4, 760, 96);
    ctx.fillStyle = rgba(hm(tinted(BASE.hullL, p))); ctx.fillRect(x0, y0 + 6, 760, 4); ctx.fillRect(x0, y0 + 38, 760, 2);
    ctx.fillStyle = rgba(hm(tinted(BASE.hullD, p))); for (var y = 16; y < 84; y += 10) ctx.fillRect(x0, y0 + y, 760, 2);
    for (var i = 0; i < 6; i++) ctx.fillRect(x0 + 84 + i * 108, y0 + 46, 20, 16);
    ctx.beginPath(); ctx.moveTo(x0 + 10, y0 + 8); ctx.lineTo(x0 - 14, y0 + 12); ctx.lineTo(x0 + 2, y0 + 84); ctx.lineTo(x0 + 10, y0 + 84); ctx.fill();   // the bow
    for (i = 0; i < 6; i++) { var g = ctx.createRadialGradient(x0 + 94 + i * 108, y0 + 54, 1, x0 + 94 + i * 108, y0 + 54, 16); g.addColorStop(0, 'rgba(255,170,90,0.30)'); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(x0 + 74 + i * 108, y0 + 36, 40, 36); }
  }
  function sail(ctx, u, fromSea, toSea) {
    u = clamp(u, 0, 1); var pf = palOf(fromSea), pt = palOf(toSea), m = eio(seg(u, 0.15, 0.85)), t = W.t + u * 3000, i, x;
    function C(c) { return c; }
    var night = 0.35 * (1 - m);   // from the boss's night back to the first wave's dusk
    var sky = ctx.createLinearGradient(0, 0, 0, 312); sky.addColorStop(0, rgba(C(BASE.sky))); sky.addColorStop(0.45, rgba(C(BASE.sky2))); sky.addColorStop(0.85, rgba(C(BASE.sky4))); sky.addColorStop(1, rgba(C(BASE.hor)));
    ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 312);
    var dist = eio(u);   // the world scrolls right while we sail: far islands 40 px, clouds 90 px, sea lines 200 px
    ctx.fillStyle = rgba(C(BASE.cloud), 0.5); for (i = 0; i < 6; i++) { x = ((i * 250 + 60) + dist * 90) % 1500 - 110; var y = 120 + (i * 37) % 90, w = 110 + (i * 41) % 80;
      ctx.beginPath(); ctx.ellipse(x, y, w / 2, 7, 0, 0, TAU); ctx.ellipse(x + 10, y - 7, w / 3, 7, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = rgba(lerpC(C(BASE.far), C(BASE.sky), 0.25)); [[90, 120, 16], [330, 70, 10], [520, 160, 22], [860, 90, 12], [1180, 140, 18]].forEach(function (d) {
      x = d[0] + dist * 40; ctx.beginPath(); ctx.moveTo(x - d[1], 311); ctx.quadraticCurveTo(x - d[1] * 0.3, 311 - d[2], x, 311 - d[2]); ctx.quadraticCurveTo(x + d[1] * 0.4, 311 - d[2] * 0.9, x + d[1], 311); ctx.fill(); });
    ctx.fillStyle = rgba(C(BASE.sea)); ctx.fillRect(0, 310, 1280, 92);
    ctx.strokeStyle = rgba(C(BASE.seaL), 0.45); ctx.lineWidth = 1.5;
    for (i = 0; i < 40; i++) { x = ((i * 113) % 1400 + dist * 200) % 1400 - 60; var yy = 318 + (i * 7) % 78; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 10 + (i % 4) * 7, yy); ctx.stroke(); }
    ctx.restore();   // lane A wiring: the ships, our sail, mast, rail and deck are slice.js's own bitmaps (drawn by it over this); the sea look comes in sailOver
  }
  /* sailOver(ctx, u, from, to, dx, bob): after slice.js has drawn ITS moored ship shifted by dx (out right in 0-900 ms, the next one in during 2100-3000 ms):
     that ship's hull colour and emblem (the beaten sea's while it leaves, the next sea's while it comes), then the sky's sea look blending from -> to, and the night lifting */
  function sailOver(ctx, u, fromSea, toSea, dx, bob) {
    u = clamp(u, 0, 1); var pf = palOf(fromSea), pt = palOf(toSea), m = eio(seg(u, 0.15, 0.85)), p = u < 0.5 ? pf : pt; bob = bob || 0;
    ctx.save();
    if (dx < 1280) { if (p.ha > 0) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = A(p.ha); ctx.fillStyle = rgba(p.hull); ctx.fillRect(552 + dx, 324 + bob, 728, 74); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      drawEmblem(ctx, p, 1084 + dx, 188 + bob, p.embA, p.mark); }
    applyTint(ctx, pf, 1 - m, 398); applyTint(ctx, pt, m, 398);   // the sky blends from this sea's look to the next one's (y 0-398: never our sail, rail, deck or fighters)
    var night = 0.35 * (1 - m); if (night > 0.003) { ctx.fillStyle = 'rgba(8,10,30,' + night.toFixed(3) + ')'; ctx.fillRect(0, 0, 1280, 398); }
    ctx.restore();
  }

  /* ---------------------------------------------------------------- arrivals: rope swing, plank run, jump with a roll */
  var KINDS = ['rope', 'plank', 'jump'], BASEMS = { rope: 700, plank: 800, jump: 600 }, STAG = 180;
  /* brief 081: on the far ship he is small (0.62, depth), grows with eio to 1.0 exactly at landing; far-rail spots 76 px apart (index 0 nearest our ship);
     landings of one wave at least 200 ms apart; if his slot is closer to the last lander than their two bodies allow, he lands clear and walks the rest */
  var FAR_S = 0.62, RAIL0 = 990, RAILSTEP = 76, LANDGAP = 200, LANDAT = { rope: 0.8, plank: 0.85, jump: 0.8 }, CLEAR = 4, WALKV = 0.16, BOX = {}, PREV = null;
  function boxOf(id, h) {   // his idle body box left/right of the feet, stage px (read once per type from the engine's sprite; a guess from h if that fails)
    if (BOX[id]) return BOX[id]; var b = null;
    try { var D = window.DJ, c = D.spr(D.foeH(id), 'idle', 0, true, undefined, ''), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, t = 999, l = 999, r = -1, x, y;
      for (y = 0; y < 150; y++) for (x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 60) { if (y < t) t = y; if (x < l) l = x; if (x > r) r = x; }
      if (r >= l && t < 130) { var k = h / (130 - t); b = { l: (l - 100) * k, r: (r - 99) * k }; } } catch (e) { b = null; }
    return (BOX[id] = b || { l: -0.5 * h, r: 0.35 * h }); }
  function dust(ctx, x, y, u, heavy) {   // a ring of dust where he lands (u 0..1 of the dust's life)
    if (u <= 0 || u >= 1) return; var ry = heavy ? 10 : 6, rx = (heavy ? 30 : 20) + eo(u) * (heavy ? 44 : 30), a = 0.45 * (1 - u);
    ctx.save(); ctx.strokeStyle = 'rgba(176,138,100,' + a.toFixed(3) + ')'; ctx.lineWidth = heavy ? 4 : 2.5; ctx.beginPath(); ctx.ellipse(x, y, rx, ry * (0.6 + 0.4 * eo(u)), 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(176,138,100,' + (a * 0.8).toFixed(3) + ')'; for (var i = 0; i < (heavy ? 8 : 5); i++) { var an = (i / (heavy ? 8 : 5)) * Math.PI + 0.2, r = rx * 0.9;
      ctx.beginPath(); ctx.arc(x + Math.cos(an) * r * (i % 2 ? 1 : -1), y - Math.sin(an) * ry * 0.6 - eo(u) * (heavy ? 10 : 6), (heavy ? 4 : 3) * (1 - u * 0.5), 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function pick(info) {
    if (!info || info.tier === 'boss') return null;
    var i = info.index || 0, kind = KINDS[(i + (info.wave || 0)) % 3];
    var SR = info.shipRail || { x: 1120, y: 326 }, rx = clamp(RAIL0 + i * RAILSTEP, (SR.x0 || 572) + 40, (SR.x1 || 1270) - 30), ry = SR.y, slot = info.slotX, fy = info.feetY || 500, h = info.h || 120, heavy = info.tier === 'elite', sq = heavy ? 9 : 6;
    var bx = boxOf(info.id, h); if (i === 0 || !PREV || PREV.wave !== info.wave || PREV.i !== i - 1) PREV = null;
    var sx = PREV ? Math.max(slot, PREV.x + PREV.r - bx.l + CLEAR) : slot;   // where he lands: his slot, or clear of the last lander
    if (kind === 'rope' && Math.abs(sx - rx) < 40) kind = 'jump'; if (kind === 'plank' && rx - sx < 90) kind = 'jump';   // no room for a rope's arc or a plank's slope
    var base = BASEMS[kind], delay = 0, walk = Math.abs(sx - slot), wms = walk > 0.5 ? Math.round(160 + walk / WALKV) : 0, ms = base + wms;   // delay and ms are set below, once his landing moment is known
    function lu(t01) { return clamp((t01 * ms - delay) / base, 0, 1); }   // this enemy's own 0..1 (to the end of his landing squash)
    function depth(q) { return FAR_S + (1 - FAR_S) * eio(q); }   // 0.62 on the far ship -> 1.0 at landing
    function land(v) { var k = Math.sin(clamp(v, 0, 1) * Math.PI) * (1 - clamp(v, 0, 1) * 0.3); return { sx: 1 + k * sq * 0.6 / h * 2, sy: 1 - k * sq / h }; }
    var o = { kind: kind }, raw;
    if (kind === 'rope') {
      var px = (sx * sx + (fy - 150) * (fy - 150) - rx * rx - (ry - 150) * (ry - 150)) / (2 * (sx - rx)), py = 150;   // pivot on the yard, as far from the rail as from where he lands
      var R = Math.hypot(rx - px, ry - py), a0 = Math.atan2(ry - py, rx - px), a1 = Math.atan2(fy - py, sx - px);
      var ang = function (v) { return a0 + (a1 - a0) * eio(v); };
      raw = function (v) { var sw = v / 0.8; if (sw < 1) { var a = ang(sw), s = depth(sw); return { x: px + Math.cos(a) * R, y: Math.min(fy, py + Math.sin(a) * R), rot: (a - Math.PI / 2) * 0.75 * eo(sw / 0.25), pose: 'idle', sx: s, sy: s }; }   // small on the rail, grows as he swings over
        var l = land((v - 0.8) / 0.2); return { x: sx, y: fy, rot: (a1 - Math.PI / 2) * 0.75 * (1 - eo((v - 0.8) / 0.12)), pose: 'idle', sx: l.sx, sy: l.sy }; };
      o.extra = function (ctx, t01) { var v = lu(t01), sw = Math.min(1, v / 0.8), a = ang(sw), hs = h * depth(sw);
        if (v >= 0.8) { var back = eo((v - 0.8) / 0.2); a = a1 + (a0 * 0.4 + a1 * 0.6 - a1) * back * 0.5; }   // released, the rope swings back limp
        var hx = px + Math.cos(a) * (R - hs * 0.8), hy = py + Math.sin(a) * (R - hs * 0.8);
        ctx.save(); ctx.strokeStyle = 'rgba(58,38,24,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo((px + hx) / 2 + (v >= 0.8 ? 6 : 0), (py + hy) / 2 + (v >= 0.8 ? 8 : 0), hx, hy); ctx.stroke(); ctx.restore();
        dust(ctx, sx, fy, (v - 0.8) / 0.2 * 0.9, heavy); };
    } else if (kind === 'plank') {
      var ex = sx + 14, ang0 = Math.atan2(fy - ry, ex - rx), L = Math.hypot(ex - rx, fy - ry);   // the plank's foot lands just behind his spot
      raw = function (v) {
        if (v < 0.18) return { x: rx, y: ry, rot: 0, pose: 'idle', sx: FAR_S, sy: FAR_S };
        if (v < 0.85) { var q = seg(v, 0.18, 0.85), r = eio(q), s = depth(q), stride = Math.abs(Math.sin(r * Math.PI * 5)) * 3 * s; return { x: rx + (ex - rx) * r, y: ry + (fy - ry) * r - stride * (1 - q), rot: -0.14, pose: 'idle', sx: s, sy: s }; }
        var q2 = seg(v, 0.85, 1), l = land(q2); return { x: ex + (sx - ex) * eo(q2), y: fy, rot: -0.14 * (1 - eo(q2)), pose: 'idle', sx: l.sx, sy: l.sy }; };
      o.extra = function (ctx, t01) { var v = lu(t01), drop = eo(seg(v, 0, 0.18)), al = 1 - seg(v, 0.86, 1), a = -Math.PI / 2 + (ang0 + Math.PI / 2) * drop;   // the plank tips down from upright onto our deck
        if (al <= 0) return; ctx.save(); ctx.translate(rx - 4, ry + 4); ctx.rotate(a); ctx.globalAlpha = al;
        ctx.fillStyle = '#4A2E1A'; ctx.fillRect(0, -5, L + 6, 10); ctx.fillStyle = '#7A5232'; ctx.fillRect(0, -5, L + 6, 6); ctx.fillStyle = '#3A2414'; for (var k = 30; k < L; k += 34) ctx.fillRect(k, -5, 3, 10); ctx.restore();
        dust(ctx, ex + 6, fy, (v - 0.14) / 0.2, false); dust(ctx, sx, fy, (v - 0.85) / 0.15 * 0.6, heavy); };
    } else {
      var apex = 262;
      raw = function (v) {
        if (v < 0.15) { var c = Math.sin(seg(v, 0, 0.15) * Math.PI / 2); return { x: rx, y: ry, rot: 0, pose: 'idle', sx: FAR_S * (1 + c * 0.05), sy: FAR_S * (1 - c * 0.1) }; }   // crouch on the rail
        if (v < 0.8) { var q = seg(v, 0.15, 0.8), s = depth(q), hs = h * s, cx = rx + (sx - rx) * q, bs = ry + (fy - ry) * q, cy = bs - 4 * (Math.min(ry, fy) - apex + 30) * q * (1 - q) - hs / 2,
            th = -TAU * eio(seg(q, 0.15, 0.85)), tuck = Math.sin(seg(q, 0.1, 0.9) * Math.PI) * 0.22;   // a forward roll around his middle
          var hh = hs * (1 - tuck); return { x: cx - (hh / 2) * Math.sin(th), y: cy + (hh / 2) * Math.cos(th), rot: th, pose: 'idle', sx: s, sy: s * (1 - tuck) }; }
        var l = land(seg(v, 0.8, 1)); return { x: sx, y: fy, rot: 0, pose: 'idle', sx: l.sx, sy: l.sy }; };
      o.extra = function (ctx, t01) { var v = lu(t01); dust(ctx, sx, fy, (v - 0.8) / 0.2 * 0.7, heavy); if (v > 0.1 && v < 0.25) dust(ctx, rx, ry + 2, (v - 0.1) / 0.15, false); };
    }
    var landV = LANDAT[kind]; for (var k = 0; k <= 200; k++) { var pv = raw(k / 200); if (pv.y >= fy - 2 && pv.sx >= 0.995) { landV = k / 200; break; } }   // the real moment his feet reach our deck at full size
    var landOff = base * landV; delay = PREV ? Math.max(PREV.delay + STAG * 0.5, PREV.landAbs + LANDGAP - landOff, 0) : 0; ms = o.ms = Math.round(delay + base + wms);
    PREV = { wave: info.wave, i: i, x: sx, r: bx.r, landAbs: delay + landOff, delay: delay };
    o.at = function (t01) { var tw = t01 * ms - delay - base; if (!wms || tw <= 0) return raw(lu(t01));   // landed clear of his neighbour: he walks the rest to his slot
      var w = clamp(tw / wms, 0, 1); return { x: sx + (slot - sx) * eio(w), y: fy, rot: 0, pose: w < 1 ? 'walk' : 'idle', sx: 1, sy: 1 }; };
    return o;
  }

  EXT.world = { back: back, deck: deck, front: front, event: event, sail: sail, sailOver: sailOver, _W: W, _pal: PAL };
  EXT.arrive = { pick: pick };
})();
