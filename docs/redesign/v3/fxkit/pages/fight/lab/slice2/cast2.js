/* CAST2 (brief 080, lane E): three new enemy types COMPOSED from the existing parts (m1_cast's builds, heads, hats, weapons, palettes).
   No new bodies. One new prop each at most: SHIELD = a round wooden shield with an iron rim (a 22 x 22 art px stamp = 44 px at game size),
   BOMBER = a lit round bomb (a stamp; the fuse spark is the rig's own ember effect, so it moves with every frame). RUNNER adds no prop.
   Data format = m1_cast entries (RIG recipes). After install() they are in RIG.FOES, so slice.js draws them with drawFoe / E.foeH(key) unchanged.
   Contract: window.EXT.cast2 = [ {key, name, h (px at game size), build() -> recipe, behave:{...}} ], plus .install() and .fx (optional helpers).
   Animations are the rig's own: idle (8 frames), walkin (4), windup (the tell), attack, hit (hurt), stagger. */
(function () {
  'use strict';
  var TAR = '#2E2A36', RUST = '#B0522C', CANVAS = '#D8C8A0', RAG = '#2C3A5A';   // the Tarback palette from m1_cast

  /* ---------- the two new props, as pixel stamps (0-4 = tones of the stamp's material m, a-e = its second material g) */
  function shieldRows() {   // 22 x 22: planks (wood, m) inside an iron rim (g) with an iron boss and four rivets
    var R = 11, rows = [], x, y;
    for (y = 0; y < 22; y++) { var r = ''; for (x = 0; x < 22; x++) {
      var dx = x + 0.5 - R, dy = y + 0.5 - R, d = Math.sqrt(dx * dx + dy * dy), lit = (-dx - dy) / (R * 1.4);   // light from the top left
      if (d > R) { r += '.'; continue; }
      if (d > R - 2.2) { var rv = (Math.abs(dx) < 1 || Math.abs(dy) < 1) && d > R - 1.8; r += rv ? 'e' : lit > 0.25 ? 'd' : lit > -0.35 ? 'c' : 'b'; continue; }   // rim, rivets at 12/3/6/9
      if (d < 2.6) { r += d < 1.2 && dx < 0.4 && dy < 0.4 ? 'e' : lit > 0 ? 'c' : 'b'; continue; }   // the boss
      if (d < 3.4) { r += '1'; continue; }
      var px = (x - 1) % 5; r += px === 0 ? '1' : (y * 7 + x * 3) % 11 === 0 ? '2' : lit > 0.3 ? '3' : lit > -0.4 ? '2' : '2';   // plank seams every 5 px, a little grain
    } rows.push(r); }
    return rows;
  }
  function bombRows() {   // 12 x 15: a round iron bomb (m) with a short rope fuse (g) and its lit tip (G = glow)
    var rows = ['.......G....', '......Ha....', '......a.....', '.....cc.....'], cx = 5.5, cy = 9.6, R = 5.6, x, y;
    for (y = 4; y < 15; y++) { var r = ''; for (x = 0; x < 12; x++) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy), lit = (-dx - dy * 1.2) / R;
      r += d > R ? (y === 4 && (x === 5 || x === 6) ? 'c' : '.') : (d < 1.6 && dx < -0.6 && dy < -0.6 ? '4' : lit > 0.75 ? '3' : lit > 0.1 ? '2' : lit > -0.6 ? '1' : '0'); } rows.push(r); }
    return rows;
  }
  var stamped = false;
  function stamps() {
    if (stamped || !window.MAKER) return; stamped = true; var M = window.MAKER;
    M.stamp('c2_shield', shieldRows(), { ax: 11, ay: 11 });   // gripped at its middle
    M.stamp('c2_bomb', bombRows(), { ax: 5, ay: 14 });        // held up on the palm: the bomb sits on the hand, the fuse above it
  }

  /* ---------- the three recipes (same language as m1_cast) */
  var SHIELD = { id: 'c2_shield', fam: 'tar', name: 'Tarback Shieldman', build: 'chunkB', skin: 'skin4', hair: ['crop', 'hblack'], beard: ['chops', 'hblack'], hat: { k: 'kepi', c: TAR, trim: RUST },
    top: { k: 'jacket', c: RUST, in: TAR, belt: 'leather' }, bottom: { c: TAR, len: 1, boots: ['leather', .6] },
    weapon: { k: 'stamp', s: 'c2_shield', m: 'wood', g: 'iron', cls: 'fist', len: 6 }, off: { k: 'blade', len: 11, w: 3, curve: 2, guard: 'bar', m: 'iron', g: 'brass' },
    st: 'fist', stance: { lean: 4, py: 2, aF: [-12, 96] }, face: { e: 'mean', m: 'grit' },
    why: 'the Tarbacks\' wall: a big man behind a round wooden shield; the first blow only knocks him back' };
  var RUNNER = { id: 'c2_runner', fam: 'tar', name: 'Deck Rat', build: 'chunkK', scale: 1.24, skin: 'skin1', hair: ['tail', 'hbrown'], hat: { k: 'bandana', c: RUST },
    top: { k: 'shirt', c: RAG, sl: 1, belt: 'rope' }, bottom: { c: CANVAS, len: .5, sash: RUST }, barefoot: 1,
    weapon: { k: 'blade', len: 10, w: 2, curve: 1, guard: 'bar', m: 'steel', g: 'brass', twin: 1 },
    st: 'blade', stance: { lean: 18, py: 3, px: 2 }, face: { e: 'keen', m: 'grin' },
    why: 'the smallest Tarback, two short knives and no fear: he is at your throat before the others have drawn' };
  var BOMBER = { id: 'c2_bomber', fam: 'tar', name: 'Fuse Bosun', build: 'chunk', skin: 'skin2', hair: ['mop', 'hred'], beard: ['stache', 'hred'],
    top: { k: 'straps', c: 'leather' }, bottom: { c: TAR, len: 1, boots: ['leather', .5], sash: RUST },
    weapon: { k: 'stamp', s: 'c2_bomb', m: 'iron', g: 'rope', len: 2, embers: 1, r: 'legendary' },
    st: 'carry', longArm: 2.2, stance: { lean: 0, aF: [115, 150], w: 0 }, face: { e: 'wide', m: 'grin' },
    why: 'he holds a lit bomb over his head the whole fight and lobs it when the fuse is right' };
  var REC = [SHIELD, RUNNER, BOMBER];

  var installed = false;
  function install() {
    stamps(); if (installed) return true; var R = window.RIG; if (!R || !R.FOES) return false; installed = true;
    REC.forEach(function (f) { f.prop = f.prop || {}; if (!R.FOE[f.id]) { R.FOES.push(f); R.FOE[f.id] = f; } });
    return true;
  }
  function builder(rc) { return function () { install(); return rc; }; }

  /* ---------- optional helpers for the calling side (lane A). All drawn on the full canvas at fractional positions.
     block(ctx, x, feetY, t01, facing): the shield flash for behave.blockFirst. x, feetY in stage px; facing -1 = looks left. t01 over ~200 ms.
     Where the shield is: SHIELD_AT = art px from the feet in the idle pose, facing right (mirror x for facing -1); x 2 = game scale. */
  var SHIELD_AT = [11, -27];
  function ease(u) { return 1 - Math.pow(1 - u, 3); }
  function block(ctx, x, feetY, t01, facing, k) {
    k = k || 2; var u = Math.max(0, Math.min(1, t01)), cx = x + (facing === 1 ? 1 : -1) * SHIELD_AT[0] * k, cy = feetY + SHIELD_AT[1] * k, a = 1 - u;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (u < 0.3) { ctx.globalAlpha = 0.85 * (1 - u / 0.3); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(cx, cy, 11 * k, 11 * k, 0, 0, 6.2832); ctx.fill(); }   // the shield face flashes white
    ctx.globalAlpha = 0.7 * a; ctx.strokeStyle = '#E8ECF4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, (11 + 10 * ease(u)) * k, (12 + 9 * ease(u)) * k, 0, 0, 6.2832); ctx.stroke();   // a ring off the iron rim
    for (var i = 0; i < 5; i++) { var an = (facing === 1 ? 0 : Math.PI) + (i - 2) * 0.45, r = (12 + 16 * ease(u)) * k; ctx.globalAlpha = a; ctx.fillStyle = i % 2 ? '#FFE8A0' : '#FFFFFF'; ctx.fillRect(cx + Math.cos(an) * r - 1.5, cy + Math.sin(an) * r - 1.5, 3, 3); }   // sparks off the rim, toward the hitter
    ctx.restore();
  }
  /* slide(t01): the 10 px slide back after a block, eased out (returns px to add AWAY from the hitter) */
  function slide(t01) { return 10 * ease(Math.max(0, Math.min(1, t01))); }

  var list = [
    { key: 'c2_shield', name: SHIELD.name, h: 126, build: builder(SHIELD), behave: { blockFirst: true, blockSlide: 10, blockMs: 200, range: 'MELEE' } },
    { key: 'c2_runner', name: RUNNER.name, h: 92, build: builder(RUNNER), behave: { speed: 1.6, hp: 0.6, hits: 2, range: 'MELEE' } },
    { key: 'c2_bomber', name: BOMBER.name, h: 140, build: builder(BOMBER), behave: { range: 'LOB', fuseMs: 900 } }
  ];
  list.install = install; list.fx = { block: block, slide: slide, SHIELD_AT: SHIELD_AT }; list.recipes = REC;
  window.EXT = window.EXT || {}; window.EXT.cast2 = list;
  if (window.PEOPLE && window.PEOPLE.ready) window.PEOPLE.ready(function () { try { install(); } catch (e) { /* the page works without us */ } });
})();
