/* THE CATCHES of the Fishing page: 2D creatures drawn by code and bent by one swim wave.
   Each kind is a list of flat shapes in "fish space": the nose at x = 0, the tail root at x = 1, y down, the fish looks LEFT.
   From these the page makes picture frames (a swim loop as a white shape, a loop in colour), exactly what Roblox would be given:
   white shapes are tinted with ImageColor3 (dark in the water, gold, diamond, rainbow by a UIGradient), colour frames are shown as they are.
   Nothing here needs a shader. To export the frames for Roblox: export.js beside this file. */
(function () {
  'use strict';
  var C = window.CREATURES = {}, TAU = Math.PI * 2, INK = '#0B1730';
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ev(p, x) { var k = p.length - 1, f = cl(x, 0, 1) * k, i = Math.min(Math.floor(f), k - 1), t = f - i; t = t * t * (3 - 2 * t); return p[i] * (1 - t) + p[i + 1] * t; }
  function prof(top, bot, n) { n = n || 44; var a = [], i; for (i = 0; i <= n; i++) a.push([i / n, -ev(top, i / n)]); for (i = n; i >= 0; i--) a.push([i / n, ev(bot, i / n)]); return a; }
  function smooth(c, seg) {                        // a closed curve through the points (Catmull-Rom)
    var o = [], n = c.length, i, j; seg = seg || 7;
    for (i = 0; i < n; i++) {
      var p0 = c[(i - 1 + n) % n], p1 = c[i], p2 = c[(i + 1) % n], p3 = c[(i + 2) % n];
      for (j = 0; j < seg; j++) { var t = j / seg, t2 = t * t, t3 = t2 * t;
        o.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
    }
    return o;
  }
  function dense(c) { var o = [], n = c.length, i, j; for (i = 0; i < n; i++) { var a = c[i], b = c[(i + 1) % n], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .035)); for (j = 0; j < m; j++) o.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]); } return o; }
  // the swim: a wave that runs down the spine and grows toward the tail
  function warp(sp, x, y, ph, gain, part) {
    var w = sp.sw, g = gain === undefined ? 1 : gain;
    if (part && part.flex) y *= 1 + w.flex * g * Math.sin(TAU * (ph - x * .45));
    if (w.sway) x += w.sway * g * y * Math.sin(TAU * ph + y * 2.2);
    if (!w.amp) return [x, y];
    var u = cl((x - (w.x0 || 0)) / (1 - (w.x0 || 0)), 0, 2.2), e = Math.pow(u, w.pow), a = w.amp * g, ang = TAU * (w.k * x - ph);
    var s = a * e * Math.sin(ang) - a * .12 * Math.sin(TAU * -ph), de = u > 0 ? w.pow * Math.pow(u, w.pow - 1) / (1 - (w.x0 || 0)) : 0;
    var th = Math.atan(a * (de * Math.sin(ang) + e * Math.cos(ang) * TAU * w.k));
    return [x - y * Math.sin(th), s + y * Math.cos(th)];
  }
  C.warp = warp;
  function path(ctx, sp, pts, ph, gain, part, dy) { ctx.beginPath(); for (var i = 0; i < pts.length; i++) { var q = warp(sp, pts[i][0], pts[i][1] + (dy || 0), ph, gain, part); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } ctx.closePath(); }
  function col(sp, k) { return k.charAt(0) === '#' || k.charAt(0) === 'r' ? k : sp.c[k]; }

  // mode: 'sil' (a white shape with the eye punched out) or 'col'
  C.draw = function (ctx, sp, ph, mode, gain) {
    var i, p, sil = mode === 'sil', lw = sp.ink === undefined ? .012 : sp.ink;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function shape(part) {
      path(ctx, sp, part.q, ph, gain, part);
      if (sil) { if (!part.nosil) { ctx.fillStyle = '#fff'; ctx.fill(); } return; }
      ctx.globalAlpha = part.o === undefined ? 1 : part.o; ctx.fillStyle = col(sp, part.f); ctx.fill(); ctx.globalAlpha = 1;
      if (lw && !part.noink) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); }
      if (part.rays) {                               // a fin: thin rays from where it grows, and light coming through its outer half
        var q = part.q, n = q.length, st = Math.max(1, Math.round(n / (part.rays > 1 ? part.rays : 11))), r0 = warp(sp, part.root[0], part.root[1], ph, gain, part), j, e;
        ctx.save(); path(ctx, sp, q, ph, gain, part); ctx.clip(); ctx.strokeStyle = INK; ctx.globalAlpha = .2; ctx.lineWidth = .007; ctx.beginPath();
        for (j = st; j < n - 1; j += st) { e = warp(sp, q[j][0], q[j][1], ph, gain, part); ctx.moveTo(r0[0], r0[1]); ctx.lineTo(e[0], e[1]); } ctx.stroke();
        ctx.globalAlpha = .16; ctx.fillStyle = '#fff'; ctx.beginPath(); for (j = 0; j < n; j++) { e = warp(sp, part.root[0] + (q[j][0] - part.root[0]) * .62, part.root[1] + (q[j][1] - part.root[1]) * .62, ph, gain, part); if (j) ctx.lineTo(e[0], e[1]); else ctx.moveTo(e[0], e[1]); }
        ctx.rect(-4, -4, 9, 8); ctx.fill('evenodd'); ctx.restore(); ctx.globalAlpha = 1;
      }
    }
    for (i = 0; i < sp.parts.length; i++) { p = sp.parts[i]; if (p.z < 0 && !p.clip) shape(p); }
    if (sp.bodyQ) {
      path(ctx, sp, sp.bodyQ, ph, gain);
      if (sil) { ctx.fillStyle = '#fff'; ctx.fill(); }
      else {
        ctx.save(); ctx.clip();
        ctx.fillStyle = sp.c.back; ctx.fillRect(-3, -3, 9, 6);
        path(ctx, sp, sp.bodyQ, ph, gain, null, sp.shade[0]); ctx.fillStyle = sp.c.body; ctx.fill();
        path(ctx, sp, sp.bodyQ, ph, gain, null, sp.shade[1]); ctx.fillStyle = sp.c.belly; ctx.fill();
        path(ctx, sp, sp.bodyQ, ph, gain); ctx.strokeStyle = 'rgba(11,23,48,.15)'; ctx.lineWidth = .05; ctx.stroke();      // a soft inner edge: the body turns away from you
        for (i = 0; i < sp.parts.length; i++) { p = sp.parts[i]; if (p.clip) { path(ctx, sp, p.q, ph, gain, p); ctx.globalAlpha = p.o === undefined ? 1 : p.o; ctx.fillStyle = col(sp, p.f); ctx.fill(); ctx.globalAlpha = 1; } }
        var q2, k2;
        if (sp.scales) { var sc = sp.scales, gx, gy, row = 0; ctx.strokeStyle = sc.col || INK; ctx.globalAlpha = sc.o || .2; ctx.lineWidth = sc.r * .2; ctx.beginPath();
          for (gy = sc.y0; gy <= sc.y1; gy += sc.r * 1.05, row++) for (gx = sc.x0 + (row % 2) * sc.r * .8; gx <= sc.x1; gx += sc.r * 1.6) for (k2 = 0; k2 <= 4; k2++) { var an = (-70 + k2 * 35) * Math.PI / 180; q2 = warp(sp, gx + Math.cos(an) * sc.r, gy + Math.sin(an) * sc.r, ph, gain); if (k2) ctx.lineTo(q2[0], q2[1]); else ctx.moveTo(q2[0], q2[1]); }
          ctx.stroke(); ctx.globalAlpha = 1; }
        if (sp.gill) { ctx.beginPath(); for (k2 = 0; k2 <= 8; k2++) { var gt = k2 / 8, gyy = -ev(sp.top, sp.gill) * .72 * (1 - gt) + ev(sp.bot, sp.gill) * .6 * gt; q2 = warp(sp, sp.gill + .035 * Math.sin(gt * Math.PI), gyy, ph, gain); if (k2) ctx.lineTo(q2[0], q2[1]); else ctx.moveTo(q2[0], q2[1]); } ctx.strokeStyle = INK; ctx.globalAlpha = .4; ctx.lineWidth = .011; ctx.stroke(); ctx.globalAlpha = 1; }
        if (sp.shine !== 0) {                    // one soft streak of light along the upper side
          ctx.beginPath(); for (i = 0; i <= 14; i++) { var hx = .16 + i / 14 * (sp.shineLen || .5), q = warp(sp, hx, -ev(sp.top, hx) * .5, ph, gain); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
          ctx.strokeStyle = 'rgba(255,255,255,' + (sp.shine || .3) + ')'; ctx.lineWidth = sp.shineW || .028; ctx.stroke();
        }
        ctx.restore();
        if (lw) { path(ctx, sp, sp.bodyQ, ph, gain); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); }
        if (sp.mouth) { ctx.beginPath(); sp.mouth.forEach(function (m, k) { var mq = warp(sp, m[0], m[1], ph, gain); if (k) ctx.lineTo(mq[0], mq[1]); else ctx.moveTo(mq[0], mq[1]); }); ctx.strokeStyle = INK; ctx.lineWidth = (lw || .012) * .95; ctx.stroke(); }
      }
    }
    for (i = 0; i < sp.parts.length; i++) { p = sp.parts[i]; if (!(p.z < 0) && !p.clip) shape(p); }
    (sp.eyes || []).forEach(function (e) {
      var q = warp(sp, e.x, e.y, ph, gain), r = e.r;
      if (sil) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(q[0], q[1], r * .78, 0, TAU); ctx.fill(); ctx.restore(); return; }
      ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); ctx.fillStyle = e.col || '#FFFFFF'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw || .01; ctx.stroke();
      ctx.save(); ctx.clip();
      ctx.beginPath(); ctx.arc(q[0] - r * .22, q[1] + r * .05, r * .56, 0, TAU); ctx.fillStyle = e.pupil || INK; ctx.fill();
      ctx.beginPath(); ctx.arc(q[0] - r * .42, q[1] - r * .28, r * .2, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
      if (e.lid !== undefined) { ctx.translate(q[0], q[1]); ctx.rotate(e.lid * Math.PI / 180); ctx.fillStyle = e.lidCol || sp.c.back; ctx.fillRect(-r * 2, -r * 2.6, r * 4, r * (2.6 - (e.open === undefined ? .35 : e.open))); ctx.strokeStyle = INK; ctx.lineWidth = lw || .01; ctx.beginPath(); ctx.moveTo(-r * 2, -r * (e.open === undefined ? .35 : e.open)); ctx.lineTo(r * 2, -r * (e.open === undefined ? .35 : e.open)); ctx.stroke(); }
      ctx.restore();
    });
  };

  // the box a kind needs over its whole loop, in fish space
  C.box = function (sp, gain) {
    if (sp._box && sp._boxG === gain) return sp._box;
    var x0 = 9, x1 = -9, y0 = 9, y1 = -9, f, i, j, all = sp.parts.map(function (p) { return p; });
    for (f = 0; f < 8; f++) {
      var ph = f / 8, lists = [[sp.bodyQ || [], null]]; sp.parts.forEach(function (p) { if (!p.clip) lists.push([p.q, p]); });
      for (i = 0; i < lists.length; i++) for (j = 0; j < lists[i][0].length; j += 2) { var q = warp(sp, lists[i][0][j][0], lists[i][0][j][1], ph, gain, lists[i][1]); if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    }
    sp._boxG = gain; return (sp._box = { x0: x0 - .04, x1: x1 + .04, y0: y0 - .04, y1: y1 + .04 });
  };
  // a loop of picture frames. u = pixels per fish length. Returns {f: [canvas...], ox, oy, w, h, u}; (ox, oy) is where the nose is in the picture.
  var cache = {};
  C.frames = function (sp, mode, u, gain, n) {
    var key = sp.id + mode + Math.round(u) + (gain || 1); if (cache[key]) return cache[key];
    var b = C.box(sp, gain), w = Math.ceil((b.x1 - b.x0) * u), h = Math.ceil((b.y1 - b.y0) * u), out = { f: [], ox: -b.x0 * u, oy: -b.y0 * u, w: w, h: h, u: u };
    n = sp.sw.amp || sp.sw.flex || sp.sw.sway ? (n || 12) : 1;
    for (var i = 0; i < n; i++) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.translate(out.ox, out.oy); x.scale(u, u); C.draw(x, sp, i / n, mode, gain); out.f.push(c); }
    return (cache[key] = out);
  };
  // the improved kinds: the colour frame turned grey and bright, then multiplied by a colour (Roblox: a grey copy of the picture with ImageColor3, or a UIGradient for the rainbow)
  C.grey = function (canvas) {
    if (canvas._g) return canvas._g;
    var c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; var x = c.getContext('2d'); x.drawImage(canvas, 0, 0);
    var d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    for (var i = 0; i < a.length; i += 4) { var l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255; l = (.42 + .58 * Math.pow(l, .6)) * 255; a[i] = a[i + 1] = a[i + 2] = l > 255 ? 255 : l; }
    x.putImageData(d, 0, 0); return (canvas._g = c);
  };
  var tmp = document.createElement('canvas');
  C.tinted = function (canvas, fill, w, h) {          // fill: a colour or a gradient made for a (w x h) box
    var g = C.grey(canvas); if (tmp.width < g.width || tmp.height < g.height) { tmp.width = Math.max(tmp.width, g.width); tmp.height = Math.max(tmp.height, g.height); }
    var x = tmp.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(g, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = fill; x.fillRect(0, 0, g.width, g.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(g, 0, 0); x.globalCompositeOperation = 'source-over'; return tmp;
  };

  // ---------- small helpers to write a kind
  function D(sp, x0, x1, h, lean, f) { return { root: [(x0 + x1) / 2, -ev(sp.top, (x0 + x1) / 2) + .02], q: smooth([[x0, -ev(sp.top, x0) + .02], [x0 + (x1 - x0) * (lean === undefined ? .4 : lean), -ev(sp.top, (x0 + x1) / 2) - h], [x1, -ev(sp.top, x1) + .02]], 5), f: f || 'fin', z: -1 }; }
  function V(sp, x0, x1, h, lean, f) { return { root: [(x0 + x1) / 2, ev(sp.bot, (x0 + x1) / 2) - .02], q: smooth([[x0, ev(sp.bot, x0) - .02], [x0 + (x1 - x0) * (lean === undefined ? .6 : lean), ev(sp.bot, (x0 + x1) / 2) + h], [x1, ev(sp.bot, x1) - .02]], 5), f: f || 'fin', z: -1 }; }
  function P(pts, f, o) { return Object.assign({ q: dense(pts), f: f || 'fin' }, o || {}); }                 // straight edges
  function Sm(pts, f, o) { var a = pts[0], b = pts[pts.length - 1]; return Object.assign({ q: smooth(pts), f: f || 'fin', root: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }, o || {}); }               // round edges
  function open(c, seg) { var o = [], n = c.length, i, j; seg = seg || 6; for (i = 0; i < n - 1; i++) { var p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(n - 1, i + 2)]; for (j = 0; j < seg; j++) { var t = j / seg, t2 = t * t, t3 = t2 * t;
    o.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } } o.push(c[n - 1]); return o; }
  // a limb that tapers along a smooth line (an arm, a whisker). Returns the limb and, if asked, dots along its underside (suckers)
  function arm(pts, w0, w1, f, o, suck) {
    var c = open(pts, 6), L = [], Rr = [], i, n = c.length, out = [], sd = suck && suck.side || 1;
    for (i = 0; i < n; i++) { var a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * Math.pow(i / (n - 1), .8); L.push([c[i][0] - dy / l * w, c[i][1] + dx / l * w]); Rr.push([c[i][0] + dy / l * w, c[i][1] - dx / l * w]);
      if (suck && i % 3 === 1 && i < n - 2) out.push(dot(c[i][0] - dy / l * w * .45 * sd, c[i][1] + dx / l * w * .45 * sd, w * .34, suck.f, Object.assign({ noink: 1, nosil: 1 }, o || {}))); }
    return [Object.assign({ q: L.concat(Rr.reverse()), f: f }, o || {})].concat(out);
  }
  function bar(x, w, f, o) { return Object.assign({ q: dense([[x, -1], [x + w, -1], [x + w, 1], [x, 1]]), f: f, clip: 1 }, o || {}); }
  function dot(x, y, r, f, o) { var a = [], i; for (i = 0; i < 14; i++) a.push([x + Math.cos(i / 14 * TAU) * r, y + Math.sin(i / 14 * TAU) * r]); return Object.assign({ q: a, f: f }, o || {}); }
  var TAIL = {
    fork: function (s) { return [[.95, -.03], [1 + .2 * s, -.2 * s], [1 + .1 * s, 0], [1 + .2 * s, .2 * s], [.95, .03]]; },
    cres: function (s) { return [[.95, -.025], [1 + .16 * s, -.34 * s], [1 + .3 * s, -.42 * s], [1 + .1 * s, 0], [1 + .3 * s, .38 * s], [1 + .16 * s, .3 * s], [.95, .025]]; },
    pad: function (s) { return [[.94, -.045], [1 + .16 * s, -.16 * s], [1 + .22 * s, 0], [1 + .16 * s, .16 * s], [.94, .045]]; },
    shark: function (s) { return [[.95, -.03], [1 + .12 * s, -.3 * s], [1 + .3 * s, -.5 * s], [1 + .1 * s, -.04], [1 + .2 * s, .22 * s], [1.02, .1 * s], [.95, .03]]; }
  };
  var list = [];
  function make(o) {
    o.sw = Object.assign({ amp: .07, k: 1, pow: 1.6 }, o.sw || {});
    if (o.top) { o.bodyQ = prof(o.top, o.bot); var mh = Math.max.apply(null, o.top) + Math.max.apply(null, o.bot); o.shade = o.shade || [mh * .2, mh * .62]; }
    o.parts = []; (o.build ? o.build(o) : []).forEach(function (p) { if (Array.isArray(p)) p.forEach(function (k) { o.parts.push(k); }); else if (p) o.parts.push(p); });
    o.parts.forEach(function (p) { if (p.rays === undefined && p.z < 0 && p.f === 'fin' && p.root && !p.clip) { var x0 = 9, x1 = -9, y0 = 9, y1 = -9; p.q.forEach(function (k) { x0 = Math.min(x0, k[0]); x1 = Math.max(x1, k[0]); y0 = Math.min(y0, k[1]); y1 = Math.max(y1, k[1]); }); if ((x1 - x0) * (y1 - y0) > .012) p.rays = 1; } });
    list.push(o); return o;
  }

  // ================= THE KINDS. tier: 0 Common .. 6 Secret. px = its length on the screen in the water. kg = its normal weight range.
  make({ id: 'sardine', name: 'Deckhand Sardine', tier: 0, px: 96, kg: [.1, .5], top: [0, .065, .095, .1, .085, .055, .03], bot: [0, .07, .105, .11, .09, .055, .03],
    c: { body: '#F2F7FC', belly: '#FFFFFF', back: '#2A5C96', fin: '#2A5C96' }, eyes: [{ x: .1, y: -.02, r: .03 }], sw: { amp: .075, k: 1, pow: 1.5 },
    build: function (s) { return [Sm(TAIL.fork(1), 'fin', { z: -1 }), D(s, .4, .64, .1, .3), V(s, .5, .64, .06), bar(.34, .085, '#2A5C96'), bar(.52, .085, '#2A5C96'), bar(.70, .08, '#2A5C96'),
      Sm([[.2, -.02], [.27, .07], [.2, .1], [.17, .04]], '#E23A3A', { clip: 1 })]; } });
  make({ id: 'eel', name: 'Rope Eel', tier: 0, px: 170, kg: [.4, 2], top: [.02, .042, .05, .05, .046, .038, .014], bot: [.02, .042, .05, .05, .046, .038, .014], shine: .22, shineW: .014, shineLen: .7,
    c: { body: '#D8B57A', belly: '#F1DDB0', back: '#9A7440', fin: '#7C5A2C' }, eyes: [{ x: .045, y: -.012, r: .016, lid: 12 }], sw: { amp: .075, k: 1.6, pow: .7 },
    build: function (s) { var a = [Sm([[.2, -.04], [.5, -.085], [.85, -.06], [1.04, 0], [.85, .06], [.5, .08], [.25, .04], [.6, 0]], 'fin', { z: -1 })], i; for (i = 0; i < 6; i++) a.push(P([[.12 + i * .145, -.2], [.19 + i * .145, -.2], [.25 + i * .145, .2], [.18 + i * .145, .2]], '#9A7440', { clip: 1 })); return a; } });
  make({ id: 'bobber', name: 'Bobber Fish', tier: 0, px: 56, kg: [.05, .3], top: [0, .2, .3, .32, .26, .14, .05], bot: [0, .2, .3, .32, .26, .14, .05], shade: [0, 0],
    c: { body: '#F4F7FB', belly: '#F4F7FB', back: '#F4F7FB', fin: '#E23A3A' }, eyes: [{ x: .17, y: -.1, r: .055, lid: 14, lidCol: '#B92B2B', open: .5 }], sw: { amp: .045, k: .8, pow: 2 },
    build: function (s) { return [Sm(TAIL.pad(1), 'fin', { z: -1 }), P([[.43, -.3], [.455, -.56], [.505, -.56], [.53, -.3]], '#0B1730', { z: -1 }), dot(.48, -.58, .04, '#FFC440', { z: -1 }), P([[-.2, -1], [1.2, -1], [1.2, -.03], [-.2, -.03]], '#E23A3A', { clip: 1 }), P([[-.2, -.03], [1.2, -.03], [1.2, .025], [-.2, .025]], '#0B1730', { clip: 1 }), V(s, .4, .58, .09)]; } });
  make({ id: 'flounder', name: 'Hardtack Flounder', tier: 0, px: 98, kg: [.3, 1.5], top: [0, .17, .25, .27, .23, .14, .05], bot: [0, .19, .28, .3, .25, .15, .05], shade: [0, 2], shine: .18,
    c: { body: '#E2C489', belly: '#E2C489', back: '#E2C489', fin: '#B08A4E' }, eyes: [{ x: .12, y: -.05, r: .032, lid: 10, lidCol: '#B08A4E' }, { x: .2, y: -.1, r: .032, lid: 10, lidCol: '#B08A4E' }], sw: { amp: .03, k: 1.2, pow: 1 },
    build: function (s) { var a = [Sm(TAIL.pad(.9), 'fin', { z: -1 }), { q: prof(s.top.map(function (v, i) { return i && i < 6 ? v + .06 : v; }), s.bot.map(function (v, i) { return i && i < 6 ? v + .06 : v; })), f: 'fin', z: -1 }], i, j;
      for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) a.push(dot(.36 + i * .14, -.12 + j * .13, .016, '#8A6630', { clip: 1 })); return a; } });

  make({ id: 'puffer', name: 'Cannon Puffer', tier: 1, px: 86, kg: [.8, 3], top: [0, .24, .34, .36, .32, .2, .07], bot: [0, .24, .34, .36, .32, .2, .07], shade: [.09, .5], shine: .34, shineW: .05, shineLen: .36,
    c: { body: '#3A4052', belly: '#565E74', back: '#232733', fin: '#FF8A2A' }, eyes: [{ x: .2, y: -.1, r: .058, lid: 22, open: .2 }], sw: { amp: .03, k: .8, pow: 2 },
    build: function (s) { var a = [Sm(TAIL.pad(.9), 'fin', { z: -1 }), V(s, .45, .62, .1), Sm([[.47, -.33], [.46, -.47], [.52, -.56], [.6, -.57], [.6, -.52], [.54, -.5], [.52, -.44], [.53, -.33]], '#C9A46A', { z: -1 }), dot(.62, -.55, .045, '#FFD23E', { z: -1, noink: 1 })], i;
      [205, 235, 265, 295, 325, 25, 55, 85, 115, 145].forEach(function (d) { var r = d * Math.PI / 180, cx = .52, R0 = .33, R1 = .46; a.push(P([[cx + R0 * Math.cos(r - .13), R0 * Math.sin(r - .13)], [cx + R1 * Math.cos(r), R1 * Math.sin(r)], [cx + R0 * Math.cos(r + .13), R0 * Math.sin(r + .13)]], '#232733', { z: -1 })); });
      a.push(dot(.055, .06, .03, '#0B1730', { noink: 1 })); return a; } });
  make({ id: 'parrot', name: 'Parrot Wrasse', tier: 1, px: 122, kg: [1, 4], top: [0, .15, .22, .22, .16, .08, .03], bot: [0, .13, .2, .2, .14, .07, .03],
    c: { body: '#E8343A', belly: '#FFD23E', back: '#B31E2E', fin: '#2D7BE5' }, eyes: [{ x: .14, y: -.05, r: .04, lid: 16, open: .45 }], sw: { amp: .06, k: 1, pow: 1.7 },
    build: function (s) { return [Sm([[.95, -.03], [1.25, -.16], [1.55, -.34], [1.3, -.08], [1.6, 0], [1.3, .08], [1.55, .34], [1.25, .16], [.95, .03]], '#2D7BE5', { z: -1 }), Sm([[1.0, -.02], [1.3, -.06], [1.48, 0], [1.3, .06], [1.0, .02]], '#FFD23E', { z: -1, noink: 1 }),
      P([[.1, -.17], [.2, -.42], [.25, -.28], [.38, -.47], [.39, -.28], [.56, -.4], [.5, -.2]], '#FFD23E', { z: -1 }), V(s, .45, .62, .1, .7, '#2D7BE5'),
      Sm([[.3, -.02], [.5, -.12], [.62, .03], [.5, .12], [.34, .09]], '#2D7BE5'), Sm([[.035, -.065], [-.09, -.02], [-.07, .05], [.0, .085], [.06, .02]], '#FFC440')]; } });
  make({ id: 'angel', name: 'Compass Angelfish', tier: 1, px: 112, kg: [.6, 2.5], top: [0, .2, .35, .39, .33, .17, .05], bot: [0, .2, .35, .39, .33, .17, .05], shade: [.08, 2],
    c: { body: '#1D3A6E', belly: '#1D3A6E', back: '#12264C', fin: '#19A7A0' }, eyes: [{ x: .13, y: -.06, r: .04, lid: 12, open: .5 }], sw: { amp: .05, k: .9, pow: 1.8 },
    build: function (s) { var a = [Sm(TAIL.pad(1), 'fin', { z: -1 }), Sm([[.3, -.33], [.52, -.62], [.72, -.98], [.7, -.6], [.84, -.24], [.6, -.3]], 'fin', { z: -1 }), Sm([[.3, .33], [.52, .62], [.72, .98], [.7, .6], [.84, .24], [.6, .3]], 'fin', { z: -1 }), dot(.5, 0, .235, '#FFC440', { clip: 1 }), dot(.5, 0, .16, '#12264C', { clip: 1 })], i;
      for (i = 0; i < 4; i++) { var r = i * Math.PI / 2; a.push(P([[.5 + .2 * Math.cos(r), .2 * Math.sin(r)], [.5 + .085 * Math.cos(r + .8), .085 * Math.sin(r + .8)], [.5 + .085 * Math.cos(r - .8), .085 * Math.sin(r - .8)]], i % 2 ? '#FFFFFF' : '#FFC440', { clip: 1 })); }
      a.push(bar(.24, .03, '#FFC440'), bar(.8, .03, '#FFC440')); return a; } });
  make({ id: 'grouper', name: 'Keg Grouper', tier: 1, px: 150, kg: [4, 18], top: [.07, .2, .27, .28, .26, .18, .08], bot: [.09, .22, .3, .31, .28, .19, .08], shade: [.07, .47],
    c: { body: '#A56E3C', belly: '#C99258', back: '#6E4622', fin: '#6E4622' }, eyes: [{ x: .17, y: -.09, r: .042, lid: 20, open: .2 }], sw: { amp: .045, k: .9, pow: 2 },
    build: function (s) { return [Sm(TAIL.pad(1.15), 'fin', { z: -1 }), P([[.3, -.24], [.34, -.4], [.4, -.3], [.46, -.42], [.52, -.31], [.58, -.41], [.64, -.3], [.7, -.36], [.74, -.2]], 'fin', { z: -1 }), V(s, .42, .62, .12),
      bar(.3, .045, '#3A3F4C'), bar(.54, .045, '#3A3F4C'), bar(.78, .04, '#3A3F4C'), P([[.0, .1], [.2, .13], [.22, .16], [.0, .15]], '#0B1730', { clip: 1 }), Sm([[.36, .04], [.5, 0], [.56, .1], [.44, .16]], '#6E4622')]; } });

  make({ id: 'cutlass', name: 'Cutlass Fish', tier: 2, px: 190, kg: [8, 40], top: [0, .1, .15, .14, .1, .05, .02], bot: [0, .08, .11, .1, .07, .04, .02],
    c: { body: '#3D7BD0', belly: '#E6F0FA', back: '#1B3F86', fin: '#1B3F86' }, eyes: [{ x: .12, y: -.03, r: .03, lid: 24, open: .25 }], sw: { amp: .06, k: 1, pow: 1.9, x0: .1 },
    build: function (s) { return [Sm(TAIL.cres(1), 'fin', { z: -1 }), Sm([[.18, -.12], [.26, -.44], [.4, -.36], [.52, -.24], [.68, -.1], [.4, -.1]], 'fin', { z: -1 }), V(s, .3, .46, .13, .9),
      Sm([[.05, -.028], [-.2, -.05], [-.44, -.15], [-.62, -.32], [-.5, -.1], [-.24, .02], [.05, .03]], '#E3EBF4'), P([[-.2, -.035], [-.42, -.12], [-.55, -.24], [-.44, -.1], [-.22, .0]], '#FFFFFF', { noink: 1, o: .8 }),
      Sm([[-.005, -.14], [.06, -.15], [.085, .1], [.02, .125]], '#FFC440')]; } });
  make({ id: 'squid', name: 'Spyglass Squid', tier: 2, px: 180, kg: [3, 14], top: [0, .07, .1, .115, .13, .135, .115], bot: [0, .07, .1, .115, .13, .135, .115], shade: [.05, .22], len: .62, shine: .4, shineW: .03,
    c: { body: '#D6A04A', belly: '#F0C778', back: '#8E6422', fin: '#B8822E' }, eyes: [{ x: .84, y: -.02, r: .08, col: '#8FE8FF', pupil: '#0E4C66' }], sw: { amp: .03, k: 1, pow: 1.2, x0: .55 },
    build: function (s) { var a = [Sm([[.03, 0], [.1, -.2], [.26, -.24], [.36, -.1], [.36, .1], [.26, .24], [.1, .2]], 'fin', { z: -1 }), bar(.3, .04, '#8E6422'), bar(.345, .012, '#FFE9A8'), bar(.58, .04, '#8E6422'), bar(.625, .012, '#FFE9A8'), bar(.95, .06, '#8E6422')], i;
      // the eye is the lens of the spyglass: a brass ring around it
      a.push(dot(.84, -.02, .115, '#8E6422', { clip: 1 }), dot(.84, -.02, .098, '#FFE9A8', { clip: 1 }));
      for (i = 0; i < 5; i++) { var y = -.1 + i * .05, sp2 = (i - 2) * .15, sg = i < 2 ? -1 : 1, L = 1.62 - Math.abs(i - 2) * .07; a.push(arm([[.97, y], [1.2, y + sp2 * .35], [1.42, y + sp2 * .8], [L, y + sp2 * 1.15]], .062, .03, i % 2 ? '#F0C778' : '#D6A04A', { z: -1 }, { f: '#FFF3D6', side: sg })); }
      a.push(arm([[.97, -.03], [1.2, -.2], [1.45, -.34], [1.66, -.38]], .034, .028, '#B8822E', { z: -1 }), Sm([[1.62, -.42], [1.72, -.46], [1.82, -.39], [1.75, -.31], [1.64, -.34]], '#F0C778', { z: -1 }),
        arm([[.97, .03], [1.2, .2], [1.45, .34], [1.66, .38]], .034, .028, '#B8822E', { z: -1 }), Sm([[1.62, .34], [1.72, .3], [1.82, .38], [1.75, .46], [1.64, .42]], '#F0C778', { z: -1 })); return a; } });
  make({ id: 'barracuda', name: 'Sawback Barracuda', tier: 2, px: 220, kg: [6, 30], top: [0, .055, .08, .088, .08, .055, .03], bot: [0, .065, .088, .09, .076, .05, .03],
    c: { body: '#4C968E', belly: '#E4F2EC', back: '#1E5650', fin: '#1E5650' }, eyes: [{ x: .13, y: -.022, r: .026, lid: 26, open: .15 }], sw: { amp: .06, k: 1.2, pow: 1.6 },
    build: function (s) { var a = [Sm(TAIL.fork(1.05), 'fin', { z: -1 }), V(s, .62, .76, .07)], i; for (i = 0; i < 9; i++) a.push(P([[.2 + i * .075, -ev(s.top, .2 + i * .075) + .012], [.255 + i * .075, -ev(s.top, .24 + i * .075) - .065], [.275 + i * .075, -ev(s.top, .275 + i * .075) + .012]], 'fin', { z: -1 }));
      a.push(Sm([[.0, .01], [-.1, .045], [-.02, .07], [.14, .075], [.1, .03]], '#E4F2EC'), P([[-.06, .038], [-.045, -.005], [-.025, .04]], '#FFFFFF'), P([[-.01, .034], [.005, -.008], [.025, .036]], '#FFFFFF'));
      for (i = 0; i < 6; i++) a.push(P([[.34 + i * .09, -.2], [.37 + i * .09, -.2], [.41 + i * .09, -.01], [.37 + i * .09, .0]], '#1E5650', { clip: 1 })); return a; } });
  make({ id: 'jib', name: 'Flying Jib', tier: 2, px: 140, kg: [1, 5], top: [0, .07, .1, .105, .09, .055, .03], bot: [0, .075, .11, .115, .095, .055, .03],
    c: { body: '#27B3C4', belly: '#EAFBFF', back: '#0F6F86', fin: '#0F6F86' }, eyes: [{ x: .1, y: -.02, r: .034, lid: 14, open: .5 }], sw: { amp: .055, k: 1, pow: 1.8, flex: .18 },
    build: function (s) { return [Sm([[.95, -.03], [1.16, -.2], [1.08, 0], [1.3, .36], [.95, .03]], 'fin', { z: -1 }),
      P([[.22, -.06], [.72, -.66], [.84, -.6], [.6, -.07]], '#FFF3D6', { z: -1, flex: 1 }), P([[.6, -.56], [.72, -.66], [.84, -.6], [.74, -.5]], '#E23A3A', { z: -1, flex: 1, noink: 1 }),
      P([[.3, .08], [.66, .5], [.76, .44], [.58, .09]], '#FFF3D6', { z: -1, flex: 1 }), P([[.58, .42], [.66, .5], [.76, .44], [.68, .36]], '#E23A3A', { z: -1, flex: 1, noink: 1 })]; } });

  make({ id: 'shark', name: 'Ironhead Shark', tier: 3, px: 300, kg: [80, 400], top: [.1, .17, .19, .165, .11, .055, .024], bot: [.1, .125, .135, .112, .078, .044, .024],
    c: { body: '#6C84A2', belly: '#DCE7F2', back: '#42566F', fin: '#42566F' }, eyes: [{ x: .13, y: -.03, r: .028, col: '#FFD23E', lid: 28, lidCol: '#2B3140', open: .2 }], sw: { amp: .055, k: .9, pow: 2, x0: .25 },
    build: function (s) { return [Sm(TAIL.shark(1), 'fin', { z: -1 }), Sm([[.36, -.16], [.5, -.5], [.56, -.44], [.62, -.14]], 'fin', { z: -1 }), Sm([[.3, .09], [.44, .34], [.5, .3], [.46, .09]], 'fin', { z: -1 }), Sm([[.72, -.07], [.8, -.16], [.83, -.06]], 'fin', { z: -1 }),
      P([[-.07, -.16], [.2, -.2], [.25, -.06], [.21, .13], [-.07, .1], [-.13, -.03]], '#3A4254'), P([[-.07, -.16], [.2, -.2], [.21, -.165], [-.075, -.125]], '#FFC440', { noink: 1 }), P([[.03, -.07], [.2, -.085], [.2, -.005], [.03, .0]], '#0B1730', { noink: 1 }),
      P([[-.09, .055], [.215, .085], [.21, .13], [-.07, .1]], '#262C3A', { noink: 1 }),
      P([[.29, -.2], [.32, -.2], [.34, .2], [.31, .2]], '#42566F', { clip: 1 }), P([[.36, -.2], [.39, -.2], [.41, .2], [.38, .2]], '#42566F', { clip: 1 })]; },
    after: function (s) { s.eyes[0].x = .11; s.eyes[0].y = -.04; } });
  make({ id: 'ray', name: 'Blackflag Ray', tier: 3, px: 290, kg: [60, 300], shine: 0, ink: .012,
    c: { body: '#262C3E', belly: '#262C3E', back: '#262C3E', fin: '#3A4254' }, eyes: [], sw: { amp: .02, k: .6, pow: 1.4, flex: .22, x0: .5 },
    build: function (s) { var a = [arm([[.84, 0], [1.1, .01], [1.36, -.02], [1.56, .02]], .022, .008, '#3A4254', { z: -1 }), Sm([[1.5, -.07], [1.6, -.1], [1.68, 0], [1.6, .1], [1.5, .07], [1.56, 0]], '#AEB8C8', { z: -1 }),
      Sm([[0, -.03], [.14, -.1], [.34, -.22], [.5, -.56], [.56, -.66], [.62, -.4], [.66, -.18], [.9, 0], [.66, .18], [.62, .4], [.56, .66], [.5, .56], [.34, .22], [.14, .1], [0, .03]], 'body', { flex: 1 }),
      // the lit front edge of each wing, and the darker hollow behind it: a flat black shape becomes a body
      Sm([[.02, -.035], [.14, -.1], [.34, -.22], [.5, -.56], [.56, -.66], [.54, -.5], [.44, -.26], [.26, -.13], [.1, -.06]], '#46506C', { flex: 1, noink: 1, nosil: 1 }), Sm([[.02, .035], [.14, .1], [.34, .22], [.5, .56], [.56, .66], [.54, .5], [.44, .26], [.26, .13], [.1, .06]], '#353D55', { flex: 1, noink: 1, nosil: 1 }),
      Sm([[.6, -.36], [.64, -.16], [.86, -.01], [.66, -.06], [.58, -.2]], '#171B28', { flex: 1, noink: 1, nosil: 1, o: .8 }), Sm([[.6, .36], [.64, .16], [.86, .01], [.66, .06], [.58, .2]], '#171B28', { flex: 1, noink: 1, nosil: 1, o: .8 }),
      Sm([[.03, -.05], [-.1, -.15], [-.13, -.08], [-.05, -.02]], 'body'), Sm([[.03, .05], [-.1, .15], [-.13, .08], [-.05, .02]], 'body'),
      dot(.42, 0, .09, '#F4F7FB', { noink: 1 }), P([[.375, .05], [.465, .05], [.455, .13], [.385, .13]], '#F4F7FB', { noink: 1 }), dot(.39, -.012, .026, '#262C3E', { noink: 1 }), dot(.45, -.012, .026, '#262C3E', { noink: 1 }),
      P([[.385, .07], [.4, .07], [.4, .13], [.385, .13]], '#262C3E', { noink: 1 }), P([[.42, .07], [.435, .07], [.435, .13], [.42, .13]], '#262C3E', { noink: 1 }),
      P([[.27, -.14], [.3, -.165], [.59, .14], [.56, .165]], '#F4F7FB', { noink: 1 }), P([[.59, -.14], [.56, -.165], [.27, .14], [.3, .165]], '#F4F7FB', { noink: 1 }),
      dot(.1, -.065, .022, '#FFD23E'), dot(.1, .065, .022, '#FFD23E')], i;
      for (i = 0; i < 4; i++) a.push(P([[.2 + i * .05, -.03], [.21 + i * .05, -.03], [.21 + i * .05, .03], [.2 + i * .05, .03]], '#0B1730', { noink: 1, nosil: 1, o: .6 })); return a; } });
  make({ id: 'angler', name: 'Lantern Angler', tier: 3, px: 200, kg: [10, 45], top: [.1, .26, .33, .3, .2, .1, .04], bot: [.14, .3, .36, .32, .2, .1, .04], shade: [.08, .5], shine: .16,
    c: { body: '#4A3B66', belly: '#6C5990', back: '#2A2140', fin: '#2A2140' }, eyes: [{ x: .2, y: -.12, r: .04, col: '#FFE9A8', lid: 26, open: .15 }], sw: { amp: .045, k: .9, pow: 2 }, lights: [{ x: -.16, y: -.34, r: .5, col: '#FFD76A' }],
    build: function (s) { var a = [Sm(TAIL.pad(1.2), 'fin', { z: -1 }), P([[.4, -.3], [.46, -.46], [.52, -.33], [.58, -.44], [.64, -.3], [.7, -.36], [.74, -.2]], 'fin', { z: -1 }), V(s, .45, .62, .12),
      Sm([[.22, -.28], [.14, -.44], [-.02, -.5], [-.14, -.42], [-.12, -.38], [-.02, -.455], [.12, -.4], [.19, -.27]], '#2A2140', { z: -1 }), P([[-.21, -.4], [-.11, -.4], [-.11, -.27], [-.21, -.27]], '#FFD76A'), P([[-.225, -.42], [-.095, -.42], [-.095, -.395], [-.225, -.395]], '#3A3F4C'), P([[-.225, -.275], [-.095, -.275], [-.095, -.25], [-.225, -.25]], '#3A3F4C'),
      Sm([[.02, .06], [.0, .2], [.12, .3], [.32, .31], [.36, .2], [.2, .17], [.1, .1]], '#2A2140')], i;
      for (i = 0; i < 5; i++) a.push(P([[.05 + i * .055, .12 + i * .012], [.07 + i * .055, .01 + i * .01], [.095 + i * .055, .125 + i * .012]], '#FFFFFF')); return a; } });

  make({ id: 'koi', name: 'Doubloon Koi', tier: 4, px: 200, kg: [5, 22], top: [0, .13, .19, .19, .14, .07, .03], bot: [0, .12, .18, .18, .13, .06, .03], shade: [.05, 2], gill: .23, mouth: [[.002, .012], [.035, .03], [.07, .022]],
    c: { body: '#FFF6E6', belly: '#FFF6E6', back: '#F0502D', fin: '#FFE7B0' }, eyes: [{ x: .12, y: -.04, r: .034, lid: 8, open: .6, lidCol: '#F0502D' }], sw: { amp: .06, k: .9, pow: 1.3 },
    build: function (s) { var a = [
      // a veil tail: two long lobes like silk, a second smaller veil in orange behind the first
      Sm([[.93, -.03], [1.06, -.15], [1.22, -.3], [1.42, -.42], [1.6, -.44], [1.56, -.28], [1.46, -.13], [1.4, 0], [1.46, .13], [1.56, .28], [1.6, .44], [1.42, .42], [1.22, .3], [1.06, .15], [.93, .03]], 'fin', { z: -1, rays: 15 }),
      Sm([[.95, -.02], [1.08, -.08], [1.24, -.16], [1.4, -.2], [1.32, -.07], [1.28, 0], [1.32, .07], [1.4, .2], [1.24, .16], [1.08, .08], [.95, .02]], '#FF9A5C', { z: -1, noink: 1, o: .75, nosil: 1 }),
      Sm([[.22, -.17], [.3, -.36], [.48, -.46], [.7, -.42], [.84, -.2], [.76, -.1], [.5, -.16]], 'fin', { z: -1, rays: 12 }), Sm([[.34, .15], [.26, .34], [.34, .48], [.5, .42], [.58, .14]], 'fin', { z: -1 }), Sm([[.66, .1], [.66, .26], [.78, .3], [.84, .08]], 'fin', { z: -1 }),
      arm([[.03, .03], [.0, .1], [.05, .17]], .009, .003, '#F0502D', { z: -1 }), arm([[.05, .035], [.05, .1], [.11, .15]], .009, .003, '#F0502D', { z: -1 }),
      Sm([[-.05, -.3], [.2, -.3], [.3, -.05], [.16, .08], [-.05, .05]], '#F0502D', { clip: 1 }), Sm([[.6, -.3], [.86, -.3], [.9, .0], [.7, .04], [.58, -.1]], '#F0502D', { clip: 1 })], i, j;
      for (i = 0; i < 4; i++) { var x = .36 + i * .135, y = i % 2 ? .035 : -.045; a.push(dot(x, y, .068, '#B97A12', { clip: 1 }), dot(x - .006, y - .006, .05, '#FFC93C', { clip: 1 }), dot(x - .022, y - .024, .02, '#FFF6C8', { clip: 1 })); }
      a.push(Sm([[.3, .02], [.4, -.03], [.5, .04], [.45, .11], [.35, .09]], '#FFD9A0', { rays: 6 })); return a; } });
  make({ id: 'seahorse', name: 'Figurehead Seahorse', tier: 4, px: 165, kg: [2, 9], shine: 0,
    c: { body: '#1FA39A', belly: '#7FE0C8', back: '#0F6F6A', fin: '#FFC440' }, eyes: [{ x: .3, y: -.52, r: .05, lid: 10, open: .4, lidCol: '#0F6F6A' }], sw: { amp: 0, sway: .07 },
    build: function (s) { var a = [Sm([[.6, -.34], [.8, -.4], [.96, -.2], [.98, .02], [.88, .2], [.6, .12]], '#FFC440', { z: -1, flex: 1, rays: 9 })], i;
      // the spines down her back, like the carved crest of a ship's figurehead
      for (i = 0; i < 7; i++) { var t = i / 6, bx = .6 + Math.sin(t * Math.PI) * .06, by = -.5 + t * .86; a.push(P([[bx - .02, by - .05], [bx + .085, by], [bx - .02, by + .05]], '#0F6F6A', { z: -1 })); }
      a.push(Sm([[.02, -.44], [.2, -.5], [.24, -.66], [.4, -.72], [.56, -.6], [.62, -.36], [.66, -.1], [.62, .18], [.5, .42], [.34, .6], [.2, .62], [.12, .52], [.16, .42], [.27, .42], [.3, .5], [.24, .5], [.3, .34], [.36, .12], [.3, -.06], [.24, -.26], [.2, -.38], [.03, -.36]], 'body'),
        Sm([[.3, -.24], [.4, -.2], [.44, -.02], [.4, .2], [.33, .34], [.36, .12], [.3, -.06]], 'belly', { noink: 1 }));
      for (i = 0; i < 6; i++) { var sy0 = -.2 + i * .09, w = .4 - Math.abs(i - 2) * .012; a.push(P([[.31, sy0], [w + .02, sy0 - .012], [w + .02, sy0 + .004], [.31, sy0 + .016]], '#0F6F6A', { noink: 1, nosil: 1, o: .55 })); }
      a.push(Sm([[.4, -.34], [.52, -.4], [.6, -.3], [.56, -.18], [.44, -.2]], '#FFC440'), dot(.5, -.29, .03, '#E23A3A'),
        P([[.24, -.68], [.2, -.9], [.3, -.78], [.36, -.96], [.42, -.78], [.52, -.88], [.5, -.66]], '#FFC440'), dot(.36, -.98, .03, '#E23A3A'), dot(.2, -.92, .02, '#7FE3FF'), dot(.52, -.9, .02, '#7FE3FF'),
        Sm([[.2, -.62], [.3, -.66], [.4, -.6], [.3, -.6]], '#0F6F6A', { noink: 1, nosil: 1 }),
        P([[.34, .14], [.62, .1], [.62, .15], [.34, .19]], '#FFC440', { noink: 1 }), P([[.02, -.44], [.06, -.445], [.06, -.36], [.02, -.36]], '#0F6F6A', { noink: 1, nosil: 1 })); return a; } });

  make({ id: 'oarfish', name: 'Ghostlight Oarfish', tier: 5, px: 430, kg: [40, 200], top: [.02, .04, .046, .046, .042, .032, .01], bot: [.02, .04, .046, .046, .042, .032, .01], shade: [.01, .06], shine: .5, shineW: .012, shineLen: .75,
    c: { body: '#CFF4FF', belly: '#FFFFFF', back: '#7FD0EE', fin: '#FF3C6E' }, eyes: [{ x: .04, y: -.008, r: .017, col: '#FFFFFF', pupil: '#FF3C6E' }], sw: { amp: .07, k: 1.9, pow: .75 }, lights: [{ x: .25, y: 0, r: .22, col: '#7FE3FF' }, { x: .55, y: 0, r: .2, col: '#7FE3FF' }, { x: .85, y: 0, r: .16, col: '#7FE3FF' }],
    build: function (s) { var a = [Sm([[.08, -.03], [.3, -.085], [.6, -.085], [.9, -.055], [1.02, 0], [.9, -.02], [.5, -.03]], 'fin', { z: -1 })], i;
      for (i = 0; i < 5; i++) a.push(Sm([[.03 + i * .012, -.03], [.1 + i * .05, -.12 - i * .028], [.34 + i * .07, -.17 - i * .02], [.12 + i * .05, -.1 - i * .026]], '#FF3C6E', { z: -1 }));
      for (i = 0; i < 9; i++) a.push(dot(.16 + i * .09, .0, .011, '#7FD0EE', { clip: 1 })); return a; } });
  make({ id: 'kraken', name: 'Kraken Hatchling', tier: 5, px: 220, kg: [30, 150], top: [0, .2, .27, .27, .23, .18, .14], bot: [0, .2, .27, .27, .23, .18, .14], shade: [.07, .42], len: .5, shine: .35, shineW: .05, shineLen: .4,
    c: { body: '#D03A52', belly: '#F28C8C', back: '#8E1F38', fin: '#8E1F38' }, eyes: [{ x: .72, y: -.06, r: .085, col: '#FFE9A8', pupil: '#3A0A14', lid: 24, open: .1 }], sw: { amp: .034, k: .9, pow: 1.2, x0: .5 }, lights: [{ x: .72, y: -.06, r: .3, col: '#FFC76A' }],
    build: function (s) { var a = [Sm([[.02, 0], [.08, -.26], [.26, -.36], [.4, -.2], [.4, .2], [.26, .36], [.08, .26]], 'fin', { z: -1 })], i;
      [[.2, -.1, .034], [.32, -.17, .024], [.3, .03, .022], [.46, -.08, .03], [.44, .12, .02], [.58, .05, .026], [.14, .06, .018]].forEach(function (d) { a.push(dot(d[0], d[1], d[2], '#F28C8C', { clip: 1 }), dot(d[0], d[1], d[2] * .5, '#FFD0C8', { clip: 1 })); });
      // eight arms that curl at the tips, pale suckers under them, and two long ones with clubs
      for (i = 0; i < 6; i++) { var y = -.14 + i * .056, sp2 = (i - 2.5) * .2, sg = i < 3 ? -1 : 1, L = 1.72 - Math.abs(i - 2.5) * .09;
        a.push(arm([[.95, y], [1.18, y + sp2 * .3], [1.42, y + sp2 * .75], [L - .06, y + sp2 * 1.1], [L + .06, y + sp2 * 1.2 + sg * .1]], .078, .034, i % 2 ? '#B32C46' : '#D03A52', { z: -1 }, { f: '#FFD0C8', side: sg })); }
      a.push(arm([[.95, -.04], [1.25, -.36], [1.55, -.56], [1.8, -.6]], .04, .032, '#8E1F38', { z: -1 }), Sm([[1.76, -.66], [1.88, -.7], [2.0, -.61], [1.92, -.51], [1.78, -.55]], '#D03A52', { z: -1 }), dot(1.86, -.62, .02, '#FFD0C8', { z: -1, noink: 1, nosil: 1 }), dot(1.92, -.59, .02, '#FFD0C8', { z: -1, noink: 1, nosil: 1 }),
        arm([[.95, .04], [1.25, .36], [1.55, .56], [1.8, .6]], .04, .032, '#8E1F38', { z: -1 }), Sm([[1.76, .55], [1.88, .51], [2.0, .61], [1.92, .7], [1.78, .66]], '#D03A52', { z: -1 }), dot(1.86, .6, .02, '#FFD0C8', { z: -1, noink: 1, nosil: 1 }), dot(1.92, .62, .02, '#FFD0C8', { z: -1, noink: 1, nosil: 1 }),
        P([[.58, -.2], [.84, -.1], [.83, -.06], [.57, -.15]], '#8E1F38', { clip: 1 })); return a; } });
  make({ id: 'seaking', name: 'Young Sea King', tier: 6, px: 540, kg: [900, 5000], top: [.055, .105, .09, .08, .068, .05, .018], bot: [.05, .08, .07, .062, .054, .04, .014], shade: [.022, .09], shine: .3, shineW: .012, shineLen: .7,
    scales: { x0: .2, x1: .98, y0: -.08, y1: .0, r: .022, o: .3 },
    c: { body: '#17475A', belly: '#FFD46A', back: '#0B2A38', fin: '#FF3C6E' }, eyes: [{ x: .072, y: -.042, r: .024, col: '#FFE9A8', pupil: '#FF3C6E', lid: 30, lidCol: '#0B2A38', open: .08 }], sw: { amp: .07, k: 1.7, pow: .8, x0: .1 }, lights: [{ x: .072, y: -.042, r: .16, col: '#FF3C6E' }],
    build: function (s) { var a = [
      Sm([[.95, -.02], [1.06, -.17], [1.3, -.24], [1.17, -.07], [1.32, 0], [1.17, .07], [1.3, .24], [1.06, .17], [.95, .02]], 'fin', { z: -1, rays: 13 }),
      // the frill behind the head stands like a sail; horns swept back; whiskers trailing
      Sm([[.11, -.09], [.1, -.27], [.19, -.2], [.23, -.37], [.3, -.24], [.38, -.33], [.4, -.18], [.47, -.2], [.42, -.07]], 'fin', { z: -1, rays: 12 }), Sm([[.12, .075], [.14, .22], [.21, .15], [.27, .25], [.31, .08]], 'fin', { z: -1, rays: 8 }),
      arm([[.1, -.09], [.13, -.2], [.22, -.3], [.36, -.36]], .028, .003, '#FFF3D6', { z: -1 }), arm([[.06, -.085], [.07, -.17], [.14, -.25], [.24, -.3]], .022, .003, '#E6D3A6', { z: -1 }),
      arm([[.005, .035], [-.06, .1], [-.02, .2], [.08, .25]], .017, .007, '#FFD46A', { z: -1 }), arm([[.0, .01], [-.09, .03], [-.13, .13], [-.08, .23]], .017, .007, '#FFD46A', { z: -1 }),
      Sm([[.25, .05], [.28, .24], [.4, .36], [.5, .3], [.44, .16], [.38, .05]], 'fin', { z: -1, rays: 9 }), Sm([[.62, .04], [.66, .15], [.74, .16], [.72, .04]], 'fin', { z: -1 })], i;
      for (i = 0; i < 11; i++) a.push(P([[.44 + i * .05, -ev(s.top, .44 + i * .05) + .01], [.482 + i * .05, -ev(s.top, .47 + i * .05) - .055 + i * .003], [.494 + i * .05, -ev(s.top, .494 + i * .05) + .01]], 'fin', { z: -1 }));
      for (i = 0; i < 11; i++) a.push(P([[.18 + i * .072, .0], [.205 + i * .072, .0], [.225 + i * .072, .2], [.2 + i * .072, .2]], '#E0A93C', { clip: 1 }));
      for (i = 0; i < 9; i++) a.push(dot(.24 + i * .08, -.018, .009, '#FF7AA2', { clip: 1 }));
      a.push(P([[.02, -.1], [.13, -.085], [.12, -.058], [.03, -.066]], '#0B2A38', { clip: 1 }), P([[-.02, .018], [.15, .045], [.15, .062], [-.02, .042]], '#0B1730', { clip: 1 }),
        P([[.0, .034], [.014, .074], [.03, .04]], '#FFFFFF'), P([[.045, .04], [.058, .078], [.073, .046]], '#FFFFFF'), P([[.09, .048], [.101, .08], [.114, .052]], '#FFFFFF'), P([[.022, .03], [.034, .0], [.046, .034]], '#FFFFFF'), dot(.012, -.02, .007, '#0B1730', { noink: 1 })); return a; } });

  // ---- eight more kinds (owner, 2026-12-14: "more unique fish / more fish"): each one a shape nothing else in the sea has
  make({ id: 'clown', name: 'Powder Monkey Clownfish', tier: 0, px: 84, kg: [.1, .4], top: [0, .16, .22, .23, .19, .11, .04], bot: [0, .16, .22, .23, .19, .11, .04],
    c: { body: '#FF7A1A', belly: '#FFA040', back: '#D8520A', fin: '#FF7A1A' }, eyes: [{ x: .12, y: -.04, r: .042 }], sw: { amp: .06, k: 1, pow: 1.6 },
    build: function (s) { return [Sm(TAIL.pad(1), 'fin', { z: -1 }), D(s, .3, .72, .1), V(s, .45, .66, .09), bar(.24, .1, '#FFFFFF'), bar(.55, .11, '#FFFFFF'), bar(.87, .07, '#FFFFFF')]; } });
  make({ id: 'butterfly', name: 'Bandana Butterflyfish', tier: 1, px: 104, kg: [.3, 1.4], top: [0, .22, .36, .42, .36, .2, .06], bot: [0, .2, .34, .4, .34, .18, .06],
    c: { body: '#FFD83A', belly: '#FFF0A0', back: '#E0A010', fin: '#FFD83A' }, eyes: [{ x: .11, y: -.05, r: .04 }], sw: { amp: .04, k: .9, pow: 1.8 },
    build: function (s) { return [Sm(TAIL.pad(.8), '#FFFFFF', { z: -1 }), D(s, .3, .82, .12), V(s, .35, .8, .1), bar(.06, .1, '#1A2238'), bar(.22, .1, '#E23A3A'), dot(.76, -.14, .085, '#1A2238', { clip: 1 }), dot(.76, -.14, .04, '#FFFFFF', { clip: 1, noink: 1 }),
      P([[.3, -.3], [.14, -.52], [.2, -.3]], '#E23A3A', { z: -1 }), P([[.3, -.3], [.1, -.4], [.22, -.27]], '#E23A3A', { z: -1 })]; } });
  make({ id: 'lion', name: 'Broadside Lionfish', tier: 2, px: 150, kg: [.8, 3.5], top: [0, .14, .2, .2, .16, .09, .04], bot: [0, .14, .2, .2, .16, .09, .04],
    c: { body: '#F4EDE0', belly: '#FFFFFF', back: '#B02A2A', fin: '#B02A2A' }, eyes: [{ x: .11, y: -.04, r: .036 }], sw: { amp: .04, k: .9, pow: 1.8 },
    build: function (s) { var a = [Sm(TAIL.pad(1.1), 'fin', { z: -1 }), bar(.2, .075, '#B02A2A'), bar(.37, .075, '#B02A2A'), bar(.54, .075, '#B02A2A'), bar(.71, .07, '#B02A2A'),
      P([[.3, .06], [.04, .5], [.2, .52], [.36, .5], [.52, .42], [.46, .08]], '#B02A2A', { z: -1 }), P([[.3, .08], [.16, .44], [.26, .44]], '#F4EDE0', { z: -1, noink: 1 }), P([[.38, .08], [.36, .44], [.44, .4]], '#F4EDE0', { z: -1, noink: 1 })], i;
      for (i = 0; i < 7; i++) { var x0 = .2 + i * .095, h = .3 - Math.abs(i - 3) * .03; a.push(P([[x0 - .03, -ev(s.top, x0) + .03], [x0 + .03, -ev(s.top, x0) - h], [x0 + .045, -ev(s.top, x0) + .03]], i % 2 ? '#F4EDE0' : '#B02A2A', { z: -1 })); }
      return a; } });
  make({ id: 'marlin', name: 'Rapier Marlin', tier: 3, px: 310, kg: [60, 320], top: [.02, .08, .12, .12, .09, .05, .02], bot: [.02, .07, .1, .1, .075, .04, .02],
    c: { body: '#3A6CD8', belly: '#EAF2FF', back: '#16285E', fin: '#16285E' }, eyes: [{ x: .1, y: -.02, r: .026 }], sw: { amp: .05, k: 1, pow: 1.8 },
    build: function (s) { return [Sm(TAIL.cres(1.15), 'fin', { z: -1 }), P([[-.34, -.008], [.04, -.04], [.04, .024]], '#C8D2E6', { z: -1 }),
      Sm([[.18, -.09], [.24, -.44], [.36, -.4], [.5, -.3], [.64, -.18], [.72, -.07]], '#2A46B0', { z: -1 }), V(s, .3, .42, .14), V(s, .66, .76, .07),
      bar(.3, .04, '#16285E'), bar(.42, .04, '#16285E'), bar(.54, .04, '#16285E')]; } });
  make({ id: 'hammer', name: 'Goldhammer Shark', tier: 4, px: 330, kg: [120, 520], top: [.1, .17, .19, .165, .11, .055, .024], bot: [.1, .125, .135, .12, .085, .045, .02],
    c: { body: '#D9A84A', belly: '#FFF0C0', back: '#8A5A18', fin: '#8A5A18' }, eyes: [{ x: .02, y: -.2, r: .028 }], sw: { amp: .05, k: 1, pow: 1.8 },
    build: function (s) { return [Sm(TAIL.shark(1.1), 'fin', { z: -1 }), D(s, .3, .52, .22, .62), P([[.3, .1], [.44, .38], [.52, .1]], 'fin', { z: -1 }), V(s, .68, .78, .08),
      P([[-.05, -.26], [.08, -.28], [.1, .2], [.08, .24], [-.05, .22]], '#B07818'), P([[-.05, -.26], [.08, -.28], [.08, -.2], [-.05, -.18]], '#FFE27A', { noink: 1 }),
      bar(.26, .03, '#8A5A18'), bar(.32, .03, '#8A5A18'), bar(.38, .03, '#8A5A18')]; } });
  make({ id: 'turtle', name: 'Chart Turtle', tier: 4, px: 190, kg: [40, 160], top: [0, .2, .3, .32, .28, .16, .04], bot: [0, .1, .14, .15, .13, .08, .03],
    c: { body: '#3E9A5A', belly: '#E8D9A0', back: '#1E5E34', fin: '#5AC47A' }, eyes: [{ x: -.1, y: -.03, r: .034 }], sw: { amp: .015, k: .6, pow: 2 },
    build: function (s) { return [Sm([[-.2, -.02], [-.14, -.11], [.02, -.1], [.08, .03], [-.04, .09], [-.17, .07]], '#5AC47A', { z: -1 }),
      Sm([[.18, .08], [.0, .36], [.2, .44], [.38, .12]], '#5AC47A', { z: -1 }), Sm([[.7, .08], [.76, .28], [.92, .25], [.86, .06]], '#5AC47A', { z: -1 }), P([[.96, 0], [1.1, .03], [.97, .06]], '#5AC47A', { z: -1 }),
      dot(.5, -.1, .27, '#E8D9A0', { clip: 1 }), P([[.4, -.24], [.46, -.24], [.62, -.0], [.56, -.0]], '#E23A3A', { clip: 1, noink: 1 }), P([[.56, -.24], [.62, -.24], [.46, -.0], [.4, -.0]], '#E23A3A', { clip: 1, noink: 1 }),
      dot(.3, -.2, .035, '#6A4222', { clip: 1, noink: 1 }), dot(.72, -.18, .035, '#6A4222', { clip: 1, noink: 1 })]; } });
  make({ id: 'galleon', name: 'Galleon Whale', tier: 5, px: 480, kg: [9000, 30000], top: [.06, .17, .2, .19, .15, .09, .03], bot: [.1, .2, .22, .2, .14, .07, .03],
    c: { body: '#2A3E6E', belly: '#C8D6EE', back: '#141E3E', fin: '#141E3E' }, eyes: [{ x: .12, y: .03, r: .022 }], sw: { amp: .035, k: .8, pow: 2 },
    build: function (s) { return [Sm(TAIL.fork(1.3), 'fin', { z: -1 }), P([[.34, .16], [.44, .42], [.56, .16]], 'fin', { z: -1 }),
      P([[.35, -.16], [.375, -.16], [.375, -.66], [.35, -.66]], '#6A4222', { z: -1 }), P([[.22, -.56], [.5, -.56], [.53, -.28], [.2, -.28]], '#FFF3D6', { z: -1 }), P([[.24, -.44], [.5, -.44], [.5, -.4], [.24, -.4]], '#E23A3A', { z: -1, noink: 1 }),
      P([[.61, -.13], [.635, -.13], [.635, -.5], [.61, -.5]], '#6A4222', { z: -1 }), P([[.52, -.44], [.72, -.44], [.74, -.22], [.5, -.22]], '#FFF3D6', { z: -1 }),
      P([[.375, -.66], [.49, -.72], [.375, -.78]], '#E23A3A', { z: -1 }),
      dot(.3, .0, .028, '#0B1730', { clip: 1, noink: 1 }), dot(.42, .0, .028, '#0B1730', { clip: 1, noink: 1 }), dot(.54, .0, .028, '#0B1730', { clip: 1, noink: 1 }), dot(.66, .0, .026, '#0B1730', { clip: 1, noink: 1 })]; } });
  make({ id: 'eclipse', name: 'Eclipse Sunfish', tier: 6, px: 360, kg: [1500, 4000], top: [.05, .3, .42, .46, .44, .4, .3], bot: [.05, .3, .42, .46, .44, .4, .3], shine: 0,
    c: { body: '#1A2036', belly: '#262E4A', back: '#080A14', fin: '#1A2036' }, eyes: [{ x: .13, y: -.1, r: .036 }], sw: { amp: .015, k: .6, pow: 2 }, lights: [{ x: .52, y: 0, r: .3, col: '#FFD24A' }],
    build: function (s) { return [P([[.58, -.4], [.72, -1.0], [.86, -.4]], '#1A2036', { z: -1 }), P([[.58, .4], [.72, 1.0], [.86, .4]], '#1A2036', { z: -1 }),
      Sm([[.96, -.32], [1.08, -.22], [1.11, 0], [1.08, .22], [.96, .32]], '#3A4470', { z: -1 }),
      dot(.52, 0, .29, '#FFD24A', { clip: 1, noink: 1 }), dot(.52, 0, .235, '#FFF6C8', { clip: 1, noink: 1 }), dot(.52, 0, .2, '#080A14', { clip: 1, noink: 1 }),
      dot(.3, -.32, .02, '#FFFFFF', { clip: 1, noink: 1 }), dot(.8, .3, .02, '#FFFFFF', { clip: 1, noink: 1 }), dot(.84, -.26, .016, '#FFFFFF', { clip: 1, noink: 1 }), dot(.24, .28, .016, '#FFFFFF', { clip: 1, noink: 1 })]; } });
  // THE DEEP ONES: each lives in one of the three deepest zones and nowhere above it (`zone` = the shallowest zone it is found in)
  make({ id: 'cinder', name: 'Cinder Grouper', tier: 4, zone: 7, px: 300, kg: [90, 380], top: [.12, .26, .32, .31, .24, .13, .05], bot: [.12, .24, .29, .27, .2, .11, .05], shine: 0,
    c: { body: '#1E1012', belly: '#3A1A16', back: '#0A0506', fin: '#2A1210' }, eyes: [{ x: .14, y: -.1, r: .034, col: '#FFD24A' }], sw: { amp: .04, k: .9, pow: 2 }, lights: [{ x: .45, y: 0, r: .4, col: '#FF5A1E' }],
    build: function (s) { var a = [Sm(TAIL.pad(1.15), 'fin', { z: -1 }), D(s, .28, .6, .2, .5), V(s, .5, .64, .1), P([[.3, .08], [.42, .3], [.5, .08]], 'fin', { z: -1 })], i;
      for (i = 0; i < 6; i++) { a.push(P([[.24 + i * .1, -.2 + (i % 2) * .1], [.3 + i * .1, -.02 + (i % 3) * .05], [.27 + i * .1, .16 - (i % 2) * .08], [.25 + i * .1, .02]], '#FF5A1E', { clip: 1, noink: 1 })); a.push(dot(.27 + i * .1, -.02 + (i % 3) * .04, .014, '#FFE08A', { clip: 1, noink: 1 })); }
      return a; } });
  make({ id: 'wraith', name: 'Bonefin Wraith', tier: 5, zone: 8, px: 340, kg: [40, 160], top: [.08, .17, .2, .19, .15, .09, .04], bot: [.08, .16, .19, .17, .12, .07, .03], shine: 0,
    c: { body: '#16302E', belly: '#1E3E3A', back: '#0A1A1C', fin: '#2E5E58' }, eyes: [{ x: .1, y: -.05, r: .04, col: '#8CFFE0' }], sw: { amp: .06, k: 1.1, pow: 1.8 }, lights: [{ x: .1, y: -.05, r: .3, col: '#8CFFE0' }],
    build: function (s) { var a = [Sm(TAIL.pad(1.25), 'fin', { z: -1 }), D(s, .3, .55, .16, .5), V(s, .5, .62, .08), P([[.18, -.012], [.92, -.012], [.92, .012], [.18, .012]], '#E8F4E4', { clip: 1, noink: 1 })], i;
      for (i = 0; i < 9; i++) { a.push(P([[.24 + i * .07, -.13 + i * .008], [.255 + i * .07, -.13 + i * .008], [.265 + i * .07, .12 - i * .008], [.25 + i * .07, .12 - i * .008]], '#E8F4E4', { clip: 1, noink: 1 })); }
      a.push(P([[.02, .02], [.2, .0], [.2, .07], [.04, .08]], '#E8F4E4', { clip: 1, noink: 1 })); return a; } });
  make({ id: 'voidmaw', name: 'Starless Maw', tier: 6, zone: 9, px: 420, kg: [3000, 9000], top: [.14, .24, .26, .22, .15, .08, .03], bot: [.2, .3, .28, .2, .12, .06, .03], shine: 0,
    c: { body: '#0A0818', belly: '#120E28', back: '#030208', fin: '#1E1648' }, eyes: [{ x: .1, y: -.13, r: .03, col: '#C9B8FF' }, { x: .17, y: -.16, r: .02, col: '#C9B8FF' }, { x: .23, y: -.15, r: .014, col: '#C9B8FF' }], sw: { amp: .05, k: .8, pow: 2 }, lights: [{ x: .5, y: 0, r: .5, col: '#6A4AE0' }],
    build: function (s) { var a = [Sm(TAIL.shark(1.2), 'fin', { z: -1 }), D(s, .3, .6, .24, .5), V(s, .55, .7, .1), P([[.3, .12], [.46, .42], [.56, .12]], 'fin', { z: -1 }), Sm([[.0, .04], [.1, .1], [.26, .12], [.3, .2], [.12, .24], [.0, .16]], '#05030E', { clip: 1 })], i;
      for (i = 0; i < 6; i++) a.push(P([[.03 + i * .045, .05 + i * .012], [.05 + i * .045, .15 + i * .008], [.07 + i * .045, .055 + i * .012]], '#FFFFFF', { noink: 1 }));
      for (i = 0; i < 12; i++) a.push(dot(.34 + (i * .37 % .6), -.15 + (i * .23 % .3), i % 4 ? .01 : .018, i % 3 ? '#FFFFFF' : '#A99CFF', { clip: 1, noink: 1 }));
      for (i = 0; i < 6; i++) a.push(dot(.4 + i * .09, .0, .02, '#A99CFF', { clip: 1, noink: 1 })); return a; } });
  // SIX MORE, one for each of the zones 1 to 6 (zone = the shallowest zone it is found in). Picked from 19 candidates: lab/creatures/ (cand.js, z*_variants.png, final.png)
  function circ(cx, cy, r, n) { var a = [], i; n = n || 40; for (i = 0; i < n; i++) a.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * r]); return a; }
  // a claw: a palm and two fingers that point along `ang` (degrees, 180 = to the left)
  function claw(cx, cy, r, ang, f, o) { var a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); function T(u, v) { return [cx + (u * c - v * s) * r, cy + (u * s + v * c) * r]; }
    return [dot(cx, cy, r, f, o), P([T(.2, -1), T(2.3, -.7), T(.7, -.12)], f, o), P([T(.2, 1), T(2.0, .55), T(.7, .12)], f, o)]; }
  make({ id: 'crab', name: 'Cutpurse Crab', tier: 1, zone: 1, px: 108, kg: [.3, 1.6], top: [0, .17, .24, .26, .24, .17, 0], bot: [0, .1, .15, .16, .15, .1, 0], shade: [.09, .34], shine: 0,
    c: { body: '#E8503A', belly: '#FF9460', back: '#B02A20', fin: '#C8382A' }, eyes: [{ x: .37, y: -.38, r: .05 }, { x: .63, y: -.38, r: .05 }], sw: { amp: 0, sway: .05 },
    build: function (s) { var a = [P([[.35, -.2], [.4, -.2], [.4, -.37], [.35, -.37]], 'back', { z: -1 }), P([[.6, -.2], [.65, -.2], [.65, -.37], [.6, -.37]], 'back', { z: -1 })];
      [[.2, .08, .04, .2, -.06, .36], [.3, .12, .2, .28, .12, .44], [.42, .14, .38, .3, .36, .46]].forEach(function (l) { a.push(arm([[l[0], l[1]], [l[2], l[3]], [l[4], l[5]]], .036, .014, 'fin', { z: -1 }), arm([[1 - l[0], l[1]], [1 - l[2], l[3]], [1 - l[4], l[5]]], .036, .014, 'fin', { z: -1 })); });
      a.push(arm([[.12, -.02], [-.08, -.06], [-.17, -.2]], .05, .045, 'fin', { z: -1 }), claw(-.19, -.32, .125, -62, 'body', { z: -1 }), dot(-.06, -.55, .075, '#FFC93C'), dot(-.075, -.565, .03, '#FFF6C8', { noink: 1, nosil: 1 }),
        arm([[.88, -.02], [1.05, -.05], [1.12, -.15]], .045, .04, 'fin', { z: -1 }), claw(1.14, -.25, .085, -118, 'body', { z: -1 }),
        P([[.3, .075], [.7, .075], [.66, .1], [.34, .1]], '#B02A20', { clip: 1 }), dot(.28, -.06, .028, '#FFB48A', { clip: 1 }), dot(.5, -.13, .034, '#FFB48A', { clip: 1 }), dot(.72, -.06, .028, '#FFB48A', { clip: 1 })); return a; } });
  make({ id: 'manowar', name: "Royal Man-o'-War", tier: 2, zone: 2, px: 132, kg: [1, 6], shine: 0,
    c: { body: '#8CC8FF', belly: '#C8E6FF', back: '#3E7EDC', fin: '#FF7AC0' }, eyes: [{ x: .2, y: -.06, r: .055 }], sw: { amp: 0, sway: .1 },
    build: function (s) { var a = [], i, cols = ['#5A4AD0', '#8C7CFF', '#FF7AC0'], pk = [[.2, -.44], [.36, -.6], [.56, -.68], [.74, -.56], [.87, -.36]];
      for (i = 0; i < 7; i++) { var x0 = .18 + i * .11, L = .72 + ((i * 7) % 4) * .17; a.push(arm([[x0, .04], [x0 + .06, .04 + L * .28], [x0 - .05, .04 + L * .55], [x0 + .05, .04 + L * .8], [x0 - .01, .04 + L]], .03, .012, cols[i % 3], { z: -1 })); }
      // the crest stands like a sail with ribs; the float is the hull
      a.push(P([[.08, -.14], [.12, -.3], [.2, -.44], [.28, -.4], [.36, -.6], [.46, -.52], [.56, -.68], [.65, -.54], [.74, -.56], [.8, -.4], [.87, -.36], [.94, -.1]], 'fin', { z: -1 }));
      pk.forEach(function (p, k) { var bx = .22 + k * .15; a.push(P([[bx - .012, -.16], [p[0] - .012, p[1] + .03], [p[0] + .012, p[1] + .03], [bx + .012, -.16]], '#D8409A', { z: -1, noink: 1, nosil: 1 })); });
      a.push(Sm([[-.03, -.04], [.14, -.2], [.42, -.27], [.72, -.24], [.96, -.12], [1.05, -.0], [.74, .09], [.3, .09]], 'body'), Sm([[.06, .03], [.3, .09], [.74, .09], [1.02, .0], [.74, .035], [.3, .03]], 'back', { noink: 1, nosil: 1 }),
        Sm([[.32, -.19], [.5, -.225], [.7, -.19], [.5, -.19]], '#FFFFFF', { noink: 1, nosil: 1 }), Sm([[.12, .06], [.24, .2], [.4, .13], [.6, .2], [.8, .13], [.92, .05]], '#5A4AD0', { z: -1 })); return a; } });
  make({ id: 'nautilus', name: 'Stowaway Nautilus', tier: 3, zone: 3, px: 150, kg: [1, 5], top: [.36, .36, .36, .36, .36, .36, .36], bot: [.36, .36, .36, .36, .36, .36, .36], shade: [.12, .52], shine: 0,
    c: { body: '#F6EAD0', belly: '#FFFAEC', back: '#D8C49A', fin: '#F0A868' }, eyes: [{ x: .25, y: .03, r: .05, col: '#FFE9A8' }], sw: { amp: 0, sway: .04 }, lights: [{ x: .25, y: .03, r: .25, col: '#C79BFF' }],
    build: function (s) { s.bodyQ = circ(.62, -.06, .36); var a = [], i, cx = .52, cy = .05;
      for (i = 0; i < 8; i++) { var an = -2.95 + i * .5, R = .8; a.push(P([[cx, cy], [cx + R * Math.cos(an), cy + R * Math.sin(an)], [cx + R * Math.cos(an + .2), cy + R * Math.sin(an + .2)]], '#C8502A', { clip: 1 })); }
      a.push(dot(cx, cy, .14, '#F6EAD0', { clip: 1 }), dot(cx + .02, cy + .01, .075, '#D8C49A', { clip: 1 }), dot(cx + .035, cy + .02, .03, '#8A3A1E', { clip: 1 }));
      for (i = 0; i < 6; i++) a.push(arm([[.2, .0 + i * .034], [.03, -.03 + i * .075], [-.14 + i * .034, .03 + i * .095]], .03, .012, i % 2 ? '#FFD9B0' : '#F0A868', {}));
      a.push(Sm([[.36, -.3], [.2, -.22], [.12, -.05], [.17, .15], [.36, .24], [.41, .0]], '#E8884A'), Sm([[.36, -.3], [.24, -.25], [.2, -.16], [.32, -.2]], '#B85A2A', { noink: 1, nosil: 1 }), P([[.3, .12], [.37, .14], [.36, .22], [.28, .19]], '#B85A2A', { noink: 1, nosil: 1 })); return a; } });
  make({ id: 'brasshat', name: 'Brass-Hat Octopus', tier: 3, zone: 4, px: 180, kg: [4, 20], top: [.32, .32, .32, .32, .32, .32, .32], bot: [.32, .32, .32, .32, .32, .32, .32], shade: [.1, .5], shine: 0,
    c: { body: '#D09A3A', belly: '#F0C868', back: '#8E6422', fin: '#3FB08A' }, eyes: [{ x: .3, y: -.09, r: .06, col: '#FFE9A8' }], sw: { amp: 0, sway: .05 },
    build: function (s) { s.bodyQ = circ(.42, -.08, .32); var a = [], i;
      for (i = 0; i < 6; i++) { var x = .2 + i * .09, sp = i - 2.2; a.push(arm([[x, .2], [x + sp * .07, .44], [x + sp * .17, .6], [x + sp * .27 + .03, .6], [x + sp * .31, .5], [x + sp * .27, .44]], .05, .02, i % 2 ? '#2E8E6E' : '#3FB08A', { z: -1 }, { f: '#C8F4DC', side: sp < 0 ? -1 : 1 })); }
      // the helmet: a valve on top, the stump of its air hose, a big window with the eye in it, a small side window, a bolted collar
      a.push(P([[.37, -.38], [.47, -.38], [.47, -.47], [.37, -.47]], '#8E6422', { z: -1 }), dot(.42, -.5, .055, '#FFC440', { z: -1 }), arm([[.64, -.3], [.78, -.46], [.9, -.44], [.94, -.34]], .04, .036, '#3A3F4C', { z: -1 }), P([[.9, -.36], [.98, -.36], [.99, -.31], [.89, -.31]], '#8E6422', { z: -1 }),
        dot(.3, -.1, .19, '#8E6422', { clip: 1 }), dot(.3, -.1, .145, '#12303A', { clip: 1 }), dot(.38, -.17, .03, '#5FA8B8', { clip: 1 }), dot(.64, -.14, .09, '#8E6422', { clip: 1 }), dot(.64, -.14, .055, '#12303A', { clip: 1 }),
        dot(.5, -.3, .018, '#FFE27A', { clip: 1 }), dot(.56, .06, .018, '#FFE27A', { clip: 1 }), dot(.7, -.0, .018, '#FFE27A', { clip: 1 }), dot(.2, -.3, .018, '#FFE27A', { clip: 1 }),
        P([[.12, .17], [.72, .17], [.77, .28], [.07, .28]], '#8E6422'), dot(.2, .225, .022, '#FFE27A', { noink: 1 }), dot(.42, .225, .022, '#FFE27A', { noink: 1 }), dot(.64, .225, .022, '#FFE27A', { noink: 1 })); return a; } });
  make({ id: 'dumbo', name: 'Deadlight Dumbo', tier: 4, zone: 5, px: 170, kg: [2, 12], top: [.3, .3, .3, .3, .3, .3, .3], bot: [.3, .3, .3, .3, .3, .3, .3], shade: [.1, .44], shine: 0,
    c: { body: '#4A2CB4', belly: '#7656E0', back: '#2A1470', fin: '#6A4AD8' }, eyes: [{ x: .32, y: -.02, r: .07, col: '#FFE9A8' }, { x: .66, y: -.02, r: .07, col: '#FFE9A8' }], sw: { amp: 0, sway: .05 }, lights: [{ x: .5, y: -.1, r: .7, col: '#7FF4FF' }],
    build: function (s) { s.bodyQ = smooth([[.5, -.44], [.78, -.33], [.92, -.05], [.9, .16], [.5, .2], [.1, .16], [.08, -.05], [.22, -.33]]); var a = [
      Sm([[.24, -.3], [.12, -.6], [-.03, -.54], [.03, -.34], [.14, -.22]], 'fin', { z: -1 }), Sm([[.76, -.3], [.88, -.6], [1.03, -.54], [.97, -.34], [.86, -.22]], 'fin', { z: -1 }),
      Sm([[.14, -.3], [.1, -.5], [.02, -.48], [.06, -.36]], '#9A80F4', { z: -1, noink: 1, nosil: 1 }), Sm([[.86, -.3], [.9, -.5], [.98, -.48], [.94, -.36]], '#9A80F4', { z: -1, noink: 1, nosil: 1 }),
      P([[.1, .1], [.02, .36], [.1, .46], [.2, .34], [.3, .5], [.4, .36], [.5, .52], [.6, .36], [.7, .5], [.8, .34], [.9, .46], [.98, .36], [.9, .1]], 'fin', { z: -1 })];
      [[.5, -.3, .03], [.36, -.24, .02], [.64, -.24, .02], [.2, -.1, .018], [.8, -.1, .018]].forEach(function (d) { a.push(dot(d[0], d[1], d[2], '#7FF4FF', { clip: 1 })); });
      a.push(P([[.44, .07], [.5, .1], [.56, .07], [.56, .09], [.5, .125], [.44, .09]], '#1A0A4A', { clip: 1 }));
      [[.1, .43], [.3, .47], [.5, .49], [.7, .47], [.9, .43]].forEach(function (d) { a.push(dot(d[0], d[1], .028, '#7FF4FF', { noink: 1 })); }); return a; } });
  make({ id: 'bonejaw', name: 'Dreadnought Bonejaw', tier: 5, zone: 6, px: 360, kg: [800, 3200], top: [.15, .24, .25, .2, .13, .07, .03], bot: [.13, .21, .21, .16, .1, .05, .03], shine: 0,
    c: { body: '#2A3350', belly: '#4A5678', back: '#141A30', fin: '#1E2540' }, eyes: [{ x: .12, y: -.08, r: .03, col: '#FF5A3C' }], sw: { amp: .045, k: .9, pow: 1.6, x0: .34 }, lights: [{ x: .12, y: -.08, r: .2, col: '#FF5A3C' }],
    build: function (s) { var a = [
      // no shark tail: the body runs out into a long eel tail with a low fin over and under it
      Sm([[.9, -.05], [1.05, -.1], [1.25, -.11], [1.46, -.03], [1.5, .0], [1.3, .05], [1.1, .09], [.9, .05]], 'fin', { z: -1 }), arm([[.94, 0], [1.15, 0], [1.4, 0]], .034, .012, 'body', { z: -1 }),
      P([[.46, -.17], [.56, -.31], [.7, -.1]], 'fin', { z: -1 }), P([[.62, .11], [.72, .2], [.78, .08]], 'fin', { z: -1 }), P([[.37, .12], [.5, .36], [.58, .12]], 'fin', { z: -1 }),
      // bone spikes on the neck plate
      P([[.2, -.22], [.25, -.36], [.29, -.22]], '#D9CFB4', { z: -1 }), P([[.29, -.22], [.35, -.34], [.38, -.2]], '#D9CFB4', { z: -1 }),
      P([[-.1, -.4], [.34, -.4], [.42, -.1], [.33, .0], [.4, .14], [.3, .4], [-.1, .4]], '#D9CFB4', { clip: 1 }), P([[-.1, .12], [.38, .12], [.3, .4], [-.1, .4]], '#B4A88A', { clip: 1 }),
      P([[.2, -.3], [.222, -.3], [.262, .12], [.24, .12]], '#8E8468', { clip: 1 }), P([[.24, -.02], [.4, -.03], [.4, -.008], [.24, .0]], '#8E8468', { clip: 1 }),
      dot(.12, -.08, .06, '#8E8468', { clip: 1 }), dot(.31, -.14, .016, '#8E8468', { clip: 1 }), dot(.33, .07, .016, '#8E8468', { clip: 1 }), dot(.29, .2, .016, '#6E6650', { clip: 1 }), dot(.07, -.17, .014, '#8E8468', { clip: 1 }),
      // the jaw: a dark gape and two pairs of bone blades that shut like shears
      P([[-.04, .015], [.25, .05], [.27, .09], [.25, .14], [-.04, .14]], '#0B1020', { clip: 1 }),
      P([[-.02, .01], [.02, .1], [.09, .03]], '#FFFFFF', { clip: 1 }), P([[.12, .035], [.16, .1], [.21, .05]], '#FFFFFF', { clip: 1 }), P([[.045, .145], [.1, .06], [.14, .145]], '#FFFFFF', { clip: 1 })]; return a; } });
  // TWELVE INVENTED ONES (owner, 2026-12-14: "make your own fish, like non existant irl ... GET REALLY CREATIVE"): things no sea has. Picked from 32 candidates: lab/creatures/ (cand2.js, fx1..fx3_variants.png, fx_final.png)
  function ring(cx, cy, r0, r1, f, o, ky) { var a = [], i, n = 28; ky = ky || 1; for (i = 0; i <= n; i++) a.push([cx + Math.cos(i / n * TAU) * r0, cy + Math.sin(i / n * TAU) * r0 * ky]); for (i = n; i >= 0; i--) a.push([cx + Math.cos(i / n * TAU) * r1, cy + Math.sin(i / n * TAU) * (r0 * ky - (r0 - r1))]); return Object.assign({ q: a, f: f }, o || {}); }
  function R(x0, y0, x1, y1, f, o) { return P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], f, o); }
  function B(h) { return [h, h, h, h, h, h, h]; }
  function star(cx, cy, r, f, o, n, k) { var a = [], i; n = n || 4; k = k || .38; for (i = 0; i < n * 2; i++) { var rr = i % 2 ? r * k : r, an = i / (n * 2) * TAU - Math.PI / 2; a.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]); } return Object.assign({ q: a, f: f }, o || {}); }
  function line(x0, y0, x1, y1, w, f, o) { var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; return P([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], f, o); }
  // a rope: a limb with slanted darker turns along it
  function rope(pts, w0, w1, f, f2, o) { var a = arm(pts, w0, w1, f, o), q = a[0].q, n = q.length / 2, i, out = [a[0]]; for (i = 1; i + 2 < n; i += 3) out.push(Object.assign({ q: [q[i], q[i + 1], q[2 * n - 1 - (i + 2)], q[2 * n - 1 - (i + 1)]], f: f2, noink: 1, nosil: 1 }, o || {})); return out; }
  function legs(a, L, f, w) { L.forEach(function (l) { a.push(arm([[l[0], l[1]], [l[2], l[3]], [l[4], l[5]]], w || .034, .012, f, { z: -1 })); }); }
  make({ id: 'paperboat', name: 'Paper-Boat Minnow', tier: 0, px: 100, kg: [.05, .2], top: B(.2), bot: B(.2), shade: [.03, .26], shine: 0,
    c: { body: '#F4F7FB', belly: '#C8D2E0', back: '#FFFFFF', fin: '#DDE4EE' }, eyes: [{ x: .22, y: .07, r: .05 }], sw: { amp: .03, k: .6, pow: 1.4 },
    build: function (s) { s.bodyQ = dense([[.0, -.02], [1.0, -.02], [.78, .2], [.22, .2]]);
      return [P([[.26, -.02], [.5, -.44], [.74, -.02]], '#FFFFFF', { z: -1 }), P([[.5, -.44], [.74, -.02], [.5, -.02]], '#D2DAE6', { z: -1, noink: 1 }), P([[.9, .04], [1.16, -.08], [1.12, .06], [1.16, .2]], '#DDE4EE', { z: -1 }),
        P([[.5, -.02], [.62, .2], [.38, .2]], '#DDE4EE', { clip: 1 }), line(.6, .05, .82, .05, .008, '#8A94A8', { clip: 1 }), line(.62, .1, .78, .1, .008, '#8A94A8', { clip: 1 }), R(.0, -.03, 1, .0, '#E23A3A', { clip: 1 })]; } });
  make({ id: 'keyfish', name: 'Skeleton-Key Fish', tier: 1, zone: 1, px: 170, kg: [.5, 3], shine: 0,
    c: { body: '#FFC93C', belly: '#FFE27A', back: '#B97A12', fin: '#27B3C4' }, eyes: [{ x: .15, y: 0, r: .045 }], sw: { amp: .04, k: 1, pow: 2 },
    build: function (s) { return [Sm(TAIL.fork(.9), 'fin', { z: -1 }), P([[.42, -.035], [.5, -.17], [.6, -.035]], 'fin', { z: -1 }),
      R(.26, -.04, .97, .04, 'body'), R(.26, .01, .97, .04, 'back', { noink: 1 }), R(.3, -.07, .35, .07, 'body'), R(.39, -.06, .42, .06, 'body'),
      P([[.7, .03], [.7, .22], [.77, .22], [.77, .12], [.81, .12], [.81, .22], [.9, .22], [.9, .03]], 'body'),
      ring(.15, 0, .17, .085, 'body'), dot(.02, 0, .04, 'belly', { noink: 1 }), dot(.15, -.13, .03, 'belly', { noink: 1 }), dot(.15, .13, .03, 'back', { noink: 1 })]; } });
  make({ id: 'roguewave', name: 'Rogue-Wave Roller', tier: 2, zone: 2, px: 200, kg: [20, 90], top: B(.4), bot: B(.24), shade: [.08, .5], shine: 0,
    c: { body: '#2D7BE5', belly: '#2458C8', back: '#5FC8FF', fin: '#FFFFFF' }, eyes: [{ x: .5, y: -.02, r: .045 }], sw: { amp: .02, k: .6, pow: 1.4 },
    build: function (s) { s.bodyQ = smooth([[1.02, .22], [.98, -.0], [.9, -.2], [.76, -.36], [.56, -.44], [.34, -.4], [.2, -.26], [.16, -.08], [.26, -.14], [.4, -.24], [.54, -.2], [.56, -.06], [.44, .08], [.2, .13], [-.04, .16], [-.06, .23], [.5, .26]]);
      var a = []; [[.76, -.38, .06], [.64, -.44, .065], [.5, -.46, .07], [.38, -.42, .07], [.26, -.34, .07], [.18, -.22, .065], [.14, -.08, .06], [.2, -.02, .04], [.08, -.16, .03], [-.04, .12, .05], [.06, .1, .04]].forEach(function (d) { a.push(dot(d[0], d[1], d[2], '#FFFFFF')); });
      a.push(line(.7, .0, .92, .08, .012, '#5FC8FF', { clip: 1 }), line(.6, .12, .9, .17, .012, '#5FC8FF', { clip: 1 })); return a; } });
  make({ id: 'compassray', name: 'Compass-Rose Ray', tier: 3, zone: 3, px: 220, kg: [30, 140], shine: 0,
    c: { body: '#F4E6C0', belly: '#F4E6C0', back: '#1D3A6E', fin: '#D09A3A' }, eyes: [{ x: .3, y: -.1, r: .034, col: '#FFD23E' }, { x: .3, y: .1, r: .034, col: '#FFD23E' }], sw: { amp: .025, k: .6, pow: 1.4, x0: .5 }, lights: [{ x: .46, y: 0, r: .3, col: '#FFD76A' }],
    build: function (s) { var a = [arm([[.9, 0], [1.15, .02], [1.4, -.03], [1.6, .03]], .022, .008, '#1D3A6E', { z: -1 }), ring(.46, 0, .3, .25, 'fin', { z: -1 })], i, cx = .46;
      for (i = 0; i < 8; i++) { var an = i * Math.PI / 4, L = i % 2 ? .27 : (i === 4 ? .54 : .48), w = i % 2 ? .07 : .1, c = Math.cos(an), sn = Math.sin(an), tip = [cx + c * L, sn * L], l = [cx - sn * w, c * w], r = [cx + sn * w, -c * w];
        a.push(P([[cx, 0], l, tip], i === 4 ? '#E23A3A' : '#F4E6C0', { z: i % 2 ? -1 : 0 }), P([[cx, 0], r, tip], i === 4 ? '#9A1E1E' : '#1D3A6E', { z: i % 2 ? -1 : 0, noink: 1 })); }
      a.push(dot(cx, 0, .06, '#FFC93C'), dot(cx, 0, .025, '#8E6422', { noink: 1 })); return a; } });
  make({ id: 'chandelier', name: 'Ballroom Chandelier Jelly', tier: 3, zone: 4, px: 170, kg: [3, 15], shine: 0,
    c: { body: '#FFC93C', belly: '#B97A12', back: '#FFE27A', fin: '#BFF4FF' }, eyes: [{ x: .42, y: -.27, r: .04 }, { x: .58, y: -.27, r: .04 }], sw: { amp: 0, sway: .06 }, lights: [{ x: .5, y: -.5, r: .9, col: '#FFD76A' }],
    build: function (s) { var a = [R(.485, -.86, .515, -.56, '#B97A12', { z: -1 }), dot(.5, -.9, .04, '#B97A12', { z: -1 })], i;
      [[.14, .34], [.32, .62], [.5, .8], [.68, .62], [.86, .34]].forEach(function (t, k) { a.push(line(t[0], -.2, t[0], -.2 + t[1], .01, '#BFF4FF', { z: -1 })); a.push(star(t[0], -.2 + t[1] * .5, .04, '#FFFFFF', { z: -1 }), P([[t[0], -.2 + t[1] - .02], [t[0] + .05, -.2 + t[1] + .07], [t[0], -.2 + t[1] + .16], [t[0] - .05, -.2 + t[1] + .07]], k % 2 ? '#7FE3FF' : '#BFF4FF', { z: -1 })); });
      [.1, .3, .7, .9].forEach(function (x) { a.push(R(x - .03, -.48, x + .03, -.3, '#FFF6E6'), Sm([[x - .035, -.5], [x, -.64], [x + .035, -.5], [x, -.47]], '#FF7A1E'), dot(x, -.52, .018, '#FFE27A', { noink: 1 })); });
      a.push(Sm([[.04, -.3], [.5, -.4], [.96, -.3], [.96, -.2], [.5, -.12], [.04, -.2]], 'body'), Sm([[.36, -.44], [.5, -.6], [.64, -.44], [.5, -.38]], 'body'), Sm([[.1, -.2], [.5, -.12], [.9, -.2], [.5, -.16]], 'belly', { noink: 1 }), dot(.2, -.26, .02, '#E23A3A', { noink: 1 }), dot(.8, -.26, .02, '#E23A3A', { noink: 1 })); return a; } });
  make({ id: 'lighthouse', name: 'Lighthouse Hermit', tier: 4, zone: 5, px: 150, kg: [6, 30], top: B(.5), bot: B(.5), shade: [.03, 2], shine: 0,
    c: { body: '#F4F0E6', belly: '#F4F0E6', back: '#C4C0D0', fin: '#E8503A' }, eyes: [{ x: .3, y: .25, r: .05 }, { x: .46, y: .25, r: .05 }], sw: { amp: 0, sway: .03 }, lights: [{ x: .5, y: -.85, r: .7, col: '#FFE27A' }],
    build: function (s) { s.bodyQ = dense([[.36, -.75], [.64, -.75], [.76, .15], [.24, .15]]); var a = [P([[.4, -.9], [-.5, -1.08], [-.5, -.66], [.4, -.8]], '#FFF3B0', { z: -1, noink: 1 })];
      a.push(Sm([[.16, .12], [.5, .08], [.84, .12], [.88, .28], [.5, .36], [.12, .28]], 'fin', { z: -1 }));
      legs(a, [[.2, .26, .06, .36, -.02, .52], [.3, .3, .22, .44, .2, .58], [.7, .3, .78, .44, .8, .58], [.8, .26, .94, .36, 1.02, .52]], '#C8382A');
      a.push(claw(-.02, .16, .1, 180, 'fin', { z: -1 }), claw(1.02, .16, .08, 0, 'fin', { z: -1 }),
        R(.2, -.76, .8, -.56, '#E23A3A', { clip: 1 }), R(.2, -.36, .8, -.16, '#E23A3A', { clip: 1 }), R(.2, .04, .8, .2, '#E23A3A', { clip: 1 }), R(.47, -.5, .53, -.42, '#1D3A6E', { clip: 1 }), R(.47, -.1, .53, -.02, '#1D3A6E', { clip: 1 }),
        R(.38, -.92, .62, -.75, '#FFE27A'), R(.48, -.92, .52, -.75, '#3A3F4C', { noink: 1 }), R(.3, -.78, .7, -.73, '#3A3F4C'), P([[.33, -.92], [.5, -1.1], [.67, -.92]], '#E23A3A'), dot(.5, -1.12, .03, '#FFC440')); return a; } });
  make({ id: 'squall', name: 'Squall-Cloud Ray', tier: 4, zone: 6, px: 220, kg: [40, 180], top: B(.22), bot: B(.12), shade: [.1, .3], shine: 0,
    c: { body: '#9AA3B8', belly: '#5A6278', back: '#E8EDF6', fin: '#FFE23E' }, eyes: [{ x: .16, y: -.03, r: .04, col: '#FFE23E', lid: 20, open: .3, lidCol: '#5A6278' }], sw: { amp: .03, k: .7, pow: 1.4, x0: .5 }, lights: [{ x: 1.3, y: 0, r: .4, col: '#FFE23E' }],
    build: function (s) { s.bodyQ = smooth([[.02, .0], [.1, -.14], [.22, -.15], [.32, -.28], [.5, -.3], [.6, -.2], [.76, -.22], [.9, -.1], [.96, .02], [.8, .1], [.5, .12], [.2, .1]]); var a = [], i;
      for (i = 0; i < 9; i++) { var x = .12 + i * .09, y = .16 + (i % 3) * .1; a.push(line(x, y, x + .04, y + .12, .011, '#5FC8FF', { z: -1 })); a.push(line(x + .05, y + .2, x + .09, y + .3, .011, '#3C96FF', { z: -1 })); }
      a.push(P([[.92, -.04], [1.16, -.15], [1.13, -.03], [1.36, -.11], [1.3, .02], [1.58, -.01], [1.26, .11], [1.3, .03], [1.06, .1], [1.1, .0], [.92, .05]], 'fin', { z: -1 })); return a; } });
  make({ id: 'brig', name: 'Bottled Brig', tier: 5, zone: 7, px: 240, kg: [8, 40], top: B(.2), bot: B(.2), shade: [.04, .3], shine: 0,
    c: { body: '#BFEFE6', belly: '#8ED8CC', back: '#E6FFF8', fin: '#4FB8A8' }, eyes: [{ x: .26, y: -.01, r: .03 }], sw: { amp: .035, k: .9, pow: 2 },
    build: function (s) { s.bodyQ = dense([[.0, -.05], [.16, -.05], [.26, -.08], [.36, -.2], [.9, -.2], [.98, -.14], [.98, .14], [.9, .2], [.36, .2], [.26, .08], [.16, .05], [.0, .05]]);
      return [Sm(TAIL.fork(1), 'fin', { z: -1 }), P([[.5, -.2], [.6, -.33], [.72, -.2]], 'fin', { z: -1 }), P([[.5, .2], [.6, .32], [.7, .2]], 'fin', { z: -1 }),
        R(.3, .09, 1, .3, '#3C96FF', { clip: 1 }), R(.3, .09, 1, .115, '#BFE6FF', { clip: 1 }),
        P([[.48, .04], [.86, .04], [.8, .13], [.54, .13]], '#6A4222', { clip: 1 }), R(.585, -.16, .6, .04, '#3A2816', { clip: 1 }), R(.725, -.13, .74, .04, '#3A2816', { clip: 1 }),
        P([[.52, -.14], [.66, -.14], [.68, -.02], [.5, -.02]], '#FFF3D6', { clip: 1 }), P([[.68, -.11], [.8, -.11], [.82, -.01], [.66, -.01]], '#FFF3D6', { clip: 1 }), P([[.6, -.19], [.68, -.165], [.6, -.14]], '#E23A3A', { clip: 1 }),
        line(.4, -.15, .86, -.15, .012, '#FFFFFF', { clip: 1 }), R(-.07, -.045, .03, .045, '#B8834A'), R(.03, -.06, .06, .06, '#8ED8CC')]; } });
  make({ id: 'ropedragon', name: 'Knotted Hawser Dragon', tier: 5, zone: 8, px: 330, kg: [60, 240], shine: 0,
    c: { body: '#D8B57A', belly: '#F1DDB0', back: '#9A7440', fin: '#E23A3A' }, eyes: [{ x: -.04, y: -.035, r: .026, col: '#FFE9A8' }], sw: { amp: .045, k: 1.2, pow: .9, x0: .1 },
    build: function (s) { var a = [], i;
      a = a.concat(rope([[.0, 0], [.2, -.02], [.42, .1], [.62, -.06], [.56, -.27], [.4, -.24], [.4, -.04], [.58, .1], [.8, .05], [1.0, -.04], [1.2, .02]], .055, .03, 'body', 'back', {}));
      a.push(P([[1.18, .0], [1.36, -.12], [1.3, .0]], 'belly'), P([[1.18, .02], [1.4, .04], [1.26, .06]], 'belly'), P([[1.18, .03], [1.34, .18], [1.24, .08]], 'belly'), R(1.14, -.045, 1.2, .07, 'fin'),
        Sm([[.04, -.07], [-.08, -.085], [-.2, -.03], [-.22, .03], [-.08, .075], [.04, .07]], 'body'), P([[-.2, .03], [-.06, .03], [-.04, .05], [-.18, .06]], '#3A1420', { noink: 1 }), P([[-.17, .03], [-.155, .065], [-.14, .03]], '#FFFFFF', { noink: 1 }), P([[-.11, .03], [-.095, .06], [-.08, .03]], '#FFFFFF', { noink: 1 }),
        arm([[.0, -.06], [.08, -.2], [.2, -.24]], .022, .006, 'belly', { z: -1 }), arm([[-.03, -.07], [.02, -.17], [.1, -.2]], .018, .006, 'back', { z: -1 }), arm([[-.2, .0], [-.3, .06], [-.28, .17]], .012, .005, 'fin', { z: -1 }), R(.06, -.075, .11, .075, 'fin')); return a; } });
  make({ id: 'caldera', name: 'Caldera Turtle', tier: 6, zone: 7, px: 300, kg: [600, 2400], top: [0, .12, .27, .44, .27, .12, .03], bot: [0, .1, .14, .15, .13, .08, .03], shine: 0,
    c: { body: '#3E2C2A', belly: '#D8A868', back: '#1E1412', fin: '#6A4034' }, eyes: [{ x: -.1, y: -.03, r: .034, col: '#FFD24A' }], sw: { amp: .015, k: .6, pow: 2 }, lights: [{ x: .5, y: -.4, r: .6, col: '#FF5A1E' }],
    build: function (s) { return [Sm([[-.2, -.02], [-.14, -.11], [.02, -.1], [.08, .03], [-.04, .09], [-.17, .07]], 'fin', { z: -1 }),
      Sm([[.18, .08], [.0, .36], [.2, .44], [.38, .12]], 'fin', { z: -1 }), Sm([[.7, .08], [.76, .28], [.92, .25], [.86, .06]], 'fin', { z: -1 }), P([[.96, 0], [1.1, .03], [.97, .06]], 'fin', { z: -1 }),
      dot(.6, -.68, .05, '#8A8490', { z: -1 }), dot(.68, -.76, .065, '#9A94A0', { z: -1 }), dot(.8, -.84, .08, '#AAA4B0', { z: -1 }),
      P([[.44, -.47], [.47, -.6], [.5, -.5], [.53, -.64], [.56, -.47]], '#FF7A1E', { z: -1 }), P([[.4, -.6], [.6, -.6], [.57, -.3], [.43, -.3]], '#FF7A1E', { clip: 1 }), P([[.45, -.6], [.55, -.6], [.53, -.36], [.47, -.36]], '#FFE08A', { clip: 1 }),
      P([[.44, -.32], [.48, -.32], [.4, -.1], [.3, .0], [.34, -.12]], '#FF5A1E', { clip: 1 }), P([[.52, -.32], [.56, -.32], [.62, -.14], [.74, -.04], [.6, -.08]], '#FF5A1E', { clip: 1 }), P([[.49, -.32], [.52, -.32], [.52, -.04], [.49, -.08]], '#FF7A1E', { clip: 1 }),
      dot(.24, -.06, .02, '#FF5A1E', { clip: 1 }), dot(.8, -.02, .02, '#FF5A1E', { clip: 1 })]; } });
  make({ id: 'emptycoat', name: 'The Empty Coat', tier: 6, zone: 8, px: 190, kg: [40, 120], top: B(.5), bot: B(.5), shade: [.06, 2], shine: 0,
    c: { body: '#2E6E66', belly: '#2E6E66', back: '#1A4A46', fin: '#1A4A46' }, eyes: [{ x: .4, y: -.5, r: .045, col: '#8CFFE0', pupil: '#E8FFF8' }, { x: .6, y: -.5, r: .045, col: '#8CFFE0', pupil: '#E8FFF8' }], sw: { amp: 0, sway: .06 }, lights: [{ x: .5, y: -.5, r: .5, col: '#8CFFE0' }],
    build: function (s) { s.bodyQ = dense([[.3, -.4], [.42, -.36], [.5, -.3], [.58, -.36], [.7, -.4], [.86, -.3], [.92, .2], [1.0, .62], [.86, .54], [.74, .66], [.62, .56], [.5, .68], [.38, .56], [.26, .66], [.14, .54], [.0, .62], [.08, .2], [.14, -.3]]);
      var a = [arm([[.16, -.26], [-.04, -.02], [-.12, .26]], .075, .065, 'body', { z: -1 }), R(-.2, .22, -.04, .3, '#E8F4E4', { z: -1 }), arm([[.84, -.26], [1.04, -.02], [1.12, .26]], .075, .065, 'body', { z: -1 }), R(1.04, .22, 1.2, .3, '#E8F4E4', { z: -1 }),
        P([[.5, -.3], [.6, .7], [.4, .7]], '#0A1A1C', { clip: 1 }), P([[.3, -.4], [.5, -.3], [.4, -.06]], '#3E8E82', { clip: 1 }), P([[.7, -.4], [.5, -.3], [.6, -.06]], '#3E8E82', { clip: 1 }),
        P([[.06, -.7], [.3, -.76], [.5, -1.0], [.7, -.76], [.94, -.7], [.5, -.6]], '#245E56'), line(.08, -.69, .5, -.6, .02, '#E8F4E4', { noink: 1 }), line(.5, -.6, .92, -.69, .02, '#E8F4E4', { noink: 1 }), dot(.5, -.8, .045, '#E8F4E4', { noink: 1 }), R(.47, -.78, .53, -.72, '#E8F4E4', { noink: 1 }), Sm([[.72, -.78], [.9, -1.0], [1.02, -.96], [.92, -.8], [.8, -.72]], '#8CFFE0', { z: -1 })], i;
      for (i = 0; i < 4; i++) a.push(dot(.34 - i * .012, .02 + i * .13, .022, '#FFE27A', { clip: 1 }), dot(.66 + i * .012, .02 + i * .13, .022, '#FFE27A', { clip: 1 })); return a; } });
  make({ id: 'starserpent', name: 'Constellation Serpent', tier: 6, zone: 9, px: 400, kg: [2000, 8000], shine: 0, pix: { tones: false },
    c: { body: '#FFFFFF', belly: '#FFFFFF', back: '#FFFFFF', fin: '#A99CFF' }, eyes: [], sw: { amp: .04, k: 1.1, pow: .9 }, lights: [{ x: 0, y: 0, r: .25, col: '#A99CFF' }, { x: .45, y: .1, r: .2, col: '#7FE3FF' }, { x: .9, y: -.02, r: .2, col: '#A99CFF' }, { x: 1.33, y: -.06, r: .18, col: '#7FE3FF' }],
    build: function (s) { var N = [[0, 0], [.14, -.1], [.3, -.02], [.45, .1], [.6, .0], [.75, -.1], [.9, -.02], [1.05, .08], [1.2, 0], [1.33, -.06]], a = [], i, w = .011, lc = '#6A5AD0';
      for (i = 0; i < N.length - 1; i++) a.push(line(N[i][0], N[i][1], N[i + 1][0], N[i + 1][1], w, lc, { noink: 1 }));
      [[0, 0, -.14, -.05], [-.14, -.05, -.05, .08], [-.05, .08, 0, 0], [0, 0, .02, -.16], [.14, -.1, .02, -.16], [.3, -.02, .34, -.24], [.34, -.24, .45, .1], [.75, -.1, .82, -.26], [.82, -.26, .9, -.02], [.45, .1, .5, .26], [.5, .26, .6, 0]].forEach(function (l) { a.push(line(l[0], l[1], l[2], l[3], w, lc, { noink: 1 })); });
      N.forEach(function (n, k) { a.push(star(n[0], n[1], k === 0 ? .07 : (k % 3 === 0 ? .055 : .04), k % 2 ? '#BFF4FF' : '#FFFFFF', { noink: 1 })); });
      [[-.14, -.05, .04], [-.05, .08, .03], [.02, -.16, .035], [.34, -.24, .045], [.82, -.26, .04], [.5, .26, .04]].forEach(function (n) { a.push(star(n[0], n[1], n[2], '#C9B8FF', { noink: 1 })); }); return a; } });
  make({ id: 'boot', name: 'Old Boot', kind: 'junk', px: 90, sw: { amp: 0 }, ink: .014, c: { body: '#7A5A3A', belly: '#7A5A3A', back: '#7A5A3A', fin: '#4E3822' }, eyes: [{ x: .5, y: -.5, r: .045 }, { x: .64, y: -.52, r: .045 }],
    build: function () { return [Sm([[.38, -.5], [.5, -.62], [.64, -.64], [.78, -.52], [.6, -.44]], '#E2543A', { z: -1 }), P([[.76, -.56], [.92, -.74], [.9, -.6], [1.0, -.62], [.86, -.48]], '#E2543A', { z: -1 }),
      Sm([[.3, -.46], [.8, -.46], [.82, -.1], [.78, .2], [.74, .3], [.1, .3], [-.02, .22], [.02, .08], [.3, -.02]], 'body'), P([[-.02, .24], [.76, .24], [.76, .33], [-.02, .33]], '#3A2816'), P([[.3, -.46], [.8, -.46], [.8, -.36], [.3, -.36]], '#9A7650', { noink: 1 }),
      dot(.4, -.12, .02, '#3A2816', { noink: 1 }), dot(.42, .0, .02, '#3A2816', { noink: 1 }), P([[.14, .12], [.3, .08], [.3, .12], [.14, .16]], '#5E7F3A', { noink: 1 })]; } });
  make({ id: 'anchor', name: 'Rusty Anchor', kind: 'junk', px: 110, sw: { amp: 0 }, ink: .014, c: { body: '#8A4A2C', belly: '#8A4A2C', back: '#8A4A2C', fin: '#5E3320' }, eyes: [],
    build: function () { return [P([[.46, -.5], [.54, -.5], [.54, .34], [.46, .34]], 'body'), P([[.3, -.36], [.7, -.36], [.7, -.29], [.3, -.29]], 'body'), Sm([[.04, .04], [.12, .0], [.2, .22], [.5, .34], [.8, .22], [.88, .0], [.96, .04], [.9, .32], [.5, .5], [.1, .32]], 'body'),
      P([[.0, .1], [.1, -.06], [.2, .08]], '#5E3320'), P([[1.0, .1], [.9, -.06], [.8, .08]], '#5E3320'), dot(.5, -.56, .075, '#8A4A2C'), dot(.5, -.56, .035, '#0B1730', { noink: 1, nosil: 1 }), P([[.3, .2], [.42, .26], [.4, .32], [.28, .26]], '#5E7F3A', { noink: 1 })]; } });
  make({ id: 'poster', pix: { tones: false }, name: 'Soaked Wanted Poster', kind: 'junk', px: 100, sw: { amp: 0 }, ink: .014, c: { body: '#E9D7A6', belly: '#E9D7A6', back: '#E9D7A6', fin: '#B89A5A' }, eyes: [],
    build: function () { return [Sm([[.14, -.52], [.5, -.56], [.86, -.5], [.9, .0], [.86, .52], [.5, .56], [.16, .5], [.1, .0]], 'body'), P([[.24, -.42], [.76, -.42], [.76, -.31], [.24, -.31]], '#4A2A14', { noink: 1 }), P([[.26, -.26], [.74, -.26], [.74, .18], [.26, .18]], '#B89A5A', { noink: 1 }),
      dot(.5, -.1, .1, '#4A2A14', { noink: 1 }), Sm([[.32, .18], [.38, .04], [.62, .04], [.68, .18]], '#4A2A14', { noink: 1 }), P([[.28, .26], [.72, .26], [.72, .33], [.28, .33]], '#4A2A14', { noink: 1 }), P([[.34, .39], [.66, .39], [.66, .44], [.34, .44]], '#8A6A3A', { noink: 1 })]; } });
  make({ id: 'crate', pix: { tones: false }, name: 'Supply Crate', kind: 'crate', px: 120, sw: { amp: 0 }, ink: .014, c: { body: '#B8834A', belly: '#B8834A', back: '#B8834A', fin: '#7A5228' }, eyes: [],
    build: function () { return [P([[.08, -.42], [.92, -.42], [.92, .42], [.08, .42]], 'body'), P([[.08, -.42], [.92, -.42], [.92, -.3], [.08, -.3]], '#7A5228'), P([[.08, .3], [.92, .3], [.92, .42], [.08, .42]], '#7A5228'), P([[.08, -.3], [.2, -.3], [.2, .3], [.08, .3]], '#7A5228'), P([[.8, -.3], [.92, -.3], [.92, .3], [.8, .3]], '#7A5228'),
      P([[.2, -.3], [.3, -.3], [.8, .22], [.8, .3], [.7, .3], [.2, -.22]], '#9A6A38'), dot(.5, 0, .13, '#50D76E'), P([[.47, -.08], [.53, -.08], [.53, .08], [.47, .08]], '#0B1730', { noink: 1 }), P([[.42, -.03], [.58, -.03], [.58, .03], [.42, .03]], '#0B1730', { noink: 1 }),
      Sm([[.0, -.5], [.3, -.44], [.36, -.2], [.3, -.26], [.06, -.4]], '#3E7F4A', { noink: 1 })]; } });
  make({ id: 'chest', name: 'Treasure Chest', kind: 'chest', px: 140, sw: { amp: 0 }, ink: .014, c: { body: '#8A3A2C', belly: '#8A3A2C', back: '#8A3A2C', fin: '#FFC440' }, eyes: [],
    build: function () { return [Sm([[.06, -.1], [.1, -.36], [.5, -.46], [.9, -.36], [.94, -.1]], '#A8483A'), P([[.06, -.1], [.94, -.1], [.94, .4], [.06, .4]], 'body'), P([[.06, -.14], [.94, -.14], [.94, -.06], [.06, -.06]], '#FFC440'), P([[.06, .32], [.94, .32], [.94, .4], [.06, .4]], '#FFC440'),
      P([[.16, -.4], [.24, -.42], [.24, .4], [.16, .4]], '#FFC440'), P([[.76, -.42], [.84, -.4], [.84, .4], [.76, .4]], '#FFC440'), Sm([[.42, -.12], [.58, -.12], [.6, .1], [.5, .16], [.4, .1]], '#FFE27A'), dot(.5, 0, .03, '#0B1730', { noink: 1 })]; } });
  make({ id: 'chest_open', pix: { tones: false }, name: 'Treasure Chest', kind: 'x', px: 140, sw: { amp: 0 }, ink: .014, c: { body: '#8A3A2C', belly: '#8A3A2C', back: '#8A3A2C', fin: '#FFC440' }, eyes: [], lights: [{ x: .5, y: -.2, r: 1.5, col: '#FFD76A' }],
    build: function () { return [Sm([[.1, -.2], [.06, -.62], [.5, -.78], [.94, -.62], [.9, -.2]], '#5E2018', { z: -1 }), P([[.14, -.56], [.86, -.56], [.86, -.14], [.14, -.14]], '#FFE27A', { z: -1, noink: 1 }), dot(.3, -.2, .09, '#FFC440', { z: -1 }), dot(.46, -.26, .1, '#FFD76A', { z: -1 }), dot(.64, -.2, .09, '#FFC440', { z: -1 }), dot(.76, -.16, .07, '#FFD76A', { z: -1 }), dot(.38, -.14, .07, '#FFE27A', { z: -1 }),
      P([[.06, -.1], [.94, -.1], [.94, .4], [.06, .4]], 'body'), P([[.06, -.14], [.94, -.14], [.94, -.06], [.06, -.06]], '#FFC440'), P([[.06, .32], [.94, .32], [.94, .4], [.06, .4]], '#FFC440'), P([[.16, -.14], [.24, -.14], [.24, .4], [.16, .4]], '#FFC440'), P([[.76, -.14], [.84, -.14], [.84, .4], [.76, .4]], '#FFC440')]; } });
  make({ id: 'fruit', name: 'Devil Fruit', kind: 'fruit', px: 120, sw: { amp: 0 }, ink: .014, c: { body: '#8A3FD6', belly: '#8A3FD6', back: '#8A3FD6', fin: '#3E9A4A' }, eyes: [], lights: [{ x: .5, y: 0, r: 1.3, col: '#B46BFF' }],
    build: function () { var a = [Sm([[.46, -.4], [.42, -.62], [.56, -.7], [.6, -.64], [.52, -.58], [.54, -.4]], '#5E3A1E', { z: -1 }), Sm([[.56, -.6], [.76, -.74], [.9, -.6], [.74, -.52]], '#3E9A4A', { z: -1 }), dot(.5, 0, .44, 'body')], i, j;
      [[.3, -.16], [.6, -.2], [.72, .06], [.44, .1], [.26, .16], [.56, .28]].forEach(function (c, k) { var pts = []; for (j = 0; j < 22; j++) { var t = j / 21, r = .02 + t * .085, an = t * 7.6 + k; pts.push([c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r]); } for (j = 21; j >= 0; j--) { var t2 = j / 21, r2 = .02 + t2 * .085 - .022, an2 = t2 * 7.6 + k; pts.push([c[0] + Math.cos(an2) * r2, c[1] + Math.sin(an2) * r2]); } a.push({ q: pts, f: '#5A1FA6', noink: 1, nosil: 1 }); });
      a.push(Sm([[.22, -.26], [.34, -.36], [.46, -.34], [.3, -.22]], '#C79BFF', { noink: 1, o: .7, nosil: 1 })); return a; } });

  var M0 = [[.003, .012], [.038, .03], [.076, .022]];
  var EXTRA = { sardine: { mouth: [[.003, .01], [.03, .022], [.058, .016]] }, eel: { gill: .11, mouth: [[.002, .008], [.03, .02], [.06, .014]] }, bobber: { mouth: [[.02, .07], [.07, .1], [.12, .085]] }, flounder: { gill: .27, mouth: [[.005, .02], [.04, .05], [.075, .04]] },
    parrot: { gill: .25, scales: { x0: .3, x1: .9, y0: -.12, y1: .1, r: .03, o: .22 } }, angel: { gill: .27, mouth: [[.004, .02], [.035, .04], [.065, .03]] }, grouper: { gill: .3, scales: { x0: .34, x1: .92, y0: -.16, y1: .14, r: .034, o: .2 } },
    cutlass: { gill: .2 }, barracuda: { gill: .2, scales: { x0: .24, x1: .95, y0: -.02, y1: .06, r: .014, o: .25 } }, jib: { gill: .18, mouth: M0 }, angler: { gill: .4 }, oarfish: { gill: .075, mouth: [[.002, .01], [.02, .02], [.04, .016]] }, seaking: { gill: .15 } };
  list.forEach(function (s) { if (EXTRA[s.id]) Object.assign(s, EXTRA[s.id]); });
  list.forEach(function (s) { if (s.after) s.after(s); if (s.len) { /* the body covers only the front part: everything is already written in the full length */ } });
  C.list = list; C.by = {}; list.forEach(function (s) { C.by[s.id] = s; });
  // for scenery.js: the same tools, to write plants and other living things
  C.h = { Sm: Sm, P: P, dot: dot, D: D, V: V, smooth: smooth, dense: dense, arm: arm };
  C.add = function (o) { var s = make(o); if (s.after) s.after(s); C.by[s.id] = s; return s; };
})();
