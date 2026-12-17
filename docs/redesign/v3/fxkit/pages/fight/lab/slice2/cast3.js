/* CAST3 (brief 080, lane F): three SEA-2 enemy types COMPOSED from the existing parts (m1_cast's builds, heads, hats, weapons, palettes),
   the same method as cast2.js (lane E). No new bodies. One new prop each: HARPOONER = a barbed harpoon (a pole of the rig with a new head stamp,
   35 art px = 70 px at game size), NET THROWER = a weighted net bundle (a stamp), DRUMMER = a war drum on a strap (a 20 art px = 40 px stamp).
   THE SEA-2 MARK: all three wear the same dark green ('forest') coat / vest and a sea-green sash (palette swap only), so under the storm
   green-grey sky they read as ONE crew, different from the rust-and-tar Tarbacks of sea 1.
   Data format = m1_cast entries (RIG recipes). After install() they are in RIG.FOES, so slice.js draws them with drawFoe / E.foeH(key) unchanged.
   Contract: window.EXT.cast3 = [ {key, name, h (px at game size), build() -> recipe, behave:{...}} ], plus .install(), .recipes and .fx (helpers).
   Animations are the rig's own: idle (8 frames), walkin (4), windup (the tell), attack, hit (hurt), stagger. The drummer's beat swaps between three
   hidden variants of his recipe (sticks up / mid / down): fx.drumPose(tMs) says which one to draw. */
(function () {
  'use strict';
  var GREEN = 'forest', GREEND = '#1E3A2A', SEAG = '#4F7F6A', OIL = '#C9A23A', SLATE = '#4A5260', CANVAS = '#D8C8A0';   // the sea-2 crew colours

  /* ---------- the three new props, as pixel stamps (0-4 = tones of the stamp's material m, a-e = its second material g; K ink, B/o bone) */
  var HARPOON = ['...4...', '...43..', '..432..', '..332..', '.33322.', '3.3322.2', '3..32..2', '...32...', '...22...', '..aaa..', '..aaa..'];   // a barbed iron head lashed on with rope
  function netRows() {   // 20 x 16: a bundled net (rope mesh, m) with four lead weights (g) hanging off it
    var rows = [], x, y, cx = 9.5, cy = 7.5;
    for (y = 0; y < 16; y++) { var r = ''; for (x = 0; x < 20; x++) {
      var dx = (x + .5 - cx) / 9.6, dy = (y + .5 - cy) / 6.6, d = dx * dx + dy * dy, lit = -dx - dy;
      if ((y === 14 || y === 15) && (x === 3 || x === 8 || x === 12 || x === 16)) { r += y === 15 ? 'b' : 'c'; continue; }   // lead weights on short cords
      if (y === 13 && (x === 3 || x === 8 || x === 12 || x === 16)) { r += '1'; continue; }
      if (d > 1) { r += '.'; continue; }
      var mesh = (x + y) % 3 === 0 || (x - y + 30) % 3 === 0;   // the diamond mesh: crossing cords, dark gaps between
      r += mesh ? (lit > .4 ? '4' : lit > -.3 ? '3' : '2') : (d > .7 ? '1' : '0');
    } rows.push(r); }
    rows[0] = rows[0].substring(0, 8) + '1aa1' + rows[0].substring(12);   // the knot it is gathered by
    return rows;
  }
  function drumRows() {   /* 22 x 22: the strap (leather L/l) from the front shoulder (top right = the anchor) down to a war drum seen a little from above:
       a bone-pale head (B/o), brass hoops (g), a wine-red shell (m) laced with cream rope (W/w). The drum is 20 x 16. */
    var rows = [], x, y;
    for (y = 0; y < 22; y++) { var r = ''; for (x = 0; x < 22; x++) {
      var sx = 15 - y * .7;   // the strap runs from the anchor down to the drum's back hoop
      if (y < 7 && Math.abs(x - sx) < 1.1) { r += x < sx ? 'L' : 'l'; continue; }
      var dy = y - 6, ex = (x + .5 - 10) / 10, top = 3.2 * Math.sqrt(Math.max(0, 1 - ex * ex)), yt = 3.4 - top, yb = 3.4 + top, side = Math.abs(ex);
      if (x >= 20 || dy < 0) { r += '.'; continue; }
      if (dy <= 6 && dy >= yt - .2 && dy <= yb + .6) {   // the head (an ellipse) and its hoop
        var onHoop = dy < yt + .9 || dy > yb - .5; r += onHoop ? (ex < -.3 ? 'd' : ex < .4 ? 'c' : 'b') : (ex < 0 && dy < 3 ? 'B' : 'o'); continue; }
      if (dy >= 7 && dy <= 15 && side <= .96) {
        if (dy === 7 || dy === 14) { r += ex < -.3 ? 'c' : 'b'; continue; }   // the upper and lower hoops
        if (dy === 15) { r += side < .9 ? 'a' : '.'; continue; }
        var lace = ((x + (dy - 8)) % 6 === 0) || ((x - (dy - 8) + 60) % 6 === 0);   // the zigzag lacing
        r += lace ? (ex < .2 ? 'W' : 'w') : (ex < -.55 ? '3' : ex < .1 ? '2' : ex < .6 ? '1' : '0'); continue; }
      r += '.';
    } rows.push(r); }
    return rows;
  }
  var stamped = false;
  function stamps() {
    if (stamped || !window.MAKER) return; stamped = true; var M = window.MAKER;
    M.stamp('c3_harpoon', HARPOON, { ax: 3, ay: 10 });   // the pole's top meets the rope lashing
    M.stamp('c3_net', netRows(), { ax: 10, ay: 8 });      // gripped at its middle (held on the shoulder)
    M.stamp('c3_drum', drumRows(), { ax: -2, ay: -3 });   // worn at the shoulder: the anchor is the strap's top, the drum hangs below it on the belly
    M.stamp('c3_knob', ['22', '11'], { ax: 0, ay: 1 });  // a drumstick's head
  }

  /* ---------- the recipes (same language as m1_cast). fam 'gale' = the Gale Reavers, sea 2's crew */
  var HARP = { id: 'c3_harpoon', fam: 'gale', name: 'Gale Harpooner', build: 'chunkS', skin: 'skin2', hair: ['tufts', 'hgrey'], beard: ['goatee', 'hgrey'], hat: { k: 'souwester', c: OIL, band: GREEND },
    top: { k: 'coat', c: GREEN, in: GREEND, tails: 12, sl: 2, belt: 'leather' }, bottom: { c: SLATE, len: 1, boots: ['black', .7], sash: SEAG },
    weapon: { k: 'pole', len: 25, head: 'c3_harpoon', h: 'wood', m: 'iron', g: 'rope', cls: 'thrust', hold: .12 },
    st: 'carry', stance: { lean: 0, py: 0, aF: [32, 95], aB: [8, 18], w: 0 }, trailM: '#7A9A8A', prop: { lU: 13, lL: 13, torso: 15, shW: 11, chW: 9 }, face: { e: 'focus', m: 'line' },
    why: 'a tall thin whaler in a yellow storm hat: the harpoon stands upright beside him, then drops level at you' };
  var NET = { id: 'c3_net', fam: 'gale', name: 'Gale Netcaster', build: 'chunk', skin: 'skin4', hair: ['crop', 'hblack'], hat: { k: 'bandana', c: SEAG },
    top: { k: 'vest', c: GREEN }, bottom: { c: CANVAS, len: .5, sash: SEAG }, barefoot: 1,
    weapon: { k: 'stamp', s: 'c3_net', m: 'rope', g: 'iron' }, st: 'carry', longArm: 1.2, stance: { lean: 6, aF: [165, 245], aB: [30, 80], w: 0 }, trailM: '#7A9A8A', face: { e: 'keen', m: 'grin' },
    why: 'a fisherman who fights the way he fishes: the weighted net comes off his shoulder and you move like you are wading' };
  var DRUM = { id: 'c3_drum', fam: 'gale', name: 'Gale Drummer', build: 'chunkF', skin: 'skin3', hair: ['bald'], beard: ['full', 'hbrown'], hat: { k: 'beret', c: GREEND },
    top: { k: 'vest', c: GREEN }, bottom: { c: SLATE, len: 1, boots: ['leather', .5], sash: SEAG }, trinket: { k: 'worn', at: 'shoulder', s: 'c3_drum', c: 'wine', c2: 'brass' },
    weapon: { k: 'pole', len: 13, head: 'c3_knob', h: 'sand', m: 'cream', twin: 1, hold: .15 }, st: 'carry', stance: { lean: -4, aF: [45, 125], aB: [49, 129], w: 300, ow: 300 }, face: { e: 'shut', m: 'shout' },
    why: 'a big bald drummer with a war drum on his belly: he never swings, he keeps time, and every man of his hits harder for it' };
  /* the drummer's beat: three hidden variants (sticks raised / half-way / striking) */
  function vary(b, id, st) { var o = {}, k; for (k in b) o[k] = b[k]; o.id = id; o.hidden = 1; var s2 = {}; for (k in b.stance) s2[k] = b.stance[k]; for (k in st) s2[k] = st[k]; o.stance = s2; return o; }
  var DRUM_UP = vary(DRUM, 'c3_drum_up', { lean: -7, aF: [60, 140], aB: [65, 145], w: 20, ow: 20, py: -.5 });
  var DRUM_MID = vary(DRUM, 'c3_drum_mid', { lean: -5, aF: [50, 135], aB: [54, 139], w: 320, ow: 320 });
  var DRUM_HIT = vary(DRUM, 'c3_drum_hit', { lean: -2, aF: [40, 110], aB: [44, 114], w: 240, ow: 240, py: .8 });
  var REC = [HARP, NET, DRUM, DRUM_UP, DRUM_MID, DRUM_HIT];

  var installed = false;
  function install() {
    stamps(); if (installed) return true; var R = window.RIG; if (!R || !R.FOES) return false; installed = true;
    REC.forEach(function (f) { f.prop = f.prop || {}; f.stance = f.stance || {}; if (!R.FOE[f.id]) { R.FOES.push(f); R.FOE[f.id] = f; } });
    return true;
  }
  function builder(rc) { return function () { install(); return rc; }; }

  /* ---------- helpers for the calling side (lane A). All drawn on the full canvas at fractional positions, eased. x, feetY in stage px.
     facing -1 = looks left (the enemies' side). k = stage px per art px (2). */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function eo(u) { return 1 - Math.pow(1 - u, 3); }
  function eio(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  var BEAT = 600;
  /* drumPose(tMs): which variant of the drummer to draw this frame, and a squash. The stick strikes at 0 ms of every 600 ms beat.
     hit (0-110 ms, body squashes 3%) -> mid (110-220) -> up (220-470, the lift) -> mid (470-600) -> hit. Returns {id, sy, beat (0..1 since the strike)} */
  function drumPose(tMs) { var a = ((tMs % BEAT) + BEAT) % BEAT, id = a < 110 ? 'c3_drum_hit' : a < 220 ? 'c3_drum_mid' : a < 470 ? 'c3_drum_up' : 'c3_drum_mid';
    return { id: id, sy: a < 110 ? 1 - .03 * Math.sin(Math.PI * a / 110) : 1, beat: a / BEAT }; }
  /* drumRing(ctx, x, feetY, tMs, facing, big): the beat's ring pulse off the drum head: grows 20 -> 64 px over 420 ms after each strike, alpha 0.35 -> 0
     (never above 0.4). big = 1 for the tell's double beat: one wider ring (to 110 px). Sea-green, never white. */
  var DRUM_AT = [3, -30];   // art px from the feet to the drum head's middle (idle, facing right; mirror x for facing -1)
  function drumRing(ctx, x, feetY, tMs, facing, big, k) {
    k = k || 2; var a = ((tMs % BEAT) + BEAT) % BEAT, u = clamp(a / 420, 0, 1); if (u >= 1 && !big) return;
    var cx = x + (facing === 1 ? 1 : -1) * DRUM_AT[0] * k, cy = feetY + DRUM_AT[1] * k, R1 = (big ? 110 : 64), r = 20 + (R1 - 20) * eo(big ? clamp(big, 0, 1) : u), al = (big ? .4 * (1 - clamp(big, 0, 1)) : .35 * (1 - u));
    if (al <= .005) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = Math.min(.4, al); ctx.strokeStyle = '#8FD0B0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * .42, 0, 0, 6.2832); ctx.stroke();
    ctx.globalAlpha = Math.min(.4, al * .6); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, cy, r * .72, r * .3, 0, 0, 6.2832); ctx.stroke();
    ctx.restore();
  }
  /* harpoon(ctx, x0, y0, x1, y1, t01): the REACH: the harpoon flies out from his hand (x0,y0) to the target (x1,y1) in the first 35% (eased out),
     stays 10%, is hauled back on its rope in the last 55% (eased in-out). Draws the rope (a sagging line) and the harpoon (shaft + barbed head). */
  function harpoon(ctx, x0, y0, x1, y1, t01) {
    var u = clamp(t01, 0, 1), f = u < .35 ? eo(u / .35) : u < .45 ? 1 : 1 - eio((u - .45) / .55), hx = x0 + (x1 - x0) * f, hy = y0 + (y1 - y0) * f, dir = Math.atan2(y1 - y0, x1 - x0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    var sag = 10 + 18 * (u < .45 ? 0 : (u - .45) / .55); ctx.strokeStyle = '#B89A6A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + hx) / 2, (y0 + hy) / 2 + sag * f, hx, hy); ctx.stroke();   // the rope
    ctx.translate(hx, hy); ctx.rotate(dir);
    ctx.fillStyle = '#6A4A2A'; ctx.fillRect(-52, -2, 52, 4); ctx.fillStyle = '#8A6A40'; ctx.fillRect(-52, -2, 52, 1.5);   // the shaft
    ctx.fillStyle = '#2A2E38'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(0, -6); ctx.lineTo(4, 0); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();   // the barbed head
    ctx.fillStyle = '#9AA4B4'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(2, -4); ctx.lineTo(5, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#B89A6A'; ctx.fillRect(-4, -3, 4, 6);   // the lashing
    ctx.restore();
  }
  /* net(ctx, x0, y0, x1, y1, t01): the LOB: the bundle leaves his shoulder, flies its arc (apex 110 px above the line; the demo uses 340 ms),
     the net opens from 30% to 75% of the flight into a spread net with four weights, and drops onto the target. Returns nothing; the slow is slice.js's job (behave.slow). */
  function net(ctx, x0, y0, x1, y1, t01) {
    var u = clamp(t01, 0, 1), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - 110 * Math.sin(Math.PI * u), op = clamp((u - .3) / .45, 0, 1), w = 12 + 46 * eo(op), h = 10 + 10 * eo(op);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate((1 - eo(op)) * Math.sin(u * 9) * .6);   // the bundle tumbles a little, then flies flat as it opens
    ctx.strokeStyle = '#C8B488'; ctx.lineWidth = 1.5; var i, n = 5;
    ctx.beginPath(); for (i = 0; i <= n; i++) { var px = -w + 2 * w * i / n; ctx.moveTo(px, -h); ctx.lineTo(px + (op * 6) * (i - n / 2) / n, h); } for (i = 0; i <= 3; i++) { var py = -h + 2 * h * i / 3; ctx.moveTo(-w, py); ctx.lineTo(w, py + op * 2); } ctx.stroke();
    ctx.fillStyle = '#3A3E4A'; [[-w, h], [-w / 3, h + 2], [w / 3, h + 2], [w, h]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1] + 2, 3, 0, 6.2832); ctx.fill(); });   // the weights
    ctx.restore();
  }
  /* slowMark(ctx, x, feetY, t01): on the target while slowed (t01 over behave.slow.ms): a few net cords hanging off him, fading in the last 30% */
  function slowMark(ctx, x, feetY, t01) {
    var u = clamp(t01, 0, 1), al = .55 * (u < .7 ? 1 : 1 - (u - .7) / .3); if (al <= 0) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al; ctx.strokeStyle = '#C8B488'; ctx.lineWidth = 1.5;
    for (var i = 0; i < 4; i++) { var sx = x - 22 + i * 15; ctx.beginPath(); ctx.moveTo(sx, feetY - 96 + i * 4); ctx.quadraticCurveTo(sx + 6, feetY - 60, sx - 2 + Math.sin(u * 9 + i) * 2, feetY - 30 - i * 6); ctx.stroke(); }
    ctx.restore();
  }

  var list = [
    { key: 'c3_harpoon', name: HARP.name, h: 0, build: builder(HARP), behave: { range: 'REACH', tellMs: 600 } },
    { key: 'c3_net', name: NET.name, h: 0, build: builder(NET), behave: { range: 'LOB', tellMs: 400, slow: { k: 0.6, ms: 1500 } } },
    { key: 'c3_drum', name: DRUM.name, h: 0, build: builder(DRUM), behave: { aura: { dmg: 1.25 }, hp: 0.8, noAttack: true, beatMs: BEAT, tellMs: 400 } }
  ];
  list.install = install; list.recipes = REC; list.mark = { coat: GREEN, sash: SEAG };
  list.fx = { drumPose: drumPose, drumRing: drumRing, DRUM_AT: DRUM_AT, harpoon: harpoon, net: net, slowMark: slowMark };
  window.EXT = window.EXT || {}; window.EXT.cast3 = list;
  if (window.PEOPLE && window.PEOPLE.ready) window.PEOPLE.ready(function () { try { install(); } catch (e) { /* the page works without us */ } });
})();
