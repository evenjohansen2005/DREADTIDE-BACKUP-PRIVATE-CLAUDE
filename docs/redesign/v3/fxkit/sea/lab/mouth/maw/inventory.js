/* THE BAG: the inventory of caught fish, and THE CAT that eats what is sold
   (owner, 2026-12-14: "if you sell we animate the cat to have like a big mouth and scary teeth and tongue, the fish gets like thrown into the cats mouth,
   and then the cat turns normal again").
   One file, no dependencies: window.INVENTORY = { open(host, api), close() }. Every selector starts with .iv- ; the frames and the cat are made here.
   The api is described at INVENTORY.open at the bottom. The designs it was picked from: lab/inventory/ (variants.png, NOTES.md).
   The whole show is a function of ONE clock (the time since SELL was tapped), so it can be frozen and stepped (INVENTORY.test.seek) and baked to
   picture frames for Roblox: the cat = a flipbook of drawCat(pose), fish and coins = ImageLabels moved along a curve, the dim and the film bars = Frames. */
(function () {
  'use strict';

  // ===================== KNOBS (stand-ins, tune freely) =====================
  var KNOB = {
    streamMs: 2500,        // SELL ALL: the longest the stream of fish may take, however many fish
    maxThrown: 30,         // at most this many fish are drawn flying (the rest are counted by the "x N" at the mouth)
    guardTier: 4,          // SELL ALL asks "sure?" once when it would also sell a fish of this rarity or better, or any fish with a finish
    bigCount: [5, 20],     // a sale of this many fish is a "big" / "huge" show ...
    bigTier: [3, 5],       // ... and so is a sale that holds a fish of this rarity
    fat: 5                 // how many art pixels the belly keeps after a meal (it goes down again in a few seconds)
  };
  // ===========================================================================

  var api, host, root, sheet, fx, fxx, raf = 0, styled = false, frC = {}, sprC = {}, kindBy = {}, sel = {}, gone = {}, cards = {}, sortKey = 'new';
  var show = null, frozen = null, guard = 0, guardT = 0, shown = 0, earned = 0, fatT = -1e9, fatN = 0, look = null, lookT = 0, mood = null, moodT = 0, opened = 0, parts = [], pops = [], bump = -1e9;
  var K4 = 4, CW = 200, CH = 160, BX = 70, GY = 154;            // the cat's art canvas: 4 screen pixels to the art pixel; BX = the middle of its seat, GY = the ground
  var LAY = { cat: [24, 94, 372, 420], sort: [412, 94, 804], grid: [412, 148, 804, 518], cols: 4, sell: [24, 522, 372, 68], all: [24, 598, 372, 68], plate: [470, 18], seat: 168, floor: 56 };

  function now() { return frozen != null ? frozen : performance.now(); }
  function el(cls, css, html) { var d = document.createElement('div'); if (cls) d.className = cls; if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  function snd(n, v, p) { try { if (api && api.snd) api.snd(n, v === undefined ? 1 : v, p === undefined ? 1 : p); } catch (e) { } }
  function fmt(n) { try { return api.fmt ? String(api.fmt(n)) : String(Math.round(n)); } catch (e) { return String(Math.round(n)); } }
  function kg(b) { b = +b || 0; return (b >= 100 ? Math.round(b) : b.toFixed(1)) + ' kg'; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function ease(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function back(u) { u = clamp(u, 0, 1); var c = 2.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }       /* overshoots 1, then settles */
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function tierOf(k) { return k && typeof k.tier === 'number' ? k.tier : -1; }
  function tierOb(k) { var t = tierOf(k); return (t >= 0 && api.TIER[t]) || { n: 'JUNK', c: '#8E9DC4' }; }
  function bag() { return (api.bag || []).filter(function (it) { return it && !gone[it.uid] && kindBy[it.id]; }); }
  function wallet() { return typeof api.wallet === 'function' ? +api.wallet() : typeof api.wallet === 'number' ? api.wallet : null; }

  // ---------- a tiny pixel rasteriser: shapes with hard edges on an art-pixel grid, then a dark outline round each part
  var COL = { K: '#0A1226', O: '#E8862A', D: '#B85F18', W: '#FFF3E0', G: '#7CF29A', P: '#FF8FA0', R: '#F0405A', r: '#A8182E', M: '#5A0A1C', m: '#1E0410', T: '#FFFFFF', t: '#B9C6E0', b: '#5F7FC4', o: '#FBAA4E', p: '#D4587A', q: '#86122C', n: '#3A0716', Y: '#FFE27A', E: '#FF3A4A', B: '#8FE0FF' };
  var IDX = {}, RGB = [[0, 0, 0]]; Object.keys(COL).forEach(function (k, i) { IDX[k] = i + 1; var h = COL[k]; RGB.push([parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]); });
  function B(w, h) { return { w: w, h: h, d: new Uint8Array(w * h) }; }
  function px(b, x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < b.w && y < b.h) b.d[y * b.w + x] = IDX[c] || 0; }
  function rect(b, x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) px(b, x + i, y + j, c); }
  function ell(b, cx, cy, rx, ry, c) { if (rx <= 0 || ry <= 0) return; for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) { var dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1) px(b, x, y, c); } }
  function poly(b, p, c) { var y0 = 1e9, y1 = -1e9, i; for (i = 0; i < p.length; i++) { y0 = Math.min(y0, p[i][1]); y1 = Math.max(y1, p[i][1]); } for (var y = Math.floor(y0); y <= y1; y++) { var Y = y + .5, xs = []; for (i = 0; i < p.length; i++) { var a = p[i], q = p[(i + 1) % p.length]; if ((a[1] <= Y && q[1] > Y) || (q[1] <= Y && a[1] > Y)) xs.push(a[0] + (Y - a[1]) / (q[1] - a[1]) * (q[0] - a[0])); } xs.sort(function (a, b) { return a - b; }); for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) px(b, x, y, c); } }
  function line(b, x0, y0, x1, y1, c, th) { var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1; for (var i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (!th || th === 1) px(b, x, y, c); else ell(b, x + .5, y + .5, th / 2, th / 2, c); } }
  function curve(b, p, c, th) { for (var i = 0; i + 1 < p.length; i++) line(b, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, th); }
  function outline(b) { var s = b.d.slice(), w = b.w, h = b.h, k = IDX.K; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (!s[y * w + x] && ((x > 0 && s[y * w + x - 1]) || (x < w - 1 && s[y * w + x + 1]) || (y > 0 && s[(y - 1) * w + x]) || (y < h - 1 && s[(y + 1) * w + x]))) b.d[y * w + x] = k; }
  function part(b, fn, after) { var L = B(b.w, b.h); fn(L); outline(L); if (after) after(L); for (var i = 0; i < L.d.length; i++) if (L.d[i]) b.d[i] = L.d[i]; }
  /* the maw: its outline is two curves between the mouth corners (an upper lip and a lower lip), so everything in it (lips, gums, teeth, throat) follows one shape G.
     G = { cx, cy: the corner line, rx, uh / lh: how far the upper / lower lip is from that line, g: how far the corners are pulled up (the grin), eu / el: 1 = pointed corners ... .4 = boxy, cusp: the cat's split upper lip } */
  function mawY(G, x, gr, low) { var u = (x + .5 - G.cx) / (G.rx + gr); if (u <= -1 || u >= 1) return null; var q = 1 - u * u, h = (low ? G.lh : G.uh) + gr; if (h < 0) h = 0; return low ? G.cy + h * Math.pow(q, G.el) - G.g * u * u : G.cy - h * Math.pow(q, G.eu) - G.g * u * u + G.cusp * Math.max(0, 1 - Math.abs(u) / .22); }
  function mawCols(G, gr) { var x0 = Math.floor(G.cx - G.rx - gr), x1 = Math.ceil(G.cx + G.rx + gr), t = [], b = [], x, a, c; for (x = x0; x <= x1; x++) { a = mawY(G, x, gr, 0); c = mawY(G, x, gr, 1); if (a == null || c - a < .5) { t.push(0); b.push(0); } else { t.push(Math.round(a)); b.push(Math.round(c)); } } return { x0: x0, t: t, b: b }; }
  function mawFill(L, C, c) { for (var i = 0; i < C.t.length; i++) for (var y = C.t[i]; y < C.b[i]; y++) px(L, C.x0 + i, y, c); }
  function mawBand(L, C0, C1, c, c2) { var d = C1.x0 - C0.x0, i, j, y, e; for (i = 0; i < C0.t.length; i++) { j = i - d; e = j < 0 || j >= C1.t.length || C1.b[j] <= C1.t[j]; for (y = C0.t[i]; y < C0.b[i]; y++) if (e || y < C1.t[j] || y >= C1.b[j]) px(L, C0.x0 + i, y, c2 && !e && (y === C1.t[j] - 1 || y === C1.b[j]) ? c2 : c); } }
  function cres(b, cx, cy, rx, ry, dx, dy, c) { var k = IDX[c], y0 = Math.max(0, Math.floor(dy < 0 ? cy : cy - ry)), y1 = Math.min(b.h - 1, Math.floor(dy > 0 ? cy + ry * .7 : cy + ry)), x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(b.w - 1, Math.floor(cx + rx)), x, y, ax, ay, ay2, bx;      /* the rim of an ellipse that the same ellipse moved by dx, dy does not cover: a light (dy > 0) or a shade (dy < 0) */
    for (y = y0; y <= y1; y++) { ay = (y + .5 - cy) / ry; ay2 = ay - dy / ry; ay *= ay; ay2 *= ay2; for (x = x0; x <= x1; x++) { ax = (x + .5 - cx) / rx; if (ax * ax + ay > 1) continue; bx = ax - dx / rx; if (bx * bx + ay2 > 1) b.d[y * b.w + x] = k; } } }
  function arc(b, cx, cy, rx, ry, a0, a1, c) { var n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; px(b, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); } }
  function fang(L, G, gw, xa, xb, u, len, low, over) {                      /* one tooth from xa to xb on the gum; its tip leans to the middle of the mouth; white with a shade on the right. over = how far a fang may pass the other gum */
    var xc = G.cx + u * G.rx, gr = -(gw - 1), ya = mawY(G, xa, gr, low), yb = mawY(G, xb, gr, low), yo = mawY(G, xc, -gw, !low), ym = mawY(G, xc, -gw, low); if (ya == null || yb == null || yo == null) return;
    var l = Math.min(len, Math.abs(yo - ym) - 1 + over), d = low ? -1 : 1, tx = xc - u * Math.min(l, 17) * .2, ty = (ya + yb) / 2 + d * l; if (l < 1) return;
    poly(L, [[xa, ya - d], [xb, yb - d], [xb, yb], [tx, ty], [xa, ya]], 'T'); if (xb - xa >= 4) poly(L, [[lerp(xa, xb, .64), lerp(ya, yb, .64) + d], [xb, yb], [tx + .5, ty]], 't');
  }
  function paint(b, c) { var x = c.getContext('2d'), im = x.createImageData(b.w, b.h), d = im.data, i; for (i = 0; i < b.d.length; i++) if (b.d[i]) { var q = RGB[b.d[i]]; d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c; }
  function cnv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------- THE CAT. One function draws every frame of it from a pose:
     m      0 = the cute cat, 1 = the monster (the head swells, the mouth becomes the whole face); above 1 = even bigger
     open   how far the monster's jaws are open (1 wide, 0 shut)          ch     1 = the CHOMP (a wide grin of locked teeth, mad white eyes)
     tongue 0..1 the tongue rolled out over the chest, tw = its swing     rage   red eyes
     look [x, y] where the pupils point (-1..1)   pup 1 = huge round pupils   blink, happy (eyes shut in a smile)   wide (surprised)
     mo 0..1 the cute cat's small mouth open (hungry, the burp)   lick 0..1 the tongue going round the lips   drool 0..1   cheek 1 = cheeks full
     sq squash (+ flatter, - taller)   fat = belly, in art pixels   wag = tail   ear = an ear twitch   sad
     It returns two layers (back, front: the fish goes between them, behind the teeth) and where the throat is. */
  /* the set of teeth, the same in every frame: [where along the jaw (0 = the middle, 1 = the corner), width, length in art pixels, 1 = a fang]; each is mirrored.
     The lower ones sit in the gaps of the upper ones, so the jaws lock when they shut: TEETH.up / .lo then hold every tooth with the two neighbours it closes between. */
  var TEETH = (function (up, lo) { function all(l) { var o = []; l.forEach(function (t) { if (t[0]) o.push({ u: -t[0], w: t[1], len: t[2], f: t[3] }); o.push({ u: t[0], w: t[1], len: t[2], f: t[3] }); }); return o.sort(function (a, b) { return a.u - b.u; }); }
    function fit(l, o) { l.forEach(function (t) { t.a = -.97; t.b = .97; o.forEach(function (q) { if (q.u < t.u && q.u > t.a) t.a = q.u; if (q.u > t.u && q.u < t.b) t.b = q.u; }); }); } var U = all(up), L = all(lo); fit(U, L); fit(L, U); return { up: U, lo: L }; })(
    [[.075, .13, 7], [.225, .13, 7], [.47, .21, 17, 1], [.67, .15, 8], [.83, .12, 5]], [[0, .13, 6], [.15, .13, 6], [.36, .2, 14, 1], [.58, .15, 8], [.76, .12, 5]]);
  function drawCat(p) {
    var b = B(CW, CH), f = B(CW, CH), bx = BX, gy = GY, s = p.m || 0, s1 = Math.min(s, 1), ch = p.ch || 0, op = ch ? 0 : p.open === undefined ? 1 : p.open, oc = clamp(op, 0, 1), sq = p.sq || 0, fat = p.fat || 0, wag = p.wag || 0, lk = p.look || [0, 0];
    // the tail, the body, the paws
    part(b, function (L) { curve(L, [[bx - 14, gy - 5], [bx - 27, gy - 5], [bx - 34, gy - 13], [bx - 33 + wag, gy - 25], [bx - 27 + wag * 1.6, gy - 32]], 'O', 6); curve(L, [[bx - 32 + wag, gy - 27], [bx - 27 + wag * 1.6, gy - 32]], 'D', 6); });
    part(b, function (L) { ell(L, bx, gy - 20, 19 + fat, 21 + fat * .3, 'O'); ell(L, bx - 9 - fat * .5, gy - 10, 12, 10, 'O'); ell(L, bx + 8 + fat * .4, gy - 17, 10 + fat * .8, 15 + fat * .2, 'W'); rect(L, bx - 17 - fat, gy - 30, 5, 2, 'D'); rect(L, bx - 19 - fat, gy - 24, 6, 2, 'D'); rect(L, bx - 19 - fat, gy - 18, 5, 2, 'D'); curve(L, [[bx - 1 - fat * .5, gy - 14], [bx + 1 - fat * .5, gy - 7], [bx - 3 - fat * .5, gy - 2]], 'D', 1); });
    part(b, function (L) { ell(L, bx + 4, gy - 3, 6, 4, 'W'); ell(L, bx + 17 + fat * .4, gy - 3, 6, 4, 'W'); });
    // the head: shut jaws make it lower, the jaw dropping lifts the skull
    var rx = 25 + 26 * s + sq * 3 + (p.cheek || 0) * 4 + 4 * ch * s1, ry = 20 + 25 * s - sq * 3 - (6 * (1 - oc) + 3 * ch) * s1, hx = bx + 8 + 4 * s1 + (p.hx || 0), hy = gy - 32 + 30 * s1 - ry + (p.hy || 0);
    var es = 1 + .3 * s1, sp = 6 * s1 + 6 * ch, ey0 = hy - (ry - 20) * .55 + 3 * ch, big = s > .12, G = null, gw = 1, mrx = 3, C0, C1, thr = [hx + 6.5, hy + 11], tg = p.tongue || 0, tng = null;
    if (big) {
      mrx = lerp(3, 40, s) * (1 + .2 * ch);
      G = { cx: hx + lerp(6, 2, s1), cy: hy + lerp(11, lerp(8, 0, oc), s1), rx: mrx, uh: (lerp(7, 20, op) + 2 * ch) * s, lh: (lerp(8, 39, op) + 2 * ch) * s, g: (lerp(7, 1.5, oc) + 2 * ch) * s, eu: lerp(1, .5, oc), el: lerp(1, .42, oc), cusp: 3 * s * oc };
      gw = Math.max(1, Math.round(lerp(2, 3, oc) * s1)); C0 = mawCols(G, 0); C1 = mawCols(G, -gw);
    }
    part(b, function (L) {
      var tw = p.ear || 0, i, ex;
      poly(L, [[hx - 21 * es - sp, ey0 - 8 * es], [hx - 17 * es - sp, ey0 - 31 * es], [hx - 3 * es - sp, ey0 - 17 * es]], 'O'); poly(L, [[hx + 5 * es + sp, ey0 - 18 * es], [hx + 18 * es + sp + tw, ey0 - 32 * es + tw], [hx + 23 * es + sp, ey0 - 9 * es]], 'O');
      poly(L, [[hx - 17 * es - sp, ey0 - 13 * es], [hx - 15 * es - sp, ey0 - 25 * es], [hx - 8 * es - sp, ey0 - 17 * es]], 'P'); poly(L, [[hx + 10 * es + sp, ey0 - 18 * es], [hx + 17 * es + sp + tw, ey0 - 26 * es + tw], [hx + 19 * es + sp, ey0 - 13 * es]], 'P');
      ell(L, hx, hy, rx, ry, 'O');
      var sd = Math.round(5 * s1), hl = Math.round(3 * s1); if (sd > 0) cres(L, hx, hy, rx, ry, 0, -sd, 'D'); if (hl > 0) cres(L, hx, hy, rx, ry, hl * .7, hl, 'o');      /* the monster is lit from above: a light rim on the skull, a shade under the jaw */
      var ss = 1 + .3 * s1, sy = hy - ry + 1; rect(L, hx - 2 * ss - 4 * s1, sy, 2, Math.round(6 * ss), 'D'); rect(L, hx + 3 * ss - 4 * s1, sy - 1, 2, Math.round(7 * ss), 'D'); rect(L, hx + 8 * ss - 4 * s1, sy, 2, Math.round(6 * ss), 'D');
      rect(L, hx - rx + 1, hy + 2, 5, 2, 'D'); rect(L, hx - rx + 2, hy + 7, 5, 2, 'D');
      // the eyes: where they sit slides up and apart as the mouth takes the face
      var exl = hx + lerp(-5, -16, s) - 5 * ch, exr = hx + lerp(15, 18, s) + 5 * ch, ey = hy - lerp(1, ry * (ch ? .4 : .62), s1) + (p.sad ? 1 : 0);
      for (i = 0; i < 2; i++) {
        ex = i ? exr : exl;
        if (ch) { ell(L, ex, ey, 9, 9, 'T'); ell(L, ex + (i ? -2 : 2) + lk[0], ey + 1, 2, 2, 'K'); line(L, ex + (i ? 11 : -11), ey - 11, ex + (i ? -9 : 9), ey - 6, 'K', 2); }
        else if (s > .35) { var r = 6, sl = (i ? -1 : 1) * .5; ell(L, ex, ey, r, r * .9, p.rage ? 'E' : 'Y'); ell(L, ex + lk[0], ey, r * .28, r * .85, 'K');
          poly(L, [[ex - r - 2, ey - r - 3 - sl * r * .9], [ex + r + 2, ey - r - 3 + sl * r * .9], [ex + r + 2, ey - r * .3 + sl * r * .9], [ex - r - 2, ey - r * .3 - sl * r * .9]], 'O'); line(L, ex - r - 2, ey - r * .3 - sl * r * .9, ex + r + 2, ey - r * .3 + sl * r * .9, 'K', 2); }
        else if (p.happy) { curve(L, [[ex - 5, ey + 1], [ex - 2, ey - 3], [ex + 1, ey - 3], [ex + 4, ey + 1]], 'K', 2); }
        else if (p.blink) { rect(L, ex - 5, ey, 10, 2, 'K'); }
        else { var w = p.wide ? 1 : 0, pr = p.pup ? 4 : 2.5; ell(L, ex, ey, 5 + w, 6 + w, 'G'); ell(L, ex + 1 + lk[0] * 1.6, ey + lk[1] * 1.4, pr, p.pup ? 5 : 5, 'K'); rect(L, ex - 2 + lk[0], ey - 4 + lk[1], 2, 2, 'T'); if (p.pup) rect(L, ex + 2 + lk[0], ey + 1 + lk[1], 1, 1, 'T');
          if (p.sad) { poly(L, [[ex - 7, ey - 8], [ex + 7, ey - 8], [ex + (i ? 7 : -7), ey - 3]], 'O'); line(L, ex + (i ? -7 : 7), ey - 8, ex + (i ? 7 : -7), ey - 4, 'K', 1); } }
      }
      if (!big) {                                                           /* the cute face: muzzle, nose, the small mouth */
        ell(L, hx + 6, hy + 10, 10, 6, 'W'); rect(L, hx + 5, hy + 5, 4, 2, 'P'); rect(L, hx + 6, hy + 7, 2, 1, 'P');
        var mo = p.mo || 0;
        if (p.grit) { rect(L, hx + 2, hy + 9, 10, 4, 'K'); rect(L, hx + 3, hy + 10, 8, 2, 'T'); px(L, hx + 5, hy + 10, 'K'); px(L, hx + 8, hy + 11, 'K'); px(L, hx + 6, hy + 11, 't'); px(L, hx + 9, hy + 10, 't'); }      /* gritted teeth: something is coming */
        else if (mo > .05) { ell(L, hx + 7, hy + 11.5, 2 + 2.5 * mo, 1 + 3.5 * mo, 'M'); if (mo > .5) rect(L, hx + 5, hy + 13, 4, 2, 'R'); }
        else if (p.sad) { px(L, hx + 6, hy + 9, 'K'); px(L, hx + 7, hy + 9, 'K'); px(L, hx + 5, hy + 10, 'K'); px(L, hx + 8, hy + 10, 'K'); px(L, hx + 4, hy + 11, 'K'); px(L, hx + 9, hy + 11, 'K'); }
        else { px(L, hx + 6, hy + 9, 'K'); px(L, hx + 7, hy + 9, 'K'); px(L, hx + 4, hy + 10, 'K'); px(L, hx + 5, hy + 11, 'K'); px(L, hx + 9, hy + 10, 'K'); px(L, hx + 8, hy + 11, 'K'); px(L, hx + 3, hy + 9, 'K'); px(L, hx + 10, hy + 9, 'K'); }
        if (p.lick != null) { var a = Math.PI * (1 - p.lick), tx = hx + 6.5 + Math.cos(a) * 7, ty = hy + 11 - Math.sin(a) * 2.5 + 1; ell(L, tx, ty, 3.2, 2.6, 'R'); px(L, tx, ty, 'r'); }
        if (p.drool) rect(L, hx + 10, hy + 14, 2, Math.round(2 + 5 * p.drool), 'B');
      } else {                                                              /* the maw: lips, gums, and the cave behind them */
        var Hh = G.uh + G.lh, mid = G.cy + (G.lh - G.uh) / 2, x, y, k, j;
        if (s < .5) ell(L, G.cx, mid - G.g * .4, mrx + 5, Hh / 2 + 4, 'W');
        if (s1 > .45) { mawFill(L, mawCols(G, 3), 'D'); for (k = -1; k <= 1; k += 2) { x = G.cx + k * (G.rx + 5); y = G.cy - G.g; arc(L, x - k * 3, y, 5, 6, k > 0 ? -1.1 : Math.PI - 1.1, k > 0 ? 1.1 : Math.PI + 1.1, 'D'); if (oc > .5) { line(L, x + k * 3, y - 3, x + k * 6, y - 5, 'D'); line(L, x + k * 3, y + 3, x + k * 6, y + 5, 'D'); } } }
        mawFill(L, mawCols(G, 1), 'K');
        if (mrx < 12) { mawFill(L, C0, oc > .5 ? 'M' : 'T'); if (oc <= .5) for (x = Math.ceil(G.cx - mrx) + 2; x < G.cx + mrx - 1; x += 3) rect(L, x, G.cy - G.uh - G.g, 1, Hh + G.g, 'K'); }
        else {
          mawBand(L, C0, C1, 'P', gw > 1 ? 'p' : 0);
          var I = B(CW, CH), ty0 = mid - Hh * .1, wall = IDX[oc < .2 ? 'p' : 'M'];
          if (Hh > 16 * s1) {
            {
              arc(I, G.cx, ty0 + Hh * .04, G.rx * .84, Hh * .46, Math.PI * 1.1, Math.PI * 1.9, 'q');
              ell(I, G.cx, ty0 + Hh * .02, G.rx * .7, Hh * .37, 'n'); arc(I, G.cx, ty0 + Hh * .01, G.rx * .59, Hh * .31, Math.PI * 1.14, Math.PI * 1.86, 'M');
              ell(I, G.cx, ty0 - Hh * .02, G.rx * .46, Hh * .25, 'm');
              x = Math.round(G.cx); y = ty0 - Hh * .27; y = Math.round(y); rect(I, x - 3, y - 2, 7, 2, 'n'); rect(I, x - 1, y, 3, Math.round(4 * s1), 'r'); ell(I, x + .5, y + 6 * s1, 2.6 * s1, 3.2 * s1, 'R'); rect(I, x - 1, y + Math.round(5 * s1), 1, 2, 'P');
            }
          }
          thr = [G.cx, ty0];
          if (Hh > 20 * s1) {                                               /* the tongue: a ramp from the throat to the lower teeth */
            var yb = ty0 + Hh * .08, yf = G.cy + G.lh - gw - 2 * s1, wb = G.rx * .17, wf = G.rx * .37, v, w2, c, e, rl = Math.min(wf * .8, (yf - yb) * .5); tng = [yf, wf];
            for (y = Math.floor(yb); y <= yf; y++) { v = (y - yb) / Math.max(1, yf - yb); w2 = lerp(wb, wf, Math.sin(Math.min(1, v * 1.5) * 1.5708)); if (y > yf - rl) w2 *= Math.sqrt(1 - Math.pow((y - yf + rl) / rl, 2) * .75); if (v < .22) w2 *= Math.sqrt(1 - Math.pow((.22 - v) / .22, 2) * .8);
              for (x = Math.round(G.cx - w2); x < Math.round(G.cx + w2); x++) { e = Math.min(x + .5 - G.cx + w2, G.cx + w2 - x - .5); c = v < .16 ? 'q' : v < .34 || e < 1.6 || (x + .5 > G.cx + w2 * .55 && v < .8) ? 'r' : 'R'; if (tg < .3 && Math.pow((x + .5 - G.cx + w2 * .42) / (w2 * .3), 2) + Math.pow((v - .66) / .17, 2) < 1) c = 'P'; if (x === Math.floor(G.cx) && v > .1 && v < .8) c = v < .34 ? 'q' : 'r'; px(I, x, y, c); } }
          }
          for (k = 0; k < C1.t.length; k++) for (y = C1.t[k]; y < C1.b[k]; y++) { j = y * CW + C1.x0 + k; if (j >= 0 && j < I.d.length) L.d[j] = I.d[j] || wall; }
        }
        if (s > .5) { y = Math.round(mawY(G, G.cx, 3, 0)); rect(L, G.cx - 2, y - 5, 4, 2, 'P'); rect(L, G.cx - 1, y - 3, 2, 1, 'P'); rect(L, G.cx - 1, y - 2, 1, 2, 'K'); }
      }
    });
    // whiskers: white, no outline; they bristle when the head swells
    var wx = big ? Math.max(mrx + 6, 12) : 12, wl = 12 + 8 * s1, wy = big ? G.cy - G.g : hy + 10, wc = big ? G.cx : hx + 6;
    line(b, wc + wx, wy - 1, wc + wx + wl, wy - 4 - 5 * s1, 'T'); line(b, wc + wx, wy + 2, wc + wx + wl, wy + 4 + 3 * s1, 'T'); line(b, wc - wx - 2, wy - 1, wc - wx - wl - 2, wy - 3 - 5 * s1, 'T'); line(b, wc - wx - 2, wy + 2, wc - wx - wl - 2, wy + 5 + 3 * s1, 'T');
    // the front layer: the teeth (the same set every frame: four fangs, small teeth between), the tongue's tip over the lower ones, the spit
    if (big && mrx >= 12) {
      var shut = clamp(1 - op * 3, 0, 1), jaw = function (low) { part(f, function (L) { var l = low ? TEETH.lo : TEETH.up, i, t, xc, hw; for (i = 0; i < l.length; i++) { t = l[i]; xc = G.cx + t.u * G.rx; hw = t.w * G.rx / 2; fang(L, G, gw, lerp(xc - hw, G.cx + t.a * G.rx, shut), lerp(xc + hw, G.cx + t.b * G.rx, shut), t.u, lerp(t.len * s, 99, shut), low, t.f ? 3 * s1 : 0); } },
        function (L) { var d = C1.x0 - C0.x0, i, y, j; for (i = 0; i < C0.t.length; i++) { j = i - d; if (j < 0 || j >= C1.t.length || C1.b[j] <= C1.t[j]) { for (y = C0.t[i] - 1; y <= C0.b[i]; y++) px(L, C0.x0 + i, y, 0); } else if (low) for (y = C1.b[j]; y <= C0.b[i] + 1; y++) px(L, C0.x0 + i, y, 0); else for (y = C0.t[i] - 2; y < C1.t[j]; y++) px(L, C0.x0 + i, y, 0); } }); };      /* the roots go under the gum */
      jaw(0); jaw(1);
      if (tg > .05 && tng) { var tt = Math.round(tng[0] - 8 * s1), wt = tng[1] * .96; part(f, function (L) {
        var end = Math.round(lerp(tng[0] + 1, G.cy + G.lh + 2 + 13 * s1, tg)), sw = (p.tw || 0) * 2.5 * tg, rl = Math.min(wt * .9, (end - tt) * .7), y, x, v, xc, w, c, a, z;
        for (y = tt; y <= end; y++) { v = (y - tt) / Math.max(1, end - tt); xc = G.cx + sw * v * v; w = wt * (1 + .1 * Math.sin(v * 3.1416)); if (y > end - rl) w *= Math.sqrt(1 - Math.pow((y - end + rl) / rl, 2)); if (w < 1.5) continue; a = Math.round(xc - w); z = Math.round(xc + w);
          for (x = a; x < z; x++) { c = x + .5 > xc + w * .64 || y > end - 2 || (y > end - rl && Math.abs(x + .5 - xc) > w - 2.2) ? 'r' : 'R'; if (c === 'R' && Math.pow((x + .5 - xc + w * .45) / (w * .25), 2) + Math.pow((v - .45) / .36, 2) < 1) c = 'P'; if (x === Math.floor(xc) && v < .74) c = 'r'; px(L, x, y, c); } }
      }, function (L) { for (var x = Math.round(G.cx - wt); x < Math.round(G.cx + wt); x++) if (L.d[(tt - 1) * L.w + x] === IDX.K) px(L, x, tt - 1, 0); }); }
      if (p.spit != null && p.spit < 1) { var SP = [[-.67, -.58], [.47, .58]], q, x, y, x2, ya, yb2, n, v; for (q = 0; q < 2; q++) { x = G.cx + SP[q][0] * G.rx; x2 = G.cx + SP[q][1] * G.rx; ya = mawY(G, x, -gw, 0); yb2 = mawY(G, x2, -gw, 1); if (ya == null || yb2 == null || yb2 - ya < 8) continue; ya = Math.round(ya) + 2; yb2 = Math.round(yb2) - 2; n = yb2 - ya;
        for (y = ya; y <= yb2; y++) { v = (y - ya) / n; if (p.spit > .5 + q * .15 && v > .28 && v < .86) { if (v < .28 + 2.5 / n) px(f, lerp(x, x2, v), y, 'T'); continue; } px(f, lerp(x, x2, v), y, v < .12 || v > .9 ? 'T' : v > .35 && v < .7 && p.spit > .25 ? 'b' : 'B'); } px(f, x + 1, ya, 'T'); px(f, x2 - 1, yb2, 'T'); } }      /* strings of spit between the jaws: they stretch, thin and snap */
    }
    return { b: b, f: f, mouth: thr[0] === undefined ? [hx + 6.5, hy + 11] : thr, mr: [mrx, big ? (G.uh + G.lh) / 2 : 2], head: [hx, hy, rx, ry] };
  }

  // ---------- pictures
  function frame(o) {                                                      /* a nine-slice pixel frame, the same recipe as ui.js and logpage.js */
    var key = [o.line, o.trim, o.hi, o.face, o.lo, o.lip].join(); if (frC[key]) return frC[key];
    var n = 16, c = cnv(n, n), x = c.getContext('2d'), ring = [], X, Y, i, lip = o.lip === undefined ? 2 : o.lip;
    function inside(a, b) { return a >= 0 && b >= 0 && a < n && b < n && Math.min(a, n - 1 - a) + Math.min(b, n - 1 - b) >= 2; }
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) ring[Y * n + X] = inside(X, Y) ? 99 : -1;
    for (i = 0; i < 3; i++) for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) if (ring[Y * n + X] === 99 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var a = X + d[0], b = Y + d[1]; return !inside(a, b) ? i === 0 : ring[b * n + a] === i - 1; })) ring[Y * n + X] = i;
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var r = ring[Y * n + X]; if (r < 0) continue; var t = o.trim ? 2 : 1;
      x.fillStyle = r === 0 ? o.line : (o.trim && r === 1) ? o.trim : (Y === t) ? o.hi : (Y >= n - t - lip) ? o.lo : o.face; x.fillRect(X, Y, 1, 1); }
    return (frC[key] = 'url(' + c.toDataURL() + ')');
  }
  function trimFrame(trim, face) { return frame({ line: '#05070F', trim: trim, hi: '#24336A', face: face || '#131C40', lo: '#0A1024' }); }
  var F_GREEN = { line: '#06381A', trim: '#D8FFE2', hi: '#9AF5B4', face: '#2FCB66', lo: '#148A40', lip: 3 }, F_GOLD = { line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 },
    F_OFF = { line: '#05060E', trim: '#46527E', hi: '#34406C', face: '#1C2548', lo: '#10162E', lip: 3 }, F_RED = { line: '#3A0612', trim: '#FFFFFF', hi: '#FF8AA4', face: '#FF3C6E', lo: '#B81A44', lip: 3 };
  function plate(cls, src, css, inner) { var d = el('iv-fr ' + (cls || ''), css), i = el('iv-in'); if (src) d.style.borderImageSource = src; if (inner != null) i.innerHTML = inner; d.appendChild(i); d.inn = i; return d; }
  function pix(rows, pal, k, cls) { var c = cnv(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach(function (r, y) { for (var i = 0; i < r.length; i++) if (pal[r[i]]) { x.fillStyle = pal[r[i]]; x.fillRect(i, y, 1, 1); } }); if (k) { c.className = 'iv-cv ' + (cls || ''); c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px'; } return c; }
  var COIN = ['.KKKKK.', 'KYLLLYK', 'KLYYYDK', 'KLYDYDK', 'KLYYYDK', 'KYDDDYK', '.KKKKK.'], COIN2 = ['..KKK..', '..KLK..', '..KLK..', '..KYK..', '..KYK..', '..KDK..', '..KKK..'], CPAL = { K: '#5A3404', Y: '#FFC83A', L: '#FFF0A8', D: '#C8821A' };
  var LOCK1 = ['.........', '..KKKKK..', '.KWWWWWK.', '.KWKKKWK.', '.KWK.KWK.', 'KKKKKKKKK', 'KYYYYYYYK', 'KYYYKYYYK', 'KYYYKYYYK', 'KDDDDDDDK', 'KKKKKKKKK'], LOCK0 = ['..KKKKK..', '.KWWWWWK.', '.KWKKKWK.', '.KWK.KWK.', '.KWK.KKK.', '.KWK.....', 'KKKKKKKKK', 'KGGGGGGGK', 'KGGGKGGGK', 'KGGGGGGGK', 'KKKKKKKKK'];
  var BONE = ['.KK......KK.', 'KWWK....KWWK', 'KWWWKKKKWWWK', '.KWWWWWWWWK.', 'KWWWKKKKWWWK', 'KWWK....KWWK', '.KK......KK.'], TICK = ['.......KK', '......KGK', 'KK...KGK.', 'KGK.KGK..', '.KGKGK...', '..KGK....', '...K.....'];
  var coinA, coinB, boneC;
  function coin(k) { return pix(COIN, CPAL, k); }
  // a fish picture: built once per kind + finish + size, then copied
  function sprite(it, w) {
    var k = kindBy[it.id], fid = it.v > 0 && api.finishes && api.finishes[it.v - 1] ? api.finishes[it.v - 1].id : undefined, key = it.id + '|' + (fid || '') + '|' + w, c = sprC[key];
    if (!c) { try { c = fid ? api.sprite(k, 'col', w, fid) : api.sprite(k, 'col', w); } catch (e) { c = null; } if (!c || !c.width) { c = cnv(8, 4); c.getContext('2d').fillRect(0, 0, 8, 4); } sprC[key] = c; }
    return c;
  }
  function sprIn(it, bw, bh) {                                              /* a copy fitted in a box of bw x bh */
    var c = sprite(it, bw), a = c.width / c.height, w = bw; if (bw / a > bh) { w = Math.max(8, Math.floor(bh * a)); c = sprite(it, w); a = c.width / c.height; if (w / a > bh) w = Math.floor(bh * a); }
    var o = cnv(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); o.className = 'iv-cv'; o.style.width = Math.round(w) + 'px'; o.style.height = Math.round(w / a) + 'px'; return o;
  }
  // the cat's corner: the pier at sunset, drawn once at art size
  function scene(w, h, fl) {
    var c = cnv(w, h), x = c.getContext('2d'), sky = ['#2A2F7A', '#4A3A8E', '#7A4496', '#B8508A', '#E86A6E', '#FF9A56', '#FFC860'], i, y, hor = h - fl - 16, X;
    for (i = 0; i < sky.length; i++) { x.fillStyle = sky[i]; y = Math.round(hor * i / sky.length); x.fillRect(0, y, w, hor - y); }
    x.fillStyle = '#FFE9A0'; for (y = -11; y <= 11; y++) { var hw = Math.round(Math.sqrt(121 - y * y)); if (hor - 4 + y < hor) x.fillRect(w - 26 - hw, hor - 4 + y, hw * 2, 1); }
    x.fillStyle = '#FFF6D8'; x.fillRect(8, 9, 1, 1); x.fillRect(31, 5, 1, 1); x.fillRect(58, 14, 1, 1); x.fillRect(77, 7, 1, 1); x.fillRect(20, 22, 1, 1);
    x.fillStyle = '#3A4AA8'; x.fillRect(0, hor, w, 16); x.fillStyle = '#5A6AD0'; x.fillRect(0, hor, w, 1); x.fillStyle = '#FFC860'; for (i = 0; i < 6; i++) x.fillRect(w - 34 + (i % 2) * 3 - i, hor + 2 + i * 2, 16 + i * 2 - (i % 2) * 6, 1);
    x.fillStyle = '#2A3690'; x.fillRect(6, hor + 5, 9, 1); x.fillRect(40, hor + 9, 12, 1); x.fillRect(22, hor + 12, 7, 1);
    var py = h - fl; x.fillStyle = '#7C4F29'; x.fillRect(0, py, w, fl); x.fillStyle = '#C08A4C'; x.fillRect(0, py, w, 1); x.fillStyle = '#A8733E'; x.fillRect(0, py + 1, w, 1);
    for (i = 0; i < 3; i++) { y = py + 2 + i * 4; x.fillStyle = i % 2 ? '#86562E' : '#7C4F29'; x.fillRect(0, y, w, 4); x.fillStyle = '#4A2C14'; x.fillRect(0, y + 3, w, 1); for (X = (i * 17) % 23; X < w; X += 29) { x.fillRect(X, y, 1, 3); x.fillStyle = '#2A1808'; x.fillRect(X + 2, y + 1, 1, 1); x.fillStyle = '#4A2C14'; } }
    x.fillStyle = '#4A2C14'; x.fillRect(0, py + 14, w, fl - 14);
    x.fillStyle = '#2A1808'; x.fillRect(4, py - 22, 7, 22); x.fillStyle = '#7C4F29'; x.fillRect(5, py - 21, 5, 21); x.fillStyle = '#A8733E'; x.fillRect(5, py - 21, 1, 21); x.fillStyle = '#E8D2A0'; x.fillRect(4, py - 14, 7, 2); x.fillStyle = '#B89860'; x.fillRect(4, py - 12, 7, 1);
    c.className = 'iv-cv'; c.style.cssText = 'position:absolute;left:0;top:0;width:' + w * K4 + 'px;height:' + h * K4 + 'px'; return c;
  }

  // ---------- the style, once
  function style() {
    if (styled) return; styled = true;
    var OL = '3px 0 #0A1024,-3px 0 #0A1024,0 3px #0A1024,0 -3px #0A1024,3px 3px #0A1024,-3px 3px #0A1024,3px -3px #0A1024,-3px -3px #0A1024,0 6px #0A1024,3px 6px #0A1024,-3px 6px #0A1024';
    var OL2 = '2px 0 #0A1024,-2px 0 #0A1024,0 2px #0A1024,0 -2px #0A1024,2px 2px #0A1024,-2px 2px #0A1024,2px -2px #0A1024,-2px -2px #0A1024,0 4px #0A1024';
    var s = document.createElement('style'); s.id = 'iv-style'; s.textContent = [
      ".iv-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:'Jersey 25',sans-serif;font-weight:400;color:#fff;font-size:26px;line-height:1;letter-spacing:1px;background:rgba(2,4,12,.8);pointer-events:auto;user-select:none;-webkit-user-select:none;text-align:left}",
      ".iv-root *{box-sizing:border-box}.iv-cv{image-rendering:pixelated;display:block;flex:none}",
      ".iv-abs{position:absolute}.iv-c{display:flex;align-items:center;justify-content:center}.iv-nw{white-space:nowrap}",
      ".iv-fr{border:18px solid transparent;border-image:var(--iv-dark) 6 fill / 18px;image-rendering:pixelated;position:relative}",
      ".iv-sheet{position:absolute;left:20px;top:14px;width:1240px;height:692px;border:24px solid transparent;border-image:var(--iv-plate) 6 fill / 24px;image-rendering:pixelated}",
      ".iv-in{position:absolute;inset:-18px}.iv-sheet>.iv-in{inset:-24px}",
      ".iv-ol{text-shadow:" + OL + "}.iv-ol2{text-shadow:" + OL2 + "}",
      ".iv-grn{color:#7CF29A}.iv-grey{color:#A9BBDB}.iv-dim{color:#5E6E98}.iv-yel{color:#FFE27A}",
      ".iv-tap{cursor:pointer}",
      ".iv-fx{position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none;z-index:8}",
      ".iv-scene{position:absolute;overflow:hidden;outline:4px solid #05070F}",
      ".iv-sort{height:46px;padding:0 16px;display:flex;align-items:center;font-size:24px;background:#0B1330;color:#A9BBDB;border-bottom:4px solid #05070F}",
      ".iv-sort.iv-on{background:#24336A;color:#FFC440;border-bottom-color:#FFC440}",
      ".iv-grid{position:absolute;overflow-y:auto;overflow-x:hidden;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;padding:4px 18px 6px 4px;scrollbar-width:none}",
      ".iv-grid::-webkit-scrollbar{display:none}.iv-track{position:absolute;width:14px;background:#0A1024;outline:2px solid #05070F}.iv-thumb{position:absolute;left:0;width:14px;background:#FFC440;border:3px solid #0A1024;cursor:pointer;touch-action:none}",
      ".iv-card{height:158px;flex:none}",
      ".iv-card .iv-fin{position:absolute;left:8px;top:6px;font-size:20px;letter-spacing:0;white-space:nowrap}",
      ".iv-card .iv-lock{position:absolute;right:0;top:0;width:46px;height:44px;display:flex;align-items:center;justify-content:center}",
      ".iv-card .iv-bx{position:absolute;left:6px;right:6px;top:28px;height:56px;display:flex;align-items:center;justify-content:center}",
      ".iv-card .iv-nm{position:absolute;left:4px;right:4px;top:86px;height:40px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:20px;line-height:20px;letter-spacing:0;overflow:hidden}",
      ".iv-card .iv-bot{position:absolute;left:8px;right:8px;bottom:5px;height:24px;display:flex;align-items:center;justify-content:space-between;font-size:22px;letter-spacing:0;white-space:nowrap}",
      ".iv-card .iv-val{display:flex;align-items:center;gap:4px;color:#FFE27A}",
      ".iv-card.iv-kept .iv-val{color:#8E9DC4}.iv-card.iv-kept .iv-val canvas{opacity:.45}",
      ".iv-card.iv-sel{outline:4px solid #FFC440;outline-offset:-2px;transform:translateY(-4px);filter:brightness(1.22);z-index:1}",
      ".iv-card .iv-tick{position:absolute;left:6px;top:4px;display:none}.iv-card.iv-sel .iv-tick{display:block}.iv-card.iv-sel .iv-fin{left:40px}",
      ".iv-card.iv-out{visibility:hidden}",
      ".iv-card.iv-warn{outline:4px dashed #FFE27A;outline-offset:-2px;animation:iv-wig .4s steps(8) 2}",
      ".iv-wig{animation:iv-wig .4s steps(8) 1}.iv-hit{animation:iv-hit .3s steps(5) 1}.iv-bump{animation:iv-bump .16s steps(4) 1}",
      ".iv-glow{animation:iv-glow 1s steps(6) infinite}",
      ".iv-in2{animation:iv-pop .18s steps(4) 1 both}",
      "@keyframes iv-wig{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}",
      "@keyframes iv-hit{0%{filter:brightness(3)}100%{filter:brightness(1)}}",
      "@keyframes iv-bump{0%{transform:scale(1.18)}100%{transform:scale(1)}}",
      "@keyframes iv-glow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.22)}}",
      "@keyframes iv-pop{0%{transform:scale(.6)}100%{transform:scale(1)}}"
    ].join('\n'); document.head.appendChild(s);
  }

  // ---------- the page
  function sorted() {
    var a = bag().slice();
    a.sort(function (p, q) {
      if (sortKey === 'val') return (q.beli - p.beli) || (q.t - p.t);
      if (sortKey === 'rare') return (tierOf(kindBy[q.id]) - tierOf(kindBy[p.id])) || ((q.v || 0) - (p.v || 0)) || (q.beli - p.beli);
      return (q.t - p.t) || (q.beli - p.beli);
    });
    return a;
  }
  function picked() { return bag().filter(function (it) { return sel[it.uid] && !it.lock; }); }
  function loose() { return bag().filter(function (it) { return !it.lock; }); }
  function sum(a) { var s = 0; a.forEach(function (it) { s += +it.beli || 0; }); return s; }
  function precious(it) { return tierOf(kindBy[it.id]) >= KNOB.guardTier || it.v > 0; }
  function coinHTML() { return '<canvas class="iv-cv iv-coin" width="7" height="7" style="width:21px;height:21px"></canvas>'; }
  function fillCoins(node) { var l = node.querySelectorAll('canvas.iv-coin'), i; for (i = 0; i < l.length; i++) l[i].getContext('2d').drawImage(coinA, 0, 0); }

  function render(keepScroll) {
    if (!root) return; var old = root.querySelector('.iv-grid'), st = keepScroll && old ? old.scrollTop : 0, L = LAY, r = sheet.inn, all = sorted(), kept = 0; r.innerHTML = ''; cards = {};
    all.forEach(function (it) { if (it.lock) kept++; });
    // ---- the header: the title, the count, the Beli the coins fly to, the close button
    var hd = el('iv-abs', 'left:30px;top:16px;height:64px;display:flex;align-items:center;gap:16px');
    hd.innerHTML = '<div class="iv-ol iv-nw" style="font-size:52px;color:#FFC440">THE BAG</div><div class="iv-nw" style="font-size:30px;margin-top:6px">' + all.length + ' FISH' + (kept ? ' <span class="iv-grey">· ' + kept + ' KEPT</span>' : '') + '</div>'; r.appendChild(hd);
    var pl = plate('iv-plate', null, 'position:absolute;left:' + L.plate[0] + 'px;top:' + L.plate[1] + 'px;height:60px;min-width:250px', ''); pl.inn.style.cssText = 'position:relative;inset:auto;margin:-18px;height:60px;padding:0 20px 0 16px;display:flex;align-items:center;gap:10px;white-space:nowrap;font-size:34px';
    pl.inn.innerHTML = '<canvas class="iv-cv iv-coin" width="7" height="7" style="width:35px;height:35px"></canvas><span class="iv-yel iv-beli"></span>'; r.appendChild(pl); beliText();
    var x = plate('iv-x iv-tap', frame(F_RED), 'position:absolute;right:22px;top:16px;width:64px;height:64px', '<div class="iv-c" style="height:100%;font-size:38px">X</div>');
    x.onclick = function () { snd('ui_tap'); var a = api; INVENTORY.close(); if (a && a.onClose) a.onClose(); }; r.appendChild(x);
    // ---- the cat's corner (the cat itself is drawn on the canvas over the page, so its head can leave the corner)
    var sc = el('iv-scene iv-tap', 'left:' + L.cat[0] + 'px;top:' + L.cat[1] + 'px;width:' + L.cat[2] + 'px;height:' + L.cat[3] + 'px'); sc.appendChild(scene(Math.ceil(L.cat[2] / K4), Math.ceil(L.cat[3] / K4), L.floor / K4)); r.appendChild(sc);
    sc.onclick = function () { if (show) return; snd('pop', .5, 1.5); mood = 'pet'; moodT = now(); };
    // ---- sort
    var so = el('iv-abs', 'left:' + L.sort[0] + 'px;top:' + L.sort[1] + 'px;width:' + L.sort[2] + 'px;height:46px;display:flex;gap:6px;align-items:center'); r.appendChild(so);
    so.appendChild(el('iv-grey iv-nw', 'font-size:24px;margin-right:6px', 'SORT'));
    [['new', 'NEWEST'], ['val', 'VALUE'], ['rare', 'RAREST']].forEach(function (o) { var d = el('iv-sort iv-tap iv-nw' + (sortKey === o[0] ? ' iv-on' : ''), '', o[1]); d.setAttribute('data-sort', o[0]); d.onclick = function () { if (sortKey === o[0]) return; snd('ui_tap'); sortKey = o[0]; render(); }; so.appendChild(d); });
    so.appendChild(el('iv-grey iv-nw', 'font-size:22px;margin-left:auto;display:flex;align-items:center;gap:8px', all.length ? '<span>TAP A FISH TO PICK IT ·</span>' + '<span style="display:flex;align-items:center;gap:6px"><span class="iv-lk"></span>= KEEP</span>' : ''));
    var lk = so.querySelector('.iv-lk'); if (lk) lk.appendChild(pix(LOCK1, { K: '#05070F', W: '#A9BBDB', Y: '#FFC440', D: '#E07A10' }, 2));
    // ---- the grid
    var g = el('iv-grid', 'left:' + L.grid[0] + 'px;top:' + L.grid[1] + 'px;width:' + L.grid[2] + 'px;height:' + L.grid[3] + 'px'), cw = Math.floor((L.grid[2] - 4 - 18 - (L.cols - 1) * 8) / L.cols); r.appendChild(g);
    if (!all.length) {
      g.style.overflow = 'hidden'; g.style.display = 'block';
      g.innerHTML = '<div style="position:absolute;inset:10px;outline:4px dashed #34406C;outline-offset:-4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center"><div class="iv-ol" style="font-size:54px;color:#FFC440">THE BAG IS EMPTY</div><div class="iv-grey" style="font-size:28px;line-height:34px">EVERY FISH YOU CATCH LANDS HERE.<br>KEEP IT, OR FEED IT TO THE CAT FOR BELI.</div><div class="iv-go"></div></div>';
      var go = plate('iv-tap iv-glow', frame(F_GOLD), 'width:300px;height:72px;margin-top:10px', '<div class="iv-c iv-nw" style="height:100%;font-size:38px;color:#3A1A02">GO FISH</div>'); go.onclick = x.onclick; g.querySelector('.iv-go').appendChild(go);
    } else all.forEach(function (it) { g.appendChild(card(it, cw)); });
    g.scrollTop = st; scrollbar(g, r);
    // ---- the two buttons at the cat's feet
    var b1 = plate('iv-sell', null, 'position:absolute;left:' + L.sell[0] + 'px;top:' + L.sell[1] + 'px;width:' + L.sell[2] + 'px;height:' + L.sell[3] + 'px', ''), b2 = plate('iv-all', null, 'position:absolute;left:' + L.all[0] + 'px;top:' + L.all[1] + 'px;width:' + L.all[2] + 'px;height:' + L.all[3] + 'px', '');
    b1.onclick = function () { var a = picked(); if (show) return; if (!a.length) { snd('ding', .5); wig(b1); mood = 'beg'; moodT = now(); return; } sell(a); };
    b2.onclick = function () { var a = loose(), rare; if (show) return; if (!a.length) { snd('ding', .5); wig(b2); return; }
      rare = a.filter(precious); if (rare.length && !(guard && now() - guardT < 3000)) { guard = rare.length; guardT = now(); snd('ding', .8, .8); rare.forEach(function (it) { var c = cards[it.uid]; if (c) { c.classList.remove('iv-warn'); void c.offsetWidth; c.classList.add('iv-warn'); } }); buttons(); setTimeout(function () { if (root && guard && now() - guardT >= 2990) { guard = 0; buttons(); var w = root.querySelectorAll('.iv-warn'), i; for (i = 0; i < w.length; i++) w[i].classList.remove('iv-warn'); } }, 3000); return; }
      guard = 0; sell(a); };
    r.appendChild(b1); r.appendChild(b2); buttons(); fillCoins(r);
  }
  function scrollbar(g, r) {                                               /* our own bar: a browser may hide its own, and Roblox has one like this */
    var L = LAY, H = L.grid[3], tr = el('iv-track', 'left:' + (L.grid[0] + L.grid[2] - 14) + 'px;top:' + L.grid[1] + 'px;height:' + H + 'px'), th = el('iv-thumb'), drag = null; tr.appendChild(th); r.appendChild(tr);
    function upd() { var sh = g.scrollHeight, h; if (sh <= H + 2) { tr.style.display = 'none'; return; } tr.style.display = ''; h = Math.max(40, Math.round(H * H / sh)); th.style.height = h + 'px'; th.style.top = Math.round((H - h) * g.scrollTop / (sh - H)) + 'px'; }
    g.addEventListener('scroll', upd); upd();
    function sc() { return (root.getBoundingClientRect().width / 1280) || 1; }
    th.addEventListener('pointerdown', function (e) { drag = [e.clientY, g.scrollTop]; try { th.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); e.stopPropagation(); });
    th.addEventListener('pointermove', function (e) { if (!drag) return; var h = th.offsetHeight; g.scrollTop = drag[1] + (e.clientY - drag[0]) / sc() * (g.scrollHeight - H) / Math.max(1, H - h); });
    th.addEventListener('pointerup', function () { drag = null; }); th.addEventListener('pointercancel', function () { drag = null; });
    tr.addEventListener('pointerdown', function (e) { if (e.target !== tr) return; var y = (e.clientY - tr.getBoundingClientRect().top) / sc(); g.scrollTop += (y > th.offsetTop ? 1 : -1) * (H - 40); });
  }
  function card(it, cw) {
    var k = kindBy[it.id], T = tierOb(k), F = it.v > 0 && api.finishes ? api.finishes[it.v - 1] : null, d = plate('iv-card iv-tap' + (sel[it.uid] && !it.lock ? ' iv-sel' : '') + (it.lock ? ' iv-kept' : ''), trimFrame(T.c), 'width:' + cw + 'px'), q = d.inn;
    d.setAttribute('data-uid', it.uid);
    if (F) q.appendChild(el('iv-fin', 'color:' + F.c, F.n));
    var tk = el('iv-tick'); tk.appendChild(pix(TICK, { K: '#05070F', G: '#FFC440' }, 3)); q.appendChild(tk);
    var bx = el('iv-bx'); bx.appendChild(sprIn(it, cw - 30, 54)); q.appendChild(bx);
    q.appendChild(el('iv-nm', '', String(k.name || k.id).toUpperCase()));
    q.appendChild(el('iv-bot', '', '<span class="iv-grey">' + kg(it.kg) + '</span><span class="iv-val">' + coinHTML() + fmt(it.beli) + '</span>'));
    var lk = el('iv-lock iv-tap'); q.appendChild(lk); lockPic(lk, it.lock);
    lk.onclick = function (e) { e.stopPropagation(); if (show) return; var on = !it.lock; it.lock = on; if (on) delete sel[it.uid]; try { if (api.onLock) api.onLock(it, on); } catch (er) { if (window.console) console.error(er); }
      snd(on ? 'unlock' : 'ui_tap', .6, on ? 1.2 : 1); d.classList.toggle('iv-kept', on); d.classList.remove('iv-sel'); lockPic(lk, on); lk.classList.remove('iv-bump'); void lk.offsetWidth; lk.classList.add('iv-bump'); mood = on ? 'sulk' : 'perk'; moodT = now(); lookAt(d); header(); buttons(); };
    d.onclick = function () { if (show) return; if (it.lock) { snd('ding', .5); wig(d); lk.classList.remove('iv-bump'); void lk.offsetWidth; lk.classList.add('iv-bump'); return; }
      var on = !sel[it.uid]; if (on) sel[it.uid] = 1; else delete sel[it.uid]; snd(on ? 'pop' : 'ui_tap', .5, on ? 1.2 : 1); d.classList.toggle('iv-sel', on); if (on) { lookAt(d); mood = 'want'; moodT = now(); } buttons(); };
    cards[it.uid] = d; return d;
  }
  function lockPic(h, on) { h.innerHTML = ''; h.appendChild(on ? pix(LOCK1, { K: '#05070F', W: '#E6ECF8', Y: '#FFC440', D: '#E07A10' }, 3) : pix(LOCK0, { K: '#05070F', W: '#46527E', G: '#34406C' }, 3)); }
  function header() { var all = bag(), kept = 0, h = sheet.inn.firstChild; all.forEach(function (it) { if (it.lock) kept++; }); if (h && h.children[1]) h.children[1].innerHTML = all.length + ' FISH' + (kept ? ' <span class="iv-grey">· ' + kept + ' KEPT</span>' : ''); }
  function setBtn(b, fr, html, live) { b.style.borderImageSource = frame(fr); b.inn.innerHTML = '<div class="iv-c iv-nw" style="height:100%;gap:8px;font-size:32px;letter-spacing:0">' + html + '</div>'; b.classList.toggle('iv-tap', !!live); fillCoins(b); }
  function buttons() {
    if (!root) return; var b1 = root.querySelector('.iv-sell'), b2 = root.querySelector('.iv-all'), a = picked(), l = loose(), n = bag().length; if (!b1) return;
    if (a.length) setBtn(b1, F_GREEN, '<span class="iv-ol2">SELL ' + a.length + '</span>' + coinHTML() + '<span class="iv-ol2" style="color:#FFF6C8">' + fmt(sum(a)) + '</span>', 1);
    else setBtn(b1, F_OFF, '<span class="iv-grey" style="font-size:26px">' + (n ? 'PICK FISH TO SELL' : 'NO FISH TO SELL') + '</span>', 0);
    if (guard) setBtn(b2, F_RED, '<span class="iv-ol2" style="font-size:28px">' + guard + ' RARE! TAP AGAIN</span>', 1);
    else if (l.length) setBtn(b2, F_GOLD, '<span style="color:#3A1A02">SELL ALL ' + l.length + '</span>' + coinHTML() + '<span style="color:#3A1A02">' + fmt(sum(l)) + '</span>', 1);
    else setBtn(b2, F_OFF, '<span class="iv-grey" style="font-size:26px">' + (n ? 'ALL ' + n + ' ARE KEPT' : 'SELL ALL') + '</span>', 0);
  }
  function beliText() { var e = root && root.querySelector('.iv-beli'); if (e) e.textContent = (wallet() == null ? 'SOLD +' : '') + fmt(shown); }
  function wig(d) { d.classList.remove('iv-wig'); void d.offsetWidth; d.classList.add('iv-wig'); }
  function stageXY(e) { var R0 = root.getBoundingClientRect(), sc = R0.width / 1280 || 1, r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - R0.left) / sc, (r.top + r.height / 2 - R0.top) / sc, r.width / sc, r.height / sc]; }
  function lookAt(e) { look = stageXY(e); lookT = now(); }
  function catAt() { return [20 + LAY.cat[0] + LAY.seat - BX * K4, 14 + LAY.cat[1] + LAY.cat[3] - LAY.floor - GY * K4]; }      /* where the cat's art canvas sits on the stage */

  // ---------- THE SALE: the film. Every time below is in ms from the tap.
  function sell(items) {
    if (show || !items.length) return;
    var N = items.length, top = -1, tot = sum(items), L, i, g = root.querySelector('.iv-grid'), gr = stageXY(g), R = rng(N * 7919 + Math.round(tot) % 9973 + 17), Nv = Math.min(N, KNOB.maxThrown), dur = N === 1 ? 560 : 460, gap = Nv > 1 ? Math.min(110, (KNOB.streamMs - dur) / (Nv - 1)) : 0, T = {};
    items.forEach(function (it) { top = Math.max(top, tierOf(kindBy[it.id])); });
    L = (N >= KNOB.bigCount[1] || top >= KNOB.bigTier[1]) ? 2 : (N >= KNOB.bigCount[0] || top >= KNOB.bigTier[0]) ? 1 : 0;
    T.swell = 160; T.thr = 440; T.last = T.thr + (Nv - 1) * gap + dur; T.chomp = T.last + 90; T.slurp = T.chomp + 300 + L * 40; T.gulp = T.slurp + 190; T.burp = T.gulp + 240; T.lick = T.burp + 560 + L * 80; T.end = T.lick + 460;
    // the fish that fly: the ones on screen leave from their own card, the others come up from under the grid
    var seen = [], rest = [], fl = [], ca = catAt();
    items.forEach(function (it) { var c = cards[it.uid], p; if (c) { p = stageXY(c); if (p[1] > gr[1] - gr[3] / 2 - 40 && p[1] < gr[1] + gr[3] / 2 + 40) { seen.push([it, p]); return; } } rest.push([it, null]); });
    seen.concat(rest).slice(0, Nv).forEach(function (e, i) {
      var it = e[0], k = kindBy[it.id], w = Math.min(230, 150 + 12 * Math.max(0, tierOf(k))), p = e[1] || [gr[0] - gr[2] / 2 + R() * gr[2], 760 + R() * 60];
      fl.push({ it: it, c: sprite(it, w), w: w, x: p[0], y: p[1], t0: T.thr + i * gap, dur: dur, spin: (R() < .5 ? -1 : 1) * (1.5 + R() * 1.5), up: 150 + R() * 130, landed: 0, thrown: 0 });
    });
    items.forEach(function (it) { gone[it.uid] = 1; delete sel[it.uid]; var c = cards[it.uid]; if (c) c.classList.add('iv-out'); });
    show = { items: items, N: N, Nv: Nv, tot: tot, L: L, T: T, t0: now(), fl: fl, paid: 0, ev: {}, R: R, from: shown, to: shown + tot, coins: [], eaten: 0, pulse: -1e9, bone: null };
    guard = 0; parts = []; pops = []; buttons(); snd('ui_tap');
  }
  function pay() {                                                          /* the sale itself: once, at the gulp, or at once when the show is skipped or the page is closed */
    if (!show || show.paid) return; show.paid = 1; earned += show.tot;
    try { if (api.onSell) api.onSell(show.items.slice()); } catch (e) { if (window.console) console.error(e); }
    var w = wallet(); show.to = w != null && typeof api.wallet === 'function' ? w : show.from + show.tot;
  }
  function finish(skipped) {
    if (!show) return; var s = show; pay(); show = null; shown = s.to; fatT = now(); fatN = KNOB.fat + s.L * 2; parts = []; pops = []; mood = skipped ? null : 'full'; moodT = now();
    if (sheet) sheet.style.transform = ''; render(true); if (skipped) { var p = root.querySelector('.iv-plate'); if (p) p.classList.add('iv-hit'); }
  }
  function sparks(x, y, n, cols, sp, t0, R) { for (var i = 0; i < n; i++) { var a = R() * 6.283, v = sp * (.4 + R() * .8); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: t0, life: 260 + R() * 260, c: cols[i % cols.length], s: R() < .3 ? 2 : 1 }); } }
  function pop(str, x, y, t0, ms, size, color, rise) { pops.push({ s: str, x: x, y: y, t: t0, ms: ms, size: size, c: color, rise: rise || 0 }); }

  // the cat's pose at show time t
  function showPose(t, p) {
    var s = show, T = s.T, big = 1 + .05 * s.L, u, pl = clamp((t - s.pulse) / 140, 0, 1);
    p.look = [1, 0];
    if (t < T.swell) { u = t / T.swell; p.sq = ease(u * 1.4) * 1.6; p.wide = 1; p.pup = 1; p.look = [1, -.4]; if (u < .4) p.mo = u * 1.5; else { p.grit = 1; p.cheek = (u - .4) / .6; p.ear = -2; p.hy = 1; } }      /* the wind-up: it crouches, grits its teeth, its cheeks fill */
    else if (t < T.chomp) { var v = t - T.swell, w = (v - 110) / 150, o = back(w);                                                     /* the head swells with the jaws locked in a grin, THEN the jaw drops (past its place, and settles), the tongue flops out, the spit snaps */
      u = back(v / 200); p.m = Math.max(.13, (u > 1 ? 1 + (u - 1) * .45 : u) * big); p.open = w <= 0 ? 0 : (o > 1 ? 1 + (o - 1) * .7 : o) * (1 - .2 * Math.sin(pl * Math.PI)); p.spit = clamp(w / 2.6, 0, 1); p.tongue = clamp((v - 200) / 140, 0, 1); p.tw = Math.sin(t / 70);
      p.sq = w <= 0 ? .7 * clamp(v / 60, 0, 1) : -1.2 * clamp(1 - w, 0, 1) - Math.sin(pl * Math.PI) * .8; p.hy = w <= 0 ? 1 : 0;
      if (t > T.last) { u = (t - T.last) / (T.chomp - T.last); p.open = 1 + .16 * ease(u * 1.6); p.tongue = 1 - u; p.hy = -3 * ease(u * 1.6); p.sq = -1.2 * ease(u * 1.6); } }                                  /* the wind-up of the bite: wider still, the tongue pulled in */
    else if (t < T.slurp) { u = t - T.chomp; p.m = big; p.ch = 1; p.rage = 1; p.sq = Math.max(0, 1 - u / 160) * 1.3 * Math.cos(u / 22); p.look = [Math.round(Math.sin(u / 60)), 0]; }
    else if (t < T.gulp) { u = (t - T.slurp) / (T.gulp - T.slurp); p.m = big * (1 - ease(u * 1.25)); if (p.m < .12) { p.m = 0; p.cheek = 1; p.blink = 1; } else { p.open = 0; } }
    else if (t < T.burp) { u = (t - T.gulp) / (T.burp - T.gulp); p.cheek = 1 - u; p.blink = 1; p.sq = Math.sin(u * Math.PI) * 2; p.fat = (KNOB.fat + 4 + s.L * 3) * back(u); }
    else if (t < T.lick) { u = (t - T.burp) / (T.lick - T.burp); p.fat = lerp(KNOB.fat + 4 + s.L * 3, KNOB.fat + s.L * 2, ease(u)); if (u < .5) { p.mo = 1; p.hy = -3; p.wide = 1; p.look = [0, -1]; p.sq = -1; } else { p.blink = u < .62; p.look = [0, 0]; } }
    else { u = (t - T.lick) / (T.end - T.lick); p.fat = KNOB.fat + s.L * 2; p.happy = 1; p.lick = u < .75 ? u / .75 : null; p.hy = Math.round(Math.sin(u * Math.PI * 2)) * -1; }
    return p;
  }
  // the cat when nothing is being sold: it breathes, blinks, wags, watches what you tap, and wants what you pick
  function idlePose(t, p) {
    var n = bag().length, np = picked().length, e = t - opened, bl = (e % 3400) < 130 || ((e + 1700) % 7100) < 110, md = mood && t - moodT < 1400 ? mood : null, mu = (t - moodT) / 1400;
    p.wag = Math.round(Math.sin(e / 420) * 3); p.sq = Math.sin(e / 900) > .6 ? .34 : 0; p.blink = bl; p.ear = (e % 5300) < 160 ? -2 : 0;
    if (look && t - lookT < 2600) { var ca = catAt(), hx = ca[0] + (BX + 8) * K4, hy = ca[1] + (GY - 52) * K4, dx = look[0] - hx, dy = look[1] - hy, d = Math.hypot(dx, dy) || 1; p.look = [dx / d, dy / d]; } else p.look = [Math.sin(e / 2300) > .8 ? 1 : 0, 0];
    var fat = fatN * clamp(1 - (t - fatT - 2500) / 3000, 0, 1); if (fat > .4) p.fat = fat;
    if (!n) { p.sad = 1; p.look = [.6, 1]; p.wag = 0; p.ear = 0; }
    if (np) { p.pup = 1; p.mo = .35 + .25 * (Math.sin(e / 160) > 0); p.drool = (e % 1600) / 1600; p.hy = Math.sin(e / 160) > 0 ? -1 : 0; p.blink = 0; }
    if (md === 'want') { p.pup = 1; p.wide = mu < .3; p.blink = 0; }
    if (md === 'sulk') { p.sad = 1; p.blink = 0; p.pup = 0; p.mo = 0; p.drool = 0; p.wag = 0; }
    if (md === 'perk') { p.wide = 1; p.pup = 1; p.ear = -2; p.blink = 0; }
    if (md === 'pet') { p.happy = 1; p.sq = Math.sin(mu * Math.PI * 3) > 0 ? .8 : 0; p.sad = 0; }
    if (md === 'beg') { p.sad = 1; p.mo = .6; p.look = [.4, 1]; }
    if (md === 'full') { p.happy = mu < .6; p.blink = 0; p.mo = 0; p.drool = 0; p.pup = 0; }
    return p;
  }

  var catB, catF, lastKey = '', lastCat = null;
  function text(str, x, y, size, color, al) { fxx.font = size + "px 'Jersey 25', sans-serif"; fxx.textAlign = al || 'center'; fxx.textBaseline = 'middle'; var o = size >= 40 ? 4 : 3, i, j; fxx.fillStyle = '#0A1024'; for (i = -1; i <= 1; i++) for (j = -1; j <= 2; j++) if (i || j) fxx.fillText(str, x + i * o, y + j * o); fxx.fillStyle = color; fxx.fillText(str, x, y); }
  function step() {
    raf = 0; if (!root) return; var t = now(), x = fxx, ca = catAt(), p = {}, st = show ? t - show.t0 : 0, s = show, T = s && s.T, i, sh = 0, shx = 0, shy = 0, dim = 0;
    if (s && st >= T.end) { finish(false); s = show; T = null; st = 0; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1280, 720); x.imageSmoothingEnabled = false;
    if (s) {
      showPose(st, p);
      // ---- the events, each once
      if (st >= T.swell && !s.ev.sw) { s.ev.sw = 1; snd('letgo', .6, .6); snd('hit', .5, .55); }
      for (i = 0; i < s.fl.length; i++) { var f = s.fl[i];
        if (!f.thrown && st >= f.t0) { f.thrown = 1; if (s.Nv <= 14 || i % 2 === 0) snd('pop', .35, .8 + .8 * i / s.Nv); }
        if (!f.landed && st >= f.t0 + f.dur) { f.landed = 1; s.pulse = f.t0 + f.dur; s.eaten = Math.round((i + 1) / s.Nv * s.N); if (lastCat) sparks(ca[0] + lastCat.mouth[0] * K4, ca[1] + lastCat.mouth[1] * K4, 7, ['#FFFFFF', '#FF8FA0', '#8FE0FF'], .16, f.t0 + f.dur, s.R); if (s.Nv === 1) snd('splash', .3, 1.5); } }
      if (st >= T.chomp && !s.ev.ch) { s.ev.ch = 1; snd('hit', 1, .7); if (lastCat) sparks(ca[0] + lastCat.mouth[0] * K4, ca[1] + lastCat.mouth[1] * K4, 26 + s.L * 14, ['#FFFFFF', '#FFE27A', '#FFFFFF'], .3 + .06 * s.L, T.chomp, s.R); }
      if (st >= T.slurp && !s.ev.sl) { s.ev.sl = 1; snd('pop', .5, 1.5); }
      if (st >= T.gulp && !s.ev.gu) { s.ev.gu = 1; snd('pop', .9, .5); pay(); }
      if (st >= T.burp && !s.ev.bu) { s.ev.bu = 1; snd('unlock', .6, .6); snd('coins', .6);
        var hx = ca[0] + (BX + 15) * K4, hy = ca[1] + (GY - 44) * K4, pe = root.querySelector('.iv-plate'), to = pe ? stageXY(pe) : [640, 40], n = 8 + s.L * 9 + Math.min(14, Math.floor(Math.log(s.tot + 1) / Math.LN10) * 2);
        for (i = 0; i < n; i++) { var a = -1.2 + (s.R() - .5) * 1.5, v = .34 + s.R() * .3; s.coins.push({ x: hx, y: hy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: T.burp + i * 8, home: 260 + i * 14, life: 620 + i * 14, hit: 0 }); }
        s.to0 = [to[0] - to[2] / 2 + 34, to[1]]; s.bone = { x: hx, y: hy, vx: .2 + s.R() * .1, vy: -.62, t: T.burp };
        pop(s.L === 2 ? 'BUUUURP!!' : s.L === 1 ? 'BURP!' : 'burp!', hx + 120, hy - 40, T.burp, 620, 40 + s.L * 14, '#FFFFFF', 22);
        pop('+' + fmt(s.tot) + ' BELI', to[0] + to[2] / 2 + 190, to[1] + 6, T.burp + 200, T.end - T.burp - 200, 44 + s.L * 6, '#FFE27A', 6); }
      if (st >= T.lick && !s.ev.li) { s.ev.li = 1; snd(s.L === 2 ? 'fanfare' : s.L === 1 ? 'perfect' : 'ding', .7); }
      // ---- the shake, the dim, the film bars
      if (st >= T.swell && st < T.swell + 200) sh = 3 * (1 - (st - T.swell) / 200); if (st >= T.chomp && st < T.chomp + 280) sh = (8 + 4 * s.L) * (1 - (st - T.chomp) / 280); if (st >= T.gulp && st < T.gulp + 120) sh = 3;
      if (sh) { shx = Math.round(Math.sin(st / 13) * sh); shy = Math.round(Math.cos(st / 9) * sh * .7); }
      dim = st < T.slurp ? clamp(st / 180, 0, 1) : clamp(1 - (st - T.slurp) / (T.burp - T.slurp), 0, 1);
      sheet.style.transform = sh ? 'translate(' + shx + 'px,' + shy + 'px)' : '';
      if (dim > 0) { x.fillStyle = 'rgba(4,6,18,' + (.62 * dim).toFixed(3) + ')'; x.fillRect(0, 0, 1280, 720); var bh = Math.round(44 * dim / 4) * 4; x.fillStyle = '#02040C'; x.fillRect(0, 0, 1280, bh); x.fillRect(0, 720 - bh, 1280, bh); }
    } else idlePose(t, p);
    // ---- the cat (rebuilt only when its pose changes)
    var key = JSON.stringify(p, function (k, v) { return typeof v === 'number' ? Math.round(v * 8) / 8 : v; });
    if (key !== lastKey || !lastCat) { lastKey = key; lastCat = drawCat(p); catB.getContext('2d').clearRect(0, 0, CW, CH); catF.getContext('2d').clearRect(0, 0, CW, CH); paint(lastCat.b, catB); paint(lastCat.f, catF); }
    var cxs = ca[0] + shx, cys = ca[1] + shy, mx = cxs + lastCat.mouth[0] * K4, my = cys + lastCat.mouth[1] * K4;
    x.drawImage(catB, cxs, cys, CW * K4, CH * K4);
    if (s) {
      // ---- the fish: thrown in an arc, tumbling, smaller as they fall into the throat; drawn behind the teeth
      for (i = 0; i < s.fl.length; i++) { var q = s.fl[i], u = (st - q.t0) / q.dur; if (u < 0 || u >= 1) continue;
        for (var gh = s.Nv > 8 ? 0 : 2; gh >= 0; gh--) { var ug = u - gh * .055; if (ug < 0) continue;
          var e = ug * ug * (3 - 2 * ug), cxp = (q.x + mx) / 2, cyp = Math.max(-40, Math.min(q.y, my) - q.up), X = (1 - ug) * (1 - ug) * q.x + 2 * (1 - ug) * ug * cxp + ug * ug * mx, Y = (1 - ug) * (1 - ug) * q.y + 2 * (1 - ug) * ug * cyp + ug * ug * my, v = clamp((ug - .1) / .9, 0, 1), sc = ug < .1 ? .6 + ug * 6 : lerp(1.2, .4, v * v * v);
          x.save(); x.globalAlpha = gh ? .3 / gh : 1; x.translate(Math.round(X), Math.round(Y)); x.rotate(Math.round(q.spin * e * 6.283 / .3927) * .3927); var dw = Math.round(q.w * sc), dh = Math.round(q.w * sc * q.c.height / q.c.width); x.drawImage(q.c, -Math.round(dw / 2), -Math.round(dh / 2), dw, dh); x.restore(); } }
      // the tail of the last one sticks out of the grin, wiggling, then is slurped in
      if (st >= T.chomp && st < T.slurp + 90 && s.fl.length) { var lq = s.fl[s.fl.length - 1], lf = lq.c, k2 = clamp((st - T.slurp + 60) / 150, 0, 1), tw = Math.round(lf.width * .42), th = lf.height, dsc = lq.w * .8 / lf.width, wob = Math.sin(st / 38) * .35 * (1 - k2);
        x.save(); x.translate(Math.round(mx + lastCat.mr[0] * K4 * (.8 - .5 * k2)), Math.round(my + 10)); x.rotate(Math.round(wob / .1309) * .1309); x.drawImage(lf, lf.width - tw, 0, tw, th, 0, Math.round(-th * dsc / 2), Math.round(tw * dsc * (1 - k2 * .7)), Math.round(th * dsc)); x.restore(); }
    }
    x.drawImage(catF, cxs, cys, CW * K4, CH * K4);
    if (s) {
      if (s.N > s.Nv && s.eaten > 0 && st < T.slurp) text('x' + (st < T.chomp ? s.eaten : s.N), mx + 330, my - 190, 64, '#FFFFFF');
      if (st >= T.chomp && st < T.chomp + 110) { x.fillStyle = 'rgba(255,255,255,' + (.42 * (1 - (st - T.chomp) / 110)).toFixed(3) + ')'; x.fillRect(0, 0, 1280, 720); }
      if (st >= T.chomp && st < T.slurp) text(s.L === 2 ? 'CHOMP!!' : 'CHOMP!', mx + 440 + shx * 2, my - (s.N > s.Nv ? 80 : 150) + shy * 2, 72 + s.L * 16, '#FFFFFF');
      // ---- the burp: a bone, and the coins that fly to the Beli
      if (s.bone && st >= T.burp) { var bo = s.bone, be = st - bo.t, bX = bo.x + bo.vx * be, bY = bo.y + bo.vy * be + .0011 * be * be; if (bY < 760) { x.save(); x.translate(Math.round(bX), Math.round(bY)); x.rotate(Math.round(be / 60) * .3927); x.drawImage(boneC, -24, -14, 48, 28); x.restore(); } }
      var arrived = 0;
      for (i = 0; i < s.coins.length; i++) { var c = s.coins[i], ce = st - c.t; if (ce < 0) continue; if (ce >= c.life) { arrived++; if (!c.hit) { c.hit = 1; bump = t; if (i % 3 === 0) snd('coins', .22, .9 + (i % 5) * .08); } continue; }
        var hm = Math.min(ce, c.home), hx2 = c.x + c.vx * hm, hy2 = c.y + c.vy * hm + .0009 * hm * hm; if (ce > c.home) { var w = (ce - c.home) / (c.life - c.home); w = w * w; hx2 += (s.to0[0] - hx2) * w; hy2 += (s.to0[1] - hy2) * w; }
        x.drawImage((Math.floor(ce / 70) + i) % 3 ? coinA : coinB, Math.round(hx2) - 14, Math.round(hy2) - 14, 28, 28); }
      if (s.coins.length) { var sv = s.from + (s.to - s.from) * arrived / s.coins.length; if (sv !== shown) { shown = sv; beliText(); var pe2 = root.querySelector('.iv-plate'); if (pe2 && t - bump < 30) { pe2.classList.remove('iv-hit'); void pe2.offsetWidth; pe2.classList.add('iv-hit'); } } }
    } else if (!bag().length && root) { var hx3 = ca[0] + (BX + 8) * K4, hy3 = ca[1] + (GY - 52) * K4; if (((t - opened) % 4200) < 1500) text('MEOW?', hx3 + 130, hy3 - 96, 34, '#FFFFFF'); }
    for (i = 0; i < parts.length; i++) { var pa = parts[i], pe3 = st - pa.t; if (pe3 < 0 || pe3 > pa.life) continue; x.fillStyle = pa.c; x.fillRect(Math.round((pa.x + pa.vx * pe3) / 4) * 4, Math.round((pa.y + pa.vy * pe3 + .0005 * pe3 * pe3) / 4) * 4, pa.s * 4, pa.s * 4); }
    for (i = 0; i < pops.length; i++) { var po = pops[i], pu = (st - po.t) / po.ms; if (pu < 0 || pu > 1) continue; text(po.s, po.x, po.y - po.rise * pu, Math.round(po.size * (pu < .12 ? .5 + pu / .12 * .7 : pu < .2 ? 1.2 - (pu - .12) / .08 * .2 : 1)), po.c); }
    if (frozen == null) raf = requestAnimationFrame(step);
  }
  function skip(e) { if (show) { e.stopPropagation(); e.preventDefault(); finish(true); INVENTORY._ate = 1; setTimeout(function () { INVENTORY._ate = 0; }, 350); } }

  /* INVENTORY.open(host, api)
     host: an empty absolutely-positioned div over the 1280 x 720 stage.
     api: { bag: [ { uid, id (the kind's id), v (finish index, 0 = normal, i = finishes[i - 1]), kg, beli, lock, t } ]  (read here; `lock` is also written here),
            kinds: [creature], TIER: [{ n, c }], ZONE: [{ n, c }] (not used), finishes: [{ id, n, c }],
            sprite(kind, 'col' | 'sil', widthPx[, finishId]) -> canvas, fmt(number) -> short text,
            onSell(arrayOfItems)  called ONCE per sale: when the cat swallows, or at once if the show is skipped by a tap or the page is closed mid-show.
                                  It pays the wallet and takes the items out of api.bag. (Sold items are hidden here from the tap on, whatever onSell does.)
            onLock(item, bool)    called after item.lock has been set here,
            onClose(), snd(name, vol, pitch),
            wallet                OPTIONAL, an addition: a number, or a function that returns the wallet. With it the plate in the header shows the
                                  wallet and counts up to its new value; without it the plate shows "SOLD +" what was sold since the page was opened. }
     INVENTORY.refresh(): an addition: redraws the grid when api.bag was changed from outside while the page is open.
     INVENTORY.KNOB: the stand-in numbers.   INVENTORY.test: hooks for robots and film strips (state, pick, sell, sellAll, skip, seek, play, cat). */
  var INVENTORY = window.INVENTORY = {
    KNOB: KNOB,
    open: function (h, a) {
      if (root) INVENTORY.close();
      host = h; api = a; api.finishes = api.finishes || []; api.bag = api.bag || []; style(); kindBy = {}; (api.kinds || []).forEach(function (k) { kindBy[k.id] = k; });
      sel = {}; gone = {}; guard = 0; show = null; frozen = null; look = null; mood = null; earned = 0; lastKey = ''; lastCat = null; parts = []; pops = []; fatN = 0; opened = now();
      var w = wallet(); shown = w != null ? w : 0;
      coinA = coin(); coinB = pix(COIN2, CPAL); boneC = pix(BONE, { K: '#0A1226', W: '#FFF3E0' }); catB = cnv(CW, CH); catF = cnv(CW, CH);
      root = el('iv-root'); root.style.setProperty('--iv-plate', frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' })); root.style.setProperty('--iv-dark', frame({ line: '#05070F', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
      sheet = el('iv-sheet'); sheet.inn = el('iv-in'); sheet.appendChild(sheet.inn); root.appendChild(sheet);
      fx = cnv(1280, 720); fx.className = 'iv-fx'; fxx = fx.getContext('2d'); root.appendChild(fx);
      root.addEventListener('pointerdown', skip, true); root.addEventListener('click', function (e) { if (INVENTORY._ate) { INVENTORY._ate = 0; e.stopPropagation(); } }, true);
      host.appendChild(root); render(); raf = requestAnimationFrame(step);
    },
    close: function () {
      if (show) { pay(); show = null; }                                    /* a sale in flight is paid, never lost */
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (root) { root.removeEventListener('pointerdown', skip, true); if (root.parentNode) root.parentNode.removeChild(root); }
      root = null; sheet = null; fx = null; fxx = null; host = null; api = null; sprC = {}; cards = {}; sel = {}; gone = {}; frozen = null; lastCat = null;
    },
    refresh: function () { if (root && !show) render(true); },      /* call it when api.bag changed while the page is open (a catch by Auto) */
    test: {
      state: function () { return { open: !!root, n: root ? bag().length : 0, picked: root ? picked().length : 0, selling: !!show, paid: show ? !!show.paid : null, t: show ? now() - show.t0 : null, T: show ? show.T : null, shown: shown, earned: earned, sort: sortKey, guard: guard }; },
      pick: function (uid) { var c = cards[uid]; if (c) c.click(); },
      sell: function () { var b = root && root.querySelector('.iv-sell'); if (b) b.click(); },
      sellAll: function () { var b = root && root.querySelector('.iv-all'); if (b) b.click(); },
      skip: function () { if (show) finish(true); },
      seek: function (ms) { if (!root) return; if (frozen == null) frozen = now(); if (show) frozen = show.t0 + ms; else frozen += ms; if (raf) { cancelAnimationFrame(raf); raf = 0; } step(); },      /* freeze the clock at ms into the show (or ms later when idle) and draw that frame */
      play: function () { if (!root || frozen == null) return; var d = performance.now() - frozen; if (show) show.t0 += d; opened += d; moodT += d; lookT += d; fatT += d; frozen = null; if (!raf) raf = requestAnimationFrame(step); },
      cat: function (pose, k) { var o = drawCat(pose || {}), c = cnv(CW, CH), c2 = cnv(CW, CH); paint(o.b, c); paint(o.f, c2); c.getContext('2d').drawImage(c2, 0, 0); c.style.cssText = 'image-rendering:pixelated;width:' + CW * (k || 4) + 'px;height:' + CH * (k || 4) + 'px'; return c; }
    }
  };
})();
