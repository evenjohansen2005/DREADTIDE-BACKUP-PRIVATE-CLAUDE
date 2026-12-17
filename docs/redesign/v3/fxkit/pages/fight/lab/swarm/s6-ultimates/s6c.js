/* S6 ULTIMATES, items 7-9: ORBIT, LAST REEL, BIT CRUSH. */
(function () {
  'use strict';
  var E = DJ, K = window.S6, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px;
  var T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;
  var MY = '#FF2E63', MYD = '#5A0A18', MYL = '#FFC0D0';
  function cut(c, g, ms, text, art, o) { o = o || {}; c.stop(g, ms, 'cutin'); c.cutins.push({ g: g, text: text, tx: o.tx || 640, ty: o.ty || 610, size: o.size || 112, slide: false, textCol: o.col || '#FF8070', draw: function (L, age, dur) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); art(L, age, dur); } }); }
  function heroP(X, p, o) { if (!p || p.hide) return; o = o || {}; E.fig(X, p.h || E.hero, { anim: p.anim, tick: p.tick, x: p.x, y: p.y === undefined ? GY : p.y, flip: p.flip, trail: p.trail || MY, sx: p.sx, sy: p.sy, rot: p.rot, nw: p.nw === undefined ? 0 : p.nw, mode: o.mode || '', outline: o.outline }); }
  function stars(X, seed, n, g) { var rr = rng(seed); for (var i = 0; i < n; i++) { var x = rr() * W, y = rr() * H, tw = (Math.floor(g / 90) + i) % 7 === 0; X.fillStyle = tw ? COL.pale : (i % 3 ? '#8E9CBC' : COL.pale); X.fillRect(R(x), R(y), i % 11 === 0 ? 2 : 1, 1); } }

  /* ================================================================ 7. ORBIT (the camera pulls out to the planet; the cut goes round the world) */
  function ship(X, x, y, s) { x = R(x); y = R(y); for (var r = 0; r < 6 * s; r++) { var hw = R(14 * s - r * 0.9), ww = 2 * hw; X.fillStyle = COL.ink; X.fillRect(x - hw - 1, y + r, ww + 2, 1); X.fillStyle = r < s ? '#8A5A34' : r > 4 * s ? '#4A2E1A' : '#6B4428'; X.fillRect(x - hw, y + r, ww, 1); } X.fillStyle = COL.ink; X.fillRect(x - 11 * s, y + 6 * s, 22 * s - 4, 1); X.fillStyle = '#9FE8FF'; X.fillRect(x - 15 * s, y + 6 * s, 30 * s, 1);
    X.fillStyle = COL.ink; X.fillRect(x - s, y - 18 * s, 2 * s, 18 * s); X.fillStyle = '#D8C8A0'; X.fillRect(x - 8 * s, y - 16 * s, 7 * s, 10 * s); X.fillRect(x + s, y - 15 * s, 6 * s, 9 * s); X.fillStyle = MY; X.fillRect(x, y - 21 * s, 4 * s, 2 * s); }
  function sceneL2(X, g, sy) { X.fillStyle = '#1B2350'; X.fillRect(0, 0, W, H); X.fillStyle = '#26306A'; X.fillRect(0, 50, W, 30); X.fillStyle = '#32407E'; X.fillRect(0, 74, W, 16); stars(X, 3, 30, g); X.fillStyle = '#18457A'; X.fillRect(0, 90, W, 54); X.fillStyle = '#2A6A9A'; for (var i = 0; i < 26; i++) X.fillRect((i * 41 + R(g * 0.02)) % W, 94 + (i * 7) % 46, 6 + (i % 3) * 4, 1); ship(X, 128, 100, 2); }
  function sceneL3(X, g) { X.fillStyle = '#06040C'; X.fillRect(0, 0, W, H); stars(X, 5, 50, g); var cx0 = 128, cy0 = 560, r = 480; X.fillStyle = '#9FE8FF'; disc(X, cx0, cy0, r + 3, 1); X.fillStyle = '#2A6A9A'; disc(X, cx0, cy0, r, 1); X.fillStyle = '#1B4E8A'; disc(X, cx0, cy0 + 40, r, 1);
    X.fillStyle = '#E8F0F8'; [[40, 92, 40], [150, 86, 30], [200, 100, 50]].forEach(function (q) { X.fillRect(q[0], q[1], q[2], 3); X.fillRect(q[0] + 6, q[1] - 2, q[2] - 14, 2); }); X.fillStyle = '#3E8A4A'; X.fillRect(70, 100, 30, 4); X.fillRect(180, 108, 40, 5);
    X.fillStyle = MY; X.fillRect(127, 83, 3, 2); if (Math.floor(g / 60) & 1) { X.fillStyle = MYL; ring(X, 128, 84, 5, 1, 1, 1); } }
  var PX = 86, PY = 96, PR = 34;
  function planet(X, g, back) { X.fillStyle = '#9FE8FF'; disc(X, PX, PY, PR + 2, 1); X.fillStyle = '#2A6A9A'; disc(X, PX, PY, PR, 1); X.fillStyle = '#3E8A4A'; [[-14, -12, 9], [6, -18, 6], [10, 6, 11], [-12, 12, 6], [-20, -2, 4]].forEach(function (q) { disc(X, PX + q[0], PY + q[1], q[2], 1); }); X.fillStyle = '#8A7A4A'; disc(X, PX + 12, PY + 8, 4, 1);
    X.fillStyle = '#E8F0F8'; X.fillRect(PX - 24, PY - 4, 18, 2); X.fillRect(PX + 2, PY + 18, 16, 2); X.fillStyle = '#0E2A50'; for (var y = -PR; y <= PR; y++) { var w = Math.floor(Math.sqrt(PR * PR - y * y)); X.fillRect(PX + R(w * 0.45), PY + y, w - R(w * 0.45) + 1, 1); }
    X.fillStyle = MY; X.fillRect(PX - 8, PY - PR + 2, 2, 2); }
  function sceneL4(X, g) { X.fillStyle = '#06040C'; X.fillRect(0, 0, W, H); stars(X, 7, 70, g); K.moonDisc(X, 222, 20, 7, K.dcols('deck')); planet(X, g); }
  var OFF = {};
  function off(name) { if (!OFF[name]) { OFF[name] = document.createElement('canvas'); OFF[name].width = W; OFF[name].height = H; } var c = OFF[name], g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H); return c; }
  K.reg('orbit', { name: 'ORBIT', rarity: 'mythical', foe: 'urchin',
    idea: 'the uppercut is so big the camera cannot keep him in shot: it pulls out in hard steps (the ship at sea, the curve of the world, the whole planet in space) while he rises as a pink streak; from the planet a cut as big as the world arcs up and hits him; the camera snaps back down to the deck and he is a new star in the sky, coins rain from it',
    ideaFull: 'NEW BEAT: hit at the planet he goes into ORBIT (once round the world, behind and in front), then falls; the camera follows the meteor back down through every step, and on the deck the hero bats the burning foe into the sea: a splash on the horizon',
    port: 'easy: three pre-made wide scenes (ship at sea, world curve, planet) swapped; the previous frame shrinks into the ship spot for 2-3 frames (one image label scaled); streak, arc, orbit ring as sprites',
    weak: 'for ~0.7 s the hero is a pink dot on a ship (by design: the zoom-out); the world-sized arc is a thin 3 px line at phone size' }, function (full) {
    var T = T0({ name: 'ORBIT', rarity: 'mythical', foe: 'urchin', trail: MY, noShout: 1, sword: 1 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 200, D0 = 220, UP = 280, Z2 = 390, Z3 = 520, Z4 = 640, ARC = 720, HIT = 800, BACK = full ? 1460 : 960, ORB0 = 840, ORB1 = 1220, M3 = 1240, M2 = 1340, DECK = full ? 1460 : 1000, BAT = 1590;
    cut(c, CI, 600, 'ORBIT!', function (L, age) { var an = age * 0.006; L.fillStyle = '#2A6A9A'; disc(L, 128, 62, 30, 1); L.fillStyle = '#3E8A4A'; disc(L, 118, 52, 8, 1); disc(L, 138, 70, 9, 1); var bc = K.blank('ci7', 56, 56), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 2); L.drawImage(bc, 100, 34);
      for (var i = 0; i < 48; i++) { var a = i / 48 * Math.PI * 2 + an, x = 128 + Math.cos(a) * 62, y = 62 + Math.sin(a) * 14; if (Math.sin(a) < 0 && Math.abs(x - 128) < 30) continue; L.fillStyle = i % 2 ? MY : MYL; L.fillRect(R(x), R(y), 2, 1); } var sa = an * 2.2; L.fillStyle = COL.pale; L.fillRect(R(128 + Math.cos(sa) * 62) - 1, R(62 + Math.sin(sa) * 14) - 1, 3, 3); }, { ty: 620 });
    T.pose(0, CI, function (g) { return { anim: 'crouch', tick: 3, x: HX - 3 * eo(g / CI), sx: 1.06, sy: 0.94 }; });
    c.fx.push({ type: 'glint', g0: 120, x: HX - 12, y: GY - 56, life: 90 });
    T.pose(CI, UP, function (g) { return g < D0 ? { anim: 'crouch', tick: 3, x: HX - 3 } : { anim: 'dash', tick: 0, x: lerp(HX - 3, cx - 24, eo((g - D0) / (UP - D0))), sx: 1.3, sy: 0.88, smear: 1 }; });
    T.pose(UP, DECK, function (g) { var a = g - UP; return { anim: 'flurry_a', tick: a < 40 ? 0 : a < 140 ? 1 : 2, x: cx - 24, y: GY - R(14 * Math.sin(clamp(a / 240, 0, 1) * Math.PI)) }; });
    c.fx.push({ type: 'arc', g0: UP - 10, x: cx - 6, y: GY - 40, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 150, col: MYL, edge: MY, deep: MYD });
    hit(T, UP, { kb: 0, stop: 90, star: 14, shake: 4, col: MYL, sparks: 12 });
    T.own(UP + 1, 1e9, function (X, g) { if (g < Z2) { var q = (g - UP) / (Z2 - UP), y = lerp(GY, -60, ei(q)); E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(g / 40) & 3, x: f.x, y: y, flip: true }); X.fillStyle = MYL; for (var i = 0; i < 4; i++) X.fillRect(R(f.x) - 8 + i * 4, R(y) + 2 + i * 3, 1, 18 + i * 4); } });
    /* levels: 1 deck, 2 ship at sea, 3 world curve, 4 planet; transitions shrink the previous level into the ship's spot */
    var SPOT = { 2: [128, 92], 3: [128, 83], 4: [PX - 7, PY - PR + 3] };
    function lv(g) { if (!full) { if (g < Z2 || g >= BACK) return 1; if (g >= BACK - 40) return 2; if (g >= BACK - 80) return 3; if (g < Z3) return 2; if (g < Z4) return 3; return 4; } if (g < Z2 || g >= DECK) return 1; if (g < Z3) return 2; if (g < Z4) return 3; if (g < M3) return 4; if (g < M2) return 3; return 2; }
    function streak(X, x0, y0, x1, y1) { X.fillStyle = MYD; pline(X, x0, y0, x1, y1, 3); X.fillStyle = MY; pline(X, x0, y0, x1, y1, 1); X.fillStyle = COL.pale; X.fillRect(R(x1) - 1, R(y1) - 1, 3, 3); }
    function foeDot(g) { /* where the foe is at each level */
      var L = lv(g);
      if (L === 2 && g < Z3) { var q = (g - Z2) / (Z3 - Z2); return { x: 132, y: lerp(70, -10, q), tail: 40 }; }
      if (L === 3 && g < Z4) { var q2 = (g - Z3) / (Z4 - Z3); return { x: 130, y: lerp(70, 0, q2), tail: 50 }; }
      if (L === 4 && g < HIT) { var q3 = (g - Z4) / (HIT - Z4); return { x: lerp(PX + 4, 196, eo(q3)), y: lerp(PY - PR - 4, 34, eo(q3)), tail: 24 }; }
      if (full && L === 4 && g < ORB1) { var a = (g - HIT) / (ORB1 - HIT), an = -0.9 + a * Math.PI * 2.2, rr = lerp(72, PR + 6, a); return { x: PX + Math.cos(an) * rr, y: PY + Math.sin(an) * rr * 0.35 - (1 - a) * 30, behind: Math.sin(an) < 0 && a > 0.1, orbit: a, an: an }; }
      if (full && L === 4) { var q4 = (g - ORB1) / (M3 - ORB1); return { x: lerp(PX + 10, PX - 7, q4), y: lerp(PY - PR - 10, PY - PR + 3, q4), meteor: 1 }; }
      if (full && L === 3) { var q5 = (g - M3) / (M2 - M3); return { x: 129, y: lerp(-10, 82, q5), meteor: 1 }; }
      if (full && L === 2) { var q6 = (g - M2) / (DECK - M2); return { x: 130, y: lerp(-10, 86, q6), meteor: 1 }; }
      return null; }
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return; var L = lv(g); if (L === 1) return;
      var deckSnap = K.snap(X, 'orb1'); var draw = [null, null, sceneL2, sceneL3, sceneL4][L]; draw(X, g);
      /* the previous level shrinks into the spot (zoom out) or the next grows from it (zoom in) */
      var t0 = [0, 0, Z2, Z3, Z4][L], tr = clamp((g - t0) / 60, 0, 1), dir = 1; if (full && g >= ORB1) { t0 = L === 3 ? M3 : L === 2 ? M2 : ORB1; tr = 1; }
      if (tr < 1 && (!full || g < ORB1)) { var prev = L === 2 ? deckSnap : off('pv'); if (L > 2) { (L === 3 ? sceneL2 : sceneL3)(prev.getContext('2d'), g); } var s = lerp(1, 0.25, eo(tr)), sp = SPOT[L], w = R(W * s), h = R(H * s); X.drawImage(prev, R(lerp(0, sp[0] - w / 2, eo(tr))), R(lerp(0, sp[1] - h * 0.8, eo(tr))), w, h); X.fillStyle = COL.pale; X.strokeStyle = COL.pale; }
      var d = foeDot(g); if (d) { if (d.meteor) { X.fillStyle = '#FF8A2C'; pline(X, d.x + 6, d.y - 14, d.x, d.y, 3); X.fillStyle = COL.fire; pline(X, d.x + 4, d.y - 10, d.x, d.y, 1); X.fillStyle = COL.pale; X.fillRect(R(d.x) - 1, R(d.y) - 1, 3, 3); }
        else if (d.orbit !== undefined) { X.fillStyle = MY; for (var k = 0; k < 60; k++) { var a2 = -0.9 + (d.orbit * k / 60) * Math.PI * 2.2, rr2 = lerp(72, PR + 6, d.orbit * k / 60), ox2 = PX + Math.cos(a2) * rr2, oy2 = PY + Math.sin(a2) * rr2 * 0.35 - (1 - d.orbit * k / 60) * 30; if (Math.sin(a2) < 0 && Math.hypot(ox2 - PX, oy2 - PY) < PR) continue; X.fillRect(R(ox2), R(oy2), 1, 1); } if (d.behind && Math.hypot(d.x - PX, d.y - PY) < PR) planet(X, g); else { X.fillStyle = COL.pale; X.fillRect(R(d.x) - 1, R(d.y) - 1, 3, 3); } }
        else streak(X, d.x, d.y + d.tail, d.x, d.y); }
      if (L === 4 && g >= ARC && g < HIT + 80) { var u = clamp((g - ARC) / (HIT - ARC), 0, 1), a0 = Math.PI * 1.15, a1 = lerp(a0, Math.PI * 1.85, eo(u)), rA = PR + 20; for (var a3 = a0; a3 < a1; a3 += 0.02) { var xx = PX + Math.cos(a3) * rA * 1.6, yy = PY + 10 + Math.sin(a3) * rA * 1.35; X.fillStyle = MYD; X.fillRect(R(xx) - 1, R(yy) - 1, 4, 4); X.fillStyle = a1 - a3 < 0.2 ? COL.pale : MY; X.fillRect(R(xx), R(yy), 2, 2); } }
      if (L === 4 && g >= HIT && g < HIT + 140) { X.fillStyle = COL.pale; var sx = full ? PX + Math.cos(-0.9) * 72 : 196, sy2 = full ? PY + Math.sin(-0.9) * 72 * 0.35 - 30 : 34; pline(X, sx - 14, sy2, sx + 14, sy2, 1); pline(X, sx, sy2 - 14, sx, sy2 + 14, 1); X.fillStyle = MY; ring(X, sx, sy2, 3 + (g - HIT) / 8, 1, 1, 1); }
      K.hud(c, X, g, t); };
    c.stop(HIT, 170);
    if (!full) {
      /* back on the deck: the foe is a twinkle in the sky, coins rain from it */
      c.fx.push({ type: 'glint', g0: DECK + 40, x: 200, y: 22, s: 10, life: 600, col: COL.pale }); c.fx.push({ type: 'ring', g0: DECK + 40, x: 200, y: 22, r0: 2, r1: 18, th: 1, col: MYL, life: 300 });
      c.nums.push({ g0: DECK + 60, x: 170, y: 52, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 280, from: 4000, to: 9999 }); c.kills.push(HIT);
      T.coins(DECK + 120, 200, 22, 10, { gap: 32, per: 60, spread: 20 });
    } else {
      var MET = DECK, ARR = BAT;
      T.own(MET, 1e9, function (X, g) { if (g < BAT) { var q = (g - MET) / (BAT - MET), x = lerp(cx + 30, cx - 2, q), y = lerp(-20, GY - 8, ei(q)); X.fillStyle = '#FF8A2C'; for (var i = 0; i < 5; i++) pline(X, x + 6 + i * 3, y - 40 - i * 8, x, y - 30, 2); E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(g / 40) & 3, x: x, y: y, flip: true, mode: 'tint:#FF8A2C:0.3' }); }
        else if (g < BAT + 360) { var q2 = (g - BAT) / 360, x2 = lerp(cx - 2, 236, eo(q2)), y2 = lerp(GY - 20, 84, eo(q2)) - Math.sin(Math.PI * q2) * 30; E.fig(X, f.h, { anim: 'tumble', tick: Math.floor(g / 30) & 3, x: x2, y: y2, flip: true, sx: q2 > 0.5 ? 0.5 : 1, sy: q2 > 0.5 ? 0.5 : 1 }); } });
      T.pose(DECK, BAT + 400, function (g) { var a = g - BAT; return a < -90 ? { anim: 'crouch', tick: 3, x: cx - 30, sx: 1.06, sy: 0.94 } : E.swing2(g, BAT - 90, { kind: 'c', ant: 60, str: 30, lunge: 10, x: cx - 30 }); });
      c.stop(BAT, 200); c.shakes.push({ g: BAT, amp: 7, dur: 300, dir: 'xy' }); c.fx.push({ type: 'star', g0: BAT, x: cx - 2, y: GY - 26, L: 18, col: COL.fire, life: 140 }); c.fx.push({ type: 'ring', g0: BAT, x: cx - 2, y: GY - 26, r0: 4, r1: 36, th: 3, col: '#FF8A2C', col2: COL.pale, life: 300 });
      c.fx.push({ type: 'pillar', g0: BAT + 360, x: 236, base: 88, w: 8, h: 34, life: 420, seed: 3, cols: [COL.seaD, COL.sea, COL.seaL, COL.white] });
      c.nums.push({ g0: BAT, x: 150, y: 50, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 280, from: 4000, to: 9999 }); c.kills.push(BAT);
      T.coins(BAT + 380, 236, 84, 10, { gap: 32, per: 60, spread: 12 });
    }
    var ENDH = full ? BAT + 250 : DECK; T.home(ENDH + 100, 220, cx - (full ? 30 : 24)); T.pose(ENDH + 320, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - ENDH - 320) / 60)), x: HX }; });
    var keys = [100, CI + 0.5, UP, UP + 70, Z2 + 20, Z2 + 80, Z3 + 30, Z3 + 90, Z4 + 30, ARC + 40, HIT, HIT + 0.6, BACK - 60, BACK - 20, DECK + 100, DECK + 500];
    if (full) keys = [100, CI + 0.5, UP + 70, Z2 + 30, Z3 + 60, Z4 + 40, ARC + 50, HIT + 0.6, HIT + 160, ORB1 - 100, M3 + 50, M2 + 60, DECK + 60, BAT - 20, BAT + 0.6, BAT + 360, BAT + 700];
    return fin(T, ENDH + 900, keys, full ? HIT + 200 : ARC + 60);
  });

  /* ================================================================ 8. LAST REEL (the game is a film; the hero burns a hole in it) */
  var SEP = '#8A6A40';
  function sprockets(X, dy, w) { X.fillStyle = COL.blk; X.fillRect(0, 0, w, H); X.fillRect(W - w, 0, w, H); X.fillStyle = '#E8DCC0'; for (var y = -12; y < H + 12; y += 12) { var yy = R(((y + dy) % 12 + 12) % 12 + y - (y % 12)); X.fillRect(R(w / 2) - 3, yy, 6, 6); X.fillRect(W - R(w / 2) - 3, yy, 6, 6); } }
  function burn(X, x, y, r, seed) { if (r < 1) return; var rr = rng(seed), pts = []; for (var i = 0; i < 18; i++) pts.push(r * (0.75 + rr() * 0.4));
    function rad(a) { var k = (a / (Math.PI * 2)) * 18, i0 = Math.floor(k) % 18, i1 = (i0 + 1) % 18, f2 = k - Math.floor(k); return lerp(pts[i0], pts[i1], f2); }
    [[7, '#3A2010'], [4, '#FF8A2C'], [2, '#FFD23C'], [0, COL.blk]].forEach(function (L) { X.fillStyle = L[1]; for (var yy = -R(r + 8); yy <= R(r + 8); yy++) { var xs = null, xe = null; for (var xx = -R(r + 8); xx <= R(r + 8); xx++) { var a = Math.atan2(yy, xx); if (a < 0) a += Math.PI * 2; if (Math.hypot(xx, yy) <= rad(a) + L[0]) { if (xs === null) xs = xx; xe = xx; } } if (xs !== null) X.fillRect(R(x) + xs, R(y) + yy, xe - xs + 1, 1); } }); }
  K.reg('reel', { name: 'LAST REEL', rarity: 'mythical', foe: 'recruit',
    idea: 'the game turns into an old film: sprocket holes slide in at the edges, the world freezes in sepia and jitters in the gate, scratches flicker; only the hero is still in colour and still moving; he walks up and punches the frozen frame and the FILM BURNS through around the foe; the reel advances and the next frame comes up clean',
    ideaFull: 'NEW BEAT: before the burn the projector runs wild: frames rush past vertically, the foe in a different pose in each, and the hero lands a hit on four of them as they flick by',
    port: 'easy-medium: a sepia copy of each background (pre-made), the foe and HUD as tinted copies, sprocket strips as two tiled images, burn hole as an 8-frame sprite sheet, the frame advance = the frame image moved up with a black bar',
    weak: 'the sepia is a tint over figures (not hand-painted); scratches are single 1 px lines' }, function (full) {
    var T = T0({ name: 'LAST REEL', rarity: 'mythical', foe: 'recruit', trail: '#FFD23C', noShout: 1, dx: 6 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 200, FRZ = 220, WALK = 300, RUN0 = full ? 460 : 0, RUN1 = full ? 900 : 0, PUNCH = full ? 980 : 560, ADV = PUNCH + 320, ADV1 = ADV + 200, OUT = ADV1 + 120, FLK = [540, 640, 740, 840];
    cut(c, CI, 680, 'LAST REEL!', function (L, age) { L.fillStyle = '#4A3E30'; L.fillRect(30, 8, 196, 110); sprockets(L, 0, 16); var n = 3 - Math.min(2, Math.floor(age / 190)), an = (age % 190) / 190 * Math.PI * 2; L.fillStyle = '#E8DCC0'; ring(L, 92, 62, 34, 2, 1, 1); ring(L, 92, 62, 26, 1, 1, 1); pline(L, 92, 28, 92, 96, 1); pline(L, 58, 62, 126, 62, 1);
      L.fillStyle = '#C8B48C'; for (var a = -Math.PI / 2; a < -Math.PI / 2 + an; a += 0.05) pline(L, 92, 62, 92 + Math.cos(a) * 25, 62 + Math.sin(a) * 25, 1); K.txt(L, String(n), 82, 46, 6, COL.ink, false);
      var bc = K.blank('ci8', 84, 84), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 3); L.drawImage(bc, 132, 22); L.fillStyle = 'rgba(138,106,64,0.45)'; L.fillRect(132, 22, 84, 84); L.fillStyle = '#E8DCC0'; L.fillRect(150 + (age % 37), 8, 1, 110); }, { ty: 640 });
    function sep(g) { return g >= FRZ && g < ADV1; }
    var b0 = c.bg; c.bg = function (g, t) { return sep(g) ? 's6film' : 'deck'; };
    var tint = function (g) { return sep(g) ? 'tint:' + SEP + ':0.55' : ''; };
    T.own(FRZ, 1e9, function (X, g) { if (g >= PUNCH + 120) return; var an = 'idle', tk = 3, dx = 0, dy = 0;
      if (full && g >= RUN0 && g < RUN1) { var fi = Math.floor((g - RUN0) / 50); an = ['hit', 'hurt_air', 'walkin', 'hit', 'idle'][fi % 5]; tk = fi % 3; dx = ((fi * 7) % 9) - 4; dy = fi % 2 ? -8 : 0; }
      if (g >= PUNCH) { an = 'hit'; tk = 1; }
      E.fig(X, f.h, { anim: an, tick: tk, x: f.x + dx, y: GY + dy, flip: true, mode: tint(g) }); });
    T.charge(0, CI);
    T.pose(CI, WALK, function (g) { return { anim: 'palm', tick: 2, x: HX }; });
    var HXF = cx - 26;
    T.pose(WALK, PUNCH - 60, function (g) { var q = clamp((g - WALK) / 200, 0, 1); return q < 1 ? { anim: 'walkin', tick: Math.floor(g / 60) & 3, x: lerp(HX, HXF, q) } : (full && g >= RUN0 ? E.swing2(g, FLK.filter(function (q2) { return g >= q2 - 50; }).pop() - 50 || RUN0, { kind: ['a', 'b', 'c', 'a'][Math.max(0, FLK.filter(function (q2) { return g >= q2 - 50; }).length - 1)], ant: 30, str: 20, lunge: 4, x: HXF, trail: '#FFD23C' }) : { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HXF }); });
    T.pose(PUNCH - 60, PUNCH + 300, function (g) { var a = g - PUNCH; return { anim: 'palm', tick: a < -20 ? 2 : a < 40 ? 3 : 4, x: HXF + (a >= 0 && a < 40 ? 3 : 0), sx: a >= 0 && a < 40 ? 1.15 : 1, sy: a >= 0 && a < 40 ? 0.9 : 1 }; });
    T.home(OUT, 220, HXF); T.pose(OUT + 220, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - OUT - 220) / 60)), x: HX }; });
    if (full) FLK.forEach(function (g) { c.stop(g, 50); c.fx.push({ type: 'star', g0: g, x: f.x - 6, y: GY - 34, L: 9, col: '#FFD23C', life: 90 }); });
    c.stop(PUNCH, 220); c.shakes.push({ g: PUNCH, amp: 5, dur: 260, dir: 'xy' }); c.fx.push({ type: 'star', g0: PUNCH, x: f.x - 6, y: GY - 34, L: 14, col: '#FFD23C', life: 120 });
    var hr = c.hero;
    c.hero = function (g) { if (sep(g)) return { hide: 1, anim: 'idle', tick: 0, x: HX }; return hr(g); };
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top' || g < FRZ || g >= OUT + 200) return;
      var sIn = eo(clamp((g - FRZ) / 80, 0, 1)), sOut = g >= ADV1 ? 1 - eo(clamp((g - ADV1) / 120, 0, 1)) : 1, w = R(16 * sIn * sOut);
      var jit = sep(g) ? ((Math.floor(g / 45) % 3) - 1) : 0;
      var sn = K.snap(X, 'rl'); X.fillStyle = COL.blk; X.fillRect(0, 0, W, H);
      /* the rushing projector (full): the frame tiles vertically and races past */
      var adv = g >= ADV ? eo(clamp((g - ADV) / (ADV1 - ADV), 0, 1)) : 0, run = full && g >= RUN0 && g < RUN1 ? ((g - RUN0) * 2.88) % (H + 8) : 0, oy2 = R(-adv * (H + 8)) + jit - R(run);
      if (sep(g)) { X.save(); X.drawImage(sn, 0, oy2); X.drawImage(sn, 0, oy2 + H + 8); if (run) X.drawImage(sn, 0, oy2 - H - 8); X.fillStyle = COL.blk; X.fillRect(0, oy2 + H, W, 8); if (run) X.fillRect(0, oy2 - 8, W, 8); X.restore(); }
      else X.drawImage(sn, 0, 0);
      if (g >= ADV && g < ADV1) { /* the next (clean) frame comes up from below */ }
      /* the burn: grows from the punch, on the film (over the HUD too) */
      if (g >= PUNCH && g < ADV1) { var r = 4 + 44 * eo(clamp((g - PUNCH) / 360, 0, 1)); burn(X, f.x + 2, GY - 34 + oy2 - jit, r, 5); }
      if (sep(g)) { var rr = rng(Math.floor(g / 60)); X.fillStyle = 'rgba(232,220,192,0.7)'; for (var i = 0; i < 3; i++) X.fillRect(R(rr() * W), 0, 1, H); X.fillStyle = 'rgba(20,12,4,0.5)'; for (var j = 0; j < 6; j++) X.fillRect(R(rr() * W), R(rr() * H), 1 + R(rr() * 2), 1); }
      if (w > 0) sprockets(X, R(g * (run ? 2.88 : 0)) + R(adv * (H + 8)), w);
      if (sep(g) || g < OUT + 200) heroP(X, hr(g), {});
      if (g >= PUNCH && g < PUNCH + 360) { X.fillStyle = '#FFD23C'; var rr3 = rng(9); for (var k = 0; k < 10; k++) { var a = (g - PUNCH) / 1000, ex = f.x - 6 + (rr3() - 0.5) * 60, ey = GY - 40 - a * 60 * (0.5 + rr3()); X.fillRect(R(ex), R(ey), 1, 1); } } };
    c.nums.push({ g0: ADV1 + 20, x: f.x - 6, y: GY - 60, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 260, from: 3000, to: 9999 }); c.kills.push(PUNCH);
    T.coins(ADV1 + 60, f.x - 6, GY - 34, 9, { gap: 36, per: 60 });
    var keys = [100, CI + 0.3, CI + 0.9, FRZ + 40, WALK + 100, PUNCH - 30, PUNCH, PUNCH + 0.6, PUNCH + 150, PUNCH + 300, ADV + 100, ADV1 + 40, OUT + 300];
    if (full) keys = [100, CI + 0.6, FRZ + 40, WALK + 100, FLK[0], FLK[1] + 20, FLK[2], FLK[3] + 30, PUNCH, PUNCH + 0.6, PUNCH + 200, ADV + 100, ADV1 + 40, OUT + 300];
    return fin(T, OUT + 900, keys, full ? FLK[1] + 20 : PUNCH + 200);
  });

  /* ================================================================ 9. BIT CRUSH (the picture loses its resolution; the hero alone stays sharp) */
  var GB = ['#0F2A1A', '#2E5A2E', '#7AA04A', '#C8E08A'];
  function crush(X, sn, b, gbLevel, sweepY) { var d = sn.getContext('2d').getImageData(0, 0, W, H).data; for (var y = 0; y < H; y += b) { if (sweepY !== undefined && y + b <= sweepY) continue; for (var x = 0; x < W; x += b) { var sx = Math.min(W - 1, x + (b >> 1)), sy = Math.min(H - 1, y + (b >> 1)), o = (sy * W + sx) * 4, r = d[o], gg = d[o + 1], bb = d[o + 2];
      if (gbLevel) { var lum = (r * 0.3 + gg * 0.59 + bb * 0.11) / 255, k = Math.min(3, Math.floor(Math.min(0.999, lum * 2.4) * 4)); X.fillStyle = gbLevel === 2 ? (lum > 0.3 ? '#E8F0D8' : '#0F1A10') : GB[k]; } else X.fillStyle = 'rgb(' + r + ',' + gg + ',' + bb + ')';
      X.fillRect(x, Math.max(y, sweepY || 0), b, b - Math.max(0, (sweepY || 0) - y)); } } }
  K.reg('bits', { name: 'BIT CRUSH', rarity: 'mythical', foe: 'smuggler',
    idea: 'the hero charges and the whole picture (HUD too) LOSES RESOLUTION: 2x, 4x, 8x blocks; only he stays sharp; the foe is now six fat pixels; he smashes them and the fat pixels bounce on the deck and turn into coins; a bright scan line sweeps down and the resolution comes back',
    ideaFull: 'NEW BEAT: it crushes the colours too: four greens like an old handheld, then only black and white; his last cut is a horizontal sweep and COLOUR pours back into the world along the blade',
    port: 'medium: pre-made 2x/4x/8x downsampled copies of the background and the HUD (three images each), the foe as an 8x block sprite, blocks = 8 px square labels, scan line = one image; the colour crush = pre-made green/1-bit background copies',
    weak: 'per-pixel downsampling here is web-only (port needs the pre-made copies); the big blocks can read as a rendering glitch to a stranger for the first 200 ms' }, function (full) {
    var T = T0({ name: 'BIT CRUSH', rarity: 'mythical', foe: 'smuggler', trail: '#7AE0FF', noShout: 1, sword: 1, dx: 4 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 200, B2 = 240, B4 = 330, B8 = 420, G4 = full ? 520 : 1e9, G2 = full ? 620 : 1e9, HIT = full ? 720 : 560, SW0 = full ? 980 : 860, SW1 = SW0 + 160;
    cut(c, CI, 600, 'BIT CRUSH!', function (L, age) { var bc = K.blank('ci9', 84, 84), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 3); var b = age < 150 ? 12 : age < 300 ? 6 : age < 420 ? 3 : 1; var d = bg.getImageData(0, 0, 84, 84).data; for (var y = 0; y < 84; y += b) for (var x = 0; x < 84; x += b) { var o = (Math.min(83, y + (b >> 1)) * 84 + Math.min(83, x + (b >> 1))) * 4; if (d[o + 3] < 100) continue; L.fillStyle = 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')'; L.fillRect(86 + x, 20 + y, b, b); }
      L.fillStyle = '#7AE0FF'; for (var i = 0; i < 6; i++) L.fillRect(20 + i * 8, 100 - (age / 10 + i * 13) % 80, 6, 6); }, { ty: 640, col: '#7AE0FF' });
    function blk(g) { if (g < B2 || g >= SW1) return 1; if (g < B4) return 2; if (g < B8) return 4; return 8; }
    function gbl(g) { if (g >= G2 && g < SW1) return 2; if (g >= G4 && g < SW1) return 1; return 0; }
    T.own(HIT, 1e9, function () {});
    /* the foe's fat pixels (8 x 8 blocks of his sprite), popped at HIT */
    var BL = null; function blocks() { if (BL) return BL; BL = []; var img = E.spr(f.h, 'hit', 1, true, '', ''), d = img.getContext('2d').getImageData(0, 0, 200, 150).data, rr = rng(4); for (var by = 0; by < 150; by += 8) for (var bx = 0; bx < 200; bx += 8) { var o = ((by + 4) * 200 + bx + 4) * 4; if (d[o + 3] < 100) continue; var wx = f.x - 100 + bx, wy = GY - 130 + by; BL.push({ x: wx, y: wy, c: 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')', vx: (wx - cx) * 3 + (rr() - 0.3) * 120, vy: -160 - rr() * 200 }); } return BL; }
    T.charge(0, CI, HX, '#7AE0FF');
    T.pose(CI, HIT - 60, function (g) { return { anim: 'cast', tick: 3 + (Math.floor(g / 120) & 1) * 2, x: HX, nw: 0 }; });
    T.pose(HIT - 60, HIT + 300, function (g) { var a = g - HIT; return a < -20 ? { anim: 'dash', tick: 0, x: lerp(HX, cx - 26, eo((g - HIT + 60) / 40)), smear: 1 } : E.swing2(g, HIT - 50, { kind: 'b', ant: 30, str: 20, lunge: 8, x: cx - 26, trail: '#7AE0FF' }); });
    if (full) T.pose(SW0 - 80, SW1 + 120, function (g) { var a = g - SW0; return a < 0 ? { anim: 'crouch', tick: 3, x: cx - 26 } : { anim: 'flurry_c', tick: a < 40 ? 0 : 2, x: cx - 26 + R(10 * eo(a / 100)), smear: a < 60 ? 1 : 0 }; });
    T.home(SW1 + 140, 220, full ? cx - 16 : cx - 26); T.pose(SW1 + 360, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - SW1 - 360) / 60)), x: HX }; });
    var hr = c.hero; c.hero = function (g) { if (g >= B2 && g < SW1 + 40) return { hide: 1, anim: 'idle', tick: 0, x: HX }; return hr(g); };
    c.stop(HIT, 200); c.shakes.push({ g: HIT, amp: 6, dur: 280, dir: 'xy' });
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return; var b = blk(g), gl = gbl(g);
      if (b > 1 || gl) { var sn = K.snap(X, 'bc'); if (g < HIT) { var sg = sn.getContext('2d'); E.fig(sg, f.h, { anim: 'idle', tick: Math.floor(g / 100) % 8, x: f.x, y: GY, flip: true }); }
        var sweep = full ? undefined : (g >= SW0 ? R(H * eo((g - SW0) / (SW1 - SW0))) : undefined); if (g >= SW0 && !full) { X.drawImage(sn, 0, 0); }
        if (full && g >= SW0) { var bx2 = R(W * eo((g - SW0) / (SW1 - SW0))); crush(X, sn, b, gl); X.drawImage(sn, 0, 0, bx2, H, 0, 0, bx2, H); X.fillStyle = '#FFFFFF'; X.fillRect(bx2, 0, 2, H); X.fillStyle = '#7AE0FF'; X.fillRect(bx2 + 2, 0, 1, H); }
        else crush(X, sn, b, gl, sweep);
        if (sweep !== undefined && g >= SW0) { X.fillStyle = '#FFFFFF'; X.fillRect(0, sweep, W, 1); X.fillStyle = '#7AE0FF'; X.fillRect(0, sweep + 1, W, 1); } }
      if (g >= HIT && g < HIT + 900) { var a = (g - HIT) / 1000, toCoin = a > 0.45; blocks().forEach(function (q, i) { var x = q.x + q.vx * a, y = q.y + q.vy * a + 900 * a * a; if (y > GY - 8) y = GY - 8 - Math.abs(Math.sin(a * 9 + i)) * 10 * Math.max(0, 1 - a * 1.5); if (toCoin) { var u = clamp((a - 0.45) / 0.4, 0, 1); x = lerp(x, W - 11, ei(u)); y = lerp(y, 9, ei(u)); if (u >= 1) return; X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 6, 6); X.fillStyle = COL.gold; X.fillRect(R(x), R(y), 4, 4); X.fillStyle = COL.pale; X.fillRect(R(x), R(y), 1, 1); return; }
        X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 10, 10); X.fillStyle = gl === 2 ? '#E8F0D8' : gl ? GB[2] : q.c; X.fillRect(R(x), R(y), 8, 8); }); }
      var p = hr(g); if (g >= B2 && g < SW1 + 40) heroP(X, p); };
    c.nums.push({ g0: HIT + 20, x: f.x - 6, y: GY - 66, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 280, from: 3000, to: 9999 }); c.kills.push(HIT);
    var base = 1240, nb = 30; c.hcount = function (g) { var k = clamp(Math.floor((g - HIT - 450) / 400 * nb), 0, nb); return { n: base + k * 20, bump: k > 0 && k < nb && (Math.floor(g / 40) & 1) }; };
    var keys = [100, CI + 0.2, CI + 0.5, B2 + 40, B4 + 40, B8 + 60, HIT - 20, HIT, HIT + 0.6, HIT + 200, HIT + 500, SW0 + 60, SW0 + 120, SW1 + 300];
    if (full) keys = [100, CI + 0.5, B4 + 40, B8 + 60, G4 + 50, G2 + 50, HIT, HIT + 0.6, HIT + 200, HIT + 500, SW0 + 60, SW0 + 120, SW1 + 300];
    return fin(T, SW1 + 900, keys, full ? G4 + 50 : HIT + 160);
  });
})();
