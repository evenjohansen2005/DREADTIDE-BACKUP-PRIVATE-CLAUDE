/* M2 BOSSES, file A: OLD BEACON (the walking lighthouse), QUEEN OYSTER (the shell that grips the rail), MAJOR MORTAR (the man who is a cannon). */
(function () {
  'use strict';
  var K = M2, M = K.M, E = K.E, R = K.R, P = K.P, U = K.U, D = K.D, I = K.I, L = K.L, T = K.T, seg = K.seg, eo = K.eo, eo3 = K.eo3, ei = K.ei, lerp = K.lerp, back = K.back, GY = K.GY, HX = K.HX, clamp = K.clamp, path = K.path;
  function within(t, a, b) { return t >= a && t < b; }
  function flick(t, a, b) { return t >= a && t < b; }

  /* ======================================================================================== 1. OLD BEACON */
  (function () {
    var OX = 188, CX = 74, pt = new K.Painter(150, 180);
    var TT = { sweep0: 200, rise0: 1000, rise1: 2200, grip: 2150, eye: 2350, tell0: 3500, lock: 4150, fire0: 4550, fire1: 4980, slump0: 5000, slump1: 5450, hits: [6020, 6190, 6360, 6560], brk: 6700, end: 8800, dur: 9200 };
    function topY(t) { if (t < TT.rise0) return 200; if (t < TT.rise1) return lerp(200, -2, eo3(seg(t, TT.rise0, TT.rise1))); if (t < TT.slump0) return -2; if (t < TT.slump1) return lerp(-2, 40, back(seg(t, TT.slump0, TT.slump1))); return 40; }
    function eyeCol(t) { if (t >= TT.brk) return null; if (t >= TT.tell0 && t < TT.fire1) return Math.floor(t / 70) % 2 && t < TT.lock ? '#FF7A5A' : '#FF3A2E'; if (t >= TT.fire1) return '#E8823A'; if (t < TT.eye) return '#6A5A70'; return '#FFE89A'; }
    function lean(t) { if (t >= TT.brk) return Math.sin((t - TT.brk) / 160) * .09 * Math.max(.3, 1 - (t - TT.brk) / 2400); if (t >= TT.tell0 && t < TT.fire1) return -.05 * seg(t, TT.tell0, TT.tell0 + 300); return Math.sin(t / 900) * .015; }
    function cracks(t) { var n = 0; TT.hits.forEach(function (h) { if (t >= h) n++; }); return n; }
    function draw(ctx, t) {
      var ty = Math.round(topY(t)); if (ty > 180) return; pt.clear(); var y0 = ty, cx = CX;
      var hide = 121; /* everything below the rail is hidden (it wades in the sea) */
      var body = P([cx - 21, y0 + 54, cx + 21, y0 + 54, cx + 34, y0 + 200, cx - 34, y0 + 200]);
      var clip = R(0, 0, 150, hide), bodyC = I(body, clip);
      pt.fill(bodyC, ['#FFF0DA', '#E6D2BC', '#B49C94', '#8C7480'], { tex: function (x, y) { var b = Math.floor((y - y0 - 50) / 14) % 2; return b ? null : null; } });
      /* red stripes */
      for (var s = 0; s < 6; s++) { var sy = y0 + 62 + s * 24; var band = I(I(body, R(0, sy, 150, 11)), clip); pt.fill(band, ['#FF8A6A', '#C8303A', '#8A1C30', '#5A1028'], { ol: '' }); }
      /* windows (little dark eyes down the tower) */
      [[cx - 4, y0 + 76], [cx + 3, y0 + 100]].forEach(function (w) { if (w[1] < hide - 4) { pt.rect(w[0], w[1], 4, 6, '#2A1A30'); pt.rect(w[0], w[1], 4, 1, '#FFD27A'); } });
      /* arms: rope-wrapped stone, from the tower to fists that grip OUR rail */
      var grip = t >= TT.grip, armY = y0 + 72, fl = grip ? [OX + 0, 0] : null;
      var fxL = grip ? 14 : cx - 40, fyL = grip ? 112 : armY + 30, fxR = grip ? 136 : cx + 40, fyR = grip ? 112 : armY + 30;
      if (t >= TT.brk) { fyL += Math.round(Math.max(0, Math.sin((t - TT.brk) / 160)) * 2); }
      if (armY < 150) { pt.fill(L(cx - 22, armY, fxL + 6, fyL - 2, 6), ['#B0A0A8', '#857684', '#5E5064']); pt.fill(L(cx + 22, armY, fxR - 6, fyR - 2, 6), ['#B0A0A8', '#857684', '#5E5064']);
        for (var r = 0; r < 4; r++) { var a = r / 4; pt.line(lerp(cx - 22, fxL + 6, a) - 3, lerp(armY, fyL - 2, a) - 4, lerp(cx - 22, fxL + 6, a) + 3, lerp(armY, fyL - 2, a) + 4, '#C89A5A'); pt.line(lerp(cx + 22, fxR - 6, a) - 3, lerp(armY, fyR - 2, a) + 4, lerp(cx + 22, fxR - 6, a) + 3, lerp(armY, fyR - 2, a) - 4, '#C89A5A'); }
        pt.fill(U(E(fxL + 4, fyL + 2, 9, 7), E(fxL - 2, fyL + 6, 5, 4)), ['#C8B8C0', '#958694', '#66586E']); pt.fill(U(E(fxR - 4, fyR + 2, 9, 7), E(fxR + 2, fyR + 6, 5, 4)), ['#C8B8C0', '#958694', '#66586E']);
        [fxL - 4, fxL + 1, fxL + 6].forEach(function (x) { pt.line(x, fyL + 4, x, fyL + 8, '#4A3C50'); }); [fxR - 6, fxR - 1, fxR + 4].forEach(function (x) { pt.line(x, fyR + 4, x, fyR + 8, '#4A3C50'); }); }
      /* gallery (the hero will stand on it) */
      var gy = y0 + 50; pt.fill(R(cx - 30, gy, 60, 5), ['#6A6A86', '#3E3A58', '#26223A']); for (var gx = cx - 29; gx <= cx + 29; gx += 4) pt.rect(gx, gy - 7, 1, 7, '#2E2A44'); pt.rect(cx - 29, gy - 7, 59, 1, '#2E2A44');
      /* lamp room: glass box with the eye inside */
      var ly = y0 + 20, ec = eyeCol(t), lr = R(cx - 18, ly, 36, 30); pt.fill(lr, ['#5A5470', '#2E2A44', '#1E1A30']);
      var glass = R(cx - 16, ly + 2, 32, 26); pt.fill(glass, ec ? ['#FFF8E0', mixG(ec), '#E8B868'] : ['#5A5A78', '#2A2A44', '#1E1E34'], { ol: '' });
      if (ec) { /* the lens eye: white, iris, pupil looking at the hero; a lid comes down when angry */
        var lidP = t < TT.eye ? 1 - seg(t, TT.eye - 200, TT.eye) : (t >= TT.tell0 && t < TT.fire1 ? .45 : (t >= TT.fire1 ? .3 : 0)), look = t > TT.rise1 ? -3 : 0;
        pt.fill(E(cx, ly + 15, 13, 11), ['#FFFFFF', '#FFF4D8', '#F0D8A8'], { ol: '#6A3A2A' });
        pt.fill(E(cx + look, ly + 15, 7, 7), [ec, ec, '#B8402A']); pt.fill(E(cx + look, ly + 15, 3, 4), ['#1A0E1E', '#1A0E1E', '#1A0E1E'], { ol: '' }); pt.rect(cx + look + 1, ly + 12, 2, 2, '#FFFFFF');
        if (lidP > 0) pt.fill(I(E(cx, ly + 15, 14, 12), R(0, ly + 2, 150, Math.round(lidP * 16))), ['#5A5470', '#3E3A58', '#2E2A44']);
        if (lidP > .2) pt.line(cx - 13, ly + 2 + Math.round(lidP * 16) - (t >= TT.tell0 ? 3 : 0), cx + 13, ly + 3 + Math.round(lidP * 16), '#1A0E1E'); }
      var nc = cracks(t); if (nc && t < TT.brk) { var cr = [[cx - 13, ly + 4, cx - 4, ly + 13, cx - 9, ly + 22], [cx + 13, ly + 3, cx + 4, ly + 12, cx + 12, ly + 21], [cx - 5, ly + 26, cx + 3, ly + 17, cx + 10, ly + 26], [cx - 15, ly + 14, cx + 15, ly + 15, cx, ly + 6]];
        for (var c = 0; c < nc; c++) { var q = cr[c]; pt.line(q[0], q[1], q[2], q[3], '#FFFFFF'); pt.line(q[2], q[3], q[4], q[5], '#FFFFFF'); } }
      if (t >= TT.brk) { /* the keeper inside: tiny, nightcap, white beard, fist up */
        var kb = Math.floor((t - TT.brk) / 180) % 2; pt.rect(cx - 3, ly + 10, 6, 10, '#3A4A8A'); pt.rect(cx - 3, ly + 5, 6, 6, '#F0C8A0'); pt.rect(cx - 3, ly + 9, 6, 4, '#F4F4F4'); pt.rect(cx - 4, ly + 2, 7, 3, '#D83A3A'); pt.rect(cx + 2, ly + 1, 3, 2, '#D83A3A'); pt.px(cx + 5, ly + 1, '#FFFFFF');
        pt.px(cx - 2, ly + 7, '#1A0E1E'); pt.px(cx + 1, ly + 7, '#1A0E1E'); pt.rect(cx + 3, ly + 6 - kb * 2, 3, 3, '#F0C8A0'); pt.rect(cx - 16, ly + 2, 2, 26, '#5A5470'); pt.rect(cx + 14, ly + 2, 2, 26, '#5A5470'); }
      /* roof cone + ball */
      pt.fill(P([cx - 23, ly + 1, cx + 23, ly + 1, cx + 4, ly - 16, cx - 4, ly - 16]), ['#FF9A7A', '#B0303A', '#7A1A30']); pt.fill(E(cx, ly - 18, 4, 4), ['#FFF0A0', '#E8B030', '#A86A20']);
      /* angry brow: the roof's rim tilts when telling */
      if (t >= TT.tell0 && t < TT.brk) { for (var bw = 0; bw < 3; bw++) { pt.line(cx - 20, ly - 1 + bw, cx - 2, ly + 6 + bw, '#1A0E1E'); pt.line(cx + 20, ly - 1 + bw, cx + 2, ly + 6 + bw, '#1A0E1E'); } }
      var white = TT.hits.some(function (h) { return t >= h && t < h + 40; }) || (t >= TT.brk && t < TT.brk + 50);
      var ln = lean(t); pt.out(ctx, OX, 0, { white: white, shear: ln ? function (y) { return Math.round((hide - y) * ln); } : null });
    }
    function mixG(c) { return c; }
    K.reg({ id: 'beacon', name: 'OLD BEACON', place: 'wades in the sea, grips OUR rail', dur: TT.dur,
      keys: { enter: 1700, tell: 4250, trick: 4700, brk: 7000 }, best: 4700,
      idea: 'The island\'s lighthouse wakes up and wades to the ship: its lamp is its eye. Tell: the eye goes red and a dotted sight line crawls across the deck to the hero. Trick: a beam that scorches the planks. Break: the hero stands on its own gallery and cracks the glass; the light goes out and a tiny angry keeper is inside.',
      weak: 'The beam is a flat band (no glow, on purpose); the stone arms are capsules.', port: 'easy: tower = 3 sprites (body, lamp room, eye frames), arms 2 sprites, beam = 3 stretched bars; the lean is a rotation (Roblox rotates labels).',
      scene: function (t) { var o = { shake: 0 }; if (within(t, TT.rise0, TT.rise1)) o.shake = 1; if (within(t, TT.grip, TT.grip + 160)) o.shake = 3; if (within(t, TT.fire0, TT.fire1)) o.shake = 2; if (within(t, TT.fire0, TT.fire0 + 34)) o.flash = 'rgba(255,240,200,0.55)';
        if (within(t, TT.brk, TT.brk + 200)) o.shake = 3; if (t >= TT.brk) o.night = 0; if (t > TT.end) o.flash = 'rgba(5,4,12,' + seg(t, TT.end, TT.dur) + ')'; if (t >= TT.tell0 && t < TT.fire1) o.red = .25; return o; },
      bg: function (ctx, t) { /* the sweeping beam in the sky before it rises */ if (t > TT.sweep0 && t < TT.rise1 + 300) { var p = seg(t, TT.sweep0, TT.rise1), a = lerp(-.25, .55, p), ox = 330, oy = 40 + (1 - p) * 30; ctx.fillStyle = 'rgba(255,240,190,0.35)';
          for (var x = 0; x < 330; x += 1) { var d = ox - x, yc = oy + Math.tan(a) * d * -1 + 0, hw = d * .07; if (yc < -30 || yc > 96) continue; ctx.fillRect(x, Math.round(yc - hw), 1, Math.max(1, Math.round(hw * 2))); } } },
      back: function (ctx, t) { var ty = topY(t); if (ty < 160 && t < TT.rise1 + 400) { /* water pouring off */ var p = seg(t, TT.rise0, TT.rise1 + 400); ctx.fillStyle = '#9AD8FF'; for (var i = 0; i < 8; i++) { var x = OX + CX - 22 + i * 6, y = Math.round(ty + 50 + ((t / 4 + i * 37) % 70)); if (y < 121) ctx.fillRect(x, y, 1, 4); } ctx.fillStyle = '#E8F8FF'; ctx.fillRect(OX + CX - 30, 112 - Math.round(Math.sin(p * 9) * 2), 60, 2); }
        draw(ctx, t); },
      deck: function (ctx, t) { /* scorch line left by the beam */ if (t >= TT.fire0 + 80) { var p = seg(t, TT.fire0, TT.fire0 + 260); ctx.fillStyle = '#2A1410'; for (var x = 60; x < lerp(60, 205, p); x++) { var w = 2 + ((x * 7) % 3); ctx.fillRect(x, 150 - (x % 2), 1, w); } ctx.fillStyle = t < TT.slump1 ? '#FF7A3A' : '#5A2A1A'; for (var x2 = 64; x2 < lerp(60, 200, p); x2 += 9) ctx.fillRect(x2, 151, 2, 1); } },
      hero: function (t) { var gy = Math.round(40 + 50); return path(t, [[0, HX, GY, 'idle'], [TT.tell0, HX, GY, 'crouch'], [TT.fire0 - 90, HX, GY, 'jump', false, 46], [TT.fire0 + 360, 50, GY, 'land'], [TT.fire0 + 520, 50, GY, 'idle'], [5500, 50, GY, 'dash'], [5700, 170, GY, 'jump', false, 18],
        [5920, 236, gy, 'flurry_a'], [6090, 236, gy, 'flurry_b'], [6260, 236, gy, 'flurry_c'], [6430, 236, gy, 'downslash'], [6860, 236, gy, 'jump', false, 22], [7200, HX, GY, 'land'], [7400, HX, GY, 'idle']]); },
      fx: function (ctx, t) { var lx = OX + CX, ly = Math.round(topY(t)) + 35;
        if (t >= TT.tell0 + 150 && t < TT.fire0) { /* the dotted sight line crawls to the hero and locks */ var p = eo(seg(t, TT.tell0 + 150, TT.lock)), tx = lerp(300, HX, p), ty2 = lerp(170, GY - 30, p); K.telegraphLine(ctx, t, lx - 10, ly, tx, ty2); if (t >= TT.lock) K.zone(ctx, t, HX - 22, HX + 22, 140, 162, seg(t, TT.lock, TT.fire0)); }
        if (t >= TT.fire0 && t < TT.fire1) { /* the beam: three bands, wide then narrowing */ var f = seg(t, TT.fire0, TT.fire1), w = f < .2 ? lerp(2, 9, f / .2) : lerp(9, 1, (f - .2) / .8), tx2 = HX - 6, ty3 = GY - 4;
          for (var x = tx2; x < lx - 10; x++) { var p2 = (x - tx2) / (lx - 10 - tx2), yc = lerp(ty3, ly, p2), ww = w * (0.5 + p2 * .5); ctx.fillStyle = '#FF8A3A'; ctx.fillRect(x, Math.round(yc - ww - 1), 1, Math.round(ww * 2 + 2)); ctx.fillStyle = '#FFE89A'; ctx.fillRect(x, Math.round(yc - ww * .6), 1, Math.max(1, Math.round(ww * 1.2))); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, Math.round(yc - ww * .2), 1, Math.max(1, Math.round(ww * .4))); }
          ctx.fillStyle = '#FFE89A'; for (var i = 0; i < 6; i++) ctx.fillRect(tx2 - 6 + ((i * 7 + t / 9) % 18) | 0, ty3 - 6 + (i * 5) % 12, 2, 2); }
        if (t >= TT.slump1 && t < TT.hits[0]) { ctx.fillStyle = '#E8E0E8'; for (var s = 0; s < 4; s++) { var a = ((t - TT.slump1) / 600 + s / 4) % 1; ctx.fillRect(lx - 4 + s * 3, Math.round(ly - 30 - a * 20), 2, 2); } }
        TT.hits.forEach(function (h, i) { K.burst(ctx, t, h, lx - 4, ly - 8 + i * 2, 6, '#FFF0C0', 12); });
        if (t >= TT.brk) { K.debris(ctx, t, TT.brk, lx, ly - 10, 18, ['#FFF8E0', '#BFE8FF', '#FFFFFF', '#FFD27A'], 11); K.dizzy(ctx, t, lx, ly - 34, 14, '#FFFFFF');
          /* gulls circling the dead lamp */ for (var g = 0; g < 2; g++) { var an = t / 400 + g * 3.1, gx = Math.round(lx + Math.cos(an) * 26), gy2 = Math.round(ly - 40 + Math.sin(an) * 6); ctx.fillStyle = '#F4F0F0'; ctx.fillRect(gx - 3, gy2, 3, 1); ctx.fillRect(gx + 1, gy2, 3, 1); ctx.fillRect(gx, gy2 + 1, 1, 1); ctx.fillStyle = '#1A0E1E'; ctx.fillRect(gx - 3, gy2 - 1 + (Math.floor(t / 150 + g) % 2), 1, 1); } } },
      hp: function (t) { if (t < TT.hits[0]) return 1; if (t >= TT.brk) return .35; return 1 - cracks(t) * .15; },
      text: function (t) { var o = []; o.push(K.word(t, TT.eye + 50, 1100, 'OLD BEACON', 160, 66, '#FF6A5A', 22));
        TT.hits.forEach(function (h, i) { o.push(K.num(t, h, [412, 388, 506, 1290][i], 250, Math.round(topY(t)) + 8 - i * 3, i === 3 ? '#FFD23C' : '#FFF2C0', i === 3 ? 14 : 11)); });
        o.push(K.word(t, TT.brk + 40, 1300, 'BREAK!', 160, 70, '#FFE070', 22)); return o; },
      portrait: function (g) { g.fillStyle = '#C8303A'; g.fillRect(3, 2, 14, 5); g.fillStyle = '#2E2A44'; g.fillRect(4, 7, 12, 10); g.fillStyle = '#FFE89A'; g.fillRect(5, 8, 10, 8); g.fillStyle = '#FFFFFF'; g.fillRect(7, 9, 6, 6); g.fillStyle = '#FF3A2E'; g.fillRect(8, 10, 4, 4); g.fillStyle = '#1A0E1E'; g.fillRect(9, 11, 2, 2); g.fillStyle = '#E6D2BC'; g.fillRect(5, 17, 10, 3); } });
  })();

  /* ======================================================================================== 2. MOTHER NACRE (the oyster that bites the ship) */
  (function () {
    var OX = 178, OY = 34, pt = new K.Painter(142, 110), HXg = 120, HYg = 70; /* hinge in painter coords */
    var TT = { rise0: 500, rise1: 1300, eyes0: 1350, open0: 1900, open1: 2350, tell0: 3300, gape: 3600, snap: 4550, hits: [5150, 5320, 5490, 5700], brk: 5900, pop: 6050, end: 8700, dur: 9100 };
    function riseY(t) { if (t < TT.rise0) return 90; if (t < TT.rise1) return lerp(90, 0, eo3(seg(t, TT.rise0, TT.rise1))); return 0; }
    function angle(t) { /* upper shell opening, radians (negative = open) */
      if (t < TT.open0) return t > TT.eyes0 ? -.08 : 0; if (t < TT.open1) return lerp(-.08, -.45, back(seg(t, TT.open0, TT.open1)));
      if (t < TT.tell0) return -.45 + Math.sin(t / 300) * .03; if (t < TT.gape) return lerp(-.45, -1.05, eo(seg(t, TT.tell0, TT.gape)));
      if (t < TT.snap - 120) return -1.05 + Math.sin(t / 40) * .02; if (t < TT.snap) return lerp(-1.05, 0, ei(seg(t, TT.snap - 120, TT.snap)));
      if (t < TT.brk) return 0; return lerp(0, -.8, eo(seg(t, TT.brk, TT.brk + 300))) + Math.sin((t - TT.brk) / 120) * .05 * Math.max(0, 1 - (t - TT.brk) / 1500); }
    function rot(x, y, a) { a = -a; var dx = x - HXg, dy = y - HYg; return [HXg + dx * Math.cos(a) - dy * Math.sin(a), HYg + dx * Math.sin(a) + dy * Math.cos(a)]; }
    function shellTex(cx, cy, rx, ry) { return function (x, y) { var a = (x - cx) / rx, b = (y - cy) / ry, d = Math.sqrt(a * a + b * b), an = Math.atan2(b, a); if (d > .86) return Math.floor(an * 9) % 2 ? 2 : 0; if (Math.floor(an * 12 + d * 3) % 3 === 0) return 2; return null; }; }
    function scallop(cy, dir) { var fs = []; for (var i = 0; i < 9; i++) { var an = Math.PI * (i + .5) / 9, x = 66 - Math.cos(an) * 58, y = cy + dir * Math.sin(an) * (dir > 0 ? 28 : 33); fs.push(E(x, y, 7, 6)); } return U.apply(null, fs); }
    function draw(ctx, t) { pt.clear(); var a = angle(t), ry = Math.round(riseY(t)), brk = t >= TT.brk;
      /* lower shell (the jaw resting on the rail) */
      var low = I(U(E(66, 70, 62, 30), scallop(70, 1)), R(0, 66, 142, 44)), lowS = M(low, 0, ry);
      pt.fill(lowS, ['#B08A78', '#6E5060', '#4A3448', '#2E2036'], { tex: function (x, y) { var yy = y - ry - 66, an = Math.atan2(yy, x - 66); return yy > 6 && Math.floor(an * 18) % 3 === 0 ? 2 : (yy > 4 && yy < 7 ? 0 : null); } });
      /* barnacles */ [[22, 82], [40, 90], [86, 88], [104, 80], [60, 92]].forEach(function (b) { pt.fill(E(b[0], b[1] + ry, 3, 2), ['#F0E8D8', '#C8BCA8', '#8A7C70']); pt.px(b[0], b[1] + ry - 1, '#3A2A30'); });
      if (brk) { pt.line(40, 72 + ry, 52, 86 + ry, '#1A0E1E'); pt.line(52, 86 + ry, 48, 95 + ry, '#1A0E1E'); }
      /* the mantle and the pearl inside (only when open) */
      if (a < -.05) { var mo = clamp(-a / .5, 0, 1); pt.fill(I(E(66, 68 + ry, 56, 8 + mo * 6), R(0, 0, 142, 70 + ry)), ['#FFC8D8', '#E88AA8', '#B05A80']);
        /* frilled lip */ for (var x = 12; x < 120; x += 4) pt.rect(x, 66 + ry + ((x / 4) % 2), 3, 2, '#FFE0EA'); }
      var pearlOut = t >= TT.pop; if (!pearlOut) pearl(pt, 62, 56 + ry + (a < -.05 ? 0 : 8), t, a, false);
      /* upper shell: rotated about the hinge; inside shows nacre when open */
      var up = I(U(E(66, 70, 62, 36), scallop(70, -1)), R(0, 28, 142, 42)), upR = T(M(up, 0, ry), HXg, HYg + ry, -a);
      var inside = a < -.25; pt.fill(upR, inside ? ['#F4F0FF', '#C8C0E8', '#8E86B8', '#6A6090'] : ['#C09A84', '#7A5868', '#523A4E', '#34243A'], { tex: inside ? function (x, y) { return ((x * 3 + y * 5) % 23 === 0) ? 0 : null; } : shellTex(66, 70 + ry, 62, 30) });
      if (inside) { /* rough outer rim seen around the edge */ var rim = D(upR, T(M(I(E(66, 70, 54, 28), R(0, 30, 142, 40)), 0, ry), HXg, HYg + ry, -a)); pt.fill(rim, ['#B08A78', '#6E5060', '#4A3448']); }
      if (!inside) [[30, 52], [52, 46], [80, 46], [100, 54]].forEach(function (b) { var p = rot(b[0], b[1] + ry, a); pt.fill(E(p[0], p[1], 3, 2), ['#F0E8D8', '#C8BCA8', '#8A7C70']); });
      /* the row of blue eyes on both lips (a scallop's many eyes) */
      var lit = t < TT.eyes0 ? 0 : Math.min(10, Math.floor((t - TT.eyes0) / 55)), look = (t >= TT.tell0 && t < TT.snap + 300) ? -1 : 0;
      for (var i = 0; i < 10; i++) { if (i >= lit) continue; var ex = 12 + i * 11, ey = 68 + ry, up2 = rot(ex, 66 + ry - 1, a);
        eye(pt, ex, ey, t, i, look, brk); if (a < -.15) eye(pt, Math.round(up2[0]), Math.round(up2[1]) - 1, t, i + 5, look, brk); }
      var white = TT.hits.some(function (h) { return t >= h && t < h + 40; }) || (t >= TT.snap && t < TT.snap + 34);
      pt.out(ctx, OX, OY, { white: white }); }
    function eye(p, x, y, t, i, look, brk) { if (brk) { p.px(x - 1, y - 1, '#1A0E1E'); p.px(x + 1, y + 1, '#1A0E1E'); p.px(x + 1, y - 1, '#1A0E1E'); p.px(x - 1, y + 1, '#1A0E1E'); p.px(x, y, '#1A0E1E'); return; }
      var blink = ((Math.floor(t / 90) + i * 7) % 41) === 0; p.rect(x - 2, y - 1, 5, 3, '#1A0E1E'); if (blink) return; p.rect(x - 1, y - 1, 3, 3, '#5AE0FF'); p.px(x + look, y, '#0A2A4A'); p.px(x - 1, y - 1, '#E8FFFF'); }
    function pearl(p, cx, cy, t, a, dizzy) { var gl = Math.floor(t / 200) % 2; p.fill(E(cx, cy, 13, 12), ['#FFFFFF', '#F4ECF8', '#C8B8E0', '#A090C8']); p.rect(cx - 7, cy - 8, 3, 2, '#FFFFFF'); if (gl) p.px(cx - 8, cy - 6, '#FFFFFF');
      /* face: half-lidded queenly eyes, a smug mouth (open wide in the gape) */
      if (dizzy) { [[cx - 5, cy - 1], [cx + 4, cy - 1]].forEach(function (e) { p.px(e[0] - 1, e[1] - 1, '#3A2050'); p.px(e[0] + 1, e[1] + 1, '#3A2050'); p.px(e[0] + 1, e[1] - 1, '#3A2050'); p.px(e[0] - 1, e[1] + 1, '#3A2050'); p.px(e[0], e[1], '#3A2050'); }); p.rect(cx - 2, cy + 5, 4, 2, '#7A2050'); }
      else { p.rect(cx - 7, cy - 2, 4, 3, '#3A2050'); p.rect(cx + 2, cy - 2, 4, 3, '#3A2050'); p.rect(cx - 7, cy - 3, 4, 1, '#B090C8'); p.rect(cx + 2, cy - 3, 4, 1, '#B090C8'); p.px(cx - 5, cy - 1, '#FF7AB0'); p.px(cx + 4, cy - 1, '#FF7AB0');
        if (a < -.7) { p.rect(cx - 4, cy + 3, 8, 6, '#5A1A40'); p.rect(cx - 3, cy + 4, 6, 1, '#FFFFFF'); } else { p.line(cx - 4, cy + 4, cx + 3, cy + 5, '#7A2050'); p.px(cx + 4, cy + 4, '#7A2050'); } }
      /* coral crown */ p.fill(P([cx - 8, cy - 10, cx - 6, cy - 19, cx - 3, cy - 12, cx, cy - 21, cx + 3, cy - 12, cx + 6, cy - 19, cx + 8, cy - 10]), ['#FFA0A0', '#FF4A6A', '#B02048']); p.px(cx, cy - 18, '#FFE070'); }
    var pp = new K.Painter(32, 32);
    K.reg({ id: 'nacre', name: 'MOTHER NACRE', place: 'a giant oyster hooked on OUR rail', dur: TT.dur, keys: { enter: 2300, tell: 4100, trick: 4560, brk: 6600 }, best: 4100,
      idea: 'The boss is a MOUTH: a giant oyster bites onto the rail; a row of little blue eyes lights up along her lips one by one; the face is a crowned pearl inside. Tell: she gapes and INHALES (loose bucket, rope and the hero slide toward her). Trick: SNAP. Break: the shell cracks, the pearl pops out and rolls to the hero\'s feet.',
      weak: 'The inside of the open shell is a pale flat area; the inhale reads only in motion (streaks).', port: 'easy: 2 shell halves (one rotated about the hinge), pearl face frames, 10 eye sprites; nacre texture baked.',
      scene: function (t) { var o = { shake: 0 }; if (within(t, TT.rise0, TT.rise1)) { o.shake = 1; o.kick = Math.round(Math.sin(t / 60) * 1); } if (within(t, TT.snap, TT.snap + 220)) o.shake = 4; 
        if (within(t, TT.gape, TT.snap)) o.shake = 1; if (within(t, TT.brk, TT.brk + 160)) o.shake = 3; if (t > TT.end) o.flash = 'rgba(5,4,12,' + seg(t, TT.end, TT.dur) + ')'; return o; },
      back: function (ctx, t) { if (t >= TT.rise0 && t < TT.rise1 + 500) { ctx.fillStyle = '#BFE8FF'; for (var i = 0; i < 10; i++) { var x = OX + 10 + i * 12, y = Math.round(OY + 60 + riseY(t) + ((t / 5 + i * 29) % 30)); if (y < 121) ctx.fillRect(x, y, 1, 3); } } },
      deck: function (ctx, t) { draw(ctx, t);
        /* loose things pulled in by the inhale: a bucket and a coil of rope */ var p = seg(t, TT.gape, TT.snap - 60); if (t < TT.snap) { [[150, 'b'], [118, 'r']].forEach(function (it, k) { var pk = clamp(p * 1.4 - k * .35, 0, 1), x = Math.round(lerp(it[0], 214, ei(pk))), y = Math.round(lerp(GY - 2, 104, ei(clamp(pk * 1.6 - .6, 0, 1))));
          if (it[1] === 'b') { ctx.fillStyle = '#1A0E1E'; ctx.fillRect(x - 5, y - 9, 10, 10); ctx.fillStyle = '#8A5A38'; ctx.fillRect(x - 4, y - 8, 8, 8); ctx.fillStyle = '#5A3A28'; ctx.fillRect(x - 4, y - 5, 8, 1); ctx.fillStyle = '#C8C8D8'; ctx.fillRect(x - 4, y - 8, 8, 1); }
          else { ctx.fillStyle = '#1A0E1E'; ctx.fillRect(x - 6, y - 5, 12, 6); ctx.fillStyle = '#D8B070'; ctx.fillRect(x - 5, y - 4, 10, 4); ctx.fillStyle = '#9A7040'; ctx.fillRect(x - 5, y - 2, 10, 1); ctx.fillRect(x - 1, y - 4, 1, 4); } }); }
        if (t >= TT.pop) { /* the pearl pops out, bounces and rolls to the hero */ var a = t - TT.pop, x2, y2; if (a < 500) { var q = a / 500; x2 = lerp(OX + 62, 150, q); y2 = lerp(OY + 56, GY - 12, q) - Math.sin(q * Math.PI) * 40; } else { var q2 = eo(seg(a, 500, 1500)); x2 = lerp(150, 112, q2); y2 = GY - 12 - Math.abs(Math.sin(q2 * 6)) * 6 * (1 - q2); }
          K.shadow(ctx, Math.round(x2), 22); pp.clear(); pearl(pp, 16, 18, t, 0, true); pp.out(ctx, Math.round(x2) - 16, Math.round(y2) - 18); } },
      hero: function (t) { return path(t, [[0, HX, GY, 'idle'], [TT.gape, HX, GY, 'crouch', false, 0, 'lin'], [TT.snap - 260, HX + 26, GY, 'jump', false, 30], [TT.snap + 120, 60, GY, 'land'], [TT.snap + 300, 60, GY, 'idle'], [4900, 60, GY, 'dash'], [5100, 186, GY, 'flurry_a'], [5270, 186, GY, 'flurry_b'], [5440, 186, GY, 'flurry_c'], [5610, 186, GY, 'downslash'], [5900, 186, GY, 'jump', false, 30], [6250, HX, GY, 'land'], [6450, HX, GY, 'idle']]); },
      fx: function (ctx, t) { if (t >= TT.gape && t < TT.snap) { /* inhale streaks */ ctx.fillStyle = '#F4EAFF'; for (var i = 0; i < 16; i++) { var ph = ((t / 300 + i * .137) % 1), x = Math.round(lerp(40, 210, ph)), y = 96 + (i * 17) % 60; ctx.fillRect(x, Math.round(lerp(y, 100, ph * ph)), 6 + (i % 3) * 3, 1); }
          K.zone(ctx, t, HX - 18, 200, 142, 162, seg(t, TT.gape, TT.snap)); }
        if (t >= TT.snap && t < TT.snap + 400) { ctx.fillStyle = '#E8F8FF'; var a = (t - TT.snap) / 400; for (var j = 0; j < 12; j++) { var an = Math.PI + j / 11 * Math.PI, r = 10 + a * 40; ctx.fillRect(Math.round(OX + 64 + Math.cos(an) * r * 1.6), Math.round(OY + 68 + Math.sin(an) * r * .6 + a * a * 30), 2, 2); } }
        TT.hits.forEach(function (h, i) { K.burst(ctx, t, h, 200 + i * 4, 112 - i * 3, 6, '#FFF0F8', 12); });
        if (t >= TT.brk) { K.debris(ctx, t, TT.brk, OX + 50, OY + 70, 14, ['#6E5060', '#F0E8D8', '#C8C0E8'], 5); if (t > TT.pop + 1500) K.dizzy(ctx, t, 112, GY - 30, 10); } },
      hp: function (t) { if (t < TT.hits[0]) return 1; var n = TT.hits.filter(function (h) { return t >= h; }).length; return t >= TT.brk ? .3 : 1 - n * .16; },
      text: function (t) { var o = [K.word(t, TT.open1 - 100, 1100, 'MOTHER NACRE', 160, 60, '#FF6A5A', 22)];
        TT.hits.forEach(function (h, i) { o.push(K.num(t, h, [376, 402, 455, 1180][i], 205, 96 - i * 3, i === 3 ? '#FFD23C' : '#FFF2C0', i === 3 ? 14 : 11)); });
        o.push(K.word(t, TT.brk + 40, 1300, 'BREAK!', 160, 60, '#FFE070', 22)); if (t > TT.pop + 600 && t < TT.end) o.push({ s: 'PEARL', x: 112, y: GY - 34, size: 9, col: '#F4ECF8' }); return o; },
      portrait: function (g) { g.fillStyle = '#6E5060'; g.fillRect(1, 12, 18, 6); g.fillStyle = '#F4ECF8'; g.fillRect(5, 6, 10, 9); g.fillStyle = '#3A2050'; g.fillRect(6, 9, 2, 2); g.fillRect(12, 9, 2, 2); g.fillStyle = '#FF4A6A'; g.fillRect(6, 2, 2, 4); g.fillRect(9, 1, 2, 5); g.fillRect(12, 2, 2, 4); g.fillStyle = '#5AE0FF'; g.fillRect(2, 13, 2, 2); g.fillRect(16, 13, 2, 2); } });
  })();

  /* ======================================================================================== 3. MAJOR MORTAR (the man who is a cannon) */
  (function () {
    var OX = 176, OY = 30, pt = new K.Painter(150, 140), CX = 74, FY = 130; /* feet line in painter = world GY */
    var TT = { whistle: 300, land: 1150, unroll0: 1450, unroll1: 1900, grab: 3000, gulp0: 3350, gulp1: 3800, fuse0: 3850, boom: 4750, fall: 5550, hits: [5800, 5970, 6140, 6340], back: 6600, brk: 6800, end: 9000, dur: 9400 };
    function unroll(t) { return t < TT.unroll0 ? 0 : t < TT.unroll1 ? back(seg(t, TT.unroll0, TT.unroll1)) : 1; }
    function draw(ctx, t) { pt.clear(); if (t < TT.land) return; var u = unroll(t), brk = t >= TT.brk, puff = t >= TT.back && t < TT.brk + 200 ? 1 + .12 * Math.sin(seg(t, TT.back, TT.brk + 200) * Math.PI) : 1;
      var sit = brk ? eo(seg(t, TT.brk, TT.brk + 300)) * 12 : 0, recoil = t >= TT.boom && t < TT.boom + 300 ? Math.round((1 - seg(t, TT.boom, TT.boom + 300)) * 5) : 0;
      var tilt = t >= TT.fuse0 && t < TT.boom + 200 ? eo(seg(t, TT.fuse0, TT.fuse0 + 400)) : 0, cx = CX + recoil, by = FY - 40 + sit + Math.round((1 - u) * 26), r = Math.round(34 * puff), ry = Math.round(30 * puff);
      /* legs (tucked when he is a ball) */ if (u > 0) { var ll = Math.round(16 * u); [[-16, -1], [14, 1]].forEach(function (lg) { var lx = cx + lg[0] + (brk ? lg[1] * 8 : 0); pt.fill(R(lx - 6, FY - ll - 2 + sit * .2, 12, ll), ['#5A6A8A', '#3A4466', '#262C48']); pt.fill(R(lx - 8 - (lg[1] < 0 ? 3 : 0), FY - 6 + Math.round(sit * .2), 16, 6), ['#7A5A40', '#4A3020', '#2E1C14']); }); }
      /* the barrel belly: iron with brass bands */ var belly = E(cx, by, r, ry);
      pt.fill(belly, ['#8A9AB8', '#4E5A7A', '#323A58', '#1E2440'], { tex: function (x, y) { var d = y - by; return (Math.abs(d + 12) <= 2 || Math.abs(d - 14) <= 2) ? null : null; } });
      [-13, 14].forEach(function (d) { pt.fill(I(belly, R(0, by + d - 2, 150, 4)), ['#FFE08A', '#D8A030', '#8A5A18'], { ol: '' }); for (var rv = cx - r + 6; rv < cx + r; rv += 7) pt.px(rv, by + d - 1, '#FFF4C0'); });
      if (brk) { pt.line(cx + 6, by - 20, cx + 14, by - 4, '#1A0E1E'); pt.line(cx + 14, by - 4, cx + 9, by + 8, '#1A0E1E'); }
      /* the muzzle in the belly: faces the hero, tilts up while the fuse burns */
      var mx = cx - r + 10 - Math.round(tilt * 2), my = by + 2 - Math.round(tilt * 8); pt.fill(E(mx, my, 11, 12), ['#FFE08A', '#D8A030', '#8A5A18']); pt.fill(E(mx - 1, my, 7, 8), ['#2A2030', '#120C18', '#120C18'], { ol: '' });
      if (t >= TT.boom && t < TT.boom + 70) pt.fill(E(mx - 1, my, 7, 8), ['#FFFFFF', '#FFF0A0', '#FFC040'], { ol: '' }); if (t >= TT.back && t < TT.back + 90) pt.fill(E(mx - 1, my, 7, 8), ['#FFFFFF', '#FF9A3A', '#FF5A2A'], { ol: '' });
      if (brk) { /* cannonballs peek out of the muzzle */ pt.fill(E(mx - 2, my + 2, 5, 5), ['#7A8090', '#3A3E4C', '#22242E']); }
      if (u < .2) { pt.out(ctx, OX, OY, { white: t < TT.land + 40 }); return; }
      /* arms: thick, rolled sleeves; the left holds a ramrod */ var hy = by - 18, sw = t >= TT.grab && t < TT.gulp0 ? seg(t, TT.grab, TT.gulp0) : 0;
      var ax = cx - r + 2, ay = by - 6 + Math.round(10 * (1 - u)), hxx = brk ? cx - r - 8 : (sw ? lerp(cx - r - 6, cx - 8, sw) : cx - r - 6), hyy = brk ? by + 16 : (sw ? lerp(by + 6, by - 46, eo(sw)) : by + 6);
      if (t >= TT.gulp0 && t < TT.gulp1) { hxx = cx - 10; hyy = by - 42; }
      pt.fill(L(ax + 6, ay - 10, hxx, hyy, 7), ['#6A7AA0', '#3A4466', '#262C48']); pt.fill(L(lerp(ax + 6, hxx, .78), lerp(ay - 10, hyy, .78), lerp(ax + 6, hxx, .84), lerp(ay - 10, hyy, .84), 7), ['#FFE08A', '#D8A030', '#8A5A18']); pt.fill(E(hxx, hyy, 6, 6), ['#F8C0A0', '#E09070', '#A85A48']);
      if (!sw && !(t >= TT.gulp0 && t < TT.gulp1) && !brk) pt.fill(L(hxx - 2, hyy - 30, hxx + 2, hyy + 22, 1), ['#C8A070', '#8A6040', '#5A3A28'], { ol: '#2A1A12' });
      if (sw || (t >= TT.gulp0 && t < TT.gulp0 + 120)) pt.fill(E(hxx, hyy - 7, 6, 6), ['#7A8090', '#3A3E4C', '#22242E']);
      pt.fill(L(cx + r - 6, by - 16, cx + r + 8, by + (brk ? 18 : 6), 7), ['#6A7AA0', '#3A4466', '#262C48']); pt.fill(L(cx + r + 6, by + (brk ? 13 : 2), cx + r + 7, by + (brk ? 15 : 4), 7), ['#FFE08A', '#D8A030', '#8A5A18']); pt.fill(E(cx + r + 8, by + (brk ? 18 : 6), 6, 6), ['#F8C0A0', '#E09070', '#A85A48']);
      /* head: small on the huge belly, a powder-keg helmet, black beard, red nose */
      var hx = cx + 4, hyh = by - ry - 8 + Math.round((1 - u) * 20), gulp = t >= TT.gulp0 && t < TT.gulp1;
      pt.fill(E(hx, hyh, 12, 11), ['#F8C0A0', '#E09070', '#A85A48']); pt.fill(P([hx - 12, hyh + 1, hx + 12, hyh + 1, hx + 10, hyh + 12, hx + 2, hyh + 17, hx - 8, hyh + 14]), ['#4A3A4A', '#241A26', '#140C16']);
      if (brk) { pt.fill(E(hx, hyh, 12, 11), ['#4A4050', '#2A2430', '#1A141E']); }
      var mouthOpen = gulp && t < TT.gulp0 + 200; pt.rect(hx - 6, hyh + 5, 12, mouthOpen ? 6 : 2, mouthOpen ? '#4A0A14' : '#1A0E1E');
      if (!brk) { pt.rect(hx - 8, hyh - 3, 5, 3, '#FFFFFF'); pt.rect(hx + 1, hyh - 3, 5, 3, '#FFFFFF'); pt.rect(hx - 8, hyh - 2, 2, 2, '#1A0E1E'); pt.rect(hx + 1, hyh - 2, 2, 2, '#1A0E1E');
        pt.line(hx - 10, hyh - 6 + (tilt ? 0 : 1), hx - 3, hyh - 4, '#1A0E1E'); pt.line(hx + 9, hyh - 6 + (tilt ? 0 : 1), hx + 1, hyh - 4, '#1A0E1E'); pt.line(hx - 10, hyh - 5, hx - 3, hyh - 3, '#1A0E1E'); }
      else { var bl = Math.floor(t / 300) % 4 === 0; pt.rect(hx - 7, hyh - 3, 4, bl ? 1 : 3, '#FFFFFF'); pt.rect(hx + 2, hyh - 3, 4, bl ? 1 : 3, '#FFFFFF'); }
      pt.fill(E(hx - 2, hyh + 2, 3, 3), brk ? ['#6A5A60', '#4A3A44', '#2A2030'] : ['#FF9A8A', '#E0504A', '#A02A30']);
      /* gulp bulge travelling down the throat into the belly */ if (gulp) { var g = seg(t, TT.gulp0 + 120, TT.gulp1); pt.fill(E(hx - 1, lerp(hyh + 14, by - 6, g), 6, 5), ['#F8C0A0', '#E09070', '#A85A48']); }
      /* keg helmet + fuse */ var kx = hx - 1, ky = hyh - 12 - (brk ? Math.round(Math.abs(Math.sin((t - TT.brk) / 200)) * 3) : 0);
      pt.fill(R(kx - 11, ky - 9, 22, 11), ['#C89060', '#8A5A38', '#5A3A24']); pt.rect(kx - 11, ky - 7, 22, 1, '#3A3A4A'); pt.rect(kx - 11, ky - 1, 22, 1, '#3A3A4A');
      if (brk) { pt.line(kx - 4, ky - 9, kx + 1, ky - 2, '#1A0E1E'); }
      var fuse = [[kx + 2, ky - 10], [kx + 8, ky - 16], [kx + 18, ky - 14], [kx + 26, ky - 4], [kx + 30, ky + 12], [cx + r - 4, by - 10]];
      for (var i = 0; i < fuse.length - 1; i++) pt.line(fuse[i][0], fuse[i][1], fuse[i + 1][0], fuse[i + 1][1], '#E8D8B0');
      pt.out(ctx, OX, OY, { white: TT.hits.some(function (h) { return t >= h && t < h + 40; }) || (t >= TT.back && t < TT.back + 50) });
      return fuse; }
    var lastFuse = null;
    function fusePos(t) { if (!lastFuse || t < TT.fuse0 || t >= TT.boom) return null; var p = seg(t, TT.fuse0, TT.boom), n = lastFuse.length - 1, f = p * n, i = Math.min(n - 1, Math.floor(f)), q = f - i; return [OX + lerp(lastFuse[i][0], lastFuse[i + 1][0], q), OY + lerp(lastFuse[i][1], lastFuse[i + 1][1], q)]; }
    K.reg({ id: 'mortar', name: 'MAJOR MORTAR', place: 'lands on OUR deck as a cannonball', dur: TT.dur, keys: { enter: 1800, tell: 4500, trick: 5420, brk: 7300 }, best: 4500,
      idea: 'A man who is a cannon. Entrance: a cannonball whistles in, cracks the deck and UNROLLS into him. Tell: he swallows a ball (the gulp slides down), the fuse on his powder-keg hat burns down his back while a shadow grows where it will land. Trick: a mortar shot that falls on the shadow. Break: the hero jams the muzzle, it backfires inside him; sooty face, he sits down and balls roll out.',
      weak: 'The ramrod is thin; the belly bands read as stripes rather than brass at phone size.', port: 'easy: belly, head, keg, arms as sprites; fuse spark = 1 sprite on a path; the puff is a whole-number scale (1x -> 2 frames pre-made).',
      scene: function (t) { var o = { shake: 0 }; if (within(t, TT.land, TT.land + 250)) o.shake = 4; if (within(t, TT.boom, TT.boom + 200)) o.shake = 3; if (within(t, TT.boom, TT.boom + 34)) o.flash = 'rgba(255,240,200,0.45)'; if (within(t, TT.fall, TT.fall + 260)) o.shake = 4;
        if (within(t, TT.back, TT.back + 260)) o.shake = 3; if (t > TT.end) o.flash = 'rgba(5,4,12,' + seg(t, TT.end, TT.dur) + ')'; return o; },
      deck: function (ctx, t) { /* crater where he landed, and where the shell fell */ if (t >= TT.land) { ctx.fillStyle = '#2A160F'; ctx.fillRect(OX + CX - 30, GY + 1, 60, 3); ctx.fillStyle = '#4A2A1A'; ctx.fillRect(OX + CX - 36, GY + 4, 72, 1); }
        if (t >= TT.fall) { ctx.fillStyle = '#1A0C08'; ctx.fillRect(HX - 16, GY - 2, 32, 6); ctx.fillStyle = '#C8783A'; ctx.fillRect(HX - 14, GY - 3, 4, 1); ctx.fillRect(HX + 6, GY - 3, 5, 1); }
        if (t >= TT.grab - 600 && t < TT.brk) { /* his pile of shot */ [[300, 0], [310, 0], [305, -8]].forEach(function (b, k) { if (k === 2 && t > TT.grab) return; ctx.fillStyle = '#1A0E1E'; ctx.fillRect(b[0] - 5, GY + b[1] - 9, 10, 10); ctx.fillStyle = '#4A4E5C'; ctx.fillRect(b[0] - 4, GY + b[1] - 8, 8, 8); ctx.fillStyle = '#8A90A0'; ctx.fillRect(b[0] - 3, GY + b[1] - 7, 2, 2); }); }
        if (t >= TT.land) K.shadow(ctx, OX + CX, 60); lastFuse = draw(ctx, t) || lastFuse;
        if (t >= TT.brk + 200) { /* balls roll out toward the hero */ for (var k = 0; k < 4; k++) { var a = seg(t, TT.brk + 200 + k * 220, TT.brk + 1400 + k * 220); if (a <= 0) continue; var x = Math.round(lerp(OX + CX - 30, 120 + k * 18, eo(a))), y = GY - 4; ctx.fillStyle = '#1A0E1E'; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.fillStyle = '#4A4E5C'; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillStyle = '#8A90A0'; ctx.fillRect(x - 3 + (Math.floor(a * 9) % 2) * 3, y - 3, 2, 2); } } },
      hero: function (t) { return path(t, [[0, HX, GY, 'idle'], [TT.fuse0 + 400, HX, GY, 'crouch'], [TT.boom + 180, HX, GY, 'dash'], [TT.boom + 480, 160, GY, 'idle'], [5700, 160, GY, 'dash'], [5760, 186, GY, 'flurry_a'], [5930, 186, GY, 'flurry_b'], [6100, 186, GY, 'flurry_c'], [6270, 186, GY, 'downslash'], [6560, 186, GY, 'jump', false, 30], [6950, HX + 10, GY, 'land'], [7150, HX + 10, GY, 'idle']]); },
      fx: function (ctx, t) {
        if (t >= TT.whistle && t < TT.land) { var p = seg(t, TT.whistle, TT.land), x = lerp(340, OX + CX, p), y = lerp(-10, GY - 30, p) - Math.sin(p * Math.PI) * 50, rr = Math.round(lerp(3, 26, ei(p))); ctx.fillStyle = '#1A0E1E'; ctx.fillRect(Math.round(x - rr), Math.round(y - rr), rr * 2, rr * 2); ctx.fillStyle = '#4E5A7A'; ctx.fillRect(Math.round(x - rr + 1), Math.round(y - rr + 1), rr * 2 - 2, rr * 2 - 2); ctx.fillStyle = '#8A9AB8'; ctx.fillRect(Math.round(x - rr + 3), Math.round(y - rr + 3), Math.max(1, rr / 2 | 0), Math.max(1, rr / 2 | 0));
          ctx.fillStyle = '#F4E8D8'; for (var i = 1; i < 6; i++) ctx.fillRect(Math.round(x + i * 7), Math.round(y - i * 3), 3, 1); }
        if (t >= TT.land) K.debris(ctx, t, TT.land, OX + CX, GY - 4, 16, ['#A8683C', '#7C4A2C', '#F4E8D8'], 3);
        if (t >= TT.gulp0 - 300 && t < TT.gulp0 + 200) { var g = seg(t, TT.gulp0 - 300, TT.gulp0 + 100); }
        var fp = fusePos(t); if (fp) { var fl = Math.floor(t / 50) % 2; ctx.fillStyle = '#FF7A3A'; ctx.fillRect(Math.round(fp[0]) - 3, Math.round(fp[1]) - 1, 7, 3); ctx.fillRect(Math.round(fp[0]) - 1, Math.round(fp[1]) - 3, 3, 7); ctx.fillStyle = fl ? '#FFFFFF' : '#FFE070'; ctx.fillRect(Math.round(fp[0]) - 1, Math.round(fp[1]) - 1, 3, 3); ctx.fillStyle = '#FF7A3A'; for (var s = 0; s < 4; s++) ctx.fillRect(Math.round(fp[0] + Math.cos(t / 30 + s * 1.6) * 4), Math.round(fp[1] + Math.sin(t / 30 + s * 1.6) * 4), 1, 1);
          /* the landing shadow grows at the hero */ var gp = seg(t, TT.fuse0, TT.fall); ctx.fillStyle = 'rgba(20,6,12,' + (0.25 + gp * .4) + ')'; var w = Math.round(8 + gp * 26); ctx.fillRect(HX - w, GY - 1, w * 2, 3); ctx.fillRect(HX - w + 3, GY - 2, w * 2 - 6, 5); if (t > TT.fuse0 + 250) K.zone(ctx, t, HX - w, HX + w, 146, 164, gp); }
        if (t >= TT.boom && t < TT.fall) { var gp2 = seg(t, TT.fuse0, TT.fall); ctx.fillStyle = 'rgba(20,6,12,' + (0.25 + gp2 * .4) + ')'; var w2 = Math.round(8 + gp2 * 26); ctx.fillRect(HX - w2, GY - 1, w2 * 2, 3); ctx.fillRect(HX - w2 + 3, GY - 2, w2 * 2 - 6, 5);
          K.zone(ctx, t, HX - w2, HX + w2, 146, 164, gp2);
          var up = seg(t, TT.boom, TT.boom + 350), dn = seg(t, TT.fall - 350, TT.fall); if (up < 1) { ctx.fillStyle = '#1A0E1E'; var bx = OX + CX - 30 - up * 30, by2 = 112 - up * 130; ctx.fillRect(Math.round(bx) - 4, Math.round(by2) - 4, 9, 9); }
          if (dn > 0) { var r2 = Math.round(lerp(5, 10, dn)); ctx.fillStyle = '#1A0E1E'; ctx.fillRect(HX - r2, Math.round(lerp(-12, GY - 8, ei(dn))) - r2, r2 * 2, r2 * 2); ctx.fillStyle = '#4E5A7A'; ctx.fillRect(HX - r2 + 1, Math.round(lerp(-12, GY - 8, ei(dn))) - r2 + 1, r2 * 2 - 2, r2 * 2 - 2); }
          /* smoke ring at the muzzle */ var sr = seg(t, TT.boom, TT.boom + 500); if (sr < 1) { ctx.fillStyle = '#E8E0E8'; for (var k = 0; k < 10; k++) { var an = k / 10 * Math.PI * 2; ctx.fillRect(Math.round(OX + CX - 26 - sr * 16 + Math.cos(an) * (5 + sr * 8)), Math.round(110 - sr * 14 + Math.sin(an) * (5 + sr * 8)), 2, 2); } } }
        if (t >= TT.fall) { K.debris(ctx, t, TT.fall, HX, GY - 4, 18, ['#A8683C', '#7C4A2C', '#FFD27A'], 9); K.burst(ctx, t, TT.fall, HX, GY - 6, 10, '#FFE070', 22); }
        TT.hits.forEach(function (h, i) { K.burst(ctx, t, h, 208, 118 - i * 3, 6, '#FFF0C0', 12); });
        if (t >= TT.back) { var sm = (t - TT.back); ctx.fillStyle = '#5A5060'; for (var e = 0; e < 6; e++) { var a2 = ((sm / 700 + e / 6) % 1); ctx.fillRect(OX + CX + 4 + (e % 2 ? 14 : -14) + Math.round(Math.sin(a2 * 6) * 2), Math.round(OY + 50 - a2 * 30), 3, 3); } }
        if (t >= TT.brk) K.dizzy(ctx, t, OX + CX + 4, OY + 30, 14); },
      hp: function (t) { if (t < TT.hits[0]) return 1; var n = TT.hits.filter(function (h) { return t >= h; }).length; return t >= TT.back ? .25 : 1 - n * .15; },
      text: function (t) { var o = [K.word(t, TT.unroll1, 1100, 'MAJOR MORTAR', 140, 60, '#FF6A5A', 22)];
        TT.hits.forEach(function (h, i) { o.push(K.num(t, h, [344, 398, 421, 1060][i], 208, 98 - i * 3, i === 3 ? '#FFD23C' : '#FFF2C0', i === 3 ? 14 : 11)); });
        o.push(K.word(t, TT.back + 30, 500, 'BOOM', 250, 74, '#FF8A3A', 18)); o.push(K.word(t, TT.brk + 100, 1300, 'BREAK!', 140, 60, '#FFE070', 22)); return o; },
      portrait: function (g) { g.fillStyle = '#8A5A38'; g.fillRect(4, 1, 12, 5); g.fillStyle = '#E09070'; g.fillRect(4, 6, 12, 8); g.fillStyle = '#241A26'; g.fillRect(4, 12, 12, 6); g.fillStyle = '#FFFFFF'; g.fillRect(5, 8, 3, 2); g.fillRect(11, 8, 3, 2); g.fillStyle = '#E0504A'; g.fillRect(9, 10, 2, 2); g.fillStyle = '#E8D8B0'; g.fillRect(14, 0, 1, 2); } });
  })();

})();
