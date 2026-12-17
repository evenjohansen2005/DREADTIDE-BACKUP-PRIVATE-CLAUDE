/* r3d.js: THE 3D-TO-PIXEL CHARACTER ENGINE (lab direction "threed").
   Tiny low-poly figures on a real skeleton are drawn by a software rasteriser at the final art-pixel size (one sample per art pixel, no anti-aliasing),
   shaded in 4 flat bands from hand-tuned ramps, given a one-pixel dark outline plus coloured inner lines, and then hand-made pixel stamps (faces,
   emblems, teeth) are placed on top with a depth test. Nothing here needs a library.
   API: R3D.figure(recipe) -> fig;  R3D.render(fig, {anim, f, yaw}) -> {img,w,h,slot};  R3D.draw(ctx, res, x, y, px);  R3D.bakeAnim(fig, name). */
(function () {
  'use strict';
  var R = window.R3D = {}, RAD = Math.PI / 180;

  // ---------------------------------------------------------------- maths: 3x4 matrices, row-major
  function mMul(a, b) { var o = new Array(12), r, c; for (r = 0; r < 3; r++) for (c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); return o; }
  function mT(x, y, z) { return [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]; }
  function mRx(d) { var c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; }
  function mRy(d) { var c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; }
  function mRz(d) { var c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; }
  function mEuler(r) { return mMul(mRy(r[1] || 0), mMul(mRz(r[2] || 0), mRx(r[0] || 0))); }
  function mPt(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]; }
  function mDir(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]]; }
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function rotFromTo(a, b) {           // the rotation that turns unit a into unit b
    var ax = cross(a, b), s = Math.sqrt(ax[0] * ax[0] + ax[1] * ax[1] + ax[2] * ax[2]), c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    if (s < 1e-6) return mT(0, 0, 0); ax = [ax[0] / s, ax[1] / s, ax[2] / s]; var x = ax[0], y = ax[1], z = ax[2], C = 1 - c;
    return [c + x * x * C, x * y * C - z * s, x * z * C + y * s, 0, y * x * C + z * s, c + y * y * C, y * z * C - x * s, 0, z * x * C - y * s, z * y * C + x * s, c + z * z * C, 0];
  }
  R.m = { mul: mMul, T: mT, Rx: mRx, Ry: mRy, Rz: mRz, euler: mEuler, pt: mPt, dir: mDir };

  // ---------------------------------------------------------------- colour: tuned ramps (shadows drift to violet, lights to warm yellow)
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function rgb2hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn; if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; function f(p, q, t) { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; } var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [Math.round(f(p, q, h + 1 / 3) * 255), Math.round(f(p, q, h) * 255), Math.round(f(p, q, h - 1 / 3) * 255)]; }
  function toward(h, target, deg) { var d = ((target - h + 540) % 360) - 180; return h + Math.max(-deg, Math.min(deg, d)); }
  R.ramp = function (base) {           // [deep, shadow, base, light]
    var c = hex(base), q = rgb2hsl(c), h = q[0], s = q[1], l = q[2];
    return [hsl2rgb(toward(h, 255, 34), Math.min(1, s * 1.05 + .08), l * .36), hsl2rgb(toward(h, 255, 16), Math.min(1, s * 1.05 + .04), l * .66), c, hsl2rgb(toward(h, 52, 12), s * .92, l + (1 - l) * .42)];
  };
  var MATS = R.MATS = [], MATI = {};
  R.OUT = [10, 18, 38];                // the house line colour (same as sea/pix.js)
  R.mat = function (name, def) {       // def: '#hex' | {ramp:['#','#','#','#'], th, flat, glow:'#', noLine}
    if (typeof def === 'string') def = { base: def };
    var m = { name: name, ramp: def.ramp ? def.ramp.map(hex) : R.ramp(def.base), th: def.th || [-.42, .08, .66], flat: !!def.flat, glow: def.glow ? hex(def.glow) : null, noLine: !!def.noLine };
    if (m.flat) m.ramp = [m.ramp[2], m.ramp[2], m.ramp[2], m.ramp[2]];
    m.ink = def.ink ? hex(def.ink) : [(m.ramp[0][0] * .62 + R.OUT[0] * .38) | 0, (m.ramp[0][1] * .62 + R.OUT[1] * .38) | 0, (m.ramp[0][2] * .62 + R.OUT[2] * .38) | 0];
    if (MATI[name] == null) { MATI[name] = MATS.length; MATS.push(m); } else MATS[MATI[name]] = m; return MATI[name];
  };
  function matId(name) { if (MATI[name] != null) return MATI[name]; if (name.charAt(0) === '#') return R.mat(name, name); throw new Error('no material ' + name); }
  function flatId(h) { var k = 'flat' + h; return MATI[k] != null ? MATI[k] : R.mat(k, { base: h, flat: true }); }
  R.matId = matId; R.hex = hex;

  // ---------------------------------------------------------------- mesh makers (all sizes in art pixels of the stage figure)
  function finish(v, t, smooth) {
    var n = new Array(v.length), i, k;
    if (!smooth) { var v2 = [], t2 = []; for (i = 0; i < t.length; i++) { k = t[i] * 3; v2.push(v[k], v[k + 1], v[k + 2]); t2.push(i); } v = v2; t = t2; n = new Array(v.length); }
    for (i = 0; i < n.length; i++) n[i] = 0;
    var acc = {}, keys = [];
    for (i = 0; i < t.length; i += 3) {
      var a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3, fn = cross([v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]], [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]]);
      for (k = 0; k < 3; k++) { var q = t[i + k] * 3, key = smooth ? (Math.round(v[q] * 50) + ',' + Math.round(v[q + 1] * 50) + ',' + Math.round(v[q + 2] * 50)) : q; var e = acc[key] || (acc[key] = [0, 0, 0]); e[0] += fn[0]; e[1] += fn[1]; e[2] += fn[2]; keys[t[i + k]] = key; }
    }
    for (i = 0; i < v.length / 3; i++) { var u = keys[i] != null ? norm(acc[keys[i]]) : [0, 1, 0]; n[i * 3] = u[0]; n[i * 3 + 1] = u[1]; n[i * 3 + 2] = u[2]; }
    return { v: v, n: n, t: t };
  }
  function spow(c, e) { return c < 0 ? -Math.pow(-c, e) : Math.pow(c, e); }
  function grid(v, nv, nu) { var t = [], i, j; for (i = 0; i < nv; i++) for (j = 0; j < nu; j++) { var a = i * nu + j, b = i * nu + (j + 1) % nu; t.push(a, a + nu, b, b, a + nu, b + nu); } return finish(v, t, true); }
  var MK = R.MK = {};
  // ell: a superellipsoid. e=1 ball, e<1 boxy with soft corners; tp>0 widens the top, tp<0 the bottom
  MK.ell = function (w, h, d, o) { o = o || {}; var e = o.e == null ? 1 : o.e, tp = o.tp || 0, nu = o.nu || 12, nv = o.nv || 8, v = [], i, j;
    for (i = 0; i <= nv; i++) { var la = (-.5 + i / nv) * Math.PI, cl = spow(Math.cos(la), e), sl = spow(Math.sin(la), e), k = 1 + tp * sl * .5;
      for (j = 0; j < nu; j++) { var lo = j / nu * 2 * Math.PI; v.push(cl * spow(Math.cos(lo), e) * w / 2 * k, sl * h / 2, cl * spow(Math.sin(lo), e) * d / 2 * k); } }
    return grid(v, nv, nu); };
  // lathe: a profile [[radius,y]...] turned round the y axis; sz squashes the depth
  MK.lathe = function (prof, o) { o = o || {}; var nu = o.nu || 12, sz = o.sz == null ? 1 : o.sz, p = prof.slice(), v = [], i, j;
    if (p[0][0] > 0) p.unshift([0, p[0][1]]); if (p[p.length - 1][0] > 0) p.push([0, p[p.length - 1][1]]);
    for (i = 0; i < p.length; i++) for (j = 0; j < nu; j++) { var lo = j / nu * 2 * Math.PI; v.push(Math.cos(lo) * p[i][0], p[i][1], Math.sin(lo) * p[i][0] * sz); }
    return grid(v, p.length - 1, nu); };
  // tube: a path [[x,y,z,r]...] swept into a horn, tail, chain or hook
  MK.tube = function (path, o) { o = o || {}; var nu = o.nu || 7, p = path.slice(), v = [], i, j, n1 = null;
    p.unshift([p[0][0], p[0][1], p[0][2], 0]); p.push([p[p.length - 1][0], p[p.length - 1][1], p[p.length - 1][2], 0]);
    for (i = 0; i < p.length; i++) { var ia = Math.min(p.length - 3, Math.max(1, i - 1)), ib = Math.max(ia + 1, Math.min(p.length - 2, i + 1)), a = p[ia], b = p[ib], tg = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      if (!n1) { n1 = cross(tg, Math.abs(tg[2]) > .9 ? [1, 0, 0] : [0, 0, 1]); } var dt = n1[0] * tg[0] + n1[1] * tg[1] + n1[2] * tg[2]; n1 = norm([n1[0] - tg[0] * dt, n1[1] - tg[1] * dt, n1[2] - tg[2] * dt]); var n2 = cross(tg, n1);
      for (j = 0; j < nu; j++) { var lo = j / nu * 2 * Math.PI, c = Math.cos(lo) * p[i][3], s = Math.sin(lo) * p[i][3]; v.push(p[i][0] + n1[0] * c + n2[0] * s, p[i][1] + n1[1] * c + n2[1] * s, p[i][2] + n1[2] * c + n2[2] * s); } }
    return grid(v, p.length - 1, nu); };
  // prism: a flat outline [[x,y]...] with thickness t (blades, fins, brims, anchors). Flat faces: one tone per face, like drawn pixel art.
  MK.prism = function (pts, t) { var P = pts.slice(), ar = 0, i, n = P.length, v = [], tr = [];
    for (i = 0; i < n; i++) ar += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1]; if (ar < 0) P.reverse();
    var idx = []; for (i = 0; i < n; i++) idx.push(i); var guard = 0;
    function inTri(p, a, b, c) { var d1 = (p[0] - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (p[1] - b[1]), d2 = (p[0] - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (p[1] - c[1]), d3 = (p[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (p[1] - a[1]); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }
    while (idx.length > 3 && guard++ < 999) { var cut = false; for (i = 0; i < idx.length; i++) { var a = P[idx[(i + idx.length - 1) % idx.length]], b = P[idx[i]], c = P[idx[(i + 1) % idx.length]]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) continue; var ok = true, j; for (j = 0; j < idx.length; j++) { var q = idx[j]; if (q === idx[i] || q === idx[(i + idx.length - 1) % idx.length] || q === idx[(i + 1) % idx.length]) continue; if (inTri(P[q], a, b, c)) { ok = false; break; } } if (ok) { tr.push(idx[(i + idx.length - 1) % idx.length], idx[i], idx[(i + 1) % idx.length]); idx.splice(i, 1); cut = true; break; } } if (!cut) break; }
    if (idx.length === 3) tr.push(idx[0], idx[1], idx[2]);
    var tt = []; for (i = 0; i < n; i++) v.push(P[i][0], P[i][1], t / 2); for (i = 0; i < n; i++) v.push(P[i][0], P[i][1], -t / 2);
    for (i = 0; i < tr.length; i += 3) { tt.push(tr[i], tr[i + 1], tr[i + 2]); tt.push(tr[i] + n, tr[i + 2] + n, tr[i + 1] + n); }
    for (i = 0; i < n; i++) { var k = (i + 1) % n; tt.push(i, i + n, k, k, i + n, k + n); }
    return finish(v, tt, false); };
  function buildMesh(s, sc, mirror) {
    var m = MK[s[0]].apply(null, s.slice(1)), v = m.v.slice(), n = m.n.slice(), i;
    for (i = 0; i < v.length; i += 3) { v[i] *= sc[0] * (mirror ? -1 : 1); v[i + 1] *= sc[1]; v[i + 2] *= sc[2]; var u = norm([n[i] / sc[0] * (mirror ? -1 : 1), n[i + 1] / sc[1], n[i + 2] / sc[2]]); n[i] = u[0]; n[i + 1] = u[1]; n[i + 2] = u[2]; }
    return { v: v, n: n, t: m.t };
  }

  // ---------------------------------------------------------------- registries filled by data.js
  R.RIGS = {}; R.ITEMS = {}; R.HAIR = {}; R.FACES = {}; R.ANIMS = {}; R.STAMPS = {}; R.FOES = {}; R.AURAS = {};
  R.SLOTS = ['body', 'hair', 'boots', 'coat', 'hat', 'weapon', 'trinket'];
  R.WEAR = ['hat', 'coat', 'boots', 'weapon', 'trinket', 'aura'];
  R.STANCES = { blade: {} }; R.RACES = { human: {} };
  var SLOTI = {}; R.SLOTS.forEach(function (s, i) { SLOTI[s] = i; });

  // ---------------------------------------------------------------- a figure from a recipe
  function swapLR(b) { var c = b.charAt(b.length - 1); return c === 'R' ? b.slice(0, -1) + 'L' : c === 'L' ? b.slice(0, -1) + 'R' : b; }
  R.figure = function (rec) {
    var rig = R.RIGS[rec.rig || 'biped'], P = {}, k, fig, race = R.RACES[rec.race || 'human'] || {}; for (k in rig.P) P[k] = rig.P[k]; if (race.P) for (k in race.P) P[k] = race.P[k]; if (rec.P) for (k in rec.P) P[k] = rec.P[k];
    if (race.skin && !rec.skin) { var r2 = {}; for (k in rec) r2[k] = rec[k]; r2.skin = race.skin; rec = r2; }
    fig = { rec: rec, rig: rig, P: P, bones: rig.bones(P), parts: [], stamps: [], bakes: {}, sparks: [], tip: null, smearCol: '#ffffff' };
    fig.boneI = {}; fig.bones.forEach(function (b, i) { fig.boneI[b.name] = i; }); fig.st = R.STANCES[rec.stance || 'blade'] || {}; fig.lift = 0; fig.attack = null; fig.shadow = false;
    var fit = rig.fit ? rig.fit(P) : {}, paint = {}, bulk = {}, hide = {}, hideHair = null, gid = 1;
    var wear = rec.wear || {}, items = [];
    R.WEAR.forEach(function (sl) { var id = wear[sl]; if (!id || sl === 'aura') return; var it = R.ITEMS[id]; if (!it) throw new Error('no item ' + id); items.push(it);
      for (k in (it.paint || {})) paint[k] = [it.paint[k], SLOTI[it.slot]]; for (k in (it.bulk || {})) bulk[k] = it.bulk[k]; (it.hide || []).forEach(function (h) { hide[h] = 1; }); if (it.hideHair) hideHair = it.hideHair; if (rec.hideHair) hideHair = rec.hideHair;
      if (it.lift) fig.lift = it.lift; if (it.shadow) fig.shadow = true; if (sl === 'weapon' && it.attack) fig.attack = it.attack;
      if (it.tip && sl === 'weapon') { fig.tip = it.tip; fig.smearCol = it.smear || '#ffffff'; } });
    if (rec.attackAnim) fig.attack = rec.attackAnim; if (rec.lift != null) fig.lift = rec.lift;
    function fitOf(b) { var f = fit[b]; if (f) return f; var bn = fig.bones[fig.boneI[b]]; while (bn && bn.parent) { if (fit[bn.parent]) return fit[bn.parent]; bn = fig.bones[fig.boneI[bn.parent]]; } return [1, 1, 1]; }
    function add(p, slot, useFit, mirror) {
      var b = mirror ? swapLR(p.b) : p.b; if (fig.boneI[b] == null) return;
      var f = useFit ? fitOf(b) : [1, 1, 1], f2 = useFit && p.fitAs ? fitOf(p.fitAs) : f, at = p.at || [0, 0, 0], rot = p.rot || [0, 0, 0], fs = (f2[0] + f2[1] + f2[2]) / 3;
      if (p.stamp) { fig.stamps.push({ bone: fig.boneI[b], bmp: p.stamp, at: [at[0] * f[0] * (mirror ? -1 : 1), at[1] * f[1], at[2] * f[2]], nrm: p.nrm ? [p.nrm[0] * (mirror ? -1 : 1), p.nrm[1], p.nrm[2]] : null, slot: slot, pal: p.pal, on: p.on, blink: p.blink, bias: p.bias == null ? 2 : p.bias, flipByX: p.flipByX }); return; }
      if (p.spark || p.emit) { fig.sparks.push({ bone: fig.boneI[b], at: [at[0] * f[0] * (mirror ? -1 : 1), at[1] * f[1], at[2] * f[2]], col: p.spark, emit: p.emit, ph: p.ph || 0 }); return; }
      var sc = p.uni ? [fs, fs, fs] : f2, part = { name: p.n || null, bone: fig.boneI[b], mesh: buildMesh(p.s, sc, mirror), M: mMul(mT(at[0] * f[0] * (mirror ? -1 : 1), at[1] * f[1], at[2] * f[2]), mEuler(mirror ? [rot[0], -rot[1], -rot[2]] : rot)), mat: matId(p.m), slot: slot, grp: p.g ? 'g' + p.g + slot : gid++ };
      fig.parts.push(part); return part;
    }
    rig.body(P, rec).forEach(function (p) {
      if (hide[p.n]) return; var q = {}, kk; for (kk in p) q[kk] = p[kk]; var slot = 0;
      if (paint[p.n]) { q.m = paint[p.n][0]; slot = paint[p.n][1]; }
      if (bulk[p.n]) { q.s = p.s.slice(); var bk = bulk[p.n]; q.s[1] *= bk; q.s[3] *= bk; }
      add(q, slot, false, false); if (p.mir) add(q, slot, false, true);
    });
    var hair = R.HAIR[rec.hair || 'none'] || [];
    hair.forEach(function (p) { if (hideHair === 'all' || (hideHair === 'top' && p.top)) return; var q = {}, kk; for (kk in p) q[kk] = p[kk]; if (!q.m) q.m = rec.hairCol || 'hairBlack'; add(q, 1, true, false); if (p.mir) add(q, 1, true, true); });
    items.forEach(function (it) { (it.parts || []).forEach(function (p) { add(p, SLOTI[it.slot], true, false); if (p.mir) add(p, SLOTI[it.slot], true, true); }); });
    (race.extra || []).concat(rec.extra || []).forEach(function (p) { add(p, 0, !!p.fit, false); if (p.mir) add(p, 0, !!p.fit, true); });
    var gmap = {}; fig.parts.forEach(function (p) { if (typeof p.grp === 'string') { if (!gmap[p.grp]) gmap[p.grp] = gid++; p.grp = gmap[p.grp]; } });
    fig.aura = wear.aura ? R.AURAS[wear.aura] : null; if (rec.aura) fig.aura = R.AURAS[rec.aura];
    fig.face = rec.face === false ? null : R.FACES[P.headW < 14.6 ? 'small' : (rec.face || 'hero')];
    return fig;
  };

  // ---------------------------------------------------------------- animation: bone keyframes, eased; sway bones simulated on top
  var EASE = { lin: function (u) { return u; }, 'in': function (u) { return u * u; }, out: function (u) { return 1 - (1 - u) * (1 - u); }, io: function (u) { return u * u * (3 - 2 * u); }, snap: function (u) { return u < 1 ? 0 : 1; }, over: function (u) { var s = 1.9; u -= 1; return u * u * ((s + 1) * u + s) + 1; } };
  function mergePose(base, p) { var o = {}, k; for (k in base) o[k] = base[k]; for (k in p) o[k] = p[k]; return o; }
  function resolvePose(fig, set, p) { var mp = fig.st.map || {}; if (typeof p === 'string') p = set.poses[mp[p] || p]; if (p.of) { var b = resolvePose(fig, set, p.of); p = mergePose(b, p); delete p.of; return p; } return mergePose(set.poses[mp.stance || 'stance'] || {}, p); }
  function lerpPose(a, b, u) { var o = {}, k, i; for (k in a) o[k] = a[k]; for (k in b) if (!(k in o)) o[k] = b[k];
    for (k in o) { var x = a[k], y = b[k]; if (typeof x === 'string' || typeof y === 'string') { o[k] = u >= .999 ? y : x; continue; } if (x && x.length !== undefined && typeof x !== 'string' || y && y.length !== undefined && typeof y !== 'string') { x = x || [0, 0, 0]; y = y || [0, 0, 0]; if (k === 'sq') { x = a[k] || [1, 1, 1]; y = b[k] || [1, 1, 1]; } var r = []; for (i = 0; i < 3; i++) r.push((x[i] || 0) + ((y[i] || 0) - (x[i] || 0)) * u); o[k] = r; } }
    return o; }
  function poseAt(fig, an, t) {
    var set = R.ANIMS[fig.rig.anims];
    if (an.fn) return mergePose(set.poses.stance || {}, an.fn(t, fig));
    var ks = an.keys, i; if (t <= ks[0].f) return resolvePose(fig, set, ks[0].p);
    for (i = 1; i < ks.length; i++) if (t <= ks[i].f) { var u = (t - ks[i - 1].f) / (ks[i].f - ks[i - 1].f); return lerpPose(resolvePose(fig, set, ks[i - 1].p), resolvePose(fig, set, ks[i].p), EASE[ks[i].e || 'io'](u)); }
    return resolvePose(fig, set, ks[ks.length - 1].p);
  }
  function worldOf(fig, pose, sway, time, dt) {
    var W = [], B = fig.bones, i;
    for (i = 0; i < B.length; i++) {
      var b = B[i], Mp = b.parent ? W[fig.boneI[b.parent]] : mT(0, 0, 0), a = pose[b.name] || [0, 0, 0], at = b.at, L;
      if (b.name === 'root') { var o = pose.root || [0, 0, 0], rr = pose.rootR || [0, 0, 0]; L = mMul(mT(o[0], o[1], o[2]), mMul(mRy(rr[2]), mMul(mRz(rr[1]), mRx(rr[0])))); if (pose.sq) L = mMul(L, [pose.sq[0], 0, 0, 0, 0, pose.sq[1], 0, 0, 0, 0, pose.sq[0], 0]); W.push(mMul(Mp, L)); continue; }
      if (b.name === 'hips' && fig.lift) at = [at[0], at[1] + fig.lift, at[2]];
      L = mMul(mT(at[0], at[1], at[2]), b.rest ? mEuler(b.rest) : mT(0, 0, 0));
      // "fwd" always moves the tip forward (+z): hanging bones (dir -1) turn the other way round x than standing ones (dir +1)
      var side = b.side || 1, R3 = mMul(mRy(a[2] * side), mMul(mRz(a[1] * side), mRx(a[0] * (b.dir === 1 ? 1 : -1))));
      var M = mMul(Mp, mMul(L, R3));
      if (b.sway && sway) {
        var J = [M[3], M[7], M[11]], d0 = norm(mDir(M, [0, -1, 0])), len = b.sway.len, st = sway[b.name], wv = b.sway.wind == null ? .1 : b.sway.wind;
        var T0 = [J[0] + d0[0] * len + Math.sin(time * 4.2 + i * 1.7) * wv * len, J[1] + d0[1] * len - (b.sway.g || 0) * len, J[2] + d0[2] * len - (.5 + .5 * Math.sin(time * 4.2 + i * 1.7 + 1.3)) * wv * len];
        if (!st) st = sway[b.name] = { p: T0.slice(), v: [0, 0, 0] };
        if (dt > 0) { var kS = b.sway.k || .22, dm = b.sway.d || .7, q; for (q = 0; q < 3; q++) { st.v[q] = (st.v[q] + (T0[q] - st.p[q]) * kS) * dm; st.p[q] += st.v[q]; } }
        var d1 = norm([st.p[0] - J[0], st.p[1] - J[1], st.p[2] - J[2]]), mx = b.sway.max == null ? .75 : b.sway.max, dd = d0[0] * d1[0] + d0[1] * d1[1] + d0[2] * d1[2];
        if (dd < Math.cos(mx)) { var kk = .5; d1 = norm([d0[0] + (d1[0] - d0[0]) * kk, d0[1] + (d1[1] - d0[1]) * kk, d0[2] + (d1[2] - d0[2]) * kk]); }
        st.p = [J[0] + d1[0] * len, J[1] + d1[1] * len, J[2] + d1[2] * len];
        var Rr = rotFromTo(d0, d1), Mr = M.slice(); Mr[3] = Mr[7] = Mr[11] = 0; M = mMul(Rr, Mr); M[3] = J[0]; M[7] = J[1]; M[11] = J[2];
      }
      W.push(M);
    }
    return W;
  }
  R.anim = function (fig, name) { var set = R.ANIMS[fig.rig.anims], v = (fig.rec.anims || {})[name]; if (!v && name === 'attack') v = fig.attack || fig.st.attack; return set.anims[v || name] || set.anims.idle; };
  R.bakeAnim = function (fig, name) {
    if (fig.bakes[name]) return fig.bakes[name];
    var an = R.anim(fig, name), n = an.n, SUB = 3, frames = [], sway = {}, f, s, pass, passes = an.loop ? 2 : 1;
    if (!an.loop) for (s = 0; s < 14; s++) worldOf(fig, poseAt(fig, an, 0), sway, s / 30, 1);
    for (pass = 0; pass < passes; pass++) for (f = 0; f < n; f++) {
      var W = null, pose = null, trail = [];
      for (s = 1; s <= SUB; s++) { var t = f - 1 + s / SUB; if (an.loop) t = (t + n) % n; else t = Math.max(0, t); pose = poseAt(fig, an, t); W = worldOf(fig, pose, sway, (pass * n + f - 1 + s / SUB) / an.fps, 1); }
      var meta = (an.meta || {})[f] || {};
      if (meta.smear && pass === passes - 1) { var bn = fig.boneI[meta.smear.bone || 'gripR'], tip = meta.smear.tip || fig.tip || [1, 5], N = 7, sp = meta.smear.span || 1; for (s = 0; s <= N; s++) { var Wt = worldOf(fig, poseAt(fig, an, f - sp + sp * s / N), null, 0, 0); trail.push([mPt(Wt[bn], [tip[0] + (tip[1] - tip[0]) * (meta.smear.from == null ? .45 : meta.smear.from), 0, 0]), mPt(Wt[bn], [tip[1], 0, 0])]); } }
      if (pass === passes - 1) frames.push({ W: W, face: pose.face || meta.face || 'idle', trail: trail, meta: meta, pose: pose });
    }
    frames.an = an; fig.bakes[name] = frames; return frames;
  };

  // ---------------------------------------------------------------- the renderer
  var Lg = norm([-.5, .72, .5]);
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function vnoise(x, y) { var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
  R.render = function (fig, o) {
    o = o || {};
    if (fig.shadow && !o._noShadow && !o.only && !o.raw) {       // The Borrowed Shadow: a taller dark copy of the figure, one frame late, standing behind
      var o1 = {}, o2 = {}, kk; for (kk in o) { o1[kk] = o[kk]; o2[kk] = o[kk]; } o1._noShadow = o2._noShadow = true; o2.f = (o.f || 0) - 1; o2.aura = false; o2.noFx = true;
      var A = R.render(fig, o1), B = R.render(fig, o2), d = A.img.data, bd = B.img.data, W = A.w, H = A.h, X, Y, k2 = 1.3, gy = A.oy, gx = A.ox - 17;
      for (Y = 0; Y < H; Y++) for (X = 0; X < W; X++) { var qa = (Y * W + X) * 4; if (d[qa + 3] && !(A.auraPx && A.auraPx[Y * W + X])) continue; var sx = Math.round(A.ox + (X - gx) / k2), sy = Math.round(gy + (Y - gy) / k2); if (sx < 1 || sy < 1 || sx >= W - 1 || sy >= H - 1) continue; var qb = (sy * W + sx) * 4; if (!bd[qb + 3]) continue;
        var ed = !bd[qb + 7] || !bd[qb - 1] || !bd[qb - W * 4 + 3] || !bd[qb + W * 4 + 3], c2 = ed ? [42, 208, 192] : ((X + Y) % 7 === 0 ? [30, 22, 56] : [14, 10, 30]); d[qa] = c2[0]; d[qa + 1] = c2[1]; d[qa + 2] = c2[2]; d[qa + 3] = 255; }
      if (B.face) { var fx2 = Math.round(gx + (B.face.x - A.ox) * k2), fy2 = Math.round(gy + (B.face.y - gy) * k2); [[-3, 0], [-2, 0], [2, 0], [3, 0]].forEach(function (e2) { var q3 = ((fy2 + e2[1]) * W + fx2 + e2[0]) * 4; if (fx2 > 4 && fy2 > 0 && d[q3] === 14) { d[q3] = 255; d[q3 + 1] = 255; d[q3 + 2] = 255; } }); }
      return A;
    } var fr = R.bakeAnim(fig, o.anim || 'idle'), F = fr[((o.f || 0) % fr.length + fr.length) % fr.length], w = o.w || 128, h = o.h || 112, ox = o.ox == null ? w / 2 : o.ox, oy = o.oy == null ? h - 8 : o.oy, sc = o.scale || 1;
    var yaw = o.yaw == null ? 64 : o.yaw, V = mMul(mRx(o.tilt == null ? 10 : o.tilt), mRy(yaw)), N = w * h, zb = new Float32Array(N), mid = new Uint16Array(N), pid = new Uint16Array(N), slot = new Uint8Array(N), sh = new Float32Array(N), i, j, x, y;
    for (i = 0; i < N; i++) zb[i] = -1e9;
    var only = o.only || null;
    function tri(ax, ay, az, bx, by, bz, cx, cy, cz, n0, n1, n2, m, g, sl) {
      var ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (ar === 0) return; var x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy))), X, Y, ia = 1 / ar;
      for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) { var px = X + .5, py = Y + .5, w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * ia, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * ia, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        var z = az * w0 + bz * w1 + cz * w2, q = Y * w + X; if (z <= zb[q]) continue; var nx = n0[0] * w0 + n1[0] * w1 + n2[0] * w2, ny = n0[1] * w0 + n1[1] * w1 + n2[1] * w2, nz = n0[2] * w0 + n1[2] * w1 + n2[2] * w2, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        zb[q] = z; mid[q] = m + 1; pid[q] = g; slot[q] = sl; sh[q] = (nx * Lg[0] + ny * Lg[1] + nz * Lg[2]) / l; }
    }
    function proj(p) { return [ox + p[0] * sc, oy - p[1] * sc, p[2] * sc]; }
    fig.parts.forEach(function (p) {
      if (only && !only[p.slot]) return; var M = mMul(V, mMul(F.W[p.bone], p.M)), v = p.mesh.v, n = p.mesh.n, t = p.mesh.t, nv = v.length / 3, sv = new Array(nv), sn = new Array(nv), k;
      for (k = 0; k < nv; k++) { sv[k] = proj(mPt(M, [v[k * 3], v[k * 3 + 1], v[k * 3 + 2]])); sn[k] = mDir(M, [n[k * 3], n[k * 3 + 1], n[k * 3 + 2]]); }
      for (k = 0; k < t.length; k += 3) { var a = sv[t[k]], b = sv[t[k + 1]], c = sv[t[k + 2]]; tri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], sn[t[k]], sn[t[k + 1]], sn[t[k + 2]], p.mat, p.grp, p.slot); }
    });
    var raw = !!o.raw;
    // ---- hand-made stamps, placed with a depth test so hats, hair and hands cover them correctly
    function stamp(rows, pal, cx, cy, z, bias, onGrp, sl, flip) {
      var bw = rows[0].length, bh = rows.length, X, Y;
      for (Y = 0; Y < bh; Y++) for (X = 0; X < bw; X++) { var ch = rows[Y].charAt(flip ? bw - 1 - X : X); if (ch === '.' || ch === ' ') continue; var px = cx + X, py = cy + Y; if (px < 0 || py < 0 || px >= w || py >= h) continue; var q = py * w + px; if (!mid[q]) continue; if (onGrp && !onGrp[pid[q]]) continue; if (zb[q] > z + bias) continue; var col = pal[ch]; if (!col) continue; mid[q] = flatId(col) + 1; if (sl != null) slot[q] = sl; }
    }
    var faceInfo = null;
    if (!raw && fig.face && fig.headGrp !== false && !o.noFace) {
      var hb = fig.boneI[fig.face.bone || 'head'], Mh = mMul(V, F.W[hb]), fw = mDir(Mh, [0, 0, 1]), ang = Math.atan2(fw[0], fw[2]) / RAD, aa = Math.abs(ang), view = aa < 24 ? 'F' : aa < 66 ? 'Q' : aa < 118 ? 'S' : null;
      if (view) { var fc = fig.face.make(fig, view, o.face || F.face, ang < 0), anc = proj(mPt(Mh, fc.anchor)), grp = {}; fig.parts.forEach(function (p) { if (p.name === 'head' || p.name === 'jaw' || p.name === 'snout') grp[p.grp] = 1; });
        faceInfo = { x: Math.round(anc[0]), y: Math.round(anc[1]), view: view };
        fc.stamps.forEach(function (s) { stamp(s.rows, fc.pal, Math.round(anc[0]) + (ang < 0 ? -s.x - s.rows[0].length + 1 : s.x), Math.round(anc[1]) + s.y, anc[2], 1e6, grp, null, ang < 0); }); }
    }
    if (!raw) fig.stamps.forEach(function (s) {
      if (only && !only[s.slot]) return; var M = mMul(V, F.W[s.bone]), p = proj(mPt(M, s.at)), flip = false; if (s.nrm) { var nn = mDir(M, s.nrm); if (nn[2] < .35) return; }
      if (s.flipByX) { var fx = mDir(M, [0, 0, 1]); flip = fx[0] < 0; }
      var bm = s.blink && ((o.tick == null ? (o.f || 0) : o.tick) % 8) >= 6 ? s.blink : s.bmp, rows = typeof bm === 'string' ? R.STAMPS[bm] : bm, pal = s.pal || R.STAMPS.pal;
      stamp(rows, pal, Math.round(p[0] - rows[0].length / 2), Math.round(p[1] - rows.length / 2), p[2], s.bias, null, s.slot, flip);
    });
    // ---- flat bands from the ramps
    var out = new Uint8ClampedArray(N * 4), band = new Uint8Array(N), q, m;
    for (q = 0; q < N; q++) { if (!mid[q]) continue; m = MATS[mid[q] - 1]; var s = sh[q]; band[q] = s < m.th[0] ? 0 : s < m.th[1] ? 1 : s < m.th[2] ? 2 : 3; }
    if (!raw) for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { q = y * w + x; if (!mid[q]) continue; var same = 0, other = -1, nb = [q - 1, q + 1, q - w, q + w]; for (i = 0; i < 4; i++) if (mid[nb[i]] === mid[q]) { if (band[nb[i]] === band[q]) same++; else other = band[nb[i]]; } if (!same && other >= 0) band[q] = other; }
    var line = new Uint8Array(N), thr = 1.6 * sc;
    if (!raw) for (y = 0; y < h - 1; y++) for (x = 0; x < w - 1; x++) { q = y * w + x; if (!mid[q]) continue; var nbs = [q + 1, q + w]; for (i = 0; i < 2; i++) { var r = nbs[i]; if (!mid[r] || pid[r] === pid[q]) continue; var dz = zb[q] - zb[r]; if (dz > thr) line[r] = 1; else if (dz < -thr) line[q] = 1; } }
    var flash = F.meta.flash && !o.noFx;
    for (q = 0; q < N; q++) { if (!mid[q]) continue; m = MATS[mid[q] - 1]; var c;
      if (raw) { var k = Math.max(0, Math.min(1, sh[q] * .5 + .5)); k = Math.round(k * 7) / 7; c = [m.ramp[2][0] * (.35 + .75 * k), m.ramp[2][1] * (.35 + .75 * k), m.ramp[2][2] * (.35 + .75 * k)]; }
      else if (line[q] && !m.flat) c = m.ink;
      else { c = m.ramp[band[q]]; if (o.rim !== false && !m.flat && band[q] < 2) { var xx = q % w; if (xx < w - 1 && !mid[q + 1] && (q < w || mid[q - w])) c = [(m.ramp[3][0] * .6 + 122) | 0, (m.ramp[3][1] * .6 + 96) | 0, (m.ramp[3][2] * .6 + 102) | 0].map(function (v) { return Math.min(255, v); }); } }
      if (flash) c = [255, 255, 255];
      out[q * 4] = c[0]; out[q * 4 + 1] = c[1]; out[q * 4 + 2] = c[2]; out[q * 4 + 3] = 255; }
    // ---- one-pixel outline round the outside (owned by the nearest neighbour's layer, so layers can be baked apart)
    var edge = new Uint8Array(N);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { q = y * w + x; if (mid[q]) continue; var best = -1e9, bq = -1; if (x > 0 && mid[q - 1] && zb[q - 1] > best) { best = zb[q - 1]; bq = q - 1; } if (x < w - 1 && mid[q + 1] && zb[q + 1] > best) { best = zb[q + 1]; bq = q + 1; } if (y > 0 && mid[q - w] && zb[q - w] > best) { best = zb[q - w]; bq = q - w; } if (y < h - 1 && mid[q + w] && zb[q + w] > best) { best = zb[q + w]; bq = q + w; }
      if (bq < 0) continue; m = MATS[mid[bq] - 1]; if (m.noLine) continue; var oc = raw ? [0, 0, 0] : m.glow || R.OUT; edge[q] = 1; slot[q] = slot[bq]; zb[q] = best; out[q * 4] = oc[0]; out[q * 4 + 1] = oc[1]; out[q * 4 + 2] = oc[2]; out[q * 4 + 3] = 255; }
    // ---- overlays without a line: smear, sparks, cast burst, aura
    function put(px, py, c, under) { if (px < 0 || py < 0 || px >= w || py >= h) return; var qq = (py * w + px) * 4; if (under && out[qq + 3]) return; out[qq] = c[0]; out[qq + 1] = c[1]; out[qq + 2] = c[2]; out[qq + 3] = 255; }
    if (!raw && !o.noFx && F.trail.length && !(only && !only[5] && fig.tip)) {
      var sm = new Float32Array(N), T = F.trail.map(function (l) { return [proj(mPt(V, l[0])), proj(mPt(V, l[1]))]; }), scol = R.ramp(fig.smearCol);
      var ftri = function (a, b, c, va, vb, vc) { var ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(ar) < 1e-6) return; var x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1]))), X, Y; for (Y = y0; Y <= y1; Y++) for (X = x0; X <= x1; X++) { var px = X + .5, py = Y + .5, w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / ar, w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / ar, w2 = 1 - w0 - w1; if (w0 < -.01 || w1 < -.01 || w2 < -.01) continue; var vv = va * w0 + vb * w1 + vc * w2; if (vv > sm[Y * w + X]) sm[Y * w + X] = vv; } };
      for (i = 0; i < T.length - 1; i++) { var a0 = (i + .5) / T.length, a1 = (i + 1.5) / T.length; ftri(T[i][0], T[i][1], T[i + 1][1], a0, a0, a1); ftri(T[i][0], T[i + 1][1], T[i + 1][0], a0, a1, a1); }
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { q = y * w + x; var a = sm[q]; if (!a) continue; if (slot[q] === 5 && (mid[q] || edge[q])) continue; if (a < .3 && ((x + y) & 1)) continue; if (a < .12) continue; put(x, y, a > .72 ? [255, 255, 255] : a > .45 ? scol[3] : scol[2], true); }
    }
    if (!raw && !o.noFx && F.meta.fx) F.meta.fx.forEach(function (e) { var bi = fig.boneI[e.bone]; if (bi == null) return; var p = proj(mPt(mMul(V, F.W[bi]), e.at || [0, 0, 0])), rows = R.STAMPS[e.bmp], X, Y, pal = e.pal || R.STAMPS.pal; for (Y = 0; Y < rows.length; Y++) for (X = 0; X < rows[0].length; X++) { var ch = rows[Y].charAt(X); if (ch !== '.' && pal[ch]) put(Math.round(p[0] - rows[0].length / 2) + X, Math.round(p[1] - rows.length / 2) + Y, hex(pal[ch]), e.under); } });
    if (!raw && !o.noFx) fig.sparks.forEach(function (s, si) { var tk0 = (o.tick == null ? (o.f || 0) : o.tick); if (only && !only[9]) return;
      if (s.emit) { var e = s.emit, p0 = proj(mPt(mMul(V, F.W[s.bone]), s.at)), n = e.n || 3, L = e.len || 8, j2; for (j2 = 0; j2 < n; j2++) { var t2 = (tk0 + j2 * (L / n) + s.ph) % L, ex = Math.round(p0[0] + e.d[0] * t2 + (e.w ? (hash(si, j2 + Math.floor((tk0 + j2 * (L / n) + s.ph) / L)) - .5) * e.w : 0)), ey = Math.round(p0[1] + e.d[1] * t2); put(ex, ey, hex(t2 > L * .6 && e.col2 ? e.col2 : e.col), !e.over); if (e.tall) put(ex, ey + 1, hex(e.col), !e.over); } return; }
      var ph = (tk0 + s.ph + si * 3) % 8; if (ph > 2) return; var p = proj(mPt(mMul(V, F.W[s.bone]), s.at)), px = Math.round(p[0]), py = Math.round(p[1]), c = hex(s.col), W = [255, 255, 255]; put(px, py, W); if (ph === 1) { put(px - 1, py, c); put(px + 1, py, c); put(px, py - 1, c); put(px, py + 1, c); put(px - 2, py, W); put(px + 2, py, W); put(px, py - 2, W); put(px, py + 2, W); } else if (ph === 2) { put(px - 1, py, c); put(px + 1, py, c); put(px, py - 1, c); put(px, py + 1, c); } });
    var auraPx = new Uint8Array(N); var au = o.aura === false ? null : (o.aura ? R.AURAS[o.aura] : fig.aura);
    if (!raw && au && !o.noFx && !only) {
      var D = new Float32Array(N), tk = o.tick == null ? (o.f || 0) : o.tick, Rr = au.r * (F.meta.flare ? 1.6 : 1), pass;
      for (q = 0; q < N; q++) D[q] = out[q * 4 + 3] ? 0 : 99;
      for (pass = 0; pass < 2; pass++) { for (y = h - 2; y >= 1; y--) for (x = 1; x < w - 1; x++) { q = y * w + x; D[q] = Math.min(D[q], D[q - 1] + 1.15, D[q + w] + .5, D[q + w - 1] + 1.3, D[q + w + 1] + 1.3); } for (y = 1; y < h - 1; y++) for (x = w - 2; x >= 1; x--) { q = y * w + x; D[q] = Math.min(D[q], D[q + 1] + 1.15, D[q - w] + 1.9); } }
      var ac = au.cols.map(hex);
      for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { q = y * w + x; if (out[q * 4 + 3] || D[q] > 60) continue; var nz = vnoise(x * .3, (y + tk * 2.4) * .22) * .75 + vnoise(x * .11 + 7, (y + tk * 1.3) * .1) * .45, lim = Rr * (.25 + nz * .9), d = D[q]; if (d >= lim) continue; var u = d / lim; put(x, y, u < .34 ? ac[0] : u < .7 ? ac[1] : ac[2]); auraPx[q] = 1; }
      if (au.bolt) { var nb2 = au.bolts || 2; for (i = 0; i < nb2; i++) { var seed = Math.floor(tk / 2) * 7 + i * 13, bx = Math.round(ox + (hash(seed, 1) - .5) * w * .5), by = Math.round(oy - hash(seed, 2) * (au.h || 50) - 4), rows = R.STAMPS[au.bolt[(seed + i) % au.bolt.length]], X, Y; if (tk % 2 === 0 || hash(seed, 3) > .5) for (Y = 0; Y < rows.length; Y++) for (X = 0; X < rows[0].length; X++) { var ch = rows[Y].charAt(X); if (ch !== '.') put(bx + X, by + Y, hex(au.boltPal[ch]), ch === 'o'); } } }
      if (au.motes) for (i = 0; i < au.motes; i++) { var life = ((tk * 1.0 + i * 5) % 12), mx = Math.round(ox + (hash(i, 9) - .5) * (au.w || 40)), my = Math.round(oy - life * (au.h || 50) / 10 - hash(i, 4) * 6); if (life < 10) put(mx, my, life < 6 ? ac[0] : ac[1], true); }
    }
    return { img: new ImageData(out, w, h), w: w, h: h, z: zb, auraPx: auraPx, slot: slot, edge: edge, mid: mid, face: faceInfo, ox: ox, oy: oy };
  };
  R.canvas = function (res) { var c = document.createElement('canvas'); c.width = res.w; c.height = res.h; c.getContext('2d').putImageData(res.img, 0, 0); return c; };
  R.draw = function (ctx, res, x, y, px, flip) { ctx.imageSmoothingEnabled = false; var c = R.canvas(res); if (flip) { ctx.save(); ctx.translate(x + res.w * px, y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0, res.w * px, res.h * px); ctx.restore(); } else ctx.drawImage(c, x, y, res.w * px, res.h * px); };
  R.colours = function (res) { var s = {}, d = res.img.data, i, n = 0; for (i = 0; i < d.length; i += 4) if (d[i + 3]) { var k = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; if (!s[k]) { s[k] = 1; n++; } } return n; };
})();
