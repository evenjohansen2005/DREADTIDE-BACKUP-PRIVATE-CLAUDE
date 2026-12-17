/* D3 THE HAND: the director. Every frame is a pure function of (plan, t, taps): render(t) reads the beat sheet (plan.js) and draws
   the world (640x360, 2 screen px per world px; the chests at 2 world px per art px) through the camera, then the screen layer.
   window.REVEAL = { ready, play(opts), seek(ms), t(), dur(), state(), beats(), plan(), tap(x, y), skip() } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, P = RK.P, R = Math.round, CAM = RK.CAM, W = RK.WORDS, T = RK.TIERS;
  var BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^\/]*$/, '');
  var LAB = BASE + '../../';
  var CHX = 320, FLOOR = 300, CAPX = 200, K = 1;   /* ONE pixel size per shot: the chests, the captain and the shared art are all 1 art px = 1 world px; the camera's whole-step scale makes a shot close or wide */
  var cv = document.getElementById('view'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  var WC = P.canvas(640, 360), WG = WC.getContext('2d');
  var ERR = []; window.addEventListener('error', function (e) { ERR.push(String(e.message)); });

  /* ================================================================ assets */
  var IMG = {}, CH = {}, ok = false, waiters = [];
  function img(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { ERR.push('missing ' + src); res(null); }; im.src = src; }); }
  /* which ladder is which chest TYPE (and why): REGULAR = r2c, the arched classic, the plainest iron COMMON rung (humble);
     GOLD = r2b, the skull hoard (the most "pirate gold" silhouette); RUBY = r2a, the RUBY HEART (its lock is a fist-sized ruby);
     KRAKEN'S = r2d (its own chest: the arms climb it rung by rung); DIAMOND = r2c re-coloured frost (ice-blue planks, born from crystals);
     DEEP-SEA = r2b re-coloured kelp (sea-green planks, barnacled). The four ladders are the shared round-2 art; the two re-colours are mine. */
  var LADDER = { REGULAR: ['r2c', null], GOLD: ['r2b', null], RUBY: ['r2a', null], "KRAKEN'S": ['r2d', null], DIAMOND: ['r2c', 'frost'], 'DEEP-SEA': ['r2b', 'kelp'] };
  function recolor(im, how) {
    var c = P.canvas(im.width, im.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); if (!how) return c;
    var id = g.getImageData(0, 0, c.width, c.height), d = id.data;
    var ramp = how === 'frost' ? [[20, 36, 64], [44, 74, 112], [84, 130, 170], [150, 196, 224], [210, 236, 250]] : [[10, 30, 26], [22, 58, 48], [40, 92, 70], [70, 128, 96], [120, 170, 130]];
    for (var i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue; var r = d[i], gg = d[i + 1], b = d[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 510, s = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255) + 1e-6);
      var h = 0; if (mx !== mn) { if (mx === r) h = ((gg - b) / (mx - mn)) % 6; else if (mx === gg) h = (b - r) / (mx - mn) + 2; else h = (r - gg) / (mx - mn) + 4; h *= 60; if (h < 0) h += 360; }
      if (h >= 5 && h <= 42 && l < 0.46 && s > 0.18) { var q = ramp[Math.min(4, Math.floor(l / 0.46 * 5))]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }
    }
    g.putImageData(id, 0, 0); return c;
  }
  function loadChests() {
    var jobs = [];
    Object.keys(LADDER).forEach(function (type) {
      var L = LADDER[type], set = { rungs: [], open7: null }; CH[type] = set;
      for (var r = 1; r <= 7; r++) (function (r) { jobs.push(img(LAB + 'chestswarm/' + L[0] + '/ladder-' + r + '.png').then(function (im) { if (im) set.rungs[r - 1] = r === 7 ? recolor(im, null) : recolor(im, L[1]); })); })(r);
      jobs.push(img(LAB + 'chestswarm/' + L[0] + '/ladder-open-7.png').then(function (im) { if (im) set.open7 = recolor(im, null); }));
    });
    return Promise.all(jobs);
  }
  function loadDeck() { return Promise.all(['sky', 'ship', 'us', 'deck'].map(function (k) { return img(LAB + 'chest/deck-' + k + '.png').then(function (im) { IMG[k] = im; }); })).then(function () { RK.ZONE.bake(IMG); }); }
  var ready = new Promise(function (res) {
    Promise.all([W.ready, RK.ART.ready, loadChests(), loadDeck(), new Promise(function (r2) {
      /* the captain's sprites come from the dojo engine (read-only). Boot it WITHOUT the 36-weapon warm-up (a13's lesson: 23 s) and without its own
         render loop (it would draw clips into a hidden canvas every frame): its rAF call right after our callback is swallowed once. */
      if (!window.PEOPLE || !window.DJ) return r2();
      PEOPLE.ready(function () { if (DJ.ready) return r2(); DJ.boot(function () { var raf = window.requestAnimationFrame; window.requestAnimationFrame = function () { return 0; }; Promise.resolve().then(function () { window.requestAnimationFrame = raf; }); r2(); }); });
    })]).then(function () {
      RK.TRANS.bakeMaelstrom(); prewarm(); ok = true; res(); waiters.forEach(function (f) { f(); });
    });
  });

  /* GPU cost: every pixel read-back and sprite bake happens ONCE, at load (the captain's poses and grips) or at play() (this weapon's angles), never mid-film */
  function prewarm() {
    if (!window.DJ || !DJ.hero || !window.M4) return;
    ['idle', 'land', 'victory', 'stagger', 'jump', 'walkin'].forEach(function (an) { var n = PEOPLE.len(DJ.hero, an); for (var k = 0; k < Math.min(n, 40); k++) { DJ.spr(DJ.hero, an, k, false, '#010101', '', 1); M4.grip(an, k, false); } });
  }
  function warmWeapon(id) { if (!window.M4 || !wdef(id)) return; var d = heldDef(id); for (var a = 0; a < 360; a += 5.625) { M4.raster(d, a, 0, 0, false); } M4.silW(d, 90, 0, 0, false, '#2A2C36'); M4.silW(d, 90, 0, 0, false, '#5A5E6A'); M4.silW(d, 90, 0, 0, false, '#FFF6C8'); M4.silW(d, 0, 0, 0, false, '#07060E'); }
  /* ================================================================ state */
  var S = { opts: null, plan: null, waits: {}, taps: [], t: 0, paused: false, last: 0, choice: null, tc: 0, seed: 1, weapon: null, hover: null };
  function build() {
    S.plan = D3PLAN.build(S.opts, S.waits);
    var m = S.plan.meta, pool = D3PLAN.POOL[m.final];
    S.weapon = S.opts.weapon || pool[(S.seed >>> 0) % pool.length];
    m.weapon = S.weapon; m.power = D3PLAN.power(m.final, m.grade); m.base = D3PLAN.power(m.final, 'F'); m.oneIn = D3PLAN.oneIn(m.final, m.grade);
    warmWeapon(S.weapon);
    m.name = (window.M4 && M4.byId && M4.byId[S.weapon] && M4.byId[S.weapon].name) || (window.M4 && M4.items && (M4.items.filter(function (x) { return x.id === S.weapon; })[0] || {}).name) || S.weapon.toUpperCase();
  }
  function play(opts) { S.opts = opts || S.opts; S.waits = {}; S.taps = []; S.t = 0; S.paused = false; S.choice = null; S.seed = (S.opts.seed || 1); build(); return S.plan.meta; }
  function seek(ms) { S.t = Math.max(0, ms); S.paused = true; render(S.t); }

  /* ================================================================ small helpers */
  var wtNow = 0;
  function wage(b, t) { return wtNow - CAM.worldTime(S.plan, b.t); }
  function on(t, m, a) { return S.plan.on(t, m, a); }
  function last(t, m, a) { return S.plan.last(t, m, a); }
  function sceneAt(t) { var best = null; ['deck', 'black', 'maelstrom', 'temper', 'end', 'omen'].forEach(function (a) { var l = last(t, 'scene', a); if (l && (!best || l.b.t >= best.b.t)) best = l; }); return best || { b: { a: 'deck', t: 0, p: {} }, age: t }; }
  function rungAt(t) { var l = last(t, 'chest', 'rung'); return l ? l.b.p.r : 0; }
  function chestSet() { return CH[S.plan.meta.type]; }
  function spr(r) { var s = chestSet(); return s.rungs[r] || s.rungs[0]; }

  /* ================================================================ the chest: where it is and how it moves */
  function chestPose(t) {
    var p = { x: CHX, y: FLOOR, sx: 1, sy: 1, vis: true, alpha: 1, lift: 0, shake: [0, 0], dim: 0 };
    var m = S.plan.meta, ar = last(t, 'chest', 'arrive');
    if (ar && ar.age < ar.b.d) arrivePose(p, ar.age, ar.b.p, t);
    /* float: lift beats raise it; the open, a settle and the eruption bring it down */
    var lf = last(t, 'chest', 'lift'), h = 0;
    if (lf) h = lf.b.p.h * U.eo(lf.age / lf.b.d);
    var bl = last(t, 'chest', 'build'); if (bl && bl.age >= 0) h = Math.max(h, U.lerp(lf ? lf.b.p.h : 0, bl.b.p.tier >= 5 ? 16 : 13, U.eo(bl.age / bl.b.d)));
    var se = last(t, 'chest', 'settle'), jo = last(t, 'chest', 'jolt');
    if (se && (!jo || jo.b.t < se.b.t || jo.age < 0)) { var u = U.eio(se.age / se.b.d); h = U.lerp(h, h * 0.15, u); p.dim = U.step(u, 3); }
    else if (jo && jo.age < jo.b.d) { var uj = jo.age / jo.b.d; p.y -= R(Math.sin(uj * Math.PI) * 10); p.sx = uj < 0.2 ? 0.9 : 1; p.sy = uj < 0.2 ? 1.12 : 1; }
    var op = last(t, 'chest', 'open'); if (op) h = h * (1 - U.eo(op.age / 300));
    var er = last(t, 'chest', 'erupt'); if (er && er.age < er.b.d) { var ue = er.age / 1600; if (ue < 1) { p.y = R(U.lerp(-160, FLOOR, U.ei(ue))); } h = 0; }
    p.lift = R(h + (h > 0 ? Math.sin(wtNow / 380) * 2 : 0));
    /* squash and stretch */
    var bo = last(t, 'chest', 'bounce'); if (bo && bo.age < bo.b.d) { var ub = bo.age / bo.b.d; p.sy *= ub < 0.25 ? 0.86 : ub < 0.55 ? 1.12 : 1; p.sx *= ub < 0.25 ? 1.1 : ub < 0.55 ? 0.94 : 1; if (ub >= 0.25 && ub < 0.75) p.y -= R(Math.sin((ub - 0.25) / 0.5 * Math.PI) * 10); }
    var ex = last(t, 'chest', 'exhale'); if (ex && ex.age < ex.b.d) { var ux = ex.age / ex.b.d; p.sy *= ux < 0.3 ? 0.96 : 1; }
    /* the strain on the chest during a seal's charge (the same for every outcome) */
    var ch = on(t, 'seal', 'charge')[0]; if (ch) { var uc = ch.u; p.sy *= 1 - 0.03 * U.step(uc, 3); p.sx *= 1 + 0.02 * U.step(uc, 3); var a = U.lerp(0, 2, uc); p.shake = [R((U.hash(Math.floor(ch.age / 45), 3) - 0.5) * 2 * a), 0]; }
    var bb = on(t, 'chest', 'build')[0]; if (bb) { var ab = bb.b.p.tier >= 5 ? U.lerp(1, 5, bb.u) : U.lerp(0.5, 2, bb.u); p.shake = [R((U.hash(Math.floor(bb.age / 40), 5) - 0.5) * 2 * ab), R((U.hash(Math.floor(bb.age / 40), 6) - 0.5) * 2 * ab * 0.5)]; }
    if (rungAt(t) === 5 && !op) { var am = 1.5; p.shake[0] += R((U.hash(Math.floor(t / 50), 7) - 0.5) * 2 * am); }
    return p;
  }
  function arrivePose(p, age, ap, t) {
    var type = ap.type, land = ap.land;
    if (type === 'REGULAR') { if (age < land) { var u = age / land; p.y = R(U.lerp(-60, FLOOR, u * u)); } else { var a = age - land; if (a < 90) { p.sy = 0.84; p.sx = 1.14; } else if (a < 200) { p.sy = 1.08; p.sx = 0.95; } } }
    else if (type === 'GOLD') { if (age < land) { var u2 = U.ei(age / land); p.y = R(U.lerp(-80, FLOOR, u2)); p.x = R(U.lerp(520, CHX, u2)); } else { var a2 = age - land; if (a2 < 90) { p.sy = 0.86; p.sx = 1.12; } else if (a2 < 220) { p.sy = 1.06; } } }
    else if (type === 'DIAMOND') { if (age < land) p.vis = false; else if (age < land + 160) { p.sy = 1.1; p.sx = 0.92; } }
    else if (type === 'RUBY') { if (age < 500) p.vis = false; else if (age < land) { var u3 = U.eio((age - 500) / (land - 500)); p.y = R(U.lerp(60, FLOOR, u3)); } }
    else if (type === 'DEEP-SEA') {
      if (age < 600) p.vis = false;
      else if (age < 1200) { var u4 = U.eo((age - 600) / 600); p.x = 96; p.y = R(U.lerp(200, 70, u4)); }
      else if (age < land) { var u5 = U.eio((age - 1200) / (land - 1200)); p.x = R(U.lerp(96, CHX, u5)); p.y = R(U.lerp(70, FLOOR, u5) - Math.sin(u5 * Math.PI) * 60); }
    } else if (type === "KRAKEN'S") {
      var tip = krakenTip(age * 7 / 6); if (age * 7 / 6 < 3000) p.vis = false; else if (age < land) { p.x = R(tip[0]); p.y = R(tip[1]); }
    }
  }
  /* the delivery arm's tip over time (the chest rests in its curl) */
  function krakenTip(age) {
    if (age < 3000) return [600, 240];
    if (age < 4000) { var u = U.eo((age - 3000) / 1000); return [U.lerp(600, 520, u), U.lerp(240, 110, u)]; }
    if (age < 4800) { var u2 = U.eio((age - 4000) / 800); return [U.lerp(520, CHX, u2), U.lerp(110, FLOOR, u2) - Math.sin(u2 * Math.PI) * 30]; }
    if (age < 5400) return [CHX + 30, FLOOR - 6];
    var u3 = U.ei((age - 5400) / 800); return [U.lerp(CHX + 30, 610, u3), U.lerp(FLOOR - 6, 230, u3)];
  }

  /* ================================================================ the captain */
  function capState(t) {
    var a = last(t, 'cap', 'anim'), anim = 'idle', tick = Math.floor(wtNow / 100), x = CAPX;
    if (a && a.age < a.b.d) { anim = a.b.p.anim; var n = window.PEOPLE && DJ && DJ.hero ? PEOPLE.len(DJ.hero, anim) : 8; tick = anim === 'walkin' ? Math.floor(a.age / 100) % n : Math.min(n - 1, Math.floor(a.age / 100)); }
    else if (window.PEOPLE && window.DJ && DJ.hero) tick = tick % PEOPLE.len(DJ.hero, 'idle');   /* loop the idle (an unbounded tick baked a new sprite every 100 ms) */
    var se = last(t, 'cap', 'anim'); var walk = S.plan.all('cap', 'anim').filter(function (b) { return b.p.fwd && b.t <= t; }).pop();
    if (walk) { var jo = S.plan.all('cap', 'anim').filter(function (b) { return b.p.jump && b.t >= walk.t && b.t <= t; })[0]; var u = U.eo(Math.min(1, (t - walk.t) / walk.d)); var off = 44 * u; if (jo) off *= 1 - U.eo((t - jo.t) / 500); x += R(off); }
    var holding = !!last(t, 'weapon', 'name') || (last(t, 'cap', 'anim') && last(t, 'cap', 'anim').b.p.catch);
    return { anim: anim, tick: tick, x: x, holding: holding };
  }
  function drawCaptain(g, cs, k, fx, fy, o) {
    if (!window.DJ || !DJ.hero) { P.rect(g, fx - 8, fy - 40, 16, 40, '#E07A30'); return null; }
    o = o || {}; var s = DJ.spr(DJ.hero, cs.anim, cs.tick, false, '#010101', '', 1);
    if (SILH) { silDraw(g, s, 0, 0, 200, 150, R(fx - 100 * k), R(fy - 130 * k), 200 * k, 150 * k); return { img: s, x: fx - 100 * k, y: fy - 130 * k, w: 200 * k, h: 150 * k }; }
    if (o.weapon) return capHold(g, cs.anim, cs.tick, fx, fy, k, o);
    g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 200, 150, R(fx - 100 * k), R(fy - 130 * k), 200 * k, 150 * k);
    return { img: s, x: fx - 100 * k, y: fy - 130 * k, w: 200 * k, h: 150 * k };
  }
  /* weapons (copied from chest/finale2.js, read-only: the m4 weapons rasterised natively per angle) */
  var COPIES = {};
  function wdef(id) { return window.M4ART && M4ART[id]; }
  function wlen(id) { var d = wdef(id); return d ? (d.lenAt ? d.lenAt(0) : d.len) : 20; }
  function copyAt(id, k, tag) { var key = id + tag + R(k * 100); if (COPIES[key]) return COPIES[key]; var d = wdef(id), c = {}; for (var q in d) c[q] = d[q]; c.id = d.id + '_' + tag + R(k * 100); c.k = k; return (COPIES[key] = c); }
  function heldDef(id) { return copyAt(id, Math.min(M4.SCALE, 1.25 * 58 / wlen(id)), 'd3h'); }
  function bigDef(id) { return copyAt(id, U.clamp(60 / wlen(id), 1.1, 3), 'd3b'); }
  function kOf(d) { return d.k || M4.SCALE; }
  function q64(a) { return R(a / 5.625) * 5.625; }
  function wGrip(g, d, ang, gx, gy, sc, aura, alpha, silCol) {
    var r = M4.raster(d, q64(ang), 0, 0, false); g.save(); g.imageSmoothingEnabled = false; var A0 = alpha === undefined ? 1 : alpha;
    if (aura) [[3, 0.3], [2, 0.6], [1, 1]].forEach(function (q, i) { var sl = M4.silW(d, q64(ang), 0, 0, false, Array.isArray(aura) ? aura[i % aura.length] : aura), o = q[0] * sc; g.globalAlpha = q[1] * A0;
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { g.drawImage(sl.c, R(gx - sl.ox * sc + v[0] * o), R(gy - sl.oy * sc + v[1] * o), sl.c.width * sc, sl.c.height * sc); }); });
    g.globalAlpha = A0;
    if (silCol) { var s2 = M4.silW(d, q64(ang), 0, 0, false, silCol); g.drawImage(s2.c, R(gx - s2.ox * sc), R(gy - s2.oy * sc), s2.c.width * sc, s2.c.height * sc); }
    else g.drawImage(r.c, R(gx - r.ox * sc), R(gy - r.oy * sc), r.c.width * sc, r.c.height * sc);
    g.restore(); return { gx: gx, gy: gy, L: wlen(d.id.split('_')[0]) * kOf(d) * sc, ang: ang, img: r.c, x: gx - r.ox * sc, y: gy - r.oy * sc, w: r.c.width * sc, h: r.c.height * sc };
  }
  function wCenter(g, d, id, ang, cx, cy, sc, aura, alpha, silCol) { var L = wlen(id) * kOf(d), a = ang * Math.PI / 180; return wGrip(g, d, ang, cx - 0.5 * L * Math.sin(a) * sc, cy + 0.5 * L * Math.cos(a) * sc, sc, aura, alpha, silCol); }
  function capHold(g, anim, tick, fx, fy, k, o) {
    var gr = M4.grip(anim, tick, false) || M4.grip('idle', 0, false) || { dx: 8, dy: -30, ang: 40 }, hx = fx + gr.dx * k, hy = fy + gr.dy * k, d = heldDef(S.weapon), ang = o.ang === undefined ? gr.ang : o.ang;
    var back = gr.dx < -1 || anim === 'victory'; if (back) wGrip(g, d, ang, hx, hy, k, o.aura);
    var s = DJ.spr(DJ.hero, anim, tick, false, '#010101', '', 1); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 200, 150, R(fx - 100 * k), R(fy - 130 * k), 200 * k, 150 * k);
    if (!back) wGrip(g, d, ang, hx, hy, k, o.aura);
    return { img: s, x: fx - 100 * k, y: fy - 130 * k, w: 200 * k, h: 150 * k };
  }

  /* ================================================================ the world */
  /* ---- the artists' zone worlds (brief 138, world/): golden hour and blood night replace the re-coloured deck layers when they are there;
     the blood night has its own pre-drawn 6-degree tilt (RotSprite), which then replaces the camera's rotation */
  var TILTART = false;
  function A(n) { return RK.ART.get('world', n); }
  function zoneArt(z, part) {
    if (z === 'gold') return part === 'sky' ? A('golden_sky') : A('golden_deck');
    if (z === 'blood') return part === 'sky' ? (TILTART ? A('blood_sky_tilt') : A('blood_sky')) : (TILTART ? A('blood_deck_tilt') : A('blood_deck'));
    return null;
  }
  function zonePart(g, part, t) {
    /* part 'sky' = the sky layer; part 'fore' = ship + us + deck (one image in the art, three baked layers otherwise) */
    var s = last(t, 'zone', 'set'), z = s ? s.b.p.z : 'dusk', from = 'dusk';
    if (s) S.plan.all('zone', 'set').forEach(function (o) { if (o.t < s.b.t) from = o.p.z; });
    function one(zz) { var e = zoneArt(zz, part); if (e) { RK.ART.draw(g, e, 0, 0, 0, 1); return; } if (part === 'sky') RK.ZONE.ZL(g, 'sky', zz); else { RK.ZONE.ZL(g, 'ship', zz); RK.ZONE.ZL(g, 'us', zz); RK.ZONE.ZL(g, 'deck', zz); } }
    if (s && s.age < s.b.d) { one(from); g.globalAlpha = [0.34, 0.67, 1][Math.floor(s.age / s.b.d * 3)]; one(z); g.globalAlpha = 1; } else one(z);
  }
  /* MYTHICAL's ONE picture: for ~1.7 s after the hit the world is black, rimmed in red; only the eye, the moon and the chest keep colour */
  var SILH = false;
  function silDraw(g, img, sx, sy, sw, sh, dx, dy, dw, dh) { var a = P.sil(img, '#FF2E63'), b = P.sil(img, '#07020A'); g.drawImage(a, sx, sy, sw, sh, dx, dy - 1, dw, dh); g.drawImage(a, sx, sy, sw, sh, dx - 1, dy, dw, dh); g.drawImage(b, sx, sy, sw, sh, dx, dy, dw, dh); }
  function drawWorld(t, scene, noChest) {
    var sh0 = on(t, 'fx', 'silhouette')[0]; SILH = !!sh0;
    var g = WG, m = S.plan.meta, z = RK.ZONE;
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    if (scene.b.a === 'maelstrom') return drawMaelstrom(g, t, scene);
    /* sky (with the sea at the left) */
    zonePart(g, 'sky', t);
    skyExtras(g, t);
    /* far actors: on the sea band behind the rail */
    S.plan.all('actors').forEach(function (b) {
      var age = t - b.t; if (age < 0 || age > b.d) return;
      if (b.a === 'shoal') RK.ACTORS.shoal(g, age, b.d, b.p);
      if (b.a === 'flee') { RK.ACTORS.shoal(g, age, b.d * 0.6, { kind: 'normal', dir: -1 }); }
      if (b.a === 'tealEye') RK.ACTORS.tealEye(g, age, b.d, { x: 92, y: 176 });
    });
    seaWall(g, t);
    var re = on(t, 'actors', 'redEye')[0], cm = last(t, 'fx', 'calm'), bkk = last(t, 'scene', 'black'); if (re && bkk && bkk.b.t > re.b.t) re = null; if (re) { var dd = cm && cm.b.t > re.b.t ? (cm.b.t - re.b.t) + 900 : re.b.d; if (re.age < dd) RK.ACTORS.redEye(g, re.age, dd, { x: 440, y: 118, delay: 200 }); }   /* inside the risen wall, behind the enemy ship (the artist's placement) */
    var foreArt = !!zoneArt(RK.ZONE.current(S.plan, t), 'fore'); if (!foreArt) RK.ZONE.layer(g, 'ship', S.plan, t);
    /* the delivery arm rises from the sea BEHIND the rail, then comes over it */
    var ar = last(t, 'chest', 'arrive'); if (ar && ar.age < ar.b.d && m.type === "KRAKEN'S") krakenArm(g, ar.age * 7 / 6, 'back');
    if (ar && ar.age < ar.b.d && m.type === 'DEEP-SEA') waterspout(g, ar.age);
    if (SILH) { var fe = zoneArt('blood', 'fore'); if (fe) { var f0 = RK.ART.frame(fe, 0); silDraw(g, fe.img, f0[0], f0[1], f0[2], f0[3], 0, 0, 640, 360); } else { ['ship', 'us', 'deck'].forEach(function (n) { var L = RK.ZONE.BAKED[n].blood; silDraw(g, L, 0, 0, 640, 360, 0, 0, 640, 360); }); } }
    else if (foreArt) zonePart(g, 'fore', t); else { RK.ZONE.layer(g, 'us', S.plan, t); RK.ZONE.layer(g, 'deck', S.plan, t); }
    /* the empty sea after the fish flee: a still, dark band (the tell that the sea itself is coming) */
    var fl = last(t, 'actors', 'flee'); if (fl && fl.age > fl.b.d * 0.6 && !last(t, 'scene', 'black')) { g.fillStyle = 'rgba(6,8,20,' + (0.35 * U.step((fl.age - fl.b.d * 0.6) / 400, 3)).toFixed(2) + ')'; g.fillRect(0, 150, 640, 52); }
    var ag = S.plan.all('afterglow'); if (ag.length && t > ag[0].t) RK.AFTERGLOW.draw(g, 6, 0, { life: 1e9, floor: FLOOR });
    if (m.final >= 4 && sceneAt(t).b.a === 'deck' && last(t, 'chest', 'open') && last(t, 'chest', 'open').age > 900) RK.AFTERGLOW.draw(g, m.final, 0, { life: 1e9, floor: FLOOR + 4 });
    frameArms(g, t);
    worldFx(g, t, 'back');
    /* the captain */
    var cs = capState(t), capR = drawCaptain(g, cs, K, cs.x, FLOOR + 2, { weapon: cs.holding });
    /* the chest */
    var cr = noChest ? null : drawChest(g, t);
    worldFx(g, t, 'front');
    if (ar && ar.age < ar.b.d && m.type === "KRAKEN'S") krakenArm(g, ar.age * 7 / 6, 'front');
    arrivalFx(g, t);
    weaponFlight(g, t);
    return { cap: capR, chest: cr };
  }
  function skyExtras(g, t) {
    var gr0 = on(t, 'fx', 'godrays')[0], ga = A('golden_rays'); if (gr0 && ga) { RK.ART.draw(g, ga, Math.floor(gr0.age / 250), 0, 0, 1); }
    var st0 = on(t, 'fx', 'storm')[0], cl0 = A('blood_clouds_left'), cr0 = A('blood_clouds_right');
    if (st0 && cl0 && cr0) { var cal = last(t, 'fx', 'calm'), th = cal && cal.age > 0 ? U.eo(cal.age / cal.b.d) : 0, u0 = U.eo(st0.age / 600); RK.ART.draw(g, cl0, 0, R(-320 * (1 - u0) - 320 * th), 0, 1); RK.ART.draw(g, cr0, 0, R(320 * (1 - u0) + 320 * th), 0, 1); }
    var mo0 = on(t, 'fx', 'moon')[0];
    if (mo0 && A('blood_moon_48')) { var mi = mo0.age < 700 ? 'blood_moon_48' : mo0.age < 1250 ? 'blood_moon_72' : 'blood_moon_104', my0 = R(U.lerp(120, 58, U.eo(mo0.age / 700))); if (mo0.age < mo0.b.d - 600 || Math.floor(mo0.age / 100) % 2) RK.ART.draw(g, A(mi), 0, 236, my0, 1); }
    var lt0 = on(t, 'fx', 'lightning')[0], bl = A('blood_lightning');
    if (lt0 && bl) [[150, 0], [520, 120], [330, 260]].forEach(function (q, i) { var a = lt0.age - q[1]; if (a >= 0 && a < 100) RK.ART.draw(g, bl, i, q[0], 192, 1); });
    if (A('blood_sky')) { var gr = on(t, 'fx', 'godrays')[0]; if (gr && !ga) RK.FX.godRays(g, 40, -20, 0.95, gr.age, { a: 0.3, col: '#FFE680', n: 6 }); return; }
    var gr = on(t, 'fx', 'godrays')[0]; if (gr) RK.FX.godRays(g, 40, -20, 0.95, gr.age, { a: 0.3 * Math.min(1, gr.age / 400) * Math.min(1, (gr.b.d - gr.age) / 500), col: '#FFE680', n: 6 });
    var st = on(t, 'fx', 'storm')[0];
    if (st) {   /* storm clouds boil in from both sides (a time-lapse) */
      var cl = last(t, 'fx', 'calm'), thin = cl && cl.age > 0 ? U.step(cl.age / cl.b.d, 3) : 0;
      var u = U.eo(st.age / 900) * (1 - thin);
      for (var i = 0; i < 16; i++) { var side = i % 2 ? 1 : -1, x = side < 0 ? U.lerp(-120, 40 + i * 22, u) : U.lerp(760, 600 - i * 22, u), y = 20 + (i * 37 % 110), r = 34 + (i * 13 % 26); x += Math.sin(wtNow / 700 + i) * 6;
        P.disc(g, x, y, r, i % 3 ? '#1A0610' : '#2A0A16', 2, 0.42); P.disc(g, x - 6, y - 6, r * 0.6, '#3A1020', 2, 0.4); }
    }
    var mo = on(t, 'fx', 'moon')[0];
    if (mo) { var um = U.eo(mo.age / 1400), r2 = R(U.lerp(10, 30, um)), my = R(U.lerp(110, 56, um)), out = U.clamp((mo.b.d - mo.age) / 800, 0, 1);
      g.globalAlpha = out; P.disc(g, 548, my, r2 + 10, 'rgba(255,46,99,0.18)', 2); P.disc(g, 548, my, r2, '#B0103E', 1); P.disc(g, 548 - 3, my - 3, r2 - 5, '#FF2E63', 1); P.disc(g, 548 - 7, my - 7, R(r2 * 0.35), '#FF8AA8', 1); g.globalAlpha = 1; }
    var lt = on(t, 'fx', 'lightning')[0];
    if (lt) [[90, 0], [270, 120], [520, 240]].forEach(function (q, i) { var a = lt.age - q[1]; if (a >= 0 && a < 220 && (Math.floor(a / 50) % 2 === 0 || a < 60)) RK.FX.bolt(g, q[0] + 30, -10, q[0], 186, 31 + i, 3, ['#2A0410', '#FF8AA8', '#FFF6E0'], 1); });
  }
  function seaWall(g, t) {
    var sw = on(t, 'fx', 'seawall')[0]; if (!sw) return;
    var wa = TILTART ? A('blood_wall_tilt') : A('blood_wall'), wl = A('blood_wall_high_loop');
    if (wa) { var cal = last(t, 'fx', 'calm'), fall = cal && cal.age > 0 ? cal.age / cal.b.d : 0, fr = sw.age < 400 ? 0 : sw.age < 900 ? 1 : 2; if (fall > 0) fr = fall < 0.33 ? 2 : fall < 0.66 ? 1 : fall < 1 ? 0 : -1; if (sw.age > sw.b.d - 400) fr = -1;
      if (fr === 2 && wl && !TILTART && sw.age > 1400) RK.ART.draw(g, wl, Math.floor(sw.age / 166), 0, 0, 1); else if (fr >= 0) RK.ART.draw(g, wa, fr, 0, 0, 1); return; }
    var cl = last(t, 'fx', 'calm'), fall = cl && cl.age > 0 ? U.eo(cl.age / cl.b.d) : 0, u = U.eo(sw.age / 1400) * (1 - fall) * U.clamp((sw.b.d - sw.age) / 600, 0, 1), top = R(U.lerp(196, 64, u));
    for (var x = 0; x < 640; x += 2) { var yy = top + R(Math.sin(x / 40 + wtNow / 500) * 6 + Math.sin(x / 13 + wtNow / 300) * 2); g.fillStyle = '#2A0410'; g.fillRect(x, yy, 2, 200 - yy); g.fillStyle = '#6A0A26'; g.fillRect(x, yy + 6, 2, 10); g.fillStyle = (x / 2 + Math.floor(wtNow / 120)) % 9 < 5 ? '#FF6A8A' : '#FFC0CC'; g.fillRect(x, yy, 2, 2); }
  }
  function frameArms(g, t) { var a = on(t, 'actors', 'arms')[0]; if (!a) return; var bk2 = last(t, 'scene', 'black'); if (bk2 && bk2.b.t > a.b.t) return;   /* the sea took over: the kraken is gone */ var cm = last(t, 'fx', 'calm'); if (cm && cm.b.t > a.b.t) { var dd = (cm.b.t - a.b.t) + 900; if (a.age >= dd) return; a = { age: a.age, b: { d: dd } }; } var L = RK.ART.get('creatures', 'kraken_arm_left'), Rr = RK.ART.get('creatures', 'kraken_arm_right');
    if (L && Rr) { var rise = U.eo(U.clamp(a.age / 900, 0, 1)) * U.clamp((a.b.d - a.age) / 800, 0, 1), dy = R((1 - rise) * 330), fr = a.age < 450 ? 0 : a.age < 1100 ? 1 : 2; if (a.age > a.b.d - 800) fr = 0; var sw = R(Math.sin(a.age / 600) * 3); if (SILH) { [[L, 28 + sw], [Rr, 612 - sw]].forEach(function (q) { var e = q[0], f = RK.ART.frame(e, fr); silDraw(g, e.img, f[0], f[1], f[2], f[3], R(q[1] - e.anchor[0]), R(380 + dy - e.anchor[1]), f[2], f[3]); }); return; } RK.ART.draw(g, L, fr, 28 + sw, 380 + dy, 1); RK.ART.draw(g, Rr, fr, 612 - sw, 380 + dy, 1); return; }
    RK.ACTORS.frameArms(g, a.age, a.b.d, { base: 250 }); }
  function krakenArm(g, age, layer) {
    var tip = krakenTip(age), lit = U.clamp((age - 1200) / 1800, 0, 1);
    if (layer === 'back') { /* suckers glowing in a curve under the black surface (the tell), before the arm breaks the water */ if (age > 1400 && age < 3100) for (var i = 0; i < 9; i++) { if ((age - 1400) / 1600 * 9 > i) P.rect(g, 380 + i * 22, 182 + R(Math.sin(i / 2) * 5), 4, 2, '#F4E3A0'); } return; }
    if (age < 2950 || age > 6300) return;
    /* the arm comes up from the sea BEHIND the rail at the right and curls over it: base at the rail, tip under the chest */
    var base = [612, 214], mid = [U.lerp(base[0], tip[0], 0.45) + 40, Math.min(base[1], tip[1]) - 40], pts = [];
    for (var j = 0; j <= 12; j++) { var u = j / 12, x = (1 - u) * (1 - u) * base[0] + 2 * (1 - u) * u * mid[0] + u * u * tip[0], y = (1 - u) * (1 - u) * base[1] + 2 * (1 - u) * u * mid[1] + u * u * tip[1]; pts.push([x, y + 10]); }
    pts.push([tip[0] - 26, tip[1] + 12]); pts.push([tip[0] - 34, tip[1] + 2]); pts.push([tip[0] - 30, tip[1] - 8]);
    RK.ACTORS.arm(g, pts, 40, 6, { lit: lit, sucker: '#F4E3A0', cols: ['#0C0410', '#3A1430', '#6A2450', '#A84878'] });
    if (age > 2950 && age < 4100) RK.FX.spray(g, base[0], base[1] - 6, age - 2950, { n: 26, seed: 5, sp: 160 });
    if (age > 2950 && age < 5600) for (var d = 0; d < 8; d++) { var da = (age + d * 130) % 900, dx = pts[3 + d][0], dy = pts[3 + d][1] + 14 + da * 0.12; if (da < 700) P.rect(g, R(dx), R(dy), 1, 3, '#9ED8FF'); }
  }
  function waterspout(g, age) {
    if (age < 400 || age > 2300) return; var u = U.eo((age - 400) / 700), top = R(U.lerp(196, 70, u)), fade = U.clamp((2300 - age) / 400, 0, 1), x0 = 96;
    if (age > 1200) { var ub = U.eio((age - 1200) / 700); x0 = R(U.lerp(96, 230, ub * 0.6)); }
    g.globalAlpha = fade;
    for (var y = top; y < 200; y += 2) { var w = 10 + Math.sin(y / 8 + age / 60) * 3 + (200 - y) * 0.08; g.fillStyle = (y + Math.floor(age / 40)) % 6 < 3 ? '#E8F4FF' : '#5A8AB0'; g.fillRect(R(x0 + (200 - y) * (age > 1200 ? 0.2 : 0) - w), y, R(w * 2), 2); }
    RK.FX.spray(g, x0, top, (age - 400) % 600, { n: 14, seed: Math.floor((age - 400) / 600), sp: 100 });
    g.globalAlpha = 1;
  }
  function arrivalFx(g, t) {
    var ar = last(t, 'chest', 'arrive'); if (!ar || ar.age > ar.b.d + 800) return; var a = ar.age, ty = ar.b.p.type, land = ar.b.p.land;
    if (ty === 'REGULAR' || ty === 'GOLD' || ty === 'RUBY' || ty === "KRAKEN'S" || ty === 'DEEP-SEA') RK.FX.dust(g, CHX, FLOOR, a - land, { n: 16, spread: 70, seed: 3, c1: ty === 'DEEP-SEA' || ty === "KRAKEN'S" ? '#CDE8FF' : '#D8B888', c2: ty === 'DEEP-SEA' || ty === "KRAKEN'S" ? '#5A8AB0' : '#A88A68' });
    if (ty === 'GOLD') {
      if (a < land) for (var i = 0; i < 12; i++) { var u = U.ei(Math.max(0, a - i * 18) / land); var x = U.lerp(520, CHX, u), y = U.lerp(-80, FLOOR, u) - 40; P.rect(g, R(x + i * 6), R(y - i * 9), 3, 3, i % 2 ? '#FFD23C' : '#FFF6C8'); }
      for (var c = 0; c < 3; c++) { var ca = a - land - c * 80; if (ca < 0 || ca > 1200) continue; var s = ca / 1000, cx = CHX + (c - 1) * 30 + (c - 1) * s * 60, cy = FLOOR - 40 - 160 * s + 420 * s * s; if (cy > FLOOR - 4) cy = FLOOR - 4; RK.FX.coin(g, cx, cy, Math.floor(ca / 70), 1); }
    }
    if (ty === 'DIAMOND') {   /* crystals GROW out of the deck in a circle, fuse into the chest, then shatter outward */
      for (var k = 0; k < 10; k++) { var an = k / 10 * U.PI2, rx = CHX + Math.cos(an) * 40, ry = FLOOR - 16 + Math.sin(an) * 8, grow = U.eo(U.clamp((a - k * 60) / 600, 0, 1)), fuse = U.clamp((a - 1000) / 300, 0, 1);
        if (a < land) { var hx = R(U.lerp(rx, CHX, fuse)), hy = R(U.lerp(ry, FLOOR - 24, fuse)), hh = R(grow * 18); g.fillStyle = '#2A4A7A'; g.beginPath(); g.moveTo(hx - 6, hy + 4); g.lineTo(hx, hy - hh); g.lineTo(hx + 6, hy + 4); g.fill(); g.fillStyle = '#9ED8FF'; g.beginPath(); g.moveTo(hx - 3, hy + 2); g.lineTo(hx, hy - hh + 4); g.lineTo(hx + 1, hy + 2); g.fill(); P.rect(g, hx - 1, hy - hh + 6, 1, 4, '#EAF7FF'); }
      }
      RK.FX.burst(g, CHX, FLOOR - 40, a - land, { n: 30, cols: ['#EAF7FF', '#9ED8FF', '#4AA0FF'], sp: 260, grav: 300, life: 800, seed: 9 });
      if (a > land && a < land + 1500) for (var m2 = 0; m2 < 6; m2++) { var ma = (a - land + m2 * 200) % 1200; P.rect(g, CHX - 40 + m2 * 16, FLOOR - 8 - ma * 0.03, 6, 2, 'rgba(234,247,255,' + (0.5 * (1 - ma / 1200)).toFixed(2) + ')'); }
    }
    if (ty === 'RUBY') {   /* a crown of red-gold light opens above the ship; the chest descends through it */
      var o = U.eo(U.clamp(a / 600, 0, 1)) * U.clamp((land + 400 - a) / 400, 0, 1);
      if (o > 0) { P.ring(g, CHX, 54, 40 * o + 6, 2, 0.3, '#FFD23C', 1); P.ring(g, CHX, 54, 30 * o + 4, 1, 0.3, '#FF2E63', 1); for (var sp = 0; sp < 8; sp++) { var aa = sp / 8 * U.PI2 + a / 900; P.rect(g, R(CHX + Math.cos(aa) * 44 * o), R(54 + Math.sin(aa) * 13 * o) - 6, 2, 6, sp % 2 ? '#FFD23C' : '#FF8AA8'); } }
      if (a > land) { var ra = a - land; P.ring(g, CHX, FLOOR, ra * 0.25, 2, 0.22, U.rgba('#FF2E63', 1 - ra / 800), 1); }
    }
    if (ty === 'DEEP-SEA' && a > land) { var wa = a - land; for (var wv = 0; wv < 14; wv++) { var wx = CHX + (wv - 7) * 12 * (1 + wa / 600); if (wa < 900) P.rect(g, R(wx), FLOOR + 2, 8, 2, wv % 2 ? '#9ED8FF' : '#5A8AB0'); } RK.FX.spray(g, CHX, FLOOR - 20, wa, { n: 18, seed: 12 }); }
    if (ty === "KRAKEN'S" && a > land && a < land + 900) { var ka = a - land; P.ring(g, CHX, FLOOR, ka * 0.18, 2, 0.22, U.rgba('#F4E3A0', 1 - ka / 900), 1); }
  }
  function worldFx(g, t, layer) {
    if (layer === 'back') {
      var rg = on(t, 'fx', 'ring')[0];
      if (rg) { var u = rg.u, col = T[rg.b.p.tier].c; P.ring(g, CHX, FLOOR - 4, U.eo(u) * 340, 3, 0.2, U.rgba(col, 1 - U.step(u, 4)), 1); P.ring(g, CHX, FLOOR - 4, U.eo(u) * 300, 1, 0.2, U.rgba('#CDE8FF', 1 - U.step(u, 4)), 1);
        var my = R(U.lerp(300, 20, U.eo(u))); P.rect(g, 56, my, 4, 300 - my, U.rgba(col, 0.6 * (1 - U.step(u, 4)))); }
      return;
    }
    var po = on(t, 'fx', 'pop')[0]; if (po) RK.FX.burst(g, CHX, FLOOR - 50, po.age, { n: 18, cols: ['#D8FFB8', '#5CE06A', '#FFFFFF'], sp: 160, grav: 200, life: 600, seed: 21 });
    var ev = on(t, 'event', 'thunder')[0];
    if (ev) { [900, 1900, 2600].forEach(function (s, i) { var a = ev.age - s; if (a >= 0 && a < 160) RK.FX.bolt(g, CHX + 30 - i * 20, -10, CHX, FLOOR - 50, 50 + i, 3 + i, ['#1E1A4A', '#B8C8FF', '#FFFFFF'], 1); if (a >= 0) RK.FX.burst(g, CHX, FLOOR - 40, a, { n: 14, cols: ['#CDE8FF', '#FFFFFF'], sp: 200, grav: 300, life: 500, seed: 70 + i }); });
      if (ev.age < 900) { var u2 = U.eo(ev.age / 600); g.fillStyle = 'rgba(14,12,40,' + (0.4 * U.step(u2, 3)).toFixed(2) + ')'; g.fillRect(0, 0, 640, 360); } }
    /* the open: treasure light, the beam, coins fountain */
    var op = last(t, 'chest', 'open'); if (op && op.age < op.b.d + 600) openFx(g, t, op);
    var wnd = on(t, 'fx', 'wind')[0]; if (wnd) for (var i = 0; i < 22; i++) { var x = 660 - ((wnd.age * 0.9 + i * 61) % 760), y = 20 + (i * 47) % 300; P.rect(g, R(x), y, 14 + (i % 3) * 8, 1, U.rgba('#F4ECD8', 0.4)); }
    var sb = on(t, 'seal', 'snap'); sealsDebris(g, t);
  }
  function openFx(g, t, op) {
    var a = op.age, tier = op.b.p.tier, col = T[tier].c, cp = chestPose(t), top = FLOOR - 34;
    if (a < 0) return;
    if (tier >= 1) { var bu = U.clamp(a / 300, 0, 1) * U.clamp((op.b.d + 400 - a) / 500, 0, 1), w = R((tier >= 4 ? 18 : 11) * bu); if (w > 0) { g.fillStyle = U.rgba(col, 0.35); g.fillRect(CHX - w - 6, 0, w * 2 + 12, top); g.fillStyle = U.rgba(T[tier].l, 0.5); g.fillRect(CHX - w, 0, w * 2, top); g.fillStyle = U.rgba('#FFFFFF', 0.35); g.fillRect(CHX - R(w / 3), 0, R(w * 2 / 3), top); } }
    RK.FX.burst(g, CHX, top + 10, a - 120, { n: 10 + tier * 6, cols: [col, T[tier].l, '#FFD23C'], sp: 110 + tier * 16, grav: 360, life: 900, up: true, spread: 1.4, seed: 91 });
    if (tier >= 4) RK.FX.coins(g, a - 200, { n: 18, x0: CHX - 70, x1: CHX + 70, floor: FLOOR - 2, seed: 77, spread: 600, life: 2000 });
  }
  function sealsDebris(g, t) {
    var cp = chestPose(t), box = sealBox(cp);
    RK.SEALS.debris(g, box, sealStates(t, box), t, FLOOR - 2, { k: K });
  }
  function sealBox(cp) { var s0 = spr(0), w = s0.width * K, h = s0.height * K, bottom = cp.y - cp.lift; return { cx: cp.x + cp.shake[0], top: bottom - h, bottom: bottom, w: w, seam: bottom - h * 0.52 }; }
  function sealStates(t, box) {
    var m = S.plan.meta, xs = RK.SEALS.layout(box, m.sealN), out = [];
    for (var k = 0; k < m.sealN; k++) {
      var st = { x: xs[k], state: 'idle', age: 0, d: 1, qual: m.qual, knocks: [] }, w = S.plan.get('w' + k), c = S.plan.get('c' + k);
      var sn = S.plan.all('seal', 'snap').filter(function (b) { return b.p.k === k; })[0];
      if (sn && t >= sn.t) { st.state = t - sn.t < 1400 ? 'snap' : 'gone'; st.age = t - sn.t; st.dbl = sn.p.dbl; }
      else if (c && t >= c.t) { st.state = 'strain'; st.age = t - c.t; st.d = c.d; st.knocks = S.taps.filter(function (x) { return x >= c.t && x <= t; }).map(function (x) { return x - c.t; }); }
      else if (w && t >= w.t) st.state = 'next';
      out.push(st);
    }
    return out;
  }
  function weaponFlight(g, t) {
    var op = last(t, 'chest', 'open'); if (!op || op.age < 0 || op.age > op.b.d || !window.M4) return;
    var a = op.age, d = op.b.d, tier = op.b.p.tier, catchAt = d - 260, id = S.weapon, def = bigDef(id), held = heldDef(id), cs = capState(t);
    if (a >= catchAt) return;
    var start = [CHX, FLOOR - 30], hand = [cs.x + 8 * K, FLOOR - 30 * K], ang, x, y, sc = 2, sil = null, aura = null;
    if (tier <= 0) { var u = U.clamp((a - 300) / (catchAt - 300), 0, 1); if (a < 300) return; x = U.lerp(start[0], hand[0], u); y = U.lerp(start[1], hand[1], u) - Math.sin(u * Math.PI) * 90; ang = 90 + u * 720; }
    else {
      var rise = tier >= 4 ? 0.55 : 0.45, ur = U.clamp((a - 200) / (catchAt * rise), 0, 1), top = tier >= 4 ? 140 : 190;
      if (a < 200) return;
      if (ur < 1) { x = CHX; y = U.lerp(FLOOR - 24, top, U.eo(ur)); ang = tier >= 4 ? 0 : (ur * 540) % 360; }
      else { var hold = tier >= 4 ? 0.2 : 0.05, rest = (a - 200 - catchAt * rise) / (catchAt * (1 - rise) - 200); var uh = U.clamp((rest - hold) / (1 - hold), 0, 1); x = U.lerp(CHX, hand[0], U.ei(uh)); y = U.lerp(top, hand[1], U.ei(uh)); ang = 0; }
      /* RARITY BEFORE IDENTITY: a black silhouette against the light, then it IGNITES (LEGENDARY+) */
      if (tier >= 4) { var ign = 200 + catchAt * rise + 200; if (a < ign) sil = '#07060E'; else aura = [T[tier].c, T[tier].l]; if (a >= ign && a < ign + 90) sil = T[tier].l; }
      else aura = [T[tier].c];
    }
    wCenter(g, held, id, q64(ang % 360), R(x), R(y), K, aura, 1, sil);   /* one weapon = one sprite, at one size */
  }
  function drawChest(g, t) {
    var cp = chestPose(t); if (!cp.vis) return null;
    var r = rungAt(t), sp = spr(r), op = last(t, 'chest', 'open'), cs = chestSet(), m = S.plan.meta;
    var w = R(sp.width * K * cp.sx / K) * K, h = R(sp.height * K * cp.sy / K) * K, x = R(cp.x - w / 2 + cp.shake[0]), y = R(cp.y - h - cp.lift + cp.shake[1]);
    /* the shadow */
    P.disc(g, cp.x, FLOOR + 2, w * 0.42, 'rgba(10,6,14,0.35)', 2, 0.14);
    var rect = { img: sp, x: x, y: y, w: w, h: h };
    /* glow behind (the tier's light around the chest, stepped) */
    var glowT = r; var gl = on(t, 'chest', 'glow')[0], bu = on(t, 'chest', 'build')[0];
    if (r >= 2 || gl || bu) { var gc = gl ? T[gl.b.p.tier].c : bu ? T[bu.b.p.tier].c : T[r].c, ga = (gl ? gl.u : bu ? bu.u : 0.6) * (1 - cp.dim * 0.8); P.disc(g, cp.x, y + h * 0.55, w * 0.75, U.rgba(gc, 0.14 * ga), 2, 0.7); P.disc(g, cp.x, y + h * 0.55, w * 0.55, U.rgba(gc, 0.18 * ga), 2, 0.7); }
    /* EPIC arcs and the rune ring */
    var ac = on(t, 'chest', 'arcs')[0]; if (ac) arcs(g, cp.x, y + h * 0.5, w, ac.age, ac.b.d);
    if (op && op.age >= 0) { drawOpen(g, t, op, cp, x, y, w, h, r); rect = { img: sp, x: x, y: y, w: w, h: h }; }
    else {
      if (r === 6 && m.final === 6 && last(t, 'scene', 'maelstrom')) { /* in the eye */ }
      g.imageSmoothingEnabled = false;
      /* UNCOMMON's surge: the new rung fills in from left to right (veins filling) */
      var su = on(t, 'chest', 'surge')[0];
      if (su) { var prev = spr(Math.max(0, su.b.p.tier - 1)), pw = prev.width * K, ph = prev.height * K; g.drawImage(prev, R(cp.x - pw / 2), R(cp.y - ph - cp.lift), pw, ph); var nx = spr(su.b.p.tier), nw = nx.width * K, nh = nx.height * K, cut = Math.floor(nx.width * U.eo(su.u)); if (cut > 0) g.drawImage(nx, 0, 0, cut, nx.height, R(cp.x - nw / 2), R(cp.y - nh - cp.lift), cut * K, nh); }
      else g.drawImage(sp, x, y, w, h);
      if (cp.dim > 0) { g.globalAlpha = 0.35 * cp.dim; g.drawImage(P.sil(sp, '#140C1C'), x, y, w, h); g.globalAlpha = 1; }
      /* the build: golden CRACKS (LEGENDARY) or red light bursting out of every seam (MYTHICAL) */
      if (bu) buildOverlay(g, bu, x, y, w, h);
      /* the rim flash (no fill) */
      var rim = RK.IMPACT.rims(S.plan, t); if (rim) { var ol = P.outline(sp, rim, 1); g.drawImage(ol, x - K, y - K, w + 2 * K, h + 2 * K); g.drawImage(sp, x, y, w, h); }
      /* the exhale: a soft white puff out of the seams, the light settles back in */
      var ex = on(t, 'chest', 'exhale')[0]; if (ex) { for (var i = 0; i < 8; i++) { var a = ex.age, px = cp.x + (i - 3.5) * w / 9, py = y + h * 0.48 - a * 0.03 - (i % 2) * 3; if (a < 500) P.rect(g, R(px), R(py), 4, 2, U.rgba('#F4ECD8', 0.7 * (1 - a / 500))); } }
      var th = S.plan.all('event', 'thunder')[0]; if (th && t > th.t + 2600) { for (var q = 0; q < 5; q++) { if (U.hash(q, Math.floor(t / 80)) < 0.45) continue; var ax0 = x + U.hash(q, Math.floor(t / 80) + 3) * w, ay0 = y + U.hash(q, Math.floor(t / 80) + 4) * h * 0.4; RK.FX.bolt(g, ax0, ay0 - 8, ax0 + (U.hash(q, 9) - 0.5) * 30, ay0 + 14, q + Math.floor(t / 80), 1, ['#1E1A4A', '#8AB8FF', '#FFFFFF'], 1); } }
      /* the seals (bound to the chest from its arrival until the lid opens) */
      RK.SEALS.draw(g, sealBox(cp), sealStates(t, sealBox(cp)), t, { k: K });
      /* the luck motes converging into the lock during a charge */
      var ch = on(t, 'seal', 'charge')[0]; if (ch) RK.FX.converge(g, cp.x, y + h * 0.55, ch.age, { n: R(10 + 24 * luckThick()), cols: ['#E2FFB0', '#72E05E', '#FFFFFF'], r: 60, per: 520, q: 1 });
    }
    return rect;
  }
  function luckThick() { var v = S.plan.meta.luck || 1; return U.clamp(Math.log(v) / Math.log(10) / 4.4, 0.08, 1); }
  function arcs(g, cx, cy, w, age, d) {
    var n = 8, rr = w * 0.62, out = U.clamp((d - age) / 400, 0, 1);
    for (var i = 0; i < n; i++) { var a = i / n * U.PI2 + age / 700; if (U.hash(i, Math.floor(age / 90)) < 0.4 * out) continue;
      var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.45; P.rect(g, R(x) - 2, R(y) - 2, 4, 4, '#14062A'); P.rect(g, R(x) - 1, R(y) - 1, 2, 2, i % 2 ? '#E0C0FF' : '#B060FF'); }
    if (age < d - 300) for (var j = 0; j < 3; j++) { if (U.hash(j, Math.floor(age / 70)) < 0.5) continue; var a0 = U.hash(j, Math.floor(age / 70) + 9) * U.PI2; RK.FX.bolt(g, cx + Math.cos(a0) * rr * 0.4, cy + Math.sin(a0) * rr * 0.2, cx + Math.cos(a0) * rr * 1.1, cy + Math.sin(a0) * rr * 0.6, j + Math.floor(age / 70), 1, ['#14062A', '#B060FF', '#F6E8FF'], 1); }
  }
  function buildOverlay(g, bu, x, y, w, h) {
    var tier = bu.b.p.tier, u = bu.u, col = tier >= 5 ? '#FF2E63' : '#FFD23C', hi = tier >= 5 ? '#FFC0CC' : '#FFF6C8', n = R(2 + u * 9);
    for (var i = 0; i < n; i++) { var sx = x + w * (0.15 + 0.7 * U.hash(i, 3)), sy = y + h * (0.3 + 0.6 * U.hash(i, 4)), pts = [[sx, sy]]; for (var s = 0; s < 4; s++) { sx += (U.hash(i, s + 10) - 0.5) * 14; sy += (U.hash(i, s + 20) - 0.5) * 10; pts.push([sx, sy]); } P.path(g, pts, 2, col); P.path(g, pts, 1, hi); }
    if (tier >= 5) { /* red light bursting out of every seam, the lock gem narrows like an awakened eye */ for (var k = 0; k < 6; k++) { var a = (bu.age + k * 120) % 500 / 500; P.rect(g, R(x + w * (k + 0.5) / 6), R(y + h * 0.5 - a * 30), 2, R(6 + a * 10), U.rgba('#FF2E63', 1 - a)); } P.rect(g, R(x + w / 2 - 6), R(y + h * 0.6), 12, 2, '#FF2E63'); }
  }
  function drawOpen(g, t, op, cp, x, y, w, h, r) {
    var a = op.age, tier = op.b.p.tier, cs = chestSet();
    if (tier === 6 && cs.open7) { var o7 = cs.open7, ow = o7.width * K, oh = o7.height * K; g.drawImage(o7, R(cp.x - ow / 2), R(cp.y - oh), ow, oh); return; }
    var sp = spr(r), seamFrac = 0.52, sh = sp.height, lidH = Math.round(sh * (1 - seamFrac)), u = U.eo(U.clamp(a / (tier >= 4 ? 260 : 200), 0, 1));
    /* the body stays; a near-black mouth; the treasure (FEW BIG pieces in the tier's jewel colour); the lid floats frontally above, foreshortened */
    g.drawImage(sp, 0, lidH, sp.width, sh - lidH, x, y + lidH * K, w, (sh - lidH) * K);
    var mouthY = y + lidH * K, mw = w * 0.8;
    P.rect(g, R(cp.x - mw / 2), R(mouthY - 10 * u), R(mw), R(10 * u) + 2, '#140818');
    if (u > 0.3) { var c = T[tier]; P.disc(g, cp.x, mouthY - 4, 9, c.d, 1); P.disc(g, cp.x - 1, mouthY - 5, 7, c.c, 1); P.rect(g, cp.x - 4, mouthY - 9, 3, 2, c.l);
      for (var i = -2; i <= 2; i++) if (i) RK.FX.coin(g, cp.x + i * 16, mouthY - 3 - (2 - Math.abs(i)) * 2, (i + 4) % 4, 1); }
    var lift = R(u * (tier >= 4 ? 22 : 12)), lh = Math.max(2, R(lidH * K * U.lerp(1, 0.65, u)));
    if (tier >= 4 && a > 200) { /* the lid blasts off its hinges and spins away */ var la = (a - 200) / 1000; g.save(); g.translate(R(cp.x + la * 110), R(y - lift - la * 80 + la * la * 200)); g.rotate(la * 6); g.drawImage(sp, 0, 0, sp.width, lidH, -w / 2, -lh / 2, w, lh); g.restore(); }
    else g.drawImage(sp, 0, 0, sp.width, lidH, x, R(y - lift + (lidH * K - lh)), w, lh);
  }

  /* ================================================================ CALAMITY's world: the maelstrom from ABOVE, the fall, the chest in the eye */
  function drawMaelstrom(g, t, scene) {
    var a = scene.age, st = 0, stages = [0, 1300, 2300, 3200], scales = [0.9, 1.5, 2.4, 3.6];
    for (var i = 0; i < 4; i++) if (a >= stages[i]) st = i;
    var sc = scales[st] * (1 + Math.min(1, (a - stages[st]) / 1200) * 0.06 * (st < 3 ? 1 : 0.3));
    var mb = A('maelstrom_base');
    if (mb) {
      if (st === 0) { RK.ART.draw(g, mb, 0, 0, 0, 1); [['maelstrom_ring3', 4], ['maelstrom_ring2', 6], ['maelstrom_ring1', 10], ['maelstrom_ring0', 16]].forEach(function (q) { var e = A(q[0]); if (e) RK.ART.draw(g, e, Math.floor(a / 1000 * q[1] * 1.4), 0, 0, 1); }); var sh = A('maelstrom_ship'); if (sh) RK.ART.draw(g, sh, 6, 92, 300, 1); }
      else { var fe = A('maelstrom_fall' + st); if (fe) RK.ART.draw(g, fe, Math.floor(a / 1000 * 12 * (1 + st * 0.2)), 0, 0, 1); else RK.TRANS.maelstrom(g, a, { scale: sc, ship: true, spin: 1 + st * 0.35 }); }
    } else RK.TRANS.maelstrom(g, a, { scale: sc, ship: true, spin: 1 + st * 0.35 });
    /* THE CALAMITY ARRIVAL, its own picture (lead, round 1: every break ended on the chest in a hole): the sea GIVES the chest.
       From the black throat two colossal hands of water rise, foam on every knuckle, and lift the chest up to us: the kraken gave it at the start,
       now the sea itself does. A close shot (camera 4 px) under the word's impact; the chest about 320 px wide. */
    var r = rungAt(t), sp = spr(r), ca = a - 3700;
    if (ca < 0) { var gl = U.clamp((a - 2600) / 1100, 0, 1); if (gl > 0) { P.disc(g, 320, 184, 4 + gl * 14, U.rgba('#19D3C5', 0.25 + gl * 0.3), 1); P.disc(g, 320, 184, 2 + gl * 6, '#E8FFF9', 1); } return { chest: null }; }
    var u = U.eo(ca / 700), cy = R(U.lerp(250, 188, u)), bob = ca > 700 ? R(Math.sin(ca / 320) * 2) : 0;
    seaHands(g, 320, cy + bob, ca, 'back');
    var w = sp.width, h = sp.height, x = R(320 - w / 2), y = R(cy + bob - h + 18);
    P.disc(g, 320, y + h * 0.5, w * 0.8, 'rgba(25,211,197,0.16)', 1, 0.7);
    g.drawImage(sp, x, y, w, h);
    seaHands(g, 320, cy + bob, ca, 'front');
    RK.FX.spray(g, 320, cy + 20, ca % 900, { n: 22, seed: Math.floor(ca / 900), sp: 90 });
    return { chest: { img: sp, x: x, y: y, w: w, h: h } };
  }
  function seaHands(g, cx, cy, age, layer) {
    var rise = U.eo(U.clamp(age / 700, 0, 1)), dy = R((1 - rise) * 160);
    var C = { d: '#0B1026', m: '#0E3A4A', t: '#147A80', l: '#19D3C5', f: '#E8FFF9' };
    [-1, 1].forEach(function (s) {
      if (layer === 'back') {
        /* the forearm and palm: a thick curved column rising from below the frame */
        var pts = []; for (var i = 0; i <= 10; i++) { var u = i / 10; pts.push([cx + s * (110 - 70 * u + Math.sin(u * 3 + age / 400) * 4), 380 - (380 - (cy + 22)) * u + dy]); }
        var dense = []; for (var j = 1; j < pts.length; j++) for (var k = 0; k < 6; k++) dense.push([U.lerp(pts[j - 1][0], pts[j][0], k / 6), U.lerp(pts[j - 1][1], pts[j][1], k / 6)]);
        dense.forEach(function (q, n) { var rr = U.lerp(30, 22, n / dense.length); P.disc(g, q[0], q[1], rr + 2, C.d, 1); });
        dense.forEach(function (q, n) { var rr = U.lerp(30, 22, n / dense.length); P.disc(g, q[0], q[1], rr, C.m, 1); P.disc(g, q[0] - s * rr * 0.25, q[1], rr * 0.7, C.t, 1); P.disc(g, q[0] - s * rr * 0.5, q[1], rr * 0.3, C.l, 1); if (n % 7 === 0) P.rect(g, R(q[0] - s * rr * 0.85), R(q[1]), 3, 1, C.f); });
        /* the palm under the chest */
        P.disc(g, cx + s * 26, cy + 20 + dy, 26, C.d, 1, 0.6); P.disc(g, cx + s * 26, cy + 18 + dy, 24, C.t, 1, 0.55);
      } else {
        /* four fingers curl up the chest's sides and over the lid's corners, foam on every knuckle (a bezier per finger: palm edge -> outward bulge -> tip over the lid) */
        for (var f = 0; f < 4; f++) {
          var p0 = [cx + s * (42 - f * 2), cy + 14 - f * 4 + dy], p1 = [cx + s * (58 + f * 2), cy - 18 - f * 7 + dy], p2 = [cx + s * (30 - f * 3), cy - 40 - f * 4 + dy], pts2 = [];
          for (var q2 = 0; q2 <= 12; q2++) { var v = q2 / 12; pts2.push([(1 - v) * (1 - v) * p0[0] + 2 * (1 - v) * v * p1[0] + v * v * p2[0], (1 - v) * (1 - v) * p0[1] + 2 * (1 - v) * v * p1[1] + v * v * p2[1]]); }
          for (var e = 0; e < pts2.length; e++) { var rr2 = U.lerp(7, 3, e / pts2.length); P.disc(g, pts2[e][0], pts2[e][1], rr2 + 1, C.d, 1); }
          for (var e2 = 0; e2 < pts2.length; e2++) { var rr3 = U.lerp(7, 3, e2 / pts2.length); P.disc(g, pts2[e2][0], pts2[e2][1], rr3, C.t, 1); P.disc(g, pts2[e2][0] - s * rr3 * 0.35, pts2[e2][1] - rr3 * 0.3, rr3 * 0.45, C.l, 1); if (e2 % 4 === 2) P.rect(g, R(pts2[e2][0] - s * rr3 * 0.6) - 1, R(pts2[e2][1] - rr3 * 0.6), 2, 1, C.f); }
          var tp = pts2[pts2.length - 1]; P.rect(g, R(tp[0]) - 2, R(tp[1]) - 2, 4, 2, C.f); if ((Math.floor(age / 90) + f) % 3 === 0) P.rect(g, R(tp[0]) + s * 3, R(tp[1]) - 4, 1, 1, C.f);
        }
        /* foam pouring off the wrist */
        for (var d2 = 0; d2 < 6; d2++) { var da = (age + d2 * 150) % 900; P.rect(g, R(cx + s * (64 + d2 * 3)), R(cy + 30 + da * 0.12 + dy), 1, 3, C.f); }
      }
    });
  }

  /* ================================================================ THE OMEN CUT-AWAYS (each its own shot, its own pixel size) */
  var OC = P.canvas(320, 180), OG = OC.getContext('2d'), OF = P.canvas(160, 90), OFG = OF.getContext('2d');
  function C(n) { return RK.ART.get('creatures', n); }
  function omenShot(ctx, t, scene) {
    var kind = scene.b.p.kind, a = scene.age, d = scene.b.d, u = a / d, g;
    if (kind === 'flee') {
      g = OFG; g.fillStyle = '#0A1226'; g.fillRect(0, 0, 160, 90); g.fillStyle = '#070C1A'; g.fillRect(0, 50, 160, 40); g.fillStyle = '#05070F'; g.fillRect(0, 74, 160, 16);
      for (var sh = 0; sh < 4; sh++) { g.fillStyle = 'rgba(200,220,255,0.06)'; g.beginPath(); g.moveTo(20 + sh * 40, 0); g.lineTo(30 + sh * 40, 0); g.lineTo(10 + sh * 40, 90); g.lineTo(0 + sh * 40, 90); g.fill(); }
      var fe = C('fish_normal_swim');
      /* panic: the fish stream past the lens, fast, right to left; then nothing; one last fish frozen mid-water */
      for (var i = 0; i < 26; i++) { var st = i * 28, ag = a - st; if (ag < 0) continue; var x = 180 - ag * (0.32 + U.hash(i, 1) * 0.2), y = 10 + U.hash(i, 2) * 70 + Math.sin(ag / 40 + i) * 2; if (x < -20) continue; if (fe) RK.ART.draw(g, fe, Math.floor(ag / 50), R(x), R(y), 1, { flip: true }); else RK.ACTORS.fish(g, x, y, RK.ACTORS.FISH.normal, Math.floor(ag / 50) % 2, -1, 1); }
      if (u > 0.55) { if (fe) RK.ART.draw(g, fe, 0, 96, 44, 1, { flip: true }); for (var b = 0; b < 4; b++) { var bu = ((a - d * 0.55) / 900 + b * 0.25) % 1; P.rect(g, R(100 + b * 2), R(40 - bu * 40), 1, 1, '#9ED8FF'); } }
      ctx.imageSmoothingEnabled = false; ctx.drawImage(OF, 0, 0, 1280, 720); return;
    }
    g = OG;
    if (kind === 'gold') {
      /* the sky: a gold shoal of FLYING fish crossing the sun in silhouette (LEGENDARY: light from ABOVE) */
      var bands = ['#2A1230', '#4A1A3A', '#7A2A3A', '#B04A30', '#E07A30', '#F0A040', '#FFD27A'];
      for (var bb = 0; bb < bands.length; bb++) { g.fillStyle = bands[bb]; g.fillRect(0, bb * 22, 320, 22); }
      g.fillStyle = '#6A3A2A'; g.fillRect(0, 150, 320, 30); for (var gl = 0; gl < 30; gl++) if ((gl + Math.floor(a / 120)) % 4) P.rect(g, (gl * 37) % 320, 152 + (gl * 11) % 26, 4 + gl % 3, 1, '#FFD27A');
      var sx0 = 200, sy0 = 96; P.disc(g, sx0, sy0, 52, '#F0A040', 1); P.disc(g, sx0, sy0, 44, '#FFC040', 1); P.disc(g, sx0, sy0, 36, '#FFE680', 1); P.disc(g, sx0, sy0, 30, '#FFF6C8', 1);
      var fl = C('fish_gold_leap'), fs = C('fish_gold_swim');
      for (var j = 0; j < 16; j++) {
        var lag = j * 55, uu = U.clamp((a - lag) / (d * 0.8), 0, 1); if (uu <= 0 || uu >= 1) continue;
        var x2 = U.lerp(340, -30, uu) + (j % 4) * 14, h = 70 + (j % 5) * 9, y2 = 160 - Math.sin(uu * Math.PI) * h, slope = Math.cos(uu * Math.PI), fr = slope > 0.35 ? 0 : slope < -0.35 ? 2 : 1;
        var e = fl || fs; if (!e) { RK.ACTORS.fish(g, x2, y2, RK.ACTORS.FISH.gold, 0, -1, 1); continue; }
        var f = RK.ART.frame(e, fl ? fr : 0), inSun = Math.hypot(x2 - sx0, y2 - sy0) < 40;
        g.save(); g.translate(R(x2), R(y2)); g.scale(-1, 1);
        if (inSun) { var s1 = P.sil(e.img, '#3A1C02'); g.drawImage(s1, f[0], f[1], f[2], f[3], -6, -6, 12, 12); }
        else g.drawImage(e.img, f[0], f[1], f[2], f[3], -6, -6, 12, 12);
        g.restore();
        if ((Math.floor(a / 80) + j) % 6 === 0) RK.FX.sparkle(g, x2, y2 - 6, 1, '#FFF6C8', 1);
      }
    } else {
      /* UNDER OUR OWN HULL (a12): the red shoal balls up in fear, the kraken's shadow passes beneath, two red eyes open at us (MYTHICAL) */
      var wb = ['#0E1830', '#0B1428', '#091022', '#070C1A', '#050812', '#03050C', '#020308'];
      for (var w2 = 0; w2 < wb.length; w2++) { g.fillStyle = wb[w2]; g.fillRect(0, w2 * 26, 320, 26); }
      for (var sh2 = 0; sh2 < 5; sh2++) { g.fillStyle = 'rgba(200,220,255,0.05)'; g.beginPath(); g.moveTo(10 + sh2 * 70, 30); g.lineTo(26 + sh2 * 70, 30); g.lineTo(-10 + sh2 * 70, 180); g.lineTo(-26 + sh2 * 70, 180); g.fill(); }
      /* the hull's belly across the top: planks, the keel, barnacles */
      g.fillStyle = '#140C08'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(330, 0); g.lineTo(330, 18); g.quadraticCurveTo(160, 52, -10, 18); g.fill();
      g.fillStyle = '#2A1A10'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(330, 0); g.lineTo(330, 14); g.quadraticCurveTo(160, 46, -10, 14); g.fill();
      for (var pl = 0; pl < 5; pl++) { g.strokeStyle = '#1A100A'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, 3 + pl * 3); g.quadraticCurveTo(160, 33 + pl * 3, 330, 3 + pl * 3); g.stroke(); }
      P.rect(g, 120, 36, 80, 5, '#0A0604'); for (var bn = 0; bn < 12; bn++) P.rect(g, 30 + bn * 23, 20 + R(Math.sin(bn) * 6) + (bn % 3), 2, 1, '#6A6A5A');
      var sha = C('kraken_shadow');
      var shx = U.lerp(460, -160, U.sm(U.clamp((u - 0.15) / 0.8, 0, 1)));
      if (sha) RK.ART.draw(g, sha, Math.floor(a / 160), R(shx), 146, 1); else P.disc(g, shx, 146, 150, 'rgba(0,0,0,0.6)', 1, 0.25);
      /* the shoal balls up in fear: the radius shrinks, the spin quickens */
      var fr2 = C('fish_red_swim'), rad = U.lerp(70, 22, U.eo(u * 1.4)), cxs = 160, cys = 88;
      for (var q = 0; q < 34; q++) { var an = U.hash(q, 3) * U.PI2 + a / (400 - u * 250) * (q % 2 ? 1 : 1.2), rr = rad * (0.4 + 0.6 * U.hash(q, 4)), fx = cxs + Math.cos(an) * rr, fy = cys + Math.sin(an) * rr * 0.6;
        var dir = Math.sin(an) > 0 ? -1 : 1; if (fr2) RK.ART.draw(g, fr2, Math.floor(a / 60) + q, R(fx), R(fy), 1, { flip: dir < 0 }); else RK.ACTORS.fish(g, fx, fy, RK.ACTORS.FISH.red, 0, dir, 1); }
      /* two red eyes open in the dark beneath, looking at US */
      if (u > 0.62) { var op = U.eo((u - 0.62) / 0.15); [[96, 150], [150, 152]].forEach(function (e2) { var hh = Math.max(1, R(5 * op)); P.disc(g, e2[0], e2[1], 9, 'rgba(255,46,99,0.25)', 1, 0.6); P.rect(g, e2[0] - 7, e2[1] - R(hh / 2), 14, hh, '#FF2E63'); P.rect(g, e2[0] - 1, e2[1] - R(hh / 2), 2, hh, '#07020A'); }); }
    }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(OC, 0, 0, 1280, 720);
  }

  /* ================================================================ the screen layer */
  function render(t) {
    if (!ok || !S.plan) return;
    var plan = S.plan, m = plan.meta; wtNow = CAM.worldTime(plan, t);
    var scene = sceneAt(t), st = CAM.state(plan, t);
    TILTART = !!(st.tilt && A('blood_sky_tilt') && RK.ZONE.current(plan, t) === 'blood'); if (TILTART) st.tilt = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    if (on(t, 'scene', 'lamp')[0]) { RK.TRANS.black(ctx); RK.TRANS.lamp(ctx, on(t, 'scene', 'lamp')[0].age); return; }
    if (on(t, 'scene', 'line')[0]) { RK.TRANS.black(ctx); RK.TRANS.line(ctx, on(t, 'scene', 'line')[0].u); return; }
    if (scene.b.a === 'black' || on(t, 'scene', 'cut')[0]) { RK.TRANS.black(ctx); return; }
    if (scene.b.a === 'temper') { temper(ctx, t, scene); return; }
    if (scene.b.a === 'end') { endScreen(ctx, t, scene); return; }
    if (scene.b.a === 'omen') { omenShot(ctx, t, scene); RK.COUNTER.draw(ctx, plan, t); return; }
    var subj = drawWorld(t, scene) || {};
    CAM.blit(ctx, WC, st);
    var toS = function (r) { if (!r) return null; var p0 = CAM.toScreen(st, r.x, r.y); return { img: r.img, x: p0[0], y: p0[1], w: r.w * st.S, h: r.h * st.S }; };
    var chestS = toS(subj.chest), capS = toS(subj.cap);
    /* the sunburst (LEGENDARY: the whole frame becomes the light; the chest a blazing sun) */
    var sb = on(t, 'fx', 'sunburst')[0];
    if (sb && chestS) {
      var shrink = sb.age > sb.b.d - 220 ? U.step((sb.age - (sb.b.d - 220)) / 220, 3) : 0;
      ctx.save(); if (shrink) ctx.globalAlpha = 1 - shrink;
      var cx = chestS.x + chestS.w / 2, cy = chestS.y + chestS.h / 2;
      RK.FX.sunburst(ctx, cx, cy, sb.age / 2600, { n: 20, cols: ['#FFC83C', '#FFF0B0'], core: 150 });
      ctx.drawImage(P.outline(chestS.img, '#FFFFFF', 2), chestS.x - 2 * st.S, chestS.y - 2 * st.S, chestS.w + 4 * st.S, chestS.h + 4 * st.S);
      ctx.drawImage(P.sil(chestS.img, '#FFE680'), chestS.x, chestS.y, chestS.w, chestS.h);
      ctx.globalAlpha = (shrink ? 1 - shrink : 1) * 0.55; ctx.drawImage(chestS.img, chestS.x, chestS.y, chestS.w, chestS.h);
      ctx.restore();
    }
    var cn = on(t, 'fx', 'coins')[0]; if (cn) RK.FX.coins(ctx, cn.age, { n: 46, x0: 40, x1: 1240, floor: 640, q: 4, seed: 33, spread: 1400, life: 2600 });
    var sl = on(t, 'fx', 'speed')[0]; if (sl && chestS) RK.FX.speedLines(ctx, chestS.x + chestS.w / 2, chestS.y + chestS.h / 2, sl.age, { n: 40, col: sl.b.p.col, col2: sl.b.p.col2, r0: 200, a: 0.85 * (1 - U.step(sl.u, 3)) });
    var tn = on(t, 'fx', 'tint')[0]; if (tn) { ctx.fillStyle = U.rgba(tn.b.p.col, 0.28 * (1 - U.step(tn.u, 3))); ctx.fillRect(0, 0, 1280, 720); }
    var fp = on(t, 'fx', 'foamPass')[0]; if (fp) foamPass(ctx, fp.age, fp.b.d);
    /* the two-tone impact frame overrides the picture (subjects as solid shapes) */
    var imp = RK.IMPACT.active(plan, t); if (imp) RK.IMPACT.draw(ctx, imp, [chestS, capS]);
    /* the eyelid opening onto the maelstrom */
    var el = on(t, 'scene', 'eyelid')[0]; if (el) RK.TRANS.eyelid(ctx, el.u, null);
    CAM.bars(ctx, st);
    if (on(t, 'scene', 'lamp')[0]) { RK.TRANS.black(ctx); RK.TRANS.lamp(ctx, on(t, 'scene', 'lamp')[0].age); return; }
    if (on(t, 'scene', 'line')[0]) { RK.TRANS.black(ctx); RK.TRANS.line(ctx, on(t, 'scene', 'line')[0].u); return; }
    /* the luck stream: from the counter down into the seal that strains (the visible cause of every step) */
    var ch = on(t, 'seal', 'charge')[0];
    if (ch && chestS && RK.COUNTER.visible(plan, t)) { var an = RK.COUNTER.anchor(plan, t), cp = chestPose(t), box = sealBox(cp), xs = RK.SEALS.layout(box, m.sealN), tgt = CAM.toScreen(st, xs[ch.b.p.k], box.seam); RK.COUNTER.stream(ctx, [an[0] + 40, an[1] + 40], tgt, ch.age, ch.b.d, luckThick(), 7); }
    RK.CUTIN.draw(ctx, plan, t);
    RK.COUNTER.draw(ctx, plan, t);
    words(ctx, t, st, chestS);
    /* the TAP prompt on the next seal */
    var wt = on(t, 'seal', 'wait')[0];
    if (wt && chestS) { var cp2 = chestPose(t), box2 = sealBox(cp2), xs2 = RK.SEALS.layout(box2, m.sealN), sp2 = CAM.toScreen(st, xs2[wt.b.p.k], box2.seam); if (wt.age > (m.tutorial && wt.b.p.k === 0 ? 300 : 250)) RK.SEALS.tapHint(ctx, sp2[0], sp2[1], t, m.tutorial && wt.b.p.k === 0); }
    hud(ctx, t);
  }
  function foamPass(g, age, d) { var u = age / d, x = R(U.lerp(-1400, 1400, u) / 8) * 8; for (var i = 0; i < 14; i++) { g.fillStyle = i % 3 === 0 ? '#E8FFF9' : i % 3 === 1 ? '#19D3C5' : '#8AF2E8'; g.fillRect(x + i * 70 + (i % 2) * 30, 0, 90 + (i % 4) * 30, 720); } }
  function words(ctx, t, st, chestS) {
    var plan = S.plan, bn = on(t, 'words', 'banner')[0];
    if (bn) { var tier = bn.b.p.tier, sty = W.STY[tier], a = bn.age; var y = 590; var sc = a < 160 ? U.lerp(0.5, 1.1, a / 160) : a < 260 ? 1.1 - (a - 160) / 1000 : 1; ctx.save(); if (a > bn.b.d - 260) ctx.globalAlpha = 1 - U.step((a - (bn.b.d - 260)) / 260, 3); W.text(ctx, bn.b.p.text, 52, sty, 640, y, 'c', sc, sc); ctx.restore(); }
    /* the rarity word: one slot; a new stamp replaces the old one (the old one exits) */
    var stamps = plan.all('words', 'stamp'), cur = null, prev = null;
    stamps.forEach(function (b) { if (b.t <= t) { prev = cur; cur = b; } });
    var y0 = 150; if (sceneAt(t).b.a === 'maelstrom') y0 = 140; if (cur && cur.p.tier === 5) y0 = 360; if (cur && cur.p.tier === 4) y0 = 196;   /* MYTHICAL's word sits between the eye (top) and the chest (bottom) */
    if (prev && t - cur.t < 260 && t - prev.t < prev.d + 260) RK.WORDS.stamp(ctx, prev.p.tier, t - prev.t, 640, y0, { out: t - cur.t });
    if (cur) { var age = t - cur.t; if (age < cur.d + 260) { var b = RK.WORDS.stamp(ctx, cur.p.tier, age, 640, y0, age > cur.d ? { out: age - cur.d } : {}); if (cur.p.isNew && b && age < cur.d) W.sticker(ctx, 'NEW!', '#FFE680', age - 300, b.x1 + 40, b.y0 - 6, 36); } }
    var sk = on(t, 'words', 'sticker')[0]; if (sk) W.sticker(ctx, sk.b.p.text, sk.b.p.col, sk.age, 900, 250, 56);
  }
  function hud(ctx, t) { if (S.paused || !S.showHud) return; }

  /* ================================================================ THE TEMPER (his pick, v5): the blade itself is the meter */
  var GCOL = { F: '#9A8C7A', E: '#C9BFA6', D: '#6FD27E', C: '#5CB0FF', B: '#C08AFF', A: '#FFD23C', S: '#FF4A6A' };
  var BLADE = [['#6A6E7A', '#4A4E5A'], ['#8A8478', '#5E5A50'], ['#9AA4B4', '#6A7484'], ['#B8C4D4', '#7A8AA4'], ['#D8E4F4', '#9AAAC8'], ['#E8F4FF', '#A8C8E8'], ['#FFFFFF', '#FFD8A0']];
  function temper(ctx, t, scene) {
    /* THE TEMPER on the weapon ITSELF (his v5, and one weapon = one sprite: the same m4 raster that rose from the chest, here in a close-up at a whole-number scale).
       The cold blade fills from the grip to the tip; each letter lights as the heat passes; the climb slows near the top (and flickers as if it struggles) */
    var p = scene.b.p, a = scene.age, m = S.plan.meta, gi = p.gi, steps = p.steps, G = D3PLAN.GRADES, tier = m.final, col = T[tier];
    ctx.fillStyle = '#0C0916'; ctx.fillRect(0, 0, 1280, 720);
    P.rays(ctx, 640, 330, 12, 900, 0.08, [U.mix(col.d, '#0C0916', 0.4), '#0C0916'], 1, a / 9000, 0);
    if (!window.M4) return;
    var d = heldDef(S.weapon), Lpx = wlen(S.weapon) * kOf(d), sc = U.clamp(Math.round(720 / Lpx), 5, 12), r = M4.raster(d, 90, 0, 0, false);
    var gx = R(640 - Lpx * sc / 2), gy = 330, x0 = R(gx - r.ox * sc), y0 = R(gy - r.oy * sc), W0 = r.c.width * sc, H0 = r.c.height * sc;
    var tipX = gx + Lpx * sc, lx = function (i) { return R(U.lerp(gx + Lpx * sc * 0.12, tipX - Lpx * sc * 0.04, i / 6)); };
    var pos;
    if (a <= steps[0]) pos = lx(0) - 30; else { var i = 0; while (i < 6 && a > steps[i + 1]) i++; if (i >= gi) pos = lx(gi); else { var u = (a - steps[i]) / (steps[i + 1] - steps[i]); pos = U.lerp(lx(i), lx(i + 1), U.eo(u)); if (i >= 4) pos += R(Math.sin(a / 40) * 3 * (i - 3)); } }
    var done = a >= steps[gi], sh = done && a - steps[gi] < 220 ? R((U.hash(Math.floor(a / 33), 1) - 0.5) * (gi + 2) * 3) : 0;
    ctx.save(); ctx.translate(sh, 0); ctx.imageSmoothingEnabled = false;
    /* cold: the whole weapon as dull iron */
    ctx.drawImage(M4.silW(d, 90, 0, 0, false, '#2A2C36').c, x0, y0 + sc, W0, H0);
    ctx.drawImage(M4.silW(d, 90, 0, 0, false, '#5A5E6A').c, x0, y0, W0, H0);
    /* tempered: its true colours up to the heat front, glazed in the grade's colour */
    var fillW = Math.max(0, R(pos - x0));
    if (fillW > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x0 - 10, y0 - 10, fillW + 10, H0 + 20); ctx.clip();
      if (done && gi >= 5) [[2, 0.5], [1, 1]].forEach(function (q) { var sl = M4.silW(d, 90, 0, 0, false, gi === 6 ? '#FFFFFF' : GCOL.A).c, o = q[0] * sc; ctx.globalAlpha = q[1]; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { ctx.drawImage(sl, x0 + v[0] * o, y0 + v[1] * o, W0, H0); }); });
      ctx.globalAlpha = 1; ctx.drawImage(r.c, x0, y0, W0, H0);
      ctx.globalAlpha = 0.28; ctx.drawImage(M4.silW(d, 90, 0, 0, false, GCOL[G[done ? gi : Math.max(0, Math.min(gi, Math.floor((pos - lx(0)) / (lx(1) - lx(0)))))]]).c, x0, y0, W0, H0); ctx.globalAlpha = 1;
      ctx.restore(); }
    /* the heat front: a white-hot band riding the blade */
    if (!done && a > steps[0]) { ctx.save(); ctx.beginPath(); ctx.rect(R(pos) - 3 * sc, y0, 3 * sc, H0); ctx.clip(); ctx.drawImage(M4.silW(d, 90, 0, 0, false, '#FFF6C8').c, x0, y0, W0, H0); ctx.restore(); RK.FX.burst(ctx, pos, gy, a % 200, { n: 5, cols: ['#FFF6C8', '#FFD23C'], sp: 220, grav: 600, life: 200, q: 4, seed: Math.floor(a / 200), z: 4 }); }
    /* the letters under the blade: each lights as the heat passes, with a spark and a hop */
    for (var L = 0; L < 7; L++) {
      var lit = a >= steps[L] && L <= gi, la = a - steps[L], bump = lit && la < 140 ? -R(Math.sin(la / 140 * Math.PI) * 10) : 0;
      W.text(ctx, G[L], L === gi && done ? 56 : 44, W.style([[0, lit ? '#FFFFFF' : '#5A5E6A'], [0.5, lit ? GCOL[G[L]] : '#3A3E4A']], '#07060E', 4), lx(L), 470 + bump, 'c');
      if (lit && la < 300) RK.FX.burst(ctx, lx(L), 446, la, { n: 8, cols: [GCOL[G[L]], '#FFFFFF'], sp: 220, grav: 500, life: 300, q: 4, seed: L + 5, z: 4 });
    }
    if (done && gi === 6) { var sa = a - steps[gi]; P.rays(ctx, 640, gy, 16, 900, 0.05, ['#FFE680', '#FFFFFF'], 0.3 * U.clamp(1 - sa / 1600, 0.3, 1), sa / 1500, 80); seal(ctx, 1090, 150, 'S', sa); }
    else if (done) seal(ctx, 1090, 150, G[gi], a - steps[gi]);
    ctx.restore();
    /* the name, and the POWER riding the heat front, then settling under the blade */
    W.text(ctx, m.name, 52, W.style([[0, '#FFFFFF'], [0.5, '#F4ECD8']], '#140C1C', 4), 640, 96, 'c');
    var prog = gi ? U.clamp((pos - lx(0)) / (lx(gi) - lx(0)), 0, 1) : 1, pw = Math.round(U.lerp(m.base, m.power, done ? 1 : prog));
    var px = done ? U.lerp(U.clamp(pos, 200, 1080), 640, U.eo((a - steps[gi]) / 300)) : U.clamp(pos, 200, 1080);
    W.text(ctx, 'POWER', 28, W.style([[0, '#F4ECD8']], '#140C1C', 3), px, 548, 'c');
    W.text(ctx, U.fmt(pw), done ? 104 : 80, W.style([[0, '#FFFFFF'], [0.4, '#FFF6C8'], [0.8, '#F2D9A8']], '#2A1408', 5), px, 612, 'c');
    /* after MYTHICAL / CALAMITY the crew peek in from the edge on the approach to A and S */
    if (p.grand && a > steps[4] && a < steps[gi] + 700) RK.CUTIN.panel(ctx, { who: 'captain', expr: done && gi >= 5 ? 'joy' : 'determined', x: 24, y: 520, w: 230, h: 170, from: 'left', slant: 24, lines: tier >= 6 ? '#19D3C5' : '#FF2E63', edge: '#F4ECD8' }, a - steps[4], steps[gi] + 700 - steps[4], t);
  }
  function seal(ctx, x, y, L, age) {
    if (age < 0) return; var u = U.clamp(age / 180, 0, 1), s = age < 180 ? U.lerp(2.2, 0.9, U.ei(u)) : age < 280 ? U.lerp(0.9, 1, (age - 180) / 100) : 1, r = R(64 * s);
    for (var i = 0; i < 16; i++) { var a = i / 16 * U.PI2 + age / 3000; P.rect(ctx, R(x + Math.cos(a) * (r + 8) - 6), R(y + Math.sin(a) * (r + 8) - 6), 12, 12, i % 2 ? '#140C1C' : GCOL[L]); }
    P.disc(ctx, x, y, r + 4, '#140C1C', 4); P.disc(ctx, x, y, r, GCOL[L], 4); P.disc(ctx, x, y, r - 10, '#140C1C', 4); P.disc(ctx, x, y, r - 14, U.mix(GCOL[L], '#FFFFFF', 0.2), 4);
    W.text(ctx, L, R(96 * s), W.style([[0, '#FFFFFF'], [0.5, '#F4ECD8']], '#140C1C', 4), x, y, 'c');
  }

  /* ================================================================ THE END: the hero pose, the card (POWER the biggest number), "1 in N" rolling up, EQUIP NOW / COLLECT; nothing on a timer */
  var BTN = { eq: { x: 690, y: 596, w: 330, h: 92 }, co: { x: 1040, y: 608, w: 200, h: 68 } };
  function endScreen(ctx, t, scene) {
    var a = scene.age, m = S.plan.meta, tier = m.final, col = T[tier], st = { S: 2, fx: 320, fy: 180, tilt: 0, sx: 0, sy: 0, bars: 0 };
    /* the world, in the result's zone, without the chest; a light of the tier behind the captain */
    var g = WG; g.setTransform(1, 0, 0, 1, 0, 0); st = { S: 4, fx: 200, fy: 232, tilt: 0, sx: 0, sy: 0, bars: 0 };   /* the deck at 4 px: the same pixel size as the hero */
    zonePart(g, 'sky', t); zonePart(g, 'fore', t);
    if (tier >= 4) RK.AFTERGLOW.draw(g, tier, 0, { life: 1e9, floor: FLOOR + 4 });
    CAM.blit(ctx, WC, st);
    ctx.fillStyle = 'rgba(8,6,14,0.45)'; ctx.fillRect(0, 0, 1280, 720);
    if (tier >= 2) P.rays(ctx, 300, 470, 14, 900, 0.07, [col.c, col.l], tier >= 4 ? 0.32 : 0.2, a / 5000, 40);
    if (tier >= 6) { P.ring(ctx, 300, 470, 220 + (a % 1200) / 6, 8, 0.4, U.rgba('#19D3C5', 1 - (a % 1200) / 1200), 4); }
    /* the hero pose: the victory pose climbs, then holds; the weapon raised, its aura in the tier colour; he breathes */
    if (window.DJ && DJ.hero && window.M4) {
      var n = PEOPLE.len(DJ.hero, 'victory'), tk = Math.min(n - 1, Math.floor(a / 110)), bob = tk >= n - 1 ? R(Math.sin(a / 500) * 2) * 2 : 0;
      ctx.save(); ctx.translate(0, bob);
      capHold(ctx, 'victory', tk, 300, 668, 4, { aura: tier >= 3 ? [col.c, col.l] : null });
      ctx.restore();
      var gl = (a % 2200); if (gl < 300) RK.FX.sparkle(ctx, 360, 250, 3, '#FFFFFF', 4);
    }
    /* the card */
    var cx = 880, y = 90;
    if (a > 250) { var ru = a - 250; W.stamp(ctx, tier, Math.min(ru, 2000), cx, y + 10, { scale: tier >= 4 ? 0.62 : 0.85 }); }
    if (a > 450) { var nu = U.clamp((a - 450) / 200, 0, 1); W.text(ctx, m.name, 56, W.style([[0, '#FFFFFF'], [0.5, '#F4ECD8'], [0.85, '#D8C8A8']], '#140C1C', 5), cx, y + 100, 'c', U.lerp(0.6, 1, U.eo(nu)), U.lerp(0.6, 1, U.eo(nu))); }
    if (a > 800) seal(ctx, cx - 250, y + 230, m.grade, a - 800);
    if (a > 1000) { var rv = W.roll(m.power, a - 1000, 900), sc = rv.land ? 1 + Math.sin(rv.land * Math.PI) * 0.12 : 1;
      W.text(ctx, 'POWER', 32, W.style([[0, '#F4ECD8']], '#140C1C', 3), cx + 40, y + 182, 'c');
      W.text(ctx, U.fmt(rv.v), 112, W.style([[0, '#FFFFFF'], [0.3, '#FFF6C8'], [0.75, '#F2D9A8']], '#2A1408', 6, tier >= 4 ? col.c : null), cx + 40, y + 250, 'c', sc, sc); }
    if (a > 2000) { var vs = Math.round((m.power / D3PLAN.MINE - 1) * 100), vu = U.clamp((a - 2000) / 200, 0, 1); W.text(ctx, (vs >= 0 ? '+' : '') + vs + '% vs yours', 40, W.style([[0, vs >= 0 ? '#D8FFB8' : '#FFC0CC'], [0.5, vs >= 0 ? '#5CE06A' : '#FF6A8A']], '#0B2414', 3), cx + 40, y + 330 - R((1 - U.eo(vu)) * 20), 'c'); }
    /* "1 in N": the trophy (his 184), EPIC and above, rolling UP to its value and landing with a bounce (never during the climb) */
    if (S.trophy && tier >= 3 && a > 2300) { var ro = W.roll(m.oneIn, a - 2300, 1100), bs = ro.land ? 1 + Math.sin(ro.land * Math.PI) * 0.22 : 1;
      W.text(ctx, '1 in ' + U.fmt(ro.v), 52, W.style([[0, '#FFFFFF'], [0.4, col.l], [0.75, col.c]], '#140C1C', 4), cx + 40, y + 400, 'c', bs, bs);
      if (ro.land >= 1 && (a % 1800) < 200) RK.FX.sparkle(ctx, cx + 190, y + 384, 3, '#FFFFFF', 4); }
    /* the buttons: EQUIP NOW (big, glowing) and COLLECT (smaller, beside it); nothing fades on a timer */
    if (a > 3000) {
      var bu = U.clamp((a - 3000) / 220, 0, 1), better = m.power >= D3PLAN.MINE, pulse = better && (Math.floor(a / 400) % 2) ? 1 : 0, e = BTN.eq, c = BTN.co;   /* a weaker weapon: EQUIP NOW stops pulsing and COLLECT gets the gold rim (honest) */
      ctx.save(); ctx.globalAlpha = bu;
      P.rect(ctx, e.x - 6, e.y - 6, e.w + 12, e.h + 12, pulse ? '#FFE680' : '#E09A10'); P.rect(ctx, e.x, e.y, e.w, e.h, '#FFC440'); P.rect(ctx, e.x, e.y + e.h - 10, e.w, 10, '#E07A10'); P.rect(ctx, e.x, e.y, e.w, 6, '#FFF0A8');
      W.text(ctx, 'EQUIP NOW', 56, W.style([[0, '#3A1A02']], '#FFF0A8', 0, null, 0), e.x + e.w / 2, e.y + e.h / 2 - 4, 'c');
      P.rect(ctx, c.x - 4, c.y - 4, c.w + 8, c.h + 8, better ? '#07060E' : ((Math.floor(a / 400) % 2) ? '#FFE680' : '#E09A10')); P.rect(ctx, c.x, c.y, c.w, c.h, '#2A2640'); P.rect(ctx, c.x, c.y + c.h - 8, c.w, 8, '#1A1830');
      W.text(ctx, 'COLLECT', 40, W.style([[0, '#F4ECD8']], '#07060E', 3), c.x + c.w / 2, c.y + c.h / 2 - 2, 'c');
      ctx.restore();
    }
    if (S.choice) outro(ctx, t);
  }
  function outro(ctx, t) {
    var a = t - S.tc, m = S.plan.meta;
    if (S.choice === 'equip') { if (a < 500) { ctx.fillStyle = U.rgba(T[m.final].l, 0.5 * (1 - U.step(a / 500, 3))); ctx.fillRect(0, 0, 1280, 720); } W.text(ctx, 'EQUIPPED', 64, W.style([[0, '#FFFFFF'], [0.5, '#FFE680']], '#140C1C', 5), 300, 160 - R(U.eo(a / 300) * 20), 'c'); }
    else { var u = U.clamp(a / 700, 0, 1); P.rect(ctx, 1180, 40, 64, 56, '#6A3A1A'); P.rect(ctx, 1184, 44, 56, 12, '#B07A14'); RK.FX.burst(ctx, U.lerp(330, 1212, U.ei(u)), U.lerp(380, 68, U.ei(u)), (a % 160), { n: 6, cols: ['#FFFFFF', '#FFE680'], sp: 120, grav: 0, life: 160, q: 4, seed: Math.floor(a / 160), z: 8 }); if (u >= 1) W.text(ctx, 'IN THE BAG', 40, W.style([[0, '#F4ECD8']], '#140C1C', 3), 1100, 130, 'c'); }
    if (a > 1400) { ctx.fillStyle = 'rgba(8,6,14,0.55)'; ctx.fillRect(0, 300, 1280, 120); W.text(ctx, 'TAP TO OPEN ANOTHER CHEST', 44, W.style([[0, '#F4ECD8']], '#140C1C', 3), 640, 360, 'c'); }
  }

  /* ================================================================ input: the hand */
  function tap(x, y) {
    if (!S.plan) return 'none';
    var t = S.t, plan = S.plan;
    if (plan.frozen(t)) return 'frozen';
    var sc = sceneAt(t);
    if (sc.b.a === 'end') {
      if (S.choice) { if (t - S.tc > 1400 && S.onAgain) S.onAgain(); return 'again'; }
      if (sc.age > 3000) { var e = BTN.eq, c = BTN.co; if (x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h) { S.choice = 'equip'; S.tc = t; RK.AFTERGLOW.mark(plan.meta.final); return 'equip'; } if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) { S.choice = 'collect'; S.tc = t; RK.AFTERGLOW.mark(plan.meta.final); return 'collect'; } }
      return 'card';
    }
    var w = on(t, 'seal', 'wait')[0];
    if (w) { S.waits[w.b.id] = Math.max(60, Math.round(t - w.b.t)); build(); return 'seal'; }
    var c2 = on(t, 'seal', 'charge')[0]; if (c2) { S.taps.push(t); return 'knock'; }
    return 'none';
  }
  /* skip: lands on the result and HOLDS it. The first LEGENDARY / MYTHICAL / CALAMITY you ever see plays in full: skip then only
     fast-forwards to that tier's set piece (it never hides a never-seen tier, and the button never changes, so it tells nothing) */
  function skip() {
    var m = S.plan.meta, t = S.t, target = m.tEnd + 3400;
    if (S.firstRule && m.final >= 4 && !RK.AFTERGLOW.seen(m.final)) {
      var st = S.plan.all('words', 'stamp').filter(function (b) { return b.p.tier === m.final; })[0];
      var piece = S.plan.all('cutin', 'panel').filter(function (b) { return st && b.t <= st.t && b.t > st.t - 3000; })[0];
      var at = piece ? piece.t - 400 : (st ? st.t - 2600 : target); if (t < at) target = at; else return;
    }
    if (target > t) { S.t = target; }
  }

  /* ================================================================ the clock */
  function frame(now) {
    if (!S.last) S.last = now; var dt = Math.min(100, now - S.last); S.last = now;
    if (!S.paused && S.plan) {
      var sc = sceneAt(S.t); if (!(sc.b.a === 'end' && sc.age > 4000 && !S.choice)) S.t += dt * (S.speed || 1);
      if (S.autoTap && on(S.t, 'seal', 'wait')[0]) { var w = on(S.t, 'seal', 'wait')[0]; if (w.age > 300) tap(0, 0); }
    }
    render(S.t);
    requestAnimationFrame(frame);
  }
  ready.then(function () { requestAnimationFrame(frame); });

  window.REVEAL = {
    ready: ready, S: S, render: render, tap: tap, skip: skip,
    play: function (opts) { return play(opts); },
    seek: seek,
    t: function () { return S.t; },
    dur: function () { return S.plan ? S.plan.meta.dur : 0; },
    state: function () { var t = S.t, m = S.plan && S.plan.meta; return m ? { tEnd: m.tEnd, t: t, scene: sceneAt(t).b.a, rung: rungAt(t), final: m.final, type: m.type, seals: m.seals, grade: m.grade, frozen: S.plan.frozen(t), counter: RK.COUNTER.value(S.plan, t), problems: m.problems, errors: ERR.slice(), art: RK.ART.status() } : null; },
    beats: function () { return S.plan ? S.plan.beats.map(function (b) { return { id: b.id, t: b.t, d: b.d, m: b.m, a: b.a, p: b.p }; }) : []; },
    plan: function () { return S.plan; },
    errors: function () { return ERR.slice(); }
  };
})();
