// scene.js: the REAL fight deck (captured from slice2 by deck-capture.js + cap-cut.py) with a deck-size boss, its story light, FX, game-style numbers,
// the game's own HUD, and a name card. ?boss=lamp|veil  ?clip=in|atk|stg  ?v=1 (9:16 1080x1920; default 16:9 1280x720)  ?t=<ms> one exact frame.
(function () {
  var Q = new URLSearchParams(location.search), BOSS = Q.get('boss') || 'lamp', CLIP = Q.get('clip') || 'in', VERT = Q.get('v') === '1';
  var LEN = { in: 3800, atk: 2800, stg: 2400 }[CLIP];
  var TOP = 560, GW = 1280, GH = 720 + TOP, X0 = 150, CAPLURE = VERT ? 120 : 200, LUNGE = VERT ? 50 : 70, UIQ = [];   // G: the game screen (1280x720 at y TOP) with sky above it for the 9:16 frame; X0 = the 9:16 window
  var NAME = { lamp: 'THE LAMPLIGHTER', veil: 'THE VEIL WITCH' }[BOSS], HOOK = { lamp: "DON'T FOLLOW THE LIGHT", veil: 'SHE COMES DOWN FROM THE RIGGING' }[BOSS];
  var IMG = {}, G, g, F, f, FG, fg, OUTC, o, bcv = document.createElement('canvas');
  function load(k, s) { return new Promise(function (r, j) { var i = new Image(); i.onload = function () { IMG[k] = i; r(); }; i.onerror = function () { j(new Error('missing ' + s)); }; i.src = s; }); }
  function cl(x) { return Math.max(0, Math.min(1, x)); } function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function eo(u) { u = cl(u); return 1 - Math.pow(1 - u, 3); } function ei(u) { u = cl(u); return u * u * u; } function eio(u) { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eback(u) { u = cl(u); var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }
  function lerp(a, b, u) { return a + (b - a) * u; } function ev(x) { return Math.round(x / 2) * 2; }
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  // ---------------- art-res FX helpers (F = normal, FG = additive glow), coordinates in ART px of the game screen (0..640, 0..360+TOP/2)
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); }
  function disc(c, cx, cy, rx, ry, col) { c.fillStyle = col; for (var y = Math.ceil(cy - ry); y <= cy + ry; y++) { var u = (y + 0.5 - cy) / ry; if (Math.abs(u) > 1) continue; var hw = Math.round(rx * Math.sqrt(1 - u * u)); if (hw > 0) c.fillRect(Math.round(cx) - hw, y, hw * 2, 1); } }
  function ring(c, cx, cy, r, th, col, sy) { sy = sy || 1; c.fillStyle = col; for (var y = Math.floor(cy - r * sy) - 1; y <= cy + r * sy + 1; y++) for (var x = Math.floor(cx - r) - 1; x <= cx + r + 1; x++) { var d = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) / sy); if (d <= r && d > r - th) c.fillRect(x, y, 1, 1); } }
  function block(c, x, y, s, col, line) { x = Math.round(x); y = Math.round(y); if (line) px(c, x - 1, y - 1, s + 2, s + 2, line); px(c, x, y, s, s, col); }
  function thick(c, pts, w, col) { c.fillStyle = col; for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (var k = 0; k <= n; k++) { var x = lerp(a[0], b[0], k / n), y = lerp(a[1], b[1], k / n); c.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w); } } }
  // ---------------- game-style text (copied from slice2's txt(): Jersey 25, #140C1C stroke, round joins)
  function txt(c, s, x, y, size, col, align, out2) { c.font = Math.round(size) + "px 'Jersey 25', monospace"; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (out2) { c.lineWidth = Math.max(5, size / 6) + 4; c.strokeStyle = out2; c.strokeText(s, x, y); }
    c.lineWidth = Math.max(5, size / 6); c.strokeStyle = '#140C1C'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
  var NCOL = { us: ['#FFF4D8', '#FFF4D8', '#FFE7A0', '#FFD23C'], them: ['#FF8070', '#FF6A5A', '#FF5A4A', '#FF3A2A'], px: [34, 42, 54, 70] };
  // a damage number: steps [[t, value, step]] (the game's ladder: it pops on birth, bumps and counts up on each blow, rises 28 px, fades)
  function number(c, M, t, n) { var s0 = n.steps[0][0]; if (t < s0) return; var cur = n.steps[0], prev = null; n.steps.forEach(function (s) { if (t >= s[0]) { prev = cur; cur = s; } });
    var a = t - s0, ba = t - cur[0], life = n.life || 1400, end = n.steps[n.steps.length - 1][0] + life; if (t > end) return;
    var sc = a < 60 ? 0.6 + 0.7 * eo(a / 60) : a < 160 ? 1.3 - 0.3 * eo((a - 60) / 100) : ba < 140 ? 1 + 0.3 * (1 - ba / 140) : 1;
    var st = cur[2], size = (n.big || NCOL.px[st]) * sc * (st >= 3 ? 1.15 : 1) * M.k, v = Math.round(ba < 120 && prev && prev !== cur ? lerp(prev[1], cur[1], ba / 120) : cur[1]);
    var s = (n.ours ? '-' : '') + v.toLocaleString('en-US'), y = M.y(n.y - 28 * eo(a / life) - (st >= 3 ? 6 : 0)), nx = M.x(n.x); c.font = Math.round(size) + "px 'Jersey 25', monospace"; var hw = c.measureText(s).width / 2 + 10; nx = Math.max(hw, Math.min(c.canvas.width - hw, nx));
    c.globalAlpha = cl((end - t) / 150);
    if (st >= 3 && ba < 110) { c.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - ba / 110)).toFixed(2) + ')'; c.beginPath(); c.ellipse(nx, y, size * 0.3 * s.length + 14, size * 0.5, 0, 0, 7); c.fill(); }
    txt(c, s, nx, y, size, n.ours ? NCOL.them[st] : NCOL.us[st], 'center', st >= 2 ? (n.ours ? '#FFB0A0' : '#C8962C') : null);
    if (n.word && t >= n.word[0]) txt(c, n.word[1], nx, y - size * 0.72, 22 * M.k, n.word[2] || '#FFE27A');
    c.globalAlpha = 1; }
  // ---------------- the crew (24 captured idle frames each, ping-pong), with offsets, white flash, jitter
  var CREW = { sorrel: { x: 160, w: 90 }, wren: { x: 250, w: 92 }, cap: { x: 342, w: 114 } }, FLASH = document.createElement('canvas');
  function crew(t, mod) { ['sorrel', 'wren', 'cap'].forEach(function (k) { var C = CREW[k], m = (mod && mod[k]) || {}, fi = Math.floor(t / 50) % 46; fi = fi < 24 ? fi : 46 - fi; fi = Math.max(0, Math.min(23, fi));
      var x = ev(C.x + (m.dx || 0)), y = TOP + 336 + ev(m.dy || 0);
      g.drawImage(IMG['crew-' + k], fi * C.w, 0, C.w, 178, x, y, C.w, 178);
      if (m.flash > 0) { FLASH.width = C.w; FLASH.height = 178; var q = FLASH.getContext('2d'); q.drawImage(IMG['crew-' + k], fi * C.w, 0, C.w, 178, 0, 0, C.w, 178); q.globalCompositeOperation = 'source-atop'; q.fillStyle = m.fcol || '#FFFFFF'; q.fillRect(0, 0, C.w, 178); g.globalAlpha = m.flash; g.drawImage(FLASH, x, y); g.globalAlpha = 1; } }); }
  function crewPos(k) { var C = CREW[k]; return [C.x + C.w / 2, TOP + 336 + 100]; }
  // ---------------- lights on the deck (mast lanterns + windows), each with its own on-level
  var BOX = [[106, 168, 62, 62], [442, 168, 56, 56], [618, 352, 56, 50], [726, 352, 56, 50], [834, 352, 56, 50], [942, 352, 56, 50], [1050, 352, 56, 50], [1158, 352, 56, 50]];
  function lights(lv) { BOX.forEach(function (b, i) { var a = lv ? lv[i] : 1; if (a <= 0) return; g.globalAlpha = cl(a); g.drawImage(IMG.lights, b[0], b[1], b[2], b[3], b[0], TOP + b[1], b[2], b[3]); g.globalAlpha = 1; }); }
  // ---------------- the boss sprite at 2 screen px per art px; behind = clipped at the deck line and covered by the rail
  function boss(cv, sx, sy, behind, white) { sx = ev(sx); sy = ev(sy); var X = sx - cv.ox * 2, Y = sy - cv.oy * 2;
    if (behind) { g.save(); g.beginPath(); g.rect(0, 0, GW, TOP + 446); g.clip(); }
    g.drawImage(cv, X, Y, cv.width * 2, cv.height * 2);
    if (white > 0) { FLASH.width = cv.width; FLASH.height = cv.height; var q = FLASH.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = white; g.drawImage(FLASH, X, Y, cv.width * 2, cv.height * 2); g.globalAlpha = 1; }
    if (behind) { g.restore(); g.drawImage(IMG.rail, 0, 386, 1280, 66, 0, TOP + 386, 1280, 66); }
    return { x: X, y: Y }; }
  function toScreen(cv, sx, sy, lx, ly) { return [ev(sx) + lx * 2, ev(sy) + ly * 2]; }
  // ---------------- frame assembly
  function begin(sh) { g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#1E1636'; g.fillRect(0, 0, GW, GH);
    var bands = ['#1C1434', '#221838', '#271B3E', '#2A1E44']; for (var i = 0; i < 4; i++) { g.fillStyle = bands[i]; g.fillRect(0, i * TOP / 4, GW, TOP / 4 + 2); }
    for (var s = 0; s < 70; s++) { var x = ev(hash(s) * GW), y = ev(hash(s + 99) * (TOP - 8)); g.fillStyle = hash(s + 7) > 0.7 ? '#C8C0E8' : '#8A80B8'; g.fillRect(x, y, 2, 2); }
    g.translate(ev(sh[0]), ev(sh[1])); g.drawImage(IMG.bg, 0, TOP);
    f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, F.width, F.height); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, FG.width, FG.height); }
  function flushF() { g.drawImage(F, 0, 0, F.width * 2, F.height * 2); }
  function flushFG() { g.globalCompositeOperation = 'lighter'; g.drawImage(FG, 0, 0, FG.width * 2, FG.height * 2); g.globalCompositeOperation = 'source-over'; }
  function dim(a, col) { if (a <= 0) return; g.fillStyle = col || 'rgba(8,6,26,' + a.toFixed(3) + ')'; if (col) g.globalAlpha = a; g.fillRect(-20, -20, GW + 40, GH + 40); g.globalAlpha = 1; }
  // a light pool: flat additive rings (art res), on the body and on the deck under it
  function pool(cx, cy, r, col, k, deckY) { var c = col; k = k || 1;
    [[1, 0.08], [0.66, 0.16], [0.36, 0.26]].forEach(function (q) { fg.globalAlpha = q[1] * k; disc(fg, cx, cy, r * q[0], r * q[0], c); });
    if (deckY) [[1.5, 0.14], [1.0, 0.18], [0.55, 0.22]].forEach(function (q) { fg.globalAlpha = q[1] * k; disc(fg, cx, deckY, r * q[0], r * q[0] * 0.22, c); });
    fg.globalAlpha = 1; }
  function shadow(cx, y, rx) { f.globalAlpha = 0.45; disc(f, cx, y, rx, Math.max(2, rx * 0.16), '#140C1C'); f.globalAlpha = 1; }
  // ---------------- the name card (UI layer)
  function card(c, cx, cy, t0, t) { if (t < t0) return; var a = t - t0, sc = a < 90 ? 1.35 - 0.35 * eo(a / 90) : a < 200 ? 1 + 0.04 * Math.sin((a - 90) / 110 * Math.PI) : 1, w = VERT ? 980 : 760, h = VERT ? 230 : 196;
    c.save(); c.translate(cx, cy); c.scale(sc, sc);
    var sl = eo(a / 140); c.fillStyle = '#05070F'; c.fillRect(-w / 2 * sl - 6, -h / 2 - 6, w * sl + 12, h + 12); c.fillStyle = '#FF3C6E'; c.fillRect(-w / 2 * sl - 2, -h / 2 - 2, w * sl + 4, h + 4); c.fillStyle = '#2A0A16'; c.fillRect(-w / 2 * sl + 2, -h / 2 + 2, w * sl - 4, h - 4); c.fillStyle = '#5A1428'; c.fillRect(-w / 2 * sl + 2, -h / 2 + 2, w * sl - 4, 6);
    if (a > 60) { txt(c, 'BOSS', 0, -h / 2 + (VERT ? 34 : 28), VERT ? 46 : 40, '#FF3C6E'); txt(c, NAME, 0, VERT ? -6 : -4, VERT ? 104 : 84, '#FFF4D8'); txt(c, HOOK, 0, h / 2 - (VERT ? 38 : 32), VERT ? 40 : 32, '#FFD8B0'); }
    if (a < 110) { c.fillStyle = 'rgba(255,240,220,' + (0.85 * (1 - a / 110)).toFixed(2) + ')'; c.fillRect(-w / 2 * sl, -h / 2, w * sl, h); }
    c.restore(); }
  function bigWord(c, M, s, x, y, t0, t, col) { if (t < t0) return; var a = t - t0, sc = a < 80 ? 1.4 - 0.4 * eo(a / 80) : 1; txt(c, s, M.cx, M.y(y), 72 * sc * M.k, col || '#FFF4D8', 'center', '#FF3C6E'); }
  function wtxt(c, M, s, x, y, size, col) { txt(c, s, M.x(x), M.y(y), size * M.k, col); }
  function UI(fn) { var args = [].slice.call(arguments, 1); UIQ.push(function (c, M) { fn.apply(null, [c, M].concat(args)); }); }

  // ======================= THE LAMPLIGHTER =======================
  var LAMPX = VERT ? 700 : 900, LAMPY = TOP + 498;
  function lampLight(cv, sx, sy, k, deckY) { var L = cv.light; pool((ev(sx) + L.x * 2) / 2, (ev(sy) + L.y * 2) / 2, 64, '#FFB040', k, deckY); }
  function lampIdle(t, extra) { return Object.assign({ open: 0.28 + 0.06 * Math.sin(t / 420), sw: 0.25 * Math.sin(t / 380), rod: Math.sin(t / 600) * 0.8, bob: Math.round(Math.sin(t / 300) * 1), tail: t / 260, step: 0, fl: t }, extra || {}); }
  function lampIN(t) {
    var sh = [0, 0], land = 1750, sk = t > land ? Math.max(0, 1 - (t - land) / 450) : 0; sh = [(hash(Math.floor(t / 33)) - 0.5) * 14 * sk, (hash(Math.floor(t / 33) + 5) - 0.5) * 14 * sk];
    if (t > 1880 && t < 2300) { var rk = 1 - (t - 1880) / 420; sh[0] += (hash(Math.floor(t / 40) + 9) - 0.5) * 8 * rk; }
    begin(sh);
    // lights go out one by one (windows right to left, then the mast lanterns), a flare before each dies
    var outT = [850, 760, 670, 580, 490, 400, 300, 220].reverse(), lv = BOX.map(function (b, i) { var ot = [960, 1050, 220, 300, 400, 490, 580, 680][i]; if (t < ot) return 1; if (t < ot + 70) return 1.5; return Math.max(0.12, 1 - (t - ot - 70) / 80) * (t > 2800 ? cl((t - 2800) / 600) * 0.6 + 0.12 : 1); });
    lights(lv);
    // the boss: hidden in the water, its lure on a long line first; then the head; then the vault over the rail; then the roar
    var sx, sy, behind = true, P;
    if (t < 1000) { sx = LAMPX + 50; sy = TOP + 700; }
    else if (t < 1400) { var u = eo(seg(t, 1000, 1400)); sx = LAMPX + 50; sy = lerp(TOP + 700, TOP + 474, u); }
    else if (t < land) { var u2 = seg(t, 1400, land); sx = lerp(LAMPX + 50, LAMPX, u2); sy = lerp(TOP + 474, LAMPY, u2) - Math.sin(u2 * Math.PI) * 90; behind = u2 < 0.42; }
    else { sx = LAMPX; sy = LAMPY; behind = false; }
    if (t < 1400) P = lampIdle(t, { open: lerp(0.2, 0.62, seg(t, 1050, 1400)), step: 0, eye: t < 1150 ? 0 : 1 });
    else if (t < land) { var u3 = seg(t, 1400, land); P = lampIdle(t, { open: 0.5, step: Math.sin(u3 * Math.PI) * -1.2, stepF: Math.sin(u3 * Math.PI), sq: -0.08 * Math.sin(u3 * Math.PI), sw: -0.8 * Math.sin(u3 * Math.PI) }); }
    else if (t < 1880) { var u4 = seg(t, land, 1880); P = lampIdle(t, { open: lerp(0.5, 0.15, u4), sq: 0.12 * (1 - u4), sw: 0.6 * (1 - u4) }); }
    else if (t < 2400) { var u5 = seg(t, 1880, 2000), u6 = seg(t, 2150, 2400); P = lampIdle(t, { open: lerp(0.15, 1, eo(u5)) - 0.7 * eio(u6), lean: 4 * eo(u5) - 4 * u6, sw: 0.9 * Math.sin((t - 1880) / 70) * (1 - u6), rod: -2 * eo(u5) * (1 - u6) }); }
    else P = lampIdle(t, { look: t > 3000 ? 1 : 0 });
    // the lure on its long line: floats up out of the sea, drifts toward the crew, reels back in as the head rises
    var free = t < 1400, lanS = null;
    if (free) { var fu = seg(t, 1000, 1400), lx = LAMPX - 80 - 90 * eo(seg(t, 0, 1000)) + Math.sin(t / 260) * 10, ly = TOP + 300 + Math.sin(t / 330) * 8 - 18 * eo(seg(t, 0, 600)); lanS = [lx, ly];
      var natural = toScreen(null, sx, sy, 0, 0); lanS = [lerp(lx, 0, 0) , ly]; P.lan = [(lanS[0] - ev(sx)) / 2, (lanS[1] - ev(sy)) / 2]; if (fu > 0) { var nat = BOSSES.lamp(lampIdle(t)).light; P.lan = [lerp(P.lan[0], nat.x, eio(fu)), lerp(P.lan[1], nat.y, eio(fu))]; } }
    var cv = BOSSES.lamp(P, bcv);
    var lx2 = (ev(sx) + cv.light.x * 2) / 2, ly2 = (ev(sy) + cv.light.y * 2) / 2;
    shadow(ev(sx) / 2 - 4, TOP / 2 + 249, behind ? 0 : 44 * (sy >= LAMPY - 4 ? 1 : 0.6));
    flushF(); f.clearRect(0, 0, F.width, F.height);
    if (free) { // the line from the rod tip (behind the rail) up to the lantern
      var tip = [(ev(sx) - 2 * 66) / 2, (ev(sy) - 2 * 98) / 2]; thick(f, [[lx2, ly2 - 14], [lerp(lx2, tip[0], 0.5) + 6, lerp(ly2, tip[1], 0.5)], [tip[0], tip[1]]], 1, '#C8B49A'); }
    if (!behind) crew(t);
    boss(cv, sx, sy, behind);
    if (free) { g.save(); g.beginPath(); g.rect(0, 0, GW, TOP + 446); g.clip(); flushF(); g.restore(); f.clearRect(0, 0, F.width, F.height); g.drawImage(IMG.rail, 0, 386, 1280, 66, 0, TOP + 386, 1280, 66); }
    if (behind) crew(t);
    // landing: dust, splinters, sea water off its body
    if (t > land) { var la = t - land; for (var i = 0; i < 18; i++) { var an = -Math.PI * hash(i + 3), sp = 30 + 70 * hash(i + 11), tt = la / 1000, x = LAMPX / 2 - 20 + (hash(i) - 0.5) * 60 + Math.cos(an) * sp * tt * (i % 2 ? 1 : -1), y = TOP / 2 + 247 + Math.sin(an) * sp * tt * 1.4 + 160 * tt * tt;
        if (la < 700 && y < TOP / 2 + 252) block(f, x, y, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? '#8A5A34' : i % 3 === 1 ? '#C8D8F0' : '#6E88B8', '#140C1C'); }
      for (var d = 0; d < 6; d++) { var da = la / 500; if (da < 1) { f.globalAlpha = 0.7 * (1 - da); disc(f, LAMPX / 2 - 30 + d * 14 + (d - 3) * 10 * da, TOP / 2 + 246 - 4 * da, 6 + 8 * da, 3 + 3 * da, '#B89A7A'); f.globalAlpha = 1; } } }
    // the roar: flat rings from the mouth
    if (t > 1880 && t < 2500) for (var r = 0; r < 3; r++) { var ra = (t - 1880 - r * 110) / 420; if (ra > 0 && ra < 1) ring(f, (ev(sx) + 2 * (6 - 46)) / 2, (ev(sy) + 2 * (-44 + 8)) / 2, 10 + 90 * eo(ra), 4, ra < 0.5 ? '#FFD8A0' : '#C87A50', 0.8); }
    flushF(); f.clearRect(0, 0, F.width, F.height);
    var dk = 0.42 * eo(seg(t, 200, 1100)) - (t > 2800 ? 0.16 * seg(t, 2800, 3400) : 0); dim(dk);
    lampLight(cv, sx, sy, 1.0 + (t > 1880 && t < 2200 ? 0.4 : 0) + 0.12 * Math.sin(t / 90), behind && sy > LAMPY + 60 ? null : TOP / 2 + 249);
    if (t < 1100) BOX.forEach(function (b, i) { var ot = [960, 1050, 220, 300, 400, 490, 580, 680][i]; if (t > ot && t < ot + 300) { var u = (t - ot) / 300; for (var k = 0; k < 3; k++) block(f, (b[0] + b[2] / 2) / 2 + (k - 1) * 3 + u * 4, TOP / 2 + (b[1] + 6) / 2 - u * 18 - k * 3, 2, '#7A6A80'); } });
    flushFG(); flushF();
    return { hud: 'in', card: 2300 };
  }
  function lampATK(t) {
    var hitT = 1060, stop = t >= hitT && t < hitT + 120, te = stop ? hitT : t > hitT + 120 ? t - 120 : t, sk = t > hitT ? Math.max(0, 1 - (t - hitT) / 380) : 0, sh = [(hash(Math.floor(t / 33)) - 0.5) * 16 * sk, (hash(Math.floor(t / 33) + 5) - 0.5) * 12 * sk];
    begin(sh); lights([0.35, 0.35, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3]);
    var lure = seg(te, 150, 800), capDx = CAPLURE * eio(lure), P, lean = 0;
    if (t > hitT) { var kb = seg(t, hitT + 120, hitT + 300), back = seg(t, 1700, 2300); capDx = lerp(CAPLURE, -24, eo(kb)) * (1 - back) + 0 * back; if (back > 0) capDx = lerp(-24, 0, eio(back)); }
    if (te < 800) P = lampIdle(te, { lk: 1 + 0.6 * lure, sw: 0.5 * Math.sin(te / 120) * lure + 0.25 * Math.sin(te / 380), open: 0.28 });
    else if (te < 1000) { var u = eo(seg(te, 800, 1000)); P = lampIdle(te, { open: lerp(0.28, 1, u), lean: 10 * u, sq: -0.06 * u, sw: -0.6 * u, rod: -2 * u }); lean = 10 * u; }
    else if (te < hitT + 1) { var u2 = seg(te, 1000, hitT); lean = lerp(10, -LUNGE, ei(u2)); P = lampIdle(te, { open: lerp(1, 0.05, ei(seg(te, 1030, hitT))), lean: 0, sq: 0.1 * u2, sw: 1.0, step: 1 }); }
    else { var u3 = seg(te, hitT + 200, 1700); lean = lerp(-LUNGE, 0, eio(u3)); P = lampIdle(te, { open: lerp(0.05, 0.3, u3), sw: 0.9 * (1 - u3) + 0.25 * Math.sin(te / 380), step: 1 - u3 }); }
    var cv = BOSSES.lamp(P, bcv); var sx = LAMPX + lean * 2, sy = LAMPY;
    shadow(ev(sx) / 2 - 4, TOP / 2 + 249, 44); flushF(); f.clearRect(0, 0, F.width, F.height);
    var capHit = t >= hitT && t < hitT + 200;
    crew(t, { cap: { dx: capDx, flash: capHit ? 1 - (t - hitT) / 200 : lure > 0 && t < hitT ? 0.18 * (0.5 + 0.5 * Math.sin(t / 60)) : 0, fcol: capHit ? '#FFFFFF' : '#FFC060' } });
    boss(cv, sx, sy, false);
    var cp = crewPos('cap'), cx = (cp[0] + capDx) / 2, cy = cp[1] / 2;
    // hypnotic rings from the lantern toward the captain
    var Ls = [(ev(sx) + cv.light.x * 2) / 2, (ev(sy) + cv.light.y * 2) / 2];
    if (te > 150 && te < 900) for (var r = 0; r < 4; r++) { var ra = ((te - 150) / 260 + r / 4) % 1; ring(f, lerp(Ls[0], cx, ra * 0.7), lerp(Ls[1], cy - 20, ra * 0.7), 4 + 16 * ra, 2, ra < 0.5 ? '#FFE0A0' : '#E89A50'); }
    // the bite: tooth sparks + a bite crescent
    if (t >= hitT && t < hitT + 500) { var ba = (t - hitT) / 500; for (var i = 0; i < 14; i++) { var an = hash(i + 40) * Math.PI * 2, sp = 20 + 40 * hash(i + 50); block(f, cx + Math.cos(an) * sp * ba, cy - 16 + Math.sin(an) * sp * ba + 30 * ba * ba, i % 2 ? 2 : 3, i % 3 ? '#FFF4D8' : '#FFC060', '#140C1C'); }
      } if (t >= hitT - 60 && t < hitT + 260) { var cl2 = eo(seg(t, hitT - 60, hitT)), al = 1 - seg(t, hitT + 120, hitT + 260);
      for (var q = -3; q <= 3; q++) { var tx = cx + q * 7, up = cy - 46 + cl2 * 22, dn = cy + 12 - cl2 * 22; f.globalAlpha = al;
        for (var r2 = 0; r2 < 9; r2++) { var hw2 = Math.max(0, 3 - Math.floor(r2 / 3)); px(f, tx - hw2 - 1, up + r2, hw2 * 2 + 3, 1, '#140C1C'); px(f, tx - hw2, up + r2, hw2 * 2 + 1, 1, '#FFF4D8'); px(f, tx - hw2 - 1, dn - r2, hw2 * 2 + 3, 1, '#140C1C'); px(f, tx - hw2, dn - r2, hw2 * 2 + 1, 1, '#FFF4D8'); } f.globalAlpha = 1; } }
    flushF();
    dim(0.3); lampLight(cv, sx, sy, 1.0 + 0.7 * lure * (t < hitT ? 1 : 0) + 0.1 * Math.sin(t / 90), TOP / 2 + 249);
    if (lure > 0 && t < hitT) { fg.globalAlpha = 0.22 * lure; disc(fg, cx, cy - 18, 24, 34, '#FFB040'); fg.globalAlpha = 1; }
    flushFG();
    if (t >= hitT && t < hitT + 70) { g.fillStyle = 'rgba(255,170,90,0.28)'; g.fillRect(-20, -20, GW + 40, GH + 40); }
    if (te > 300 && te < 1000) { var wa = te - 300; UI(wtxt, 'LURE', ev(sx) - 140, TOP + 200 - 6 * eo(wa / 300), 30 * (wa < 120 ? eback(wa / 120) : 1), '#FFB347'); }
    if (t >= hitT && t < hitT + 900) UI(wtxt, 'SNAP!', ev(sx) - 180, TOP + 170 - 10 * eo((t - hitT) / 900), 44 * (t - hitT < 120 ? eback((t - hitT) / 120) : 1), '#FFF4D8');
    UI(number, t, { x: cp[0] + capDx - 10, y: TOP + 330, ours: true, steps: [[hitT, 486, 2], [1380, 544, 3]], big: 74, life: 1500, word: [1380, 'BLEED', '#FF8070'] });
    return { hud: 'in' };
  }
  function lampSTG(t) {
    var gulp = 820, sk = t > gulp ? Math.max(0, 1 - (t - gulp) / 300) * 0.6 + (t > 1050 ? Math.max(0, 1 - (t - 1050) / 500) : 0) : (t > 100 && t < 260 ? 0.5 : 0), sh = [(hash(Math.floor(t / 33)) - 0.5) * 14 * sk, (hash(Math.floor(t / 33) + 5) - 0.5) * 10 * sk];
    begin(sh); lights([0.35, 0.35, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3]);
    var P, g2 = eo(seg(t, 1000, 1350)), base = lampIdle(t);
    var natural = BOSSES.lamp(lampIdle(t)).light, mouth = [-40, -38];
    if (t < 300) P = lampIdle(t, { crack: t > 100 ? 1 : 0, lk: t > 100 && t < 220 ? 1.8 : 1, lean: t > 100 ? 6 * (1 - seg(t, 100, 300)) : 0 });
    else if (t < gulp) { var u = seg(t, 300, gulp), arc = eio(seg(t, 520, gulp)); P = lampIdle(t, { crack: 1, open: lerp(0.3, 1, eo(seg(t, 300, 560))), lean: 6 * eo(seg(t, 300, 560)), rod: -3 * arc, lk: 1.2,
      lan: [lerp(natural.x, mouth[0] + 8, arc) + Math.sin(arc * Math.PI) * -6, lerp(natural.y, mouth[1], arc) - Math.sin(arc * Math.PI) * 34] }); }
    else { var u2 = seg(t, gulp, gulp + 60), roar = seg(t, 1350, 1500), shut = seg(t, 1900, 2200); P = lampIdle(t, { lanOn: false, open: t < 1350 ? lerp(1, 0.08, u2) : lerp(0.08, 1, eo(roar)) - 0.6 * shut, glow: g2, lean: t < 1350 ? 0 : 5 * eo(roar) * (1 - shut), sq: t < gulp + 150 ? 0.1 : 0, look: t > 1600 ? 1 : 0 }); }
    var cv = BOSSES.lamp(P, bcv); var sx = LAMPX, sy = LAMPY;
    shadow(ev(sx) / 2 - 4, TOP / 2 + 249, 44); flushF(); f.clearRect(0, 0, F.width, F.height);
    crew(t); boss(cv, sx, sy, false, t > 100 && t < 180 ? 0.9 : 0);
    var B = [(ev(sx) + 2 * 6) / 2, (ev(sy) + 2 * -44) / 2];
    // glass shards when it bites the lantern
    if (t > gulp && t < gulp + 500) { var a = (t - gulp) / 500; for (var i = 0; i < 10; i++) { var an = -Math.PI * (0.1 + 0.8 * hash(i + 70)), sp = 25 + 35 * hash(i + 80); block(f, B[0] - 40 + Math.cos(an) * sp * a, B[1] + 4 + Math.sin(an) * sp * a + 60 * a * a, 2, i % 2 ? '#FFF4C8' : '#86705A', '#140C1C'); } }
    if (t > 1050 && t < 1700) for (var r = 0; r < 2; r++) { var ra = (t - 1050 - r * 160) / 520; if (ra > 0 && ra < 1) ring(f, B[0], B[1], 20 + 80 * eo(ra), 5, ra < 0.5 ? '#FFD27A' : '#C2581E', 0.75); }
    flushF();
    var dk = t < gulp ? 0.3 : t < 1000 ? lerp(0.3, 0.62, seg(t, gulp, gulp + 60)) : lerp(0.62, 0.34, seg(t, 1000, 1300)); dim(dk);
    if (t < gulp) lampLight(cv, sx, sy, 1 + (t > 100 && t < 260 ? 0.6 : 0), TOP / 2 + 249);
    else if (g2 > 0) { pool(B[0], B[1], 70 * g2, '#FF9A3C', 0.9 * g2 + (t > 1350 && t < 1900 ? 0.4 : 0), TOP / 2 + 249); }
    if (t > 1050 && t < 1800) for (var e = 0; e < 22; e++) { var ea = (t - 1050 - e * 25) / 700; if (ea > 0 && ea < 1) { var an = hash(e + 300) * Math.PI * 2, rr = 26 + 70 * eo(ea); block(f, B[0] + Math.cos(an) * rr, B[1] + Math.sin(an) * rr * 0.8 - 20 * ea, 2, ea < 0.5 ? '#FFF2C8' : '#F09A30', '#140C1C'); } }
    flushFG(); flushF();
    UI(number, t, { x: ev(sx) - 120, y: TOP + 250, steps: [[100, 1250, 3]], big: 70, life: 850, word: [100, 'LANTERN BROKEN', '#FFE27A'] });
    UI(bigWord, 'STAGE II', 640, TOP + 150, 1080, t);
    return { hud: t < 520 ? 'in' : '2', shatter: 520 };
  }

  // ======================= THE VEIL WITCH =======================
  var VX = VERT ? 700 : 900, VY = TOP + 470;
  function veilIdle(t, x) { return Object.assign({ t: t, eye: 1, hk: 1 + 0.12 * Math.sin(t / 160), sq: 0.06 * Math.sin(t / 340) }, x || {}); }
  function veilLight(sx, sy, k, deck) { pool(ev(sx) / 2, (ev(sy) + 2 * -91) / 2, 58, '#7FD8FF', k, deck ? TOP / 2 + 249 : null); }
  function veilIN(t) {
    var slap = 1650, sk = t > slap ? Math.max(0, 1 - (t - slap) / 380) : 0, sh = [(hash(Math.floor(t / 33)) - 0.5) * 10 * sk, (hash(Math.floor(t / 33) + 5) - 0.5) * 10 * sk];
    begin(sh);
    var lv = BOX.map(function (b, i) { var ot = 300 + Math.abs(b[0] - 900) * 0.9; return t < ot ? 1 : (t < ot + 60 ? 1.5 : Math.max(0.25, 1 - (t - ot - 60) / 200)); }); lights(lv);
    // descent in jelly pulses (each pulse: contract, then push down)
    var sy, P, sq, ph = (t % 420) / 420;
    if (t < 1400) { var k = Math.floor(t / 420), push = eo(seg(ph, 0.35, 0.9)); sy = TOP + lerp(VERT ? -160 : 10, 300, (k + push) / (1400 / 420)); sq = ph < 0.35 ? 0.25 * eo(ph / 0.35) : 0.25 - 0.38 * eo(seg(ph, 0.35, 0.7)) + 0.13 * seg(ph, 0.7, 1); }
    else if (t < slap) { sy = lerp(TOP + lerp(VERT ? -160 : 10, 300, 0.9), VY, ei(seg(t, 1400, slap))); sq = -0.1; }
    else { sy = VY + Math.round(Math.sin((t - slap) / 300) * 3) * (t > 2300 ? 1 : 0); sq = t < slap + 150 ? 0.18 * (1 - (t - slap) / 150) : 0.06 * Math.sin(t / 340); }
    var eye = t < 2000 ? 0 : t < 2080 ? seg(t, 2000, 2080) : (t > 3100 && t < 3260 ? 0.3 : 1);
    P = veilIdle(t, { sq: sq, eye: eye, gown: lerp(0.55, 1, eo(seg(t, 1700, 2200))), arms: t > 2000 && t < 2400 ? 0.5 * Math.sin(seg(t, 2000, 2400) * Math.PI) : 0, tlen: lerp(1.25, 1, seg(t, 1400, 1800)), hk: 1 + (t > 2000 && t < 2300 ? 0.5 : 0) + 0.12 * Math.sin(t / 160) });
    var cv = BOSSES.veil(P, bcv); var sx = VX;
    shadow(ev(sx) / 2, TOP / 2 + 249, 30 * cl((sy - TOP) / 470));
    flushF(); f.clearRect(0, 0, F.width, F.height);
    crew(t, { sorrel: { flash: 0.12 * cl((sy - TOP - 200) / 270), fcol: '#7FD8FF' }, wren: { flash: 0.12 * cl((sy - TOP - 200) / 270), fcol: '#7FD8FF' }, cap: { flash: 0.14 * cl((sy - TOP - 200) / 270), fcol: '#7FD8FF' } });
    boss(cv, sx, sy, false);
    // the slap: tentacles hit the deck, stings crackle along it
    if (t > slap && t < slap + 700) { var a = (t - slap) / 700; for (var i = 0; i < 16; i++) { var x = VX / 2 - 70 + i * 9 + (hash(i + Math.floor(t / 60)) - 0.5) * 4, y = TOP / 2 + 247 - hash(i * 3 + Math.floor(t / 50)) * 10 * (1 - a); if (hash(i + 30) < 1 - a) block(f, x, y, 2, i % 2 ? '#BFF6FF' : '#F2FFFF', '#0A1226'); } }
    if (t > 2000 && t < 2600) for (var r = 0; r < 2; r++) { var ra = (t - 2000 - r * 150) / 500; if (ra > 0 && ra < 1) ring(f, ev(sx) / 2, (ev(sy) - 2 * 75) / 2, 12 + 70 * eo(ra), 5, ra < 0.5 ? '#E8FFFF' : '#5E96BC', 0.8); }
    flushF();
    dim(0.36 * eo(seg(t, 200, 1300)));
    veilLight(sx, sy, 0.9 + (t > 2000 && t < 2300 ? 0.5 : 0), sy > TOP + 250);
    flushFG();
    return { hud: 'in', card: 2300 };
  }
  function veilATK(t) {
    var s1 = 650, s2 = 1120, stop = (t >= s1 && t < s1 + 100) || (t >= s2 && t < s2 + 90), sk = Math.max(t > s1 ? Math.max(0, 1 - (t - s1) / 300) : 0, t > s2 ? Math.max(0, 1 - (t - s2) / 360) : 0), sh = [(hash(Math.floor(t / 33)) - 0.5) * 12 * sk, (hash(Math.floor(t / 33) + 5) - 0.5) * 10 * sk];
    begin(sh); lights([0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3]);
    var up = eo(seg(t, 150, 600)) * (1 - eio(seg(t, 1500, 2200))), sq = t < s1 ? 0.28 * eo(seg(t, 150, 600)) : t < s2 ? lerp(-0.16, 0.2, seg(t, s1, s2)) : t < 1500 ? lerp(-0.16, 0.05, seg(t, s2, 1500)) : 0.06 * Math.sin(t / 340);
    var P = veilIdle(t, { sq: sq, arms: up, hk: 1 + 0.8 * up + (stop ? 0.6 : 0), eye: 1 }), cv = BOSSES.veil(P, bcv);
    var sx = VX, sy = VY - 40 * up;
    shadow(ev(sx) / 2, TOP / 2 + 249, 30); flushF(); f.clearRect(0, 0, F.width, F.height);
    var hitA = t >= s1 && t < 1450, stun = t > s1 && t < 2300, jit = function (k) { return stun ? (hash(Math.floor(t / 40) + k) - 0.5) * 6 : 0; };
    var fl = function (k) { return (t >= s1 && t < s1 + 160) || (t >= s2 && t < s2 + 160) ? 0.9 : stun ? 0.2 * (Math.floor(t / 70 + k) % 2) : 0; };
    crew(t, { sorrel: { dx: jit(1), flash: fl(0), fcol: '#BFF6FF' }, wren: { dx: jit(2), flash: fl(1), fcol: '#BFF6FF' }, cap: { dx: jit(3), flash: fl(2), fcol: '#BFF6FF' } });
    boss(cv, sx, sy, false);
    // crackle while she charges
    if (t > 150 && t < s1) for (var i = 0; i < 10; i++) { var an = hash(i + Math.floor(t / 70)) * Math.PI * 2, r = 30 + 20 * hash(i + 5 + Math.floor(t / 70)); block(f, ev(sx) / 2 + Math.cos(an) * r, (ev(sy) - 160) / 2 + Math.sin(an) * r * 0.8, 2, '#E8FFFF', '#0A1226'); }
    // STING RAIN: three thick jagged stings, one per crew member, twice
    var on = (t >= s1 && t < s1 + 340) || (t >= s2 && t < s2 + 300);
    if (on) ['sorrel', 'wren', 'cap'].forEach(function (k, j) { var cp = crewPos(k), a = [ev(sx) / 2 + (j - 1) * 14, (ev(sy) - 2 * 60) / 2], b = [cp[0] / 2 + 4, cp[1] / 2 - 18], pts = [a], n = 7, sd = Math.floor(t / 60) + j * 13;
      for (var q = 1; q < n; q++) { var u = q / n; pts.push([lerp(a[0], b[0], u) + (hash(sd + q) - 0.5) * 14, lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 34 + (hash(sd + q + 50) - 0.5) * 12]); } pts.push(b);
      thick(f, pts, 8, '#0A1226'); thick(f, pts, 6, '#5EC8F0'); thick(f, pts, 3, '#F2FFFF');
      for (var z = 0; z < 6; z++) block(f, b[0] + (hash(sd + z + 90) - 0.5) * 26, b[1] + (hash(sd + z + 99) - 0.5) * 30, 2, '#F2FFFF', '#0A1226'); });
    flushF();
    dim(0.34); veilLight(sx, sy, 1 + 0.6 * up + (on ? 0.6 : 0), true);
    if (on) ['sorrel', 'wren', 'cap'].forEach(function (k) { var cp = crewPos(k); fg.globalAlpha = 0.3; disc(fg, cp[0] / 2, cp[1] / 2 - 18, 22, 30, '#7FD8FF'); fg.globalAlpha = 1; });
    flushFG();
    if (t >= s1 && t < s1 + 60) { g.fillStyle = 'rgba(150,230,255,0.25)'; g.fillRect(-20, -20, GW + 40, GH + 40); }
    if (t > 250 && t < 1300) { var wa = t - 250; UI(wtxt, 'STING RAIN', ev(sx), TOP + 110 - 8 * eo(wa / 400), 34 * (wa < 120 ? eback(wa / 120) : 1), '#BFF6FF'); }
    UI(number, t, { x: crewPos('sorrel')[0] - 6, y: TOP + 336, ours: true, steps: [[s1 + 40, 138, 1], [s2 + 40, 276, 2]], life: 1300 });
    UI(number, t, { x: crewPos('wren')[0], y: TOP + 290, ours: true, steps: [[s1 + 70, 142, 1], [s2 + 70, 284, 2]], life: 1300 });
    UI(number, t, { x: crewPos('cap')[0] + 14, y: TOP + 238, ours: true, steps: [[s1 + 100, 151, 1], [s2 + 100, 302, 3]], big: 66, life: 1300, word: [s2 + 100, 'STUNNED', '#BFF6FF'] });
    return { hud: 'in' };
  }
  function veilSTG(t) {
    var burst = 900, sk = (t > 100 && t < 260 ? 0.5 : 0) + (t > 400 && t < burst ? 0.25 : 0) + (t > burst ? Math.max(0, 1 - (t - burst) / 500) : 0), sh = [(hash(Math.floor(t / 33)) - 0.5) * 12 * sk, (hash(Math.floor(t / 33) + 5) - 0.5) * 8 * sk];
    begin(sh); lights([0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3]);
    var sq = t < 400 ? 0.06 * Math.sin(t / 340) : t < burst ? 0.3 * eo(seg(t, 400, burst)) : lerp(-0.22, 0.02, eo(seg(t, burst, burst + 500)));
    var e6 = seg(t, burst + 60, burst + 520), P = veilIdle(t, { sq: sq, eye: t < 400 ? 1 : t < burst ? 0.2 : 1, eyes6: e6, more: eo(seg(t, burst, burst + 350)), hk: t < 400 ? 1 : t < burst ? lerp(1, 0.35, seg(t, 400, burst)) : 1.5 + 0.15 * Math.sin(t / 120), arms: t > burst ? 0.4 * eo(seg(t, burst, burst + 300)) : 0 });
    var cv = BOSSES.veil(P, bcv); var sx = VX + (t > 100 && t < 400 ? 10 * (1 - seg(t, 100, 400)) : 0) + (t > 400 && t < burst ? (hash(Math.floor(t / 40)) - 0.5) * 6 : 0), sy = VY - 10 * e6;
    shadow(ev(sx) / 2, TOP / 2 + 249, 30); flushF(); f.clearRect(0, 0, F.width, F.height);
    crew(t, { sorrel: { flash: t > burst && t < burst + 250 ? 0.3 : 0, fcol: '#7FD8FF' }, wren: { flash: t > burst && t < burst + 250 ? 0.3 : 0, fcol: '#7FD8FF' }, cap: { flash: t > burst && t < burst + 250 ? 0.3 : 0, fcol: '#7FD8FF' } });
    boss(cv, sx, sy, false, t > 100 && t < 180 ? 0.9 : 0);
    if (t > burst && t < burst + 700) for (var r = 0; r < 3; r++) { var ra = (t - burst - r * 130) / 560; if (ra > 0 && ra < 1) ring(f, ev(sx) / 2, (ev(sy) - 2 * 88) / 2, 16 + 90 * eo(ra), 5, ra < 0.5 ? '#E8FFFF' : '#5E96BC', 0.8); }
    flushF();
    dim(t < burst ? lerp(0.3, 0.55, seg(t, 400, burst)) : lerp(0.55, 0.36, seg(t, burst, burst + 400)));
    veilLight(sx, sy, t < 400 ? 1 : t < burst ? lerp(1, 0.3, seg(t, 400, burst)) : 1.5, true);
    flushFG();
    UI(number, t, { x: ev(sx) - 10, y: TOP + 260, steps: [[100, 1480, 3]], big: 70, life: 1000 });
    UI(bigWord, 'STAGE II', 640, TOP + 150, 1300, t);
    return { hud: t < 520 ? 'in' : '2', shatter: 520 };
  }

  var CLIPS = { lamp: { in: lampIN, atk: lampATK, stg: lampSTG }, veil: { in: veilIN, atk: veilATK, stg: veilSTG } };
  // the game HUD's boss plate shatter (UI layer)
  function shatter(c, px0, py0, t, t0) { if (t < t0 || t > t0 + 600) return; var a = (t - t0) / 600; for (var i = 0; i < 16; i++) { var an = hash(i + 200) * Math.PI * 2, sp = 60 + 160 * hash(i + 210), x = px0 + Math.cos(an) * sp * a, y = py0 + Math.sin(an) * sp * a * 0.6 + 260 * a * a, s = 6 + 6 * hash(i + 220); c.fillStyle = '#05070F'; c.fillRect(Math.round(x) - 2, Math.round(y) - 2, s + 4, s + 4); c.fillStyle = i % 2 ? '#FF3C6E' : '#2A0A16'; c.fillRect(Math.round(x), Math.round(y), s, s); }
    if (a < 0.15) { c.fillStyle = 'rgba(255,60,110,' + (0.5 * (1 - a / 0.15)).toFixed(2) + ')'; c.fillRect(px0 - 190, py0 - 40, 380, 80); } }
  function draw(t) {
    t = Math.max(0, Math.min(LEN, t)); UIQ = [];
    var info = CLIPS[BOSS][CLIP](t), hud = IMG['hud-' + info.hud], M;
    g.setTransform(1, 0, 0, 1, 0, 0);
    o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false;
    if (!VERT) {
      o.drawImage(G, 0, TOP, 1280, 720, 0, 0, 1280, 720);
      M = { x: function (x) { return x; }, y: function (y) { return y - TOP; }, k: 1, cx: 640 }; UIQ.forEach(function (fn) { fn(o, M); });
      o.drawImage(hud, 0, 0);
      if (info.shatter) shatter(o, 640, 40, t, info.shatter);
      if (info.card) card(o, 430, 190, info.card, t);
    } else {   // 9:16: the deck at 3 screen px per art px (the 2x game screen scaled 1.5x nearest = a clean 3x grid), 360 art px of it, sky above, the HUD's plate and cards around it
      var SY = TOP - 280;
      o.drawImage(G, X0, SY, 720, 1000, 0, 0, 1080, 1500);
      for (var y = 1500; y < 1920; y += 180) o.drawImage(IMG.bg, X0, 600, 720, 120, 0, y, 1080, 180);
      o.fillStyle = 'rgba(10,6,20,0.45)'; o.fillRect(0, 1500, 1080, 420);
      M = { x: function (x) { return (x - X0) * 1.5; }, y: function (y) { return (y - SY) * 1.5; }, k: 1.5, cx: 540 }; UIQ.forEach(function (fn) { fn(o, M); });
      o.drawImage(hud, 456, 0, 368, 80, 356, 318, 368, 80);   // the boss plate
      o.drawImage(hud, 302, 514, 964, 128, 58, 1530, 964, 128);   // the four skill cards
      o.drawImage(hud, 2, 544, 290, 98, 58, 1676, 290, 98);   // crew + captain HP
      if (info.shatter) shatter(o, 540, 358, t, info.shatter);
      if (info.card) card(o, 540, 170, info.card, t);
    }
  }
  window.DECK = { LEN: LEN, draw: draw, setup: function (cv) {
    OUTC = cv; cv.width = VERT ? 1080 : 1280; cv.height = VERT ? 1920 : 720; o = cv.getContext('2d');
    G = document.createElement('canvas'); G.width = GW; G.height = GH; g = G.getContext('2d');
    F = document.createElement('canvas'); F.width = GW / 2; F.height = GH / 2; f = F.getContext('2d');
    FG = document.createElement('canvas'); FG.width = GW / 2; FG.height = GH / 2; fg = FG.getContext('2d');
    var L = [['bg', 'cap/bg.png'], ['lights', 'cap/lights.png'], ['rail', 'cap/rail.png'], ['crew-cap', 'cap/crew-cap.png'], ['crew-wren', 'cap/crew-wren.png'], ['crew-sorrel', 'cap/crew-sorrel.png'], ['hud-in', 'cap/hud-' + BOSS + '-1.png'], ['hud-2', 'cap/hud-' + BOSS + '-2.png']];
    return Promise.all(L.map(function (q) { return load(q[0], q[1]); })).then(function () { return document.fonts.load("40px 'Jersey 25'"); });
  } };
})();
