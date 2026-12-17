/* P1 NUMBERS: the items. Each item is one idea for damage pop-ups, played on the live fight of kit.js.
   item = { id, name, kind (safe / wild), idea, cost, params(n) -> sim knobs, on(ev, A) -> spawns pops, step/under/over/hud/bar (optional painters) }
   Events: hit {f, dmg, crit, card, el, kill, over, fin, multi:{i,n,id}, x, y}, kill {f, streak, pay, fin, over}, card {el, fin}, hurt / block {dmg, blocked, big},
   heal {v, big, word}, miss, dodge, parry, wind {f}, wave {wave}. Anything an item does not handle goes to A.base.on (the plain set). */
(function () {
  'use strict';
  var L = [];
  function add(o) { L.push(o); }
  function base(ev, A) { A.base.on(ev, A); }
  var C = window.DJ.COL;
  /* char by char text, each char with its own offset / colour: fn(i) -> {dx, dy, col, sh} */
  function chars(A, X, str, cx, y, s, col, sh, fn, o) { str = String(str).toUpperCase(); var w = A.width(str, s), x0 = cx - w / 2 + 1.5 * s;
    for (var i = 0; i < str.length; i++) { var q = fn ? fn(i, str.length) || {} : {}; A.txt(X, str[i], x0 + i * 4 * s + (q.dx || 0), y + (q.dy || 0), s, q.col || col, q.sh === undefined ? sh : q.sh, o); } }
  function plate(X, cx, y, w, h, col, edge) { var R = Math.round; X.fillStyle = C.ink; X.fillRect(R(cx - w / 2) - 1, R(y) - 1, R(w) + 2, R(h) + 2); X.fillStyle = col; X.fillRect(R(cx - w / 2), R(y), R(w), R(h)); if (edge) { X.fillStyle = edge; X.fillRect(R(cx - w / 2), R(y), R(w), 1); } }
  function coinFly(A, x, y, n, pay) {   // coins that fly to the counter (top right); the counter only counts them when they land
    for (var i = 0; i < n; i++) (function (i) { var sx = x + A.jit(6), sy = y + A.jit(4), mx = sx + A.jit(20), my = sy - 20 - A.rnd() * 20;
      A.pop({ x: sx, y: sy, life: 650, delay: i * 30, z: 5, draw: function (X, p, a) { var u = A.clamp(a / 600, 0, 1), k = A.ei(u), px = A.lerp(A.lerp(sx, mx, u), A.lerp(mx, 222, u), u), py = A.lerp(A.lerp(sy, my, u), A.lerp(my, 7, u), u);
        X.fillStyle = C.ink; X.fillRect(Math.round(px) - 2, Math.round(py) - 2, 5, 5); X.fillStyle = C.gold; X.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); X.fillStyle = C.pale; X.fillRect(Math.round(px) - 1, Math.round(py) - 1, 1, 1); } }); })(i); }

  /* ================================================================ 1. APL PLAIN (the yardstick: the other game's numbers) */
  add({ id: 'plain', name: 'PLAIN LIKE THEM', kind: 'safe', idea: 'the yardstick: every number the same small size, white or yellow, drawn where it lands, overlapping (owner-shot 02)', cost: 'nothing: one text pool',
    on: function (ev, A) { if (ev.k === 'hit') A.pop({ x: ev.x + A.jit(6), y: ev.y - 4 + A.jit(3), life: 500, v: A.fmt(ev.dmg) + (ev.crit ? '!' : ''), s: 1, col: ev.crit || ev.card ? '#FFE070' : C.pale, sh: null, draw: A.styles.rise });
      else if (ev.k === 'hurt') A.pop({ x: ev.x + A.jit(4), y: ev.y - 4, life: 500, v: String(ev.dmg), s: 1, col: '#FF8070', sh: null, draw: A.styles.rise }); else base(ev, A); } });

  /* ================================================================ 2. SIZE LADDER (the brainstorm's rule, done straight) */
  add({ id: 'ladder', name: 'SIZE LADDER', kind: 'safe', idea: 'size = importance: basic small white, crit bigger gold with a snap, card big in the skill colour on a plate, finisher huge gold, the captain\'s losses red on his left', cost: 'low: 5 text styles, one scale step',
    params: function (n) { return { elements: ['fire', 'ice', 'bolt'], tiers: n > 3 ? null : ['reg', 'eli'], waitFinish: 3000 }; },
    on: function (ev, A) {
      if (ev.k !== 'hit') return base(ev, A);
      var e = A.ELC[ev.el] || A.ELC.steel, s, col, sh, pl = null, life = 560;
      if (ev.fin) { s = 4; col = C.gold; sh = C.orange; life = 1100; } else if (ev.card) { s = 3; col = e.col; sh = e.shade; pl = e.dk; life = 850; } else if (ev.crit) { s = 2; col = C.gold; sh = C.orange; life = 700; } else { s = 1; col = C.pale; sh = '#C8C0B0'; }
      var v = A.fmt(ev.dmg) + (ev.crit ? '!' : '');
      if (ev.card && ev.group && ev.group.n > 1) {   // AOE: small per-foe numbers + ONE big total over the group
        A.pop({ x: ev.x + A.jit(3), y: ev.y - 6, life: 600, v: v, s: 1, col: col, sh: sh, draw: A.styles.rise });
        var g = A.slot(ev.group.id, function () { return { x: Math.max(40, Math.min(216, ev.group.x)), y: 22, life: 1000, tot: 0, z: 4, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var ss = a < 60 ? 4 : 3, y = p.y - 3 * A.eo(a / 800); plate(X, p.x, y - 3, A.width(A.fmt(p.tot), ss) + 6, 5 * ss + 6, e.dk); A.txt(X, A.fmt(p.tot), p.x, y, ss, e.col, e.shade, { top: C.pale }); A.txt(X, 'X' + ev.group.n, p.x + A.width(A.fmt(p.tot), 3) / 2 + 10, y + 10, 1, C.pale, null); } }; });
        g.tot += ev.dmg; return; }
      A.pop({ x: ev.fin ? 128 : ev.x + A.jit(4), y: ev.fin ? 30 : ev.y - 6 - s * 3, life: life, v: v, s: s, col: col, sh: sh, z: s, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var ss = a < 60 && p.s > 1 ? p.s + 1 : p.s, y = A.rise(p, a, p.s > 2 ? 4 : 10) - (ss - p.s) * 3;
        if (pl) plate(X, p.x, y - 3, A.width(p.v, ss) + 6, 5 * ss + 6, pl);
        A.txt(X, p.v, p.x, y, ss, p.col, p.sh, { top: p.s >= 3 ? C.pale : null }); if (ev.fin && a < 900) A.txt(X, 'FINISH', p.x, y - 10, 1, C.pale, C.gold); } }); } });

  /* ================================================================ 3. CRIT SNAP */
  add({ id: 'crit', name: 'CRIT SNAP', kind: 'safe', idea: 'crits must jump out: non-crits go quiet grey; a crit punches in at 4x, snaps to 3x, digits jolt, a star burst behind, CRIT on top, 1 px shake', cost: 'low: 2 scales + a star sprite',
    params: function () { return { crit: 0.35 }; },
    on: function (ev, A) {
      if (ev.k !== 'hit' || ev.card) return base(ev, A);
      if (!ev.crit) return A.pop({ x: ev.x + A.jit(5), y: ev.y - 4, life: 420, v: A.fmt(ev.dmg), s: 1, col: '#A8A0B8', sh: '#6A6478', draw: A.styles.rise });
      A.shake(1, 120);
      A.pop({ x: ev.x + 4, y: ev.y - 16, life: 760, v: A.fmt(ev.dmg), z: 3, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var s = a < 50 ? 4 : 3, y = p.y - 4 * A.eo(a / 500);
        if (a < 260) window.DJ.FXT.star(X, { x: p.x, y: y + 7, L: a < 60 ? 20 : 14, col: C.orange, life: 260 }, a, a / 260);
        chars(A, X, p.v, p.x, y, s, C.gold, C.orange, function (i) { return { dy: a < 180 ? ((i + Math.floor(a / 45)) & 1 ? -1 : 1) : 0 }; }, { top: C.pale });
        A.txt(X, 'CRIT', p.x, y - 9, 1, '#FF8A2C', null); } }); } });

  /* ================================================================ 4. CARD SLAM */
  add({ id: 'card', name: 'CARD SLAM', kind: 'safe', idea: 'a card\'s number falls from above onto the foe in 120 ms, bounces on a plate in the skill colour, dust puffs, the skill word over it', cost: 'low: plate sprite per element',
    params: function () { return { cardEvery: 2200, elements: ['fire', 'water', 'bolt', 'ice'] }; },
    on: function (ev, A) {
      if (ev.k !== 'hit' || !ev.card) return base(ev, A);
      var e = A.ELC[ev.el], v = A.fmt(ev.dmg), y0 = ev.y - 30;
      if (ev.group && ev.group.n > 1) { A.pop({ x: ev.x + A.jit(3), y: ev.y - 6, life: 600, v: v, s: 1, col: e.col, sh: e.shade, draw: A.styles.rise });
        var gp = A.slot(ev.group.id, function () { var gx = Math.max(44, Math.min(212, ev.group.x)); A.later(function () { A.fx({ type: 'puff', x: gx, y: 44, n: 10, r: 18, life: 300, cols: [e.shade, e.dk] }); }, 120);
          return { x: gx, y: 30, life: 1000, tot: 0, z: 4, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var vv = A.fmt(p.tot), y = a < 120 ? p.y - 40 * (1 - A.ei(a / 120)) : a < 220 ? p.y - 4 * Math.sin(Math.PI * (a - 120) / 100) : p.y - 3 * A.eo((a - 220) / 700);
            plate(X, p.x, y - 4, A.width(vv, 3) + 10, 23, e.dk, e.shade); A.txt(X, vv, p.x, y, 3, e.col, e.shade, { top: C.pale }); if (a > 120) A.txt(X, e.word + ' X' + ev.group.n, p.x, y - 11, 1, e.col, null); } }; });
        gp.tot += ev.dmg; return; }
      A.later(function () { A.fx({ type: 'puff', x: ev.x, y: y0 + 16, n: 8, r: 14, life: 300, cols: [e.shade, e.dk] }); }, 120);
      A.pop({ x: ev.x, y: y0, life: 1000, v: v, z: 4, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var y = a < 120 ? p.y - 40 * (1 - A.ei(a / 120)) : a < 220 ? p.y - 4 * Math.sin(Math.PI * (a - 120) / 100) : p.y - 3 * A.eo((a - 220) / 700);
        var w = A.width(v, 3) + 10; plate(X, p.x, y - 4, w, 23, e.dk, e.shade); A.txt(X, v, p.x, y, 3, e.col, e.shade, { top: C.pale });
        if (a > 120) A.txt(X, e.word, p.x, y - 11, 1, e.col, null); } }); } });

  /* ================================================================ 5. FINISH GOLD */
  add({ id: 'finish', name: 'FINISH GOLD', kind: 'safe', idea: 'low foes wear a blinking FINISH tag; the card that ends them prints a huge gold number up high, it holds, then flies into the coin counter and pays', cost: 'medium: tag + big gold number + coin flight',
    params: function (n) { return { tiers: n > 3 ? ['reg', 'reg', 'fod', 'eli'] : ['eli', 'reg'], cardEvery: 2600, crit: 0.15, waitFinish: 5000 }; },
    over: function (X, S, A) { S.foes.forEach(function (f) { if (f.dead || f.tier === 'fod' || f.state === 'walk' || f.hp / f.max >= 0.25) return; if (Math.floor(S.t / 200) & 1) return; A.txt(X, 'FINISH', f.x - 4, A.headY(f) - 14, 1, C.gold, C.orange); }); },
    on: function (ev, A) {
      if (ev.k === 'kill' && ev.fin) { coinFly(A, ev.x, ev.y, 8); return; }
      if (ev.k !== 'hit' || !ev.fin) return base(ev, A);
      var v = A.fmt(ev.dmg); A.shake(3, 300); A.fx({ type: 'ring', x: ev.x, y: ev.y, r0: 6, r1: 40, th: 4, life: 320, col: C.gold });
      A.pop({ x: ev.x, y: ev.y - 20, life: 1500, v: v, z: 6, draw: function (X, p, a) { var tx = Math.min(200, Math.max(56, p.x)), ty = 26, s = 4, x, y;
        if (a < 90) { s = 5; x = tx; y = ty - 4; } else if (a < 1050) { x = tx; y = ty - 2 * A.eo((a - 90) / 900); } else { var u = A.ei((a - 1050) / 450); x = A.lerp(tx, 226, u); y = A.lerp(ty - 2, 6, u); s = u < 0.4 ? 3 : u < 0.75 ? 2 : 1; }
        A.txt(X, v, x, y, s, C.gold, C.orange, { top: C.pale, ow: s > 2 ? 2 : 1 }); if (a > 90 && a < 1050) A.txt(X, 'FINISH!', x, y - 9, 1, C.pale, C.gold); } }); } });

  /* ================================================================ 6. OVERKILL SPLIT */
  add({ id: 'overkill', name: 'OVERKILL SPLIT', kind: 'wild', idea: 'the kill number cracks: the part that killed stays white, the wasted part breaks off violet (+340 OVER), drops, and turns into bonus coins', cost: 'medium: two-part number, coin flight',
    params: function (n) { return { tiers: ['fod', 'fod', 'reg'], cardEvery: 1700, aoe: true }; },
    on: function (ev, A) {
      if (ev.k !== 'hit' || !ev.kill || ev.over < 20) return base(ev, A);
      var a1 = A.fmt(ev.before), a2 = '+' + A.fmt(ev.over), s = ev.card ? 2 : 1, x0 = ev.x, y0 = ev.y - 10;
      A.later(function () { coinFly(A, x0 + 10, y0 + 18, Math.min(6, 1 + Math.floor(ev.over / 120))); A.S().coins += Math.ceil(ev.over / 60); }, 700);
      A.pop({ x: x0, y: y0, life: 900, z: 3, draw: function (X, p, a) { var w1 = A.width(a1, s), y = p.y - 4 * A.eo(a / 500);
        A.txt(X, a1, p.x - 2, y, s, C.pale, '#C8C0B0');
        var u = a < 200 ? 0 : (a - 200) / 500, dx = 3 + 10 * A.eo(u), dy = u * u * 26;
        if (a < 200) { A.txt(X, a2, p.x + w1 / 2 + 2 + A.width(a2, 1) / 2, y + (s - 1) * 2, 1, '#C9A0FF', C.vio); }
        else if (a < 700) { X.fillStyle = C.pale; if (a < 260) X.fillRect(Math.round(p.x + w1 / 2), Math.round(y - 1), 1, 5 * s + 2); A.txt(X, a2, p.x + w1 / 2 + 2 + dx + A.width(a2, 1) / 2, y + dy, 1, '#C9A0FF', C.vio); A.txt(X, 'OVER', p.x + w1 / 2 + dx + 8, y + dy - 7, 1, '#C9A0FF', null); } } }); } });

  /* ================================================================ 7. COUNT-UP (multi-hit as ONE number) */
  add({ id: 'counter', name: 'COUNT-UP', kind: 'safe', idea: 'a flurry of 8-12 hits is ONE number that counts up and bumps on each hit, a small x9 tag beside it; the last hit locks it with a flash', cost: 'low: one number per target, re-rendered per hit',
    params: function (n) { return { flurry: function (r) { return 8 + Math.floor(r() * 5); }, flurryDmg: [14, 26], cleave: 1, aoe: n > 3 }; },
    on: function (ev, A) {
      if (ev.k !== 'hit' || !ev.multi) return base(ev, A);
      var S = A.S(), p = A.slot(ev.multi.id, function () { return { x: ev.x, y: ev.y - 18, life: 900, tot: 0, n: 0, crit: false, z: 3, draw: function (X, p, a) { var now = A.S().t, sb = now - p.bump < 60 ? 3 : 2, done = p.done && now - p.doneT, y = p.y - (p.done ? 6 * A.eo(done / 500) : 0);
        if (p.done && done > 450 && (Math.floor(done / 45) & 1)) return; var col = p.done && done < 90 ? C.pale : p.crit ? C.gold : '#FFE8B0';
        A.txt(X, A.fmt(p.tot), p.x, y, sb, col, C.orange, { top: C.pale }); A.txt(X, 'X' + p.n, p.x + A.width(A.fmt(p.tot), 2) / 2 + 9, y + 4, 1, C.cyanL, null); } }; });
      p.tot += ev.dmg; p.n++; p.bump = S.t; p.crit = p.crit || ev.crit; p.life = (S.t - p.t0) + 900; if (ev.multi.i === ev.multi.n - 1 || ev.kill) { p.done = true; p.doneT = S.t; p.life = (S.t - p.t0) + 600; } } });

  /* ================================================================ 8. STACK COLUMN */
  add({ id: 'column', name: 'STACK COLUMN', kind: 'wild', idea: 'each hit of a flurry stacks as a new row above the last (a tower of hits); when it ends the tower falls together into one gold total', cost: 'medium: up to 7 rows per target',
    params: function (n) { return { flurry: function (r) { return 5 + Math.floor(r() * 3); }, flurryDmg: [20, 40], crit: 0.2, aoe: n > 3, speed: 600 }; },
    on: function (ev, A) {
      if (ev.k !== 'hit' || !ev.multi) return base(ev, A);
      var S = A.S(), p = A.slot(ev.multi.id, function () { return { x: ev.x, y: ev.y - 10, life: 1500, rows: [], z: 3, draw: function (X, p, a) { var now = A.S().t, c = p.done ? now - p.doneT : -1;
        if (c < 0 || c < 250) p.rows.forEach(function (r, i) { var age = now - r.t; A.txt(X, A.fmt(r.v), p.x + (i & 1 ? 2 : -2), p.y - i * 7 - (age < 50 ? 2 : 0), 1, r.c ? C.gold : C.pale, r.c ? C.orange : '#C8C0B0'); });
        else if (c < 420) { var u = A.ei((c - 250) / 170); p.rows.forEach(function (r, i) { A.txt(X, A.fmt(r.v), p.x, A.lerp(p.y - i * 7, p.y - 6, u), 1, C.pale, null); }); }
        else { if (c > 1000 && (Math.floor(c / 45) & 1)) return; var s = c < 480 ? 3 : 2; A.txt(X, A.fmt(p.tot), p.x, p.y - 8 - 4 * A.eo((c - 420) / 600), s, C.gold, C.orange, { top: C.pale }); } } }; });
      p.rows.push({ v: ev.dmg, c: ev.crit, t: S.t }); p.tot = (p.tot || 0) + ev.dmg; p.life = (S.t - p.t0) + 1500; if (ev.multi.i === ev.multi.n - 1 || ev.kill) { p.done = true; p.doneT = S.t; p.life = (S.t - p.t0) + 1150; } } });

  /* ================================================================ 9. CAPTAIN HURT */
  add({ id: 'hurt', name: 'CAPTAIN HURT', kind: 'safe', idea: 'his losses FALL (gravity) on his left, red, sized by the bite; small chip damage merges into one number; a big blow reddens the screen edge and leaves a white chunk on his bar', cost: 'low: red text, edge strips',
    params: function (n) { return { attackers: 5, foeDmgK: 1.4, tiers: n > 3 ? null : ['reg', 'eli'] }; },
    over: function (X, S, A) { var h = S.hero; if (S.t - h.hurtT < 220 && h.lastBig) { X.fillStyle = '#E8402C'; var k = S.t - h.hurtT < 110 ? 3 : 1; X.fillRect(0, 0, 256, k); X.fillRect(0, 144 - k, 256, k); X.fillRect(0, 0, k, 144); X.fillRect(256 - k, 0, k, 144); } },
    on: function (ev, A) {
      if (ev.k !== 'hurt' && ev.k !== 'block') return base(ev, A);
      var S = A.S(), big = ev.dmg >= 50; S.hero.lastBig = big;
      if (!big) { var p = A.slot('chip', function () { return { x: ev.x - 16, y: ev.y - 6, life: 700, tot: 0, z: 2, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var now = A.S().t; A.txt(X, '-' + p.tot, p.x, p.y + (now - p.bump < 60 ? -1 : 0) + 8 * A.ei(a / 700), now - p.bump < 60 ? 2 : 1 + (p.tot >= 30 ? 1 : 0), '#FF6A50', C.redD); } }; });
        p.tot += ev.dmg; p.bump = S.t; p.life = (S.t - p.t0) + 650; return; }
      var s = ev.dmg >= 200 ? 3 : 2, vx = -30 - A.rnd() * 20;
      A.pop({ x: ev.x - 14, y: ev.y - 10, life: 900, v: '-' + ev.dmg, z: 4, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var t = a / 1000, y = p.y - 40 * t + 160 * t * t; A.txt(X, p.v, p.x + vx * t, Math.min(y, 118), s, '#FF4A3A', C.redD, { top: '#FFB0A0' }); } }); } });

  /* ================================================================ 10. HEAL GREEN */
  add({ id: 'heal', name: 'HEAL THREADS', kind: 'safe', idea: 'every lifesteal sends a green spark from the foe to him (the cause travels); sparks pile into one rising green total by his bar; SECOND WIND is a big green word', cost: 'low: spark pool + one number',
    params: function () { return { lifesteal: 0.15, foeDmgK: 1.5, attackers: 4 }; },
    on: function (ev, A) {
      if (ev.k !== 'heal') return base(ev, A);
      if (ev.big) { A.pop({ x: 70, y: 40, life: 1200, z: 6, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var s = a < 70 ? 3 : 2; A.txt(X, ev.word, p.x, p.y - 4 * A.eo(a / 900), s, C.grnL, C.grn, { top: C.pale }); A.txt(X, '+' + ev.v, p.x, p.y + 13 - 4 * A.eo(a / 900), 2, C.grnL, C.grn); } }); return; }
      var S = A.S(), f = ev.from, sx = f ? f.x - 4 : 100, sy = f ? A.headY(f) + 14 : 90;
      A.pop({ x: sx, y: sy, life: 300, z: 2, draw: function (X, p, a) { var u = A.ei(a / 300), x = A.lerp(sx, A.HX + 4, u), y = A.lerp(sy, 96, u) - 10 * Math.sin(Math.PI * u); X.fillStyle = C.grnD; X.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 3); X.fillStyle = C.grnL; X.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 1); X.fillRect(Math.round(x), Math.round(y) - 2, 1, 3); } });
      A.later(function () { var p = A.slot('heal', function () { return { x: A.HX - 18, y: A.GY - 62, life: 900, tot: 0, z: 2, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var now = A.S().t; A.txt(X, '+' + p.tot, p.x, p.y - 4 * A.eo(a / 900) - (now - p.bump < 50 ? 1 : 0), now - p.bump < 50 ? 2 : 1 + (p.tot >= 40 ? 1 : 0), C.grnL, C.grn); } }; });
        p.tot += ev.v; p.bump = A.S().t; p.life = (A.S().t - p.t0) + 800; }, 300); } });

  /* ================================================================ 11. WORDS (miss, dodge, block, parry) */
  function shield(X, x, y) { X.fillStyle = C.ink; X.fillRect(x - 4, y - 1, 9, 9); X.fillStyle = '#9AA6B8'; X.fillRect(x - 3, y, 7, 5); X.fillRect(x - 2, y + 5, 5, 1); X.fillRect(x - 1, y + 6, 3, 1); X.fillStyle = '#D8E0EA'; X.fillRect(x - 3, y, 7, 1); X.fillRect(x, y, 1, 6); }
  add({ id: 'words', name: 'MISS DODGE BLOCK', kind: 'safe', idea: 'each defence has its own word AND its own motion, readable in 0.3 s: MISS droops grey, DODGE streaks left with speed lines, BLOCK clangs with a shield and 60>30, PARRY flashes gold', cost: 'low: 4 word sprites + shield icon',
    params: function (n) { return { dodge: 0.22, block: 0.22, parry: 0.06, miss: 0.18, attackers: 4, tiers: n > 3 ? null : ['reg', 'eli'] }; },
    on: function (ev, A) {
      if (ev.k === 'miss') return A.pop({ x: ev.x + 4, y: ev.y - 8, life: 520, z: 3, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; A.txt(X, 'MISS', p.x + 8 * A.eo(a / 400), p.y + 6 * A.ei(a / 520), 2, '#B8B0C8', '#6A6478'); } });
      if (ev.k === 'dodge') return A.pop({ x: ev.x - 6, y: ev.y - 14, life: 520, z: 3, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var x = p.x - 14 * A.eo(a / 250); X.fillStyle = C.cyanL; for (var i = 0; i < 3; i++) X.fillRect(Math.round(x + 22), p.y + 2 + i * 4, 8 + i * 3 - Math.round(a / 60), 1); A.txt(X, 'DODGE', x, p.y, 2, C.cyanL, C.cyan); } });
      if (ev.k === 'parry') { A.shake(2, 160); return A.pop({ x: ev.x + 14, y: ev.y - 18, life: 650, z: 4, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; if (a < 120) window.DJ.FXT.star(X, { x: p.x, y: p.y + 7, L: 16, col: C.gold, life: 120 }, a, a / 120); A.txt(X, 'PARRY', p.x, p.y - 3 * A.eo(a / 500), a < 60 ? 3 : 2, C.gold, C.orange, { top: C.pale }); } }); }
      if (ev.k === 'block') return A.pop({ x: ev.x - 4, y: ev.y - 14, life: 640, z: 3, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var dy = a < 80 ? -2 : 0, x = p.x + (a < 100 ? ((Math.floor(a / 33) & 1) ? 1 : -1) : 0);
        shield(X, x - 22, p.y + dy); A.txt(X, 'BLOCK', x + 2, p.y + dy, 2, '#D8E0EA', '#9AA6B8'); var s1 = String(ev.blocked), s2 = String(ev.dmg), w1 = A.width(s1, 1);
        A.txt(X, s1, x - 6, p.y + 13, 1, '#9AA6B8', null); X.fillStyle = C.red; X.fillRect(Math.round(x - 6 - w1 / 2) - 1, p.y + 15, w1 + 2, 1); A.txt(X, '>', x + 1, p.y + 13, 1, C.pale, null); A.txt(X, s2, x + 9, p.y + 13, 1, '#FF6A50', null); } });
      base(ev, A); } });

  /* ================================================================ 12. ELEMENT INKS */
  function elIcon(X, el, x, y) { var P = { fire: ['010', '111', '111', '010'], ice: ['101', '010', '101', '010'], bolt: ['011', '110', '011', '110'], poison: ['010', '111', '111', '010'], water: ['010', '010', '111', '111'] }[el] || ['111', '111', '111', '111'];
    var e = window.P1K.ELC[el] || window.P1K.ELC.steel; X.fillStyle = C.ink; X.fillRect(x - 1, y - 1, 8, 10); for (var r = 0; r < 4; r++) for (var q = 0; q < 3; q++) if (P[r][q] === '1') { X.fillStyle = r < 2 ? e.col : e.shade; X.fillRect(x + q * 2, y + r * 2, 2, 2); } }
  add({ id: 'element', name: 'ELEMENT INKS', kind: 'wild', idea: 'the number IS the element: fire flickers and sheds embers, ice wears frost and shatters, bolt jitters, venom drips and ticks, tide rolls like a wave; an element icon leads', cost: 'medium: 5 number painters (frame swaps, no blends)',
    params: function () { return { cardEvery: 1500, elements: ['fire', 'ice', 'bolt', 'poison', 'water'] }; },
    on: function (ev, A) {
      if (ev.k === 'hit' && ev.el === 'poison' && !ev.card) return A.pop({ x: ev.x + A.jit(4), y: ev.y - 2, life: 500, v: String(ev.dmg), s: 1, col: C.grnL, sh: C.grn, draw: A.styles.rise });
      if (ev.k !== 'hit' || !ev.card) return base(ev, A);
      var el = ev.el, e = A.ELC[el], v = A.fmt(ev.dmg), f = ev.f;
      if (el === 'poison') for (var k = 1; k <= 3; k++) A.later(function () { if (!f.dead) A.damage(f, 30, { el: 'poison', kb: 0 }); }, k * 380);
      A.pop({ x: ev.x, y: ev.y - 20, life: 950, z: 4, draw: function (X, p, a) { var y = p.y - 3 * A.eo(a / 700), s = a < 60 ? 3 : 2, w = A.width(v, s), fr = Math.floor(a / 60), i;
        if (el === 'ice' && a > 700) { var u = (a - 700) / 250; X.fillStyle = e.col; for (i = 0; i < 10; i++) X.fillRect(Math.round(p.x - w / 2 + i * w / 10), Math.round(y + 4 + u * u * 30 + (i % 3) * 3), 2, 2); return; }
        if (a > 820 && (fr & 1)) return;
        if (el === 'fire') { chars(A, X, v, p.x, y, s, fr & 1 ? '#FFD23C' : e.col, fr & 2 ? C.red : C.orange, function (i) { return { dy: ((i + fr) % 3 === 0) ? -1 : 0 }; }); X.fillStyle = C.fire; for (i = 0; i < 4; i++) { var ex = p.x - w / 2 + ((i * 37 + fr * 5) % Math.max(1, w)), ey = y - 2 - ((a / 8 + i * 9) % 14); X.fillRect(Math.round(ex), Math.round(ey), 1, 1); } }
        else if (el === 'ice') { A.txt(X, v, p.x, y, s, e.col, e.shade, { top: '#FFFFFF' }); X.fillStyle = '#FFFFFF'; for (i = 0; i < w; i += 3) X.fillRect(Math.round(p.x - w / 2 + i), Math.round(y - 2), 2, 1); }
        else if (el === 'bolt') { var jx = a < 400 ? ((fr * 7) % 3) - 1 : 0; A.txt(X, v, p.x + jx, y, s, fr & 1 ? '#FFFFFF' : e.col, e.shade); if (a < 400) { X.fillStyle = e.col; window.DJ.pline(X, p.x - w / 2 - 4, y + 2, p.x - w / 2 - 1, y + 6, 1); window.DJ.pline(X, p.x + w / 2 + 1, y + 2, p.x + w / 2 + 4, y + 7, 1); } }
        else if (el === 'poison') { A.txt(X, v, p.x, y, s, e.col, e.shade); X.fillStyle = e.shade; for (i = 0; i < 3; i++) { var dy2 = (a / 6 + i * 7) % 12; X.fillRect(Math.round(p.x - w / 2 + 3 + i * w / 3), Math.round(y + 5 * s + dy2), 1, 2); } }
        else { chars(A, X, v, p.x, y, s, e.col, e.shade, function (i) { return { dy: Math.round(2 * Math.sin(a / 70 - i * 0.9)) }; }); }
        elIcon(X, el, Math.round(p.x - w / 2 - 11), Math.round(y)); } }); } });

  /* ================================================================ 13. BIG ROLL (hour-ten numbers) */
  add({ id: 'roll', name: 'BIG ROLL', kind: 'wild', idea: 'hour-ten numbers (x100): a 6-digit card hit spins like a slot reel, digits lock left to right with commas, then shrinks to 128K and floats off; basics print short (5.2K) from the start', cost: 'medium: a digit reel per column',
    params: function (n) { return { scale: 100, cardK: 3, cardEvery: 2600, tiers: n > 3 ? null : ['boss'], hpK: n > 3 ? 1 : 0.5, crit: 0.2 }; },
    on: function (ev, A) {
      if (ev.k === 'hurt' || ev.k === 'block') return A.pop({ x: ev.x - 14, y: ev.y - 6, life: 600, v: '-' + A.short(ev.dmg), s: ev.big ? 2 : 1, col: '#FF6A50', sh: C.redD, draw: A.styles.rise });
      if (ev.k !== 'hit') return base(ev, A);
      if (!ev.card) return A.pop({ x: ev.x + A.jit(6), y: ev.y - 6, life: 520, v: A.short(ev.dmg) + (ev.crit ? '!' : ''), s: 1, col: ev.crit ? C.gold : C.pale, sh: ev.crit ? C.orange : '#C8C0B0', draw: A.styles.rise });
      if (ev.group && ev.group.n > 1) A.pop({ x: ev.x + A.jit(3), y: ev.y - 6, life: 600, v: A.short(ev.dmg), s: 1, col: C.gold, sh: C.orange, draw: A.styles.rise });
      var cx = Math.max(60, Math.min(196, ev.group ? ev.group.x : ev.x)), seed = ev.dmg;
      var rp = A.slot(ev.group ? ev.group.id : 'r' + A.S().t, function () { return { x: cx, y: 22, life: 1700, tot: 0, z: 6, draw: function (X, p, a) { var full = A.fmt(p.tot), sh = A.short(p.tot), digitsN = full.replace(/,/g, '').length, lockEvery = 70, k = 0, s = 3;
        if (a < 160 + digitsN * lockEvery + 450) { var str = ''; for (var i = 0; i < full.length; i++) { var ch = full[i]; if (ch === ',') { str += ','; continue; } str += (a > 160 + k * lockEvery) ? ch : String((Math.floor(a / 33) + k * 3 + seed) % 10); k++; }
          plate(X, p.x, p.y - 4, A.width(full, s) + 8, 23, '#2A1A08', C.goldD);
          var allIn = a > 160 + digitsN * lockEvery; chars(A, X, str, p.x, p.y, s, C.gold, C.orange, function (i) { var nd = full.slice(0, i + 1).replace(/,/g, '').length - 1; var locked = full[i] === ',' || a > 160 + nd * lockEvery; return locked ? (allIn && a < 160 + digitsN * lockEvery + 80 ? { col: C.pale } : null) : { col: '#C8A060', sh: '#7A5A20', dy: (Math.floor(a / 33) & 1) }; }, { top: C.pale }); }
        else { var b = a - (160 + digitsN * lockEvery + 450); if (b > 600 && (Math.floor(b / 45) & 1)) return; A.txt(X, sh, p.x, p.y - 8 * A.eo(b / 700), b < 60 ? 4 : 3, C.gold, C.orange, { top: C.pale }); } } }; });
      rp.tot += ev.dmg; } });

  /* ================================================================ 14. STREAK CALLER */
  var STREAKW = [[12, 'UNSTOPPABLE', '#FF2E63'], [8, 'FRENZY', '#FF9A1F'], [5, 'RAMPAGE', '#A64DFF'], [3, 'TRIPLE', '#3E8BFF'], [2, 'DOUBLE', '#D8E0EA']];
  add({ id: 'streak', name: 'STREAK CALLER', kind: 'wild', idea: 'kills inside 2.6 s of each other chain: a big x7 counter on the right with a draining bar; at 2, 3, 5, 8, 12 a word slams in (DOUBLE .. UNSTOPPABLE) in the rarity colour', cost: 'low: counter + 5 word sprites',
    params: function (n) { return { tiers: n > 3 ? ['fod'] : ['fod'], cleave: n > 3 ? 3 : 1, aoe: true, cardEvery: 2400 }; },
    hud: function (X, S, A) { A.coinHud(X); var age = S.t - S.streakT; if (S.streak < 2 || age > 2600) return; var u = 1 - age / 2600, x = 226, y = 30;
      A.txt(X, 'X' + S.streak, x, y - (age < 70 ? 2 : 0), age < 70 ? 4 : 3, C.gold, C.orange, { top: C.pale });
      X.fillStyle = C.ink; X.fillRect(x - 17, y + 18, 34, 4); X.fillStyle = u < 0.3 && (Math.floor(S.t / 100) & 1) ? C.red : C.gold; X.fillRect(x - 16, y + 19, Math.round(32 * u), 2);
      var w = STREAKW.filter(function (q) { return S.streak >= q[0]; })[0]; if (w) A.txt(X, w[1], x - (w[1].length > 8 ? 8 : 0), y + 25, 1, w[2], null); },
    on: function (ev, A) {
      if (ev.k === 'kill') { var w = STREAKW.filter(function (q) { return q[0] === ev.streak; })[0]; if (w) { A.shake(2, 150); A.pop({ x: 128, y: 34, life: 800, z: 7, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var s = a < 70 ? 4 : 3; if (w[1].length > 8) s--; A.txt(X, w[1], p.x, p.y - (a < 70 ? 4 : 0), s, w[2], null, { top: C.pale, ow: 2 }); } }); } return; }
      base(ev, A); } });

  /* ================================================================ 15. WAVE TALLY */
  add({ id: 'tally', name: 'WAVE TALLY', kind: 'wild', idea: 'every number, after it pops, flies as a spark into one DAMAGE total at the top that rolls up; the wave end stamps the total and starts again (cause travels to the counter)', cost: 'medium: one counter + a spark per hit',
    params: function (n) { return { waveSize: n > 3 ? 12 : 4 }; },
    init: function (S) { S.tally = 0; S.tallyShow = 0; S.tallyBump = -1e9; S.stamp = null; },
    step: function (S) { S.tallyShow += (S.tally - S.tallyShow) * 0.2; if (Math.abs(S.tally - S.tallyShow) < 1) S.tallyShow = S.tally; },
    hud: function (X, S, A) { A.coinHud(X); var bump = S.t - S.tallyBump < 60; plate(X, 128, 3, 64, 14, '#2A1A08', C.goldD); A.txt(X, A.fmt(S.tallyShow), 128, 5 - (bump ? 1 : 0), 2, bump ? C.pale : C.gold, C.orange);
      if (S.stamp) { var a = S.t - S.stamp.t; if (a < 1400) { A.txt(X, 'WAVE ' + S.stamp.w, 128, 22, 1, C.pale, null); A.txt(X, A.fmt(S.stamp.v), 128, 30, a < 80 ? 4 : 3, C.gold, C.orange, { top: C.pale }); } } },
    on: function (ev, A) {
      var S = A.S();
      if (ev.k === 'wave') { S.stamp = { t: S.t + 300, w: ev.wave - 1, v: S.tally }; A.later(function () { S.tally = 0; S.tallyShow = 0; }, 1600); return; }
      if (ev.k !== 'hit') return base(ev, A);
      var s = ev.card ? 2 : 1, x0 = ev.x + A.jit(5), y0 = ev.y - 6, v = A.fmt(ev.dmg), dmg = ev.dmg;
      A.later(function () { S.tally += dmg; S.tallyBump = S.t; }, 600);
      A.pop({ x: x0, y: y0, life: 620, z: 2, draw: function (X, p, a) { if (a < 300) return A.txt(X, v, p.x, p.y - 6 * A.eo(a / 300), s, ev.card ? A.ELC[ev.el].col : ev.crit ? C.gold : C.pale, ev.card ? A.ELC[ev.el].shade : '#C8C0B0');
        var u = A.ei((a - 300) / 300), x = A.lerp(p.x, 128, u), y = A.lerp(p.y - 6, 9, u); X.fillStyle = C.ink; X.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); X.fillStyle = C.gold; X.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
      } }); } });

  /* ================================================================ 16. ONE PER FOE (clutter control for 10) */
  add({ id: 'merge', name: 'ONE PER FOE', kind: 'safe', idea: 'clutter control: every foe owns ONE number slot over its bar; hits inside 0.6 s add into it and bump it; the slot takes the colour of its best hit; slots alternate two heights so neighbours never touch', cost: 'low: one label per foe (fits a 10-label pool)',
    params: function (n) { return { cleave: n > 3 ? 3 : 1, crit: 0.2 }; },
    on: function (ev, A) {
      if (ev.k !== 'hit') return base(ev, A);
      var S = A.S(), f = ev.f, rank = ev.card ? 3 : ev.crit ? 2 : 1;
      var p = A.slot('f' + f.slot + '_' + f.max + '_' + f.enterT, function () { return { f: f, life: 600, tot: 0, rank: 0, z: 2, draw: function (X, p, a) { var now = A.S().t, s = p.rank === 3 ? 2 : 1, bump = now - p.bump < 60, idle = now - p.bump;
        if (idle > 450 && (Math.floor(idle / 45) & 1)) return; var col = p.rank === 3 ? A.ELC[p.el].col : p.rank === 2 ? C.gold : C.pale, sh = p.rank === 3 ? A.ELC[p.el].shade : p.rank === 2 ? C.orange : '#C8C0B0';
        var y = A.headY(p.f) - 14 - (p.f.slot & 1 ? 7 : 0) - (s - 1) * 4 - (bump ? 1 : 0) - (p.f.dead ? 4 * A.eo((now - p.f.deadT) / 400) : 0); A.txt(X, A.fmt(p.tot), p.f.x - 4, y, bump && s === 1 ? 2 : s, col, sh); } }; });
      p.tot += ev.dmg; p.bump = S.t; if (rank > p.rank) { p.rank = rank; p.el = ev.el || 'steel'; } p.life = (S.t - p.t0) + 600; } });

  /* ================================================================ 17. SIZE BY BITE */
  add({ id: 'pct', name: 'SIZE BY BITE', kind: 'wild', idea: 'size follows how much of THAT foe\'s bar the hit took, not the raw number: 50 on a fodder is huge, 50 on an elite is tiny; a kill is one size up', cost: 'nothing: one size rule',
    params: function (n) { return { tiers: n > 3 ? ['fod', 'eli', 'fod', 'reg'] : ['fod', 'reg', 'eli'], cardEvery: 2600 }; },
    on: function (ev, A) {
      if (ev.k !== 'hit') return base(ev, A);
      var pct = ev.dmg / ev.f.max, s = pct < 0.08 ? 1 : pct < 0.3 ? 2 : pct < 0.6 ? 3 : 4; if (ev.kill) s = Math.min(4, s + 1);
      var col = s >= 3 ? C.gold : ev.crit ? '#FFE070' : C.pale;
      A.pop({ x: ev.x + A.jit(4), y: ev.y - 6 - s * 4, life: 380 + s * 140, v: A.fmt(ev.dmg), s: s, col: col, sh: s >= 3 ? C.orange : '#C8C0B0', z: s, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; A.txt(X, p.v, p.x, A.rise(p, a, 12 - p.s * 2), a < 50 && p.s > 1 ? p.s + 1 : p.s, p.col, p.sh, { top: p.s >= 3 ? C.pale : null }); } }); } });

  /* ================================================================ 18. BAR CHIPS */
  function bigBar(f) { return f.T.elite ? 40 : f.tier === 'reg' ? 30 : 16; }
  add({ id: 'chip', name: 'BAR CHIPS', kind: 'wild', idea: 'the number is printed on the piece of HP bar it knocked off: the chunk breaks away, falls, bounces on the deck and fades; the bar and the number are one object', cost: 'medium: a chunk label per hit (pool of 12)',
    params: function (n) { return { tiers: n > 3 ? null : ['reg', 'eli'] }; },
    bar: function (X, f, S, A) { if (f.T.boss) return A.bar(X, f); var w = bigBar(f), x = Math.round(f.x - 4 - w / 2), y = A.headY(f) - 8, u = A.clamp(f.hp / f.max, 0, 1);
      X.fillStyle = C.ink; X.fillRect(x - 1, y - 1, w + 2, 6); X.fillStyle = '#3A1020'; X.fillRect(x, y, w, 4); X.fillStyle = f.T.elite ? '#C9A0FF' : C.red; X.fillRect(x, y, Math.round(w * u), 4); X.fillStyle = '#FF8070'; X.fillRect(x, y, Math.round(w * u), 1); },
    on: function (ev, A) {
      if (ev.k !== 'hit') return base(ev, A);
      var f = ev.f, w = bigBar(f), x0 = Math.round(f.x - 4 - w / 2), u1 = A.clamp(f.hp / f.max, 0, 1), u0 = A.clamp(ev.before / f.max, 0, 1), cw = Math.max(2, Math.round(w * (u0 - u1))), cx = x0 + Math.round(w * u1) + cw / 2, cy = A.headY(f) - 8, floor = A.GY + f.yo - 2, vx = 20 + A.rnd() * 30, v = A.fmt(ev.dmg), s = ev.card || ev.crit ? 2 : 1, col = ev.card ? A.ELC[ev.el].col : ev.crit ? C.gold : C.pale;
      A.pop({ x: cx, y: cy, life: 1100, z: s, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var t = a / 1000, y = cy - 50 * t + 300 * t * t, x = cx + vx * t, b = 0;
        if (y > floor) { var tb = (50 + Math.sqrt(2500 + 1200 * (floor - cy))) / 600; var t2 = t - tb; y = floor - Math.max(0, 40 * t2 - 300 * t2 * t2); b = 1; }
        X.fillStyle = C.ink; X.fillRect(Math.round(x - cw / 2) - 1, Math.round(y) - 1, cw + 2, 6); X.fillStyle = f.T.elite ? '#C9A0FF' : C.red; X.fillRect(Math.round(x - cw / 2), Math.round(y), cw, 4);
        A.txt(X, v, x, y - 5 * s - 2, s, col, ev.crit || ev.card ? C.orange : '#C8C0B0'); } }); } });

  /* ================================================================ 19. ARC TOSS */
  add({ id: 'toss', name: 'ARC TOSS', kind: 'wild', idea: 'numbers are thrown out of the hit like loot: an arc away from the captain, one bounce on the deck, then they blink out; crits fly higher, cards bigger and heavier', cost: 'low: per-label arc (move only)',
    on: function (ev, A) {
      if (ev.k !== 'hit') return base(ev, A);
      var s = ev.card ? 2 : ev.crit ? 2 : 1, vx = 25 + A.rnd() * 45, vy = -(ev.crit ? 150 : ev.card ? 110 : 100) - A.rnd() * 30, g = ev.card ? 520 : 420, floor = A.GY + ev.f.yo - 6 - 5 * s, x0 = ev.x, y0 = ev.y - 6, v = A.fmt(ev.dmg) + (ev.crit ? '!' : ''), col = ev.card ? A.ELC[ev.el].col : ev.crit ? C.gold : C.pale;
      A.pop({ x: x0, y: y0, life: 1150, z: s, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var t = a / 1000, x = x0 + vx * t, y = y0 + vy * t + 0.5 * g * t * t;
        if (y > floor) { var tb = (-vy + Math.sqrt(vy * vy + 2 * g * (floor - y0))) / g, t2 = t - tb, v2 = -(vy + g * tb) * 0.4; y = Math.min(floor, floor + v2 * t2 + 0.5 * g * t2 * t2); x = x0 + vx * tb + vx * 0.5 * t2; }
        A.txt(X, v, x, y, s, col, ev.card ? A.ELC[ev.el].shade : ev.crit ? C.orange : '#C8C0B0'); } }); } });

  /* ================================================================ 20. COMIC BURST */
  var SFX = { fire: 'FWOOM', ice: 'KRISH', bolt: 'KRAK', water: 'SPLASH', poison: 'HISS', steel: 'SLASH' };
  function burst(X, cx, cy, r, col, ring, a) { var n = 14, R = Math.round; for (var pass = 0; pass < 3; pass++) { X.fillStyle = pass === 0 ? C.ink : pass === 1 ? ring : col; var rr = r - pass * 2; for (var i = 0; i < n; i++) { var a0 = i / n * Math.PI * 2 + a, L = (i & 1 ? rr * 0.72 : rr); window.DJ.pline(X, cx, cy, cx + Math.cos(a0) * L, cy + Math.sin(a0) * L * 0.62, 3); } window.DJ.disc(X, cx, cy, rr * 0.62, 1); } }
  add({ id: 'comic', name: 'COMIC BURST', kind: 'wild', idea: 'crits and cards print inside a jagged comic burst (yellow with a red rim) and the card shouts its sound word (KRAK! FWOOM!); basics stay small and plain', cost: 'low: 2 burst sprites + word sprites',
    params: function () { return { crit: 0.25, cardEvery: 2400, elements: ['bolt', 'fire', 'water', 'ice'] }; },
    on: function (ev, A) {
      if (ev.k !== 'hit' || (!ev.crit && !ev.card)) return base(ev, A);
      if (ev.card && ev.group && ev.group.n > 1) { A.pop({ x: ev.x + A.jit(3), y: ev.y - 6, life: 600, v: A.fmt(ev.dmg), s: 1, col: '#FFE070', sh: C.orange, draw: A.styles.rise });
        var gb = A.slot(ev.group.id, function () { var gx = Math.max(50, Math.min(206, ev.group.x)), rr = A.rnd(); return { x: gx, y: 30, life: 900, tot: 0, z: 4, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var vv = A.fmt(p.tot), w = A.width(vv, 3); burst(X, p.x, p.y + 7, (w / 2 + 9) * (a < 60 ? 1.25 : 1), '#FFE070', C.red, rr); A.txt(X, vv, p.x, p.y, 3, C.red, C.redD); if (a > 60) A.txt(X, SFX[ev.el] + '!', p.x + 6, p.y - 20, 2, C.pale, '#FFE070'); } }; });
        gb.tot += ev.dmg; return; }
      var v = A.fmt(ev.dmg), s = ev.card ? 3 : 2, cx = ev.x + (ev.card ? 0 : 6), cy = ev.y - (ev.card ? 26 : 16), rot = A.rnd();
      A.pop({ x: cx, y: cy, life: ev.card ? 900 : 650, z: s, draw: function (X, p, a) { if (A.blinkOut(p, a)) return; var w = A.width(v, s), r = (w / 2 + 8) * (a < 60 ? 1.25 : 1);
        burst(X, p.x, p.y + 5 * s / 2, r, ev.card ? '#FFE070' : '#FFF4D8', ev.card ? C.red : C.orange, rot);
        A.txt(X, v, p.x, p.y, s, ev.card ? C.red : C.orange, ev.card ? C.redD : C.red, { ink: C.ink }); if (ev.card && a > 60) A.txt(X, SFX[ev.el] + '!', p.x + 6, p.y - 20, 2, C.pale, '#FFE070'); } }); } });

  /* ================================================================ 21. PIXEL SHATTER */
  add({ id: 'shatter', name: 'PIXEL SHATTER', kind: 'wild', idea: 'numbers do not fade: when done they break into their own pixels, which rain onto the deck and bounce; a crit blows outward, a card bursts', cost: 'high to port: ~30 pixel labels per number (pool needed)',
    on: function (ev, A) {
      if (ev.k !== 'hit') return base(ev, A);
      var s = ev.card ? 2 : ev.crit ? 2 : 1, v = A.fmt(ev.dmg) + (ev.crit ? '!' : ''), col = ev.card ? A.ELC[ev.el].col : ev.crit ? C.gold : C.pale, sh = ev.card ? A.ELC[ev.el].shade : ev.crit ? C.orange : '#C8C0B0', x0 = ev.x + A.jit(4), y0 = ev.y - 8, br = ev.card ? 650 : 420, floor = A.GY + ev.f.yo - 1, G = A.glyphs, pix = [];
      var str = v.toUpperCase(), w = A.width(str, s); for (var i = 0; i < str.length; i++) { var b = G[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') pix.push({ x: x0 - w / 2 + i * 4 * s + q * s, y: r * s, c: r >= 3 ? sh : col, vx: (A.rnd() - 0.5) * (ev.crit || ev.card ? 120 : 40), vy: -A.rnd() * (ev.crit || ev.card ? 90 : 30) }); }
      A.pop({ x: x0, y: y0, life: br + 900, z: s, draw: function (X, p, a) { var yb = y0 - 6 * A.eo(Math.min(a, br) / br); if (a < br) return A.txt(X, v, x0, yb, s, col, sh);
        var t = (a - br) / 1000; pix.forEach(function (d) { var x = d.x + d.vx * t, y = yb + d.y + d.vy * t + 300 * t * t; if (y > floor) y = floor - Math.abs(Math.sin(t * 12)) * 3 * (1 - t); X.fillStyle = C.ink; X.fillRect(Math.round(x) - 1, Math.round(y) - 1, s + 2, s + 2); X.fillStyle = d.c; X.fillRect(Math.round(x), Math.round(y), s, s); }); } }); } });

  /* ================================================================ 22. QUIET AFK */
  add({ id: 'quiet', name: 'QUIET AFK', kind: 'safe', idea: 'for hours of AFK: basic hits print NO number (a spark only); only hits worth 10% of a bar, crits, cards and kills print, and a kill prints the foe\'s whole HP once as gold', cost: 'nothing: a threshold rule',
    params: function (n) { return { cleave: n > 3 ? 3 : 1 }; },
    on: function (ev, A) {
      if (ev.k === 'kill') return A.pop({ x: ev.x, y: ev.y - 14, life: 640, v: A.fmt(ev.f.max), s: 2, col: C.gold, sh: C.orange, draw: A.styles.rise });
      if (ev.k !== 'hit') return base(ev, A);
      if (ev.kill) return; if (!ev.card && !ev.crit && ev.dmg / ev.f.max < 0.1) return; base(ev, A); } });

  window.P1ITEMS = L;
})();
