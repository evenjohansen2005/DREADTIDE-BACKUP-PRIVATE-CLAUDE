/* BRIEF 082: THE ULTIMATE AS A SHOWPIECE (window.ULTSHOW). Only the ULTIMATE card (slot 3) gets this; the other cards never reach it.
   1. FACE BAND: the clip's own face cut-in (TIDE BREAKER: style 'band', the captain's bust + the name) is taken from the clip before the page
      empties cl.cutins, and drawn here at full canvas size, at the clip's own timing (its 'cutin' world stop). The page's name band is then
      not drawn for that card (the face band IS the ultimate's band). SKYFIRE's short clip has no cut-in: it keeps today's band.
   2. PUSH-IN: from the clip's first contact the fight band (y 92-516; the HUD is DOM and never moves) scales 1.00 -> 1.25 in 150 ms of page time (ease-out; the page's hit-stops do not stretch it),
      holds through the flurry, eases back to 1.00 in 200 ms ending one frame before the last blow (where the big number lands).
      Focus = the first contact point, clamped so the captain (his whole sprite over the zoom window) stays inside the band
      (core2/l/cinema.js's SAFE band idea). Whole-pixel destination rect, image smoothing off. Numbers are drawn after the zoom (unscaled).
   3. INK FRAME: on the last blow only, 2 drawn frames in which the world moves (~33 ms at 60 fps; a held page keeps the frame) of the fight band in two tones, cream #F3EAD8 and near-black #141413.
   4. ?ult=sky (default, today's SKYFIRE SALUTE) | ?ult=tide (TIDE BREAKER, clip ult/lab; ultshort/lab when fired again within 12 s).
   Hooks in slice.js: pick (fire start), take (before cl.cutins is emptied), band (after the band is made), post/top (in render). */
(function () {
  'use strict';
  var MODE = (/[?&]ult=([a-z]+)/.exec(location.search) || [])[1] === 'tide' ? 'tide' : 'sky';
  var BAND = { y0: 92, y1: 516 }, ZMAX = 1.25, ZIN = 150, ZOUT = 200, INKN = 2, CREAM = [0xF3, 0xEA, 0xD8], INK = [0x14, 0x14, 0x13];
  var A = null, LOGZ = [], BBC = {};   // A = the ultimate now playing
  var off = document.createElement('canvas'); off.width = 1280; off.height = BAND.y1 - BAND.y0; var OG = off.getContext('2d'); OG.imageSmoothingEnabled = false;
  var fb = document.createElement('canvas'); fb.width = 640; fb.height = 72; var FB = fb.getContext('2d'); FB.imageSmoothingEnabled = false;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function KN() { return window.SLICE.knobs; }
  function OX0() { var k = KN(); return k.hxS - k.heroX * k.scale; }
  function OY0() { var k = KN(); return k.gyS - 126 * k.scale; }

  /* the clip for the ultimate: SKYFIRE as today, or TIDE BREAKER (short form when fired again within the band's 12 s) */
  function pick(d, lastFire, now) {
    if (MODE !== 'tide') return { clip: d.clip, fx: d.fx, mode: 'sky' };
    var again = lastFire !== undefined && now - lastFire < KN().band.again;
    return again ? { clip: 'ultshort/lab', fx: window.DJ.FX + 8, mode: 'tide', short: true } : { clip: 'ult/lab', fx: window.DJ.FX + 8, mode: 'tide' };
  }
  /* sprite bounds (art px around the feet) of a pose, measured once from its frame */
  function bbox(h, anim, tick, flip) {
    var E = window.DJ, key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0); if (BBC[key]) return BBC[key];
    var c = E.spr(h, anim, tick, flip, undefined, ''), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, l = 200, r = -1, t = 150, b = -1;
    for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 20) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    return (BBC[key] = r < 0 ? { l: -12, r: 12, t: -58, b: 0 } : { l: l - 100, r: r + 1 - 100, t: t - 130, b: b + 1 - 130 });
  }
  /* the captain's box in stage px (no shake) at clip game ms g */
  function capBox(g) {
    var k = A.k, E = window.DJ, KK = KN().scale, hp = null;
    if (!k.fxOnly && A.cl.heroRaw) { try { hp = A.cl.heroRaw.call(A.cl, g); } catch (e) { hp = null; } }
    var x, y, bb, sxk = 1, syk = 1;
    if (hp && !hp.hide) { x = hp.x + k.dx; y = hp.y === undefined ? 126 : hp.y; bb = bbox(hp.h || E.hero, hp.anim, hp.tick, hp.flip); sxk = hp.sx || 1; syk = hp.sy || 1; }
    else { x = k.heroX0; y = 126; bb = bbox(E.hero, 'idle', 0, false); }
    var X0 = OX0() + x * KK, Y0 = OY0() + y * KK;
    return { x0: X0 + bb.l * KK * sxk, x1: X0 + bb.r * KK * sxk, y0: Y0 + bb.t * KK * syk, y1: Y0 + bb.b * KK * syk };
  }
  /* the first contact, the last blow, the focus */
  function setup() {
    var k = A.k, cl = A.cl, gs = []; A.plan.enemies.forEach(function (e) { e.ev.forEach(function (v) { gs.push(v.g); }); });
    if (!gs.length) { A.off = true; return; }
    var g0 = Math.min.apply(null, gs), g1 = Math.max.apply(null, gs), KK = KN().scale;
    A.g0 = g0; A.g1 = g1; A.r0 = cl.realOf(g0); A.r1 = cl.realOf(g1);
    var span = A.r1 - 17 - A.r0, zin = ZIN, zout = ZOUT; if (span < ZIN + ZOUT) { zin = span * ZIN / (ZIN + ZOUT); zout = span - zin; }   // a short clip: in and out share what there is
    A.zin = zin; A.zout = zout; A.outAt = A.r1 - 17 - zout;
    var p = A.plan.enemies[0].foe.posAt(g0), lift = k.fxOnly ? KN().wClipLift : 0;
    var fx = OX0() + (p.x - 6 + k.dx) * KK, fy = OY0() + (p.y - 30) * KK - lift;   // the contact point (the kit's spark spot on the target)
    var U = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }; for (var g = g0; g <= g1; g += 8) { var bx = capBox(g); U.x0 = Math.min(U.x0, bx.x0); U.x1 = Math.max(U.x1, bx.x1); U.y0 = Math.min(U.y0, bx.y0); U.y1 = Math.max(U.y1, bx.y1); }
    var z = ZMAX, m = 2;   // 2 px of air: his outline never touches the band edge
    var fyMin = (z * U.y1 - (BAND.y1 - m)) / (z - 1), fyMax = (z * U.y0 - (BAND.y0 + m)) / (z - 1), fxMin = (z * U.x1 - (1280 - m)) / (z - 1), fxMax = (z * U.x0 - m) / (z - 1);
    A.focus0 = { x: Math.round(fx), y: Math.round(fy) };
    A.fx = Math.round(fxMin <= fxMax ? clamp(fx, fxMin, fxMax) : (fxMin + fxMax) / 2); A.fy = Math.round(fyMin <= fyMax ? clamp(fy, fyMin, fyMax) : (fyMin + fyMax) / 2);
    A.fx = clamp(A.fx, 0, 1280); A.fy = clamp(A.fy, BAND.y0, BAND.y1); A.cap = U;
  }
  function take(cl, S, plan, d, US) {
    A = { cl: cl, S: S, plan: plan, k: null, mode: US.mode, short: !!US.short, face: null, inkN: -1, inkFrames: [], frame: 0, maxOut: 0 };
    var ci = (cl.cutins || []).filter(function (q) { return !q.draw && (q.style || 'band') === 'band'; })[0];   // the clip's own FACE cut-in (a custom-drawn one, like SKYFIRE full's fuse, is not a face)
    if (ci) { var seg = cl.segs.filter(function (s) { return s.kind === 'cutin' && s.s === ci.g; })[0]; if (seg) A.face = { ci: ci, seg: seg }; }
    US.face = !!A.face; LOGZ = [];
  }
  function band(S, US) { if (US && US.face) S.band = null; }   // the face band takes the place of the page's name band for this card
  function live() { var S = A && A.S; if (!S || !S.clip || S.clip.c !== A.cl) return false; if (!A.k) { A.k = S.clip; setup(); } return !A.off; }
  function zoomAt(t, pc) {
    if (t < A.r0) return 1; if (t < A.outAt && pc < A.zin) return 1 + (ZMAX - 1) * eo(pc / A.zin);
    if (t < A.outAt) return ZMAX; if (t < A.outAt + A.zout) return ZMAX - (ZMAX - 1) * eio((t - A.outAt) / A.zout); return 1;
  }
  /* after the fighters, the effects and the bars; before the numbers and the band */
  function post(V) {
    if (!live()) return; var k = A.k, S = A.S, t = k.pre > 0 ? -1 : k.t; A.frame++;
    var moved = S.g !== A.pg || S.stop !== A.ps || t !== A.pt, dP = A.pg === undefined ? 0 : Math.max(0, S.g - A.pg) + Math.max(0, A.ps - S.stop); A.pg = S.g; A.ps = S.stop; A.pt = t;   // page time since the last draw, hit-stop time included (a held page does not move)
    if (t >= A.r0) A.pc = (A.pc || 0) + (A.pcOn ? dP : 0), A.pcOn = true;   // the push-in runs on page time from the first contact: the page's hit-stops do not stretch it
    var z = t < 0 ? 1 : zoomAt(t, A.pc || 0); A.zNow = z;
    var rec = { f: A.frame, ms: Math.round(performance.now()), t: Math.round(t), z: Math.round(z * 1000) / 1000, ink: false };
    if (z > 1.0005) {
      var h = BAND.y1 - BAND.y0, dw = Math.round(1280 * z), dh = Math.round(h * z), dx = Math.round(A.fx - A.fx * z), dy = BAND.y0 + Math.round((A.fy - BAND.y0) * (1 - z));
      OG.clearRect(0, 0, 1280, h); OG.drawImage(V.canvas, 0, BAND.y0, 1280, h, 0, 0, 1280, h);
      V.save(); V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.beginPath(); V.rect(0, BAND.y0, 1280, h); V.clip(); V.drawImage(off, 0, 0, 1280, h, dx, dy, dw, dh); V.restore();
      var gNow = A.cl.warp(t), cb = capBox(gNow), mp = function (v, f) { return f + (v - f) * (dw / 1280); }, mq = function (v, f) { return f + (v - f) * (dh / h); };
      var out = Math.max(0, BAND.y0 - mq(cb.y0, A.fy), mq(cb.y1, A.fy) - BAND.y1, -mp(cb.x0, A.fx), mp(cb.x1, A.fx) - 1280); A.maxOut = Math.max(A.maxOut, out); rec.out = Math.round(out * 10) / 10;
    }
    rec.g = Math.round(S.g);
    if (A.inkN < 0 && t >= A.r1) A.inkN = 0;   // the last blow has landed
    if (A.inkN >= 0 && A.inkN < INKN && (moved || A.inkN === 0)) A.inkN++; else if (A.inkN >= 0 && moved) A.inkN = INKN + 1;
    if (A.inkN >= 1 && A.inkN <= INKN) { rec.ink = true; A.inkFrames.push(A.frame); ink(V); }
    LOGZ.push(rec); if (LOGZ.length > 600) LOGZ.shift();
  }
  function ink(V) {   // 2026-12-15 (entry 139, lag): no getImageData on the main canvas (a GPU read-back stall at the climax). Threshold by one filtered copy, then tint by blend modes: all on the GPU
    var h = BAND.y1 - BAND.y0;
    OG.save(); OG.clearRect(0, 0, 1280, h); OG.filter = 'grayscale(1) brightness(4.25) contrast(100)'; OG.drawImage(V.canvas, 0, BAND.y0, 1280, h, 0, 0, 1280, h); OG.restore();   // luminance under ~30/255 -> black, the rest -> white
    V.save(); V.setTransform(1, 0, 0, 1, 0, 0); V.globalCompositeOperation = 'source-over'; V.fillStyle = 'rgb(' + CREAM.join(',') + ')'; V.fillRect(0, BAND.y0, 1280, h);
    V.globalCompositeOperation = 'multiply'; V.drawImage(off, 0, 0, 1280, h, 0, BAND.y0, 1280, h);   // white x cream = cream, black x cream = black
    V.globalCompositeOperation = 'lighten'; V.fillStyle = 'rgb(' + INK.join(',') + ')'; V.fillRect(0, BAND.y0, 1280, h); V.restore();   // black lifted to the ink colour
  }
  /* after the page's band: the face cut-in at the clip's timing (its world stop), drawn the engine's 'band' way at 2 screen px per art px */
  function top(V) {
    if (!live() || !A.face || A.k.pre > 0) return; var st = A.cl.stopAt(A.k.t); if (!st || st.st !== A.face.seg) return;
    var age = st.age, dur = st.st.real, ci = A.face.ci, E = window.DJ, COL = E.COL, P = window.PEOPLE, W = 640, i;
    var out = dur - 90, ix = age < 90 ? -W * (1 - eo(age / 90)) : age > out ? W * ei((age - out) / 90) : 0; ix = Math.round(ix);
    var hA = 62, y0 = 3, band = ci.band || COL.redD, band2 = ci.band2 || '#A3202E', edge = ci.col || COL.gold;
    FB.clearRect(0, 0, W, 72); FB.fillStyle = COL.ink; FB.fillRect(ix, y0 - 3, W, hA + 6); FB.fillStyle = band; FB.fillRect(ix, y0, W, hA);
    FB.fillStyle = band2; for (i = 0; i < 18; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; FB.fillRect(Math.round(ix + sx), y0 + 4 + (i * 13) % (hA - 8), 28 + (i * 11) % 30, 2); }
    FB.fillStyle = edge; FB.fillRect(ix, y0, W, 1); FB.fillRect(ix, y0 + hA - 1, W, 1);
    var bx = ix + 18 + Math.round(age < 120 ? (1 - eo(age / 120)) * -20 : 0); FB.fillStyle = COL.ink; FB.fillRect(bx - 2, y0 + 2, 60, hA - 4); P.draw(FB, ci.bust || E.hero, bx, y0 + 3, { size: 'bust', k: 2 });
    var Y = 118; V.save(); V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.drawImage(fb, 0, 0, W, 72, 0, Y, 1280, 144);
    var sc = age > 90 && age < 150 ? 1.15 : 1, tx = ix * 2 + 180, ty = Y + (y0 + 31) * 2;
    V.font = Math.round(84 * sc) + "px 'Jersey 25', monospace"; V.textBaseline = 'middle'; V.textAlign = 'left';
    V.fillStyle = COL.ink; [[-6, 0], [6, 0], [0, -6], [0, 6], [6, 6], [8, 8]].forEach(function (q) { V.fillText(ci.text, tx + q[0], ty + q[1]); });
    V.fillStyle = ci.textCol || COL.gold; V.fillText(ci.text, tx, ty); V.restore();
    if (!A.faceSeen) A.faceSeen = A.frame;
  }
  function zooming() { return !!(A && A.zNow > 1.0005 && live()); }   // the page hides its damage numbers while the camera is pushed in (they read as a pile on top of the hit)
  window.ULTSHOW = { mode: MODE, pick: pick, take: take, band: band, post: post, top: top, zooming: zooming,
    info: function () { return A ? { mode: A.mode, short: A.short, face: !!A.face, r0: A.r0, r1: A.r1, zin: A.zin, zout: A.zout, outAt: A.outAt, focus: A.k ? { x: A.fx, y: A.fy, contact: A.focus0 } : null, cap: A.cap, maxOut: A.maxOut, inkFrames: A.inkFrames.slice(), frame: A.frame, t: A.k ? A.k.t : null } : null; },
    log: function () { return LOGZ.slice(); } };
})();
