/* SLICE B: "TURNING POINT". The hero never stops running: every normal enemy is one dash-through cut.
   Kills charge a deck of three cards. When the boss raises the axe the player calls the TURNING POINT: time freezes
   and ONE of three cards (made from the build: a crew member, the fruit, a gamble) decides how the episode turns.
   Each card plays a different show. Auto calls it late and picks at random. */
(function () {
  'use strict';
  var KNOB = { heroHP: 1000, grunt: 120, brute: 400, boss: 9000, run: 150, bossSwipe: 420, autoCall: 2.6, autoPick: 6, allIn: .6, roninDmg: 3200, fireDmg: 2700, burn: 300, allInDmg: 5400, fruitRarity: '#af5aff' /* the fruit is Epic: its card and cut-in are purple */ };
  var GY = FX.GY, W = FX.W, wait = FX.wait, tw = FX.tw, E = FX.ease, par = FX.par;
  var G = FX.create(document.getElementById('stage'), { stage: FX.STAGE.town }), S, F, hero, HOME = 104;
  var DECK = { id: 'deck', x: 226, y: 146, w: 88, h: 28, on: deckTap }, AGAIN = { id: 'again', x: 112, y: 146, w: 96, h: 28, off: true, on: function () { FX.snd('ui_tap', .4); init(); } };
  var CARDS = [{ id: 'ronin', t1: 'RONIN', t2: 'BLOCKS IT', col: '#fff6e6' }, { id: 'flame', t1: 'FLAME', t2: 'BURNS ON', col: KNOB.fruitRarity }, { id: 'allin', t1: 'RISK', t2: '60%: x2', col: '#fff6e6' }];
  CARDS.forEach(function (c, i) { c.btn = { id: c.id, x: 38 + i * 84, y: 40, w: 76, h: 104, off: true, on: function () { pick(i, false); } }; });

  function deckTap() { DECK.press = .1; if (S.canCall && !S.called) { S.called = true; S.byAuto = false; G.flash = .05; G.flashCol = '#fff'; FX.snd('power', .6); } else { FX.snd('ui_tap', .25); } }
  function pick(i, auto) { if (S.picked !== null || !S.cardsUp) return; S.picked = i; S.pickAuto = auto; FX.snd('ring_lock', .6); G.flash = .04; G.flashCol = '#fff'; }
  function charge() { S.deck = Math.min(3, S.deck + 1.5); if (S.deck >= 3) FX.snd('ding', .5); }

  function* runner() { for (; ;) { var d = (yield) || 0; G.scroll += S.v * d; G.v = S.v; if (S.v > 20 && !S.hold) { hero.pose = Math.floor(G.t * 11) % 2 ? 'run1' : 'run2'; hero.trail = 2; if (FX.R() < .25) G.dust(hero.x - 8, GY, 1); } if (hero.kind === 'fire' && hero.vis !== false) for (var i = 0; i < 2; i++) G.p({ x: hero.x + FX.rr(-9, 9), y: hero.y - FX.rr(0, 40), vx: -S.v * .4, vy: FX.rr(-70, -30), g: 0, col: ['#ffdf6a', '#ff8a2a', '#c8301a'][i + (FX.R() > .5 ? 1 : 0)], life: .35, size: 2 }); } }
  function slashCol() { return hero.kind === 'fire' ? '#ff8a2a' : '#fff6e6'; }
  function* pass(e, o) { /* ONE CUT: approach, a held breath, both pass, silence, then the cut shows */
    S.enemy = e; e.flip = true; var a;
    while (e.x - hero.x > 66) { var d = (yield) || 0; e.x -= (S.v * .9 + 70) * d; e.pose = Math.floor(G.t * 11) % 2 ? 'run1' : 'run2'; }
    S.hold = true; G.ts = .3; hero.pose = 'windup'; e.pose = 'windup'; hero.trail = .5; yield* wait(.06); G.ts = 1;          /* anticipation in slow motion */
    var hx = hero.x, ex = e.x; G.ghost(hero, .3); G.ghost(e, .3); hero.x = ex + 26; e.x = hx - 10; hero.pose = 'after'; e.pose = 'after'; S.v = 0;
    G.smear(hx - 6, hero.x + 4, GY - 24, slashCol(), .3, 5); G.flash = .04; G.flashCol = '#fff'; G.hitstop(.05); FX.snd('cut', .6);
    if (o.clash) { var mx = (hx + ex) / 2 + 8; G.spark(mx, GY - 26, 14, '#fff'); G.burst(mx, GY - 26, 22, ['#fff', '#ffe9a0'], 220, 240, .5, 2); G.addShake(.5); G.hitstop(.1); F.slam('CLASH', null, '#fff6e6', .7);
      for (a = 0; a < 6; a++) { G.dust(hero.x, GY, 2); G.dust(e.x, GY, 2); hero.x += 3 - a * .5; e.x -= 3 - a * .5; yield* wait(.03); }
      yield* wait(.2); hero.flip = true; e.flip = false; hero.pose = 'ready'; e.pose = 'ready'; yield* wait(.25);
      G.ts = .3; hero.pose = 'windup'; e.pose = 'windup'; yield* wait(.06); G.ts = 1; hx = hero.x; ex = e.x; G.ghost(hero, .3); G.ghost(e, .3); hero.x = ex - 22; e.x = hx + 8; hero.pose = 'after'; e.pose = 'after';
      G.smear(hero.x - 4, hx + 6, GY - 24, slashCol(), .3, 5); G.flash = .04; G.hitstop(.05); FX.snd('cut', .6); }
    yield* wait(.34);                                                                                                         /* the silence */
    for (a = 0; a < 2; a++) G.smear(e.x - 20, e.x + 20, GY - 34 + a * 14, a ? slashCol() : '#fff', .25, 2);
    F.hit(hero, e, o.dmg, { big: true, stop: .12, shake: .6, col: slashCol(), push: 0 }); S.chain++; S.chainAt = G.rt; charge();
    yield* wait(.12); G.go(F.kill(e, hero)); hero.flip = false; S.hold = false; S.enemy = null;
    yield* par(tw(S, 'v', KNOB.run, .3), tw(hero, 'x', HOME, .45, E.io));
  }
  function* bossIntro() { /* the road is blocked: the run stops, a black shape in the fire, it steps into the light */
    var b = F.fig('boss', 380, KNOB.boss, { flip: true, home: 236, wc: '#08050e', wu: 1e9, pose: 'bIdle', bounty: 6000 }); S.boss = b; S.phase = 'intro'; FX.snd('thunder', .5);
    yield* par(tw(b, 'x', 262, 1.0, E.out), tw(S, 'v', 0, 1.0, E.out), tw(G, 'bars', 1, .4)); S.hold = true; hero.pose = 'ready'; hero.trail = 1; G.dust(hero.x + 6, GY, 6);
    yield* wait(.35); for (var i = 0; i < 2; i++) { b.pose = 'bWalk'; yield* tw(b, 'x', b.x - 13, .22); G.addShake(.35); G.dust(b.x, GY, 5); FX.snd('drum', .5); b.pose = 'bIdle'; yield* wait(.16); }
    b.wu = 0; G.flash = .05; G.flashCol = '#ff8a2a'; G.hitstop(.08);
    var u = { v: 0 }, band = G.layer(function (ctx) { FX.cutin(ctx, FX.ART.bossEyes, u.v, 30, '#4a2148', 'CAPTAIN IRONAXE', true); }); S.enemy = b; S.barIn = 0; FX.snd('horn', .5);
    yield* par(tw(u, 'v', 1, 1.2), tw(S, 'barIn', 1, 1)); G.unlayer(band); S.barIn = undefined; yield* tw(G, 'bars', 0, .25);
  }
  function* heroHit(b, dmg) { hero.pose = 'windup'; yield* tw(hero, 'x', hero.x - 5, .12, E.out); var x0 = hero.x; G.ghost(hero, .2); hero.pose = 'run2'; yield* tw(hero, 'x', b.x - 34, .08); G.smear(x0, hero.x - 8, GY - 24, slashCol(), .14, 2); hero.pose = 'slash'; F.hit(hero, b, dmg, { col: slashCol() }); yield* wait(.2); hero.pose = 'ready'; yield* tw(hero, 'x', HOME, .2, E.out); }
  function* cards() { /* TIME STOPS. Three cards. One queue: nothing else is on screen */
    S.phase = 'cards'; G.ts = 0; S.cardsUp = false; S.picked = null; var c = { y: [200, 200, 200], tint: 0 }, a = 0, i; S.cardAnim = c; FX.snd('heartbeat', .7);
    CARDS.forEach(function (k) { k.btn.off = false; });
    while (a < .5) { yield; a += 1 / 60; c.tint = Math.min(1, a / .2); for (i = 0; i < 3; i++) { var u = Math.max(0, Math.min(1, (a - i * .09) / .3)); c.y[i] = 200 - 160 * E.back(u); } } S.cardsUp = true; S.cardT = 0;
    while (S.picked === null) { yield; S.cardT += 1 / 60; if (S.cardT > KNOB.autoPick) pick(Math.floor(FX.R() * 3), true); }
    a = 0; while (a < .45) { yield; a += 1 / 60; for (i = 0; i < 3; i++) if (i !== S.picked) c.y[i] += 9; else c.y[i] = 40 - Math.round(E.out(Math.min(1, a / .2)) * 8); }
    CARDS.forEach(function (k) { k.btn.off = true; }); S.cardsUp = false; S.cardAnim = null; G.flash = .06; G.flashCol = '#fff'; G.ts = 1; S.phase = 'boss'; return CARDS[S.picked].id;
  }
  function* slamDown(b) { G.ghost(b, .25); b.pose = 'bSlam'; yield* tw(b, 'x', hero.x + 46, .07); G.smear(b.x - 32, b.x - 4, GY - 44, '#ff9a2a', .2, 5); }
  function* showRonin(b) { /* the crew member takes the blow, then both cut through: an X */
    var r = F.fig('ronin', -30, 100, { pose: 'run2', trail: 2, z: 1 }); G.smear(-30, hero.x + 22, GY - 24, '#d8d2e4', .3, 4); r.x = hero.x + 20; r.pose = 'guard'; hero.pose = 'ready';
    yield* slamDown(b); FX.snd('perfect', .7); yield* G.doImpact(r.x + 14, GY - 30, { zoom: true, dur: .22 }); G.spark(r.x + 14, GY - 30, 16, '#fff'); G.burst(r.x + 14, GY - 30, 26, ['#fff', '#ffe9a0'], 240, 200, .6, 2); G.hitstop(.14); G.addShake(.8);
    b.pose = 'bHit'; b.base = 'bHit'; G.go(tw(b, 'x', 236, .2, E.out));
    var u = { v: 0 }, band = G.layer(function (ctx) { FX.cutin(ctx, FX.ART.roninEyes, u.v, 52, '#3b3560', 'THE RONIN', false); }); yield* tw(u, 'v', 1, .7); G.unlayer(band);
    hero.pose = 'windup'; r.pose = 'windup'; G.ts = .3; yield* wait(.07); G.ts = 1; G.ghost(hero, .3); G.ghost(r, .3);
    var X = G.layer(function (ctx) { FX.thick(ctx, b.x - 50, GY - 70, b.x + 50, GY + 2, 5, '#fff'); FX.thick(ctx, b.x + 50, GY - 70, b.x - 50, GY + 2, 5, '#d8d2e4'); FX.thick(ctx, b.x - 50, GY - 70, b.x + 50, GY + 2, 1, '#3b3560'); });
    hero.x = b.x + 54; r.x = b.x + 30; hero.pose = 'after'; r.pose = 'after'; G.flash = .04; FX.snd('cut', .7); yield* wait(.3); G.unlayer(X);
    yield* G.doImpact(b.x, GY - 34, { zoom: true, dur: .22, col: '#8a2f3a' }); F.hit(hero, b, KNOB.roninDmg, { big: true, stop: .16, shake: 1, push: 0 }); G.burst(b.x, GY - 30, 34, ['#fff', '#d8d2e4'], 230, 200, .7, 2); F.slam('CROSS CUT', null, '#fff6e6', 1.1);
    yield* wait(.7); b.base = 'bIdle'; hero.flip = true; r.flip = true; r.pose = 'run1'; G.ghost(r, .3); G.go((function* () { yield* tw(r, 'x', 380, .5, E.in); G.figs.splice(G.figs.indexOf(r), 1); })());
    G.ghost(hero, .2); hero.flip = false; hero.x = HOME - 20; yield* tw(hero, 'x', HOME, .15, E.out); hero.pose = 'ready';
  }
  function* showFlame(b) { /* the fruit changes the show: the hero becomes fire, the axe passes through him, he re-forms behind the boss */
    var u = { v: 0 }, band = G.layer(function (ctx) { FX.cutin(ctx, FX.ART.fireEyes, u.v, 52, KNOB.fruitRarity, 'FLAME AWAKENS', false); });
    hero.kind = 'fire'; hero.pose = 'sup'; G.flash = .06; G.flashCol = '#ff8a2a'; G.burst(hero.x, GY - 20, 40, ['#ffdf6a', '#ff8a2a', '#c8301a'], 200, -60, .7, 2); FX.snd('ignite', .7); yield* tw(u, 'v', 1, .75); G.unlayer(band);
    yield* slamDown(b); G.hitstop(.08); G.burst(hero.x, GY - 22, 60, ['#ffdf6a', '#ff8a2a', '#c8301a'], 260, -40, .8, 2); hero.vis = false; G.addShake(.5); G.dust(b.x - 30, GY, 8); F.slam('NO TOUCH', null, '#fff6e6', .8);
    yield* wait(.5); for (var i = 0; i < 26; i++) G.p({ x: hero.x + FX.rr(-10, 10), y: GY - FX.rr(0, 40), vx: (b.x + 50 - hero.x) / .3, vy: FX.rr(-40, 40), g: 0, col: i % 2 ? '#ff8a2a' : '#ffdf6a', life: .3, size: 2 });
    yield* wait(.3); hero.x = b.x + 52; hero.flip = true; hero.vis = true; hero.pose = 'windup'; G.burst(hero.x, GY - 20, 20, ['#ffdf6a', '#ff8a2a'], 150, -40, .5, 2); yield* wait(.25);
    hero.pose = 'slash'; var P = { h: 0 }, pil = G.layer(function (ctx) { FX.flames(ctx, Math.round(b.x) - 24, 48, GY + 2, Math.round(P.h), G.rt * 2, 5); }); FX.snd('el_fire', .7);
    yield* G.doImpact(b.x, GY - 34, { zoom: true, dur: .22, col: '#ff8a2a' }); F.hit(hero, b, KNOB.fireDmg, { big: true, stop: .16, shake: 1, col: '#ff8a2a', ncol: '#ffdf6a', push: 0 }); F.slam('FIRE PILLAR', null, '#ffdf6a', 1.1);
    yield* tw(P, 'h', 120, .18, E.out); yield* wait(.35); yield* tw(P, 'h', 0, .3); G.unlayer(pil); b.burn = true;
    hero.pose = 'ready'; for (i = 0; i < 3; i++) { yield* wait(.3); b.hp -= KNOB.burn; b.wu = G.rt + .05; b.wc = '#ff8a2a'; G.num(b.x + FX.rr(-8, 8), GY - 70, FX.fmt(KNOB.burn), '#ff8a2a'); G.burst(b.x, GY - 30, 8, ['#ffdf6a', '#ff8a2a'], 90, -60, .4, 2); }
    b.wc = null; G.ghost(hero, .2); hero.flip = false; hero.x = HOME - 20; yield* tw(hero, 'x', HOME, .15, E.out);
  }
  function* showAllIn(b) { /* the gamble with the odds on the card: blade against axe, a coin in the air */
    hero.pose = 'run2'; G.ghost(hero, .2); b.pose = 'bSlam'; yield* par(tw(hero, 'x', 150, .1), tw(b, 'x', 196, .1)); hero.pose = 'guard'; G.hitstop(.1); G.addShake(.6); FX.snd('slam', .7);
    var win = FX.R() < KNOB.allIn, coin = { t: 0, face: 0 }, cl = G.layer(function (ctx) { var cx = 166, cy = GY - 96 - Math.round(Math.sin(Math.min(1, coin.t / 1.3) * 3.14) * 16); ctx.fillStyle = '#140c1c'; ctx.fillRect(cx - 5, cy - 6, 33, 34); ctx.fillStyle = '#fff6e6'; ctx.fillRect(cx - 3, cy - 4, 29, 30); ctx.fillStyle = '#2a2236'; ctx.fillRect(cx - 2, cy - 3, 27, 28); ctx.save(); ctx.translate(cx - 2, cy - 2); ctx.scale(3, 3); ctx.drawImage(coin.face ? FX.ART.skull : FX.ART.coin, coin.face ? 0 : 2, coin.face ? 0 : 2); ctx.restore(); });
    S.struggle = true; var a = 0, n = 0; G.ts = .6; FX.snd('heartbeat', .7);
    while (a < 1.3) { a += ((yield) || 0) / .6; coin.t = a; n++; var every = a < .7 ? 4 : a < 1.05 ? 8 : 14; if (n % every === 0) coin.face = 1 - coin.face; if (a > 1.2) coin.face = win ? 0 : 1; hero.x = 150 + Math.round(Math.sin(a * 20) * 1.5); if (n % 2 === 0) G.p({ x: 172, y: GY - 34, vx: FX.rr(-140, 140), vy: FX.rr(-160, -20), g: 300, col: n % 4 ? '#fff' : '#ffe9a0', life: .3, size: 1 }); G.addShake(.05); }
    G.ts = 1; S.struggle = false; yield* wait(.25); G.unlayer(cl); S.allInWin = win;
    if (win) { FX.snd('perfect', .7); yield* G.doImpact(172, GY - 34, { zoom: true, dur: .25 }); b.noWeapon = true; G.burst(b.x - 30, GY - 30, 40, ['#a9b4c6', '#6c768c', '#fff'], 260, 380, .9, 2); F.hit(hero, b, KNOB.allInDmg, { big: true, stop: .18, shake: 1, push: 14 }); F.slam('AXE BROKEN', null, '#fff6e6', 1.3); hero.pose = 'slash'; yield* wait(.8); }
    else { F.hit(b, hero, hero.hp - 1, { big: true, stop: .18, shake: 1, col: '#ffb53a', ncol: '#ffb53a', push: 0 }); hero.air = true; var x0 = hero.x; a = 0; while (a < .45) { a += (yield) || 0; var u = a / .45; hero.x = x0 - 70 * u; hero.y = GY - Math.sin(u * 3.14) * 30; hero.rot = u > .3 ? 3 : 0; } hero.y = GY; hero.air = false; G.dust(hero.x, GY, 10); F.slam('1 HP LEFT', null, '#ffb53a', 1.3); yield* wait(.8); hero.rot = 0; }
    hero.pose = 'ready'; b.pose = 'bIdle'; yield* par(tw(b, 'x', 236, .25, E.out), tw(hero, 'x', HOME, .3, E.out));
  }
  function* main() {
    S.phase = 'run'; S.v = KNOB.run;
    yield* pass(F.fig('grunt', 215, KNOB.grunt, { bounty: 400 }), { dmg: 180 }); yield* wait(.5);
    yield* pass(F.fig('brute', 350, KNOB.brute, { bounty: 900 }), { dmg: 460, clash: true }); yield* wait(.7);
    yield* bossIntro(); var b = S.boss; S.phase = 'boss';
    yield* heroHit(b, 110); b.pose = 'bWind'; b.warn = true; yield* wait(.4); b.warn = false; yield* slamDown(b); F.hit(b, hero, KNOB.bossSwipe, { big: true, shake: .8, col: '#ffb53a', ncol: '#ffb53a', push: 24, stop: .12 }); G.dust(hero.x, GY, 8);
    yield* wait(.4); b.pose = 'bIdle'; hero.pose = 'ready'; yield* par(tw(b, 'x', 236, .25, E.out), tw(hero, 'x', HOME, .3, E.out)); yield* heroHit(b, 95); yield* wait(.2);
    /* the finishing blow goes up: this is the moment to call the cards */
    b.pose = 'bWind'; b.warn = true; G.ts = .4; S.canCall = true; var a = 0; FX.snd('heartbeat', .6);
    while (!S.called) { a += ((yield) || 0) / .4; b.glow = Math.floor(G.rt * 6) % 2 ? '#ff9a2a' : null; if (a > KNOB.autoCall) { S.called = true; S.byAuto = true; } }
    S.canCall = false; b.warn = false; b.glow = null; S.deck = 0;
    var id = yield* cards(); S.pickLog = id + (S.pickAuto ? ' (auto)' : '');
    if (id === 'ronin') yield* showRonin(b); else if (id === 'flame') yield* showFlame(b); else yield* showAllIn(b);
    yield* wait(.3); if (hero.hp > 1) yield* heroHit(b, hero.kind === 'fire' ? 260 : 105); yield* wait(.5);
    S.phase = 'end'; yield* tw(G, 'dim', .7, .4); AGAIN.off = false; for (; ;) yield;
  }
  function drawCard(ctx, c, x, y, hot) {
    ctx.fillStyle = '#05030a'; ctx.fillRect(x - 2, y - 2, 80, 108); ctx.fillStyle = hot ? '#fff' : c.col; ctx.fillRect(x, y, 76, 104); ctx.fillStyle = '#1c1430'; ctx.fillRect(x + 3, y + 3, 70, 98);
    ctx.fillStyle = c.id === 'flame' ? '#3a1530' : c.id === 'ronin' ? '#22203a' : '#2a1a26'; ctx.fillRect(x + 5, y + 5, 66, 62);
    if (c.id === 'ronin') { ctx.fillStyle = '#d8d2e4'; ctx.fillRect(x + 8, y + 30, 60, 1); ctx.fillRect(x + 14, y + 36, 40, 1); FX.fig(ctx, { kind: 'ronin', pose: 'slash', x: x + 30, y: y + 64, trail: 2 }, G.rt); }
    else if (c.id === 'flame') { FX.flames(ctx, x + 5, 66, y + 67, 34, G.rt, 3); FX.fig(ctx, { kind: 'fire', pose: 'sup', x: x + 38, y: y + 64, trail: 0 }, G.rt); }
    else { ctx.save(); ctx.translate(x + 9, y + 10); ctx.scale(3, 3); ctx.drawImage(FX.ART.coin, 0, 2); ctx.drawImage(FX.ART.skull, 11, 0); ctx.restore(); FX.text(ctx, '/', x + 28, y + 16, { s: 2, c: '#fff6e6' }); FX.thick(ctx, x + 12, y + 58, x + 64, y + 46, 2, '#dfe8f0'); FX.thick(ctx, x + 12, y + 46, x + 64, y + 58, 3, '#8a93a6'); }
    FX.text(ctx, c.t1, x + 38, y + 72, { s: 2, a: 'c', c: '#fff' }); FX.text(ctx, c.t2, x + 38, y + 90, { a: 'c', c: '#fff6e6' });
  }
  function top(ctx) {
    var hd = S.phase === 'cards' ? { off: 0, pulse: Math.floor(G.rt * 6) % 2 } : F.hud(ctx), i;
    G.figs.forEach(function (f) { if (f.warn) F.warn(ctx, Math.round(f.x), GY - 96); });
    if (S.chain > 1 && G.rt - S.chainAt < 1.4 && S.phase === 'run') FX.text(ctx, S.chain + ' CUTS', 26, 24 - hd.off, { s: 2, c: '#fff6e6' });
    if (S.phase !== 'end' && S.phase !== 'cards') { /* the deck: three card backs that fill with kills */
      var y0 = DECK.y, ready = S.deck >= 3, hot = S.canCall && !S.called; DECK.y = y0 + (hot ? 0 : Math.round(G.bars * 40));
      FX.button(ctx, DECK, hot ? 'TURN IT!' : '', { fill: hot ? 1 : 0, col: '#fff6e6', lit: (ready || hot) && hd.pulse, tc: '#140c1c' });
      if (!hot) for (i = 0; i < 3; i++) { var f = Math.max(0, Math.min(1, S.deck - i)), cx = DECK.x + 12 + i * 23, cy = DECK.y + 5 + (ready && hd.pulse && i === Math.floor(G.rt * 6) % 3 ? -1 : 0); ctx.fillStyle = '#140c1c'; ctx.fillRect(cx - 1, cy - 1, 20, 20); ctx.fillStyle = f >= 1 ? '#fff6e6' : '#5a4f6a'; ctx.fillRect(cx, cy, 18, 18); ctx.fillStyle = '#2a2236'; ctx.fillRect(cx + 2, cy + 2, 14, 14); if (f > 0) { ctx.fillStyle = '#2fb8b0'; var hh = Math.round(14 * f); ctx.fillRect(cx + 2, cy + 16 - hh, 14, hh); } FX.text(ctx, '?', cx + 6, cy + 5, { o: null, c: f >= 1 ? '#fff' : '#8d8799' }); }
      DECK.y = y0;
    }
    var c = S.cardAnim; if (c) {
      ctx.fillStyle = 'rgba(10,20,60,' + (.55 * c.tint).toFixed(2) + ')'; ctx.fillRect(0, 0, W, FX.H); /* the cold freeze. RBX: one full-screen Frame, BackgroundTransparency tween */
      FX.text(ctx, 'TURNING POINT', W / 2, 8, { s: 3, a: 'c', c: '#fff6e6' });
      for (i = 0; i < 3; i++) drawCard(ctx, CARDS[i], CARDS[i].btn.x, Math.round(c.y[i] + (S.cardsUp && S.picked === null ? Math.sin(G.rt * 3 + i) * 1.5 : 0)), S.picked === i);
      if (S.cardsUp && S.picked === null) { var n = Math.ceil((1 - S.cardT / KNOB.autoPick) * 6); for (i = 0; i < 6; i++) { ctx.fillStyle = '#140c1c'; ctx.fillRect(126 + i * 12 - 1, 150, 10, 8); ctx.fillStyle = i < n ? '#fff6e6' : '#3a2f46'; ctx.fillRect(126 + i * 12, 151, 8, 6); } FX.text(ctx, 'PICK ONE', W / 2, 162, { a: 'c' }); }
    }
    F.drawSlam(ctx);
    if (S.phase === 'end' && !AGAIN.off) { FX.text(ctx, 'TO BE CONTINUED', W / 2, 30, { s: 3, a: 'c', c: '#fff6e6' }); FX.text(ctx, 'YOUR CARD: ' + String(S.pickLog).toUpperCase(), W / 2, 66, { a: 'c' }); FX.text(ctx, S.byAuto ? 'AUTO CALLED IT LATE' : 'YOU CALLED IT', W / 2, 80, { a: 'c' }); FX.button(ctx, AGAIN, 'AGAIN', { fill: 1, col: '#5a4f6a', lit: hd.pulse }); }
  }
  function init() {
    FX.seed(Math.floor(Math.random() * 1e6) + 1); if (/seed=(\d+)/.test(location.search)) FX.seed(+RegExp.$1);
    G.figs.length = 0; G.fx.length = 0; G.co.length = 0; G.layers.length = 0; G.btns.length = 0; G.dim = 0; G.bars = 0; G.ts = 1; G.stop = 0; G.impact = null; G.shake = 0;
    S = window.SLICE.S = { phase: 'run', v: KNOB.run, deck: 0, chain: 0, chainAt: -9, bounty: 12400, bountyShown: 12400, slam: null, picked: null, canCall: false, called: false, pickLog: '-', superLog: [], answerLog: '-' };
    F = window.FIGHT(G, S); AGAIN.off = true; CARDS.forEach(function (c) { c.btn.off = true; G.btns.push(c.btn); }); G.btns.push(DECK, AGAIN); G.onTap = deckTap;
    hero = F.fig('hero', HOME, KNOB.heroHP, { trail: 2, pose: 'run1' }); S.hero = hero;
    G.layer(FX.STAGE.townFront); G.layer(top, 'top'); G.go(F.keep()); G.go(runner()); G.go(main());
  }
  window.SLICE = { G: G, KNOB: KNOB, S: null, DECK: DECK, CARDS: CARDS, AGAIN: AGAIN, init: init };
  init();
})();
