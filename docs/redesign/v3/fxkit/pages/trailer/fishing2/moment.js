/* moment.js (trailer/fishing2, brief 209 + owner 219 "everything must look exactly like the game"): THREE NEW FISHING MOMENTS played ON THE FISHING PAGE ITSELF
   (the copy in sea/), on the virtual clock (clock.js), filmed by film.js like the main cuts. Loaded by stage.js when the address has ?m=snap|breach|abyss.
   Everything in the picture is the page's own: its sea, sky, pier, fisher, its rod (drawRod, bent by rod.load; STAGE_SNAP cuts it at a segment),
   its line (from STAGE_TIP), its hook, its creatures (PIX 'col' frames, drawn with the page's own blit in the page's own layer through STAGE_DRAW),
   its effects (K.burst, K.ring, K.flash, K.shake, K.freeze). The words are the fishing films' overlay (Jersey 25, thick navy outline, the red rarity card).
   m=snap    THE ROD SNAPS: a Rapier Marlin leaps in front of the pier, the BAMBOO ROD bends past breaking, snaps, the top half is dragged away on the line.
   m=breach  BREACH BESIDE THE PIER: an ADULT SEA KING rises right beside the fisher (he is 1/8 of it), hangs, falls back; the sea hits the pier.
   m=abyss   THE ABYSS BITE: at the bottom of The Abyss a STARLESS MAW is already there in frame 0, its pale eyes on the lure; it takes the hook, the line goes taut. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), M = Q.get('m'), FPS = 30, DT = 1000 / FPS, VW = 540, VH = 960;
  var MYTH = '#FF2E63', INK = '#12030A', NAVY = '#050A18';
  var ST = window.STAGE = { ft: -1, ready: false, log: [], v: true }, ov, ox, K, SEA, dpr = 1, cam = { z: 1, x: 640, y: 360 };
  function $(id) { return document.getElementById(id); }
  function lg(s) { ST.log.push(Math.round(ST.ft) + ' ' + s); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function ease(p) { p = cl(p, 0, 1); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function eout(p) { p = cl(p, 0, 1); return 1 - Math.pow(1 - p, 3); }
  function jit(t, k) { return Math.round(Math.sin(t * 1.7) * k); }
  function once(key, fn) { if (!ST[key]) { ST[key] = 1; fn(); } }
  function hideHud() {
    var css = document.createElement('style');
    css.textContent = '#who,#title,#beli,#pearl,#gauge,#feed,#deck,#row,#nav,#banner,#wxCard,#wx,#dev,#start,#sub,#tag,#zn,#cast{display:none!important}' +
      '@font-face{font-family:J25;src:url(../../../shared/jersey25.woff2)}#ov{position:fixed;left:0;top:0;width:' + VW + 'px;height:' + VH + 'px;pointer-events:none;z-index:999}' +
      'body{overflow:hidden;background:#05060E}#frame{position:fixed!important;left:0!important;top:0!important;width:1280px!important;height:720px!important;border-radius:0!important;transform-origin:0 0}.k-slam{display:none!important}';
    document.head.appendChild(css);
    var b = document.querySelectorAll('button'); for (var i = 0; i < b.length; i++) if (/EXIT FULLSCREEN/.test(b[i].textContent)) b[i].style.display = 'none';
  }
  function camera(z, cx, cy) { cam.z = z; cam.x = cx; cam.y = cy; $('stage').style.transform = 'none'; $('frame').style.transform = 'translate(' + (VW / 2 - cx * z) + 'px,' + (VH / 2 - cy * z) + 'px) scale(' + z + ')'; }
  function J(size) { return size + "px J25, 'Jersey 25', monospace"; }
  function word(txt, x, y, size, fill, stroke, sc, a, sw) {
    if (a !== undefined && a <= 0) return;
    ox.save(); ox.globalAlpha = a === undefined ? 1 : cl(a, 0, 1); ox.translate(x, y); ox.scale(sc || 1, sc || 1); ox.font = J(size); ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.lineJoin = 'round';
    ox.lineWidth = sw || Math.max(8, size * .2); ox.strokeStyle = stroke; ox.strokeText(txt, 0, 0); ox.fillStyle = fill; ox.fillText(txt, 0, 0); ox.restore();
  }
  function slam(e, d) { return e < 0 ? 0 : e < d ? 2.2 - 1.2 * e / d : 1; }
  function card(t1, t2, y, e, col) {          // the fishing films' rarity card
    if (e < 0) return; var a = cl(e / 120, 0, 1), sc = e < 140 ? 1.6 - .6 * e / 140 : 1, w = 480, h = 112, x = VW / 2;
    ox.save(); ox.globalAlpha = a; ox.translate(x, y); ox.scale(sc, sc); ox.fillStyle = INK; ox.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12); ox.fillStyle = col || MYTH; ox.fillRect(-w / 2, -h / 2, w, h);
    ox.fillStyle = 'rgba(255,255,255,.35)'; ox.fillRect(-w / 2, -h / 2, w, 6); ox.fillStyle = 'rgba(0,0,0,.3)'; ox.fillRect(-w / 2, h / 2 - 8, w, 8); ox.restore();
    word(t1, x, y - 20, 56 * sc, '#FFFFFF', INK, 1, a, 12); word(t2, x, y + 34, 36 * sc, '#FFE6EC', INK, 1, a, 9);
  }
  function meter(v, y, t) {                   // the fishing films' LINE meter
    var bw = 400, bx = 110, bh = 40, col = v > .85 ? MYTH : v > .66 ? '#FFD23C' : '#5CE06A', jx = v > .85 ? jit(t, 4) : 0;
    ox.fillStyle = NAVY; ox.fillRect(bx - 8 + jx, y - 8, bw + 16, bh + 16); ox.fillStyle = '#2C4A2E'; ox.fillRect(bx + jx, y, bw * .66, bh); ox.fillStyle = '#4A3E12'; ox.fillRect(bx + bw * .66 + jx, y, bw * .19, bh); ox.fillStyle = '#4A1222'; ox.fillRect(bx + bw * .85 + jx, y, bw * .15, bh);
    ox.fillStyle = col; ox.fillRect(bx + jx, y, Math.round(bw * cl(v, 0, 1) / 4) * 4, bh); ox.fillStyle = 'rgba(255,255,255,.35)'; ox.fillRect(bx + jx, y, Math.round(bw * cl(v, 0, 1) / 4) * 4, 8);
    word('LINE', bx - 58, y + bh / 2 + 2, 36, '#FFFFFF', NAVY);
  }
  function bands() { var top = VH / 2 - cam.y * cam.z, bot = VH / 2 + (720 - cam.y) * cam.z; ox.fillStyle = NAVY; if (top > 0) ox.fillRect(0, 0, VW, Math.ceil(top)); if (bot < VH) ox.fillRect(0, Math.floor(bot), VW, VH - Math.floor(bot)); }
  // a creature in the page's own layer: the page's PIX frames and its blit (anchor 'n' = the nose at (px, py)), with the page's glow
  var ACT = [];
  window.STAGE_DRAW = function (g) {
    ACT.forEach(function (a) {
      var fr = a.fr, f = fr.f[Math.floor((((a.ph % 1) + 1) % 1) * fr.f.length) % fr.f.length], py = g.sy(a.y);
      if (a.glow) g.glow(g.x, a.gx, g.sy(a.gy), a.glow[0], a.glow[1], a.glow[2]);
      if (a.clipY !== undefined) { g.x.save(); g.x.beginPath(); g.x.rect(-500, -2000, 2400, g.sy(a.clipY) + 2000); g.x.clip(); }
      g.blit(g.x, f, fr, f.width, f.height, a.x, py, a.s || 1, a.flip, a.rot, a.a === undefined ? 1 : a.a, 'n');
      if (a.clipY !== undefined) g.x.restore();
      (a.eyes || []).forEach(function (e) { g.glow(g.x, e[0], g.sy(e[1]), e[2], e[3], e[4]); });
    });
  };
  function frames(id, u, turn) { return PIX.frames(CREATURES.by[id], 'col', u, 1, 12, 4, turn || 0); }

  // ================= m=snap: THE ROD SNAPS (5.4 s) =================
  var MAR, SNAP = 1800, snapA = { ph: 0 };
  function snap(ft) {
    var S = SEA.S, rod = SEA.rod, flo = SEA.flo, wl = 232, t = ft;
    if (!MAR) { MAR = frames('marlin', 420); snapA.fr = MAR; ACT.push(snapA); }
    camera(.875, 400, 300);
    // the fish: a leap in front of the pier (already in the air in frame 0), a dive and a run, a second leap after the snap with the rod's top half
    var e, fx, fy, rot, flip;
    if (t < 1100) { e = (t + 500) / 1600; fx = lerp(600, 400, e); fy = 260 - Math.sin(e * Math.PI) * 330; rot = lerp(1.2, -1.2, e); flip = false; }
    else if (t < 2100) { e = (t - 1100) / 1000; fx = 420 + 24 * Math.sin(e * 11); fy = 330 + 10 * Math.sin(e * 15); rot = -1.3; flip = false; }
    else if (t < 3300) { e = (t - 2100) / 1200; fx = lerp(420, 640, e); fy = 300 - Math.sin(e * Math.PI) * 380; rot = lerp(-1.3, 1.3, e); flip = true; }
    else { e = (t - 3300) / 500; fx = 640 + 20 * e; fy = 300 + 260 * e; rot = 1.4; flip = true; }
    snapA.x = fx; snapA.y = fy; snapA.rot = flip ? -rot : rot; snapA.flip = flip; snapA.ph = t / 320; snapA.a = t > 3300 ? cl(1 - (t - 3300) / 500, 0, 1) : 1; snapA.clipY = t > 1100 && t < 2100 ? 250 : undefined;
    if (t > 1100 && t < 2100) snapA.a = .8;
    // the load climbs to breaking (the page's own rod bends further than the game ever lets it); the line goes from the tip to the fish's mouth
    S.rod = 0; S.state = 'idle'; flo.on = !window.STAGE_SNAP || t < 3300; flo.sag = 0; flo.dip = 0; flo.bob = 0; flo.x = fx; flo.y = fy - wl + 232; SEA.hk.y = 0;
    if (t < SNAP) { rod.load = cl(.9 + t / SNAP * 1.7 + .1 * Math.sin(t / 37), 0, 2.7); rod.whip = 0; window.STAGE_TIP = null; }
    else {
      var es = (t - SNAP) / 1000, p = eout(es / 1.3);
      rod.load = .3 + 1.6 * Math.exp(-es * 4) * Math.cos(es * 18); rod.whip = 0;
      var pc = { k: 8, dx: lerp(0, fx - 300, p), dy: lerp(0, fy - 63, p) - Math.sin(p * Math.PI) * 160, rot: es * 8, hide: t > 3400 }; window.STAGE_SNAP = pc;
      window.STAGE_TIP = function () { return [fx - 30 + 60 * Math.cos(es * 8), fy - 60 + 60 * Math.sin(es * 8)]; };      // the line now runs from the flying top half
    }
    if (t >= SNAP) once('sn', function () { lg('MYTHICAL HIT (the snap)'); K.freeze(140); K.shake(22); K.flash('#FFD23C', .5, 300); K.burst({ x: 302, y: 63, n: 50, color: '#C99448', speed: [200, 900], life: [400, 900], size: [8, 24] }); K.burst({ x: 302, y: 63, n: 24, color: '#FFE27A', speed: [200, 700], life: [300, 700], size: [8, 16] }); K.ring(302, 63, '#FFD23C', 420, 500, 'add', 1); });
    if (t >= 1100) once('d1', function () { K.burst({ x: 420, y: wl, n: 40, color: '#BFF6FF', speed: [200, 800], life: [400, 900], size: [8, 24] }); K.ring(420, wl, '#FFFFFF', 260, 600, 'add', .8); K.shake(8); });
    if (t >= 2100) once('d2', function () { K.burst({ x: 420, y: wl, n: 50, color: '#BFF6FF', speed: [200, 900], life: [400, 1000], size: [8, 26] }); K.ring(420, wl, '#FFFFFF', 300, 600, 'add', .8); });
    if (t >= 3300) once('d3', function () { K.burst({ x: 640, y: wl, n: 60, color: '#BFF6FF', speed: [200, 1000], life: [400, 1100], size: [10, 30] }); K.ring(640, wl, '#FFFFFF', 360, 700, 'add', .9); K.shake(10); });
    if (t > SNAP - 700 && t < SNAP && Math.floor(t / DT) % 3 === 0) K.burst({ x: 302, y: 63, n: 3, color: '#FFE27A', speed: [100, 300], life: [200, 400], size: [6, 12] });      // it creaks
  }
  function snapWords(t) {
    bands();
    if (t < SNAP) { word(t < 900 ? "IT WON'T STOP..." : 'TOO STRONG!', VW / 2 + (t > 900 ? jit(t, 4) : 0), 92, t < 900 ? 56 : 76, t < 900 ? '#FFE27A' : MYTH, t < 900 ? '#2A1A02' : INK, t < 900 ? 1 : slam(t - 900, 100), 1, 14); word('BAMBOO ROD', VW / 2, 160, 40, '#C99448', NAVY); meter(cl(.62 + t / SNAP * .45, 0, 1), 850, t); }
    else { var e = t - SNAP; if (e < 1400) word('SNAP!', VW / 2 + (e < 400 ? jit(t, 8) : 0), 110, 140, '#FFFFFF', INK, slam(e, 110), e > 1200 ? 1 - (e - 1200) / 200 : 1, 24); }
    if (t >= 3300) { var e2 = t - 3300; word('IT TOOK', VW / 2, 90, 76, '#FFFFFF', NAVY, slam(e2, 110), 1, 14); word('THE ROD.', VW / 2, 166, 76, '#FFFFFF', NAVY, slam(e2 - 160, 110), e2 > 160 ? 1 : 0, 14); }
    if (t >= 3900) card('RAPIER MARLIN', 'NEEDS A STORM ROD OR BETTER', 860, t - 3900, '#C0392B');
  }

  // ================= m=breach: BREACH BESIDE THE PIER (5.8 s) =================
  var KING, kA = {}, BR = 500, TOP = 1900, FALL = 3000, HIT = 3600;
  function breach(ft) {
    var t = ft, S = SEA.S, wl0 = -250;      // the sea camera up in the sky: the waterline sits low in the page, the sky is tall
    SEA.cam.y = SEA.cam.ty = wl0; S.state = 'idle'; SEA.flo.on = false;
    if (!KING) { KING = frames('seaking', 1000, 1); kA.fr = KING; ACT.push(kA); }
    camera(1, 400, 360);
    var wl = 232 - wl0, top;      // world y of the waterline is 0; the king's nose (frame origin) is its top after the quarter turn
    if (t < BR) top = lerp(140, 60, t / BR);
    else if (t < TOP) top = lerp(60, -wl + 110, eout((t - BR) / (TOP - BR)));
    else if (t < FALL) top = -wl + 110 + Math.sin((t - TOP) / 260) * 8;
    else top = -wl + 110 + (t - FALL) * .9;
    var rot = t > FALL ? -ease((t - FALL) / 700) * 1.2 : 0;
    kA.x = 500 + (rot ? -Math.sin(-rot) * 300 : 0); kA.y = top; kA.rot = rot; kA.flip = false; kA.ph = t / 400; kA.clipY = 30; kA.a = t < BR ? .55 : 1;
    if (t >= BR) once('b1', function () { lg('breach'); K.shake(20); K.burst({ x: 620, y: wl, n: 80, color: '#BFF6FF', speed: [300, 1300], life: [500, 1200], size: [10, 34] }); K.ring(620, wl, '#FFFFFF', 600, 800, 'add', .9); K.ring(620, wl, '#BFF6FF', 380, 600, 'add', .8); });
    if (t >= TOP - 200) once('b2', function () { lg('MYTHICAL HIT (the peak)'); });
    if (t >= HIT) once('b3', function () { K.shake(28); K.flash('#BFF6FF', .35, 300); K.burst({ x: 380, y: wl, n: 100, color: '#FFFFFF', speed: [300, 1500], life: [500, 1300], size: [12, 40] }); K.ring(380, wl, '#FFFFFF', 700, 900, 'add', 1); });
    if (t > BR && t < TOP && Math.floor(t / DT) % 2 === 0) K.burst({ x: 620 + Math.sin(t) * 80, y: wl + (top + wl) * .1, n: 6, color: '#BFF6FF', speed: [60, 300], life: [400, 800], size: [8, 20] });      // water sheeting off it
  }
  function breachWords(t) {
    bands();
    if (t < BR + 100) word('WAIT...', VW / 2, 820, 76, '#FFE27A', '#2A1A02', 1, 1, 14);
    if (t >= BR + 300 && t < HIT + 200) { var e = t - BR - 300; word('THAT IS NOT', VW / 2, 800, 72, '#FFFFFF', NAVY, slam(e, 100), 1, 14); word('A FISH.', VW / 2, 880, 92, '#FFE27A', '#2A1A02', slam(e - 300, 100), e > 300 ? 1 : 0, 16); }
    if (t >= TOP && t < HIT) { var sx = VW / 2 + (165 - cam.x) * cam.z, sy = VH / 2 + (215 - cam.y) * cam.z; word('YOU', sx, sy - 70, 44, '#FFFFFF', NAVY, 1, cl((t - TOP) / 150, 0, 1), 10); ox.fillStyle = '#FFFFFF'; ox.fillRect(sx - 4, sy - 46, 8, 28); }
    if (t >= HIT + 300) card('ADULT SEA KING', 'TITAN  ·  1 IN 1,000,000', 850, t - HIT - 300);
  }

  // ================= m=abyss: THE ABYSS BITE (5.2 s) =================
  var MAW, mA = {}, BITE = 1900, HY = 3739;
  function abyss(ft) {
    var t = ft, S = SEA.S, hk = SEA.hk, flo = SEA.flo, sp = CREATURES.by.voidmaw, u;
    if (!MAW) { MAW = frames('voidmaw', 560); mA.fr = MAW; ACT.push(mA); }
    u = MAW.u;
    // the hook rests at the bottom of The Abyss; after the bite it is dragged down and the line goes taut
    var pull = t < BITE ? 0 : eout((t - BITE - 150) / 2400) * 520, hy = HY + pull;
    S.state = 'idle'; flo.on = true; flo.x = 640; flo.y = 0; flo.sag = 0; flo.dip = 0; flo.bob = 0; hk.y = hy; hk.x = 640 + (t > BITE ? jit(t * 3, 3) : Math.sin(t / 400) * 4);
    SEA.cam.y = SEA.cam.ty = HY - 300 + pull * .8;
    camera(1, 640, 360);
    // the maw: in frame 0 its head is at the edge of the lure light, eyes on it; it glides in, the jaw meets the hook, it turns down and goes
    var nx = t < BITE ? lerp(760, 652, ease(t / BITE)) : 652, ny = t < BITE ? lerp(HY - 30, HY + 4, ease(t / BITE)) : hy + 4;
    mA.x = nx; mA.y = ny; mA.flip = true; mA.rot = t < BITE ? 0 : lerp(0, .5, eout((t - BITE) / 600)); mA.ph = t / 500;
    var cs = Math.cos(mA.rot), sn = Math.sin(mA.rot), blink = (t > 700 && t < 860) ? .25 : 1;
    mA.eyes = sp.eyes.map(function (e, i) { var lx = -e.x * u, ly = e.y * u; return [nx + lx * cs - ly * sn, ny + lx * sn + ly * cs, (i ? 70 : 120) * blink, '#C9B8FF', .95]; });
    mA.glow = [u * 1.4, '#6A4AE0', .45 + .1 * Math.sin(t / 200)]; mA.gx = nx - u * .45; mA.gy = ny;
    if (t >= BITE) once('a1', function () { lg('MYTHICAL HIT (the bite)'); K.freeze(160); K.shake(24); K.flash('#6A4AE0', .55, 320); K.ring(640, 300, '#C9B8FF', 520, 600, 'add', 1); K.burst({ x: 640, y: 300, n: 50, color: '#C9B8FF', speed: [200, 900], life: [400, 1000], size: [8, 26] }); });
    if (t > BITE + 300 && Math.floor(t / DT) % 2 === 0) K.burst({ x: 640, y: 40 + (t * 7 % 220), n: 2, color: '#BFF6FF', speed: [40, 160], life: [200, 400], size: [6, 12] });      // the taut line hums
  }
  function abyssWords(t) {
    bands();
    word('THE ABYSS', VW / 2, 96, 76, '#FF2E63', NAVY, 1, 1, 14); word((Math.round((HY + (t < BITE ? 0 : eout((t - BITE - 150) / 2400) * 520)) * 1.6 / 10) * 10).toLocaleString('en-US') + ' M', VW / 2, 164, 52, '#FFFFFF', NAVY);
    if (t < BITE) { word(t < 1000 ? 'SOMETHING IS' : 'IT OPENS...', VW / 2, 800, 64, '#FFE27A', '#2A1A02', 1, 1, 12); if (t < 1000) word('LOOKING BACK.', VW / 2, 870, 64, '#FFE27A', '#2A1A02', 1, 1, 12); }
    else if (t < 3600) { var e = t - BITE; word('IT TOOK', VW / 2, 780, 80, '#FFFFFF', INK, slam(e, 100), 1, 16); word('THE HOOK.', VW / 2, 860, 80, MYTH, INK, slam(e - 180, 100), e > 180 ? 1 : 0, 16); if (t < 3600) meter(cl(.86 + e / 3000, 0, 1), 900, t); }
    if (t >= 3600) card('STARLESS MAW', 'THE ABYSS  ·  1 IN 50,000', 870, t - 3600, '#4A2CB4');
  }

  var RUN = { snap: [snap, snapWords], breach: [breach, breachWords], abyss: [abyss, abyssWords] }[M];
  ST.adv = function (ms) { var n = Math.max(1, Math.round(ms / DT)); for (var i = 0; i < n; i++) { ST.ft += DT; RUN[0](ST.ft); CLOCK.step(DT); }
    ox.setTransform(dpr, 0, 0, dpr, 0, 0); ox.clearRect(0, 0, VW, VH); if (ST.ft >= 0) RUN[1](ST.ft); return new Promise(function (ok) { setTimeout(ok, 0); }); };
  ST.seek = async function (t) { while (ST.ft + DT / 2 < t) await ST.adv(DT); };
  function boot() {
    if (!window.SEA_READY) { setTimeout(boot, 20); return; }
    K = window.K; SEA = window.SEA; hideHud();
    ov = document.createElement('canvas'); ov.id = 'ov'; dpr = Math.max(1, Math.round(window.devicePixelRatio || 1)); ov.width = VW * dpr; ov.height = VH * dpr; document.body.appendChild(ov); ox = ov.getContext('2d');
    var fl = K.flash; K.flash = function (c, al, ms) { if (/^#fff(fff)?$/i.test(c)) c = '#FFD23C'; return fl(c, al, ms); };
    $('start').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    SEA.S.casts = 20; SEA.S.reached = 9; CLOCK.reseed(777); if (SEA.bubbles) SEA.bubbles.length = 0;
    (async function () { ST.ft = -1000; while (ST.ft < -DT / 2) await ST.adv(DT); ST.ready = true; var t = +Q.get('t'); if (t) await ST.seek(t); document.title = 'READY'; })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
