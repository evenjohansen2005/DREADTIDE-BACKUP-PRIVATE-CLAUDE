/* a12 THE OMENS (army round 1, Opus 5.5 soldier a12, 2026-12-16).
   Four omens, one film, each a NEW KIND of event (his 182: "every higher tier ... crazier", the tentacle "there at all times"):
     A  LOOK-AHEAD   end of a boss fight: the gulls bolt, the sea darkens one step, an arm tip curls far out and sinks.
     B  GOLD SHOAL   (certain LEGENDARY)  ABUNDANCE, ABOVE the water: the sea boils gold and a shoal of gold FLYING fish
                     sweeps over the deck, its shadows racing across the planks. Light from above.
     C  RED SHOAL    (certain MYTHICAL)   PRESENCE, BELOW the water: a hard CUT under our own hull; a red shoal balls up in
                     fear, and the kraken's shadow, bigger than the ship, slides beneath; its eye looks UP. Cut back: the deck heaves.
     D  THE EMPTY SEA (certain CALAMITY)  ABSENCE: the same underwater shot full of life; everything freezes, turns and FLEES,
                     the kraken too; the sea is empty and still; back on deck the rain hangs in the air. Then the bars shut (hand-off to the BREAK).
   Everything is drawn into one 640x360 art buffer and blown up x2 (one pixel size per frame, always).
   The tier hits after B and C are deliberately small STUBS (another soldier owns each set piece); the omen is the piece. */
(function () {
  'use strict';
  var AW = 640, AH = 360;
  var IM = {}, want = ['flyfish', 'gull2', 'armtip2', 'shadow_big', 'shoal_fish', 'shoal_sparkle', 'shoal_whale'], left = want.length;
  var PREMIUM = /premium=whale/.test(location.search);   // ?premium=whale : the ultra-rare variant (BS-182-4 q13), gold whales breach instead of flying fish
  want.forEach(function (n) { var im = new Image(); im.onload = im.onerror = function () { if (--left === 0) go(); }; im.src = 'art/' + n + '.png'; IM[n] = im; });

  /* ---------- timeline (ms) ---------- */
  var A0 = 0, B0 = 5600, C0 = 13000, D0 = 22900, DUR = 29300;

  /* ---------- small helpers ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k * k; }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function R(v) { return Math.round(v); }
  // draw frame fx of a sheet (cell fw x fh, row) with its CENTRE at (x, y); flip = face left
  function cell(b, im, fx, row, fw, fh, x, y, flip) {
    x = R(x); y = R(y);
    if (flip) { b.save(); b.translate(x, 0); b.scale(-1, 1); b.drawImage(im, fx * fw, row * fh, fw, fh, -R(fw / 2), y - R(fh / 2), fw, fh); b.restore(); }
    else b.drawImage(im, fx * fw, row * fh, fw, fh, x - R(fw / 2), y - R(fh / 2), fw, fh);
  }
  function rect(b, x, y, w, h, col, a) { if (a != null) b.globalAlpha = a; b.fillStyle = col; b.fillRect(R(x), R(y), R(w), R(h)); b.globalAlpha = 1; }
  // a crisp filled ellipse from row spans (no anti-aliasing)
  function ell(b, cx, cy, rx, ry, col, a) {
    b.globalAlpha = a == null ? 1 : a; b.fillStyle = col;
    for (var y = -ry; y <= ry; y++) { var w = R(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); if (w > 0) b.fillRect(R(cx - w), R(cy + y), w * 2, 1); }
    b.globalAlpha = 1;
  }
  function steps(k, n) { return Math.floor(cl(k) * n) / n; }   // hard steps instead of smooth fades

  /* ---------- the art buffer ---------- */
  var BUF, b, SIL = {};
  function silhouette(im, col) {  // pre-baked one-colour silhouette (for two-tone impact frames)
    var key = im.src + col; if (SIL[key]) return SIL[key];
    var cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; var x = cv.getContext('2d');
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, cv.width, cv.height);
    return (SIL[key] = cv);
  }

  /* ---------- the deck, layer by layer, with hooks for the sea ---------- */
  var SEA_Y0 = 156, SEA_Y1 = 220;   // the visible sea band (behind the rail, left of the other ship)
  function deck(S, o) {
    o = o || {};
    b.save(); b.translate(o.dx || 0, o.dy || 0);
    b.drawImage(S.img('deck-sky'), 0, 0);
    if (o.seaFlat) rect(b, 0, SEA_Y0, AW, SEA_Y1 - SEA_Y0, o.seaFlat);
    if (o.seaDark) rect(b, 0, SEA_Y0, AW, SEA_Y1 - SEA_Y0, '#160a1e', o.seaDark);
    if (o.sky) rect(b, 0, 0, AW, SEA_Y0, o.sky[0], o.sky[1]);
    if (o.shimmer != null) shimmer(o.shimmer, o.shimCol);
    if (o.sea) o.sea();
    b.drawImage(S.img('deck-ship'), 0, 0);
    b.drawImage(S.img('deck-deck'), 0, 0);
    b.drawImage(S.img('deck-us'), 0, 0);
    if (o.tint) rect(b, 0, 0, AW, AH, o.tint[0], o.tint[1]);
    if (o.front) o.front();
    b.restore();
  }
  // the sea's ambient life: short glints that blink and drift (the deck art's glints are frozen; these make the sea breathe)
  var SHIM = [];
  function shimmer(t, col) {
    if (!SHIM.length) { var r = rng(77); for (var i = 0; i < 34; i++) SHIM.push({ x: r() * 280, y: SEA_Y0 + 3 + Math.pow(r(), 1.4) * 54, w: 2 + (r() * 4 | 0), p: r() * 1000, v: 3 + r() * 5 }); }
    b.fillStyle = col || '#c88a6a';
    for (var i = 0; i < SHIM.length; i++) { var g = SHIM[i], ph = ((t + g.p) % 900) / 900; if (ph > .55) continue; var x = (g.x + g.v * t / 1000) % 280; b.globalAlpha = ph < .1 || ph > .45 ? .45 : .85; b.fillRect(R(x), R(g.y), g.w + (g.y > SEA_Y0 + 30 ? 2 : 0), 1); }
    b.globalAlpha = 1;
  }
  function motes(t, col, n) {   // tier glints rising around the chest while a tier is held
    var r = rng(5); b.fillStyle = col;
    for (var i = 0; i < n; i++) { var x0 = CX - 70 + r() * 140, sp = 14 + r() * 16, ph = r() * 3000, k = ((t + ph) % 3000) / 3000; if (k > .8) continue; b.globalAlpha = k < .6 ? .8 : .4; b.fillRect(R(x0 + 4 * Math.sin(k * 6 + i)), R(CY - 10 - k * 3 * sp * 2.2), 1, (i % 3) ? 1 : 2); }
    b.globalAlpha = 1;
  }
  var CX = 320, CY = 304;   // the chest's bottom-centre on the deck
  var GLOW = { 4: '#B060FF', 5: '#FFD23C', 6: '#FF2E63' };
  function chest(S, rung, o) {
    o = o || {}; var im = S.chest('r2d', rung); if (!im || !im.width) return;
    var x = CX + (o.dx || 0), y = CY + (o.dy || 0);
    if (o.glow) { var g = GLOW[rung], p = o.glow; ell(b, x, y - 2, R(58 * p), R(12 * p), g, .10); ell(b, x, y - 2, R(44 * p), R(9 * p), g, .14); ell(b, x, y - 34, R(54 * p), R(40 * p), g, .07); }
    ell(b, x, y - 1, 36, 4, '#1c0f08', .35);   // contact shadow
    if (o.sil) b.drawImage(silhouette(im, o.sil), R(x - im.width / 2), R(y - im.height));
    else b.drawImage(im, R(x - im.width / 2), R(y - im.height));
  }
  function word(S, s, col, y, k, crack) {   // the stub word: drops in from 14 px above with a 2 px overshoot
    var yy = y - 14 * (1 - eo(cl(k * 1.4))) + (k > .7 && k < .85 ? 2 : 0);
    S.text(b, s, AW / 2, R(yy), 40, col, '#0a0614');
    if (crack) { b.fillStyle = '#0a0614'; var xs = [258, 270, 281, 290, 304, 318, 331, 344, 356, 370, 383]; for (var i = 0; i < xs.length - 1; i++) b.fillRect(xs[i], R(yy) - 4 + (i % 2 ? 3 : -2), xs[i + 1] - xs[i], 2); }
  }
  // the seal strain before a step: IDENTICAL for every tier (symmetric suspense): a 1 px tremble, no colour of the next tier
  function strainDx(u) { return (Math.floor(u / 50) % 2 ? 1 : -1); }

  /* ---------- seeded populations (built once) ---------- */
  var FLY = [], FRY = [], MOTE = [], RAIN = [], REDS = [], LIFE = [], WHALES = [];
  function build() {
    var r = rng(12);
    for (var i = 0; i < 26; i++) { var low = i % 3 === 1; FLY.push({ s: 1500 + i * 75 + r() * 120, d: (low ? 1500 : 1750) + r() * 450, y0: low ? 232 + r() * 26 : 196 + r() * 40, arc: low ? 34 + r() * 26 : 70 + r() * 70, y1: low ? 236 + r() * 40 : 120 + r() * 90, ph: r() * 4 | 0 }); }
    for (i = 0; i < 40; i++) FRY.push({ s: 900 + r() * 1600, v: 150 + r() * 120, y: SEA_Y0 + 6 + r() * 38, leap: r() < .25, lh: 14 + r() * 18, big: r() < .3 });
    for (i = 0; i < 80; i++) MOTE.push({ x: r() * AW, y: 50 + r() * 310, vx: 2 + r() * 5, vy: -1 - r() * 3, c: r() < .5 });
    for (i = 0; i < 140; i++) RAIN.push({ x: r() * (AW + 120), y: r() * AH, v: 420 + r() * 160, l: 4 + (r() * 4 | 0) });
    for (i = 0; i < 50; i++) REDS.push({ off: i * 9 + r() * 6, dy: (r() - .5) * 22, ph: r() * 6.28, orb: 4 + r() * 34, oa: r() * 6.28, fry: r() < .35 });
    // the full sea before CALAMITY: three kinds of fish milling (row 0 normal, 1 gold, 2 red)
    for (i = 0; i < 70; i++) { var kind = i < 34 ? 0 : i < 46 ? 1 : 2; LIFE.push({ kind: kind, x: kind === 0 ? 40 + r() * 300 : kind === 1 ? 300 + r() * 260 : 120 + r() * 420, y: kind === 0 ? 120 + r() * 120 : kind === 1 ? 90 + r() * 80 : 170 + r() * 110, ph: r() * 6.28, dir: r() < .5 ? 1 : -1, fry: r() < .3, lag: r() * 160 }); }
    for (i = 0; i < 3; i++) WHALES.push({ s: 1500 + i * 520, d: 2300, y0: 214, arc: 110 + i * 25 });
  }

  /* ---------- the underwater shot (C and D) ---------- */
  var WATER = {
    dusk: { sky: '#170d22', line: '#9a7cc0', bands: ['#40295e', '#352250', '#2a1b43', '#201536', '#170f28', '#0f0a1b'], mote: '#a890c8', hull: '#0b0610', rim: '#4a3866' },
    red: { sky: '#1e0610', line: '#ff6a88', bands: ['#5e1832', '#4c1429', '#3b1021', '#2c0c1a', '#1f0813', '#13040c'], mote: '#ff9ab0', hull: '#0c0207', rim: '#7a2040' },
    grey: { sky: '#121016', line: '#77727f', bands: ['#2e2a34', '#26232c', '#1f1c25', '#18161d', '#121016', '#0c0b0f'], mote: '#8a8592', hull: '#08070a', rim: '#3a3640' }
  };
  var WBG = {};
  function bakeWater(name) {
    var P = WATER[name], cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; var x = cv.getContext('2d');
    x.fillStyle = P.sky; x.fillRect(0, 0, AW, 48);
    var y0 = 48, bh = (AH - 48) / P.bands.length;
    for (var i = 0; i < P.bands.length; i++) {
      x.fillStyle = P.bands[i]; x.fillRect(0, R(y0 + i * bh), AW, R(bh) + 1);
      if (i > 0) { x.fillStyle = P.bands[i - 1]; for (var xx = 0; xx < AW; xx += 2) { x.fillRect(xx + (0), R(y0 + i * bh), 1, 1); x.fillRect(xx + 1, R(y0 + i * bh) + 2, 1, 1); } }   // checker seam between bands
    }
    // the hull of OUR ship, cut by the waterline: a raked bow on the left, a deep keel, a stern and rudder on the right
    for (var hx = 150; hx <= 492; hx++) {
      var k = (hx - 150) / 342, top = 6 + R(10 * Math.pow(Math.abs(k - .45) / .55, 2));
      var bowk = Math.min(1, k / .22), sternk = Math.min(1, (1 - k) / .12), dep = R(50 * Math.pow(bowk, .7) * Math.pow(sternk, .5));
      x.fillStyle = '#1a0f12'; x.fillRect(hx, top, 1, 48 - top);
      x.fillStyle = '#2a1a1e'; x.fillRect(hx, top, 1, 1); if ((hx - 150) % 38 < 7 && hx > 180 && hx < 470) { x.fillStyle = '#0c0608'; x.fillRect(hx, 26, 1, 5); }   // rail + gunports
      x.fillStyle = P.hull; x.fillRect(hx, 48, 1, dep);
      x.fillStyle = P.rim; if (dep > 2) { x.fillRect(hx, 48 + dep - 1, 1, 1); if (hx % 2) for (var py = 60; py < 48 + dep - 4; py += 9) x.fillRect(hx, py, 1, 1); }   // keel rim + plank seams
      if (hx % 17 === 3 && dep > 10) { x.fillStyle = P.mote; x.globalAlpha = .4; x.fillRect(hx, 48 + dep - 3, 2, 1); x.globalAlpha = 1; }   // barnacles
    }
    x.fillStyle = P.hull; x.fillRect(468, 56, 12, 44); x.fillStyle = P.rim; x.fillRect(468, 100, 12, 1); x.fillRect(479, 56, 1, 44);   // rudder
    x.fillStyle = P.hull; x.fillRect(230, 48 + 49, 200, 3);   // the keel strip
    return (WBG[name] = cv);
  }
  function water(S, u, pal, o) {
    o = o || {}; var P = WATER[pal]; b.drawImage(WBG[pal] || bakeWater(pal), 0, 0);
    // the surface seen from below: a living line (flattens when the sea goes still)
    var amp = o.still == null ? 1 : 1 - o.still; b.fillStyle = P.line;
    for (var x = 0; x < AW; x++) { if (x >= 150 && x <= 490) continue; var yy = 48 + R(amp * (1.4 * Math.sin(x / 9 + u / 260) + Math.sin(x / 23 - u / 410))); b.fillRect(x, yy, 1, 1); }
    // caustic dashes near the surface
    if (amp > 0.05) { b.globalAlpha = .22 * amp; for (var i = 0; i < 26; i++) { var cx = ((i * 53 + u * 0.012 * (i % 3 + 1)) % (AW + 40)) - 20, cy = 54 + (i * 7) % 34; b.fillRect(R(cx), cy, 6 + i % 5, 1); } b.globalAlpha = 1; }
    // drifting motes (they STOP when the sea goes empty: o.freezeAt)
    var tt = o.freezeAt != null ? Math.min(u, o.freezeAt) : u; b.fillStyle = P.mote;
    for (i = 0; i < MOTE.length; i++) { var m = MOTE[i], mx = ((m.x + m.vx * tt / 1000) % AW + AW) % AW, my = ((m.y + m.vy * tt / 1000 - 50) % 310 + 310) % 310 + 50; b.globalAlpha = m.c ? .45 : .25; b.fillRect(R(mx), R(my), 1, 1); }
    b.globalAlpha = 1;
  }
  function fish(kind, fry, frame, x, y, flip) { cell(b, IM.shoal_fish, (fry ? 2 : 0) + (frame & 1), kind, 12, 12, x, y, flip); }

  /* =========================================================== A  LOOK-AHEAD (end of a boss fight) */
  var GULLS = [{ x: 44, y: 46, d: 0 }, { x: 82, y: 46, d: 110 }, { x: 132, y: 46, d: 60 }, { x: 352, y: 68, d: 150 }, { x: 392, y: 68, d: 240 }, { x: 534, y: 72, d: 300 }];
  function sceneA(S, u) {
    var hp = u < 1200 ? .18 : u < 2400 ? .12 : u < 3400 ? .06 : u < 3600 ? .03 : 0;
    var hit = (u > 1200 && u < 1260) || (u > 2400 && u < 2460) || (u > 3400 && u < 3460) || (u > 3600 && u < 3700);
    var dark = 0, darkW = u < 1450 ? 0 : u < 1550 ? 90 : u < 1650 ? 190 : u < 1750 ? 300 : AW;   // the sea darkens ONE step, rolling in from the far left like a cloud's shadow
    deck(S, {
      dx: hit ? (u % 40 < 20 ? 1 : -1) : 0, seaDark: dark, shimmer: u, shimCol: u >= 1450 ? '#8a5a62' : null,
      sea: function () {
        if (darkW) { rect(b, 0, SEA_Y0, darkW, SEA_Y1 - SEA_Y0, '#2c1a3a'); if (darkW < AW) shimmer(u, '#8a5a62'); }
        // the arm tip far out: rises, curls, slides left with a V wake, sinks, rings
        var ax = 176 - 46 * eio(seg(u, 2700, 3500)), ay = 174, f = -1;
        if (u >= 1950 && u < 2080) f = 0; else if (u >= 2080 && u < 2220) f = 1; else if (u >= 2220 && u < 2500) f = 2; else if (u >= 2500 && u < 2800) f = 3; else if (u >= 2800 && u < 3350) f = 4; else if (u >= 3350 && u < 3520) f = 5; else if (u >= 3520 && u < 3650) f = 6;
        if (f >= 0) b.drawImage(IM.armtip2, f * 22, 0, 22, 30, R(ax - 11), ay - 27, 22, 30);
        if (u >= 2900 && u < 4300) {   // the wake: two foam lines opening behind it
          var wk = seg(u, 2900, 3500), fade = 1 - seg(u, 3500, 4300); b.fillStyle = '#c8b8d0';
          for (var i = 1; i < 26; i++) { if ((i + (u / 60 | 0)) % 3 === 0) continue; var wx = ax + 8 + i * 2.4 * wk; if (wx > 270) continue; b.globalAlpha = .8 * fade * (1 - i / 26); b.fillRect(R(wx), ay - R(i * .3), 2, 1); b.fillRect(R(wx), ay + 2 + R(i * .3), 2, 1); }
          b.globalAlpha = 1;
        }
        if (u >= 3600 && u < 4600) {   // rings where it went down
          var rk = seg(u, 3600, 4600), rw = R(6 + 30 * eo(rk)); b.fillStyle = '#c8b8d0'; b.globalAlpha = .6 * (1 - rk);
          for (var x = -rw; x <= rw; x += 2) b.fillRect(R(130 + x), ay + 1 + (Math.abs(x) > rw - 3 ? 0 : 1), 1, 1);
          b.globalAlpha = 1;
        }
      },
      front: function () {
        // gulls: perched, a still beat with heads up (the animal feels it first), then they BOLT up and away to the left
        for (var i = 0; i < GULLS.length; i++) {
          var g = GULLS[i], go = 980 + g.d, x = g.x, y = g.y - 5, f = 0;
          if (u > 720 + g.d * .3) f = 1;
          if (u > go) { var k = (u - go) / 1000; x = g.x - 230 * k * k - 50 * k; y = g.y - 5 - 110 * k - 40 * k * k + 3 * Math.sin(k * 30); f = 2 + ((u / 70 | 0) % 2);
            for (var fe = 0; fe < 2; fe++) { var fa = u - go - fe * 140; if (fa < 0 || fa > 1500) continue; b.fillStyle = '#d8d4cc'; b.globalAlpha = 1 - fa / 1500; b.fillRect(R(g.x + fe * 4 - 2 + 3 * Math.sin(fa / 180 + fe)), R(g.y - 3 + fa * .022), 1, 1); b.globalAlpha = 1; } }
          if (y < -12) continue;
          cell(b, IM.gull2, f, 0, 15, 11, x, y, false);
        }
      }
    });
    // the boss's bar, draining (the fight is ending)
    rect(b, 220, 14, 200, 6, '#0a0614'); rect(b, 221, 15, 198, 4, '#2a1820'); rect(b, 221, 15, R(198 * hp), 4, hit ? '#ffe0a0' : '#e0503c');
    if (u >= 3750) { var k2 = seg(u, 3750, 3950); S.text(b, 'BOSS DEFEATED', AW / 2, R(40 - 8 * (1 - eo(k2))), 22, '#e8dcc8', '#0a0614'); }
  }

  /* =========================================================== B  THE GOLD SHOAL -> LEGENDARY */
  function goldFlyer(i, u) {   // position of flying fish i at time u, or null
    var F = FLY[i], k = (u - F.s) / F.d; if (k < 0 || k > 1) return null;
    var x = -30 + k * 700, base = F.y0 + (F.y1 - F.y0) * k, y = base - F.arc * Math.sin(Math.PI * Math.min(1, k * 1.15));
    return { x: x, y: y, k: k };
  }
  function sceneB(S, u) {
    var strain = u >= 4700 && u < 5400, hitAt = 5400, after = u >= hitAt;
    var tintA = steps(seg(u, 1500, 1900), 3) * .08 * (1 - steps(seg(u, 3600, 4100), 3));
    var shake = strain ? strainDx(u) : 0;
    if (after && u < hitAt + 66) {   // two-tone impact frames (2 frames): gold field, black chest
      rect(b, 0, 0, AW, AH, '#ffd23c'); chest(S, 5, { sil: '#140a00' }); return;
    }
    deck(S, {
      tint: tintA ? ['#ffd23c', tintA] : null, shimmer: u, shimCol: after ? '#ffd27a' : null,
      sea: function () {
        // the far row: gold fry stream left->right in the sea band; some leap; they dive behind the other ship
        b.save(); b.beginPath(); b.rect(0, SEA_Y0, AW, SEA_Y1 - SEA_Y0); b.clip();
        if (!PREMIUM) for (var i = 0; i < FRY.length; i++) {
          var F = FRY[i], x = -10 + (u - F.s) * F.v / 1000; if (x < -10 || x > 300) continue;
          fish(1, !F.big, (u / 90 + i) | 0, x, F.y, false);
        }
        // the water boils: gold glints sit on the surface while the shoal passes
        if (u > 800 && u < 3600) for (i = 0; i < 16; i++) { var gx = (i * 37 + (u / 8 | 0)) % 280, gf = ((u / 80 | 0) + i) % 4; cell(b, IM.shoal_sparkle, gf, 0, 7, 7, gx, SEA_Y0 + 3 + (i * 13) % 40, false); }
        b.restore();
        if (!PREMIUM) for (i = 0; i < FRY.length; i++) {   // leapers break the horizon
          F = FRY[i]; if (!F.leap) continue; x = -10 + (u - F.s) * F.v / 1000; if (x < 0 || x > 268) continue;
          var lk = ((x / 70) % 1), ly = SEA_Y0 + 4 - F.lh * Math.sin(Math.PI * lk);
          cell(b, IM.shoal_fish, 4 + (lk < .35 ? 0 : lk < .65 ? 1 : 2), 1, 12, 12, x, ly, false);
        }
        // the first tell: ONE glint far out on the horizon, before anything else
        if (u >= 650 && u < 1250) { var sf = [0, 1, 2, 3, 3, 2, 1, 0][Math.min(7, ((u - 650) / 75) | 0)]; cell(b, IM.shoal_sparkle, sf, 0, 7, 7, 34, SEA_Y0 + 2, false); }
      },
      front: function () {
        chest(S, after ? 5 : 4, { glow: 1, dx: shake, dy: !strain && !after && (u / 500 | 0) % 2 ? -1 : 0 });
        if (PREMIUM) { premiumWhales(S, u); return; }
        // fish shadows race over the planks (drawn before the fish)
        for (var i = 0; i < FLY.length; i++) { var p = goldFlyer(i, u); if (!p || p.x < -10 || p.x > AW + 10) continue; var sy = 300 + R((p.y - 120) * .25); if (sy > 226) { b.globalAlpha = .32; b.fillStyle = '#2a160c'; b.fillRect(R(p.x - 6), sy, 12, 1); b.fillRect(R(p.x - 4), sy + 1, 8, 1); b.globalAlpha = 1; } }
        // the flying shoal: glints trail behind each fish and drift down
        for (i = 0; i < FLY.length; i++) {
          var F = FLY[i];
          for (var s = 0; s < 8; s++) { var ts = F.s + 160 + s * 200, age = u - ts; if (age < 0 || age > 520) continue; var q = goldFlyer(i, ts); if (!q) continue; cell(b, IM.shoal_sparkle, [3, 2, 1, 1, 0][Math.min(4, age / 110 | 0)], 0, 7, 7, q.x - 12, q.y + 2 + age * .02, false); }
          p = goldFlyer(i, u); if (!p) continue;
          var wf = p.k > .32 && p.k < .62 ? 1 : [0, 1, 2, 1][((u / 75) + F.ph | 0) % 4];   // glide near the apex, beat on the climb and the dive
          cell(b, IM.flyfish, wf, 0, 26, 14, p.x, p.y, false);
        }
      }
    });
    if (after) {
      var k = (u - hitAt) / 1000; motes(u, '#ffd23c', 26);
      word(S, 'LEGENDARY', '#ffd23c', 70, k * 2.2);
    }
  }
  function premiumWhales(S, u) {   // ?premium=whale : three gold whales breach across the frame (cosmetic only, same honesty)
    for (var i = 0; i < WHALES.length; i++) {
      var W = WHALES[i], k = (u - W.s) / W.d; if (k < 0 || k > 1) continue;
      var x = -50 + k * 740, y = W.y0 - W.arc * Math.sin(Math.PI * k);
      var f = k < .3 ? 0 : k < .55 ? 2 : 1;
      var sy = 318; b.globalAlpha = .2; b.fillStyle = '#2a160c'; b.fillRect(R(x - 36), sy, 72, 2); b.globalAlpha = 1;
      cell(b, IM.shoal_whale, f, 1, 88, 44, x, y, false);
      for (var s = 0; s < 6; s++) { var ts = W.s + 200 + s * 300, age = u - ts; if (age < 0 || age > 600) continue; var kk = (ts - W.s) / W.d; cell(b, IM.shoal_sparkle, [3, 2, 1, 0][Math.min(3, age / 150 | 0)], 0, 7, 7, -50 + kk * 740 - 40, W.y0 - W.arc * Math.sin(Math.PI * kk) + 10 + age * .03, false); }
    }
  }

  /* =========================================================== C  THE RED SHOAL AND THE SHADOW -> MYTHICAL */
  var C_CUT1 = 1300, C_CUT2 = 6900, C_HIT = 8300;
  function shadowX(v) { return 640 - 220 * (v - 1200) / 1000; }   // the sprite's left edge; 440 screen px/s, and still it takes 4 s to pass: slow = huge
  function sceneC(S, u) {
    if (u < C_CUT1) {   // the deck at LEGENDARY; then the gold DRAINS in three hard steps (a cloud over the sun)
      var drain = u < 600 ? 0 : u < 700 ? 1 : u < 800 ? 2 : 3;
      deck(S, {
        tint: drain === 0 ? ['#ffd23c', .08] : ['#1c2238', [0, .12, .2, .28][drain]], seaDark: drain * .12, shimmer: u + 7000, shimCol: drain === 0 ? '#ffd27a' : '#8a6a7a',
        front: function () { chest(S, 5, { glow: drain === 0 ? 1 : .8 }); if (drain === 0) motes(u + 2000, '#ffd23c', 26); }
      });
      return;
    }
    if (u < C_CUT2) {   // ---- UNDER THE HULL
      var v = u - C_CUT1;
      water(S, v, 'dusk');
      // the eclipse: while its body is under the hull, the whole sea darkens one step
      if (v >= 3300 && v < 5000) rect(b, 0, 48, AW, AH - 48, '#05020a', .22);
      // the shadow (drawn first: it is deep)
      if (v >= 1200) {
        var sx = shadowX(v), sf = (v / 160 | 0) % 4, sy = 150;
        b.drawImage(IM.shadow_big, sf * 840, 0, 840, 192, R(sx), sy, 840, 192);
        // its eye looks UP at the ship as it passes under the keel (a hard red flare, 6 frames, then a long ember)
        var ex = sx + 340, ey = sy + 81, ek = v - 3900;
        if (ek >= 0 && ek < 1300) {
          // the eye OPENS: a slit widens to an almond, flares once, then stays a hot ember while it passes
          var op = ek < 100 ? 1 : ek < 200 ? 2 : 3, ew = [3, 8, 13, 12][op], eh = [1, 2, 4, 4][op];
          if (op === 3) { ell(b, ex + 1, ey + 1, 26, 10, '#ff2e63', .10); ell(b, ex + 1, ey + 1, 18, 7, '#ff2e63', .12); }
          ell(b, ex + 1, ey + 1, ew, eh, '#3a0614', 1); ell(b, ex + 1, ey + 1, ew - 1, Math.max(1, eh - 1), '#ff2e63', 1); rect(b, ex, ey - eh + 1, 2, eh * 2, '#12020a');
          if (ek >= 200 && ek < 400) { var fr = [2, 3, 3, 3, 2, 1][((ek - 200) / 34) | 0]; cell(b, IM.shoal_sparkle, fr, 1, 7, 7, ex + 1, ey - 4, false); b.fillStyle = '#ff2e63'; b.globalAlpha = .7; b.fillRect(R(ex - 16), R(ey + 1), 34, 1); b.globalAlpha = 1; }
          for (var bi = 0; bi < 6; bi++) { var ba = ek - bi * 120; if (ba < 0) continue; b.fillStyle = '#c8a0c8'; b.globalAlpha = .5; b.fillRect(R(ex + (bi % 3) * 3 - 3 + Math.sin(ba / 90) * 1.5), R(ey - 6 - ba * .06), 1, 1); b.globalAlpha = 1; }
        }
      }
      // the red shoal: a ribbon from the left, then a tight ball (fear), pressed UP toward the hull when the shadow passes
      var head = -20 + 300 * (v - 250) / 1000, ball = eio(seg(v, 1700, 2300)), press = eio(seg(v, 3000, 3700)) * (1 - eio(seg(v, 5000, 5600)));
      var bcx = 372, bcy = 150 - 22 * press;
      for (var i = 0; i < REDS.length; i++) {
        var F = REDS[i], rx = head - F.off, ry = 170 + 16 * Math.sin(rx / 50 + v / 600) + F.dy;
        if (rx < -14 && ball < .01) continue;
        var ang = F.oa + v / (380 + F.orb * 6), rad = F.orb * (1 - .35 * press), ox = bcx + Math.cos(ang) * rad * 1.5, oy = bcy + Math.sin(ang) * rad * .7;
        var x = rx + (ox - rx) * ball, y = ry + (oy - ry) * ball, flip = ball > .5 && Math.sin(ang) < 0;
        fish(2, F.fry, (v / (ball > .5 ? 60 : 95) + i) | 0, x, y, flip);
      }
      for (i = 0; i < 7; i++) { var ea = (v + i * 230) % 1600; if (v < 600) break; cell(b, IM.shoal_sparkle, [0, 1, 2, 1, 0][Math.min(4, ea / 120 | 0)], 1, 7, 7, (ball > .5 ? bcx - 50 + i * 16 : head - 40 - i * 40), (ball > .5 ? bcy - 20 + (i * 11) % 40 : 160 + (i * 9) % 30), false); }
      return;
    }
    // ---- back on deck: something passed UNDER the ship (the deck heaves), then the step
    var w = u - C_CUT2, heave = w < 100 ? -1 : w < 200 ? -3 : w < 320 ? -4 : w < 440 ? -2 : w < 560 ? 1 : w < 680 ? 2 : w < 800 ? 0 : 0;
    var strain = u >= C_HIT - 700 && u < C_HIT, after = u >= C_HIT;
    if (after && u < C_HIT + 100) {   // two-tone impact: red field, black chest; then black field, red chest
      if (u < C_HIT + 66) { rect(b, 0, 0, AW, AH, '#ff2e63'); chest(S, 6, { sil: '#12020a' }); }
      else { rect(b, 0, 0, AW, AH, '#12020a'); chest(S, 6, { sil: '#ff2e63' }); }
      return;
    }
    deck(S, {
      dy: heave, tint: after ? ['#3a0012', .38] : ['#1c2238', .28], seaDark: .36, shimmer: u, shimCol: after ? '#c8506a' : '#6a5a72',
      sea: function () {   // the swell it left: a long dark bulge with foam lines running left along the horizon
        if (w < 1400) { var k = seg(w, 0, 1400), bx = 300 - 340 * k; b.fillStyle = '#0e0614'; b.globalAlpha = .55 * (1 - k); b.fillRect(R(bx), SEA_Y0 + 1, 90, 3); b.fillRect(R(bx + 10), SEA_Y0 + 4, 70, 2); b.fillStyle = '#b8a8c8'; b.fillRect(R(bx - 2), SEA_Y0, 50, 1); b.globalAlpha = 1; }
      },
      front: function () {
        chest(S, after ? 6 : 5, { glow: after ? 1 : .8, dx: strain ? strainDx(u) : 0, dy: w > 200 && w < 420 ? -3 : 0 });
        if (after) { rain(S, u - C_HIT, null, '#ff8fa8', .5); motes(u, '#ff2e63', 18); }
      }
    });
    if (after) word(S, 'MYTHICAL', '#ff2e63', 70, (u - C_HIT) / 1000 * 2.2, true);
  }
  function rain(S, u, freezeAt, col, a) {
    var tt = freezeAt != null ? Math.min(u, freezeAt) : u; b.fillStyle = col; b.globalAlpha = a;
    for (var i = 0; i < RAIN.length; i++) { var d = RAIN[i], y = (d.y + d.v * tt / 1000) % (AH + 20) - 10, x = d.x - (y - d.y) * .3; x = ((x % (AW + 120)) + AW + 120) % (AW + 120) - 60; for (var j = 0; j < d.l; j++) b.fillRect(R(x - j * .3), R(y - j), 1, 1); }
    b.globalAlpha = 1;
  }

  /* =========================================================== D  THE FISH FLEE, THE SEA EMPTIES -> (the bars shut: hand-off to THE BREAK) */
  var D_CUT1 = 1200, D_CUT2 = 4300, D_BARS = 5300;
  function sceneD(S, u) {
    if (u < D_CUT1) {   // the deck at MYTHICAL: red night, rain, the chest's pulse racing
      deck(S, { tint: ['#3a0012', .38], seaDark: .36, shimmer: u + 3000, shimCol: '#c8506a', front: function () { motes(u + 3000, '#ff2e63', 18); chest(S, 6, { glow: (u / 125 | 0) % 2 ? 1 : .9 }); rain(S, u + 3000, null, '#ff8fa8', .5); } });
      return;
    }
    if (u < D_CUT2) {
      var v = u - D_CUT1, FREEZE = 900, FLEE = 1150, still = steps(seg(v, 2050, 2450), 4);
      var pal = v < 2000 ? 'red' : 'grey';
      water(S, v, pal, { still: still, freezeAt: v > 2050 ? 2050 : null });
      // the shadow: present, drifting deep; it freezes with the rest, then it too DIVES away
      var sx = 300 - 30 * Math.min(v, FREEZE) / 1000, sy = 176;
      if (v > FLEE + 80) { var dk = (v - FLEE - 80) / 700; sx -= 380 * dk * dk; sy += 260 * dk * dk; }
      if (sy < AH) b.drawImage(IM.shadow_big, ((Math.min(v, FREEZE) / 160 | 0) % 4) * 840, 0, 840, 192, R(sx), R(sy), 840, 192);
      // all the life: milling, then a dead stop, then every fish turns LEFT and bolts (a wave of panic from the right)
      for (var i = 0; i < LIFE.length; i++) {
        var L = LIFE[i], tm = Math.min(v, FREEZE), x = L.x + L.dir * 14 * Math.sin(tm / 700 + L.ph), y = L.y + 4 * Math.sin(tm / 500 + L.ph * 2), flip = L.dir < 0 ? Math.cos(tm / 700 + L.ph) > 0 : Math.cos(tm / 700 + L.ph) < 0;
        var go = FLEE + (AW - x) * .35 + L.lag * .3, frame = v < FREEZE ? (v / 110 + i) | 0 : 0;
        if (v > go) { var fk = (v - go) / 1000; x -= 120 * fk + 820 * fk * fk; y += (L.y < 160 ? -1 : 1) * 30 * fk; flip = true; frame = (v / 45 + i) | 0; if (x < -20) continue;
          b.globalAlpha = .35; b.fillStyle = ['#8cc4d8', '#ffd23c', '#d8385a'][L.kind]; b.fillRect(R(x + 6), R(y), R(10 + 30 * Math.min(1, fk * 3)), 1); b.globalAlpha = 1; }
        else if (v > FREEZE && v < go) { flip = true; }   // the turn, held still for a breath
        fish(L.kind, L.fry, frame, x, y, flip);
      }
      return;
    }
    // ---- back on deck: everything has stopped. the rain HANGS. the sea is a flat dark mirror. then the bars shut.
    var w = u - D_CUT2, STOP = 420, stopped = w >= STOP;
    deck(S, stopped
      ? { tint: ['#141218', w < STOP + 60 ? .3 : .5], seaFlat: '#1a1620', front: function () { chest(S, 6, { glow: .9 }); rain(S, 6000 + STOP, 6000 + STOP, '#b4aec0', .6); } }
      : { tint: ['#3a0012', .38], seaDark: .36, shimmer: u + 3000, shimCol: '#c8506a', front: function () { motes(u + 3000, '#ff2e63', 18); chest(S, 6, { glow: (w / 125 | 0) % 2 ? 1 : .9 }); rain(S, 6000 + w, null, '#ff8fa8', .5); } });
    if (u >= D_BARS) { var bk = seg(u, D_BARS, D_BARS + 140); S._lb = bk; }
  }

  /* =========================================================== the film */
  function go() {
    var S = window.STAGE; build();
    BUF = document.createElement('canvas'); BUF.width = AW; BUF.height = AH; b = BUF.getContext('2d'); b.imageSmoothingEnabled = false;
    window.PIECE = {
      dur: DUR,
      draw: function (c, t, S) {
        b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.clearRect(0, 0, AW, AH); S._lb = 0;
        var black = (t >= B0 - 200 && t < B0) || (t >= C0 - 200 && t < C0);
        if (!black) {
          if (t < B0) sceneA(S, t - A0); else if (t < C0) sceneB(S, t - B0); else if (t < D0) sceneC(S, t - C0); else sceneD(S, t - D0);
        } else rect(b, 0, 0, AW, AH, '#000');
        c.imageSmoothingEnabled = false; c.drawImage(BUF, 0, 0, AW * 2, AH * 2);
        if (S._lb) S.letterbox(c, S._lb);
      }
    };
  }
})();
