/* stage.js (trailer/fishing2, brief 209 / owner 212: a CAMERA THAT FOLLOWS THE ACTION; copied from trailer/fishing): THE DIRECTOR. Plays one staged cast on the copied, approved fishing page (sea/), frame-exact on the virtual clock (clock.js).
   STAGE.adv(ms) moves the film on; ?t=<ms> seeks (the page steps from 0 to t at 30 fps, the same every run). ?catch=<id> picks the catch (default bonejaw).
   ?v=1: the native VERTICAL frame (open it in a 540x960 window; film it at deviceScaleFactor 2 = 1080x1920): the same sea at whole-pixel zooms, words in the bands.
   The director only presses the page's own buttons (cast, hook, reel), changes its game speed (K.fast), moves a camera (a push on the whole picture)
   and draws an overlay (#ov) for the trailer beats: the depth, the tension meter, the MYTHICAL hit, the rarity card. */
if (/[?&]m=/.test(location.search)) document.write('<script src="../moment.js"><\/script>');      // fishing2: ?m=snap|breach|abyss plays the three new moments (moment.js) instead of a cast
else (function () {
  'use strict';
  var Q = new URLSearchParams(location.search), FPS = 30, DT = 1000 / FPS, V = Q.get('v') === '1';
  var VW = V ? 540 : 1280, VH = V ? 960 : 720;
  var CUT = Q.get('cut') || 'main', RODS = CUT === 'rods', T0 = RODS ? 2500 : 0;
  var CATCH = Q.get('catch') || (RODS ? 'seaking' : 'bonejaw'), MYTH = '#FF2E63', INK = '#12030A', NAVY = '#050A18';
  var ST = window.STAGE = { ft: -1, ready: false, log: [], beat: {}, v: V };
  var ov, ox, K, SEA, dpr = 1, NAME = '';
  function $(id) { return document.getElementById(id); }
  function lg(s) { ST.log.push(Math.round(ST.ft) + ' ' + s); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(p) { p = cl(p, 0, 1); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function lerp(a, b, p) { return a + (b - a) * p; }

  function hideHud() {
    var css = document.createElement('style');
    css.textContent = '#who,#title,#beli,#pearl,#gauge,#feed,#deck,#row,#nav,#banner,#wxCard,#wx,#dev,#start,#sub,#tag,#zn{display:none!important}' +
      '@font-face{font-family:J25;src:url(../../../shared/jersey25.woff2)}#ov{position:fixed;left:0;top:0;width:' + VW + 'px;height:' + VH + 'px;pointer-events:none;z-index:999}' +
      'body{overflow:hidden;background:#05060E}#frame{position:fixed!important;left:0!important;top:0!important;width:1280px!important;height:720px!important;border-radius:0!important;transform-origin:0 0}' +
      (V ? '.k-slam{display:none!important}' : '');
    document.head.appendChild(css);
    var b = document.querySelectorAll('button'); for (var i = 0; i < b.length; i++) if (/EXIT FULLSCREEN/.test(b[i].textContent)) b[i].style.display = 'none';
  }
  function makeOverlay() {
    ov = document.createElement('canvas'); ov.id = 'ov'; dpr = Math.max(1, Math.round(window.devicePixelRatio || 1)); ov.width = VW * dpr; ov.height = VH * dpr;
    document.body.appendChild(ov); ox = ov.getContext('2d');
  }
  // the camera: a push on the whole picture (every art pixel scales together); (cx, cy) in page pixels goes to the middle of the window
  function camera(z, cx, cy) {
    if (V) { var hw = VW / 2 / z, hh = VH / 2 / z; cx = hw * 2 >= 1280 ? 640 : cl(cx, hw, 1280 - hw); cy = hh * 2 >= 720 ? 360 : cl(cy, ST.free ? -400 : hh, 720 - hh); }
    $('stage').style.transform = 'none'; $('frame').style.transform = 'translate(' + (VW / 2 - cx * z) + 'px,' + (VH / 2 - cy * z) + 'px) scale(' + z + ')';
  }

  // ---------- the cue sheet: the director watches the page's state and acts (film time ms)
  var hugeAt = -1, phase = 'pre', hitDone = false, haulY0 = 0, reelAt = 0, hitAt = -1, showAt = -1, biteAt = -1, haulAt = -1, sinkAt = -1, waitAt = -1, zoneName = '', zoneCol = '#fff', zoneAt = -1;
  var cam = { z: 2, x: 320, y: 180 }, lastV = 0, vAt = -1, VN = [null, ['GOLD!', '#FFD24A'], ['DIAMOND!', '#BFF6FF'], ['RAINBOW!', null]];
  function direct() {
    var S = SEA.S, ft = ST.ft, st = S.state, hk = SEA.hk;
    if (SEA.bubbles.length) SEA.bubbles.length = 0;          // no pearl bubbles in the trailer: one subject
    if (RODS && phase === 'pre') rodIntro(ft);
    if (phase === 'pre' && ft >= T0) { phase = 'cast'; SEA.cast(RODS ? { id: CATCH, t: 5, z: 5, v: 3 } : { id: CATCH, t: 5, z: 5 }); lg('cast'); }
    ft -= T0;
    if (phase === 'cast') {
      if (st === 'fly') {
        if (sinkAt < 0 && hk.y > 70) { sinkAt = ft; lg('sink'); }
        if (waitAt < 0 && sinkAt >= 0 && hk.y > 1500 && !hk.moving) { waitAt = ft; lg('wait (hook arrived)'); }
        K.fast = ft < 1500 ? 1 : waitAt >= 0 ? (!SEA.actor() ? 7 : RODS ? 2.0 : 2.6) : 2.1;      // fishing2: the dead abyss wait runs at x7 until the fish shows
      }
      var Av = SEA.actor() && SEA.actor().v; if (Av && Av !== lastV && !hitDone) { lastV = Av; vAt = ft; }
      if (st === 'bite') { if (biteAt < 0) { biteAt = ft; lg('bite'); var Ab = SEA.actor(); if (Ab && !Ab.raw && !RODS) { Ab.raw = '#3FA9FF'; Ab.rawA = .4; Ab.rawFr = PIX.frames(Ab.o.sp, 'col', Ab.fr.u); K.flash('#3FA9FF', .25, 200); } }      /* fishing2: on the bite the lure light shows WHAT took it */ K.fast = 1.3; if (SEA.biteP() >= .86) { SEA.hook(); lg('hooked'); } }
      if (st === 'haul') { phase = 'haul'; haulAt = ft; haulY0 = hk.y; lg('haul from ' + Math.round(haulY0)); var A0 = SEA.actor(); if (A0 && !A0.raw && !RODS) { A0.raw = '#3FA9FF'; A0.rawA = .5; A0.rawFr = PIX.frames(A0.o.sp, 'col', A0.fr.u); } }      // fishing2: hooked = the lure light catches it, the real colours show for the whole reel
      var zn = $('zn'); if (zn && zn.textContent && zn.textContent !== zoneName) { zoneName = zn.textContent; zoneCol = zn.style.color || '#fff'; zoneAt = ft; }
    }
    if (phase === 'haul') {
      if (st === 'haul') {
        if (ft >= reelAt) { SEA.reel(); reelAt = ft + 100; }
        var p = 1 - hk.y / haulY0;
        if (!hitDone && p > .40) { hitDone = true; hitAt = ft; mythHit(); lg('MYTHICAL HIT at p ' + p.toFixed(2)); }
        K.fast = hitDone && ft - hitAt > 700 ? 1.7 : 1;
      }
      if (st === 'show') { phase = 'show'; showAt = ft; K.fast = 1; NAME = (SEA.cur() && SEA.cur().sp.name.toUpperCase()) || ''; lg('show ' + NAME); }
    }
    // THE CAMERA (whole-pixel rests: 1x, 1.5x, 2x; smooth moves between)
    var z, x, y, hy = 382;
    if (ft < -1200 && RODS) { z = 2; x = V ? 330 : 380; y = V ? 240 : 170; }
    else if (ft < 0 && RODS) { var k0 = ease((ft + 1200) / 1200); z = 2; x = lerp(V ? 330 : 380, V ? 190 : 320, k0); y = lerp(V ? 240 : 170, V ? 240 : 180, k0); }
    else if (ft < 250) { z = 2; x = V ? 190 : 320; y = V ? 240 : 180; }
    else if (ft < 1250) { var k = ease((ft - 250) / 1000); z = lerp(2, V ? 1.5 : 1, k); x = lerp(V ? 190 : 320, 640, k); y = lerp(V ? 240 : 180, V ? 342 : 360, k); }
    else if (haulAt < 0) { z = V ? 1.5 : 1; x = 640; y = V ? hy - 40 : 360; }
    else if (showAt < 0) {
      var e = ft - haulAt, zh = lerp(V ? 1.5 : 1, 1.5, ease(e / 500));
      if (hitAt >= 0) { var eh = ft - hitAt; zh = eh < 320 ? (V ? 2 : 2) : lerp(2, V ? 1.5 : 1, ease((eh - 320) / 500)); }
      z = zh; x = 640; y = hy;
    } else { var es = ft - showAt; z = lerp(V ? 1.5 : 1, 1, ease(es / 400)); x = 640; y = lerp(hy, 360, ease(es / 400)); if (V) { z = es < 400 ? z : 1; } }
    if (V) { var fr0 = vcam(ft, z, x, y); z = fr0[0]; x = fr0[1]; y = fr0[2]; }
    cam.z = z; cam.x = x; cam.y = y; camera(z, x, y);
  }
  // ---------- fishing2: THE VERTICAL CAMERA. The pier is framed wide at 1.5x with the whole rod in frame (free top: a band carries the words);
  // from the wait on it FOLLOWS THE ACTION: the box around the hook + the whole fish (its real size and angle), fitted into 540x960 with room, smoothed;
  // a PUNCH-IN on the bite (0.75x -> 0.875x: the whole 592-px fish + the hook wheel), the reel at 1.25x, a 1.5x hit on MYTHICAL. Zooms are on the 1/8 grid, so the art pixels stay whole on the 1080 film.
  var fc = null;
  function hookScr() { return [SEA.hk.x, SEA.hk.y - Math.round(SEA.cam.y) + 232]; }
  function fishBox() {          // the drawn frame's four corners (blit: anchor 'n', flip, scale, rotate about the mouth) + the hook with its wheel
    var A = SEA.actor(), h = hookScr(), b = [h[0] - 90, h[1] - 110, h[0] + 90, h[1] + 90];
    if (!A) return b; var fr = A.fr, s = A.s, px = A.x, py = A.y - Math.round(SEA.cam.y) + 232, c = Math.cos(A.rot), sn = Math.sin(A.rot), fx = A.flip ? -1 : 1;
    [[-fr.ox, -fr.oy], [fr.w - fr.ox, -fr.oy], [-fr.ox, fr.h - fr.oy], [fr.w - fr.ox, fr.h - fr.oy]].forEach(function (q) { var lx = q[0] * s * fx, ly = q[1] * s, X = px + lx * c - ly * sn, Y = py + lx * sn + ly * c; b[0] = Math.min(b[0], X); b[1] = Math.min(b[1], Y); b[2] = Math.max(b[2], X); b[3] = Math.max(b[3], Y); });
    ST.box = b.map(Math.round); return b;
  }
  function vcam(ft, z, x, y) {
    var pier = ft < 250 || (RODS && ft < 0);
    if (pier) { ST.free = 1; return [1.375, 300, 200]; }
    if (ft < 1250) { ST.free = 1; var k = ease((ft - 250) / 1000); return [lerp(1.375, 1.5, k), lerp(300, 640, k), lerp(200, 342, k)]; }
    ST.free = 0;
    if (waitAt < 0 || showAt >= 0 || (!SEA.actor() && haulAt < 0)) { fc = null; return [z, x, y]; }
    var b = fishBox(), h = hookScr(), zt, t;
    if (haulAt >= 0) { zt = hitAt >= 0 && ft - hitAt < 420 ? 1.5 : 1.25; t = [zt, h[0], h[1] + 220]; }          // the reel: the hook high, the whole lit fish hanging below it
    else if (biteAt >= 0) { zt = .875; var bc = (b[0] + b[2]) / 2; t = [zt, bc < h[0] ? Math.max(bc, h[0] - 200) : Math.min(bc, h[0] + 200), (b[1] + b[3]) / 2]; } else { zt = .75; t = [zt, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }                     // the approach wide (the whole fish, nose to tail), the PUNCH-IN on the bite
    if (!fc) fc = [z, x, y];
    var punch = biteAt >= 0 && ft - biteAt < 200 && haulAt < 0, kz = punch ? .45 : .2, kp = punch ? .45 : .22;
    fc = [fc[0] + (t[0] - fc[0]) * kz, fc[1] + (t[1] - fc[1]) * kp, fc[2] + (t[2] - fc[2]) * kp];
    return fc.slice();
  }
  // ---------- THE RODS (cut=rods): the rack flips BAMBOO -> STORM -> SEA KING -> PRISM on the pier, each lands with a flash; then SIREN'S TEAR goes on the hook
  var ROD = [[0, 0, 'BAMBOO ROD', '#A9743A', 'LUCK +0'], [3, 450, 'STORM ROD', '#FFF26A', 'LUCK +4'], [5, 950, 'SEA KING ROD', '#FFD24A', 'LUCK +9'], [6, 1450, 'PRISM ROD', '#FF7AD9', 'EVERY FISH PAYS x1.5']], rodI = -1, rodAt = 0, baitAt = 1950;
  function tipPage() { return [462, 74]; }
  function toScreen(px, py) { return [VW / 2 + (px - cam.x) * cam.z, VH / 2 + (py - cam.y) * cam.z]; }
  function rodIntro(ft) {
    for (var i = ROD.length - 1; i >= 0; i--) if (ft >= ROD[i][1]) break;
    if (i !== rodI && i >= 0) { rodI = i; rodAt = ft; SEA.S.rod = ROD[i][0]; var tp = tipPage();
      if (i) { K.flash(ROD[i][3], .3 + i * .05, 260); K.shake(5 + i * 3); K.burst({ x: tp[0], y: tp[1], n: 18 + i * 10, color: ROD[i][3], speed: [160, 520 + i * 120], life: [300, 800], size: [8, 22] }); K.ring(tp[0], tp[1], ROD[i][3], 160 + i * 60, 420, 'add', .9); K.freeze(60 + i * 20); } lg('rod ' + ROD[i][2]); }
    if (ft >= baitAt && !SEA.S.baitOn) { SEA.S.bait.tear = 9; SEA.S.baitOn = 'tear'; var tq = tipPage(); K.burst({ x: tq[0], y: tq[1] + 40, n: 26, color: '#9FE6FF', speed: [140, 480], life: [300, 700], size: [8, 20] }); K.ring(tq[0], tq[1] + 40, '#9FE6FF', 200, 380, 'add', .9); lg('bait'); }
  }
  function rodWords(ft) {
    var CX = VW / 2, by = V ? 86 : 560, e, sc;
    if (rodI >= 0 && ft < baitAt) { e = ft - rodAt; sc = e < 90 ? 1.7 - .7 * e / 90 : 1; var R = ROD[rodI];
      word(R[2], CX, by, V ? 64 : 96, rodI === 3 ? '#FFFFFF' : R[3], NAVY, sc, 1); word(R[4], CX, by + (V ? 66 : 74), V ? 40 : 46, '#FFFFFF', NAVY, 1, cl(e / 120, 0, 1)); }
    if (ft >= baitAt) { e = ft - baitAt; sc = e < 90 ? 1.7 - .7 * e / 90 : 1; var a = ft > T0 ? 1 - (ft - T0) / 200 : 1;
      word("SIREN'S TEAR", CX, by, V ? 64 : 90, '#9FE6FF', NAVY, sc, a); word('BAIT  ·  40 PEARLS', CX, by + (V ? 62 : 70), V ? 38 : 44, '#FFFFFF', NAVY, 1, a);
      if (window.BAIT && BAIT.icon) { var ic = BAIT.icon('tear', 96), s0 = toScreen(462, 74 + 52), k = e < 160 ? 1.6 - .6 * e / 160 : 1; ox.save(); ox.globalAlpha = a; ox.imageSmoothingEnabled = false; var sz = Math.round(96 * k / 8) * 8; ox.drawImage(ic, s0[0] - sz / 2, s0[1] - sz / 2, sz, sz); ox.restore(); } }
  }
  function mythHit() {
    var A = SEA.actor(); if (A) { A.raw = MYTH; A.rawA = .95; A.rawFr = PIX.frames(A.o.sp, 'col', A.fr.u); }
    K.freeze(320); K.shake(18); K.flash(MYTH, .5, 420);
    if (A) { var hx = SEA.hk.x, hy = 382; K.ring(hx, hy, MYTH, 620, 620, 'add', 1); K.ring(hx, hy, '#FFD23C', 380, 480, 'add', .9); K.burst({ x: hx, y: hy, n: 60, color: MYTH, speed: [260, 980], life: [500, 1100], size: [14, 40] }); }
  }
  // the reveal, bigger than the page's own (it fills the frame) and its name low, so the catch is the picture
  window.STAGE_UT = function (sp, bx, u) { return V ? Math.min(520 / (bx.x1 - bx.x0), 400 / (bx.y1 - bx.y0)) : Math.min(1040 / (bx.x1 - bx.x0), 440 / (bx.y1 - bx.y0)); };
  window.STAGE_TY = V ? 330 : 250; window.STAGE_NAMEY = 566; window.STAGE_NAMES = 92; window.STAGE_HOLD = 2600; window.STAGE_NOWORTH = 1; window.STAGE_NOLAB = 1; window.STAGE_NOGRADEPOP = 1; window.STAGE_CAMK = -62;

  // ---------- the overlay (Jersey 25, thick dark outline)
  function J(size) { return size + "px J25, 'Jersey 25', monospace"; }
  function word(txt, x, y, size, fill, stroke, sc, a, sw) {
    if (a !== undefined && a <= 0) return;
    ox.save(); ox.globalAlpha = a === undefined ? 1 : a; ox.translate(x, y); ox.scale(sc || 1, sc || 1); ox.font = J(size); ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.lineJoin = 'round';
    ox.lineWidth = sw || Math.max(8, size * .2); ox.strokeStyle = stroke; ox.strokeText(txt, 0, 0); ox.fillStyle = fill; ox.fillText(txt, 0, 0); ox.restore();
  }
  function jit(ft, k) { return Math.round(Math.sin(ft * 1.7) * k); }
  function drawOv() {
    ox.setTransform(dpr, 0, 0, dpr, 0, 0); ox.clearRect(0, 0, VW, VH);
    var ft = ST.ft - T0, e, a, sc, CX = VW / 2, T1 = V ? 100 : 92, T2 = V ? 172 : 168;
    if (V && cam.z < 1.34) {          // the bands above and below the sea: dark, and they carry the words
      var bh = (VH - 720 * cam.z) / 2; ox.fillStyle = NAVY; ox.fillRect(0, 0, VW, Math.ceil(bh)); ox.fillRect(0, VH - Math.ceil(bh), VW, Math.ceil(bh));
    }
    if (V && ST.free) { var tb = Math.ceil(VH / 2 - cam.y * cam.z); if (tb > 0) { ox.fillStyle = NAVY; ox.fillRect(0, 0, VW, tb); } if (!RODS && ft < 1250) word('HOW DEEP CAN YOU GO?', CX, 96, 54, '#FFE27A', '#2A1A02', 1, cl(1 - (ft - 900) / 300, 0, 1)); }
    // THE DIVE: the zone name lands, the depth runs
    if (sinkAt >= 0 && haulAt < 0) {
      var m = Math.round(Math.max(0, SEA.hk.y) * 1.6 / 10) * 10, da = waitAt >= 0 ? 1 - cl((ft - waitAt - 500) / 250, 0, 1) : 1;
      if (zoneAt >= 0) { e = ft - zoneAt; sc = e < 100 ? 1.6 - .6 * e / 100 : 1; word(zoneName, CX, T1, V ? 76 : 92, zoneCol, NAVY, sc, da); }
      word(m.toLocaleString('en-US') + ' M', CX, T2, V ? 52 : 58, '#FFFFFF', NAVY, 1, da);
    }
    // THE WAIT: something huge passes
    if (waitAt >= 0 && haulAt < 0 && lastV) { e = ft - vAt; var vn = VN[lastV] || ['SHINY!', '#fff'], vc = vn[1] || 'hsl(' + Math.round(ft / 3 % 360) + ',95%,64%)'; word(vn[0], CX + (e < 250 ? jit(ft, 6) : 0), V ? 120 : 110, V ? 104 : 130, vc, NAVY, e < 100 ? 2.2 - 1.2 * e / 100 : 1, 1, V ? 18 : 22); if (lastV > 1) word(lastV === 3 ? 'x30 BELI' : 'x10 BELI', CX, V ? 210 : 196, V ? 50 : 56, '#FFFFFF', NAVY, 1, cl(e / 150, 0, 1)); }
    if (waitAt >= 0 && haulAt < 0 && !lastV) { if (SEA.actor() && hugeAt < 0) hugeAt = ft; e = hugeAt < 0 ? -1 : ft - hugeAt; if (e > 0) word(V ? 'SOMETHING' : 'SOMETHING HUGE...', CX, T1 + (V ? 0 : 20), V ? 76 : 70, '#FFE27A', '#2A1A02', e < 120 ? 1.4 - .4 * e / 120 : 1, 1); if (V && e > 0) word('HUGE...', CX, T1 + 70, 76, '#FFE27A', '#2A1A02', e < 120 ? 1.4 - .4 * e / 120 : 1, 1); }
    // THE REEL: a tension meter that lives at the edge of breaking
    if (haulAt >= 0 && showAt < 0) {
      e = ft - haulAt; var hit = hitAt >= 0 && ft >= hitAt, ten = hit ? .93 + .07 * Math.abs(Math.sin(ft / 40)) : cl(.45 + e / 2200 + .16 * Math.abs(Math.sin(ft / 140)), 0, .9);
      var bw = V ? 400 : 700, bx = V ? 110 : 290, by = V ? 870 : 628, bhh = 40, col = ten > .85 ? MYTH : ten > .66 ? '#FFD23C' : '#5CE06A', jx = ten > .85 ? jit(ft, 4) : 0;
      ox.fillStyle = NAVY; ox.fillRect(bx - 8 + jx, by - 8, bw + 16, bhh + 16); ox.fillStyle = '#2C4A2E'; ox.fillRect(bx + jx, by, bw * .66, bhh); ox.fillStyle = '#4A3E12'; ox.fillRect(bx + bw * .66 + jx, by, bw * .19, bhh); ox.fillStyle = '#4A1222'; ox.fillRect(bx + bw * .85 + jx, by, bw * .15, bhh);
      ox.fillStyle = col; ox.fillRect(bx + jx, by, Math.round(bw * ten / 4) * 4, bhh); ox.fillStyle = 'rgba(255,255,255,.35)'; ox.fillRect(bx + jx, by, Math.round(bw * ten / 4) * 4, 8);
      word('LINE', bx - (V ? 58 : 70), by + bhh / 2 + 2, V ? 36 : 44, '#FFFFFF', NAVY);
      if (e < 620) word('PERFECT!', CX + (e < 160 ? jit(ft, 6) : 0), V ? 96 : 96, V ? 104 : 110, '#FFD24A', '#3A1A02', e < 100 ? 2 - e / 100 : 1, e > 520 ? 1 - (e - 520) / 100 : 1);
      if (!hit && e > 620) word('REEL!', CX + jit(ft, 3), V ? 90 : 96, V ? 110 : 104, '#FFFFFF', NAVY, 1 + .1 * Math.abs(Math.sin(ft / 90)));
      if (hitAt >= 0) { e = ft - hitAt; if (e >= 0 && e < 1500) { sc = e < 100 ? 2.6 - 1.6 * e / 100 : e < 240 ? 1 + .14 * Math.sin((e - 100) / 140 * Math.PI) : 1; a = e > 1250 ? 1 - (e - 1250) / 250 : 1;
        word('MYTHICAL!', CX + (e < 400 ? jit(ft, 9) : 0), V ? 110 : 118, V ? 112 : 160, MYTH, INK, sc, a, V ? 20 : 26); } }
    }
    // THE LANDING: (vertical: the name in the bands) and the rarity card
    if (showAt >= 0) { e = ft - showAt;
      if (V && NAME) { var parts = NAME.split(' '); if (parts.length > 2) parts = [parts[0], parts.slice(1).join(' ')]; parts.forEach(function (w, i) { var d = e - 450 - i * 220; if (d > 0) word(w, CX, 100 + i * 86, 84, '#FFFFFF', NAVY, d < 120 ? 1.8 - .8 * d / 120 : 1, 1); }); }
      if (e > 900) { a = cl((e - 900) / 120, 0, 1); sc = e < 1040 ? 1.6 - .6 * (e - 900) / 140 : 1; card(CX, V ? 860 : 652, sc, a); } }
    if (RODS && ST.ft < T0 + 200) rodWords(ST.ft);
  }
  function card(x, y, sc, a) {          // the rarity card: a red plate, the tier, the odds
    ox.save(); ox.globalAlpha = a; ox.translate(x, y); ox.scale(sc, sc);
    var w = V ? 480 : (RODS ? 760 : 520), h = V ? 112 : 84; ox.fillStyle = INK; ox.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12); ox.fillStyle = MYTH; ox.fillRect(-w / 2, -h / 2, w, h); ox.fillStyle = '#FF7A9A'; ox.fillRect(-w / 2, -h / 2, w, 6); ox.fillStyle = '#B01840'; ox.fillRect(-w / 2, h / 2 - 8, w, 8);
    ox.restore();
    var t1 = RODS ? 'RAINBOW MYTHICAL' : 'MYTHICAL', t2 = RODS ? '1 IN 625,000' : '1 IN 5,000';
    if (V) { word(t1, x, y - 20, (RODS ? 54 : 70) * sc, '#FFFFFF', INK, 1, a, 12); word(t2, x, y + 34, 40 * sc, '#FFE6EC', INK, 1, a, 9); }
    else word(t1 + '  ·  ' + t2, x, y - 2, (RODS ? 48 : 60) * sc, '#FFFFFF', INK, 1, a, 12);
  }

  ST.adv = function (ms) {
    var n = Math.max(1, Math.round(ms / DT));
    for (var i = 0; i < n; i++) { ST.ft += DT; direct(); CLOCK.step(DT); }
    drawOv();
    return new Promise(function (ok) { setTimeout(ok, 0); });
  };
  ST.seek = async function (t) { while (ST.ft + DT / 2 < t) { await ST.adv(DT); } drawOv(); };

  function boot() {
    if (!window.SEA_READY) { setTimeout(boot, 20); return; }
    K = window.K; SEA = window.SEA; hideHud(); makeOverlay();
    var fl = K.flash; K.flash = function (c, al, ms) { if (/^#fff(fff)?$/i.test(c)) c = phase === 'show' || hitDone ? MYTH : '#FFD23C'; return fl(c, al, ms); };     // ART-DIRECTION 10: flashes are coloured, never white
    $('start').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    SEA.S.casts = 20; SEA.S.reached = 9; CLOCK.reseed(777);
    // warm-up: the scene runs 1.5 s before the film starts, so the sea is alive in frame 1
    (async function () { ST.ft = -1500; while (ST.ft < -DT / 2) await ST.adv(DT); ST.ready = true; var t = +Q.get('t'); if (t) { await ST.seek(t); } document.title = 'READY'; })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
