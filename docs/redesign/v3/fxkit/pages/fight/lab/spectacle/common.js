/* Shared fight helpers for the two playable slices (hit with full juice, HUD, kill, end card). */
window.FIGHT = function (G, S) {
  'use strict';
  var GY = FX.GY, W = FX.W, wait = FX.wait, tw = FX.tw, E = FX.ease, F = {};
  F.fig = function (kind, x, hp, o) { var f = { kind: kind, pose: kind === 'boss' ? 'bIdle' : 'ready', base: kind === 'boss' ? 'bIdle' : 'ready', x: x, y: GY, hp: hp, max: hp, ghost: 1, z: 0 }; for (var k in (o || {})) f[k] = o[k]; G.figs.push(f); return f; };
  F.keep = function* () { /* runs every frame, also during hit-stop */
    for (; ;) { yield; var d = 1 / 60;
      G.figs.forEach(function (f) { f.white = G.rt < (f.wu || 0) ? (f.wc || '#fff') : null; if (f.pu && G.t > f.pu) { f.pose = f.base; f.pu = 0; } var fr = Math.max(0, f.hp / f.max); f.ghost = f.ghost > fr ? Math.max(fr, f.ghost - d * .45) : fr; });
      S.bountyShown += (S.bounty - S.bountyShown) * .18; if (S.slam) { S.slam.age += d; if (S.slam.age > S.slam.life) S.slam = null; }
      G.btns.forEach(function (b) { if (b.press > 0) b.press -= d; }); }
  };
  F.hit = function (a, e, dmg, o) { /* anticipation is the caller's job; this is contact: hit-stop, white frame, spark, crescent, chips, number, shake, push */
    o = o || {}; e.hp = Math.max(0, e.hp - dmg); e.wu = G.rt + .07; G.hitstop(o.stop || .06); G.addShake(o.shake || .25);
    var dir = e.x > a.x ? 1 : -1, big = e.kind === 'boss', hx = e.x - dir * (big ? 16 : 7), hy = GY - (big ? 34 : 26) + (o.dy || 0), col = o.col || '#fff';
    G.spark(hx, hy, o.big ? 14 : 8, col); G.arc(hx, hy, o.big ? 20 : 13, dir, col); G.burst(hx, hy, o.big ? 18 : 8, [col, '#ffe9a0'], o.big ? 170 : 110, 260, .4);
    G.num(hx + dir * 6, hy - 16, FX.fmt(dmg), o.ncol || '#fff', o.big ? 2 : 1);
    if (!big || o.big) { e.pose = big ? 'bHit' : 'hit'; e.pu = G.t + (o.big ? .6 : .22); }
    var push = o.push === undefined ? (big ? 1 : 5) : o.push; if (push) G.go((function* () { var x0 = e.x; yield* tw(e, 'x', x0 + dir * push, .06); if (e.home !== undefined && e.hp > 0) { yield* wait(.12); yield* tw(e, 'x', e.home, .16, E.out); } })());
    FX.snd(o.big ? 'slam' : 'hit', o.big ? .7 : .4);
  };
  F.slam = function (str, sub, col, life, y) { S.slam = { str: str, sub: sub, col: col || '#fff', age: 0, life: life || 1.1, y: y || 44 }; };
  F.kill = function* (e, by) { /* a beaten enemy is thrown out of the picture; its bounty FLIES to the counter */
    if (e.dead) return; e.dead = true; var dir = e.x > by.x ? 1 : -1, x0 = e.x; e.air = true; e.pose = 'hit'; e.base = 'hit'; G.coins(e.x, GY - 20, 6, 160, 10, function () { S.bounty += e.bounty || 500; S.bump = G.rt; FX.snd('coins', .4); });
    var a = 0; while (a < .55) { a += (yield) || 0; var u = a / .55; e.x = x0 + dir * 150 * u; e.y = GY - Math.sin(u * 2.2) * 70; e.rot = Math.floor(u * 8) % 4; }
    if (S.sea) { G.burst(e.x, 118, 14, ['#fff', '#bfe6ff'], 120, 300, .5, 2); FX.snd('splash', .4); }
    G.figs.splice(G.figs.indexOf(e), 1);
  };
  F.hud = function (ctx) {
    var off = Math.round(G.bars * 30), h = S.hero, e = S.enemy, pulse = Math.floor(G.rt * 6) % 2;
    if (h) FX.bar(ctx, 26, 8 - off, 100, h.hp / h.max, h.ghost, '#2fb8b0', FX.DOLL[h.kind].head, false);
    if (e && e.hp > 0 && (S.barIn === undefined || S.barIn > 0)) { var m = S.barIn === undefined ? 1 : S.barIn; FX.bar(ctx, 194, 8 - off, 100, e.hp / e.max * m, e.ghost * m, '#e8562a', FX.DOLL[e.kind].head, true); if (e.kind === 'boss') ctx.drawImage(FX.ART.skull, 182, 7 - off); }
    var bump = S.bump && G.rt - S.bump < .12 ? -1 : 0; ctx.drawImage(FX.ART.coin, 133, 8 - off + bump); FX.text(ctx, FX.fmt(S.bountyShown), 141, 6 - off + bump, { c: '#fff6e6' });
    return { off: off, pulse: pulse };
  };
  F.drawSlam = function (ctx) { var s = S.slam; if (!s) return; var sc = s.age < .07 ? 4 : 3, y = s.y + (s.age < .07 ? -4 : 0); if (FX.textW(s.str, sc) > W - 8) sc = 2; FX.text(ctx, s.str, W / 2, y, { s: sc, a: 'c', c: s.col }); if (s.sub && s.age > .12) FX.text(ctx, s.sub, W / 2, y + sc * 7 + 6, { a: 'c' }); };
  F.warn = function (ctx, x, y, big) { /* the readable wind-up mark */ var b = Math.floor(G.rt * 8) % 2; ctx.fillStyle = '#140c1c'; ctx.fillRect(x - 6, y - 2, 13, 15); ctx.fillStyle = b ? '#ff9a2a' : '#fff6e6'; ctx.fillRect(x - 5, y - 1, 11, 13); FX.text(ctx, '!', x - 2, y + 1, { c: '#140c1c', o: null }); };
  return F;
};
