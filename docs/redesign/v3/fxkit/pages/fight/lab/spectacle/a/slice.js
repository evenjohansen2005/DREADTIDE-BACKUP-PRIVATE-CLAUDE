/* SLICE A: "SUPER ON THE BEAT". The duel on the deck runs by itself. The player owns ONE button:
   the charged super. Fired any time it is a big hit; fired while the enemy shows its "!" wind-up it is a COUNTER (x2).
   The boss wind-up is answered once: early = GUARD, on the white glint = PARRY and a free counter super. Auto does both, plainly. */
(function () {
  'use strict';
  var KNOB = { heroHP: 1000, hit: [90, 125], superMult: 6, counterMult: 2, grunt1: 300, grunt2: 900, boss: 9000, perHit: .34, autoDelay: 3, wind: 2.4, perfect: .55, bossSwipe: 180, slamFull: 600, slamGuard: 150, rarityCol: '#3c96ff' /* the equipped fruit is Rare, so its super is drawn blue */, moveName: 'TIDE CUTTER' };
  var GY = FX.GY, W = FX.W, wait = FX.wait, tw = FX.tw, E = FX.ease, par = FX.par;
  var G = FX.create(document.getElementById('stage'), { stage: FX.STAGE.deck }), S, F, hero, HOME = 112;
  var BTN = { id: 'main', x: 226, y: 146, w: 88, h: 28, on: mainTap }, AUTO = { id: 'auto', x: 6, y: 156, w: 46, h: 18, on: function () { S.auto = !S.auto; AUTO.press = .1; FX.snd('ui_tap', .4); } }, AGAIN = { id: 'again', x: 112, y: 146, w: 96, h: 28, off: true, on: function () { FX.snd('ui_tap', .4); init(); } };

  function mainTap() {
    BTN.press = .1;
    if (S.phase === 'windup' && !S.answer) { S.answer = S.windLeft <= KNOB.perfect ? 'perfect' : 'guard'; G.flash = .04; G.flashCol = '#fff'; FX.snd('ring_lock', .6); return; }
    if (S.ready && !S.want && !S.busy) { S.want = true; S.byAuto = false; G.flash = .04; G.flashCol = '#fff'; G.addShake(.2); FX.snd('power', .6); return; }
    FX.snd('ui_tap', .25); S.nope = G.rt; /* the button answers even when it has nothing to give */
  }
  function gain(n) { if (S.ready) return; S.sup = Math.min(1, S.sup + n); if (S.sup >= 1) { S.ready = true; S.readyAt = G.t; FX.snd('ding', .5); G.burst(BTN.x + 44, BTN.y + 10, 16, [KNOB.rarityCol, '#fff'], 90, 60, .5); } }

  function* heroAttack(e) {
    hero.pose = 'windup'; hero.trail = .4; yield* tw(hero, 'x', hero.x - 5, .13, E.out);                       /* anticipation */
    var x0 = hero.x, tx = e.x - (e.kind === 'boss' ? 32 : 22); G.ghost(hero, .2); hero.pose = 'run2'; hero.trail = 2;
    yield* tw(hero, 'x', tx, .08); G.smear(x0, tx - 8, GY - 22, "#fff6e6", .14, 2);                              /* the dash is 5 frames and leaves a smear */
    hero.pose = 'slash'; F.hit(hero, e, Math.round(FX.rr(KNOB.hit[0], KNOB.hit[1])), {}); gain(KNOB.perHit);
    yield* wait(.15); hero.pose = 'after'; yield* wait(.07);
    hero.pose = 'ready'; hero.trail = 1; G.dust(hero.x, GY, 3); yield* tw(hero, 'x', HOME, .2, E.out);
  }
  function* enemyAttack(e) { /* every enemy attack has a wind-up the player can read: that is the counter window */
    var boss = e.kind === 'boss', t = boss ? .5 : e.kind === 'brute' ? .8 : .45, a = 0;
    e.pose = boss ? 'bWind' : 'windup'; e.warn = true; e.pu = 0;
    while (a < t) { a += (yield) || 0; if (S.want && S.ready && !S.byAuto) { e.warn = false; return 'counter'; } }
    e.warn = false; var x0 = e.x, tx = hero.x + (boss ? 34 : 22); G.ghost(e, .2); yield* tw(e, 'x', tx, .09); e.pose = boss ? 'bSlam' : 'slash';
    if (!boss && FX.R() < .45) { G.ghost(hero, .25); hero.pose = 'guard'; G.spark(hero.x + 12, GY - 22, 6, '#ffe9a0'); G.hitstop(.04); G.addShake(.12); FX.snd('cut', .3); hero.pu = G.t + .2; yield* tw(hero, 'x', hero.x - 6, .08, E.out); }
    else { F.hit(e, hero, boss ? KNOB.bossSwipe : Math.round(FX.rr(40, 70)), { shake: boss ? .6 : .3, col: '#ffb53a', ncol: '#ffb53a', push: boss ? 16 : 6, stop: boss ? .1 : .06 }); if (boss) G.dust(hero.x, GY, 6); }
    yield* wait(boss ? .3 : .16); e.pose = e.base; yield* par(tw(e, 'x', x0, .22, E.out), tw(hero, 'x', HOME, .3, E.out));
    return 'done';
  }
  function* superMove(e, counter) { /* THE MOVIE MOMENT: time stops, the eyes cut in, one line of light crosses the deck, a black and white frame, then the number */
    S.busy = true; S.want = false; S.ready = false; S.sup = 0; var col = KNOB.rarityCol, boss = e.kind === 'boss';
    S.superLog.push(counter ? 'counter' : S.byAuto ? 'auto' : 'plain');
    e.pu = 0; if (!boss) e.pose = counter ? 'windup' : 'ready';
    G.hitstop(.12); FX.snd('drum', .6); yield* par(tw(G, 'dim', .8, .12), tw(G, 'bars', 1, .12));
    var u = { v: 0 }, band = G.layer(function (ctx) { FX.cutin(ctx, FX.ART.heroEyes, u.v, 58, col, counter ? 'COUNTER!' : KNOB.moveName, false); });
    yield* tw(u, 'v', 1, counter ? .75 : .65); G.unlayer(band);
    hero.pose = 'sup'; hero.trail = 0; var a = 0; while (a < .28) { a += (yield) || 0; if (FX.R() < .7) G.p({ x: hero.x + FX.rr(-12, 12), y: GY, vy: FX.rr(-120, -60), vx: 0, g: 0, col: FX.R() > .5 ? col : '#fff', life: .3, size: FX.R() > .5 ? 2 : 1 }); }
    var x0 = hero.x, tx = e.x + (boss ? 46 : 34); G.ghost(hero, .3); hero.pose = 'slash'; hero.x = tx; hero.flip = false; hero.trail = 2; G.smear(x0 - 10, tx + 10, GY - 18, col, .5, 7); G.flash = .04; G.flashCol = '#fff'; FX.snd('cut', .7);
    yield* wait(.05); hero.pose = 'after'; yield* wait(.32);                                                      /* the beat of silence before the hit lands */
    yield* G.doImpact(e.x, GY - 22, { zoom: true, col: col, dur: .22 });
    var dmg = Math.round(105 * KNOB.superMult * (counter ? KNOB.counterMult : 1));
    for (var i = 0; i < 3; i++) G.smear(e.x - 26 + i * 4, e.x + 26 - i * 4, GY - 30 + i * 9, i === 1 ? '#fff' : col, .3, 2);
    F.hit(hero, e, dmg, { big: true, stop: .16, shake: 1, col: col, push: boss ? 10 : 0 }); G.burst(e.x, GY - 22, 30, [col, '#fff'], 220, 200, .7, 2);
    F.slam(counter ? 'COUNTER x2' : S.byAuto ? 'AUTO SUPER' : 'SUPER', null, counter ? '#fff' : '#fff6e6', 1.1);
    yield* par(tw(G, 'dim', 0, .25), tw(G, 'bars', 0, .25));
    hero.flip = true; hero.pose = 'ready'; yield* wait(.15);
    if (e.hp <= 0) { yield* wait(.25); yield* F.kill(e, hero); hero.flip = false; yield* walkHome(); } else { G.ghost(hero, .2); hero.flip = false; hero.x = HOME - 20; hero.trail = 2; yield* tw(hero, 'x', HOME, .15, E.out); hero.trail = 1; }
    S.busy = false;
  }
  function* walkHome() { hero.flip = hero.x > HOME; hero.pose = 'run1'; var a = 0, x0 = hero.x, d = Math.abs(x0 - HOME) / 170; while (a < d) { a += (yield) || 0; hero.x = x0 + (HOME - x0) * Math.min(1, a / d); hero.pose = Math.floor(a * 10) % 2 ? 'run1' : 'run2'; } hero.flip = false; hero.pose = 'ready'; hero.x = HOME; }
  function* duel(e, enemyFirst) {
    var turn = enemyFirst ? 1 : 0;
    while (e.hp > 0 && hero.hp > 0) {
      if (S.want && S.ready) { yield* superMove(e, false); continue; }
      if (turn % 2 === 0) yield* heroAttack(e); else { var r = yield* enemyAttack(e); if (r === 'counter') yield* superMove(e, true); }
      turn++; yield* wait(.1);
    }
  }
  function* enter(e) { var a = 0, x0 = e.x; e.pose = 'run1'; while (a < .45) { a += (yield) || 0; e.x = x0 + (e.home - x0) * E.out(Math.min(1, a / .45)); e.pose = Math.floor(a * 12) % 2 ? 'run1' : 'run2'; } e.pose = e.base; G.dust(e.x, GY, 4); }

  function* bossIntro() { /* a boss is an EVENT: the light dies, a shadow, the landing, the eyes, the name, the bar that fills */
    S.phase = 'intro'; S.enemy = null; hero.pose = 'guard'; FX.snd('thunder', .5);
    yield* par(tw(G, 'bars', 1, .3), tw(G, 'mood', 1, .5)); var sh = { w: 0 }, l = G.layer(function (ctx) { ctx.fillStyle = 'rgba(10,6,20,.5)'; ctx.fillRect(Math.round(236 - sh.w / 2), GY - 2, Math.round(sh.w), 5); }, 'back');
    yield* tw(sh, 'w', 60, .55, E.in); G.unlayer(l);
    var b = F.fig('boss', 236, KNOB.boss, { flip: true, y: -40, air: true, pose: 'bSlam', home: 236, bounty: 6000 }); S.boss = b;
    yield* tw(b, 'y', GY, .14, E.in); b.air = false; G.hitstop(.12); G.addShake(1); G.flash = .05; G.flashCol = '#fff'; FX.snd('slam', .9);
    G.dust(236, GY, 16); G.burst(236, GY, 16, ['#8a5630', '#6a3f22', '#c98a52'], 200, 420, .8, 2);
    hero.pose = 'hit'; G.go((function* () { yield* tw(hero, 'x', 84, .25, E.out); G.dust(84, GY, 5); hero.pose = 'ready'; })());
    yield* wait(.45); b.pose = 'bIdle';
    var u = { v: 0 }, band = G.layer(function (ctx) { FX.cutin(ctx, FX.ART.bossEyes, u.v, 30, '#4a2148', 'CAPTAIN IRONAXE', true); }); S.enemy = b; S.barIn = 0;
    FX.snd('horn', .5); yield* par(tw(u, 'v', 1, 1.2), tw(S, 'barIn', 1, 1.0)); G.unlayer(band); S.barIn = undefined;
    yield* par(tw(G, 'bars', 0, .25), tw(hero, 'x', HOME, .3, E.out));
  }
  function* bossWindup(b) { /* ONE answer per boss fight. The picture tells when: the axe goes up, the pips burn down, the axe flashes white = now */
    S.phase = 'windup'; S.busy = true; S.answer = null; S.windLeft = KNOB.wind; b.pose = 'bWind'; b.pu = 0; G.ts = .45; FX.snd('heartbeat', .7); yield* tw(G, 'dim', .5, .15);
    while (S.windLeft > 0 && !S.answer) { var d = (yield) || 0; S.windLeft -= d / G.ts * (G.stop > 0 ? 0 : 1); var pf = S.windLeft <= KNOB.perfect;
      b.glow = pf ? '#fff' : (Math.floor(G.rt * 6) % 2 ? '#ff9a2a' : null); var ax = b.x - 16, ay = GY - 86; if (FX.R() < .6) { var an = FX.R() * 6.28, r = 36; G.p({ x: ax + Math.cos(an) * r, y: ay + Math.sin(an) * r, vx: -Math.cos(an) * r * 3, vy: -Math.sin(an) * r * 3, g: 0, col: pf ? '#fff' : '#ff9a2a', life: .3, size: 1 }); } }
    var ans = S.answer || (S.auto ? 'guard' : 'none'); S.answerLog = ans + (S.answer ? '' : S.auto ? ' (auto)' : ''); S.phase = 'boss'; b.glow = null; G.ts = 1; G.dim = 0;
    G.ghost(b, .25); b.pose = 'bSlam'; var bx0 = b.x; hero.pose = ans === 'none' ? 'hit' : 'guard';
    yield* tw(b, 'x', hero.x + 44, .07); G.smear(b.x - 30, b.x - 4, GY - 40, '#ff9a2a', .2, 5);
    if (ans === 'perfect') {
      FX.snd('perfect', .7); yield* G.doImpact(hero.x + 16, GY - 24, { zoom: true, dur: .2 }); G.spark(hero.x + 16, GY - 24, 16, '#fff'); G.burst(hero.x + 16, GY - 24, 26, ['#fff', '#ffe9a0'], 240, 200, .6, 2); G.hitstop(.14); G.addShake(.8);
      F.slam('PARRY!', 'FREE COUNTER', '#fff', 1); b.pose = 'bHit'; b.base = 'bHit'; yield* tw(b, 'x', bx0 + 6, .18, E.out); yield* wait(.35); S.ready = true; S.byAuto = false; yield* superMove(b, true); b.base = 'bIdle'; b.pose = 'bIdle';
    } else if (ans === 'guard') {
      hero.hp = Math.max(1, hero.hp - KNOB.slamGuard); hero.wu = G.rt + .07; G.hitstop(.1); G.addShake(.7); G.spark(hero.x + 14, GY - 24, 12, '#ffe9a0'); G.burst(hero.x + 14, GY - 24, 14, ['#fff', '#ffb53a'], 180, 260, .5); G.num(hero.x, GY - 50, FX.fmt(KNOB.slamGuard), '#ffb53a'); FX.snd('slam', .6);
      F.slam('GUARD', S.answer ? 'TAP ON THE WHITE FLASH TO PARRY' : 'AUTO GUARDS. YOU CAN PARRY', '#fff6e6', 1.6); G.go((function* () { yield* tw(hero, 'x', hero.x - 30, .3, E.out); })()); for (var i = 0; i < 5; i++) { G.dust(hero.x, GY, 2); yield* wait(.05); }
      yield* wait(.4); b.pose = 'bIdle'; yield* par(tw(b, 'x', bx0, .25, E.out), tw(hero, 'x', HOME, .3, E.out)); hero.pose = 'ready';
    } else {
      F.hit(b, hero, KNOB.slamFull, { big: true, stop: .18, shake: 1, col: '#ffb53a', ncol: '#ffb53a', push: 0 }); G.flash = .06; G.flashCol = '#fff'; hero.air = true; F.slam('CRUSHED', 'TAP WHEN THE AXE GOES UP', '#ffb53a', 1.6);
      var a = 0, x0 = hero.x; while (a < .45) { a += (yield) || 0; var u = a / .45; hero.x = x0 - 70 * u; hero.y = GY - Math.sin(u * 3.14) * 30; hero.rot = u > .3 ? 3 : 0; } hero.y = GY; hero.air = false; G.dust(hero.x, GY, 10); G.addShake(.4);
      yield* wait(.6); hero.rot = 0; hero.pose = 'ready'; b.pose = 'bIdle'; yield* par(tw(b, 'x', bx0, .25, E.out), tw(hero, 'x', HOME, .4, E.out));
    }
  }
  function* main() {
    S.phase = 'duel'; var e1 = F.fig('grunt', 170, KNOB.grunt1, { flip: true, home: 170, bounty: 400 }); S.enemy = e1; hero.hp = hero.max; e1.hp = Math.round(KNOB.grunt1 * .3); e1.ghost = e1.hp / e1.max; /* the first frame is already mid-fight */
    yield* duel(e1, false); yield* F.kill(e1, hero);
    var e2 = F.fig('brute', 350, KNOB.grunt2, { flip: true, home: 172, bounty: 900 }); S.enemy = e2; yield* enter(e2); S.readyAt = G.t;
    yield* duel(e2, true); yield* F.kill(e2, hero); yield* wait(.3);
    yield* bossIntro(); var b = S.boss; S.phase = 'boss';
    yield* heroAttack(b); yield* wait(.1); if (S.want && S.ready) yield* superMove(b, false);
    var r = yield* enemyAttack(b); if (r === 'counter') yield* superMove(b, true); yield* wait(.15);
    yield* heroAttack(b); yield* wait(.2);
    yield* bossWindup(b); S.busy = false; yield* wait(.5);
    yield* heroAttack(b); yield* wait(.4);
    S.phase = 'end'; G.ts = 1; yield* tw(G, 'dim', .7, .4); AGAIN.off = false; S.endAt = G.rt;
    for (; ;) yield;
  }
  function top(ctx) {
    var hd = F.hud(ctx), off = hd.off, e = S.enemy;
    G.figs.forEach(function (f) { if (f.warn) F.warn(ctx, Math.round(f.x), GY - (f.kind === "boss" ? 96 : 68)); });
    if (S.phase === 'windup') { /* the fuse: five pips over the boss; the last one is white = PARRY */
      var n = Math.ceil(S.windLeft / KNOB.wind * 5), bx = Math.round(S.boss.x) - 34; ctx.fillStyle = '#140c1c'; ctx.fillRect(bx - 2, GY - 112, 5 * 13 + 3, 12);
      for (var i = 0; i < 5; i++) { ctx.fillStyle = i < n ? (S.windLeft <= KNOB.perfect ? '#fff' : '#ff9a2a') : '#3a2f46'; ctx.fillRect(bx + i * 13, GY - 110, 11, 8); }
    }
    if (S.phase !== 'end') {
      var wind = S.phase === 'windup', canCounter = S.ready && G.figs.some(function (f) { return f.warn; }), lit = S.ready || wind, y0 = BTN.y; BTN.y = y0 + Math.round(G.bars * 40) * (wind ? 0 : 1);
      FX.button(ctx, BTN, wind ? (S.windLeft <= KNOB.perfect ? 'PARRY!' : 'ANSWER') : S.ready ? (canCounter ? 'NOW! x2' : 'SUPER!') : 'SUPER', { fill: wind ? 1 : S.sup, col: wind ? (S.windLeft <= KNOB.perfect ? '#fff6e6' : '#ff9a2a') : KNOB.rarityCol, lit: lit && hd.pulse, tc: wind && S.windLeft <= KNOB.perfect ? '#140c1c' : '#fff' });
      if (S.ready && !wind && !S.busy && S.phase !== 'intro') { ctx.fillStyle = '#140c1c'; ctx.fillRect(BTN.x + 8, BTN.y - 12, 72, 11); FX.text(ctx, 'FIRE ON', BTN.x + 12, BTN.y - 11, { o: null }); F.warn(ctx, BTN.x + 68, BTN.y - 14); }
      BTN.y = y0; var ay = AUTO.y; AUTO.y = ay + Math.round(G.bars * 40); FX.button(ctx, AUTO, 'AUTO', { fill: S.auto ? 1 : 0, col: '#5a4f6a', lit: S.auto, tc: S.auto ? '#fff' : '#8d8799' }); AUTO.y = ay;
    }
    F.drawSlam(ctx);
    if (S.phase === 'end' && !AGAIN.off) { FX.text(ctx, 'TO BE CONTINUED', W / 2, 30, { s: 3, a: 'c', c: '#fff6e6' }); FX.text(ctx, 'SUPER: ' + (S.superLog.join(', ') || 'NONE').toUpperCase(), W / 2, 66, { a: 'c' }); FX.text(ctx, 'BOSS ANSWER: ' + String(S.answerLog).toUpperCase(), W / 2, 80, { a: 'c' }); FX.button(ctx, AGAIN, 'AGAIN', { fill: 1, col: '#5a4f6a', lit: hd.pulse }); }
  }
  function init() {
    FX.seed(11); G.figs.length = 0; G.fx.length = 0; G.co.length = 0; G.layers.length = 0; G.btns.length = 0; G.dim = 0; G.bars = 0; G.mood = 0; G.ts = 1; G.stop = 0; G.impact = null; G.shake = 0; G.cam.x = 0;
    S = window.SLICE.S = { phase: 'duel', sup: .7, ready: false, want: false, auto: true, busy: false, bounty: 12400, bountyShown: 12400, sea: true, superLog: [], answerLog: '-', slam: null };
    F = window.FIGHT(G, S); AGAIN.off = true; G.btns.push(BTN, AUTO, AGAIN); G.onTap = mainTap;
    hero = F.fig('hero', HOME, KNOB.heroHP, { trail: 1 }); S.hero = hero;
    G.layer(top, 'top'); G.go(F.keep()); G.go((function* () { for (; ;) { yield; if (S.ready && S.auto && !S.want && !S.busy && S.phase !== 'windup' && S.phase !== 'intro' && G.t - S.readyAt > KNOB.autoDelay) { S.want = true; S.byAuto = true; } } })()); G.go(main());
  }
  window.SLICE = { G: G, KNOB: KNOB, S: null, BTN: BTN, AUTO: AUTO, AGAIN: AGAIN, init: init, px: function (b) { return [(b.x + b.w / 2) * 4, (b.y + b.h / 2) * 4]; } };
  init();
})();
