/* crewlife.js (brief 080, lane G): OUR SIDE IS ALIVE. Registers window.EXT.crewlife. Draws nothing on its own and edits nothing:
   slice.js (lane A) asks it for poses, extras and signature moves. If it is absent or throws, slice.js plays as before.

   EXT.crewlife = {
     pose(who, tMs, s) -> null | { pose, tick, dx, dy, rot, flip, nw, bob, extra(ctx, x, feetY) }
        who: 'captain' | 'wren' | 'sorrel'. tMs: world time (ms). s: the EXT.world state, plus (optional) s.capHp (captain HP 0..1),
        s.bossMove, s.band (true while one plays). pose = anim name for sfig ('idle', 'crouch', 'victory', 'attack'); tick = that anim's
        frame (absent = keep slice.js's own tick); dx, dy in STAGE px (fractional); rot in rad (as sfig: around 28 art px above the feet,
        negative = leaning back for our right-facing three); flip (true = looks back left); nw (true = draw the sprite with its weapon put away:
        extra draws the prop); bob 0 = no idle bob this frame. extra draws props over the figure, x / feetY = where the figure was drawn (stage px).
     event(name, data)  SLICE events: 'cleared' (= 'waveclear'), 'boss_land', 'crewdown', 'kill' (data.cause === 'crit' or data.crit), 'boss_move' (data.dur),
        'band' (data.dur). Time is the last tMs seen by pose() / due() / clock().
     due(who, tMs, s) -> bool   true when that signature should start now (every 20 s of fight time; never during a boss move, a band or the other's signature).
     signature(who, tMs) -> { ms, name, hits | heal, draw(ctx, tMsSinceStart, info) }   starts it.  info = { x, feetY (her own feet, stage px),
        targets: [{x, y}] (living enemies' chests), boss: {x, y} | null, ours: [{x, feetY}] (captain, wren, sorrel) }.
        WREN 'FULL BROADSIDE' 900 ms: hits [{atMs, target:'each'|'boss', idx (which living enemy), mul:0.6}] x5.  SORREL 'LAST BOTTLE' 900 ms: heal {atMs:500, pct:0.18, all:true}.
     clock(tMs), reset()  helpers (the demo uses them).
   } */
(function () {
  'use strict';
  window.EXT = window.EXT || {};
  var K = {
    capRest: { inMs: 400, hold: 400, outMs: 200 }, wrenSpin: { spin: 350, blow: 650 }, sorrelCheer: { ms: 900, bounce: 6 },
    idleDelay: 150, bossLand: { ms: 500, px: 8, deg: 6 }, lookBack: 300, pump: { ms: 250, every: 6000 }, lowHp: { at: 0.30, px: 10, ease: 350 },
    sigEvery: 20000, sigOffset: { wren: 0, sorrel: 10000 }, sigMs: 900, wordMs: 600, shotGap: 80, shot0: 140, tracer: 80, bottleFly: 500, ring: 400
  };
  var ORDER = ['captain', 'wren', 'sorrel'];
  var st;
  function reset() { st = { now: 0, rot: 0, idles: {}, bossT: -1e9, lookT: -1e9, pump: null, pumpLast: -1e9, pumpWho: 0, lowU: 0, lowLast: null, fight: 0, fightLast: null,
    next: { wren: K.sigEvery + K.sigOffset.wren, sorrel: K.sigEvery + K.sigOffset.sorrel }, sig: null, busyTo: 0 }; }
  reset();
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eback(u) { u = clamp(u, 0, 1); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }
  function env(a, inMs, outMs, ms) { if (a < 0 || a >= ms) return 0; if (a < inMs) return eo(a / inMs); if (a > ms - outMs) return 1 - eio((a - (ms - outMs)) / outMs); return 1; }
  function alive(who, s) { var i = ORDER.indexOf(who), o = s && s.ours && s.ours[i]; return !o || o.alive !== false; }
  function capHp(s) { if (!s) return 1; if (typeof s.capHp === 'number') return s.capHp; var o = s.ours && s.ours[0]; return o && typeof o.hp01 === 'number' ? o.hp01 : 1; }

  /* ---------------------------------------------------------------- props, drawn at stage px around the front fist (fractional, rotated) */
  var FIST = { captain: [20, -33], wren: [19, -28], sorrel: [19, -28] }, FIST_KNEEL = [22, -25];   // art px from the feet (x2 = stage px)
  function frame(ctx, x, feetY, rot) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (rot) { ctx.translate(x, feetY - 56); ctx.rotate(rot); ctx.translate(-x, -(feetY - 56)); } }
  function cutlass(ctx, a, gripOnly) {   // grip at 0,0, blade along +x (76 px, his rig's own length), slight curve; local frame already rotated by a
    ctx.rotate(a); ctx.lineJoin = 'round';
    if (gripOnly) { ctx.fillStyle = '#140C1C'; ctx.fillRect(-11, -3, 13, 6); ctx.fillStyle = '#6A4020'; ctx.fillRect(-10, -2, 11, 4); ctx.fillStyle = '#140C1C'; ctx.fillRect(-1, -8, 5, 16); ctx.fillStyle = '#D9A441'; ctx.fillRect(0, -7, 3, 14); return; }
    ctx.fillStyle = '#140C1C'; ctx.fillRect(-11, -3, 13, 6);           // grip outline
    ctx.fillStyle = '#6A4020'; ctx.fillRect(-10, -2, 11, 4);
    ctx.beginPath(); ctx.moveTo(2, -4); ctx.lineTo(58, -5); ctx.quadraticCurveTo(72, -5, 76, -9); ctx.quadraticCurveTo(72, 1, 58, 3); ctx.lineTo(2, 3); ctx.closePath();
    ctx.fillStyle = '#C9D0DE'; ctx.fill(); ctx.strokeStyle = '#140C1C'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#EEF2F8'; ctx.fillRect(4, -3, 54, 2);                // the edge light (not brighter than the captain's own white shirt)
    ctx.fillStyle = '#140C1C'; ctx.fillRect(-1, -8, 5, 16); ctx.fillStyle = '#D9A441'; ctx.fillRect(0, -7, 3, 14);   // the guard
  }
  function pistol(ctx, a) {   // grip at 0,0, barrel along +x (22 px)
    ctx.rotate(a);
    ctx.fillStyle = '#140C1C'; ctx.fillRect(-3, -6, 26, 7); ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(4, -3); ctx.lineTo(-1, 10); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7A4A22'; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(2, -2); ctx.lineTo(-2, 8); ctx.lineTo(-6, 7.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5A6070'; ctx.fillRect(-2, -5, 24, 5); ctx.fillStyle = '#AEB6C4'; ctx.fillRect(-1, -5, 22, 1.6); ctx.fillStyle = '#D9A441'; ctx.fillRect(1, -1, 3, 2);
  }
  function fistAt(who, x, feetY, kneel) { var f = kneel ? FIST_KNEEL : FIST[who]; return { x: x + f[0] * 2, y: feetY + f[1] * 2 }; }
  function puff(ctx, x, y, u, k) {   // one grey smoke puff, age 0..1
    if (u <= 0 || u >= 1) return; var r = 3 + 6 * eo(u); ctx.globalAlpha = 0.5 * (1 - u);
    ctx.fillStyle = '#B8B4C4'; ctx.beginPath(); ctx.arc(x + 4 * u + Math.sin(u * 5 + k) * 2, y - 22 * eo(u), r, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
  }
  function word(ctx, s, x, y, a) {   // the "COUNTER" style: small gold, ink stroke, pops in 80 ms, rises 8 px
    if (a < 0 || a >= K.wordMs) return; var sz = 20 * (a < 80 ? eback(a / 80) : 1), yy = y - 8 * eo(a / K.wordMs);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a > K.wordMs - 120 ? (K.wordMs - a) / 120 : 1;
    ctx.font = Math.round(sz) + "px 'Jersey 25', monospace"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#140C1C';
    ctx.strokeText(s, x, yy); ctx.fillStyle = '#FFD23C'; ctx.fillText(s, x, yy); ctx.restore();
  }

  /* ---------------------------------------------------------------- 1. between waves (one of the three, rotating) */
  var IDLE_MS = { captain: K.capRest.inMs + K.capRest.hold + K.capRest.outMs, wren: K.wrenSpin.spin + K.wrenSpin.blow, sorrel: K.sorrelCheer.ms };
  function idleCaptain(a, rot) {   // flick the blade down (0-140), swing it up and back over the shoulder (140-400), hold 400, back (200 ms)
    var R0 = 2.39, DOWN = 1.75, REST = -(Math.PI - 35 * Math.PI / 180), ang, c = K.capRest;   // REST: blade 35 deg above horizontal, tip back behind his head
    if (a < 140) ang = R0 + (DOWN - R0) * eo(a / 140);
    else if (a < c.inMs) ang = DOWN + (REST - DOWN) * eio((a - 140) / (c.inMs - 140));
    else if (a < c.inMs + c.hold) ang = REST + 0.05 * Math.sin((a - c.inMs) / c.hold * Math.PI);   // settles on the shoulder
    else ang = REST + (R0 + 2 * Math.PI - REST) * eio((a - c.inMs - c.hold) / c.outMs);              // swings on round, forward and down
    var na = Math.atan2(Math.sin(ang), Math.cos(ang)), high = a >= 140 && (a < c.inMs + c.hold || na < 0.9);   // the raised arm ('victory' 6: fist at his cheek) while the blade is up
    var sett = a >= c.inMs && a < c.inMs + c.hold ? 1 : a < c.inMs ? eo(a / c.inMs) : 1 - eio((a - c.inMs - c.hold) / c.outMs), r2 = rot - 0.03 * sett;
    var behind = high && na < -0.6, fist = high ? [1, -42] : FIST.captain;   // pointing up / back: the blade goes BEHIND him, only the grip stays over his fist
    function at(ctx, x, feetY) { frame(ctx, x, feetY, r2); ctx.translate(x + fist[0] * 2, feetY + fist[1] * 2); }
    return { pose: high ? 'victory' : 'idle', tick: high ? 6 : 0, nw: true, bob: 0, dy: 1 * sett, rot: r2,
      back: function (ctx, x, feetY) { if (!behind) return; at(ctx, x, feetY); cutlass(ctx, ang); ctx.restore(); },
      extra: function (ctx, x, feetY) { at(ctx, x, feetY); if (behind) cutlass(ctx, ang, true); else cutlass(ctx, ang); ctx.restore(); } };
  }
  function idleWren(a, rot) {   // one full spin in 350 ms, the barrel up to her mouth, three puffs
    var sp = K.wrenSpin.spin, ang, up = 0;
    if (a < sp) ang = 6.2832 * eio(a / sp); else { up = a < sp + 150 ? eo((a - sp) / 150) : a > IDLE_MS.wren - 160 ? 1 - eio((a - (IDLE_MS.wren - 160)) / 160) : 1; ang = -1.15 * up; }
    return { pose: 'idle', tick: 0, nw: true, bob: 0, dx: 0, dy: 0, rot: rot, extra: function (ctx, x, feetY) {
      frame(ctx, x, feetY, rot); var f = fistAt('wren', x, feetY), dx = -6 * up, dy = -10 * up; ctx.save(); ctx.translate(f.x + dx, f.y + dy); pistol(ctx, ang); ctx.restore();
      if (a > sp + 120) { var tip = { x: f.x + dx + Math.cos(ang) * 22, y: f.y + dy + Math.sin(ang) * 22 - 2 }; for (var k = 0; k < 3; k++) puff(ctx, tip.x, tip.y, (a - sp - 140 - k * 110) / 420, k); }
      ctx.restore(); } };
  }
  function idleSorrel(a, rot) {   // her fist goes UP and forward (the idle arm points forward: she leans back 18 deg into it, around her feet), two hops of 6 px
    var ms = K.sorrelCheer.ms, b = K.sorrelCheer.bounce, lean = env(a, 140, 180, ms), dy = 0;
    var ba = a - 140; if (ba >= 0 && ba < 560) dy = -b * Math.abs(Math.sin(ba / 280 * Math.PI)) * (ba < 280 ? 1 : 0.85);
    var th = -0.32 * lean;   // lean back 18 deg AROUND HER FEET (sfig turns around the hips: the feet are moved back under her)
    return { pose: 'idle', tick: 0, bob: 0, dx: 56 * Math.sin(th), dy: dy + 56 * (1 - Math.cos(th)), rot: rot + th };
  }

  /* ---------------------------------------------------------------- 3. signatures */
  /* WREN's own long gun (the sprite's weapon is put away for the 900 ms and drawn here, the same gun, so it can aim): grip at the fist */
  function longgun(ctx, ang, kick) {
    ctx.rotate(ang); ctx.translate(-kick, 0);
    ctx.fillStyle = '#140C1C'; ctx.fillRect(-20, -4, 70, 7); ctx.fillRect(-22, -3, 8, 9);
    ctx.fillStyle = '#6A4020'; ctx.fillRect(-21, -2, 30, 4); ctx.fillRect(-21, -2, 6, 7);            // the stock
    ctx.fillStyle = '#7A4A22'; ctx.fillRect(9, -3, 40, 4); ctx.fillStyle = '#9A6430'; ctx.fillRect(9, -3, 40, 1.5);   // the long wooden barrel, as in her rig
    ctx.fillStyle = '#C8D0E0'; ctx.fillRect(43, -3, 6, 4); ctx.fillStyle = '#D9A441'; ctx.fillRect(2, -3, 3, 5);
  }
  var GUN = 48, SY_KNEEL = 0.9375;   // muzzle 48 px along the gun; crouch frame 0 drops her head 12 px, squashed to 93.75% it drops 18
  function wrenKneel(a) {   // 18 px down + 8 deg forward in 120 ms, up again in the last 150 ms
    var u = a < 120 ? eo(a / 120) : a > K.sigMs - 150 ? 1 - eio((a - (K.sigMs - 150)) / 150) : 1, head = 18 * u, o;
    if (head < 12) o = { pose: 'idle', tick: 0, sy: 1 - head / 108, fist: [22, -29] };
    else o = { pose: 'crouch', tick: 0, sy: (96 - (head - 12)) / 96, fist: [24, -27] };
    o.rot = 0.1396 * u; o.u = u; return o;
  }
  function fistWorld(f, x, feetY, rot, sy) { var px = f[0] * 2, py = (f[1] + 28) * 2 * sy, c = Math.cos(rot), s = Math.sin(rot); return { x: x + c * px - s * py, y: feetY - 56 + s * px + c * py }; }
  function shotPoint(sig, i, info) {   // shot i: a different living enemy in turn (wrap), chest height +-10 px; at a boss, five points over 80 px of his body
    var tg = info && (info.boss ? [info.boss] : info.targets) || []; if (!tg.length) return null; var T = tg[i % tg.length], r = sig.rnd[i];
    if (info.boss) return { x: T.x + r[0], y: T.y + sig.bossY[i], idx: 0 };
    return { x: T.x + r[0], y: T.y + r[1], idx: i % tg.length };
  }
  function shotT(i) { return K.shot0 + i * K.shotGap; }
  function wrenAim(sig, a, from, info) {   // the gun turns to each target just before its shot
    var i = 0; while (i < 4 && a >= shotT(i) + 20) i++; var P = shotPoint(sig, i, info); if (!P) return 0;
    var ang = Math.atan2(P.y - from.y, P.x - from.x); if (i === 0) return ang;
    var Pp = shotPoint(sig, i - 1, info), ap = Math.atan2(Pp.y - from.y, Pp.x - from.x), u = clamp((a - shotT(i - 1) - 20) / 40, 0, 1); return ap + (ang - ap) * eio(u);
  }
  function wrenKick(a) { var k = 0; for (var i = 0; i < 5; i++) { var s2 = a - shotT(i); if (s2 >= 0 && s2 < 60) k = Math.max(k, 5 * (1 - eo(s2 / 60))); } return k; }   // the gun arm kicks 5 px back, home in 60 ms
  function wrenGun(sig, a, x, feetY, info) { var kn = wrenKneel(a), f = fistWorld(kn.fist, x, feetY + 0, kn.rot, kn.sy), ang = wrenAim(sig, a, f, info), k = wrenKick(a);
    return { kn: kn, fist: f, ang: ang, kick: k, muzzle: { x: f.x + Math.cos(ang) * (GUN - k), y: f.y + Math.sin(ang) * (GUN - k) - 1 }, breech: { x: f.x - Math.cos(ang) * (4 + k), y: f.y - Math.sin(ang) * (4 + k) } }; }
  function star4(ctx, x, y, L, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - L); ctx.lineTo(x + L * 0.22, y - L * 0.22); ctx.lineTo(x + L, y); ctx.lineTo(x + L * 0.22, y + L * 0.22); ctx.lineTo(x, y + L); ctx.lineTo(x - L * 0.22, y + L * 0.22); ctx.lineTo(x - L, y); ctx.lineTo(x - L * 0.22, y - L * 0.22); ctx.closePath(); ctx.fill(); }
  function broadsideDraw(ctx, a, info) {
    var sig = st.sig; if (!sig || sig.who !== 'wren') return; sig.info = info;
    var G = wrenGun(sig, a, info.x, info.feetY, info), i, capX = info.ours && info.ours[0] ? info.ours[0].x + 34 : -1e9;   // shots pass BEHIND the captain: no line over his body
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round';
    for (i = 0; i < 5; i++) { var sa = a - shotT(i), P = shotPoint(sig, i, info); if (sa < 0 || !P) continue;
      var M = sig.mz[i] || (sig.mz[i] = { x: G.muzzle.x, y: G.muzzle.y, bx: G.breech.x, by: G.breech.y });   // where this shot left the barrel
      if (sa < K.tracer) {   // the tracer: 80 ms, fades tail-first (its tail runs from the muzzle to the target)
        var tu = eo(sa / K.tracer), kc = clamp((capX - M.x) / Math.max(1, P.x - M.x), 0, 1), k0 = Math.max(tu * 0.85, kc), x0 = M.x + (P.x - M.x) * k0, y0 = M.y + (P.y - M.y) * k0;
        ctx.globalAlpha = 1 - 0.5 * tu; ctx.strokeStyle = '#FFE7A0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(P.x, P.y); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(P.x, P.y); ctx.stroke(); ctx.globalAlpha = 1; }
      if (sa < 50) { var fl = 1 - sa / 50; star4(ctx, M.x, M.y, 7 * (0.6 + 0.4 * fl), '#FFE7A0'); star4(ctx, M.x, M.y, 3.5, '#FFF4C0'); }   // the muzzle flash: a 14 px 4-point star, 50 ms
      if (sa < 100) { var su = sa / 100; ctx.strokeStyle = su < 0.4 ? '#FFF4C0' : '#FFD27A'; ctx.lineWidth = 2; ctx.globalAlpha = 1 - su * 0.7;   // the impact spark: 6 short rays, 100 ms
        for (var q = 0; q < 6; q++) { var an = q * 1.047 + i, r0 = 3 + 8 * eo(su), r1 = r0 + 7 * (1 - su); ctx.beginPath(); ctx.moveTo(P.x + Math.cos(an) * r0, P.y + Math.sin(an) * r0); ctx.lineTo(P.x + Math.cos(an) * r1, P.y + Math.sin(an) * r1); ctx.stroke(); } ctx.globalAlpha = 1; }
      if (sa < 400) { var cu = sa / 400, cx = M.bx - 26 * cu, fall = info.feetY - 4 - M.by, cy = M.by - 20 * Math.sin(Math.PI * Math.min(1, cu * 1.6)) + (cu > 0.62 ? fall * eio((cu - 0.62) / 0.38) : 0);   // the brass casing: hops back 20 px up, falls to the deck, fades
        ctx.globalAlpha = 1 - cu * cu; ctx.save(); ctx.translate(cx, Math.min(cy, info.feetY - 3)); ctx.rotate(cu * 14 + i); ctx.fillStyle = '#140C1C'; ctx.fillRect(-3.5, -2, 7, 4); ctx.fillStyle = '#D9A441'; ctx.fillRect(-2.5, -1, 5, 2); ctx.restore(); ctx.globalAlpha = 1; }
    }
    var wa = a - shotT(4); if (wa >= 0 && wa < 400) {   // a thin smoke wisp from the barrel, 400 ms after the last shot
      var wu = wa / 400; ctx.globalAlpha = 0.4 * (1 - wu); ctx.strokeStyle = '#B8B4C4'; ctx.lineWidth = 2; ctx.beginPath();
      for (var j = 0; j <= 10; j++) { var v = j / 10, h = 34 * eo(wu) * v + 4 * v; ctx[j ? 'lineTo' : 'moveTo'](G.muzzle.x + Math.sin(v * 5 + wa / 90) * 4 * v + 6 * v, G.muzzle.y - h); } ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore();
    word(ctx, 'FULL BROADSIDE', info.x + 4, info.feetY - 150, a);
  }
  function bottleDraw(ctx, a, info) {
    var x = info.x, fy = info.feetY, cap = info.ours[0], hand = { x: x + 10, y: fy - 104 }, end = { x: cap.x + 4, y: cap.feetY - 70 }, fly = K.bottleFly, rel = 90;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (a >= rel && a < fly) { var u = (a - rel) / (fly - rel), bx = hand.x + (end.x - hand.x) * u, by = hand.y + (end.y - hand.y) * u - 90 * Math.sin(Math.PI * u), sp = u * 9;
      ctx.globalAlpha = 0.28; ctx.fillStyle = '#7CE0A0'; ctx.beginPath(); ctx.arc(bx, by, 13, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;   // the glow (soft, darker than the fighters' whites)
      ctx.fillStyle = 'rgba(10,6,14,0.3)'; ctx.fillRect(bx - 8, end.y + 70 + 2, 16, 3);   // its shadow on the deck
      ctx.save(); ctx.translate(bx, by); ctx.rotate(sp); ctx.fillStyle = '#140C1C'; ctx.fillRect(-6, -5, 12, 13); ctx.fillRect(-3, -10, 6, 6);
      ctx.fillStyle = '#3FA868'; ctx.fillRect(-5, -4, 10, 11); ctx.fillStyle = '#9AF0B8'; ctx.fillRect(-4, -3, 3, 6); ctx.fillStyle = '#8A5A2C'; ctx.fillRect(-2, -9, 4, 4); ctx.restore(); }
    var ra = a - fly;
    if (ra >= 0 && ra < K.ring + 100) {
      var su = clamp(ra / 220, 0, 1); for (var k = 0; k < 8; k++) { var an = -2.8 + k * 0.4, r = 4 + 34 * eo(su); ctx.globalAlpha = 1 - su; ctx.fillStyle = k & 1 ? '#9AF0B8' : '#3FA868'; ctx.fillRect(end.x + Math.cos(an) * r - 2, end.y + Math.sin(an) * r + 30 * su * su - 2, 4, 4); }   // glass bits
      ctx.globalAlpha = 1;
      info.ours.forEach(function (o, i) { var ru = clamp((ra - i * 30) / K.ring, 0, 1); if (ru <= 0 || ru >= 1 || o.alive === false) return;
        var cy = o.feetY - 6 - 120 * eio(ru), w = 34 - 6 * ru, al = 0.6 * Math.sin(Math.PI * ru);
        ctx.globalAlpha = al; ctx.strokeStyle = '#7CE0A0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(o.x, cy, w, 7, 0, 0, 6.2832); ctx.stroke();
        ctx.globalAlpha = al * 0.5; ctx.strokeStyle = '#C8F8D8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(o.x, cy - 2, w - 4, 5, 0, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; });
    }
    ctx.restore();
    word(ctx, 'LAST BOTTLE', x + 4, fy - 150, a);
  }
  function sigPose(who, a, rot) {
    if (who === 'wren') {   // one knee: 18 px down and 8 deg forward in 120 ms, up in the last 150 ms; the gun is drawn with her (under the captain)
      var sig = st.sig, kn = wrenKneel(a);
      return { pose: kn.pose, tick: kn.tick, nw: true, bob: 0, sy: kn.sy, rot: rot + kn.rot, extra: function (ctx, x, feetY) {
        var G = wrenGun(sig, a, x, feetY, sig.info); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(G.fist.x, G.fist.y); longgun(ctx, G.ang, G.kick); ctx.restore(); } };
    }
    var tk = a < 50 ? 1 : a < 100 ? 3 : a < 180 ? 7 : a < 260 ? 8 : -1;   // no frames 4-5 (they carry the sprite's white slash arc)   // SORREL: wind up, lob, follow-through
    return tk < 0 ? null : { pose: 'attack', tick: tk, bob: 0, rot: rot };
  }

  /* ---------------------------------------------------------------- the API */
  var API = {
    K: K,
    reset: reset,
    clock: function (t) { st.now = t; },
    _force: function (who, t0) { st.idles[who] = { t0: t0, ms: IDLE_MS[who] }; },   // demo only: start one idle by hand (in play only 'cleared' starts them, one at a time)
    event: function (name, d) {
      d = d || {}; var t = st.now;
      if (name === 'cleared' || name === 'waveclear') { var who = ORDER[st.rot % 3]; st.rot++; st.idles = {}; st.idles[who] = { t0: t + K.idleDelay, ms: IDLE_MS[who] }; }
      else if (name === 'boss_land') st.bossT = t;
      else if (name === 'crewdown') st.lookT = t;
      else if (name === 'kill' && (d.crit || d.cause === 'crit')) { if (t - st.pumpLast >= K.pump.every) { st.pumpLast = t; st.pump = { who: st.pumpWho++ % 2 ? 'sorrel' : 'wren', t0: t }; } }
      else if (name === 'boss_move' || name === 'band') st.busyTo = Math.max(st.busyTo, t + (+d.dur || 0));
      else if (name === 'wave' || name === 'runstart') st.idles = {};
    },
    pose: function (who, t, s) {
      st.now = t; var out = null, rot = 0, dx = 0, dy = 0, flip;
      if (s && s.ours && !alive(who, s)) return null;
      var ba = t - st.bossT; if (ba >= 0 && ba < K.bossLand.ms) { var e = env(ba, 120, 200, K.bossLand.ms); dx -= K.bossLand.px * e; rot -= K.bossLand.deg * Math.PI / 180 * e; }   // 2. the boss lands: slide back, lean back
      if (who !== 'captain') {   // the captain under 30%: the two step 10 px closer
        var want = capHp(s) < K.lowHp.at ? 1 : 0, dt = st.lowLast === null ? 0 : clamp(t - st.lowLast, 0, 100); if (who === 'wren') { st.lowU += (want ? 1 : -1) * dt / K.lowHp.ease; st.lowU = clamp(st.lowU, 0, 1); st.lowLast = t; }
        dx += K.lowHp.px * eio(st.lowU);
      }
      if (who === 'captain') { var la = t - st.lookT; if (la >= 0 && la < K.lookBack) flip = true; }
      var sg = st.sig; if (sg && sg.who === who && t - sg.t0 < sg.ms) out = sigPose(who, t - sg.t0, rot);
      if (!out && st.pump && st.pump.who === who) { var pa = t - st.pump.t0; if (pa >= 0 && pa < K.pump.ms) out = { pose: 'attack', tick: pa < 60 ? 3 : 1, nw: true, bob: 0, dy: -4 * Math.sin(Math.PI * pa / K.pump.ms), rot: rot }; }
      var idl = st.idles[who]; if (!out && idl) { var ia = t - idl.t0; if (ia >= 0 && ia < idl.ms) out = who === 'captain' ? idleCaptain(ia, rot) : who === 'wren' ? idleWren(ia, rot) : idleSorrel(ia, rot); }
      if (!out && !dx && !rot && flip === undefined) return null;
      out = out || { pose: null, rot: rot };   // pose null = keep slice.js's own anim and tick
      out.dx = (out.dx || 0) + dx; out.dy = out.dy || 0; if (out.rot === undefined) out.rot = rot; if (flip !== undefined) out.flip = flip;
      return out;
    },
    due: function (who, t, s) {
      st.now = t; var fighting = s && (s.phase === 'wave' || s.phase === 'boss');
      if (st.fightLast !== null && fighting) st.fight += clamp(t - st.fightLast, 0, 100); st.fightLast = t;
      if (!fighting || st.fight < st.next[who]) return false;
      if (s.bossMove || s.band || t < st.busyTo || !alive(who, s)) return false;
      if (st.sig && t - st.sig.t0 < st.sig.ms + 300) return false;   // never during (or right after) the other's signature
      if (who === 'sorrel' && capHp(s) >= 0.999) return false;      // a heal at full HP waits
      return true;
    },
    signature: function (who, t, nT) {   // nT: how many enemies are alive now (hits[i].targetIndex = i % nT; slice.js recoils that one)
      if (t !== undefined) st.now = t; t = st.now; st.next[who] = st.fight + K.sigEvery;
      st.sig = { who: who, t0: t, ms: K.sigMs };
      if (who === 'wren') { var n = Math.max(1, +nT || 3), hits = [], rnd = [], by = [-40, -20, 0, 20, 40].sort(function () { return Math.random() - 0.5; });
        for (var i = 0; i < 5; i++) { rnd.push([Math.random() * 20 - 10, Math.random() * 20 - 10]); hits.push({ atMs: K.shot0 + i * K.shotGap, target: 'each', targetIndex: i % n, mul: 0.6 }); }
        st.sig.rnd = rnd; st.sig.bossY = by; st.sig.mz = []; st.sig.info = null;
        return { ms: K.sigMs, name: 'FULL BROADSIDE', hits: hits, bossHits: hits.map(function (h) { return { atMs: h.atMs, target: 'boss', mul: 0.6 }; }), draw: broadsideDraw }; }
      return { ms: K.sigMs, name: 'LAST BOTTLE', heal: { atMs: K.bottleFly, pct: 0.18, all: true }, draw: bottleDraw };
    },
    _state: function () { return st; }
  };
  window.EXT.crewlife = API;
})();
