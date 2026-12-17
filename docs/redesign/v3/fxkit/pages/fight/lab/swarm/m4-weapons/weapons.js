/* M4 WEAPONS: the weapon painter (brief 039, swarm lane M4). Loaded after base.js (the S2 kit, copied and renamed M4).
   1. GRIP PROBE: for every (anim, tick, flip) of the hero, find his real hand and the angle the builder gives a weapon there, by drawing him once with a
      long thin probe blade with a wide cross-guard and once with no weapon and reading the difference (PCA of the extra pixels; the wide end is the hand).
   2. NATIVE PIXEL RASTERISER: a weapon is a list of primitives in its own coordinates (u along the weapon from the grip, + toward the tip; v across it,
      + = the edge side). It is rasterised per angle (64 steps) and per state (s = 0..1 in 8 steps, for weapons that unfold, slosh, glow) straight into
      whole pixels: material map -> 1 px ink outline outside -> light from the upper left, shadow lower right, a highlight line on the lit edge. No image
      is ever rotated or scaled, so every angle is pixel-clean (Roblox: pre-render the same 16 or 32 angles into a sheet).
   3. M4.wpn(ctx, def, opts): draw the weapon in the hero's hand on every frame of a clip, with the angle either from the builder's pose (rig) or from
      the item's own curve (ang(g)), a 2-copy solid smear in the weapon's own silhouette between the last two angles (bible: one smear frame per swing,
      two colours), and hooks for weapons that live (idle(X, hand, dir, g)). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, R = E.R, rng = E.rng, clamp = E.clamp, lerp = E.lerp, eo = E.eo;
  var M4 = window.M4, D2R = Math.PI / 180;

  /* ------------------------------------------------------------ materials: [ink, dark, mid, light, highlight] */
  var MAT = {
    steel: ['#140C1C', '#4A5468', '#8A96AC', '#C8D2E2', '#FFFFFF'],
    rust: ['#140C1C', '#5A2A18', '#8A4A2A', '#B4703C', '#E0A060'],
    iron: ['#140C1C', '#262A36', '#4A5468', '#7A8498', '#B8C2D2'],
    wood: ['#140C1C', '#4A2E1A', '#6B4428', '#8A5A34', '#B07A48'],
    oak: ['#140C1C', '#5A3A1C', '#86592C', '#AC7A40', '#D8A860'],
    brass: ['#140C1C', '#8A5A14', '#C98A1C', '#E8B840', '#FFE27A'],
    gold: ['#140C1C', '#A86A10', '#E0A020', '#FFD23C', '#FFF4D8'],
    leather: ['#140C1C', '#3A1C14', '#5A2E1E', '#7A4430', '#9A5C40'],
    rope: ['#140C1C', '#6A4E32', '#9C7C56', '#C9A87C', '#E8D0A8'],
    cloth: ['#140C1C', '#8A7A5A', '#C8B890', '#E8DCC0', '#FFF8E8'],
    red: ['#140C1C', '#6A1020', '#A82030', '#E8402C', '#FF8A70'],
    navy: ['#140C1C', '#141A44', '#22306A', '#34468E', '#5A6EB8'],
    bone: ['#140C1C', '#8A7A60', '#C8B898', '#E8DCC0', '#FFFBEA'],
    coral: ['#140C1C', '#8A2A3A', '#D8506A', '#FF8A9A', '#FFD0D8'],
    glass: ['#140C1C', '#2A6A8A', '#5FB4D4', '#A8E4F4', '#FFFFFF'],
    sea: ['#140C1C', '#0E3E66', '#1B6E9A', '#5FD4FF', '#C8F4FF'],
    jade: ['#140C1C', '#0E4A3A', '#1E8A60', '#4ACC8A', '#B8FFD8'],
    obsid: ['#140C1C', '#0A0614', '#20103C', '#3A2066', '#8A60D0'],
    pearl: ['#140C1C', '#A898B8', '#D8D0E8', '#F4F0FF', '#FFFFFF'],
    shell: ['#140C1C', '#7A3A5A', '#B86A8A', '#E8A0B8', '#FFE0EC'],
    night: ['#140C1C', '#0A0828', '#1C1A50', '#2E2C78', '#5A58B0'],
    ember: ['#140C1C', '#7A1622', '#E8402C', '#FF8A2C', '#FFD23C'],
    hot: ['#5A0A10', '#E8402C', '#FF8A2C', '#FFD23C', '#FFF4D8'],
    white: ['#3A3040', '#C8D2E2', '#E8EEF8', '#FFFFFF', '#FFFFFF'],
    ink: ['#140C1C', '#05030A', '#140C1C', '#2A2234', '#4A4058'],
    paper: ['#140C1C', '#B8A684', '#D8C8A4', '#E8DCC0', '#FFF8E8'],
    vio: ['#140C1C', '#3A1466', '#6A2AA8', '#A64DFF', '#E0C0FF'],
    myth: ['#140C1C', '#5A0A18', '#A3202E', '#FF2E63', '#FFB0C0'],
    teal: ['#140C1C', '#0E4A54', '#1A8A8A', '#3CC8B8', '#A8F4E8'],
    sun: ['#140C1C', '#C98A1C', '#FFD23C', '#FFF0A8', '#FFFFFF'],
    whale: ['#140C1C', '#34466E', '#56709E', '#86A2CC', '#C8DCF4'],
    eye: ['#140C1C', '#C8B898', '#FFF4D8', '#FFFFFF', '#FFFFFF']
  };
  M4.MAT = MAT;
  /* a glow material: no ink outline around it, but its own darker rim; never shaded (it is the light) */
  var GLOW = { hot: 1, sun: 1, white: 1, myth: 0 };

  /* ------------------------------------------------------------ the rasteriser */
  function inPoly(pts, u, v) { var c = false; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var ui = pts[i][0], vi = pts[i][1], uj = pts[j][0], vj = pts[j][1]; if (((vi > v) !== (vj > v)) && (u < (uj - ui) * (v - vi) / (vj - vi) + ui)) c = !c; } return c; }
  function segDist(u, v, a, b) { var du = b[0] - a[0], dv = b[1] - a[1], l = du * du + dv * dv, t = l ? clamp(((u - a[0]) * du + (v - a[1]) * dv) / l, 0, 1) : 0, x = a[0] + du * t - u, y = a[1] + dv * t - v; return Math.sqrt(x * x + y * y); }
  function hitPrim(p, u, v) {
    if (p.t === 'poly') return inPoly(p.pts, u, v);
    if (p.t === 'ell') { var a = (u - p.u) / p.ru, b = (v - p.v) / p.rv, r = a * a + b * b; if (r > 1) return false; if (p.hole) { var a2 = (u - p.u) / (p.ru - p.hole), b2 = (v - p.v) / (p.rv - p.hole); if (a2 * a2 + b2 * b2 < 1) return false; } return true; }
    if (p.t === 'cap') return segDist(u, v, [p.u0, p.v0], [p.u1, p.v1]) <= p.r;
    if (p.t === 'line') { for (var i = 0; i < p.pts.length - 1; i++) if (segDist(u, v, p.pts[i], p.pts[i + 1]) <= (p.r || 0.6)) return true; return false; }
    if (p.t === 'rect') return u >= p.u0 && u <= p.u1 && v >= p.v0 && v <= p.v1;
    return false;
  }
  var CACHE = {}, NANG = 64; M4.SCALE = 1.35;
  /* the builder draws a swing arc (rig 'fx' parts) in the trail colour on strike poses; our weapons bring their own smear, so a draw with trail '#010101'
     renders the figure twice with two marker trails and clears every pixel that differs (= the arc). Only at cache time. */
  (function () { var P = window.PEOPLE, d0 = P.draw;
    P.draw = function (ctx, h, x, y, o) { if (!o || o.trail !== '#010101') return d0.apply(P, arguments);
      var w = ctx.canvas.width, hh = ctx.canvas.height, A = document.createElement('canvas'), Bc = document.createElement('canvas'); A.width = Bc.width = w; A.height = Bc.height = hh;
      var oa = {}, ob = {}; for (var q in o) { oa[q] = o[q]; ob[q] = o[q]; } oa.trail = '#FF00FF'; ob.trail = '#00FF00';
      var r = d0.call(P, A.getContext('2d'), h, x, y, oa); d0.call(P, Bc.getContext('2d'), h, x, y, ob);
      var ia = A.getContext('2d').getImageData(0, 0, w, hh), ib = Bc.getContext('2d').getImageData(0, 0, w, hh), da = ia.data, db = ib.data;
      for (var i = 0; i < da.length; i += 4) if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2] || da[i + 3] !== db[i + 3]) da[i + 3] = 0;
      A.getContext('2d').putImageData(ia, 0, 0); ctx.drawImage(A, 0, 0); return r; }; })();
  /* def.parts(s, fr) -> primitives; returns { c: canvas, ox, oy } with the grip at (ox, oy) of the canvas */
  function raster(def, ang, s, fr, flip) {
    var aq = ((Math.round(ang / (360 / NANG)) % NANG) + NANG) % NANG, sq = s === undefined ? 0 : Math.round(clamp(s, 0, 1) * 8), fq = fr || 0, key = def.id + '|' + aq + '|' + sq + '|' + fq + '|' + (flip ? 1 : 0);
    if (CACHE[key]) return CACHE[key];
    var a = aq * (360 / NANG) * D2R, du = Math.sin(a), dv = -Math.cos(a), nu = Math.cos(a), nv = Math.sin(a);   // world (x, y) = u * (du, dv) + v * (nu, nv)
    if (flip) { du = -du; nu = -nu; }
    var prims = def.parts(sq / 8, fq), rad = 2, KS = def.k || M4.SCALE;
    prims.forEach(function (p) { var pts = p.pts || (p.t === 'ell' ? [[p.u - p.ru, p.v - p.rv], [p.u + p.ru, p.v + p.rv]] : p.t === 'cap' ? [[p.u0 - p.r, p.v0 - p.r], [p.u1 + p.r, p.v1 + p.r], [p.u0 + p.r, p.v0 + p.r], [p.u1 - p.r, p.v1 - p.r]] : p.t === 'rect' ? [[p.u0, p.v0], [p.u1, p.v1]] : []); pts.forEach(function (q) { rad = Math.max(rad, Math.hypot(q[0], q[1]) + 3); }); });
    rad = Math.ceil(rad * KS); var S = rad * 2 + 1, cv = document.createElement('canvas'); cv.width = S; cv.height = S; var g = cv.getContext('2d'), im = g.createImageData(S, S), d = im.data, mid = new Int16Array(S * S).fill(-1), tone = new Int8Array(S * S).fill(-1);
    var det = du * nv - dv * nu;
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var wx = x - rad + 0.5, wy = y - rad + 0.5, u = (wx * nv - wy * nu) / det / KS, v = (du * wy - dv * wx) / det / KS;
      for (var i = prims.length - 1; i >= 0; i--) { if (hitPrim(prims[i], u, v)) { if (prims[i].cut) break; mid[y * S + x] = i; tone[y * S + x] = prims[i].tone === undefined ? -1 : prims[i].tone; break; } }
    }
    function filled(x, y) { return x >= 0 && y >= 0 && x < S && y < S && mid[y * S + x] >= 0; }
    function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
    function put(x, y, h) { var c = hex(h), o = (y * S + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
      var k = mid[y * S + x];
      if (k < 0) {   // outline: ink next to a filled pixel (a glow material gets its own dark rim instead)
        var nb = -1; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { if (filled(x + q[0], y + q[1])) nb = mid[(y + q[1]) * S + x + q[0]]; });
        if (nb >= 0) { var pm = prims[nb]; if (pm.noLine) continue; var ramp = MAT[pm.m] || MAT.steel; put(x, y, GLOW[pm.m] ? ramp[0] : (pm.lineCol || ramp[0])); }
        continue; }
      var p = prims[k], rm = MAT[p.m] || MAT.steel, t = tone[y * S + x];
      if (t < 0) {
        if (GLOW[p.m]) t = 3;
        else { var ul = !filled(x - 1, y) || !filled(x, y - 1), dr = !filled(x + 1, y) || !filled(x, y + 1), same = function (xx, yy) { return filled(xx, yy) && mid[yy * S + xx] === k; };
          t = 2; if (ul && !dr) t = 3; if (dr && !ul) t = 1; if (p.shine && ul && (!filled(x - 1, y - 1))) t = 4;
          if (!ul && !dr && p.flat !== 1 && (!same(x - 1, y) || !same(x, y - 1)) && same(x + 1, y) && same(x, y + 1)) t = Math.max(t, 3);   // a lit seam where a part sits on another
        }
      }
      put(x, y, rm[clamp(t, 0, 4)]);
    }
    g.putImageData(im, 0, 0);
    return (CACHE[key] = { c: cv, ox: rad, oy: rad, S: S, mid: mid, prims: prims });
  }
  M4.raster = raster;
  /* draw a weapon with its grip at (x, y), pointing at ang (degrees: 0 up, 90 forward = right when facing right) */
  function drawW(X, def, x, y, ang, s, fr, flip) { var r = raster(def, ang, s, fr, flip); X.drawImage(r.c, R(x) - r.ox, R(y) - r.oy); return r; }
  M4.drawW = drawW;
  /* a solid silhouette copy (smear / ghost / white tell) of a weapon */
  var SIL = {};
  function silW(def, ang, s, fr, flip, col) { var r = raster(def, ang, s, fr, flip), key = r.c.width + '|' + def.id + '|' + ang + '|' + s + '|' + fr + '|' + flip + '|' + col; var k2 = def.id + '|' + Math.round(ang / (360 / NANG)) + '|' + Math.round((s || 0) * 8) + '|' + (fr || 0) + '|' + (flip ? 1 : 0) + '|' + col; if (SIL[k2]) return SIL[k2];
    var c = document.createElement('canvas'); c.width = r.c.width; c.height = r.c.height; var g = c.getContext('2d'); g.drawImage(r.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return (SIL[k2] = { c: c, ox: r.ox, oy: r.oy }); }
  M4.silW = silW;
  function tip(def, x, y, ang, L, flip) { var a = ang * D2R, f = flip ? -1 : 1, l = (L === undefined ? def.len : L) * (def.k || M4.SCALE); return { x: x + Math.sin(a) * l * f, y: y - Math.cos(a) * l }; }
  M4.tip = tip;

  /* ------------------------------------------------------------ the grip probe */
  var GRIPS = {}, probeAdded = false;
  function addProbe() { if (probeAdded) return; probeAdded = true; var I = window.RIG && window.RIG.ITEMS; if (I) I.m4probe = { id: 'm4probe', slot: 'weapon', sh: 'cutlass', name: 'probe', r: 'common', k: 'blade', len: 34, w: 1, guard: 'cross', gl: 2, m: 'iron', g: 'iron' }; }
  function grip(anim, tick, flip) {
    var k = anim + '|' + tick + '|' + (flip ? 1 : 0); if (GRIPS[k]) return GRIPS[k];
    addProbe(); var ph = M4.heroWith('m4probe'), A = E.spr(ph, anim, tick, flip, '', '', 0).getContext('2d').getImageData(0, 0, 200, 150).data, B = E.spr(ph, anim, tick, flip, '', '', 1).getContext('2d').getImageData(0, 0, 200, 150).data, pts = [];
    for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) { var o = (y * 200 + x) * 4; if (A[o + 3] > 100 && (B[o + 3] < 100 || Math.abs(A[o] - B[o]) + Math.abs(A[o + 1] - B[o + 1]) + Math.abs(A[o + 2] - B[o + 2]) > 30)) pts.push([x, y]); }
    var res = null;
    if (pts.length > 12) {
      var cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
      var sxx = 0, syy = 0, sxy = 0; pts.forEach(function (p) { var a = p[0] - cx, b = p[1] - cy; sxx += a * a; syy += b * b; sxy += a * b; });
      var th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ex = Math.cos(th), ey = Math.sin(th), tmin = 1e9, tmax = -1e9;
      pts.forEach(function (p) { var t = (p[0] - cx) * ex + (p[1] - cy) * ey; tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); });
      var dlo = Math.hypot(cx + ex * tmin - 100, cy + ey * tmin - 99), dhi = Math.hypot(cx + ex * tmax - 100, cy + ey * tmax - 99);   // the hand end is the one nearer his chest
      if (dhi < dlo) { ex = -ex; ey = -ey; var t0 = tmin; tmin = -tmax; tmax = -t0; }   // now the hand is at the tmin end, the tip toward +e
      // the guard: the row across the axis with the most pixels near the hand end
      var best = tmin + 3, bn = 0; for (var t = tmin; t < tmin + 9; t += 1) { var n = 0; pts.forEach(function (p) { var tt = (p[0] - cx) * ex + (p[1] - cy) * ey; if (Math.abs(tt - t) < 0.75) n++; }); if (n > bn) { bn = n; best = t; } }
      var hx = cx + ex * (best - 1.5), hy = cy + ey * (best - 1.5), ang = Math.atan2(ex, -ey) / D2R;
      res = { dx: hx - 100, dy: hy - 130, ang: (ang + 360) % 360, n: pts.length };
    }
    return (GRIPS[k] = res);
  }
  M4.grip = grip;
  /* where the hand of pose p is in the world, and the builder's angle there (facing right: 90 = forward) */
  M4.handOfPose = function (p) { if (!p || p.hide) return null; var gr = grip(p.anim, p.tick, !!p.flip); if (!gr) return null; var sx = p.sx || 1, sy = p.sy || 1, x = R(p.x), y = R(p.y === undefined ? GY : p.y);
    var ang = p.flip ? (360 - gr.ang) % 360 : gr.ang; return { x: x + gr.dx * sx, y: y + gr.dy * sy, ang: ang }; };

  /* ------------------------------------------------------------ holding a weapon through a clip */
  /* opts: { ang(g, p, hand) -> degrees or undefined (= the rig's), s(g) state, fr(g) frame, smear: [col, deep], back(g) -> true to draw behind the hero,
            idle(X, hand, g, ang) living details, hide(g), at(g) -> {x, y} free position (thrown) } */
  M4.wpn = function (ctx, def, o) { o = o || {}; var c = ctx.c, last = {};
    function state(g) { var p = c.hero(g), h = o.at ? o.at(g) : M4.handOfPose(p); if (!h) return null; var ang = o.ang ? o.ang(g, p, h) : undefined; if (ang === undefined || ang === null) ang = h.ang; return { x: h.x, y: h.y, ang: ang, flip: !!(p && p.flip && !o.at), s: o.s ? o.s(g) : 0, fr: o.fr ? o.fr(g) : 0 }; }
    ctx.wstate = state;
    function paint(X, g, layer) {
      if (o.hide && o.hide(g)) return; var st = state(g); if (!st) return; var back = o.back ? o.back(g) : false; if ((layer === 'back') !== !!back) return;
      // smear: two solid copies at the angles 1/3 and 2/3 back toward where the blade was 34 ms ago (only when it moved > 25 degrees)
      if (o.smear !== false) { var st0 = state(g - 34); if (st0 && Math.abs(st0.x - st.x) + Math.abs(st0.y - st.y) < 30) { var da = ((st.ang - st0.ang + 540) % 360) - 180; if (Math.abs(da) > 25) { var sm = o.smear || [def.smear || COL.cyanL, def.smearD || COL.cyanD];
        [[0.66, sm[0]], [0.33, sm[0]]].forEach(function (q) { var ss = silW(def, st.ang - da * q[0], st.s, st.fr, st.flip, q[1]); X.drawImage(ss.c, R(lerp(st.x, st0.x, q[0] * 0.5)) - ss.ox, R(lerp(st.y, st0.y, q[0] * 0.5)) - ss.oy); }); } } }
      var wt = o.white && o.white(g); if (wt) { var sw = silW(def, st.ang, st.s, st.fr, st.flip, '#FFFFFF'); X.drawImage(sw.c, R(st.x) - sw.ox, R(st.y) - sw.oy); }
      else drawW(X, def, st.x, st.y, st.ang, st.s, st.fr, st.flip);
      if (def.live) def.live(X, st, g);
      if (o.idle) o.idle(X, st, g);
    }
    ctx.paint(function (X, g, t, layer) { if (layer === 'front' || layer === 'back') paint(X, g, layer); });
    (c.__warms = c.__warms || []).push(function () { for (var g = 0; g <= c.dur; g += 12) { if (o.hide && o.hide(g)) continue; var st = state(g); if (st) raster(def, st.ang, st.s, st.fr, st.flip); } });
  };
  /* warm: after the base warm, build every clip once and rasterise every weapon angle it will use (no first-play stalls) */
  var warm0 = M4.warm; M4.warm = function (done) { warm0(function () { var ids = M4.items.map(function (m) { return m.id; }), i = 0;
    (function step() { var t0 = performance.now(); while (i < ids.length && performance.now() - t0 < 40) { var c = E.get('m4', ids[i++] + '_f'); (c.__warms || []).forEach(function (fn) { fn(); }); } if (i < ids.length) setTimeout(step, 0); else done(); })(); }); };
  /* a weapon "presentation" glint: a star runs from the grip to the tip once (the hero shows it off), whole pixels */
  M4.glintRun = function (ctx, g0, def, dur, col) { ctx.draw(g0, dur || 220, function (X, a, u, g) { var st = ctx.wstate(g); if (!st) return; var L = def.len * eo(u), tp = tip(def, st.x, st.y, st.ang, L, st.flip), s = u < 0.8 ? 3 : 2; X.fillStyle = col || COL.pale; X.fillRect(R(tp.x) - s, R(tp.y), 2 * s + 1, 1); X.fillRect(R(tp.x), R(tp.y) - s, 1, 2 * s + 1); X.fillStyle = COL.white; X.fillRect(R(tp.x), R(tp.y), 1, 1); }); };
  /* register: same as M4.item but one form only (weapons have no short/full: each IS its showcase loop) */
  M4.weapon = function (meta, builder) { M4.items.push(meta); M4.byId[meta.id] = meta; E.def('m4', meta.id + '_f', function () { return builder(); }); E.def('m4', meta.id + '_s', function () { return builder(); }); };
  M4.RAR.calamity = { band: '#05030A', col: '#FFF4D8', css: '#F4F0FF' };
})();

/* ------------------------------------------------------------ the item composer for weapons */
(function () {
  'use strict';
  var E = DJ, COL = E.COL, GY = E.GY, HX = E.HX, R = E.R, lerp = E.lerp, eo = E.eo, ei = E.ei, clamp = E.clamp, M4 = window.M4;
  /* M4.make(meta, def, build(ctx, K) -> ctx.finish(dur)). meta: { id, name, rarity, kind, idea, weak, port, foe, foeX, best }. Every pose is drawn with NO builder weapon
     (nw), so the only weapon on screen is ours. ctx.def = the weapon. */
  M4.make = function (meta, def, build) {
    M4.weapon(meta, function () {
      var ctx = M4.clip(meta.id, meta.name, meta.rarity, { foe: meta.foe || 'recruit', foeX: meta.foeX, trail: '#010101', noBackBarrels: meta.noBackBarrels }); ctx.def = def; ctx.meta = meta;
      var c = build(ctx, K(ctx)); c.words.forEach(function (w) { w.size = Math.max(60, Math.round(w.size * 2.1)); }); var h0 = c.hero; c.hero = function (g) { var p = h0(g); if (p && !p.keepW) p.nw = 1; return p; }; if (meta.best !== undefined && c.best === undefined) c.best = meta.best; return c;
    });
  };
  /* angle keyframes: [[g, deg], ...] -> fn(g) (undefined outside); each step eased out; the shortest way round unless a key says 'long' (k[2] === 'cw' or 'ccw') */
  M4.keys = function (ks) { return function (g) { if (g < ks[0][0] || g > ks[ks.length - 1][0]) return undefined; for (var i = 0; i < ks.length - 1; i++) { var a = ks[i], b = ks[i + 1]; if (g >= a[0] && g <= b[0]) { var q = b[0] > a[0] ? (g - a[0]) / (b[0] - a[0]) : 1, e = b[3] === 'lin' ? q : b[3] === 'in' ? ei(q) : eo(q), d = b[1] - a[1]; if (!b[2]) d = ((d + 540) % 360) - 180; else if (b[2] === 'cw' && d < 0) d += 360; else if (b[2] === 'ccw' && d > 0) d -= 360; return a[1] + d * e; } } return undefined; }; };
  /* union of several angle functions (first defined wins) */
  M4.any = function () { var fs = arguments; return function (g, p, h) { for (var i = 0; i < fs.length; i++) { var v = fs[i](g, p, h); if (v !== undefined) return v; } return undefined; }; };
  function K(ctx) {
    var t = 0;
    var k = {
      idle: function (x) { return function (g) { return E.idle(g, x === undefined ? HX : x); }; },
      pose: function (anim, tick, x, o) { return function (g) { var p = { anim: anim, tick: tick, x: x === undefined ? HX : x }; if (o) for (var q in o) p[q] = typeof o[q] === 'function' ? o[q](g) : o[q]; return p; }; },
      /* run poses in order from g = 0: list of [dur, poseFn]; returns the end time; k.at[i] = start of step i */
      seq: function (list) { var g0 = 0; k.at = []; list.forEach(function (st) { k.at.push(g0); ctx.seg(g0, g0 + st[0], st[1]); g0 += st[0]; }); t = g0; return g0; },
      hit: function (g, o) { if (o.white === undefined) o.white = 0; ctx.c.hit(ctx.f, g, o); },
      foe: ctx.f, c: ctx.c
    };
    return k;
  }
  /* coins that burst from (x, y) and fly into a counter at the top right (the counter is drawn by the engine: c.count) */
  M4.coins = function (c, g0, x, y, n, seed, o) { o = o || {}; if (!c.coins) { c.coins = []; c.coinBase = o.base || 0;
      c.coinAt = function (cn, g2) { var a = g2 - cn.g0; if (a < 0) return null; if (a < cn.burst) { var s = a / 1000; return { x: cn.x + cn.vx * s, y: cn.y + cn.vy * s + 0.5 * 900 * s * s }; } var s0 = cn.burst / 1000, bx = cn.x + cn.vx * s0, by = cn.y + cn.vy * s0 + 0.5 * 900 * s0 * s0, q = (a - cn.burst) / cn.fly; if (q >= 1) return null; var e = ei(q); return { x: lerp(bx, cn.tx, e), y: lerp(by, cn.ty, e) - Math.sin(Math.PI * q) * 20 }; };
      c.count = function (g2) { var n2 = c.coinBase, last = -9999; c.coins.forEach(function (cn) { var arr = cn.g0 + cn.burst + cn.fly; if (arr <= g2) { n2 += cn.v || 1; last = Math.max(last, arr); } }); return { n: n2, bump: g2 - last < 90 }; }; }
    var rc = E.rng(seed || 7); for (var j = 0; j < n; j++) c.coins.push({ g0: g0 + (o.stagger || 0) * j, x: x, y: y, vx: (o.vx || 0) - 50 + rc() * 120, vy: -120 - rc() * (o.up || 140), burst: (o.burst || 220) + rc() * 60, fly: 240 + j * (o.gap || 22), tx: E.W - 17, ty: 11, v: o.v || 1 }); };
  /* a weapon cut-in: the world stops, a band in the rarity colours slides in and the weapon is drawn LARGE but rasterised natively at that size
     (same art pixel, no scaling), the name in the band. o: { band, band2, col, k (size), ang, s, fr, draw(L, age, dur, ix) extra, text } */
  M4.cutin = function (ctx, g, ms, def, o) { o = o || {}; var c = ctx.c, rr = M4.RAR[ctx.rarity] || M4.RAR.mythical, big = {}; for (var q in def) big[q] = def[q]; big.id = def.id + '_ci'; big.k = o.k || 3.2; c.stop(g, ms, 'cutin');
    c.cutins.push({ g: g, text: o.text || ctx.name + '!', textCol: o.col || rr.col, tx: 640, ty: 600, size: 84, al: 'center', draw: function (L, age, dur, ix) { var y0 = 30, h = 76; L.fillStyle = o.bg || '#05030A'; L.fillRect(0, 0, E.W, E.H); L.fillStyle = COL.ink; L.fillRect(ix, y0 - 3, E.W, h + 6); L.fillStyle = o.band || rr.band; L.fillRect(ix, y0, E.W, h); L.fillStyle = o.band2 || COL.ink;
      for (var i = 0; i < 10; i++) { var sx = ((i * 53 + age * 0.6) % (E.W + 80)) - 40; L.fillRect(R(ix + sx), y0 + 4 + (i * 17) % (h - 8), 24 + (i * 13) % 30, 1); } L.fillStyle = o.col || rr.col; L.fillRect(ix, y0, E.W, 1); L.fillRect(ix, y0 + h - 1, E.W, 1);
      var sl = age < 140 ? (1 - eo(age / 140)) * 60 : 0, ang = o.ang === undefined ? 75 : o.ang; M4.drawW(L, big, R(ix + (o.gx || 60) - sl), y0 + (o.gy || 58), ang, o.s ? o.s(age, dur) : 0, o.fr ? o.fr(age, dur) : 0);
      if (o.draw) o.draw(L, age, dur, ix, y0, h); } }); };
  /* the calamity frame: the scene turns to paper and ink for a beat with the weapon left in colour (the rarest image we have) */
  M4.inkBeat = function (ctx, g, len) { var c = ctx.c, bg0 = c.bg; c.bg = function (gg, t) { if (gg >= g && gg < g + len) return 'ink'; return bg0 ? bg0(gg, t) : 'deck'; }; c.stop(g, Math.round(len * 1.6)); };
  /* a walk (no walk anim for the hero: a shuffle of idle ticks moving x) */
  M4.slide = function (x0, x1, g0, d, anim, tick) { return function (g) { var q = clamp((g - g0) / d, 0, 1); return { anim: anim || 'dash', tick: tick || 0, x: lerp(x0, x1, eo(q)) }; }; };
  /* deck light pool: solid flat ellipse bands (no dither), drawn on the deck line */
  M4.pool = function (X, x, y, r, col, col2) { X.fillStyle = col; for (var dy = -2; dy <= 2; dy++) { var w = Math.sqrt(Math.max(0, 1 - dy * dy / 6.25)) * r; X.fillRect(R(x - w), R(y + dy), R(2 * w), 1); } if (col2) { X.fillStyle = col2; for (dy = -1; dy <= 1; dy++) { var w2 = Math.sqrt(Math.max(0, 1 - dy * dy / 2.25)) * r * 0.5; X.fillRect(R(x - w2), R(y + dy), R(2 * w2), 1); } } };
})();
