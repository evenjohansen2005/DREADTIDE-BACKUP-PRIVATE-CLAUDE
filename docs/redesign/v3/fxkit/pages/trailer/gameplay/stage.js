/* THE DIRECTOR (brief 203 JOB B). The real fight runs frozen (SLICE.test.hold) and only moves through GP.seek(ms), in 1/60 s steps,
   so ?t=<ms> is the same frame on every run. Each clip is a scenario: timed actions (tap a card, set the stage) + a camera
   (crop + integer-friendly zoom of the fight canvas into #cam, nearest neighbour). ?clip=raw|fight|card|ult  ?full=1 = no camera. */
(function () {
  'use strict';
  var Q = location.search, CLIP = (/[?&]clip=([a-z]+)/.exec(Q) || [])[1] || 'raw', FULL = /[?&]full=1/.test(Q) || CLIP === 'raw';
  var SL = window.SLICE, IN = window.GP_IN;
  document.body.classList.add(FULL ? 'full' : 'cam');
  var cam = document.getElementById('cam'), CX = cam.getContext('2d'), src = document.getElementById('fight'); CX.imageSmoothingEnabled = false;
  var KN_ = 0, now = 0, done = {}, SC = {}, camF = function () { return { x: 640, y: 360, z: 1 }; };
  function lerp(a, b, u) { return a + (b - a) * u; } function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eio(u) { u = cl(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  function heroX() { return SL.knobs.hxS; }
  function front() { var a = IN.alive(); return a.length ? a[0] : null; }
  function toS(xArt) { var k = SL.knobs; return k.hxS + (xArt - k.heroX) * k.scale; }
  function charge(i) { var c = IN.cards[i]; c.charge = 1; c.ready = true; c.readyAt = IN.S.g; }
  /* speed ramps (an editor's trick for the waits between blows): [film ms, game ms, rate] segments; ?t= is film time */
  function ramp(segs) { return function (T) { var g = segs[0]; segs.forEach(function (q) { if (T >= q[0]) g = q; }); return g[1] + (T - g[0]) * g[2]; }; }
  /* scenarios: [ms, fn] actions, run once when the clock passes them */
  SC.raw = { acts: [] };
  SC.fight = { z: 2, map: ramp([[0, 0, 1], [1150, 1150, 2.5], [1690, 2500, 1], [1840, 2650, 2.5], [2260, 3700, 1]]), acts: [[0, function () { SL.setAuto(false); }]] };
  var LVC = +((/[?&]lv=(\d+)/.exec(Q) || [])[1] || 1000), LVU = +((/[?&]lv=(\d+)/.exec(Q) || [])[1] || 2000), CT = +((/[?&]ct=(\d+)/.exec(Q) || [])[1] || 5600);
  SC.card = { tap: 6283, z: 2, nonums: true, bandWide: true, punch: true, over: function (X, T) { overTap(X, T, 0, 'KEEL BREAKER', '#4AA0FF'); overBig(X, T); }, acts: [[0, function () { SL.setAuto(false); }], [CT, function (I) { charge(0); I.S.lv = LVC; var f = front(); if (f) f.finish = true; SL.tap(0); }], [CT + 3500, function (I) { I.S.lv = 1; }]] };
  SC.ult = { tap: 6283, z: 2, nonums: true, punch: false, over: function (X, T) { overTap(X, T, 3, 'ULTIMATE', '#FF2E63'); overBig(X, T); }, acts: [[0, function () { SL.setAuto(false); }], [CT, function (I) { charge(3); I.S.lv = LVU; SL.tap(3); }], [CT + 4000, function (I) { I.S.lv = 1; }]] };
  var sc = SC[CLIP] || SC.raw; window.GP_NONUMS = !!sc.nonums;   // card/ult: the giant total replaces the small live numbers
  function run(T) { sc.acts.forEach(function (a, i) { if (!done[i] && T >= a[0]) { done[i] = true; try { a[1](IN, SL); } catch (e) { console.error(e); } } }); }
  function seek(T0) {
    if (!SL.ready) return false; var T = sc.map ? sc.map(T0) : T0; if (Math.round(T / (50 / 3)) < KN_) { console.warn('GP.seek goes forward only; reload for an earlier time'); }
    var DT = 50 / 3, K = Math.round(T / DT), stepped = false;   // the clock is a whole number of 1/60 s steps of exactly 50/3 ms, the same on every path
    while (KN_ < K) { stepped = true; run(now); SL.test.adv(DT); KN_++; now = KN_ * DT; track(DT); }
    run(now); if (!stepped) SL.test.adv(0); paint(); return true;   // no extra render: render() must run exactly once per 1/60 step on every path
  }
  /* the camera follows the fight: centre between the captain and the front enemy, smoothed per 1/60 step (deterministic: same steps every run) */
  var CAM = { x: 640, y: 332, z: 1.5 }, SEEN = new Map(), IMP = [], TOTAL = 0, LASTIMP = -1e9;
  function track(dt) {
    var S = IN.S, f = front(), tx = 640;
    if (f) { var fx = toS(f.x - (f.off || 0)); tx = S.clip ? fx - 90 : (heroX() + fx) / 2 + 40; }
     var k = 1 - Math.exp(-dt / (S.clip ? 160 : 260)); CAM.x += (tx - CAM.x) * k;
    /* impacts: a number of ours that jumps by >= BIGHIT in one step is a big hit (flash, shake, punch-in, the giant total) */
    S.nums.forEach(function (n) { if (n.ours) return; var was = SEEN.get(n) || 0, d = n.v - was; SEEN.set(n, n.v);
      if (d >= BIGHIT) { TOTAL += d; if (now - LASTIMP > 90) { var mx = IMP.reduce(function (m, q) { return Math.max(m, q.v); }, 0); IMP.push({ t: now, v: d, top: d > mx * 1.5 || !IMP.length }); } LASTIMP = now; } });
  }
  var BIGHIT = 1500;
  function lastImp() { return IMP.length ? IMP[IMP.length - 1] : null; }
  /* zoom is always a whole number of screen px per art px: 1.5 (3 px), 2 (4 px), 3 (6 px); the ultimate 1.6 x its own 1.25 push-in = 2 */
  var YC = { 1.5: 332, 1.6: 317, 2: 392, 3: 400 };
  function camAt() { var S = IN.S, z = sc.z || 2, li = lastImp(), sx = 0, sy = 0, cx = CAM.x, hit = li && now - li.t < 420 && sc.punch;
    if (sc.bandWide && S.band && !S.band.short) z = 1.5;   // the card's name band is read wide, then a hard cut in
    if (window.ULTSHOW && S.clip && S.clip.card === 3) { z = 1.6; if (S.clip.t >= (sc.face0 || 150) && S.clip.t < (sc.faceMs || 760)) cx = 400; }   // the ultimate: the face band (left-aligned) first
    if (hit) { z = 3; cx = CAM.x + 60; }
    if (li && now - li.t < 260) { var a = 12 * (1 - (now - li.t) / 260), i = Math.floor((now - li.t) / 33); sx = (i & 1 ? -1 : 1) * a; sy = (i & 2 ? -1 : 1) * a * 0.6; }
    var w = 1280 / z; cx = cl(cx, w / 2, 1280 - w / 2);
    return { x: Math.round(cx / 2) * 2 + sx, y: YC[z] + sy, z: z }; }
  camF = camAt;
  function fmt(v) { return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var CIMG = {}; function cimg(k) { if (!CIMG[k]) { CIMG[k] = new Image(); CIMG[k].src = 'hud-card-' + k + '.png'; } return CIMG[k]; } cimg('keel'); cimg('tide');
  function overTap(X, T, i, label, col) {   /* the card itself, big, tapped: from CT-250 it rises, at CT it is pressed (squash + glow), then it flies off as the skill starts */
    var a = T - (sc.tap || CT - 250), S = IN.S; if (a < 0 || a > 650) return; var im = cimg(i === 3 ? 'tide' : 'keel'), k = 3;   // 140x72 card art at 3x
    var rise = a < 120 ? 1 - Math.pow(1 - a / 120, 3) : 1, press = a > 250 && a < 330 ? 0.9 : 1, out = a > 380 ? Math.min(1, (a - 380) / 180) : 0;
    var w = 140 * k * press, h = 72 * k * press, cx = 640, cy = 720 - 250 * rise + 600 * out * out;
    X.save(); X.globalAlpha = 1 - out * 0.6; X.imageSmoothingEnabled = false;
    if (a > 250) { X.fillStyle = col; X.globalAlpha = 0.5 * (1 - out); X.fillRect(cx - w / 2 - 14, cy - h / 2 - 14, w + 28, h + 72); X.globalAlpha = 1 - out * 0.6; }
    X.fillStyle = '#141413'; X.fillRect(cx - w / 2 - 6, cy - h / 2 - 6, w + 12, h + 64); X.drawImage(im, cx - w / 2, cy - h / 2, w, h);
    X.fillStyle = '#FFD23C'; X.fillRect(cx - w / 2, cy + h / 2, w, 52); X.font = "48px 'Jersey 25'"; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = '#141413'; X.fillText(i === 3 ? 'TIDE BREAKER' : label, cx, cy + h / 2 + 27);
    if (a > 250 && a < 450) { var r = (a - 250) / 200; X.strokeStyle = col; X.globalAlpha = 1 - r; X.lineWidth = 16 * (1 - r) + 2; X.strokeRect(cx - w / 2 - 20 - 160 * r, cy - h / 2 - 20 - 90 * r, w + 40 + 320 * r, h + 92 + 180 * r); X.globalAlpha = 1; }
    if (a > 250 && a < 300) { X.fillStyle = 'rgba(255,255,255,0.7)'; X.fillRect(cx - w / 2, cy - h / 2, w, h + 52); }
    X.restore(); }
  function overBig(X, T) {   /* the giant number: the running total of big hits, slammed in Jersey 25 gold; a 2-frame white flash on the first hit and on a new biggest hit */
    var li = lastImp(); if (!li) return; var a = T - li.t, ft = null; IMP.forEach(function (q) { if (q.top) ft = q; });
    var fa = T - ft.t; if (fa < 67) { X.fillStyle = 'rgba(255,255,255,' + (fa < 34 ? 0.85 : 0.35) + ')'; X.fillRect(0, 0, 1280, 720); }
    if (a > 1150) return; var big = li.top && IMP.length > 1 || IMP.length === 1, sz = big ? 190 : 130, sc2 = a < 110 ? 1 + (big ? 1.6 : 0.6) * Math.pow(1 - a / 110, 2) : 1, al = a > 900 ? 1 - (a - 900) / 250 : 1;
    X.save(); X.globalAlpha = cl(al, 0, 1); X.translate(640, sc.numY || 150); X.scale(sc2, sc2); X.font = sz + "px 'Jersey 25'"; X.textAlign = 'center'; X.textBaseline = 'middle';
    var txt = fmt(TOTAL); X.lineJoin = 'round'; X.lineWidth = sz * 0.15; X.strokeStyle = '#141413'; X.strokeText(txt, 0, 0); X.lineWidth = sz * 0.07; X.strokeStyle = '#7A3A00'; X.strokeText(txt, 0, 0);
    X.fillStyle = '#FFD23C'; X.fillText(txt, 0, 0); X.save(); X.beginPath(); X.rect(-900, -sz / 2, 1800, sz * 0.36); X.clip(); X.fillStyle = '#FFF6C8'; X.fillText(txt, 0, 0); X.restore();
    if (IMP.length > 1) { X.font = "60px 'Jersey 25'"; X.lineWidth = 12; X.strokeStyle = '#141413'; var hx = 'x' + IMP.length + ' HITS!'; X.strokeText(hx, 0, sz * 0.55 + 10); X.fillStyle = '#FF2E63'; X.fillText(hx, 0, sz * 0.55 + 10); }
    X.restore(); }
  function paint() { if (FULL) return; var c = (sc.cam || camF)(now), w = 1280 / c.z, h = 720 / c.z, x0 = 2 * Math.round((c.x - w / 2) / 2), y0 = 2 * Math.round((c.y - h / 2) / 2);
    CX.fillStyle = '#05070F'; CX.fillRect(0, 0, 1280, 720); CX.drawImage(src, x0, y0, w, h, 0, 0, 1280, 720); if (sc.over) sc.over(CX, now); }
  window.GP = { seek: seek, now: function () { return now; }, ready: function () { return !!SL.ready && FONT; }, imps: function () { return IMP.slice(); }, IN: IN, SC: SC, clip: CLIP };
  var FONT = false; document.fonts.load("40px 'Jersey 25'").then(function () { FONT = true; }, function () { FONT = true; });
  var t0 = (/[?&]t=(\d+)/.exec(Q) || [])[1];
  (function wait() { if (!SL.ready) return setTimeout(wait, 50); if (t0 !== undefined) seek(+t0); else paint(); })();
})();
