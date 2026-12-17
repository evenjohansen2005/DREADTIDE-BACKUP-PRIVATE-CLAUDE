/* brief 086: ?wpn=<m4 id> puts an m4 weapon (swarm/m4-weapons, loaded read-only, never edited) in the captain's hand on the fight page.
   Loaded ONLY with ?wpn (index.html writes the m4 script tags and this file before slice.js); without ?wpn nothing here runs.
   window.WPN = { id, name, word, rarity, col, clipS, clipF, fx, pic (data URL), img (Image), held(V, o), warm(done), stat }
   What it adds to m4 (no m4 file changed):
   - M4.handOfPose sees the pose a fight-page clip hides from the engine (the slice draws that captain itself, at whole stage px):
     the slice's hide wrapper keeps the unhidden pose in p._raw, so the clip's weapon still follows his hand.
   - held(): the weapon rasterised by m4 (M4.raster, 64 angles, pixel-clean, never rotated) at the probe grip of the pose the slice draws,
     through the same transform as the slice's put() (scale, squash, lean rotation, bob), plus m4's 2-copy smear when it swings. */
(function () {
  'use strict';
  var q = /[?&]wpn=([a-z0-9]+)/.exec(location.search), LOOT = /[?&]loot=1(&|$)/.test(location.search);
  if (!q && window.SHELL_WPN) { q = [0, String(window.SHELL_WPN)]; }   // brief 281 P3 (ONE GAME): the weapon EQUIPPED in the armory (PLAYER.equipped.weapon, an m4 id) is held exactly as ?wpn=<id> holds it
  if ((!q && !LOOT) || !window.M4 || !window.M4ART || !window.DJ) return;   // brief 090: ?loot=1 loads this file too (no weapon held at first)
  var E = window.DJ, M4 = window.M4;
  var D2R = Math.PI / 180, R = Math.round;
  function wordOf(n) { var w = String(n).replace(/^THE\s+/, '').split(/\s+/); return w[w.length - 1]; }   // brief 086b: the last word (CUTLASS, SABRE, FLAIL, MAINMAST)
  /* the clip's captain is hidden from the engine while the slice draws him: m4 looks for the hand on the unhidden pose (installed once) */
  var hop = M4.handOfPose; M4.handOfPose = function (p) { return hop(p && p.hide && p._raw ? p._raw : p); };
  /* brief 090: one adapter per weapon, made on demand (window.WPNMAKE(id)), so the held weapon can change at runtime (plunder.js -> slice.js setWeapon) */
  function make(id) {
  var meta = M4.byId[id], def = window.M4ART[id];
  if (!meta || !def) { try { console.warn('WPN: no m4 weapon ' + id); } catch (e) { /* no console */ } return null; }
  var WP = { id: id, meta: meta, def: def, name: meta.name, word: wordOf(meta.name), rarity: meta.rarity, col: (M4.RAR[meta.rarity] || {}).css || '#FFD23C',
    clipS: 'm4/' + id + '_s', clipF: 'm4/' + id + '_f', fx: E.FX + 6, pic: '', img: null, ready: false,
    stat: { n: 0, miss: 0, max: 0, sum: 0, missPoses: {} } };


  /* ------------------------------------------------------------ brief 086b: the held weapon is ITSELF, swings, and a calamity is carried */
  var CAP = 58 * 1.6, HELD = def;   // held length cap: 1.6 x the captain's height (58 art px); only weapons longer than that get a smaller held copy
  if (def.len * (def.k || M4.SCALE) > CAP) { HELD = {}; for (var hk in def) HELD[hk] = def[hk]; HELD.id = def.id + '_held'; HELD.k = 1.2 * 58 / def.len; }   // the mainmast: 1.2 x his height when held (full size only in its card clip)
  WP.heldDef = HELD; WP.heldLen = HELD.len * (HELD.k || M4.SCALE);
  var CARRY = meta.rarity === 'calamity' ? 335 : null;   // a calamity rests on his shoulder (leaning back) between strikes
  /* STARGLASS: the same star field its m4 clip draws inside the blade's window pixels (items_b.js: rng(77), 700 stars, drift 0.004 px/ms), fixed in the world */
  var STARS = null; if (id === 'starglass') { var rs = E.rng(77); STARS = []; for (var si = 0; si < 700; si++) STARS.push([rs() * 300 - 20, rs() * 160, rs() < 0.12 ? 2 : 1, rs()]); }
  function stars(V, r, X, Y, K, o) { var ax0 = (X - o.OX) / K - r.ox, ay0 = (Y - o.OY) / K - r.oy, C = E.COL;
    STARS.forEach(function (st) { var sx = st[0] + o.g * 0.004, sy = st[1], px = Math.floor(sx - ax0), py = Math.floor(sy - ay0); if (px < 0 || py < 0 || px >= r.S || py >= r.S) return; var m = r.mid[py * r.S + px]; if (m < 0 || !r.prims[m].win) return;
      V.fillStyle = st[3] < 0.3 ? C.gold : st[3] < 0.5 ? '#C8F4FF' : C.pale; var x = X + (px - r.ox) * K, y = Y + (py - r.oy) * K; V.fillRect(x, y, K, K); if (st[2] > 1 && (Math.floor(o.g / 200 + st[3] * 9) & 1)) { V.fillRect(x - K, y, 3 * K, K); V.fillRect(x, y - K, K, 3 * K); } }); }
  /* COMET: the comet on its chain, as the m4 clip draws it while he whirls it (items_c.js head(): chain links 2 px, 8 tail discs gold/orange/red, pale core, white spark).
     Held it hangs from the ring on a 14 px chain and swings like a pendulum; in a strike it flies out along the handle. Art px around the hand; sc = picture scale */
  var CM = { x: null, y: null, g: -1 };
  function comet(V, st, o, sc) { var C = E.COL, k = (HELD.k || M4.SCALE) * sc, a = st.ang * D2R, f = st.flip ? -1 : 1, bx = Math.sin(a) * 5 * k * f, by = -Math.cos(a) * 5 * k, L = 14 * sc, hx, hy;
    if (o.out) { hx = bx + Math.sin(a) * L * f; hy = by - Math.cos(a) * L; } else { var sw = Math.sin((o.g || 0) / 420) * 0.35; hx = bx + Math.sin(sw) * L; hy = by + Math.cos(sw) * L; }
    var tl = [0, -0.6]; if (o.track && CM.x !== null && o.g - CM.g < 80) { var dx = hx - CM.x, dy = hy - CM.y, d = Math.hypot(dx, dy); if (d > 0.5) tl = [-dx / d, -dy / d]; } if (o.track) { CM.x = hx; CM.y = hy; CM.g = o.g; }
    var n = Math.floor(Math.hypot(hx - bx, hy - by) / (3 * sc)); for (var i = 1; i < n; i++) { V.fillStyle = i & 1 ? '#9AA6B8' : '#4A5468'; V.fillRect(R(bx + (hx - bx) * i / n), R(by + (hy - by) * i / n), Math.max(1, R(2 * sc)), Math.max(1, R(2 * sc))); }
    for (var j = 7; j >= 0; j--) { V.fillStyle = j < 2 ? C.gold : j < 5 ? C.orange : C.redD; E.disc(V, hx + tl[0] * j * 5 * sc, hy + tl[1] * j * 5 * sc, Math.max(1, (6 - j * 0.7) * sc), 1); }
    V.fillStyle = C.pale; E.disc(V, hx, hy, 4 * sc, 1); V.fillStyle = C.white; V.fillRect(R(hx) - 1, R(hy - 2 * sc), Math.max(1, R(2 * sc)), Math.max(1, R(2 * sc)));
    return { x0: Math.min(bx, hx - 8 * sc, hx + tl[0] * 35 * sc), x1: Math.max(bx, hx + 8 * sc, hx + tl[0] * 35 * sc), y0: Math.min(by, hy - 8 * sc, hy + tl[1] * 35 * sc), y1: Math.max(by, hy + 8 * sc, hy + tl[1] * 35 * sc) }; }

  /* the strike arc (the slice's basic: dash D, contact at D + hitAt, slash ends at D + SL, return ret): wind-up to 60 degrees behind upright during the dash,
     a fast swing that arrives pointing AT the foe on the contact frame, follow-through to 40 degrees past it (slow start, so the contact frame still points at him), ease back */
  function adiff(a, b) { return ((a - b + 540) % 360) - 180; }
  function swingAng(sw, rig, aim) { var t = sw.t, D = sw.D, C = D + sw.hitAt, Ee = D + sw.SL, F = Ee + sw.ret, W0 = 300, aimU = W0 + ((aim - W0 + 360) % 360), eo = E.eo, ei = E.ei;
    if (t < D) return rig + adiff(W0, rig) * eo(t / D);
    if (t < C) { var u = (t - D) / (C - D); return W0 + (aimU - W0) * u * u * (3 - 2 * u); }
    if (t < Ee) return aimU + 40 * ei((t - C) / (Ee - C));
    var u2 = Math.min(1, (t - Ee) / sw.ret); return aimU + 40 + adiff(rig, aimU + 40) * eo(u2); }

  var BACKDX = -1;   // art px: a grip left of his feet centre (facing right) is a back hand
  var hist = [];   // [{ g, x, y, ang, flip }] last frames (for the smear)
  WP.held = function (V, o) {   // o: { X0, Y0 (stage px of the feet as put() uses them), K, sx, sy, rot, flip, anim, tick, white, g, OX, OY, swing, aim }
    var gr = M4.grip(o.anim, o.tick, !!o.flip); if (!gr) { WP.stat.miss++; WP.stat.missPoses[o.anim + o.tick + (o.flip ? 'f' : '')] = 1; return null; }
    var a = o.sx || 1, b = o.sy || 1, K = o.K, hx, hy, ang = o.flip ? (360 - gr.ang) % 360 : gr.ang;
    if (o.rot) { var lx = gr.dx * a, ly = (gr.dy + 28) * b, c = Math.cos(o.rot), s = Math.sin(o.rot); hx = o.X0 + K * (lx * c - ly * s); hy = o.Y0 + K * (-28 + lx * s + ly * c); ang += o.rot / D2R; }
    else { hx = o.X0 + K * a * gr.dx; hy = o.Y0 + K * b * gr.dy; }
    var back = (o.flip ? -gr.dx : gr.dx) < BACKDX; if ((o.layer === 'back') !== back) return null;   // brief 086b: a hand behind his body centre holds the weapon behind him (no blade across his face)
    var X = R(hx), Y = R(hy), err = Math.hypot(X - hx, Y - hy) / K;   // the drawn grip against the hand point of the drawn sprite (art px)
    if (CARRY !== null) ang = o.flip ? 360 - CARRY : CARRY;
    var aimAng = null, swinging = false;
    if (o.swing && !o.flip) { aimAng = o.aim ? (Math.atan2(o.aim.x - hx, -(o.aim.y - hy)) / D2R + 360) % 360 : 95; ang = swingAng(o.swing, ang, aimAng); swinging = o.swing.t >= o.swing.D * 0.5 && o.swing.t < o.swing.D + o.swing.SL; }
    ang = ((ang % 360) + 360) % 360;
    WP.stat.n++; WP.stat.sum += err; if (err > WP.stat.max) WP.stat.max = err;
    var contact = null; if (o.swing && o.swing.hit && o.swing.id && !o.swing.id.wpnC) { o.swing.id.wpnC = 1; contact = Math.abs(adiff(ang, aimAng)); (WP.stat.contact = WP.stat.contact || []).push(R(contact * 10) / 10); }
    if (o.alpha !== undefined) V.globalAlpha = o.alpha;
    // smear (m4's rule): two solid copies of the weapon's own silhouette between where it was ~34 ms ago and now, only when it turned > 25 degrees
    var old = null; for (var i = hist.length - 1; i >= 0; i--) if (o.g - hist[i].g >= 30) { old = hist[i]; break; }
    if (old && !o.white && old.flip === !!o.flip && Math.abs(old.x - X) + Math.abs(old.y - Y) < 30 * K) { var da = adiff(ang, old.ang);
      if (Math.abs(da) > 25) [[0.66, HELD.smear], [0.33, HELD.smear]].forEach(function (p) { var sw = M4.silW(HELD, ang - da * p[0], 0, 0, !!o.flip, p[1] || '#FFFFFF'); V.setTransform(K, 0, 0, K, R(X + (old.x - X) * p[0] * 0.5), R(Y + (old.y - Y) * p[0] * 0.5)); V.drawImage(sw.c, -sw.ox, -sw.oy); }); }
    if (!hist.length || hist[hist.length - 1].g !== o.g) hist.push({ g: o.g, x: X, y: Y, ang: ang, flip: !!o.flip }); if (hist.length > 12) hist.shift();
    var r = o.white ? M4.silW(HELD, ang, 0, 0, !!o.flip, '#FFFFFF') : M4.raster(HELD, ang, 0, 0, !!o.flip);
    V.setTransform(K, 0, 0, K, X, Y); V.drawImage(r.c, -r.ox, -r.oy);
    if (!o.white && STARS && r.mid) { V.setTransform(1, 0, 0, 1, 0, 0); stars(V, r, X, Y, K, o); }
    if (id === 'comet' && !o.white) { V.setTransform(K, 0, 0, K, X, Y); comet(V, { ang: ang, flip: !!o.flip }, { g: o.g, out: swinging || (o.swing && o.swing.t < o.swing.D + o.swing.SL), track: 1 }, 1); }
    V.setTransform(1, 0, 0, 1, 0, 0); V.globalAlpha = 1;
    var L = WP.heldLen + (id === 'comet' ? 14 + 8 : 0), f = o.flip ? -1 : 1, tipX = X + Math.sin(ang * D2R) * L * K * f;
    return { hx: hx, hy: hy, X: X, Y: Y, ang: ang, err: err, aim: aimAng, contact: contact, tipX: tipX, back: back };
  };

  /* ------------------------------------------------------------ the card picture: the whole weapon (arts.js, rasterised by m4) scaled to fit the visible window */
  function picture() {
    var cv = document.createElement('canvas'); cv.width = 140; cv.height = 72; var g = cv.getContext('2d'), rr = M4.RAR[meta.rarity] || M4.RAR.common;
    g.fillStyle = '#05070F'; g.fillRect(0, 0, 140, 72); g.fillStyle = rr.band; g.fillRect(0, 10, 140, 52);
    g.fillStyle = 'rgba(5,7,15,0.45)'; for (var i = 0; i < 9; i++) g.fillRect((i * 37) % 150 - 10, 14 + (i * 11) % 44, 18 + (i * 7) % 20, 1);
    g.fillStyle = rr.css || rr.col; g.fillRect(0, 10, 140, 1); g.fillRect(0, 61, 140, 1);
    var ang = 66, BW = 126, BH = 40, BX = 70, BY = 36;   // the HUD shows rows ~13-59 of the 72: the weapon's whole box must fit 126 x 40 around (70, 36)
    function boxOf(r) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (var y = 0; y < r.S; y++) for (var x = 0; x < r.S; x++) if (r.mid[y * r.S + x] >= 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0: x0 - r.ox - 1, x1: x1 - r.ox + 1, y0: y0 - r.oy - 1, y1: y1 - r.oy + 1 }; }
    var k = 4, big, r, bx, cm = null;
    for (; k > 0.3; k *= 0.92) { big = {}; for (var q in def) big[q] = def[q]; big.id = def.id + '_card' + R(k * 100); big.k = k; r = M4.raster(big, ang, 0, 0, false); bx = boxOf(r);
      if (id === 'comet') { var hk = HELD; HELD = big; cm = comet(DUMMY, { ang: ang, flip: false }, { g: 0, out: 0 }, k / M4.SCALE); HELD = hk; bx = { x0: Math.min(bx.x0, cm.x0), x1: Math.max(bx.x1, cm.x1), y0: Math.min(bx.y0, cm.y0), y1: Math.max(bx.y1, cm.y1) }; }
      if (bx.x1 - bx.x0 <= BW && bx.y1 - bx.y0 <= BH) break; }
    var gx = R(BX - (bx.x0 + bx.x1) / 2), gy = R(BY - (bx.y0 + bx.y1) / 2); g.drawImage(r.c, gx - r.ox, gy - r.oy);
    if (STARS && r.mid) { var sv = { OX: 0, OY: 0, g: 0 }; g.save(); stars(g, r, gx, gy, 1, sv); g.restore(); }
    if (id === 'comet') { var hk2 = HELD; HELD = big; g.save(); g.translate(gx, gy); comet(g, { ang: ang, flip: false }, { g: 0, out: 0 }, k / M4.SCALE); g.restore(); HELD = hk2; }
    WP.picBox = { k: R(k * 100) / 100, w: R(bx.x1 - bx.x0), h: R(bx.y1 - bx.y0) };
    return cv;
  }
  var DUMMY = document.createElement('canvas').getContext('2d');

  /* ------------------------------------------------------------ warm: grips, hero sprites (no builder arc) and weapon rasters before the fight needs them */
  WP.warm = function (done) {
    var P = window.PEOPLE, jobs = [], seen = {};
    try { var cv = picture(); WP.picCanvas = cv; WP.pic = cv.toDataURL(); var im = new Image(); im.src = WP.pic; WP.img = im; } catch (e) { WP.warmErr = 'pic: ' + (e && e.message || e); }   // the card picture first (the HUD shows it at once)
    function pose(an, t, fl, tr, nw) { var k = an + '|' + t + '|' + (fl ? 1 : 0) + '|' + tr + '|' + (nw ? 1 : 0); if (seen[k]) return; seen[k] = 1; jobs.push(function () { E.spr(E.hero, an, t, fl, tr, '', nw); M4.grip(an, t, fl); }); }
    ['idle', 'attack', 'flurry_a', 'crouch', 'jump', 'downslash', 'stagger', 'hit', 'cast'].forEach(function (an) { for (var i = an === 'idle' ? -7 : 0; i < Math.max(4, P.len(E.hero, an)); i++) { pose(an, i, false, '#010101', 1); if (an === 'attack' || an === 'jump' || an === 'idle') pose(an, i, true, '#010101', 1); } });   // the poses the fight gives him (the slice asks for jump 2-3 and, at a clip's start, idle -1: ticks outside P.len are drawn too)
    // the card clip: every pose its captain takes (as the slice draws him) and every weapon angle it uses
    try { var c = E.get('m4', id + '_f'); WP.fx = c.foes[0] ? R(c.foes[0].x) : WP.fx;
      for (var g = 0; g <= c.dur; g += 10) { var p = c.hero(g); if (p && !p.hide) pose(p.anim, p.tick, !!p.flip, p.trail || '', p.nw); }
      (c.__warms || []).forEach(function (fn) { jobs.push(fn); }); } catch (e) { WP.warmErr = String(e && e.message || e); }
    for (var a = 0; a < 64; a++) (function (a) { jobs.push(function () { M4.raster(HELD, a * 360 / 64, 0, 0, false); M4.raster(HELD, a * 360 / 64, 0, 0, true); }); })(a);
    var i = 0, t0w = performance.now(); (function step() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 30) { try { jobs[i++](); } catch (e) { WP.warmErr = String(e && e.message || e); } } if (i < jobs.length) setTimeout(step, 0); else { WP.ready = true; WP.warmMs = R(performance.now() - t0w); if (done) done(); } })();
  };
  return WP;
  }
  window.WPNMAKE = make;
  if (q) { var w0 = make(q[1]); if (w0) window.WPN = w0; }
})();
